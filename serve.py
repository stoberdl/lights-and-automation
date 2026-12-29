"""Local server for the lights dashboard.

Holds the lightd token so it never reaches the page, proxies the API, and
launches local things the browser cannot: Claude Code, the Beat Saber song
browser.

  python serve.py            # http://127.0.0.1:8790
  python serve.py --port 9100 --no-browser
"""
import argparse, json, os, re, shutil, socket, subprocess, sys, threading, time, webbrowser
import urllib.request, urllib.error, urllib.parse
from collections import deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import ipaddress
import approve

HERE     = Path(__file__).resolve().parent
CFG_PATH = HERE / "lightd.config.json"
PROMPTS  = HERE / "prompts"

# Launched from the desktop shortcut this runs under pythonw.exe, where
# sys.stdout and sys.stderr are None - writing a log line would then raise
# mid-response and truncate it. Send the log to a file instead.
if sys.stderr is None or sys.stdout is None:
    _log = open(HERE / "dashboard.log", "a", buffering=1, encoding="utf-8", errors="replace")
    sys.stdout = sys.stderr = _log
    sys.stderr.write("\n--- started %s ---\n" % time.strftime("%Y-%m-%d %H:%M:%S"))

DEFAULTS = {
    # lightd runs on this machine now, so loopback is the shortest path. The
    # LAN address still works and is what a tablet would use if it ever talked
    # to lightd directly - it does not; it talks to this server instead.
    "lightd_url":   "http://127.0.0.1:8787",
    "token":        "",
    "actor":        "frontend:dashboard",
    "port":         8790,
    # 0.0.0.0 so a tablet on the wall can reach it. This is the change that
    # turns a personal dashboard into a household one, and it means the page
    # is served to anything on the wifi - the lightd token stays here, but
    # anyone who can load the page can drive the lights.
    "host":         "0.0.0.0",
    # Shared secret for the browser bridge (ytbridge/, the extension on the
    # main PC). Generated on first run and written back to the config file -
    # see ensure_browser_token. The extension ships with a copy of it, which is
    # why that folder is as sensitive as this file.
    "browser_token": "",
    "beatsaber_ui": "",
    "claude_exe":   str(Path.home() / ".local" / "bin" / "claude.exe"),
    # Home Assistant, for the cover art it serves from its own host, e.g.
    # "http://192.168.x.x". Set it in lightd.config.json; empty means no art.
    "ha_url":       "",
    # Claude Code runs here, with this directory as its working directory.
    "claude_model": "",
}

# lightd allows 120 req/min on this token. Stay under it: the page is the only
# client, but a stuck poll loop should hit a local wall, not a remote one.
BUCKET, BUCKET_LOCK = deque(), threading.Lock()
RATE_MAX, RATE_WINDOW = 100, 60.0

# /manifest and /themes change only when the hardware does. The briefing is
# explicit about not re-fetching the manifest per request.
CACHE, CACHE_LOCK = {}, threading.Lock()
CACHE_GEN = [0]      # goes up with every write; a read begun before it is not kept
CACHE_TTL = {"manifest": 600.0, "themes": 600.0, "daycycle": 600.0,
             # The three the page polls on a timer. Every screen showing the
             # dashboard asks for these every few seconds, and they all get the
             # same answer - so one upstream call serves them all rather than
             # each viewer spending its own slot out of the 100/min guard
             # below. Any POST clears the whole cache (see proxy), so an action
             # is never read back stale: this only ever collapses idle polling.
             "today": 2.0, "live": 2.0, "media": 3.0}


def load_config():
    cfg = dict(DEFAULTS)
    if CFG_PATH.exists():
        try:
            # utf-8-sig, not utf-8: PowerShell's Set-Content writes a BOM, and
            # json.loads rejects it. That failure used to land here silently as
            # "using defaults", which means an empty token and a dashboard that
            # 401s on every call with nothing pointing at the cause.
            cfg.update(json.loads(CFG_PATH.read_text(encoding="utf-8-sig")))
        except Exception as e:
            print("!! %s is unreadable (%s)" % (CFG_PATH.name, e))
            print("!! falling back to defaults - THERE WILL BE NO TOKEN and "
                  "every lightd call will return 401")
    else:
        # First run: adopt the token the bootstrap left in .lightd.env.
        env = HERE / ".lightd.env"
        if env.exists():
            for line in env.read_text(encoding="utf-8").splitlines():
                if line.startswith("LIGHTD_TOKEN="):
                    cfg["token"] = line.split("=", 1)[1].strip()
                elif line.startswith("LIGHTD_URL="):
                    cfg["lightd_url"] = line.split("=", 1)[1].strip()
        CFG_PATH.write_text(json.dumps(cfg, indent=2), encoding="utf-8")
        print("wrote %s - the token lives there, not in the page" % CFG_PATH.name)
    if not cfg.get("claude_exe") or not Path(cfg["claude_exe"]).exists():
        cfg["claude_exe"] = shutil.which("claude") or cfg.get("claude_exe", "")
    return cfg


def ensure_browser_token():
    """A secret for the browser bridge, made once and kept.

    The extension runs on another machine and posts what its YouTube tabs are
    doing to this server. That is a write from off-box, so it carries a token;
    everything the page itself does stays unauthenticated, exactly as before.
    """
    if CFG.get("browser_token"):
        return CFG["browser_token"]
    import secrets
    CFG["browser_token"] = secrets.token_urlsafe(24)
    try:
        on_disk = {}
        if CFG_PATH.exists():
            on_disk = json.loads(CFG_PATH.read_text(encoding="utf-8-sig"))
        on_disk["browser_token"] = CFG["browser_token"]
        CFG_PATH.write_text(json.dumps(on_disk, indent=2), encoding="utf-8")
    except Exception as e:
        print("!! could not save browser_token (%s) - it will change on restart" % e)
    return CFG["browser_token"]


CFG = load_config()


def rate_ok():
    now = time.time()
    with BUCKET_LOCK:
        while BUCKET and now - BUCKET[0] > RATE_WINDOW:
            BUCKET.popleft()
        if len(BUCKET) >= RATE_MAX:
            return False
        BUCKET.append(now)
        return True


# A verified theme apply walks every device and reads each one back: measured at
# 60-90s. Everything else answers in under a second, so it gets a short leash -
# a host that accepts the connection but never replies must not freeze the live
# poller for three minutes.
SLOW_PATHS = ("/apply", "/manifest/refresh")
SLOW_TIMEOUT, FAST_TIMEOUT = 180, 20


def timeout_for(path):
    return SLOW_TIMEOUT if any(k in path for k in SLOW_PATHS) else FAST_TIMEOUT


def lightd(method, path, query="", body=None):
    """One call to lightd. Returns (status, bytes, content_type).

    Never raises for an HTTP error - the page needs to see 409 quiet-hours and
    403 actor_not_bound verbatim, with their reason bodies intact.
    """
    url = CFG["lightd_url"].rstrip("/") + "/" + path.lstrip("/")
    if query:
        url += "?" + query
    req = urllib.request.Request(url, method=method, data=body)
    req.add_header("Authorization", "Bearer " + CFG["token"])
    req.add_header("X-Actor", CFG["actor"])
    if body is not None:
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=timeout_for(path)) as r:
            return r.status, r.read(), r.headers.get("Content-Type", "application/json")
    except urllib.error.HTTPError as e:
        return e.code, e.read(), e.headers.get("Content-Type", "application/json")
    except Exception as e:
        return 502, json.dumps({"detail": "lightd unreachable: %s" % e,
                                "offline": True}).encode(), "application/json"


# ------------------------------------------------------------- media agent
# What this PC is playing, and the controls for it. This server is started by
# a scheduled task at boot, so it lives in session 0: no desktop, no audio
# endpoint, and no media sessions - the browser playing something on the actual
# screen is invisible from here, and no amount of permission fixes that. So the
# part that has to see the desktop is mediaagent.py, which runs in the
# interactive session, and this proxies to it.
#
# Short timeouts: the agent may simply not be running (nobody logged in yet),
# and the widget asking about it must never be what makes the page feel slow.
AGENT_URL = "http://127.0.0.1:8791"
AGENT_HEADER = ("X-Media-Agent", "1")   # refuses anything without it; see the agent
AGENT_TIMEOUT = 3.0


def media_agent(method, path, body=None):
    """One call to the media agent. Returns (status, dict)."""
    req = urllib.request.Request(AGENT_URL + path, method=method,
                                 data=json.dumps(body or {}).encode() if method == "POST" else None)
    req.add_header(*AGENT_HEADER)
    if method == "POST":
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=AGENT_TIMEOUT) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b"{}")
        except ValueError:
            return e.code, {"detail": "agent error %s" % e.code}
    except Exception as e:
        # Not an error worth shouting about: the widget hides itself when
        # there is nothing playing, and an agent that is not running is one
        # more way for there to be nothing playing.
        return 200, {"found": False, "agent": False,
                     "detail": "media agent not running: %s" % e}


