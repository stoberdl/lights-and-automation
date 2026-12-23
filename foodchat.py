"""The food log as a chat: photos in, short cards with buttons out. The Discord bot only shows what this returns
(it reaches it through EnshroudedControl/control.py with its own key), so all rules and the VeSync login stay here.

read(images, note)      -> {"cards": [card]}
act(ticket, do, value)  -> card          do: add, half, double, meal, pick, cancel, undo
card = {"ticket", "text", "buttons": [[do, label, style]], "menu": [[value, label, description]]}
Only something read here can be added, and only something added here can be undone."""
import datetime, json, re, secrets, threading, time
from pathlib import Path

import foodlog as fl

STATE = Path(__file__).with_name("food_chat.json")
LOCK = threading.RLock()
MEALS = ["breakfast", "lunch", "dinner", "snack"]
PER_DAY = 40                 # photo readings a day; far above real use, a stop for a misbehaving bot
SOURCE = {"label": "From the label", "barcode": "Exact product, by barcode", "db": "From VeSync's database", "estimate": "Estimate"}


def load():
    try:
        s = json.loads(STATE.read_text())
    except (OSError, ValueError):
        s = {}
    s.setdefault("tickets", {}); s.setdefault("reads", [])
    now = time.time()
    s["tickets"] = {k: v for k, v in s["tickets"].items() if v["at"] > now - 4 * 86400}
    s["reads"] = [t for t in s["reads"] if t > now - 86400]
    return s


def save(s):
    tmp = STATE.with_suffix(".part"); tmp.write_text(json.dumps(s)); tmp.chmod(0o600); tmp.replace(STATE)


def when(note, now=None):
    """Meal and day, from the caption if it says so, else from the clock."""
    now = now or datetime.datetime.now(); n = (note or "").lower(); h = now.hour
    meal = next((m for m in MEALS if re.search(rf"\b{m}\b", n)), None) or ("breakfast" if 4 <= h < 11 else "lunch" if 11 <= h < 16 else "dinner" if 17 <= h < 22 else "snack")
    day = now.date() - datetime.timedelta(days=1 if re.search(r"\b(yesterday|last night)\b", n) else 0)
    return meal, day.isoformat()


def clean(s):
    return re.sub(r"[*_`~|<>@\\\[\]]", "", str(s or "")).strip()


def g(v):
    return f"{v:g}" if v is not None else "?"


def kcal(x):
    return (x["facts"].get("caloriesKcal") or 0) * x["servings"]


def card(tid, t):
    if t["state"] == "cancelled":
        return {"ticket": tid, "text": "Cancelled. Nothing was added.", "buttons": [], "menu": []}
    xs = t["items"]
    if t["state"] == "pick":
        x = xs[0]; o = x["options"]
        text = f"**{clean(x['name'])}**\n" + ("Which one is it?" if o else "I couldn't find that product. Send a photo of its barcode or nutrition label.")
        menu = [[str(i), clean(f"{p.get('brand') or ''} {p['name']}")[:100], f"{g(p['facts'].get('caloriesKcal'))} kcal per {clean(p['unit'])}"[:100]] for i, p in enumerate(o)]
        return {"ticket": tid, "text": text, "buttons": [["cancel", "None of these", "grey"]] if o else [], "menu": menu}
    lines = []
    for x in xs:
        amount = f"{g(x['servings'])} × {clean(x['unit'])}" + (f" ({g(x['grams'])} g)" if x["grams"] else "")
        lines.append(f"**{clean(x['name'])}**: {round(kcal(x))} kcal" if len(xs) > 1 else f"**{clean(x['name'])}**\n**{round(kcal(x))} kcal** · {amount}")
    tot = lambda k: round(sum((x["facts"].get(k) or 0) * x["servings"] for x in xs))
    if len(xs) > 1: lines.append(f"**Total {round(sum(map(kcal, xs)))} kcal**")
    lines.append(f"Protein {tot('proteinG')} g · Carbs {tot('totalCarbsG')} g · Fat {tot('totalFatG')} g")
    src = SOURCE.get(xs[0]["source"], "") if len({x["source"] for x in xs}) == 1 else "Partly estimated"
    if all(x["source"] == "estimate" and x.get("low") and x.get("high") for x in xs):
        src += f", likely {round(sum(x['low'] * x['servings'] for x in xs))} to {round(sum(x['high'] * x['servings'] for x in xs))}"
    lines.append(f"-# {src}")
    if len(xs) == 1 and xs[0].get("note"): lines.append(f"-# {clean(xs[0]['note'])[:200]}")
    d = "" if t["date"] == datetime.date.today().isoformat() else f" ({t['date']})"
    if t["state"] == "added":
        lines.append(f"✅ {'In your VeSync diary' if t.get('seen') else 'Sent to VeSync, but it does not show yet'}: {t['meal']}{d}." + (f" Day total {t['total']} kcal." if t.get("total") is not None else ""))
        return {"ticket": tid, "text": "\n".join(lines)[:1900], "buttons": [["undo", "Undo", "grey"]], "menu": []}
    if t.get("say"): lines.append(t["say"])
    return {"ticket": tid, "text": "\n".join(lines)[:1900], "menu": [], "buttons": [
        ["add", "Add", "green"], ["half", "½", "grey"], ["double", "×2", "grey"], ["meal", t["meal"].capitalize() + d, "grey"], ["cancel", "Cancel", "grey"]]}


