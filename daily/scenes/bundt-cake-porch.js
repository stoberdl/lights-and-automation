/* Bundt Cake Porch: the Nov 15, 2026 National Bundt Day scene, and a Christmas-season pool scene.
   A food close-up: a cranberry-orange Bundt cake with white glaze running down its flutes, sugared
   cranberries and rosemary on the crown, on a milk-glass pedestal stand on a scrubbed-pine porch table.
   Beside it: a mug of cocoa, a cut slice on a small plate with a fork, brass candlesticks, spilled
   cranberries. Beyond the table's far edge a snowy farm valley: a white farmhouse with smoking
   chimney, a silo and outbuilding, a post-and-rail fence, a wall of snowy firs and one blue ridge.
   opts.decor: false drops the pine garland and bulbs (a plain porch table).
   opts.time === "night": the candles and the garland bulbs lit, warm light on the cake and the
   planks, a waxing crescent over the ridge, lit farmhouse windows.
   The valley is placed in metres with world3d(); the table things are drawn in pixels at their
   projected size by the same camera (eye 10 cm above the tabletop, 5 m above the meadow).
   Needs rng(), mix(), world3d(), noise2(), mountainField(), mountainColor(), hexRGB() and rgbTone()
   from reference/scene-helpers.js. opts.part = "sky" | "clouds" | "land".                    */