# ---------------------------------------------------------- browser bridge
# What the main PC's browser is playing. The dashboard cannot ask a browser on
# another machine anything - there is nothing listening there - so the traffic
# runs the other way: the extension posts its state every couple of seconds and
# collects any pending commands in the reply. That single exchange is both
# directions, needs no inbound port on that PC, and survives it sleeping.
#
# State is deliberately not persisted. "What is playing" is only true for a few
# seconds; a stale answer read off disk after a restart would be a lie.
BROWSER = {"at": 0.0, "state": None, "queue": [], "who": ""}
BROWSER_LOCK = threading.Lock()
BROWSER_TTL = 12.0          # no report for this long and nothing is playing

# The VMware host adapters. The standing rule for this box is that the VM does
# not get to reach the dashboard, and a bridge that accepts state from anything
# on the wire would be the way around it.
BLOCKED_PREFIXES = ("192.168.159.", "192.168.247.")


# ------------------------------------------------------------- Google Tasks sign-in page
def tasks_connect_page(tasks, redirect):
    st = tasks.mode()
    if st == "google" and not tasks._secret().get("signin_needed"):
        head = "<p class=ok>Connected. The bar shows your Google Tasks.</p>"
    else:
        head = "<p>Not connected yet. Until it is, the bar keeps to-dos on this dashboard; they are copied into Google Tasks once you connect.</p>"
    url = tasks.auth_url(redirect) if tasks.has_client() else ""
    return """<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Connect Google Tasks</title>
<style>body{font:18px/1.5 system-ui,sans-serif;max-width:760px;margin:30px auto;padding:0 16px;background:#11151f;color:#eef}
a{color:#9fd4ff}textarea,input{width:100%%;box-sizing:border-box;font:15px monospace;background:#1c2230;color:#eef;border:1px solid #445;border-radius:8px;padding:8px}
button{font:600 17px system-ui;padding:10px 18px;border-radius:10px;border:0;background:#4b8df8;color:#fff;margin-top:8px}
.ok{color:#8fe3a1;font-weight:600}li{margin:8px 0}code{background:#222a3a;padding:1px 5px;border-radius:5px}</style>
<h1>Connect Google Tasks</h1>%s
<ol>
<li>At <a href="https://console.cloud.google.com/projectcreate" target=_blank>console.cloud.google.com</a>, create a project (any name).</li>
<li>Enable the <a href="https://console.cloud.google.com/apis/library/tasks.googleapis.com" target=_blank>Google Tasks API</a> for it.</li>
<li>Under <b>Google Auth Platform</b>: set up the consent screen (External, your own email), add the scope <code>.../auth/tasks</code>,
then under <b>Audience</b> press <b>Publish app</b> so it is <b>In production</b>. In Testing, the sign-in stops working after 7 days.</li>
<li>Under <b>Clients</b>, create a client of type <b>Desktop app</b> and press <b>Download JSON</b>.</li>
<li>Open that file, copy everything in it, paste it here and press Save:<br>
<textarea id=cj rows=5 placeholder='{"installed":{"client_id":...}}'></textarea><button onclick=save()>Save</button> <span id=m1></span></li>
<li id=s6 %s>Press <a id=go href="%s" target=_blank>Sign in with Google</a> and allow access. Google will warn the app is unverified:
press <b>Advanced</b>, then <b>Go to ... (unsafe)</b>; it is your own app.<br>
If you do this on this laptop, it finishes by itself. On another computer the last page will fail to load:
copy that page's address and paste it here:<input id=pu placeholder="http://127.0.0.1:8790/api/tasks/oauth?code=..."><button onclick=paste()>Finish</button> <span id=m2></span></li>
</ol>
<script>
async function post(u,b){const r=await fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)});return [r.ok,await r.json()];}
async function save(){const [ok,j]=await post("/api/tasks/client",{json:document.getElementById("cj").value});
 document.getElementById("m1").textContent=ok?"Saved.":j.detail; if(ok){const g=document.getElementById("go");g.href=j.url;document.getElementById("s6").hidden=false;}}
async function paste(){const [ok,j]=await post("/api/tasks/oauth-paste",{url:document.getElementById("pu").value});
 document.getElementById("m2").textContent=ok?"Connected. The bar will show your Google Tasks within a minute.":j.detail;}
</script>""" % (head, "" if url else "hidden", url or "#")


# ------------------------------------------------------------- favourites
# Which four themes get a key on the launcher. This lived in the page's
# localStorage first, which was wrong twice over: it is per browser profile, so
# the bar by the door and a phone in the kitchen disagreed about the apartment's
# own favourites - and nothing outside that one browser could see them, which
# meant a screenshot of the board could never show what the board shows.
FAV_PATH = HERE / "favourites.json"
FAV_LOCK = threading.Lock()
FAV_MAX = 6     # the bar's dock has room for six (2026-12-15)


def favourites():
    """None = never set (a browser may upload its cached list); [] = deliberately empty."""
    with FAV_LOCK:
        if not FAV_PATH.exists():
            return None
        try:
            v = json.loads(FAV_PATH.read_text(encoding="utf-8"))
        except Exception:
            return None
    return [str(x) for x in v][:FAV_MAX] if isinstance(v, list) else None


def save_favourites(ids):
    keep, seen = [], set()
    for x in ids or []:
        s = str(x)[:64]
        if s and s not in seen:
            seen.add(s)
            keep.append(s)
    keep = keep[:FAV_MAX]
    with FAV_LOCK:
        try:
            FAV_PATH.write_text(json.dumps(keep, indent=2), encoding="utf-8")
        except Exception as e:
            print("!! could not save favourites (%s)" % e)
    return keep


# ------------------------------------------------------------- reminders
# Asked for on 2026-11-13 (VOICE_PLAN.md part 1). Stored next to this file,
# fired by a small thread inside this same service: no system timer, no Claude
# call at fire time. Due reminders are spoken on the Google speakers through
# lightd's /ha/service (media_player.play_media of an MP3 this server makes in
# the talk-mode voice), and stay on the bar, highlighted, until ticked.
# reminders.json holds the user's own text, so it is in .gitignore.
REM_PATH = HERE / "reminders.json"
REM_LOCK = threading.Lock()
REM_AUDIO = {}                       # id -> mp3 bytes for the speakers to fetch
REM_GRACE = 15 * 60                  # fired late by up to this much, else "missed"
REM_DUE_KEEP = 12 * 3600             # a ticked-never one-off stops showing after this
REM_REPEATS = ("none", "daily", "weekdays", "weekly")


def _rem_load():
    try:
        v = json.loads(REM_PATH.read_text(encoding="utf-8"))
        return v if isinstance(v, dict) and isinstance(v.get("items"), list) else {"items": []}
    except Exception:
        return {"items": []}


def _rem_save(d):
    tmp = REM_PATH.with_suffix(".tmp")
    tmp.write_text(json.dumps(d, indent=2), encoding="utf-8")
    os.replace(tmp, REM_PATH)


def _rem_ts(at):
    return time.mktime(time.strptime(at, "%Y-%m-%dT%H:%M"))


def _rem_fmt(ts):
    return time.strftime("%Y-%m-%dT%H:%M", time.localtime(ts))


def _rem_next(at, repeat, after):
    """The first occurrence of a repeating reminder strictly after `after`."""
    t = _rem_ts(at)
    while t <= after:
        lt = time.localtime(t)
        step = 7 if repeat == "weekly" else 1
        t = time.mktime((lt.tm_year, lt.tm_mon, lt.tm_mday + step,
                         lt.tm_hour, lt.tm_min, 0, 0, 0, -1))
        if repeat == "weekdays":
            while time.localtime(t).tm_wday >= 5:
                lt = time.localtime(t)
                t = time.mktime((lt.tm_year, lt.tm_mon, lt.tm_mday + 1,
                                 lt.tm_hour, lt.tm_min, 0, 0, 0, -1))
    return _rem_fmt(t)


def _rem_parse_at(at):
    """'HH:MM' (next time it comes round) or 'YYYY-MM-DDTHH:MM' / 'YYYY-MM-DD HH:MM'."""
    at = (at or "").strip().replace(" ", "T")
    if re.fullmatch(r"\d{1,2}:\d{2}", at):
        h, m = map(int, at.split(":"))
        lt = time.localtime()
        t = time.mktime((lt.tm_year, lt.tm_mon, lt.tm_mday, h, m, 0, 0, 0, -1))
        if t <= time.time():
            t = time.mktime((lt.tm_year, lt.tm_mon, lt.tm_mday + 1, h, m, 0, 0, 0, -1))
        return _rem_fmt(t)
    at = at[:16]
    _rem_ts(at)                      # raises ValueError if malformed
    return at


