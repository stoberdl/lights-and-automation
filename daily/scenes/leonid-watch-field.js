/* Leonid Watch Field: a frosted hayfield on a rise, late November, set up for a meteor night.
   A small weathered observatory shed with a pitched roof and a lit window stands right of
   centre, a white Dobsonian telescope on a stone pier beside it, a split-rail fence
   zig-zagging away to the right, and a hedgerow of firs across the next field, with
   two blue ridges beyond. Frost lies on the grass; opts.snow: true lays snow instead.
   All land and objects are placed in metres with world3d(); the eye is 1.7 m above the ground.
   opts.time === "night": a deep clear sky, the Milky Way, the Leonid radiant in the sickle
   of Leo rising low in the east with meteors streaking away from it (opts.leonids === false
   turns them off), a red work lamp in the shed window and a warm pool on the grass.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function leonidWatchFieldArt(opts = {}) {
  const NIGHT = opts.time === "night", SNOW = opts.snow === true, LEO = opts.leonids !== false;
  const seed = opts.seed || 8821;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 410, EYE = 1.7, FL = 2050;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .4), "#0a1436", .6) : c;
  const HZ = NIGHT ? "#16285a" : "#ead6d0", RIM = NIGHT ? "#b8c8f0" : "#ffe2c8", LAMP = "#ff9a58", SHADE = NIGHT ? "#050a1c" : "#6a78a8";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .8 + rr() * .35; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#01031a"/><stop offset=".5" stop-color="#08183f"/><stop offset=".86" stop-color="#1a3066"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#5a86c2"/><stop offset=".42" stop-color="#9dbfe0"/><stop offset=".8" stop-color="#f0d8d4"/><stop offset="1" stop-color="#fbd4b8"/>`;
  const LX = 2650, LY = 360;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0d0" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd6b8" stop-opacity=".45"/><stop offset=".6" stop-color="#ffcab8" stop-opacity=".12"/><stop offset="1" stop-color="#ffcab8" stop-opacity="0"/>`;
  let s = `<defs id="lwDefs">
    <linearGradient id="lwSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="lwLight" cx="${LX}" cy="${LY}" r="1700" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="lwMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="lwGlow"><stop offset="0" stop-color="#ffb070" stop-opacity=".95"/><stop offset=".35" stop-color="${LAMP}" stop-opacity=".3"/><stop offset="1" stop-color="${LAMP}" stop-opacity="0"/></radialGradient>
    <radialGradient id="lwPool"><stop offset="0" stop-color="#ff9a58" stop-opacity=".5"/><stop offset=".55" stop-color="#ff8c48" stop-opacity=".14"/><stop offset="1" stop-color="#ff8c48" stop-opacity="0"/></radialGradient>
    <radialGradient id="lwRad"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".35"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient>
    <filter id="lwCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="lwPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="lwSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="lwWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="lwPuff" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="15" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="lwLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#lwSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 1300; i++) { const x = rs() * W, y = Math.pow(rs(), 1.25) * 400, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.7 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 440)))}"/>`; }
    // Milky Way: a broad soft band arching over, with star clots
    s += `<g filter="url(#lwSoft)" opacity=".34">`;
    for (let i = 0; i < 34; i++) { const t = i / 33, x = -100 + t * 1500, y = 400 - t * 360 + Math.sin(t * 5) * 20;
      s += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(130 + rs() * 80)}" ry="${F(34 + rs() * 24)}" transform="rotate(-14 ${F(x)} ${F(y)})" fill="#6c80bc" opacity="${F(.2 + rs() * .18)}"/>`; }
    s += `</g>`;
    for (let i = 0; i < 260; i++) { const t = rs(), x = -60 + t * 1500 + (rs() - .5) * 150, y = 400 - t * 360 + Math.sin(t * 5) * 20 + (rs() - .5) * 90;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(.4 + rs() * .5)}" fill="#dfe6ff" opacity="${F(.3 + rs() * .4)}"/>`; }
    // sickle of Leo low in the east, the radiant at its head
    const RX = 1180, RY = 255;
    s += `<circle cx="${RX}" cy="${RY}" r="120" fill="url(#lwRad)"/>`;
    const SK = [[0, 0, 3.4], [-14, -52, 2.4], [-20, -92, 2.2], [14, -120, 2.6], [58, -126, 2.2], [92, -100, 2.0], [-34, 54, 2.6]];
    s += `<path d="M${RX},${RY} L${RX - 14},${RY - 52} L${RX - 20},${RY - 92} L${RX + 14},${RY - 120} L${RX + 58},${RY - 126} L${RX + 92},${RY - 100}" stroke="#8aa0d8" stroke-width=".8" fill="none" opacity=".28"/>`;
    SK.forEach(([dx, dy, q], i) => { s += `<circle cx="${RX + dx}" cy="${RY + dy}" r="${q * 3.4}" fill="url(#lwRad)"/><circle cx="${RX + dx}" cy="${RY + dy}" r="${q}" fill="${i === 0 ? "#fff2d8" : "#f4f6ff"}"/>`; });
    if (LEO) [[-110, 20, 190], [150, -70, 150], [-60, -150, 130], [260, 60, 120], [20, 150, 140], [-250, -30, 110]].forEach(([dx, dy, L], k) => {
      const a = Math.atan2(dy, dx), x0 = RX + dx, y0 = RY + dy, x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L;
      if (y0 < 50 && x0 > 1500) return; if (x0 < 880 && y0 < 270) return;
      s += `<path d="M${F(x0)},${F(y0)} L${F(x1)},${F(y1)}" stroke="#eaf2ff" stroke-width="${F(1.3 + k % 2 * .6)}" stroke-linecap="round" opacity=".75"/><path d="M${F(x1 - Math.cos(a) * L * .4)},${F(y1 - Math.sin(a) * L * .4)} L${F(x1)},${F(y1)}" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".92"/>`; });
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#lwLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#lwSoft)">`;
    for (let k = 0; k < 6; k++) { const a = Math.PI + .12 - k * .06, L = 2300;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin cold cirrus ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#lwCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .02 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .018)}" fill="#14204a" opacity=".4"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .028)}" fill="#cfc0d4" opacity=".7"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .4)}" fill="#eadce0" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .38)}" fill="#fcf4f0" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#fff2e2"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .68}">` + cloud(520, 120, 440, "drift1") + cloud(1250, 70, 220, "drift2") + cloud(1950, 200, 380, "drift3") + cloud(2400, 90, 260, "drift1") + cloud(180, 250, 220, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const LIGHTV = NIGHT ? [-.3, .8, -.2] : [.7, .3, -.5];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: .00022,
    shadow: SHADE, rim: RIM, shade: .55, hi: .08, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const G0 = .5;
  const ground = (x, z) => G0 + 1.4 * sm((z - 300) / 500) - .9 * N1(x / 70, z / 70) * sm((z - 60) / 200) + .35 * N2(x / 12, z / 12) * sm((z - 20) / 80)
    - 1.2 * Math.exp(-Math.pow((x - 60 - z * .06) / 120, 2)) * sm((z - 120) / 160);

  /* ---------- firs ---------- */
  const G = ["#0e2420", "#16382f", "#1f4a3c", "#2b5e4a", "#3c7660", "#4e8c74"];
  const fir = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog));
    const n = hp > 300 ? 13 : hp > 150 ? 11 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    const SN = SNOW ? [C("#f8faff"), C("#e2eaf8"), C("#b6c6e4"), C("#8fa4cc")] : [C("#cfe0d8"), C("#a8c0b4"), C("#6e9486"), C("#4a7060")];
    let g = `<ellipse cx="${F(px - hp * .42)}" cy="${F(py + hp * .01)}" rx="${F(hp * .46)}" ry="${F(Math.max(1, hp * .026))}" fill="${NIGHT ? "#02061a" : "#5a6a98"}" opacity=".3"/>`;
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
      if (SNOW) {
        const sR = [apx + wd * .62, y0 + th * .6], sL = [apx - wd * .62, y0 + th * .6];
        g += `<path d="M${F(apx)},${F(y0)} L${F(sR[0])},${F(sR[1])} L${F(apx + wd * .3)},${F(y0 + th * .5)} L${F(apx + wd * .1)},${F(y0 + th * .62)} L${F(apx - wd * .22)},${F(y0 + th * .5)} L${F(apx - wd * .36)},${F(y0 + th * .6)} L${F(sL[0])},${F(sL[1])}Z" fill="${SN[2]}"/>`;
        g += `<path d="M${F(apx)},${F(y0)} L${F(sR[0])},${F(sR[1])} L${F(apx + wd * .36)},${F(y0 + th * .6)} L${F(apx + wd * .22)},${F(y0 + th * .5)} L${F(apx)},${F(y0 + th * .34)}Z" fill="${SN[0]}"/>`;
        if (hp > 70) for (let q = 0; q < 3; q++) { const u = (q - 1) * .55 + (rr() - .5) * .2, bx = apx + wd * u * .9, by = y1 - th * .12 + (rr() - .5) * th * .06;
          g += `<path d="${blobP(bx, by, wd * (.16 + rr() * .1), th * .075, 6, rr)}" fill="${u > 0 ? SN[0] : SN[1]}"/>`; }
      } else if (hp > 70) for (let q = 0; q < 3; q++) { const u = (q - 1) * .55 + (rr() - .5) * .2, bx = apx + wd * u * .9, by = y1 - th * .14 + (rr() - .5) * th * .06; // a dusting of frost on the tips
        g += `<path d="${blobP(bx, by, wd * (.12 + rr() * .08), th * .04, 6, rr)}" fill="${SN[0]}" opacity=".55"/>`; }
      if (hp > 150) for (let q = 0; q < 10; q++) { const u = rr() * 2 - 1, v = .25 + rr() * .6, bx = apx + u * wd * v * .85, by = y0 + th * v * .95;
        g += `<path d="M${F(bx)},${F(by)} l${F((u < 0 ? -1 : 1) * wd * .1)},${F(th * .09)}" stroke="${C(u > 0 ? G[5] : G[2])}" stroke-width="${F(Math.max(.6, hp * .0035))}" stroke-linecap="round"/>`; }
    }
    return `<g filter="url(#lwLeafy)">${g}</g>`; };

  /* ---------- two blue ridges ---------- */
  [[8200, 520, "r2", 9400, "#4a5f7e"], [5200, 360, "r1", 6600, "#3c5470"]].forEach(([zc, hh, tag, zz, forest], q) => {
    const rP = rng(5100 + q * 77), PK = [];
    for (let x = -16000; x < 16000; x += 1500 * (.6 + rP() * .7)) PK.push({ x, z: zc + (rP() - .5) * 700, h: hh * (.55 + rP() * .8), rx: 1700 * (.8 + rP() * .7), rz: 1500 });
    const MF = mountainField({ seed: 5100 + q * 77, scale: 2500, oct: 6, warp: .3, peaks: PK });
    const colR = mountainColor({ seed: 41 + q, snow: SNOW ? 120 : 99999, tree: 800, forest, rock: "#8a90a0", rock2: "#606878", snowC: "#f4f8fc", gold: "#9a8a62", goldK: .3 });
    w.raster({ tag, z0: zc - 2200, z1: zz + 2600, step: .0012, minStep: 1, scale: .75, top: 100, bottom: WY + 8, h: (x, z) => MF(x, z) * .8,
      col: colR, tone: rgbTone(T), fog: HZ, fogK: .00014 + q * .00004, amb: NIGHT ? .56 : .5, light: LIGHTV }); });

  /* ---------- the field and the next field ---------- */
  const fieldCol = (x, y, z) => {
    const n = N3(x / 24, z / 24) * .5 + N2(x / 5, z / 5) * .3 + N1(x / 1.3, z / 1.3) * .12;
    if (SNOW) return mix(mix("#fdfeff", "#c8d4ee", sm(.5 - n * .9) * .3), "#eef0f8", Math.abs(N1(x / 2, z / 2)) * .12);
    const hay = mix("#9a8450", "#b49a5c", sm(n + .5)), frost = mix(hay, "#dfe6e0", .28 + .22 * sm(N2(x / 8, z / 8) + .2));
    return mix(frost, "#7a8458", sm(-n * 1.4) * .4); };
  w.terrain({ x0: z => -z * .98 - 2, x1: z => z * .98 + 2, z0: 1.6, z1: 1500, nx: 150, nz: 120, shade: .3, h: ground, col: fieldCol });

  /* grass tufts and frosted stems near the camera */
  { const rT = rng(seed + 61);
    for (let i = 0; i < 1400; i++) { const z = 3 + Math.pow(rT(), 1.5) * 90, x = (rT() * 2 - 1) * z * .85, y = ground(x, z), c1 = SNOW ? "#f4f8ff" : mix("#8a7440", "#cfc08a", rT()), c2 = SNOW ? "#9fb6d8" : "#5c5a34", hgt = .06 + rT() * .13;
      w.sprite({ x, z, y, bias: -1, fn: (px, py, k) => { let g = ""; const n = 3 + Math.floor(rT() * 3);
        for (let j = 0; j < n; j++) { const dx = (j - n / 2) * k * .05, lean = (rT() - .5) * k * .1;
          g += `<path d="M${F(px + dx)},${F(py)} Q${F(px + dx + lean * .4)},${F(py - hgt * k * .6)} ${F(px + dx + lean)},${F(py - hgt * k)}" stroke="${T(j % 2 ? c1 : c2)}" stroke-width="${F(Math.max(.6, k * .02))}" stroke-linecap="round" fill="none"/>`; }
        return g; } }); } }

  /* ---------- the observatory shed, telescope pier, fence ---------- */
  const SX = 6, SZ = 25, SYAW = -16, SGY = ground(SX, SZ);
  w.box({ x: SX, z: SZ, y: SGY - .05, yaw: SYAW, w: 6.4, d: 5.4, h: .12, c: "#8a8478", top: SNOW ? "#e4ecf6" : "#9a9488", bias: 3 });
  w.house({ x: SX, z: SZ, y: SGY + .06, yaw: SYAW, w: 3.2, d: 2.6, h: 2.2, rh: .9, gable: true, wall: "#6a4e3a", roof: SNOW ? "#e2eaf4" : "#4a5460", trim: "#e8e0cc", rng: rl, door: true, shingle: true, fy: -.1, ao: false, winGap: 1.2 });
  const FS = w.frame({ x: SX, z: SZ, y: SGY + .06, yaw: SYAW }).P;
  w.box({ x: FS([-.5, 0, -1.33])[0], z: FS([-.5, 0, -1.33])[2], y: SGY + 1.0, yaw: SYAW, w: .8, d: .06, h: .7, c: NIGHT ? "#ffc070" : "#2a3a4c", top: "#e8e0cc", bias: -3 });
  { const q = FS([.7, 2.2 + .6, .2]); w.cyl({ x: q[0], z: q[2], y: q[1], r0: .1, r1: .1, h: .9, n: 8, c: "#2a2824", top: "#3a3a3a", bias: -3 }); }
  const SMOKE = FS([.7, 2.2 + .6 + 1.0, .2]), WIN = FS([-.5, 1.35, -1.4]), PADF = FS([0, 0, -2.4]);
  { const PX = SX - 9, PZ = SZ - 4, PY = ground(PX, PZ);
    w.cyl({ x: PX, z: PZ, y: PY, r0: .5, r1: .38, h: .7, n: 10, c: "#8a8478", top: "#a8a296", bias: -2 });
    w.box({ x: PX, z: PZ, y: PY + .7, yaw: 20, w: .95, d: .95, h: .5, c: "#3a3a42", top: "#4a4a52", bias: -3 });
    w.add([{ P: [[PX - .15, PY + 1.25, PZ + .1], [PX + .75, PY + 2.55, PZ + .5]], c: "#f2f2f4", ln: .3, min: 3 },
      { P: [[PX + .5, PY + 2.2, PZ + .4], [PX + .78, PY + 2.58, PZ + .52]], c: "#d8dadf", ln: .34, min: 3 },
      { P: [[PX + .1, PY + 1.65, PZ - .05], [PX + .34, PY + 1.98, PZ + .02]], c: "#5a5a64", ln: .1, min: 1.5 }], { bias: -4 }); }
  // split-rail fence receding on the right
  { const pts = []; for (let i = 0; i < 17; i++) pts.push([12 + i * 2.3 + Math.sin(i * .9) * .9, 13 + i * 6.2]);
    pts.forEach(([x, z], i) => { const y = ground(x, z), fa = [{ P: [[x, y - .05, z], [x, y + 1.15, z]], c: "#6a5a48", ln: .13, min: 1.2 }];
      if (i < pts.length - 1) { const [x2, z2] = pts[i + 1], y2 = ground(x2, z2);
        [.45, .85].forEach(hh => fa.push({ P: [[x, y + hh, z], [x2, y2 + hh, z2]], c: "#7a6a56", ln: .08, min: 1 }));
        if (SNOW) [.45, .85].forEach(hh => fa.push({ P: [[x, y + hh + .06, z], [x2, y2 + hh + .06, z2]], c: "#f4f8ff", ln: .06, min: .8 })); }
      w.add(fa, { bias: -2 }); }); }

  /* ---------- hedgerow of firs across the next field, farm buildings ---------- */
  const treeAt = (x, z, h) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, fn: (px, py, k, fog) => fir(px, py, Math.min(h * k, py - 225), fog, rr) }); };
  for (let i = 0; i < 520; i++) { const z = 260 + Math.pow(r(), .9) * 700, x = (r() - .5) * 2.8 * z, u = sx(x, z);
    if (u < -60 || u > W + 60) continue;
    const hedge = Math.abs(((z * .5 + x * .4) % 320) - 160) < 38, wood = N2(x / 150, z / 150) > .1;
    if (!hedge && !wood) continue;
    treeAt(x, z, (11 + r() * 9) * (.8 + .2 * sm((z - 300) / 300))); }
  [[-60, 150, 13], [-48, 130, 12], [70, 190, 14]].forEach(([x, z, h]) => treeAt(x, z, h));
  [[-70, 330, 20, 8, 6, 4.2, 2.2, "#b8b0a0", "#5a4a44"], [95, 420, -30, 10, 7, 5, 2.8, "#a83a30", "#4a4a52"], [-150, 520, 10, 9, 6, 4.4, 2.4, "#d8d2c4", "#4a4448"]].forEach(([x, z, yaw, hw, hd, hh, rh, wall, roof]) => {
    w.house({ x, z, y: ground(x, z) + .05, yaw, w: hw, d: hd, h: hh, rh, gable: true, wall, roof: SNOW ? "#e2eaf4" : roof, trim: "#efe8d8", rng: rl, door: true, shingle: false, fy: -.1, ao: false, winGap: 2.2 }); });

  /* ---------- night: the shed's lamp ---------- */
  if (NIGHT) {
    w.sprite({ x: WIN[0], z: WIN[2] - .1, y: WIN[1], bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.4)}" fill="url(#lwGlow)" opacity=".75"/>` });
    w.sprite({ x: PADF[0], z: PADF[2], y: SGY + .06, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 6.5)}" ry="${F(Math.max(2, k * .8))}" fill="url(#lwPool)"/>` });
  }

  /* ---------- frost glitter ---------- */
  { let sp = "";
    for (let i = 0; i < 340; i++) { const z = 6 + Math.pow(rg(), 1.5) * 110, x = (rg() * 2 - 1) * z * .8, p = w.proj([x, ground(x, z) + .03, z]);
      if (p[1] < WY + 4 || p[1] > 715) continue;
      sp += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(.6 + rg() * 1.0)}" fill="${NIGHT ? "#d8e4ff" : "#ffffff"}" opacity="${F(.3 + rg() * .5)}"/>`; }
    w.sprite({ x: 0, z: 4, y: 0, bias: -20, fn: () => `<g class="sparkle">${sp}</g>` }); }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#lwWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#lwMist)" opacity="${NIGHT ? op * .55 : op}"/></g>`;
  s += w.draw({ where: o => o.tag === "r2" });
  s += mist(330, WY + 6, .55);
  s += w.draw({ where: o => o.tag === "r1" });
  s += mist(350, WY + 6, .5);
  s += w.draw({ where: o => !o.raster });
  const puff = (top, dx, op) => { let g = `<g class="smoke" filter="url(#lwPuff)" opacity="${NIGHT ? op * .45 : op}">`;
    for (let i = 0; i < 12; i++) { const t = i / 11;
      g += `<ellipse cx="${F(top[0] + t * t * dx + Math.sin(i * 1.3) * 4)}" cy="${F(top[1] - t * 90)}" rx="${F(3 + t * 18)}" ry="${F(3 + t * 11)}" fill="${NIGHT ? "#8088a8" : "#f4f2ee"}" opacity="${F(.72 - t * .58)}"/>`; }
    return g + `</g>`; };
  s += puff(w.proj(SMOKE), -36, .5);
  if (NIGHT) s += `<defs><linearGradient id="lwDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".4"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#lwDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#lwPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
