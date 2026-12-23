#!/usr/bin/env python3
"""Work out what in a painting can move: masks.py <scene> <look>. Writes ~/paint/out/<scene>-<look>.{fg,sky,mask}.png.

fg    the painting; alpha 0 where there is open sky
sky   the sky alone, painted in behind trees and roofs, so clouds can drift behind them
mask  R lamps, windows, fairy lights and fire; G water; B how far trees may sway; A nearness"""
import json, sys
from pathlib import Path
import cv2, numpy as np, torch
from PIL import Image
OUT = Path.home() / "paint/out"; HERE = Path(__file__).resolve().parent; _pipe = None
def depth(im):
    global _pipe
    if _pipe is None:
        from transformers import pipeline
        _pipe = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf", device=-1)
    d = np.zeros((720, 2560)); w = np.zeros((720, 2560)); a = np.asarray(im)     # in three overlapping pieces, so thin things survive
    whole = _pipe(im)["predicted_depth"].squeeze().float().numpy(); whole = cv2.resize(whole, (2560, 720)); whole = (whole - whole.min()) / (np.ptp(whole) + 1e-6)
    for x in (0, 768, 1536):
        t = _pipe(Image.fromarray(a[:, x:x + 1024]))["predicted_depth"].squeeze().float().numpy(); t = cv2.resize(t, (1024, 720)); ref = whole[:, x:x + 1024]
        k, b = np.polyfit(t.ravel()[::97], ref.ravel()[::97], 1); top = np.percentile(t[:14], 25); base = top if top <= np.percentile(t, 45) + 1e-3 else t.min(); f = np.minimum(1, np.minimum(np.arange(1024) + 1, 1024 - np.arange(1024)) / 200.); d[:, x:x + 1024] += (t - base) * k * f; w[:, x:x + 1024] += f
    return np.clip(d / w, 0, 1), whole     # 0 is the farthest thing in the piece: the open sky
