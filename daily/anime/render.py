#!/usr/bin/env python3
"""Draw an anime scene on this laptop's graphics chip.

render.py <scene> <day|dusk|night> still.png [--at 5]      one frame, for checking
render.py <scene> <day|dusk|night> out.webm [--loop 20 --fps 60]   the seamless loop the bar plays"""
import argparse, glob, http.server, os, queue, subprocess, sys, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright
a = argparse.ArgumentParser(); a.add_argument("scene"); a.add_argument("look", choices=["day", "dusk", "night"]); a.add_argument("out"); a.add_argument("--at", type=float, default=12); a.add_argument("--loop", type=float, default=20); a.add_argument("--fps", type=int, default=60); a.add_argument("--secs", type=float, default=0); a.add_argument("--crf", default="31"); a = a.parse_args()
here = Path(__file__).resolve().parent; frames = queue.Queue(4)
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def __init__(self, *x): super().__init__(*x, directory=str(here.parent))
    def end_headers(self): self.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(self, *x): pass
    def do_POST(self): frames.put((int(self.path.split("/")[-1]), self.rfile.read(int(self.headers["Content-Length"])))); self.send_response(204); self.send_header("Content-Length", "0"); self.end_headers()
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
still = a.out.endswith(".png"); n = 1 if still else round((a.secs or a.loop) * a.fps); tmp = a.out + ".part.webm"
enc = ["-frames:v", "1", a.out] if still else ["-c:v", "libsvtav1", "-preset", "7", "-crf", a.crf, "-pix_fmt", "yuv420p", "-g", "120", "-svtav1-params", "tune=0", tmp]
ff = subprocess.Popen(["nice", "ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba" if still else "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-s", "2560x720", "-r", str(a.fps), "-i", "-", *(["-vf", "vflip"] if still else []), *enc], stdin=subprocess.PIPE, stderr=open(os.devnull, "w") if not still else None)
errs = []; t0 = time.time()
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=vulkan"]); pg = b.new_page(viewport={"width": 2560, "height": 720}); pg.set_default_timeout(0)
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and "404" not in m.text and errs.append(m.text))
    pg.goto(f"http://127.0.0.1:{srv.server_port}/anime/engine.html")
    try:
        st = pg.evaluate("async ([s, l, loop]) => { await loadScene(s); const q = await fetch('/anime/out/' + s + '-' + l + '.light'); window.R = await Anime(SCENE, l, loop, q.ok ? new Float32Array(await q.arrayBuffer()) : null); const g = c.getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'); return { ...R.stats, card: g.getParameter(x.UNMASKED_RENDERER_WEBGL) }; }", [a.scene, a.look, a.loop]); print(f"built in {time.time() - t0:.0f} s: {st['tris'] / 1e6:.1f}M triangles, {st['lights']} lights", flush=True); t1 = time.time()
        if not still and any(w in st['card'].lower() for w in ('swiftshader', 'llvmpipe')): raise RuntimeError('no graphics chip available, this would take days: ' + st['card'])
        pg.evaluate("""([n, fps, at]) => { window.go = (async () => { const open = new Set(); for(let i = 0; i < n; i++){ R.draw(at === null ? i / fps : at); const p = fetch('/frame/' + i, { method: 'POST', body: at === null ? R.yuv() : R.grab() }).then(() => open.delete(p)); open.add(p); if(open.size > 2) await Promise.race(open); else await new Promise(r => setTimeout(r)); } })().catch(e => console.error('ERROR ' + e.message)); }""", [n, a.fps, a.at if still else None])
        held = {}
        for i in range(n):
            while i not in held:
                try: k, d = frames.get(timeout=2); held[k] = d
                except queue.Empty:
                    pg.evaluate("1"); idle = globals().get("idle", 0) + 1
                    if errs or idle > 60: raise RuntimeError("drawing stopped")
            idle = 0; ff.stdin.write(held.pop(i))
            if i in (9, n // 4, n // 2, 3 * n // 4): print(f"  frame {i + 1}/{n}, {(i + 1) / (time.time() - t1):.1f} a second", flush=True)
    except Exception as e: errs.append(str(e))
    b.close()
ff.stdin.close(); code = ff.wait()
if errs or code: print("FAILED:", *(errs[:3] or [f"ffmpeg {code}"]), sep="\n"); Path(tmp).unlink(missing_ok=True); sys.exit(1)
if not still: os.replace(tmp, a.out)
print(f"ok: {a.out}, {Path(a.out).stat().st_size / 1e6:.1f} MB, {time.time() - t0:.0f} s")
