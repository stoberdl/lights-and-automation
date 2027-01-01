"""Draw the layers of a look: python shoot.py OUTDIR "city.html?t=day&snow&aa=2=>city-day-snow.png" ..."""
import sys,time,base64,os
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=angle","--use-angle=gl-egl","--ignore-gpu-blocklist"])
    for a in sys.argv[2:]:
        q,o=a.split("=>"); t0=time.time(); pg=b.new_page(); pg.on("console",lambda m:print("LOG",m.text[:900]))
        try:
            pg.goto(f"file://{here}/{q}",wait_until="commit"); pg.wait_for_function("document.title==='done'||document.title==='bad'",timeout=240000)
            open(f"{out}/{o}","wb").write(base64.b64decode(pg.evaluate("document.getElementById('g').toDataURL('image/png')").split(",")[1])); print(o,round(time.time()-t0,1),flush=True)
        except Exception as e: print("FAILED",o,str(e)[:300],flush=True)
        pg.close()
    b.close()
