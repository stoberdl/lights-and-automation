/* Marconi on Signal Hill: Cabot Tower on its red sandstone headland above the
   Narrows of St. John's, Newfoundland, with the kite that held up the aerial
   when the first transatlantic wireless signal came in on 12 December 1901.
   The land is a world3d() model (reference/scene-helpers.js): the headland and
   far hills are per-pixel raster fields; tower, fever hospital, wooden houses,
   spruces, wharves and schooners stand at real positions under one camera
   (eye 30 m above the sea).
   opts.time === "night": young crescent, stars, a few Geminid streaks, lit
   windows, floodlit tower and light streaks on the water.
   opts.part = "sky" | "clouds" | "land".                                     */
function marconiSignalHillArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const r = rng(1212), rs = rng(501), rh = rng(1901), rt = rng(77);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const HY = 440, EYE = 30, FL = 2000;
  const T = c => NIGHT ? mix(mix(c, "#62688a", .3), "#08102c", .56) : c;
  const HZ = NIGHT ? "#2a3860" : "#d6dbe4", LAMP = "#ffc668";
  const poly = pts => "M" + pts.map(p => F(p[0]) + "," + F(p[1])).join(" L") + "Z";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

  /* ---------- sky ---------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#040a20"/><stop offset=".5" stop-color="#0d1b42"/><stop offset=".85" stop-color="#243766"/><stop offset="1" stop-color="#42496e"/>`
    : `<stop offset="0" stop-color="#4478b4"/><stop offset=".45" stop-color="#82acd2"/><stop offset=".76" stop-color="#c6d6e4"/><stop offset=".91" stop-color="#f2e0cc"/><stop offset="1" stop-color="#f6d8b8"/>`;
  const glowStops = NIGHT
    ? `<stop offset="0" stop-color="#b8c8f4" stop-opacity=".22"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#ffe8c0" stop-opacity=".85"/><stop offset=".35" stop-color="#ffdab4" stop-opacity=".3"/><stop offset="1" stop-color="#ffd0a8" stop-opacity="0"/>`;
  const DEFS = `<defs>
    <linearGradient id="msSky" x1="0" y1="0" x2="0" y2="${HY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="msLight" cx="-80" cy="300" r="1500" gradientUnits="userSpaceOnUse">${glowStops}</radialGradient>
    <linearGradient id="msSea" x1="0" y1="${HY}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">${NIGHT
      ? `<stop offset="0" stop-color="#33426c"/><stop offset=".2" stop-color="#18264e"/><stop offset="1" stop-color="#060e26"/>`
      : `<stop offset="0" stop-color="#c2d0da"/><stop offset=".16" stop-color="#6c90ac"/><stop offset=".6" stop-color="#335a78"/><stop offset="1" stop-color="#1c3a54"/>`}</linearGradient>
    <radialGradient id="msGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".9"/><stop offset=".35" stop-color="#ffab48" stop-opacity=".3"/><stop offset="1" stop-color="#ffab48" stop-opacity="0"/></radialGradient>
    <linearGradient id="msHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".7"/><stop offset="1" stop-color="${HZ}" stop-opacity="0"/></linearGradient>
    <filter id="msCloudy" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".014 .035" numOctaves="4" seed="41" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="38" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.2"/></filter>
    <filter id="msLeafy" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="msRipple" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".012 .17" numOctaves="2" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="24" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.4 .6"/></filter>
    <filter id="msPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="6"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .38  0 0 0 .6 0"/></filter>
  </defs>`;
  let s = DEFS + `<rect width="${W}" height="${H}" fill="url(#msSky)"/><rect width="${W}" height="${H}" fill="url(#msLight)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 620; i++) { const x = rs() * W, y = Math.pow(rs(), 1.25) * 400, big = rs() < .07;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.8 : F(.6 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(.25 + rs() * .6 * (1 - y / 480))}"/>`; }
    const mx = 560, my = 318, R = 21;
    s += `<radialGradient id="msMoon"><stop offset="0" stop-color="#d8e2ff" stop-opacity=".3"/><stop offset="1" stop-color="#d8e2ff" stop-opacity="0"/></radialGradient><circle cx="${mx}" cy="${my}" r="${R * 5}" fill="url(#msMoon)"/><circle cx="${mx}" cy="${my}" r="${R}" fill="#8a96c0" opacity=".18"/>`;
    s += `<path d="M${mx},${my - R} A${R},${R} 0 0 1 ${mx},${my + R} A${R * .55},${R} 0 0 0 ${mx},${my - R}Z" fill="#fdf4d8" transform="rotate(28 ${mx} ${my})"/>`;
    /* Geminid streaks */
    [[1160, 52, 86, 34], [1440, 78, -70, 30], [720, 168, 60, 26]].forEach(([x, y, dx, dy], i) => {
      s += `<linearGradient id="msMet${i}" x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#cfe0ff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff"/></linearGradient><path d="M${x},${y} l${dx},${dy}" stroke="url(#msMet${i})" stroke-width="2.2" stroke-linecap="round"/>`; });
  }
  const skyPart = s;

  /* ---------- clouds: broken winter heaps low over the sea, flat bases ---------- */
  let c = "";
  const heap = (x, y, wd, tall, cls) => { let a = "", b = "", h = "";
    for (let k = 0; k < 26; k++) { const t = rs() * 2 - 1, rad = tall * (.28 + rs() * .5) * (1 - t * t * .7), px = x + t * wd / 2, py = y - rad * .55 - rs() * tall * .3 * (1 - t * t);
      a += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(rad * 1.5)}" ry="${F(rad)}" fill="${NIGHT ? "#222e56" : "#e4e6ee"}"/>`;
      h += `<ellipse cx="${F(px - rad * .35)}" cy="${F(py - rad * .3)}" rx="${F(rad * .95)}" ry="${F(rad * .6)}" fill="${NIGHT ? "#3c4a76" : "#fdf6ee"}"/>`; }
    for (let k = 0; k < 8; k++) b += `<ellipse cx="${F(x + (k / 7 - .5) * wd * .85)}" cy="${F(y - 3)}" rx="${F(wd * .11)}" ry="${F(tall * .16)}" fill="${NIGHT ? "#18224a" : "#b4bed2"}"/>`;
    return `<g class="${cls}" opacity=".93"><g filter="url(#msCloudy)">${a}${h}${b}</g></g>`; };
  c += heap(300, 372, 520, 62, "drift1") + heap(830, 255, 300, 44, "drift2") + heap(1780, 300, 420, 52, "drift3") + heap(2330, 345, 480, 66, "drift1") + heap(640, 405, 380, 30, "drift2") + heap(1930, 66, 260, 26, "drift2");
  const cloudPart = c;

  /* ================= the world ================= */
  const w = world3d({ h: EYE, hy: HY, f: FL, light: [-.8, .42, -.34], tone: T, fog: HZ, fogK: .00022,
    shadow: NIGHT ? "#04060e" : "#2c3250", rim: NIGHT ? "#b8c8f4" : "#ffe0b4", shade: .52, hi: .3, night: NIGHT, lamp: LAMP });
  const N = noise2(311), N2 = noise2(97), N3 = noise2(13);
  const TX = 9, TZ = 345, TY = 54;

  /* the headland: sea cliffs on the left and front, a rocky summit, low harbour ground to the right */
  const leftEdge = z => -66 + (z - 290) * .12 + 11 * N(z / 38, 2.7) + 4 * N2(z / 11, 8);
  const frontEdge = x => 290 + 9 * N(x / 31, 5.1) + 3.5 * N2(x / 9, 1.3) - Math.max(0, x - 55) * .16 + 20 * Math.exp(-(((x + 28) / 9) ** 2));
  const headland = (x, z) => {
    const d = Math.min(x - leftEdge(z), z - frontEdge(x), 560 - z);
    if (d < 0) return -1;
    const rough = N(x / 17, z / 17) * 3.2 + N2(x / 6.5, z / 6.5) * 1.3 + N3(x / 2.6, z / 2.6) * .45;
    const crag = Math.abs(N2(x / 23 + 4, z / 29));
    let top = 5 + 36 * Math.exp(-(((x - 6) / 52) ** 2 + ((z - 352) / 62) ** 2)) + 17 * Math.exp(-(((x + 30) / 26) ** 2 + ((z - 365) / 50) ** 2))
      + 11 * Math.exp(-(((x - 66) / 24) ** 2 + ((z - 385) / 40) ** 2)) + crag * 7;
    const pad = Math.exp(-(((x - TX + 7) / 22) ** 4 + ((z - TZ - 4) / 17) ** 4));
    top = top * (1 - pad) + TY * pad;
    const rise = .5 * sm(d / 5) + .5 * sm((d - 3) / 38);
    return Math.max(.15, top * rise + rough * sm(d / 7) * (1 - pad)); };
  /* far shores: the south side hills across the harbour and a long cape out to sea */
  const hills = mountainField({ seed: 61, scale: 420, oct: 6, peaks: [
    { x: 520, z: 1100, h: 105, rx: 260, rz: 240 }, { x: 230, z: 1250, h: 60, rx: 200, rz: 200 }, { x: 900, z: 1500, h: 130, rx: 420, rz: 300 },
    { x: -1500, z: 3600, h: 95, rx: 420, rz: 300 }, { x: -950, z: 3900, h: 48, rx: 380, rz: 260 } ] });
  const far = (x, z) => { if (z < 820) return -1; /* shelve gently into the harbour so the near shore is not a cut face */
    const v = hills(x, z) * sm((z - 830 - 40 * N(x / 70, 3)) / 260) - 4; return v > 0 ? v : -1; };

  const rgb = hexRGB, lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
  const RED1 = rgb("#a0644e"), RED2 = rgb("#6a4244"), RED3 = rgb("#bc8466"), GRASS = rgb("#b09054"), HEATH = rgb("#7e5238"), SPR = rgb("#2c4438"), SNOW = rgb("#f2f4fa"), WET = rgb("#2e2a30");
  const col = (x, y, z, n) => {
    const k = N3(x / 9, z / 9), j = N2(x / 3.2, z / 3.2);
    if (z > 700) { let v = lerp(SPR, HEATH, .4 + N(x / 60, z / 60) + j * .3); return lerp(v, SNOW, sm((N3(x / 45, z / 45) + k * .4 - .15) / .3) * .75); }
    const steep = 1 - n[1];
    const strata = Math.sin(y * .95 + N(x / 14, z / 14) * 4.5 + x * .09);
    let rock = lerp(RED1, RED2, .45 + strata * .38 + j * .35);
    rock = lerp(rock, RED3, sm((N(x / 21 + 7, y / 6) - .25) / .3));
    rock = lerp(rock, RED2, sm((N2(x / 2.4, y / 19) - .35) / .25) * .8);            // vertical cracks
    let turf = lerp(GRASS, HEATH, .5 + N(x / 13, z / 13) * 1.1 + j * .5);
    turf = lerp(turf, SPR, sm((N(x / 8 + 30, z / 11) - .33) / .18));
    let v = lerp(turf, rock, sm((steep - .17 + k * .14) / .15));
    const snow = sm((N3(x / 15 + 11, z / 13) + j * .35 - .12) / .22) * sm((.3 - steep) / .16);
    v = lerp(v, SNOW, snow * .95);
    return lerp(v, WET, sm((2.4 + j * 1.2 - y) / 1.4)); };
  /* two rasters: only the headland is mirrored (the far shore's reflection smears) */
  w.raster({ z0: 820, z1: 4600, step: .0014, scale: .75, top: 200, bottom: HY + 70, h: far, col, amb: .46,
    tone: rgbTone(T), fog: HZ, fogK: .00022, noRefl: true, key: 3e6 });
  const moonlit = c => { const o = rgbTone(T)(c); if (!NIGHT) return o;               /* moonlight lifts the snow */
    const b = sm(((c[0] + c[1] + c[2]) / 765 - .6) / .25) * .45; return o.map((v, i) => v + ([140, 160, 208][i] - v) * b); };
  w.raster({ z0: 262, z1: 570, step: .0009, scale: .85, top: 150, bottom: H, h: headland, col, amb: .46,
    tone: moonlit, fog: HZ, fogK: .00022, key: 2e6 });

  const on = (x, z) => Math.max(0, headland(x, z));
  const STONE = "#a86450", STONE2 = "#8e4e40", TRIM = "#e4d2bc", GLASS = "#33485e";

  /* ---- Cabot Tower: a square two-storey sandstone house with a tall octagonal tower ---- */
  const lights = [];
  let key = TZ - 9;
  const keep = o => { o.key = key; key -= .03; return o; };
  const win = (dec, P, u, y, zf, ww = .65, hh = 1.7) => {
    const q = (a, b, cc, off, glow) => dec.push({ P: [[u - a, y, zf - off], [u + a, y, zf - off], [u + a, y + b, zf - off], [u, y + b + a * .9, zf - off], [u - a, y + b, zf - off]].map(P), c: cc, glow });
    q(ww + .22, hh + .1, TRIM, .04); q(ww, hh, NIGHT ? LAMP : GLASS, .08, NIGHT); };
  keep(w.box({ x: TX + 3.2, z: TZ, y: TY - 1.5, yaw: -16, w: 13, d: 10, h: 11, c: STONE, top: "#5a4a48", dec: (fc, P) => {
    const d = [];
    for (let v = 1; v < 11; v += .9) d.push({ P: [P([-6.5, v, -5.03]), P([6.5, v, -5.03])], c: STONE2, ln: .09, min: .4, op: .8 });
    [-3.8, 0, 3.8].forEach(u => { win(d, P, u, 3, -5); win(d, P, u, 7, -5); });
    d.push({ P: [P([-6.5, 10.5, -5.06]), P([6.5, 10.5, -5.06])], c: TRIM, ln: .35, min: 1 }, { P: [P([-6.5, 5.9, -5.06]), P([6.5, 5.9, -5.06])], c: TRIM, ln: .22, min: .8 });
    fc[0].dec = d;
    fc[1].dec = [-2.4, 2.4].flatMap(v => [3, 7].map(y => ({ P: [[6.55, y, v - .6], [6.55, y, v + .6], [6.55, y + 1.8, v + .6], [6.55, y + 1.8, v - .6]].map(P), c: NIGHT ? LAMP : GLASS, glow: NIGHT }))); } }));
  { const fr = w.frame({ x: TX + 3.2, z: TZ, y: TY - 1.5, yaw: -16 });
    for (let i = 0; i < 6; i++) { const p = fr.P([-5.6 + i * 2.24, 11, -4.7]); keep(w.box({ x: p[0], y: p[1], z: p[2], yaw: -16, w: 1.2, d: .8, h: 1.3, c: STONE, top: "#f0f2f8" })); } }
  const OX = TX - 5, OZ = TZ - 4;
  keep(w.cyl({ x: OX, z: OZ, y: TY - 2, r0: 4.5, r1: 4.2, h: 4, n: 8, rot: .39, c: STONE2 }));
  keep(w.cyl({ x: OX, z: OZ, y: TY + 2, r0: 4.1, r1: 3.8, h: 15.5, n: 8, rot: .39, c: STONE }));
  keep(w.cyl({ x: OX, z: OZ, y: TY + 9.2, r0: 4.35, h: .55, n: 8, rot: .39, c: TRIM }));
  keep(w.cyl({ x: OX, z: OZ, y: TY + 17.5, r0: 4.5, h: 1.1, n: 8, rot: .39, c: TRIM, top: "#4a4244" }));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .39; if (Math.sin(a) > .5) continue;
    keep(w.box({ x: OX + Math.cos(a) * 3.9, z: OZ + Math.sin(a) * 3.9, y: TY + 18.6, yaw: a * 180 / Math.PI + 90, w: 1.7, d: .7, h: 1.5, c: STONE, top: "#f0f2f8" })); }
  { const faces = [];
    [4, 11.5, 14.6].forEach((y, row) => [-.98, -1.76, -2.55].forEach((a, i) => {
      if (row === 2 && i !== 1) return;
      const rad = 4.12 - y * .02, cx = OX + Math.cos(a) * rad * .96, cz = OZ + Math.sin(a) * rad * .96, tx = -Math.sin(a), tz = Math.cos(a);
      const q = (hw, y0, y1, cc, off, glow) => faces.push({ P: [[-hw, y0], [hw, y0], [hw, y1], [0, y1 + hw], [-hw, y1]].map(([u, v]) => [cx + tx * u + Math.cos(a) * off, TY + v, cz + tz * u + Math.sin(a) * off]), c: cc, glow, two: true, bias: off * 4 });
      q(.78, y - .15, y + 1.85, TRIM, .15); q(.52, y, y + 1.65, NIGHT ? LAMP : GLASS, .35, NIGHT); }));
    keep(w.add(faces, { center: [OX, TY + 9, OZ] })); }
  /* flagpole and a red ensign streaming in the wind */
  keep(w.add([{ P: [[OX, TY + 18.6, OZ], [OX, TY + 28, OZ]], c: "#e8e2d6", ln: .28, min: 1.6 }]));
  keep(w.add([{ P: [[OX, TY + 28, OZ], [OX + 2.4, TY + 27.4, OZ], [OX + 4.6, TY + 27.9, OZ], [OX + 6.4, TY + 27, OZ], [OX + 6, TY + 24.6, OZ], [OX + 4.2, TY + 25.2, OZ], [OX + 2.2, TY + 24.8, OZ], [OX, TY + 25.2, OZ]], c: "#c02e2a", two: true, glow: !NIGHT },
    { P: [[OX, TY + 28, OZ - .1], [OX + 2.6, TY + 27.35, OZ - .1], [OX + 2.5, TY + 26.1, OZ - .1], [OX, TY + 26.55, OZ - .1]], c: "#2a3a78", two: true, glow: !NIGHT },
    { P: [[OX, TY + 27.3, OZ - .2], [OX + 2.55, TY + 26.7, OZ - .2]], c: "#f0ece4", ln: .25, min: 1 }]));

  /* ---- the old fever hospital where the signal was heard: long, white, red roof ---- */
  const HX = -27, HZZ = 330;
  const HB = on(HX, HZZ - 1) + .4;
  w.house({ x: HX, z: HZZ, y: HB, fy: -2.2, yaw: 9, w: 17, d: 7, h: 5.4, rh: 2.6, wall: "#ece6da", roof: "#8e3a2e", trim: "#c8bca8", chim: .2, winGap: 2.4, rng: rh }).key = HZZ - 8;

  /* ---- wooden houses of the harbour side, every one a different colour ---- */
  const PAINT = ["#c0382e", "#e2a62c", "#2f7a8c", "#4c7a4a", "#d8683a", "#e8e0d0", "#6a5a94", "#3a62a0", "#c85a78", "#8ab0b8"];
  const spots = [];
  let pi = 0;
  for (let k = 0; k < 900 && spots.length < 46; k++) {
    const x = 36 + rh() * 150, z = frontEdge(x) + 5 + Math.pow(rh(), 1.4) * 72, y = on(x, z);
    if (y > 30 || y < 1) continue;
    if (spots.some(([a, b]) => Math.abs(a - x) < 8.6 && Math.abs(b - z) < 11)) continue;
    spots.push([x, z]);
    const two = rh() < .6, flat = rh() < .42;
    /* sit on the slope at the front wall, with a short stone footing */
    w.house({ x, z, y: Math.max(1, on(x, z - 2.5)) + .1, fy: -1.3,yaw: -22 + rh() * 34, w: 5.2 + rh() * 2.4, d: 5 + rh() * 2, h: two ? 5 + rh() * 1.2 : 3.2 + rh(), rh: flat ? .5 : 1.7 + rh() * 1.3,
      roof3: flat ? "shed" : rh() < .25 ? "gambrel" : "gable", gable: !flat && rh() < .4, wall: PAINT[(pi += 3) % PAINT.length], roof: ["#3a3e46", "#e8ecf4", "#523a36", "#dfe4ee"][Math.floor(rh() * 4)],
      trim: "#f2eee4", chim: rh() < .6 ? .2 + rh() * .6 : undefined, chimC: "#7a4034", winGap: 2.1, rng: rh, stone: "#5a4a44" });
    if (NIGHT && rh() < .45) lights.push([x + (rh() - .5) * 5, y + 1.2, z - 5]);
  }
  /* wharves and fish stages on stilts along the harbour edge */
  [[50, 15], [76, 11], [101, 18], [132, 13]].forEach(([x, len], i) => { const z = frontEdge(x) - 3;
    for (let n = 0; n <= 5; n++) { const px = x - len / 2 + len * n / 5; w.line([[px, -.2, z - 3.4], [px, 2, z - 3.4]], "#3e2e26", .38); }
    w.box({ x, z, y: 1.7, w: len, d: 7.5, h: .5, c: "#6a5242", top: i % 2 ? "#c8c4c4" : "#8a7060" });
    if (i % 2 === 0) w.house({ x: x + len * .15, z: z + .5, y: 2.2, w: 6, d: 4.5, h: 2.8, rh: 1.4, gable: true, wall: i ? "#8e3a2e" : "#a89a8a", roof: "#3a3e46", trim: "#d8d0c0", ao: false, rng: rh }).key = z - 4.2; });

  /* ---- black spruce on the lower slopes and gullies ---- */
  const spruce = (px, py, h, fog) => { const Tf = cc => T(mix(cc, HZ, fog));
    let g = `<path d="M${F(px)},${F(py)} L${F(px)},${F(py - h * .5)}" stroke="${Tf("#3a2c24")}" stroke-width="${F(h * .07)}"/>`;
    const tiers = h > 60 ? 8 : h > 26 ? 5 : 3;
    for (let t = 0; t < tiers; t++) { const u = t / tiers, yb = py - h * .08 - h * .8 * u, th = h * (.34 - .12 * u), ww = h * .27 * (1 - u * .75) * (.8 + rt() * .4);
      const A = [px + (rt() - .5) * ww * .2, yb - th];
      g += `<path d="${poly([A, [px + ww, yb], [px + ww * .4, yb - th * .18], [px, yb + 1], [px - ww * .45, yb - th * .2], [px - ww, yb]])}" fill="${Tf("#203a30")}"/>`;
      g += `<path d="${poly([A, [px - ww, yb], [px - ww * .45, yb - th * .2], [px - ww * .1, yb - th * .35]])}" fill="${Tf("#456049")}"/>`;
      if (h > 14) g += `<path d="${poly([A, [px - ww * .55, yb - th * .34], [px - ww * .15, yb - th * .52], [px + ww * .12, yb - th * .38], [px + ww * .4, yb - th * .45]])}" fill="${Tf("#e4e9f4")}" opacity=".85"/>`; }
    return h > 30 ? `<g filter="url(#msLeafy)">${g}</g>` : g; };
  /* boulders, snow-capped, and dry grass over the headland so the slopes have grain */
  const rb = rng(2718);
  for (let k = 0, n = 0; k < 9000 && n < 760; k++) {
    const x = -62 + rb() * 135, z = 294 + rb() * 70, y = on(x, z);
    if (y < 2.2 || (Math.abs(x - TX + 4) < 17 && y > 48) || (Math.abs(x - HX) < 12 && z > HZZ - 16 && z < HZZ + 5)) continue;
    n++;
    const rock = rb() < .22, sz = rock ? .8 + Math.pow(rb(), 2) * 2.6 : .7 + rb() * 1.1, tint = rb(), snowy = rb() < .5;
    w.sprite({ x, z, y, noRefl: true, fn: (px, py, kk, fog) => { const Tf = cc => T(mix(cc, HZ, fog)), R = sz * kk;
      if (rock) return `<path d="${poly([[px - R, py + 2], [px - R * .7, py - R * .5], [px - R * .1, py - R * .75], [px + R * .6, py - R * .5], [px + R, py + 2]])}" fill="${Tf(mix("#7a4c44", "#5e3c3e", tint))}"/><path d="${poly([[px - R, py + 2], [px - R * .7, py - R * .5], [px - R * .1, py - R * .75], [px - R * .2, py - R * .15]])}" fill="${Tf(mix("#b47c60", "#98685a", tint))}"/>` + (snowy ? `<path d="${poly([[px - R * .72, py - R * .5], [px - R * .1, py - R * .78], [px + R * .6, py - R * .5], [px + R * .1, py - R * .42], [px - R * .3, py - R * .5]])}" fill="${Tf("#eef1f8")}"/>` : "");
      let g = "";
      for (let i = 0; i < 6; i++) g += `M${F(px + (i - 2.5) * R * .16)},${F(py)} q${F((rb() - .5) * 3)},${F(-R * .35)} ${F((i - 2.5) * R * .14 + (rb() - .3) * 3)},${F(-R * (.4 + rb() * .35))} `;
      return `<path d="${g}" stroke="${Tf(mix("#d8b46a", "#8a6236", tint))}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`; } });
  }
  for (let k = 0, n = 0; k < 9000 && n < 260; k++) {
    const x = -60 + rt() * 250, z = 296 + rt() * 110, y = on(x, z);
    if (y < 3 || y > 40 || N(x / 24 + 50, z / 24) < .02) continue;
    if (spots.some(([a, b]) => Math.abs(a - x) < 6 && b - z > -4 && b - z < 16)) continue;
    if (Math.abs(x - HX) < 13 && z < HZZ + 6) continue;
    n++;
    const hM = 2.6 + rt() * 3.8;
    w.sprite({ x, z, y: y - .4, fn: (px, py, kk, fog) => spruce(px, py, hM * kk, fog) });
  }

  /* ---- two schooners and a rowing dory on the water ---- */
  const schooner = (x, z, sc, hullC, sails) => {
    const L = 13 * sc, P = (u, y, v = 0) => [x + u * sc, y * sc, z + v * sc];
    const deck = [P(-12, 2.6), P(-9, 2.1), P(-2, 1.8), P(6, 2.1), P(13, 3.3)];
    w.add([{ P: [...deck, P(9.5, -.1), P(-9.5, -.1)], c: hullC, two: true },
      { P: deck, c: "#e8dcc4", ln: .35 * sc, min: 1.4 },
      { P: [P(12.5, 3.2), P(18.5, 4.8)], c: "#5a4030", ln: .25 * sc, min: 1 }], { key: z });
    const rig = [];
    [[-5, 19], [4.5, 21]].forEach(([u, mh], i) => {
      rig.push({ P: [P(u, 2), P(u, mh)], c: "#4a3426", ln: .3 * sc, min: 1.2 });
      if (sails) { rig.push({ P: [P(u - .2, 4), P(u - 7.6, 4.6), P(u - 5.8, mh * .68), P(u - .2, mh * .84)], c: "#e8d8b8", two: true });
        [.3, .55, .78].forEach(t => rig.push({ P: [P(u - .3, 4 + t * (mh * .8 - 4)), P(u - 7.4 + t * 1.6, 4.6 + t * (mh * .68 - 4.6))], c: "#a8946e", ln: .1, min: .5 })); }
      else rig.push({ P: [P(u - .2, 5), P(u - 7.4, 5.3)], c: "#d8cab0", ln: .75 * sc, min: 2 }); });
    if (sails) rig.push({ P: [P(5, 17), P(17.6, 4.8), P(7, 4.2)], c: "#f2e6c8", two: true });
    rig.push({ P: [P(-5, 19), P(4.5, 21), P(18.5, 4.8)], c: "#2e2620", ln: .07, min: .6 }, { P: [P(-5, 19), P(-12, 2.6)], c: "#2e2620", ln: .07, min: .6 });
    w.add(rig, { key: z - .5 });
    if (NIGHT) lights.push([x - 9 * sc, 3.8 * sc, z - 1]);
  };
  schooner(-62, 262, 1.05, "#6e2a24", true);
  schooner(-168, 520, 1, "#243444", true);
  schooner(33, 262, .62, "#2e5a50", false);
  { const x = -20, z = 238;
    w.add([{ P: [[x - 3, .9, z], [x - 1.6, .6, z], [x + 1.8, .6, z], [x + 3.2, 1.1, z], [x + 2, 0, z], [x - 2, 0, z]], c: "#d8a22c", two: true }, { P: [[x - 3, .9, z], [x + 3.2, 1.1, z]], c: "#f2ece0", ln: .18, min: 1 }]); }

  /* ================= water ================= */
  let land = `<rect x="0" y="${HY}" width="${W}" height="${H - HY}" fill="url(#msSea)"/>`;
  land += `<g filter="url(#msRipple)" opacity="${NIGHT ? .55 : .48}">${w.draw({ mirror: true })}</g>`;
  const rw = rng(4040);
  for (let i = 0; i < 900; i++) { const t = Math.pow(rw(), 1.7), y = HY + 3 + t * (H - HY), x = rw() * W, len = 6 + t * 70 * (.4 + rw());
    land += `<path d="M${F(x)},${F(y)} q${F(len / 2)},${F(-1 - t * 3.5)} ${F(len)},0" stroke="${rw() < .55 ? (NIGHT ? "#5a6ea8" : "#a8c4d8") : (NIGHT ? "#040a1c" : "#17344e")}" stroke-width="${F(.7 + t * 2.2)}" fill="none" opacity="${F(.25 + rw() * .4)}"/>`; }
  /* the low sun's (or moon's) glitter path */
  for (let i = 0; i < 200; i++) { const t = Math.pow(rw(), 1.3), y = HY + 3 + t * 260, x = 540 + (rw() - .5) * (40 + t * 240) - (NIGHT ? 0 : 150), len = 4 + t * 28 * rw();
    land += `<path d="M${F(x)},${F(y)} h${F(len)}" stroke="${NIGHT ? "#e8ecd8" : "#fff2d0"}" stroke-width="${F(1 + t * 1.8)}" stroke-linecap="round" opacity="${F((NIGHT ? .55 : .7) * (1 - t * .6) * (.4 + rw() * .6))}"/>`; }

  /* surf along the foot of the cliffs */
  const rf = rng(818);
  for (let x = leftEdge(295) + 1; x < 44; x += 1.5) {
    const z = frontEdge(x) - .8, big = Math.max(0, N2(x / 7, 44));
    w.line([[x - 1 - rf(), .25 + rf() * .5, z], [x + 1 + rf(), .25 + rf() * .7 + big * 1.6, z - rf()]], "#eef4f8", .35 + rf() * .55 + big, { op: .85, noRefl: true });
    if (rf() < .35) w.line([[x - 3, .1, z - 3 - rf() * 6], [x + 1 + rf() * 4, .1, z - 3 - rf() * 6]], "#dce8f0", .3, { op: .6, noRefl: true });
  }
  /* sea rocks off the point */
  [[-70, 288, 3.4], [-61, 280, 1.9], [-29, 285, 2.6], [-76, 312, 5]].forEach(([x, z, h]) => {
    w.sprite({ x, z, y: 0, noRefl: true, fn: (px, py, k) => { const hh = h * k, ww = hh * 1.25;
      return `<path d="${poly([[px - ww, py], [px - ww * .6, py - hh * .6], [px - ww * .15, py - hh], [px + ww * .3, py - hh * .72], [px + ww * .7, py - hh * .5], [px + ww, py]])}" fill="${T("#6e463e")}"/><path d="${poly([[px - ww, py], [px - ww * .6, py - hh * .6], [px - ww * .15, py - hh], [px - ww * .2, py - hh * .35]])}" fill="${T("#a8705a")}"/><path d="${poly([[px - ww * .45, py - hh * .72], [px - ww * .15, py - hh], [px + ww * .3, py - hh * .72], [px, py - hh * .68]])}" fill="${T("#eef2f8")}"/><path d="M${F(px - ww * 1.3)},${F(py)} q${F(ww * .6)},${F(-hh * .3)} ${F(ww * 1.2)},0 q${F(ww * .7)},${F(-hh * .25)} ${F(ww * 1.5)},0" stroke="${T("#f2f6fa")}" stroke-width="${F(Math.max(2, hh * .16))}" fill="none" stroke-linecap="round"/>`; } }); });

  /* town lamps */
  lights.forEach(([x, y, z]) => w.sprite({ x, z, y, fn: (px, py) => `<circle cx="${F(px)}" cy="${F(py)}" r="17" fill="url(#msGlow)" opacity=".8"/><circle cx="${F(px)}" cy="${F(py)}" r="2.6" fill="#fff0c8"/>` }));

  /* ---------- paint ---------- */
  land += w.draw({ where: o => o.raster });
  land += `<rect x="0" y="${HY - 16}" width="760" height="30" fill="url(#msHaze)" opacity="${NIGHT ? .4 : .6}"/>`;
  land += w.draw({ where: o => !o.raster });
  if (NIGHT) {
    const [gx, gy] = w.proj([TX - 2, TY + 6, TZ - 9]);
    land += `<ellipse cx="${F(gx)}" cy="${F(gy)}" rx="130" ry="105" fill="url(#msGlow)" opacity=".7" style="mix-blend-mode:screen"/>`;
    /* floodlights at the foot of the tower wash the sandstone */
    const [bx, by] = w.proj([TX - 1, TY, TZ - 9]);
    land += `<ellipse cx="${F(bx)}" cy="${F(by - 34)}" rx="68" ry="74" fill="url(#msGlow)" opacity=".55" style="mix-blend-mode:color-dodge"/><ellipse cx="${F(bx)}" cy="${F(by + 3)}" rx="88" ry="13" fill="url(#msGlow)" opacity=".75"/>`;
    lights.forEach(([x, y, z]) => { const [px, py] = w.proj([x, 0, frontEdge(Math.max(x, -60)) - 8]);
      if (x < 30 || rf() < .45) return;
      for (let k = 0; k < 7; k++) land += `<path d="M${F(px - 5 + (rf() - .5) * 8)},${F(py + 6 + k * 10)} h${F(6 + rf() * 10)}" stroke="${LAMP}" stroke-width="2.4" stroke-linecap="round" opacity="${F(.6 - k * .07)}"/>`; });
  }

  /* ---- the kite and its aerial wire, down to the hospital ---- */
  const [ax, ay] = w.proj([HX + 3, HB + 7.5, HZZ - 3]);
  const KX = 1010, KY = 118;
  land += `<path d="M${F(ax)},${F(ay)} Q${F(KX + 40)},${F(ay - 90)} ${KX + 6},${KY + 34}" stroke="${NIGHT ? "#c8d4f4" : "#3a3030"}" stroke-width="1.8" fill="none" opacity=".85"/>`;
  { const hex = [[-26, -34], [20, -42], [42, -6], [22, 34], [-22, 38], [-40, 2]].map(([x, y]) => [KX + x, KY + y]);
    land += `<path d="${poly(hex)}" fill="${NIGHT ? "#b8ac98" : "#f4e4c0"}"/>`;
    land += `<path d="${poly([hex[0], hex[1], [KX, KY]])}" fill="${NIGHT ? "#8e3a38" : "#c8443a"}"/><path d="${poly([hex[3], hex[4], [KX, KY]])}" fill="${NIGHT ? "#8e3a38" : "#c8443a"}"/><path d="${poly([hex[1], hex[2], [KX, KY]])}" fill="${NIGHT ? "#948a7c" : "#dcc494"}"/><path d="${poly([hex[2], hex[3], [KX, KY]])}" fill="${NIGHT ? "#7c7468" : "#c8ac7c"}"/>`;
    [0, 1, 2].forEach(i => land += `<path d="M${F(hex[i][0])},${F(hex[i][1])} L${F(hex[i + 3][0])},${F(hex[i + 3][1])}" stroke="${T("#5a3c28")}" stroke-width="2.6"/>`);
    land += `<path d="${poly(hex)}" fill="none" stroke="${T("#5a3c28")}" stroke-width="2"/>`;
    land += `<path d="M${KX - 4},${KY + 37} C${KX - 50},${KY + 62} ${KX - 62},${KY + 44} ${KX - 100},${KY + 66} S${KX - 150},${KY + 74} ${KX - 168},${KY + 62}" stroke="${T("#5a3c28")}" stroke-width="1.6" fill="none"/>`;
    [[-38, 52], [-70, 53], [-104, 68], [-138, 69], [-168, 62]].forEach(([x, y], i) => land += `<path d="M${KX + x},${KY + y} l-9,-7 l1,13Z M${KX + x},${KY + y} l9,-6 l-2,13Z" fill="${T(i % 2 ? "#2f7a8c" : "#c8443a")}"/>`); }
  /* three short pulses coming in from the east: dot, dot, dot */
  [22, 40, 58].forEach((R, i) => land += `<path d="M${F(KX - 52 - R * .72)},${F(KY - 6 - R * .7)} A${R},${R} 0 0 0 ${F(KX - 52 - R * .72)},${F(KY - 6 + R * .7)}" stroke="${NIGHT ? "#bfe0ff" : "#ffffff"}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="${F(.75 - i * .18)}"/>`);

  /* gulls */
  const gr = rng(33);
  land += `<g class="birds" fill="none" stroke="${NIGHT ? "#8a96b8" : "#fbfbfd"}" stroke-width="2.6" stroke-linecap="round">`;
  if (!NIGHT) [[700, 458, 1.1], [748, 438, .8], [1610, 262, .9], [1668, 288, .7], [940, 398, .75], [440, 505, 1.3]].forEach(([x, y, k]) =>
    land += `<path d="M${F(x - 15 * k)},${F(y - gr() * 5)} q${F(9 * k)},${F(-9 * k)} ${F(15 * k)},${F(2 * k)} q${F(6 * k)},${F(-11 * k)} ${F(16 * k)},${F(-5 * k)}"/>`);
  land += `</g>`;
  land += `<rect width="${W}" height="${H}" fill="url(#msLight)" style="mix-blend-mode:soft-light"/>`;
  land += `<rect width="${W}" height="${H}" filter="url(#msPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;

  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(DEFS + cloudPart);
  if (opts.part === "land") return wrap(DEFS + land);
  return wrap(skyPart + cloudPart + land);
}
