/* Jackson Square, New Orleans, in Christmas week: St. Louis Cathedral with its three spires,
   the Cabildo (left) and the Presbytere (right) with mansard and cupola roofs, the red-brick
   Pontalba rows running back along both sides with cast-iron galleries, the iron-fenced garden
   with live oaks and palms, and flagstones with gas lamps in front. The place where the
   Louisiana Purchase was handed over on Dec 20, 1803.
   One camera: eye 5 m, horizon y 430, f 2000. Walls are projected from world metres with P3(),
   so the side rows recede to one vanishing point; the monuments are elevations at z 296-300.
   Drawn dry and without people. opts.time === "night": floodlit cathedral, lit windows and
   galleries, string lights, gas lamps, stars (the moon is new, so none is drawn).
   Same shape as reference/autumn-valley.js; needs rng() and mix() from scene-helpers.js.
   opts.part = "sky" | "clouds" | "land". */
function jacksonSquarePurchaseArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const r = rng(opts.seed || 1803);
  const W = 2560, H = 720, WY = 430, FL = 2000, EYE = 5, F = v => (+v).toFixed(1);
  const HZ = NIGHT ? "#2c3866" : "#e4e8ea";
  const T = (c, fog = 0) => { const a = mix(c, NIGHT ? "#7884b0" : HZ, fog); return NIGHT ? mix(a, "#0e1438", .62) : a; };
  const M = (c, fog = 0) => { const a = mix(c, HZ, NIGHT ? fog * .5 : fog); return NIGHT ? mix(mix(a, "#ffb45c", .36), "#2a1e40", .14) : a; };   // floodlit stone
  const K = z => FL / z, BY = z => WY + EYE * FL / z, SX = (x, z) => 1280 + x * FL / z;
  const P3 = (x, y, z) => [SX(x, z), BY(z) - y * K(z)];
  const P = a => a.map(p => F(p[0]) + "," + F(p[1])).join(" ");
  const poly = (a, fill, extra = "") => `<polygon points="${P(a)}" fill="${fill}" ${extra}/>`;
  const rect = (x, y, w, h, fill, extra = "") => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" fill="${fill}" ${extra}/>`;
  const ell = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(rx)}" ry="${F(ry)}" fill="${fill}" ${extra}/>`;
  const line = (d, c, w, extra = "") => `<path d="${d}" stroke="${c}" stroke-width="${F(w)}" fill="none" ${extra}/>`;
  const arch = (x, y, w, h, fill) => `<path d="M${F(x - w / 2)},${F(y)} v${F(-(h - w / 2))} a${F(w / 2)},${F(w / 2)} 0 0 1 ${F(w)},0 v${F(h - w / 2)}z" fill="${fill}"/>`;
  /* a vertical wall panel in the plane x = const, from depth za to zb, heights m0..m1 */
  const wallX = (x, za, zb, m0, m1, fill, extra = "") => poly([P3(x, m0, za), P3(x, m0, zb), P3(x, m1, zb), P3(x, m1, za)], fill, extra);
  const LIGHT = NIGHT ? "#ffd27c" : "#fff0c8";

  const defs = `<defs id="jsDefs">
    <linearGradient id="jsSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${NIGHT
      ? `<stop offset="0" stop-color="#070b28"/><stop offset=".55" stop-color="#14205a"/><stop offset=".9" stop-color="#34487e"/><stop offset="1" stop-color="#5e5e86"/>`
      : `<stop offset="0" stop-color="#3a7cc8"/><stop offset=".5" stop-color="#7fb2e6"/><stop offset=".85" stop-color="#c8e0f2"/><stop offset="1" stop-color="#f6ead8"/>`}</linearGradient>
    <radialGradient id="jsSun" cx="${NIGHT ? 1280 : 160}" cy="${NIGHT ? 300 : 300}" r="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${NIGHT ? "#a8b8f0" : "#fff0c8"}" stop-opacity="${NIGHT ? .16 : .85}"/><stop offset=".35" stop-color="${NIGHT ? "#8898e0" : "#ffe8b8"}" stop-opacity=".14"/><stop offset="1" stop-color="#ffe0b0" stop-opacity="0"/></radialGradient>
    <linearGradient id="jsRound" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff8e0" stop-opacity=".4"/><stop offset=".35" stop-color="#fff8e0" stop-opacity="0"/><stop offset=".6" stop-color="#2c3560" stop-opacity="0"/><stop offset="1" stop-color="#2c3560" stop-opacity=".42"/></linearGradient>
    <linearGradient id="jsUp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffc468" stop-opacity=".4"/><stop offset="1" stop-color="#1c2050" stop-opacity=".3"/></linearGradient>
    <radialGradient id="jsPool"><stop offset="0" stop-color="#ffc870" stop-opacity=".6"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <filter id="jsCloud" x="-20%" y="-50%" width="140%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".012 .028" numOctaves="3" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.5"/></filter>
    <filter id="jsLeaf" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="jsPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .44  0 0 0 0 .4  0 0 0 .6 0"/></filter>
  </defs>`;

  /* ---------- sky ---------- */
  let sky = rect(0, 0, W, H, "url(#jsSky)") + rect(0, 0, W, H, "url(#jsSun)");
  if (NIGHT) for (let i = 0; i < 460; i++) sky += `<circle cx="${F(r() * W)}" cy="${F(Math.pow(r(), 1.3) * 360)}" r="${F(.5 + Math.pow(r(), 3) * 1.8)}" fill="#fff" opacity="${F(.3 + r() * .6)}"/>`;

  /* ---------- clouds ---------- */
  const cloud = (x, y, w, cls) => { let c = `<g class="${cls}"><g filter="url(#jsCloud)">`;
    const lobes = []; for (let k = 0; k < 13; k++) { const t = k / 12, R = w * (.06 + r() * .06) * (1 - Math.abs(t - .5)); lobes.push([x + (t - .5) * w, y - R * .55 + r() * 6, R]); }
    lobes.forEach(([a, b, R]) => c += ell(a, b + R * .28, R * 1.15, R * .62, NIGHT ? "#1c2450" : "#bccae0"));
    lobes.forEach(([a, b, R]) => c += ell(a - R * .08, b, R, R * .6, NIGHT ? "#39457a" : "#f4f0ea"));
    lobes.forEach(([a, b, R]) => c += ell(a - R * .28, b - R * .2, R * .58, R * .34, NIGHT ? "#56629a" : "#fffaf2"));
    return c + `</g></g>`; };
  const clouds = `<g opacity="${NIGHT ? .6 : .9}">` + cloud(480, 170, 300, "drift1") + cloud(1760, 96, 230, "drift2") + cloud(2200, 300, 380, "drift3") + cloud(200, 320, 240, "drift2") + `</g>`;

  let s = rect(0, WY - 4, W, H - WY + 4, T("#bfb39c", .3));   // ground beyond the square, under everything
  /* ---------- Royal Street roofs far behind the cathedral ---------- */
  for (let x = -60; x < W + 60; x += 30 + r() * 26) {
    const z = 430 + r() * 50, k = K(z), w = (9 + r() * 9) * k, h = (10 + r() * 6) * k, y = BY(z), fog = .42;
    const wall = ["#e0c8a8", "#d8a888", "#e8d8b8", "#c89078", "#dcd0bc"][Math.floor(r() * 5)];
    s += rect(x, y - h, w, h, T(wall, fog)) + poly([[x - 2, y - h], [x + w * .2, y - h - 3.4 * k], [x + w * .8, y - h - 3.4 * k], [x + w + 2, y - h]], T("#7c6a6c", fog));
    if (r() < .5) s += rect(x + w * .6, y - h - 5 * k, 1.2 * k, 2.4 * k, T("#a48070", fog));
    for (let a = x + 1.6 * k; a < x + w - 2 * k; a += 3 * k) s += rect(a, y - h + 1.6 * k, 1.2 * k, 2.6 * k, NIGHT && r() < .35 ? "#ffd484" : T("#58607e", fog));
  }
  s += rect(0, WY - 20, W, 36, HZ, `opacity=".28"`);
  /* a nearer row of Vieux Carre buildings: galleries, shutters, dormers, chimneys (hidden at the centre by the monuments) */
  for (let x = -40; x < W + 40; x += 1) {
    const z = 345 + r() * 30, k2 = K(z), w = (8 + r() * 8) * k2, h = (13 + r() * 8) * k2, y = BY(z), f2 = .22;
    const wall = ["#e4c49c", "#d89c88", "#ecdcb0", "#b8c4a8", "#d0b0a4", "#e8d4c0"][Math.floor(r() * 6)];
    s += rect(x, y - h, w, h, T(wall, f2)) + poly([[x - 2, y - h], [x + w * .12, y - h - 3 * k2], [x + w * .88, y - h - 3 * k2], [x + w + 2, y - h]], T("#6a5c66", f2));
    for (let a = x + 1.2 * k2; a < x + w - 2 * k2; a += 2.8 * k2) for (let b = y - h + 1.6 * k2; b < y - 3 * k2; b += 4.6 * k2) s += rect(a, b, 1.1 * k2, 2.4 * k2, NIGHT && r() < .4 ? "#ffd484" : T("#56627a", f2)) + rect(a - .35 * k2, b, .3 * k2, 2.4 * k2, T("#5a7a5a", f2));
    s += rect(x, y - h * .52, w, .4 * k2, T("#2c2c3c", f2)) + rect(x, y - h * .52 - .2 * k2, w, .15 * k2, T("#2c2c3c", f2));
    x += w * (.7 + r() * .25); }
  s += rect(0, WY - 14, W, 44, HZ, `opacity=".2"`);

  /* ---------- the cathedral, Cabildo and Presbytere: elevations on z = 300 ---------- */
  const Z = 300, k = K(Z), Yb = BY(Z), X = x => SX(x, Z), Y = m => Yb - m * k, fog = .1;
  const rm = (x0, x1, m0, m1, fill, extra = "") => rect(X(x0), Y(m1), (x1 - x0) * k, (m1 - m0) * k, fill, extra);
  const am = (xc, m0, wm, hm, fill) => arch(X(xc), Y(m0), wm * k, hm * k, fill);
  const pm = (pts, fill, extra = "") => poly(pts.map(([x, m]) => [X(x), Y(m)]), fill, extra);
  const win = NIGHT ? "#ffcf7c" : M("#4c5470", fog);
  const dark = NIGHT ? "#ffbf68" : M("#4a3c44", fog);
  /* cathedral */
  { const stu = "#e2d8c6", stuL = "#f0e8d8", stuD = "#b8aea8";
    s += rm(-17, 17, 0, 23, M(stu, fog)) + rm(-17.6, 17.6, 22.2, 23.4, M(stuL, fog)) + rm(-17.6, 17.6, 21.6, 22.2, M(stuD, fog), `opacity=".7"`);
    [-17, -9.4, -3.4, 3.4, 9.4, 17 - .8].forEach(x => s += rm(x, x + .8, 0, 22.2, M(stuL, fog)));
    /* central tower: clock stage, belfry, spire */
    s += rm(-6.6, 6.6, 23, 33, M(stu, fog)) + rm(-7.2, 7.2, 32.4, 33.6, M(stuL, fog)) + rm(-7.2, 7.2, 31.6, 32.4, M(stuD, fog), `opacity=".7"`);
    s += pm([[-9.2, 22.8], [-6.6, 27], [-6.6, 23.2]], M(stuL, fog)) + pm([[9.2, 22.8], [6.6, 27], [6.6, 23.2]], M(stuL, fog));
    s += ell(X(0), Y(28), 1.9 * k, 1.9 * k, M("#fffaf0", fog)) + ell(X(0), Y(28), 1.5 * k, 1.5 * k, NIGHT ? "#ffe4a0" : M("#f4f0e4", fog)) + line(`M${F(X(0))},${F(Y(28))} V${F(Y(29.2))} M${F(X(0))},${F(Y(28))} L${F(X(.8))},${F(Y(27.6))}`, M("#3c3848", fog), Math.max(1, .18 * k));
    s += rm(-5.2, 5.2, 33.6, 40.4, M(stu, fog)) + rm(-5.8, 5.8, 40.2, 41.2, M(stuL, fog));
    [-3, 0, 3].forEach(x => s += am(x, 34.6, 1.9, 5, dark));
    const sp = (x0, x1, m0, m1, c) => pm([[x0, m0], [(x0 + x1) / 2, m1], [x1, m0]], M(c, fog));
    s += sp(-5.4, 5.4, 41.2, 59, "#6a7488") + pm([[-5.4, 41.2], [0, 59], [-1.2, 41.2]], M("#8c98ac", fog), `opacity=".7"`) + pm([[0, 59], [5.4, 41.2], [1.8, 41.2]], M("#4c566c", fog), `opacity=".6"`);
    s += rm(-.12, .12, 59, 62, M("#3c3848", fog)) + rm(-.8, .8, 60.6, 60.9, M("#3c3848", fog));
    /* side towers */
    [-1, 1].forEach(sg => { const x0 = sg < 0 ? -17 : 9, x1 = x0 + 8, cx = (x0 + x1) / 2;
      s += rm(x0, x1, 23, 29.4, M(stu, fog)) + rm(x0 - .6, x1 + .6, 29.2, 30.4, M(stuL, fog)) + rm(x0 - .6, x1 + .6, 28.4, 29.2, M(stuD, fog), `opacity=".6"`);
      s += am(cx, 24, 1.5, 4.4, win);
      s += rm(x0 + .4, x1 - .4, 30.4, 35.6, M(stu, fog)) + rm(x0 - .4, x1 + .4, 35.4, 36.4, M(stuL, fog));
      [-1.8, 0, 1.8].forEach(d => s += am(cx + d, 31, 1.2, 3.6, dark));
      s += pm([[x0 - .6, 36.4], [cx, 47.4], [x1 + .6, 36.4]], M("#6c768a", fog)) + pm([[x0 - .6, 36.4], [cx, 47.4], [cx - 1, 36.4]], M("#909cb0", fog), `opacity=".6"`) + pm([[cx, 47.4], [x1 + .6, 36.4], [cx + 1.6, 36.4]], M("#4e586e", fog), `opacity=".55"`);
      s += rm(cx - .1, cx + .1, 47.2, 50, M("#3c3848", fog)) + rm(cx - .65, cx + .65, 48.6, 48.9, M("#3c3848", fog)); });
    /* doors, galleries and windows on the front */
    s += am(0, 0, 4.8, 8.4, M("#c4baae", fog)) + am(0, 0, 3.6, 7.2, dark);
    [-6.4, 6.4].forEach(x => s += am(x, 0, 3.6, 6.8, M("#c4baae", fog)) + am(x, 0, 2.6, 5.8, dark));
    s += rm(-9, 9, 9.6, 10.1, M("#3c3848", fog));
    for (let x = -8.6; x <= 8.6; x += .9) s += rm(x, x + .14, 9.8, 10.9, M("#3c3848", fog));
    s += rm(-9, 9, 10.9, 11.1, M("#3c3848", fog));
    [-6.4, 0, 6.4].forEach(x => s += am(x, 11.4, 2.3, 7.4, M("#c4baae", fog)) + am(x, 11.4, 1.7, 6.6, win));
    if (NIGHT) s += rm(-17.6, 17.6, 0, 62, "url(#jsUp)", `opacity=".3"`);
    s += rm(-17, 17, 0, .6, M("#8a8078", fog), `opacity=".6"`);
  }
  /* the Cabildo (left): arcade, balcony, slate mansard, a spired cupola */
  { const x0 = -53, x1 = -17.6, wall = "#e4c8a8";
    s += rm(x0, x1, 0, 14.4, M(wall, fog)) + rm(x0 - .4, x1, 14.2, 15.4, M("#f4ead8", fog)) + rm(x0, x1, 13.4, 14.2, M("#b09a88", fog), `opacity=".6"`);
    const bay = (x1 - x0) / 5;
    for (let i = 0; i < 5; i++) { const cx = x0 + bay * (i + .5);
      s += am(cx, 0, 4.4, 8, M("#fbf2de", fog)) + am(cx, 0, 3.4, 7, NIGHT ? "#ffbf68" : M("#5a4a48", fog)) + rm(cx - bay / 2, cx - bay / 2 + .5, 0, 9, M("#fbf2de", fog));
      s += rm(cx - .8, cx + .8, 9.6, 13, win) + rm(cx - 1.1, cx + 1.1, 13, 13.4, M("#fbf2de", fog)); }
    s += rm(x0, x1, 8.8, 9.2, M("#3c3848", fog)); for (let x = x0 + .4; x < x1; x += .9) s += rm(x, x + .13, 9, 10, M("#3c3848", fog));
    s += rm(x0, x1, 9.9, 10.1, M("#3c3848", fog));
    s += pm([[x0 - .4, 15.4], [x0 + 3, 22], [x1 - 3, 22], [x1 + .2, 15.4]], M("#586078", fog)) + pm([[x0 - .4, 15.4], [x0 + 3, 22], [x0 + 10, 22], [x0 + 7, 15.4]], M("#76809a", fog), `opacity=".55"`);
    for (let i = 0; i < 4; i++) { const cx = x0 + 6 + i * 8.6 + (i > 1 ? 3.6 : 0); s += rm(cx - .9, cx + .9, 16.4, 19.4, M("#f0e4d0", fog)) + pm([[cx - 1.2, 19.4], [cx, 21], [cx + 1.2, 19.4]], M("#404860", fog)) + rm(cx - .5, cx + .5, 17, 18.8, win); }
    const mid = (x0 + x1) / 2;
    s += rm(mid - 4.2, mid + 4.2, 14.4, 20.6, M("#ecdcc2", fog)) + pm([[mid - 4.8, 20.6], [mid, 24.4], [mid + 4.8, 20.6]], M("#f4ead8", fog)) + am(mid, 15.4, 2.2, 4.6, win) + ell(X(mid), Y(21.4), .8 * k, .8 * k, win);
    s += rm(mid - 1.8, mid + 1.8, 24, 28.2, M("#f0e4d0", fog)) + am(mid, 25, 1.4, 2.6, dark) + pm([[mid - 2.4, 28.2], [mid, 33.4], [mid + 2.4, 28.2]], M("#586078", fog)) + rm(mid - .08, mid + .08, 33.2, 35.6, M("#3c3848", fog)); }
  /* the Presbytere (right): taller arcade, a copper-roofed dome cupola */
  { const x0 = 17.6, x1 = 53, wall = "#e8d0b4";
    s += rm(x0, x1, 0, 13.8, M(wall, fog)) + rm(x0, x1 + .4, 13.6, 14.8, M("#f6ecda", fog)) + rm(x0, x1, 12.8, 13.6, M("#b09a88", fog), `opacity=".6"`);
    const bay = (x1 - x0) / 6;
    for (let i = 0; i < 6; i++) { const cx = x0 + bay * (i + .5);
      s += am(cx, 0, 3.6, 7.2, M("#fbf2de", fog)) + am(cx, 0, 2.8, 6.4, NIGHT ? "#ffbf68" : M("#5a4a48", fog)) + rm(cx + bay / 2 - .4, cx + bay / 2, 0, 8.4, M("#fbf2de", fog));
      s += am(cx, 9, 1.8, 4.2, M("#fbf2de", fog)) + am(cx, 9, 1.3, 3.6, win); }
    s += rm(x0, x1, 8.3, 8.6, M("#3c3848", fog)); for (let x = x0 + .3; x < x1; x += .9) s += rm(x, x + .13, 8.5, 9.3, M("#3c3848", fog));
    s += pm([[x0 - .2, 14.8], [x0 + 2.4, 20.4], [x1 - 2.4, 20.4], [x1 + .4, 14.8]], M("#6c6a80", fog)) + pm([[x1 + .4, 14.8], [x1 - 2.4, 20.4], [x1 - 9, 20.4], [x1 - 6, 14.8]], M("#4e4c64", fog), `opacity=".5"`);
    for (let i = 0; i < 5; i++) { const cx = x0 + 4.4 + i * 7; s += rm(cx - .8, cx + .8, 15.6, 18.4, M("#f0e4d0", fog)) + pm([[cx - 1.1, 18.4], [cx, 19.8], [cx + 1.1, 18.4]], M("#404860", fog)) + rm(cx - .45, cx + .45, 16.1, 17.9, win); }
    const mid = (x0 + x1) / 2;
    s += rm(mid - 2.6, mid + 2.6, 20.4, 25.4, M("#f0e4d0", fog)) + am(mid, 21.4, 1.6, 3, dark) + rm(mid - 3.1, mid + 3.1, 25.2, 26, M("#fbf2de", fog));
    s += `<path d="M${F(X(mid - 3))},${F(Y(26))} C${F(X(mid - 3))},${F(Y(29.6))} ${F(X(mid - 1))},${F(Y(31.6))} ${F(X(mid))},${F(Y(32))} C${F(X(mid + 1))},${F(Y(31.6))} ${F(X(mid + 3))},${F(Y(29.6))} ${F(X(mid + 3))},${F(Y(26))}Z" fill="${M("#6aa498", fog)}"/>`;
    s += `<path d="M${F(X(mid))},${F(Y(32))} C${F(X(mid + 1))},${F(Y(31.6))} ${F(X(mid + 3))},${F(Y(29.6))} ${F(X(mid + 3))},${F(Y(26))} L${F(X(mid + .6))},${F(Y(26))}Z" fill="${M("#488478", fog)}"/>`;
    s += rm(mid - .08, mid + .08, 31.8, 35, M("#3c3848", fog)) + ell(X(mid), Y(32.4), .35 * k, .35 * k, M("#d8b458", fog)); }
  if (NIGHT) { s += rm(-53, -17.6, 0, 22, "url(#jsUp)", `opacity=".22"`) + rm(17.6, 53, 0, 21, "url(#jsUp)", `opacity=".22"`); }

  /* ---------- the Pontalba rows: red brick, recessing to the vanishing point ---------- */
  const row = (sx) => {            // sx = -1 left, +1 right: the wall facing the square sits at x = sx*64
    const xf = sx * 64, xb = sx * 77, za = 150, zb = 297, g0 = sx < 0 ? .26 : 0;
    const brick = sx < 0 ? mix("#a2503c", "#3c3a68", .3) : "#b65c42";
    const trim = sx < 0 ? mix("#eadcc8", "#4a4a78", .3) : "#f2e6d0";
    let g = wallX(xf, za, zb, 0, 15.2, T(brick, .05));
    /* brick courses, faint and converging */
    for (let m = .8; m < 15; m += 1.1) g += line(`M${F(P3(xf, m, za)[0])},${F(P3(xf, m, za)[1])} L${F(P3(xf, m, zb)[0])},${F(P3(xf, m, zb)[1])}`, T(sx < 0 ? "#6c3a40" : "#8c4034"), Math.max(.5, .06 * K(za)), `opacity=".35"`);
    /* stuccoed ground arcade + upper bays */
    for (let z = zb - 4; z > za + 3; z -= 7.2) {
      g += wallX(xf, z - 1.6, z + 1.6, 0, 5.4, T(NIGHT ? "#ffc070" : "#4c3a40", .05));
      g += wallX(xf, z - 1.9, z - 1.6, 0, 6, T(trim, .05)) + wallX(xf, z + 1.6, z + 1.9, 0, 6, T(trim, .05));
      [8.6, 12.8].forEach(m => { g += wallX(xf, z - .85, z + .85, m, m + 2.9, NIGHT && r() < .6 ? "#ffd27c" : T("#3c4468", .05)) + wallX(xf, z - 1.15, z - .85, m, m + 2.9, T("#5a7a58", .05)) + wallX(xf, z + .85, z + 1.15, m, m + 2.9, T("#5a7a58", .05)); }); }
    g += wallX(xf, za, zb, 6, 6.5, T(trim, .05)) + wallX(xf, za, zb, 14.4, 15.6, T(trim, .05));
    /* cast-iron galleries: rails and lace on two levels, standing out a metre */
    const gx = xf - sx * 1.1;
    [[6.6, 7.7], [11, 12.1]].forEach(([m0, m1]) => { g += wallX(gx, za, zb, m1, m1 + .25, T("#2c2c3c", .04)) + wallX(gx, za, zb, m0 - .2, m0, T("#2c2c3c", .04));
      for (let z = zb; z > za; z -= 1.3) g += wallX(gx, z - .1, z, m0, m1, T("#2c2c3c", .04), `opacity=".8"`);
      for (let z = zb - 3.6; z > za; z -= 7.2) g += wallX(gx, z - .15, z + .15, m0 - 4, m1 + 4.6, T("#2c2c3c", .04), `opacity=".7"`); });
    g += wallX(gx, za, zb, 11.9, 15, T("#2c2c3c", .04), `opacity=".12"`);
    /* eave, slate roof edge and dormers */
    g += wallX(xf, za, zb, 15.2, 16.2, T(sx < 0 ? mix("#5c6078", "#3c3a68", .3) : "#6c7088", .05));
    for (let z = zb - 6; z > za + 2; z -= 14.4) g += wallX(xf, z - 1.2, z + 1.2, 16.2, 19, T(trim, .05)) + wallX(xf, z - .6, z + .6, 16.8, 18.4, T("#3c4468", .05)) + poly([P3(xf, 19, z - 1.5), P3(xf, 19, z + 1.5), P3(xf + sx * 0, 20.4, z)], T("#586078", .05));
    /* the end that faces us: lit brick with arched doors, and a gable */
    const ez = za, ex0 = Math.min(xf, xb), ex1 = Math.max(xf, xb);
    g += poly([P3(ex0, 0, ez), P3(ex1, 0, ez), P3(ex1, 15.2, ez), P3(ex0, 15.2, ez)], T(sx < 0 ? mix("#bc6444", "#4a4880", .12) : "#c46848", .02));
    g += poly([P3(ex0, 15.2, ez), P3(ex1, 15.2, ez), P3((ex0 + ex1) / 2, 19.6, ez)], T("#6c7088", .02));
    for (let i = 0; i < 2; i++) { const cx = ex0 + (ex1 - ex0) * (.28 + i * .44), p0 = P3(cx, 0, ez), kk = K(ez);
      g += arch(p0[0], p0[1], 2.3 * kk, 4.6 * kk, T(NIGHT ? "#ffc070" : "#4c3a40", .02));
      [8.6, 12.4].forEach(m => g += rect(p0[0] - .7 * kk, p0[1] - (m + 2.6) * kk, 1.4 * kk, 2.6 * kk, NIGHT ? "#ffd27c" : T("#3c4468", .02))); }
    g += poly([P3(ex0, 6.6, ez), P3(ex1, 6.6, ez), P3(ex1, 6.9, ez), P3(ex0, 6.9, ez)], T("#2c2c3c", .02)) + poly([P3(ex0, 11, ez), P3(ex1, 11, ez), P3(ex1, 11.3, ez), P3(ex0, 11.3, ez)], T("#2c2c3c", .02));
    if (NIGHT) { g += wallX(xf, za, zb, 0, 6, "url(#jsUp)", `opacity=".2"`); }
    return g; };
  s += row(-1) + row(1);
  /* string lights along the galleries at night; garlands by day */
  for (const sg of [-1, 1]) for (const m of [6.6, 11]) { let d = "", first = true;
    for (let z = 296; z > 152; z -= 1.8) { const p = P3(sg * 62.8, m + .5 - .35 * Math.abs(Math.sin(z * .43)), z); d += (first ? "M" : "L") + F(p[0]) + "," + F(p[1]); first = false; }
    s += line(d, NIGHT ? "#3c3c50" : T("#3f6a40", .05), Math.max(1.1, .12 * K(190)), NIGHT ? "" : `opacity=".9"`);
    for (let z = 296; z > 152; z -= 3.6) { const p = P3(sg * 62.8, m + .35 - .35 * Math.abs(Math.sin(z * .43)), z), kk = K(z);
      s += NIGHT ? ell(p[0], p[1], 1.6 * kk, 1.6 * kk, "url(#jsPool)") + ell(p[0], p[1], .22 * kk, .22 * kk, ["#ffe6a0", "#ff9c80", "#fff4d0"][Math.floor(r() * 3)]) : ell(p[0], p[1], .22 * kk, .22 * kk, r() < .5 ? "#b8383c" : "#d8b458"); } }

  /* ---------- live oaks and palms ---------- */
  const oak = (x, z, h, spread, fog2) => { const kk = K(z), y = BY(z), X0 = SX(x, z), top = y - h * kk, R = spread * kk;
    let g = ell(X0 + 2 * kk, y, R * .8, .9 * kk, T("#2c4a2c", fog2), `opacity=".45"`);
    g += `<path d="M${F(X0 - 1.1 * kk)},${F(y)} Q${F(X0 - .5 * kk)},${F(y - h * kk * .4)} ${F(X0 - .6 * kk)},${F(top + h * kk * .3)} L${F(X0 + .6 * kk)},${F(top + h * kk * .3)} Q${F(X0 + .8 * kk)},${F(y - h * kk * .4)} ${F(X0 + 1.2 * kk)},${F(y)}Z" fill="${T("#5a4a42", fog2)}"/>`;
    [[-1, .25], [1, .22], [-1, .45], [1, .5]].forEach(([d, t]) => g += line(`M${F(X0)},${F(y - h * kk * (.35 + t * .5))} Q${F(X0 + d * R * .4)},${F(y - h * kk * (.45 + t * .5))} ${F(X0 + d * R * .75)},${F(top + h * kk * (.2 - t * .1) + h * kk * .25)}`, T("#4c3e38", fog2), Math.max(2, .55 * kk)));
    g += `<g filter="url(#jsLeaf)">`;
    for (let i = 0; i < 260; i++) { const a = r() * 6.283, d = Math.sqrt(r()), px = X0 + Math.cos(a) * d * R, py = top + h * kk * .12 + Math.sin(a) * d * R * .42 - (1 - d) * 4 * kk;
      const lit = -Math.cos(a) * d * .7 - Math.sin(a) * d * .9 + (r() - .5) * .5, c = ["#26432c", "#3b5e36", "#5f8444", "#8aa85c"][lit > .5 ? 3 : lit > 0 ? 2 : lit > -.45 ? 1 : 0];
      g += ell(px, py, (1.5 + r() * 2.4) * kk, (.9 + r() * 1.3) * kk, T(c, fog2)); }
    g += `</g>`;
    for (let i = 0; i < 40; i++) { const a = (r() - .5) * 1.9, px = X0 + a * R * .9, py = top + h * kk * .2 + Math.abs(a) * 0 + R * .22 + r() * R * .1, L = (1.4 + r() * 3.4) * kk;
      g += line(`M${F(px)},${F(py)} q${F((r() - .5) * 1.4 * kk)},${F(L * .5)} ${F((r() - .5) * 1.2 * kk)},${F(L)}`, T(r() < .5 ? "#a8aa9c" : "#8a9084", fog2), Math.max(.8, .22 * kk), `opacity=".7"`); }
    return g; };
  const palm = (x, z, h, fog2) => { const kk = K(z), y = BY(z), X0 = SX(x, z), top = y - h * kk;
    let g = ell(X0 + kk, y, 2.4 * kk, .5 * kk, T("#2c4a2c", fog2), `opacity=".45"`);
    g += `<path d="M${F(X0 - .5 * kk)},${F(y)} Q${F(X0 - .1 * kk)},${F(y - h * kk * .5)} ${F(X0 - .3 * kk)},${F(top)} L${F(X0 + .3 * kk)},${F(top)} Q${F(X0 + .3 * kk)},${F(y - h * kk * .5)} ${F(X0 + .5 * kk)},${F(y)}Z" fill="${T("#8a7258", fog2)}"/>`;
    for (let i = 0; i < 15; i++) { const a = -3.1416 + i * 3.1416 / 14 * 1 + (r() - .5) * .2, L = (3.2 + r() * 1.3) * kk, ex = X0 + Math.cos(a) * L, ey = top - Math.sin(a) * L * .55 + L * .32 * (Math.abs(Math.cos(a)));
      g += line(`M${F(X0)},${F(top)} Q${F(X0 + Math.cos(a) * L * .55)},${F(top - Math.sin(a) * L * .8 - .3 * kk)} ${F(ex)},${F(ey + .8 * kk)}`, T(["#2c5232", "#437a42", "#5f9654"][i % 3], fog2), Math.max(1.4, .6 * kk)); }
    return g; };

  /* ---------- the garden: lawn, paths, beds, a Christmas tree, the iron fence ---------- */
  const GZ0 = 126, GZ1 = 297, GX = 58;
  s += poly([P3(-GX, 0, GZ1), P3(GX, 0, GZ1), P3(GX, 0, GZ0), P3(-GX, 0, GZ0)], T("#7da04c"));
  for (let z = GZ1, i = 0; z > GZ0; z -= 8, i++) if (i % 2) s += poly([P3(-GX, 0, z), P3(GX, 0, z), P3(GX, 0, z - 8), P3(-GX, 0, z - 8)], T("#8cae56"), `opacity=".6"`);
  /* the paths: a central walk, two diagonals, a ring */
  const path = (pts, w, fill) => { const a = [], b = []; pts.forEach(([x, z]) => { a.push([x - w / 2, z]); b.push([x + w / 2, z]); }); return poly([...a, ...b.reverse()].map(([x, z]) => P3(x, 0, z)), fill); };
  s += path([[0, GZ0], [0, GZ1]], 5.2, T("#d4c6aa"));
  s += poly([P3(-2.6, 0, GZ0), P3(2.6, 0, GZ0), P3(46, 0, 262), P3(40, 0, 266)], T("#d4c6aa")) + poly([P3(-2.6, 0, GZ0), P3(2.6, 0, GZ0), P3(-40, 0, 266), P3(-46, 0, 262)], T("#d4c6aa"));
  { const cz = 214, rr = 17, c = P3(0, 0, cz); s += ell(c[0], c[1], rr * K(cz), rr * K(cz) * (EYE / cz) , T("#d4c6aa")) + ell(c[0], c[1], (rr - 2.6) * K(cz), (rr - 2.6) * K(cz) * (EYE / cz), T("#86a850")); }
  /* flower beds: poinsettias red in the corners of the ring, pansies */
  for (let i = 0; i < 520; i++) { const z = 150 + r() * 130, x = (r() - .5) * 2 * 52; if (Math.abs(x) < 4 || Math.abs(Math.abs(x) - z * .17 + 20) < 2.6) continue;
    const kk = K(z), p = P3(x, 0, z), red = r() < .4, c = red ? "#c8343c" : r() < .5 ? "#f2e8e0" : "#7a56a8";
    if (Math.abs(x) > 14 && Math.abs(x) < 36 && r() < .5) s += ell(p[0], p[1] - .2 * kk, .5 * kk, .26 * kk, T("#4c7a40")) + ell(p[0], p[1] - .35 * kk, .32 * kk, .2 * kk, T(c)); }
  /* grass flecks */
  for (let i = 0; i < 1300; i++) { const z = GZ0 + Math.pow(r(), 1.4) * (GZ1 - GZ0), x = (r() - .5) * 2 * GX, kk = K(z), p = P3(x, 0, z), h2 = .3 * kk;
    s += line(`M${F(p[0] - h2 * .5)},${F(p[1])} L${F(p[0])},${F(p[1] - h2)} L${F(p[0] + h2 * .5)},${F(p[1])}`, T(r() < .5 ? "#5f8a3c" : "#a9c46c"), Math.max(.7, .06 * kk)); }
  /* palms in the middle distance, behind the oaks */
  s += palm(-27, 252, 9, .08) + palm(-31, 248, 7, .08) + palm(28, 254, 9.5, .08) + palm(32.5, 250, 7.2, .08) + palm(-8, 280, 6, .1) + palm(9.5, 282, 6.5, .1);
  /* a lit Christmas tree and the oaks */
  const xtree = (x, z, h, fog2) => { const kk = K(z), y = BY(z), X0 = SX(x, z);
    let g = rect(X0 - .35 * kk, y - 1.2 * kk, .7 * kk, 1.2 * kk, T("#5a4234", fog2)) + ell(X0 + kk, y, 3.4 * kk, .5 * kk, T("#2c4a2c", fog2), `opacity=".4"`);
    for (let t = 0; t < 7; t++) { const f = t / 6, yy = y - (1 + f * (h - 1.4)) * kk, ww = (3.6 * (1 - f) + .5) * kk;
      g += poly([[X0 - ww, yy + .7 * kk], [X0 + ww, yy + .7 * kk], [X0 + ww * .16, yy - 2.1 * kk], [X0 - ww * .16, yy - 2.1 * kk]], T(["#1f4a32", "#2c5c3a", "#3a6e44"][t % 3], fog2)) + poly([[X0 - ww, yy + .7 * kk], [X0 - ww * .1, yy - 2 * kk], [X0 - ww * .2, yy - 2 * kk]], T("#55885a", fog2), `opacity=".55"`); }
    for (let i = 0; i < 46; i++) { const f = r(), yy = y - (1.2 + f * (h - 2)) * kk, ww = (3 * (1 - f) + .3) * kk, px = X0 + (r() - .5) * 2 * ww, col = ["#e8484c", "#f6d060", "#fff3d0", "#58a0e8"][i % 4];
      g += NIGHT ? ell(px, yy, 1.1 * kk, 1.1 * kk, "url(#jsPool)") + ell(px, yy, .17 * kk, .17 * kk, col) : ell(px, yy, .2 * kk, .2 * kk, col); }
    g += poly([[X0, y - (h + .9) * kk], [X0 + .6 * kk, y - (h - .3) * kk], [X0 - .6 * kk, y - (h - .3) * kk]], NIGHT ? "#ffe6a0" : "#e8c24c");
    return g; };
  s += xtree(-12, 168, 9, .03);
  s += oak(-50, 276, 12.5, 11, .1) + oak(51, 280, 13, 11.5, .1) + oak(-33, 214, 9.5, 9.4, .06) + oak(37, 204, 10.5, 10, .05);
  /* the iron fence: rail, spear-topped pickets, stone posts */
  const fenceRun = (a, b, N) => { let g = ""; const fh = 1.9;
    const pa = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let rail of [.25, fh - .25]) { const p0 = P3(a[0], rail, a[1]), p1 = P3(b[0], rail, b[1]); g += line(`M${F(p0[0])},${F(p0[1])} L${F(p1[0])},${F(p1[1])}`, T("#23232f", .03), Math.max(1.1, .1 * K(Math.min(a[1], b[1])))); }
    for (let i = 0; i <= N; i++) { const [x, z] = pa(i / N), p0 = P3(x, 0, z), p1 = P3(x, fh, z), kk = K(z);
      g += line(`M${F(p0[0])},${F(p0[1])} L${F(p1[0])},${F(p1[1])}`, T("#23232f", .03), Math.max(.9, .09 * kk)) + poly([[p1[0] - .14 * kk, p1[1] + .02 * kk], [p1[0], p1[1] - .34 * kk], [p1[0] + .14 * kk, p1[1] + .02 * kk]], T("#23232f", .03));
      if (i % 8 === 0) g += rect(p0[0] - .32 * kk, p1[1] - .4 * kk, .64 * kk, fh * kk + .4 * kk, T("#cfc4b0", .03)) + rect(p0[0] - .38 * kk, p1[1] - .5 * kk, .76 * kk, .24 * kk, T("#e8dec8", .03)); }
    return g; };
  s += fenceRun([-GX, GZ1], [-GX, GZ0], 72) + fenceRun([GX, GZ1], [GX, GZ0], 72);
  s += fenceRun([-GX, GZ0], [-3.2, GZ0], 40) + fenceRun([3.2, GZ0], [GX, GZ0], 40);
  /* gate posts with wreaths */
  [-3.2, 3.2].forEach(x => { const p = P3(x, 0, GZ0), kk = K(GZ0); s += rect(p[0] - .5 * kk, p[1] - 3 * kk, 1 * kk, 3 * kk, T("#d8cdb6")) + rect(p[0] - .6 * kk, p[1] - 3.2 * kk, 1.2 * kk, .3 * kk, T("#efe6d2")) + ell(p[0], p[1] - 2 * kk, .5 * kk, .5 * kk, T("#2f6a3c")) + ell(p[0], p[1] - 1.5 * kk, .18 * kk, .14 * kk, "#c8343c");
    if (NIGHT) s += ell(p[0], p[1] - 3.4 * kk, 2.4 * kk, 2.4 * kk, "url(#jsPool)") + ell(p[0], p[1] - 3.5 * kk, .3 * kk, .3 * kk, "#ffe4a0"); });

  /* ---------- the pavement and gas lamps in front ---------- */
  const CURB = 74;   // the sidewalk runs from the fence (z 126) to the kerb; Chartres Street's cobbles lie in front
  s += poly([P3(-120, 0, GZ0), P3(120, 0, GZ0), P3(120, 0, 30), P3(-120, 0, 30)], T("#8e8782"));
  s += poly([P3(-120, 0, GZ0), P3(120, 0, GZ0), P3(120, 0, CURB), P3(-120, 0, CURB)], T("#c2b6a4"));
  s += poly([P3(-120, 0, GZ0), P3(120, 0, GZ0), P3(120, 0, GZ0 - 3), P3(-120, 0, GZ0 - 3)], T("#d8cdb8"));
  for (let z = GZ0 - 3; z > CURB; z -= 3.4) { const y = BY(z); s += line(`M0,${F(y)} H${W}`, T("#8c8070"), Math.max(.7, .05 * K(z)), `opacity=".5"`); }
  for (let x = -120; x <= 120; x += 3.4) { const a = P3(x, 0, GZ0 - 3), b = P3(x, 0, CURB); s += line(`M${F(a[0])},${F(a[1])} L${F(b[0])},${F(b[1])}`, T("#8c8070"), .9, `opacity=".4"`); }
  /* granite kerb and the cobbled street: staggered setts */
  s += poly([P3(-120, 0, CURB), P3(120, 0, CURB), P3(120, .18, CURB), P3(-120, .18, CURB)], T("#e0d8ca")) + poly([P3(-120, .18, CURB), P3(120, .18, CURB), P3(120, 0, CURB - .6), P3(-120, 0, CURB - .6)], T("#9a9288"));
  for (let z = CURB - .6, row = 0; z > 31; row++) { const dz = .55 + (CURB - z) * .004, y0 = BY(z), kk = K(z);
    s += line(`M0,${F(y0)} H${W}`, T("#6a645e"), Math.max(.6, .04 * kk), `opacity=".55"`);
    for (let x = -130 + (row % 2) * .5; x < 130; x += 1.1) { const p = P3(x, 0, z); s += line(`M${F(p[0])},${F(p[1])} L${F(SX(x, z - dz))},${F(BY(z - dz))}`, T("#6a645e"), Math.max(.5, .035 * kk), `opacity=".45"`); }
    z -= dz; }
  for (let i = 0; i < 160; i++) { const z = 36 + r() * 36, x = (r() - .5) * 120, p = P3(x, 0, z), kk = K(z); s += ell(p[0], p[1], (.3 + r() * .4) * kk, (.1 + r() * .14) * kk, T(r() < .5 ? "#7c7670" : "#a29a90"), `opacity=".5"`); }
  for (let i = 0; i < 160; i++) { const z = CURB + 2 + r() * (GZ0 - CURB - 6), x = (r() - .5) * 150, p = P3(x, 0, z), kk = K(z); s += ell(p[0], p[1], (.25 + r() * .5) * kk, (.1 + r() * .2) * kk * .5, T(r() < .5 ? "#a09484" : "#d2c8b8"), `opacity=".55"`); }
  /* oak shadows laid over the pavement edge */
  s += ell(SX(-30, 102), BY(102) + 4, 330, 12, T("#5c5a58"), `opacity=".12"`) + ell(SX(32, 100), BY(100) + 4, 300, 10, T("#5c5a58"), `opacity=".12"`);
  const lamp = (x, z) => { const kk = K(z), p = P3(x, 0, z), top = p[1] - 4.3 * kk;
    let g = ell(p[0] + 1.2 * kk, p[1], 1.6 * kk, .22 * kk, T("#4c4a48"), `opacity=".5"`) + rect(p[0] - .22 * kk, p[1] - .9 * kk, .44 * kk, .9 * kk, T("#26262e")) + rect(p[0] - .11 * kk, top, .22 * kk, 3.5 * kk, T("#2e2e38")) + rect(p[0] - .2 * kk, p[1] - 2.5 * kk, .4 * kk, .22 * kk, T("#26262e"));
    g += line(`M${F(p[0] - 1.1 * kk)},${F(top + .8 * kk)} Q${F(p[0] - .7 * kk)},${F(top + 1.2 * kk)} ${F(p[0] - .1 * kk)},${F(top + .35 * kk)}`, T("#26262e"), Math.max(1.2, .1 * kk)) + line(`M${F(p[0] + 1.1 * kk)},${F(top + .8 * kk)} Q${F(p[0] + .7 * kk)},${F(top + 1.2 * kk)} ${F(p[0] + .1 * kk)},${F(top + .35 * kk)}`, T("#26262e"), Math.max(1.2, .1 * kk));
    if (NIGHT) g += ell(p[0], top - .5 * kk, 4.4 * kk, 4.4 * kk, "url(#jsPool)") + ell(p[0], p[1], 7 * kk, 1.2 * kk, "url(#jsPool)");
    g += poly([[p[0] - .5 * kk, top - 1.5 * kk], [p[0] + .5 * kk, top - 1.5 * kk], [p[0] + .36 * kk, top], [p[0] - .36 * kk, top]], NIGHT ? "#ffe6a8" : T("#cfe0e0")) + poly([[p[0] - .66 * kk, top - 1.5 * kk], [p[0], top - 2.2 * kk], [p[0] + .66 * kk, top - 1.5 * kk]], T("#26262e")) + rect(p[0] - .06 * kk, top - 2.7 * kk, .12 * kk, .55 * kk, T("#26262e"));
    g += ell(p[0], top + 2.1 * kk, .5 * kk, .5 * kk, T("#2f6a3c")) + ell(p[0], top + 1.6 * kk, .26 * kk, .2 * kk, "#c8343c");   // wreath and bow
    return g; };
  s += lamp(-62, 108) + lamp(62, 112) + lamp(-30, 90) + lamp(30, 93);
  /* planters of poinsettias in the near corners (low, under the cards) */
  [[-46, 66], [48, 64]].forEach(([x, z]) => { const p = P3(x, 0, z), kk = K(z);
    s += rect(p[0] - 1.1 * kk, p[1] - 1.1 * kk, 2.2 * kk, 1.1 * kk, T("#a8654a")) + rect(p[0] - 1.25 * kk, p[1] - 1.2 * kk, 2.5 * kk, .26 * kk, T("#c47f5c"));
    for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = Math.sqrt(r()); s += ell(p[0] + Math.cos(a) * d * 1.1 * kk, p[1] - 1.5 * kk - Math.abs(Math.sin(a)) * d * .7 * kk, (.35 + r() * .3) * kk, (.2 + r() * .15) * kk, T(r() < .7 ? "#c8283a" : "#2f6a3c")); } });

  const grain = rect(0, 0, W, H, "#888", `filter="url(#jsPaper)" opacity=".1" style="mix-blend-mode:multiply"`);
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs}${x}</svg>`;
  if (opts.part === "sky") return wrap(sky);
  if (opts.part === "clouds") return wrap(clouds);
  if (opts.part === "land") return wrap(s + grain);
  return wrap(sky + clouds + s + grain);
}
