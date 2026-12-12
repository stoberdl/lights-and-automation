/* Geminid Boulder Desert: a high-desert basin in winter. A great pile of rounded pink-tan granite boulders
   stands right of centre with a big Joshua tree beside it on the left and a second one far right; a small
   dome tent and a stone fire ring sit on the sand between them, creosote and yucca dot the flats, more
   outcrops and Joshua trees fade into the distance, and two pale ranges close the basin.
   All land and objects are placed in metres with world3d(); the eye is 1.6 m above the sand.
   opts.time === "night": a moonless, very dark sky, the winter Milky Way, Gemini (Castor and Pollux) with
   the Geminid radiant beside Castor and meteors streaking away from it (opts.meteors === false turns
   them off), a warm fire and a tent lit from inside, a faint city glow on the horizon.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function geminidBoulderDesertArt(opts = {}) {
  const NIGHT = opts.time === "night", METEORS = opts.meteors !== false;
  const seed = opts.seed || 6417;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 420, EYE = 2.4, FL = 2050;
  const T = c => NIGHT ? mix(mix(c, "#7a80b0", .36), "#0a0e2c", .62) : c;
  const HZ = NIGHT ? "#2a2a56" : "#f0d6c4", RIM = NIGHT ? "#b8c4f0" : "#ffe6c8", LAMP = "#ff9a50", SHADE = NIGHT ? "#04071a" : "#6a5a78";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#01031a"/><stop offset=".5" stop-color="#070f38"/><stop offset=".86" stop-color="#1c2860"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#4f86c8"/><stop offset=".45" stop-color="#8fbde2"/><stop offset=".82" stop-color="#f2d9cc"/><stop offset="1" stop-color="#fbd2b0"/>`;
  const LX = -140, LY = 380;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0cc" stop-opacity=".95"/><stop offset=".25" stop-color="#ffd8b0" stop-opacity=".45"/><stop offset=".6" stop-color="#ffcaa8" stop-opacity=".12"/><stop offset="1" stop-color="#ffcaa8" stop-opacity="0"/>`;
  let s = `<defs id="gdDefs">
    <linearGradient id="gdSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="gdLight" cx="${LX}" cy="${LY}" r="1900" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="gdMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="gdGlow"><stop offset="0" stop-color="#ffc080" stop-opacity=".95"/><stop offset=".3" stop-color="${LAMP}" stop-opacity=".34"/><stop offset="1" stop-color="${LAMP}" stop-opacity="0"/></radialGradient>
    <radialGradient id="gdPool"><stop offset="0" stop-color="#ff9a50" stop-opacity=".55"/><stop offset=".5" stop-color="#ff8840" stop-opacity=".16"/><stop offset="1" stop-color="#ff8840" stop-opacity="0"/></radialGradient>
    <radialGradient id="gdRad"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".4"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gdCity" cx=".5" cy="1" r=".6"><stop offset="0" stop-color="#d08a6a" stop-opacity=".55"/><stop offset=".6" stop-color="#9a5a70" stop-opacity=".18"/><stop offset="1" stop-color="#9a5a70" stop-opacity="0"/></radialGradient>
    <filter id="gdCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="gdPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="gdSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="gdWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="gdPuff" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="15" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="gdRock" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="43" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="gdLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#gdSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 1500; i++) { const x = rs() * W, y = Math.pow(rs(), 1.2) * 410, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.7 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 450)))}"/>`; }
    // Milky Way: a broad soft band climbing from the lower left toward the zenith
    s += `<g filter="url(#gdSoft)" opacity=".3">`;
    for (let i = 0; i < 44; i++) { const t = i / 43, x = 160 + t * 820 + (rs() - .5) * 80, y = 430 - t * 360 + Math.sin(t * 5) * 26 + (rs() - .5) * 50;
      s += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(110 + rs() * 90)}" ry="${F(50 + rs() * 40)}" transform="rotate(${F(-30 - rs() * 20)} ${F(x)} ${F(y)})" fill="#6c80bc" opacity="${F(.12 + rs() * .16)}"/>`; }
    s += `</g>`;
    for (let i = 0; i < 260; i++) { const t = rs(), x = 300 + t * 760 + (rs() - .5) * 140, y = 420 - t * 400 + Math.sin(t * 6) * 18 + (rs() - .5) * 110;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(.4 + rs() * .5)}" fill="#dfe6ff" opacity="${F(.3 + rs() * .4)}"/>`; }
    // city glow low on the horizon, right of centre
    s += `<ellipse cx="2050" cy="${WY}" rx="620" ry="150" fill="url(#gdCity)"/>`;
    // Gemini: the twins, Castor and Pollux, with the Geminid radiant beside Castor
    // (the whole figure is drawn small and high, clear of the tall peak and the text corners)
    const tf = p => [Math.round(1380 + (p[0] - 1090) * .7), Math.round(70 + (p[1] - 150) * .7)];
    const RX = 1380, RY = 70, CAS = tf([1136, 128]), POL = tf([1214, 176]);
    const FIG = [[CAS, tf([1112, 206]), tf([1070, 262]), tf([1030, 318])], [POL, tf([1196, 238]), tf([1170, 300]), tf([1140, 352])], [tf([1112, 206]), tf([1196, 238])], [tf([1070, 262]), tf([1170, 300])]];
    FIG.forEach(ln => s += `<path d="${ln.map((p, i) => (i ? "L" : "M") + p[0] + "," + p[1]).join(" ")}" stroke="#8aa0d8" stroke-width=".9" fill="none" opacity=".26"/>`);
    s += `<circle cx="${RX}" cy="${RY}" r="150" fill="url(#gdRad)"/>`;
    [[CAS, 3.3, "#f4f6ff"], [POL, 3.9, "#ffd9a8"], [tf([1112, 206]), 2.0, "#e8ecff"], [tf([1070, 262]), 2.2, "#e8ecff"], [tf([1030, 318]), 1.8, "#e8ecff"], [tf([1196, 238]), 2.2, "#e8ecff"], [tf([1170, 300]), 2.0, "#e8ecff"], [tf([1140, 352]), 2.1, "#e8ecff"]].forEach(([p, q, c]) =>
      s += `<circle cx="${p[0]}" cy="${p[1]}" r="${q * 3.4}" fill="url(#gdRad)"/><circle cx="${p[0]}" cy="${p[1]}" r="${q}" fill="${c}"/>`);
    if (METEORS) {
      const inCorner = (x, y) => (x < 920 && y < 280) || (x > 1480 && y < 280);
      [[14, 140, 230], [30, 120, 250], [46, 170, 210], [62, 110, 260], [78, 190, 200], [94, 130, 240], [110, 160, 220], [126, 120, 250], [142, 150, 230], [158, 130, 260], [172, 180, 240], [22, 300, 170], [100, 300, 150], [134, 290, 180], [70, 280, 130]].forEach(([deg, off, L], k) => {
        const a = deg * Math.PI / 180, x0 = RX + Math.cos(a) * off, y0 = RY + Math.sin(a) * off, x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L;
        for (let t = 0; t <= 1; t += .1) if (inCorner(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t) || y0 + (y1 - y0) * t > 560) return;
        s += `<path d="M${F(x0)},${F(y0)} L${F(x1)},${F(y1)}" stroke="#eaf2ff" stroke-width="${F(1.2 + k % 3 * .5)}" stroke-linecap="round" opacity=".62"/><path d="M${F(x1 - (x1 - x0) * .42)},${F(y1 - (y1 - y0) * .42)} L${F(x1)},${F(y1)}" stroke="#fff" stroke-width="${F(2.2 + k % 2 * .8)}" stroke-linecap="round" opacity=".92"/>`; });
    }
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#gdLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#gdSoft)">`;
    for (let k = 0; k < 6; k++) { const a = .02 + k * .05, L = 2800;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: a few thin high wisps ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#gdCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .02 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .016)}" fill="#14204a" opacity=".3"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .026)}" fill="#d8c0c4" opacity=".6"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .36)}" fill="#f0dcdc" opacity=".85"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .34)}" fill="#fff6f0" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .16)}" fill="#fff4e4"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .6}">` + cloud(560, 110, 420, "drift1") + cloud(1330, 70, 200, "drift2") + cloud(1960, 190, 360, "drift3") + cloud(2420, 100, 240, "drift1") + cloud(160, 240, 200, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const LIGHTV = NIGHT ? [.2, .8, -.2] : [-.7, .3, -.5];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: .00022,
    shadow: SHADE, rim: RIM, shade: .55, hi: .08, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const ground = (x, z) => 1.0 + .9 *sm((z - 250) / 700) + .38 * N1(x / 60, z / 60) * sm((z - 40) / 160) + .16 * N2(x / 11, z / 11) * sm((z - 15) / 70)
    - .35 * Math.exp(-Math.pow((x + 30 + z * .1) / 40, 2)) * sm((z - 60) / 120);

  /* ---------- rocks: lumpy rounded granite, lit from the left ---------- */
  const rockCols = fog => { const C = c => T(mix(c, HZ, fog)); return { sh: C("#6a4e56"), mid: C("#a8847a"), lt: C("#d6b69a"), hi: C("#f0d8be"), dk: C("#3e2c36"), lich: C("#d89a4a"), lich2: C("#8a9a58") }; };
  const rockSpec = (cx, cy, rx, ry, rr) => ({ cx, cy, rx, ry, p1: rr() * 6.28, p2: rr() * 6.28, p3: rr() * 6.28, p4: rr() * 6.28, a1: .06 + rr() * .08, a2: .04 + rr() * .06, a3: .02 + rr() * .04, tilt: (rr() - .5) * .5 });
  const rockPath = (R, sc, dx, dy) => {
    const n = 28, P = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, m = 1 + R.a1 * Math.sin(2 * a + R.p1) + R.a2 * Math.sin(3 * a + R.p2) + R.a3 * Math.sin(5 * a + R.p3) + .03 * Math.sin(7 * a + R.p4);
      let X = Math.cos(a) * R.rx * m * sc, Y = Math.sin(a) * R.ry * m * sc; if (Y > 0) Y *= .72;
      const ct = Math.cos(R.tilt), st = Math.sin(R.tilt); P.push([R.cx + dx + X * ct - Y * st, R.cy + dy + X * st + Y * ct]); }
    let d = `M${F((P[n - 1][0] + P[0][0]) / 2)},${F((P[n - 1][1] + P[0][1]) / 2)}`;
    for (let i = 0; i < n; i++) { const q = P[i], q2 = P[(i + 1) % n]; d += ` Q${F(q[0])},${F(q[1])} ${F((q[0] + q2[0]) / 2)},${F((q[1] + q2[1]) / 2)}`; }
    return d + "Z"; };
  const paintRock = (R, K, hp, rr) => {
    let g = `<path d="${rockPath(R, 1, 0, 0)}" fill="${K.sh}"/>`;
    g += `<path d="${rockPath(R, .9, -R.rx * .09, -R.ry * .07)}" fill="${K.mid}"/>`;
    g += `<path d="${rockPath(R, .66, -R.rx * .2, -R.ry * .17)}" fill="${K.lt}" opacity=".88"/>`;
    g += `<path d="${rockPath(R, .34, -R.rx * .33, -R.ry * .3)}" fill="${K.hi}" opacity=".6"/>`;
    // shaded underside and a dark seam where it sits on the rock below
    g += `<path d="${rockPath(R, .96, R.rx * .08, R.ry * .14)}" fill="none" stroke="${K.dk}" stroke-width="${F(Math.max(.8, hp * .008))}" opacity=".35"/>`;
    // weathering cracks and joints
    const nc = 2 + Math.floor(rr() * 3);
    for (let i = 0; i < nc; i++) { const x0 = R.cx + (rr() - .5) * R.rx * 1.3, y0 = R.cy + (rr() - .6) * R.ry, x1 = x0 + (rr() - .3) * R.rx * .8, y1 = y0 + (rr() - .1) * R.ry * .9;
      g += `<path d="M${F(x0)},${F(y0)} Q${F((x0 + x1) / 2 + (rr() - .5) * R.rx * .3)},${F((y0 + y1) / 2 + (rr() - .5) * R.ry * .3)} ${F(x1)},${F(y1)}" stroke="${K.dk}" stroke-width="${F(Math.max(.7, hp * .005))}" fill="none" opacity=".42" stroke-linecap="round"/>`; }
    // grain, lichen and speckle
    const ns = Math.min(70, Math.max(10, Math.round(R.rx * R.ry / 90)));
    for (let i = 0; i < ns; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * .8, x = R.cx + Math.cos(a) * R.rx * d, y = R.cy + Math.sin(a) * R.ry * d * (Math.sin(a) > 0 ? .7 : 1), q = rr();
      g += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(Math.max(.6, hp * (.004 + rr() * .007)))}" fill="${q < .45 ? K.dk : q < .7 ? K.hi : q < .88 ? K.lich : K.lich2}" opacity="${F(.2 + rr() * .3)}"/>`; }
    return g; };
  const boulderPile = (px, py, hp, fog, rr, wide) => {
    const K = rockCols(fog), rocks = [], W0 = hp * (wide || 1.55);
    // bottom row, second row on the seams, a few on top, a balanced capstone
    let x = -W0 / 2;
    while (x < W0 / 2 - hp * .1) { const rx = hp * (.15 + rr() * .12), ry = hp * (.15 + rr() * .1); rocks.push([x + rx, -ry * .82, rx, ry, 0]); x += rx * 1.5; }
    let prev = rocks.slice(), top = prev;
    for (let rw = 1; rw <= 3; rw++) {   // each row sits on the seams of the one below and is narrower
      const cur = []; const skip = .2 + rw * .12;
      for (let i = 0; i + 1 < prev.length; i++) { if (rr() < skip) continue; const a = prev[i], b = prev[i + 1], rx = hp * (.17 - rw * .02 + rr() * .08), ry = hp * (.17 - rw * .01 + rr() * .08);
        cur.push([(a[0] + b[0]) / 2 + (rr() - .5) * rx * .5, Math.min(a[1] - a[3] * .75, b[1] - b[3] * .75) - ry * .62, rx, ry, rw]); }
      if (!cur.length) break; cur.forEach(q => rocks.push(q)); prev = cur; top = cur; }
    { const cap = top[Math.floor(top.length * (.3 + rr() * .4))]; rocks.push([cap[0] + (rr() - .5) * cap[2] * .5, cap[1] - cap[3] * .8 - hp * .07, hp * (.11 + rr() * .06), hp * (.12 + rr() * .05), 4]); }
    // draw back to front: top rocks last, but sort the bottom row by lumpiness, not x
    let g = `<ellipse cx="${F(px + hp * .1)}" cy="${F(py + hp * .01)}" rx="${F(W0 * .58)}" ry="${F(Math.max(1.5, hp * .05))}" fill="${NIGHT ? "#02051a" : "#5a4458"}" opacity=".34"/>`;
    g += `<g transform="translate(${F(px)},${F(py)})" filter="url(#gdRock)">`;
    // a darker back row fills the gaps between the front boulders and gives the pile depth
    const KB = {}; Object.keys(K).forEach(k => KB[k] = mix(K[k], K.dk, .4));
    for (let i = 0; i < 6; i++) { const rx = hp * (.15 + rr() * .1), ry = hp * (.16 + rr() * .1), bx = (-W0 * .38) + i * W0 * .15 + (rr() - .5) * rx * .5;
      g += paintRock(rockSpec(bx, -hp * (.28 + rr() * .22), rx, ry, rr), KB, hp, rr); }
    rocks.sort((a, b) => a[4] - b[4]).forEach(([cx, cy, rx, ry]) => { g += paintRock(rockSpec(cx, cy, rx, ry, rr), K, hp, rr); });
    return g + `</g>`; };

  /* ---------- Joshua trees: shaggy forked limbs ending in spiky rosettes ---------- */
  const joshua = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), B = [C("#3e3028"), C("#6e5842"), C("#a08662")], dead = C("#b09a6a");
    const tips = [], limbs = []; let g = `<ellipse cx="${F(px + hp * .08)}" cy="${F(py + hp * .005)}" rx="${F(hp * .32)}" ry="${F(Math.max(1.2, hp * .03))}" fill="${NIGHT ? "#02051a" : "#5a4458"}" opacity=".32"/>`;
    const maxD = hp > 150 ? 3 : hp > 60 ? 2 : 1;
    const limb = (x, y, ang, len, wd, d) => {
      const x1 = x + Math.sin(ang) * len, y1 = y - Math.cos(ang) * len, w1 = wd * (d === 0 ? .62 : .78), cx = x + Math.sin(ang - .12) * len * .5, cy = y - Math.cos(ang - .12) * len * .5;
      limbs.push({ x, y, x1, y1, wd, w1, cx, cy, d, ang });
      if (d < maxD) { const kids = d === 0 ? 3 : 2 + (rr() < .45 ? 1 : 0);
        for (let i = 0; i < kids; i++) { const spread = (i - (kids - 1) / 2) * (.62 + rr() * .3) + (rr() - .5) * .25; limb(x1, y1, ang * .35 + spread, len * (.62 + rr() * .2), w1 * .8, d + 1); } }
      else tips.push([x1, y1, ang]); };
    limb(px, py, (rr() - .5) * .12, hp * .38, hp * .062, 0);
    limbs.forEach(L => {
      const nx = Math.cos(L.ang), ny = Math.sin(L.ang);
      const poly = (a, b) => `M${F(L.x + nx * L.wd * a)},${F(L.y + ny * L.wd * a)} Q${F(L.cx + nx * (L.wd + L.w1) * .5 * a)},${F(L.cy + ny * (L.wd + L.w1) * .5 * a)} ${F(L.x1 + nx * L.w1 * b)},${F(L.y1 + ny * L.w1 * b)}`;
      g += `<path d="${poly(-.5, -.5)} L${F(L.x1 + nx * L.w1 * .5)},${F(L.y1 + ny * L.w1 * .5)} Q${F(L.cx + nx * (L.wd + L.w1) * .25)},${F(L.cy + ny * (L.wd + L.w1) * .25)} ${F(L.x + nx * L.wd * .5)},${F(L.y + ny * L.wd * .5)}Z" fill="${B[1]}"/>`;
      g += `<path d="${poly(-.5, -.5)} L${F(L.x1 - nx * L.w1 * .05)},${F(L.y1 - ny * L.w1 * .05)} L${F(L.x - nx * L.wd * .05)},${F(L.y - ny * L.wd * .05)}Z" fill="${B[2]}" opacity=".8"/>`;
      g += `<path d="M${F(L.x + nx * L.wd * .5)},${F(L.y + ny * L.wd * .5)} Q${F(L.cx + nx * (L.wd + L.w1) * .25)},${F(L.cy + ny * (L.wd + L.w1) * .25)} ${F(L.x1 + nx * L.w1 * .5)},${F(L.y1 + ny * L.w1 * .5)} L${F(L.x1 + nx * L.w1 * .1)},${F(L.y1 + ny * L.w1 * .1)} L${F(L.x + nx * L.wd * .1)},${F(L.y + ny * L.wd * .1)}Z" fill="${B[0]}" opacity=".7"/>`;
      if (hp > 60) { const nb = Math.round(hp * .05 / (L.d + 1)); // shaggy bark and a skirt of dead leaves hanging below the rosettes
        for (let i = 0; i < nb; i++) { const t = rr(), bx = L.x + (L.x1 - L.x) * t + nx * L.wd * (rr() - .5) * .7, by = L.y + (L.y1 - L.y) * t, ln = hp * (.012 + rr() * .02) * (L.d > 1 ? 1.4 : 1);
          g += `<path d="M${F(bx)},${F(by)} l${F((rr() - .5) * ln * .5)},${F(ln)}" stroke="${L.d > 1 && t > .5 ? dead : B[rr() < .5 ? 0 : 2]}" stroke-width="${F(Math.max(.6, hp * .0045))}" stroke-linecap="round" opacity=".75"/>`; } } });
    tips.forEach(([tx, ty, ang]) => {
      const R = hp * (hp > 150 ? .11 : .12), nsp = hp > 150 ? 96 : hp > 60 ? 48 : 18, sw = Math.max(.7, hp * .0058);
      g += `<circle cx="${F(tx)}" cy="${F(ty)}" r="${F(R * .22)}" fill="${C("#4a4a28")}"/>`;
      for (let i = 0; i < nsp; i++) { const a = -Math.PI * (.02 + rr() * .96) + (rr() < .12 ? Math.PI * .5 * (rr() < .5 ? 1 : -1) * rr() : 0), L = R * (.62 + rr() * .55), lit = Math.cos(a) < 0 ? 1 : 0;
        const tipx = tx + Math.cos(a) * L, tipy = ty + Math.sin(a) * L * .85 + L * .1;
        g += `<path d="M${F(tx)},${F(ty)} Q${F(tx + Math.cos(a) * L * .55)},${F(ty + Math.sin(a) * L * .55 - L * .08)} ${F(tipx)},${F(tipy)}" stroke="${C(lit ? (rr() < .5 ? "#c4c070" : "#a4b058") : (rr() < .5 ? "#5a6a34" : "#3e4c28"))}" stroke-width="${F(sw)}" fill="none" stroke-linecap="round"/>`; }
      g += `<circle cx="${F(tx - R * .22)}" cy="${F(ty - R * .35)}" r="${F(R * .3)}" fill="${C("#d8d488")}" opacity=".16"/>`; });
    return `<g filter="url(#gdLeafy)">${g}</g>`; };

  /* ---------- low shrubs, yucca clumps, dry grass ---------- */
  const creosote = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)); let g = `<ellipse cx="${F(px + hp * .1)}" cy="${F(py)}" rx="${F(hp * .8)}" ry="${F(Math.max(1, hp * .09))}" fill="${NIGHT ? "#02051a" : "#5a4458"}" opacity=".3"/>`;
    const n = Math.min(160, Math.max(10, Math.round(hp * 1.3))), cols = ["#a4a868", "#8a9456", "#6a7a44", "#4e6038", "#c0bc7c"];
    for (let i = 0; i < n; i++) { const a = rr() * 3.14, d = Math.sqrt(rr()), x = px + Math.cos(a) * hp * .7 * d * (rr() < .5 ? 1 : -1), y = py - hp * (.08 + .7 * Math.sqrt(Math.max(0, 1 - d * d)) * (.5 + rr() * .5)), lit = x < px - hp * .1 ? 2 : x > px + hp * .15 ? 0 : 1;
      g += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(Math.max(.7, hp * (.035 + rr() * .045)))}" ry="${F(Math.max(.5, hp * (.02 + rr() * .03)))}" transform="rotate(${F((rr() - .5) * 80)} ${F(x)} ${F(y)})" fill="${C(cols[Math.min(4, Math.floor(rr() * 3) + (lit === 2 ? 0 : lit === 0 ? 2 : 1))])}" opacity=".92"/>`; }
    for (let i = 0; i < 6; i++) g += `<path d="M${F(px + (rr() - .5) * hp * .3)},${F(py)} l${F((rr() - .5) * hp * .9)},${F(-hp * (.25 + rr() * .3))}" stroke="${C("#5a4a3a")}" stroke-width="${F(Math.max(.5, hp * .012))}" opacity=".7"/>`;
    return `<g filter="url(#gdLeafy)">${g}</g>`; };
  const yucca = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)); let g = "";
    const n = Math.max(10, Math.round(hp * .9)), sw = Math.max(.6, hp * .016);
    for (let i = 0; i < n; i++) { const a = -Math.PI * (.05 + rr() * .9), L = hp * (.5 + rr() * .5), lit = Math.cos(a) < 0;
      g += `<path d="M${F(px)},${F(py - hp * .1)} Q${F(px + Math.cos(a) * L * .6)},${F(py - hp * .1 + Math.sin(a) * L * .7)} ${F(px + Math.cos(a) * L)},${F(py - hp * .1 + Math.sin(a) * L * .55 + L * .12)}" stroke="${C(lit ? (rr() < .5 ? "#b8bc78" : "#98a860") : "#4e6038")}" stroke-width="${F(sw)}" fill="none" stroke-linecap="round"/>`; }
    return g; };
  const tuft = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)); let g = "";
    for (let i = 0; i < 6; i++) { const dx = (i - 2.5) * hp * .08, lean = (rr() - .5) * hp * .5;
      g += `<path d="M${F(px + dx)},${F(py)} Q${F(px + dx + lean * .4)},${F(py - hp * .6)} ${F(px + dx + lean)},${F(py - hp)}" stroke="${C(i % 2 ? "#d8c486" : "#a88c54")}" stroke-width="${F(Math.max(.6, hp * .06))}" stroke-linecap="round" fill="none"/>`; }
    return g; };

  /* ---------- two pale desert ranges ---------- */
  [[8400, 1500, "r2", 9600, "#b09098"], [5000, 950, "r1", 6400, "#c09478"]].forEach(([zc, hh, tag, zz, rock], q) => {
    const rP = rng(5900 + q * 83), PK = [];
    for (let x = -16000; x < 16000; x += 1400 * (.6 + rP() * .7)) { const edge = .42 + .58 * Math.exp(-Math.pow(x / (zc * .27), 2));
      PK.push({ x, z: zc + (rP() - .5) * 600, h: hh * (.5 + rP() * .8) * edge, rx: 1500 * (.8 + rP() * .7), rz: 1300 }); }
    const MF = mountainField({ seed: 5900 + q * 83, scale: 1500, oct: 7, warp: .35, peaks: PK });
    const colR = mountainColor({ seed: 53 + q, snow: 99999, tree: 0, forest: rock, rock, rock2: q ? "#6a4256" : "#7a5a74", scree: "#d0a888" });
    w.raster({ tag, z0: zc - 2200, z1: zz + 2600, step: .0012, minStep: 1, scale: .75, top: 100, bottom: WY + 8, h: (x, z) => MF(x, z) * .7,
      col: colR, tone: rgbTone(T), fog: HZ, fogK: .00014 + q * .00004, amb: NIGHT ? .56 : .5, light: LIGHTV }); });

  /* ---------- the sand ---------- */
  const sandCol = (x, y, z) => {
    const n = N3(x / 30, z / 30) * .5 + N2(x / 6, z / 6) * .3 + N1(x / 1.4, z / 1.4) * .12;
    const base = mix(mix("#c4a068", "#dcc088", sm(n + .5)), "#a98458", sm(-n * 1.3) * .5);
    const wash = sm(Math.exp(-Math.pow((x + 30 + z * .1) / 18, 2)) * 1.2);
    return mix(mix(base, "#e4d2a8", wash * .5), "#8a7a66", sm(N2(x / 2.2 + 9, z / 2.2) * 1.4 - .3) * .18); };
  w.terrain({ x0: z => -z * .98 - 2, x1: z => z * .98 + 2, z0: 1.6, z1: 150, nx: 150, nz: 100, shade: .3, h: ground, col: sandCol });
  w.terrain({ x0: z => -z * .98 - 2, x1: z => z * .98 + 2, z0: 150, z1: 2800, nx: 130, nz: 110, shade: .3, h: ground, col: sandCol });

  const put = (fn, x, z, hm, bias) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, bias: bias || 0, fn: (px, py, k, fog) => fn(px, py, hm * k, fog, rr) }); };
  const tiny = (x, z, hm) => { const rr = rng(seed + Math.round(x * 3.1 + z * 5.7)); w.sprite({ x, z, y: ground(x, z), fn: (px, py, k, fog) => boulderPile(px, py, hm * k, fog, rr, 1.2 + rr() * .6) }); };

  /* near ground cover */
  const clear = (x, z) => x > -13 && x < 13 && z > 26 && z < 70;   // camp, hero pile and the big tree keep their ground
  for (let i = 0; i < 90; i++) { const z = 14 + Math.pow(r(), 1.5) * 260, x = (r() * 2 - 1) * z * .9; if (clear(x, z)) continue; put(creosote, x, z, .35 + r() * .5, -1); }
  for (let i = 0; i < 26; i++) { const z = 16 + Math.pow(r(), 1.4) * 220, x = (r() * 2 - 1) * z * .9; if (clear(x, z)) continue; put(yucca, x, z, .5 + r() * .6, -1); }
  for (let i = 0; i < 300; i++) { const z = 10 + Math.pow(r(), 1.4) * 120, x = (r() * 2 - 1) * z * .9; if (clear(x, z)) continue; put(tuft, x, z, .07 + r() * .1, -2); }
  const pebbles = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)); let g = "";
    for (let i = 0; i < 7; i++) { const x = px + (rr() - .5) * hp * 3, y = py + (rr() - .3) * hp * .35, a = hp * (.1 + rr() * .22);
      g += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(a)}" ry="${F(a * .6)}" fill="${C("#7a6068")}"/><ellipse cx="${F(x - a * .2)}" cy="${F(y - a * .15)}" rx="${F(a * .7)}" ry="${F(a * .4)}" fill="${C(rr() < .5 ? "#c4a48c" : "#b08c7c")}"/>`; }
    return g; };
  for (let i = 0; i < 160; i++) { const z = 7 + Math.pow(r(), 1.5) * 90, x = (r() * 2 - 1) * z * .9; if (clear(x, z)) continue; put(pebbles, x, z, .07 + r() * .08, -2); }
  for (let i = 0; i < 60; i++) { const z = 12 + Math.pow(r(), 1.4) * 160, x = (r() * 2 - 1) * z * .9; if (clear(x, z)) continue; tiny(x, z, .22 + r() * .5); }

  /* hero boulder pile and Joshua trees */
  { const rr = rng(seed + 91), yy = ground(3.5, 52); w.sprite({ x: 3.5, z: 52, y: yy, fn: (px, py, k, fog) => boulderPile(px, py, 7.4 * k, fog, rr, 1.05) }); }
  /* two big boulders in the near ground frame the view at the left and right edges */
  { const rr = rng(seed + 92); w.sprite({ x: -9.5, z: 17, y: ground(-9.5, 17), bias: -2, fn: (px, py, k, fog) => boulderPile(px, py, 2.4 * k, fog, rr, .95) }); }
  { const rr = rng(seed + 93); w.sprite({ x: 10, z: 19, y: ground(10, 19), bias: -2, fn: (px, py, k, fog) => boulderPile(px, py, 2.6 * k, fog, rr, .95) }); }
  put(joshua, -10, 44, 5.0, 0);
  put(joshua, 17, 62, 4.6, 0);
  put(boulderPile, -26, 96, 5.2, 0);
  put(boulderPile, 34, 118, 4.4, 0);
  put(joshua, 8, 33, 2.6, 0);
  put(joshua, -24, 70, 3.4, 0);
  put(joshua, 31, 82, 3.8, 0);
  /* a scatter of Joshua trees and outcrops across the basin */
  for (let i = 0; i < 70; i++) { const z = 110 + Math.pow(r(), 1.1) * 900, x = (r() - .5) * 1.8 * z; if (sx(x, z) < -60 || sx(x, z) > W + 60) continue;
    put(joshua, x, z, 3.5 + r() * 3.6, 0); }
  for (let i = 0; i < 26; i++) { const z = 160 + Math.pow(r(), 1.1) * 900, x = (r() - .5) * 1.8 * z; if (sx(x, z) < -80 || sx(x, z) > W + 80) continue;
    put(boulderPile, x, z, 3 + r() * 6, 0); }
  for (let i = 0; i < 300; i++) { const z = 100 + Math.pow(r(), 1.2) * 1500, x = (r() - .5) * 2 * z; if (sx(x, z) < -30 || sx(x, z) > W + 30) continue;
    put(creosote, x, z, .9 + r() * 1.1, -1); }

  /* ---------- camp: stone fire ring and a dome tent ---------- */
  const FXp = -1.6, FZp = 37, FYp = ground(FXp, FZp);
  w.sprite({ x: FXp, z: FZp, y: FYp, bias: -3, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)); let g = "";
    g += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * .85)}" ry="${F(k * .16)}" fill="${C("#3a2e30")}" opacity=".5"/>`;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, x = px + Math.cos(a) * k * .62, y = py + Math.sin(a) * k * .12;
      g += `<ellipse cx="${F(x)}" cy="${F(y - k * .07)}" rx="${F(k * .17)}" ry="${F(k * .11)}" fill="${C(i % 3 ? "#9a7a70" : "#b89a88")}"/><ellipse cx="${F(x - k * .04)}" cy="${F(y - k * .1)}" rx="${F(k * .09)}" ry="${F(k * .05)}" fill="${C("#e0c8ae")}" opacity=".7"/>`; }
    if (NIGHT) {
      g += `<ellipse cx="${F(px)}" cy="${F(py - k * .05)}" rx="${F(k * .5)}" ry="${F(k * .1)}" fill="#c8481c"/><ellipse cx="${F(px)}" cy="${F(py - k * .07)}" rx="${F(k * .36)}" ry="${F(k * .07)}" fill="#ff8a30"/>`;
      g += `<path d="M${F(px - k * .34)},${F(py - k * .06)} Q${F(px - k * .3)},${F(py - k * .6)} ${F(px - k * .1)},${F(py - k * .72)} Q${F(px - k * .12)},${F(py - k * .4)} ${F(px - k * .02)},${F(py - k * .3)} Q${F(px + k * .12)},${F(py - k * .62)} ${F(px + k * .2)},${F(py - k * .5)} Q${F(px + k * .36)},${F(py - k * .3)} ${F(px + k * .32)},${F(py - k * .06)}Z" fill="#ff7a22"/>`;
      g += `<path d="M${F(px - k * .2)},${F(py - k * .06)} Q${F(px - k * .16)},${F(py - k * .4)} ${F(px - k * .02)},${F(py - k * .48)} Q${F(px + k * .08)},${F(py - k * .3)} ${F(px + k * .18)},${F(py - k * .06)}Z" fill="#ffc24a"/><path d="M${F(px - k * .08)},${F(py - k * .06)} Q${F(px)},${F(py - k * .3)} ${F(px + k * .07)},${F(py - k * .06)}Z" fill="#fff0b0"/>`;
    } else {
      g += `<ellipse cx="${F(px)}" cy="${F(py - k * .05)}" rx="${F(k * .5)}" ry="${F(k * .1)}" fill="${C("#5a4a46")}"/><path d="M${F(px - k * .3)},${F(py - k * .08)} l${F(k * .5)},${F(-k * .06)} M${F(px - k * .2)},${F(py - k * .03)} l${F(k * .45)},${F(-k * .09)}" stroke="${C("#2a2020")}" stroke-width="${F(Math.max(1.4, k * .09))}" stroke-linecap="round"/>`; }
    return g; } });
  const TX = -5.8, TZ = 41, TYp = ground(TX, TZ);
  w.sprite({ x: TX, z: TZ, y: TYp, bias: -3, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)), bw = k * 1.5, bh = k * 1.15; let g = "";
    g += `<ellipse cx="${F(px + bw * .1)}" cy="${F(py)}" rx="${F(bw * .62)}" ry="${F(k * .1)}" fill="${NIGHT ? "#02051a" : "#5a4458"}" opacity=".34"/>`;
    const dome = (sc, dx, dy) => `M${F(px - bw * sc + dx)},${F(py + dy)} C${F(px - bw * sc * .9 + dx)},${F(py - bh * 1.3 * sc + dy)} ${F(px + bw * sc * .9 + dx)},${F(py - bh * 1.3 * sc + dy)} ${F(px + bw * sc + dx)},${F(py + dy)}Z`;
    g += `<path d="${dome(1, 0, 0)}" fill="${C("#7a3a2a")}"/><path d="${dome(.9, -bw * .06, -k * .015)}" fill="${C("#c8603a")}"/><path d="${dome(.62, -bw * .16, -k * .05)}" fill="${C("#e88a58")}" opacity=".85"/>`;
    g += `<path d="M${F(px - bw * .22)},${F(py)} Q${F(px - bw * .22)},${F(py - bh * .62)} ${F(px - bw * .02)},${F(py - bh * .68)} Q${F(px + bw * .2)},${F(py - bh * .62)} ${F(px + bw * .2)},${F(py)}Z" fill="${NIGHT ? "#ffc070" : C("#3a2a28")}"/><path d="M${F(px - bw * .02)},${F(py - bh * .68)} L${F(px - bw * .02)},${F(py)}" stroke="${C("#7a3a2a")}" stroke-width="${F(Math.max(.8, k * .03))}"/>`;
    g += `<path d="M${F(px - bw * .1)},${F(py - bh * .84)} Q${F(px + bw * .4)},${F(py - bh * .96)} ${F(px + bw * .68)},${F(py - bh * .2)}" stroke="${C("#4a2418")}" stroke-width="${F(Math.max(.8, k * .02))}" fill="none"/>`;
    if (NIGHT) g += `<ellipse cx="${F(px)}" cy="${F(py - bh * .3)}" rx="${F(bw * 1.2)}" ry="${F(bh * .9)}" fill="url(#gdPool)"/>`;
    return g; } });
  if (NIGHT) {
    w.sprite({ x: FXp, z: FZp - .4, y: FYp + .3, bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py - k * .25)}" r="${F(k * 3.2)}" fill="url(#gdGlow)" opacity=".7"/>` });
    w.sprite({ x: FXp, z: FZp, y: FYp, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py + k * .1)}" rx="${F(k * 9)}" ry="${F(Math.max(2, k * 1.2))}" fill="url(#gdPool)"/>` });
  }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#gdWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#gdMist)" opacity="${NIGHT ? op * .55 : op}"/></g>`;
  s += w.draw({ where: o => o.tag === "r2" });
  s += mist(340, WY + 6, .55);
  s += w.draw({ where: o => o.tag === "r1" });
  s += mist(360, WY + 6, .5);
  s += w.draw({ where: o => !o.raster });
  const puff = (top, dx, op) => { let g = `<g class="smoke" filter="url(#gdPuff)" opacity="${NIGHT ? op * .5 : op}">`;
    for (let i = 0; i < 12; i++) { const t = i / 11;
      g += `<ellipse cx="${F(top[0] + t * t * dx + Math.sin(i * 1.3) * 4)}" cy="${F(top[1] - t * 90)}" rx="${F(3 + t * 16)}" ry="${F(3 + t * 10)}" fill="${NIGHT ? "#8088a8" : "#e8e4dc"}" opacity="${F(.6 - t * .5)}"/>`; }
    return g + `</g>`; };
  if (NIGHT) s += puff(w.proj([FXp, FYp + 1.2, FZp]), 30, .5);
  if (NIGHT) s += `<defs><linearGradient id="gdDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".4"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#gdDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#gdPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
