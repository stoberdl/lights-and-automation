/* Snowy Pines Lodge: a timber lodge in a snowed-in clearing on a winter afternoon.
   A steep-roofed log lodge with a stone chimney, a covered porch hung with coloured
   bulbs, a lit Christmas fir beside it and a wing to the left stands across an open
   snow meadow. A packed trail winds in from the lower left past a lamp post and a
   post-and-rail fence; snow-laden firs close the clearing and two snowy ranges rise
   behind in blue haze. Young firs frame the lower corners.
   All land and objects are placed in metres with world3d(); the ranges are rasters
   with mist between them.
   opts.time === "night": moonlit snow, every window and the bulb strings lit, the
   Christmas fir glowing, stars over the ranges.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor(), hexRGB() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function snowyPinesLodgeArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 6417;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 424, EYE = 1.8, FL = 2000;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .4), "#0a1436", .62) : c;
  const HZ = NIGHT ? "#1c2a56" : "#cfdcee", RIM = NIGHT ? "#b8c8f0" : "#f4f8ff", LAMP = "#ffc868", SHADE = NIGHT ? "#050a1c" : "#6f86b8";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const cl = v => Math.max(0, Math.min(.999, v));
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .8 + rr() * .35; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02051a"/><stop offset=".5" stop-color="#0a1840"/><stop offset=".86" stop-color="#1c2e62"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#78a2d0"/><stop offset=".42" stop-color="#b0cde8"/><stop offset=".8" stop-color="#e8ecf0"/><stop offset="1" stop-color="#f8e8d0"/>`;
  const LX = -140, LY = 300;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0cc" stop-opacity=".9"/><stop offset=".25" stop-color="#ffe2b0" stop-opacity=".45"/><stop offset=".6" stop-color="#ffdca0" stop-opacity=".12"/><stop offset="1" stop-color="#ffdca0" stop-opacity="0"/>`;
  let s = `<defs id="slDefs">
    <linearGradient id="slSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="slLight" cx="${LX}" cy="${LY}" r="1700" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="slMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="slGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <radialGradient id="slPool"><stop offset="0" stop-color="#ffc070" stop-opacity=".5"/><stop offset=".55" stop-color="#ffb060" stop-opacity=".14"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>
    <radialGradient id="slMoon"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".5"/><stop offset=".3" stop-color="#9fb8f0" stop-opacity=".16"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
    <filter id="slCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="slPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="slSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="slWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="slPuff" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="15" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="slLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#slSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 900; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 390, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 420)))}"/>`; }
    s += `<circle cx="1440" cy="105" r="190" fill="url(#slMoon)"/><circle cx="1440" cy="105" r="30" fill="#f2f0e2"/><circle cx="1430" cy="97" r="6" fill="#c8c8b8" opacity=".45"/><circle cx="1450" cy="115" r="4.5" fill="#c8c8b8" opacity=".4"/><circle cx="1448" cy="91" r="3.5" fill="#c8c8b8" opacity=".35"/>`;
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#slLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#slSoft)">`;
    for (let k = 0; k < 6; k++) { const a = -.12 + k * .06, L = 2300;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin winter stratus ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#slCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .02 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .025)}" fill="#14204a" opacity=".6"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#c9d2e4" opacity=".8"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .42)}" fill="#e2e8f2" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .4)}" fill="#fbfaf6" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#fff6e0"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .66}">` + cloud(560, 110, 420, "drift1") + cloud(1280, 66, 250, "drift2") + cloud(1950, 150, 440, "drift3") + cloud(2400, 70, 230, "drift1") + cloud(180, 214, 240, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const w = world3d({ h: EYE, hy: WY, f: FL, light: NIGHT ? [.3, .8, -.2] : [-.62, .42, -.55], tone: T, fog: HZ, fogK: .00022,
    shadow: SHADE, rim: RIM, shade: .55, hi: .08, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const ground = (x, z) => .6 + .32 * N1(x / 20, z / 20) * sm(z / 10) + .07 * N2(x / 4, z / 4) * sm(z / 6) + 7 * sm((z - 260) / 500);

  /* ---------- two snowy ranges, each its own raster so mist can lie between ---------- */
  const ranges = [
    { tag: "r2", zc: 9600, h: 1050, sp: 2600, rz: 1900, xs: 26000, seed: 4471, cx: -.1 },
    { tag: "r1", zc: 3900, h: 470, sp: 900, rz: 700, xs: 9000, seed: 9013, cx: -.04 } ];
  const col2 = mountainColor({ seed: 71, snow: 120, tree: 520, forest: "#2a4a4e", rock: "#7a8498", rock2: "#565e72", snowC: "#f6f8fc" });
  const col1 = mountainColor({ seed: 73, snow: 60, tree: 380, forest: "#27483f", rock: "#7a8498", rock2: "#565e72", snowC: "#f6f8fc" });
  ranges.forEach(R => { const rP = rng(R.seed), PK = [];
    for (let x = -R.xs; x < R.xs; x += R.sp * (.6 + rP() * .7)) PK.push({ x, z: R.zc + (rP() - .5) * R.rz * .6, h: R.h * (.8 + rP() * .4), rx: R.sp * (.8 + rP() * .7), rz: R.rz });
    const MF = mountainField({ seed: R.seed, scale: R.zc * .34, oct: 6, warp: .3, peaks: PK });
    const hh = (x, z) => MF(x, z) * (.4 + .5 * Math.exp(-Math.pow((x / z - R.cx) / .15, 2)));
    w.raster({ tag: R.tag, z0: R.zc - R.rz * 1.3, z1: R.zc + R.rz * 1.6, step: .0012, minStep: 1, scale: .75, top: 60, bottom: WY + 8, h: hh,
      col: R.tag === "r1" ? col1 : col2, tone: rgbTone(T), fog: HZ, fogK: .00012, amb: NIGHT ? .56 : .5, light: NIGHT ? [.3, .8, -.2] : [-.62, .42, -.55] }); });

  /* ---------- the snow meadow ---------- */
  w.terrain({ x0: z => -z * .95 - 2, x1: z => z * .95 + 2, z0: 2.2, z1: 900, nx: 130, nz: 100, shade: .3, h: ground,
    col: (x, y, z) => { const n = N3(x / 14, z / 14) * .5 + N2(x / 3, z / 3) * .3; return mix(mix("#fdfeff", "#c4d4ee", sm(.5 - n * .9) * .5), "#e8eef8", Math.abs(N1(x / 2, z / 2)) * .2); } });

  // trail: packed snow from the lower left to the porch step, with two shallow ruts
  const trailX = z => 3.2 - 10 * Math.pow(Math.max(0, (52 - z) / 46), 1.5) + 1.4 * Math.sin(z / 7) * Math.min(1, (52 - z) / 25);
  for (let z = 6; z < 52; z *= 1.045) { const z2 = Math.min(52, z * 1.045), a = trailX(z), b = trailX(z2), ww = .9 + 0 * z;
    w.add([{ P: [[a - ww, ground(a, z) + .03, z], [a + ww, ground(a, z) + .03, z], [b + ww, ground(b, z2) + .03, z2], [b - ww, ground(b, z2) + .03, z2]], c: "#dde6f4", up: true, sh: .1 }], { bias: -.02 });
    [-.42, .42].forEach(o => w.add([{ P: [[a + o - .13, ground(a, z) + .05, z], [a + o + .13, ground(a, z) + .05, z], [b + o + .13, ground(b, z2) + .05, z2], [b + o - .13, ground(b, z2) + .05, z2]], c: "#a9bbdc", up: true, sh: .1 }], { bias: -.04 })); }

  /* ---------- firs ---------- */
  const G = ["#0e2420", "#16382f", "#1f4a3c", "#2b5e4a", "#3c7660", "#4e8c74"];
  const lightL = NIGHT ? -.3 : -1;       // lit side of every tree (the sun is on the left)
  const fir = (px, py, hp, fog, rr, o = {}) => {
    const C = c => T(mix(c, HZ, fog));
    const n = hp > 300 ? 13 : hp > 150 ? 11 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    const SN = [C("#f8faff"), C("#e2eaf8"), C("#b6c6e4"), C("#8fa4cc")];
    let g = `<ellipse cx="${F(px + hp * .42)}" cy="${F(py + hp * .01)}" rx="${F(hp * .46)}" ry="${F(Math.max(1, hp * .026))}" fill="${NIGHT ? "#02061a" : "#5a72a8"}" opacity="${NIGHT ? .3 : .3}"/>`;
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
      // snow lying on the upper surface: lit white on the left, blue-grey on the right, lumps at the skirt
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
    return `<g filter="url(#slLeafy)">${g}</g>`; };
  const treeAt = (x, z, h, o = {}) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, bias: o.bias || 0, fn: (px, py, k, fog) => fir(px, py, Math.min(h * k, py - 232), fog, rr, o) }); };

  // the forest wall closing the clearing (kept low enough to clear the text corners)
  for (let i = 0; i < 640; i++) { const z = 74 + Math.pow(r(), .82) * 620, x = (r() - .5) * 2.8 * z, u = sx(x, z);
    if (u < -60 || u > W + 60) continue;
    if (z < 112 && Math.abs(x - 3) < 24 + r() * 5) continue;
    if (z < 150 && Math.abs(x - 3) < 7) continue;
    if (N2(x / 120, z / 120) < -.4 && z > 120) continue;
    treeAt(x, z, (11 + r() * 8) * (.75 + .25 * sm(z / 160))); }
  // framing young firs in the lower corners
  [[-10.5, 24, 4.4], [-17, 30, 5.2], [16, 27, 3.9], [24, 40, 5]].forEach(([x, z, h]) => treeAt(x, z, h, { bias: -3 }));
  // the lit Christmas fir beside the lodge
  const XT = { x: 12.5, z: 56, h: 7.2 };
  { const rr = rng(seed + 77), y = ground(XT.x, XT.z);
    w.sprite({ x: XT.x, z: XT.z, y, bias: -4, fn: (px, py, k, fog) => {
      const hp = XT.h * k; let g = fir(px, py, hp, fog, rr);
      const cols = ["#ff5a4a", "#ffd24a", "#5ac8ff", "#ff9a3a", "#8aff8a", "#ff7ad0"];
      for (let i = 0; i < 46; i++) { const t = .1 + .85 * (i / 45), ang = i * 2.4, wdT = hp * (.06 + .215 * (1 - (1 - t))) * 0, rad = hp * (.03 + .2 * (1 - t)) * .8 * (1 - .15 * ((i * 7) % 3)),
        bx = px + Math.sin(ang) * rad, by = py - hp * (1 - t * .86) + hp * .08;
        const c = cols[i % cols.length], R = Math.max(.8, hp * .0075);
        if (NIGHT) g += `<circle cx="${F(bx)}" cy="${F(by)}" r="${F(R * 4.5)}" fill="${c}" opacity=".16"/>`;
        g += `<circle cx="${F(bx)}" cy="${F(by)}" r="${F(R)}" fill="${NIGHT ? mix(c, "#ffffff", .5) : T(c)}"/>`; }
      const sx0 = px, sy0 = py - hp * 1.02;
      if (NIGHT) g += `<circle cx="${F(sx0)}" cy="${F(sy0)}" r="${F(hp * .09)}" fill="url(#slGlow)"/>`;
      g += `<path d="M${F(sx0)},${F(sy0 - hp * .04)} l${F(hp * .012)},${F(hp * .03)} l${F(hp * .03)},${F(hp * .002)} l${F(-hp * .024)},${F(hp * .02)} l${F(hp * .01)},${F(hp * .035)} l${F(-hp * .028)},${F(-hp * .02)} l${F(-hp * .028)},${F(hp * .02)} l${F(hp * .01)},${F(-hp * .035)} l${F(-hp * .024)},${F(-hp * .02)} l${F(hp * .03)},${F(-hp * .002)}Z" fill="${NIGHT ? "#fff0b0" : "#e8b830"}"/>`;
      return g; } }); }

  /* ---------- the lodge ---------- */
  const LX0 = 3, LZ = 64, LY0 = ground(LX0, LZ), YAW = 16, LW = 12, LD = 9, LH = 4, LR = 4.6;
  const LOGS = ["#6a4a30", "#7a5838", "#5e402a", "#84603c", "#704e32"], CHINK = "#c8b898";
  const logWall = (n, q, len) => {
    q(0, 0, len, LH, CHINK, { off: .02 });
    for (let v = .06; v < LH - .1; v += .4) { const c = LOGS[Math.floor(rl() * LOGS.length)];
      q(0, v, len, Math.min(LH, v + .32), c, { off: .03 });
      q(0, v + .22, len, Math.min(LH, v + .32), mix(c, "#d0b890", .42), { off: .035 });
      for (let j = 0; j < 3; j++) { const u = rl() * (len - 1), L = .6 + rl() * 1.8; q(u, v + .05 + rl() * .1, Math.min(len, u + L), v + .08 + rl() * .1, mix(c, "#1a120c", .45), { off: .036, op: .6 }); }
      // log ends project past the corners
      if (n !== "back") { q(0, v, .3, Math.min(LH, v + .32), mix(c, "#e0c898", .35), { off: .045 }); q(len - .3, v, len, Math.min(LH, v + .32), mix(c, "#e0c898", .35), { off: .045 }); } } };
  const win = (q, u, v0, v1, ww) => {
    q(u - ww - .12, v0 - .12, u + ww + .12, v1 + .12, "#4c3624", { off: .05 });
    q(u - ww, v0, u + ww, v1, NIGHT ? LAMP : "#2e4254", { off: .06, glow: NIGHT });
    if (!NIGHT) q(u - ww, (v0 + v1) / 2, u, v1, "#b4c8dc", { off: .065, op: .38 });
    q(u - .03, v0, u + .03, v1, "#3c2a1c", { off: .07 }); q(u - ww, (v0 + v1) / 2 - .03, u + ww, (v0 + v1) / 2 + .03, "#3c2a1c", { off: .07 });
    q(u - ww - .2, v1 + .12, u + ww + .2, v1 + .3, "#f4f8ff", { off: .08 }); q(u - ww - .2, v0 - .26, u + ww + .2, v0 - .12, "#f4f8ff", { off: .08 }); };
  w.house({ x: LX0, z: LZ, y: LY0, yaw: YAW, w: LW, d: LD, h: LH, rh: LR, gable: true, clap: false, win: () => false, door: false,
    wall: "#7a5a3c", roof: "#f0f4fa", trim: "#4c3624", shingle: false, rng: rl, fy: -.3, stone: "#8e8678", porch: true, porchW: 4.6, porchC: "#8a6a48",
    extra: (n, q, len) => {
      logWall(n, q, len);
      if (n === "front") {
        const um = len / 2;
        q(um - .72, .4, um + .72, 2.55, "#4c3624", { off: .05 }); q(um - .6, .4, um + .6, 2.45, "#2a1a10", { off: .06 });
        q(um - .02, .4, um + .02, 2.45, "#4c3624", { off: .07 });
        win(q, len * .17, 1.1, 2.7, .65); win(q, len * .83, 1.1, 2.7, .65);
        win(q, len * .31, 1.1, 2.7, .0 + .5); win(q, len * .69, 1.1, 2.7, .5);
        win(q, um, LH + .9, LH + 3.1, .5);       // the loft window in the gable
      } else if (n === "left") { [.2, .42, .64, .86].forEach(t => win(q, len * t, 1.1, 2.7, .6)); }
      else if (n === "right") { [.3, .7].forEach(t => win(q, len * t, 1.1, 2.7, .6)); } } });
  const LP = w.frame({ x: LX0, z: LZ, y: LY0, yaw: YAW }).P;
  // snow thickness along the porch and gable eaves
  { const ov = .35, sl = LR / (LW / 2), A0 = -LW / 2 - ov, Y0 = LH - ov * sl, B = LD / 2 + ov;
    [-1, 1].forEach(sd => w.add([{ P: [LP([sd * (LW / 2 + ov), Y0 + .05, -B]), LP([sd * (LW / 2 + ov), Y0 + .05, B])], c: "#fbfdff", ln: .38, min: 1 }], { bias: -2 }));
    void A0; }
  // stone chimney on the right side wall, standing clear of the wall
  { const q = LP([LW / 2 + .7, 0, 0.5]), stones = (Pf, ww, hh, ax) => { const dec = [];
      for (let v = 0; v < hh - .1; v += .32) for (let u = (Math.floor(v / .32) % 2) * .16; u < ww - .05; u += .32 + rl() * .18) { const u2 = Math.min(ww, u + .28 + rl() * .14), c = ["#8e8678", "#a09888", "#7a7266", "#b0a896", "#6e685e"][Math.floor(rl() * 5)];
        dec.push({ P: [Pf(ax(u, v)), Pf(ax(u2, v)), Pf(ax(u2, Math.min(hh, v + .27))), Pf(ax(u, Math.min(hh, v + .27)))], c }); }
      return dec; };
    w.box({ x: q[0], z: q[2], y: LY0, yaw: YAW, w: 1.5, d: 2.3, h: LH + LR + 1.6, c: "#4e4840", top: "#e8eef8", bias: -7, dec: (fc, Pf) => {
      fc[0].dec = stones(Pf, 1.5, LH + LR + 1.6, (u, v) => [-.75 + u, v, -1.16]);
      fc[1].dec = stones(Pf, 2.3, LH + LR + 1.6, (u, v) => [.76, v, -1.15 + u]);
      fc[3].dec = stones(Pf, 2.3, LH + LR + 1.6, (u, v) => [-.76, v, -1.15 + u]); } }); }
  // wreath and bow on the door; a lantern each side
  { const q = LP([0, 1.9, -LD / 2 - .2]);
    w.sprite({ x: q[0], z: q[2], y: q[1], bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * .34)}" fill="none" stroke="${T("#2c5a36")}" stroke-width="${F(k * .13)}"/><circle cx="${F(px)}" cy="${F(py)}" r="${F(k * .34)}" fill="none" stroke="${T("#4a8a52")}" stroke-width="${F(k * .05)}" stroke-dasharray="${F(k * .06)} ${F(k * .05)}"/><path d="M${F(px)},${F(py + k * .34)} l${F(-k * .16)},${F(-k * .09)} l${F(k * .02)},${F(k * .2)}Z M${F(px)},${F(py + k * .34)} l${F(k * .16)},${F(-k * .09)} l${F(-k * .02)},${F(k * .2)}Z" fill="${T("#b82a2a")}"/>` }); }
  // bulb string along the porch eave
  { const pd = 2.4, pw = 4.6, bulbs = [];
    for (let i = 0; i < 17; i++) { const t = i / 16, x = -pw - .2 + (2 * pw + .4) * t, q = LP([x, 2.62 - Math.sin(t * Math.PI) * -.0 - .3 * Math.sin(t * Math.PI * 4) * .3, -LD / 2 - pd - .22]);
      bulbs.push([q, ["#ff5a4a", "#ffd24a", "#5ac8ff", "#ff9a3a", "#8aff8a"][i % 5]]); }
    bulbs.forEach(([q, c]) => w.sprite({ x: q[0], z: q[2], y: q[1], bias: -10, fn: (px, py, k) => (NIGHT ? `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * .2)}" fill="${c}" opacity=".25"/>` : "") + `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(1.3, k * .09))}" fill="${NIGHT ? mix(c, "#ffffff", .5) : T(c)}"/>` })); }
  // the west wing, lower, with its own roof and a window each side
  w.house({ x: -9.6, z: 70, y: ground(-9.6, 70), yaw: YAW + 6, w: 7, d: 5.6, h: 3.1, rh: 2.3, clap: false, win: () => false, door: false,
    wall: "#7a5a3c", roof: "#eef2f8", trim: "#4c3624", shingle: false, rng: rl, fy: -.25, stone: "#8e8678",
    extra: (n, q, len) => { for (let v = .06; v < 3; v += .4) { const c = LOGS[Math.floor(rl() * LOGS.length)]; q(0, v, len, Math.min(3.1, v + .32), c, { off: .03 }); q(0, v + .22, len, Math.min(3.1, v + .32), mix(c, "#d0b890", .4), { off: .035 }); }
      if (n === "front") { win(q, len * .3, 1, 2.4, .55); win(q, len * .72, 1, 2.4, .55); } else if (n === "right" || n === "left") win(q, len * .5, 1, 2.4, .55); } });
  // a far cabin up the right side of the clearing
  w.house({ x: 31, z: 118, y: ground(31, 118), yaw: -20, w: 6.5, d: 5.4, h: 3, rh: 2.4, clap: false, win: () => false, door: false, wall: "#7a5a3c", roof: "#eef2f8", trim: "#4c3624", shingle: false, rng: rl,
    extra: (n, q, len) => { for (let v = .06; v < 3; v += .45) q(0, v, len, Math.min(3, v + .3), LOGS[Math.floor(rl() * LOGS.length)], { off: .03 }); if (n === "front") { win(q, len * .3, .9, 2.2, .5); win(q, len * .72, .9, 2.2, .5); } } });

  /* ---------- fence, lamp post, firewood ---------- */
  { const P0 = [-16, 20], P1 = [-9, 70], panels = 16, pts = [];
    for (let i = 0; i <= panels; i++) { const t = i / panels, x = P0[0] + (P1[0] - P0[0]) * t, z = P0[1] + (P1[1] - P0[1]) * t; pts.push([x, z, ground(x, z)]); }
    pts.forEach(([x, z, y]) => { w.add([{ P: [[x, y - .05, z], [x, y + 1.15, z]], c: "#4c3a2a", ln: .16, min: 1 }, { P: [[x - .05, y + 1.17, z], [x + .05, y + 1.17, z]], c: "#f4f8ff", ln: .2, min: 1.4, bias: 1 }], { key: z - .02 }); });
    for (let i = 0; i < panels; i++) { const [xa, za, ya] = pts[i], [xb, zb, yb] = pts[i + 1];
      [.5, .95].forEach(v => w.add([{ P: [[xa, ya + v, za], [xb, yb + v, zb]], c: "#6a5238", ln: .09, min: .9 }, { P: [[xa, ya + v + .06, za], [xb, yb + v + .06, zb]], c: "#f4f8ff", ln: .06, min: .6, bias: 1 }], { key: Math.min(za, zb) - .01 }));
      w.add([{ P: [[xa, ya + .02, za], [xb, yb + .02, zb], [xb + 1.1, yb + .02, zb], [xa + 1.1, ya + .02, za]], c: "#5a72a8", glow: true, op: .2, up: true }], { bias: .3 }); } }
  { const lx = -4, lz = 47, ly = ground(lx, lz);
    w.cyl({ x: lx, z: lz, y: ly, r0: .1, r1: .08, h: 2.7, n: 8, c: "#2a2824", top: "#2a2824", bias: -3 });
    w.box({ x: lx, z: lz, y: ly + 2.7, w: .42, d: .42, h: .56, c: NIGHT ? LAMP : "#c8d4e0", glow: NIGHT, top: "#e8eef8", bias: -3.2 });
    w.box({ x: lx, z: lz, y: ly + 3.26, w: .6, d: .6, h: .14, c: "#2a2824", top: "#f4f8ff", bias: -3.3 });
    if (NIGHT) { w.sprite({ x: lx, z: lz - .2, y: ly + 3, bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.2)}" fill="url(#slGlow)" opacity=".55"/>` });
      w.sprite({ x: lx, z: lz, y: ly, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 6)}" ry="${F(k * .5)}" fill="url(#slPool)"/>` }); } }
  { const q = LP([LW / 2 + 3.4, 0, -LD / 2 - 1.6]), ends = [];
    for (let row = 0; row < 5; row++) for (let i = 0; i < 12 - row; i++) ends.push([-1.2 + (i + row / 2) * .2, .1 + row * .17, mix("#d4b484", "#9a7a54", rl())]);
    w.sprite({ x: q[0], z: q[2], y: ground(q[0], q[2]), bias: -3, fn: (px, py, k) => `<ellipse cx="${F(px + k * .5)}" cy="${F(py)}" rx="${F(k * 1.8)}" ry="${F(k * .07)}" fill="#5a72a8" opacity=".3"/><path d="M${F(px - k * 1.3)},${F(py - k * 1.12)} L${F(px + k * 1.2)},${F(py - k * 1.12)} L${F(px + k * 1.0)},${F(py - k * .98)} L${F(px - k * 1.15)},${F(py - k * .98)}Z" fill="${T("#f4f8ff")}"/>` + ends.map(([u, v, c]) => `<circle cx="${F(px + u * k)}" cy="${F(py - v * k)}" r="${F(k * .1)}" fill="${T("#3a2a1c")}"/><circle cx="${F(px + u * k)}" cy="${F(py - v * k)}" r="${F(k * .082)}" fill="${T(c)}"/>`).join("") }); }

  /* ---------- window light on the snow ---------- */
  if (NIGHT) {
    const ps = [[0, -LD / 2 - 2.5, 6.4], [-5, -LD / 2 - 1.2, 3.6], [5, -LD / 2 - 1.2, 3.6]];
    ps.forEach(([x, z, R]) => { const q = LP([x, 0, z]);
      w.sprite({ x: q[0], z: q[2] - .1, y: LY0, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * R * 1.4)}" ry="${F(k * R * .13)}" fill="url(#slPool)"/>` }); });
    [[.17, 1.9], [.83, 1.9], [.31, 1.9], [.69, 1.9]].forEach(([t, v]) => { const q = LP([-LW / 2 + LW * t, v, -LD / 2 - .1]);
      w.sprite({ x: q[0], z: q[2] - .1, y: q[1], bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.2)}" fill="url(#slGlow)" opacity=".5"/>` }); });
    { const q = LP([0, LH + 2, -LD / 2 - .1]); w.sprite({ x: q[0], z: q[2] - .1, y: q[1], bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.4)}" fill="url(#slGlow)" opacity=".5"/>` }); }
    { const q = LP([XT.x - LX0, 0, XT.z - LZ]); void q; w.sprite({ x: XT.x, z: XT.z - 1, y: ground(XT.x, XT.z), bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 5)}" ry="${F(k * .5)}" fill="url(#slPool)"/>` }); }
  }

  /* ---------- snow-grain sparkle in the near meadow (a few hundred points) ---------- */
  { let sp = "";
    for (let i = 0; i < 260; i++) { const z = 5 + Math.pow(rg(), 1.6) * 60, x = (rg() * 2 - 1) * z * .9, p = w.proj([x, ground(x, z), z]);
      if (p[1] < WY + 4 || p[1] > 715) continue;
      sp += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(.6 + rg() * 1.0)}" fill="${NIGHT ? "#d8e4ff" : "#ffffff"}" opacity="${F(.35 + rg() * .5)}"/>`; }
    w.sprite({ x: 0, z: 4, y: 0, bias: -20, fn: () => `<g class="sparkle">${sp}</g>` }); }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#slWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#slMist)" opacity="${NIGHT ? op * .55 : op}"/></g>`;
  ["r2", "r1"].forEach((t, i) => {
    s += w.draw({ where: o => o.tag === t });
    s += mist([318, 366][i], WY + 6, [.6, .66][i]); });
  s += w.draw({ where: o => !o.raster });
  // chimney smoke drifting right and thinning out before the text corner
  { const q = LP([LW / 2 + .7, LH + LR + 1.6, 0.5]), top = w.proj([q[0], LY0 + q[1] - LY0, q[2]]);
    let sm0 = `<g class="smoke" filter="url(#slPuff)" opacity="${NIGHT ? .26 : .6}">`;
    for (let i = 0; i < 12; i++) { const t = i / 11;
      sm0 += `<ellipse cx="${F(top[0] + t * t * 120 + Math.sin(i * 1.3) * 7)}" cy="${F(top[1] - t * 112)}" rx="${F(4 + t * 26)}" ry="${F(3 + t * 15)}" fill="${NIGHT ? "#8088a8" : "#f4f2ee"}" opacity="${F(.72 - t * .58)}"/>`; }
    s += sm0 + `</g>`; }
  if (NIGHT) s += `<defs><linearGradient id="slDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".5"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#slDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#slPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