function bundtCakePorchArt(opts = {}) {
  const NIGHT = opts.time === "night", DECOR = opts.decor !== false;
  const seed = opts.seed || 1115;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rc = rng(seed + 29), rt = rng(seed + 41), rg = rng(seed + 53);
  const W = 2560, H = 720, F = v => (+v).toFixed(1), WY = 412, FL = 1800, EYE = 5;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .4), "#0a1436", .62) : c;
  /* near things at night are lit by candles and bulbs: warm and dim, not blue */
  const tc = c => NIGHT ? mix(mix(c, "#b06a38", .26), "#1a0e1c", .4) : c;
  const HZ = NIGHT ? "#1c2a56" : "#e8dccc", LAMP = "#ffc070", SHADE = NIGHT ? "#050a1c" : "#7a7aa8", RIM = NIGHT ? "#b8c8f0" : "#fff0dc";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const cl01 = v => Math.max(0, Math.min(1, v));
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .8 + rr() * .35; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02051a"/><stop offset=".5" stop-color="#0a1840"/><stop offset=".86" stop-color="#1c2e62"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#7aa0cc"/><stop offset=".42" stop-color="#b4cde2"/><stop offset=".8" stop-color="#f0e2d2"/><stop offset="1" stop-color="#fbe0bc"/>`;
  const LX = -140, LY = 330;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0cc" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd8a8" stop-opacity=".45"/><stop offset=".6" stop-color="#ffd0a0" stop-opacity=".12"/><stop offset="1" stop-color="#ffd0a0" stop-opacity="0"/>`;
  let s = `<defs id="bcDefs">
    <linearGradient id="bcSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="bcLight" cx="${LX}" cy="${LY}" r="1900" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="bcMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".8"/><stop offset="1" stop-color="${HZ}" stop-opacity="0"/></linearGradient>
    <radialGradient id="bcGlow"><stop offset="0" stop-color="#fff0c4" stop-opacity=".95"/><stop offset=".3" stop-color="${LAMP}" stop-opacity=".4"/><stop offset="1" stop-color="${LAMP}" stop-opacity="0"/></radialGradient>
    <radialGradient id="bcWarm"><stop offset="0" stop-color="#ff9a48" stop-opacity=".55"/><stop offset=".55" stop-color="#ff8a40" stop-opacity=".16"/><stop offset="1" stop-color="#ff8a40" stop-opacity="0"/></radialGradient>
    <radialGradient id="bcMoon"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".45"/><stop offset=".3" stop-color="#9fb8f0" stop-opacity=".14"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
    <linearGradient id="bcGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#fbfaf4")}"/><stop offset=".45" stop-color="${tc("#e8e6dc")}"/><stop offset="1" stop-color="${tc("#9c9cb4")}"/></linearGradient>
    <linearGradient id="bcBrass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#f0d27a")}"/><stop offset=".4" stop-color="${tc("#c8993a")}"/><stop offset="1" stop-color="${tc("#5e3e14")}"/></linearGradient>
    <linearGradient id="bcMug" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#fcfaf2")}"/><stop offset=".5" stop-color="${tc("#e4e2da")}"/><stop offset="1" stop-color="${tc("#9a9ab2")}"/></linearGradient>
    <filter id="bcCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="bcPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .42  0 0 0 0 .4  0 0 0 .6 0"/></filter>
    <filter id="bcSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="bcBlur2"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="bcLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="bcRough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="2" seed="17" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter>
    <mask id="bcCres"><rect width="${W}" height="${H}" fill="#000"/><circle cx="1640" cy="316" r="23" fill="#fff"/><circle cx="1654" cy="308" r="21" fill="#000"/></mask>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bcSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 900; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 390, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 420)))}"/>`; }
    s += `<circle cx="1640" cy="316" r="170" fill="url(#bcMoon)"/><rect width="${W}" height="${H}" fill="#f2f0e2" mask="url(#bcCres)"/>`;
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#bcLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#bcSoft)">`;
    for (let k = 0; k < 6; k++) { const a = -.12 + k * .06, L = 2300;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin winter stratus ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#bcCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .02 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .025)}" fill="#14204a" opacity=".6"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#d8c8d0" opacity=".8"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .42)}" fill="#ecdcdc" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .4)}" fill="#fbf6f0" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#fff0d8"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .75}">` + cloud(480, 130, 420, "drift1") + cloud(1250, 78, 260, "drift2") + cloud(1980, 170, 460, "drift3") + cloud(2430, 92, 240, "drift1") + cloud(160, 236, 250, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world: a snowy farm valley below the porch ================= */
  const LIGHTV = NIGHT ? [.3, .8, -.2] : [-.62, .42, -.55];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: .00026,
    shadow: SHADE, rim: RIM, shade: .55, hi: .08, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const ground = (x, z) => .25 * N1(x / 30, z / 30) + .9 * N2(x / 120, z / 120) + 14 * sm((z - 420) / 600) - 2.2 * sm((130 - z) / 90) * 0 + .08 * N3(x / 6, z / 6);

  /* one low blue ridge far behind */
  { const rP = rng(5521), PK = [];
    for (let x = -14000; x < 14000; x += 1300 * (.6 + rP() * .7)) PK.push({ x, z: 6200 + (rP() - .5) * 700, h: 330 * (.7 + rP() * .5), rx: 1400 * (.8 + rP() * .7), rz: 1300 });
    const MF = mountainField({ seed: 5521, scale: 2100, oct: 6, warp: .3, peaks: PK });
    const colR = mountainColor({ seed: 81, snow: 230, tree: 650, forest: "#3a4a4e", rock: "#8a8294", rock2: "#605a70", snowC: "#f6f8fc" });
    w.raster({ tag: "r1", z0: 4400, z1: 9000, step: .0012, minStep: 1, scale: .75, top: 120, bottom: WY + 8, h: (x, z) => MF(x, z) * .8,
      col: colR, tone: rgbTone(T), fog: HZ, fogK: .00014, amb: NIGHT ? .56 : .5, light: LIGHTV }); }

  w.terrain({ x0: z => -z * .95 - 2, x1: z => z * .95 + 2, z0: 40, z1: 1000, nx: 120, nz: 90, shade: .3, h: ground,
    col: (x, y, z) => { const n = N3(x / 14, z / 14) * .5 + N2(x / 3, z / 3) * .3, lane = Math.exp(-Math.pow((x - (-10 + 0.18 * (z - 160))) / 3.2, 2)) * sm((z - 130) / 40) * sm((420 - z) / 80), furrow = .5 + .5 * Math.sin(z * .9 + N1(x / 40, z / 40) * 3);
      let c = mix(mix("#fdfeff", "#c8d4ee", sm(.5 - n * .9) * .3), "#eef0f8", Math.abs(N1(x / 2, z / 2)) * .1);
      c = mix(c, "#dfe4f0", furrow * .22 * sm((z - 60) / 60) * sm((300 - z) / 200)); return mix(c, "#cfd2e0", lane * .55); } });

  /* ---------- firs ---------- */
  const G = ["#0e2420", "#16382f", "#1f4a3c", "#2b5e4a", "#3c7660", "#4e8c74"];
  const fir = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog));
    const n = hp > 300 ? 13 : hp > 150 ? 11 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    const SN = [C("#f8faff"), C("#e2eaf8"), C("#b6c6e4"), C("#8fa4cc")];
    let g = `<ellipse cx="${F(px + hp * .42)}" cy="${F(py + hp * .01)}" rx="${F(hp * .46)}" ry="${F(Math.max(1, hp * .026))}" fill="${NIGHT ? "#02061a" : "#5a72a8"}" opacity=".3"/>`;
    g += `<path d="M${F(px - hp * .02)},${F(py)} L${F(px - hp * .008)},${F(py - hp * .35)} L${F(px + hp * .008)},${F(py - hp * .35)} L${F(px + hp * .02)},${F(py)}Z" fill="${C("#3a2a24")}"/>`;
    const lean = (rr() - .5) * hp * .02;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n, apx = px + lean * (1 - i / n), y0 = py - hp * (1 - i * (.88 / n)), th = hp * (.88 / n) * 1.95;
      const wd = hp * (.06 + .215 * t) * (.88 + rr() * .26), y1 = y0 + th;
      const m = hp > 70 ? 7 : 4, jag = [];
      for (let j = 0; j <= m; j++) { const u = j / m; jag.push([apx + wd - 2 * wd * u + (rr() - .5) * wd * .06, y1 - th * .05 + (j % 2 ? -th * .13 : th * .05) * (j && j < m ? 1 : .3) + (rr() - .5) * th * .04]); }
      const eR = [apx + wd * .5, y0 + th * .5], eL = [apx - wd * .5, y0 + th * .5];
      g += `<path d="M${F(apx)},${F(y0)} L${F(eR[0])},${F(eR[1])} ${jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ")} L${F(eL[0])},${F(eL[1])}Z" fill="${C(G[1])}"/>`;
      g += `<path d="M${F(apx)},${F(y0)} L${F(eL[0])},${F(eL[1])} ${jag.slice(Math.ceil(m / 2)).reverse().map(p => `L${F(p[0])},${F(p[1])}`).join(" ")} L${F(apx)},${F(y1)}Z" fill="${C(G[3])}" opacity=".78"/>`;
      g += `<path d="M${F(jag[0][0])},${F(jag[0][1])} ${jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ")} L${F(apx)},${F(y1 - th * .2)}Z" fill="${C(G[0])}" opacity=".55"/>`;
      const sR = [apx + wd * .62, y0 + th * .6], sL = [apx - wd * .62, y0 + th * .6];
      g += `<path d="M${F(apx)},${F(y0)} L${F(sR[0])},${F(sR[1])} L${F(apx + wd * .3)},${F(y0 + th * .5)} L${F(apx + wd * .1)},${F(y0 + th * .62)} L${F(apx - wd * .22)},${F(y0 + th * .5)} L${F(apx - wd * .36)},${F(y0 + th * .6)} L${F(sL[0])},${F(sL[1])}Z" fill="${SN[2]}"/>`;
      g += `<path d="M${F(apx)},${F(y0)} L${F(sL[0])},${F(sL[1])} L${F(apx - wd * .36)},${F(y0 + th * .6)} L${F(apx - wd * .22)},${F(y0 + th * .5)} L${F(apx)},${F(y0 + th * .34)}Z" fill="${SN[0]}"/>`;
      if (hp > 70) for (let q = 0; q < 3; q++) { const u = (q - 1) * .55 + (rr() - .5) * .2, bx = apx + wd * u * .9, by = y1 - th * .12 + (rr() - .5) * th * .06;
        g += `<path d="${blobP(bx, by, wd * (.16 + rr() * .1), th * .075, 6, rr)}" fill="${u < 0 ? SN[0] : SN[1]}"/>`; }
    }
    return `<g filter="url(#bcLeafy)">${g}</g>`; };
  const treeAt = (x, z, h) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, fn: (px, py, k, fog) => fir(px, py, Math.min(h * k, py - 232), fog, rr) }); };

  /* ---------- the farm: white farmhouse, outbuilding, silo, fence ---------- */
  const RH = rng(seed + 101), FHX = 70, FHZ = 250, FHY = ground(FHX, FHZ), FYAW = -14;
  w.house({ x: FHX, z: FHZ, y: FHY, yaw: FYAW, w: 11, d: 8, h: 4.6, rh: 3.4, gable: true, wall: "#f4f1e8", roof: "#e9eef6", trim: "#d8d4ca", rng: rl, chim: .72, chimC: "#8a5a48", fy: -.3, stone: "#8a8278", winGap: 2.8 });
  const SMOKE = w.frame({ x: FHX, z: FHZ, y: FHY, yaw: FYAW }).P([(.72 - .5) * 11 * .8, 4.6 + 3.4 + 1.2, 0]);
  w.house({ x: FHX - 26, z: FHZ + 20, y: ground(FHX - 26, FHZ + 20), yaw: 8, w: 14, d: 7, h: 3.8, rh: 2.2, gable: true, wall: "#e6e2d8", roof: "#cfd6e2", trim: "#d0ccc2", rng: rl, door: false, fy: -.3, stone: "#8a8278", winGap: 4 });
  w.house({ x: -118, z: 330, y: ground(-118, 330), yaw: 20, w: 9, d: 7, h: 4.2, rh: 3, gable: true, wall: "#ecd9c2", roof: "#e4e9f2", trim: "#d8d0c0", rng: rl, chim: .3, chimC: "#7a5a4a", fy: -.3, stone: "#8a8278", winGap: 2.6 });
  { const SX = FHX + 40, SZ = FHZ + 8, SY = ground(SX, SZ);
    w.cyl({ x: SX, z: SZ, y: SY, r0: 2.9, r1: 2.9, h: 13, n: 14, c: "#d6d8e0", top: "#eef0f6" });
    w.cyl({ x: SX, z: SZ, y: SY + 13, r0: 3, r1: .2, h: 3.2, n: 14, c: "#98a0b0", top: "#eef0f6" }); }
  for (let i = 0; i <= 22; i++) { const x = -120 + i * 11, z = 168 + .12 * (x + 120), y = ground(x, z);
    w.line([[x, y, z], [x, y + 1.25, z]], "#8a7a6a", .13, { min: .8 });
    if (i < 22) { const x2 = x + 11, z2 = 168 + .12 * (x2 + 120), y2 = ground(x2, z2);
      [.55, 1.05].forEach(hh => w.line([[x, y + hh, z], [x2, y2 + hh, z2]], "#9a8a7a", .1, { min: .6 }));
      w.line([[x, y + 1.3, z], [x2, y2 + 1.3, z2]], "#f4f8ff", .16, { min: .8, op: .9 }); } }
  if (NIGHT) { const wl = (x, y, z, rad) => w.sprite({ x, y, z, bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * rad)}" fill="url(#bcGlow)" opacity=".5"/>` });
    wl(FHX, FHY + 2.2, FHZ - 6, 4); wl(FHX - 26, FHY + 1.8, FHZ + 14, 3); wl(-118, ground(-118, 330) + 2, 324, 3.4); }
  /* firs: the wooded wall behind the farm and a few strays on the meadow */
  for (let i = 0; i < 480; i++) { const z = 300 + Math.pow(r(), .82) * 620, x = (r() - .5) * 2.8 * z, u = sx(x, z);
    if (u < -60 || u > W + 60) continue;
    if (z < 420 && Math.abs(x - FHX) < 36 && z < 340) continue;
    if (N2(x / 120, z / 120) < -.4 && z > 160) continue;
    treeAt(x, z, (12 + r() * 9) * (.75 + .25 * sm(z / 200))); }
  [[-150, 205, 11], [-176, 240, 12], [150, 300, 12], [190, 232, 11], [-74, 230, 8], [118, 276, 9]].forEach(([x, z, h]) => treeAt(x, z, h));

  s += w.draw();
  s += `<rect x="0" y="${WY - 30}" width="${W}" height="48" fill="url(#bcMist)" opacity="${NIGHT ? .25 : .35}"/>`;
  { const d = `<circle cx="${F(SMOKE[0] * 0 + sx(SMOKE[0], SMOKE[2]))}" cy="0" r="0"/>`; void d; }
  /* chimney smoke, a few soft puffs drifting right (the smoke fx can animate over this) */
  { const [px, py] = [sx(SMOKE[0], SMOKE[2]), WY + FL * (EYE - SMOKE[1]) / SMOKE[2]], k = FL / SMOKE[2];
    for (let i = 0; i < 7; i++) s += `<ellipse cx="${F(px + i * k * .9 + i * i * 1.6)}" cy="${F(py - i * k * 1.7)}" rx="${F(k * (1.1 + i * .38))}" ry="${F(k * (.8 + i * .26))}" fill="${NIGHT ? "#6a7498" : "#f6f6fa"}" opacity="${F(.5 - i * .06)}"/>`; }

  /* ================= the porch table, drawn at its projected size =================
     eye E = 0.10 m above the tabletop; PX(x, z, y) projects a point x right of the cake's axis,
     z metres away, y metres above the table. */
  const E = .1, XA = 1262, ZF = 1.9;
  const PX = (x, z, y = 0) => [XA + FL * x / z, WY + FL * (E - y) / z];
  const poly = pts => "M" + pts.map(p => F(p[0]) + "," + F(p[1])).join("L") + "Z";
  const LV = (() => { const l = Math.hypot(...LIGHTV); return LIGHTV.map(q => q / l); })();
  const contactShadow = (x, z, rx, op = .4) => { const [px, py] = PX(x, z); return `<ellipse cx="${F(px + rx * FL / z * .5)}" cy="${F(py)}" rx="${F(rx * FL / z * 1.5)}" ry="${F(Math.max(2.5, rx * FL / z * .1))}" fill="${NIGHT ? "#0e0610" : "#4a3040"}" opacity="${op}" filter="url(#bcBlur2)"/>`; };
  let tb = "";
  /* planks running away from the viewer, each its own tone, with seams, grain and butt joints */
  const yF = WY + FL * E / ZF, PL = [];
  for (let i = -9; i < 9; i++) PL.push(i * .24 + .06);
  tb += `<rect x="-40" y="${F(yF)}" width="${W + 80}" height="${F(H - yF + 40)}" fill="${tc("#b89870")}"/>`;
  PL.forEach((x0, i) => { const x1 = x0 + .24, tone = ["#cfae82", "#c4a276", "#d6b88c", "#bd9a6e", "#cbaa7e"][(i + 90) % 5];
    tb += `<path d="${poly([PX(x0, ZF), PX(x1, ZF), PX(x1, .5), PX(x0, .5)])}" fill="${tc(tone)}"/>`;
    for (let g = 0; g < 9; g++) { const gx = x0 + .02 + rg() * .2, z0 = .6 + rg() * 1.0, z1 = z0 + .3 + rg() * .6;
      tb += `<path d="M${PX(gx, Math.min(ZF, z1)).map(F).join(",")} L${PX(gx + (rg() - .5) * .01, z0).map(F).join(",")}" stroke="${tc(rg() < .5 ? "#a07e56" : "#e0c8a0")}" stroke-width="${F(.7 + rg() * .8)}" opacity=".45" fill="none"/>`; }
    tb += `<path d="M${PX(x0, ZF).map(F).join(",")} L${PX(x0, .5).map(F).join(",")}" stroke="${tc("#6a4a30")}" stroke-width="2.2" opacity=".75" fill="none"/>`;
    tb += `<path d="M${PX(x0 + .006, ZF).map(F).join(",")} L${PX(x0 + .006, .5).map(F).join(",")}" stroke="${tc("#f0d8b0")}" stroke-width="1.1" opacity=".35" fill="none"/>`; });
  [[.7, 1.3, 1.52], [-2.6, 1.45, 1.8], [1.1, 1.1, 1.38], [-.5, 1.6, 1.75]].forEach(([xa, za, zb], i) => { const xx = -4 + i * 1.4; void xa; void xx;
    const zj = [1.55, 1.2, 1.7, 1.38][i]; tb += `<path d="M${PX(-4, zj).map(F).join(",")} L${PX(4, zj).map(F).join(",")}" stroke="${tc("#6a4a30")}" stroke-width="1.6" opacity=".5" fill="none"/>`; void za; void zb; });
  /* a pale sheen along the far edge, from the low sky */
  if (!NIGHT) tb += `<path d="${poly([PX(-4, ZF), PX(4, ZF), PX(4, 1.7), PX(-4, 1.7)])}" fill="#fff4dc" opacity=".22"/>`;
  tb += `<rect x="-40" y="${F(yF - 3)}" width="${W + 80}" height="3.4" fill="${tc("#7a5a3a")}"/>`;

  /* ---------- the pine garland along the far edge ---------- */
  const garland = () => { let d = "";
    const swag = (xa, xb, sag) => { const L = xb - xa, y = t => yF - 9 + 4 * sag * t * (1 - t);
      for (let i = 0; i < 330; i++) { const t = rg(), x = xa + L * t + (rg() - .5) * 8, yy = y(t) + (rg() - .5) * 15, len = 12 + rg() * 14, a = (rg() - .5) * 2.8 + Math.PI / 2;
        const c = [tc("#173a2a"), tc("#24523a"), tc("#3a7048"), tc("#5a8c58")][Math.floor(rg() * 4)];
        d += `<path d="M${F(x)},${F(yy)} l${F(Math.cos(a) * len)},${F(Math.sin(a) * len * .6)}" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`; }
      for (let i = 0; i < 26; i++) { const t = (i + rg() * .6) / 26, x = xa + L * t, yy = y(t) + (rg() - .5) * 6;
        d += `<circle cx="${F(x)}" cy="${F(yy)}" r="${F(3 + rg() * 1.8)}" fill="${tc("#b81e2e")}"/><circle cx="${F(x - 1)}" cy="${F(yy - 1)}" r="1.1" fill="${tc("#ffd0c8")}"/>`; }
      for (let i = 0; i < 4; i++) { const t = (i + .5) / 4 + (rg() - .5) * .06, x = xa + L * t, yy = y(t) + 4;
        d += `<path d="${blobP(x, yy, 9, 11, 7, rg)}" fill="${tc("#6a4a30")}"/><path d="${blobP(x - 2, yy - 2, 4, 5, 6, rg)}" fill="${tc("#8a6844")}"/>`; }
      for (let i = 0; i < 6; i++) { const t = (i + .5) / 6, x = xa + L * t, yy = y(t) + 8;
        d += `<circle cx="${F(x)}" cy="${F(yy)}" r="7" fill="${tc(["#d8a838", "#c43a42", "#e8d8a0"][i % 3])}"/><rect x="${F(x - 2)}" y="${F(yy - 10)}" width="4" height="4" fill="${tc("#a08030")}"/><circle cx="${F(x - 2)}" cy="${F(yy - 2)}" r="2" fill="${tc("#fff8e0")}" opacity=".85"/>`;
        if (NIGHT) d += `<circle cx="${F(x)}" cy="${F(yy)}" r="30" fill="url(#bcGlow)" opacity=".6"/><circle cx="${F(x)}" cy="${F(yy)}" r="4.2" fill="#fff4cc"/>`; } };
    swag(-60, 760, 26); swag(760, 1560, 30); swag(1560, 2400, 26); swag(2400, 2700, 18);
    return `<g filter="url(#bcLeafy)">${d}</g>`; };
  s += tb;
  if (DECOR) s += garland();

  /* ---------- the hero: milk-glass pedestal stand and the Bundt cake ---------- */
  const Z0 = 1.3, SHADOW = NIGHT ? "#0e0610" : "#4a3040";
  s += `<ellipse cx="${F(XA + 110)}" cy="${F(PX(0, Z0)[1] + 2)}" rx="270" ry="12" fill="${SHADOW}" opacity="${NIGHT ? .5 : .32}" filter="url(#bcBlur2)"/>`;
  { const [cx, fy] = PX(0, Z0), k = FL / Z0, RY = r0 => Math.max(1.5, r0 * k * E / Z0);
    /* foot */
    s += `<ellipse cx="${F(cx)}" cy="${F(fy)}" rx="${F(.078 * k)}" ry="${F(RY(.078))}" fill="${tc("#cfcfdc")}"/><rect x="${F(cx - .078 * k)}" y="${F(fy - .012 * k)}" width="${F(.156 * k)}" height="${F(.012 * k)}" fill="url(#bcGlass)"/><ellipse cx="${F(cx)}" cy="${F(fy - .012 * k)}" rx="${F(.078 * k)}" ry="${F(RY(.078))}" fill="${tc("#f6f4ec")}"/>`;
    /* stem: a turned baluster profile */
    const stem = [[.03, .012], [.02, .022], [.017, .034], [.024, .046], [.017, .058], [.02, .07], [.034, .082]], sk = (a) => a.map(([rr, y]) => [rr, y]);
    let L1 = "", R1 = ""; sk(stem).forEach(([rr, y], i) => { const sy = fy - y * k; L1 += (i ? "L" : "M") + F(cx - rr * k) + "," + F(sy); R1 = `L${F(cx + rr * k)},${F(sy)}` + R1; });
    s += `<path d="${L1}${R1}Z" fill="url(#bcGlass)"/><path d="M${F(cx - .015 * k)},${F(fy - .02 * k)} L${F(cx - .012 * k)},${F(fy - .07 * k)}" stroke="#fff" stroke-width="2.4" opacity=".55"/>`;
    /* plate */
    const py = fy - .09 * k, RP = .165 * k;
    s += `<ellipse cx="${F(cx)}" cy="${F(py + 7)}" rx="${F(RP * .98)}" ry="3" fill="${tc("#8a8aa0")}"/><path d="M${F(cx - RP)},${F(py)} L${F(cx - RP * .96)},${F(py + 8)} Q${F(cx)},${F(py + 12)} ${F(cx + RP * .96)},${F(py + 8)} L${F(cx + RP)},${F(py)}Z" fill="url(#bcGlass)"/><ellipse cx="${F(cx)}" cy="${F(py)}" rx="${F(RP)}" ry="${F(RY(.165) + 1)}" fill="${tc("#fbf9f2")}"/>`; }

  /* the cake: a shaded surface of revolution, ridges and valleys, built from small lit quads */
  const CAKE = (() => {
    const N = 12, TS = 60, AS = 110, Rk = [[0, .076], [.12, .089], [.3, .105], [.5, .117], [.68, .122], [.84, .117], [.94, .105], [1, .088]];
    const Rt = t => { for (let i = 0; i < Rk.length - 1; i++) if (t <= Rk[i + 1][0]) { const [t0, r0] = Rk[i], [t1, r1] = Rk[i + 1], u = sm((t - t0) / (t1 - t0)); return r0 + (r1 - r0) * u; } return Rk[Rk.length - 1][1]; };
    const rF = [...Array(N + 1)].map(() => rc());
    const Pn = (th, t) => { const rr = Rt(t) * (1 + .052 * Math.cos(N * th) * (.55 + .45 * Math.min(1, t * 3))); return [rr * Math.sin(th), .09 + .105 * t, Z0 - rr * Math.cos(th)]; };
    const cut = th => { const f = Math.floor((th + Math.PI / 2) / (2 * Math.PI / N) + .5), v = Math.pow(.5 - .5 * Math.cos(N * th), 1.3); return .8 - (.2 + .16 * rF[Math.max(0, Math.min(N, f))]) * v; };
    const quads = [];
    for (let j = 0; j < TS; j++) for (let i = 0; i < AS; i++) {
      const t0 = j / TS, t1 = (j + 1) / TS, a0 = -Math.PI / 2 + Math.PI * i / AS, a1 = -Math.PI / 2 + Math.PI * (i + 1) / AS, tm = (t0 + t1) / 2, am = (a0 + a1) / 2;
      const p = Pn(am, tm), pa = Pn(am + .01, tm), pt = Pn(am, tm + .01);
      const A = pa.map((v, q) => v - p[q]), B = pt.map((v, q) => v - p[q]);
      let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const nl = Math.hypot(...n) || 1; n = n.map(v => v / nl); if (n[2] > 0) n = n.map(v => -v);
      const l = n[0] * LV[0] + n[1] * LV[1] + n[2] * LV[2];
      const pts = [Pn(a0, t0), Pn(a1, t0), Pn(a1, t1), Pn(a0, t1)].map(q => PX(q[0], q[2], q[1]));
      quads.push({ pts, l, t: tm, a: am, c: cut(am) });
    }
    return { quads, N, Pn, cut, Rt }; })();
  { const GL = ["#aeb2d4", "#c8cce2", "#e4e6f0", "#f8f8fa", "#fffefa"], CK = ["#4e2812", "#7a4220", "#a2662c", "#c48a42", "#e0aa5c", "#f0c47a"];
    const ramp = (A, v) => A[Math.max(0, Math.min(A.length - 1, Math.round(v * (A.length - 1))))];
    let body = "";
    CAKE.quads.forEach(q => {
      const lit = cl01(.5 + q.l * .62 + (rc() - .5) * .06);
      let col;
      if (q.t > q.c) { col = ramp(GL, lit); if (q.t < q.c + .035) col = mix(col, "#8e8aa8", .22); }
      else { col = ramp(CK, lit * .9 + (q.t < .12 ? -.18 : 0) + (rc() - .5) * .08); }
      body += `<path d="${poly(q.pts)}" fill="${tc(col)}" stroke="${tc(col)}" stroke-width=".5"/>`; });
    s += `<g>${body}</g>`;
    /* gloss streaks along the glaze shoulders and crumb speckle on the bare cake */
    for (let i = 0; i < 26; i++) { const a = -1.2 + rc() * 1.4, t = .9 + rc() * .08, a1 = a + .05, p = CAKE.Pn(a, t), q2 = CAKE.Pn(a1, t - .03), P1 = PX(p[0], p[2], p[1]), P2 = PX(q2[0], q2[2], q2[1]);
      if (t > CAKE.cut(a) + .02) s += `<path d="M${F(P1[0])},${F(P1[1])} L${F(P2[0])},${F(P2[1])}" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity="${NIGHT ? .3 : .6}"/>`; }
    for (let i = 0; i < 260; i++) { const a = -Math.PI / 2 + rc() * Math.PI, t = .04 + rc() * .8; if (t > CAKE.cut(a)) continue; const p = CAKE.Pn(a, t), P = PX(p[0], p[2], p[1]);
      s += `<circle cx="${F(P[0])}" cy="${F(P[1])}" r="${F(.6 + rc() * 1.1)}" fill="${tc(rc() < .5 ? "#fbe2a8" : "#6a3818")}" opacity=".5"/>`; }
    /* a few cranberry flecks studded in the cake (cut cranberries in the batter) */
    for (let i = 0; i < 20; i++) { const a = -1.3 + rc() * 2.6, t = .1 + rc() * .55; if (t > CAKE.cut(a)) continue; const p = CAKE.Pn(a, t), P = PX(p[0], p[2], p[1]);
      s += `<ellipse cx="${F(P[0])}" cy="${F(P[1])}" rx="${F(2.2 + rc() * 1.8)}" ry="${F(1.6 + rc() * 1.2)}" fill="${tc("#a41828")}" opacity=".85"/>`; }
    /* powdered-sugar dust on the crown, and sugared cranberries and rosemary on top */
    const topPt = a => { const p = CAKE.Pn(a, 1), P = PX(p[0], p[2], p[1]); return P; };
    const berry = (x, y, R) => `<ellipse cx="${F(x + R * .5)}" cy="${F(y + R * .35)}" rx="${F(R)}" ry="${F(R * .3)}" fill="${SHADOW}" opacity=".25"/><circle cx="${F(x)}" cy="${F(y)}" r="${F(R)}" fill="${tc("#a81a2c")}"/><circle cx="${F(x + R * .22)}" cy="${F(y + R * .26)}" r="${F(R * .74)}" fill="${tc("#7c1020")}" opacity=".55"/><circle cx="${F(x - R * .3)}" cy="${F(y - R * .3)}" r="${F(R * .34)}" fill="${tc("#ff8a8a")}" opacity=".8"/>` +
      Array.from({ length: 9 }, () => { const a = rc() * 6.28, u = Math.sqrt(rc()) * R * .85; return `<circle cx="${F(x + Math.cos(a) * u)}" cy="${F(y + Math.sin(a) * u)}" r=".9" fill="#fff" opacity=".8"/>`; }).join("");
    const sprig = (x, y, ang, len) => { let d = `<path d="M${F(x)},${F(y)} l${F(Math.cos(ang) * len)},${F(Math.sin(ang) * len)}" stroke="${tc("#4a5a34")}" stroke-width="2.2" stroke-linecap="round"/>`;
      for (let i = 0; i < 26; i++) { const t = .1 + i / 26 * .9, bx = x + Math.cos(ang) * len * t, by = y + Math.sin(ang) * len * t, side = i % 2 ? 1 : -1, na = ang + side * (.9 + rc() * .3), nl = 8 + rc() * 7 * (1 - t * .5);
        d += `<path d="M${F(bx)},${F(by)} l${F(Math.cos(na) * nl)},${F(Math.sin(na) * nl)}" stroke="${tc(rc() < .5 ? "#3c5a30" : "#6a8a48")}" stroke-width="1.6" stroke-linecap="round"/>`; }
      return d; };
    s += sprig(topPt(-.5)[0], topPt(-.5)[1] + 3, -2.4, 62) + sprig(topPt(.55)[0], topPt(.55)[1] + 3, -.7, 66) + sprig(topPt(0)[0], topPt(0)[1] + 2, -1.45, 54);
    [-1.05, -.8, -.55, -.3, -.08, .15, .38, .62, .86, 1.06].forEach((a, i) => { const [x, y] = topPt(a); s += berry(x + (rc() - .5) * 6, y - 5 - (i % 3) * 3, 13 + (rc() * 3) | 0); });
    [[-.6, 20], [-.12, 22], [.45, 21]].forEach(([a, R]) => { const [x, y] = topPt(a); s += berry(x, y - 22, 11); });
    for (let i = 0; i < 110; i++) { const a = -1.15 + rc() * 2.3, [x, y] = topPt(a); s += `<circle cx="${F(x + (rc() - .5) * 20)}" cy="${F(y - rc() * 12)}" r="${F(.7 + rc() * 1.2)}" fill="#fff" opacity="${F(.5 + rc() * .4)}"/>`; }
  }

  /* ---------- table things, far to near ---------- */
  const candle = (x, z) => { const [px, py] = PX(x, z), k = FL / z, bw = .034 * k, cw = .012 * k; let d = contactShadow(x, z, .05);
    d += `<path d="M${F(px - bw)},${F(py)} L${F(px + bw)},${F(py)} L${F(px + bw * .5)},${F(py - .012 * k)} L${F(px + .008 * k)},${F(py - .04 * k)} L${F(px + .014 * k)},${F(py - .056 * k)} L${F(px - .014 * k)},${F(py - .056 * k)} L${F(px - .008 * k)},${F(py - .04 * k)} L${F(px - bw * .5)},${F(py - .012 * k)}Z" fill="url(#bcBrass)"/>`;
    d += `<rect x="${F(px - bw * 1.1)}" y="${F(py - .058 * k)}" width="${F(bw * 2.2)}" height="3" rx="1.4" fill="${tc("#e0b850")}"/><rect x="${F(px - cw)}" y="${F(py - .21 * k)}" width="${F(cw * 2)}" height="${F(.154 * k)}" fill="${tc("#f8f0dc")}"/><rect x="${F(px + cw * .25)}" y="${F(py - .21 * k)}" width="${F(cw * .75)}" height="${F(.154 * k)}" fill="${tc("#c8bca0")}" opacity=".6"/>`;
    const fy = py - .222 * k;
    if (NIGHT) d += `<circle cx="${F(px)}" cy="${F(fy - 6)}" r="${F(.16 * k)}" fill="url(#bcWarm)" style="mix-blend-mode:screen"/><circle cx="${F(px)}" cy="${F(fy - 6)}" r="38" fill="url(#bcGlow)" opacity=".7"/><path d="M${F(px)},${F(fy - 24)} Q${F(px + 6)},${F(fy - 8)} ${F(px)},${F(fy + 2)} Q${F(px - 6)},${F(fy - 8)} ${F(px)},${F(fy - 24)}Z" fill="#ffe08a"/><path d="M${F(px)},${F(fy - 14)} Q${F(px + 2.6)},${F(fy - 6)} ${F(px)},${F(fy)} Q${F(px - 2.6)},${F(fy - 6)} ${F(px)},${F(fy - 14)}Z" fill="#fff8d8"/>`;
    else d += `<path d="M${F(px - 1.2)},${F(fy + 2)} L${F(px + 1.2)},${F(fy + 2)} L${F(px)},${F(fy - 5)}Z" fill="${tc("#3a3028")}"/>`;
    return d; };
  const mug = (x, z) => { const [px, py] = PX(x, z), k = FL / z, R = .042 * k, hh = .092 * k; let d = contactShadow(x, z, .05);
    d += `<path d="M${F(px - R)},${F(py - hh)} L${F(px - R * .9)},${F(py - 4)} Q${F(px)},${F(py + 5)} ${F(px + R * .9)},${F(py - 4)} L${F(px + R)},${F(py - hh)}Z" fill="url(#bcMug)"/>`;
    d += `<path d="M${F(px + R)},${F(py - hh * .8)} q${F(R * .9)},${F(-hh * .02)} ${F(R * .7)},${F(hh * .42)} q${F(-R * .1)},${F(hh * .22)} ${F(-R * .72)},${F(hh * .2)}" stroke="${tc("#e4e2da")}" stroke-width="${F(R * .26)}" fill="none" stroke-linecap="round"/>`;
    d += `<rect x="${F(px - R)}" y="${F(py - hh * .56)}" width="${F(R * 2)}" height="${F(hh * .12)}" fill="${tc("#b8202e")}"/><ellipse cx="${F(px)}" cy="${F(py - hh)}" rx="${F(R)}" ry="5" fill="${tc("#e4e2da")}"/><ellipse cx="${F(px)}" cy="${F(py - hh + 1)}" rx="${F(R * .86)}" ry="4" fill="${tc("#5a3220")}"/>`;
    for (let i = 0; i < 4; i++) d += `<ellipse cx="${F(px + (i - 1.5) * R * .36)}" cy="${F(py - hh + .6)}" rx="${F(R * .2)}" ry="2.8" fill="${tc("#fbf6ec")}"/>`;
    return d; };
  const slice = (x, z) => { const [px, py] = PX(x, z), k = FL / z, wd = .13 * k; let d = contactShadow(x, z, .12, .34);
    d += `<ellipse cx="${F(px)}" cy="${F(py - 2)}" rx="${F(wd * .86)}" ry="${F(Math.max(5, wd * .05))}" fill="${tc("#e6e4dc")}"/><ellipse cx="${F(px)}" cy="${F(py - 4)}" rx="${F(wd * .86)}" ry="${F(Math.max(4.4, wd * .045))}" fill="${tc("#fbfaf4")}"/>`;
    const x0 = px - wd * .46, x1 = px + wd * .5, yb = py - 6, hh = .09 * k * .82, xt0 = x0 + wd * .1, xt1 = x1 - wd * .06;
    d += `<path d="M${F(x0)},${F(yb)} L${F(x1)},${F(yb)} L${F(xt1)},${F(yb - hh)} L${F(xt0)},${F(yb - hh)}Z" fill="${tc("#f2c878")}"/>`;
    for (let i = 0; i < 90; i++) { const u = rc(), v = rc(), xx = x0 + (xt0 - x0) * v + (x1 - x0 + (xt1 - x1 - xt0 + x0) * v) * u, yy = yb - hh * v; d += `<circle cx="${F(xx)}" cy="${F(yy)}" r="${F(.7 + rc() * 1.2)}" fill="${tc(rc() < .55 ? "#d8a24e" : "#fbe6b0")}" opacity=".7"/>`; }
    for (let i = 0; i < 9; i++) { const u = .1 + rc() * .8, v = .1 + rc() * .8, xx = x0 + (xt0 - x0) * v + (x1 - x0 + (xt1 - x1 - xt0 + x0) * v) * u, yy = yb - hh * v; d += `<ellipse cx="${F(xx)}" cy="${F(yy)}" rx="${F(3 + rc() * 2)}" ry="${F(2.4 + rc())}" fill="${tc("#a81a2c")}"/>`; }
    d += `<path d="M${F(xt0)},${F(yb - hh)} L${F(xt1)},${F(yb - hh)} L${F(xt1 + wd * .06)},${F(yb - hh - 6)} L${F(xt0 + wd * .04)},${F(yb - hh - 7)}Z" fill="${tc("#f8f8fa")}"/><path d="M${F(xt0 + wd * .04)},${F(yb - hh - 7)} L${F(xt1 + wd * .06)},${F(yb - hh - 6)}" stroke="${tc("#c8cce2")}" stroke-width="2"/>`;
    d += `<path d="M${F(xt0)},${F(yb - hh)} L${F(xt0 + wd * .03)},${F(yb - hh + 11)} l5,0 l1,-9 l6,1 l.6,13 l5,0 l1,-10 L${F(xt1)},${F(yb - hh)}Z" fill="${tc("#f8f8fa")}"/>`;
    const fk = x1 + wd * .22; d += `<path d="M${F(fk - 30)},${F(py - 2)} L${F(fk + 30)},${F(py - 6)}" stroke="${tc("#c8c8d0")}" stroke-width="3.4" stroke-linecap="round"/><path d="M${F(fk + 30)},${F(py - 6)} l12,-1 m-12,1 l11,3 m-11,-3 l12,-4" stroke="${tc("#c8c8d0")}" stroke-width="2" stroke-linecap="round"/>`;
    return d; };
  const cranberries = (pts) => pts.map(([x, z, rot]) => { const [px, py] = PX(x, z), k = FL / z, R = .0105 * k; return `<ellipse cx="${F(px + R * .6)}" cy="${F(py)}" rx="${F(R)}" ry="2" fill="${SHADOW}" opacity=".3"/><ellipse cx="${F(px)}" cy="${F(py - R * .9)}" rx="${F(R)}" ry="${F(R * .96)}" fill="${tc("#a81a2c")}"/><circle cx="${F(px - R * .3)}" cy="${F(py - R * 1.25)}" r="${F(R * .3)}" fill="${tc("#ff9090")}"/>`; void rot; }).join("");
  s += candle(-.8, 1.52) + candle(.84, 1.58);
  s += mug(-.62, 1.5);
  s += slice(.5, 1.42);
  s += cranberries([[-.26, 1.22], [-.31, 1.18], [-.22, 1.15], [.36, 1.2], [.42, 1.12], [-.12, 1.02], [.2, 1.06], [-.4, 1.3]]);
  { const [px, py] = PX(-.34, 1.06), k = FL / 1.06; s += `<path d="M${F(px)},${F(py - 3)} l${F(.07 * k)},${F(-.006 * k)}" stroke="${tc("#4a5a34")}" stroke-width="2.4" stroke-linecap="round"/>`;
    for (let i = 0; i < 11; i++) { const t = (i + 1) / 12, bx = px + .07 * k * t, side = i % 2 ? 1 : -1; s += `<path d="M${F(bx)},${F(py - 3 - t * 3)} l${F(5 + rc() * 4)},${F(side * (5 + rc() * 4))}" stroke="${tc("#3c5a30")}" stroke-width="1.6" stroke-linecap="round"/>`; } }

  /* candle and bulb light at night: warm pools over the table and the cake, none in the text corners */
  if (NIGHT) {
    s += `<ellipse cx="1262" cy="500" rx="760" ry="170" fill="url(#bcWarm)" opacity=".8" style="mix-blend-mode:screen"/>`;
    s += `<ellipse cx="1262" cy="360" rx="300" ry="170" fill="url(#bcWarm)" opacity=".45" style="mix-blend-mode:screen"/>`;
  }

  /* ---------------- finish ---------------- */
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#bcLight)" style="mix-blend-mode:soft-light" opacity=".7"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#bcPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
