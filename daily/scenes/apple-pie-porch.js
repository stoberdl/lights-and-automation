/* Apple Pie Porch: the Dec 3, 2026 National Apple Pie Day scene.
   A food close-up: a deep-dish lattice apple pie, golden and sugar-sparkled, cooling on a milk-glass
   pedestal stand on a scrubbed-pine porch table; beside it a cut wedge showing the spiced apple
   filling, a cup of hot cider with a cinnamon stick, brass candlesticks, a few apples and slices.
   Beyond the table a late-autumn orchard valley: bare apple trees in rows, a white farmhouse with
   smoking chimney, a red barn-less cider shed, a post-and-rail fence, wooded hills and one blue ridge.
   Not snowy (the forecast is 59 and partly sunny): tawny frosted grass and green firs.
   opts.time === "night": the candles lit, warm light on the pie and planks, a crescent over the
   ridge, lit farmhouse windows.
   The valley is placed in metres with world3d(); the table things are drawn in pixels at their
   projected size by the same camera (eye 10 cm above the tabletop, 5 m above the meadow).
   Needs rng(), mix(), world3d(), noise2(), mountainField(), mountainColor(), hexRGB() and rgbTone()
   from reference/scene-helpers.js. opts.part = "sky" | "clouds" | "land".                    */
function applePiePorchArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 1203;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rc = rng(seed + 29), rg = rng(seed + 53);
  const W = 2560, H = 720, F = v => (+v).toFixed(1), WY = 412, FL = 1800, EYE = 5;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .4), "#0a1436", .62) : c;
  const tc = c => NIGHT ? mix(mix(c, "#b06a38", .26), "#1a0e1c", .4) : c;
  const HZ = NIGHT ? "#1c2a56" : "#eadfc8", LAMP = "#ffc070", SHADE = NIGHT ? "#050a1c" : "#7a6a88", RIM = NIGHT ? "#b8c8f0" : "#fff0dc";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const cl01 = v => Math.max(0, Math.min(1, v));

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02051a"/><stop offset=".5" stop-color="#0a1840"/><stop offset=".86" stop-color="#1c2e62"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#6f9ccc"/><stop offset=".42" stop-color="#a9c8e2"/><stop offset=".8" stop-color="#f0e4d0"/><stop offset="1" stop-color="#fbe2b8"/>`;
  const LX = -140, LY = 330;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0cc" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd8a8" stop-opacity=".45"/><stop offset=".6" stop-color="#ffd0a0" stop-opacity=".12"/><stop offset="1" stop-color="#ffd0a0" stop-opacity="0"/>`;
  let s = `<defs id="apDefs">
    <linearGradient id="apSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="apLight" cx="${LX}" cy="${LY}" r="1900" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="apMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".8"/><stop offset="1" stop-color="${HZ}" stop-opacity="0"/></linearGradient>
    <radialGradient id="apGlow"><stop offset="0" stop-color="#fff0c4" stop-opacity=".95"/><stop offset=".3" stop-color="${LAMP}" stop-opacity=".4"/><stop offset="1" stop-color="${LAMP}" stop-opacity="0"/></radialGradient>
    <radialGradient id="apWarm"><stop offset="0" stop-color="#ff9a48" stop-opacity=".55"/><stop offset=".55" stop-color="#ff8a40" stop-opacity=".16"/><stop offset="1" stop-color="#ff8a40" stop-opacity="0"/></radialGradient>
    <radialGradient id="apMoon"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".45"/><stop offset=".3" stop-color="#9fb8f0" stop-opacity=".14"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
    <linearGradient id="apGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#fbfaf4")}"/><stop offset=".45" stop-color="${tc("#e8e6dc")}"/><stop offset="1" stop-color="${tc("#9c9cb4")}"/></linearGradient>
    <linearGradient id="apBrass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#f0d27a")}"/><stop offset=".4" stop-color="${tc("#c8993a")}"/><stop offset="1" stop-color="${tc("#5e3e14")}"/></linearGradient>
    <linearGradient id="apMug" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#fcfaf2")}"/><stop offset=".5" stop-color="${tc("#e4e2da")}"/><stop offset="1" stop-color="${tc("#9a9ab2")}"/></linearGradient>
    <filter id="apCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="apPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .42  0 0 0 0 .4  0 0 0 .6 0"/></filter>
    <filter id="apSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="apBlur2"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="apLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
    <mask id="apCres"><rect width="${W}" height="${H}" fill="#000"/><circle cx="1640" cy="316" r="23" fill="#fff"/><circle cx="1654" cy="308" r="21" fill="#000"/></mask>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#apSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 900; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 390, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 420)))}"/>`; }
    s += `<circle cx="1640" cy="316" r="170" fill="url(#apMoon)"/><rect width="${W}" height="${H}" fill="#f2f0e2" mask="url(#apCres)"/>`;
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#apLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#apSoft)">`;
    for (let k = 0; k < 6; k++) { const a = -.12 + k * .06, L = 2300;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: soft cirrus and a few cumulus ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#apCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .03 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .025)}" fill="#14204a" opacity=".6"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#d8c8d0" opacity=".8"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .5)}" fill="#ecdcdc" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .46)}" fill="#fbf6f0" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .16)}" rx="${F(R * .55)}" ry="${F(R * .2)}" fill="#fff0d8"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .8}">` + cloud(480, 130, 420, "drift1") + cloud(1250, 78, 260, "drift2") + cloud(1980, 170, 460, "drift3") + cloud(2430, 92, 240, "drift1") + cloud(160, 236, 250, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world: an orchard valley below the porch ================= */
  const LIGHTV = NIGHT ? [.3, .8, -.2] : [-.62, .42, -.55];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: .00026,
    shadow: SHADE, rim: RIM, shade: .55, hi: .08, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const ground = (x, z) => .25 * N1(x / 30, z / 30) + .9 * N2(x / 120, z / 120) + 14 * sm((z - 420) / 600) + .08 * N3(x / 6, z / 6);

  /* a low blue ridge far behind */
  { const rP = rng(5523), PK = [];
    for (let x = -14000; x < 14000; x += 1300 * (.6 + rP() * .7)) PK.push({ x, z: 6200 + (rP() - .5) * 700, h: 360 * (.7 + rP() * .5), rx: 1400 * (.8 + rP() * .7), rz: 1300 });
    const MF = mountainField({ seed: 5523, scale: 2100, oct: 6, warp: .3, peaks: PK });
    const colR = mountainColor({ seed: 83, snow: 9999, tree: 900, forest: "#4a5a56", rock: "#8a8294", rock2: "#605a70", snowC: "#f6f8fc" });
    w.raster({ tag: "r1", z0: 4400, z1: 9000, step: .0012, minStep: 1, scale: .75, top: 120, bottom: WY + 8, h: (x, z) => MF(x, z) * .8,
      col: colR, tone: rgbTone(T), fog: HZ, fogK: .00014, amb: NIGHT ? .56 : .5, light: LIGHTV }); }

  /* tawny meadow with mown rows between the orchard lines, a farm lane winding in */
  w.terrain({ x0: z => -z * .95 - 2, x1: z => z * .95 + 2, z0: 40, z1: 1000, nx: 120, nz: 90, shade: .3, h: ground,
    col: (x, y, z) => { const n = N3(x / 14, z / 14) * .5 + N2(x / 3, z / 3) * .3, lane = Math.exp(-Math.pow((x - (-10 + 0.18 * (z - 160))) / 3.2, 2)) * sm((z - 130) / 40) * sm((420 - z) / 80), row = .5 + .5 * Math.sin(x * .55 + N1(x / 40, z / 40) * 2);
      let c = mix(mix("#b8a468", "#8c9a58", sm(.5 - n * .9) * .6), "#d6c488", Math.abs(N1(x / 2, z / 2)) * .35);
      c = mix(c, "#9aa860", row * .22 * sm((z - 60) / 60) * sm((380 - z) / 200)); return mix(c, "#b89a6e", lane * .6); } });

  /* ---------- firs (plain green: no snow) ---------- */
  const G = ["#0e2420", "#16382f", "#1f4a3c", "#2b5e4a", "#3c7660", "#4e8c74"];
  const fir = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog));
    const n = hp > 300 ? 13 : hp > 150 ? 11 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    let g = `<ellipse cx="${F(px + hp * .42)}" cy="${F(py + hp * .01)}" rx="${F(hp * .46)}" ry="${F(Math.max(1, hp * .026))}" fill="${NIGHT ? "#02061a" : "#5a6a48"}" opacity=".3"/>`;
    g += `<path d="M${F(px - hp * .02)},${F(py)} L${F(px - hp * .008)},${F(py - hp * .35)} L${F(px + hp * .008)},${F(py - hp * .35)} L${F(px + hp * .02)},${F(py)}Z" fill="${C("#3a2a24")}"/>`;
    const lean = (rr() - .5) * hp * .02;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n, apx = px + lean * (1 - i / n), y0 = py - hp * (1 - i * (.88 / n)), th = hp * (.88 / n) * 1.95;
      const wd = hp * (.06 + .215 * t) * (.88 + rr() * .26), y1 = y0 + th;
      const m = hp > 70 ? 7 : 4, jag = [];
      for (let j = 0; j <= m; j++) { const u = j / m; jag.push([apx + wd - 2 * wd * u + (rr() - .5) * wd * .06, y1 - th * .05 + (j % 2 ? -th * .13 : th * .05) * (j && j < m ? 1 : .3) + (rr() - .5) * th * .04]); }
      const eR = [apx + wd * .5, y0 + th * .5], eL = [apx - wd * .5, y0 + th * .5];
      g += `<path d="M${F(apx)},${F(y0)} L${F(eR[0])},${F(eR[1])} ${jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ")} L${F(eL[0])},${F(eL[1])}Z" fill="${C(G[1])}"/>`;
      g += `<path d="M${F(apx)},${F(y0)} L${F(eL[0])},${F(eL[1])} ${jag.slice(Math.ceil(m / 2)).reverse().map(p => `L${F(p[0])},${F(p[1])}`).join(" ")} L${F(apx)},${F(y1)}Z" fill="${C(G[4])}" opacity=".8"/>`;
      g += `<path d="M${F(jag[0][0])},${F(jag[0][1])} ${jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ")} L${F(apx)},${F(y1 - th * .2)}Z" fill="${C(G[0])}" opacity=".55"/>`;
    }
    return `<g filter="url(#apLeafy)">${g}</g>`; };
  const treeAt = (x, z, h) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, fn: (px, py, k, fog) => fir(px, py, Math.min(h * k, py - 232), fog, rr) }); };

  /* ---------- apple trees: a bare-ish orchard, leaves nearly gone, red fruit left on the boughs ---------- */
  const appleTree = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog));
    let g = `<ellipse cx="${F(px + hp * .3)}" cy="${F(py + hp * .01)}" rx="${F(hp * .5)}" ry="${F(Math.max(1, hp * .04))}" fill="${NIGHT ? "#02061a" : "#5a6a48"}" opacity=".3"/>`;
    const th = hp * .34;
    g += `<path d="M${F(px - hp * .035)},${F(py)} L${F(px - hp * .022)},${F(py - th)} L${F(px + hp * .022)},${F(py - th)} L${F(px + hp * .04)},${F(py)}Z" fill="${C("#4a3a30")}"/>`;
    const N = hp > 40 ? 26 : 12;
    for (let i = 0; i < N; i++) { const a = (rr() - .5) * 2.6, bl = hp * (.28 + rr() * .3), bx = px + Math.sin(a) * bl * 1.1, by = py - th - Math.cos(a) * bl * .75;
      g += `<path d="M${F(px)},${F(py - th * .9)} Q${F(px + (bx - px) * .4)},${F(py - th - (th * .3))} ${F(bx)},${F(by)}" stroke="${C("#54443a")}" stroke-width="${F(Math.max(.8, hp * .012))}" fill="none"/>`; }
    const L = hp > 40 ? 70 : 24;
    for (let i = 0; i < L; i++) { const a = (rr() - .5) * 2.8, d = Math.sqrt(rr()), cx = px + Math.sin(a) * hp * .5 * d, cy = py - th - hp * .1 - Math.abs(Math.cos(a)) * hp * .38 * d, R = hp * (.035 + rr() * .045);
      g += `<ellipse cx="${F(cx)}" cy="${F(cy)}" rx="${F(R * 1.4)}" ry="${F(R)}" fill="${C(rr() < .5 ? "#9a8a3a" : "#b8a048")}" opacity=".9"/>`; }
    const A = hp > 40 ? 14 : 4;
    for (let i = 0; i < A; i++) { const a = (rr() - .5) * 2.6, d = .3 + rr() * .7, cx = px + Math.sin(a) * hp * .5 * d, cy = py - th - hp * .1 - Math.abs(Math.cos(a)) * hp * .34 * d, R = Math.max(1.2, hp * .022);
      g += `<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(R)}" fill="${C("#c8302c")}"/>`; }
    return `<g filter="url(#apLeafy)">${g}</g>`; };
  const orchardAt = (x, z, h) => { const rr = rng(seed + Math.round(x * 5.1 + z * 11.7)), y = ground(x, z);
    w.sprite({ x, z, y, fn: (px, py, k, fog) => appleTree(px, py, Math.min(h * k, py - 236), fog, rr) }); };

  /* ---------- the farm: white farmhouse, cider shed, silo, fence ---------- */
  const FHX = 70, FHZ = 250, FHY = ground(FHX, FHZ), FYAW = -14;
  w.house({ x: FHX, z: FHZ, y: FHY, yaw: FYAW, w: 11, d: 8, h: 4.6, rh: 3.4, gable: true, wall: "#f4f1e8", roof: "#7a6a68", trim: "#e6e0d4", rng: rl, chim: .72, chimC: "#8a5a48", fy: -.3, stone: "#8a8278", winGap: 2.8 });
  const SMOKE = w.frame({ x: FHX, z: FHZ, y: FHY, yaw: FYAW }).P([(.72 - .5) * 11 * .8, 4.6 + 3.4 + 1.2, 0]);
  w.house({ x: FHX - 26, z: FHZ + 20, y: ground(FHX - 26, FHZ + 20), yaw: 8, w: 14, d: 7, h: 3.8, rh: 2.2, gable: true, wall: "#a8452e", roof: "#6a5a58", trim: "#f0e8d8", rng: rl, door: false, fy: -.3, stone: "#8a8278", winGap: 4 });
  w.house({ x: -118, z: 330, y: ground(-118, 330), yaw: 20, w: 9, d: 7, h: 4.2, rh: 3, gable: true, wall: "#ecd9c2", roof: "#7a6a68", trim: "#e8dcc4", rng: rl, chim: .3, chimC: "#7a5a4a", fy: -.3, stone: "#8a8278", winGap: 2.6 });
  { const SX = FHX + 40, SZ = FHZ + 8, SY = ground(SX, SZ);
    w.cyl({ x: SX, z: SZ, y: SY, r0: 2.9, r1: 2.9, h: 13, n: 14, c: "#d6d0c4", top: "#ece6d8" });
    w.cyl({ x: SX, z: SZ, y: SY + 13, r0: 3, r1: .2, h: 3.2, n: 14, c: "#8a8078", top: "#ece6d8" }); }
  for (let i = 0; i <= 22; i++) { const x = -120 + i * 11, z = 168 + .12 * (x + 120), y = ground(x, z);
    w.line([[x, y, z], [x, y + 1.25, z]], "#7a6a58", .13, { min: .8 });
    if (i < 22) { const x2 = x + 11, z2 = 168 + .12 * (x2 + 120), y2 = ground(x2, z2);
      [.55, 1.05].forEach(hh => w.line([[x, y + hh, z], [x2, y2 + hh, z2]], "#8a7a68", .1, { min: .6 })); } }
  if (NIGHT) { const wl = (x, y, z, rad) => w.sprite({ x, y, z, bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * rad)}" fill="url(#apGlow)" opacity=".5"/>` });
    wl(FHX, FHY + 2.2, FHZ - 6, 4); wl(FHX - 26, FHY + 1.8, FHZ + 14, 3); wl(-118, ground(-118, 330) + 2, 324, 3.4); }
  /* firs on the hills behind, orchard rows in front of them */
  for (let i = 0; i < 300; i++) { const z = 420 + Math.pow(r(), .82) * 560, x = (r() - .5) * 2.8 * z, u = sx(x, z);
    if (u < -60 || u > W + 60) continue;
    treeAt(x, z, (12 + r() * 9) * (.75 + .25 * sm(z / 200))); }
  for (let row = 0; row < 7; row++) for (let i = 0; i < 16; i++) { const z = 190 + row * 34 + (row % 2) * 8, x = -300 + i * 36 + (row % 2) * 18 + (r() - .5) * 4, u = sx(x, z);
    if (u < -40 || u > W + 40) continue;
    if (Math.abs(x - FHX) < 44 && z < 300 && z > 200) continue;
    if (Math.abs(x - (FHX - 26)) < 22 && z > 240 && z < 290) continue;
    if (Math.abs(x - (-118)) < 16 && z > 310 && z < 350) continue;
    orchardAt(x, z, 5.2 + r() * 1.4); }
  [[-150, 205, 11], [190, 232, 11], [150, 300, 12]].forEach(([x, z, h]) => treeAt(x, z, h));

  s += w.draw();
  s += `<rect x="0" y="${WY - 30}" width="${W}" height="48" fill="url(#apMist)" opacity="${NIGHT ? .25 : .35}"/>`;
  { const [px, py] = [sx(SMOKE[0], SMOKE[2]), WY + FL * (EYE - SMOKE[1]) / SMOKE[2]], k = FL / SMOKE[2];
    for (let i = 0; i < 7; i++) s += `<ellipse cx="${F(px + i * k * .9 + i * i * 1.6)}" cy="${F(py - i * k * 1.7)}" rx="${F(k * (1.1 + i * .38))}" ry="${F(k * (.8 + i * .26))}" fill="${NIGHT ? "#6a7498" : "#f6f6fa"}" opacity="${F(.5 - i * .06)}"/>`; }

  /* ================= the porch table, drawn at its projected size ================= */
  const E = .1, XA = 1262, ZF = 1.9;
  const PX = (x, z, y = 0) => [XA + FL * x / z, WY + FL * (E - y) / z];
  const poly = pts => "M" + pts.map(p => F(p[0]) + "," + F(p[1])).join("L") + "Z";
  const SHADOW = NIGHT ? "#0e0610" : "#4a3040";
  const contactShadow = (x, z, rx, op = .4) => { const [px, py] = PX(x, z); return `<ellipse cx="${F(px + rx * FL / z * .5)}" cy="${F(py)}" rx="${F(rx * FL / z * 1.5)}" ry="${F(Math.max(2.5, rx * FL / z * .1))}" fill="${SHADOW}" opacity="${op}" filter="url(#apBlur2)"/>`; };
  let tb = "";
  const yF = WY + FL * E / ZF;
  tb += `<rect x="-40" y="${F(yF)}" width="${W + 80}" height="${F(H - yF + 40)}" fill="${tc("#b89870")}"/>`;
  for (let i = -9; i < 9; i++) { const x0 = i * .24 + .06, x1 = x0 + .24, tone = ["#cfae82", "#c4a276", "#d6b88c", "#bd9a6e", "#cbaa7e"][(i + 90) % 5];
    tb += `<path d="${poly([PX(x0, ZF), PX(x1, ZF), PX(x1, .5), PX(x0, .5)])}" fill="${tc(tone)}"/>`;
    for (let g = 0; g < 9; g++) { const gx = x0 + .02 + rg() * .2, z0 = .6 + rg() * 1.0, z1 = z0 + .3 + rg() * .6;
      tb += `<path d="M${PX(gx, Math.min(ZF, z1)).map(F).join(",")} L${PX(gx + (rg() - .5) * .01, z0).map(F).join(",")}" stroke="${tc(rg() < .5 ? "#a07e56" : "#e0c8a0")}" stroke-width="${F(.7 + rg() * .8)}" opacity=".45" fill="none"/>`; }
    tb += `<path d="M${PX(x0, ZF).map(F).join(",")} L${PX(x0, .5).map(F).join(",")}" stroke="${tc("#6a4a30")}" stroke-width="2.2" opacity=".75" fill="none"/>`;
    tb += `<path d="M${PX(x0 + .006, ZF).map(F).join(",")} L${PX(x0 + .006, .5).map(F).join(",")}" stroke="${tc("#f0d8b0")}" stroke-width="1.1" opacity=".35" fill="none"/>`; }
  [1.55, 1.2, 1.7, 1.38].forEach(zj => tb += `<path d="M${PX(-4, zj).map(F).join(",")} L${PX(4, zj).map(F).join(",")}" stroke="${tc("#6a4a30")}" stroke-width="1.6" opacity=".5" fill="none"/>`);
  /* a red-and-cream checked runner under the pie and the cups */
  { const cs = .09, x0 = -.62, x1 = .62, zN = 1.0, zFr = 1.62, nx = 14, nz = 6;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x0 + (x1 - x0) * i / nx, b = x0 + (x1 - x0) * (i + 1) / nx, c = zN + (zFr - zN) * j / nz, d = zN + (zFr - zN) * (j + 1) / nz;
      tb += `<path d="${poly([PX(a, d), PX(b, d), PX(b, c), PX(a, c)])}" fill="${tc((i + j) % 2 ? "#b8302c" : "#f2e8d4")}" opacity=".94"/>`; } void cs; }
  if (!NIGHT) tb += `<path d="${poly([PX(-4, ZF), PX(4, ZF), PX(4, 1.7), PX(-4, 1.7)])}" fill="#fff4dc" opacity=".22"/>`;
  tb += `<rect x="-40" y="${F(yF - 3)}" width="${W + 80}" height="3.4" fill="${tc("#7a5a3a")}"/>`;
  s += tb;

  /* ---------- the hero: milk-glass pedestal stand and the lattice apple pie ---------- */
  const Z0 = 1.3, k0 = FL / Z0;
  s += `<ellipse cx="${F(XA + 110)}" cy="${F(PX(0, Z0)[1] + 2)}" rx="270" ry="12" fill="${SHADOW}" opacity="${NIGHT ? .5 : .32}" filter="url(#apBlur2)"/>`;
  const [cx, fy] = PX(0, Z0), RY = r0 => Math.max(1.5, r0 * k0 * E / Z0);
  s += `<ellipse cx="${F(cx)}" cy="${F(fy)}" rx="${F(.078 * k0)}" ry="${F(RY(.078))}" fill="${tc("#cfcfdc")}"/><rect x="${F(cx - .078 * k0)}" y="${F(fy - .012 * k0)}" width="${F(.156 * k0)}" height="${F(.012 * k0)}" fill="url(#apGlass)"/><ellipse cx="${F(cx)}" cy="${F(fy - .012 * k0)}" rx="${F(.078 * k0)}" ry="${F(RY(.078))}" fill="${tc("#f6f4ec")}"/>`;
  { const stem = [[.03, .012], [.02, .022], [.017, .034], [.024, .046], [.017, .058], [.02, .07], [.034, .082]];
    let L1 = "", R1 = ""; stem.forEach(([rr, y], i) => { const sy = fy - y * k0; L1 += (i ? "L" : "M") + F(cx - rr * k0) + "," + F(sy); R1 = `L${F(cx + rr * k0)},${F(sy)}` + R1; });
    s += `<path d="${L1}${R1}Z" fill="url(#apGlass)"/><path d="M${F(cx - .015 * k0)},${F(fy - .02 * k0)} L${F(cx - .012 * k0)},${F(fy - .07 * k0)}" stroke="#fff" stroke-width="2.4" opacity=".55"/>`; }
  const py0 = fy - .09 * k0, RP = .2 * k0;
  s += `<ellipse cx="${F(cx)}" cy="${F(py0 + 7)}" rx="${F(RP * .98)}" ry="3" fill="${tc("#8a8aa0")}"/><path d="M${F(cx - RP)},${F(py0)} L${F(cx - RP * .96)},${F(py0 + 8)} Q${F(cx)},${F(py0 + 12)} ${F(cx + RP * .96)},${F(py0 + 8)} L${F(cx + RP)},${F(py0)}Z" fill="url(#apGlass)"/><ellipse cx="${F(cx)}" cy="${F(py0)}" rx="${F(RP)}" ry="${F(RY(.2) + 1)}" fill="${tc("#fbf9f2")}"/>`;

  /* the pie: a fluted-crust pie tin, filling domed under a woven lattice, seen from 10 cm above the table.
     Tin wall: rim radius .155 m, base radius .125 m, height .06 m, on the plate at y .09. */
  { const PY = py0 + 2, RR = .152 * k0, RB = .122 * k0, HH = .062 * k0, ry = Math.max(7, RR * .085);
    const CR = ["#8a4a14", "#b8701e", "#d89a38", "#ecbc58", "#f8d47c"];
    /* crust wall, lit from the left: a gradient of golden vertical strips with flutes */
    const NS = 64;
    for (let i = 0; i < NS; i++) { const a0 = Math.PI * i / NS, a1 = Math.PI * (i + 1) / NS, am = (a0 + a1) / 2, ln = cl01(.5 + (-Math.cos(am)) * .5 * (LIGHTV[0] < 0 ? 1 : -1) + (rc() - .5) * .08);
      const pts = [[cx - RB * Math.cos(a0), PY + Math.sin(a0) * ry * RB / RR], [cx - RB * Math.cos(a1), PY + Math.sin(a1) * ry * RB / RR], [cx - RR * Math.cos(a1), PY - HH + Math.sin(a1) * ry], [cx - RR * Math.cos(a0), PY - HH + Math.sin(a0) * ry]];
      const flute = .5 + .5 * Math.cos(i * 2.9);
      s += `<path d="${poly(pts)}" fill="${tc(CR[Math.round(cl01(ln * .7 + flute * .25) * 3)])}" stroke="${tc(CR[1])}" stroke-width=".4"/>`; }
    /* top rim ring (the crimped edge) */
    s += `<ellipse cx="${F(cx)}" cy="${F(PY - HH)}" rx="${F(RR)}" ry="${F(ry)}" fill="${tc(CR[3])}"/>`;
    for (let i = 0; i < 48; i++) { const a = Math.PI * 2 * i / 48, ex = cx + Math.cos(a) * RR * .96, ey = PY - HH + Math.sin(a) * ry * .94;
      s += `<ellipse cx="${F(ex)}" cy="${F(ey)}" rx="${F(RR * .028)}" ry="${F(ry * .22)}" fill="${tc(i % 2 ? CR[4] : CR[2])}"/>`; }
    /* filling: a dark spiced apple dome showing between the lattice strips */
    const FR = RR * .86, DOME = .052 * k0;
    s += `<ellipse cx="${F(cx)}" cy="${F(PY - HH - DOME * .4)}" rx="${F(FR)}" ry="${F(ry * .86)}" fill="${tc("#6a3410")}"/>`;
    s += `<path d="M${F(cx - FR)},${F(PY - HH)} Q${F(cx)},${F(PY - HH - DOME * 1.9)} ${F(cx + FR)},${F(PY - HH)} Q${F(cx)},${F(PY - HH + ry * .9)} ${F(cx - FR)},${F(PY - HH)}Z" fill="${tc("#8c4a1a")}"/>`;
    /* apple chunks glimpsed in the gaps */
    for (let i = 0; i < 70; i++) { const u = (rc() - .5) * 1.8, v = rc(), x = cx + u * FR * .9, yTop = PY - HH - DOME * 1.4 * Math.sqrt(Math.max(0, 1 - u * u)) * (.4 + .5 * v);
      s += `<ellipse cx="${F(x)}" cy="${F(yTop + ry * .3 * (rc() - .3))}" rx="${F(3 + rc() * 3)}" ry="${F(1.8 + rc() * 1.6)}" fill="${tc(rc() < .5 ? "#e8b868" : "#c88a3c")}"/>`; }
    /* lattice: diagonal strips across the dome, woven by alternating over/under dashes */
    const domeY = (u) => PY - HH - DOME * 1.55 * Math.max(0, 1 - u * u);
    const dp = `M${F(cx - FR)},${F(PY - HH)} Q${F(cx)},${F(PY - HH - DOME * 1.9)} ${F(cx + FR)},${F(PY - HH)} Q${F(cx)},${F(PY - HH + ry * .9)} ${F(cx - FR)},${F(PY - HH)}Z`;
    s += `<clipPath id="apDome"><path d="${dp}"/></clipPath><g clip-path="url(#apDome)">`;
    const top0 = PY - HH - DOME * 1.9, sp = FR * .27;
    for (const dir of [1, -1]) for (let j = -9; j <= 9; j++) { const x0 = cx + j * sp, dx = dir * DOME * 1.5, y0 = top0 - 4, y1 = PY - HH + ry;
      for (let seg = 0; seg < 5; seg++) { if ((seg + j + (dir > 0 ? 0 : 1)) % 2) continue; const a = seg / 5, b = Math.min(1, (seg + 1.25) / 5), xa = x0 + dx * a, xb = x0 + dx * b, ya = y0 + (y1 - y0) * a, yb = y0 + (y1 - y0) * b;
        s += `<path d="M${F(xa)},${F(ya)} L${F(xb)},${F(yb)}" stroke="${tc(CR[0])}" stroke-width="11"/><path d="M${F(xa)},${F(ya)} L${F(xb)},${F(yb)}" stroke="${tc(dir > 0 ? CR[3] : CR[2])}" stroke-width="8.4"/><path d="M${F(xa - 2)},${F(ya)} L${F(xb - 2)},${F(yb)}" stroke="${tc(CR[4])}" stroke-width="1.6" opacity=".7"/>`; } }
    s += `</g>`;
    /* sugar sparkle on the crust and a few leaf cut-outs */
    for (let i = 0; i < 120; i++) { const u = (rc() - .5) * 1.8, x = cx + u * FR, y = domeY(u) + (rc() - .5) * ry * 1.4 * Math.sqrt(Math.max(.02, 1 - u * u));
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(.6 + rc() * 1.1)}" fill="#fffbe8" opacity="${F(.5 + rc() * .45)}"/>`; }
    /* a ring of bubbling filling at the rim edge */
    for (let i = 0; i < 14; i++) { const a = Math.PI * (.1 + .8 * rc()), x = cx + Math.cos(a) * FR * (.9 + rc() * .1), y = PY - HH + Math.sin(a) * ry * .75;
      s += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(2.4 + rc() * 2)}" ry="${F(1.4 + rc())}" fill="${tc("#a8501c")}" opacity=".85"/>`; } }

  /* ---------- table things, far to near ---------- */
  const candle = (x, z) => { const [px, py] = PX(x, z), k = FL / z, bw = .034 * k, cw = .012 * k; let d = contactShadow(x, z, .05);
    d += `<path d="M${F(px - bw)},${F(py)} L${F(px + bw)},${F(py)} L${F(px + bw * .5)},${F(py - .012 * k)} L${F(px + .008 * k)},${F(py - .04 * k)} L${F(px + .014 * k)},${F(py - .056 * k)} L${F(px - .014 * k)},${F(py - .056 * k)} L${F(px - .008 * k)},${F(py - .04 * k)} L${F(px - bw * .5)},${F(py - .012 * k)}Z" fill="url(#apBrass)"/>`;
    d += `<rect x="${F(px - bw * 1.1)}" y="${F(py - .058 * k)}" width="${F(bw * 2.2)}" height="3" rx="1.4" fill="${tc("#e0b850")}"/><rect x="${F(px - cw)}" y="${F(py - .21 * k)}" width="${F(cw * 2)}" height="${F(.154 * k)}" fill="${tc("#f8f0dc")}"/><rect x="${F(px + cw * .25)}" y="${F(py - .21 * k)}" width="${F(cw * .75)}" height="${F(.154 * k)}" fill="${tc("#c8bca0")}" opacity=".6"/>`;
    const fy2 = py - .222 * k;
    if (NIGHT) d += `<circle cx="${F(px)}" cy="${F(fy2 - 6)}" r="${F(.16 * k)}" fill="url(#apWarm)" style="mix-blend-mode:screen"/><circle cx="${F(px)}" cy="${F(fy2 - 6)}" r="38" fill="url(#apGlow)" opacity=".7"/><path d="M${F(px)},${F(fy2 - 24)} Q${F(px + 6)},${F(fy2 - 8)} ${F(px)},${F(fy2 + 2)} Q${F(px - 6)},${F(fy2 - 8)} ${F(px)},${F(fy2 - 24)}Z" fill="#ffe08a"/><path d="M${F(px)},${F(fy2 - 14)} Q${F(px + 2.6)},${F(fy2 - 6)} ${F(px)},${F(fy2)} Q${F(px - 2.6)},${F(fy2 - 6)} ${F(px)},${F(fy2 - 14)}Z" fill="#fff8d8"/>`;
    else d += `<path d="M${F(px - 1.2)},${F(fy2 + 2)} L${F(px + 1.2)},${F(fy2 + 2)} L${F(px)},${F(fy2 - 5)}Z" fill="${tc("#3a3028")}"/>`;
    return d; };
  /* a mug of hot cider with a cinnamon stick */
  const mug = (x, z) => { const [px, py] = PX(x, z), k = FL / z, R = .042 * k, hh = .092 * k; let d = contactShadow(x, z, .05);
    d += `<path d="M${F(px - R)},${F(py - hh)} L${F(px - R * .9)},${F(py - 4)} Q${F(px)},${F(py + 5)} ${F(px + R * .9)},${F(py - 4)} L${F(px + R)},${F(py - hh)}Z" fill="url(#apMug)"/>`;
    d += `<path d="M${F(px + R)},${F(py - hh * .8)} q${F(R * .9)},${F(-hh * .02)} ${F(R * .7)},${F(hh * .42)} q${F(-R * .1)},${F(hh * .22)} ${F(-R * .72)},${F(hh * .2)}" stroke="${tc("#e4e2da")}" stroke-width="${F(R * .26)}" fill="none" stroke-linecap="round"/>`;
    d += `<rect x="${F(px - R)}" y="${F(py - hh * .56)}" width="${F(R * 2)}" height="${F(hh * .12)}" fill="${tc("#3a6a4a")}"/><ellipse cx="${F(px)}" cy="${F(py - hh)}" rx="${F(R)}" ry="5" fill="${tc("#e4e2da")}"/><ellipse cx="${F(px)}" cy="${F(py - hh + 1)}" rx="${F(R * .86)}" ry="4" fill="${tc("#c8741c")}"/>`;
    d += `<path d="M${F(px + R * .2)},${F(py - hh)} L${F(px + R * 1.1)},${F(py - hh - .08 * k)}" stroke="${tc("#7a4020")}" stroke-width="${F(.011 * k)}" stroke-linecap="round"/>`;
    return d; };
  /* a cut wedge on a plate with a fork */
  const slice = (x, z) => { const [px, py] = PX(x, z), k = FL / z, wd = .13 * k; let d = contactShadow(x, z, .12, .34);
    d += `<ellipse cx="${F(px)}" cy="${F(py - 2)}" rx="${F(wd * .86)}" ry="${F(Math.max(5, wd * .05))}" fill="${tc("#e6e4dc")}"/><ellipse cx="${F(px)}" cy="${F(py - 4)}" rx="${F(wd * .86)}" ry="${F(Math.max(4.4, wd * .045))}" fill="${tc("#fbfaf4")}"/>`;
    const x0 = px - wd * .46, x1 = px + wd * .5, yb = py - 6, hh = .075 * k * .82, xt0 = x0 + wd * .1, xt1 = x1 - wd * .06;
    d += `<path d="M${F(x0)},${F(yb)} L${F(x1)},${F(yb)} L${F(xt1)},${F(yb - hh)} L${F(xt0)},${F(yb - hh)}Z" fill="${tc("#c8843a")}"/>`;
    d += `<path d="M${F(x0 + 3)},${F(yb - 3)} L${F(x1 - 3)},${F(yb - 3)} L${F(xt1 - 3)},${F(yb - hh * .34)} L${F(xt0 + 3)},${F(yb - hh * .34)}Z" fill="${tc("#a8641e")}"/>`;
    for (let i = 0; i < 70; i++) { const u = rc(), v = .14 + rc() * .5, xx = x0 + (xt0 - x0) * v + (x1 - x0 + (xt1 - x1 - xt0 + x0) * v) * u, yy = yb - hh * v; d += `<ellipse cx="${F(xx)}" cy="${F(yy)}" rx="${F(2 + rc() * 2.4)}" ry="${F(1.4 + rc() * 1.2)}" fill="${tc(rc() < .5 ? "#f0cc84" : "#dca658")}" opacity=".9"/>`; }
    d += `<path d="M${F(xt0)},${F(yb - hh)} L${F(xt1)},${F(yb - hh)} L${F(xt1 + wd * .06)},${F(yb - hh - 6)} L${F(xt0 + wd * .04)},${F(yb - hh - 7)}Z" fill="${tc("#e6b45a")}"/>`;
    d += `<path d="M${F(x0)},${F(yb)} L${F(x1)},${F(yb)}" stroke="${tc("#8a4a14")}" stroke-width="3.2"/>`;
    const fk = x1 + wd * .22; d += `<path d="M${F(fk - 30)},${F(py - 2)} L${F(fk + 30)},${F(py - 6)}" stroke="${tc("#c8c8d0")}" stroke-width="3.4" stroke-linecap="round"/><path d="M${F(fk + 30)},${F(py - 6)} l12,-1 m-12,1 l11,3 m-11,-3 l12,-4" stroke="${tc("#c8c8d0")}" stroke-width="2" stroke-linecap="round"/>`;
    return d; };
  /* whole red and green apples and a few slices on the cloth */
  const apple = (x, z, col, hi) => { const [px, py] = PX(x, z), k = FL / z, R = .036 * k;
    return contactShadow(x, z, .04, .34) + `<ellipse cx="${F(px)}" cy="${F(py - R * .92)}" rx="${F(R)}" ry="${F(R * .9)}" fill="${tc(col)}"/><ellipse cx="${F(px + R * .28)}" cy="${F(py - R * .72)}" rx="${F(R * .72)}" ry="${F(R * .66)}" fill="${tc(mix(col, "#2a0a10", .35))}" opacity=".5"/><ellipse cx="${F(px - R * .36)}" cy="${F(py - R * 1.3)}" rx="${F(R * .3)}" ry="${F(R * .2)}" fill="${tc(hi)}" opacity=".85"/><path d="M${F(px)},${F(py - R * 1.75)} l${F(R * .1)},${F(-R * .5)}" stroke="${tc("#4a3020")}" stroke-width="2.2" stroke-linecap="round"/><path d="M${F(px + R * .1)},${F(py - R * 1.95)} q${F(R * .5)},${F(-R * .3)} ${F(R * .7)},${F(R * .02)} q${F(-R * .4)},${F(R * .2)} ${F(-R * .7)},${F(-R * .02)}Z" fill="${tc("#5a8a3a")}"/>`; };
  const aSlice = (x, z) => { const [px, py] = PX(x, z), k = FL / z, R = .016 * k;
    return `<ellipse cx="${F(px + R * .5)}" cy="${F(py)}" rx="${F(R * 1.1)}" ry="2" fill="${SHADOW}" opacity=".3"/><path d="M${F(px - R)},${F(py - 1)} Q${F(px)},${F(py - R * 2.1)} ${F(px + R)},${F(py - 1)}Z" fill="${tc("#f6ecc0")}"/><path d="M${F(px - R)},${F(py - 1)} Q${F(px)},${F(py - R * 2.1)} ${F(px + R)},${F(py - 1)}" stroke="${tc("#c83a30")}" stroke-width="2" fill="none"/>`; };
  s += candle(-.8, 1.52) + candle(.84, 1.58);
  s += mug(-.62, 1.5);
  s += slice(.52, 1.42);
  s += apple(-.3, 1.08, "#c42a2c", "#ff9a8a") + apple(-.2, .93, "#7aa63a", "#d8f0a0") + apple(.3, 1.1, "#d83a30", "#ffb0a0");
  s += aSlice(-.2, 1.14) + aSlice(-.14, 1.06) + aSlice(.2, 1.0);

  if (NIGHT) {
    s += `<ellipse cx="1262" cy="500" rx="760" ry="170" fill="url(#apWarm)" opacity=".8" style="mix-blend-mode:screen"/>`;
    s += `<ellipse cx="1262" cy="360" rx="300" ry="170" fill="url(#apWarm)" opacity=".45" style="mix-blend-mode:screen"/>`;
  }

  /* ---------------- finish ---------------- */
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#apLight)" style="mix-blend-mode:soft-light" opacity=".7"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#apPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
