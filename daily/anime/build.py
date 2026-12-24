#!/usr/bin/env python3
"""Draw every anime loop that plan.json needs and does not have yet, soonest day first, then put finished
scenes on the bar's calendar. Safe to run as often as you like; only one copy works at a time.

build.py              draw what is missing for today and later, then apply
build.py --apply      only connect finished loops to days.json
build.py --status     say what is ready"""
import datetime, fcntl, hashlib, json, os, re, subprocess, sys, time
from pathlib import Path
here = Path(__file__).resolve().parent; live = Path.home() / "Lights/daily"; store = live / "scenes/anime"; days = live / "days.json"
LOOKS = ("night", "dusk", "day"); py = str(Path.home() / ".venvs/lights/bin/python")
def plan(): return json.loads((here / "plan.json").read_text())
def loop(s, k): return store / f"{s}-{k}.webm.json"     # a plain WebM; the bar's server only hands out .json and pictures
def stale(s, k):
    """Drawn before the look last changed (redraw-before.txt holds that time): still shown, but drawn again."""
    try: return loop(s, k).stat().st_mtime < float((here / "redraw-before.txt").read_text())
    except (OSError, ValueError): return False
art = Path.home() / "paint/out"; brush = here / "paint"
def painted(s):
    """Scenes in paint/scenes.json are paintings (2026-12-23); the older ones are drawn in 3D."""
    return s in json.loads((brush / "scenes.json").read_text())
def recipe(s, k):
    """What a painted loop is made of. When any of it changes, the loop is made again."""
    h = hashlib.sha1((art / f"{s}-{k}.png").read_bytes()); h.update(json.dumps(moves().get(s, {}), sort_keys=True).encode())
    for f in (brush / "masks.py", brush / "move.py", *sorted((brush / "glsl").iterdir())): h.update(f.read_bytes())
    return h.hexdigest()
def moves(): return json.loads((brush / "moves.json").read_text())
def crisped(p):
    from PIL import Image
    return Image.open(p).info.get("crisp") == "1"
code = here / "bl"; WXS = ("", "-wet", "-snow"); npz = Path.home() / "paint/bl/out"
def coded(s): return (code / "scenes" / f"{s.replace('-', '_')}.py").exists()
def looks(s): return [k + w for w in WXS for k in LOOKS] if coded(s) else LOOKS
def needs(s, w):
    """A place in code says itself which weathers it has, e.g. WEATHER = ("", "-wet")."""
    m = re.search(r'^WEATHER = \((.*?)\)', (code / "scenes" / f"{s.replace('-', '_')}.py").read_text(), re.M); return w in (re.findall(r'"([^"]*)"', m[1]) if m else WXS)
def film(s, k, tmp):
    """One loop of a place built in code: render it if that light is new, then animate it."""
    look, w = re.match(r"(\w+)(-\w+)?$", k).groups(); n = s.replace("-", "_"); src = code / "scenes" / f"{n}.py"; part = look + "-snow" if w == "-snow" and "SNOWY = True" not in src.read_text() else look; pic = npz / f"{n}-{part}-back.npz"
    if not pic.exists() or pic.stat().st_mtime < src.stat().st_mtime or (npz / f"{n}-{part}.scale").read_text() != "200":
        r = subprocess.run([str(code / "draft.sh"), n, part, "80", "200"], capture_output=True, text=True)
        if "\nok " not in r.stdout: print("  failed:", (r.stdout + r.stderr)[-500:], flush=True); return False
    r = subprocess.run([str(Path.home() / ".venvs/paint/bin/python"), str(code / "live.py"), n, look, str(tmp), "--wx", {"-wet": "wet", "-snow": "snow"}.get(w, "dry")], capture_output=True, text=True)
    if r.returncode: print("  failed:", (r.stdout + r.stderr)[-400:], flush=True); return False
    print("  " + r.stdout.strip().splitlines()[-1], flush=True); part = loop(s, k).with_suffix(".tmp"); part.write_bytes(tmp.read_bytes()); os.replace(part, loop(s, k)); tmp.unlink(); apply(); return True
