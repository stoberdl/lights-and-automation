#!/usr/bin/env python3
"""Draw every anime loop that plan.json needs and does not have yet, soonest day first, then put finished
scenes on the bar's calendar. Safe to run as often as you like; only one copy works at a time.

build.py              draw what is missing for today and later, then apply
build.py --apply      only connect finished loops to days.json
build.py --status     say what is ready"""
import datetime, fcntl, json, os, re, subprocess, sys, time
from pathlib import Path
here = Path(__file__).resolve().parent; live = Path.home() / "Lights/daily"; store = live / "scenes/anime"; days = live / "days.json"
LOOKS = ("night", "dusk", "day"); py = str(Path.home() / ".venvs/lights/bin/python")
def plan(): return json.loads((here / "plan.json").read_text())
def loop(s, k): return store / f"{s}-{k}.webm.json"     # a plain WebM; the bar's server only hands out .json and pictures
def stale(s, k):
    """Drawn before the look last changed (redraw-before.txt holds that time): still shown, but drawn again."""
    try: return loop(s, k).stat().st_mtime < float((here / "redraw-before.txt").read_text())
    except (OSError, ValueError): return False
def ready(s): return all(loop(s, k).exists() for k in LOOKS)
def rotate(date, s, e):
    """A finished scene also joins the background button's pool for its time of year."""
    path = live / "cycle.json"; text = path.read_text(encoding="utf-8"); cfg = json.loads(text.lstrip("\ufeff")); md = date[5:]
    if f'"anime-{s}"' in text or any(x.get("id") == s and "loop" in x["scene"] for p in cfg["pools"] for x in p["scenes"]): return
    pools = [p for p in cfg["pools"] if (p["from"] <= md <= p["to"] if p["from"] <= p["to"] else md >= p["from"] or md <= p["to"])]
    if not pools: return
    pool = min(pools, key=lambda p: (not p.get("holiday"), len(p["scenes"]))); new = {"id": f"anime-{s}", "name": s.replace("-", " ").capitalize(), "scene": e["scene"], "night": e.get("night") or e["scene"], "fx": [], "nightFx": []}
    at = re.search(r'"id":\s*"%s"\s*,\s*"label"' % re.escape(pool["id"]), text); i = re.compile(r'"scenes":\s*\[').search(text, at.end()).end(); _, end = json.JSONDecoder().raw_decode(text, i - 1); cut = len(text[:end - 1].rstrip())
    out = text[:cut] + (",\n" if pool["scenes"] else "\n") + json.dumps(new, indent=2, ensure_ascii=False) + text[cut:]; pool["scenes"].append(new)
    if json.loads(out.lstrip("\ufeff")) != cfg: return print("rotation check failed, cycle.json left alone")
    t = path.with_suffix(".json.tmp"); t.write_text(out, encoding="utf-8"); os.replace(t, path); print("added to the", pool["id"], "rotation:", s)
def prune(keep=25):
    """Loops are about 200 MB a scene: keep the newest 25 scenes and everything planned from last week on."""
    since = (datetime.date.today() - datetime.timedelta(7)).isoformat(); need = {s for d, s in plan().items() if d >= since}; age = {}
    for f in store.glob("*.webm.json"): age.setdefault(f.name[:-10].rsplit("-", 1)[0], []).append(f)
    for s, fs in sorted(age.items(), key=lambda q: -max(f.stat().st_mtime for f in q[1]))[keep:]:
        if s not in need: [f.unlink() for f in fs]; print("old loops removed:", s)
def apply():
    try: d = json.loads(days.read_text(encoding="utf-8"))
    except (OSError, ValueError) as e: return print("days.json not readable, left alone:", e)
    n = 0
    for date, s in plan().items():
        e = d.get(date)
        if not e or e.get("locked") or not any(loop(s, k).exists() for k in LOOKS): continue
        for part in ("scene", "night"):
            if isinstance(e.get(part), dict) and e[part].get("loop") != s: e[part].pop("live", None); e[part]["loop"] = s; n += 1
        e["fx"] = []; e["nightFx"] = []
        v = int(max(loop(s, k).stat().st_mtime for k in LOOKS if loop(s, k).exists()))     # a new number makes an open bar load the new video
        for part in ("scene", "night"):
            if isinstance(e.get(part), dict) and e[part].get("v") != v: e[part]["v"] = v; n += 1
        indoor = "interior: 1" in (here / "scenes" / f"{s}.js").read_text()
        for part in ("scene", "night"):
            if indoor and isinstance(e.get(part), dict): e[part]["indoor"] = True
    for date, s in plan().items():
        if ready(s) and isinstance((d.get(date) or {}).get("scene"), dict) and date >= datetime.date.today().isoformat(): rotate(date, s, d[date])
    if n:
        t = days.with_suffix(".json.tmp"); t.write_text(json.dumps(d, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"); json.loads(t.read_text(encoding="utf-8")); os.replace(t, days); print("calendar updated")
if "--status" in sys.argv:
    for date, s in plan().items(): print(date, s, " ".join(k for k in LOOKS if loop(s, k).exists()) or "nothing yet")
    sys.exit()
if "--apply" in sys.argv: apply(); sys.exit()
store.mkdir(parents=True, exist_ok=True); lock = open(store / ".lock", "w")
try: fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
except OSError: sys.exit("another build is already drawing")
def order(date):
    """The light the bar is showing now comes first for today."""
    return LOOKS[::-1] if date == datetime.date.today().isoformat() and 7 <= time.localtime().tm_hour < 16 else ("dusk", "night", "day") if time.localtime().tm_hour == 16 else LOOKS
failed = set()
while True:
    today = datetime.date.today().isoformat(); since = (datetime.date.today() - datetime.timedelta(7)).isoformat(); todo = [(s, k) for date, s in sorted(plan().items(), key=lambda q: (q[0] < today, q[0])) if date >= since for k in order(date) if (not loop(s, k).exists() or stale(s, k)) and (s, k) not in failed]
    if not todo: break
    s, k = todo[0]; tmp = here / "out" / f"{s}-{k}.webm"; print(time.strftime("%H:%M"), s, k, flush=True)
    light = here / "out" / f"{s}-{k}.light"; q = subprocess.run([py, str(here / "light.py"), s, k, "--spp", "96"], capture_output=True, text=True)
    if q.returncode or not light.exists(): failed.add((s, k)); print("  light failed:", (q.stdout + q.stderr)[-300:], flush=True); continue
    r = subprocess.run([py, str(here / "render.py"), s, k, str(tmp)], capture_output=True, text=True); print("  " + r.stdout.strip().splitlines()[-1] if r.stdout.strip() else r.stderr[-300:], flush=True)
    if r.returncode or not tmp.exists() or tmp.stat().st_size < 500_000: failed.add((s, k)); print("  failed:", r.stdout[-400:], flush=True); continue
    part = loop(s, k).with_suffix(".tmp"); part.write_bytes(tmp.read_bytes()); os.replace(part, loop(s, k)); tmp.unlink(); light.unlink(); apply()
apply(); prune(); sys.exit(1 if failed else 0)
