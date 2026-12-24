"""A quick look at a draft: peek.py <base without -main> out.png"""
import numpy as np, sys; from PIL import Image
m = np.load(sys.argv[1] + '-main.npz'); r = np.load(sys.argv[1] + '-refl.npz'); H, W = m['a'].shape; k = W / 2560; f = 1800 * k; hor = 350 * k; y = np.arange(H)[:, None] + .5
def tone(c): c = np.maximum(c, 0) * 1.05; c = c * (1 + c / 6) / (1 + c); return np.clip(np.where(c < .0031, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055), 0, 1)
sky = np.array([.36, .46, .55]) + (np.clip(y / hor, 0, 1) ** 1.4)[..., None] * np.array([.28, .24, .20]); sky = np.broadcast_to(sky, (H, W, 3))
def comp(d, s): z = d['z'][..., None]; h = 1 - np.exp(-np.maximum(0, np.minimum(z, 400) - 34) / 95.); c = d['rgb'] + s * (1 - d['a'][..., None]); return np.where(z < 900, c * (1 - h) + np.array([.60, .66, .70]) * h, c)
A = comp(m, sky); B = comp(r, sky[::-1])[::-1]; zw = np.where(y > hor + 1, 1.8 * f / np.maximum(y - hor, 1), 1e9); w = (m['z'] > zw * np.sqrt(1 + 0) + .0)
fr = np.clip(.25 + .75 * (1 - np.clip((y - hor) / (400 * k), 0, 1)) ** 2, 0, 1)[..., None]; out = np.where(w[..., None], B * fr + np.array([.05, .10, .11]) * (1 - fr), A); Image.fromarray((tone(out) * 255).astype('u1')).save(sys.argv[2])
