/* Marcescent Woods Trail: a footpath through a small-town hardwood woodland in the first
   week of November. The maples and tulip trees are bare and grey, but the young
   beeches and oaks along the trail still hold their leaves (marcescence): pale
   copper on the beeches, russet on the oaks. Witch-hazel blooms yellow beside a
   trail post and a plank bench, Christmas ferns stay green in the litter, and a
   mossy log lies by the path. The trail bends away to the right between grey trunks
   to a gap of low blue hills. Land and objects are placed in metres with world3d();
   the far hills are rasters.
   opts.time === "night": moonless, Milky Way, patchy frost on the litter, a park
   lantern glowing by the bench.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor(), hexRGB() and rgbTone() from
   reference/scene-helpers.js. opts.part = "sky" | "clouds" | "land".            */
function marcescentWoodsTrailArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 4417;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 400, EYE = 4, FL = 1700, LX = NIGHT ? 1500 : 160, LY = NIGHT ? -300 : -90;
  const T = c => NIGHT ? mix(mix(c, "#6a7090", .42), "#0a1232", .64) : c;
  const HZ = NIGHT ? "#1a264c" : "#cfcdc0", RIM = NIGHT ? "#a8b8e8" : "#fff0d0", LAMP = "#ffc868", SHADE = NIGHT ? "#04060e" : "#3a3a4c";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const cl = v => Math.max(0, Math.min(.999, v));
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .78 + rr() * .4; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02050f"/><stop offset=".5" stop-color="#081230"/><stop offset=".86" stop-color="#14204a"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#7f9dbb"/><stop offset=".42" stop-color="#aec0cd"/><stop offset=".8" stop-color="#dad7c7"/><stop offset="1" stop-color="#f0e1bd"/>`;
  const light = NIGHT
    ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0c8" stop-opacity=".9"/><stop offset=".25" stop-color="#ffe4b0" stop-opacity=".42"/><stop offset=".6" stop-color="#ffdca0" stop-opacity=".1"/><stop offset="1" stop-color="#ffdca0" stop-opacity="0"/>`;
  let s = `<defs id="mwdefs">
    <linearGradient id="mwSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="mwLight" cx="${LX}" cy="${LY}" r="1650" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="mwMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="mwGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <radialGradient id="mwPool"><stop offset="0" stop-color="#ffb860" stop-opacity=".5"/><stop offset=".55" stop-color="#ffa850" stop-opacity=".14"/><stop offset="1" stop-color="#ffa850" stop-opacity="0"/></radialGradient>
    <filter id="mwCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="37" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="3"/></filter>
    <filter id="mwPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .35  0 0 0 .6 0"/></filter>
    <filter id="mwWay" x="-20%" y="-50%" width="140%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".008 .02" numOctaves="4" seed="52" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="90" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="16"/></filter>
    <filter id="mwWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="mwTwig" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="mwLeafy" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".2" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#mwSky)"/>`;
  if (NIGHT) {
    s += `<g filter="url(#mwWay)" opacity=".13"><path d="M260,430 C520,300 860,150 1120,-40 L1370,-40 C1120,190 760,340 520,440Z" fill="#b8c4e8"/></g>`;
    for (let i = 0; i < 1000; i++) { let x, y;
      if (i < 320) { const t = rs(); x = 360 + t * 880 + (rs() - .5) * 190; y = 430 - t * 470 + (rs() - .5) * 90; }
      else { x = rs() * W; y = Math.pow(rs(), 1.25) * 380; }
      const big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .65)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 420)))}"/>`; }
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#mwLight)"/>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: a broken grey deck by day, faint streaks at night ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#mwCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 11; k++) { const t = k / 10; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .05 * (.5 + rs() * .8), w * (.055 + rs() * .045)]); }
    if (NIGHT) { c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .028)}" fill="#101a38" opacity=".6"/>`; }
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .045)}" rx="${F(w * .56)}" ry="${F(w * .04)}" fill="#9aa6b2" opacity=".85"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .3)}" rx="${F(R * 1.35)}" ry="${F(R * .55)}" fill="#b8c2cb" opacity=".95"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.1)}" ry="${F(R * .5)}" fill="#dde2e4" opacity=".95"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .18)}" rx="${F(R * .6)}" ry="${F(R * .24)}" fill="#f8f2e0"/>`);
    }
    return c + `</g></g>`;
  };
  s += `<g opacity="${NIGHT ? 1 : .8}">` + cloud(480, 100, 620, "drift1") + cloud(1180, 52, 360, "drift2") + cloud(1880, 118, 640, "drift3") + cloud(2400, 60, 340, "drift1") + cloud(130, 215, 380, "drift2") + cloud(1520, 240, 420, "drift3") + cloud(2150, 250, 360, "drift2") + `</g>`;
  if (!NIGHT) {   // geese heading south: a loose V over the trail
    s += `<g class="birds" fill="none" stroke="#2c2c34" stroke-width="2.2" stroke-linecap="round" opacity=".72">`;
    [[1330, 150, 1.2], [1296, 168, 1], [1366, 168, 1], [1262, 188, .9], [1400, 187, .9], [1228, 207, .8], [1434, 206, .8], [1195, 227, .7], [1468, 225, .7]].forEach(([x, y, k]) =>
      s += `<path d="M${F(x - 12 * k)},${F(y + 2 * k)} q${F(6 * k)},${F(-6 * k)} ${F(12 * k)},${F(-1 * k)} q${F(6 * k)},${F(-5 * k)} ${F(12 * k)},${F(1 * k)}"/>`);
    s += `</g>`;
  }
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const w = world3d({ h: EYE, hy: WY, f: FL, light: NIGHT ? [-.2, .8, .3] : [-.55, .5, -.55], tone: T, fog: HZ, fogK: .00022,
    shadow: SHADE, rim: RIM, shade: .5, hi: .2, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const pathX = z => -.9 + 9 * sm((z - 20) / 70) + 1.2 * Math.sin(z / 9) * sm(z / 20);
  const ground = (x, z) => .8 + .3 * N1(x / 40, z / 40) * sm(z / 15) + .08 * N2(x / 7, z / 7) * sm(z / 10) + .5 * sm((Math.abs(x - pathX(z)) - 3) / 9) + 6 * sm((z - 400) / 900);

  /* ---------- two low ranges of hills seen through the trail's gap ---------- */
  const ranges = [
    { tag: "r2", zc: 2800, h: 210, sp: 1000, rz: 900, xs: 9000, seed: 811 },
    { tag: "r1", zc: 1400, h: 95, sp: 520, rz: 500, xs: 5000, seed: 327 } ];
  const hillCol = mountainColor({ seed: 61, tree: 9000, goldK: .6, forest: "#5e5348", gold: "#8e7050", grass: "#6a6050", rock: "#6a625a", rock2: "#4e4a46" });
  ranges.forEach(R => { const rP = rng(R.seed), PK = [];
    for (let x = -R.xs; x < R.xs; x += R.sp * (.6 + rP() * .7)) PK.push({ x, z: R.zc + (rP() - .5) * R.rz * .6, h: R.h * (.8 + rP() * .4), rx: R.sp * (.8 + rP() * .7), rz: R.rz });
    const MF = mountainField({ seed: R.seed, scale: R.zc * .34, oct: 6, warp: .3, peaks: PK });
    w.raster({ tag: R.tag, z0: R.zc - R.rz * 1.3, z1: R.zc + R.rz * 1.6, step: .0012, minStep: 1, scale: .75, top: 150, bottom: WY + 8, h: MF,
      col: hillCol, tone: rgbTone(T), fog: HZ, fogK: .00038, amb: NIGHT ? .55 : .5 }); });

  /* ---------- the forest floor: leaf litter, moss, a packed-earth trail, frost at night ---------- */
  const LIT = ["#6a4a2a", "#7e5a30", "#946a38", "#a8803f", "#b8914a", "#8a5a2e", "#6e4a2a", "#9a7a50"];
  const L3h = (a, b, t) => mix(a, b, Math.max(0, Math.min(1, t)));
  w.terrain({ x0: z => pathX(z) - z * .95 - 4, x1: z => pathX(z) + z * .95 + 4, z0: 2.2, z1: 1500, nx: 240, nz: 130, shade: .12, h: ground,
    col: (x, y, z) => {
      const a = (N3(x / 9, z / 9) * .28 + .5) * 7, i = Math.min(6, Math.floor(a));
      let c = L3h(LIT[i], LIT[i + 1], a % 1);
      const f = N2(x / 1.6, z / 1.6);
      c = mix(c, f > 0 ? "#d8b878" : "#46301c", Math.abs(f) * .3);
      const mo = N1(x / 17 + 9, z / 17); if (mo > .42) c = mix(c, "#6a7840", Math.min(.55, (mo - .42) * 2.2));
      const d = Math.abs(x - pathX(z)), pw = .6 + .15 * N2(z / 3, 5);
      if (d < pw * 1.6) c = mix(c, "#c2a878", .78 * (1 - sm((d - pw * .5) / (pw * 1.1))) * (.7 + .3 * N2(x / 1.2, z / 1.2)));
      if (NIGHT) { const fr = N3(x / 14 + 4, z / 14 + 2); if (fr > .08) c = mix(c, "#c4d0e0", Math.min(.6, (fr - .08) * 2.6)); }
      return c; } });

  /* ---------- trees ---------- */
  const LEAF = { beech: ["#6a4220", "#8a5a2a", "#a8743a", "#c2904c", "#d6aa64", "#e6c680", "#f3dfa4"], oak: ["#3e1c0e", "#5e2e16", "#7e4220", "#9a5a2c", "#b4743a", "#c88e4c", "#dca868"] };
  const BARK = { beech: ["#35322f", "#55514d", "#76726c", "#97928a", "#b4afa6", "#cfc9be"], oak: ["#1e1816", "#2e2622", "#443a34", "#5e514a", "#7a6c62", "#968778"],
    maple: ["#2e2626", "#3e3434", "#54484a", "#6e6260", "#8e807a", "#b0a294"], tulip: ["#2e2a26", "#443e38", "#5e564e", "#7a7064", "#9a8e80", "#b8ac9c"] };
  const PINE = ["#141c18", "#1c2820", "#24342a", "#2e4232", "#3a523a", "#4a6446", "#5e7a54"];
  const lightDir = NIGHT ? [.3, -.8] : [-.82, -.4];
  const CFG = { beech: { tr: .5, sp: .6, up: .3, sh: .7, n0: 3, lf: "beech" }, oak: { tr: .46, sp: .6, up: .3, sh: .68, n0: 3, lf: "oak" },
    maple: { tr: .34, sp: .6, up: .3, sh: .7, n0: 3 }, tulip: { tr: .45, sp: .4, up: .6, sh: .74, n0: 3 } };
  const farTree = (px, py, hp, fog, rr, kind) => {
    const C = c => T(mix(c, HZ, fog)), B = BARK[kind];
    let g = `<path d="M${F(px - hp * .02)},${F(py)} L${F(px)},${F(py - hp * .6)} L${F(px + hp * .02)},${F(py)}Z" fill="${C(B[1])}"/>`;
    const rx = hp * (kind === "tulip" ? .26 : .38), ry = hp * .36, cy = py - hp * .66, lf = CFG[kind].lf;
    g += `<g filter="url(#mwTwig)">`;
    for (let q = 0; q < 16; q++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()), ox = Math.cos(a) * d * rx, oy = Math.sin(a) * d * ry, lt = (ox / rx * lightDir[0] + oy / ry * lightDir[1]) * .5 + .5;
      const tuft = lf ? C(mix(LEAF[lf][1], LEAF[lf][4], lt * .8)) : C(mix(NIGHT ? "#3c3644" : "#6a6058", NIGHT ? "#565068" : "#a09488", lt));
      g += `<path d="${blobP(px + ox, cy + oy, rx * (.22 + rr() * .2), ry * (.2 + rr() * .2), 6, rr)}" fill="${tuft}" opacity="${F(lf ? .8 : .45 + rr() * .3)}"/>`; }
    return g + `</g>`; };
  const crownTree = (px, py, hp, fog, rr, kind) => {
    if (hp < 64) return farTree(px, py, hp, fog, rr, kind);
    const C = c => T(mix(c, HZ, fog)), B = BARK[kind].map(C), cfg = CFG[kind], lf = cfg.lf;
    let g = `<ellipse cx="${F(px + (NIGHT ? 0 : hp * .38))}" cy="${F(py)}" rx="${F(hp * (NIGHT ? .25 : .5))}" ry="${F(Math.max(1, hp * .022))}" fill="#000" opacity=".2"/>`;
    const segs = [], tips = [], maxD = hp > 260 ? 6 : hp > 140 ? 5 : 4;
    const grow = (x, y, a, L, wd, d) => {
      const bend = (rr() - .5) * .25, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
      segs.push([x, y, x + Math.cos(a + bend) * L * .5, y + Math.sin(a + bend) * L * .5, x2, y2, wd, d]);
      if (d >= maxD) { tips.push([x2, y2, a]); return; }
      const nb = d === 0 ? cfg.n0 : 2 + (rr() < .4 ? 1 : 0);
      for (let k = 0; k < nb; k++) { let na = a + (nb === 1 ? 0 : (k / (nb - 1) - .5) * 2 * cfg.sp) + (rr() - .5) * .4;
        na = na + (-Math.PI / 2 - na) * cfg.up * (d === 0 ? .6 : .15);
        grow(x2, y2, na, L * (cfg.sh + rr() * .12), wd * (.62 + rr() * .08), d + 1); } };
    grow(px, py, -Math.PI / 2 + (rr() - .5) * .08, hp * cfg.tr, hp * (lf === "beech" ? .06 : .05), 0);
    { const top = Math.min(...segs.map(sg => Math.min(sg[3], sg[5]))), sk = hp * .97 / Math.max(1, py - top);
      const S = (x, y) => [px + (x - px) * sk, py + (y - py) * sk];
      segs.forEach(sg => { [[0, 1], [2, 3], [4, 5]].forEach(([i, j]) => { const q = S(sg[i], sg[j]); sg[i] = q[0]; sg[j] = q[1]; }); sg[6] *= Math.min(1, sk); });
      tips.forEach(t => { const q = S(t[0], t[1]); t[0] = q[0]; t[1] = q[1]; }); }
    const xs = tips.map(t => t[0]), ys = tips.map(t => t[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const hx = (Math.max(...xs) - Math.min(...xs)) / 2 + 1, hy = (Math.max(...ys) - Math.min(...ys)) / 2 + 1;
    let tg = "";
    tips.forEach(([x, y, a]) => { for (let k = 0; k < 4; k++) { const b = a + (rr() - .5) * 1.4, L = hp * (.03 + rr() * .04);
      tg += `<path d="M${F(x)},${F(y)} l${F(Math.cos(b) * L)},${F(Math.sin(b) * L)}" stroke="${C(NIGHT ? "#4a4458" : "#6e6258")}" stroke-width=".7" opacity=".6"/>`; } });
    if (lf) g += `<g filter="url(#mwTwig)"><path d="${blobP(cx, cy + hy * .08, hx * 1.0, hy * .95, 14, rr)}" fill="${C(mix(LEAF[lf][0], LEAF[lf][1], .5))}"/><path d="${blobP(cx + hx * .1, cy + hy * .2, hx * .8, hy * .7, 12, rr)}" fill="${C(mix(LEAF[lf][1], LEAF[lf][2], .4))}"/></g>`;
    if (!lf) g += tg;
    segs.sort((a, b) => a[7] - b[7]).filter(sg => !lf || sg[7] < 2).forEach(([x0, y0, qx, qy, x1, y1, wd, d]) => { const sw = Math.max(.5, wd);
      g += `<path d="M${F(x0)},${F(y0)} Q${F(qx)},${F(qy)} ${F(x1)},${F(y1)}" stroke="${lf ? B[d < 2 ? 1 : 0] : B[d < 2 ? 1 : 2]}" stroke-width="${F(sw)}" fill="none" stroke-linecap="round"/>`;
      if (sw > 2.2) { const ox = lightDir[0] * sw * .28, oy = lightDir[1] * sw * .1;
        g += `<path d="M${F(x0 + ox)},${F(y0 + oy)} Q${F(qx + ox)},${F(qy + oy)} ${F(x1 + ox)},${F(y1 + oy)}" stroke="${B[4]}" stroke-width="${F(sw * .32)}" fill="none" stroke-linecap="round" opacity="${lf ? .3 : .85}"/>`; } });
    g += `<path d="M${F(px - hp * .075)},${F(py)} Q${F(px - hp * .03)},${F(py - hp * .02)} ${F(px - hp * .028)},${F(py - hp * .07)} L${F(px + hp * .028)},${F(py - hp * .07)} Q${F(px + hp * .03)},${F(py - hp * .02)} ${F(px + hp * .075)},${F(py)}Z" fill="${B[1]}"/>`;
    if (lf) { let lg = ""; const cs = [], per = lf === "beech" ? 46 : 38;
      tips.forEach(([x, y]) => { if (rr() < .12) return; const n = per + Math.floor(rr() * 5);
        for (let k = 0; k < n; k++) { const qx = x + (rr() - .5) * hp * .12, qy = y + (rr() - .5) * hp * .09, lit = ((qx - cx) / hx * lightDir[0] + (qy - cy) / hy * lightDir[1]) * .5 + .5;
          cs.push([qx, qy, cl(lit * .8 + (rr() - .5) * .35), hp * (.011 + rr() * .012)]); } });
      segs.filter(sg => sg[7] >= maxD - 2).forEach(sg => { for (let k = 0; k < 8; k++) { const t = .3 + rr() * .7, qx = sg[0] + (sg[4] - sg[0]) * t + (rr() - .5) * hp * .04, qy = sg[1] + (sg[5] - sg[1]) * t + rr() * hp * .04,
        lit = ((qx - cx) / hx * lightDir[0] + (qy - cy) / hy * lightDir[1]) * .5 + .5; cs.push([qx, qy, cl(lit * .75 + (rr() - .5) * .3), hp * (.007 + rr() * .007)]); } });
      cs.sort((a, b) => a[2] - b[2]).forEach(([x, y, v, R]) => lg += `<path d="${blobP(x, y, R * 1.15, R * .75, 5, rr)}" fill="${C(LEAF[lf][Math.floor(v * 7)])}"/>`);
      g += `<g filter="url(#mwLeafy)">${lg}</g>`; }
    return g; };
  const whitePine = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), P = PINE.map(C);
    let g = `<path d="M${F(px - hp * .018)},${F(py)} L${F(px - hp * .004)},${F(py - hp * .97)} L${F(px + hp * .004)},${F(py - hp * .97)} L${F(px + hp * .018)},${F(py)}Z" fill="${C("#3a2e28")}"/>`;
    const n = hp > 80 ? 13 + Math.floor(rr() * 3) : 7;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), y = py - hp * (.2 + .78 * t), side = (i % 2 ? 1 : -1) * (rr() < .8 ? 1 : -1), wd = hp * (.36 - t * .3) * (.75 + rr() * .4);
      const sxo = px + side * wd * (.12 + rr() * .22), rx = wd * (.72 + rr() * .2), ry = hp * (.04 + rr() * .02);
      g += `<path d="M${F(px)},${F(y + ry * .2)} L${F(sxo)},${F(y)}" stroke="${C("#3a2e28")}" stroke-width="${F(Math.max(.5, hp * .008))}"/>`;
      if (hp < 50) { g += `<path d="${blobP(sxo, y, rx, ry * 1.3, 7, rr)}" fill="${P[2]}"/><path d="${blobP(sxo + lightDir[0] * rx * .25, y - ry * .4, rx * .6, ry * .6, 6, rr)}" fill="${P[4]}"/>`; continue; }
      g += `<path d="${blobP(sxo, y + ry * .3, rx, ry * 1.2, 9, rr)}" fill="${P[0]}"/>`;
      const m = Math.max(10, Math.min(60, Math.round(rx * .9)));
      for (let k = 0; k < m; k++) { const u = (rr() * 2 - 1), qx = sxo + u * rx * .9, qy = y - ry * (.2 + rr() * .6) * (1 - Math.abs(u) * .5), lit = cl((u * lightDir[0] + .5) * .7 + rr() * .3);
        g += `<path d="${blobP(qx, qy, rx * (.08 + rr() * .07), ry * (.3 + rr() * .25), 6, rr)}" fill="${P[1 + Math.floor(lit * 5)]}"/>`; } }
    return `<g filter="url(#mwLeafy)">${g}</g>`; };
  const tree = (x, z, h, kind) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1));
    w.sprite({ x, z, y: ground(x, z), fn: (px, py, k, fog) => kind === "pine" ? whitePine(px, py, h * k, fog, rr) : crownTree(px, py, h * k, fog, rr, kind) }); };
  const baseY = z => WY + EYE * FL / z;
  // height limit that keeps crowns out of the two text corners
  const capH = (x, z, h) => { const u = sx(x, z); return (u < 900 || u > 1500) ? Math.min(h, (baseY(z) - 232) / (FL / z)) : h; };

  // the woods behind: bare maples and tulip trees, oaks and beeches in leaf, a few pines; the trail's gap left open
  for (let i = 0; i < 640; i++) { const z = 80 + Math.pow(r(), 1.5) * 820, x = (r() - .5) * 2.3 * z, u = sx(x, z); if (u < -50 || u > W + 50) continue;
    if (Math.abs(x - pathX(z)) < 2.6 + z * .016 && z < 330) continue;
    if (N2(x / 150 + 4, z / 150) < -.38) continue;
    const q = r(), kind = q < .1 ? "oak" : q < .18 ? "beech" : q < .55 ? "maple" : q < .85 ? "tulip" : "pine";
    tree(x, z, capH(x, z, (12 + r() * 7) * (z < 200 ? .95 : 1)), kind); }
  // the middle woods, closer, taller trunks of the mature trees
  [[-9, 62, 15, "maple"], [-14.5, 70, 17, "tulip"], [11, 68, 15, "maple"], [15, 80, 17, "oak"], [-5.5, 88, 17, "tulip"], [6.5, 92, 16, "maple"], [-19, 86, 15, "oak"], [20, 100, 16, "maple"],
   [-4, 105, 18, "oak"], [2, 120, 17, "tulip"], [-24, 100, 16, "maple"], [26, 120, 17, "beech"]].forEach(([x, z, h, k]) => tree(x, z, capH(x, z, h), k));
  // the young beeches and oaks that still hold their leaves, either side of the trail
  [[-3.9, 25, 7.6, "beech"], [3.8, 28, 8.4, "oak"], [-5.2, 27.5, 5, "beech"], [6.2, 43, 5.2, "beech"], [-8.4, 39, 5, "oak"], [-6.2, 61, 10, "beech"], [4.3, 65, 9.5, "beech"],
   [-12, 24, 3.2, "beech"], [10.6, 27, 3.6, "beech"], [-17, 34, 4.2, "oak"], [16, 40, 4.8, "oak"], [8.8, 56, 6.5, "oak"], [-11, 50, 6, "beech"]].forEach(([x, z, h, k]) => tree(x, z, capH(x, z, h), k));
  // two bare maples among them, so the held leaves stand out
  [[-7, 46, 8.2, "maple"], [5.6, 36, 5.6, "tulip"], [-9.8, 31, 4.6, "maple"]].forEach(([x, z, h, k]) => tree(x, z, capH(x, z, h), k));

  /* ---------- low things: witch-hazel in bloom, shrubs, ferns, rocks, a log ---------- */
  const shrub = (px, py, hp, fog, rr, hazel) => {
    const C = c => T(mix(c, HZ, fog)), cols = hazel ? ["#7a5a28", "#9a7430", "#b8923a", "#c8a846", "#d8be5c"] : ["#5a4a22", "#7a5e2c", "#946e34", "#a8803c", "#4e6a34"];
    let g = `<ellipse cx="${F(px + (NIGHT ? 0 : hp * .5))}" cy="${F(py)}" rx="${F(hp * .8)}" ry="${F(Math.max(1, hp * .06))}" fill="#000" opacity=".2"/>`;
    for (let i = 0; i < 5; i++) g += `<path d="M${F(px + (i - 2) * hp * .05)},${F(py)} Q${F(px + (i - 2) * hp * .09)},${F(py - hp * .5)} ${F(px + (i - 2) * hp * .2)},${F(py - hp * (.8 + rr() * .2))}" stroke="${C("#3a2c22")}" stroke-width="${F(Math.max(.6, hp * .03))}" fill="none"/>`;
    const n = Math.max(16, Math.min(90, Math.round(hp * .6)));
    for (let i = 0; i < n; i++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()), ox = Math.cos(a) * d * hp * .55, oy = -hp * (.55 + Math.sin(a) * d * .38), lt = cl((ox / (hp * .55) * lightDir[0] + .5) * .6 + rr() * .4);
      g += `<path d="${blobP(px + ox, py + oy, hp * (.07 + rr() * .05), hp * (.05 + rr() * .03), 5, rr)}" fill="${C(cols[Math.floor(lt * cols.length)])}"/>`; }
    if (hazel) for (let i = 0; i < n * .8; i++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()), ox = Math.cos(a) * d * hp * .6, oy = -hp * (.55 + Math.sin(a) * d * .4);
      g += `<path d="M${F(px + ox)},${F(py + oy)} l${F((rr() - .5) * hp * .08)},${F((rr() - .5) * hp * .08)}" stroke="${C("#f0d83a")}" stroke-width="${F(Math.max(.9, hp * .018))}" stroke-linecap="round"/>`; }
    return `<g filter="url(#mwLeafy)">${g}</g>`; };
  const bush = (x, z, h, hazel) => { const rr = rng(seed + Math.round(x * 11 + z * 17));
    w.sprite({ x, z, y: ground(x, z), fn: (px, py, k, fog) => shrub(px, py, h * k, fog, rr, hazel) }); };
  [[-3.6, 35, 2.4, true], [-4.7, 41, 2.8, true], [4.8, 33, 2.2, true], [-2.8, 48, 3, true], [6.6, 51, 2.8, true], [3.8, 58, 2.6, true]].forEach(a => bush(...a));
  for (let i = 0; i < 26; i++) { const z = 24 + r() * 150, side = r() < .5 ? -1 : 1, x = pathX(z) + side * (1.6 + r() * 7); if (sx(x, z) < -30 || sx(x, z) > W + 30) continue; bush(x, z, 1 + r() * 1.3, false); }

  const fern = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), cols = ["#223e24", "#2e5a30", "#3e7040", "#548a48", "#6ea25a"];
    let g = `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(hp * .8)}" ry="${F(Math.max(1, hp * .08))}" fill="#000" opacity=".18"/>`;
    const nf = 9 + Math.floor(rr() * 4);
    for (let f = 0; f < nf; f++) { const a = -Math.PI / 2 + ((f + .5) / nf - .5) * 2.3 + (rr() - .5) * .2, L = hp * (.7 + rr() * .35);
      const tx = px + Math.cos(a) * L, ty = py + Math.sin(a) * L * .55 + L * .1, qx = px + Math.cos(a) * L * .45, qy = py + Math.sin(a) * L * .95;
      const lit = cl((Math.cos(a) * lightDir[0] + .6) * .6 + rr() * .3), col = C(cols[Math.floor(lit * 4)]);
      g += `<path d="M${F(px)},${F(py)} Q${F(qx)},${F(qy)} ${F(tx)},${F(ty)}" stroke="${col}" stroke-width="${F(Math.max(.7, hp * .02))}" fill="none" stroke-linecap="round"/>`;
      const nl = hp > 20 ? 9 : 5; let lg = "";
      for (let i = 1; i <= nl; i++) { const t = i / (nl + 1), bx = (1 - t) * (1 - t) * px + 2 * t * (1 - t) * qx + t * t * tx, by = (1 - t) * (1 - t) * py + 2 * t * (1 - t) * qy + t * t * ty, ll = hp * .17 * (1 - t * .75);
        lg += `M${F(bx)},${F(by)}l${F(-ll * .6)},${F(-ll * .45)}M${F(bx)},${F(by)}l${F(ll * .6)},${F(-ll * .45)}`; }
      g += `<path d="${lg}" stroke="${col}" stroke-width="${F(Math.max(.8, hp * .035))}" fill="none" stroke-linecap="round"/>`; }
    return g; };
  for (let i = 0; i < 44; i++) { const z = 23 + Math.pow(r(), 1.3) * 110, side = r() < .5 ? -1 : 1, x = pathX(z) + side * (.9 + r() * 5), rr = rng(seed + 400 + i);
    if (sx(x, z) < -30 || sx(x, z) > W + 30) continue;
    const h = .45 + r() * .35; w.sprite({ x, z, y: ground(x, z), fn: (px, py, k, fog) => fern(px, py, h * k, fog, rr) }); }

  const rock = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog));
    let g = `<ellipse cx="${F(px + (NIGHT ? 0 : hp * .5))}" cy="${F(py)}" rx="${F(hp * 1.2)}" ry="${F(Math.max(1, hp * .09))}" fill="#000" opacity=".25"/>`;
    const pts = []; for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, q = .85 + rr() * .2; pts.push([px + Math.cos(a) * hp * 1.05 * q, py + Math.sin(a) * hp * .9 * q]); }
    const body = "M" + pts.map(p => F(p[0]) + "," + F(p[1])).join("L") + "Z";
    g += `<path d="${body}" fill="${C("#6e6a62")}"/>`;
    g += `<path d="M${F(pts[0][0])},${F(pts[0][1])} L${F(pts[1][0])},${F(pts[1][1])} L${F(pts[2][0])},${F(pts[2][1])} L${F(pts[3][0])},${F(pts[3][1])} L${F(px - hp * .1)},${F(py - hp * .35)} L${F(px - hp * .5)},${F(py - hp * .2)}Z" fill="${C("#9a968a")}"/>`;
    g += `<g filter="url(#mwTwig)"><path d="${blobP(px - hp * .1, py - hp * .78, hp * .75, hp * .24, 9, rr)}" fill="${C("#6a8040")}"/><path d="${blobP(px + hp * .45, py - hp * .5, hp * .3, hp * .16, 7, rr)}" fill="${C("#7c9250")}"/></g>`;
    return g; };
  [[-2.9, 29, .5], [4.4, 38, .6], [-6.3, 45, .7], [2.2, 24.5, .35], [7.5, 31, .5], [-1.2, 70, 1.0], [5.2, 78, 1.1]].forEach(([x, z, h], i) => { const rr = rng(seed + 800 + i);
    w.sprite({ x, z, y: ground(x, z), fn: (px, py, k, fog) => rock(px, py, h * k, fog, rr) }); });

  // a fallen oak, bark furrowed, moss along the top, the sawn end showing rings
  { const x = -4.2, z = 31.5, log = (px, py, k, fog) => {
      const C = c => T(mix(c, HZ, fog)), L = 3.0 * k, R = .26 * k, rr = rng(seed + 900), ang = -.12;
      let g = `<ellipse cx="${F(px + L * .55)}" cy="${F(py + R * .2)}" rx="${F(L * .6)}" ry="${F(R * .35)}" fill="#000" opacity=".22"/><g transform="rotate(${F(ang * 57.3)} ${F(px)} ${F(py)})">`;
      g += `<path d="M${F(px)},${F(py - R * 2)} L${F(px + L)},${F(py - R * 1.9)} L${F(px + L + R * .3)},${F(py - R * .1)} L${F(px)},${F(py)}Z" fill="${C("#3e3028")}"/>`;
      g += `<path d="M${F(px)},${F(py - R * 2)} L${F(px + L)},${F(py - R * 1.9)} L${F(px + L)},${F(py - R * 1.25)} L${F(px)},${F(py - R * 1.3)}Z" fill="${C("#6a5a4a")}"/>`;
      for (let i = 0; i < 40; i++) { const bx = px + rr() * L, by = py - R * (.15 + rr() * 1.7); g += `<path d="M${F(bx)},${F(by)} l${F(R * (.5 + rr() * 1.2))},${F((rr() - .5) * R * .08)}" stroke="${C(rr() < .5 ? "#241a14" : "#8a7a68")}" stroke-width="${F(Math.max(.6, R * .05))}" opacity=".7"/>`; }
      g += `<g filter="url(#mwTwig)"><path d="${blobP(px + L * .35, py - R * 1.95, L * .3, R * .3, 9, rr)}" fill="${C("#6e8a3c")}"/><path d="${blobP(px + L * .78, py - R * 1.9, L * .14, R * .24, 7, rr)}" fill="${C("#587430")}"/></g>`;
      g += `<ellipse cx="${F(px)}" cy="${F(py - R * 1)}" rx="${F(R * .5)}" ry="${F(R * 1.0)}" fill="${C("#c8a878")}"/><ellipse cx="${F(px)}" cy="${F(py - R)}" rx="${F(R * .33)}" ry="${F(R * .66)}" fill="${C("#b08c5c")}" /><ellipse cx="${F(px)}" cy="${F(py - R)}" rx="${F(R * .16)}" ry="${F(R * .33)}" fill="${C("#c8a878")}"/></g>`;
      return g; };
    w.sprite({ x, z, y: ground(x, z), fn: log }); }

  /* ---------- the trail post, the bench, the lantern ---------- */
  const PXZ = [-1.75, 26.2], PY = ground(PXZ[0], PXZ[1]);
  w.box({ x: PXZ[0], z: PXZ[1], y: PY, yaw: 8, w: .15, d: .15, h: 1.35, c: "#5a4630", top: "#8a7458", bias: -2, dec: (fc, Pf) => {
    fc[0].dec = [{ P: [Pf([-.045, .85, -.081]), Pf([.045, .85, -.081]), Pf([.045, 1.2, -.081]), Pf([-.045, 1.2, -.081])], c: "#f6f2e6" }]; } });
  { const bx = 3.3, bz = 29.8, by = ground(bx, bz), P = w.frame({ x: bx, z: bz, y: by, yaw: -42 }).P, BC = "#6a5238", BT = "#8e7250";
    const part = (lx, ly, lz, ww, dd, hh, c, t) => { const q = P([lx, 0, lz]); w.box({ x: q[0], z: q[2], y: by + ly, yaw: -42, w: ww, d: dd, h: hh, c, top: t || c, bias: -3 }); };
    [[-.75, -.18], [.75, -.18], [-.75, .2], [.75, .2]].forEach(([lx, lz]) => part(lx, 0, lz, .08, .08, .44, "#4a3a28"));
    part(0, .43, 0, 1.7, .52, .06, BC, BT);
    part(0, .65, .24, 1.7, .06, .12, BC, BT); part(0, .83, .24, 1.7, .06, .12, BC, BT);
    [-.8, .8].forEach(lx => part(lx, .43, .22, .07, .07, .5, "#4a3a28")); }
  // a park lantern on a black iron post by the bench; lit only at night
  { const lx = 2.2, lz = 31.5, ly = ground(lx, lz);
    w.cyl({ x: lx, z: lz, y: ly, r0: .06, r1: .035, h: 2.7, n: 8, c: "#1c1c22", top: "#1c1c22", bias: -2 });
    w.box({ x: lx, z: lz, y: ly + 2.7, w: .32, d: .32, h: .44, c: NIGHT ? LAMP : "#8a9a9c", top: "#1c1c22", glow: NIGHT, bias: -2.2 });
    w.cyl({ x: lx, z: lz, y: ly + 3.14, r0: .27, r1: 0, h: .26, n: 8, c: "#1c1c22", bias: -2.4 });
    if (NIGHT) {
      w.sprite({ x: lx, z: lz - .2, y: ly + 2.9, bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.6)}" fill="url(#mwGlow)" opacity=".75"/>` });
      w.sprite({ x: lx, z: lz, y: ly, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 6.5)}" ry="${F(k * .7)}" fill="url(#mwPool)"/>` }); } }

  /* ---------- leaf litter flecks and fallen leaves in depth bins, so nearer ones overlap trunks' feet ---------- */
  const LF = ["#5a3a1e", "#7a5128", "#9a6a34", "#b8883f", "#d0a455", "#e2c27a", "#8a4a24", "#c47a38", "#a89058"];
  for (let bz = 21; bz < 300; bz *= 1.15) { const zb = bz * 1.15;
    const n = Math.round(95 * Math.pow(bz, .5)), paths = LF.map(() => "");
    for (let i = 0; i < n; i++) { const z = bz + rg() * (zb - bz), x = pathX(z) + (rg() * 2 - 1) * z * .85, g = ground(x, z), p0 = w.proj([x, g, z]), k = FL / z;
      const ll = (.08 + rg() * .12) * k, a = rg() * Math.PI, ci = Math.max(0, Math.min(LF.length - 1, Math.floor(rg() * 5 + (N3(x / 9, z / 9) * .5 + .5) * 4)));
      paths[ci] += `M${F(p0[0])},${F(p0[1])}l${F(Math.cos(a) * ll)},${F(Math.sin(a) * ll * .35)}`; }
    w.sprite({ x: 0, z: bz, y: 0, bias: -.5, fn: (px, py, k, fog) => paths.map((d, i) => d ? `<path d="${d}" fill="none" stroke="${T(mix(LF[i], HZ, fog))}" stroke-width="${F(Math.max(.8, Math.min(3.2, 60 / bz)))}" stroke-linecap="round" opacity=".85"/>` : "").join("") }); }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#mwWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#mwMist)" opacity="${NIGHT ? op * .55 : op}"/></g>`;
  ["r2", "r1"].forEach((t, i) => {
    s += w.draw({ where: o => o.tag === t });
    s += mist([318, 352][i], WY + 6, [.55, .55][i]); });
  s += w.draw({ where: o => !o.raster });
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#mwLight)" opacity=".5" style="mix-blend-mode:soft-light"/>`;
  else s += `<defs><linearGradient id="mwDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".6"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#mwDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#mwPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