def _rem_quiet(now):
    a, b = CFG.get("reminder_quiet") or ["23:00", "07:00"]
    hm = time.strftime("%H:%M", time.localtime(now))
    return (a <= hm or hm < b) if a > b else (a <= hm < b)


def _rem_lan_ip():
    if CFG.get("lan_ip"):
        return CFG["lan_ip"]
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("192.0.2.1", 80))      # any outside address: nothing is sent, it only picks our own
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


def _rem_speak(item):
    """Say one reminder on the speakers. Returns a short result string."""
    try:
        REM_AUDIO[item["id"]] = tts_mp3("Reminder. " + item["text"])
    except Exception as e:
        return "no audio (%s)" % e
    url = "http://%s:%d/api/reminders/say/%s.mp3?t=%d" % (
        _rem_lan_ip(), CFG.get("port", 8790), item["id"], int(time.time()))
    out = []
    for sp in CFG.get("reminder_speakers") or ["media_player.living_room_display",
                                               "media_player.bedroom_speaker"]:
        body = json.dumps({"service": "media_player.play_media", "entity": sp,
                           "data": {"media_content_id": url,
                                    "media_content_type": "music"}}).encode()
        st, data, _ = lightd("POST", "/ha/service", body=body)
        out.append("%s %s" % (sp.split(".", 1)[-1], "ok" if st < 300 else st))
        if st >= 300:
            sys.stderr.write("reminder speak %s: %s %s\n" % (sp, st, data[:200]))
    return ", ".join(out)


def reminders_tick():
    now = time.time()
    fire = []
    with REM_LOCK:
        d = _rem_load()
        changed = False
        for it in d["items"]:
            if it.get("state") == "done":
                continue
            if it.get("due_at") and it.get("repeat", "none") == "none" \
                    and now - _rem_ts(it["due_at"]) > REM_DUE_KEEP:
                it["state"] = "done"; changed = True
                continue
            if it.get("state") != "pending":
                continue
            t = _rem_ts(it["at"])
            if t > now:
                continue
            late = now - t
            if late <= REM_GRACE:
                it["due_at"] = it["at"]
                fire.append(dict(it))
            else:
                it["missed_at"] = it["at"]
            if it.get("repeat", "none") == "none":
                it["state"] = "due" if late <= REM_GRACE else "missed"
            else:
                it["at"] = _rem_next(it["at"], it["repeat"], now)
            changed = True
        if changed:
            _rem_save(d)
    for it in fire:
        res = "quiet hours, not spoken" if _rem_quiet(now) else _rem_speak(it)
        sys.stderr.write("reminder fired: %s (%s)\n" % (it["id"], res))
        with REM_LOCK:
            d = _rem_load()
            for x in d["items"]:
                if x["id"] == it["id"]:
                    x["spoken"] = res
            _rem_save(d)


def reminders_loop():
    while True:
        try:
            reminders_tick()
        except Exception as e:
            sys.stderr.write("reminders tick failed: %s\n" % e)
        time.sleep(20)


def reminders_list():
    with REM_LOCK:
        items = [i for i in _rem_load()["items"] if i.get("state") != "done"]
    def key(i):
        return (0, i["due_at"]) if i.get("due_at") else \
               (1, i.get("missed_at") or "") if i.get("state") == "missed" else (2, i["at"])
    return sorted(items, key=key)


def reminders_add(req):
    text = re.sub(r"\s+", " ", str(req.get("text") or "")).strip()[:200]
    if not text:
        raise ValueError("empty text")
    repeat = req.get("repeat") or "none"
    if repeat not in REM_REPEATS:
        raise ValueError("repeat must be one of %s" % ", ".join(REM_REPEATS))
    at = _rem_parse_at(req.get("at"))
    if repeat == "weekdays" and time.localtime(_rem_ts(at)).tm_wday >= 5:
        at = _rem_next(at, "weekdays", _rem_ts(at))
    it = {"id": "r" + time.strftime("%Y%m%d%H%M%S") + "%03d" % (int(time.time() * 1000) % 1000),
          "text": text, "at": at, "repeat": repeat, "state": "pending",
          "created": time.strftime("%Y-%m-%dT%H:%M")}
    with REM_LOCK:
        d = _rem_load(); d["items"].append(it); _rem_save(d)
    return it


def reminders_done(rid, delete=False):
    with REM_LOCK:
        d = _rem_load()
        for it in d["items"]:
            if it["id"] != rid:
                continue
            if delete:
                d["items"].remove(it)
            elif it.get("due_at") or it.get("state") == "missed":
                it.pop("due_at", None); it.pop("missed_at", None)
                if it.get("repeat", "none") == "none":
                    it["state"] = "done"
                else:
                    it["state"] = "pending"
            elif it.get("repeat", "none") != "none":
                it["at"] = _rem_next(it["at"], it["repeat"], _rem_ts(it["at"]))   # skip one
            else:
                it["state"] = "done"
            _rem_save(d)
            return True
    return False


def browser_state():
    """The current browser report, or None once it has gone stale."""
    with BROWSER_LOCK:
        if not BROWSER["state"] or time.time() - BROWSER["at"] > BROWSER_TTL:
            return None
        return dict(BROWSER["state"], host=BROWSER["who"],
                    age=round(time.time() - BROWSER["at"], 1))


def cached(path):
    key = path.strip("/")
    ttl = CACHE_TTL.get(key)
    if ttl is None:
        return None
    with CACHE_LOCK:
        hit = CACHE.get(key)
        if hit and time.time() - hit[0] < ttl:
            return hit[1]
        gen = CACHE_GEN[0]
    got = lightd("GET", path)
    if got[0] == 200:
        with CACHE_LOCK:
            if gen == CACHE_GEN[0]:
                CACHE[key] = (time.time(), got)
    return got


# ---------------------------------------------------------------- Claude Code
# Claude used to be launched into its own console window, which meant the
# dashboard could start a run and then had no idea what happened. On a wall
# tablet there is no console to look at, so that is no longer good enough:
# the run has to be visible in the page.
#
# `--output-format stream-json` emits one JSON object per event as it happens -
# thinking, text, each tool call and its result, then a final summary with cost
# and duration. That is far better to render than raw terminal output: the page
# can style a tool call differently from prose instead of colouring ANSI codes.
#
# One run at a time. Not for memory - a run is ~500MB - but because two Claudes
# editing the same files at once is a genuinely bad idea.

# CLAUDE.md in this directory carries the standing context, so the preamble
# only has to say what is specific to this invocation. Repeating the briefing
# here would just be a second copy to keep in sync.
PREAMBLE = """This request came from the Send box on the apartment dashboard,
so your reply is rendered in a browser panel - often on a wall tablet with
nobody sitting in front of it. Be brief and concrete.

Read CLAUDE.md in this directory first if you have not. The short version:
reach lightd through this dashboard's proxy at http://127.0.0.1:{port}/api/lightd/...
which attaches the token for you - start with /context and /levers.

--- request from the dashboard ---
{prompt}
"""

# Talk mode: the page listens, sends, and reads the reply aloud, then listens
# again. Follow-ups resume the same Claude session, so "a bit warmer" knows
# what it is warmer than, and the briefing above is not sent twice.
VOICE_NOTE = """
(Spoken aloud: this came by voice, and your final message will be read out by
a speech synthesiser in the room. Do the work first, then answer in one or two
short, plain spoken sentences - no markdown, lists, symbols, ids or counts
like "4/6"; say "four of six lights" instead. If something failed, say so.
If you need a choice from them, end with a short question.)
"""

# The voice for talk mode. Browsers' built-in speechSynthesis is unreliable in
# Chrome - it can stay silent and never report finishing, which stalls the
# conversation - so the page asks for an MP3 here instead. edge-tts uses
# Microsoft's online neural voices: free, no key, but it needs the internet.
TTS_VOICES = ("en-US-AriaNeural", "en-US-AvaNeural")


def tts_mp3(text):
    import asyncio
    import edge_tts

    async def one(voice):
        out = bytearray()
        async for chunk in edge_tts.Communicate(text, voice, rate=CFG.get("tts_rate") or "+22%").stream():
            if chunk.get("type") == "audio":
                out += chunk["data"]
        return bytes(out)

    last = None
    for voice in (CFG.get("tts_voice") or TTS_VOICES[0],) + TTS_VOICES[1:]:
        try:
            data = asyncio.run(one(voice))
            if data:
                return data
        except Exception as e:
            last = e
    raise RuntimeError("no audio: %s" % last)


RUNS, RUNS_LOCK = {}, threading.Lock()
RUN_ORDER = deque(maxlen=25)
RUN_ACTIVE = threading.Lock()       # serialises: one Claude at a time


