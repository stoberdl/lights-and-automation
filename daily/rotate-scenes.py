#!/usr/bin/env python3
"""Every finished scene belongs in the general rotation, not only on its day.

Reports scene files that no cycle.json pool lists, and adds those whose fitting
pool can be told from the scene's day in days.json or, failing that, the pool
covering today. Never removes anything. A scene without a night version is
reported and left for the daily run.
"""
import datetime, json, os, re
here = os.path.dirname(os.path.abspath(__file__))
path = os.path.join(here, "cycle.json")
cfg = json.load(open(path, encoding="utf-8"))
listed = {x["scene"]["file"].split("/")[-1][:-3] for p in cfg["pools"] for x in p["scenes"] if isinstance(x.get("scene"), dict)}
files = sorted(f[:-3] for f in os.listdir(os.path.join(here, "scenes")) if f.endswith(".js") and not f.startswith(("_", "test-")))
try:
    # Scenes pulled on purpose (below standard) stay out of the pools.
    excluded = set(open(os.path.join(here, "rotation-exclude.txt"), encoding="utf-8").read().split())
except OSError:
    excluded = set()
missing = [n for n in files if n not in listed and n not in excluded]
try:
    days = json.load(open(os.path.join(here, "days.json"), encoding="utf-8"))
except (OSError, ValueError):
    days = {}
def covers(p, md):
    a, b = p["from"], p["to"]
    return a <= md <= b if a <= b else md >= a or md <= b
def pool_for(name):
    md = datetime.date.today().strftime("%m-%d")
    for k, v in sorted(days.items()):
        if isinstance(v, dict) and name in json.dumps(v.get("scene") or ""):
            md = k[5:]
    c = [p for p in cfg["pools"] if covers(p, md)]
    return min(c, key=lambda p: (not p.get("holiday"), len(p["scenes"]))) if c else None
print("rotation: %d scene files, %d not in any pool" % (len(files), len(missing)))
changed = False
placed = []
for n in missing:
    src = open(os.path.join(here, "scenes", n + ".js"), encoding="utf-8", errors="replace").read()
    m = re.search(r"^function (\w+Art)\b", src, re.M)
    p = pool_for(n)
    if not m or not p:
        print("rotation: cannot place", n); continue
    entry = {"id": n, "name": n.replace("-", " ").capitalize(),
             "scene": {"file": "scenes/%s.js" % n, "fn": m.group(1), "opts": {}}}
    if re.search(r"""time\b.*night|night\b.*time""", src):
        entry["night"] = {"file": "scenes/%s.js" % n, "fn": m.group(1), "opts": {"time": "night"}}
    else:
        print("rotation: no night version:", n)
    p["scenes"].append(entry)
    placed.append((p["id"], entry)); changed = True
    print("rotation: added %s to %s" % (n, p["id"]))
def insert_entry(text, pool_id, entry, nl):
    """Add an entry to a pool's scenes without reformatting the rest of the file."""
    m = re.search(r'"id":\s*"%s"\s*,\s*"label"' % re.escape(pool_id), text)
    start = text.index("[", re.compile(r'"scenes":\s*\[').search(text, m.end()).start())
    depth, in_str, esc = 0, False, False
    for i in range(start, len(text)):
        c = text[i]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
        elif c == '"':
            in_str = True
        elif c in "[{":
            depth += 1
        elif c in "]}":
            depth -= 1
            if depth == 0:
                end = len(text[:i].rstrip())
                body = json.dumps(entry, indent=2, ensure_ascii=False).replace("\n", nl)
                return text[:end] + "," + nl + body + text[end:]
    raise ValueError("no end of scenes for " + pool_id)
if changed:
    text = open(path, encoding="utf-8", newline="").read()
    nl = "\r\n" if "\r\n" in text else "\n"
    for pid, entry in placed:
        text = insert_entry(text, pid, entry, nl)
    if json.loads(text.lstrip("\ufeff")) != cfg:
        raise SystemExit("rotation: insert check failed, cycle.json left alone")
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write(text)
