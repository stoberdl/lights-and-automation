"""To-do list for the bar (2026-12-15, apartment-bar handoff Part 3).

Google Tasks is the store, so "Hey Google, set a task: ..." lands on the bar. serve.py talks to the Tasks API;
the browser never sees a token. Secrets live in ~/.config/lights/google-tasks.json (0600, outside the repo):
    {"client_id", "client_secret", "refresh_token", "list_id"}
Until that file has a refresh token, to-dos are kept in tasks.json next to this file (gitignored) so the panel
works from day one; on the first successful Google sign-in those are copied into Google Tasks once.

Google stores only a due DATE (no time). It arrives as midnight UTC, so it is kept as the plain "YYYY-MM-DD".
"""
import json, re, os, threading, time, urllib.parse, urllib.request, urllib.error
from pathlib import Path

HERE = Path(__file__).resolve().parent
SECRET = Path.home() / ".config" / "lights" / "google-tasks.json"
LOCAL = HERE / "tasks.json"
SCOPE = "https://www.googleapis.com/auth/tasks"
API = "https://tasks.googleapis.com/tasks/v1"
CACHE_S = 30
LOCK = threading.Lock()
_cache = {"at": 0, "good": None, "good_at": 0}
_tok = {"access": None, "exp": 0}


# ---------------------------------------------------------------- secrets
def _secret():
    try:
        return json.loads(SECRET.read_text())
    except Exception:
        return {}

def _save_secret(d):
    SECRET.parent.mkdir(parents=True, exist_ok=True)
    os.chmod(SECRET.parent, 0o700)
    tmp = SECRET.with_suffix(".tmp")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        json.dump(d, f, indent=2)
    os.replace(tmp, SECRET)

def mode():
    s = _secret()
    if s.get("refresh_token"):
        return "google"
    return "local"

def has_client():
    s = _secret()
    return bool(s.get("client_id") and s.get("client_secret"))

def set_client(raw):
    """raw: the client JSON Google Cloud lets you download ({"installed": {...}} or {"web": {...}})."""
    j = json.loads(raw) if isinstance(raw, (str, bytes)) else raw
    c = j.get("installed") or j.get("web") or j
    if not c.get("client_id") or not c.get("client_secret"):
        raise ValueError("that file has no client_id / client_secret")
    s = _secret()
    s.update(client_id=c["client_id"], client_secret=c["client_secret"])
    s.pop("refresh_token", None)
    _save_secret(s)


# ---------------------------------------------------------------- oauth
def auth_url(redirect):
    s = _secret()
    return "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
        "client_id": s["client_id"], "redirect_uri": redirect, "response_type": "code",
        "scope": SCOPE, "access_type": "offline", "prompt": "consent"})