def due(s, k):
    if coded(s): return needs(s, "-" + k.split("-")[1] if "-" in k else "") and (not loop(s, k).exists() or loop(s, k).stat().st_mtime < (code / "scenes" / f"{s.replace('-', '_')}.py").stat().st_mtime)
    if not painted(s): return not loop(s, k).exists() or stale(s, k)
    if not (art / f"{s}-{k}.png").exists() or s not in moves(): return False     # not painted, or nobody has said yet what moves
    if not crisped(art / f"{s}-{k}.png"): return True
    try: return not loop(s, k).exists() or (store / f"{s}-{k}.src").read_text() != recipe(s, k)
    except OSError: return True
def animate(s, k, tmp):
    p = str(Path.home() / ".venvs/paint/bin/python")
    if not crisped(art / f"{s}-{k}.png"):      # the last step of a painting: sharp edges (about 4 minutes on the processor)
        r = subprocess.run([p, str(brush / "crisp.py"), str(art / f"{s}-{k}.png")], capture_output=True, text=True)
        if r.returncode: print("  failed:", (r.stdout + r.stderr)[-400:], flush=True); return False
    was = recipe(s, k)
    for c in ([p, str(brush / "masks.py"), s, k], [p, str(brush / "move.py"), s, k, str(tmp)]):
        r = subprocess.run(c, capture_output=True, text=True)
        if r.returncode: print("  failed:", (r.stdout + r.stderr)[-400:], flush=True); return False
    print("  " + r.stdout.strip().splitlines()[-1], flush=True); part = loop(s, k).with_suffix(".tmp"); part.write_bytes(tmp.read_bytes()); os.replace(part, loop(s, k)); (store / f"{s}-{k}.src").write_text(was); tmp.unlink()
    for x in ("fg", "sky", "mask"): (art / f"{s}-{k}.{x}.png").unlink(missing_ok=True)
    stills = live / "scenes/stills"; stills.mkdir(exist_ok=True); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(art / f"{s}-{k}.png"), "-c:v", "libwebp", "-quality", "88", str(stills / f"{s}-{k}.webp")])
    apply(); return True
