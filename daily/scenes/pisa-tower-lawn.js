/* The Field of Miracles, Pisa: the leaning tower, the cathedral's south flank with its
   dome, the round baptistery, the old city's roofs, stone pines, cypresses, the crenellated
   wall and the Monti Pisani behind, seen across the winter lawn from a little above eye level.
   One camera: eye 7 m, horizon y 430, f 2000. Every object is an elevation whose size and
   base line come from its distance z. Monuments are drawn dry and without people.
   opts.time === "night": floodlit marble, lit windows, lamps, stars, a waxing moon.
   Same shape as reference/autumn-valley.js; needs rng() and mix() from scene-helpers.js.
   opts.part = "sky" | "clouds" | "land". */
function pisaTowerLawnArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const r = rng(opts.seed || 1512);
  const W = 2560, H = 720, WY = 430, FL = 2000, EYE = 7, F = v => (+v).toFixed(1);
  const HZ = NIGHT ? "#2c3866" : "#dbe6ee";
  const T = (c, fog = 0) => { const a = mix(c, NIGHT ? "#7884b0" : HZ, fog); return NIGHT ? mix(a, "#0e1438", .66) : a; };
  const M = (c, fog = 0) => { const a = mix(c, HZ, NIGHT ? fog * .5 : fog); return NIGHT ? mix(mix(a, "#ffb45c", .34), "#2a1e40", .14) : a; };  // floodlit marble
  const K = z => FL / z, BY = z => WY + EYE * FL / z, SX = (x, z) => 1280 + x * FL / z;
  const P = a => a.map(p => F(p[0]) + "," + F(p[1])).join(" ");
  const poly = (a, fill, extra = "") => `<polygon points="${P(a)}" fill="${fill}" ${extra}/>`;
  const rect = (x, y, w, h, fill, extra = "") => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" fill="${fill}" ${extra}/>`;
  const ell = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(rx)}" ry="${F(ry)}" fill="${fill}" ${extra}/>`;
  const line = (d, c, w, extra = "") => `<path d="${d}" stroke="${c}" stroke-width="${F(w)}" fill="none" ${extra}/>`;
  /* a round-headed arch opening, base centre (x, y) */
  const arch = (x, y, w, h, fill) => `<path d="M${F(x - w / 2)},${F(y)} v${F(-(h - w / 2))} a${F(w / 2)},${F(w / 2)} 0 0 1 ${F(w)},0 v${F(h - w / 2)}z" fill="${fill}"/>`;

  const defs = `<defs id="plDefs">
    <linearGradient id="plSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${NIGHT
      ? `<stop offset="0" stop-color="#080d2c"/><stop offset=".55" stop-color="#17245a"/><stop offset=".9" stop-color="#33477e"/><stop offset="1" stop-color="#5a5c86"/>`
      : `<stop offset="0" stop-color="#3f7cc4"/><stop offset=".5" stop-color="#82b2e2"/><stop offset=".85" stop-color="#cfe2f0"/><stop offset="1" stop-color="#f6e8d4"/>`}</linearGradient>
    <radialGradient id="plSun" cx="${NIGHT ? 640 : 120}" cy="${NIGHT ? 120 : 230}" r="1100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${NIGHT ? "#b8c8ff" : "#fff0c8"}" stop-opacity="${NIGHT ? .3 : .8}"/><stop offset=".35" stop-color="${NIGHT ? "#8898e0" : "#ffe8b8"}" stop-opacity=".14"/><stop offset="1" stop-color="#ffe0b0" stop-opacity="0"/></radialGradient>
    <linearGradient id="plRound" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff8e0" stop-opacity=".55"/><stop offset=".3" stop-color="#fff8e0" stop-opacity="0"/><stop offset=".55" stop-color="#2c3560" stop-opacity="0"/><stop offset="1" stop-color="#2c3560" stop-opacity=".55"/></linearGradient>
    <linearGradient id="plUp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffc468" stop-opacity=".35"/><stop offset="1" stop-color="#1c2050" stop-opacity=".3"/></linearGradient>
    <radialGradient id="plPool"><stop offset="0" stop-color="#ffc870" stop-opacity=".55"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <filter id="plCloud" x="-20%" y="-50%" width="140%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".012 .028" numOctaves="3" seed="6" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.5"/></filter>
    <filter id="plLeaf" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="plPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .44  0 0 0 0 .4  0 0 0 .6 0"/></filter>
  </defs>`;

  /* ---------- sky ---------- */
  let sky = rect(0, 0, W, H, "url(#plSky)") + rect(0, 0, W, H, "url(#plSun)");
  if (NIGHT) {
    for (let i = 0; i < 420; i++) sky += `<circle cx="${F(r() * W)}" cy="${F(Math.pow(r(), 1.3) * 340)}" r="${F(.5 + Math.pow(r(), 3) * 1.8)}" fill="#fff" opacity="${F(.3 + r() * .6)}"/>`;
    sky += `<circle cx="640" cy="120" r="70" fill="#c8d4ff" opacity=".1"/><path d="M640,88 a32,32 0 0 1 0,64 a9,32 0 0 0 0,-64z" fill="#fff6dc"/>`;
  }

  /* ---------- clouds ---------- */
  const cloud = (x, y, w, cls) => { let c = `<g class="${cls}"><g filter="url(#plCloud)">`;
    const lobes = []; for (let k = 0; k < 13; k++) { const t = k / 12, R = w * (.06 + r() * .06) * (1 - Math.abs(t - .5)); lobes.push([x + (t - .5) * w, y - R * .55 + r() * 6, R]); }
    lobes.forEach(([a, b, R]) => c += ell(a, b + R * .28, R * 1.15, R * .62, NIGHT ? "#1c2450" : "#b9c8e0"));
    lobes.forEach(([a, b, R]) => c += ell(a - R * .08, b, R, R * .6, NIGHT ? "#39457a" : "#f2eee8"));
    lobes.forEach(([a, b, R]) => c += ell(a - R * .28, b - R * .2, R * .58, R * .34, NIGHT ? "#56629a" : "#fffaf0"));
    return c + `</g></g>`; };
  const clouds = `<g opacity="${NIGHT ? .7 : .95}">` + cloud(520, 150, 330, "drift1") + cloud(1180, 74, 240, "drift2") + cloud(2140, 290, 420, "drift3") + cloud(180, 300, 260, "drift2") + cloud(1760, 120, 170, "drift1") + `</g>`;

  /* ---------- Monti Pisani: two irregular ranges with lit and shaded spurs ---------- */
  let s = "";
  const range = (seed, base, amp, body, lit, shade, fog) => { const q = rng(seed), pts = [];
    for (let x = -60; x <= W + 120; x += 55 + q() * 70) {
      const env = .35 + .65 * Math.max(0, Math.sin(x / W * 5.2 + seed)) + (x > 1500 ? .15 : 0);
      pts.push([x, base - amp * env * (.55 + q() * .45)]); }
    let g = poly([[-60, WY + 30], ...pts, [W + 120, WY + 30]], T(body, fog));
    for (let i = 1; i < pts.length - 1; i++) { const p = pts[i]; if (p[1] > pts[i - 1][1] || p[1] > pts[i + 1][1]) continue;
      g += poly([p, pts[i + 1], [p[0] + 70 + q() * 50, WY + 30], [p[0] + 8, WY + 30]], T(shade, fog), `opacity=".55"`);
      g += poly([p, pts[i - 1], [p[0] - 90 - q() * 40, WY + 30], [p[0] - 30, WY + 30]], T(lit, fog), `opacity=".6"`); }
    return g; };
  s += range(3, WY - 4, 120, "#8ea2c4", "#aabbd4", "#7c90b8", .35);
  s += rect(0, WY - 40, W, 40, HZ, `opacity=".35"`);
  s += range(8, WY + 8, 66, "#748a86", "#93a48e", "#5c7284", .25);

  /* ---------- far woods and the old town: hundreds of small roofs ---------- */
  for (let i = 0; i < 520; i++) { const x = r() * W, y = WY - 6 + r() * 14, rr = 5 + r() * 8;
    s += ell(x, y, rr, rr * .9, T(["#5d7258", "#6c7c54", "#4f6650"][i % 3], .34)) + ell(x - rr * .3, y - rr * .3, rr * .55, rr * .45, T("#93a472", .34)); }
  const house = (x, z, fog) => { const k = K(z), w = (7 + r() * 9) * k, h = (6 + r() * 7) * k, y = BY(z), rh = (2 + r() * 2) * k;
    const wall = ["#e8c88c", "#dca070", "#f0dcb0", "#cf8a68", "#e9d6c0"][Math.floor(r() * 5)];
    let g = rect(x, y - h, w, h, T(wall, fog)) + rect(x + w * .74, y - h, w * .26, h, T(mix(wall, "#5a4a70", .3), fog));
    g += poly([[x - 2, y - h], [x + w * .16, y - h - rh], [x + w * .86, y - h - rh], [x + w + 2, y - h]], T("#b85c3c", fog));
    g += poly([[x - 2, y - h], [x + w * .16, y - h - rh], [x + w * .5, y - h - rh], [x + w * .4, y - h]], T("#d4764c", fog));
    if (r() < .5) g += rect(x + w * .66, y - h - rh - 1.4 * k, .9 * k, 1.6 * k, T("#a86a50", fog));
    for (let a = x + 1.4 * k; a < x + w * .72; a += 2.6 * k) for (let b = y - h + 1.2 * k; b < y - 2 * k; b += 3 * k)
      g += rect(a, b, .9 * k, 1.5 * k, NIGHT && r() < .3 ? "#ffd484" : T("#4c5470", fog));
    return g; };
  for (let x = -30; x < W; x += 34 + r() * 30) s += house(x, 560 + r() * 60, .3);
  for (let x = 1560; x < W; x += 62 + r() * 40) s += house(x, 430 + r() * 40, .18);
  for (let x = -40; x < 330; x += 70 + r() * 30) s += house(x, 440 + r() * 40, .18);
  /* a campanile in the town, far right */
  { const z = 540, k = K(z), x = 2250, y = BY(z); s += rect(x, y - 30 * k, 7 * k, 30 * k, T("#c8805c", .3)) + rect(x + 5 * k, y - 30 * k, 2 * k, 30 * k, T("#8c5a60", .3)) + poly([[x - 3, y - 30 * k], [x + 3.5 * k, y - 36 * k], [x + 7 * k + 3, y - 30 * k]], T("#a4503a", .3)) + arch(x + 3.5 * k, y - 25 * k, 3 * k, 4 * k, T("#3c4460", .3)); }

  /* ---------- baptistery: round, arcaded, ringed gables under a tall dome ---------- */
  { const z = 500, k = K(z), cx = 370, y = BY(z), R = 17 * k, fog = .14;
    const band = (rr, y0, y1, c) => rect(cx - rr, y1, rr * 2, y0 - y1, M(c, fog)) + rect(cx - rr, y1, rr * 2, y0 - y1, "url(#plRound)");
    const cols = (rr, yb, h, n, c) => { let g = ""; for (let i = 0; i < n; i++) { const a = -1.45 + 2.9 * (i + .5) / n; g += arch(cx + Math.sin(a) * rr, yb, rr * 2.4 / n * Math.cos(a), h, c); } return g; };
    s += band(R, y, y - 12 * k, "#efe8da") + cols(R, y - 1, 9.5 * k, 13, M("#b4aab0", fog));
    s += rect(cx - R - 2, y - 13 * k, 2 * R + 4, 1.3 * k, M("#fbf6ea", fog));
    s += band(R * .97, y - 13 * k, y - 22 * k, "#e8e0d2") + cols(R * .97, y - 14 * k, 6.5 * k, 22, M("#8f88a0", fog));
    for (let i = 0; i < 11; i++) { const a = -1.4 + 2.8 * i / 10, x = cx + Math.sin(a) * R * .97, w = R * .24 * Math.cos(a) + 2;
      s += poly([[x - w / 2, y - 21 * k], [x, y - 27.5 * k], [x + w / 2, y - 21 * k]], M("#f4eee0", fog), `stroke="${M("#8f88a0", fog)}" stroke-width="1"`); }
    s += `<path d="M${F(cx - R * .93)},${F(y - 22 * k)} C${F(cx - R * .9)},${F(y - 40 * k)} ${F(cx - R * .35)},${F(y - 46 * k)} ${F(cx - R * .12)},${F(y - 50 * k)} h${F(R * .24)} C${F(cx + R * .35)},${F(y - 46 * k)} ${F(cx + R * .9)},${F(y - 40 * k)} ${F(cx + R * .93)},${F(y - 22 * k)}Z" fill="${M("#c4745a", fog)}"/>`;
    s += `<path d="M${F(cx)},${F(y - 50 * k)} C${F(cx + R * .35)},${F(y - 46 * k)} ${F(cx + R * .9)},${F(y - 40 * k)} ${F(cx + R * .93)},${F(y - 22 * k)} L${F(cx + R * .2)},${F(y - 22 * k)}Z" fill="${M("#a8b0bc", fog)}"/>`;
    for (let i = -3; i <= 3; i++) s += line(`M${F(cx + i * R * .03)},${F(y - 50 * k)} Q${F(cx + i * R * .3)},${F(y - 40 * k)} ${F(cx + i * R * .29)},${F(y - 22 * k)}`, M("#f2e8d8", fog), 1.6);
    s += rect(cx - 1.6 * k, y - 54 * k, 3.2 * k, 4 * k, M("#f4eee0", fog)) + ell(cx, y - 55 * k, 1.3 * k, 1.6 * k, M("#d8b060", fog));
  }

  /* ---------- cathedral, seen from the south: facade end left, apse right ---------- */
  { const z = 318, k = K(z), y = BY(z), fog = .06, X = v => SX(v, z), Y = m => y - m * k;
    const stripes = (x0, x1, m0, m1) => { let g = ""; for (let m = m0 + 1.6; m < m1; m += 2.3) g += rect(x0, Y(m), x1 - x0, .28 * k, M("#8c8ca4", fog), `opacity=".5"`); return g; };
    const wall = (x0, x1, m0, m1, c) => rect(X(x0), Y(m1), (x1 - x0) * k, (m1 - m0) * k, M(c, fog)) + stripes(X(x0), X(x1), m0, m1);
    const cornice = (x0, x1, m) => rect(X(x0) - 2, Y(m), (x1 - x0) * k + 4, .8 * k, M("#fffaf0", fog)) + rect(X(x0) - 2, Y(m) + .8 * k, (x1 - x0) * k + 4, .5 * k, M("#8880a0", fog), `opacity=".7"`);
    const arcade = (x0, x1, base, h, step, hole) => { let g = ""; for (let x = x0 + step / 2; x < x1; x += step) {
      g += arch(X(x), Y(base), step * .76 * k, h * k, M("#d4ccc4", fog)) + arch(X(x), Y(base), step * .42 * k, h * .72 * k, hole);
      g += rect(X(x - step / 2) - .2 * k, Y(base + h * .72), .4 * k, h * .72 * k, M("#fffaf0", fog)); } return g; };
    const win = NIGHT ? "#ffcc7c" : M("#57607e", fog);
    /* nave roof, clerestory */
    s += poly([[X(-93), Y(25)], [X(-90), Y(31)], [X(-9), Y(31)], [X(-7), Y(25)]], M("#8a98a4", fog));
    for (let v = -89; v < -9; v += 2.4) s += line(`M${F(X(v))},${F(Y(30.8))} L${F(X(v + .6))},${F(Y(25.4))}`, M("#6c7890", fog), 1.4);
    s += wall(-93, -7, 14, 25, "#e9e2d4") + cornice(-93, -7, 25) + arcade(-92, -8, 16, 7, 4.2, win);
    /* aisle roof and aisle wall */
    s += poly([[X(-94), Y(13.5)], [X(-93), Y(16.5)], [X(-7), Y(16.5)], [X(-6), Y(13.5)]], M("#96a2ac", fog));
    s += wall(-94, -6, 0, 13.5, "#f0eadc") + cornice(-94, -6, 13.5) + arcade(-93, -7, .4, 11, 5.4, M("#9c96ac", fog));
    for (let x = -90; x < -8; x += 5.4) s += poly([[X(x), Y(8.9)], [X(x + .8), Y(8)], [X(x), Y(7.1)], [X(x - .8), Y(8)]], M("#6c688c", fog));
    /* facade end: a taller screen with its own little galleries */
    s += poly([[X(-101), Y(0)], [X(-101), Y(28)], [X(-97), Y(35)], [X(-93), Y(28)], [X(-93), Y(0)]], M("#fbf5e6", fog));
    for (let m = 1; m < 27; m += 6.6) s += arcade(-101, -93, m, 5.4, 2.6, M("#7c7898", fog)) + cornice(-101, -93, m + 6);
    s += ell(X(-97), Y(36.4), .7 * k, 1.2 * k, M("#d8c8a0", fog));
    /* dome on its drum over the crossing */
    { const cx = X(-42), R = 9.5 * k;
      s += rect(cx - R, Y(33), 2 * R, 9 * k, M("#ece4d6", fog)) + rect(cx - R, Y(33), 2 * R, 9 * k, "url(#plRound)");
      for (let i = 0; i < 9; i++) { const a = -1.3 + 2.6 * i / 8; s += arch(cx + Math.sin(a) * R, Y(26), 2 * k * Math.cos(a) + 1, 5 * k, M("#787494", fog)); }
      s += `<path d="M${F(cx - R)},${F(Y(33))} C${F(cx - R)},${F(Y(41))} ${F(cx - R * .5)},${F(Y(44))} ${F(cx)},${F(Y(44.5))} C${F(cx + R * .5)},${F(Y(44))} ${F(cx + R)},${F(Y(41))} ${F(cx + R)},${F(Y(33))}Z" fill="${M("#94a4ac", fog)}"/>`;
      s += `<path d="M${F(cx)},${F(Y(44.5))} C${F(cx + R * .5)},${F(Y(44))} ${F(cx + R)},${F(Y(41))} ${F(cx + R)},${F(Y(33))} L${F(cx + R * .2)},${F(Y(33))}Z" fill="${M("#6c7c98", fog)}"/>`;
      for (let i = -2; i <= 2; i++) s += line(`M${F(cx)},${F(Y(44.3))} Q${F(cx + i * R * .42)},${F(Y(41))} ${F(cx + i * R * .42)},${F(Y(33))}`, M("#c8d4d0", fog), 1.6);
      s += rect(cx - .9 * k, Y(48), 1.8 * k, 3.8 * k, M("#f4eee0", fog)) + ell(cx, Y(49), .9 * k, 1.1 * k, M("#e0b858", fog)); }
    /* transept, gable toward us */
    s += poly([[X(-52), Y(24)], [X(-42), Y(30.5)], [X(-32), Y(24)]], M("#f4eee0", fog));
    s += wall(-52, -32, 0, 24, "#f2ecde") + cornice(-52, -32, 24) + arcade(-51.5, -32.5, 15.5, 7, 3.2, win) + arcade(-51.5, -32.5, .4, 12, 4.8, M("#9c96ac", fog)) + cornice(-52, -32, 14);
    s += line(`M${F(X(-53))},${F(Y(23.8))} L${F(X(-42))},${F(Y(31))} L${F(X(-31))},${F(Y(23.8))}`, M("#fffaf0", fog), 1.2 * k) + ell(X(-42), Y(26.4), 1.3 * k, 1.3 * k, win);
    /* apse: a half drum with two galleries */
    { const cx = X(-6), R = 7.5 * k;
      s += rect(cx - R, Y(20), 2 * R, 20 * k, M("#f0e8da", fog)) + rect(cx - R, Y(20), 2 * R, 20 * k, "url(#plRound)") + stripes(cx - R, cx + R, 0, 20);
      [[.4, 9], [11, 7]].forEach(([b, h]) => { for (let i = 0; i < 6; i++) { const a = -1.25 + 2.5 * i / 5; s += arch(cx + Math.sin(a) * R, Y(b), 2.4 * k * Math.cos(a) + 1, h * k, M("#8a84a4", fog)); } s += rect(cx - R - 2, Y(b + h + 1.4), 2 * R + 4, .8 * k, M("#fffaf0", fog)); });
      s += `<path d="M${F(cx - R - 2)},${F(Y(20))} Q${F(cx)},${F(Y(29))} ${F(cx + R + 2)},${F(Y(20))}Z" fill="${M("#8e9ca8", fog)}"/>`; }
    if (NIGHT) s += rect(X(-101), Y(31), 102 * k, 31 * k, "url(#plUp)", `opacity=".25"`);
  }

  /* ---------- trees: stone pines and cypresses ---------- */
  const clump = (x, y, rx, ry, cols, n, fog) => { let g = "";
    for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()), px = x + Math.cos(a) * d * rx, py = y + Math.sin(a) * d * ry;
      const lit = -Math.cos(a) * d * .6 - Math.sin(a) * d + (r() - .5) * .5, c = cols[lit > .45 ? 2 : lit > -.25 ? 1 : 0];
      g += ell(px, py, 3 + r() * 5, 2 + r() * 3.4, T(c, fog)); }
    return g; };
  const pine = (x, z, h, fog) => { const k = K(z), y = BY(z), top = y - h * k; let g = ell(x + 3 * k, y, 6 * k, .7 * k, T("#4c6238", fog), `opacity=".5"`);
    g += `<path d="M${F(x - .7 * k)},${F(y)} Q${F(x + 1.4 * k)},${F(y - h * k * .4)} ${F(x - .2 * k)},${F(top + 4 * k)} l${F(.9 * k)},0 Q${F(x + 2.2 * k)},${F(y - h * k * .4)} ${F(x + .7 * k)},${F(y)}Z" fill="${T("#7a5844", fog)}"/>`;
    [-4, -1.5, 2, 4.5].forEach(d => g += line(`M${F(x + .4 * k)},${F(top + 6 * k)} Q${F(x + d * .5 * k)},${F(top + 4 * k)} ${F(x + d * k)},${F(top + 2.6 * k)}`, T("#6c4c3c", fog), Math.max(1, .35 * k)));
    g += `<g filter="url(#plLeaf)">` + clump(x, top + 2 * k, 7.5 * k, 2.6 * k, ["#2e4c34", "#4a6c3e", "#7c9450"], 190, fog) + `</g>`;
    return g; };
  const cypress = (x, z, h, fog) => { const k = K(z), y = BY(z), w = h * .11 * k; let g = ell(x + 2 * k, y, 3 * k, .5 * k, T("#4c6238", fog), `opacity=".5"`);
    g += `<g filter="url(#plLeaf)"><path d="M${F(x)},${F(y - h * k)} C${F(x + w * 1.3)},${F(y - h * k * .6)} ${F(x + w * 1.2)},${F(y - h * k * .12)} ${F(x)},${F(y - 1)} C${F(x - w * 1.2)},${F(y - h * k * .12)} ${F(x - w * 1.3)},${F(y - h * k * .6)} ${F(x)},${F(y - h * k)}Z" fill="${T("#2c4a38", fog)}"/>`;
    for (let i = 0; i < 46; i++) { const t = r(), ww = w * Math.sin(Math.min(1, t * .85 + .1) * 3.14); g += ell(x - ww * (.2 + r() * .7), y - (1 - t) * h * k * .92 - 2 * k, 2 + r() * 3, 5 + r() * 5, T(t < .5 ? "#6a8a4c" : "#52724a", fog)); }
    return g + `</g>`; };
  s += pine(1760, 340, 17, .1) + pine(1900, 300, 18, .06) + cypress(2030, 290, 17, .05) + cypress(2075, 292, 14, .05) + pine(2210, 330, 19, .1) + pine(2420, 270, 17, .03) + cypress(2520, 262, 16, .03);
  s += cypress(1620, 360, 15, .1) + cypress(1658, 362, 12, .1) + pine(150, 340, 16, .1) + cypress(560, 420, 13, .2);

  /* ---------- the crenellated city wall along the right ---------- */
  { const z = 262, k = K(z), y = BY(z), x0 = 1660, top = y - 7 * k;
    s += rect(x0, top, W - x0, 7 * k, T("#c69a76"));
    for (let x = x0; x < W; x += 3 * k) s += rect(x, top - 1.3 * k, 1.8 * k, 1.4 * k, T("#c69a76")) + rect(x, top - 1.3 * k, 1.8 * k, .35 * k, T("#e8c49c"));
    for (let i = 0; i < 420; i++) s += rect(x0 + r() * (W - x0), top + r() * 6.4 * k, 1.6 * k, .55 * k, T(r() < .5 ? "#a87e66" : "#dcb48c"), `opacity=".8"`);
    s += rect(x0, top, W - x0, .5 * k, T("#eccaa2")); }

  /* ---------- the tower, leaning about 4 degrees ---------- */
  const TZ = 272, tk = K(TZ), tx = SX(19, TZ), ty = BY(TZ);
  { const R = 7.8 * tk, Y = m => ty - m * tk, sag = m => R * (m - EYE) / TZ;
    let g = "";
    const drum = (m0, m1, rr, c) => { const d = `M${F(tx - rr)},${F(Y(m0))} V${F(Y(m1))} Q${F(tx)},${F(Y(m1) - 2 * sag(m1))} ${F(tx + rr)},${F(Y(m1))} V${F(Y(m0))} Q${F(tx)},${F(Y(m0) - 2 * sag(m0))} ${F(tx - rr)},${F(Y(m0))}Z`;
      return `<path d="${d}" fill="${M(c)}"/><path d="${d}" fill="url(#plRound)"/>`; };
    const ledge = (m, rr) => line(`M${F(tx - rr)},${F(Y(m))} Q${F(tx)},${F(Y(m) - 2 * sag(m))} ${F(tx + rr)},${F(Y(m))}`, M("#fffaee"), .9 * tk) + line(`M${F(tx - rr)},${F(Y(m) + .7 * tk)} Q${F(tx)},${F(Y(m) + .7 * tk - 2 * sag(m))} ${F(tx + rr)},${F(Y(m) + .7 * tk)}`, M("#807c9c"), .5 * tk, `opacity=".75"`);
    /* an open gallery: dark inner wall, then slim columns and round arches, closer together toward the edges */
    const gallery = (m0, m1, rr, n) => { let q = drum(m0, m1, rr * .88, NIGHT ? "#e8a860" : "#9a94ac"); const h = m1 - m0;
      for (let i = 0; i <= n; i++) { const a = -1.5708 + 3.1416 * i / n, x = tx + Math.sin(a) * rr, lift = sag(m0) * Math.cos(a);
        q += rect(x - .28 * tk, Y(m0 + h * .68) - lift, .56 * tk, h * .68 * tk, M(a < -.3 ? "#fffaea" : a < .6 ? "#eee6d8" : "#b8b0c0"));
        if (i < n) { const b = -1.5708 + 3.1416 * (i + 1) / n, x2 = tx + Math.sin(b) * rr, w = x2 - x, yy = Y(m0 + h * .66) - sag(m0) * Math.cos((a + b) / 2);
          q += line(`M${F(x)},${F(yy)} C${F(x)},${F(yy - w * .66)} ${F(x2)},${F(yy - w * .66)} ${F(x2)},${F(yy)}`, M(a < .3 ? "#fbf4e4" : "#c4bcc8"), .55 * tk); } }
      return q; };
    /* ground storey with blind arches */
    g += drum(0, 11, R, "#efe8da");
    for (let i = 0; i < 9; i++) { const a = -1.4 + 2.8 * i / 8, w = R * .3 * Math.cos(a) + 1;
      g += arch(tx + Math.sin(a) * R * .98, Y(.6) - sag(.6) * Math.cos(a), w, 8.6 * tk, M("#c4bcc0")) + arch(tx + Math.sin(a) * R * .98, Y(.6) - sag(.6) * Math.cos(a), w * .6, 7 * tk, M("#e0d8cc")) + ell(tx + Math.sin(a) * R * .98, Y(8) - sag(8) * Math.cos(a), w * .14, .55 * tk, M("#6c688c")); }
    g += arch(tx - R * .1, Y(0) - 2, 2.4 * tk, 4.4 * tk, NIGHT ? "#ffd088" : M("#57506c"));
    for (let j = 0; j < 6; j++) { const m = 11 + j * 6.1; g += gallery(m, m + 6.1, R, 15) + ledge(m, R * 1.05); }
    g += ledge(47.6, R * 1.07);
    /* belfry */
    g += drum(47.6, 55.5, R * .72, "#f2ebdc");
    for (let i = 0; i < 6; i++) { const a = -1.3 + 2.6 * i / 5, x = tx + Math.sin(a) * R * .7, w = R * .25 * Math.cos(a) + 1;
      g += arch(x, Y(49) - sag(49) * Math.cos(a), w, 5 * tk, NIGHT ? "#ffc478" : M("#585474")) + ell(x, Y(51.2) - sag(51) * Math.cos(a), w * .3, .8 * tk, M("#8a7048")); }
    g += ledge(55.5, R * .76) + ledge(56.6, R * .7);
    for (let i = -4; i <= 4; i++) g += rect(tx + i * R * .16 - 1, Y(58.2) - sag(58) * Math.cos(i * .33), 2, 1.5 * tk, M("#8c88a4"));
    g += line(`M${F(tx)},${F(Y(57))} V${F(Y(60.4))}`, M("#6c6c84"), 2) + poly([[tx, Y(60.4)], [tx + 2.4 * tk, Y(59.9)], [tx, Y(59.3)]], M("#b8403c"));
    s += ell(tx + 9 * tk, ty + 2, 15 * tk, 1.6 * tk, T("#46603a"), `opacity=".55"`);
    if (NIGHT) s += ell(tx + 14, ty - 26 * tk, 110, 250, "url(#plPool)", `opacity=".55"`);
    s += `<g transform="rotate(4 ${F(tx)} ${F(ty)})">` + g + `</g>`;
  }

  /* ---------- the lawn ---------- */
  const G = WY + EYE * FL / 385;
  let lawn = `<path d="M0,${F(G - 3)} Q640,${F(G - 6)} 1280,${F(G - 3)} T${W},${F(G - 2)} V${H} H0Z" fill="${T("#8ca24e")}"/>`;
  /* mown bands, narrowing with distance */
  for (let i = 0, z = 250; z > 45; i++, z *= .84) if (i % 2) lawn += rect(0, BY(z), W, BY(z * .84) - BY(z), T("#9cb058"), `opacity=".75"`);
  /* contact shadows under the monuments, sun low on the left */
  lawn += ell(SX(-44, 318), BY(318) + 4, 66 * K(318), 1.4 * K(318), T("#46603a"), `opacity=".3"`) + ell(SX(19, TZ) + 40, BY(TZ) + 3, 13 * K(TZ), 1.2 * K(TZ), T("#46603a"), `opacity=".35"`) + ell(400, BY(500) + 3, 22 * K(500), 2 * K(500), T("#46603a"), `opacity=".3"`);
  /* stone paths: one runs from the near left to the tower door, one along the cathedral */
  const quad = (a, fill) => poly(a.map(([x, z]) => [SX(x, z), BY(z)]), fill);
  lawn += quad([[-70, 250], [24, 258], [24, 232], [-62, 226]], T("#d8ccb4"));
  lawn += quad([[13, 262], [19, 262], [-3, 46], [-13, 46]], T("#dcd0b8"));
  for (let z = 250; z > 48; z *= .9) { const t = (z - 46) / 216; lawn += line(`M${F(SX(-13 + 26 * t, z))},${F(BY(z))} L${F(SX(-3 + 22 * t, z))},${F(BY(z))}`, T("#b4a890"), Math.max(.8, .2 * K(z))); }
  /* grass tufts and winter daisies, denser and larger toward the viewer */
  for (let i = 0; i < 1500; i++) { const z = 42 + Math.pow(r(), 1.6) * 220, x = (r() - .5) * z * 1.35, t = (z - 46) / 216;
    if (x > -14 + 26 * t && x < -2 + 22 * t) continue;
    const k = K(z), px = SX(x, z), py = BY(z), h = .28 * k;
    lawn += line(`M${F(px - h * .7)},${F(py - h * .7)} L${F(px)},${F(py)} L${F(px + h * .1)},${F(py - h)} M${F(px)},${F(py)} L${F(px + h * .8)},${F(py - h * .6)}`, T(r() < .5 ? "#6c8a3c" : "#b8c470"), Math.max(.7, .05 * k));
    if (r() < .06) lawn += ell(px, py - h, .07 * k, .05 * k, T("#fdfaf0")); }
  /* chain posts along the path edge */
  for (const side of [0, 1]) { let prev = null;
    for (let z = 250; z > 50; z *= .86) { const t = (z - 46) / 216, x = side ? -1.6 + 21.6 * t : -14.6 + 26.6 * t, k = K(z), p = [SX(x, z), BY(z) - 1.1 * k];
      lawn += rect(p[0] - .12 * k, p[1], .24 * k, 1.1 * k, T("#ece4d0")) + ell(p[0], p[1], .2 * k, .2 * k, T("#fdf8ea"));
      if (prev) lawn += line(`M${F(prev[0])},${F(prev[1] + 3)} Q${F((prev[0] + p[0]) / 2)},${F((prev[1] + p[1]) / 2 + .7 * k)} ${F(p[0])},${F(p[1] + 3)}`, T("#4c4c5c"), Math.max(.8, .05 * k));
      prev = p; } }
  /* lamp posts */
  [[-34, 200], [33, 205], [-30, 112], [31, 118]].forEach(([x, z]) => { const k = K(z), px = SX(x, z), py = BY(z), top = py - 5 * k;
    lawn += ell(px + 1.4 * k, py, 2 * k, .2 * k, T("#46603a"), `opacity=".5"`) + rect(px - .1 * k, top, .2 * k, 5 * k, T("#3c4050")) + rect(px - .3 * k, py - .5 * k, .6 * k, .5 * k, T("#3c4050"));
    if (NIGHT) lawn += ell(px, top, 3 * k, 3 * k, "url(#plPool)") + ell(px, py, 6 * k, 1 * k, "url(#plPool)");
    lawn += poly([[px - .45 * k, top - .9 * k], [px + .45 * k, top - .9 * k], [px + .3 * k, top], [px - .3 * k, top]], NIGHT ? "#ffe0a0" : T("#d8e4ec")) + poly([[px - .6 * k, top - .9 * k], [px, top - 1.4 * k], [px + .6 * k, top - .9 * k]], T("#3c4050")); });
  /* pigeons on the grass and path */
  for (let i = 0; i < 16; i++) { const z = 92 + r() * 70, x = -12 + r() * 30, k = K(z), px = SX(x, z), py = BY(z), f = r() < .5 ? -1 : 1;
    lawn += ell(px, py - .22 * k, .3 * k, .18 * k, T("#7c8298")) + ell(px + f * .26 * k, py - .42 * k, .11 * k, .11 * k, T("#565c78")) + ell(px - f * .34 * k, py - .2 * k, .18 * k, .07 * k, T("#4c5066")); }
  s += lawn;

  const grain = rect(0, 0, W, H, "#888", `filter="url(#plPaper)" opacity=".1" style="mix-blend-mode:multiply"`);
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs}${x}</svg>`;
  if (opts.part === "sky") return wrap(sky);
  if (opts.part === "clouds") return wrap(clouds);
  if (opts.part === "land") return wrap(s + grain);
  return wrap(sky + clouds + s + grain);
}
