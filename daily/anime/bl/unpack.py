"""Blender's python: turn the render's .exr files into .npz (rgb, warm share, alpha, depth). unpack.py <base> ..."""
import OpenImageIO as o, numpy as np, sys
for b in sys.argv[1:]:
    i = o.ImageInput.open(b + '.exr'); L = {}; k = 0
    while i.seek_subimage(k, 0): L[i.spec().getattribute('oiio:subimagename').split('.')[-1]] = np.asarray(i.read_image(format='float')); k += 1
    i.close(); c = L['Combined']; w = L['Combined_warm'].sum(-1); s = L['Combined_sky'].sum(-1)
    np.savez(b + '.npz', rgb=c[..., :3], warm=(w / np.maximum(w + s, 1e-4)).astype('f4'), a=c[..., 3], z=np.minimum(L['Depth'][..., 0], 5e3).astype('f4')); print(b, c.shape)
