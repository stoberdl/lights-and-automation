"""Talk to the local painting server (paint-server unit, port 8368)."""
import base64, io, json, time, urllib.request
from PIL import Image
def enc(im): b = io.BytesIO(); im.save(b, "PNG"); return base64.b64encode(b.getvalue()).decode()
def paint(im, prompt, strength, seed=7, cfg=2.2, steps=None, size=None, neg="photo, 3d render, cgi, lowres, blurry, flat colors, people, text, watermark, signature, frame, border", mask=None):
    w, h = size or im.size; n = steps or max(9, round(4 / strength))
    q = dict(prompt=prompt, negative_prompt=neg, width=w, height=h, steps=n, cfg_scale=cfg, seed=seed, sampler_name="dpm++2m", scheduler="karras", batch_size=1)
    if im is not None: q.update(init_images=[enc(im.resize((w, h), Image.LANCZOS))], denoising_strength=strength)
    if mask is not None: q["mask"] = enc(mask.resize((w, h)))
    t = time.time(); r = urllib.request.Request("http://127.0.0.1:8368/sdapi/v1/" + ("img2img" if im is not None else "txt2img"), json.dumps(q).encode(), {"Content-Type": "application/json"})
    d = json.load(urllib.request.urlopen(r, timeout=3600)); out = Image.open(io.BytesIO(base64.b64decode(d["images"][0]))).convert("RGB")
    print(f"  {w}x{h} at {strength}: {time.time() - t:.0f} s", flush=True); return out