def ready(s): return all(loop(s, k).exists() for k in LOOKS)
def upgrade():
    """Every finished painting replaces the drawn picture of the same place in the rotation; a new place joins its season."""
    path = live / "cycle.json"; cfg = json.loads(path.read_text(encoding="utf-8-sig")); n = 0; S = json.loads((brush / "scenes.json").read_text())
    for s, v in S.items():
        if not ready(s) or s not in moves(): continue
        file = f"scenes/{v['guide'].split(':')[1]}.js" if v["guide"].startswith("svg:") else None; found = False
        for p in cfg["pools"]:
            for e in p["scenes"]:
                if not ((file and e["scene"].get("file") == file) or e["scene"].get("loop") == s): continue
                found = True
                for part in ("scene", "night"):
                    x = e.setdefault(part, dict(e["scene"]))
                    if x.get("loop") != s: x["loop"] = s; n += 1
                    if moves()[s].get("indoor") and not x.get("indoor"): x["indoor"] = True; n += 1
                if e.get("fx") or e.get("nightFx"): e["fx"] = []; e["nightFx"] = []; n += 1
        for pid in ([] if found else v.get("pools", [])):
            p = next(p for p in cfg["pools"] if p["id"] == pid); x = {"file": "scenes/covered-bridge-creek.js", "fn": "coveredBridgeCreekArt", "opts": {}, "loop": s}
            if moves()[s].get("indoor"): x["indoor"] = True
            p["scenes"].append({"id": s, "name": s.replace("-", " ").capitalize(), "scene": x, "night": {**x, "opts": {"time": "night"}}, "fx": [], "nightFx": []}); n += 1
    if n: t = path.with_suffix(".json.tmp"); t.write_text(json.dumps(cfg, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"); os.replace(t, path); print("rotation updated,", n, "changes")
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
    """3D loops are about 200 MB a scene (paintings 25 MB, always kept): keep the newest 25 scenes and everything planned from last week on."""
    since = (datetime.date.today() - datetime.timedelta(7)).isoformat(); need = {s for d, s in plan().items() if d >= since}; age = {}
    for f in store.glob("*.webm.json"): age.setdefault(re.sub(r"-(day|dusk|night)(-wet|-snow)?$", "", f.name[:-10]), []).append(f)
    for s, fs in sorted(age.items(), key=lambda q: -max(f.stat().st_mtime for f in q[1]))[keep:]:
        if s not in need and not painted(s): [f.unlink() for f in fs]; [f.unlink() for f in store.glob(f"{s}-*.src")]; print("old loops removed:", s)
def apply():
    try: d = json.loads(days.read_text(encoding="utf-8"))
    except (OSError, ValueError) as e: return print("days.json not readable, left alone:", e)
    n = 0
    for date, s in plan().items():
        e = d.get(date)
        if not e or e.get("locked") or not any(loop(s, k).exists() for k in LOOKS): continue
        for part in ("scene", "night"):
            if isinstance(e.get(part), dict) and e[part].get("loop") != s: e[part].pop("live", None); e[part].pop("indoor", None); e[part]["loop"] = s; n += 1
            if isinstance(e.get(part), dict) and bool(e[part].get("own")) != coded(s): e[part]["own"] = coded(s); n += 1
        e["fx"] = []; e["nightFx"] = []
        v = int(max(loop(s, k).stat().st_mtime for k in looks(s) if loop(s, k).exists()))     # a new number makes an open bar load the new video
        for part in ("scene", "night"):
            if isinstance(e.get(part), dict) and e[part].get("v") != v: e[part]["v"] = v; n += 1
        js = here / "scenes" / f"{s}.js"; indoor = moves().get(s, {}).get("indoor") if painted(s) else js.exists() and "interior: 1" in js.read_text()
        for part in ("scene", "night"):
            if indoor and isinstance(e.get(part), dict): e[part]["indoor"] = True
    for date, s in plan().items():
        if ready(s) and isinstance((d.get(date) or {}).get("scene"), dict) and date >= datetime.date.today().isoformat(): rotate(date, s, d[date])
    if n:
        t = days.with_suffix(".json.tmp"); t.write_text(json.dumps(d, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"); json.loads(t.read_text(encoding="utf-8")); os.replace(t, days); print("calendar updated")
if "--status" in sys.argv:
    for date, s in plan().items(): print(date, s, " ".join(k for k in LOOKS if loop(s, k).exists()) or "nothing yet")
    sys.exit()
if "--apply" in sys.argv: apply(); upgrade(); sys.exit()
store.mkdir(parents=True, exist_ok=True); lock = open(store / ".lock", "w")
try: fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
except OSError: sys.exit("another build is already drawing")
def order(date):
    """The light the bar is showing now comes first for today."""
    return LOOKS[::-1] if date == datetime.date.today().isoformat() and 7 <= time.localtime().tm_hour < 16 else ("dusk", "night", "day") if time.localtime().tm_hour == 16 else LOOKS
failed = set()
while True:
    today = datetime.date.today().isoformat(); since = (datetime.date.today() - datetime.timedelta(7)).isoformat(); todo = [(s, k) for date, s in sorted(plan().items(), key=lambda q: (q[0] < today, q[0])) if date >= since for k in ([x + w for w in WXS for x in order(date)] if coded(s) else order(date)) if due(s, k) and (s, k) not in failed]
    if time.localtime().tm_hour >= 17: todo.sort(key=lambda q: 0 if q == (plan().get(today), "night") else 1 if q[0] != plan().get(today) else 2)     # in the evening: tonight's picture, then tomorrow, then the rest of today
    if not todo: break
    s, k = todo[0]; tmp = here / "out" / f"{s}-{k}.webm"; print(time.strftime("%H:%M"), s, k, flush=True)
    if coded(s):
        if not film(s, k, tmp): failed.add((s, k))
        continue
    if painted(s):
        if not animate(s, k, tmp): failed.add((s, k))
        continue
    light = here / "out" / f"{s}-{k}.light"; q = subprocess.run([py, str(here / "light.py"), s, k, "--spp", "96"], capture_output=True, text=True)
    if q.returncode or not light.exists(): failed.add((s, k)); print("  light failed:", (q.stdout + q.stderr)[-300:], flush=True); continue
    r = subprocess.run([py, str(here / "render.py"), s, k, str(tmp)], capture_output=True, text=True); print("  " + r.stdout.strip().splitlines()[-1] if r.stdout.strip() else r.stderr[-300:], flush=True)
    if r.returncode or not tmp.exists() or tmp.stat().st_size < 500_000: failed.add((s, k)); print("  failed:", r.stdout[-400:], flush=True); continue
    part = loop(s, k).with_suffix(".tmp"); part.write_bytes(tmp.read_bytes()); os.replace(part, loop(s, k)); tmp.unlink(); light.unlink(); apply()
apply(); upgrade(); prune(); sys.exit(1 if failed else 0)
