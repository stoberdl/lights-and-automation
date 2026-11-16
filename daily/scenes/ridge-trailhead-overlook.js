/* Ridge Trailhead Overlook: a hiking trail along a wooded ridge crest, late autumn.
   A packed-earth trail runs along the crest from the lower middle and bends away right
   into bronze oaks and hemlocks. A weathered wooden signpost with three arrow boards
   and a stacked-stone cairn stand beside it. To the left the crest drops steeply into a
   wooded valley of woodlots and pasture, with two blue ranges standing beyond it.
   All land and objects are placed in metres with world3d(); the valley floor and both
   ranges are per-pixel rasters with mist between them.
   opts.snow: true  -> the same ridge under fresh snow (leafless oaks, frosted hemlocks).
   opts.time === "night" -> first-quarter moon, moonlit trail, stars, a far village's lights
                            (opts.leonids: true adds a few meteor streaks).
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor(), hexRGB() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function ridgeTrailheadOverlookArt(opts = {}) {
  const NIGHT = opts.time === "night", SNOWY = !!opts.snow;
  const seed = opts.seed || 8821;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29), rt = rng(seed + 41);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 430, CREST = 38, EYE = CREST + 1.7, FL = 2000;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .4), "#0a1436", .6) : c;
  const HZ = NIGHT ? "#1c2a56" : SNOWY ? "#dde4ee" : "#e4e2dc", RIM = NIGHT ? "#b8c8f0" : "#fff4dc", LAMP = "#ffc868", SHADE = NIGHT ? "#050a1c" : SNOWY ? "#6f86b8" : "#5a4a6a";
  const LIGHT = NIGHT ? [-.3, .8, -.3] : [-.62, .42, -.55];
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .8 + rr() * .35; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };
  const hex = c => "#" + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");
  const lerp = (a, b, t) => { t = clamp(t, 0, 1); return a.map((v, i) => v + (b[i] - v) * t); };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02051a"/><stop offset=".5" stop-color="#0a1840"/><stop offset=".86" stop-color="#1c2e62"/><stop offset="1" stop-color="${HZ}"/>`
    : SNOWY ? `<stop offset="0" stop-color="#86a8d0"/><stop offset=".45" stop-color="#bcd2e8"/><stop offset=".82" stop-color="#e8eef2"/><stop offset="1" stop-color="#f6ecdc"/>`
    : `<stop offset="0" stop-color="#6c9fd2"/><stop offset=".42" stop-color="#a8c8e6"/><stop offset=".8" stop-color="#e4e6e6"/><stop offset="1" stop-color="#f6e6c8"/>`;
  const LX = -140, LY = 330;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0cc" stop-opacity=".9"/><stop offset=".25" stop-color="#ffe2b0" stop-opacity=".45"/><stop offset=".6" stop-color="#ffdca0" stop-opacity=".12"/><stop offset="1" stop-color="#ffdca0" stop-opacity="0"/>`;
  let s = `<defs id="rtDefs">
    <linearGradient id="rtSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="rtLight" cx="${LX}" cy="${LY}" r="1700" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="rtMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="rtGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <radialGradient id="rtMoon"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".5"/><stop offset=".3" stop-color="#9fb8f0" stop-opacity=".16"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
    <filter id="rtCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="23" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="rtPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="rtSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="rtWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="rtLeafy" x="-10%" y="-8%" width="120%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#rtSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 900; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 400, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 430)))}"/>`; }
    // first-quarter moon: right half lit, left half faint earthshine
    s += `<circle cx="1210" cy="118" r="200" fill="url(#rtMoon)"/><circle cx="1210" cy="118" r="30" fill="#232c52"/><path d="M1210,88 A30,30 0 0 1 1210,148 Z" fill="#f2f0e2"/><circle cx="1221" cy="104" r="5" fill="#c8c8b8" opacity=".45"/><circle cx="1224" cy="127" r="4" fill="#c8c8b8" opacity=".4"/>`;
    if (opts.leonids) [[1010, 70, -46, 24], [1540, 210, 52, 22], [870, 250, -34, 16]].forEach(([x, y, dx, dy]) => s += `<path d="M${x},${y} l${dx},${dy}" stroke="#f4f6ff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/><path d="M${x},${y} l${dx * .4},${dy * .4}" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>`);
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#rtLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#rtSoft)">`;
    for (let k = 0; k < 6; k++) { const a = -.1 + k * .06, L = 2300;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin stratocumulus bands ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#rtCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .03 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .028)}" fill="#14204a" opacity=".55"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .034)}" fill="#c9d0de" opacity=".8"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .46)}" fill="#dde4ee" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .44)}" fill="#fbfaf6" opacity=".93"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .2)}" fill="#fff4dc"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .7}">` + cloud(520, 120, 440, "drift1") + cloud(1330, 62, 230, "drift2") + cloud(1960, 160, 460, "drift3") + cloud(2420, 84, 220, "drift1") + cloud(170, 232, 260, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHT, tone: T, fog: HZ, fogK: .00016,
    shadow: SHADE, rim: RIM, shade: .55, hi: .08, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;

  /* ---- the height field: valley floor, ridge crest, two far ranges ---- */
  const tx = z => -1.6 + 3.2 * sm((z - 3) / 30) + 15 * sm((z - 40) / 170) + 30 * sm((z - 260) / 500);   // trail centre line
  const edge = z => tx(z) - 3 - 2.5 * (N1(z / 35, 3.7) * .5 + .5);                                         // lip of the drop
  const crestH = z => CREST * (1 - .62 * sm((z - 260) / 1700));
  const ranges = [
    { tag: "r2", zc: 8200, h: 760, sp: 2300, rz: 1800, xs: 26000, seed: 4471, cx: -.12 },
    { tag: "r1", zc: 3900, h: 360, sp: 800, rz: 700, xs: 9000, seed: 9013, cx: .1 } ];
  ranges.forEach(R => { const rP = rng(R.seed), PK = [];
    for (let x = -R.xs; x < R.xs; x += R.sp * (.6 + rP() * .7)) PK.push({ x, z: R.zc + (rP() - .5) * R.rz * .6, h: R.h * (.8 + rP() * .4), rx: R.sp * (.8 + rP() * .7), rz: R.rz });
    const MF = mountainField({ seed: R.seed, scale: R.zc * .34, oct: 6, warp: .3, peaks: PK });
    R.f = (x, z) => MF(x, z) * (.4 + .5 * Math.exp(-Math.pow((x / z - R.cx) / .16, 2))); });
  const valley = (x, z) => 3 + 4 * (N2(x / 220, z / 220) * .5 + .5) + 2.2 * N3(x / 70, z / 70) + 1.4 * N1(x / 21, z / 21);
  const knob = (x, z) => 11 * sm((x - tx(z) - 26) / 60) * sm((z - 25) / 120);                               // a wooded rise on the right
  const Hh = (x, z) => {
    const v = valley(x, z), cH = crestH(z), e = edge(z);
    let h;
    if (x >= e) h = cH + knob(x, z) + .22 * N2(x / 6, z / 6) * sm((z - 10) / 20) + .5 * N3(x / 30, z / 30);
    else { const d = (e - x) / (90 + 30 * N3(x / 90, z / 90)), k = 1 - sm(d); h = v + (cH - v) * k + 1.6 * N2(x / 11, z / 11) * k * (1 - k) * 4; }
    h = Math.max(h, v);
    if (z > 2400) { const a = ranges[1].f(x, z), b = ranges[0].f(x, z); h = Math.max(h, a + 6, b + 6); }
    return Math.max(h, .6); };
  // woodland on the valley floor and on the flank
  const wdAt = (x, z) => N1(x / 150 + 4, z / 150) * .9 + N2(x / 45, z / 45) * .4;
  const woodsAt = (x, z) => x < edge(z) ? (Hh(x, z) > 7 || wdAt(x, z) > 0) : (x > tx(z) + 9 && z > 20) || wdAt(x, z) > .35 && z > 70;

  /* ---- ground colours (rgb arrays), the same for the near terrain and the rasters ---- */
  const C0 = SNOWY
    ? { grass: [240, 244, 250], litter: [214, 224, 240], bronze: [96, 84, 84], olive: [112, 108, 104], conif: [40, 68, 60], field: [246, 248, 252], plow: [200, 210, 228], rock: [150, 156, 170] }
    : { grass: [184, 156, 100], litter: [132, 88, 46], bronze: [122, 74, 34], olive: [104, 100, 54], conif: [38, 64, 54], field: [196, 172, 116], plow: [126, 96, 66], rock: [132, 124, 112] };
  const mc = mountainColor({ seed: 71, tree: 3000, forest: SNOWY ? "#506a64" : "#4a5a40", gold: "#a8803c", goldK: SNOWY ? 0 : .5, rock: "#7a8498", rock2: "#565e72", snow: SNOWY ? 260 : 1e9, snowC: "#f6f8fc" });
  const gcol = (x, y, z, n, ao) => {
    if (z > 2600) return mc(x, y, z, n, ao);
    const k = N3(x / 40, z / 40) * .5 + N2(x / 9, z / 9) * .3 + N1(x / 3, z / 3) * .12, steep = 1 - n[1], onCrest = x >= edge(z);
    let c;
    if (woodsAt(x, z)) {
      const hemlock = N2(x / 25 + 9, z / 25 + 4) > .22 || steep > .4 && N1(x / 14, z / 14) > .1;
      c = lerp(lerp(C0.bronze, C0.olive, .5 + k * 1.2), C0.conif, hemlock ? .85 : .0);
      c = c.map(v => v * (1 + N1(x / 4, z / 4) * .28 - ao * .18));
      if (SNOWY) c = lerp(c, C0.grass, .35 + (hemlock ? 0 : .25) - steep * .6);
    } else if (onCrest) {
      c = lerp(C0.grass, C0.litter, .35 + k * .9 + N1(x / 1.5, z / 1.5) * .25);
    } else {
      const fld = N3(x / 260 + 2, z / 260) + N1(x / 60, z / 60) * .3;
      c = lerp(lerp(C0.grass, C0.field, .5 + k), C0.plow, fld > .35 ? .8 : 0);
      c = c.map(v => v * (1 + N2(x / 12, z / 12) * .1));
      if (SNOWY) c = lerp(c, C0.field, .5);
    }
    if (SNOWY && steep > .35) c = lerp(c, C0.rock, (steep - .35) * .8);
    return c; };

  /* ---- rasters: the valley floor out to 3 km, then each range with mist between ---- */
  const raster = (tag, z0, z1, fogK, step) => w.raster({ tag, z0, z1, step, minStep: 1.2, scale: .75, top: 130, bottom: H, h: Hh,
    col: gcol, tone: rgbTone(T), fog: HZ, fogK, amb: NIGHT ? .56 : .5, light: LIGHT });
  raster("v0", 300, 2800, .00014, .0016);
  raster("r1", 2800, 6200, .00014, .0016);
  raster("r2", 6200, 40000, .00014, .0014);

  /* ---- the near ground: ridge top, flank and the floor below, out to 400 m ---- */
  w.terrain({ x0: z => -z * .95 - 3, x1: z => z * .95 + 3, z0: 2.2, z1: 330, nx: 110, nz: 150, shade: .3, h: Hh,
    col: (x, y, z, n) => hex(gcol(x, y, z, n, 0)) });

  // the trail: packed earth with two faint ruts, laid on the crest
  for (let z = 3.2; z < 300; z *= 1.045) { const z2 = Math.min(300, z * 1.045), a = tx(z), b = tx(z2), ww = .85 + .0016 * z;
    const ya = Hh(a, z) + .035, yb = Hh(b, z2) + .035;
    w.add([{ P: [[a - ww, ya, z], [a + ww, ya, z], [b + ww, yb, z2], [b - ww, yb, z2]], c: SNOWY ? "#dfe6f2" : "#9a7650", up: true, sh: .1 }], { bias: -.02 });
    [-.34, .34].forEach(o => w.add([{ P: [[a + o - .12, ya + .02, z], [a + o + .12, ya + .02, z], [b + o + .12, yb + .02, z2], [b + o - .12, yb + .02, z2]], c: SNOWY ? "#b4c4e0" : "#7e5c3c", up: true, sh: .1 }], { bias: -.04 })); }

  /* ---------------- trees ---------------- */
  const OAK = SNOWY ? ["#2c2828", "#3e3836", "#524a46"] : ["#3a2412", "#5a3418", "#7a4a22", "#9a6430", "#b8803c", "#d6a252"];
  const HEM = ["#0e2420", "#16382f", "#1f4a3c", "#2b5e4a", "#3c7660", "#4e8c74"];
  const lightL = NIGHT ? -.3 : -1;          // the lit side of every tree (the sun is on the left)
  const shadowE = (px, py, hp) => `<ellipse cx="${F(px + hp * .4)}" cy="${F(py + hp * .01)}" rx="${F(hp * .44)}" ry="${F(Math.max(1, hp * .024))}" fill="${NIGHT ? "#02061a" : "#4a3a4a"}" opacity=".3"/>`;
  const limbs = (g, px, py, hp, C, rr, col, snowCol) => {   // trunk and a branching limb network (the skeleton under the crown, or the whole winter tree)
    const tw = Math.max(1.4, hp * .03);
    g.s += `<path d="M${F(px - tw * 1.1)},${F(py)} L${F(px - tw * .55)},${F(py - hp * .34)} L${F(px + tw * .55)},${F(py - hp * .34)} L${F(px + tw * 1.1)},${F(py)}Z" fill="${C(col[0])}"/><path d="M${F(px - tw * .1)},${F(py)} L${F(px + tw * .1)},${F(py - hp * .34)} L${F(px + tw * .55)},${F(py - hp * .34)} L${F(px + tw * 1.1)},${F(py)}Z" fill="${C(col[1])}" opacity=".7"/>`;
    const go = (x, y, ang, len, wd, d) => {
      const x2 = x + Math.cos(ang) * len, y2 = y - Math.sin(ang) * len;
      g.s += `<path d="M${F(x)},${F(y)} L${F(x2)},${F(y2)}" stroke="${C(col[d > 2 ? 2 : 1])}" stroke-width="${F(Math.max(.6, wd))}" stroke-linecap="round"/>`;
      if (snowCol && wd > .7) g.s += `<path d="M${F(x)},${F(y - wd * .45)} L${F(x2)},${F(y2 - wd * .45)}" stroke="${C(snowCol)}" stroke-width="${F(Math.max(.5, wd * .45))}" stroke-linecap="round" opacity=".9"/>`;
      if (d < (g.maxd ?? 4)) { const nb = d < 2 ? 3 : 2;
        for (let i = 0; i < nb; i++) go(x2, y2, ang + (i - (nb - 1) / 2) * (.55 + rr() * .3) + (rr() - .5) * .25, len * (.62 + rr() * .16), wd * .62, d + 1); } };
    go(px, py - hp * .33, Math.PI / 2 + .1, hp * .27, tw * .8, 0); go(px, py - hp * .3, Math.PI / 2 + 1, hp * .22, tw * .6, 1); go(px, py - hp * .3, Math.PI / 2 - 1.05, hp * .22, tw * .6, 1); };
  const oak = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), g = { s: shadowE(px, py, hp) };
    if (!SNOWY) g.maxd = 1;
    limbs(g, px, py, hp, C, rr, ["#3a2c24", "#4a382c", "#5a4636"], SNOWY ? "#f4f8ff" : null);
    if (!SNOWY) {
      const cx = px, cy = py - hp * .66, rx = hp * .36, ry = hp * .31, n = clamp(Math.round(hp / 2.4), 14, 150), cl = [];
      for (let i = 0; i < n; i++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()), u = Math.cos(a) * d, v = Math.sin(a) * d * .9;
        const lit = clamp(.5 - u * .26 * lightL * -1 - v * .34 + (rr() - .5) * .34, 0, .999);
        cl.push({ x: cx + u * rx, y: cy + v * ry - Math.max(0, -v) * 0, R: hp * (.045 + rr() * .045), k: lit }); }
      g.s += `<path d="${blobP(cx, cy + ry * .1, rx * 1.02, ry * 1.0, 12, rr)}" fill="${C(OAK[0])}"/>`;
      cl.sort((a, b) => b.y - a.y).forEach(q => { const idx = Math.floor(q.k * OAK.length);
        g.s += `<path d="${blobP(q.x, q.y, q.R * 1.15, q.R * .92, 7, rr)}" fill="${C(OAK[idx])}"/>`;
        if (hp > 90 && q.k > .55) g.s += `<path d="${blobP(q.x - q.R * .28, q.y - q.R * .3, q.R * .55, q.R * .4, 6, rr)}" fill="${C(OAK[Math.min(5, idx + 1)])}"/>`; }); }
    return `<g filter="url(#rtLeafy)">${g.s}</g>`; };
  const hem = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), n = hp > 300 ? 13 : hp > 150 ? 11 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    const SN = [C("#f8faff"), C("#e2eaf8"), C("#b6c6e4")];
    let g = shadowE(px, py, hp);
    g += `<path d="M${F(px - hp * .02)},${F(py)} L${F(px - hp * .008)},${F(py - hp * .35)} L${F(px + hp * .008)},${F(py - hp * .35)} L${F(px + hp * .02)},${F(py)}Z" fill="${C("#3a2a24")}"/>`;
    const lean = (rr() - .5) * hp * .02;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n, apx = px + lean * (1 - i / n), y0 = py - hp * (1 - i * (.88 / n)), th = hp * (.88 / n) * 1.95;
      const wd = hp * (.06 + .215 * t) * (.88 + rr() * .26), y1 = y0 + th, m = hp > 70 ? 7 : 4, jag = [];
      for (let j = 0; j <= m; j++) { const u = j / m; jag.push([apx + wd - 2 * wd * u + (rr() - .5) * wd * .06, y1 - th * .05 + (j % 2 ? -th * .13 : th * .05) * (j && j < m ? 1 : .3) + (rr() - .5) * th * .04]); }
      const eR = [apx + wd * .5, y0 + th * .5], eL = [apx - wd * .5, y0 + th * .5];
      g += `<path d="M${F(apx)},${F(y0)} L${F(eR[0])},${F(eR[1])} ` + jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(eL[0])},${F(eL[1])}Z" fill="${C(HEM[1])}"/>`;
      g += `<path d="M${F(apx)},${F(y0)} L${F(eL[0])},${F(eL[1])} ` + jag.slice(Math.ceil(m / 2)).reverse().map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(apx)},${F(y1)}Z" fill="${C(HEM[3])}" opacity=".78"/>`;
      g += `<path d="M${F(jag[0][0])},${F(jag[0][1])} ` + jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(apx)},${F(y1 - th * .2)}Z" fill="${C(HEM[0])}" opacity=".55"/>`;
      if (SNOWY) { const sR = [apx + wd * .62, y0 + th * .6], sL = [apx - wd * .62, y0 + th * .6];
        g += `<path d="M${F(apx)},${F(y0)} L${F(sR[0])},${F(sR[1])} L${F(apx + wd * .3)},${F(y0 + th * .5)} L${F(apx + wd * .1)},${F(y0 + th * .62)} L${F(apx - wd * .22)},${F(y0 + th * .5)} L${F(apx - wd * .36)},${F(y0 + th * .6)} L${F(sL[0])},${F(sL[1])}Z" fill="${SN[2]}"/>`;
        g += `<path d="M${F(apx)},${F(y0)} L${F(sL[0])},${F(sL[1])} L${F(apx - wd * .36)},${F(y0 + th * .6)} L${F(apx - wd * .22)},${F(y0 + th * .5)} L${F(apx)},${F(y0 + th * .34)}Z" fill="${SN[0]}"/>`; }
      if (hp > 150) for (let q = 0; q < 10; q++) { const u = rr() * 2 - 1, v = .25 + rr() * .6, bx = apx + u * wd * v * .85, by = y0 + th * v * .95;
        g += `<path d="M${F(bx)},${F(by)} l${F((u < 0 ? -1 : 1) * wd * .1)},${F(th * .09)}" stroke="${C(u < 0 ? HEM[5] : HEM[2])}" stroke-width="${F(Math.max(.6, hp * .0035))}" stroke-linecap="round"/>`; }
    }
    g += `<path d="M${F(px + lean * .1)},${F(py - hp * .985)} l0,${F(-hp * .03)}" stroke="${C("#2a4a3c")}" stroke-width="${F(Math.max(.8, hp * .006))}"/>`;
    return `<g filter="url(#rtLeafy)">${g}</g>`; };
  const treeAt = (x, z, hm, kind, o = {}) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = Hh(x, z);
    w.sprite({ x, z, y, bias: o.bias || 0, fn: (px, py, k, fog) => { const hp = Math.min(hm * k, py - 236); if (hp < 4) return "";
      return kind === "oak" ? oak(px, py, hp, fog, rr) : hem(px, py, hp, fog, rr); } }); };
  const visible = (x, z) => { const u = sx(x, z), y = Hh(x, z), sy = WY + FL * (EYE - y) / z; return u > -50 && u < W + 50 && sy > 236 - 20 && sy < 840; };

  // the valley floor, 270 m to 1 km out: small woodlots of oak and hemlock
  for (let i = 0; i < 1500; i++) { const z = 270 + Math.pow(r(), 1.25) * 760, x = (r() - .5) * 2 * z * .72;
    if (x >= edge(z) - 20 || !woodsAt(x, z) || !visible(x, z)) continue;
    const hmk = N2(x / 25 + 9, z / 25 + 4) > .22; treeAt(x, z, (hmk ? 15 : 13) + r() * 7, hmk || r() < .25 ? "hem" : "oak"); }
  // the wooded flank under the crest, thinning toward the lip
  for (let i = 0; i < 700; i++) { const z = 90 + Math.pow(r(), 1.3) * 230, e = edge(z), x = e - (10 + r() * 120);
    if (!woodsAt(x, z) || !visible(x, z) || Hh(x, z) > 21 + z * .02) continue;
    const hmk = N2(x / 25 + 9, z / 25 + 4) > .1 || r() < .35; treeAt(x, z, (hmk ? 13 : 11) + r() * 6, hmk ? "hem" : "oak"); }
  // the woods along the crest to the right of the trail
  for (let i = 0; i < 380; i++) { const z = 80 + Math.pow(r(), .9) * 330, x = tx(z) + 16 + r() * (30 + z * .85);
    if (!visible(x, z)) continue;
    treeAt(x, z, 11 + r() * 6, r() < .38 ? "hem" : "oak"); }
  // young oaks and hemlocks framing the near right and the lip
  [[8.5, 26, 5.2, "oak"], [14, 33, 6.4, "hem"], [-5.2, 31, 4.6, "oak"], [11, 19, 3.2, "hem"], [-8.2, 62, 8, "hem"]].forEach(([x, z, h, k]) => treeAt(x, z, h, k, { bias: -3 }));

  /* ---------- near ground detail ---------- */
  // leaf litter and tufts: one batch of small strokes on the near crest
  { let lit = "";
    for (let i = 0; i < 700; i++) { const z = 4 + Math.pow(rg(), 1.5) * 52, x = tx(z) + (rg() < .5 ? -1 : 1) * (1.2 + rg() * z * .55);
      if (x < edge(z) + .4) continue;
      const p = w.proj([x, Hh(x, z), z]); if (p[1] < WY + 4 || p[1] > 716) continue;
      const k = FL / z, c = SNOWY ? ["#c4d2ea", "#aebdd8", "#8c7a6c"][Math.floor(rg() * 3)] : ["#8c5a2c", "#b07a3a", "#6a4424", "#c8a050", "#9a6a30"][Math.floor(rg() * 5)];
      lit += `<path d="M${F(p[0])},${F(p[1])} q${F(k * .03 * (rg() - .5) * 6)},${F(-k * .12 - rg() * k * .12)} ${F(k * .06 * (rg() - .5) * 6)},${F(-k * .26 - rg() * k * .2)}" stroke="${T(c)}" stroke-width="${F(Math.max(.8, k * .028))}" stroke-linecap="round" fill="none"/>`; }
    for (let i = 0; i < 260; i++) { const z = 4 + Math.pow(rg(), 1.5) * 40, x = tx(z) + (rg() < .5 ? -1 : 1) * (1 + rg() * z * .5);
      if (x < edge(z) + .3) continue;
      const p = w.proj([x, Hh(x, z), z]); if (p[1] < WY + 4 || p[1] > 716) continue;
      const k = FL / z, c = SNOWY ? "#ffffff" : ["#b8803c", "#d6a252", "#9a5a28", "#a8582a"][Math.floor(rg() * 4)];
      lit += `<path d="${blobP(p[0], p[1] - 1, k * .1, k * .045, 6, rg)}" fill="${T(c)}" opacity=".95"/>`; }
    w.sprite({ x: 0, z: 3.8, y: 0, bias: -20, fn: () => `<g>${lit}</g>` }); }

  // boulders along the lip and the trail
  const boulder = (x, z, R, seedB) => { const rr = rng(seedB), y = Hh(x, z);
    w.sprite({ x, z, y, bias: -2, fn: (px, py, k, fog) => { const rad = R * k, C = c => T(mix(c, HZ, fog)), pts = [];
      for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, q = .88 + rr() * .2; pts.push([px + Math.cos(a) * rad * 1.15 * q, py + Math.sin(a) * rad * .85 * q]); }
      const base = SNOWY ? ["#9aa0b0", "#b8bece", "#e4e8f2"] : ["#6e665c", "#8e857a", "#b0a698"];
      let g = `<ellipse cx="${F(px + rad * .2)}" cy="${F(py)}" rx="${F(rad * 1.25)}" ry="${F(rad * .12)}" fill="${NIGHT ? "#02061a" : "#4a3a4a"}" opacity=".32"/>`;
      g += `<path d="M${F(px - rad * 1.15)},${F(py)} ` + pts.map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(px + rad * 1.15)},${F(py)}Z" fill="${C(base[0])}"/>`;
      g += `<path d="M${F(px - rad * 1.15)},${F(py)} ` + pts.slice(0, 5).map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(px)},${F(py - rad * .3)}Z" fill="${C(base[1])}"/>`;
      g += `<path d="M${F(px - rad * .8)},${F(py - rad * .7)} Q${F(px - rad * .2)},${F(py - rad * 1.0)} ${F(px + rad * .5)},${F(py - rad * .72)} L${F(px)},${F(py - rad * .5)}Z" fill="${C(base[2])}" opacity=".8"/>`;
      if (SNOWY) g += `<path d="M${F(px - rad * .9)},${F(py - rad * .62)} Q${F(px)},${F(py - rad * 1.12)} ${F(px + rad * .9)},${F(py - rad * .6)} Q${F(px)},${F(py - rad * .7)} ${F(px - rad * .9)},${F(py - rad * .62)}Z" fill="${C("#f6f9ff")}"/>`;
      else g += `<path d="M${F(px - rad * .95)},${F(py - rad * .1)} q${F(rad * .35)},${F(-rad * .4)} ${F(rad * .7)},${F(-rad * .1)}Z" fill="${C("#6a7a3a")}" opacity=".7"/>`;
      return g; } }); };
  [[-2.6, 9, .5, 11], [4.2, 11, .4, 12], [-4.6, 22, .8, 13], [6.8, 24, .55, 14], [-3.3, 38, 1.1, 15], [9.5, 47, .9, 16], [3.5, 70, 1.2, 17], [-5.5, 95, 1.6, 18]].forEach(a => boulder(...a));

  // a fallen oak log across the right shoulder
  { const x0 = 5.2, z0 = 16, lenL = 4.4, y0 = Hh(x0, z0);
    w.sprite({ x: x0, z: z0, y: y0, bias: -3, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)), L = lenL * k, R = .27 * k;
      return `<ellipse cx="${F(px + L * .45)}" cy="${F(py + R * .2)}" rx="${F(L * .56)}" ry="${F(R * .3)}" fill="${NIGHT ? "#02061a" : "#4a3a4a"}" opacity=".3"/>`
        + `<path d="M${F(px)},${F(py - R * 1.8)} L${F(px + L)},${F(py - R * 1.25)} L${F(px + L)},${F(py + R * .1)} L${F(px)},${F(py + R * .1)}Z" fill="${C("#5a4636")}"/>`
        + `<path d="M${F(px)},${F(py - R * 1.8)} L${F(px + L)},${F(py - R * 1.25)} L${F(px + L)},${F(py - R * .75)} L${F(px)},${F(py - R * 1.1)}Z" fill="${C(SNOWY ? "#f4f8ff" : "#8a6a4a")}"/>`
        + `<ellipse cx="${F(px)}" cy="${F(py - R * .85)}" rx="${F(R * .8)}" ry="${F(R * .98)}" fill="${C("#c8a47a")}"/><ellipse cx="${F(px)}" cy="${F(py - R * .85)}" rx="${F(R * .45)}" ry="${F(R * .58)}" fill="none" stroke="${C("#8a6844")}" stroke-width="${F(Math.max(.6, k * .02))}"/>`
        + (SNOWY ? "" : `<path d="M${F(px + L * .2)},${F(py - R * 1.55)} q${F(L * .1)},${F(-R * .35)} ${F(L * .22)},${F(-R * .08)} l${F(-L * .04)},${F(R * .3)}Z" fill="${C("#6a7a3a")}"/>`); } }); }

  /* ---------- the signpost and the cairn ---------- */
  const post = (x, z) => { const y = Hh(x, z);
    w.sprite({ x, z, y, bias: -6, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)), pw = .17 * k, ph = 2.7 * k;
      const WOOD = ["#4e3a28", "#6a5038", "#8a6c4a"], bd = [["#7a5c3c", "#9a7a54"], ["#6c5034", "#8c6c48"], ["#7e6040", "#a08058"]];
      let g = `<ellipse cx="${F(px + pw * 3)}" cy="${F(py + k * .02)}" rx="${F(pw * 5)}" ry="${F(k * .07)}" fill="${NIGHT ? "#02061a" : "#4a3a4a"}" opacity=".32"/>`;
      g += `<path d="M${F(px - pw)},${F(py)} L${F(px - pw)},${F(py - ph)} L${F(px + pw)},${F(py - ph)} L${F(px + pw)},${F(py)}Z" fill="${C(WOOD[0])}"/><path d="M${F(px - pw)},${F(py)} L${F(px - pw)},${F(py - ph)} L${F(px)},${F(py - ph)} L${F(px)},${F(py)}Z" fill="${C(WOOD[1])}"/>`;
      g += `<path d="M${F(px - pw * 1.35)},${F(py - ph)} L${F(px)},${F(py - ph - pw * 1.3)} L${F(px + pw * 1.35)},${F(py - ph)}Z" fill="${C("#3a4044")}"/>`;
      // three arrow boards: right, left, right; routed lettering as short dark dashes
      [[-.33, 1.15, 1, 0], [-.7, 1.0, -1, .8], [-1.07, .85, 1, .3]].forEach(([dy, len, dir, mo], bi) => {
        const by = py - ph - dy * k + .1 * k, bh = .3 * k, L = len * k, tip = .17 * k, x1 = px + dir * (pw + L), x0 = px - dir * pw * .2;
        const body = `M${F(x0)},${F(by)} L${F(x1)},${F(by)} L${F(x1 + dir * tip)},${F(by + bh / 2)} L${F(x1)},${F(by + bh)} L${F(x0)},${F(by + bh)}Z`;
        g += `<path d="${body}" fill="${C(bd[bi][0])}"/><path d="M${F(x0)},${F(by)} L${F(x1)},${F(by)} L${F(x1 + dir * tip)},${F(by + bh / 2)} L${F(x0)},${F(by + bh / 2)}Z" fill="${C(bd[bi][1])}"/>`;
        for (let d = 0; d < 7; d++) { const ux = px + dir * (pw + L * (.1 + d * .12 + mo * .02)); if (Math.abs(ux - px) > L * .88) continue;
          g += `<path d="M${F(ux)},${F(by + bh * .38)} l${F(dir * L * .06)},0 M${F(ux)},${F(by + bh * .62)} l${F(dir * L * (.03 + (d % 3) * .015))},0" stroke="${C("#2a1c12")}" stroke-width="${F(Math.max(.9, k * .02))}" stroke-linecap="round" opacity=".8"/>`; }
        g += `<path d="M${F(px + dir * pw * .2)},${F(by + bh * .5)} m${F(-pw * .2)},0 a${F(pw * .24)},${F(pw * .24)} 0 1 0 ${F(pw * .48)},0 a${F(pw * .24)},${F(pw * .24)} 0 1 0 ${F(-pw * .48)},0" fill="${C("#2e2e30")}"/>`;
        if (SNOWY) g += `<path d="M${F(x0)},${F(by)} L${F(x1)},${F(by)} L${F(x1 + dir * tip * .55)},${F(by + bh * .12)} L${F(x0)},${F(by - bh * .14)}Z" fill="${C("#f6f9ff")}"/>`; });
      if (SNOWY) g += `<path d="M${F(px - pw * 1.5)},${F(py - ph - pw * .2)} L${F(px)},${F(py - ph - pw * 1.45)} L${F(px + pw * 1.5)},${F(py - ph - pw * .2)}Z" fill="${C("#f6f9ff")}"/>`;
      // white paint blaze on the post
      g += `<path d="M${F(px - pw * .55)},${F(py - ph * .22)} l${F(pw * 1.1)},0 l0,${F(-k * .3)} l${F(-pw * 1.1)},0Z" fill="${C("#f4f0e4")}"/>`;
      return g; } }); };
  post(1.9, 13.5);
  const cairn = (x, z) => { const y = Hh(x, z), rr = rng(seed + 303);
    w.sprite({ x, z, y, bias: -5, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog));
      const base = SNOWY ? ["#8a90a2", "#aeb4c6", "#dde2ee"] : ["#5e564c", "#827868", "#aca090"], rows = [[5, .62, .2], [4, .5, .17], [3, .4, .15], [3, .3, .13], [2, .22, .12], [1, .15, .1]];
      let g = `<ellipse cx="${F(px + .5 * k)}" cy="${F(py + k * .01)}" rx="${F(k * 1.2)}" ry="${F(k * .07)}" fill="${NIGHT ? "#02061a" : "#4a3a4a"}" opacity=".32"/>`, yy = py;
      rows.forEach(([n, wd, hh], ri) => { const stones = []; let xx = px - wd * k / 2 * (1 + ri * 0), step = wd * k / n;
        for (let i = 0; i < n; i++) { const sw = step * (1.0 + rr() * .5), sh = hh * k * (.85 + rr() * .35), cx = px - wd * k / 2 + step * (i + .5) + (rr() - .5) * step * .3, cy = yy - sh * .5; stones.push([cx, cy, sw, sh]); }
        stones.forEach(([cx, cy, sw, sh], i) => { const tone = rr(), c0 = tone < .4 ? base[0] : tone < .8 ? base[1] : mix(base[1], "#d0c8b8", .5);
          g += `<path d="${blobP(cx, cy, sw * .5, sh * .52, 8, rr)}" fill="${C(c0)}"/><path d="${blobP(cx - sw * .12, cy - sh * .18, sw * .32, sh * .28, 7, rr)}" fill="${C(mix(c0, SNOWY ? "#ffffff" : "#e8dcc0", .3))}" opacity=".85"/>`;
          if (SNOWY && ri > 3) g += `<path d="${blobP(cx, cy - sh * .46, sw * .46, sh * .16, 6, rr)}" fill="${C("#f6f9ff")}"/>`; });
        yy -= hh * k * .82; });
      return g; } }); };
  cairn(-1.5, 15.5);

  // farmsteads far down the valley (white houses and barns, hazy)
  [[-640, 760, 18], [-980, 1100, -12], [-300, 560, 25], [-1500, 1700, 6], [-460, 1250, -20], [80, 1500, 8]].forEach(([x, z, yaw]) => { const hs = w.randomHouse(rl, { x, z, y: Hh(x, z) - .1, yaw, kind: "farm", rng: rl });
    if (visible(x, z)) w.house({ ...hs, wall: ["#efe9dc", "#e2d6c0", "#a8503a"][Math.floor(rl() * 3)], fy: -.3, tag: "far" }); });

  /* ---------- night: a far village's lights, moon glow on the trail ---------- */
  if (NIGHT) {
    const lights = [];
    for (let i = 0; i < 46; i++) { const z = 1700 + rt() * 500 + (i % 7) * 40, x = -1500 - rt() * 800 + (i % 5) * 70;
      if (!visible(x, z)) continue; lights.push([x, z]); }
    lights.forEach(([x, z]) => w.sprite({ x, z, y: Hh(x, z) + 2, bias: 5, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="3.6" fill="url(#rtGlow)" opacity=".7"/><circle cx="${F(px)}" cy="${F(py)}" r="1.1" fill="#ffe2a0"/>` }));
    [[-70, 900], [-380, 620]].forEach(([x, z]) => w.sprite({ x, z, y: Hh(x, z) + 1.6, bias: 5, fn: (px, py) => `<circle cx="${F(px)}" cy="${F(py)}" r="4" fill="url(#rtGlow)" opacity=".8"/><circle cx="${F(px)}" cy="${F(py)}" r="1.2" fill="#ffe2a0"/>` }));
  }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#rtWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#rtMist)" opacity="${NIGHT ? op * .55 : op}"/></g>`;
  s += w.draw({ where: o => o.tag === "r2" }) + mist(330, WY + 6, .55);
  s += w.draw({ where: o => o.tag === "r1" }) + mist(372, WY + 6, .6);
  s += w.draw({ where: o => o.tag === "v0" }) + mist(414, WY + 24, .4);
  s += w.draw({ where: o => !o.raster });
  // two hawks riding the updraft over the valley (day only)
  if (!NIGHT) [[610, 372, 1], [690, 352, .7]].forEach(([x, y, k]) => s += `<g class="birds" transform="translate(${x},${y}) scale(${k})"><path d="M-26,0 Q-13,-10 0,0 Q13,-10 26,0 Q13,-4 0,3 Q-13,-4 -26,0Z" fill="#2c2420" opacity=".85"/></g>`);
  if (NIGHT) s += `<defs><linearGradient id="rtDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".45"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#rtDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#rtPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