class Run:
    """One Claude Code invocation, and everything it emitted."""

    def __init__(self, run_id, prompt):
        self.id = run_id
        self.resume = None
        self.warm = None
        self.prompt = prompt
        self.started = time.time()
        self.events = []            # parsed stream-json objects, in order
        self.done = False
        self.error = None
        self.proc = None
        self.cond = threading.Condition()

    def emit(self, obj):
        with self.cond:
            self.events.append(obj)
            self.cond.notify_all()

    def finish(self, error=None):
        with self.cond:
            self.error = error
            self.done = True
            self.cond.notify_all()

    def summary(self):
        return {"id": self.id, "prompt": self.prompt, "started": self.started,
                "done": self.done, "error": self.error,
                "events": len(self.events)}


def _pump(run, exe, full_prompt):
    """Run Claude and turn its stdout into events. Runs on its own thread."""
    args = [exe, "-p", full_prompt,
            "--output-format", "stream-json", "--verbose"]
    if run.resume:
        args += ["--resume", run.resume]
    if CFG.get("claude_model"):
        args += ["--model", CFG["claude_model"]]
    try:
        # CREATE_NO_WINDOW: the whole point is that it renders in the page, so
        # a console flashing up on the host would be noise.
        flags = getattr(subprocess, "CREATE_NO_WINDOW", 0) if os.name == "nt" else 0
        run.proc = subprocess.Popen(
            args, cwd=str(HERE), stdout=subprocess.PIPE, stderr=subprocess.PIPE,
            text=True, encoding="utf-8", errors="replace", bufsize=1,
            creationflags=flags,
        )
    except Exception as e:
        run.emit({"type": "dashboard_error", "text": "could not start Claude: %s" % e})
        run.finish(str(e))
        RUN_ACTIVE.release()
        return

    try:
        for line in run.proc.stdout:
            line = line.strip()
            if not line:
                continue
            try:
                run.emit(json.loads(line))
            except json.JSONDecodeError:
                # Anything not JSON is still worth showing rather than losing.
                run.emit({"type": "raw", "text": line})
        run.proc.wait()
        if run.proc.returncode not in (0, None):
            tail = (run.proc.stderr.read() or "").strip()[-1500:]
            run.emit({"type": "dashboard_error",
                      "text": "claude exited %s\n%s" % (run.proc.returncode, tail)})
            run.finish("exit %s" % run.proc.returncode)
        else:
            run.finish()
    except Exception as e:
        run.emit({"type": "dashboard_error", "text": str(e)})
        run.finish(str(e))
    finally:
        RUN_ACTIVE.release()


def start_claude(prompt, voice=False, resume=None):
    exe = CFG.get("claude_exe") or ""
    if not exe or not Path(exe).exists():
        exe = shutil.which("claude") or ""
    if not exe:
        return None, "claude executable not found; set claude_exe in lightd.config.json"
    if not RUN_ACTIVE.acquire(blocking=False):
        return None, "a Claude run is already going - wait for it to finish"

    run_id = time.strftime("%Y%m%d-%H%M%S")
    # A session id is only ever one Claude printed itself; anything else is
    # not passed to a command line.
    if resume and not re.fullmatch(r"[0-9a-fA-F-]{8,64}", resume):
        resume = None
    full = prompt if resume else PREAMBLE.format(port=CFG.get("port", 8790), prompt=prompt)
    if voice:
        full += VOICE_NOTE
    PROMPTS.mkdir(exist_ok=True)
    try:
        (PROMPTS / (run_id + ".md")).write_text(full, encoding="utf-8")
    except Exception:
        pass

    run = Run(run_id, prompt)
    run.resume = resume
    with RUNS_LOCK:
        RUNS[run_id] = run
        RUN_ORDER.append(run_id)
        for old in list(RUNS):
            if old not in RUN_ORDER:
                RUNS.pop(old, None)

    threading.Thread(target=_pump, args=(run, exe, full), daemon=True).start()
    return run, None


# ---------------------------------------------------------------- bulk
# lightd has no "every light at once" call, so "all lights 40%" used to be
# nineteen separate tool calls from Claude, one after another - each a
# PowerShell start-up plus a Govee round trip. This fans one request out to
# every device in parallel and answers once, so it costs about as long as the
# slowest light (a Bluetooth strip, ~2-6s) rather than the sum of them all.
def bulk(req):
    from concurrent.futures import ThreadPoolExecutor
    instance = req.get("instance")
    if not instance or "value" not in req:
        return 400, {"detail": "need instance and value"}
    status, raw, _ = lightd("GET", "/live")
    try:
        devs = json.loads(raw).get("devices") or []
    except Exception:
        return 502, {"detail": "could not read /live"}
    want = req.get("devices", "all")
    if want == "all":
        pick = devs
    elif want == "on":
        pick = [d for d in devs if d.get("power")]
    else:
        names = {str(x).lower() for x in (want if isinstance(want, list) else [want])}
        pick = [d for d in devs if str(d.get("device", "")).lower() in names
                or str(d.get("id", "")).lower() in names]
    if not pick:
        return 404, {"detail": "no devices matched", "known": [d.get("device") for d in devs]}
    body = json.dumps({"instance": instance, "value": req["value"],
                       **({"hold": True} if req.get("hold") else {})}).encode()

    def one(d):
        path = "/devices/%s/capability" % urllib.parse.quote(str(d["id"]), safe="")
        st, out, _ = lightd("POST", path, "", body)
        try:
            out = json.loads(out)
        except Exception:
            out = out[:200].decode("utf-8", "replace")
        ok = st < 300
        return {"device": d.get("device"), "ok": ok, "status": st,
                "transport": out.get("transport") if isinstance(out, dict) else None,
                **({} if ok else {"error": out})}

    with ThreadPoolExecutor(max_workers=24) as ex:
        results = list(ex.map(one, pick))
    with CACHE_LOCK:
        CACHE.clear(); CACHE_GEN[0] += 1
    return 200, {"instance": instance, "value": req["value"],
                 "accepted": sum(r["ok"] for r in results), "of": len(results),
                 "note": "accepted is not the same as lit: the usual 6 wall-switched "
                         "lights accept and do nothing while their switch is off.",
                 "results": results}


# ---------------------------------------------------------------- warm Claude
# A fresh `claude -p` per request cost ~3s of start-up before the model saw a
# word, and then it spent two or three more tool round trips reading /context
# and /levers - so "hi" took six seconds and "living room to 40%" far longer.
# Talking to it is only bearable if it answers like a speaker does.
#
# So one Claude stays running, fed over stdin (--input-format stream-json),
# and is primed *before* anyone speaks: the server reads /context, /levers and
# /live itself and hands them over as the first message. A request then costs
# one model turn plus whatever it actually has to do. Each turn also carries a
# fresh /live, so "which lights are on" needs no tool call at all.
#
# The conversation lives as long as the process. WARM_IDLE seconds after the
# last message a used conversation is replaced (and re-primed) in the background,
# so the next "hey" starts clean but still starts warm. An unused one just waits:
# refreshing it on a timer cost about 144 model calls a day for nothing, because
# each request carries a fresh /live. It is re-primed at the next request only if
# /context or /levers changed.
WARM_IDLE = 600
WARM_MODEL_DEFAULT = "claude-sonnet-5-5"
WARM_SYSTEM = """You are the voice and chat assistant for this apartment's lights,
running inside the dashboard. Speed matters more than anything: people are
standing in the room waiting. Rules:
- Act immediately. Do not explore, plan aloud, or re-read the briefing - you
  were given /context, /levers and /live in the first message and a fresh /live
  with every request.
- Drive lights with ONE Bash call to curl (the proxy at 127.0.0.1:8790 adds
  auth; use -s -m 20). Several lights or all of them: ALWAYS the bulk call,
  never one call per light:
    curl -s -m 20 -X POST http://127.0.0.1:8790/api/bulk -H 'Content-Type: application/json' \
      -d '{"devices":"all","instance":"brightness","value":40}'
  "devices" is "all", "on" (only lights currently on), or a list of device
  names/ids. instance is any capability: powerSwitch (value 1 or 0),
  brightness (1-100), colorTemperatureK, colorRgb ([r,g,b]), lightScene (name).
  Devices that lack a capability just report an error in their row - fine.
  Whole-apartment looks: POST /api/lightd/themes/{id}/apply?verify=true.
  One light: POST /api/lightd/devices/{id}/capability.
- Before any text, do the work. Then reply in one or two short sentences.
- Never show commands, ids or JSON in the reply."""


def _lightd_text(path):
    try:
        status, data, _ = lightd("GET", path, "", None)
        return data.decode("utf-8", "replace") if status < 400 else "(%s %s)" % (path, status)
    except Exception as e:
        return "(%s unavailable: %s)" % (path, e)


