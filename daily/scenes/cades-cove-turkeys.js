/* Cades Cove Turkeys: crouched in the broomsedge of a Great Smoky Mountains cove
   on a late-autumn morning. A flock of wild turkeys forages across the meadow, a
   tom in full display among the hens. Behind them a weathered log cabin with a
   stone end chimney and a shake roof sits just right of centre, a worm fence
   runs in from the lower left, and a bare bronze-leaved oak rises behind the
   chimney. Woods close the cove, a white meeting house stands far off on the
   right, and four ranges of the Smokies stack up in blue haze with mist between.
   All land and objects are placed in metres with world3d(); the ranges are
   separate rasters so mist can lie between them.
   opts.time === "night": moonless, Milky Way, lamplit cabin, the turkeys gone to
   roost in the oak. opts.fireball: true adds a Taurid fireball and two fainter
   meteors (night only; used by the Nov 5 Taurid peak, not by the pool).
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(),
   noise2(), mountainField(), mountainColor(), hexRGB() and rgbTone() from
   reference/scene-helpers.js. opts.part = "sky" | "clouds" | "land".        */
function cadesCoveTurkeysArt(opts = {}) {
  const NIGHT = opts.time === "night", FIRE = NIGHT && !!opts.fireball;
  const seed = opts.seed || 8823;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 410, EYE = 1.05, FL = 1900, LX = NIGHT ? 700 : 2780, LY = NIGHT ? -300 : 150;
  const T = c => NIGHT ? mix(mix(c, "#6a7090", .42), "#0a1232", .64) : c;
  const HZ = NIGHT ? "#1a264c" : "#adc0d8", RIM = NIGHT ? "#a8b8e8" : "#fff0c8", LAMP = "#ffc868", SHADE = NIGHT ? "#04060e" : "#3a3850";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const cl = v => Math.max(0, Math.min(.999, v));
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .78 + rr() * .4; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02050f"/><stop offset=".5" stop-color="#081230"/><stop offset=".86" stop-color="#14204a"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#6c9acb"/><stop offset=".42" stop-color="#a6c4e0"/><stop offset=".8" stop-color="#dfe2da"/><stop offset="1" stop-color="#f6e6c6"/>`;
  const light = NIGHT
    ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff2cc" stop-opacity=".95"/><stop offset=".22" stop-color="#ffe2a8" stop-opacity=".5"/><stop offset=".6" stop-color="#ffd890" stop-opacity=".14"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/>`;
  let s = `<defs id="ccdefs">
    <linearGradient id="ccSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="ccLight" cx="${LX}" cy="${LY}" r="1650" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="ccMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="ccGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <radialGradient id="ccPool"><stop offset="0" stop-color="#ffb860" stop-opacity=".42"/><stop offset=".55" stop-color="#ffa850" stop-opacity=".12"/><stop offset="1" stop-color="#ffa850" stop-opacity="0"/></radialGradient>
    <radialGradient id="ccHead"><stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="#d8ffe4" stop-opacity=".9"/><stop offset=".55" stop-color="#7effb0" stop-opacity=".26"/><stop offset="1" stop-color="#7effb0" stop-opacity="0"/></radialGradient>
    <linearGradient id="ccTail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9a50" stop-opacity="0"/><stop offset=".55" stop-color="#ffc878" stop-opacity=".5"/><stop offset=".86" stop-color="#d8ffd8" stop-opacity=".9"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
    <linearGradient id="ccMet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfe0ff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".85"/></linearGradient>
    <filter id="ccCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="37" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="ccPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .35  0 0 0 .6 0"/></filter>
    <filter id="ccSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="ccWay" x="-20%" y="-50%" width="140%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".008 .02" numOctaves="4" seed="52" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="90" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="16"/></filter>
    <filter id="ccWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="ccPuff" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="15" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="ccTwig" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="ccLeafy" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".2" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#ccSky)"/>`;
  if (NIGHT) {
    s += `<g filter="url(#ccWay)" opacity=".13"><path d="M260,430 C520,300 860,150 1120,-40 L1370,-40 C1120,190 760,340 520,440Z" fill="#b8c4e8"/></g>`;
    for (let i = 0; i < 1000; i++) { let x, y;
      if (i < 320) { const t = rs(); x = 360 + t * 880 + (rs() - .5) * 190; y = 430 - t * 470 + (rs() - .5) * 90; }
      else { x = rs() * W; y = Math.pow(rs(), 1.25) * 380; }
      const big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .65)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 420)))}"/>`; }
    if (FIRE) {  // Taurus lies high in the east (off the upper right): meteors fall away from it, down and left
      const hx = 1345, hy = 112, tx = 1530, ty = -8, L = Math.hypot(tx - hx, ty - hy), rot = Math.atan2(hy - ty, hx - tx) * 180 / Math.PI;
      s += `<g transform="translate(${hx},${hy}) rotate(${F(rot)})"><path d="M${F(-L)},-.6 L0,-3.6 L0,3.6 L${F(-L)},.6Z" fill="url(#ccTail)"/></g>`;
      s += `<circle cx="${hx}" cy="${hy}" r="34" fill="url(#ccHead)"/><circle cx="${hx}" cy="${hy}" r="4.2" fill="#fff"/>`;
      [[1060, 190, 84, 1.0], [1700, 120, 66, .7]].forEach(([x, y, L2, q]) => {
        const ang = Math.atan2(y - -260, x - 2300) * 180 / Math.PI;
        s += `<g transform="translate(${x},${y}) rotate(${F(ang)})" opacity="${q}"><path d="M${-L2},-.4 L0,-1 L0,1 L${-L2},.4Z" fill="url(#ccMet)"/></g>`; });
    }
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#ccLight)"/>`;
    s += `<g class="rays" opacity=".07" filter="url(#ccSoft)">`;
    for (let k = 0; k < 6; k++) { const a = Math.PI - .34 + k * .07, L = 2100;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin morning streaks, faint at night ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#ccCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .022 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) { c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .025)}" fill="#101a38" opacity=".65"/>`; }
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#d9c5bb" opacity=".8"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .42)}" fill="#ebdccf" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .4)}" fill="#fbf5e8" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#fff6dc"/>`);
    }
    return c + `</g></g>`;
  };
  s += `<g opacity="${NIGHT ? 1 : .62}">` + cloud(520, 118, 440, "drift1") + cloud(1150, 60, 260, "drift2") + cloud(1900, 138, 460, "drift3") + cloud(2380, 62, 240, "drift1") + cloud(150, 204, 240, "drift2") + `</g>`;
  if (!NIGHT) {   // a loose line of crows over the cove
    s += `<g class="birds" fill="none" stroke="#2c2830" stroke-width="2" stroke-linecap="round" opacity=".7">`;
    [[1010, 214, 1.0], [1046, 198, .85], [1082, 222, .8]].forEach(([x, y, k]) =>
      s += `<path d="M${F(x - 11 * k)},${F(y + 1 * k)} q${F(5 * k)},${F(-4 * k)} ${F(11 * k)},${F(-1 * k)} q${F(6 * k)},${F(-3 * k)} ${F(11 * k)},${F(1 * k)}"/>`);
    s += `</g>`;
  }
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const w = world3d({ h: EYE, hy: WY, f: FL, light: NIGHT ? [-.2, .8, .3] : [.62, .5, -.6], tone: T, fog: HZ, fogK: .00016,
    shadow: SHADE, rim: RIM, shade: .52, hi: .24, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const ground = (x, z) => .25 + .16 * N1(x / 34, z / 34) * sm(z / 14) + .03 * N2(x / 6, z / 6) * sm(z / 8) + 5 * sm((z - 300) / 1200);

  /* ---------- four ranges, each its own raster so mist can lie between them ---------- */
  const ranges = [
    { tag: "r4", zc: 16500, h: 1720, sp: 3800, rz: 2600, xs: 30000, seed: 811 },
    { tag: "r3", zc: 8600, h: 860, sp: 2100, rz: 1500, xs: 16000, seed: 327 },
    { tag: "r2", zc: 4200, h: 340, sp: 1150, rz: 800, xs: 8000, seed: 541 },
    { tag: "r1", zc: 2100, h: 128, sp: 560, rz: 380, xs: 4000, seed: 193 } ];
  const hillCol = mountainColor({ seed: 61, tree: 5000, goldK: .55, forest: "#3a4a42", gold: "#7e6a54", grass: "#4a4c40", rock: "#6e665a", rock2: "#4e4a44" });
  const hillNear = mountainColor({ seed: 63, tree: 5000, goldK: .8, forest: "#3a4034", gold: "#86603e", grass: "#54462f", rock: "#6e665a", rock2: "#4e4a44" });
  ranges.forEach(R => { const rP = rng(R.seed), PK = [];
    for (let x = -R.xs; x < R.xs; x += R.sp * (.6 + rP() * .7)) PK.push({ x, z: R.zc + (rP() - .5) * R.rz * .6, h: R.h * (.8 + rP() * .4), rx: R.sp * (.8 + rP() * .7), rz: R.rz });
    const MF = mountainField({ seed: R.seed, scale: R.zc * .34, oct: 6, warp: .3, peaks: PK });
    // a broad swell behind the middle, lower toward both text corners
    const hh = (x, z) => MF(x, z) * (.68 + .26 * Math.exp(-Math.pow((x / z) / .2, 2)));
    w.raster({ tag: R.tag, z0: R.zc - R.rz * 1.3, z1: R.zc + R.rz * 1.6, step: .0012, minStep: 1, scale: .75, top: 60, bottom: WY + 8, h: hh,
      col: R.tag === "r1" || R.tag === "r2" ? hillNear : hillCol, tone: rgbTone(T), fog: HZ, fogK: .00012, amb: NIGHT ? .55 : .46 }); });

  /* ---------- the meadow: broomsedge, olive grass, a wagon track ---------- */
  const GR = ["#6e7040", "#857f46", "#9c8a4c", "#ae9650", "#b98a44", "#a8743a", "#7c7c42"];
  const L3h = (a, b, t) => mix(a, b, Math.max(0, Math.min(1, t)));
  w.terrain({ x0: z => -z * .76 - 2, x1: z => z * .76 + 2, z0: 2.2, z1: 1500, nx: 120, nz: 96, shade: .28, h: ground,
    col: (x, y, z) => { const a = (N3(x / 22, z / 22) * .5 + .5) * 6, c = L3h(GR[Math.floor(a)], GR[Math.min(6, Math.floor(a) + 1)], a % 1);
      return mix(c, N2(x / 3, z / 3) > 0 ? "#c8b068" : "#55532e", Math.abs(N2(x / 3, z / 3)) * .28); } });
  const trackX = z => 2.6 + (46 - z) * .11 + .9 * Math.sin(z / 11);
  for (let z = 7.5; z < 40; z *= 1.05) { const z2 = z * 1.05;
    [-.55, .55].forEach(o => { const a = trackX(z) + o, b = trackX(z2) + o, ww = .19;
      w.add([{ P: [[a - ww, ground(a, z) + .03, z], [a + ww, ground(a, z) + .03, z], [b + ww, ground(b, z2) + .03, z2], [b - ww, ground(b, z2) + .03, z2]], c: mix("#8e7a56", "#a8966e", N2(z / 2, o) * .5 + .5), up: true, sh: .1 }], { bias: -.02 }); }); }

  /* ---------- trees ---------- */
  const BARK = ["#2e2626", "#3e3434", "#54484a", "#6e6260", "#8e807a", "#b0a294"];
  const OAKB = ["#3a1e10", "#5a2e14", "#7a401a", "#965424", "#ae6a30", "#c4843e", "#d8a05a", "#e8bc7c"];
  const PINE = ["#141c18", "#1c2820", "#24342a", "#2e4232", "#3a523a", "#4a6446", "#5e7a54"];
  const lightDir = NIGHT ? [.3, -.8] : [.82, -.4];
  const bareTree = (px, py, hp, fog, rr, kind, roost) => {
    const C = c => T(mix(c, HZ, fog)), B = BARK.map(C);
    let g = `<ellipse cx="${F(px + (NIGHT ? 0 : -hp * .4))}" cy="${F(py)}" rx="${F(hp * (NIGHT ? .25 : .55))}" ry="${F(Math.max(1, hp * .022))}" fill="#000" opacity=".18"/>`;
    const cfg = { oak: { tr: .27, sp: .85, up: .1, sh: .7, n0: 3 }, maple: { tr: .34, sp: .6, up: .3, sh: .7, n0: 3 }, tulip: { tr: .42, sp: .4, up: .6, sh: .72, n0: 3 } }[kind];
    if (hp < 64) {
      const rx = hp * (kind === "tulip" ? .28 : .38), ry = hp * .36, cy = py - hp * .6;
      g += `<path d="M${F(px - hp * .02)},${F(py)} L${F(px)},${F(cy + ry * .3)} L${F(px + hp * .02)},${F(py)}Z" fill="${B[1]}"/>`;
      const body = kind === "oak" ? C(mix(OAKB[2], "#6a5a5a", .3)) : C(NIGHT ? "#3c3644" : "#7a6a64");
      // an uneven crown from many small tufts, so no far tree reads as one ball
      g += `<g filter="url(#ccTwig)">`;
      for (let q = 0; q < 16; q++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()), ox = Math.cos(a) * d * rx, oy = Math.sin(a) * d * ry, lt = (ox / rx * lightDir[0] + oy / ry * lightDir[1]) * .5 + .5;
        const tuft = kind === "oak" ? C(mix(mix(OAKB[2], "#6a5a5a", .35), OAKB[4], lt * .75)) : C(mix(NIGHT ? "#3c3644" : "#6e5e5a", NIGHT ? "#565068" : "#a0908a", lt));
        g += `<path d="${blobP(px + ox, cy + oy, rx * (.22 + rr() * .2), ry * (.2 + rr() * .2), 6, rr)}" fill="${tuft}" opacity="${F(.55 + rr() * .35)}"/>`; }
      g += `</g>`;
      return g; }
    const segs = [], tips = [], maxD = hp > 260 ? 6 : hp > 140 ? 5 : 4;
    const grow = (x, y, a, L, wd, d) => {
      const bend = (rr() - .5) * .25, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
      segs.push([x, y, x + Math.cos(a + bend) * L * .5, y + Math.sin(a + bend) * L * .5, x2, y2, wd, d]);
      if (d >= maxD) { tips.push([x2, y2, a]); return; }
      const nb = d === 0 ? cfg.n0 : 2 + (rr() < .4 ? 1 : 0);
      for (let k = 0; k < nb; k++) { let na = a + (nb === 1 ? 0 : (k / (nb - 1) - .5) * 2 * cfg.sp) + (rr() - .5) * .4;
        na = na + (-Math.PI / 2 - na) * cfg.up * (d === 0 ? .6 : .15);
        grow(x2, y2, na, L * (cfg.sh + rr() * .12), wd * (.62 + rr() * .08), d + 1); } };
    grow(px, py, -Math.PI / 2 + (rr() - .5) * .08, hp * cfg.tr, hp * .05, 0);
    { const top = Math.min(...segs.map(sg => Math.min(sg[3], sg[5]))), sk = hp * .97 / Math.max(1, py - top);
      const S = (x, y) => [px + (x - px) * sk, py + (y - py) * sk];
      segs.forEach(sg => { [[0, 1], [2, 3], [4, 5]].forEach(([i, j]) => { const q = S(sg[i], sg[j]); sg[i] = q[0]; sg[j] = q[1]; }); sg[6] *= Math.min(1, sk); });
      tips.forEach(t => { const q = S(t[0], t[1]); t[0] = q[0]; t[1] = q[1]; }); }
    let tg = "";
    tips.forEach(([x, y, a]) => { for (let k = 0; k < 4; k++) { const b = a + (rr() - .5) * 1.4, L = hp * (.03 + rr() * .04);
      tg += `<path d="M${F(x)},${F(y)} l${F(Math.cos(b) * L)},${F(Math.sin(b) * L)}" stroke="${C(NIGHT ? "#4a4458" : "#6e6064")}" stroke-width=".7" opacity=".6"/>`; } });
    const xs = tips.map(t => t[0]), ys = tips.map(t => t[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const hx = (Math.max(...xs) - Math.min(...xs)) / 2, hy = (Math.max(...ys) - Math.min(...ys)) / 2;
    g += `<g filter="url(#ccTwig)" opacity=".28"><path d="${blobP(cx, cy + hy * .1, hx * .95, hy * .9, 10, rr)}" fill="${C(NIGHT ? "#3a3448" : "#8a7a7c")}"/></g>`;
    g += tg;
    segs.sort((a, b) => a[7] - b[7]).forEach(([x0, y0, qx, qy, x1, y1, wd, d]) => { const sw = Math.max(.5, wd);
      g += `<path d="M${F(x0)},${F(y0)} Q${F(qx)},${F(qy)} ${F(x1)},${F(y1)}" stroke="${B[d < 2 ? 1 : 2]}" stroke-width="${F(sw)}" fill="none" stroke-linecap="round"/>`;
      if (sw > 2.2) { const ox = lightDir[0] * sw * .28, oy = lightDir[1] * sw * .1;
        g += `<path d="M${F(x0 + ox)},${F(y0 + oy)} Q${F(qx + ox)},${F(qy + oy)} ${F(x1 + ox)},${F(y1 + oy)}" stroke="${B[4]}" stroke-width="${F(sw * .3)}" fill="none" stroke-linecap="round" opacity=".8"/>`; } });
    g += `<path d="M${F(px - hp * .07)},${F(py)} Q${F(px - hp * .025)},${F(py - hp * .02)} ${F(px - hp * .025)},${F(py - hp * .07)} L${F(px + hp * .025)},${F(py - hp * .07)} Q${F(px + hp * .025)},${F(py - hp * .02)} ${F(px + hp * .07)},${F(py)}Z" fill="${B[1]}"/>`;
    if (kind === "oak") { let lg = ""; const cs = [];
      tips.forEach(([x, y]) => { if (rr() < .25) return; const n = 4 + Math.floor(rr() * 6);
        for (let k = 0; k < n; k++) { const qx = x + (rr() - .5) * hp * .08, qy = y + (rr() - .5) * hp * .06, lit = ((qx - cx) / hx * lightDir[0] + (qy - cy) / hy * lightDir[1]) * .5 + .5;
          cs.push([qx, qy, cl(lit * .8 + (rr() - .5) * .35), hp * (.007 + rr() * .008)]); } });
      cs.sort((a, b) => a[2] - b[2]).forEach(([x, y, v, R]) => lg += `<path d="${blobP(x, y, R, R * .8, 6, rr)}" fill="${C(OAKB[Math.floor(v * OAKB.length)])}"/>`);
      g += `<g filter="url(#ccLeafy)">${lg}</g>`; }
    if (roost) {   // turkeys roost in big trees at night: hunched shapes along the limbs, tails hanging
      const seats = segs.filter(sg => sg[7] >= 2 && sg[7] <= 3 && Math.abs(sg[5] - sg[1]) < Math.abs(sg[4] - sg[0]) * 1.1 && sg[5] > py - hp * .85 && sg[5] < py - hp * .42);
      const used = [];
      for (let k = 0; k < seats.length && used.length < 6; k++) { const sg = seats[Math.floor(rr() * seats.length)], x = sg[4], y = sg[5];
        if (used.some(u => Math.hypot(u[0] - x, u[1] - y) < hp * .07)) continue; used.push([x, y]);
        const u = hp * .028, d = rr() < .5 ? 1 : -1, col = T("#1a1412");
        g += `<g fill="${col}"><ellipse cx="${F(x)}" cy="${F(y - u * .8)}" rx="${F(u * 1.3)}" ry="${F(u)}"/><path d="M${F(x - d * u)},${F(y - u * .9)} L${F(x - d * u * 2.4)},${F(y + u * 1.1)} L${F(x - d * u * 1.2)},${F(y + u * .2)}Z"/><path d="M${F(x + d * u * .8)},${F(y - u * 1.1)} Q${F(x + d * u * 1.2)},${F(y - u * 2)} ${F(x + d * u * 1.4)},${F(y - u * 2.5)}" stroke="${col}" stroke-width="${F(u * .35)}" fill="none"/></g>`; } }
    return g; };
  const whitePine = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), P = PINE.map(C);
    let g = `<path d="M${F(px - hp * .018)},${F(py)} L${F(px - hp * .004)},${F(py - hp * .97)} L${F(px + hp * .004)},${F(py - hp * .97)} L${F(px + hp * .018)},${F(py)}Z" fill="${C("#3a2e28")}"/>`;
    const n = hp > 80 ? 13 + Math.floor(rr() * 3) : 7;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), y = py - hp * (.2 + .78 * t), side = (i % 2 ? 1 : -1) * (rr() < .8 ? 1 : -1), wd = hp * (.36 - t * .3) * (.75 + rr() * .4);
      if (rr() < .04 && i < n - 1) continue;
      const sxo = px + side * wd * (.12 + rr() * .22), rx = wd * (.72 + rr() * .2), ry = hp * (.04 + rr() * .02);
      g += `<path d="M${F(px)},${F(y + ry * .2)} L${F(sxo)},${F(y)}" stroke="${C("#3a2e28")}" stroke-width="${F(Math.max(.5, hp * .008))}"/>`;
      if (hp < 50) { g += `<path d="${blobP(sxo, y, rx, ry * 1.3, 7, rr)}" fill="${P[2]}"/><path d="${blobP(sxo + lightDir[0] * rx * .25, y - ry * .4, rx * .6, ry * .6, 6, rr)}" fill="${P[4]}"/>`; continue; }
      g += `<path d="${blobP(sxo, y + ry * .3, rx, ry * 1.2, 9, rr)}" fill="${P[0]}"/>`;
      const m = Math.max(10, Math.min(70, Math.round(rx * .9)));
      for (let k = 0; k < m; k++) { const u = (rr() * 2 - 1), qx = sxo + u * rx * .9, qy = y - ry * (.2 + rr() * .6) * (1 - Math.abs(u) * .5), lit = cl((u * lightDir[0] + .5) * .7 + rr() * .3);
        g += `<path d="${blobP(qx, qy, rx * (.08 + rr() * .07), ry * (.3 + rr() * .25), 6, rr)}" fill="${P[1 + Math.floor(lit * 5)]}"/>`; } }
    return `<g filter="url(#ccLeafy)">${g}</g>`; };
  const tree = (x, z, h, kind, roost) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1));
    w.sprite({ x, z, y: ground(x, z), fn: (px, py, k, fog) => kind === "pine" ? whitePine(px, py, h * k, fog, rr) : bareTree(px, py, h * k, fog, rr, kind, roost) }); };

  // the woods closing the cove; lots with gaps, kept low enough to clear the text corners
  for (let i = 0; i < 620; i++) { const z = 200 + Math.pow(r(), .85) * 620, x = (r() - .5) * 2.6 * z, u = sx(x, z); if (u < -40 || u > W + 40) continue;
    if (N2(x / 150, z / 150) < -.32) continue;
    const q = r(), kind = q < .3 ? "pine" : q < .58 ? "oak" : q < .8 ? "maple" : "tulip";
    tree(x, z, (9 + r() * 7) * (z < 300 ? .86 : 1), kind); }
  // a few standing nearer, in the meadow
  [[-26, 124, 11, "maple"], [-46, 150, 12, "oak"], [-62, 182, 13, "tulip"], [27, 148, 12, "oak"], [48, 172, 13, "maple"], [74, 190, 12, "oak"], [-14, 150, 10, "tulip"], [15, 168, 11, "maple"], [96, 210, 13, "pine"], [-88, 222, 12, "pine"]].forEach(([x, z, h, k]) => tree(x, z, h, k));
  // the old oak behind the chimney; white pines by the cabin's right side
  tree(-9, 88, 16, "oak", NIGHT);
  [[11.5, 66, 5.8], [14.8, 72, 6.2], [18, 70, 5.2], [10, 82, 7], [20.5, 90, 7.2]].forEach(([x, z, h]) => tree(x, z, h, "pine"));

  /* ---------- the log cabin ---------- */
  const CX = 1.9, CZ = 44, CY = ground(CX, CZ), YAW = 24, CW = 9, CD = 6, CH = 3.1, CR = 2.6;
  const LOGS = ["#4e3a29", "#5a4531", "#463424", "#634c36", "#4a3827"], CHINK = "#a89a7e";
  w.house({ x: CX, z: CZ, y: CY, yaw: YAW, w: CW, d: CD, h: CH, rh: CR, clap: false, win: () => false, door: false,
    wall: "#6f5f4c", roof: "#5e5044", trim: "#4c3e30", shingle: false, rng: rl, fy: -.25, stone: "#8a8274",
    extra: (n, q, len) => {
      q(0, 0, len, CH, CHINK, { off: .02 });
      for (let v = .06, i = 0; v < CH - .1; v += .36, i++) { const c = LOGS[Math.floor(rl() * LOGS.length)];
        q(0, v, len, Math.min(CH, v + .28), c, { off: .03 });
        q(0, v + .2, len, Math.min(CH, v + .28), mix(c, "#b09a78", .45), { off: .035 });
        for (let j = 0; j < 3; j++) { const u = rl() * (len - 1), L = .5 + rl() * 1.6; q(u, v + .05 + rl() * .1, Math.min(len, u + L), v + .08 + rl() * .1, mix(c, "#1a120c", .45), { off: .036, op: .6 }); } }
      if (n === "front") {
        q(len * .5 - .62, .45, len * .5 + .62, 2.5, "#3e3226", { off: .05 });
        q(len * .5 - .5, .45, len * .5 + .5, 2.4, "#24170e", { off: .06 });
        [.17, .33].forEach(t => q(len * .5 - .5 + t * .01, .45 + t * 5.8, len * .5 + .5, .49 + t * 5.8, "#2e2218", { off: .065 }));
        [.2, .8].forEach(t => { const u = len * t;
          q(u - .62, 1.06, u + .62, 2.28, "#3e3226", { off: .05 });
          q(u - .5, 1.16, u + .5, 2.18, NIGHT ? LAMP : "#30404a", { off: .06, glow: NIGHT });
          q(u - .03, 1.16, u + .03, 2.18, "#2e2218", { off: .07 });
          q(u - .5, 1.64, u + .5, 1.7, "#2e2218", { off: .07 });
          if (!NIGHT) q(u - .5, 1.7, u, 2.18, "#a8bccc", { off: .065, op: .4 }); });
        // the porch roof's shade on the wall, deepest under the eave
        if (!NIGHT) [[1.4, .16], [2, .2], [2.6, .24]].forEach(([v, o]) => q(0, v, len, CH, "#120c08", { off: .08, op: o }));
      } } });
  const CP = w.frame({ x: CX, z: CZ, y: CY, yaw: YAW }).P;
  // the porch: floor, step, four posts clear of the door, a shake roof. No rail, so the door can be reached.
  { const PW = 3.5, ZA = -CD / 2, ZB = ZA - 2.4, q = CP([0, 0, ZA - 1.2]), st = CP([0, 0, ZB - .3]);
    w.box({ x: q[0], z: q[2], y: CY, yaw: YAW, w: 2 * PW + .2, d: 2.4, h: .45, c: "#54473a", top: "#7e6e58", bias: -5 });
    w.box({ x: st[0], z: st[2], y: CY, yaw: YAW, w: 1.5, d: .6, h: .22, c: "#6a6256", top: "#8e8678", bias: -5.2 });
    [-PW + .1, -1.15, 1.15, PW - .1].forEach(x => { const a = CP([x, .45, ZB + .12]), b = CP([x, 2.84, ZB + .12]);
      w.add([{ P: [a, b], c: "#3e3024", ln: .17, min: 1 }, { P: [[a[0] + .03, a[1], a[2]], [b[0] + .03, b[1], b[2]]], c: "#8a765a", ln: .05, min: .5, bias: 1 }], { bias: -5.6 }); });
    w.add([{ P: [CP([-PW - .25, CH + .1, ZA]), CP([PW + .25, CH + .1, ZA]), CP([PW + .25, 2.72, ZB - .25]), CP([-PW - .25, 2.72, ZB - .25])], c: "#544638", two: true, back: "#2c241c" }], { bias: -6 });
    for (let t = .1; t < 1; t += .17) { const zz = ZA + (ZB - .25 - ZA) * t, yy = CH + .1 + (2.72 - CH - .1) * t + .02;
      w.add([{ P: [CP([-PW - .25, yy, zz]), CP([PW + .25, yy, zz])], c: "#3a3028", ln: .035, min: .5, op: .7 }], { bias: -6.5 }); }
    w.add([{ P: [CP([-PW - .25, 2.7, ZB - .25]), CP([PW + .25, 2.7, ZB - .25])], c: "#3a2e24", ln: .1, min: .8 }], { bias: -6.6 }); }
  // shakes: rows and short joints on the front roof plane
  { const ov = .35, sl = CR / (CD / 2), A0 = -CD / 2 - ov, Y0 = CH - ov * sl, B = CW / 2 + ov;
    for (let t = .06; t < 1; t += .075) { const a = A0 + (0 - A0) * t, y = Y0 + (CH + CR - Y0) * t;
      w.add([{ P: [CP([-B, y + .02, a]), CP([B, y + .02, a])], c: "#3a3028", ln: .04, min: .5, op: .75 }], { bias: -9 });
      for (let j = 0; j < 26; j++) { const b = -B + rl() * 2 * B, a2 = a + .3;
        w.add([{ P: [CP([b, y + .02, a]), CP([b, y + .32 * sl / 1.2, a2])], c: rl() < .5 ? "#3e342a" : "#8a7a64", ln: .03, min: .4, op: .55 }], { bias: -9 }); } } }
  // stone chimney on the left gable end
  { const lx = -CW / 2 - .5, stones = (fc, Pf, x0, z0, ww, hh, y0) => { const dec = [];
      for (let v = 0; v < hh - .1; v += .3) for (let u = (Math.floor(v / .3) % 2) * .15; u < ww - .05; u += .3 + rl() * .18) { const u2 = Math.min(ww, u + .26 + rl() * .14), c = ["#8e8678", "#a09888", "#7a7266", "#b0a896", "#6e685e"][Math.floor(rl() * 5)];
        dec.push({ P: fc(u, v, u2, Math.min(hh, v + .25)), c }); }
      return dec; };
    const q = CP([lx, 0, 0]), yb = CY;
    w.box({ x: q[0], z: q[2], y: yb, yaw: YAW, w: 1.1, d: 1.9, h: 3.2, c: "#4e4840", top: "#6e665a", bias: -7, dec: (fc, Pf) => {
      fc[0].dec = stones((a, b, c, d) => [Pf([-.55 + a, b, -.96]), Pf([-.55 + c, b, -.96]), Pf([-.55 + c, d, -.96]), Pf([-.55 + a, d, -.96])], Pf, 0, 0, 1.1, 3.2);
      fc[3].dec = stones((a, b, c, d) => [Pf([-.56, b, -.95 + a]), Pf([-.56, b, -.95 + c]), Pf([-.56, d, -.95 + c]), Pf([-.56, d, -.95 + a])], Pf, 0, 0, 1.9, 3.2); } });
    w.box({ x: q[0], z: q[2], y: yb + 3.2, yaw: YAW, w: .95, d: 1.05, h: 3.6, c: "#4e4840", top: "#2a2622", bias: -7.2, dec: (fc, Pf) => {
      fc[0].dec = stones((a, b, c, d) => [Pf([-.475 + a, b, -.535]), Pf([-.475 + c, b, -.535]), Pf([-.475 + c, d, -.535]), Pf([-.475 + a, d, -.535])], Pf, 0, 0, .95, 3.6);
      fc[3].dec = stones((a, b, c, d) => [Pf([-.485, b, -.525 + a]), Pf([-.485, b, -.525 + c]), Pf([-.485, d, -.525 + c]), Pf([-.485, d, -.525 + a])], Pf, 0, 0, 1.05, 3.6); } }); }
  // woodpile, chopping block, pumpkins on the steps, a log corn crib, the far meeting house
  { const q = CP([-CW / 2 - 2.2, 0, -CD / 2 - 1.8]);
    // the sawn log ends of a stacked woodpile
    const ends = []; for (let row = 0; row < 5; row++) for (let i = 0; i < 13 - row; i++) ends.push([-1.25 + (i + row / 2) * .2, .1 + row * .17, mix("#c8a878", "#8a6a48", rl()), .085 + rl() * .02]);
    w.sprite({ x: q[0], z: q[2], y: CY, bias: -3, fn: (px, py, k, fog) => `<ellipse cx="${F(px - k * .5)}" cy="${F(py)}" rx="${F(k * 1.9)}" ry="${F(k * .07)}" fill="#000" opacity=".26"/>` + ends.map(([u, v, c, R]) => `<circle cx="${F(px + u * k)}" cy="${F(py - v * k)}" r="${F(k * .11)}" fill="${T("#2e241a")}"/><circle cx="${F(px + u * k)}" cy="${F(py - v * k)}" r="${F(R * k)}" fill="${T(c)}"/>`).join("") });
    const q2 = CP([-CW / 2 - 4.2, 0, -CD / 2 - 3.6]);
    w.cyl({ x: q2[0], z: q2[2], y: CY, r0: .28, r1: .26, h: .5, n: 10, c: "#6a543a", top: "#b0946a" }); }
  const pump = (x, z, y, R, hue) => w.sprite({ x, z, y, bias: -5, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)), rr = R * k;
    return `<ellipse cx="${F(px - rr * .3)}" cy="${F(py)}" rx="${F(rr * 1.2)}" ry="${F(rr * .22)}" fill="#000" opacity=".25"/><ellipse cx="${F(px)}" cy="${F(py - rr * .8)}" rx="${F(rr * 1.1)}" ry="${F(rr * .85)}" fill="${C(hue)}"/><ellipse cx="${F(px + rr * .25)}" cy="${F(py - rr * .86)}" rx="${F(rr * .55)}" ry="${F(rr * .7)}" fill="${C(mix(hue, "#ffd890", .3))}"/><path d="M${F(px)},${F(py - rr * 1.6)} l${F(rr * .1)},${F(-rr * .4)}" stroke="${C("#4a5a2a")}" stroke-width="${F(Math.max(1, rr * .18))}"/>`; } });
  { const a = CP([-1.6, 0, -CD / 2 - 2.65]), b = CP([-2.2, 0, -CD / 2 - 2.8]), c = CP([1.9, 0, -CD / 2 - 2.75]);
    pump(a[0], a[2], CY, .2, "#d8761c"); pump(b[0], b[2], CY, .15, "#e8962c"); pump(c[0], c[2], CY, .18, "#cf6a1c"); }
  w.house({ x: -19, z: 74, y: ground(-19, 74), yaw: 14, w: 4.8, d: 3.6, h: 2.3, rh: 2.1, clap: false, win: () => false, door: false, wall: "#6a5a48", roof: "#40362c", trim: "#463a2c", rng: rl,
    extra: (n, q, len) => { for (let v = .05; v < 2.25; v += .26) { q(0, v, len, Math.min(2.3, v + .15), mix("#6a5238", "#8a7458", rl()), { off: .03 }); } if (n === "front") q(len * .5 - .4, .1, len * .5 + .4, 1.7, "#3a2e22", { off: .05 }); } });
  { const x0 = 118, z0 = 270, g = ground(x0, z0), yy = -Math.atan2(x0, z0) * 180 / Math.PI;
    w.house({ x: x0, z: z0, y: g, yaw: yy, w: 7, d: 11, h: 4.2, rh: 3, gable: true, wall: "#f0ece0", roof: "#4a4a50", trim: "#f6f2ea", door: .5, winGap: 2.4, winTall: 1.3, rng: rl }); }

  /* ---------- the worm fence: zig-zag split rails, built panel by panel ---------- */
  const fence = (P0, P1, panels, off) => {
    const pts = [];
    for (let i = 0; i <= panels; i++) { const t = i / panels, x = P0[0] + (P1[0] - P0[0]) * t, z = P0[1] + (P1[1] - P0[1]) * t;
      const dx = P1[0] - P0[0], dz = P1[1] - P0[1], L = Math.hypot(dx, dz), o = (i % 2 ? 1 : -1) * off;
      pts.push([x - dz / L * o, z + dx / L * o]); }
    for (let i = 0; i < panels; i++) { const [xa, za] = pts[i], [xb, zb] = pts[i + 1], ya = ground(xa, za), yb = ground(xb, zb);
      for (let k = 0; k < 7; k++) { const v = .1 + k * .16 + (i % 2 ? .08 : 0), j = (rl() - .5) * .04;
        const c = ["#7a7264", "#8a8070", "#6e6658", "#94897a", "#807664"][Math.floor(rl() * 5)];
        w.add([{ P: [[xa, ya + v + j, za], [xb, yb + v - j, zb]], c: mix(c, "#332c26", .5), ln: .07, min: .8 }, { P: [[xa, ya + v + j + .025, za], [xb, yb + v - j + .025, zb]], c: mix(c, "#d4c8ae", .25), ln: .04, min: .5, bias: 1 }], { key: Math.min(za, zb) - .01 * k }); }
      // a contact shadow under each panel
      w.add([{ P: [[xa, ya + .02, za], [xb, yb + .02, zb], [xb - .2, yb + .02, zb], [xa - .2, ya + .02, za]], c: "#000000", glow: true, op: .22, up: true }], { bias: .3 }); } };
  fence([-13.5, 11.5], [-3.2, 104], 31, .62);   // in from beyond the left edge, so it has no cut end
  fence([8.5, 36], [92, 72], 30, .62);          // across the meadow and off the right edge

  /* ---------- wild turkeys (day; gone to roost at night) ---------- */
  const BRZ = ["#1a120c", "#2a1c12", "#3e2a18", "#56391e", "#704a26", "#8e6232", "#ae8044", "#cca064"];
  const turkey = (px, py, k, fog, o) => {
    const d = o.dir, C = c => T(mix(c, HZ, fog * .9)), BR = BRZ.map(C), m = v => v * k;
    const X = x => px + d * x * k, Y = y => py - y * k, rr = rng(o.seed);
    const tom = o.pose === "strut", forage = o.pose === "forage";
    let g = `<ellipse cx="${F(px - m(.24))}" cy="${F(py)}" rx="${F(m(tom ? .62 : .5))}" ry="${F(Math.max(.8, m(.05)))}" fill="#000" opacity=".28"/>`;
    const legC = C("#b08478"), lw = Math.max(.8, m(.032));
    const legs = o.pose === "walk" ? [[.02, .36, -.1, 0], [.1, .36, .18, 0]] : [[.0, .36, -.02, 0], [.11, .36, .12, 0]];
    legs.forEach(([x0, y0, x1, y1]) => g += `<path d="M${F(X(x0))},${F(Y(y0))} L${F(X((x0 + x1) / 2 + .02))},${F(Y(.17))} L${F(X(x1))},${F(Y(y1))} l${F(d * m(.07))},0" stroke="${legC}" stroke-width="${F(lw)}" fill="none" stroke-linejoin="round"/>`);
    const bc = [0, tom ? .6 : .55], brx = tom ? .32 : .3, bry = tom ? .27 : .2, tilt = forage ? -14 : tom ? 4 : -4;
    if (tom) {
      const fx = -.16, fy = .78, n = 26;
      for (let i = 0; i < n; i++) { const a = Math.PI * (.06 + .88 * i / (n - 1)), ex = fx + Math.cos(a) * .36 * -1, ey = fy + Math.sin(a) * .62 - .1;
        const wdt = .07, nx = Math.sin(a) * wdt, ny = Math.cos(a) * wdt * .5;
        g += `<path d="M${F(X(-.1))},${F(Y(.58))} L${F(X(ex - nx))},${F(Y(ey + ny))} Q${F(X(ex - Math.cos(a) * .04))},${F(Y(ey + Math.sin(a) * .06))} ${F(X(ex + nx))},${F(Y(ey - ny))}Z" fill="${BR[1 + (i % 2)]}"/>`;
        const t1 = .78, bx0 = -.1 + (ex + 0.1) * t1, by0 = .58 + (ey - .58) * t1;
        g += `<path d="M${F(X(bx0 - nx * t1))},${F(Y(by0 + ny * t1))} L${F(X(ex - nx))},${F(Y(ey + ny))} Q${F(X(ex - Math.cos(a) * .04))},${F(Y(ey + Math.sin(a) * .06))} ${F(X(ex + nx))},${F(Y(ey - ny))} L${F(X(bx0 + nx * t1))},${F(Y(by0 - ny * t1))}Z" fill="${C("#9a5a26")}"/>`;
        const t2 = .92, bx2 = -.1 + (ex + .1) * t2, by2 = .58 + (ey - .58) * t2;
        g += `<path d="M${F(X(bx2 - nx))},${F(Y(by2 + ny))} L${F(X(bx2 + nx))},${F(Y(by2 - ny))}" stroke="${C("#d8b478")}" stroke-width="${F(Math.max(.5, m(.02)))}"/>`;
        if (k > 40) for (let b = .35; b < .75; b += .08) { const bx = -.1 + (ex + .1) * b, by = .58 + (ey - .58) * b;
          g += `<path d="M${F(X(bx - nx * b))},${F(Y(by + ny * b))} L${F(X(bx + nx * b))},${F(Y(by - ny * b))}" stroke="${BR[0]}" stroke-width="${F(Math.max(.4, m(.012)))}"/>`; } }
    } else {
      // a folded tail: overlapping feathers drooping from the rump, each with a pale chestnut tip
      const bx = -.2, by = forage ? .6 : .56, tn = k > 30 ? 8 : 4;
      for (let i = 0; i < tn; i++) { const q = i / (tn - 1), a = (forage ? .12 : .34) + q * .62, Lf = .4 - Math.abs(q - .5) * .1, ex = bx - Math.cos(a) * Lf, ey = by - Math.sin(a) * Lf, wf = .042;
        const nx = Math.sin(a) * wf, ny = Math.cos(a) * wf, tx = bx - Math.cos(a) * Lf * .82, ty = by - Math.sin(a) * Lf * .82;
        g += `<path d="M${F(X(bx))},${F(Y(by))} L${F(X(ex + nx))},${F(Y(ey - ny))} Q${F(X(ex - Math.cos(a) * .03))},${F(Y(ey - Math.sin(a) * .03))} ${F(X(ex - nx))},${F(Y(ey + ny))}Z" fill="${BR[1 + (i % 3)]}"/>`;
        g += `<path d="M${F(X(tx + nx * .9))},${F(Y(ty - ny * .9))} L${F(X(ex + nx))},${F(Y(ey - ny))} Q${F(X(ex - Math.cos(a) * .03))},${F(Y(ey - Math.sin(a) * .03))} ${F(X(ex - nx))},${F(Y(ey + ny))} L${F(X(tx - nx * .9))},${F(Y(ty + ny * .9))}Z" fill="${C("#a0642e")}"/>`; } }
    const bcx = X(bc[0]), bcy = Y(bc[1]), RX = m(brx), RY = m(bry);
    let bg = `<ellipse cx="${F(bcx)}" cy="${F(bcy)}" rx="${F(RX)}" ry="${F(RY)}" fill="${BR[1]}"/>`;
    const nf = Math.max(14, Math.min(240, Math.round(k * 1.7))), fs = [];
    for (let i = 0; i < nf; i++) { const a = rr() * Math.PI * 2, q = Math.sqrt(rr()) * .9, ex = Math.cos(a) * q, ey = Math.sin(a) * q;
      const lit = cl((ex * lightDir[0] * d + ey * lightDir[1]) * .45 + .45 + (rr() - .5) * .3);
      fs.push([bcx + ex * RX, bcy + ey * RY, lit]); }
    fs.sort((a, b) => a[1] - b[1]).forEach(([x, y, v]) => { const R = Math.max(.9, m(.05));
      bg += `<path d="M${F(x - R)},${F(y - R * .4)} Q${F(x)},${F(y + R * 1.1)} ${F(x + R)},${F(y - R * .4)} Q${F(x)},${F(y + R * .2)} ${F(x - R)},${F(y - R * .4)}Z" fill="${BR[2 + Math.floor(v * 5)]}"/>`;
      if (k > 30) bg += `<path d="M${F(x - R * .7)},${F(y + R * .25)} Q${F(x)},${F(y + R * .75)} ${F(x + R * .7)},${F(y + R * .25)}" stroke="${C(v > .5 ? "#d89a4a" : "#6a7a4a")}" stroke-width="${F(Math.max(.4, R * .25))}" fill="none" opacity=".7"/>`; });
    const wx = X(-.04), wy = Y(bc[1] - .04);
    bg += `<ellipse cx="${F(wx)}" cy="${F(wy)}" rx="${F(m(.2))}" ry="${F(m(.1))}" fill="${BR[3]}" opacity=".9"/>`;
    // barred flight feathers: fine pale bars across dark primaries, not white stripes
    for (let i = 0; i < 9; i++) { const u = .03 - i * .032;
      bg += `<path d="M${F(X(u))},${F(Y(bc[1] - .07))} L${F(X(u - .06))},${F(Y(bc[1] - .15))}" stroke="${C(i % 2 ? "#3a2c1e" : "#a89a80")}" stroke-width="${F(Math.max(.5, m(.013)))}" opacity=".85"/>`; }
    g += `<g transform="rotate(${F(tilt * d)} ${F(bcx)} ${F(bcy)})">${bg}</g>`;
    if (tom) g += `<path d="M${F(X(.26))},${F(Y(.6))} L${F(X(.3))},${F(Y(.4))} L${F(X(.25))},${F(Y(.42))}Z" fill="${C("#141010")}"/>`;
    const hd = forage ? [.42, .2] : tom ? [.3, .92] : [.4, .9], nk0 = forage ? [.26, .52] : [.22, .68];
    const neckC = tom ? C("#c8566a") : C("#4a3a2c");
    g += `<path d="M${F(X(nk0[0]))},${F(Y(nk0[1]))} Q${F(X((nk0[0] + hd[0]) / 2 + (forage ? .08 : -.02)))},${F(Y((nk0[1] + hd[1]) / 2 + (forage ? .05 : 0)))} ${F(X(hd[0]))},${F(Y(hd[1]))}" stroke="${neckC}" stroke-width="${F(Math.max(1, m(tom ? .08 : .06)))}" fill="none" stroke-linecap="round"/>`;
    const hR = Math.max(1, m(tom ? .055 : .045));
    g += `<circle cx="${F(X(hd[0]))}" cy="${F(Y(hd[1]))}" r="${F(hR)}" fill="${tom ? C("#8ab4dc") : C("#8a98a4")}"/>`;
    if (tom) { g += `<circle cx="${F(X(hd[0] - .01))}" cy="${F(Y(hd[1] + .02))}" r="${F(hR * .55)}" fill="${C("#f2f0ee")}"/>`;
      g += `<path d="M${F(X(hd[0] + .02))},${F(Y(hd[1] - .03))} q${F(d * m(.05))},${F(m(.08))} ${F(d * m(.03))},${F(m(.16))}" stroke="${C("#c82a2a")}" stroke-width="${F(Math.max(.8, m(.035)))}" fill="none" stroke-linecap="round"/>`;
      g += `<ellipse cx="${F(X(hd[0] + .01))}" cy="${F(Y(hd[1] - .08))}" rx="${F(m(.04))}" ry="${F(m(.07))}" fill="${C("#c8302a")}"/>`; }
    g += `<path d="M${F(X(hd[0] + .04))},${F(Y(hd[1] + .01))} l${F(d * m(.06))},${F(m(forage ? .03 : .015))} l${F(-d * m(.06))},${F(m(.025))}Z" fill="${C("#d0c0a0")}"/>`;
    if (k > 25) g += `<circle cx="${F(X(hd[0] + .015))}" cy="${F(Y(hd[1] + .015))}" r="${F(Math.max(.5, m(.012)))}" fill="#101010"/>`;
    return g; };
  if (!NIGHT) [[-1.7, 14, "strut", 1], [.15, 16.5, "forage", -1], [-3.3, 17.5, "walk", 1], [2.5, 19, "forage", 1], [4.4, 22, "walk", -1], [-5, 22, "forage", 1], [1.2, 25, "walk", -1], [-.9, 30, "forage", -1], [6.6, 28, "forage", -1], [-7.8, 30, "walk", 1]].forEach(([x, z, pose, dir], i) =>
    w.sprite({ x, z, y: ground(x, z), fn: (px, py, k, fog) => turkey(px, py, k, fog, { pose, dir, seed: seed + 90 + i }) }));

  /* ---------- grass blades in depth bins, so nearer blades overlap the turkeys' feet ---------- */
  const GB = ["#4e4c26", "#6a6632", "#8a7e3e", "#a68e46", "#be9c4e", "#ca8e40", "#d8b468"];
  for (let bz = 3; bz < 130; bz *= 1.14) { const zb = bz * 1.14;
    const n = Math.round(140 * Math.pow(bz, .55)), paths = GB.map(() => "");
    for (let i = 0; i < n; i++) { const z = bz + rg() * (zb - bz), x = (rg() * 2 - 1) * z * .74, g = ground(x, z), p0 = w.proj([x, g, z]), k = FL / z;
      const bh = (z < 9 ? .12 + rg() * rg() * .34 : .05 + rg() * rg() * .2) * k, lean = (rg() - .5) * bh * .5, ci = Math.max(0, Math.min(GB.length - 1, Math.floor(rg() * 4 + (N3(x / 22, z / 22) * .5 + .5) * 4 - 1)));
      paths[ci] += `M${F(p0[0])},${F(p0[1])}q${F(lean * .2)},${F(-bh * .6)} ${F(lean)},${F(-bh)}`; }
    w.sprite({ x: 0, z: bz, y: 0, fn: (px, py, k, fog) => paths.map((d, i) => d ? `<path d="${d}" fill="none" stroke="${T(mix(GB[i], HZ, fog))}" stroke-width="${F(Math.max(.7, Math.min(3.4, 22 / bz)))}" stroke-linecap="round"/>` : "").join("") }); }

  /* ---------- lamplight ---------- */
  if (NIGHT) {
    [.2, .8].forEach(t => { const q = CP([-CW / 2 + CW * t, 1.67, -CD / 2 - .1]);
      w.sprite({ x: q[0], z: q[2] - .1, y: q[1], bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 1.7)}" fill="url(#ccGlow)" opacity=".6"/>` }); });
    const q = CP([0, 0, -CD / 2 - 4]);
    w.sprite({ x: q[0], z: q[2], y: CY, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 7)}" ry="${F(k * .55)}" fill="url(#ccPool)"/>` });
  }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#ccWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#ccMist)" opacity="${NIGHT ? op * .55 : op}"/></g>`;
  ["r4", "r3", "r2", "r1"].forEach((t, i) => {
    s += w.draw({ where: o => o.tag === t });
    s += mist([296, 322, 346, 372][i], WY + 6, [.6, .68, .62, .62][i]); });
  s += w.draw({ where: o => !o.raster });
  // chimney smoke drifting left and thinning out before the text corner
  { const q = CP([-CW / 2 - .5, 0, 0]), top = w.proj([q[0], CY + 6.9, q[2]]);
    let sm0 = `<g class="smoke" filter="url(#ccPuff)" opacity="${NIGHT ? .22 : .55}">`;
    for (let i = 0; i < 12; i++) { const t = i / 11;
      sm0 += `<ellipse cx="${F(top[0] - t * t * 150 + Math.sin(i * 1.3) * 7)}" cy="${F(top[1] - t * 118)}" rx="${F(4 + t * 26)}" ry="${F(3 + t * 15)}" fill="${NIGHT ? "#8088a8" : "#f0ece6"}" opacity="${F(.72 - t * .58)}"/>`; }
    s += sm0 + `</g>`; }
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#ccLight)" opacity=".55" style="mix-blend-mode:soft-light"/>`;
  else s += `<defs><linearGradient id="ccDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".62"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#ccDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#ccPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
