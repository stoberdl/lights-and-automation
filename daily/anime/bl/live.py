#!/usr/bin/env python3
"""Bring a rendered place to life on the Intel chip: live.py <scene> <look> out.webm|still.png [--at 5] [--secs 0] [--wx dry|wet|snow]

The town is rendered once (shoot.py); rain, ripples, wind, lamps, smoke and clouds are worked out for every frame, in the
real distances of the picture: a drop vanishes behind a roof, rings spread on the water, the reflection breaks up in them.
Times are seconds as seen on the bar (which plays at half speed): a loop is 40 of them, 30 frames each."""
import argparse, json, os, subprocess, sys, time, math
from pathlib import Path
NV = Path.home() / ".local/opt/nvgl"; FAST = (NV / "egl.json").exists() and os.environ.get("LIVE_CHIP") != "intel"     # the NVIDIA card if its OpenGL part is there (unpacked, not installed), else the Intel chip
os.environ.setdefault("__EGL_VENDOR_LIBRARY_FILENAMES", str(NV / "egl.json") if FAST else "/usr/share/glvnd/egl_vendor.d/50_mesa.json")
if FAST:
    import ctypes; vs = sorted((NV / "root/usr/lib/x86_64-linux-gnu").glob("libnvidia-*.so.[0-9]*.*"))
    for w in ("tls", "gpucomp", "glsi", "eglcore", "glcore"):
        for v in vs:
            if v.name.startswith(f"libnvidia-{w}.so"):
                try: ctypes.CDLL(str(v), mode=ctypes.RTLD_GLOBAL)
                except OSError: pass
import moderngl, numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent; OUT = Path.home() / "paint/bl/out"; LOOP = 40.
LOOK = json.loads((HERE / "looks.json").read_text())
def intel():
    for i in range(6):
        try: g = moderngl.create_context(standalone=True, backend="egl", require=330, device_index=i)
        except Exception: continue
        if any(w in g.info["GL_RENDERER"] for w in ("Intel", "NVIDIA")): return g
        g.release()
    if FAST and sys.argv[0].endswith("live.py"): os.environ.pop("__EGL_VENDOR_LIBRARY_FILENAMES"); os.execve(sys.executable, [sys.executable, *sys.argv], {**os.environ, "LIVE_CHIP": "intel"})     # after a driver update
    raise SystemExit("FAILED: no graphics chip answered")
def glsl(f): return (HERE / "glsl" / f).read_text().replace("#include common", (HERE / "glsl/common.glsl").read_text())
def half(a):
    """down to the bar's size, if it was drawn larger"""
    k = a.shape[0] // 720; return a if k < 2 else a.reshape(720, k, 2560, k, *a.shape[2:]).mean((1, 3))
