# Anime scenes for the bar

**New scenes are painted, not modelled: see `paint/README.md`.** This page describes the older 3D scenes, which still work.

Real 3D places, drawn like the painted backgrounds of a good anime film (soft real light, brushwork, no outlines; the user
found flat tones with ink lines "too CG" on 2026-12-22) and saved as a seamless 20-second, 60 fps loop
for each light: `day`, `dusk` (75 minutes before sunset to 20 after) and `night`. The bar just plays the video.

- `scenes/<slug>.js`  one place. `plan.json`  which date shows which scene.
- `still.sh <slug> <look> <out.png> [--at 8]`  one frame in a few seconds. **Look at stills before planning a scene.**
- `build.py`  draws every loop the plan needs and does not have (about 12 minutes each), then points `days.json` at
  finished ones and adds them to the background button's rotation. `--status` shows progress.
- `light.py`  works out the real light of a scene once (sky, sun, lamps, bounces), possible because the camera is still.
  `still.sh` and `build.py` run it for you. A scene can tune it with `paint: { night: { exp: 1.5 } }`; see PAINT in engine.js.
- `engine.js` the renderer, `kit.js` the building kit, `render.py` runs it on the laptop's graphics chip.

## Writing a scene

Metres. x right, y away from the camera, z up. The camera stands near (0,0,2.5) looking along +y.
A point at (x, y, z) lands on screen at `1280 + 1900*x/y`, `cy - 1900*(z - camZ)/y`.
So at y = 40 the screen is 54 m wide and something 8 m tall ends about 260 px above the horizon.

```js
/* What the place is, in a line or two. */
var SCENE = { cam: { x: 0, y: 0, z: 2.6, f: 1900, cy: 450, look: [0, 44] },   // the camera never moves
  seed: 7, shadow: { at: [0, 40, 6], w: 56, h: 36 }, drift: [-30, 30, 9, 40],   // drift: where loose snow blows, x0,x1,y0,y1
  looks: { night: { moon: [1060, 84, 32] } },   // per-light overrides of LOOKS in engine.js
  build(B, S, K){ K.ground((x, y) => 0); K.way([[0, 5], [1, 20], [0, 40]], 1.5); K.house(-10, 42, { wall: "redwood", door: 0, chimney: 1.7 }, .2); K.backdrop(); } };
```

The kit: `K.ground(h)` first (snow; h shapes it), then `way`, `fir`, `bare(x,y,k,lit)`, `wood`, `backdrop`, `peaks`, `house(x,y,options,turn)`,
`church`, `lamp`, `bench`, `fence`, `stall`, `xmas(x,y,height)`, `star`, `gift`, `snowman`, `string(a,b,sag)`; inside a piece `K.wreath`, `K.garland`, `K.bow`.
Anything else: `K.make(g => { g.box("red",x0,y0,z0,x1,y1,z1); g.tube(...); g.ball(...); g.lathe(...); g.quad(...); g.light(x,y,z,strength); g.smoke(x,y,z); g.fire(x,y,z); }, x, y, z, turn)`.
Materials are named at the top of `kit.js`; add one with `K.mat("name", "#hex", kind)`. For ground that is not snow, override material 1's colours
with `K.mat("snow", "#6fa052", 1)` and skip the snowy pieces (or change what "snow" covers).
Moving things: `K.mover(() => K.make(...), (u, a) => ({x, y, z, rot}))`; u runs 0 to 1 over the loop and must end where it began.
Interiors: `interior: 1` (see `christmas-morning-room.js`).

## A scene is good when

- the top corners are calm (temperature x < 900, headline x > 1500, both y < 260); buildings and trees stay below y 170 there
- it is a calm background: the camera stays still (the user asked for this on 2026-12-22; never use `glide`), and one or two
  things move gently, such as smoke, water, a fire, clouds or a slow train. The bar plays loops at half speed, so 40 s a round
- it has a clear subject in the middle, three or more depths, and nothing important cut off by the bottom edge (y > 540 is mostly covered)
- no people, no falling rain or snow (the bar adds weather itself), nothing floating, no lettering
- it looks right in all three lights
