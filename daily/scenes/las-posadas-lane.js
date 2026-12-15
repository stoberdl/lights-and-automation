/* Las Posadas, a northern New Mexico lane: adobe walls and houses with vigas, blue doors and
   ristras, rows of farolitos (paper-bag lanterns) on the walls and along the path, papel picado
   and a star piñata strung across the lane, and a twin-towered adobe mission church at the
   end under the snowy Sangre de Cristo range. No people; drawn dry.
   One camera: eye 3 m, horizon y 430, f 2000. A world point (x, y, z) lands at
   screen x = 1280 + x*f/z, y = 430 + (3 - y)*f/z, so the walls, houses and farolitos converge
   on one vanishing point and sizes follow distance.
   opts.time === "night": every farolito glows, windows and the church door are lit, stars, a
   crescent moon. Same shape as reference/autumn-valley.js; needs rng() and mix().
   opts.part = "sky" | "clouds" | "land". */
function lasPosadasLaneArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const r = rng(opts.seed || 1216);
  const W = 2560, H = 720, WY = 430, FL = 2000, EYE = 3, F = v => (+v).toFixed(1);
  const HZ = NIGHT ? "#34407a" : "#ecdcc4";
  const T = (c, fog = 0) => { const a = mix(c, HZ, fog); return NIGHT ? mix(a, "#101640", .62) : a; };
  /* a surface lit by farolito glow at night keeps some warmth */
  const TW = (c, fog = 0, glow = .3) => { const a = mix(c, HZ, fog); return NIGHT ? mix(mix(a, "#101640", .5), "#ff9c44", glow) : a; };
  const K = z => FL / z, SX = (x, z) => 1280 + x * FL / z, SY = (y, z) => WY + (EYE - y) * FL / z;
  const P3 = (x, y, z) => [SX(x, z), SY(y, z)];
  const P = a => a.map(p => F(p[0]) + "," + F(p[1])).join(" ");
  const poly = (a, fill, extra = "") => `<polygon points="${P(a)}" fill="${fill}" ${extra}/>`;
  const rect = (x, y, w, h, fill, extra = "") => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" fill="${fill}" ${extra}/>`;
  const ell = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(rx)}" ry="${F(ry)}" fill="${fill}" ${extra}/>`;
  const line = (d, c, w, extra = "") => `<path d="${d}" stroke="${c}" stroke-width="${F(w)}" fill="none" ${extra}/>`;
  const arch = (x, y, w, h, fill) => `<path d="M${F(x - w / 2)},${F(y)} v${F(-(h - w / 2))} a${F(w / 2)},${F(w / 2)} 0 0 1 ${F(w)},0 v${F(h - w / 2)}z" fill="${fill}"/>`;
  /* quads in the world: a plane at constant x (side face), constant z (face toward us), constant y (top) */
  const qx = (x, z0, z1, y0, y1) => [P3(x, y0, z0), P3(x, y1, z0), P3(x, y1, z1), P3(x, y0, z1)];
  const qz = (z, x0, x1, y0, y1) => [P3(x0, y0, z), P3(x0, y1, z), P3(x1, y1, z), P3(x1, y0, z)];
  const qy = (y, x0, x1, z0, z1) => [P3(x0, y, z0), P3(x1, y, z0), P3(x1, y, z1), P3(x0, y, z1)];
  const fogZ = z => Math.min(.62, z / 800);

  const defs = `<defs id="lpDefs">
    <linearGradient id="lpSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${NIGHT
      ? `<stop offset="0" stop-color="#070b28"/><stop offset=".55" stop-color="#14205a"/><stop offset=".9" stop-color="#34447e"/><stop offset="1" stop-color="#5c5a86"/>`
      : `<stop offset="0" stop-color="#3b78c2"/><stop offset=".5" stop-color="#7fb0e0"/><stop offset=".85" stop-color="#cfe2ee"/><stop offset="1" stop-color="#f6e4cc"/>`}</linearGradient>
    <radialGradient id="lpSun" cx="${NIGHT ? 1060 : 140}" cy="${NIGHT ? 130 : 250}" r="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${NIGHT ? "#b8c8ff" : "#fff0c8"}" stop-opacity="${NIGHT ? .28 : .8}"/><stop offset=".4" stop-color="${NIGHT ? "#8898e0" : "#ffe8b8"}" stop-opacity=".12"/><stop offset="1" stop-color="#ffe0b0" stop-opacity="0"/></radialGradient>
    <radialGradient id="lpGlow"><stop offset="0" stop-color="#ffd890" stop-opacity=".95"/><stop offset=".25" stop-color="#ffb850" stop-opacity=".5"/><stop offset="1" stop-color="#ff9030" stop-opacity="0"/></radialGradient>
    <linearGradient id="lpHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset="1" stop-color="${HZ}" stop-opacity=".7"/></linearGradient>
    <filter id="lpCloud" x="-20%" y="-50%" width="140%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".012 .028" numOctaves="3" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.5"/></filter>
    <filter id="lpLeaf" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="14" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="lpStucco" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".05 .09" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="lpPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .44  0 0 0 0 .4  0 0 0 .6 0"/></filter>
  </defs>`;

  /* ---------- sky ---------- */
  let sky = rect(0, 0, W, H, "url(#lpSky)") + rect(0, 0, W, H, "url(#lpSun)");
  if (NIGHT) {
    for (let i = 0; i < 520; i++) sky += `<circle cx="${F(r() * W)}" cy="${F(Math.pow(r(), 1.25) * 400)}" r="${F(.5 + Math.pow(r(), 3) * 1.9)}" fill="#fff" opacity="${F(.3 + r() * .65)}"/>`;
    sky += `<circle cx="1060" cy="130" r="64" fill="#c8d4ff" opacity=".1"/><path d="M1060,100 a30,30 0 0 1 0,60 a10,30 0 0 0 0,-60z" fill="#fff6dc"/>`;
  }

  /* ---------- clouds ---------- */
  const cloud = (x, y, w, cls) => { let c = `<g class="${cls}"><g filter="url(#lpCloud)">`;
    const lobes = []; for (let k = 0; k < 12; k++) { const t = k / 11, R = w * (.06 + r() * .06) * (1 - Math.abs(t - .5)); lobes.push([x + (t - .5) * w, y - R * .5 + r() * 6, R]); }
    lobes.forEach(([a, b, R]) => c += ell(a, b + R * .28, R * 1.15, R * .6, NIGHT ? "#1c2450" : "#bccbe2"));
    lobes.forEach(([a, b, R]) => c += ell(a - R * .08, b, R, R * .58, NIGHT ? "#38447a" : "#f4f0ea"));
    lobes.forEach(([a, b, R]) => c += ell(a - R * .28, b - R * .2, R * .56, R * .32, NIGHT ? "#56629a" : "#fffaf2"));
    return c + `</g></g>`; };
  const clouds = `<g opacity="${NIGHT ? .55 : .9}">` + cloud(440, 170, 300, "drift1") + cloud(1180, 90, 220, "drift2") + cloud(2100, 300, 380, "drift3") + cloud(1800, 130, 160, "drift1") + `</g>`;

  /* ---------- the Sangre de Cristo range: snow to a ragged line over blue-violet rock ---------- */
  let s = "";
  const range = (seed, base, amp, rock, lit, shade, snow, fog, snowK) => { const q = rng(seed), pts = [];
    for (let x = -60; x <= W + 120; x += 14 + q() * 26) {
      const env = .3 + .7 * Math.abs(Math.sin(x / W * 4.1 + seed)) * (.6 + .4 * Math.sin(x / 190 + seed * 2));
      pts.push([x, base - amp * env * (.5 + q() * .5)]); }
    let g = poly([[-60, WY + 30], ...pts, [W + 120, WY + 30]], T(rock, fog));
    const line2 = pts.map(p => [p[0], p[1] + (base - p[1]) * snowK * (.25 + r() * .5) + 6 + r() * 10]);
    g += poly([...pts, ...line2.slice().reverse()], T(snow, fog));
    for (let i = 1; i < pts.length - 1; i++) { const p = pts[i]; if (p[1] > pts[i - 1][1] || p[1] > pts[i + 1][1]) continue;
      g += poly([p, pts[i + 1], [p[0] + 70 + q() * 50, WY + 30], [p[0] + 8, WY + 30]], T(shade, fog), `opacity=".5"`);
      g += poly([p, pts[i - 1], [p[0] - 90 - q() * 40, WY + 30], [p[0] - 30, WY + 30]], T(lit, fog), `opacity=".5"`);
      g += poly([p, pts[i + 1], [p[0] + 30, p[1] + 50 + q() * 40], [p[0] + 4, p[1] + 36]], T("#9aa8cc", fog), `opacity=".5"`); }
    return g; };
  s += range(5, WY - 6, 190, "#8a92b4", "#a4acc8", "#6e7aa4", "#f4f2f2", .38, .8);
  s += rect(0, WY - 50, W, 56, "url(#lpHaze)");
  s += range(11, WY + 6, 96, "#7c7a8c", "#9a92a0", "#5e6482", "#f0eeee", .24, .45);

  /* ---------- foothills dotted with piñon and juniper ---------- */
  s += poly([[-20, WY + 6], [300, WY - 22], [700, WY - 12], [1000, WY - 26], [1500, WY - 14], [1900, WY - 30], [2300, WY - 16], [W + 20, WY - 24], [W + 20, WY + 8]], T("#a88866", .3));
  for (let i = 0; i < 700; i++) { const x = r() * W, y = WY - 4 - r() * 16, rr = 3 + r() * 5;
    s += ell(x, y, rr, rr * .85, T(["#4e5c3e", "#5c6a44", "#42503a"][i % 3], .32)) + ell(x - rr * .3, y - rr * .3, rr * .5, rr * .4, T("#8c9a62", .32)); }
  s += rect(0, WY, W, H - WY, T("#d6c8b2", .16));
  s += rect(0, WY, W, 24, "url(#lpHaze)", `opacity=".5"`);
  /* far adobe houses */
  for (let i = 0; i < 90; i++) { const z = 260 + r() * 260, x = (r() - .5) * 2 * z * 1.35, k = K(z), bw = (6 + r() * 8) * k, bh = (2.8 + r() * 2) * k, px = SX(x, z), py = SY(0, z);
    if (Math.abs(x) < 20) continue;
    s += rect(px, py - bh, bw, bh, T(["#d2a880", "#c89c76", "#dcb890"][i % 3], .4)) + rect(px + bw * .7, py - bh, bw * .3, bh, T("#9c7c68", .4)) + rect(px - 1, py - bh - .3 * k, bw + 2, .4 * k, T("#e4c8a2", .4));
    if (NIGHT && r() < .3) s += rect(px + bw * .25, py - bh * .6, .7 * k, .8 * k, "#ffcc78"); }

  /* ---------- the church at the end of the lane: twin towers, stepped parapet, cross ---------- */
  { const z = 150, k = K(z), cx = SX(7, z), yb = SY(0, z), fog = .14, Cu = (u, m) => [cx + u * k, yb - m * k];
    const adobe = T("#d8b78e", fog), adobeS = T("#a98a68", fog), roof = T("#8a98aa", fog), dark = NIGHT ? "#ffcc78" : T("#4a3a34", fog);
    const R = (u0, u1, m0, m1, c) => rect(cx + u0 * k, yb - m1 * k, (u1 - u0) * k, (m1 - m0) * k, c);
    /* nave wall behind and the facade */
    s += R(-11, 11, 0, 7.2, adobe) + R(5, 11, 0, 7.2, adobeS) + R(-11, 11, 7.2, 7.8, T("#e6cca4", fog));
    s += poly([Cu(-5.5, 7.8), Cu(-5.5, 9.6), Cu(-3.4, 9.6), Cu(-3.4, 10.8), Cu(-1.2, 10.8), Cu(-1.2, 12), Cu(1.2, 12), Cu(1.2, 10.8), Cu(3.4, 10.8), Cu(3.4, 9.6), Cu(5.5, 9.6), Cu(5.5, 7.8)], adobe);
    s += rect(cx - .16 * k, yb - 15 * k, .32 * k, 3.4 * k, T("#e8dcc0", fog)) + rect(cx - 1 * k, yb - 14 * k, 2 * k, .32 * k, T("#e8dcc0", fog));
    /* towers */
    [-1, 1].forEach(sd => { const u0 = sd < 0 ? -9.6 : 5.6, u1 = u0 + 4;
      s += R(u0, u1, 0, 12.4, sd < 0 ? adobe : adobeS) + R(u0 - .3, u1 + .3, 11.6, 12.6, T("#e6cca4", fog));
      s += poly([Cu(u0 - .3, 12.6), Cu(u1 + .3, 12.6), Cu((u0 + u1) / 2, 16.6)], roof) + poly([Cu(u0 - .3, 12.6), Cu((u0 + u1) / 2, 12.6), Cu((u0 + u1) / 2, 16.6)], T("#a6b2c0", fog), `opacity=".7"`);
      s += rect(cx + (u0 + u1) / 2 * k - .12 * k, yb - 18.2 * k, .24 * k, 1.8 * k, T("#d8d0b8", fog)) + rect(cx + (u0 + u1) / 2 * k - .6 * k, yb - 17.6 * k, 1.2 * k, .22 * k, T("#d8d0b8", fog));
      s += arch(cx + (u0 + u1) / 2 * k, yb - 8.6 * k, 1.6 * k, 3 * k, dark) + arch(cx + (u0 + u1) / 2 * k, yb - 3.6 * k, 1 * k, 2 * k, dark); });
    /* facade door, round window, vigas */
    s += arch(cx, yb, 2.8 * k, 4.6 * k, NIGHT ? "#ffc474" : T("#6a4a38", fog)) + ell(cx, yb - 7.6 * k, .9 * k, .9 * k, NIGHT ? "#ffcc78" : T("#4a5870", fog));
    for (let u = -4.8; u < 5; u += 1.2) s += ell(cx + u * k, yb - 6.8 * k, .22 * k, .22 * k, T("#7a5a40", fog));
    if (NIGHT) s += ell(cx, yb - 5 * k, 14 * k, 8 * k, "url(#lpGlow)", `opacity=".28"`);
    /* low yard wall and its gate */
    s += R(-14, 16, 0, 1.3, T("#d0aa82", fog)) + R(-14, 16, 1.3, 1.5, T("#e6cca4", fog)) + R(7, 16, 0, 1.3, T("#a88868", fog), `opacity=".5"`);
  }
  /* piñon and juniper clumps beside the church */
  const clump = (x, y, rx, ry, cols, n, fog) => { let g = "";
    for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()), px = x + Math.cos(a) * d * rx, py = y + Math.sin(a) * d * ry;
      const lit = -Math.cos(a) * d * .6 - Math.sin(a) * d + (r() - .5) * .5, c = cols[lit > .45 ? 2 : lit > -.25 ? 1 : 0];
      g += ell(px, py, 2.4 + r() * 4, 1.8 + r() * 3, T(c, fog)); }
    return g; };
  const pinon = (x, z, h, fog) => { const k = K(z), y = SY(0, z), top = y - h * k; let g = ell(x + 2 * k, y, 3.4 * k, .5 * k, T("#6e6a58", fog), `opacity=".4"`);
    g += `<path d="M${F(x - .3 * k)},${F(y)} Q${F(x + .3 * k)},${F(y - h * k * .5)} ${F(x - .1 * k)},${F(top + h * k * .3)} l${F(.4 * k)},0 Q${F(x + .9 * k)},${F(y - h * k * .5)} ${F(x + .3 * k)},${F(y)}Z" fill="${T("#6a4c3c", fog)}"/>`;
    g += `<g filter="url(#lpLeaf)">` + clump(x, top + h * k * .22, h * k * .5, h * k * .26, ["#2e4634", "#48613c", "#7a9250"], 150 + Math.floor(h * 10), fog) + `</g>`;
    return g; };
  s += pinon(SX(-26, 170), 170, 5, .16) + pinon(SX(-34, 190), 190, 6, .18) + pinon(SX(22, 165), 165, 5, .16) + pinon(SX(34, 200), 200, 6.5, .2) + pinon(SX(-18, 130), 130, 4.4, .12) + pinon(SX(30, 120), 120, 4.6, .1);

  /* ---------- ground: snow-dusted earth, the packed path between the walls ---------- */
  s += poly([P3(-4.5, 0, 6), P3(-4.5, 0, 700), P3(4.5, 0, 700), P3(4.5, 0, 6)], T("#c49e76", .06));
  /* ruts and wind-blown dusts of snow on the path and the verges */
  for (const sd of [-1.2, 1.3]) s += poly([P3(sd - .35, 0, 6), P3(sd - .35, 0, 400), P3(sd + .35, 0, 400), P3(sd + .35, 0, 6)], T("#a68058", .1), `opacity=".55"`);
  for (let i = 0; i < 260; i++) { const z = 7 + Math.pow(r(), 1.8) * 300, x = (r() < .75 ? (r() - .5) * 8.6 : (r() < .5 ? -1 : 1) * (4.7 + r() * 30)), k = K(z), w = (.4 + r() * 1.6) * k;
    s += ell(SX(x, z), SY(0, z) - .02 * k, w, Math.max(.8, w * .1), T("#f0f0ee", fogZ(z)), `opacity="${F(.5 + r() * .4)}"`); }
  for (let i = 0; i < 900; i++) { const z = 7 + Math.pow(r(), 1.6) * 260, x = (r() - .5) * 8.8, k = K(z);
    s += ell(SX(x, z), SY(0, z), Math.max(.8, .09 * k * (.5 + r())), Math.max(.5, .04 * k), T(r() < .5 ? "#9a7650" : "#d8c09c", fogZ(z)), `opacity=".8"`); }

  /* ---------- adobe houses behind the walls: vigas, blue doors, ristras, lit windows ---------- */
  const house = (sd, zA, zB, xin, depth, H0, wall) => {
    const xo = sd * (Math.abs(xin) + depth), xi = xin, fog = fogZ(zA), g = [];
    const lit = sd < 0 ? T(wall, fog) : T(mix(wall, "#6a4a58", .3), fog), end = T(mix(wall, "#8a6070", .15), fog);
    let o = "";
    /* near end face (toward the viewer) and the lane-facing front */
    o += poly(qz(zA, Math.min(xo, xi), Math.max(xo, xi), 0, H0), end);
    o += `<g filter="url(#lpStucco)">` + poly(qx(xi, zA, zB, 0, H0), lit) + `</g>`;
    /* soft stucco mottling on the front */
    for (let i = 0; i < 14; i++) { const z0 = zA + r() * (zB - zA) * .8, z1 = z0 + (zB - zA) * (.1 + r() * .15), m0 = r() * H0 * .6;
      o += poly(qx(xi, z0, Math.min(z1, zB), m0, m0 + H0 * (.15 + r() * .3)), r() < .5 ? T("#f0d8b0", fog) : T("#9c7c66", fog), `opacity=".22"`); }
    /* roof edge: parapet cap, with canales */
    o += poly(qy(H0 + .25, Math.min(xo, xi), Math.max(xo, xi), zA, zB), T("#e6cca4", fog)) + poly(qx(xi, zA, zB, H0, H0 + .25), T("#ead2aa", fog));
    o += poly(qy(H0 + .25, xi - sd * .25, xi, zA, zB), T("#f2e8dc", fog), `opacity=".7"`);
    /* vigas: the round beam ends under the roof */
    /* door and windows on the lane face: blue frames, lit at night */
    const doorZ = zA + (zB - zA) * .38, dz = 1.6, kD = K(doorZ);
    o += poly(qx(xi + sd * -.02, doorZ, doorZ + dz, 0, 2.15), NIGHT ? "#ffc070" : T("#2f78a8", fog)) + poly(qx(xi + sd * -.02, doorZ + .25, doorZ + dz - .25, .1, 1.95), NIGHT ? "#ffd890" : T("#3f92c4", fog));
    o += poly(qx(xi, doorZ - .2, doorZ + dz + .2, 2.15, 2.4), T("#7a5636", fog));
    for (let z = zA + 2.4; z < zB - 2; z += 4.2) { if (Math.abs(z - doorZ) < 2.6) continue;
      o += poly(qx(xi, z, z + 1.2, 1.1, 2.0), T("#3a86b8", fog)) + poly(qx(xi, z + .12, z + 1.08, 1.2, 1.9), NIGHT ? "#ffcc78" : T("#506a88", fog));
      o += poly(qx(xi, z + .6 - .05, z + .6 + .05, 1.2, 1.9), T("#3a86b8", fog)); }
    /* ristra: a string of red chiles beside the door */
    const rz = doorZ + dz + .35;
    for (let m = 3.1; m > 1.0; m -= .16) { const p = P3(xi, m, rz), kk = K(rz); o += ell(p[0], p[1], .09 * kk, .16 * kk, T(m > 2 ? "#b02a20" : "#c4382a", fog)); }
    /* a wreath of dried chile on the door lintel */
    const wp = P3(xi, 1.2, doorZ + dz * .5), kw = K(doorZ + dz * .5);
    o += ell(wp[0], wp[1], .3 * kw * .5, .3 * kw, "none", `stroke="${T("#3c6a3c", fog)}" stroke-width="${F(Math.max(1, .07 * kw))}"`);
    /* the end face: a window and a few vigas */
    const ew = Math.abs(xo - xi), ex = xi + sd * ew * .5;
    o += poly(qz(zA, ex - .6, ex + .6, 1.1, 2.0), T("#3a86b8", fog)) + poly(qz(zA, ex - .5, ex + .5, 1.2, 1.9), NIGHT ? "#ffcc78" : T("#506a88", fog));
    for (let u = -ew * .45; u <= ew * .45; u += 1.1) { const p = P3(ex + u, H0 - .35, zA), kk = K(zA); o += ell(p[0], p[1], .11 * kk, .11 * kk, T("#7a5636", fog)); }
    /* snow on the parapet, a few drifts */
    for (let i = 0; i < 5; i++) { const z0 = zA + r() * (zB - zA - 2), p = P3(xi - sd * .1, H0 + .27, z0), kk = K(z0); o += ell(p[0], p[1], (.5 + r() * 1.4) * kk * .5, .06 * kk, T("#f4f4f4", fog)); }
    if (NIGHT) { const p = P3(xi, 1.2, doorZ + dz * .5); o += ell(p[0], p[1] + 20, 3.4 * kD, 1.6 * kD, "url(#lpGlow)", `opacity=".4"`); }
    return o; };
  const houses = [[-1, 26, 46, -5.7, 9, 3.6, "#dcb78a"], [1, 30, 42, 5.8, 8, 3.2, "#d0a67e"], [-1, 56, 82, -5.6, 10, 3.9, "#e0c094"], [1, 56, 96, 5.7, 11, 3.5, "#d6b088"],
    [-1, 84, 130, -5.6, 12, 3.4, "#d2ac84"], [1, 100, 150, 5.6, 10, 3.2, "#dcb88e"]];
  houses.sort((a, b) => b[1] - a[1]).forEach(h => s += house(...h));

  /* ---------- the low walls (with gates where the doors are) ---------- */
  const wallSeg = (sd, z0, z1) => { const fog = fogZ(z0), xin = sd * 4.5, xout = sd * 5.05; let o = "";
    o += poly(qx(xin, z0, z1, 0, 1.25), sd < 0 ? T("#d9b88e", fog) : T("#a98a72", fog));
    for (let z = z0; z < z1; z += 2.4) { const zz = Math.min(z + 2.4, z1); o += poly(qx(xin, z, zz, 0, 1.25), r() < .5 ? T("#e8cca4", fog) : T("#98765c", fog), `opacity=".16"`); }
    o += poly(qy(1.25, Math.min(xin, xout), Math.max(xin, xout), z0, z1), T("#ecd6b0", fog)) + poly(qx(xin, z0, z1, 1.25, 1.42), T("#e6c9a0", fog));
    o += poly(qy(1.42, Math.min(xin, xout), Math.max(xin, xout), z0, z1), T("#f0e0c0", fog));
    for (let z = z0 + .5; z < z1; z += 3.2 + r() * 2) { const p = P3(xin, 1.43, z), kk = K(z); o += ell(p[0], p[1], (.4 + r() * .6) * kk, .05 * kk, T("#f4f4f4", fog), `opacity=".85"`); }
    return o; };
  const gaps = { "-1": [[31, 38], [63, 70], [99, 106]], "1": [[32, 39], [69, 76], [116, 124]] };
  for (const sd of [-1, 1]) { let z = 200; const g = gaps[sd].slice().sort((a, b) => b[0] - a[0]); let walls = "";
    const spans = []; let lo = 6; g.slice().sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { spans.push([lo, a]); lo = b; }); spans.push([lo, 200]);
    spans.sort((a, b) => b[0] - a[0]).forEach(([a, b]) => walls += wallSeg(sd, a, b));
    s += walls; }

  /* ---------- papel picado and a star piñata strung across the lane ---------- */
  const flagCols = ["#e0386a", "#f0a020", "#2f9ad0", "#58b04c", "#ffd23c", "#b05ad0", "#f0642a"];
  const strung = (zz, hPost, sag, n, ppost) => { const k = K(zz), fog = fogZ(zz), yTop = SY(hPost, zz), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = -4.5 + 9 * t, y = hPost - sag * 4 * t * (1 - t); pts.push([SX(x, zz), SY(y, zz), t]); }
    let o = "";
    if (ppost) [-4.5, 4.5].forEach(x => { o += rect(SX(x, zz) - .1 * k, SY(hPost, zz), .2 * k, hPost * k, T("#6a4a30", fog)); });
    o += line("M" + pts.map(p => F(p[0]) + "," + F(p[1])).join(" L"), T("#5a4a3a", fog), Math.max(1, .03 * k));
    for (let i = 1; i < n; i++) { const p = pts[i], q = pts[i + 1] || p, fw = Math.abs(q[0] - pts[i - 1][0]) / 2 * .8, fh = .45 * k * (.8 + .4 * Math.sin(i * 1.7)), c = flagCols[i % flagCols.length];
      o += `<path d="M${F(p[0] - fw / 2)},${F(p[1])} h${F(fw)} v${F(fh)} l${F(-fw / 6)},${F(-fh * .14)} l${F(-fw / 6)},${F(fh * .14)} l${F(-fw / 6)},${F(-fh * .14)} l${F(-fw / 6)},${F(fh * .14)} l${F(-fw / 6)},${F(-fh * .14)} l${F(-fw / 6)},${F(fh * .14)}z" fill="${NIGHT ? mix(c, "#ffb860", .25) : T(c, fog)}"/>`;
      o += ell(p[0], p[1] + fh * .4, fw * .12, fh * .12, NIGHT ? "#3a2a58" : T("#fff6e8", fog), `opacity=".7"`); }
    return o; };
  s += strung(70, 3.6, .5, 26, true);
  { const zz = 34, k = K(zz), cx = SX(0, zz), cy = SY(2.45, zz), R0 = .52 * k, top = SY(3.35, zz);
    s += strung(zz, 3.9, .55, 28, true);
    s += line(`M${F(cx)},${F(SY(3.9 - .55, zz))} L${F(cx)},${F(cy - R0 * .9)}`, T("#5a4a3a"), Math.max(1, .03 * k));
    /* seven-point star piñata: cone points in alternating colours, a round centre, paper tassels */
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 7, b0 = a - .3, b1 = a + .3, c = flagCols[i % flagCols.length];
      s += poly([[cx + Math.cos(b0) * R0 * .45, cy + Math.sin(b0) * R0 * .45], [cx + Math.cos(a) * R0 * 1.6, cy + Math.sin(a) * R0 * 1.6], [cx + Math.cos(b1) * R0 * .45, cy + Math.sin(b1) * R0 * .45]], NIGHT ? mix(c, "#ffb860", .3) : T(c));
      s += poly([[cx + Math.cos(a) * R0 * .45, cy + Math.sin(a) * R0 * .45], [cx + Math.cos(a) * R0 * 1.6, cy + Math.sin(a) * R0 * 1.6], [cx + Math.cos(b1) * R0 * .45, cy + Math.sin(b1) * R0 * .45]], "#000", `opacity=".14"`);
      for (let t = 0; t < 4; t++) s += line(`M${F(cx + Math.cos(a) * R0 * (.7 + t * .22))},${F(cy + Math.sin(a) * R0 * (.7 + t * .22))} l${F(Math.cos(a + 1.57) * 3)},${F(Math.sin(a + 1.57) * 3)}`, "#fff6e0", 1, `opacity=".6"`); }
    s += ell(cx, cy, R0 * .62, R0 * .62, NIGHT ? "#ffcf80" : T("#f6d070")) + ell(cx - R0 * .15, cy - R0 * .15, R0 * .22, R0 * .2, "#fff8e0", `opacity=".7"`);
    if (NIGHT) s += ell(cx, cy, R0 * 3.2, R0 * 3, "url(#lpGlow)", `opacity=".3"`); }

  /* ---------- farolitos: paper-bag lanterns on the wall caps and along the path, nearest last ---------- */
  const faro = [];
  for (const sd of [-1, 1]) {
    for (let z = 7 + (sd < 0 ? 0 : .5); z < 190; z += 1.05 + z * .004) {
      if (gaps[sd].some(([a, b]) => z > a && z < b)) continue;
      faro.push([sd * 4.78, 1.44, z, .3, .34]); }
    for (let z = 8; z < 140; z += 1.6 + z * .006) faro.push([sd * 3.55, 0, z, .3, .34]);
    /* church-yard row */
  }
  for (let u = -12; u <= 14; u += 1.3) faro.push([7 + u, 1.5, 150, .3, .34]);
  faro.sort((a, b) => b[2] - a[2]).forEach(([x, y, z, bw, bh]) => { const k = K(z), px = SX(x, z), py = SY(y, z), fog = fogZ(z) * .6;
    if (NIGHT) s += ell(px, py - bh * k * .5, .75 * k, .65 * k, "url(#lpGlow)", `opacity=".5"`);
    s += poly([[px - bw * k * .5, py], [px - bw * k * .42, py - bh * k], [px + bw * k * .42, py - bh * k], [px + bw * k * .5, py]], NIGHT ? "#ffcb78" : T("#cfa76e", fog));
    if (!NIGHT) s += poly([[px + bw * k * .12, py], [px + bw * k * .12, py - bh * k], [px + bw * k * .42, py - bh * k], [px + bw * k * .5, py]], T("#a98458", fog), `opacity=".7"`);
    s += rect(px - bw * k * .42, py - bh * k - .03 * k, bw * k * .84, Math.max(1, .05 * k), NIGHT ? "#ffe8b0" : T("#e4cc9c", fog));
    if (NIGHT) s += ell(px, py - bh * k * .7, bw * k * .22, bh * k * .26, "#fff4cc");
    else s += ell(px, py - bh * k * .72, bw * k * .18, bh * k * .14, T("#fff0b8", fog), `opacity=".85"`); });

  /* snow-dusted piñon in the near corners, framing the lane */
  /* grass tufts and chamisa on the verges */
  for (let i = 0; i < 520; i++) { const z = 8 + Math.pow(r(), 1.5) * 120, sd = r() < .5 ? -1 : 1, x = sd * (5.2 + r() * 14), k = K(z), px = SX(x, z), py = SY(0, z), h = .4 * k * (.5 + r());
    s += line(`M${F(px - h * .5)},${F(py - h)} L${F(px)},${F(py)} L${F(px + h * .2)},${F(py - h * 1.1)} M${F(px)},${F(py)} L${F(px + h * .6)},${F(py - h * .8)}`, T(r() < .5 ? "#a49058" : "#c8b680", fogZ(z)), Math.max(.8, .04 * k)); }
  if (NIGHT) s += rect(0, WY, W, H - WY, "url(#lpHaze)", `opacity=".0"`);

  const grain = rect(0, 0, W, H, "#888", `filter="url(#lpPaper)" opacity=".1" style="mix-blend-mode:multiply"`);
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs}${x}</svg>`;
  if (opts.part === "sky") return wrap(sky);
  if (opts.part === "clouds") return wrap(clouds);
  if (opts.part === "land") return wrap(s + grain);
  return wrap(sky + clouds + s + grain);
}
