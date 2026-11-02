/* Vineyard Harvest Table: a Thanksgiving pool scene, and the Nov 3, 2026 "77 and sunny" day.
   A long plank table laid outdoors down the grass aisle of a Virginia vineyard, seen from
   just above the tabletop at the head of the table: a roast turkey on an ironstone platter,
   a lattice pie on a glass stand, rolls, grapes, cider, wine, brass candlesticks, a pile of
   pumpkins and a garland down a burlap runner. Ladder-back chairs wait along both sides
   (no one has sat down yet). Vine rows in late gold run away to a bronze oak, then a
   patchwork of vineyards, woods and white farms climbs to the blue Blue Ridge.
   opts.time === "night": moonless, stars, candles and hurricane lamps lit, bulb strings
   glowing over the aisle, lamplit farm windows far off.
   Land is two world3d() rasters; vines, chairs, table, posts and trees are placed in metres
   by one camera (eye 22 cm above the tabletop). Things on the table are drawn in pixels at
   their projected size. Same shape as reference/autumn-valley.js. Needs rng(), mix(),
   world3d(), noise2(), mountainField(), hexRGB() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                                   */
function vineyardHarvestTableArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 1103;
  const r = rng(seed), rs = rng(seed + 5), rv = rng(seed + 29), rt = rng(seed + 41), rf = rng(seed + 77), rh = rng(seed + 91);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const LX = -260, LY = 120, WY = 380;
  const T = c => NIGHT ? mix(mix(c, "#6a78a0", .45), "#081030", .62) : c;
  const HZ = NIGHT ? "#28325e" : "#dfe2da", RIM = NIGHT ? "#b8c8f0" : "#fff2d4", SHADE = NIGHT ? "#04060e" : "#3a3a58", LAMP = "#ffbe64";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const blobP = (cx, cy, rx, ry, n, rr = r) => {
    n = n || 7 + Math.floor(rr() * 4);
    const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rr() * .3, k = .8 + rr() * .35;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    let d = `M${F(pts[0][0])},${F(pts[0][1])}`;
    for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n];
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = mx - cx, dy = my - cy, L = Math.hypot(dx, dy) || 1, b = .45 * Math.hypot(x1 - x0, y1 - y0);
      d += ` Q${F(mx + dx / L * b)},${F(my + dy / L * b)} ${F(x1)},${F(y1)}`; }
    return d + "Z";
  };

  /* ---------------- sky: a clear, summer-warm November day, or a moonless night ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#030720"/><stop offset=".5" stop-color="#0a1236"/><stop offset=".86" stop-color="#1c2a58"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#4c8ccc"/><stop offset=".45" stop-color="#7cb0dc"/><stop offset=".78" stop-color="#b8d4e4"/><stop offset="1" stop-color="#ece6d2"/>`;
  const light = NIGHT
    ? `<stop offset="0" stop-color="#8a9ad8" stop-opacity=".06"/><stop offset="1" stop-color="#8a9ad8" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff6dc" stop-opacity=".62"/><stop offset=".16" stop-color="#fff4dc" stop-opacity=".28"/><stop offset=".45" stop-color="#ffecd0" stop-opacity=".08"/><stop offset="1" stop-color="#ffdca0" stop-opacity="0"/>`;
  let s = `<defs id="vtdefs">
    <linearGradient id="vtSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="vtLight" cx="${LX}" cy="${LY}" r="2100" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="vtHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".9"/><stop offset="1" stop-color="${HZ}" stop-opacity="0"/></linearGradient>
    <radialGradient id="vtGlow"><stop offset="0" stop-color="#fff0c0" stop-opacity=".95"/><stop offset=".25" stop-color="${LAMP}" stop-opacity=".42"/><stop offset="1" stop-color="${LAMP}" stop-opacity="0"/></radialGradient>
    <radialGradient id="vtWin"><stop offset="0" stop-color="#ffcc80" stop-opacity=".55"/><stop offset="1" stop-color="#ffcc80" stop-opacity="0"/></radialGradient>
    <radialGradient id="vtSkin" cx=".36" cy=".24" r=".8"><stop offset="0" stop-color="${NIGHT ? "#f0b868" : "#f4c67a"}"/><stop offset=".3" stop-color="${NIGHT ? "#c87e34" : "#d8923e"}"/><stop offset=".65" stop-color="${NIGHT ? "#8a4a1e" : "#a85e22"}"/><stop offset="1" stop-color="${NIGHT ? "#4a2410" : "#5e2e12"}"/></radialGradient>
    <radialGradient id="vtLeg" cx=".4" cy=".25" r=".8"><stop offset="0" stop-color="${NIGHT ? "#e4a860" : "#eeb86c"}"/><stop offset=".5" stop-color="${NIGHT ? "#a86428" : "#bc7430"}"/><stop offset="1" stop-color="${NIGHT ? "#4e2810" : "#663414"}"/></radialGradient>
    <linearGradient id="vtBottle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#16281c"/><stop offset=".22" stop-color="#3e6a48"/><stop offset=".36" stop-color="#1e3a28"/><stop offset="1" stop-color="#0a140e"/></linearGradient>
    <linearGradient id="vtBrass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6420"/><stop offset=".28" stop-color="#f4d67c"/><stop offset=".55" stop-color="#b48a30"/><stop offset="1" stop-color="#5a3e14"/></linearGradient>
    <linearGradient id="vtIron" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fbf8ee"/><stop offset=".55" stop-color="#e8e2d2"/><stop offset="1" stop-color="#a8a294"/></linearGradient>
    <filter id="vtLeafy" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="23" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="vtCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="61" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.2"/></filter>
    <filter id="vtPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="19"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .35  0 0 0 .6 0"/></filter>
    <filter id="vtSoft"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="vtBlur2"><feGaussianBlur stdDeviation="2"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#vtSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 1500; i++) { const x = rs() * W, y = Math.pow(rs(), 1.2) * 400, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.8 : F(.5 + rs() * .7)}" fill="${rs() < .18 ? "#ffe6c4" : "#e6ecff"}" opacity="${F((.28 + rs() * .62) * (1 - y / 450))}"/>`; }
    s += `<rect width="${W}" height="${H}" fill="url(#vtLight)"/>`;
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#vtLight)"/>`;
    s += `<g class="rays" opacity=".07" filter="url(#vtSoft)">`;
    for (let k = 0; k < 6; k++) { const a = .02 + k * .08, L = 2700;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .016) * L)},${F(LY + Math.sin(a - .016) * L)} L${F(LX + Math.cos(a + .016) * L)},${F(LY + Math.sin(a + .016) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: small fair-weather cumulus sinking to the horizon ---------------- */
  const heap = (x, y, wd, cls) => {
    let c = `<g class="${cls}"><g filter="url(#vtCloudy)">`;
    const n = 6 + Math.floor(rs() * 4), lobes = [];
    for (let k = 0; k < n; k++) { const t = k / (n - 1), R = wd * (.09 + rs() * .07) * (1 - Math.abs(t - .5) * .9);
      lobes.push([x + (t - .5) * wd, y - R * (.5 + rs() * .7), R]); }
    if (NIGHT) {
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.3)}" ry="${F(R * .6)}" fill="#141c44"/>`);
    } else {
      c += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(wd * .52)}" ry="${F(wd * .045)}" fill="#a8b4c8"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .12)}" cy="${F(ly + R * .22)}" rx="${F(R * 1.25)}" ry="${F(R * .75)}" fill="#c8d0dc"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .08)}" cy="${F(ly - R * .05)}" rx="${F(R * 1.1)}" ry="${F(R * .7)}" fill="#f0f0ec"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .36)}" cy="${F(ly - R * .3)}" rx="${F(R * .55)}" ry="${F(R * .36)}" fill="#fffdf4"/>`);
    }
    return c + `</g></g>`;
  };
  s += `<g opacity="${NIGHT ? .55 : .92}">`;
  [[210, 190, 260, "drift2"], [640, 148, 330, "drift1"], [1120, 118, 240, "drift3"], [1560, 158, 300, "drift2"], [2020, 112, 360, "drift1"], [2430, 196, 250, "drift3"],
   [420, 268, 180, "drift3"], [980, 262, 150, "drift2"], [1830, 262, 170, "drift3"], [2240, 276, 150, "drift2"], [120, 300, 130, "drift1"], [1400, 286, 120, "drift1"]]
    .forEach(([x, y, wd, c]) => s += heap(x, y, wd, c));
  s += `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world =================
     Metres, x right, y up, z away. The aisle lies at 30 m; the tabletop at 30.78, the eye
     at 31.0. The table runs z 2.2-6.6 down the aisle. Vine rows run to z 170; the land
     dips to a creek near z 650, then climbs a vineyard hill to z 3000, with two Blue Ridge
     ranges beyond it. Sun high on the left, a little behind the viewer. */
  const EYE = 31.0, TT = 30.78, FL = 1800;
  const LIGHT = NIGHT ? [.3, .7, -.5] : [-.7, .62, -.34];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHT, tone: T, fog: HZ, fogK: .00016, near: .3,
    shadow: SHADE, rim: RIM, shade: .5, hi: .3, night: NIGHT, lamp: "#ffb860" });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9), N4 = noise2(seed + 17);
  const sx = (x, z) => 1280 + FL * x / z, sy = (y, z) => WY + FL * (EYE - y) / z;
  const MF = mountainField({ seed: 3311, scale: 3400, oct: 3, peaks: [
    { x: -9500, z: 15000, h: 930, rx: 6200, rz: 3000 }, { x: -2600, z: 16500, h: 1020, r: 5000 }, { x: 3800, z: 15000, h: 980, r: 4200 }, { x: 11000, z: 17000, h: 1010, r: 6000 },
    { x: -5200, z: 7600, h: 380, r: 2600 }, { x: 1400, z: 8200, h: 430, r: 2500 }, { x: 7200, z: 7400, h: 360, r: 2800 } ] });
  const hG = (x, z) => {
    const dip = -17 * sm((z - 170) / 460);
    const hill = sm((z - 760) / 2100) * (150 + 44 * N1(x / 900 + 3, z / 900)) + 22 * N2(x / 420, z / 420) * sm((z - 800) / 900);
    const roll = 2.6 * N4(x / 180, z / 180) * sm((z - 120) / 300);
    return Math.max(1, 30 + .03 * N3(x / 3, z / 3) + dip + Math.max(-6, hill) + roll + MF(x, z) * sm((z - 3600) / 3600)); };

  const hash = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };
  const cellOf = (x, z) => [Math.floor((x + 40000 + 80 * N1(x / 400, z / 400)) / 230), Math.floor((z + 60 * N2(x / 400, z / 400)) / 190)];
  const isWood = (x, z) => { if (z < 620) return false; const [a, b] = cellOf(x, z); return hash(a, b) < .34 || N1(x / 700 + 9, z / 700) > .34; };

  /* ground colour: mown aisle and leaves up close; vineyard blocks, pasture, woods on the hill; blue ranges behind */
  const H3 = hexRGB, L3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
  const GRASS = H3("#6f8a3a"), GRASS2 = H3("#94a24a"), LEAF = H3("#a8682a"), LEAF2 = H3("#cc9238"), EARTH = H3("#7a5a3c");
  const VINE = H3("#c89a3a"), VINE2 = H3("#a8702e"), PAST = H3("#86984a"), STUB = H3("#c8b47a");
  const WOODA = H3("#7a5430"), WOODB = H3("#9a7040"), PINEB = H3("#2e4230"), R1 = H3("#4a6c9c"), R2 = H3("#6c8cbc");
  const col = (x, y, z, n) => {
    if (z < 180) {
      const q = Math.abs(x) - 4.5, m = ((q % 2.5) + 2.5) % 2.5, under = Math.abs(x) > 4.1 && (m < .55 || m > 1.95);
      let c = L3(GRASS, GRASS2, .5 + .7 * N2(x / 5, z / 5) + .3 * N3(x * 2, z * 2));
      c = L3(c, L3(LEAF, LEAF2, .5 + .5 * N4(x * 3, z * 3)), sm(.2 + .9 * N1(x / 3, z / 3) + .4 * N3(x * 2.3, z * 2.3)) * .75);
      if (under) c = L3(c, EARTH, .7);
      return c.map(v => v * (.9 + .16 * N3(x * 4, z * 2))); }
    if (z > 5400) { const k = N1(x / 900, z / 900) * .5 + .5; return L3(z > 11000 ? R2 : R1, PINEB, k * .18).map(v => v * (.94 + .1 * N4(x / 200, z / 200))); }
    if (isWood(x, z)) { const k = N4(x / 60, z / 60) * .5 + .5, q = hash(Math.floor(x / 60), Math.floor(z / 60));
      let c = L3(WOODA, WOODB, k); if (q > .82) c = L3(c, PINEB, .75);
      return c.map(v => v * (.78 + .4 * (N3(x / 14, z / 14) * .5 + .5))); }
    const [a, b] = cellOf(x, z), kind = hash(a + 3, b + 7);
    const ex = (x + 40000 + 80 * N1(x / 400, z / 400)) / 230, ez = (z + 60 * N2(x / 400, z / 400)) / 190, fx = ex - a, fz = ez - b;
    if (fx < .03 || fz < .04) return H3("#6a6a3a");
    if (kind < .62) { const st = .5 + .5 * Math.sin((x + (b % 2) * z * .15) * Math.PI / 9); return L3(L3(VINE, VINE2, hash(a, b + 11)), H3("#6e6a3e"), st * .55).map(v => v * (.94 + .1 * N3(x / 30, z / 30))); }
    if (kind < .86) return L3(PAST, GRASS, N3(x / 80, z / 80) * .5 + .5);
    return L3(STUB, PAST, N3(x / 50, z / 50) * .4 + .3); };
  const far = w.raster({ z0: 1000, z1: 30000, step: .0016, minStep: 2, scale: .6, top: 200, bottom: WY + 30, h: hG, col, tone: rgbTone(T), fog: HZ, fogK: .00009, amb: NIGHT ? .6 : .56, noRefl: true, key: 1e7 });
  const near = w.raster({ z0: 3, z1: 1000, step: .0013, minStep: .03, scale: .75, top: 240, bottom: H, h: hG, col, tone: rgbTone(T), fog: HZ, fogK: .00034, amb: NIGHT ? .55 : .62, noRefl: true, key: 5e6 });
  const fogC = (c, fog) => T(mix(c, HZ, fog));
  const seen = (x, z, y) => { const y0 = sy(y, z) - 1;
    for (let q = 200; q < z * .985; q += Math.max(4, q * .02)) { const xq = x * q / z; if (sy(hG(xq, q), q) < y0) return false; }
    return true; };

  /* ---------- trees: oaks holding bronze leaves, red maples gone gold, cedars ---------- */
  const BRONZE = ["#3a1e10", "#542a14", "#6e3a18", "#8a4c1e", "#a46228", "#bc7a36", "#d4984e", "#ecbc7a"];
  const AMBER = ["#4a2c10", "#6a3e12", "#8c5416", "#ae6e1c", "#cc8a26", "#e0a436", "#f0bf58", "#fad88a"];
  const CEDAR = ["#0e1a12", "#14241a", "#1c3020", "#243c28", "#2e4a30", "#3a583a", "#4a6a46", "#62805a"];
  const LDIR = NIGHT ? [.4, -.6] : [-.8, -.55];
  const crown = (x, y, hp, wide, RAMP, fog, nMax) => { const tc = fogC("#3e322c", fog), lt = fogC(NIGHT ? "#505878" : "#8a7464", fog), tw = Math.max(1, hp * .035);
    let g = "";
    if (hp > 14) { g += `<path d="M${F(x - tw)},${F(y)} L${F(x - tw * .5)},${F(y - hp * .42)} L${F(x + tw * .5)},${F(y - hp * .42)} L${F(x + tw)},${F(y)}Z" fill="${tc}"/>`; }
    else g += `<path d="M${F(x)},${F(y)} L${F(x)},${F(y - hp * .5)}" stroke="${tc}" stroke-width="${F(Math.max(.6, hp * .05))}"/>`;
    g += `<path d="${blobP(x + hp * .04, y - hp * .6, hp * .4 * wide, hp * .36, 10)}" fill="${fogC(RAMP[1], fog)}"/>`;
    const n = Math.max(6, Math.min(nMax, Math.round(hp * hp * wide * .1)));
    const ps = [];
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, q = Math.sqrt(r()), ux = Math.cos(a) * q, uy = Math.sin(a) * q;
      ps.push([ux, uy]); }
    ps.sort((a, b) => (a[0] * LDIR[0] + a[1] * LDIR[1]) - (b[0] * LDIR[0] + b[1] * LDIR[1]));
    ps.forEach(([ux, uy], i) => { const side = ux * LDIR[0] + uy * LDIR[1], R = Math.max(.9, hp * (.022 + r() * .022));
      const idx = Math.max(0, Math.min(7, Math.round(3.4 + side * 3.4 + (r() - .5) * 1.1)));
      if (r() < .1) return;           // gaps between clusters, limbs show through
      g += `<path d="${blobP(x + ux * hp * .41 * wide, y - hp * .6 + uy * hp * .37, R * 1.3, R, 6)}" fill="${fogC(RAMP[idx], fog)}"/>`; });
    return hp > 40 ? `<g filter="url(#vtLeafy)">${g}</g>` : g; };
  const cedar = (x, y, hp, fog) => { let g = `<path d="M${F(x)},${F(y)} L${F(x)},${F(y - hp * .96)}" stroke="${fogC("#3a2c24", fog)}" stroke-width="${F(Math.max(.6, hp * .03))}"/>`;
    const t = Math.max(3, Math.min(9, Math.round(hp / 5)));
    for (let i = 0; i < t; i++) { const v = i / t, ty = y - hp * (.1 + v * .84), wd = hp * .2 * (1 - v * .8) * (.85 + r() * .3);
      g += `<path d="${blobP(x + wd * .12, ty, wd, hp * .09, 7)}" fill="${fogC(CEDAR[2], fog)}"/><path d="${blobP(x - wd * .3, ty - hp * .015, wd * .55, hp * .055, 6)}" fill="${fogC(CEDAR[NIGHT ? 3 : 5], fog)}"/>`; }
    return g; };
  const plant = (x, z, hM, kind) => { const y0 = hG(x, z), u = sx(x, z); if (u < -60 || u > W + 60) return;
    if (!seen(x, z, y0 + hM * .6)) return;
    w.sprite({ x, z, y: y0 - .3, tag: "far", fn: (px, py, k, fog) => kind === "cedar" ? cedar(px, py, hM * k, fog) : crown(px, py, hM * k, .9 + (x % 1 + 1) % 1 * .3, kind === "oak" ? BRONZE : AMBER, fog, 60) }); };
  for (let i = 0; i < 9000; i++) { const z = 640 + Math.pow(r(), 1.3) * 3200, x = (r() - .5) * 1.7 * z;
    if (isWood(x, z)) { const q = r(); plant(x, z, 10 + r() * 7, q < .5 ? "oak" : q < .85 ? "maple" : "cedar"); } }
  // a tree line along the creek in the dip
  for (let i = 0; i < 1500; i++) { const z = 560 + r() * 130, x = (r() - .5) * 1.7 * z; const q = r(); plant(x, z, 9 + r() * 6, q < .4 ? "oak" : q < .85 ? "maple" : "cedar"); }

  /* ---------- farms on the hill: white house, a winery barn, cedars ---------- */
  const onGround = (x, z, wd, dp) => { const hs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => hG(x + a * wd / 2, z + b * dp / 2)); const top = Math.max(...hs);
    return { y: top, fy: Math.min(...hs) - top - .4 }; };
  const farms = [];
  for (let i = 0; i < 500 && farms.length < 9; i++) { const z = 820 + rh() * 1700, x = (rh() - .5) * 1.5 * z, u = sx(x, z);
    if (u < 60 || u > W - 60 || isWood(x, z) || isWood(x + 28, z)) continue;
    if (farms.some(([a, b]) => Math.hypot(sx(a, b) - u, (sy(hG(a, b), b) - sy(hG(x, z), z)) * 3) < 220)) continue;
    if (!seen(x, z, hG(x, z) + 6)) continue;
    farms.push([x, z]); }
  farms.forEach(([x, z]) => { const yaw = (rh() - .5) * 60;
    const hs = w.randomHouse(rh, { x, z, yaw, rng: rh, kind: "farm", tag: "far" });
    Object.assign(hs, onGround(x, z, hs.w, hs.d)); w.house(hs).tag = "far";
    const bx = x + (rh() < .5 ? -1 : 1) * (17 + rh() * 8), bz = z + 9 + rh() * 8, bw = 15 + rh() * 8, bd = 9 + rh() * 3, bg = onGround(bx, bz, bw, bd);
    w.house({ x: bx, z: bz, y: bg.y, fy: bg.fy, yaw: yaw + (rh() - .5) * 20, w: bw, d: bd, h: 5, rh: 4, wall: rh() < .5 ? "#d8c8a8" : "#e8e2d2", roof: "#5e6268", trim: "#f8f6f0", clap: false, door: .5, doorC: "#6a5440", winGap: 3.6, winTall: .7, shut: null, stone: "#8a8274", rng: rh, tag: "far" }).tag = "far";
    for (let k = 0; k < 4; k++) { const px = x + (k - 1.5) * 6 + rh() * 2, pz = z + 13 + rh() * 5; w.sprite({ x: px, z: pz, y: hG(px, pz) - .3, tag: "far", fn: (qx, qy, kk, fog) => cedar(qx, qy, (12 + (k * 3 % 5)) * kk, fog) }); }
    if (NIGHT) w.sprite({ x, z: z - 6, y: hG(x, z) + 2, tag: "far", fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(5, k * 9))}" fill="url(#vtWin)"/>` });
  });

  /* ---------- the big oak at the end of the aisle, and a maple across from it ---------- */
  const bigTree = (x, z, hM, wide, RAMP, n) => w.sprite({ x, z, y: 30, fn: (px, py, k, fog) => {
    const hp = hM * k, tc = fogC("#4a3a30", fog), lt = fogC(NIGHT ? "#505878" : "#9a826c", fog), tw = hp * .05;
    let g = `<ellipse cx="${F(px + hp * .1)}" cy="${F(py + 2)}" rx="${F(hp * .34)}" ry="${F(Math.max(2, hp * .025))}" fill="#1a1a14" opacity=".28"/>`;
    g += `<path d="M${F(px - tw * 1.3)},${F(py)} Q${F(px - tw * .5)},${F(py - hp * .2)} ${F(px - tw * .45)},${F(py - hp * .42)} L${F(px + tw * .45)},${F(py - hp * .42)} Q${F(px + tw * .5)},${F(py - hp * .2)} ${F(px + tw * 1.3)},${F(py)}Z" fill="${tc}"/>`;
    g += `<path d="M${F(px - tw * .9)},${F(py)} Q${F(px - tw * .4)},${F(py - hp * .2)} ${F(px - tw * .3)},${F(py - hp * .4)} L${F(px - tw * .05)},${F(py - hp * .4)} Q${F(px - tw * .1)},${F(py - hp * .2)} ${F(px - tw * .3)},${F(py)}Z" fill="${lt}"/>`;
    const br = (bx, by, a, L, wd, d) => { if (d > 4 || L < 3) return; const ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L;
      g += `<path d="M${F(bx)},${F(by)} L${F(ex)},${F(ey)}" stroke="${tc}" stroke-width="${F(Math.max(.6, wd))}" stroke-linecap="round"/>`;
      br(ex, ey, a - .3 - r() * .4, L * .72, wd * .62, d + 1); br(ex, ey, a + .25 + r() * .4, L * .68, wd * .6, d + 1); };
    for (let i = 0; i < 5; i++) br(px, py - hp * (.34 + i * .05), -Math.PI / 2 + (i - 2) * .42, hp * .15, tw * .55, 0);
    // about n small leaf clusters, back to front, the colour chosen by the way each one faces the sun
    g += `<path d="${blobP(px, py - hp * .62, hp * .42 * wide, hp * .3, 12)}" fill="${fogC(RAMP[0], fog)}" opacity=".55"/>`;
    const ps = [];
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, q = Math.pow(r(), .6);
      const lobe = 1 + .17 * Math.sin(a * 3 + 1) + .1 * Math.sin(a * 5);
      ps.push([Math.cos(a) * q * lobe, Math.sin(a) * q * .85 * lobe]); }
    ps.sort((a, b) => (a[0] * LDIR[0] + a[1] * LDIR[1]) - (b[0] * LDIR[0] + b[1] * LDIR[1]));
    ps.forEach(([ux, uy]) => { const side = ux * LDIR[0] + uy * LDIR[1];
      if (r() < .03) return;
      const idx = Math.max(0, Math.min(7, Math.round(3.3 + side * 3.6 + (r() - .5) * 1.4))), R = hp * (.014 + r() * .012);
      g += `<path d="${blobP(px + ux * hp * .46 * wide, py - hp * .62 + uy * hp * .36, R * 1.3, R, 6)}" fill="${fogC(RAMP[idx], fog)}"/>`; });
    return `<g filter="url(#vtLeafy)">${g}</g>`; } });
  bigTree(-7.5, 112, 15.5, 1.15, BRONZE, 950);
  bigTree(13, 190, 14, 1, AMBER, 500);
  bigTree(-22, 205, 13, 1, AMBER, 420);

  /* ---------- vine rows: posts, wires, gnarled trunks, gappy gold leaves ---------- */
  const GOLD = ["#5a3a12", "#7a5216", "#9e6e1a", "#be8c22", "#d6a630", "#e6be48", "#f2d670", "#fbe8a0"];
  const RUST = ["#4a200e", "#6e3012", "#8e4416", "#a85a1c", "#c2742a", "#d48e3c", "#e4aa58", "#f0c880"];
  const GRAPE = ["#1e1430", "#2e1e46", "#42295e", "#583a78"];
  const fogV = (c, fog) => NIGHT ? mix(fogC(c, fog), "#080c24", .42) : fogC(c, fog);   // gold leaves go properly dark after sunset
  const rowXs = [];
  for (let i = 0; i < 16; i++) rowXs.push(4.5 + i * 2.5);
  rowXs.forEach((ax, ri) => [-1, 1].forEach(sd => { const x = ax * sd, z0 = 6.2 + ri * .7;
    // posts and wires
    let pz = z0 + 3;
    while (pz < 172) { const y0 = 30;
      w.line([[x, y0, pz], [x, y0 + 1.25, pz]], "#7a6248", .07, { min: .5 });
      pz += 6.5; }
    [.72, 1.14].forEach(b => w.line([[x, 30 + b, z0], [x, 30 + b, 172]], "#6e6a62", .009, { min: .35, op: .7 }));
    // shoots: clusters every half metre near, wider far
    for (let z = z0; z < 172; z += Math.max(.42, z * .05)) {
      const zz = z + rv() * .3, rampIdx = rv(), lean = sd * (rv() - .5) * .18, hTop = 1.08 + rv() * .16, sz = .22 + rv() * .12, seedV = Math.floor(rv() * 1e6), trunk = rv() < .45;
      w.sprite({ x: x + lean, z: zz, y: 30, fn: (px, py, k, fog) => {
        const rr = rng(seedV), RAMP = rampIdx < .78 ? GOLD : RUST;
        // sun from the left: the faces of right-hand rows toward us are lit, left-hand rows are in part shade
        const sunny = sd > 0 ? 1 : -.25, R = sz * k; let g = "";
        if (trunk && k > 12) { const tw = Math.max(1, .04 * k);
          g += `<path d="M${F(px)},${F(py)} q${F(tw * 1.4)},${F(-.3 * k)} ${F(-tw * .3)},${F(-.72 * k)}" stroke="${fogC("#4e3a2a", fog)}" stroke-width="${F(tw)}" fill="none" stroke-linecap="round"/>`; }
        const cy = py - k * (hTop - sz * .7);
        if (R < 2.4) return g + `<path d="${blobP(px, cy, R * 1.1, R * .9, 6, rr)}" fill="${fogV(RAMP[3 + (sunny > 0 ? 1 : 0)], fog)}"/>`;
        g += `<path d="${blobP(px, cy, R * .9, R * .8, 8, rr)}" fill="${fogV(RAMP[sunny > 0 ? 2 : 1], fog)}" opacity=".8"/>`;
        const n = Math.max(6, Math.min(150, Math.round(R * 1.7)));
        for (let i = 0; i < n; i++) { const a = rr() * 6.283, q = Math.sqrt(rr()), lx = px + Math.cos(a) * q * R * 1.05, ly = cy + Math.sin(a) * q * R * .95, side = (Math.cos(a) * q) * LDIR[0] + (Math.sin(a) * q) * LDIR[1];
          const idx = Math.max(0, Math.min(7, Math.round(3.2 + sunny * 1.2 + side * 2.8 + (rr() - .5) * 1.2))), L = Math.max(1, Math.min(R * .26, .05 * k * (.75 + rr() * .6)));
          // a vine leaf: lobed, a touch wider than tall
          g += `<path d="${blobP(lx, ly, L * 1.15, L * .95, 5, rr)}" fill="${fogV(RAMP[idx], fog)}"/>`; }
        if (k > 60 && rr() < .35) { const gx = px + (rr() - .5) * R, gy = cy + R * .55, gs = .016 * k;       // a bunch the pickers left
          for (let i = 0; i < 16; i++) { const v = rr(); g += `<circle cx="${F(gx + (rr() - .5) * gs * 4 * (1 - v))}" cy="${F(gy + v * gs * 5.5)}" r="${F(gs)}" fill="${T(GRAPE[Math.floor(rr() * 4)])}"/>`; } }
        return g; } }); }
  }));

  /* ---------- bulb strings zigzag over the aisle ---------- */
  const POLES = [15, 22, 31, 43, 60, 82];
  const bulbs = [];
  POLES.forEach(z => [-1.8, 1.8].forEach(x => { w.box({ x, z, y: 30, w: .1, d: .1, h: 2.55, c: "#6a5238", top: "#8a7052" });
    w.sprite({ x, z: z - .05, y: 30, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(.2 * k)}" ry="${F(.03 * k)}" fill="#1a1a14" opacity=".3"/>` }); }));
  const swag = (a, b, sag) => { const pts = [], n = 16; for (let i = 0; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; pts.push(p); if (i % 2 === 1) bulbs.push(p); }
    w.line(pts, "#2e2a26", .012, { min: .5 }); };
  for (let i = 0; i < POLES.length; i++) { const z = POLES[i], A = [-1.8, 32.5, z], B = [1.8, 32.5, z];
    swag(A, B, .34);
    if (i + 1 < POLES.length) { swag([-1.8, 32.5, z], [-1.8, 32.5, POLES[i + 1]], .3); swag([1.8, 32.5, z], [1.8, 32.5, POLES[i + 1]], .3); } }
  bulbs.forEach(p => w.sprite({ x: p[0], z: p[2], y: p[1], fn: (px, py, k) => { const R = Math.max(1.1, .035 * k);
    return NIGHT ? `<circle cx="${F(px)}" cy="${F(py + R)}" r="${F(R * 7)}" fill="url(#vtGlow)" opacity=".5"/><circle cx="${F(px)}" cy="${F(py + R)}" r="${F(R)}" fill="#fff4d0"/>`
      : `<circle cx="${F(px)}" cy="${F(py + R)}" r="${F(R)}" fill="#f4eede" opacity=".9"/>`; } }));

  /* ---------- ladder-back chairs along both sides, each pushed in a little differently ---------- */
  const OAKW = NIGHT ? "#a87848" : "#9a6a3c", OAKL = NIGHT ? "#c89868" : "#c0925a";
  const chair = (sd, z, dx) => { const xs = sd * (.74 + dx), xb = sd * (.97 + dx), Y = 30;
    [-.2, .2].forEach(dz => { w.box({ x: xs - sd * .2, z: z + dz, y: Y, w: .03, d: .03, h: .45, c: OAKW }); w.box({ x: xb, z: z + dz, y: Y, w: .032, d: .032, h: 1.0, c: OAKW, top: OAKL });
      // a turned finial on each back post
      w.sprite({ x: xb, z: z + dz, y: Y + 1.0, fn: (px, py, k) => { const Rf = .024 * k; return `<ellipse cx="${F(px)}" cy="${F(py - Rf * .7)}" rx="${F(Rf)}" ry="${F(Rf * 1.15)}" fill="${T(OAKW)}"/><ellipse cx="${F(px - Rf * .3)}" cy="${F(py - Rf)}" rx="${F(Rf * .4)}" ry="${F(Rf * .5)}" fill="${T(OAKL)}"/>`; } }); });
    w.box({ x: xs, z, y: Y + .44, w: .44, d: .44, h: .03, c: "#b89a5c", top: "#d8bc78" });
    // three slats that widen toward the top, the way a ladder-back does
    [[.6, .036], [.72, .044], [.85, .054]].forEach(([b, sh]) => w.box({ x: xb, z, y: Y + b, w: .014, d: .4, h: sh, c: OAKL, top: OAKL })); };
  [3.7, 4.45, 5.2, 5.95].forEach((z, i) => { chair(-1, z + .05 * i, i % 2 ? .05 : 0); chair(1, z - .03 * i, i % 3 === 1 ? .08 : .02); });

  /* ---------- the table: planks on trestles, seen almost along its top ---------- */
  const Z0 = 2.2, Z1 = 6.6, ZC = (Z0 + Z1) / 2, DZ = Z1 - Z0, HW = .56;
  const PLANK = ["#a4743e", "#b68448", "#986a38", "#ae7c44", "#a2723e", "#bc8a4e"];
  PLANK.forEach((c, i) => { const px = -HW + (i + .5) * (2 * HW / 6);
    w.box({ x: px, z: ZC, y: TT - .045, w: 2 * HW / 6 - .004, d: DZ, h: .045, c: mix(c, "#5a3a20", .3), top: c, tag: "table" }); });
  w.box({ x: 0, z: ZC, y: TT - .13, w: 2 * HW - .12, d: DZ - .24, h: .085, c: "#6e4c2a", tag: "table" });
  [2.4, 6.0].forEach(z => { w.box({ x: -HW + .14, z, y: 30, w: .1, d: .1, h: .68, c: "#7a5630", tag: "table" }); w.box({ x: HW - .14, z, y: 30, w: .1, d: .1, h: .68, c: "#7a5630", tag: "table" }); });
  const wTop = (x, z) => w.proj([x, TT + .001, z]);
  const polyTop = (pts, fill, op) => `<path d="M${pts.map(p => wTop(p[0], p[1]).map(F).join(",")).join("L")}Z" fill="${fill}"${op ? ` opacity="${op}"` : ""}/>`;

  /* ---------------- assemble the world ---------------- */
  const isFar = o => o === far, isNear = o => o === near, isFarObj = o => !o.raster && o.tag === "far", isTable = o => o.tag === "table",
        rest = o => !o.raster && o.tag !== "far" && o.tag !== "table";
  s += `<rect x="0" y="${WY - 80}" width="${W}" height="${H - WY + 80}" fill="${T("#8a8a6a")}"/>`;
  s += w.draw({ where: isFar });
  s += `<rect x="0" y="${WY - 110}" width="${W}" height="120" fill="url(#vtHaze)" opacity=".42"/>`;
  s += w.draw({ where: isFarObj });
  s += w.draw({ where: isNear });
  s += `<rect x="0" y="${WY - 40}" width="${W}" height="50" fill="url(#vtHaze)" opacity=".2"/>`;
  s += w.draw({ where: rest });
  s += w.draw({ where: isTable });

  /* ================= on the table ================= */
  const tc = c => NIGHT ? mix(mix(c, "#2a2038", .3), "#ffb060", .1) : c;
  const P = (x, z, y = TT) => [sx(x, z), sy(y, z), FL / z];
  // grain and plank seams along the top
  for (let i = 0; i < 260; i++) { const x = -HW + rt() * 2 * HW, z = Z0 + Math.pow(rt(), .7) * DZ, L = .15 + rt() * .6;
    const a = wTop(x, z), b = wTop(x, Math.min(Z1, z + L));
    s += `<path d="M${F(a[0])},${F(a[1])} L${F(b[0])},${F(b[1])}" stroke="${tc(rt() < .5 ? "#6e4a26" : "#d6a868")}" stroke-width="${F(Math.max(.5, 1.4 / z))}" opacity=".32"/>`; }
  for (let i = 1; i < 6; i++) { const x = -HW + i * (2 * HW / 6), a = wTop(x, Z0), b = wTop(x, Z1);
    s += `<path d="M${F(a[0])},${F(a[1])} L${F(b[0])},${F(b[1])}" stroke="${tc("#3a2614")}" stroke-width="1.4" opacity=".55"/>`; }
  // the burlap runner, with a darker woven edge
  s += polyTop([[-.2, Z0], [.2, Z0], [.2, Z1 - .08], [-.2, Z1 - .08]], tc(NIGHT ? "#8a7a60" : "#c8b48c"));
  s += polyTop([[-.2, Z0], [-.17, Z0], [-.17, Z1 - .08], [-.2, Z1 - .08]], tc("#8a7652"), .7) + polyTop([[.17, Z0], [.2, Z0], [.2, Z1 - .08], [.17, Z1 - .08]], tc("#8a7652"), .7);
  for (let i = 0; i < 180; i++) { const x = -.19 + rt() * .38, z = Z0 + Math.pow(rt(), .8) * (DZ - .1), a = wTop(x, z), b = wTop(x + .05, z);
    s += `<path d="M${F(a[0])},${F(a[1])} L${F(b[0])},${F(b[1])}" stroke="${tc(rt() < .5 ? "#a8946c" : "#e0d0a8")}" stroke-width=".7" opacity=".5"/>`; }

  /* small pieces */
  const shadow = (px, py, R, k = .1) => `<ellipse cx="${F(px + R * (NIGHT ? 0 : .3))}" cy="${F(py)}" rx="${F(R * 1.2)}" ry="${F(Math.max(1, R * k))}" fill="#1a0e06" opacity=".32"/>`;
  const ORG = ["#5a200a", "#86300c", "#ac4410", "#cc5a16", "#e2731e", "#f08e2e", "#f8ac52", "#fcca86"];
  const WHT = ["#6a6250", "#8a8270", "#a8a08c", "#c4bca6", "#d8d2be", "#e8e4d4", "#f4f0e2", "#fffcf2"];
  const GRN = ["#14200e", "#1e2e12", "#2a3e18", "#38501e", "#486226", "#5c7632", "#748c42", "#94a85a"];
  const ribbed = (px, py, R, sq, RAMP, nr) => { const ry = R * sq, cy = py - ry, C = i => tc(RAMP[Math.max(0, Math.min(7, i))]);
    let g = shadow(px, py, R) + `<ellipse cx="${F(px)}" cy="${F(cy)}" rx="${F(R)}" ry="${F(ry)}" fill="${C(2)}"/>`;
    for (let i = 0; i < nr; i++) { const u = (i + .5) / nr * 2 - 1, rx = R * (1 - Math.abs(u) * .55) / nr * 1.25, side = -u;
      g += `<ellipse cx="${F(px + u * R * .62)}" cy="${F(cy)}" rx="${F(rx)}" ry="${F(ry * (.97 - Math.abs(u) * .08))}" fill="${C(side > .3 ? 6 : side > -.2 ? 5 : side > -.6 ? 4 : 3)}"/>`; }
    for (let i = 1; i < nr; i++) { const u = i / nr * 2 - 1;
      g += `<path d="M${F(px + u * R * .7)},${F(cy - ry * .9 * Math.sqrt(1 - u * u * .6))} Q${F(px + u * R * .86)},${F(cy)} ${F(px + u * R * .7)},${F(cy + ry * .9 * Math.sqrt(1 - u * u * .6))}" stroke="${C(1)}" stroke-width="${F(R * .025)}" fill="none" opacity=".5"/>`; }
    g += `<ellipse cx="${F(px - R * .42)}" cy="${F(cy - ry * .4)}" rx="${F(R * .2)}" ry="${F(ry * .14)}" fill="${C(7)}" opacity=".7"/>`;
    g += `<path d="M${F(px - R * .07)},${F(cy - ry * .88)} q${F(R * .02)},${F(-R * .24)} ${F(R * .17)},${F(-R * .32)} l${F(R * .07)},${F(R * .06)} q${F(-R * .1)},${F(R * .1)} ${F(-R * .08)},${F(R * .28)}Z" fill="${tc("#5a4a2a")}"/>`;
    return g; };
  const flame = (px, py, h) => { let g = `<path d="M${F(px)},${F(py - h)} Q${F(px + h * .32)},${F(py - h * .36)} ${F(px)},${F(py)} Q${F(px - h * .32)},${F(py - h * .36)} ${F(px)},${F(py - h)}Z" fill="#ffcf6a"/><path d="M${F(px)},${F(py - h * .6)} Q${F(px + h * .14)},${F(py - h * .2)} ${F(px)},${F(py)} Q${F(px - h * .14)},${F(py - h * .2)} ${F(px)},${F(py - h * .6)}Z" fill="#fff8e0"/>`;
    return g; };
  const glows = [];
  /* a brass stick with a tall taper */
  const taper = (x, z, tall = .36) => { const [px, py, k] = P(x, z), bw = .06 * k, hS = .14 * k, tw = .012 * k, tH = tall * k; let g = shadow(px, py, bw);
    g += `<ellipse cx="${F(px)}" cy="${F(py - bw * .04)}" rx="${F(bw)}" ry="${F(Math.max(1, bw * .12))}" fill="url(#vtBrass)"/>`;
    g += `<path d="M${F(px - bw * .28)},${F(py - bw * .08)} C${F(px - bw * .06)},${F(py - hS * .3)} ${F(px - bw * .28)},${F(py - hS * .5)} ${F(px - bw * .14)},${F(py - hS * .62)} C${F(px - bw * .3)},${F(py - hS * .8)} ${F(px - bw * .34)},${F(py - hS * .9)} ${F(px - bw * .42)},${F(py - hS)} L${F(px + bw * .42)},${F(py - hS)} C${F(px + bw * .34)},${F(py - hS * .9)} ${F(px + bw * .3)},${F(py - hS * .8)} ${F(px + bw * .14)},${F(py - hS * .62)} C${F(px + bw * .28)},${F(py - hS * .5)} ${F(px + bw * .06)},${F(py - hS * .3)} ${F(px + bw * .28)},${F(py - bw * .08)}Z" fill="url(#vtBrass)"/>`;
    g += `<rect x="${F(px - tw)}" y="${F(py - hS - tH)}" width="${F(tw * 2)}" height="${F(tH)}" fill="${tc("#f2e8d0")}"/><rect x="${F(px - tw)}" y="${F(py - hS - tH)}" width="${F(tw * .7)}" height="${F(tH)}" fill="#fffef2" opacity=".6"/>`;
    const fy = py - hS - tH;
    g += `<path d="M${F(px)},${F(fy)} l0,${F(-Math.max(1.4, .012 * k))}" stroke="#3a2a1a" stroke-width="${F(Math.max(.6, .003 * k))}"/>`;
    if (NIGHT) { g += flame(px, fy - .006 * k, .05 * k); glows.push([px, fy - .03 * k, .5 * k, .95]); }
    return g; };
  /* a hurricane lamp: glass chimney over a stubby pillar */
  const hurricane = (x, z) => { const [px, py, k] = P(x, z), R = .07 * k, Hh = .28 * k; let g = shadow(px, py, R);
    g += `<rect x="${F(px - R * .55)}" y="${F(py - Hh * .5)}" width="${F(R * 1.1)}" height="${F(Hh * .5)}" fill="${tc("#efe2c4")}"/>`;
    if (NIGHT) { g += flame(px, py - Hh * .52, .05 * k); glows.push([px, py - Hh * .55, .55 * k, .85]); }
    g += `<path d="M${F(px - R * .75)},${F(py)} Q${F(px - R * 1.25)},${F(py - Hh * .5)} ${F(px - R * .6)},${F(py - Hh)} L${F(px + R * .6)},${F(py - Hh)} Q${F(px + R * 1.25)},${F(py - Hh * .5)} ${F(px + R * .75)},${F(py)}Z" fill="${NIGHT ? "#ffe0a0" : "#eaf2f4"}" opacity=".28" stroke="${NIGHT ? "#ffe8b8" : "#ffffff"}" stroke-width="${F(Math.max(.6, .003 * k))}"/>`;
    g += `<path d="M${F(px - R * .7)},${F(py - Hh * .25)} Q${F(px - R * .95)},${F(py - Hh * .55)} ${F(px - R * .45)},${F(py - Hh * .85)}" stroke="#ffffff" stroke-width="${F(Math.max(.8, .007 * k))}" fill="none" opacity=".6"/>`;
    return g; };
  /* wine bottle and a glass */
  const bottle = (x, z, lab = "#efe6cc") => { const [px, py, k] = P(x, z), R = .038 * k, Hb = .3 * k; let g = shadow(px, py, R);
    g += `<path d="M${F(px - R)},${F(py)} L${F(px - R)},${F(py - Hb * .62)} Q${F(px - R)},${F(py - Hb * .72)} ${F(px - R * .36)},${F(py - Hb * .8)} L${F(px - R * .36)},${F(py - Hb)} L${F(px + R * .36)},${F(py - Hb)} L${F(px + R * .36)},${F(py - Hb * .8)} Q${F(px + R)},${F(py - Hb * .72)} ${F(px + R)},${F(py - Hb * .62)} L${F(px + R)},${F(py)}Z" fill="url(#vtBottle)"/>`;
    g += `<rect x="${F(px - R * .86)}" y="${F(py - Hb * .46)}" width="${F(R * 1.72)}" height="${F(Hb * .28)}" fill="${tc(lab)}"/><rect x="${F(px - R * .5)}" y="${F(py - Hb * .4)}" width="${F(R)}" height="${F(Hb * .03)}" fill="${tc("#6a2a22")}"/><rect x="${F(px - R * .36)}" y="${F(py - Hb * .32)}" width="${F(R * .72)}" height="${F(Hb * .018)}" fill="${tc("#6e6450")}"/>`;
    g += `<rect x="${F(px - R * .4)}" y="${F(py - Hb * 1.0)}" width="${F(R * .8)}" height="${F(Hb * .1)}" fill="${tc("#6a2a22")}"/>`;
    return g; };
  const wineGlass = (x, z, fill = "#6a1420") => { const [px, py, k] = P(x, z), R = .037 * k, Hg = .19 * k; let g = shadow(px, py, R, .08);
    g += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(R * .8)}" ry="${F(Math.max(.8, R * .1))}" fill="#e8eef0" opacity=".55"/><path d="M${F(px)},${F(py)} L${F(px)},${F(py - Hg * .5)}" stroke="#f4f8f8" stroke-width="${F(Math.max(.8, .005 * k))}" opacity=".85"/>`;
    g += `<path d="M${F(px - R * .62)},${F(py - Hg)} Q${F(px - R * 1.1)},${F(py - Hg * .55)} ${F(px)},${F(py - Hg * .48)} Q${F(px + R * 1.1)},${F(py - Hg * .55)} ${F(px + R * .62)},${F(py - Hg)}Z" fill="#eef4f4" opacity=".3" stroke="#ffffff" stroke-width="${F(Math.max(.5, .002 * k))}"/>`;
    g += `<path d="M${F(px - R * .82)},${F(py - Hg * .74)} Q${F(px)},${F(py - Hg * .68)} ${F(px + R * .82)},${F(py - Hg * .74)} Q${F(px + R * .82)},${F(py - Hg * .55)} ${F(px)},${F(py - Hg * .49)} Q${F(px - R * .82)},${F(py - Hg * .55)} ${F(px - R * .82)},${F(py - Hg * .74)}Z" fill="${tc(fill)}"/>`;
    return g; };
  /* a place: plate, folded napkin, fork and knife, a sprig on the plate */
  const place = (sd, z) => { const x = sd * .38, [px, py, k] = P(x, z), sq = Math.max(.02, (EYE - TT) / z), R = .125 * k; let g = "";
    g += `<ellipse cx="${F(px)}" cy="${F(py + R * sq * .35)}" rx="${F(R * 1.03)}" ry="${F(R * sq * 1.05)}" fill="#1a0e06" opacity=".28"/>`;
    g += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(R)}" ry="${F(R * sq)}" fill="${tc("#f6f0e0")}"/><ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(R * .68)}" ry="${F(R * sq * .68)}" fill="${tc("#e4dcc6")}"/><ellipse cx="${F(px)}" cy="${F(py - R * sq * .05)}" rx="${F(R * .92)}" ry="${F(R * sq * .9)}" fill="none" stroke="${tc("#7a8ea0")}" stroke-width="${F(Math.max(.5, .002 * k))}" opacity=".75"/>`;
    const nx = sd * .38, nz = z - .02, [qx, qy, qk] = P(nx, nz, TT + .03);
    g += `<path d="${blobP(qx, qy, .035 * qk, .012 * qk, 7, rt)}" fill="${tc("#a03e22")}"/><path d="${blobP(qx - .008 * qk, qy - .004 * qk, .02 * qk, .006 * qk, 6, rt)}" fill="${tc("#c86238")}" opacity=".85"/>`;
    const fx = sd * .22, a = wTop(fx, z - .13), b = wTop(fx, z + .08), c = wTop(fx - .025 * sd, z - .13), d = wTop(fx - .025 * sd, z + .08);
    g += `<path d="M${F(a[0])},${F(a[1])} L${F(b[0])},${F(b[1])}" stroke="${tc("#d4d4d0")}" stroke-width="${F(Math.max(.9, .007 * k))}"/><path d="M${F(c[0])},${F(c[1])} L${F(d[0])},${F(d[1])}" stroke="${tc("#c0c0bc")}" stroke-width="${F(Math.max(.9, .006 * k))}"/>`;
    return g; };
  /* the garland: ivy, bittersweet and little leaves down the runner */
  const garland = (z0, z1, n) => { let g = "";
    const items = [];
    for (let i = 0; i < n; i++) items.push(z0 + Math.pow(rt(), .85) * (z1 - z0));
    items.sort((a, b) => b - a);
    items.forEach(z => { const x = (rt() - .5) * .28 + .04 * Math.sin(z * 3), lift = rt() * .03, [px, py, k] = P(x, z, TT + lift), q = rt();
      if (q < .7) { const R = (.011 + rt() * .012) * k, c = q < .25 ? "#b4561e" : q < .45 ? "#d4943a" : q < .6 ? "#6a7a30" : "#3e5a2a";
        g += `<path d="${blobP(px, py, R * 1.3, R * .48, 6, rt)}" fill="${tc(c)}"/><path d="M${F(px - R)},${F(py)} L${F(px + R)},${F(py)}" stroke="${tc("#2a1a0e")}" stroke-width="${F(Math.max(.4, R * .05))}" opacity=".5"/>`; }
      else { const R = Math.max(.9, .008 * k); g += `<circle cx="${F(px)}" cy="${F(py - R)}" r="${F(R)}" fill="${tc(rt() < .6 ? "#d8481a" : "#f0a030")}"/>`; } });
    return g; };
  /* a white ironstone pitcher of cider */
  const pitcher = (x, z) => { const [px, py, k] = P(x, z), R = .07 * k, Hh = .23 * k; let g = shadow(px, py, R);
    g += `<path d="M${F(px + R * .85)},${F(py - Hh * .78)} q${F(R * .9)},${F(Hh * .05)} ${F(R * .42)},${F(Hh * .32)} q${F(-R * .15)},${F(Hh * .14)} ${F(-R * .45)},${F(Hh * .18)}" stroke="${tc("#d4cebc")}" stroke-width="${F(.015 * k)}" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M${F(px - R * .7)},${F(py)} Q${F(px - R * 1.15)},${F(py - Hh * .5)} ${F(px - R * .8)},${F(py - Hh * .86)} L${F(px - R * 1.08)},${F(py - Hh)} L${F(px + R * .86)},${F(py - Hh)} L${F(px + R * .82)},${F(py - Hh * .8)} Q${F(px + R * 1.08)},${F(py - Hh * .5)} ${F(px + R * .7)},${F(py)}Z" fill="url(#vtIron)"/>`;
    g += `<ellipse cx="${F(px - R * .1)}" cy="${F(py - Hh)}" rx="${F(R * .95)}" ry="${F(Math.max(1, R * .1))}" fill="${tc("#b4762a")}"/>`;
    g += `<path d="M${F(px - R * .9)},${F(py - Hh * .46)} Q${F(px - R * .7)},${F(py - Hh * .25)} ${F(px - R * .55)},${F(py - Hh * .1)}" stroke="#ffffff" stroke-width="${F(.01 * k)}" fill="none" opacity=".75"/>`;
    return g; };
  /* a basket of rolls */
  const rolls = (x, z) => { const [px, py, k] = P(x, z), R = .13 * k, Hh = .07 * k; let g = shadow(px, py, R);
    for (let i = 0; i < 9; i++) { const u = rt() * 2 - 1, up = rt(), Rr = .036 * k;
      g += `<ellipse cx="${F(px + u * R * .8)}" cy="${F(py - Hh - up * .03 * k)}" rx="${F(Rr * 1.15)}" ry="${F(Rr * .82)}" fill="${tc("#b8742c")}"/><ellipse cx="${F(px + u * R * .8 - Rr * .24)}" cy="${F(py - Hh - up * .03 * k - Rr * .22)}" rx="${F(Rr * .6)}" ry="${F(Rr * .38)}" fill="${tc("#ecbc6e")}"/>`; }
    g += `<path d="M${F(px - R)},${F(py - Hh)} Q${F(px - R * .92)},${F(py)} ${F(px - R * .58)},${F(py)} L${F(px + R * .58)},${F(py)} Q${F(px + R * .92)},${F(py)} ${F(px + R)},${F(py - Hh)} Q${F(px)},${F(py - Hh * .72)} ${F(px - R)},${F(py - Hh)}Z" fill="${tc("#8e6a3a")}"/>`;
    for (let row = 0; row < 4; row++) for (let i = 0; i < 16; i++) { const t = (i + (row % 2) * .5) / 16, X = px - R * (.95 - row * .08) + t * 2 * R * (.95 - row * .08), Y = py - Hh * (.8 - row * .22);
      g += `<ellipse cx="${F(X)}" cy="${F(Y)}" rx="${F(R * .055)}" ry="${F(Hh * .08)}" fill="${tc(i % 2 ? "#c49a5c" : "#a67e46")}"/>`; }
    return g; };
  /* a bunch of grapes spilling from a low wooden bowl */
  const grapes = (x, z) => { const [px, py, k] = P(x, z), R = .13 * k, Hh = .05 * k; let g = shadow(px, py, R);
    const n = 70, pts = []; for (let i = 0; i < n; i++) { const u = rt() * 2 - 1, up = rt(); pts.push([px + u * R * (.95 - up * .4), py - Hh - up * .07 * k, Math.max(1.2, .014 * k)]); }
    pts.sort((a, b) => a[1] - b[1]).forEach(([X, Y, Rr]) => { g += `<circle cx="${F(X)}" cy="${F(Y)}" r="${F(Rr)}" fill="${tc(GRAPE[Math.floor(rt() * 4)])}"/><circle cx="${F(X - Rr * .34)}" cy="${F(Y - Rr * .36)}" r="${F(Rr * .24)}" fill="#c8c0e0" opacity=".6"/>`; });
    g += `<path d="M${F(px - R)},${F(py - Hh)} Q${F(px - R * .7)},${F(py)} ${F(px - R * .3)},${F(py)} L${F(px + R * .3)},${F(py)} Q${F(px + R * .7)},${F(py)} ${F(px + R)},${F(py - Hh)} Q${F(px)},${F(py - Hh * .6)} ${F(px - R)},${F(py - Hh)}Z" fill="${tc("#6e4624")}"/><path d="M${F(px - R * .72)},${F(py - Hh * .55)} Q${F(px)},${F(py - Hh * .15)} ${F(px + R * .4)},${F(py - Hh * .35)}" stroke="${tc("#a87a48")}" stroke-width="${F(Math.max(.7, .005 * k))}" fill="none" opacity=".7"/>`;
    return g; };
  /* a lattice pie on a pressed-glass stand */
  const pie = (x, z) => { const [px, py, k] = P(x, z), R = .135 * k, hS = .12 * k, sq = .16, ty = py - hS; let g = shadow(px, py, R * .55);
    g += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(R * .5)}" ry="${F(Math.max(1, R * .06))}" fill="#dfeaec" opacity=".8"/><path d="M${F(px - R * .1)},${F(py)} Q${F(px - R * .02)},${F(py - hS * .5)} ${F(px - R * .1)},${F(ty)} L${F(px + R * .1)},${F(ty)} Q${F(px + R * .02)},${F(py - hS * .5)} ${F(px + R * .1)},${F(py)}Z" fill="#dceaec" opacity=".75"/><path d="M${F(px - R * .05)},${F(py - hS * .1)} L${F(px - R * .03)},${F(ty + hS * .1)}" stroke="#fff" stroke-width="${F(Math.max(.7, .004 * k))}" opacity=".8"/>`;
    g += `<ellipse cx="${F(px)}" cy="${F(ty)}" rx="${F(R * 1.08)}" ry="${F(R * sq * 1.08)}" fill="#e6f0f2" opacity=".9"/><path d="M${F(px - R * 1.08)},${F(ty)} Q${F(px)},${F(ty + R * .14)} ${F(px + R * 1.08)},${F(ty)}" stroke="#ffffff" stroke-width="${F(Math.max(.7, .004 * k))}" fill="none"/>`;
    // the crust's side, then the top with its lattice and the fruit showing through
    g += `<path d="M${F(px - R)},${F(ty - R * .05)} Q${F(px)},${F(ty + R * .17)} ${F(px + R)},${F(ty - R * .05)} L${F(px + R * .97)},${F(ty - R * .17)} L${F(px - R * .97)},${F(ty - R * .17)}Z" fill="${tc("#b67a34")}"/>`;
    const cy = ty - R * .17;
    g += `<ellipse cx="${F(px)}" cy="${F(cy)}" rx="${F(R * .98)}" ry="${F(R * sq)}" fill="${tc("#7a2c20")}"/>`;
    const ell = (u, v) => [px + u * R * .92, cy + v * R * sq * .92];
    for (let i = -3; i <= 3; i++) { const u = i / 3.6, vv = Math.sqrt(Math.max(0, 1 - u * u)); const a = ell(u, -vv), b = ell(u, vv), c = ell(-vv, u), d = ell(vv, u);
      g += `<path d="M${F(a[0])},${F(a[1])} L${F(b[0])},${F(b[1])}" stroke="${tc("#e0a858")}" stroke-width="${F(.012 * k)}" stroke-linecap="round"/><path d="M${F(c[0])},${F(c[1])} L${F(d[0])},${F(d[1])}" stroke="${tc("#d49848")}" stroke-width="${F(Math.max(1, .012 * k * sq * 1.5))}"/>`; }
    g += `<ellipse cx="${F(px)}" cy="${F(cy)}" rx="${F(R * .98)}" ry="${F(R * sq)}" fill="none" stroke="${tc("#d8a050")}" stroke-width="${F(.018 * k)}"/>`;
    return g; };
  /* a roast turkey on an oval ironstone platter, its legs toward the right */
  const turkey = (x, z) => { const [px, py, k] = P(x, z), X = u => px + u * k, Y = v => py - v * k, sq = (EYE - TT) / z, Rp = .34 * k;
    let g = shadow(px, py + 2, Rp, .05);
    g += `<ellipse cx="${F(px)}" cy="${F(py + 2)}" rx="${F(Rp)}" ry="${F(Rp * sq * 1.4)}" fill="${tc("#c8c0ae")}"/><ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(Rp)}" ry="${F(Rp * sq * 1.4)}" fill="${tc("#f6f0e2")}"/><ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(Rp * .93)}" ry="${F(Rp * sq * 1.25)}" fill="none" stroke="${tc("#6e8498")}" stroke-width="${F(Math.max(.7, .004 * k))}" opacity=".7"/>`;
    // sage and roasted-apple garnish behind the bird
    const apple = (u, R) => { const ax = X(u), ay = Y(.012), Ar = R * k; return `<ellipse cx="${F(ax)}" cy="${F(ay - Ar * .8)}" rx="${F(Ar)}" ry="${F(Ar * .86)}" fill="${tc("#a8301c")}"/><ellipse cx="${F(ax - Ar * .36)}" cy="${F(ay - Ar * 1.1)}" rx="${F(Ar * .3)}" ry="${F(Ar * .2)}" fill="${tc("#f0a080")}" opacity=".85"/><path d="M${F(ax)},${F(ay - Ar * 1.6)} l${F(Ar * .1)},${F(-Ar * .3)}" stroke="${tc("#4a3018")}" stroke-width="${F(Math.max(.8, .004 * k))}"/>`; };
    for (let i = 0; i < 46; i++) { const u = (rt() - .5) * .62, v = .012 + rt() * .05, R = (.012 + rt() * .014) * k;
      g += `<path d="${blobP(X(u), Y(v), R * 1.5, R * .55, 6, rt)}" fill="${tc(rt() < .6 ? "#5c7632" : "#7e9248")}"/>`; }
    g += apple(-.27, .036) + apple(.285, .033);
    // the body
    const body = `M${F(X(-.235))},${F(Y(.018))} C${F(X(-.28))},${F(Y(.14))} ${F(X(-.15))},${F(Y(.262))} ${F(X(.02))},${F(Y(.25))} C${F(X(.15))},${F(Y(.24))} ${F(X(.25))},${F(Y(.165))} ${F(X(.24))},${F(Y(.06))} C${F(X(.235))},${F(Y(.01))} ${F(X(.14))},${F(Y(.002))} ${F(X(0))},${F(Y(.002))} C${F(X(-.1))},${F(Y(.002))} ${F(X(-.2))},${F(Y(.002))} ${F(X(-.235))},${F(Y(.018))}Z`;
    g += `<path d="${body}" fill="url(#vtSkin)"/>`;
    // crisp blistered skin: hundreds of small flecks, paler up where the sun lands
    for (let i = 0; i < 420; i++) { const a = rt() * 6.283, q = Math.sqrt(rt()), u = .0 + Math.cos(a) * q * .225, v = .125 + Math.sin(a) * q * .115, lit = (-u * .8 + (v - .125) * 1.2) / .24;
      const c = lit > .45 ? (rt() < .5 ? "#f6cf8a" : "#e8ac5c") : lit > -.1 ? (rt() < .5 ? "#c47e30" : "#d89848") : (rt() < .5 ? "#6e3414" : "#8c4c1c");
      const R = (.0016 + rt() * .0028) * k;
      g += `<ellipse cx="${F(X(u))}" cy="${F(Y(v))}" rx="${F(R * 1.3)}" ry="${F(R)}" transform="rotate(${F(rt() * 180)} ${F(X(u))} ${F(Y(v))})" fill="${tc(c)}" opacity="${F(.22 + rt() * .3)}"/>`; }
    // the breastbone crease, a wide highlight along the breast
    g += `<path d="M${F(X(-.2))},${F(Y(.1))} C${F(X(-.13))},${F(Y(.21))} ${F(X(-.02))},${F(Y(.232))} ${F(X(.08))},${F(Y(.218))}" stroke="${tc("#6e3414")}" stroke-width="${F(.0032 * k)}" fill="none" opacity=".5"/>`;
    g += `<path d="M${F(X(-.17))},${F(Y(.15))} C${F(X(-.12))},${F(Y(.205))} ${F(X(-.05))},${F(Y(.222))} ${F(X(.0))},${F(Y(.222))}" stroke="${NIGHT ? "#ffd8a0" : "#fff2cc"}" stroke-width="${F(.012 * k)}" fill="none" stroke-linecap="round" opacity=".6"/>`;
    // the folded wing
    g += `<path d="M${F(X(-.05))},${F(Y(.15))} C${F(X(-.02))},${F(Y(.11))} ${F(X(.05))},${F(Y(.095))} ${F(X(.1))},${F(Y(.1))} C${F(X(.12))},${F(Y(.115))} ${F(X(.1))},${F(Y(.16))} ${F(X(.06))},${F(Y(.17))} C${F(X(.02))},${F(Y(.18))} ${F(X(-.03))},${F(Y(.175))} ${F(X(-.05))},${F(Y(.15))}Z" fill="url(#vtLeg)"/><path d="M${F(X(-.035))},${F(Y(.15))} C${F(X(.01))},${F(Y(.125))} ${F(X(.05))},${F(Y(.12))} ${F(X(.09))},${F(Y(.115))}" stroke="${tc("#5e2e12")}" stroke-width="${F(.0028 * k)}" fill="none" opacity=".6"/>`;
    // the thigh and drumstick, reaching right with a paper frill
    g += `<path d="M${F(X(.07))},${F(Y(.03))} C${F(X(.06))},${F(Y(.09))} ${F(X(.135))},${F(Y(.128))} ${F(X(.2))},${F(Y(.095))} C${F(X(.25))},${F(Y(.085))} ${F(X(.29))},${F(Y(.075))} ${F(X(.325))},${F(Y(.073))} L${F(X(.325))},${F(Y(.045))} C${F(X(.28))},${F(Y(.038))} ${F(X(.25))},${F(Y(.018))} ${F(X(.19))},${F(Y(.012))} C${F(X(.13))},${F(Y(.005))} ${F(X(.08))},${F(Y(.005))} ${F(X(.07))},${F(Y(.03))}Z" fill="url(#vtLeg)"/>`;
    g += `<path d="M${F(X(.1))},${F(Y(.075))} C${F(X(.14))},${F(Y(.11))} ${F(X(.19))},${F(Y(.09))} ${F(X(.23))},${F(Y(.072))}" stroke="${NIGHT ? "#ffd8a0" : "#fff2cc"}" stroke-width="${F(.007 * k)}" fill="none" stroke-linecap="round" opacity=".55"/>`;
    for (let i = 0; i < 12; i++) { const a = -.8 + i * .14, ex = .325 + .02 * Math.cos(a), ey = .06 + .02 * Math.sin(a) * 1.3;
      g += `<path d="M${F(X(.325))},${F(Y(.06))} L${F(X(ex))},${F(Y(ey))}" stroke="${tc("#fffaf0")}" stroke-width="${F(Math.max(1, .003 * k))}" stroke-linecap="round"/>`; }
    return g; };

  /* far to near, so nearer things overlap farther ones */
  const pump = (x, z, R, sq, RAMP, nr) => { const [px, py, k] = P(x, z); return ribbed(px, py, R * k, sq, RAMP, nr); };
  // candlelight lying warm along the boards, brightest toward the middle of the table
  if (NIGHT) { s += polyTop([[-HW, Z0], [HW, Z0], [HW, Z1], [-HW, Z1]], "#ff9e50", ".22");
    s += polyTop([[-.32, Z0 + .6], [.32, Z0 + .6], [.2, Z1 - .3], [-.2, Z1 - .3]], "#ffc070", ".2"); }
  s += garland(4.3, Z1 - .15, 260);
  s += hurricane(.0, 6.35) + place(-1, 6.1) + place(1, 6.1);
  s += pump(-.1, 5.85, .13, .78, ORG, 11) + pump(.14, 5.75, .1, .72, WHT, 9);
  s += wineGlass(-.36, 5.45) + wineGlass(.36, 5.45) + place(-1, 5.3) + place(1, 5.3);
  s += taper(-.04, 5.15, .42) + pump(.09, 4.95, .085, .8, ORG, 9) + hurricane(-.15, 4.85);
  s += wineGlass(-.36, 4.65) + wineGlass(.36, 4.65, "#d4b860") + place(-1, 4.5) + place(1, 4.5);
  s += bottle(.2, 4.45, "#f0e4c4") + grapes(-.13, 4.4);
  s += garland(Z0, 4.3, 240);
  s += taper(.3, 4.1, .4) + bottle(-.34, 4.05, "#ece0c8");
  s += pitcher(-.3, 3.72) + pie(.32, 3.72) + wineGlass(-.42, 3.5) + wineGlass(.45, 3.5);
  // a few leaves that have come down on the boards, under everything nearer
  for (let i = 0; i < 26; i++) { const z = Z0 + Math.pow(rt(), .7) * 3.4, x = (rt() < .5 ? -1 : 1) * (.24 + rt() * .3), [px, py, k] = P(x, z, TT + .002), R = (.022 + rt() * .012) * k;
    s += `<path d="${blobP(px, py, R * 1.3, R * .24, 6, rt)}" fill="${tc(["#a8521e", "#c47a2e", "#8a3a18", "#d8a040"][Math.floor(rt() * 4)])}"/>`; }
  s += turkey(.0, 3.4);
  s += rolls(-.36, 3.05) + pump(.36, 3.0, .07, .82, WHT, 8) + place(-1, 2.72) + place(1, 2.72);

  /* candlelight at night: warm pools on the table, on the chairs and on the first vines */
  if (NIGHT) {
    s += `<ellipse cx="1280" cy="480" rx="1100" ry="250" fill="url(#vtGlow)" opacity=".26" style="mix-blend-mode:screen"/>`;
    glows.forEach(([x, y, R, op]) => s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(R * .55)}" fill="url(#vtGlow)" opacity="${op * .5}" style="mix-blend-mode:screen"/>`);
    glows.forEach(([x, y, R, op]) => s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(R * .3)}" fill="url(#vtGlow)" opacity="${op}"/>`);
  }

  /* ---------------- finish ---------------- */
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#vtLight)" style="mix-blend-mode:soft-light" opacity=".7"/>`;
  if (NIGHT) s += `<rect width="${W}" height="${H}" fill="#0a0c30" opacity=".06"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#vtPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
