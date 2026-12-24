"""Blender's python: turn the render's .exr files into .npz (rgb, warm share, alpha, depth). unpack.py <base> ...
A picture rendered in four strips (<base>.0.exr ... .3.exr) is put together here, without the overlap."""
import OpenImageIO as o, numpy as np, sys, os
def read(p):
    i = o.ImageInput.open(p); L = {}; k = 0
    while i.seek_subimage(k, 0): L[i.spec().getattribute('oiio:subimagename').split('.')[-1]] = np.asarray(i.read_image(format='float')); k += 1
    i.close(); c = L['Combined']; w = L['Combined_warm'].sum(-1); s = L['Combined_sky'].sum(-1)
    return dict(rgb=c[..., :3].copy(), warm=(w / np.maximum(w + s, 1e-4)).astype('f4'), a=c[..., 3].copy(), z=np.minimum(L['Depth'][..., 0], 5e3).astype('f4'))
for b in sys.argv[1:]:
    if os.path.exists(b + '.0.exr'):
        P = [read(f'{b}.{i}.exr') for i in range(4)]; k = P[0]['a'].shape[0] // 720; e = 16 * k; W = 640 * k
        assert [p['a'].shape[1] for p in P] == [W + e, W + 2 * e, W + 2 * e, W + e], [p['a'].shape for p in P]
        d = {n: np.concatenate([p[n][:, (e if i else 0):(e if i else 0) + W] for i, p in enumerate(P)], 1) for n in P[0]}
    else: d = read(b + '.exr')
    np.savez(b + '.npz', **d); print(b, d['a'].shape)
