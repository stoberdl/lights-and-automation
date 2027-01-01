"""Put a look together: python build.py [bake]. Lifts the drawing helpers in parts.js into looks.in.js, writes looks.js; "bake" also rebuilds the pictures from ./shots/."""
import sys,re,base64,json,os
from pathlib import Path
here=Path(__file__).resolve().parent; out=here.parent
parts=(here/"parts.js").read_text().splitlines()
def lift(m):
    L=[]
    for n in m.group(1).split()[2:]:
        hit=[l for l in parts if re.match(r"(const|function) "+re.escape(n)+r"\b",l)]
        assert len(hit)==1,(n,len(hit)); L.append(hit[0])
    return "\n".join(L)
if "bake" in sys.argv:
    from playwright.sync_api import sync_playwright
    want=[a for a in sys.argv[2:]] or ["w=city&t=day","w=city&t=night","w=city&t=day&snow","w=city&t=night&snow","w=hill&t=day","w=hill&t=night","w=hill&t=day&snow","w=hill&t=night&snow"]
    with sync_playwright() as p:
        b=p.chromium.launch(args=["--allow-file-access-from-files"]); rects=None
        for q in want:
            pg=b.new_page(); pg.on("pageerror",lambda e:print("ERR",e)); pg.goto(f"file://{here}/bake.html?{q}"); O=pg.evaluate("window.go"); pg.close()
            w=re.search("w=(\\w+)",q)[1]; t=re.search("t=(\\w+)",q)[1]; s="-snow" if "snow" in q else ""
            for k,n in (("land",f"{w}-{t}{s}"),("sky",f"{w}-sky-{t}"),("blur",f"{w}-{t}{s}-blur"),("fish",f"fish-{t}")):
                if k in O: d=base64.b64decode(O[k].split(",")[1]); (out/f"{n}.webp").write_bytes(d); print(n,len(d)//1024,"KB",flush=True)
            if "rects" in O: (here/"fish.json").write_text(json.dumps(O["rects"]))
        b.close()
fish=(here/"fish.json").read_text() if (here/"fish.json").exists() else "{}"
s=re.sub(r"/\*(LIFT [^*]+)\*/",lift,(here/"looks.in.js").read_text())
css=json.dumps((here/"looks.css").read_text())
tmp=here/"looks.new.js"; tmp.write_text(s+f"window.LOOK_FISH = {fish};\nwindow.LOOK_CSS = {css};\n")
import playwright,subprocess
node=Path(playwright.__file__).parent/"driver"/"node"; bad=subprocess.run([str(node),"--check",str(tmp)],capture_output=True,text=True).stderr
if bad: tmp.unlink(); sys.exit("not built, syntax error:\n"+bad[:700])       # the live bar loads this file: never hand it a broken one
tmp.replace(out/"looks.js"); print("looks.js",len(s)//1024,"KB")
