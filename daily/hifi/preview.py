#!/usr/bin/env python3
"""Show a hifi scene in the real bar without changing the bar.

preview.py <live|layers> <scene-time> <out.png> [folder] [--gpu]: opens the running dashboard in a private
headless browser and, for that browser only, applies this branch's window.js changes and pictures."""
import datetime, json, subprocess, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
gpu = "--gpu" in sys.argv; args = [x for x in sys.argv[1:] if x != "--gpu"]
kind, name, out = args[:3]; folder = Path(args[3]) if len(args) > 3 else here / "out"
def git(*x): return subprocess.run(["git", "-C", str(here), *x], capture_output=True, text=True, check=True).stdout
def merged(live):   # this branch's window.js edits, three-way merged onto the running copy
    base = git("show", git("merge-base", "HEAD", "scenes/vineyard-harvest-table").strip() + ":daily/window.js")
    with tempfile.TemporaryDirectory() as t:
        for n, s in (("live", live), ("base", base), ("mine", (here.parent / "window.js").read_text())): Path(t, n).write_text(s)
        r = subprocess.run(["git", "merge-file", "-p", "live", "base", "mine"], cwd=t, capture_output=True, text=True)
        if r.returncode: sys.exit(f"window.js does not merge cleanly ({r.returncode})")
        return r.stdout
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=vulkan"] if gpu else ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 2560, "height": 720})
    pg.on("console", lambda m: m.type in ("warning", "error") and print("page:", m.text[:300]))
    def days(route):
        d = route.fetch().json(); k = datetime.date.today().isoformat(); spec = {kind: f"scenes/hifi/{name}"}
        d[k] = {**d.get(k, {}), "scene": spec, "night": spec}; d[k].pop("art", None)
        route.fulfill(body=json.dumps(d), content_type="application/json")
    pg.route("**/daily/window.js*", lambda r: r.fulfill(body=merged(r.fetch().text()), content_type="text/javascript; charset=utf-8"))
    pg.route("**/daily/days.json*", days)
    pg.route("**/daily/scenes/hifi/**", lambda r: r.fulfill(path=str((here.parent / "scenes/hifi" if r.request.url.split("?")[0].endswith("player.js") else folder) / r.request.url.split("/")[-1].split("?")[0])))
    pg.add_init_script("window.__f=0;const _r=requestAnimationFrame;(function k(){window.__f++;_r(k)})();const _d=WebGL2RenderingContext.prototype.drawArrays;window.__d=0;WebGL2RenderingContext.prototype.drawArrays=function(...a){window.__d++;return _d.apply(this,a)}")
    pg.goto("http://127.0.0.1:8790/?view=bar"); pg.wait_for_timeout(12000)
    pg.add_style_tag(content="#w-trash{display:none!important}")
    a = pg.evaluate("[performance.now(),__d,__f]"); pg.wait_for_timeout(5000); z = pg.evaluate("[performance.now(),__d,__f]"); s = (z[0] - a[0]) / 1000
    print(f"scene {(z[1]-a[1])/s:.1f} fps, page {(z[2]-a[2])/s:.1f} fps")
    pg.screenshot(path=out); b.close()