def near(a): k = a.shape[0] // 720; return a if k < 2 else a.reshape(720, k, 2560, k).min((1, 3))
class Live:
    def __init__(self, scene, look, wx="wet"):
        rain, snow = float(wx == "wet"), float(wx == "snow"); part = look + "-snow" if wx == "snow" and (OUT / f"{scene}-{look}-snow-main.npz").exists() else look
        self.g = g = intel(); self.card = g.info["GL_RENDERER"]; cfg = json.loads((OUT / f"{scene}.json").read_text()); C = cfg["cam"]; self.L = L = {**LOOK[look], **cfg.get("look", {}).get("all", {}), **cfg.get("look", {}).get(look, {})}; q = lambda x, y, z: (1280 + C["f"] * x / y, C["hor"] - C["f"] * (z - C["z"]) / y); src = glsl
        d = {k: dict(np.load(OUT / f"{scene}-{part}-{k}.npz")) for k in ("main", "back", "refl") if k != "refl" or (OUT / f"{scene}-{part}-refl.npz").exists()}; d["refl"] = {k: v * 0 for k, v in d["back"].items()} if "refl" not in d else {k: v[::-1] for k, v in d["refl"].items()}
        def tex(a, f="f4", mip=False): a = np.ascontiguousarray(a.astype("f4")); a = a[..., None] if a.ndim == 2 else a; t = g.texture((a.shape[1], a.shape[0]), a.shape[2], a.tobytes(), dtype=f); t.repeat_x = t.repeat_y = False; t.filter = (moderngl.LINEAR,) * 2; return t
        self.quad = lambda p: g.vertex_array(p, [(g.buffer(np.array([-1, -1, 3, -1, -1, 3], "f4")), "2f", "p")]); T = {}
        for k, v in d.items():
            c = np.concatenate([half(v["rgb"]), half(v["a"][..., None])], -1); T[k] = self.paint(tex(c, "f4"), L.get("brush", 1.)); w = half(v["warm"]); z = np.where(v["z"] < 4.9e3, v["z"], 5e3); zn = near(z); e = np.pad(zn, 1, mode="edge"); zm = np.min([e[1 + j:721 + j, 1 + i:2561 + i] for j in (-1, 0, 1) for i in (-1, 0, 1)], 0); fk = L["fogk"]; T[k + "z"] = tex(np.stack([w, zn, half(np.clip(np.minimum(z, 420) - fk[0], 0, None) / fk[1] * (z < 4.9e3)), zm], -1))
            T[k + "z"].filter = (moderngl.NEAREST,) * 2
        a, b = near(d["main"]["z"]), near(d["back"]["z"]); m = (a < b - .04).astype("f4"); e = np.pad(m, 1, mode="edge"); m = np.max([e[1 + j:721 + j, 1 + i:2561 + i] for j in (-1, 0, 1) for i in (-1, 0, 1)], 0); T["mask"] = tex(m)
        self.T = T; self.S = g.program(vertex_shader=src("quad.vert"), fragment_shader=src("world.frag")); self.P = g.program(vertex_shader=src("quad.vert"), fragment_shader=src("finish.frag")); self.D = g.program(vertex_shader=src("drops.vert"), fragment_shader=src("drops.frag")); self.vS = self.quad(self.S); self.vP = self.quad(self.P); self.none = g.vertex_array(self.D, [])
        self.hdr = g.texture((2560, 720), 4, dtype="f2"); self.hdr.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR); self.hdr.repeat_x = self.hdr.repeat_y = False; self.F = g.framebuffer([self.hdr]); self.fin = g.framebuffer([g.texture((2560, 720), 4)])
        def arr(name, rows, n, w=4): rows = [list(r)[:w] + [0] * (w - len(r)) for r in rows][:n]; return name, len(rows), rows + [[0] * w] * (n - len(rows))
        f = C["f"]; sp = [(q(a, y, z)[0], q(b, y, z)[0], q(a, y, z)[1], y) for a, b, y, z in cfg.get("spans", [])]; st = [(*q(x, y, z), (h) * f / y, wd * f / y) for x, y, z, h, wd in cfg.get("stand", [])]; bo = [(*q(x, y, z), wd * f / y, hh * f / y) for x, y, z, wd, hh, k in cfg.get("bob", [])]; bk = [(k, i * 1.7, 0, 0) for i, (*_, k) in enumerate(cfg.get("bob", []))]; sm = [(*q(x, y, z), s * f / y, y) for x, y, z, s in cfg.get("smoke", [])]
        U = dict(cam=(f, C["hor"], C["z"], 0), rain=rain * L["rain"], snow=snow, fogc=tuple(L["fog"]), skyT=tuple(L["skyT"]), skyM=tuple(L["skyM"]), skyL=tuple(L["skyL"]), cl=tuple(L["cloud"]), watc=tuple(L["water"]), fogk=tuple(L["fogk"]), wind=L["wind"], streak=tuple(L["streak"]), sat=L["sat"], con=L["con"], expo=L["expo"], tint=tuple(L["tint"]), lift=tuple(L["lift"]), glowk=L["glow"], flick=L["flick"])
        fr = cfg.get("fire"); U["fire"] = (*q(*fr[:3]), fr[3] * f / fr[1], fr[4] * f / fr[1]) if fr else (0, 0, 0, 0); U["firez"] = fr[1] if fr else 0; U["inner"] = cfg.get("inner", 0); U["fw"] = float(L.get("fw", 0)) * (wx != "wet"); U["aur"] = float(L.get("aur", 0)) * (wx == "dry"); U["cover"] = float(L.get("cover", 1)) if wx == "dry" else 1.; U["water"] = float(cfg.get("water", True))
        tr = cfg.get("tree"); U["tree"] = (*q(*tr[:3]), tr[3] * f / tr[1], 0) if tr else (0, 0, 0, 0)
        for n, c, r in (arr("span", sp, 8), arr("stand", st, 4), arr("bob", bo, 6), arr("bobk", bk, 6), arr("smoke", sm, 8)): U[n] = r; U["n_" + n] = c
        for p in (self.S, self.P, self.D):
            for k, v in U.items():
                if k in p: p[k].value = v
        for i, k in enumerate(("main", "mainz", "back", "backz", "refl", "reflz", "mask")): T[k].use(i); self.S["main_" if k == "main" else k].value = i
        self.hdr.use(8); self.P["H"].value = 8; self.D["Z"].value = 1; self.D["cam"].value = (f, C["hor"], C["z"], 0); self.drips = cfg.get("drip", []); self.spl = cfg.get("splash", []); self.rain = rain * L["rain"]; self.D["col"].value = tuple(L["streak"])
    def paint(self, t, k):
        """Brushwork: each point takes the calmest wedge around it, stretched along the forms. Only once, on the still picture."""
        g = self.g; src = glsl; a = g.texture(t.size, 4, dtype="f4"); b = g.texture(t.size, 4, dtype="f4"); a.filter = b.filter = t.filter; [setattr(x, "repeat_" + c, False) for x in (a, b) for c in "xy"]
        for f, o in (("tensor.frag", a), ("brush.frag", b)): p = g.program(vertex_shader=src("quad.vert"), fragment_shader=src(f)); t.use(0); a.use(1); p["A"].value = 0; ("T" in p) and setattr(p["T"], "value", 1); ("k" in p) and setattr(p["k"], "value", k); g.framebuffer([o]).use(); g.disable(moderngl.BLEND); self.quad(p).render(moderngl.TRIANGLES, 3)
        return b
    def draw(self, t):
        g = self.g; w = t / LOOP
        for p in (self.S, self.P, self.D):
            if "t" in p: p["t"].value = w
        self.F.use(); g.disable(moderngl.BLEND); self.vS.render(moderngl.TRIANGLES, 3); g.enable(moderngl.BLEND); g.blend_func = (moderngl.SRC_ALPHA, moderngl.ONE_MINUS_SRC_ALPHA)
        if self.rain > 0:
            for i, (x0, x1, y, z1, z0) in enumerate(self.drips): self.D["kind"].value = 0; self.D["A"].value = (x0, x1, y, y); self.D["B"].value = (z1, z0, i * 7.3, 1); self.none.render(moderngl.TRIANGLES, 6, instances=int((x1 - x0) * 9))
            for i, (x0, x1, y0, y1, z, k) in enumerate(self.spl): self.D["kind"].value = 1; self.D["A"].value = (x0, x1, y0, y1); self.D["B"].value = (z, z, i * 3.1, k); self.none.render(moderngl.TRIANGLES, 6, instances=int((x1 - x0) * 22 * k * self.rain))
        g.disable(moderngl.BLEND); self.hdr.build_mipmaps(); self.hdr.use(8); self.fin.use(); self.vP.render(moderngl.TRIANGLES, 3); return self.fin.read(components=4, alignment=1)
