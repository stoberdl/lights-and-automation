"""Redraw a painting's edges at four times the size with Real-ESRGAN's anime model (6 blocks). crisp(im, scale) returns it at `scale` x."""
from pathlib import Path
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from PIL import Image
MODEL = Path.home() / "paint/models/anime6b.pth"; _net = None
class Dense(nn.Module):
    def __init__(s, n=64, g=32):
        super().__init__()
        for i in range(5): setattr(s, f"conv{i + 1}", nn.Conv2d(n + i * g, g if i < 4 else n, 3, 1, 1))
    def forward(s, x):
        a = [x]
        for i in range(4): a.append(F.leaky_relu(getattr(s, f"conv{i + 1}")(torch.cat(a, 1)), .2))
        return s.conv5(torch.cat(a, 1)) * .2 + x
class Block(nn.Module):
    def __init__(s): super().__init__(); s.rdb1, s.rdb2, s.rdb3 = Dense(), Dense(), Dense()
    def forward(s, x): return s.rdb3(s.rdb2(s.rdb1(x))) * .2 + x
class Net(nn.Module):
    def __init__(s):
        super().__init__(); c = lambda a, b: nn.Conv2d(a, b, 3, 1, 1)
        s.conv_first = c(3, 64); s.body = nn.Sequential(*[Block() for _ in range(6)]); s.conv_body = c(64, 64); s.conv_up1 = c(64, 64); s.conv_up2 = c(64, 64); s.conv_hr = c(64, 64); s.conv_last = c(64, 3)
    def forward(s, x):
        f = s.conv_first(x); f = f + s.conv_body(s.body(f))
        for u in (s.conv_up1, s.conv_up2): f = F.leaky_relu(u(F.interpolate(f, scale_factor=2, mode="nearest")), .2)
        return s.conv_last(F.leaky_relu(s.conv_hr(f), .2))
def crisp(im, scale=1, tile=256, pad=16):
    global _net
    if _net is None: _net = Net(); _net.load_state_dict(torch.load(MODEL, map_location="cpu", weights_only=True)["params_ema"]); _net.eval()
    x = torch.from_numpy(np.asarray(im.convert("RGB"))).permute(2, 0, 1)[None].float() / 255; H, W = x.shape[2:]; x = F.pad(x, (pad,) * 4, mode="reflect"); out = np.zeros((round(H * scale), round(W * scale), 3), np.uint8)
    with torch.inference_mode():
        for y in range(0, H, tile):
            for q in range(0, W, tile):
                h, w = min(tile, H - y), min(tile, W - q); t = _net(x[:, :, y:y + h + 2 * pad, q:q + w + 2 * pad])[0, :, pad * 4:(pad + h) * 4, pad * 4:(pad + w) * 4].clamp(0, 1)
                t = Image.fromarray((t.permute(1, 2, 0).numpy() * 255).round().astype(np.uint8)).resize((round(w * scale), round(h * scale)), Image.LANCZOS); out[round(y * scale):round(y * scale) + t.height, round(q * scale):round(q * scale) + t.width] = np.asarray(t)
    return Image.fromarray(out)
if __name__ == "__main__":     # crisp.py picture.png: in one step, and marked, so it is never done twice
    import os, sys
    from PIL.PngImagePlugin import PngInfo
    p = sys.argv[1]; im = Image.open(p)
    if im.info.get("crisp") != "1": n = PngInfo(); n.add_text("crisp", "1"); crisp(im).save(p + ".part", "PNG", pnginfo=n); os.replace(p + ".part", p)
