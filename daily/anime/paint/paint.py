#!/usr/bin/env python3
"""Paint scenes with the local model: one dusk master per scene, then the same place by day and by night.

paint.py [scene ...]        paint what is missing (all of scenes.json without names), next days first
paint.py --redo scene look  paint one picture again

Sketches come first (since 2026-12-23): four small ones per scene, ~/paint/drafts/<scene>-<n>.png. Nothing more is
painted until scenes.json says which one is good ("ok": n), judged with `paint.sh sketches` at real size.

scenes.json: { name: { guide: "svg:<rotation scene>" or "3d:<anime scene>", prompt, day?, dusk?, night?, a?, seed? } }
Guides come from guides.py (svg) or the first 3D loops (3d). Results: ~/paint/out/<scene>-<look>.png, 2560x720."""
import json, subprocess, sys, time
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, str(Path(__file__).parent)); from sd import paint
HERE = Path(__file__).resolve().parent; P = Path.home() / "paint"; G = P / "guides"; OUT = P / "out"; OUT.mkdir(exist_ok=True); DR = P / "drafts"; DR.mkdir(exist_ok=True); SEEDS = (11, 23, 37, 58)
STYLE = "anime background art, painted scenery by a studio background artist, clear simple composition, clean perspective, "
LOOK = {"dusk": "sunset dusk, violet and pink sky, glowing orange windows, warm lights",
        "night": "deep night, dark blue moonlit sky, glowing orange windows, warm light spilling on the ground",
        "day": "clear bright day, blue sky, soft white clouds, crisp sunlight"}
NEG = "photo, 3d render, cgi, lowres, blurry, flat colors, people, text, watermark, signature, frame, border, stars, moon, oversaturated, aerial view, crowded rooftops, cluttered, chaotic, crooked buildings, warped lines, scattered debris"
def arr(im): return np.asarray(im.convert("RGB"), float) / 255
def img(a): return Image.fromarray((np.clip(a, 0, 1) * 255).round().astype("uint8"))
def lf(im, r): return arr(im.filter(ImageFilter.GaussianBlur(r))) + .02
def guides(spec):
    if spec["guide"] == "none": return {}
    kind, name = spec["guide"].split(":")
    if kind == "3d": g = {l: Image.open(G / f"3d-{name}-{l}.png").convert("RGB") for l in ("day", "dusk", "night")}
    else:
        g = {l: Image.open(G / f"{name}-{l}.png").convert("RGB") for l in ("day", "night")}; d, n = arr(g["day"]), arr(g["night"]); y = np.linspace(0, 1, d.shape[0])[:, None, None]
        tint = np.array([.62, .50, .95]) * (1 - np.clip(y * 2, 0, 1)) + np.array([1.15, .78, .70]) * np.clip(y * 2, 0, 1); tint = tint * np.clip(2 - y * 1.6, .85, 1)
        g["dusk"] = img(np.maximum(d * tint * .72, n * .95) * .75 + (.5 * d + .5 * n) * .25)
    return g
def relight(master, src, dst, r=40):
    s = master.size; q = np.clip(lf(dst.resize(s), r) / lf(src.resize(s), r), .05, 5); o = arr(master) * q; return img(np.where(o > .8, .8 + .2 * np.tanh((o - .8) / .2), o))
def settle(im, ref, k=.6, r=50):
    """Repainting drives contrast up; pull the broad light back to the reference."""
    return img(arr(im) * np.clip(lf(ref.resize(im.size), r) / lf(im, r), .5, 2) ** k)
def detail(im, prompt, seed, b=.33):
    im = im.resize((2560, 720), Image.LANCZOS); H, TW = 768, 1024; pad = Image.fromarray(np.pad(np.asarray(im), ((24, 24), (0, 0), (0, 0)), mode="reflect")); acc = np.zeros((H, 2560, 3)); wt = np.zeros((H, 2560, 1))
    for x in (0, 768, 1536):
        t = paint(pad.crop((x, 0, x + TW, H)), prompt, b, seed, neg=NEG, cfg=2); k = np.ones(TW); r = np.linspace(0, 1, 258)[1:-1]
        if x: k[:256] = r
        if x + TW < 2560: k[-256:] = r[::-1]
        acc[:, x:x + TW] += np.asarray(t, float) * k[None, :, None]; wt[:, x:x + TW] += k[None, :, None]
    return Image.fromarray((acc / wt)[24:-24].round().astype("uint8"))
