#!/usr/bin/env python3
"""Stills or a clip from a layered scene: frames.py <folder> <scene-time> <out.png|out.mp4> [--at 12] [--secs 8 --fps 30]"""
import argparse, base64, functools, http.server, subprocess, tempfile, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
a = argparse.ArgumentParser(); a.add_argument("folder"); a.add_argument("id"); a.add_argument("out"); a.add_argument("--at", type=float, default=12); a.add_argument("--secs", type=float, default=8); a.add_argument("--fps", type=int, default=30); a.add_argument("--gpu", action="store_true"); a = a.parse_args()
here = Path(__file__).resolve().parent
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        p = p.split("?")[0].lstrip("/"); return str(here.parent / "scenes/hifi" / p) if p == "player.js" else str(Path(a.folder).resolve() / p)
    def log_message(self, *x): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
(Path(a.folder) / "blank.html").write_text("<!doctype html><style>body{margin:0;background:#000}</style><canvas id=c></canvas><script src=/player.js></script>")
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=vulkan"] if a.gpu else ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); pg = b.new_page(viewport={"width": 2560, "height": 720}); pg.on("console", lambda m: print("page:", m.text)); pg.goto(f"http://127.0.0.1:{srv.server_port}/blank.html")
    pg.evaluate("([id,t]) => HifiLive(c, '/' + id, {at: t}).then(p => { window.P = p; })", [a.id, a.at])
    grab = lambda kind, q: base64.b64decode(pg.evaluate("([k,q]) => c.toDataURL(k,q).split(',')[1]", [kind, q]))
    if a.out.endswith(".png"): Path(a.out).write_bytes(grab("image/png", 1))
    else:
        ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(a.fps), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-movflags", "+faststart", a.out], stdin=subprocess.PIPE)
        for i in range(int(a.secs * a.fps)): pg.evaluate("t => P.draw(t)", a.at + i / a.fps); ff.stdin.write(grab("image/jpeg", .96))
        ff.stdin.close(); ff.wait()
    b.close()
