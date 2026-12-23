"""Render every hand-drawn scene (day and night) to PNG, as guides for the painter."""
import json, sys, threading, http.server
from pathlib import Path
from playwright.sync_api import sync_playwright
D=Path.home()/"Lights/daily"; O=Path.home()/"paint/guides"
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*x): super().__init__(*x,directory=str(D))
    def log_message(s,*x): pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
jobs={}
for p in json.load(open(D/"cycle.json"))["pools"]:
    for e in p["scenes"]:
        for k,s in (("day",e.get("scene")),("night",e.get("night"))):
            if isinstance(s,dict) and s.get("file"): jobs[e["id"],k]=s
with sync_playwright() as pw:
    b=pw.chromium.launch(); pg=b.new_page(viewport={"width":2560,"height":720}); pg.goto(f"http://127.0.0.1:{srv.server_port}/scenes/",wait_until="commit")
    for (n,k),s in jobs.items():
        out=O/f"{n}-{k}.png"
        if out.exists(): continue
        try:
            pg.goto(f"http://127.0.0.1:{srv.server_port}/scenes/"); pg.add_script_tag(url="/reference/scene-helpers.js"); pg.add_script_tag(url="/"+s["file"])
            r=pg.evaluate("([f,o])=>{const v=eval(f)(o);document.body.innerHTML='';document.body.style.margin=0;if(typeof v==='string')document.body.innerHTML=v;else if(v&&v.nodeType)document.body.append(v);else return typeof v+JSON.stringify(v).slice(0,80);const e=document.body.firstElementChild;e.style.width='2560px';e.style.height='720px';e.style.display='block';return ''}",[s["fn"],s.get("opts") or {}])
            if r: print(n,k,r)
            pg.wait_for_timeout(150); pg.screenshot(path=str(out))
        except Exception as e: print("ERR",n,k,str(e)[:120])
    b.close()
print("done",len(jobs))
