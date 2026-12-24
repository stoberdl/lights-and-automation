# Backgrounds built in code

Every place is a small 3D world written in Python. Blender renders it once per light (day, dusk, night); a shader then
adds everything that moves: clouds, rain or snow at real distances, water, wind, smoke, lamps. The camera never moves.
No painted or generated pictures, and nobody else's art.

## One new scene, start to finish
1. Copy the nearest file in `scenes/` to `scenes/<place>.py` (underscores). It needs `CAM`, `WATER`, `build()` and
   `live()` (what moves, in metres). `WEATHER = ("", "-wet", "-snow")` lists the weathers it has; `SNOWY = True` means
   snow always lies there. Parts: `kit.py` (shapes, materials), `town.py` (houses, shops, lamps, boats, trees),
   `wild.py` (snow, peaks, laden firs, chalets, chapel).
2. `./draft.sh <place> night 24` (about 2 minutes) and look at `~/paint/bl/out/<place>-night.png` at full size. Fix, repeat.
   Then `day` and `dusk`. A scene can correct its own grading in `live()`, under `look`; that needs no new render.
3. Put `"<date>": "<place-with-hyphens>"` in `../plan.json` and run `../build.py`. It renders at double size, animates
   every light and weather, and puts each loop on the bar as it finishes.

## Look before calling it good
- At 100%: nothing melted, floating, cut off or poking through; no holes in walls; windows show rooms.
- Behind the dashboard: temperature top left (x < 900, y < 260), headline top right (x > 1500, y < 260), tiles along
  the bottom (x > 925, y > 505). Keep those areas calm; put the best part in between.
- Day must look like day and snow must keep its shading. The picture must suit the date and the weather.

## Memory (this laptop has 16 GB)
`draft.sh` allows one render at a time, waits for free memory and puts a hard limit on Blender. Never start Blender
directly: on 2026-12-23 two at once used up the memory and closed everything in that terminal. Double-size pictures are
rendered in four strips for the same reason.