def sketch(name, spec, n):
    """Sketch n of 4, small and quick. 1 and 2 lean on the old scene's layout when there is one, 3 and 4 are free."""
    g = guides(spec) if n < 3 else {}; pr = STYLE + spec["prompt"] + ", " + spec.get("dusk", LOOK["dusk"]); neg = ", ".join(filter(None, (NEG, spec.get("neg")))); size = (1536, 432); s = SEEDS[n - 1] + spec.get("seed", 0)
    a = paint(g["dusk"], pr, .72, s, size=size, neg=neg) if g else paint(None, pr + ", wide panorama", 1, s, size=size, neg=neg, steps=10); a.save(DR / f"{name}-{n}.png"); print(time.strftime("%H:%M"), "sketch", name, n, flush=True)
def make(name, spec, look, redo=False):
    out = OUT / f"{name}-{look}.png"
    if out.exists() and not redo: return
    t = time.time(); seed = spec.get("seed", 7); neg = ", ".join(filter(None, (NEG, spec.get("neg")))); g = guides(spec); pr = STYLE + spec["prompt"] + ", intricate detail, rich texture, " + spec.get(look, LOOK[look]); raw = OUT / f"{name}-master.png"
    if look == "dusk":
        if spec.get("ok"): a = paint(Image.open(DR / f"{name}-{spec['ok']}.png").convert("RGB"), pr, .42, seed, size=(2048, 576), neg=neg)     # the chosen sketch, enlarged and finished
        else: a = paint(g["dusk"], pr, spec.get("a", .6), seed, size=(2048, 576), neg=neg) if g else paint(None, pr + ", wide panorama", 1, seed, size=(2048, 576), neg=neg, steps=10); a.save(raw)
    else:
        if not raw.exists(): make(name, spec, "dusk", True)
        m = Image.open(raw).convert("RGB"); mv = json.loads((HERE / "moves.json").read_text()).get(name, {})
        if mv.get("indoor"): r = relight(m, g["dusk"], g[look]) if g else m; a = settle(paint(r, pr, spec.get("re", .42), seed, size=(2048, 576), neg=neg, cfg=1.8), r)
        else:
            import grade, masks
            d = Image.open(OUT / f"{name}-dusk.png").convert("RGB"); a = grade.grade(d, *masks.build(name, "dusk", True), look, mv, spec.get("seed") or sum(map(ord, name))); a.save(OUT / f"{name}-{look}.grade.png")
            a = settle(detail(a, pr, seed, spec.get("nb", .24) if look == "night" else .34), a, .5); a.save(str(out) + ".part", "PNG"); Path(str(out) + ".part").rename(out); print(time.strftime("%H:%M"), "painted", name, look, f"{time.time() - t:.0f} s", flush=True); return
    a = detail(a, pr, seed); a.save(str(out) + ".part", "PNG"); Path(str(out) + ".part").rename(out); print(time.strftime("%H:%M"), "painted", name, look, f"{time.time() - t:.0f} s", flush=True)
if __name__ == "__main__":
    S = json.loads((HERE / "scenes.json").read_text()); a = sys.argv[1:]
    if a[:1] == ["--redo"]: make(a[1], S[a[1]], a[2], True); sys.exit()
    done = False
    while not done:   # reread the list each time, so scenes added meanwhile get painted too
        done = not (P / "keep-open").exists(); S = json.loads((HERE / "scenes.json").read_text())
        plan = json.loads((HERE.parent / "plan.json").read_text()); now = time.strftime("%Y-%m-%d"); soon = [n for d, n in sorted(plan.items()) if d >= now and n in S]
        todo = a or [*soon, *(n for n in S if n not in soon)]
        for n in todo:
            if not S[n].get("ok") and not (OUT / f"{n}-dusk.png").exists(): continue     # no sketch chosen yet
            for l in ("dusk", "night", "day"):
                if l != "dusk" and n not in json.loads((HERE / "moves.json").read_text()): continue     # first say where its horizon, smoke and lamps are
                if not (OUT / f"{n}-{l}.png").exists():
                    done = False
                    try: make(n, S[n], l)
                    except Exception as e: print("FAILED", n, l, repr(e)[:300], flush=True); time.sleep(20)
                    break
            else: continue
            break
        else:     # nothing to finish: sketch ahead, one at a time
            for n in todo:
                k = next((k for k in (1, 2, 3, 4) if not (DR / f"{n}-{k}.png").exists()), None)
                if S[n].get("ok") or (OUT / f"{n}-dusk.png").exists() or not k: continue
                done = False
                try: sketch(n, S[n], k)
                except Exception as e: print("FAILED", n, "sketch", repr(e)[:300], flush=True); time.sleep(20)
                break
            else: time.sleep(20 if not done else 0)
