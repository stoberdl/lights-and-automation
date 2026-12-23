#!/usr/bin/env python3
"""Work out the light of a scene once: light.py <scene> <look> [--spp 64] [--w 1280]. Writes out/<scene>-<look>.light."""
import argparse, http.server, sys, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright
a = argparse.ArgumentParser(); a.add_argument("scene"); a.add_argument("look"); a.add_argument("--spp", type=int, default=64); a.add_argument("--w", type=int, default=1280); a.add_argument("--threads", type=int, default=7); a = a.parse_args()
here = Path(__file__).resolve().parent; out = here / "out" / f"{a.scene}-{a.look}.light"; got = []
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *x): super().__init__(*x, directory=str(here.parent))
    def end_headers(self):
        for k, v in (("Cache-Control", "no-store"), ("Cross-Origin-Opener-Policy", "same-origin"), ("Cross-Origin-Embedder-Policy", "require-corp")): self.send_header(k, v)
        super().end_headers()
    def log_message(self, *x): pass
    def do_POST(self): out.write_bytes(self.rfile.read(int(self.headers["Content-Length"]))); got.append(1); self.send_response(204); self.end_headers()
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); t = time.time()
with sync_playwright() as pw:
    b = pw.chromium.launch(); p = b.new_page(); p.set_default_timeout(0); p.on("pageerror", lambda e: print("ERR", e)); p.goto(f"http://127.0.0.1:{srv.server_port}/anime/light.html")
    n = p.evaluate("([s, l, k, w, h, t]) => bake(s, l, k, w, h, t)", [a.scene, a.look, a.spp, a.w, a.w * 9 // 32, a.threads]); b.close()
print(f"light: {n} lamps, {time.time() - t:.0f} s"); sys.exit(not got)
