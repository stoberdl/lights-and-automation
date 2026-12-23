"""Turn a finished dusk painting into the same place by night or by day, before the last repaint.

The old way multiplied the dusk picture by the difference of two rough guides, which left crunchy edges.
This one grades like a colourist: open sky is painted new, land gets a new light, lamps keep theirs."""
import json
from pathlib import Path
import cv2, numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent
def blur(a, r): return cv2.GaussianBlur(a, (0, 0), r)
def noise(seed, sx, sy, h=720, w=2560):
    r = np.random.default_rng(seed); o = np.zeros((h, w), np.float32); amp = 1.
    for k in range(5):
        n = r.random((max(2, int(h / sy * 2 ** k)) + 2, max(2, int(w / sx * 2 ** k)) + 2)).astype(np.float32); o += amp * cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC); amp *= .5
    return (o - o.min()) / np.ptp(o)
def ramp(stops, h=720):
    y = np.linspace(0, 1, h); return np.stack([np.interp(y, [s[0] for s in stops], [s[1][c] for s in stops]) for c in range(3)], 1)[:, None, :].astype(np.float32)
def grade(im, sky, glow, near, look, cfg, seed=7):
    f = np.asarray(im.convert("RGB")).astype(np.float32) / 255; L = f @ np.array([.3, .59, .11], np.float32); hz = cfg.get("horizon", 420) / 720; s = sky[..., None]; g = np.clip(blur(glow, 2) * 1.4, 0, 1)[..., None]
    if look == "night":
        n = L / max(.2, np.percentile(L[sky < .5], 97)) if (sky < .5).any() else L; n = np.clip(n, 0, 1.2) ** 1.05
        moon = np.stack([n * .34, n * .46, n * .72], -1) + np.array([.012, .022, .055], np.float32); own = f / (L[..., None] + .04) * n[..., None] * np.array([.30, .34, .46], np.float32); land = moon * .72 + own * .28
        spill = np.clip(blur(glow, 45) * 1.1 + blur(glow, 130) * .9, 0, .85)[..., None]; land = land + spill * f * np.array([1.0, .74, .42], np.float32) * .85; land = land * (1 - g) + np.clip(f * np.array([1.05, .98, .85], np.float32), 0, 1) * g
        if cfg.get("windows"):     # light this many windows in the dark walls of a town; the repaint turns them into real ones
            r = np.random.default_rng(seed); wall = (L < blur(L, 9) - .035) & (sky < .05) & (near > .02) & (near < .5) & (np.arange(720)[:, None] > hz * 720 + 12) & (f[..., 0] > f[..., 2] * .95); ys, xs = np.nonzero(wall); lit = np.zeros_like(L); size = np.zeros_like(L)
            for i in r.permutation(len(ys)):
                y, x = ys[i], xs[i]; w = 1.2 + near[y, x] * 14; gap = int(9 + w * 5)
                if size[max(0, y - gap):y + gap, max(0, x - gap):x + gap].any(): continue
                size[y, x] = 1; cv2.rectangle(lit, (int(x - w / 2), int(y - w * .7)), (int(x + w / 2), int(y + w * .7)), float(r.uniform(.65, 1)), -1)
                if size.sum() >= cfg["windows"]: break
            halo = np.clip(blur(lit, 5) * 1.3 + blur(lit, 16) * 1.4, 0, .6)[..., None]; land = land + halo * np.array([1.0, .52, .16], np.float32) * .55; lit = blur(lit, .7)[..., None]; land = land * (1 - lit) + np.array([1.0, .74, .34], np.float32) * lit
        air = np.broadcast_to(ramp([(0, (.030, .055, .150)), (hz * .6, (.060, .115, .265)), (hz, (.150, .235, .400)), (1, (.150, .235, .400))]), f.shape).copy()
        c = np.clip((noise(seed, 900, 200) - .52) * 3, 0, 1)[..., None] * np.clip(1.25 - np.linspace(0, 1, 720) / hz * .5, 0, 1)[:, None, None]; air = air * (1 - c * .4) + np.array([.20, .28, .43], np.float32) * c * .4
        if cfg.get("moon"):     # [x, y, radius] of a painted moon: keep it, and let it light the air
            mx, my, mr = cfg["moon"]; r = np.hypot(np.arange(2560)[None] - mx, np.arange(720)[:, None] - my).astype(np.float32); disc = np.clip(mr + .5 - r, 0, 1)[..., None]; halo = (np.exp(-np.clip(r - mr, 0, None) / 34) * .30 + np.exp(-np.clip(r - mr, 0, None) / 190) * .20)[..., None]
            air = air + halo * np.array([.55, .66, .85], np.float32); air = air * (1 - disc) + np.clip(L[..., None] ** 1.5 * np.array([1.0, 1.0, .97], np.float32), 0, 1) * disc
        if cfg.get("aurora"):
            x = np.arange(2560); y = np.arange(720)[:, None]
            for k, (o, col) in enumerate(((.62, (.16, .95, .55)), (.42, (.10, .70, .62)), (.78, (.45, .30, .80)))):
                base = hz * 720 * (o + .13 * np.sin(x / 330 + k * 2) + .07 * np.sin(x / 140 + k)); d = (base - y) / 240; ray = .55 + .45 * cv2.resize(np.random.default_rng(k).random((1, 260)).astype(np.float32), (2560, 1), interpolation=cv2.INTER_CUBIC); a = np.where(d > 0, np.exp(-d * 1.5), np.exp(d * 9)) * ray * (.55 + .45 * np.sin(x / 260 + k * 1.7)); air += (a[..., None] * np.array(col)).astype(np.float32) * .5
    else:
        cast = np.dstack([blur(f[..., k], 110) for k in range(3)]); cast = cast / (cast.mean(-1, keepdims=True) + .02); flat = f / (cast * .85 + .15); l = flat @ np.array([.3, .59, .11], np.float32); q = np.clip(l / max(.2, np.percentile(l[sky < .5], 96)), 0, 1.15); lift = q ** .72 / (l + .02); land = flat * lift[..., None]
        g1 = land.mean(-1, keepdims=True); own = 1 - np.clip((blur(f[..., 0], 2) - blur(f[..., 2], 2))[..., None] / (blur(f[..., 0], 2)[..., None] + .02) - .30, 0, .10) / .10; own = np.maximum(own, np.clip((.06 - near) * 40, 0, 1)[..., None]); warm = own * np.clip((land[..., :1] - land[..., 2:]) * 3, 0, 1) * np.clip((q[..., None] - .35) * 3, 0, 1); far = np.clip((.30 - near) * 6, 0, 1)[..., None]; land = land + (g1 - land) * np.clip(np.maximum(warm * .97, far * .8 * own) * (1 - g), 0, 1)     # sunset off the snow and the far hills
        # Snow: whatever is bright and nearly colourless once the evening is out of it. White in the light, blue in the shade.
        hi = land.max(-1); sat = (hi - land.min(-1)) / (hi + .02); white = (np.clip((q - .28) * 3.5, 0, 1) * np.clip((.42 - sat) * 5, 0, 1) if cfg.get("snow") else q * 0)[..., None] * (1 - g)
        land = land + (np.clip(q[..., None], 0, 1.05) ** .55 * np.array([.955, .985, 1.03], np.float32) - land) * white * .8
        m = q[..., None]; land = land * (np.array([.80, .92, 1.16], np.float32) * (1 - m) + np.array([1.03, 1.0, .955], np.float32) * m) * .97; land = land * (1 - g * .35) + np.clip(f, 0, 1) * g * .35
        air = np.broadcast_to(ramp([(0, (.20, .45, .82)), (hz * .6, (.45, .70, .93)), (hz, (.80, .91, .97)), (1, (.80, .91, .97))]), f.shape).copy(); y = np.linspace(0, 1, 720)[:, None] / hz; n = noise(seed + 3, 520, 170); fl = np.abs(noise(seed + 5, 150, 90) - .5) * .5; c = np.clip((n - .02 - fl - .60 + .10 * np.clip(y, 0, 1)) * 9, 0, 1); sh = np.clip((blur(n - fl, 3) - np.roll(blur(n - fl, 3), -26, 0)) * 5 + .5, 0, 1)[..., None]; c = c[..., None]
        air = air * (1 - c) + (np.array([.70, .80, .93], np.float32) * (1 - sh) + np.array([1, .995, .98], np.float32) * sh) * c
    out = land * (1 - s) + air * s; return Image.fromarray((np.clip(out, 0, 1) * 255).round().astype(np.uint8))
