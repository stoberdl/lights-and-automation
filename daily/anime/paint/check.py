"""Look before going on. check.py sketches <scene> out.png: its sketches under each other, at half the screen's size.
check.py full <scene> <look> out.png: three strips cut from the real picture at full size, where bent lines and mush show."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
P = Path.home() / "paint"; out = sys.argv[-1]
if sys.argv[1] == "sketches": rows = [Image.open(p).convert("RGB").resize((1536, 432)) for p in sorted((P / "drafts").glob(f"{sys.argv[2]}-[1-4].png"))]
else: im = Image.open(P / "out" / f"{sys.argv[2]}-{sys.argv[3]}.png").convert("RGB"); rows = [im.crop((x, 200, x + 1536, 720)) for x in (0, 512, 1024)]
o = Image.new("RGB", (1536, sum(r.height + 6 for r in rows))); y = 0
for i, r in enumerate(rows): o.paste(r, (0, y)); ImageDraw.Draw(o).text((8, y + 6), str(i + 1), fill="white", stroke_width=3, stroke_fill="black", font_size=34); y += r.height + 6
o.save(out)
