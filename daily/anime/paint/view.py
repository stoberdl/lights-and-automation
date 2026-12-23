"""A small copy of a painting with a grid in full-size pixels, for reading off where things are: view.py in.png out.png"""
import sys
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert("RGB"); d = ImageDraw.Draw(im, "RGBA")
for x in range(0, im.width, 200): d.line([(x, 0), (x, im.height)], fill=(255, 255, 255, 90)); d.text((x + 4, 4), str(x), fill="white", stroke_width=2, stroke_fill="black", font_size=22)
for y in range(0, im.height, 100): d.line([(0, y), (im.width, y)], fill=(255, 255, 255, 90)); d.text((4, y + 4), str(y), fill="white", stroke_width=2, stroke_fill="black", font_size=22)
im.resize((1920, 540)).save(sys.argv[2])