def _compact_live():
    """/live trimmed to what a request needs: name, id, on, brightness, theme."""
    raw = _lightd_text("/live")
    try:
        d = json.loads(raw)
    except Exception:
        return raw[:6000]
    rows = []
    devs = d.get("devices") or d.get("lights") or []
    if isinstance(devs, dict):
        devs = list(devs.values())
    for x in devs:
        if not isinstance(x, dict):
            continue
        intent = x.get("intent") or {}
        rows.append("%s | id=%s | %s | %s | brightness %s%s" % (
            x.get("name") or x.get("device"), x.get("id"),
            "online" if x.get("online") else ("unreachable" if x.get("live") else "no live state"),
            "on" if x.get("power") else ("off" if x.get("power") is False else "?"),
            x.get("brightness"),
            (" | last sent: %s (theme %s)" % (intent.get("label"), intent.get("theme"))) if intent else ""))
    return "\n".join(rows) if rows else raw[:6000]


class Warm:
    """One long-lived Claude, primed and waiting."""

    def __init__(self):
        self.lock = threading.Lock()        # one request at a time
        self.proc = None
        self.ready = threading.Event()
        self.run = None                     # the Run currently receiving events
        self.last = 0.0
        self.gen = 0
        self.used = False                   # has this conversation had a request yet?
        self.brief = None                   # /context + /levers it was primed with

    def _spawn(self):
        exe = CFG.get("claude_exe") or ""
        if not exe or not Path(exe).exists():
            exe = shutil.which("claude") or ""
        if not exe:
            raise RuntimeError("claude executable not found")
        args = [exe, "-p", "--input-format", "stream-json",
                "--output-format", "stream-json", "--verbose",
                "--strict-mcp-config",
                "--model", CFG.get("voice_model") or WARM_MODEL_DEFAULT,
                "--append-system-prompt", WARM_SYSTEM]
        flags = getattr(subprocess, "CREATE_NO_WINDOW", 0) if os.name == "nt" else 0
        self.gen += 1
        self.ready.clear()
        self.proc = subprocess.Popen(
            args, cwd=str(HERE), stdin=subprocess.PIPE, stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL, text=True, encoding="utf-8",
            errors="replace", bufsize=1, creationflags=flags)
        threading.Thread(target=self._read, args=(self.proc, self.gen), daemon=True).start()
        context, levers = _lightd_text("/context"), _lightd_text("/levers")
        self.used, self.brief = False, (context, levers)
        prime = ("Briefing for this session. Read it now; do not reply with more "
                 "than the word ready.\n\n=== /context ===\n%s\n\n=== /levers ===\n%s\n\n"
                 "=== /live (compact) ===\n%s\n" % (context, levers, _compact_live()))
        self._write(prime)
        self.last = time.time()

    def _write(self, text):
        msg = {"type": "user", "message": {"role": "user", "content": text}}
        self.proc.stdin.write(json.dumps(msg) + "\n")
        self.proc.stdin.flush()

    def _read(self, proc, gen):
        priming = True
        for line in proc.stdout:
            line = line.strip()
            if not line:
                continue
            try:
                obj = json.loads(line)
            except json.JSONDecodeError:
                obj = {"type": "raw", "text": line}
            if priming:
                if obj.get("type") == "result":
                    priming = False
                    self.ready.set()
                continue
            run = self.run
            if run:
                run.emit(obj)
                if obj.get("type") == "result":
                    self.run = None
                    run.finish("error" if obj.get("is_error") else None)
                    self.last = time.time()
                    self.lock.release()
        # The process ended. Whatever was waiting on it learns so. If another one
        # has been started since, what is waiting now is waiting on that one.
        if gen != self.gen:
            return
        self.ready.clear()
        if self.proc is proc:
            self.proc = None
        run = self.run
        if run:
            self.run = None
            run.emit({"type": "dashboard_error", "text": "Claude stopped."})
            run.finish("stopped")
            self.lock.release()

    def _stale_now(self):
        """Used and idle too long, or never used but its briefing has since changed."""
        if self.proc is None:
            return False
        if self.used:
            return time.time() - self.last > WARM_IDLE
        now = (_lightd_text("/context"), _lightd_text("/levers"))
        return now != self.brief and not any(t.startswith("(") for t in now)

    def ensure(self):
        if self.proc is None or self.proc.poll() is not None:
            self._spawn()

    def ask(self, prompt, voice):
        if not self.lock.acquire(blocking=False):
            return None, "Claude is still answering the last one"
        try:
            if self._stale_now():
                self.kill()                 # stale conversation: start over
            self.ensure()
            if not self.ready.wait(timeout=60):
                raise RuntimeError("Claude did not get ready in time")
            run_id = time.strftime("%Y%m%d-%H%M%S")
            run = Run(run_id, prompt)
            run.warm = self
            with RUNS_LOCK:
                RUNS[run_id] = run
                RUN_ORDER.append(run_id)
                for old in list(RUNS):
                    if old not in RUN_ORDER:
                        RUNS.pop(old, None)
            text = "Request: %s\n\nLive right now:\n%s" % (prompt, _compact_live())
            if voice:
                text += VOICE_NOTE
            self.run = run
            self._write(text)
            self.used = True
            self.last = time.time()
            return run, None
        except Exception as e:
            self.run = None
            self.lock.release()
            return None, str(e)

    def kill(self):
        proc, self.proc = self.proc, None
        self.ready.clear()
        if proc:
            try:
                proc.terminate()
            except Exception:
                pass

    def keeper(self):
        """Keep one primed and waiting; replace a used conversation once it goes idle."""
        while True:
            try:
                idle = time.time() - self.last
                if self.run is None and self.lock.acquire(blocking=False):
                    try:
                        if self.proc is not None and self.used and idle > WARM_IDLE:
                            self.kill()
                        self.ensure()
                    finally:
                        self.lock.release()
            except Exception as e:
                sys.stderr.write("warm claude: %s\n" % e)
            time.sleep(20)


WARM_CLAUDE = Warm()


def launch_beatsaber():
    bat = CFG.get("beatsaber_ui") or ""
    if not bat or not Path(bat).exists():
        return False, "song browser not found at " + str(bat)
    try:
        subprocess.Popen(["cmd", "/c", "start", "", bat], cwd=str(Path(bat).parent))
        return True, "launching"
    except Exception as e:
        return False, str(e)


class Server(ThreadingHTTPServer):
    # Windows will happily let a second process bind the same port when this is
    # on, and then requests land on whichever instance answers first - half of
    # them on stale code. Fail loudly instead.
    # On Linux SO_REUSEADDR never allows two listeners; it only stops a closing connection
    # (FIN-WAIT from the bar) blocking a restart for minutes (2026-12-17).
    allow_reuse_address = os.name != "nt"
    daemon_threads = True


## ---- VeSync: today's calories and the weight trend, for the bar ----------
# Calories are read live (cached 90 s) so the evening reminders on the bar act
# on what is logged now, not on the hourly task's last pass. Weigh-ins come
# from vesync_weights.json, which the hourly "Lights VeSync" task keeps fresh.
VS = {"at": 0, "body": None, "relogin": 0}
VS_LOCK = threading.Lock()

