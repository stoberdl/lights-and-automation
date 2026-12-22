# hifi scenes

Path-traced backgrounds for the bar, rendered by plain JavaScript in headless Chromium (nothing to install).

- `scenes/*.js` describe a place in metres: real geometry, light and materials. `model.js` is the modelling kit.
- `render.py <scene> day|night --page live.html --spp 64` renders a layered, animated scene into `out/` (about 15 minutes each). Add `--k 0.5 --spp 16` for a one-minute draft.
- Every kind of light is saved as its own picture. `../scenes/hifi/player.js` mixes them on a canvas, which is what lets lamps flicker, bulbs twinkle on the snow, and leaves, clouds and steam move.
- `frames.py` makes a still or a clip; `preview.py live <scene-time> out.png` shows it in the running bar without changing the bar.
- To use one: copy its files from `out/` to `../scenes/hifi/`, then add `"live": "scenes/hifi/<scene>-<time>"` to the scene's spec in `days.json` or `cycle.json`. Keep `file` and `fn`: they are drawn if the live scene cannot run.
- `render.html` is the older, still kind (`"layers"`), used by `scenes/stonehenge.js`.
