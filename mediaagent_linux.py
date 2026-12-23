"""Whatever this machine is playing, and the controls for it (Linux).

Same HTTP API as mediaagent.py, backed by MPRIS through playerctl. It has to
live on the desktop user's session bus, so it runs as a systemd user service.

Bound to 127.0.0.1 only, and every request must carry X-Media-Agent: 1; a page
cannot set that header without passing the CORS preflight below.
"""
import base64, json, subprocess, urllib.parse
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

PORT = 8791
ORIGINS = {"http://127.0.0.1:8790", "http://localhost:8790"}
BROWSERS = {"brave": "Brave", "chromium": "Chromium", "chrome": "Chrome", "firefox": "Firefox"}
MAX_THUMB = 1024 * 1024
SEP = "\x1f"
FMT = SEP.join("{{%s}}" % k for k in ("playerName", "status", "xesam:title", "xesam:artist",
                                       "mpris:artUrl", "position", "mpris:length", "volume"))
_unmuted = {}


def pctl(*args, player=None):
    cmd = ["playerctl"] + (["-p", player] if player else []) + list(args)
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=3)
    return r.returncode, r.stdout.strip()


def _sessions():
    code, out = pctl("-a", "metadata", "--format", FMT)
    rows = []
    for line in out.splitlines() if code == 0 else []:
        c = (line.split(SEP) + [""] * 8)[:8]
        rows.append(dict(zip(("player", "status", "title", "artist", "art", "pos", "len", "vol"), c)))
    return rows


def _rank(s):
    return (2 if s["status"] == "Playing" else 0) + (1 if s["player"].split(".")[0] in BROWSERS else 0)


def _pick():
    rows = _sessions()
    return max(rows, key=_rank) if rows else None


def _thumb(url):
    if not url.startswith("file://"):
        return None
    try:
        raw = Path(urllib.parse.unquote(url[7:])).read_bytes()
    except OSError:
        return None
    if not raw or len(raw) > MAX_THUMB:
        return None
    mime = "image/png" if raw[:8] == b"\x89PNG\r\n\x1a\n" else "image/jpeg"
    return "data:%s;base64,%s" % (mime, base64.b64encode(raw).decode())


def _num(x):
    try:
        return float(x)
    except ValueError:
        return None


def describe():
    s = _pick()
    if s is None:
        return {"playing": False, "found": False}
    base = s["player"].split(".")[0]
    status = s["status"].lower() or "unknown"
    out = {"found": True, "app": BROWSERS.get(base, base), "app_id": s["player"],
           "is_browser": base in BROWSERS, "title": s["title"], "artist": s["artist"],
           "thumb": _thumb(s["art"]), "status": status, "playing": status == "playing",
           "can": {"play": True, "pause": True, "next": True, "previous": True},
           "volume": None, "muted": None}
    pos, end = _num(s["pos"]), _num(s["len"])
    if pos is not None and end:
        out["position"], out["duration"] = round(pos / 1e6), round(end / 1e6)
    vol = _num(s["vol"])
    if vol is not None:
        out["volume"] = round(vol, 3)
        out["muted"] = vol == 0 and s["player"] in _unmuted
    return out


def command(action, value):
    s = _pick()
    if s is None:
        return {"ok": False, "error": "nothing is playing"}
    p = s["player"]
    verbs = {"play": "play", "pause": "pause", "playpause": "play-pause",
             "next": "next", "previous": "previous"}
    if action in verbs:
        return {"ok": pctl(verbs[action], player=p)[0] == 0, "did": action}
    if action == "volume":
        level = max(0.0, min(1.0, float(value)))
        ok = pctl("volume", str(level), player=p)[0] == 0
        return {"ok": ok, "did": "volume", "volume": round(level, 3)}
    if action == "mute":
        _unmuted[p] = _num(s["vol"]) or 1.0
        return {"ok": pctl("volume", "0", player=p)[0] == 0, "did": action}
    if action == "unmute":
        return {"ok": pctl("volume", str(_unmuted.pop(p, 1.0)), player=p)[0] == 0, "did": action}
    return {"ok": False, "error": "unknown action %s" % action}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send_json(self, code, obj):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b)))
        allow = self._origin()
        if allow:
            self.send_header("Access-Control-Allow-Origin", allow)
        self.end_headers()
        self.wfile.write(b)

    def _origin(self):
        o = self.headers.get("Origin") or ""
        return o if o in ORIGINS else None

    def _guard(self):
        o = self.headers.get("Origin")
        if self.headers.get("X-Media-Agent") != "1" or (o and o not in ORIGINS):
            self.send_json(403, {"detail": "forbidden"})
            return False
        return True

    def do_OPTIONS(self):
        allow = self._origin()
        if not allow:
            return self.send_json(403, {"detail": "origin not allowed"})
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", allow)
        self.send_header("Access-Control-Allow-Headers", "X-Media-Agent, Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST")
        self.send_header("Access-Control-Max-Age", "600")
        self.end_headers()

    def do_GET(self):
        if not self._guard():
            return
        if self.path.split("?")[0] not in ("/", "/session"):
            return self.send_json(404, {"detail": "not found"})
        try:
            self.send_json(200, describe())
        except Exception as e:
            self.send_json(500, {"detail": "%s: %s" % (type(e).__name__, e)})

    def do_POST(self):
        if not self._guard():
            return
        action = self.path.split("?")[0].strip("/").lower()
        n = int(self.headers.get("Content-Length") or 0)
        try:
            body = json.loads(self.rfile.read(n) or b"{}")
        except ValueError:
            body = {}
        try:
            self.send_json(200, command(action, body.get("value")))
        except Exception as e:
            self.send_json(500, {"detail": "%s: %s" % (type(e).__name__, e)})


if __name__ == "__main__":
    HTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
