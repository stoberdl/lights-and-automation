"""Which devices may use the dashboard's Claude (2026-12-25).

/api/claude runs Claude on this machine, and it used to answer anyone on the home Wi-Fi. Now a browser needs
a cookie. To get one, open /approve on that device: a 6-digit code goes to the owner's Discord DMs, and typing
it in approves that browser. Programs on this machine (loopback) need nothing.
Only hashes of the cookies are stored, in ~/.config/lights/approved.json; delete the file to sign every device out.
"""
import hashlib, hmac, ipaddress, json, os, secrets, subprocess, threading, time
from http.cookies import SimpleCookie
from pathlib import Path

STORE = Path.home() / ".config/lights/approved.json"
SENDER = ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=8", "ubuntu-vm", ".local/bin/owner-dm"]
COOKIE, MAX_AGE = "lights_device", 400 * 86400          # browsers cap cookies at 400 days
CODE_LIFE, TRIES, GAP = 300, 5, 60
_lock = threading.Lock()
_code = {"value": None, "until": 0.0, "tries": 0, "sent": 0.0}
NOT_YET = "This device isn't approved for Claude yet. Open /approve on it once."


def _hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def _load():
    try:
        return json.loads(STORE.read_text())
    except (OSError, ValueError):
        return {}


def allowed(client_ip, cookie_header):
    try:
        if ipaddress.ip_address(client_ip).is_loopback:
            return True
        c = SimpleCookie(cookie_header or "").get(COOKIE)
    except Exception:
        return False
    return bool(c and c.value) and _hash(c.value) in _load()


def _dm(text):
    try:
        return subprocess.run(SENDER, input=text, text=True, capture_output=True, timeout=45).returncode == 0
    except Exception:
        return False


def request(client_ip):
    """-> (status, body)"""
    with _lock:
        wait = GAP - (time.time() - _code["sent"])
        if wait > 0:
            return 429, {"detail": f"A code was just sent. Try again in {int(wait) + 1} s."}
        value = f"{secrets.randbelow(10**6):06d}"
        _code.update(value=value, until=time.time() + CODE_LIFE, tries=0, sent=time.time())
    if _dm(f"🔑 {value} lets the device at {client_ip} use the dashboard's Claude (5 min). Not you? Ignore this."):
        return 200, {"ok": True}
    with _lock:
        _code.update(value=None, sent=0.0)
    return 502, {"detail": "Couldn't reach the Discord bot, so no code was sent."}


def confirm(client_ip, given):
    """-> (status, body, cookie or None)"""
    with _lock:
        if not _code["value"] or time.time() > _code["until"] or _code["tries"] >= TRIES:
            return 403, {"detail": "That code has expired. Send a new one."}, None
        _code["tries"] += 1
        if not hmac.compare_digest(_code["value"], "".join(c for c in str(given) if c in "0123456789")):
            return 403, {"detail": "Wrong code."}, None
        _code["value"] = None
        token, known = secrets.token_urlsafe(32), _load()
        known[_hash(token)] = {"from": client_ip, "at": time.strftime("%F %T")}
        STORE.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        tmp = STORE.with_suffix(".tmp")
        with os.fdopen(os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w") as f:
            json.dump(known, f, indent=1)
        tmp.replace(STORE)
    return 200, {"ok": True}, f"{COOKIE}={token}; Path=/; Max-Age={MAX_AGE}; HttpOnly; SameSite=Strict"


PAGE = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Approve this device</title><style>
*{box-sizing:border-box}body{margin:0;background:#11151f;color:#eef1f8;font:17px/1.45 system-ui,sans-serif;padding:24px 16px}
main{max-width:420px;margin:auto;display:grid;gap:14px}h1{font-size:24px;margin:0}p{margin:0;color:#a3adc2}
button,input{font:600 17px system-ui;border-radius:14px;min-height:50px;width:100%;padding:0 16px;color:#fff}
button{border:0;background:#3f7ff0;cursor:pointer}input{background:#1b2233;border:1px solid #36415a;text-align:center;letter-spacing:.3em}
button:focus-visible,input:focus-visible{outline:3px solid #8db6ff;outline-offset:2px}form{display:grid;gap:14px}[hidden]{display:none!important}</style>
<main><h1>Approve this device</h1><p id="msg" aria-live="polite">STATUS</p><button id="get">Send me a code on Discord</button>
<form id="f" hidden><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="6-digit code"><button>Approve</button></form></main>
<script>
const $=s=>document.querySelector(s),say=t=>{$("#msg").textContent=t};
async function post(u,b){const r=await fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b||{})});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.detail||"That didn't work.");return j}
$("#get").onclick=async()=>{say("Sending…");try{await post("/api/approve/request");say("Check your Discord DMs. The code works for 5 minutes.");$("#f").hidden=false;$("#code").focus()}catch(e){say(e.message)}};
$("#f").onsubmit=async e=>{e.preventDefault();try{await post("/api/approve/confirm",{code:$("#code").value});say("Approved. You can go back to the dashboard.");$("#f").hidden=$("#get").hidden=true}catch(e){say(e.message)}};
</script></html>"""


def page(client_ip, cookie_header):
    done = allowed(client_ip, cookie_header)
    return PAGE.replace("STATUS", "This device is already approved." if done
                        else "Only approved devices can use the dashboard's Claude.").encode()