def _post_form(url, data):
    req = urllib.request.Request(url, data=urllib.parse.urlencode(data).encode(),
                                 headers={"Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read())

def exchange(code, redirect):
    s = _secret()
    j = _post_form("https://oauth2.googleapis.com/token", {
        "code": code, "client_id": s["client_id"], "client_secret": s["client_secret"],
        "redirect_uri": redirect, "grant_type": "authorization_code"})
    if not j.get("refresh_token"):
        raise ValueError("Google gave no refresh token; remove the app's access at myaccount.google.com and try again")
    s["refresh_token"] = j["refresh_token"]
    s.pop("signin_needed", None)
    _save_secret(s)
    _tok.update(access=j.get("access_token"), exp=time.time() + int(j.get("expires_in", 0)) - 60)
    _cache.update(at=0)
    _migrate_local()

class SignIn(Exception):
    pass

def _access():
    if _tok["access"] and time.time() < _tok["exp"]:
        return _tok["access"]
    s = _secret()
    try:
        j = _post_form("https://oauth2.googleapis.com/token", {
            "client_id": s["client_id"], "client_secret": s["client_secret"],
            "refresh_token": s["refresh_token"], "grant_type": "refresh_token"})
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")
        if e.code in (400, 401) and "invalid_grant" in body:
            s["signin_needed"] = True; _save_secret(s)
            raise SignIn()
        raise
    _tok.update(access=j["access_token"], exp=time.time() + int(j.get("expires_in", 3600)) - 60)
    return _tok["access"]

def _g(method, path, body=None, query=None):
    url = API + path + ("?" + urllib.parse.urlencode(query) if query else "")
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        "Authorization": "Bearer " + _access(), "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=15) as r:
        raw = r.read()
    return json.loads(raw) if raw else {}

def _list_id():
    return _secret().get("list_id") or "@default"


# ---------------------------------------------------------------- local store
def _local():
    try:
        v = json.loads(LOCAL.read_text())
        return v if isinstance(v, list) else []
    except Exception:
        return []

def _local_save(items):
    tmp = LOCAL.with_suffix(".tmp")
    tmp.write_text(json.dumps(items, indent=2))
    os.replace(tmp, LOCAL)

def _migrate_local():
    items = [t for t in _local() if not t.get("done")]
    left = []
    for t in items:
        try:
            body = {"title": t["title"], **({"notes": t["link"]} if t.get("link") else {})}
            if t.get("due"): body["due"] = t["due"] + "T00:00:00.000Z"
            _g("POST", "/lists/%s/tasks" % _list_id(), body)
        except Exception:
            left.append(t)
    _local_save(left)


# ---------------------------------------------------------------- the routes
def good_link(u):
    """A web address safe to show as a link, or None."""
    u = str(u or "").strip()
    return u.replace("(", "%28").replace(")", "%29") if len(u) <= 500 and re.fullmatch(r"https?://[^\s<>\"\\]+", u) else None

def _clean(t):
    """`link` is kept beside the title: its own field here, the task's notes in Google."""
    r = {"id": t["id"], "title": (t.get("title") or "").strip(), "due": (t.get("due") or "")[:10] or None}
    link = good_link(t.get("link") or (t.get("notes") or "").strip().split("\n")[0])
    return dict(r, link=link) if link else r

def get():
    """{ok, stale, state, list, tasks, updated}. state: google | local | signin"""
    if mode() == "local":
        return {"ok": True, "stale": False, "state": "local", "list": "This dashboard",
                "connect": "/tasks/connect", "tasks": [_clean(t) for t in _local() if not t.get("done")],
                "updated": time.time()}
    with LOCK:
        if time.time() - _cache["at"] < CACHE_S and _cache["good"] is not None:
            return dict(_cache["good"], stale=False)
        _cache["at"] = time.time()
        try:
            out, tok = [], None
            while True:
                q = {"showCompleted": "false", "showHidden": "false", "maxResults": 100}
                if tok: q["pageToken"] = tok
                j = _g("GET", "/lists/%s/tasks" % _list_id(), query=q)
                out += [_clean(t) for t in j.get("items", []) if t.get("status") != "completed" and (t.get("title") or "").strip()]
                tok = j.get("nextPageToken")
                if not tok: break
            res = {"ok": True, "state": "google", "list": _secret().get("list_name") or "Google Tasks",
                   "tasks": out, "updated": time.time()}
            _cache.update(good=res, good_at=time.time())
            return dict(res, stale=False)
        except SignIn:
            last = _cache["good"] or {"tasks": [], "updated": None, "list": "Google Tasks"}
            return dict(last, ok=False, stale=True, state="signin", connect="/tasks/connect")
        except Exception as e:
            last = _cache["good"] or {"tasks": [], "updated": None, "list": "Google Tasks", "state": "google"}
            return dict(last, ok=False, stale=True, error=type(e).__name__)

def add(title, due=None, link=None):
    link = good_link(link)
    title = (title or "").strip()[:500]
    if not title: raise ValueError("empty title")
    if due: due = str(due)[:10]; time.strptime(due, "%Y-%m-%d")
    if mode() == "local":
        items = _local()
        t = {"id": "l%d" % int(time.time() * 1000), "title": title, "due": due, **({"link": link} if link else {})}
        items.append(t); _local_save(items); return _clean(t)
    body = {"title": title, **({"notes": link} if link else {})}
    if due: body["due"] = due + "T00:00:00.000Z"
    t = _g("POST", "/lists/%s/tasks" % _list_id(), body)
    _cache["at"] = 0
    return _clean(t)

def set_done(tid, done):
    if mode() == "local":
        items = _local(); hit = False
        for t in items:
            if t["id"] == tid: t["done"] = bool(done); hit = True
        _local_save(items); return hit
    body = {"status": "completed"} if done else {"status": "needsAction", "completed": None}
    _g("PATCH", "/lists/%s/tasks/%s" % (_list_id(), urllib.parse.quote(tid, safe="")), body)
    _cache["at"] = 0
    return True