def read(images, note, exe):
    with LOCK:
        s = load()
        if len(s["reads"]) >= PER_DAY: raise ValueError("that's a lot of photos for one day, try again tomorrow")
        s["reads"].append(time.time()); save(s)
    r = fl.read(images, note, exe)
    if not r["items"]:
        return {"cards": [{"ticket": None, "text": clean(r["problem"])[:500] or "I can't make out any food in that photo.", "buttons": [], "menu": []}]}
    meal, date = when(note)
    known = [x for x in r["items"] if x["source"] != "search"]; groups = ([("ready", known)] if known else []) + [("pick", [x]) for x in r["items"] if x["source"] == "search"]
    with LOCK:
        s = load(); out = []
        for state, xs in groups:
            tid = secrets.token_hex(8); t = s["tickets"][tid] = {"at": time.time(), "state": state, "items": xs, "meal": meal, "date": date}
            out.append(card(tid, t))
        save(s)
    return {"cards": out}


def act(tid, do, value=None):
    with LOCK:
        s = load(); t = s["tickets"].get(str(tid))
        if not t: raise ValueError("that one has expired, send the photo again")
        t.pop("say", None); st = t["state"]
        if do == "pick" and st == "pick":
            x = t["items"][0]; o = x["options"][int(value)]
            x.update(o, source="db", options=[]); t["state"] = "ready"
        elif do in ("half", "double") and st == "ready":
            for x in t["items"]: x["servings"] = round(min(50, max(.05, x["servings"] * (.5 if do == "half" else 2))), 3)
        elif do == "meal" and st == "ready":
            t["meal"] = MEALS[(MEALS.index(t["meal"]) + 1) % 4]
        elif do == "cancel" and st in ("ready", "pick"):
            t["state"] = "cancelled"
        elif do == "add" and st == "ready":
            try:
                done = [fl.add({"id": f"{tid}-{t.get('round', 0)}-{i}", "meal": t["meal"], "date": t["date"], **{k: x.get(k) for k in ("name", "brand", "gtin", "food_id", "unit", "grams", "servings", "facts")}}) for i, x in enumerate(t["items"])]
                t.update(state="added", seen=all(d["seen"] for d in done))
                try: t["total"] = sum(i["kcal"] for i in fl.today(t["date"])["items"])
                except Exception: t["total"] = None
            except ValueError: raise
            except Exception as e:
                print("food chat: add failed:", type(e).__name__, flush=True); t["say"] = "⚠️ VeSync did not take it. Tap Add to try again."
        elif do == "undo" and st == "added":
            try:
                for i in range(len(t["items"])): fl.undo(f"{tid}-{t.get('round', 0)}-{i}", missing_ok=True)
                t.update(state="ready", round=t.get("round", 0) + 1, say="Taken back out of VeSync.")
            except Exception as e:
                print("food chat: undo failed:", type(e).__name__, flush=True); save(s); raise ValueError("VeSync did not answer, tap Undo again")
        save(s)
        return card(tid, t)
