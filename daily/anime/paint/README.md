# Painted backgrounds

Every scene is one picture painted at dusk by a local image model on the laptop's graphics card, then recoloured into
night and day, then given gentle movement. Since 2026-12-23; it replaced the 3D scenes one folder up.

0. **Sketches first.** The painter makes four small sketches of every new scene (about 2 minutes each) and stops there.
   Look at them with `paint.sh sketches <scene> out.png` and put `"ok": 1` to `4` in `scenes.json`. None good: change
   the prompt, delete `~/paint/drafts/<scene>-*.png`, let it sketch again. Never pick "the least bad one".
   Reject at once: heaps of small houses, crooked roofs or walls, lights that belong to no window, crowds, things that
   float, two styles in one picture, no clear subject. Few and large things beat many small ones.
1. `paint.py` finishes the chosen sketch as `~/paint/out/<scene>-dusk.png` (about 14 minutes). Look at it with
   `paint.sh check <scene> dusk out.png`: strips at full size. The small preview hides exactly the faults the user sees.
   (On 2026-12-23 a rooftop village passed in the small preview and was rejected as "literally random".)
2. Somebody looks at it and writes the scene's entry in `moves.json`: what moves, and where.
3. `paint.py` makes night and day from the same picture (`grade.py`, then a light detail pass; about 8 minutes each).
4. `../build.py` finds sky, lamps and water (`masks.py`), renders the loops (`move.py`, under a minute each) and puts
   them on the bar and in the rotation.

`paint.sh` runs all of it: `start`, `wait <scene> dusk`, `view <scene> dusk out.png`, `finish`.

## scenes.json

`"<slug>": {"guide": "none", "prompt": "...", "pools": ["winter"]}`. The prompt names the place and 6 to 10 things in it;
the style, the light and "no people" are added for you. `pools` says which seasons in `cycle.json` it may appear in.
Good prompts have one clear subject in the middle, something near, something far, and an open sky at both upper
corners, because the temperature (x < 900, y < 260) and the headline (x > 1500, y < 260) sit there.
Optional: `day`, `dusk`, `night` replace the light's own words; `seed` (default 7) gives another try at the same place.

## moves.json

Pixels of the 2560x720 picture, read off `paint.sh view` (its grid is in those pixels). A scene without an entry is not
animated. `{"horizon": 380}` is enough for a start.

| key | meaning |
|---|---|
| `horizon` | height where the ground meets the sky or far hills |
| `sky: 1` | let the clouds drift. Only when the sky is free of smoke, wires and thin branches, or those are in `notsky` |
| `ridge` | `[[x,y],...]` along the far hills, left to right, when hills and sky look alike; also turns on cloud drift |
| `notsky` | `[[x0,y0,x1,y1],...]` boxes the sky search must leave alone |
| `sway` | boxes around trees that may move a little |
| `water` | `[[[x,y],...],...]` outlines of open water |
| `smoke` | `[[x,y,size],...]` new smoke from a chimney; size about 20 |
| `puff` | `[[x,y,rx,ry,dx,dy,turns],...]` smoke or steam already in the painting, drifting |
| `fire` | `[[x,y,size],...]` flicker over a painted fire |
| `skyat` | `[[x,y],...]` a point in each piece of sky that is cut off from the top, such as under a garland |
| `floats: 1` | keep things that hang free in the sky (balloons, gondolas); otherwise they count as cloud |
| `snow: 1` | a few flakes; `leaves`, `stars`, `aurora` work the same way |
| `moon` | `[x,y,radius]` of a full moon in the picture, kept at night |
| `indoor: 1` | a room: no weather from the bar, and the light is repainted instead of recoloured |

## A picture is good when

The subject is clear and whole, nothing is bent or doubled (rails, roofs, windows, bridges), no people, letters or signature,
the upper corners are calm, and it looks hand painted. If not, change the prompt or `seed`, delete the picture, paint again.
