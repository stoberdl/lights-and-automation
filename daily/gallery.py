"""One picture a day: saves today's background as a small still and lists it in GALLERY.md, newest first.

Run by run-daily.sh after the day's scene is settled. The title is left out if it could name the home area."""
import datetime, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT, PAGE = HERE / "gallery", HERE.parent / "GALLERY.md"
WORDS = Path.home() / ".config/lightd/privacy-scan.txt"
# Weather or sunset on a known date could point at the home area.
WEATHER = re.compile(r"\d+°|\b(rain|storms?|thunderstorms?|frost|snow showers|windy|warmer|colder|cooler|coldest|sunny|sunset|cold front|dark by)\b", re.I)
HEAD = "# Daily backgrounds\n\nThe dashboard wears a different animated scene every day. The scenes are written in code and rendered here.\n"


def still(loop):
    for part in ("-day", "-day-snow", "-dusk", "-night", ""):
        for f in (HERE / "scenes/anime" / f"{loop}{part}.webm.json", HERE / "scenes/stills" / f"{loop}{part}.webp"):
            if f.exists():
                return f


def add(day, d):
    loop = (d.get("scene") or {}).get("loop") or (d.get("night") or {}).get("loop")
    src = still(loop) if loop else None
    if not src:
        return False
    OUT.mkdir(exist_ok=True)
    img = OUT / f"{day}.webp"
    if not img.exists():
        subprocess.run(["ffmpeg", "-v", "error", "-y", *(["-ss", "2"] if src.suffix == ".json" else []), "-i", str(src), "-frames:v", "1",
                        "-vf", "scale=960:-2", "-map_metadata", "-1", "-c:v", "libwebp", "-quality", "80", str(img)], check=True, timeout=60)
    title, words = d.get("title") or "", [w.strip().lower() for w in WORDS.read_text().splitlines() if w.strip()]
    if any(w in title.lower() for w in words) or d.get("kind") == "Forecast" or WEATHER.search(title):
        title = ""
    name = loop.replace("-", " ").capitalize()
    entry = f"\n## {day}: {name}\n" + (f"\n{re.sub(r'[<>|`]', '', title)}\n" if title else "") + f"\n![{name}](daily/gallery/{day}.webp)\n"
    old = PAGE.read_text()[len(HEAD):] if PAGE.exists() else ""
    if f"## {day}:" in old:
        return False
    parts = [p for p in re.split(r"(?m)(?=^\n## \d{4}-)", old) if p.strip()] + [entry]
    parts.sort(key=lambda p: re.search(r"\d{4}-\d\d-\d\d", p)[0], reverse=True)
    PAGE.write_text(HEAD + "".join(parts))
    return True


if __name__ == "__main__":
    days = json.loads((HERE / "days.json").read_text())
    for day in sys.argv[1:] or [datetime.date.today().isoformat()]:
        print(f"gallery {day}:", "added" if add(day, days.get(day) or {}) else "nothing to add")
