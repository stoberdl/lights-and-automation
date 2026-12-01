/* Lofoten Rorbu Advent: a fishing village in the Arctic dark season, in the week of Advent.
   Red, ochre and white rorbuer (fishermen's cabins) stand on timber piles over a fjord, strung along a
   plank walkway that runs straight out from the camera, with a spine of boardwalk between two rows.
   Their windows glow, bulb strings follow the eaves, an Advent star hangs in the biggest gable and a
   little fir on the walkway is hung with lights. On the headland to the left, stockfish dries on
   A-frame racks (hjell). Across the water a far shore of small houses sits under steep, snow-streaked
   granite peaks. Day is the blue-pink polar twilight at noon (the sun never clears the peaks);
   night is a moonless sky with stars and the Milky Way.
   All land and objects are placed in metres with world3d(); the eye is 4 m above the water.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(), mountainField(),
   mountainColor() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                       */
function lofotenRorbuAdventArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 8821;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 410, EYE = 4, FL = 2000;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .4), "#0a1436", .62) : c;
  const HZ = NIGHT ? "#15275a" : "#d6b0bc", RIM = NIGHT ? "#a8b8e8" : "#ffd8c8", LAMP = "#ffc060", SHADE = NIGHT ? "#050a1c" : "#5a5a98";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .8 + rr() * .35; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#01051a"/><stop offset=".5" stop-color="#08183f"/><stop offset=".86" stop-color="#17306a"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#30497f"/><stop offset=".42" stop-color="#6580b4"/><stop offset=".8" stop-color="#c49cb2"/><stop offset="1" stop-color="#f6bc98"/>`;
  const LX = 2250, LY = 405;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#ffd8b0" stop-opacity=".85"/><stop offset=".3" stop-color="#ffb8a0" stop-opacity=".4"/><stop offset=".65" stop-color="#e8a0b0" stop-opacity=".12"/><stop offset="1" stop-color="#e8a0b0" stop-opacity="0"/>`;
  let s = `<defs id="lrDefs">
    <linearGradient id="lrSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="lrLight" cx="${LX}" cy="${LY}" r="1500" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="lrSea" x1="0" y1="${WY}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">${NIGHT
      ? `<stop offset="0" stop-color="#1a2c60"/><stop offset=".35" stop-color="#0c1a42"/><stop offset="1" stop-color="#050c26"/>`
      : `<stop offset="0" stop-color="#d8aab8"/><stop offset=".3" stop-color="#7a8cb4"/><stop offset="1" stop-color="#2c4670"/>`}</linearGradient>
    <linearGradient id="lrMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="lrGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffa840" stop-opacity=".3"/><stop offset="1" stop-color="#ffa840" stop-opacity="0"/></radialGradient>
    <radialGradient id="lrPool"><stop offset="0" stop-color="#ffbc60" stop-opacity=".5"/><stop offset=".55" stop-color="#ffac50" stop-opacity=".14"/><stop offset="1" stop-color="#ffac50" stop-opacity="0"/></radialGradient>
    <filter id="lrCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="23" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="lrPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="lrSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="lrWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="lrPuff" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="15" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="lrLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="lrRipple" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".004 .09" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.2"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#lrSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 1100; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 390, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 430)))}"/>`; }
    s += `<g filter="url(#lrSoft)" opacity=".5">`;
    for (let i = 0; i < 26; i++) { const t = i / 25, x = 300 + t * 1900, y = 120 + t * 200 + Math.sin(t * 6) * 16;
      s += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(120 + rs() * 70)}" ry="${F(26 + rs() * 22)}" transform="rotate(14 ${F(x)} ${F(y)})" fill="#6a7cb8" opacity="${F(.18 + rs() * .16)}"/>`; }
    s += `</g>`;
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#lrLight)"/>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: long thin bands ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#lrCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .02 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .018)}" fill="#14204a" opacity=".45"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .028)}" fill="#8c84b0" opacity=".65"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .4)}" fill="#c8a4bc" opacity=".85"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .38)}" fill="#e8bcc4" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#fcd8c4"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .7}">` + cloud(520, 150, 440, "drift1") + cloud(1250, 95, 230, "drift2") + cloud(1900, 205, 380, "drift3") + cloud(2380, 120, 250, "drift1") + cloud(180, 255, 220, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const LIGHTV = NIGHT ? [-.3, .8, -.2] : [.65, .35, -.55];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: .00022,
    shadow: SHADE, rim: RIM, shade: .5, hi: .1, night: true, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;

  /* ---------- land: left headland, the far shore, and a low islet on the right ---------- */
  const mask = (x, z) => {
    const head = 6.5 * sm((-x - 15) / 60) * sm((300 - z) / 140);
    const far = (9 + 70 * sm((z - 1050) / 600) + 6 * N2(x / 90, z / 90)) * sm((z - 880) / 200);
    const isl = 4 * sm((x - 95) / 55) * sm((z - 150) / 60) * sm((520 - z) / 200);
    return Math.max(head, far, isl); };
  const ground = (x, z) => { const m = mask(x, z); return m > .02 ? m + .4 * N1(x / 14, z / 14) * sm(m) + .15 * N2(x / 4, z / 4) - .1 : -.6; };

  /* ---------- the far, steep peaks (two ranges of raster terrain) ---------- */
  { const PK1 = [{ x: -520, z: 2600, h: 190, rx: 520, rz: 650 }, { x: -70, z: 3000, h: 430, rx: 400, rz: 750 }, { x: 300, z: 3300, h: 360, rx: 360, rz: 750 },
      { x: 760, z: 3100, h: 190, rx: 560, rz: 650 }, { x: -1400, z: 3400, h: 250, rx: 800, rz: 800 }, { x: 1750, z: 3300, h: 170, rx: 700, rz: 800 }];
    const MF1 = mountainField({ seed: 8821, scale: 1100, oct: 7, warp: .25, peaks: PK1 });
    const col1 = mountainColor({ seed: 31, snow: 90, tree: 40, forest: "#3a4a44", rock: "#8c8c98", rock2: "#565a6c", snowC: "#f4f6fc" });
    w.raster({ tag: "r1", z0: 1500, z1: 6200, step: .0011, minStep: 1, scale: .75, top: 20, bottom: WY + 10, h: (x, z) => MF1(x, z),
      col: col1, tone: rgbTone(T), fog: HZ, fogK: .00022, amb: NIGHT ? .56 : .5, light: LIGHTV });
    const PK2 = [{ x: -900, z: 9000, h: 560, r: 1300 }, { x: 1300, z: 10000, h: 620, r: 1500 }, { x: 200, z: 11000, h: 420, r: 1600 }];
    const MF2 = mountainField({ seed: 8832, scale: 2000, oct: 6, warp: .3, peaks: PK2 });
    const col2 = mountainColor({ seed: 37, snow: 150, tree: 0, forest: "#3a4a58", rock: "#8a90a4", rock2: "#606a84", snowC: "#f4f8fc" });
    w.raster({ tag: "r2", z0: 6500, z1: 15000, step: .0012, minStep: 1, scale: .75, top: 60, bottom: WY + 8, h: (x, z) => MF2(x, z) * .8,
      col: col2, tone: rgbTone(T), fog: HZ, fogK: .00022, amb: NIGHT ? .56 : .5, light: LIGHTV }); }

  /* ---------- the ground: snow-dusted granite and dead grass ---------- */
  w.terrain({ x0: z => -z * .95 - 4, x1: z => z * .95 + 4, z0: 3, z1: 1650, nx: 150, nz: 120, shade: .3, h: ground,
    col: (x, y, z, n) => { const k = N3(x / 20, z / 20) * .5 + N2(x / 5, z / 5) * .3, steep = 1 - n[1];
      let c = mix(mix("#6a6a72", "#4a4a56", sm(k + .4)), "#7a6c52", sm(k * 1.4) * .5);
      if (y < .55) c = mix(c, "#2a2e30", .55);                                  // wet kelp band at the tide line
      const snow = sm((n[1] - .55) * 3.2 + k * 1.1 + .1) * (y < .45 ? .1 : 1);
      if (z > 800) c = mix(c, "#3a4a40", .5 + .3 * k);                           // far shore: dark conifer and rock
      return mix(c, mix("#fbfdff", "#c8d4ee", sm(.4 - k) * .3), snow * (1 - steep * .5) * (z > 800 ? .55 : 1)); } });

  /* ---------- firs (small, snow-laden; used far away and for the lit one on the walkway) ---------- */
  const G = ["#0e2420", "#16382f", "#1f4a3c", "#2b5e4a", "#3c7660", "#4e8c74"];
  const fir = (px, py, hp, fog, rr, bulbs) => {
    const C = c => T(mix(c, HZ, fog));
    const n = hp > 300 ? 13 : hp > 150 ? 11 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    const SN = [C("#f8faff"), C("#e2eaf8"), C("#b6c6e4"), C("#8fa4cc")];
    let g = `<ellipse cx="${F(px - hp * .42)}" cy="${F(py + hp * .01)}" rx="${F(hp * .46)}" ry="${F(Math.max(1, hp * .026))}" fill="${NIGHT ? "#02061a" : "#4a5a98"}" opacity=".3"/>`;
    g += `<path d="M${F(px - hp * .02)},${F(py)} L${F(px - hp * .008)},${F(py - hp * .35)} L${F(px + hp * .008)},${F(py - hp * .35)} L${F(px + hp * .02)},${F(py)}Z" fill="${C("#3a2a24")}"/>`;
    const lean = (rr() - .5) * hp * .02;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n, apx = px + lean * (1 - i / n), y0 = py - hp * (1 - i * (.88 / n)), th = hp * (.88 / n) * 1.95;
      const wd = hp * (.06 + .215 * t) * (.88 + rr() * .26), y1 = y0 + th;
      const m = hp > 70 ? 7 : 4, jag = [];
      for (let j = 0; j <= m; j++) { const u = j / m; jag.push([apx + wd - 2 * wd * u + (rr() - .5) * wd * .06, y1 - th * .05 + (j % 2 ? -th * .13 : th * .05) * (j && j < m ? 1 : .3) + (rr() - .5) * th * .04]); }
      const eR = [apx + wd * .5, y0 + th * .5], eL = [apx - wd * .5, y0 + th * .5];
      g += `<path d="M${F(apx)},${F(y0)} L${F(eR[0])},${F(eR[1])} ` + jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(eL[0])},${F(eL[1])}Z" fill="${C(G[1])}"/>`;
      g += `<path d="M${F(apx)},${F(y0)} L${F(eR[0])},${F(eR[1])} ` + jag.slice(0, Math.ceil(m / 2) + 1).map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(apx)},${F(y1)}Z" fill="${C(G[3])}" opacity=".78"/>`;
      g += `<path d="M${F(jag[m][0])},${F(jag[m][1])} ` + jag.map(p => `L${F(p[0])},${F(p[1])}`).reverse().join(" ") + ` L${F(apx)},${F(y1 - th * .2)}Z" fill="${C(G[0])}" opacity=".5"/>`;
      const sR = [apx + wd * .62, y0 + th * .6], sL = [apx - wd * .62, y0 + th * .6];
      g += `<path d="M${F(apx)},${F(y0)} L${F(sR[0])},${F(sR[1])} L${F(apx + wd * .3)},${F(y0 + th * .5)} L${F(apx + wd * .1)},${F(y0 + th * .62)} L${F(apx - wd * .22)},${F(y0 + th * .5)} L${F(apx - wd * .36)},${F(y0 + th * .6)} L${F(sL[0])},${F(sL[1])}Z" fill="${SN[2]}"/>`;
      g += `<path d="M${F(apx)},${F(y0)} L${F(sR[0])},${F(sR[1])} L${F(apx + wd * .36)},${F(y0 + th * .6)} L${F(apx + wd * .22)},${F(y0 + th * .5)} L${F(apx)},${F(y0 + th * .34)}Z" fill="${SN[0]}"/>`;
      if (hp > 70) for (let q = 0; q < 3; q++) { const u = (q - 1) * .55 + (rr() - .5) * .2, bx = apx + wd * u * .9, by = y1 - th * .12 + (rr() - .5) * th * .06;
        g += `<path d="${blobP(bx, by, wd * (.16 + rr() * .1), th * .075, 6, rr)}" fill="${u > 0 ? SN[0] : SN[1]}"/>`; }
      if (bulbs) for (let q = 0; q < 5; q++) { const u = (q - 2) * .42 + (rr() - .5) * .16, bx = apx + wd * u * .85, by = y0 + th * (.66 + .25 * Math.abs(u)) + (rr() - .5) * th * .06, col = ["#ffd070", "#ff6a4a", "#fff0c0", "#7ad0ff"][(i + q) % 4];
        g += `<circle cx="${F(bx)}" cy="${F(by)}" r="${F(Math.max(1.1, hp * .008))}" fill="${col}"/><circle cx="${F(bx)}" cy="${F(by)}" r="${F(Math.max(2.6, hp * .02))}" fill="url(#lrGlow)" opacity=".85"/>`; }
    }
    if (bulbs) { const tx = px + lean * 0, ty = py - hp * 1.0;
      g += `<path d="${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? hp * .018 : hp * .045; return (i ? "L" : "M") + F(tx + Math.cos(a) * rr2) + "," + F(ty + Math.sin(a) * rr2); }).join("")}Z" fill="#ffe6a0"/><circle cx="${F(tx)}" cy="${F(ty)}" r="${F(hp * .06)}" fill="url(#lrGlow)"/>`; }
    return `<g filter="url(#lrLeafy)">${g}</g>`; };

  /* ---------- far shore: a scatter of small houses at the foot of the peaks ---------- */
  { const rf = rng(seed + 61), WALLS = ["#a8342a", "#c84a30", "#d8a840", "#eee8dc", "#a8342a", "#7a8aa0", "#d8a840", "#c84a30"];
    for (let i = 0; i < 26; i++) { const x = (rf() - .5) * 760 + (i % 2 ? 40 : -20), z = 960 + rf() * 320;
      if (sx(x, z) < -40 || sx(x, z) > W + 40) continue;
      const y = Math.max(.3, ground(x, z));
      w.house({ x, z, y, yaw: (rf() - .5) * 40, w: 7 + rf() * 3, d: 6 + rf() * 2, h: 3.2, rh: 1.9, gable: true, wall: WALLS[i % WALLS.length], roof: rf() < .5 ? "#e8eef6" : "#3e4048", trim: "#f2eee4", rng: rf, door: false, shingle: false, fy: -.1, ao: false, winGap: 4 });
      }
    // a few far firs behind the houses
    for (let i = 0; i < 90; i++) { const z = 980 + r() * 420, x = (r() - .5) * 1100, X = sx(x, z); if (X < -60 || X > W + 60) continue;
      const rr = rng(seed + Math.round(x * 3.1 + z)), y = Math.max(.3, ground(x, z));
      w.sprite({ x, z, y, fn: (px, py, k, fog) => fir(px, py, Math.min((8 + r() * 5) * k, py - 215), fog, rr, false) }); } }

  /* ---------- the walkway and the rorbuer ---------- */
  const DECK = 1.25, PLANK = "#6c5642", PILE = "#3c2e26", SPX = -3.2;
  const piles = (x0, x1, z0, z1, nxp, nzp) => { for (let i = 0; i < nxp; i++) for (let j = 0; j < nzp; j++) {
    const x = x0 + (x1 - x0) * i / Math.max(1, nxp - 1), z = z0 + (z1 - z0) * j / Math.max(1, nzp - 1);
    w.cyl({ x, z, y: -.6, r0: .2, r1: .17, h: DECK + .6, n: 7, c: PILE, wet: true, top: PILE }); } };
  const deck = (x0, x1, z0, z1) => w.box({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, y: DECK - .02, w: x1 - x0, d: z1 - z0, h: .26, c: PLANK, top: mix(PLANK, "#c8b8a0", .35), bias: -.4 });
  // front walkway (parallel to the horizon) and the spine running away from the camera
  deck(-58, 46, 33, 36); piles(-58, 46, 33.5, 35.5, 14, 2);
  deck(SPX - 1.2, SPX + 1.2, 36, 150); piles(SPX - 1, SPX + 1, 38, 150, 2, 12);
  // rails along the front walkway, with a post every 4 m (and bulbs at night/dusk)
  const BULBS = [];
  for (let x = -58; x <= 46; x += 4) { w.box({ x, z: 33.15, y: DECK + .24, w: .14, d: .14, h: 1.0, c: "#5a4636" }); BULBS.push([x, DECK + 1.3, 33.15]); }
  { const fa = []; fa.push({ P: [[-58, DECK + 1.2, 33.15], [46, DECK + 1.2, 33.15]], c: "#7a6652", ln: .1, min: .8 });
    fa.push({ P: BULBS.map(p => [p[0] + 2, p[1] - .35 - .25 * Math.sin((p[0] + 58) / 4 * Math.PI), p[2]]), c: "#ffd890", ln: .06, min: 1, glow: true, op: .8 });
    w.add(fa, { bias: -.5 }); }
  BULBS.forEach(([x, y, z]) => w.sprite({ x, y, z, bias: -6, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(2.2, k * .55))}" fill="url(#lrGlow)" opacity="${NIGHT ? .9 : .6}"/>` }));

  // [side, x, z, yaw, w, d, h, rh, wall, roof]
  const HUTS = [
    [1, 3.0, 41, 4, 5.8, 7.4, 3.3, 2.3, "#a82e26", "#e8eef6"],
    [1, 4.2, 64, -6, 5.2, 6.6, 3.1, 2.1, "#d49a30", "#3e4048"],
    [1, 5.4, 88, 7, 5.0, 6.4, 3.0, 2.0, "#eee6d8", "#e4ecf4"],
    [1, 6.6, 114, -4, 5.2, 6.6, 3.0, 2.0, "#a82e26", "#3e4048"],
    [-1, -10.2, 52, -5, 5.4, 6.8, 3.1, 2.2, "#d49a30", "#e8eef6"],
    [-1, -11.4, 76, 6, 5.2, 6.6, 3.0, 2.0, "#a82e26", "#3e4048"],
    [-1, -12.6, 102, -5, 5.0, 6.4, 3.0, 2.0, "#eee6d8", "#e4ecf4"],
    [-1, -13.6, 130, 4, 5.2, 6.6, 3.0, 2.0, "#7c3a2c", "#3e4048"]];
  const SMOKERS = [], LIT = [];
  HUTS.forEach(([side, x, z, yaw, hw, hd, hh, rh, wall, roof], i) => {
    const xe = side > 0 ? x + hw / 2 + 1 : x - hw / 2 - 1, xi = side > 0 ? SPX + 1.2 : SPX - 1.2;
    deck(Math.min(xe, xi), Math.max(xe, xi), z - hd / 2 - 1.2, z + hd / 2 + 1);
    piles(Math.min(xe, xi) + .3, Math.max(xe, xi) - .3, z - hd / 2 - 1, z + hd / 2 + .8, 3, 3);
    w.house({ x, z, y: DECK + .2, yaw, w: hw, d: hd, h: hh, rh, gable: true, wall, roof, trim: "#f4efe6", rng: rl, door: true, shingle: false, fy: -.1, ao: false, winGap: 2.2, chim: .6, chimC: "#7a4a3a", clap: false });
    const F0 = w.frame({ x, z, y: DECK + .2, yaw }).P, ev = [hh + .1, hh + rh * .06];
    if (i === 0 || i === 4 || i === 6) { const q = F0([hw * .1, hh + rh * .8, hd * .1]); SMOKERS.push([q[0], q[1] + 1.5, q[2]]); }
    LIT.push({ front: F0([0, hh * .5, -hd / 2 - .3]), base: F0([0, 0, -hd / 2 - 2.2]) });
    // a bulb string along both front eaves (the gable end faces us, so it follows the roof edge)
    if (i < 6) { const a = F0([-hw / 2 - .35, hh - .1, -hd / 2 - .25]), b = F0([0, hh + rh + .12, -hd / 2 - .3]), c = F0([hw / 2 + .35, hh - .1, -hd / 2 - .25]);
      w.add([{ P: [a, b, c], c: "#ffd890", ln: .09, min: 1, glow: true, op: .9 }], { bias: -4 });
      [a, b, c, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2, a[2]]].forEach(p => w.sprite({ x: p[0], y: p[1], z: p[2] - .1, bias: -7, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(2, k * .5))}" fill="url(#lrGlow)" opacity="${NIGHT ? .9 : .65}"/>` })); } });
  // the Advent star in the big red cabin's gable, and a wreath on its door
  { const h0 = HUTS[0], F0 = w.frame({ x: h0[1], z: h0[2], y: DECK + .2, yaw: h0[3] }).P, st = F0([0, h0[6] + h0[7] * .38, -h0[5] / 2 - .35]), wr = F0([0, 1.35, -h0[5] / 2 - .22]);
    w.sprite({ x: st[0], y: st[1], z: st[2] - .1, bias: -9, fn: (px, py, k) => { const R = k * .5; let d = "";
      for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, q = i % 2 ? R * .38 : (i % 4 === 0 ? R * 1.35 : R); d += (i ? "L" : "M") + F(px + Math.cos(a) * q) + "," + F(py + Math.sin(a) * q); }
      return `<circle cx="${F(px)}" cy="${F(py)}" r="${F(R * 3)}" fill="url(#lrGlow)" opacity=".8"/><path d="${d}Z" fill="#fff4cc"/>`; } });
    w.sprite({ x: wr[0], y: wr[1], z: wr[2] - .1, bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * .42)}" fill="none" stroke="#2c5a3a" stroke-width="${F(Math.max(1.6, k * .16))}"/><circle cx="${F(px)}" cy="${F(py - k * .42)}" r="${F(Math.max(1.2, k * .08))}" fill="#c82a2a"/>` }); }
  // the lit fir on the front walkway
  { const rr = rng(seed + 88); w.sprite({ x: -8.5, z: 34.9, y: DECK, bias: -3, fn: (px, py, k, fog) => fir(px, py, Math.min(5.2 * k, py - 215), fog, rr, true) }); }
  // stacked fish crates and a lantern on the walkway
  [[-17, 34.6, .9], [-18.2, 34.5, .7], [-16.4, 34.7, .6]].forEach(([x, z, h], i) => w.box({ x, z, y: DECK + .24, yaw: i * 11, w: 1.1, d: .8, h, c: ["#8a6a44", "#7a5a3a", "#96744a"][i], top: "#c8b494" }));

  /* ---------- a small rowing boat and a bigger cutter tied up at the right ---------- */
  const boat = (bx, bz, yawD, hull, cab, sc) => {
    const { P } = w.frame({ x: bx, z: bz, yaw: yawD });
    const st = [[-5.4, 1.5, 1.2], [-3.4, 1.75, 1.22], [-1, 1.82, 1.3], [1.5, 1.68, 1.45], [3.4, 1.2, 1.68], [4.8, .55, 1.9], [5.5, 0, 2.02]].map(([a, b, c]) => [a * sc, b * sc, c * sc * .7]);
    const faces = [];
    for (let i = 0; i < st.length - 1; i++) [-1, 1].forEach(sd => {
      const [a, b] = [st[i], st[i + 1]];
      faces.push({ P: [[a[0], 0, sd * a[1] * .88], [b[0] - (i === st.length - 2 ? .3 : 0), 0, sd * b[1] * .88], [b[0], b[2], sd * b[1]], [a[0], a[2], sd * a[1]]].map(P), c: hull,
        dec: [{ ln: .07, min: .4, c: "#e8e4dc", P: [[a[0], a[2] - .04, sd * a[1] * 1.01], [b[0], b[2] - .04, sd * b[1] * 1.01]].map(P) }] }); });
    faces.push({ P: [[-5.4 * sc, 0, -1.32 * sc], [-5.4 * sc, 0, 1.32 * sc], [-5.4 * sc, 1.2 * sc * .7, 1.5 * sc], [-5.4 * sc, 1.2 * sc * .7, -1.5 * sc]].map(P), c: hull });
    faces.push({ P: [...st.map(([x, hb, y]) => [x, y - .2, -hb * .95]), ...st.slice().reverse().map(([x, hb, y]) => [x, y - .2, hb * .95])].map(P), c: "#8a8274", up: true });
    const hb = w.add(faces, { center: P([0, .7, 0]) });
    if (sc > .8) { const cb = P([1.4 * sc, 0, 0]);
      const cabin = w.box({ x: cb[0], z: cb[2], y: 1.2 * sc, yaw: yawD, w: 3.2 * sc, d: 2.5 * sc, h: 1.9 * sc, c: cab, top: "#e8e4dc", dec: (fc, Pc) => {
        [[0, -1.3 * sc], [2, 1.3 * sc]].forEach(([fi, zz]) => fc[fi].dec = [0, 1, 2].map(k => ({ P: [[(-1.35 + k) * sc, 1 * sc, zz], [(-.7 + k) * sc, 1 * sc, zz], [(-.7 + k) * sc, 1.6 * sc, zz], [(-1.35 + k) * sc, 1.6 * sc, zz]].map(Pc), c: k === 1 ? LAMP : "#2a3a4a", glow: k === 1 }))); } });
      cabin.key = hb.key - .2;
      const an = P([1.0 * sc, 0, 0]); w.line([[an[0], 3.4 * sc, an[2]], [an[0], 5.2 * sc, an[2]]], "#2a2a30", .06, { bias: -.4 }); }
    return hb; };
  boat(24, 52, -64, "#2e5a7a", "#f2eee4", 1.0);
  boat(16.5, 33, -78, "#a82e26", "#f2eee4", .5);
  boat(-28, 62, 80, "#d8d0c0", "#f2eee4", .5);

  /* ---------- stockfish drying racks (hjell) on the headland ---------- */
  const rack = (x, z, len, yawD) => {
    const gy = Math.max(.35, ground(x, z)), { P } = w.frame({ x, z, y: gy, yaw: yawD }), n = Math.round(len / 3.2) + 1, H1 = 3.4;
    for (let i = 0; i < n; i++) { const u = -len / 2 + len * i / (n - 1);
      [[-1, 1], [1, 1]].forEach(([sd]) => { w.add([{ P: [P([u, 0, sd * .9]), P([u, H1, sd * .15])], c: "#6a5440", ln: .14, min: .9 }], { bias: -.3 }); }); }
    w.add([{ P: [P([-len / 2, H1 - .05, 0]), P([len / 2, H1 - .05, 0])], c: "#7a6450", ln: .13, min: .9 }, { P: [P([-len / 2, H1 * .62, .55]), P([len / 2, H1 * .62, .55])], c: "#7a6450", ln: .12, min: .9 },
      { P: [P([-len / 2, H1 * .62, -.55]), P([len / 2, H1 * .62, -.55])], c: "#7a6450", ln: .12, min: .9 }], { bias: -.4 });
    const rr = rng(seed + Math.round(x * 5 + z));
    for (let i = 0; i < Math.round(len / .55); i++) { const u = -len / 2 + .4 + i * .55, p = P([u, H1 - .1, 0]), tone = mix("#d8c4a0", "#a8946e", rr() * .7);
      w.sprite({ x: p[0], z: p[2], y: p[1] - .75, bias: -1, fn: (px, py, k) => `<path d="M${F(px - k * .13)},${F(py)} Q${F(px - k * .16)},${F(py + k * .45)} ${F(px)},${F(py + k * .78)} Q${F(px + k * .16)},${F(py + k * .45)} ${F(px + k * .13)},${F(py)}Z" fill="${T(tone)}"/><path d="M${F(px)},${F(py + k * .04)} L${F(px)},${F(py + k * .7)}" stroke="${T("#8a7654")}" stroke-width="${F(Math.max(.5, k * .02))}"/>` }); }
    // snow lying along the top rail
    w.add([{ P: [P([-len / 2, H1 + .04, 0]), P([len / 2, H1 + .04, 0])], c: "#f4f8ff", ln: .09, min: .7 }], { bias: -1.1 }); };
  rack(-34, 96, 14, 10); rack(-47, 124, 16, 6); rack(-27, 138, 10, -4); rack(-60, 90, 12, 14);

  /* ---------- a few snow-laden firs on the headland ---------- */
  [[-30, 72, 8], [-40, 82, 9], [-52, 108, 10], [-66, 118, 9], [-46, 70, 8], [-78, 100, 10], [-24, 112, 7]].forEach(([x, z, h]) => { const rr = rng(seed + Math.round(x * 7 + z)), y = Math.max(.3, ground(x, z));
    w.sprite({ x, z, y, fn: (px, py, k, fog) => fir(px, py, Math.min(h * k, py - 215), fog, rr, false) }); });

  /* ---------- foreground skerry boulders (left) ---------- */
  [[-17, 16, 1.7], [-22, 22, 2.4], [-15, 25, 1.2], [-28, 14, 2.1]].forEach(([x, z, hh], i) => { const rr = rng(seed + 400 + i), y = Math.max(0, ground(x, z)) - .2;
    w.sprite({ x, z, y, bias: -1, fn: (px, py, k) => { const wd = hh * k * 1.5; let g = `<ellipse cx="${F(px)}" cy="${F(py + 1)}" rx="${F(wd * .55)}" ry="${F(Math.max(2, wd * .05))}" fill="#000" opacity=".25"/>`;
      let d = `M${F(px - wd / 2)},${F(py)}`; for (let q = 1; q < 10; q++) { const t = q / 10; d += `L${F(px - wd / 2 + wd * t)},${F(py - Math.pow(Math.sin(Math.PI * t), .6) * hh * k * (.85 + rr() * .2))}`; }
      d += `L${F(px + wd / 2)},${F(py)}Z`; g += `<path d="${d}" fill="${T("#5e5e6a")}"/>`;
      g += `<path d="${d}" fill="${T("#7a7a88")}" opacity=".5" transform="translate(${F(wd * .04)},${F(-hh * k * .05)}) scale(.92,.9)" transform-origin="${F(px)} ${F(py)}"/>`;
      g += `<path d="M${F(px - wd * .4)},${F(py - hh * k * .55)} Q${F(px)},${F(py - hh * k * 1.08)} ${F(px + wd * .4)},${F(py - hh * k * .6)} Q${F(px)},${F(py - hh * k * .75)} ${F(px - wd * .4)},${F(py - hh * k * .55)}Z" fill="${T("#f4f8ff")}"/>`; return g; } }); });

  /* ---------- night: light on the water and from the windows ---------- */
  LIT.forEach(({ front, base }) => {
    w.sprite({ x: front[0], z: front[2] - .1, y: front[1], bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.6)}" fill="url(#lrGlow)" opacity="${NIGHT ? .75 : .55}"/>` });
    w.sprite({ x: base[0], z: base[2], y: DECK + .3, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 5.5)}" ry="${F(Math.max(2, k * .7))}" fill="url(#lrPool)" opacity="${NIGHT ? 1 : .5}"/>` }); });

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#lrWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#lrMist)" opacity="${NIGHT ? op * .55 : op}"/></g>`;
  s += w.draw({ where: o => o.tag === "r2" });
  s += mist(300, WY + 6, .5);
  s += w.draw({ where: o => o.tag === "r1" });
  s += mist(330, WY + 6, .45);
  // the sea, its reflections, a wind-ruffle of small ripples
  s += `<rect x="0" y="${WY - 1}" width="${W}" height="${H - WY + 1}" fill="url(#lrSea)"/>`;
  s += `<g opacity="${NIGHT ? .55 : .5}" filter="url(#lrRipple)">${w.draw({ mirror: true })}</g>`;
  for (let k = 0; k < 160; k++) { const y = WY + 6 + Math.pow(rg(), .8) * (H - WY - 6), t = (y - WY) / (H - WY);
    s += `<rect x="${F(rg() * W)}" y="${F(y)}" width="${F(30 + rg() * 150 * (.4 + t))}" height="${F(1 + t * 1.5)}" rx="1" fill="${NIGHT ? (rg() < .5 ? "#6a7ab8" : "#10183c") : (rg() < .55 ? "#f4d8d8" : "#2a3c68")}" opacity="${F(.07 + rg() * .12)}"/>`; }
  s += w.draw({ where: o => !o.raster });
  const puff = (top, dx, op) => { let g = `<g class="smoke" filter="url(#lrPuff)" opacity="${NIGHT ? op * .45 : op}">`;
    for (let i = 0; i < 12; i++) { const t = i / 11;
      g += `<ellipse cx="${F(top[0] + t * t * dx + Math.sin(i * 1.3) * 4)}" cy="${F(top[1] - t * 90)}" rx="${F(3 + t * 18)}" ry="${F(3 + t * 11)}" fill="${NIGHT ? "#8088a8" : "#f0e4e4"}" opacity="${F(.72 - t * .58)}"/>`; }
    return g + `</g>`; };
  SMOKERS.forEach((q, i) => { s += puff(w.proj(q), -34 - i * 8, .5); });
  if (NIGHT) s += `<defs><linearGradient id="lrDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".35"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#lrDark)"/>`;
  else s += `<rect width="${W}" height="${H}" fill="url(#lrLight)" style="mix-blend-mode:soft-light"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#lrPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