def build(name, look, full=False):
    """full: return (sky, lamps, nearness) for grade.py instead of writing files; smoke in front of the sky is cut out by colour."""
    im = Image.open(OUT / f"{name}-{look}.png").convert("RGB"); a = np.asarray(im); f = a.astype(np.float32) / 255; M = json.loads((HERE / "moves.json").read_text()).get(name, {}); H, W = 720, 2560
    d, whole = depth(im); lum = f @ np.array([.3, .59, .11], np.float32)
    sky = np.zeros((H, W), np.float32); real = sky
    if not M.get("indoor"):
        s = (d < M.get("far", .022)).astype(np.uint8); s[int(M.get("horizon", 420)):] = 0
        n, lab = cv2.connectedComponents(s); top = (set(np.unique(lab[:6])) | {lab[y, x] for x, y in M.get("skyat", [])}) - {0}; s = np.isin(lab, list(top)).astype(np.uint8) if top else s
        if not M.get("floats"):     # a patch hanging free in the sky is a cloud the depth model took for a thing; "floats" for balloons
            n, lab = cv2.connectedComponents(1 - s, connectivity=4); s = (~np.isin(lab, np.unique(lab[-1])) | (s > 0)).astype(np.uint8)
        s = cv2.erode(s, np.ones((3, 3), np.uint8))
        sky = cv2.GaussianBlur(s.astype(np.float32), (0, 0), 1.3); real = sky.copy()
        for x0, y0, x1, y1 in M.get("notsky", []): b = np.zeros((H, W), np.float32); b[max(0, y0):y1, x0:x1] = 1; sky *= 1 - cv2.GaussianBlur(b, (0, 0), 28)     # soft, or the edge shows
        if M.get("ridge"):     # the far hills, as a line of points: clouds stop there, softly
            r = np.array(M["ridge"], float); line = np.interp(np.arange(W), r[:, 0], r[:, 1]); sky *= np.clip((line[None, :] - np.arange(H)[:, None]) / 14 + .5, 0, 1)
    # the sky behind things: widen what is there by a push-pull fill
    k = (real > .97).astype(np.float32)[..., None]; lv = [(f * k, k)]
    while min(lv[-1][0].shape[:2]) > 4: c, w = lv[-1]; h2, w2 = c.shape[0] // 2, c.shape[1] // 2; lv.append((cv2.resize(c, (w2, h2), interpolation=cv2.INTER_AREA), cv2.resize(w, (w2, h2), interpolation=cv2.INTER_AREA)[..., None]))
    acc = lv[-1][0] / np.maximum(lv[-1][1], 1e-4)
    for c, w in lv[-2::-1]: up = cv2.resize(acc, (c.shape[1], c.shape[0]), interpolation=cv2.INTER_LINEAR); t = np.clip(w * 1.0, 0, 1); acc = c + up * (1 - t)
    # lights: small or warm things clearly brighter than what surrounds them
    blur = cv2.GaussianBlur(lum, (0, 0), 38); warm = np.clip((f[..., 0] - f[..., 2]) * 1.8, 0, 1); hot = np.clip((lum - blur - .12) * 4, 0, 1) * np.clip((lum - .42) * 4, 0, 1)
    glow = hot * np.clip(warm * 1.5, 0, 1) * (1 - sky) * (1 if M.get("indoor") else np.clip((d - .085) / .04, 0, 1));     # a sunset cloud is no lamp
    glow = np.maximum(glow, cv2.GaussianBlur(glow, (0, 0), 9) * .8); glow = np.clip(glow, 0, 1) * (.35 if look == "day" else 1)
    if full:
        for x0, y0, x1, y1 in M.get("notsky", []):
            ref = np.zeros((H, 3), np.float32); last = f[0, 0]     # what open sky looks like at each height, beside the smoke
            for y in range(H):
                k = real[y] > .97; k[x0:x1] = False; last = np.median(f[y][k], 0) if k.sum() > 60 else last; ref[y] = last
            far = np.clip((np.abs(cv2.GaussianBlur(f, (0, 0), 1.5) - ref[:, None]).max(-1)  - .055) * 14, 0, 1); far = cv2.morphologyEx(far.astype(np.float32), cv2.MORPH_CLOSE, np.ones((25, 25))); b = np.zeros((H, W), np.float32); b[max(0, y0):y1, x0:x1] = 1; real = np.where((b > 0) & (d < .2), np.maximum(real, (np.arange(H)[:, None] < y1 - 40) * 1.) * (1 - cv2.GaussianBlur(cv2.morphologyEx(far, cv2.MORPH_OPEN, np.ones((5, 5))), (0, 0), 1.2)), real)
        if M.get("ridge"): real = real * np.clip((line[None, :] - np.arange(H)[:, None]) / 3 + .5, 0, 1)
        return real.astype(np.float32), glow.astype(np.float32), d.astype(np.float32)
    water = np.zeros((H, W), np.float32)
    for poly in M.get("water", []): cv2.fillPoly(water, [np.array(poly, np.int32)], 1.)
    if M.get("water"): water = cv2.GaussianBlur(water, (0, 0), 5)
    sway = np.zeros((H, W), np.float32); X, Y = np.meshgrid(np.arange(W), np.arange(H))
    for x0, y0, x1, y1 in M.get("sway", []):
        up = np.clip((y1 - Y) / max(1, y1 - y0), 0, 1.15) ** 1.4; side = np.clip(1 - np.abs((X - (x0 + x1) / 2) / max(1, (x1 - x0) / 2)) ** 4, 0, 1) * np.clip((Y - y0 + 30) / 30, 0, 1); sway = np.maximum(sway, up * side * min(1, (y1 - y0) / 320))
    sway = cv2.GaussianBlur(sway, (0, 0), 6)
    u8 = lambda v: (np.clip(v, 0, 1) * 255).round().astype(np.uint8); p = str(OUT / f"{name}-{look}")
    Image.fromarray(np.dstack([a, u8(1 - sky)])).save(p + ".fg.png"); Image.fromarray(u8(acc)).save(p + ".sky.png"); Image.fromarray(np.dstack([u8(glow), u8(water), u8(sway), np.maximum(1, u8(d))])).save(p + ".mask.png")
    print(f"masks {name} {look}: sky {sky.mean():.0%}, lights {(glow > .3).mean():.1%}", flush=True)
if __name__ == "__main__": build(sys.argv[1], sys.argv[2])
