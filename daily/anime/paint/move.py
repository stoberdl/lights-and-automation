#!/usr/bin/env python3
"""Animate a painting on the Intel chip: move.py <scene> <look> out.webm | still.png [--at 5] [--fps 60] [--loop 20]

Needs masks.py first. moves.json says what moves in each scene (see README.md). A painting is never redrawn,
only nudged by a pixel or two, lit, and given air. Every speed is a whole number of turns per loop, so it is seamless."""
import argparse, json, math, os, subprocess, sys, time
from pathlib import Path
os.environ.setdefault("__EGL_VENDOR_LIBRARY_FILENAMES", "/usr/share/glvnd/egl_vendor.d/50_mesa.json")
import moderngl, numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent; ART = Path.home() / "paint/out"
LOOKS = {"night": dict(stars=1, smL=(.36, .42, .55), smD=(.13, .17, .28), smA=.5, shade=0, flick=1, snow=(.72, .80, .95)),
         "dusk": dict(stars=.28, smL=(1, .80, .74), smD=(.55, .42, .62), smA=.5, shade=0, flick=1, snow=(1, .93, .95)),
         "day": dict(stars=0, smL=(1, 1, 1), smD=(.74, .80, .90), smA=.55, shade=.13, flick=.5, snow=(1, 1, 1))}
def intel():
    """The NVIDIA card is busy painting (and Mesa cannot drive it), so take the Intel chip."""
    for i in range(6):
        try: g = moderngl.create_context(standalone=True, backend="egl", require=330, device_index=i)
        except Exception: continue
        if "Intel" in g.info["GL_RENDERER"]: return g
        g.release()
    raise SystemExit("FAILED: the Intel graphics chip did not answer")
class Move:
    def __init__(self, scene, look, loop=20):
        self.cfg = c = json.loads((HERE / "moves.json").read_text()).get(scene, {}); self.L = L = {**LOOKS[look], **(c.get("looks", {}).get(look, {}))}; self.loop = loop
        self.gl = g = intel(); self.card = g.info["GL_RENDERER"]; src = lambda f: (HERE / "glsl" / f).read_text().replace("#version 300 es", "#version 310 es")
        self.A = A = g.program(vertex_shader=src("quad.vert"), fragment_shader=src("paint.frag")); self.B = g.program(vertex_shader=src("flake.vert"), fragment_shader=src("flake.frag"))
        self.quad = g.vertex_array(A, [(g.buffer(np.array([-1, -1, 3, -1, -1, 3], "f4")), "2f", "p")]); self.none = g.vertex_array(self.B, [])
        for i, n in enumerate(("fg", "sky", "mask")):
            im = Image.open(ART / f"{scene}-{look}.{n}.png").convert("RGBA"); t = g.texture(im.size, 4, im.tobytes()); t.filter = (moderngl.LINEAR, moderngl.LINEAR); t.repeat_x = t.repeat_y = False; t.use(i); setattr(self, "t%d" % i, t)
        self.fb = g.framebuffer([g.texture((2560, 720), 4)])
        def pad(a, n): a = [(*q, 1)[:4] for q in (a or [])][:n]; return a + [(0, 0, 1, 0)] * (n - len(a)), len(a)
        puffs = c.get("puff") or []; puff, np_ = pad([q[:4] for q in puffs], 6); pdir, _ = pad([(*q[4:6], q[6] if len(q) > 6 else 3, 0) for q in puffs], 6); fire, nf = pad(c.get("fire"), 8); smoke, ns = pad(c.get("smoke"), 12)
        for k, v in dict(F=0, S=1, M=2, stars=c.get("stars", 1) * L["stars"], cloud=c.get("cloud", 1 if c.get("ridge") or c.get("sky") else 0), shade=0 if c.get("indoor") else L["shade"], aurora=c.get("aurora", 0) if look == "night" else 0, flick=L["flick"], smA=L["smA"], hz=c.get("horizon", 420), smL=L["smL"], smD=L["smD"], puff=puff, pdir=pdir, np=np_, fire=fire, smoke=smoke, nf=nf, ns=ns).items():
            if k in A: A[k].value = v
        self.flakes = [(0, round(c.get("snow", 0) * 420), L["snow"]), (1, round(c.get("leaves", 0) * 60), c.get("leafColour", (.92, .52, .16)))]
    def draw(self, t):
        w = t / self.loop * 2 * math.pi; self.fb.use(); self.gl.disable(moderngl.BLEND); self.A["w"].value = w; self.quad.render(moderngl.TRIANGLES, 3)
        for kind, n, tint in self.flakes:
            if n: self.gl.enable(moderngl.BLEND); self.B["w"].value = w; self.B["kind"].value = kind; self.B["tint"].value = tuple(tint); self.none.render(moderngl.TRIANGLES, 6, instances=n)
        return self.fb.read(components=4, alignment=1)
def main():
    a = argparse.ArgumentParser(); a.add_argument("scene"); a.add_argument("look"); a.add_argument("out"); a.add_argument("--at", type=float, default=5); a.add_argument("--loop", type=float, default=20); a.add_argument("--fps", type=int, default=60); a.add_argument("--crf", default="30"); a = a.parse_args(); t0 = time.time(); m = Move(a.scene, a.look, a.loop)
    if a.out.endswith(".png"): Image.frombytes("RGBA", (2560, 720), m.draw(a.at)).transpose(Image.FLIP_TOP_BOTTOM).convert("RGB").save(a.out); return print("ok", a.out, m.card)
    if any(w in m.card.lower() for w in ("llvmpipe", "softpipe")): sys.exit("FAILED: no graphics chip: " + m.card)
    tmp = a.out + ".part.webm"; ff = subprocess.Popen(["nice", "ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "2560x720", "-r", str(a.fps), "-i", "-", "-vf", "vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p10le", "-c:v", "libsvtav1", "-preset", "8", "-crf", a.crf, "-g", "120", "-svtav1-params", "tune=0", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", tmp], stdin=subprocess.PIPE, env={**os.environ, "SVT_LOG": "1"})
    n = round(a.loop * a.fps)
    for i in range(n): ff.stdin.write(m.draw(i / a.fps))
    ff.stdin.close(); code = ff.wait()
    if code: sys.exit(f"FAILED: ffmpeg {code}")
    os.replace(tmp, a.out); print(f"ok: {a.out}, {Path(a.out).stat().st_size / 1e6:.1f} MB, {time.time() - t0:.0f} s")
if __name__ == "__main__": main()