def vesync_state():
    with VS_LOCK:
        if VS["body"] and time.time() - VS["at"] < 90:
            return VS["body"]
        out = {"ok": False}
        try:
            import vesync_raw
            r = vesync_raw.call("/cloud/v1/getDailyIntakeCalorieByApp")
            if r.get("code") == 0:
                x = r["result"]
                out = {"ok": True, "kcal": x.get("calorieK") or 0, "goal": x.get("goalCaloriesK"),
                       "exercise": x.get("exerciseKcalTotal") or 0}
                # Keep the day's row current, same file the hourly task writes.
                f = HERE / "vesync_calories.json"
                try: cal = json.loads(f.read_text())
                except Exception: cal = {"days": {}}
                row = cal.setdefault("days", {}).setdefault(time.strftime("%Y-%m-%d"), {})
                row.update({"kcal": out["kcal"], "goal": out["goal"], "exercise": out["exercise"], "at": int(time.time())})
                f.write_text(json.dumps(cal, indent=1))
            elif time.time() - VS["relogin"] > 1800:
                # The saved session was refused: the hourly script logs in again.
                VS["relogin"] = time.time()
                subprocess.Popen([str(HERE / "vesync-daily.sh")], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except Exception as e:
            out = {"ok": False, "error": type(e).__name__}
        try:
            w = json.loads((HERE / "vesync_weights.json").read_text())["weights"]
            if w:
                last = w[-1]
                week = [x for x in w if x["t"] >= last["t"] - 7 * 86400]
                base = week[0] if len(week) > 1 else next((x for x in reversed(w) if x["t"] < last["t"] - 86400), None)
                out["weight"] = {"lb": last["lb"], "t": last["t"],
                                 "week": round(last["lb"] - base["lb"], 1) if base else None}
        except Exception:
            pass
        VS.update(at=time.time(), body=out)
        return out


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        sys.stderr.write("  " + (fmt % args) + "\n")

    def send_json(self, status, obj):
        self.send_bytes(status, json.dumps(obj).encode(), "application/json")

    def send_bytes(self, status, data, ctype, cookie=None):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        if cookie:
            self.send_header("Set-Cookie", cookie)
        # The bridge is called from an extension's own origin, so its answers
        # need the header the preflight above promised. Nothing else on this
        # server is cross-origin readable.
        if self.path.startswith("/api/media/browser"):
            self.send_header("Access-Control-Allow-Origin", self.headers.get("Origin", "*"))
        try:
            self.end_headers()
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionAbortedError, ConnectionResetError):
            self.close_connection = True

    def read_body(self):
        n = int(self.headers.get("Content-Length") or 0)
        return self.rfile.read(n) if n else None

    # ---- to-do list (tasks.py, 2026-12-15) -----------------------------
    # These change the user's Google account, so: LAN/loopback/Tailscale only, and no cross-site requests.
    def tasks_ok(self):
        try:
            ip = ipaddress.ip_address(self.client_address[0])
            near = ip.is_private or ip.is_loopback or ip in ipaddress.ip_network("100.64.0.0/10")
        except ValueError:
            near = False
        return near and self.ours()

    # Every write on this server, not only the to-dos (2026-12-23). A page on any
    # website can POST here from a browser in this apartment without being able to
    # read the answer, and /api/claude runs Claude on this machine. curl and the
    # phone send no Origin and pass. The Host check stops a website that points its
    # own name at this address.
    def host_ok(self):
        host = (self.headers.get("Host") or "").lower()
        name = re.sub(r":\d+$", "", host).strip("[]")
        try:
            ipaddress.ip_address(name)
        except ValueError:
            mine = socket.gethostname().lower()
            if name not in ("localhost", mine) and not re.fullmatch(
                    re.escape(mine) + r"\.(local|lan|home|[a-z0-9-]+\.ts\.net)", name):
                return False
        return True

    def ours(self):
        if not self.host_ok():
            return False
        host = (self.headers.get("Host") or "").lower()
        origin = self.headers.get("Origin")
        if origin and urllib.parse.urlsplit(origin).netloc.lower() != host:
            return False
        return self.headers.get("Sec-Fetch-Site") not in ("cross-site", "same-site")

    def refused(self):
        """True if this write came from somewhere else, and was answered."""
        if self.ours():
            return False
        self.close_connection = True        # its body was not read
        sys.stderr.write("refused %s %s from %s (origin %s)\n" % (
            self.command, self.path, self.client_address[0], self.headers.get("Origin")))
        self.send_json(403, {"detail": "not from here"})
        return True

    def unapproved(self):
        """True if this browser may not use Claude, and was answered."""
        if self.host_ok() and approve.allowed(self.client_address[0], self.headers.get("Cookie")):
            return False
        self.send_json(403, {"ok": False, "detail": approve.NOT_YET})
        return True

    # ---- photos of food into the VeSync diary (foodlog.py, 2026-12-23) ---
    def food_route(self, method, p, body):
        if not self.tasks_ok():
            return self.send_json(403, {"detail": "not from here"})
        try:
            if method == "GET" and p == "/food":
                return self.send_bytes(200, (HERE / "food.html").read_bytes(), "text/html; charset=utf-8")
            import foodlog
            if method == "GET" and p == "/api/food/day":
                return self.send_json(200, foodlog.today())
            if method != "POST":
                return self.send_json(404, {"detail": "no such route"})
            if (self.headers.get("Content-Type") or "").split(";")[0].strip() != "application/json":
                return self.send_json(415, {"detail": "json only"})
            req = json.loads(body or b"{}")
            if p == "/api/food/read":
                exe = CFG.get("claude_exe") or shutil.which("claude")
                return self.send_json(200, foodlog.read(foodlog.images_from(req), req.get("note"), exe))
            if p.startswith("/api/food/chat/"):        # the Discord bot, through control.py (foodchat.py)
                if not ipaddress.ip_address(self.client_address[0]).is_loopback:
                    return self.send_json(403, {"detail": "not from here"})
                import foodchat
                if p.endswith("/read"):
                    exe = CFG.get("claude_exe") or shutil.which("claude")
                    return self.send_json(200, foodchat.read(foodlog.images_from(req), req.get("note"), exe))
                r = foodchat.act(req.get("ticket"), req.get("do"), req.get("value"))
                VS["at"] = 0
                return self.send_json(200, r)
            if p in ("/api/food/add", "/api/food/undo"):
                r = foodlog.add(req) if p.endswith("add") else foodlog.undo(str(req.get("id")))
                VS["at"] = 0                       # the bar's calorie line reads afresh
                return self.send_json(200, r)
            return self.send_json(404, {"detail": "no such route"})
        except (ValueError, KeyError, AttributeError) as e:
            return self.send_json(400, {"detail": str(e) or "bad request"})
        except Exception as e:
            sys.stderr.write("food: %s %s\n" % (type(e).__name__, str(e)[:300]))
            return self.send_json(502, {"detail": "Could not reach %s. Try again." % ("VeSync" if p.endswith(("add", "undo", "day")) else "Claude")})

    def tasks_route(self, method, p, q, body):
        import tasks
        if not self.tasks_ok():
            return self.send_json(403, {"detail": "not from here"})
        redirect = "http://127.0.0.1:%d/api/tasks/oauth" % self.server.server_address[1]
        try:
            if p.startswith("/api/tasks/chat/"):       # the Discord bot, through control.py (todochat.py)
                if method != "POST" or not ipaddress.ip_address(self.client_address[0]).is_loopback:
                    return self.send_json(403, {"detail": "not from here"})
                import todochat
                req = json.loads(body or b"{}")
                if p.endswith("/read"):
                    return self.send_json(200, {"cards": [todochat.read(req.get("text"), CFG.get("claude_exe") or shutil.which("claude"))]})
                return self.send_json(200, todochat.act(req.get("ticket"), req.get("do"), req.get("value")))
            if method == "GET" and p == "/api/tasks":
                return self.send_json(200, tasks.get())
            if method == "GET" and p == "/tasks/connect":
                return self.send_bytes(200, tasks_connect_page(tasks, redirect).encode(), "text/html; charset=utf-8")
            if method == "GET" and p == "/api/tasks/oauth":
                qs = urllib.parse.parse_qs(q)
                if "code" not in qs:
                    return self.send_bytes(400, b"No code from Google.", "text/plain")
                tasks.exchange(qs["code"][0], redirect)
                return self.send_bytes(200, b"<h2 style='font-family:sans-serif'>Google Tasks connected. You can close this tab.</h2>", "text/html")
            if method != "POST":
                return self.send_json(405, {"detail": "method"})
            if (self.headers.get("Content-Type") or "").split(";")[0].strip() != "application/json":
                return self.send_json(415, {"detail": "json only"})
            req = json.loads(body or b"{}")
            if p == "/api/tasks":
                return self.send_json(200, {"ok": True, "task": tasks.add(req.get("title"), req.get("due"), req.get("link"))})
            if p == "/api/tasks/client":
                tasks.set_client(req.get("json") or "")
                return self.send_json(200, {"ok": True, "url": tasks.auth_url(redirect)})
            if p == "/api/tasks/oauth-paste":
                qs = urllib.parse.parse_qs(urllib.parse.urlsplit((req.get("url") or "").strip()).query)
                if "code" not in qs:
                    return self.send_json(400, {"detail": "that address has no code= in it"})
                tasks.exchange(qs["code"][0], redirect)
                return self.send_json(200, {"ok": True})
            m = re.fullmatch(r"/api/tasks/([A-Za-z0-9_-]{1,200})/(done|undo)", p)
            if m:
                return self.send_json(200, {"ok": tasks.set_done(m.group(1), m.group(2) == "done")})
            return self.send_json(404, {"detail": "no such route"})
        except ValueError as e:
            return self.send_json(400, {"detail": str(e)})
        except Exception as e:
            sys.stderr.write("tasks: %s %s\n" % (type(e).__name__, e))
            return self.send_json(502, {"detail": "Google Tasks: %s" % type(e).__name__})

    # ---- routing -------------------------------------------------------
    def do_GET(self):
        # Reads too (2026-12-24): a website that points its own name at this
        # address would otherwise be handed everything the page shows.
        if self.headers.get("Host") and not self.host_ok():
            return self.send_json(403, {"detail": "not from here"})
        parts = urllib.parse.urlsplit(self.path)
        p, q = parts.path, parts.query

        if p in ("/", "/index.html"):
            f = HERE / "index.html"
            if not f.exists():
                return self.send_json(404, {"detail": "index.html missing"})
            # The HA address lives in the config, not in the page source.
            body = f.read_bytes().replace(
                b'"__HA_URL__"', json.dumps(CFG.get("ha_url") or "").encode())
            return self.send_bytes(200, body, "text/html; charset=utf-8")

        # Any other .html in this directory, so a diagnostic harness can be
        # loaded same-origin and read the dashboard's own layout.
        if p.endswith(".html") and "/" not in p.strip("/"):
            f = HERE / p.lstrip("/")
            if f.exists():
                return self.send_bytes(200, f.read_bytes(), "text/html; charset=utf-8")

        if p == "/favicon.ico":
            ico = HERE / "lights.ico"
            if ico.exists():
                return self.send_bytes(200, ico.read_bytes(), "image/x-icon")
            return self.send_json(404, {"detail": "no icon"})

        # Home Screen app for a phone. iOS Safari has no fullscreen for a
        # page, so the only way to lose the toolbars is to be launched from a
        # Home Screen icon; this manifest and the icons are what make that
        # icon open the phone view standalone.
        if p in ("/icon-180.png", "/icon-512.png"):
            f = HERE / p.lstrip("/")
            if f.exists():
                return self.send_bytes(200, f.read_bytes(), "image/png")
        if p == "/manifest.webmanifest":
            return self.send_bytes(200, json.dumps({
                "name": "Lights", "short_name": "Lights",
                "start_url": "/?view=phone", "scope": "/",
                "display": "fullscreen", "orientation": "any",
                "background_color": "#000000", "theme_color": "#000000",
                "icons": [{"src": "/icon-180.png", "sizes": "180x180", "type": "image/png"},
                          {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"}],
            }).encode(), "application/manifest+json")

        if p == "/api/config":
            # Deliberately no token. The page never needs it.
            return self.send_json(200, {
                "lightd_url": CFG["lightd_url"],
                "actor": CFG["actor"],
                "beatsaber": bool(CFG.get("beatsaber_ui") and Path(CFG["beatsaber_ui"]).exists()),
                "claude": bool(CFG.get("claude_exe")),
                "has_token": bool(CFG.get("token")),
                # Shown on the console's idle readout. A model name is not a
                # secret and the alternative is the page guessing at it.
                "claude_model": CFG.get("claude_model") or "default",
                "host": socket.gethostname(),
            })

        # The launcher's four keys. No token, like everything else the page
        # reads: this is a preference, and anyone who can load the page can
        # already drive every light in the flat.
        if p == "/api/tasks" or p.startswith("/api/tasks/") or p == "/tasks/connect":
            return self.tasks_route("GET", p, q, None)
        if p == "/food" or p.startswith("/api/food/"):
            return self.food_route("GET", p, None)
        if p == "/api/reminders":
            return self.send_json(200, {"reminders": reminders_list()})
        m = re.fullmatch(r"/api/reminders/say/(r\d+)\.mp3", p)
        if m:
            audio = REM_AUDIO.get(m.group(1))
            if not audio:
                return self.send_json(404, {"detail": "no audio"})
            return self.send_bytes(200, audio, "audio/mpeg")

        if p == "/api/favourites":
            return self.send_json(200, {"favourites": favourites()})

        if p == "/approve":
            return self.send_bytes(200, approve.page(self.client_address[0], self.headers.get("Cookie")),
                                   "text/html; charset=utf-8")
        if p.startswith("/api/claude/") and self.unapproved():
            return

        if p == "/api/claude/runs":
            with RUNS_LOCK:
                return self.send_json(200, {"runs": [RUNS[r].summary()
                                                     for r in reversed(RUN_ORDER)
                                                     if r in RUNS]})

        if p == "/api/claude/stream":
            run_id = urllib.parse.parse_qs(q).get("id", [""])[0]
            return self.stream_run(run_id)

        if p == "/api/media/local":
            status, body = media_agent("GET", "/session")
            if status == 200 and "agent" not in body:
                body["agent"] = True
            return self.send_json(200 if status == 200 else status, body)

        # What the main PC's browser is playing, for the media widget. No token
        # on the read: anyone who can load this page can already drive every
        # light in the apartment, so the title of a video is not the line worth
        # defending. The write is the one that carries a secret.
        if p == "/api/media/browser":
            st = browser_state()
            return self.send_json(200, st or {"found": False, "bridge": False})

        # The daily window (?view=window): its script, the list of days, the
        # scene scripts and official art. Only those - daily/ also holds a
        # Claude settings file and run logs, and none of that is the page's.
        if p.startswith("/daily/"):
            return self.send_daily(p)

        if p == "/api/vesync":
            return self.send_json(200, vesync_state())

        if p.startswith("/api/lightd/"):
            return self.proxy("GET", p[len("/api/lightd"):], q, None)

        return self.send_json(404, {"detail": "no route " + p})

    DAILY_TYPES = {".js": "text/javascript; charset=utf-8", ".json": "application/json",
                   ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
                   ".webp": "image/webp"}
    DAILY_DIRS = ("scenes", "reference", "art")

    def send_daily(self, p):
        root = (HERE / "daily").resolve()
        try:
            f = (root / urllib.parse.unquote(p[len("/daily/"):])).resolve()
            rel = f.relative_to(root)            # raises if it escapes daily/
        except (ValueError, OSError):
            return self.send_json(404, {"detail": "no such daily file"})
        ctype = self.DAILY_TYPES.get(f.suffix.lower())
        allowed = (len(rel.parts) == 1 and rel.name in ("window.js", "theme-art.js", "days.json", "cycle.json")) or \
                  (len(rel.parts) > 1 and rel.parts[0] in self.DAILY_DIRS)
        if not (ctype and allowed and f.is_file()):
            return self.send_json(404, {"detail": "no such daily file"})
        return self.send_bytes(200, f.read_bytes(), ctype)

    def stream_run(self, run_id):
        """Server-sent events for one Claude run, replayed from the start.

        Replaying matters: the tablet may connect after the run began, or
        reconnect after its screen slept, and half a transcript is worse than
        none.
        """
        with RUNS_LOCK:
            run = RUNS.get(run_id)
        if not run:
            return self.send_json(404, {"detail": "no such run"})

        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Accel-Buffering", "no")
        self.send_header("Connection", "close")
        self.end_headers()

        sent = 0
        try:
            while True:
                with run.cond:
                    if len(run.events) <= sent and not run.done:
                        run.cond.wait(timeout=10.0)
                    batch = run.events[sent:]
                    finished = run.done
                    sent += len(batch)
                if not batch and not finished:
                    # Keep-alive: a long tool call looks idle, and an idle stream
                    # gets dropped by phone browsers. Written with the lock free,
                    # so one sleeping tablet cannot stall the run itself.
                    self.wfile.write(b": keepalive\n\n")
                for obj in batch:
                    payload = json.dumps(obj, ensure_ascii=False)
                    self.wfile.write(("data: %s\n\n" % payload).encode("utf-8"))
                self.wfile.flush()
                if finished and sent >= len(run.events):
                    end = {"type": "dashboard_done", "error": run.error,
                           "seconds": round(time.time() - run.started, 1)}
                    self.wfile.write(("data: %s\n\n" % json.dumps(end)).encode())
                    self.wfile.flush()
                    return
        except (BrokenPipeError, ConnectionAbortedError, ConnectionResetError):
            return          # the tablet slept; the run carries on regardless

    def do_POST(self):
        parts = urllib.parse.urlsplit(self.path)
        p, q = parts.path, parts.query
        # The browser bridge is posted by an extension and has its own token.
        if p != "/api/media/browser" and self.refused():
            return
        body = self.read_body()

        # Which devices may use Claude here: approve.py, page /approve.
        if p == "/api/approve/request":
            return self.send_json(*approve.request(self.client_address[0]))
        if p == "/api/approve/confirm":
            try:
                code = json.loads(body or b"{}").get("code", "")
            except Exception:
                code = ""
            st, out, cookie = approve.confirm(self.client_address[0], code)
            return self.send_bytes(st, json.dumps(out).encode(), "application/json", cookie)
        if (p == "/api/claude" or p.startswith("/api/claude/")) and self.unapproved():
            return

        if p == "/api/claude":
            try:
                req = json.loads(body or b"{}")
            except Exception:
                req = {}
            prompt = (req.get("prompt") or "").strip()
            if not prompt:
                return self.send_json(400, {"detail": "empty prompt"})
            voice = bool(req.get("voice"))
            run, err = WARM_CLAUDE.ask(prompt, voice)
            if err and "still answering" not in err:
                sys.stderr.write("warm claude unavailable (%s); one-shot instead\n" % err)
                run, err = start_claude(prompt, voice=voice,
                                        resume=(req.get("session") or None))
            if err:
                return self.send_json(409, {"ok": False, "detail": err})
            return self.send_json(200, {"ok": True, "id": run.id,
                                        "stream": "/api/claude/stream?id=" + run.id})

        if p == "/api/tasks" or p.startswith("/api/tasks/"):
            return self.tasks_route("POST", p, q, body)
        if p.startswith("/api/food/"):
            return self.food_route("POST", p, body)
        if p == "/api/reminders":
            try:
                return self.send_json(200, {"ok": True, "reminder": reminders_add(json.loads(body or b"{}"))})
            except Exception as e:
                return self.send_json(400, {"detail": str(e)})
        m = re.fullmatch(r"/api/reminders/(r\d+)/done", p)
        if m:
            ok = reminders_done(m.group(1))
            return self.send_json(200 if ok else 404, {"ok": ok})

        if p == "/api/bulk":
            try:
                req = json.loads(body or b"{}")
            except Exception:
                return self.send_json(400, {"detail": "bad json"})
            st, out = bulk(req)
            return self.send_json(st, out)

        if p == "/api/tts":
            try:
                text = (json.loads(body or b"{}").get("text") or "").strip()[:1200]
            except Exception:
                text = ""
            if not text:
                return self.send_json(400, {"detail": "empty text"})
            try:
                return self.send_bytes(200, tts_mp3(text), "audio/mpeg")
            except Exception as e:
                return self.send_json(502, {"detail": str(e)})

        if p == "/api/claude/stop":
            run_id = (json.loads(body or b"{}").get("id") or "")
            with RUNS_LOCK:
                run = RUNS.get(run_id)
            if run and getattr(run, "warm", None):
                run.warm.kill()
                return self.send_json(200, {"ok": True, "stopped": run_id})
            if not run or not run.proc:
                return self.send_json(404, {"detail": "no such run"})
            try:
                run.proc.terminate()
                return self.send_json(200, {"ok": True, "stopped": run_id})
            except Exception as e:
                return self.send_json(500, {"detail": str(e)})

        if p.startswith("/api/media/local/"):
            action = p[len("/api/media/local/"):].strip("/").lower()
            if action not in ("play", "pause", "playpause", "next", "previous",
                              "volume", "mute", "unmute"):
                return self.send_json(400, {"detail": "unknown action " + action})
            try:
                payload = json.loads(body or b"{}")
            except ValueError:
                payload = {}
            status, out = media_agent("POST", "/" + action, payload)
            return self.send_json(status, out)

        if p == "/api/favourites":
            try:
                payload = json.loads(body or b"{}")
            except ValueError:
                return self.send_json(400, {"detail": "bad json"})
            got = payload.get("favourites")
            if not isinstance(got, list):
                return self.send_json(400, {"detail": "favourites must be a list"})
            return self.send_json(200, {"favourites": save_favourites(got)})

        # ---- the browser bridge ----------------------------------------
        # One exchange, both directions: the extension says what it is playing
        # and is handed whatever the panel pressed since it last checked.
        if p == "/api/media/browser":
            client = self.client_address[0]
            if any(client.startswith(x) for x in BLOCKED_PREFIXES):
                return self.send_json(403, {"detail": "not from here"})
            try:
                payload = json.loads(body or b"{}")
            except ValueError:
                return self.send_json(400, {"detail": "bad json"})
            want = CFG.get("browser_token") or ""
            got = payload.get("token") or self.headers.get("X-Bridge-Token") or ""
            # compare_digest so a wrong token cannot be found a character at a
            # time by timing the answer.
            import hmac
            if not want or not hmac.compare_digest(str(got), want):
                return self.send_json(403, {"detail": "bad bridge token"})
            with BROWSER_LOCK:
                BROWSER["state"] = payload.get("state") or None
                BROWSER["at"]    = time.time()
                BROWSER["who"]   = str(payload.get("host") or client)
                queued, BROWSER["queue"] = BROWSER["queue"], []
            return self.send_json(200, {"ok": True, "commands": queued})

        if p.startswith("/api/media/browser/"):
            action = p[len("/api/media/browser/"):].strip("/").lower()
            if action not in ("play", "pause", "playpause", "next", "previous",
                              "volume", "mute", "unmute"):
                return self.send_json(400, {"detail": "unknown action " + action})
            try:
                value = json.loads(body or b"{}").get("value")
            except ValueError:
                value = None
            with BROWSER_LOCK:
                # Checked inline rather than through browser_state(): that
                # helper takes this same lock, and threading.Lock is not
                # reentrant - calling it here would deadlock the request.
                fresh = BROWSER["state"] and time.time() - BROWSER["at"] <= BROWSER_TTL
                if not fresh:
                    return self.send_json(409, {"ok": False, "detail": "no browser bridge"})
                # Bounded: if the extension has gone away, commands must not
                # pile up and then all fire at once when it comes back.
                BROWSER["queue"] = (BROWSER["queue"] + [{"action": action, "value": value}])[-8:]
            return self.send_json(200, {"ok": True, "queued": action})

        if p == "/api/beatsaber":
            ok, info = launch_beatsaber()
            return self.send_json(200 if ok else 500, {"ok": ok, "detail": info})

        if p.startswith("/api/lightd/"):
            return self.proxy("POST", p[len("/api/lightd"):], q, body)

        return self.send_json(404, {"detail": "no route " + p})

    def do_OPTIONS(self):
        """Preflight, for the browser bridge only.

        A Chrome extension with this host in its permissions is normally
        exempt from CORS, but Brave and any future MV3 change are not promises
        - and answering a preflight for these two paths costs nothing. Every
        other path is left to fail the check, which is what keeps a random web
        page from posting here.
        """
        p = urllib.parse.urlsplit(self.path).path
        if not p.startswith("/api/media/browser"):
            return self.send_json(404, {"detail": "no route"})
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", self.headers.get("Origin", "*"))
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Bridge-Token")
        self.send_header("Access-Control-Allow-Methods", "GET, POST")
        self.send_header("Access-Control-Max-Age", "600")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_PUT(self):
        # Was missing, so PUT /themes/{id} and PUT /daycycle/config - the two
        # ways the dashboard writes rather than reads - came back 501 from
        # BaseHTTPRequestHandler before ever reaching lightd.
        if self.refused():
            return
        parts = urllib.parse.urlsplit(self.path)
        if parts.path.startswith("/api/lightd/"):
            return self.proxy("PUT", parts.path[len("/api/lightd"):], parts.query, self.read_body())
        return self.send_json(404, {"detail": "no route"})

    def do_PATCH(self):
        if self.refused():
            return
        parts = urllib.parse.urlsplit(self.path)
        if parts.path.startswith("/api/lightd/"):
            return self.proxy("PATCH", parts.path[len("/api/lightd"):], parts.query, self.read_body())
        return self.send_json(404, {"detail": "no route"})

    def do_DELETE(self):
        if self.refused():
            return
        parts = urllib.parse.urlsplit(self.path)
        m = re.fullmatch(r"/api/reminders/(r\d+)", parts.path)
        if m:
            ok = reminders_done(m.group(1), delete=True)
            return self.send_json(200 if ok else 404, {"ok": ok})
        if parts.path.startswith("/api/lightd/"):
            return self.proxy("DELETE", parts.path[len("/api/lightd"):], parts.query, self.read_body())
        return self.send_json(404, {"detail": "no route"})

    def proxy(self, method, path, query, body):
        if method == "GET" and not query:
            hit = cached(path)
            if hit:
                return self.send_bytes(hit[0], hit[1], hit[2])
        if not rate_ok():
            return self.send_json(429, {"detail": "local rate guard: over 100 req/min to lightd"})
        t0 = time.time()
        status, data, ctype = lightd(method, path, query, body)
        sys.stderr.write("  -> lightd %s %s%s  %s  %.1fs\n" % (
            method, path, ("?" + query) if query else "", status, time.time() - t0))
        if status >= 400:
            sys.stderr.write("     %s\n" % data[:300].decode("utf-8", "replace"))
        if method != "GET":
            with CACHE_LOCK:
                CACHE.clear(); CACHE_GEN[0] += 1
        self.send_bytes(status, data, ctype)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=CFG.get("port", 8790))
    ap.add_argument("--host", default=CFG.get("host", "0.0.0.0"))
    ap.add_argument("--no-browser", action="store_true")
    a = ap.parse_args()

    if not CFG.get("token"):
        print("no token in lightd.config.json - the dashboard will read nothing")
    ensure_browser_token()      # made once, then it lives in the config file
    try:
        srv = Server((a.host, a.port), Handler)
    except OSError as e:
        print("cannot bind %s:%d: %s" % (a.host, a.port, e))
        print("another dashboard is already running - use it, or close it first.")
        return
    url = "http://127.0.0.1:%d/" % a.port
    print("dashboard  " + url)
    if a.host == "0.0.0.0":
        import socket as _s
        try:
            probe = _s.socket(_s.AF_INET, _s.SOCK_DGRAM)
            probe.connect(("8.8.8.8", 80))
            print("on the wall  http://%s:%d/" % (probe.getsockname()[0], a.port))
            probe.close()
        except Exception:
            pass
    print("lightd     %s  (actor %s)" % (CFG["lightd_url"], CFG["actor"]))
    print("claude     %s" % (CFG.get("claude_exe") or "not found"))
    threading.Thread(target=WARM_CLAUDE.keeper, daemon=True).start()
    threading.Thread(target=reminders_loop, daemon=True).start()
    if not a.no_browser:
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nstopped")


if __name__ == "__main__":
    main()
