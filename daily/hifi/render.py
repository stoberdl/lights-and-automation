#!/usr/bin/env python3
"""Render a hifi scene: render.py <scene> [day|night] [--k 1] [--spp 128] [--threads 7]

Serves this folder on a private local port, opens render.html in headless Chromium at low
priority, and saves the pictures into out/: <scene>-<time>-{sky,clouds,land}.webp for the bar
and <scene>-<time>-full.png to look at."""
import argparse, glob, http.server, os, re, subprocess, sys, tempfile, threading, time
from pathlib import Path

here = Path(__file__).resolve().parent
a = argparse.ArgumentParser()
a.add_argument("scene"); a.add_argument("time", nargs="?", default="day")
a.add_argument("--k", default="1"); a.add_argument("--spp", default="128"); a.add_argument("--threads", default="7")
a.add_argument("--page", default="render.html", help="live.html for the animated, layered kind"); a.add_argument("--out", default=str(here / "out")); a.add_argument("--limit", type=int, default=5400)
a = a.parse_args()
out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
done = threading.Event(); failed = []

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *x): super().__init__(*x, directory=str(here))
    def end_headers(self):
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        self.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(self, *x): pass
    def do_POST(self):
        body = self.rfile.read(int(self.headers["Content-Length"]))
        if self.path.startswith("/save/"):
            name = self.path[6:]
            if re.fullmatch(r"[\w.-]+", name): (out / name).write_bytes(body); print("saved", name, len(body) // 1024, "KB", flush=True)
        else:
            m = body.decode(); print(m, flush=True)
            if m.startswith("ERROR"): failed.append(m); done.set()
            if m == "DONE": done.set()
        self.send_response(204); self.end_headers()

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
chrome = sorted(glob.glob(os.path.expanduser("~/.cache/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell")))[-1]
url = f"http://127.0.0.1:{srv.server_port}/{a.page}?scene={a.scene}&time={a.time}&k={a.k}&spp={a.spp}&threads={a.threads}"
t = time.time()
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    p = subprocess.Popen(["nice", "-n", "19", chrome, "--disable-gpu", "--no-first-run", "--remote-debugging-port=0", f"--user-data-dir={prof}",
                          "--disable-background-timer-throttling", "--disable-renderer-backgrounding", url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    while not done.wait(2):
        if p.poll() is not None: failed.append("Chromium quit early"); break
        if time.time() - t > a.limit: failed.append("took too long"); break
    p.terminate(); p.wait()
print(f"{'FAILED: ' + failed[0] if failed else 'ok'} after {time.time() - t:.0f} s")
sys.exit(bool(failed))