def main():
    a = argparse.ArgumentParser(); a.add_argument("scene"); a.add_argument("look"); a.add_argument("out"); a.add_argument("--at", type=float, default=6.3); a.add_argument("--secs", type=float, default=0); a.add_argument("--wx", default="wet", choices=("dry", "wet", "snow")); a.add_argument("--crf", default="27"); a.add_argument("--real", action="store_true", help="a clip at true speed, for showing"); a = a.parse_args(); m = Live(a.scene, a.look, a.wx); t0 = time.time()
    if a.out.endswith(".png"): Image.frombytes("RGBA", (2560, 720), m.draw(a.at)).convert("RGB").save(a.out); return print("ok", a.out, m.card)
    if any(w in m.card.lower() for w in ("llvmpipe", "softpipe")): sys.exit("FAILED: no graphics chip: " + m.card)
    tmp = a.out + ".part" + Path(a.out).suffix; enc = ["-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart"] if a.out.endswith(".mp4") else ["-c:v", "libsvtav1", "-preset", "8", "-crf", a.crf, "-g", "120", "-pix_fmt", "yuv420p10le", "-svtav1-params", "tune=0:mbr=24000"]     # falling snow would take 250 MB without a ceiling
    ff = subprocess.Popen(["nice", "ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "2560x720", "-r", "30" if a.real else "60", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", *enc, "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", tmp], stdin=subprocess.PIPE, env={**os.environ, "SVT_LOG": "1"})
    n = round((a.secs or LOOP) * 30)
    for i in range(n): ff.stdin.write(m.draw(i / 30))
    ff.stdin.close(); code = ff.wait()
    if code: sys.exit(f"FAILED: ffmpeg {code}")
    os.replace(tmp, a.out); print(f"ok: {a.out}, {Path(a.out).stat().st_size / 1e6:.1f} MB, {time.time() - t0:.0f} s")
if __name__ == "__main__": main()
