/* Alpine Chapel at Alpenglow: a whitewashed mountain chapel with a bell tower, on a snowy knoll
   above a hamlet, with a pale limestone massif catching the last pink light behind it.
   A packed track zigzags up the slope from the lower right to the tower door between red-tipped
   snow poles; a small lit Christmas fir stands beside the track, a timber hay barn and a few
   chalets lie across the valley, and snow-laden firs close both sides. A far ridge of dark
   forest and the big massif rise behind in haze.
   All land and objects are placed in metres with world3d(); the ranges are rasters.
   opts.time === "night": a waxing moon, stars, lit windows, the Christmas fir glowing, snow
   blue under the moon, the massif pale against the dark.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor(), hexRGB() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function alpineChapelAlpenglowArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 8213;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29), rh = rng(seed + 41);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 412, EYE = 5, FL = 2200;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .4), "#0a1436", .6) : mix(c, "#ffc8a8", .08);
  const HZ = NIGHT ? "#1c2a56" : "#e6d4d2", RIM = NIGHT ? "#b8c8f0" : "#fff2e4", LAMP = "#ffc868", SHADE = NIGHT ? "#050a1c" : "#6e80b4";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .8 + rr() * .35; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02051a"/><stop offset=".5" stop-color="#0a1840"/><stop offset=".86" stop-color="#1c2e62"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#5f8cc4"/><stop offset=".4" stop-color="#9dbfe2"/><stop offset=".78" stop-color="#f0d8d4"/><stop offset="1" stop-color="#ffd6b4"/>`;
  const LX = -160, LY = 330;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0cc" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd0a8" stop-opacity=".45"/><stop offset=".6" stop-color="#ffc098" stop-opacity=".12"/><stop offset="1" stop-color="#ffc098" stop-opacity="0"/>`;
  let s = `<defs id="acDefs">
    <linearGradient id="acSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="acLight" cx="${LX}" cy="${LY}" r="1800" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="acMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="acGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <radialGradient id="acPool"><stop offset="0" stop-color="#ffc070" stop-opacity=".5"/><stop offset=".55" stop-color="#ffb060" stop-opacity=".14"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>
    <radialGradient id="acMoon"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".5"/><stop offset=".3" stop-color="#9fb8f0" stop-opacity=".16"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
    <filter id="acCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="acPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="acSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="acWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="acPuff" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="15" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="acLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#acSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 900; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 390, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 420)))}"/>`; }
    s += `<circle cx="1500" cy="110" r="190" fill="url(#acMoon)"/><circle cx="1500" cy="110" r="30" fill="#f2f0e2"/><circle cx="1490" cy="102" r="6" fill="#c8c8b8" opacity=".45"/><circle cx="1510" cy="120" r="4.5" fill="#c8c8b8" opacity=".4"/><circle cx="1508" cy="96" r="3.5" fill="#c8c8b8" opacity=".35"/>`;
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#acLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#acSoft)">`;
    for (let k = 0; k < 6; k++) { const a = -.1 + k * .06, L = 2400;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin cirrus streaks, rosy underneath ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#acCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .02 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .025)}" fill="#14204a" opacity=".6"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#d8b8c4" opacity=".8"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .42)}" fill="#f0d4d0" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .4)}" fill="#fff0e4" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#fff8e8"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .7}">` + cloud(520, 120, 440, "drift1") + cloud(1300, 60, 250, "drift2") + cloud(1950, 160, 460, "drift3") + cloud(2400, 70, 230, "drift1") + cloud(160, 230, 250, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const LIGHT = NIGHT ? [.3, .8, -.2] : [-.7, .3, -.45];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHT, tone: T, fog: HZ, fogK: .00022,
    shadow: SHADE, rim: RIM, shade: .55, hi: .08, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const CX = -5, CZ = 82;                       // the chapel knoll
  const knoll = (x, z) => 3.1 * sm((24 - Math.hypot(x - CX, (z - CZ) * .8)) / 17);
  const ground = (x, z) => .5 + knoll(x, z) + .3 * N1(x / 20, z / 20) * sm(z / 10) + .07 * N2(x / 4, z / 4) * sm(z / 6)
    + 2.4 * sm((x - 20) / 90) * sm((z - 60) / 120) + 8 * sm((z - 300) / 500);

  /* ---------- two ranges, each its own raster so mist can lie between ---------- */
  const ranges = [
    { tag: "r2", zc: 6200, h: 780, sp: 850, rz: 1400, xs: 15000, seed: 5527, cx: .01, gw: .2 },
    { tag: "r1", zc: 2300, h: 300, sp: 520, rz: 500, xs: 6000, seed: 7741, cx: -.05, gw: .3 } ];
  const col2 = mountainColor({ seed: 61, snow: 560, tree: 380, forest: "#2a4a4e", rock: "#d4bcae", rock2: "#8c7c8a", snowC: "#fbf2ee" });
  const col1 = mountainColor({ seed: 63, snow: 90, tree: 300, forest: "#1f3d3c", rock: "#7a8498", rock2: "#565e72", snowC: "#f6f8fc" });
  ranges.forEach(R => { const rP = rng(R.seed), PK = [];
    for (let x = -R.xs; x < R.xs; x += R.sp * (.6 + rP() * .7)) PK.push({ x, z: R.zc + (rP() - .5) * R.rz * .6, h: R.h * (.7 + rP() * .5), rx: R.sp * (.7 + rP() * .6), rz: R.rz });
    const MF = mountainField({ seed: R.seed, scale: R.zc * .3, oct: 6, warp: .3, peaks: PK });
    const hh = (x, z) => MF(x, z) * (.16 + .84 * Math.exp(-Math.pow((x / z - R.cx) / R.gw, 2)));
    w.raster({ tag: R.tag, z0: R.zc - R.rz * 1.3, z1: R.zc + R.rz * 1.6, step: .0012, minStep: 1, scale: .75, top: 0, bottom: WY + 8, h: hh,
      col: R.tag === "r1" ? col1 : col2, tone: rgbTone(T), fog: HZ, fogK: R.tag === "r1" ? .00014 : .00009, amb: NIGHT ? .56 : .5, light: LIGHT }); });

  /* ---------- the snow slope ---------- */
  w.terrain({ x0: z => -z * .95 - 2, x1: z => z * .95 + 2, z0: 2.2, z1: 900, nx: 130, nz: 100, shade: .3, h: ground,
    col: (x, y, z) => { const n = N3(x / 14, z / 14) * .5 + N2(x / 3, z / 3) * .3; return mix(mix("#fffaf8", "#c4d0ee", sm(.5 - n * .9) * .5), "#f0e8f0", Math.abs(N1(x / 2, z / 2)) * .2); } });

  // the track: packed snow zigzagging up from the lower right to the tower door
  const DOORZ = CZ - 5 - 1.2 - 3.2, DOORX = CX;
  const trailX = z => { const t = Math.max(0, Math.min(1, (z - 6) / (DOORZ - 6))); return DOORX + 17 * Math.pow(1 - t, 1.5) + 3.6 * Math.sin(z / 5.2) * Math.pow(1 - t, .8) * sm(t * 3); };
  for (let z = 6; z < DOORZ; z *= 1.04) { const z2 = Math.min(DOORZ, z * 1.04), a = trailX(z), b = trailX(z2), ww = .85 + .15 * Math.min(1, z / 40);
    w.add([{ P: [[a - ww, ground(a, z) + .03, z], [a + ww, ground(a, z) + .03, z], [b + ww, ground(b, z2) + .03, z2], [b - ww, ground(b, z2) + .03, z2]], c: "#e2e8f6", up: true, sh: .1 }], { bias: -.02 });
    [-.4, .4].forEach(o => w.add([{ P: [[a + o - .12, ground(a, z) + .05, z], [a + o + .12, ground(a, z) + .05, z], [b + o + .12, ground(b, z2) + .05, z2], [b + o - .12, ground(b, z2) + .05, z2]], c: "#a9bbdc", up: true, sh: .1 }], { bias: -.04 })); }
  // snow poles along the track's upper edge, red-tipped
  for (let z = 24; z < DOORZ - 2; z += 5.2) { const x = trailX(z) - 1.6, y = ground(x, z);
    w.add([{ P: [[x, y - .05, z], [x, y + 1.9, z]], c: "#4c3a2a", ln: .1, min: .9 }, { P: [[x, y + 1.55, z], [x, y + 1.9, z]], c: "#d83a2a", ln: .13, min: 1.2, bias: 1 }], { key: z - .02 }); }

  /* ---------- firs ---------- */
  const G = ["#0e2420", "#16382f", "#1f4a3c", "#2b5e4a", "#3c7660", "#4e8c74"];
  const fir = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog));
    const n = hp > 300 ? 13 : hp > 150 ? 11 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    const SN = [C("#fffaf6"), C("#e8e6f4"), C("#b6c6e4"), C("#8fa4cc")];
    let g = `<ellipse cx="${F(px + hp * .42)}" cy="${F(py + hp * .01)}" rx="${F(hp * .46)}" ry="${F(Math.max(1, hp * .026))}" fill="${NIGHT ? "#02061a" : "#5a72a8"}" opacity=".3"/>`;
    g += `<path d="M${F(px - hp * .02)},${F(py)} L${F(px - hp * .008)},${F(py - hp * .35)} L${F(px + hp * .008)},${F(py - hp * .35)} L${F(px + hp * .02)},${F(py)}Z" fill="${C("#3a2a24")}"/>`;
    const lean = (rr() - .5) * hp * .02;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n, apx = px + lean * (1 - i / n), y0 = py - hp * (1 - i * (.88 / n)), th = hp * (.88 / n) * 1.95;
      const wd = hp * (.06 + .215 * t) * (.88 + rr() * .26), y1 = y0 + th;
      const m = hp > 70 ? 7 : 4, jag = [];
      for (let j = 0; j <= m; j++) { const u = j / m; jag.push([apx + wd - 2 * wd * u + (rr() - .5) * wd * .06, y1 - th * .05 + (j % 2 ? -th * .13 : th * .05) * (j && j < m ? 1 : .3) + (rr() - .5) * th * .04]); }
      const eR = [apx + wd * .5, y0 + th * .5], eL = [apx - wd * .5, y0 + th * .5];
      const sil = `M${F(apx)},${F(y0)} L${F(eR[0])},${F(eR[1])} ` + jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(eL[0])},${F(eL[1])}Z`;
      g += `<path d="${sil}" fill="${C(G[1])}"/>`;
      const half = `M${F(apx)},${F(y0)} L${F(eL[0])},${F(eL[1])} ` + jag.slice(Math.ceil(m / 2)).reverse().map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(apx)},${F(y1)}Z`;
      g += `<path d="${half}" fill="${C(G[3])}" opacity=".78"/>`;
      g += `<path d="M${F(jag[0][0])},${F(jag[0][1])} ` + jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(apx)},${F(y1 - th * .2)}Z" fill="${C(G[0])}" opacity=".55"/>`;
      const sR = [apx + wd * .62, y0 + th * .6], sL = [apx - wd * .62, y0 + th * .6];
      const cap = `M${F(apx)},${F(y0)} L${F(sR[0])},${F(sR[1])} L${F(apx + wd * .3)},${F(y0 + th * .5)} L${F(apx + wd * .1)},${F(y0 + th * .62)} L${F(apx - wd * .22)},${F(y0 + th * .5)} L${F(apx - wd * .36)},${F(y0 + th * .6)} L${F(sL[0])},${F(sL[1])}Z`;
      g += `<path d="${cap}" fill="${SN[2]}"/>`;
      g += `<path d="M${F(apx)},${F(y0)} L${F(sL[0])},${F(sL[1])} L${F(apx - wd * .36)},${F(y0 + th * .6)} L${F(apx - wd * .22)},${F(y0 + th * .5)} L${F(apx)},${F(y0 + th * .34)}Z" fill="${SN[0]}"/>`;
      if (hp > 70) for (let q = 0; q < 3; q++) { const u = (q - 1) * .55 + (rr() - .5) * .2, bx = apx + wd * u * .9, by = y1 - th * .12 + (rr() - .5) * th * .06;
        g += `<path d="${blobP(bx, by, wd * (.16 + rr() * .1), th * .075, 6, rr)}" fill="${u < 0 ? SN[0] : SN[1]}"/>`; }
      if (hp > 150) for (let q = 0; q < 10; q++) { const u = rr() * 2 - 1, v = .25 + rr() * .6, bx = apx + u * wd * v * .85, by = y0 + th * v * .95;
        g += `<path d="M${F(bx)},${F(by)} l${F((u < 0 ? -1 : 1) * wd * .1)},${F(th * .09)}" stroke="${C(u < 0 ? G[5] : G[2])}" stroke-width="${F(Math.max(.6, hp * .0035))}" stroke-linecap="round"/>`; }
    }
    g += `<path d="M${F(px + lean * .1)},${F(py - hp * .985)} l0,${F(-hp * .03)}" stroke="${C("#2a4a3c")}" stroke-width="${F(Math.max(.8, hp * .006))}"/>`;
    return `<g filter="url(#acLeafy)">${g}</g>`; };
  const treeAt = (x, z, h, bias = 0) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, bias, fn: (px, py, k, fog) => fir(px, py, Math.min(h * k, py - 200), fog, rr) }); };

  // the forest: dense on both flanks, open on the knoll, along the track and over the hamlet's meadow
  for (let i = 0; i < 620; i++) { const z = 70 + Math.pow(r(), .8) * 640, x = (r() - .5) * 2.8 * z, u = sx(x, z);
    if (u < -60 || u > W + 60) continue;
    if (z < 150 && Math.abs(x - CX) < 24 + r() * 4) continue;
    if (z < 260 && x > 12 && x < 100 && z > 96) continue;               // hamlet meadow
    if (z < 120 && Math.abs(x - trailX(Math.min(z, DOORZ))) < 6) continue;
    if (N2(x / 120, z / 120) < -.42 && z > 130) continue;
    treeAt(x, z, (10 + r() * 8) * (.75 + .25 * sm(z / 160))); }
  // framing young firs in the lower corners
  [[-12, 20, 4.6], [-19, 28, 5.4], [18, 24, 4.2], [26, 38, 5.2]].forEach(([x, z, h]) => treeAt(x, z, h, -3));
  // a few older firs beside the chapel knoll, sparse
  [[-19, 84, 10], [-23, 92, 12], [8, 98, 9]].forEach(([x, z, h]) => treeAt(x, z, h, 1));

  // the lit Christmas fir beside the track
  const XT = { x: trailX(46) + 5.2, z: 46, h: 5.6 };
  { const rr = rng(seed + 77), y = ground(XT.x, XT.z);
    w.sprite({ x: XT.x, z: XT.z, y, bias: -4, fn: (px, py, k, fog) => {
      const hp = XT.h * k; let g = fir(px, py, hp, fog, rr);
      const cols = ["#ff5a4a", "#ffd24a", "#5ac8ff", "#ff9a3a", "#8aff8a", "#ff7ad0"];
      for (let i = 0; i < 40; i++) { const t = .1 + .85 * (i / 39), ang = i * 2.4, rad = hp * (.03 + .2 * (1 - t)) * .8 * (1 - .15 * ((i * 7) % 3)),
        bx = px + Math.sin(ang) * rad, by = py - hp * (1 - t * .86) + hp * .08;
        const c = cols[i % cols.length], R = Math.max(.8, hp * .0075);
        if (NIGHT) g += `<circle cx="${F(bx)}" cy="${F(by)}" r="${F(R * 4.5)}" fill="${c}" opacity=".16"/>`;
        g += `<circle cx="${F(bx)}" cy="${F(by)}" r="${F(R)}" fill="${NIGHT ? mix(c, "#ffffff", .5) : T(c)}"/>`; }
      const sx0 = px, sy0 = py - hp * 1.02;
      if (NIGHT) g += `<circle cx="${F(sx0)}" cy="${F(sy0)}" r="${F(hp * .09)}" fill="url(#acGlow)"/>`;
      g += `<path d="M${F(sx0)},${F(sy0 - hp * .04)} l${F(hp * .012)},${F(hp * .03)} l${F(hp * .03)},${F(hp * .002)} l${F(-hp * .024)},${F(hp * .02)} l${F(hp * .01)},${F(hp * .035)} l${F(-hp * .028)},${F(-hp * .02)} l${F(-hp * .028)},${F(hp * .02)} l${F(hp * .01)},${F(-hp * .035)} l${F(-hp * .024)},${F(-hp * .02)} l${F(hp * .03)},${F(-hp * .002)}Z" fill="${NIGHT ? "#fff0b0" : "#e8b830"}"/>`;
      return g; } });
    if (NIGHT) w.sprite({ x: XT.x, z: XT.z - 1, y, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 5)}" ry="${F(k * .5)}" fill="url(#acPool)"/>` }); }

  /* ---------- the chapel ---------- */
  const YAW = -15, CW = 6.4, CD = 10, CH = 3.8, CR = 3.2;
  const CY0 = Math.max(ground(CX - 4, CZ - 6), ground(CX + 4, CZ - 6), ground(CX - 4, CZ + 6), ground(CX + 4, CZ + 6), ground(CX, CZ));
  const WALL = "#f4eee4", WOOD = "#5a4030", SNOWR = "#f4f6fc";
  const cwin = (q, u, v0, v1, ww) => {
    q(u - ww - .14, v0 - .14, u + ww + .14, v1 + .1, "#e0d8c8", { off: .05 });
    q(u - ww, v0, u + ww, v1, NIGHT ? LAMP : "#2e4254", { off: .06, glow: NIGHT });
    q(u - ww * .62, v1, u + ww * .62, v1 + .28, NIGHT ? LAMP : "#2e4254", { off: .06, glow: NIGHT });
    q(u - ww * .26, v1 + .28, u + ww * .26, v1 + .5, NIGHT ? LAMP : "#2e4254", { off: .06, glow: NIGHT });
    if (!NIGHT) q(u - ww, (v0 + v1) / 2, u, v1, "#b4c8dc", { off: .065, op: .38 });
    q(u - .03, v0, u + .03, v1 + .4, WOOD, { off: .07 }); q(u - ww, (v0 + v1) / 2 - .03, u + ww, (v0 + v1) / 2 + .03, WOOD, { off: .07 });
    q(u - ww - .2, v0 - .26, u + ww + .2, v0 - .12, "#f4f8ff", { off: .08 }); };
  w.house({ x: CX, z: CZ, y: CY0, yaw: YAW, w: CW, d: CD, h: CH, rh: CR, gable: true, clap: false, win: () => false, door: false,
    wall: WALL, roof: SNOWR, trim: "#d8cfc0", shingle: false, rng: rl, fy: ground(CX, CZ - 6) - CY0 - .25, stone: "#9a9288", ao: false,
    extra: (n, q, len) => {
      // a plinth band and plaster shading
      q(0, 0, len, .5, "#b8b0a2", { off: .02 });
      if (n === "left" || n === "right") [.2, .43, .66, .86].forEach(t => cwin(q, len * t, 1.2, 2.9, .42));
      if (n === "front") cwin(q, len / 2, CH + .9, CH + 2.3, .38);
      if (n === "back") cwin(q, len / 2, 1.4, 3, .42); } });
  const LP = w.frame({ x: CX, z: CZ, y: CY0, yaw: YAW }).P;
  // the bell tower in front of the nave: plastered shaft, louvred belfry, slate spire, gilt cross
  const TW = 3, TH = 7.4, tp = LP([0, 0, -CD / 2 - 1.3]), tfy = ground(tp[0], tp[2]);
  { const tf = (u, v, ww, hh, c, off = .05) => [[-ww / 2 + u, v, -TW / 2 - off], [-ww / 2 + u + ww, v, -TW / 2 - off], [-ww / 2 + u + ww, v + hh, -TW / 2 - off], [-ww / 2 + u, v + hh, -TW / 2 - off]];
    const side = (Pf, face, ax) => { const d = [];
      const add = (u0, v0, u1, v1, c) => d.push({ P: [ax(u0, v0), ax(u1, v0), ax(u1, v1), ax(u0, v1)].map(Pf), c });
      if (face === 0) { add(.9, 0, 2.1, 2.4, WOOD); add(1.0, 0, 2.0, 2.3, "#2e1e14"); add(1.3, 2.4, 1.7, 2.8, WOOD);
        add(1.2, 3.6, 1.8, 5.0, NIGHT ? LAMP : "#2e4254"); add(1.3, 5.0, 1.7, 5.3, NIGHT ? LAMP : "#2e4254");
        add(.7, 6.0, 2.3, 7.1, "#d8cfc0"); add(.85, 6.1, 2.15, 7.0, "#2a2630"); for (let v = 6.2; v < 7; v += .2) add(.85, v, 2.15, v + .06, "#4a4650"); }
      else { add(1.0, 3.6, 2.0, 5.0, NIGHT ? LAMP : "#2e4254"); add(.7, 6.0, 2.3, 7.1, "#d8cfc0"); add(.85, 6.1, 2.15, 7.0, "#2a2630"); }
      return d; };
    void tf;
    w.box({ x: tp[0], z: tp[2], y: tfy - .3, yaw: YAW, w: TW, d: TW, h: TH + .3, c: WALL, top: "#d8cfc0", bias: -3, dec: (fc, Pf) => {
      fc[0].dec = side(Pf, 0, (u, v) => [-TW / 2 + u, v + .3, -TW / 2 - .02]);
      fc[1].dec = side(Pf, 1, (u, v) => [TW / 2 + .02, v + .3, -TW / 2 + u]);
      fc[3].dec = side(Pf, 3, (u, v) => [-TW / 2 - .02, v + .3, TW / 2 - u]); } });
    // the spire
    w.cyl({ x: tp[0], z: tp[2], y: tfy + TH, r0: TW * .74, r1: .05, h: 4.3, n: 8, c: NIGHT ? "#2a3040" : "#566078", top: false, bias: -3.5, rot: Math.PI / 8 + YAW * Math.PI / 180 });
    w.cyl({ x: tp[0], z: tp[2], y: tfy + TH, r0: TW * .74, r1: TW * .66, h: .35, n: 8, c: "#f4f6fc", bias: -3.6, rot: Math.PI / 8 + YAW * Math.PI / 180 });
    w.sprite({ x: tp[0], z: tp[2], y: tfy + TH + 4.3, bias: -9, fn: (px, py, k) => `<path d="M${F(px)},${F(py + k * .1)} L${F(px)},${F(py - k * 1.1)} M${F(px - k * .32)},${F(py - k * .7)} L${F(px + k * .32)},${F(py - k * .7)}" stroke="${NIGHT ? "#fff0b0" : "#d8a830"}" stroke-width="${F(Math.max(1.2, k * .13))}" stroke-linecap="round"/><circle cx="${F(px)}" cy="${F(py - k * .35)}" r="${F(k * .1)}" fill="${NIGHT ? "#fff0b0" : "#d8a830"}"/>` }); }
  // snow along the nave's eaves
  { const ov = .35, sl = CR / (CW / 2), Y0 = CH - ov * sl, B = CD / 2 + ov;
    [-1, 1].forEach(sd => w.add([{ P: [LP([sd * (CW / 2 + ov), Y0 + .05, -B]), LP([sd * (CW / 2 + ov), Y0 + .05, B])], c: "#fbfdff", ln: .36, min: 1 }], { bias: -2 })); }
  // lantern at the door
  { const q = LP([1.9, 2.6, -CD / 2 - 2.9]);
    w.sprite({ x: q[0], z: q[2], y: q[1], bias: -9, fn: (px, py, k) => (NIGHT ? `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2)}" fill="url(#acGlow)" opacity=".7"/>` : "") + `<rect x="${F(px - k * .13)}" y="${F(py - k * .2)}" width="${F(k * .26)}" height="${F(k * .4)}" fill="${NIGHT ? "#ffe8a8" : "#2a2824"}" stroke="#2a2824" stroke-width="${F(k * .05)}"/>` }); }
  // a graveyard hint: a low wall and three iron crosses on the left of the knoll
  { const wl = [[CX - 9, CZ - 9], [CX - 15, CZ - 3], [CX - 15, CZ + 7]];
    for (let i = 0; i < wl.length - 1; i++) { const [xa, za] = wl[i], [xb, zb] = wl[i + 1], ya = ground(xa, za), yb = ground(xb, zb);
      w.add([{ P: [[xa, ya + .05, za], [xb, yb + .05, zb]], c: "#7a7672", ln: .55, min: 1.2 }, { P: [[xa, ya + .4, za], [xb, yb + .4, zb]], c: "#f4f8ff", ln: .3, min: 1, bias: 1 }], { key: Math.min(za, zb) }); }
    [[CX - 11.5, CZ - 5.5], [CX - 12.8, CZ - 1], [CX - 9.5, CZ - 1.6]].forEach(([x, z], i) => w.sprite({ x, z, y: ground(x, z), bias: -2, fn: (px, py, k) => `<ellipse cx="${F(px + k * .3)}" cy="${F(py)}" rx="${F(k * .6)}" ry="${F(k * .06)}" fill="#5a72a8" opacity=".3"/><path d="M${F(px)},${F(py)} L${F(px)},${F(py - k * (1.15 + i * .1))} M${F(px - k * .26)},${F(py - k * (.85 + i * .1))} L${F(px + k * .26)},${F(py - k * (.85 + i * .1))}" stroke="${T("#2a2824")}" stroke-width="${F(Math.max(1, k * .09))}" stroke-linecap="round"/><path d="M${F(px - k * .3)},${F(py - k * (1.2 + i * .1))} L${F(px + k * .3)},${F(py - k * (1.2 + i * .1))}" stroke="#f4f8ff" stroke-width="${F(Math.max(.8, k * .06))}"/>` })); }

  /* ---------- the hay barn and the hamlet ---------- */
  const place = (x, z, yaw, o) => { const hw = (o.w || 7) / 2 * .9, ys = [ground(x - hw, z - 3), ground(x + hw, z - 3), ground(x - hw, z + 3), ground(x + hw, z + 3), ground(x, z)], y0 = Math.max(...ys);
    return { x, z, y: y0, yaw, fy: Math.min(-.3, Math.min(...ys) - y0 - .15), ...o }; };
  const WOODS = ["#6a4a30", "#7a5838", "#5e402a", "#84603c", "#8a6a48"];
  w.house(place(trailX(40) + 18, 58, -28, { w: 5.4, d: 4.4, h: 2.8, rh: 2.1, gable: true, clap: false, win: () => false, door: false, wall: "#6a4a30", roof: SNOWR, trim: "#4c3624", shingle: false, rng: rl, stone: "#8e8678",
    extra: (n, q, len) => { for (let v = .06; v < 2.8; v += .5) q(0, v, len, Math.min(2.8, v + .06), "#3a2a1c", { off: .03, op: .5 });
      if (n === "front") { q(len / 2 - 1, 0, len / 2 + 1, 2.2, "#3a2a1c", { off: .05 }); q(len / 2 - 1, 0, len / 2 + 1, 2.2, "#4a3626", { off: .06, op: .6 }); } } }));
  // hamlet chalets across the valley: varied timber and plaster houses with deep snow roofs
  [[36, 128, -24], [54, 150, -18], [28, 164, -10], [72, 180, -22], [46, 206, -16], [88, 150, -30], [62, 226, -12], [-44, 210, 20], [-62, 180, 24]].forEach(([x, z, yaw], i) => {
    const o = w.randomHouse(rh, { x, z, yaw, rng: rh, kind: "cottage" }), wl = i % 3 === 2 ? "#f0e8d8" : WOODS[Math.floor(rh() * WOODS.length)];
    w.house(place(x, z, yaw, { ...o, wall: wl, roof: SNOWR, roof3: "gable", gable: true, trim: "#4c3624", shut: i % 2 ? "#2a3a32" : "#7a2a22", shingle: false, clap: i % 3 === 2, chimC: "#8a8278", rh: 2.4 + rh() * 1.2, h: 3.2 + rh() * 2.2 })); });

  /* ---------- window light on the snow ---------- */
  if (NIGHT) {
    [[0, -CD / 2 - 3.6, 4.6]].forEach(([x, z, R]) => { const q = LP([x, 0, z]);
      w.sprite({ x: q[0], z: q[2] - .1, y: ground(q[0], q[2]), bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * R * 1.5)}" ry="${F(k * R * .14)}" fill="url(#acPool)"/>` }); });
    [.2, .43, .66, .86].forEach(t => { const q = LP([CW / 2 + .05, 2.1, -CD / 2 + CD * t]);
      w.sprite({ x: q[0], z: q[2] - .1, y: q[1], bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2)}" fill="url(#acGlow)" opacity=".4"/>` }); });
    { const q = LP([0, 4.4, -CD / 2 - 2.9]); w.sprite({ x: q[0], z: q[2] - .1, y: q[1], bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.2)}" fill="url(#acGlow)" opacity=".5"/>` }); }
  }

  /* ---------- snow-grain sparkle in the near slope ---------- */
  { let sp = "";
    for (let i = 0; i < 260; i++) { const z = 5 + Math.pow(rg(), 1.6) * 55, x = (rg() * 2 - 1) * z * .9, p = w.proj([x, ground(x, z), z]);
      if (p[1] < WY + 4 || p[1] > 715) continue;
      sp += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(.6 + rg() * 1.0)}" fill="${NIGHT ? "#d8e4ff" : "#ffffff"}" opacity="${F(.35 + rg() * .5)}"/>`; }
    w.sprite({ x: 0, z: 4, y: 0, bias: -20, fn: () => `<g class="sparkle">${sp}</g>` }); }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#acWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#acMist)" opacity="${NIGHT ? op * .55 : op}"/></g>`;
  ["r2", "r1"].forEach((t, i) => {
    s += w.draw({ where: o => o.tag === t });
    s += mist([330, 372][i], WY + 6, [.62, .68][i]); });
  s += w.draw({ where: o => !o.raster });
  // chimney smoke from the nearest chalet is skipped; the hamlet's own roofs carry the story
  if (NIGHT) s += `<defs><linearGradient id="acDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".5"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#acDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#acPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
