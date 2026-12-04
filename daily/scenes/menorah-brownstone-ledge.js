/* Menorah Brownstone Ledge: the Dec 4, 2026 first-night-of-Hanukkah scene, and a Christmas-season
   pool scene (the season's Hanukkah take). A close-up: a brass hanukkiah with eight half-round arms
   and a raised shamash stands on the broad brownstone ledge of a fifth-floor bay window, with two
   dreidels and a scatter of foil-wrapped gelt beside it. Past the ledge, the snowy roofs of a
   rowhouse city step away in rows (cornices, chimneys, water tanks, top-floor windows), a hazy
   skyline rises behind, and a snow-laden plane-tree limb with seed balls reaches in from the right.
   opts.time === "night": candles lit (shamash plus opts.candles, default 8, placed from the right
   as on the real nights), warm candlelight on the brass, the dreidels and the snow, lit windows
   (a few with tiny menorahs of their own), the skyline lit, city glow on the horizon, no moon.
   opts.candles (0-8): how many Hanukkah candles stand in the menorah, day and night (default 8).
   opts.snow: false draws a bare November-dry city (tar roofs, bare stone ledge, bare limb).
   Roofs and skyline are placed in metres with world3d() (eye 18 m over the street); the ledge things
   are drawn in pixels at their projected size by the same camera (eye 13 cm above the ledge).
   Needs rng(), mix(), world3d(), noise2() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                                         */
function menorahBrownstoneLedgeArt(opts = {}) {
  const NIGHT = opts.time === "night", SNOW = opts.snow !== false;
  const NC = Math.max(0, Math.min(8, Math.round(opts.candles ?? 8)));
  const seed = opts.seed || 1204;
  const r = rng(seed), rs = rng(seed + 5), rb = rng(seed + 11), rg = rng(seed + 23), rc = rng(seed + 37), rt = rng(seed + 41), rk = rng(seed + 59);
  const W = 2560, H = 720, F = v => (+v).toFixed(1), WY = 410, FL = 1900, EYE = 18;
  const T = c => NIGHT ? mix(mix(c, "#6c78a8", .42), "#0a1030", .6) : c;
  /* near things at night are lit by the candles: warm and dim, not blue */
  const tc = c => NIGHT ? mix(mix(c, "#c27a3a", .26), "#180c14", .46) : c;
  const HZ = NIGHT ? "#3a2e4e" : "#ecd6c4", LAMP = "#ffc672", SHADE = NIGHT ? "#04081a" : "#6a6a9a", RIM = NIGHT ? "#a8b4e0" : "#fff0d8";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .8 + rr() * .35; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#03061c"/><stop offset=".45" stop-color="#0c1640"/><stop offset=".8" stop-color="#26284e"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#6c90c2"/><stop offset=".42" stop-color="#a6bfdc"/><stop offset=".8" stop-color="#ead6cc"/><stop offset="1" stop-color="#f6cfa6"/>`;
  const LX = -160, LY = 350;
  const light = NIGHT ? `<stop offset="0" stop-color="#ff9a58" stop-opacity=".22"/><stop offset=".5" stop-color="#ff8a50" stop-opacity=".06"/><stop offset="1" stop-color="#ff8a50" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0c8" stop-opacity=".95"/><stop offset=".22" stop-color="#ffd4a0" stop-opacity=".45"/><stop offset=".6" stop-color="#ffcc9a" stop-opacity=".12"/><stop offset="1" stop-color="#ffcc9a" stop-opacity="0"/>`;
  let s = `<defs id="mlDefs">
    <linearGradient id="mlSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="mlLight" cx="${LX}" cy="${LY}" r="1900" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <radialGradient id="mlCity" cx="1500" cy="${WY + 30}" r="1500" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d88a5a" stop-opacity=".32"/><stop offset=".5" stop-color="#a86a6a" stop-opacity=".1"/><stop offset="1" stop-color="#a86a6a" stop-opacity="0"/></radialGradient>
    <linearGradient id="mlMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity="0"/></linearGradient>
    <radialGradient id="mlGlow"><stop offset="0" stop-color="#fff2c8" stop-opacity=".95"/><stop offset=".3" stop-color="${LAMP}" stop-opacity=".42"/><stop offset="1" stop-color="${LAMP}" stop-opacity="0"/></radialGradient>
    <radialGradient id="mlWarm"><stop offset="0" stop-color="#ffa04c" stop-opacity=".6"/><stop offset=".55" stop-color="#ff8a40" stop-opacity=".16"/><stop offset="1" stop-color="#ff8a40" stop-opacity="0"/></radialGradient>
    <linearGradient id="mlBrass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc(NIGHT ? "#f6d688" : "#f8e098")}"/><stop offset=".35" stop-color="${tc("#d4a440")}"/><stop offset=".75" stop-color="${tc("#a0701e")}"/><stop offset="1" stop-color="${tc("#5a3a10")}"/></linearGradient>
    <linearGradient id="mlBrassV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tc("#f4d482")}"/><stop offset=".5" stop-color="${tc("#c49030")}"/><stop offset="1" stop-color="${tc("#6a4612")}"/></linearGradient>
    <linearGradient id="mlGelt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tc("#fff2b0")}"/><stop offset=".4" stop-color="${tc("#e8bc3c")}"/><stop offset=".8" stop-color="${tc("#a87414")}"/><stop offset="1" stop-color="${tc("#f0cc5a")}"/></linearGradient>
    <linearGradient id="mlSnowL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tc(SNOW ? "#eef2fa" : "#86604a")}"/><stop offset="1" stop-color="${tc(SNOW ? "#d6deee" : "#6a4836")}"/></linearGradient>
    <filter id="mlCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="3" seed="44" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="36" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.8"/></filter>
    <filter id="mlPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .42  0 0 0 0 .4  0 0 0 .6 0"/></filter>
    <filter id="mlSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="mlBlur2"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="mlBlur6"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="mlRough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#mlSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 380; i++) { const x = rs() * W, y = Math.pow(rs(), 1.5) * 330, big = rs() < .04;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.5 : F(.45 + rs() * .5)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.08, .2 + rs() * .55 * (1 - y / 360)))}"/>`; }
    s += `<rect width="${W}" height="${H}" fill="url(#mlCity)"/>`;
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#mlLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#mlSoft)">`;
    for (let k = 0; k < 6; k++) { const a = -.14 + k * .06, L = 2300;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: long low winter stratus, lit from below at sunset ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#mlCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 11; k++) { const t = k / 10; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .025 * (.6 + rs() * .7), w * (.045 + rs() * .04)]); }
    if (NIGHT) { c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .028)}" fill="#2a2a50" opacity=".55"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly + R * .2)}" rx="${F(R * 1.2)}" ry="${F(R * .3)}" fill="#4a3a5a" opacity=".35"/>`); }
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#d4bccc" opacity=".8"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .42)}" fill="#e8d2d4" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .38)}" fill="#faf2ee" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly + R * .1)}" rx="${F(R * .6)}" ry="${F(R * .16)}" fill="#ffdcb4"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? .9 : .78}">` + cloud(420, 150, 460, "drift1") + cloud(1180, 92, 300, "drift2") + cloud(1960, 178, 480, "drift3") + cloud(2420, 104, 260, "drift1") + cloud(140, 250, 260, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the city below the window ================= */
  const LIGHTV = NIGHT ? [.25, .8, -.3] : [-.7, .36, -.5];
  const capY = px => (px < 900 || px > 1500) ? 282 : 210;            // keep tops out of the text corners
  const sx = (x, z) => 1280 + FL * x / z;
  const hMax = (x, z) => EYE + (WY - capY(sx(x, z))) * z / FL;

  /* -- far skyline: its own world so the haze can be thinner than over the roofs -- */
  const wf = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: NIGHT ? .00042 : .00036, shadow: SHADE, rim: RIM, shade: .4, hi: .1, night: NIGHT, lamp: LAMP });
  const TW = ["#a8a4a8", "#8a8e9a", "#b4aca0", "#7e8a96", "#9a948e", "#c0b8ac"];
  for (let i = 0; i < 70; i++) {
    const z = 2600 + r() * 1800, x = -2600 + Math.pow(r(), .9) * 5600, px = sx(x, z);
    if (px < -80 || px > W + 80) continue;
    const near = Math.abs(px - 1500) < 520 ? 1 : .55;                // the downtown cluster sits right of the menorah
    const h = Math.min(hMax(x, z), (40 + Math.pow(r(), 1.6) * 230) * near), wd = 22 + r() * 34;
    if (h < 26) continue;
    const c = TW[Math.floor(r() * TW.length)], ob = wf.box({ x, z, w: wd, d: wd * (.6 + r() * .5), h, c, yaw: (r() - .5) * 30, top: c });
    if (r() < .3) wf.cyl({ x, z, y: h, r0: wd * .18, r1: r() < .5 ? 0 : wd * .12, h: 6 + r() * 14, n: 8, c });
    if (NIGHT) { const rr = rng(seed + i * 17), z0 = z - wd * .3 - 1;
      wf.sprite({ x, z: z0, y: 0, fn: () => { const k = FL / z, x0 = sx(x - wd / 2, z), x1 = sx(x + wd / 2, z), yt = WY + FL * (EYE - h) / z; let g = "";
        for (let q = 0; q < Math.min(160, h * wd * .03); q++) { const u = x0 + (x1 - x0) * (.06 + rr() * .88), v = yt + 3 + rr() * (WY + 40 - yt);
          if (v > WY + 60) continue; g += `<rect x="${F(u)}" y="${F(v)}" width="${F(Math.max(1, 2.4 * k))}" height="${F(Math.max(.8, 1.6 * k))}" fill="${rr() < .3 ? "#fff0c8" : LAMP}" opacity="${F(.45 + rr() * .5)}"/>`; }
        return g; } }); }
  }
  s += wf.draw();
  s += `<rect x="0" y="${WY - 70}" width="${W}" height="110" fill="url(#mlMist)" opacity="${NIGHT ? .45 : .55}"/>`;

  /* -- the rowhouse roofs: rows of brownstones and brick walk-ups stepping away from the window -- */
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: NIGHT ? .0014 : .0012, shadow: SHADE, rim: RIM, shade: .42, hi: .12, night: NIGHT, lamp: LAMP });
  const STONE = ["#6e4a38", "#7c5240", "#5e3e30", "#845a46", "#8a3f2e", "#9a4a36", "#b0a084", "#6a5a52", "#a85a40", "#c4b49a"];
  const TRIM = ["#3a2a22", "#4a3428", "#2e2822", "#5a3e30", "#e4dccc"];
  const ROOFC = SNOW ? "#f2f5fb" : "#4e4a4c", CHIM = ["#8a4a36", "#7a5040", "#9a5a44", "#6a4a3e"];
  const GLASS = "#2e3846";
  /* ground between the rows: streets in snow (or wet-dark asphalt) far below, fogged */
  s += `<rect x="0" y="${WY}" width="${W}" height="${H - WY}" fill="${T(mix(SNOW ? "#c4ccdc" : "#5a5a62", HZ, .55))}"/>`;
  const menorahWin = [];
  let zr = 56;
  while (zr < 1500) {
    const near = zr < 430, D0 = 13 + rb() * 3;
    const XR = .74 * zr + 40;
    let x = -XR + (rb() - .5) * 8;
    while (x < XR) {
      if (((x + 2000 + zr * .37) % 170) < (zr < 300 ? 20 : 14)) { x += 4; continue; }   // a cross avenue
      const wd = near ? 5.6 + rb() * 1.6 : 12 + rb() * Math.min(30, zr * .025);
      const cx = x + wd / 2; x += wd + .04;
      const tall = zr > 300 && rb() < .14;          // walk-ups only in the far rows (near ones read as slabs)
      let h = tall ? 19 + rb() * (near ? 4 : 22) : 12.6 + rb() * 2.8;
      h = Math.min(h, hMax(cx, zr));
      const col = STONE[Math.floor(rb() * STONE.length)], trim = TRIM[Math.floor(rb() * TRIM.length)], floors = Math.max(2, Math.floor((h - 1.2) / 3.2));
      const cz = zr + D0 / 2;
      w.box({ x: cx, z: cz, w: wd, d: D0, h, c: col, top: ROOFC, dec: (faces, P) => { const at = (a, y, off = .05) => P([a, y, -D0 / 2 - off]), D = [], hw = wd / 2;
        if (!near && !NIGHT) { faces[0].dec = D; return; }
        const nW = Math.max(2, Math.round(wd / (near ? 2.1 : 3.2)));
        for (let f = 0; f < floors; f++) { const y0 = 1.3 + f * 3.2, y1 = y0 + 1.85;
          if (y1 > h - .8) break;
          for (let k = 0; k < nW; k++) { const a = -hw + wd * (k + .5) / nW, lt = NIGHT && rb() < .62;
            if (near) D.push({ P: [at(a - .62, y0 - .14), at(a + .62, y0 - .14), at(a + .62, y1 + .12), at(a - .62, y1 + .12)], c: trim });
            D.push({ P: [at(a - .5, y0, .07), at(a + .5, y0, .07), at(a + .5, y1, .07), at(a - .5, y1, .07)], c: lt ? (rb() < .3 ? "#ffe2a8" : LAMP) : GLASS, glow: lt });
            if (near && SNOW) D.push({ P: [at(a - .64, y1 + .12, .1), at(a + .64, y1 + .12, .1), at(a + .6, y1 + .3, .1), at(a - .6, y1 + .3, .1)], c: "#f4f6fc" });
            if (lt && near && f === floors - 1 && zr < 260 && rb() < .22) menorahWin.push([cx + a, y0 + .5, zr - .1]); } }
        faces[0].dec = D; } });
      if (near) {
        /* the bracketed cornice, snow on its top */
        w.box({ x: cx, z: zr + .2, y: h - .7, w: wd + .06, d: .9, h: .7, c: trim === "#e4dccc" ? "#d8ccb8" : trim, top: SNOW ? "#f6f8fc" : trim, bias: -.4 });
        if (rb() < .55) { const ch = .8 + rb() * .8, cxx = cx + (rb() - .5) * wd * .7, czz = zr + 2 + rb() * (D0 - 4);
          w.box({ x: cxx, z: czz, y: h, w: .7 + rb() * .5, d: .6, h: ch, c: CHIM[Math.floor(rb() * CHIM.length)], top: SNOW ? "#f4f6fc" : "#3a3434" }); }
        if (rb() < .12 && zr > 90) { const tx = cx + (rb() - .5) * wd * .4, tz = zr + 5 + rb() * 4, ty = h + 1.6;
          [-1, 1].forEach(sd => w.line([[tx + sd * 1.1, h, tz], [tx + sd * 1.1, ty, tz]], "#2e2a28", .14));
          w.cyl({ x: tx, z: tz, y: ty, r0: 1.6, r1: 1.6, h: 3.2, n: 10, c: "#7a5a40" });
          w.cyl({ x: tx, z: tz, y: ty + 3.2, r0: 1.75, r1: 0, h: 1.1, n: 10, c: SNOW ? "#eef2f8" : "#3e3a38" }); }
      } else if (rb() < .3) {
        w.box({ x: cx + (rb() - .5) * wd * .6, z: zr + 3 + rb() * 5, y: h, w: 1 + rb(), d: 1, h: 1.2, c: CHIM[Math.floor(rb() * CHIM.length)], top: SNOW ? "#f4f6fc" : "#3a3434" });
      }
    }
    zr += D0 * 2 + 16 + zr * .03;
  }
  /* tiny menorahs in a few lit top-floor windows (nine warm dots, the middle one raised) */
  if (NIGHT) menorahWin.forEach(([x, y, z]) => w.sprite({ x, z, y, bias: -.5, fn: (px, py, k) => { let g = "";
    for (let i = -4; i <= 4; i++) g += `<circle cx="${F(px + i * k * .09)}" cy="${F(py - (i ? 0 : k * .06))}" r="${F(Math.max(.7, k * .03))}" fill="#fff6d0"/>`;
    return g + `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * .5)}" ry="${F(k * .2)}" fill="url(#mlGlow)" opacity=".6"/>`; } }));
  s += w.draw();
  /* the glow of the streets below, coming up between the rows at night */
  if (NIGHT) s += `<rect x="0" y="${WY + 10}" width="${W}" height="${H - WY}" fill="#ffae60" opacity=".07" style="mix-blend-mode:screen"/>`;
  s += `<rect x="0" y="${WY - 24}" width="${W}" height="60" fill="url(#mlMist)" opacity="${NIGHT ? .3 : .4}"/>`;

  /* ================= a plane-tree limb reaching in from the right (about 8 m out) ================= */
  { const BARK = SNOW ? ["#6a6a58", "#8a8a6c", "#b4ae90", "#d8d0b4", "#5a5a4c"] : ["#5e5852", "#7e776c", "#a49b8a", "#c6bdaa", "#4c4743"];   // bare: grey-brown, not olive (2026-12-04)
    let g = "", sn = "", balls = "";
    const limb = (x, y, a, len, wd, depth) => {
      if (y < 300) return;                                   // keep the headline corner clear
      if (y + Math.sin(a) * len < 300) len = (y - 300) / Math.max(.01, -Math.sin(a));
      if (len < 6) return;
      const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, bend = (rt() - .5) * len * .25;
      const mx = (x + ex) / 2 + Math.sin(a) * bend, my = (y + ey) / 2 - Math.cos(a) * bend;
      g += `<path d="M${F(x)},${F(y)} Q${F(mx)},${F(my)} ${F(ex)},${F(ey)}" stroke="${T(BARK[0])}" stroke-width="${F(wd)}" stroke-linecap="round" fill="none"/>`;
      g += `<path d="M${F(x)},${F(y - wd * .12)} Q${F(mx)},${F(my - wd * .12)} ${F(ex)},${F(ey - wd * .12)}" stroke="${T(BARK[1])}" stroke-width="${F(wd * .62)}" stroke-linecap="round" fill="none"/>`;
      if (wd > 7) for (let q = 0; q < wd * .5; q++) { const t = rt(), px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * ex, py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * my + t * t * ey;   // plane bark: cream and olive patches
        g += `<path d="${blobP(px, py - wd * .1, wd * (.2 + rt() * .25), wd * (.12 + rt() * .12), 6, rt)}" fill="${T(BARK[2 + Math.floor(rt() * 3)])}" opacity=".85"/>`; }
      if (SNOW && Math.abs(Math.cos(a)) > .25 && wd > 2.2)
        sn += `<path d="M${F(x)},${F(y - wd * .45)} Q${F(mx)},${F(my - wd * .5)} ${F(ex)},${F(ey - wd * .4)}" stroke="${T("#f6f8fe")}" stroke-width="${F(Math.max(1.4, wd * .45))}" stroke-linecap="round" fill="none"/>`;
      if (depth >= 4 || len < 14) {
        if (rt() < .45) { const L = 14 + rt() * 22; balls += `<path d="M${F(ex)},${F(ey)} q${F((rt() - .5) * 6)},${F(L * .5)} ${F((rt() - .5) * 4)},${F(L)}" stroke="${T("#4a3a2a")}" stroke-width="1" fill="none"/><circle cx="${F(ex)}" cy="${F(ey + L + 6)}" r="${F(6 + rt() * 2.5)}" fill="${T("#6a4a2a")}"/><circle cx="${F(ex - 2)}" cy="${F(ey + L + 4)}" r="${F(3)}" fill="${T("#9a7448")}" opacity=".7"/>`; }
        return; }
      const n = depth < 2 ? 3 : 2;
      for (let i = 0; i < n; i++) { const t = .45 + i * .22 + rt() * .12, bx = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * ex, by = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * my + t * t * ey;
        limb(bx, by, a + (i % 2 ? -1 : 1) * (.35 + rt() * .5) - .1, len * (.5 + rt() * .2), wd * .58, depth + 1); }
      limb(ex, ey, a + (rt() - .5) * .4, len * .62, wd * .66, depth + 1);
    };
    limb(2640, 520, Math.PI + .34, 260, 34, 0);
    limb(2620, 420, Math.PI + .1, 180, 20, 1);
    s += `<g filter="url(#mlRough)">${g}${sn}</g>${balls}`; }

  /* ================= the ledge, drawn at its projected size =================
     eye E = 0.13 m above the ledge top; PX(x, z, y) projects a point x right of the window's axis,
     z metres out, y metres above the ledge. */
  const E = .13, ZF = 2.1, ZM = 1.55;
  const PX = (x, z, y = 0) => [1280 + FL * x / z, WY + FL * (E - y) / z];
  const yF = PX(0, ZF)[1];
  let tb = `<rect x="-20" y="${F(yF)}" width="${W + 40}" height="${F(H - yF + 20)}" fill="url(#mlSnowL)"/>`;
  if (SNOW) {
    /* snow: soft lumps and blue hollows, a drift lip along the far edge, sparkle */
    for (let i = 0; i < 700; i++) { const z = .7 + Math.pow(rg(), .7) * (ZF - .72), x = (rg() - .5) * 2.4 * z, [px, py] = PX(x, z), k = FL / z, rx = (.02 + rg() * .06) * k;
      tb += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(rx)}" ry="${F(Math.max(.6, rx * E / z * .9))}" fill="${tc(rg() < .55 ? "#c8d2e8" : "#fbfcff")}" opacity="${F(.25 + rg() * .35)}"/>`; }
    let lip = `M-20,${F(yF + 6)}`;
    for (let x = -20; x <= W + 20; x += 22) lip += ` L${F(x)},${F(yF - 3 - Math.abs(Math.sin(x * .013 + 1.3)) * 5 - rg() * 3)}`;
    tb += `<path d="${lip} L${W + 20},${F(yF + 6)}Z" fill="${tc("#f8faff")}"/>`;
    tb += `<path d="M-20,${F(yF + 5)} L${W + 20},${F(yF + 5)}" stroke="${tc("#b8c4dc")}" stroke-width="2.4" opacity=".55"/>`;
    for (let i = 0; i < 260; i++) { const z = .7 + rg() * (ZF - .7), x = (rg() - .5) * 2.4 * z, [px, py] = PX(x, z);
      tb += `<circle cx="${F(px)}" cy="${F(py)}" r="${F(.6 + rg() * .9)}" fill="#fff" opacity="${F(NIGHT ? .25 + rg() * .3 : .5 + rg() * .5)}"/>`; }
  } else {
    /* bare brownstone coping: tooled grain, joints running out to the far edge, a rounded nosing */
    for (let i = 0; i < 900; i++) { const z = .7 + Math.pow(rg(), .7) * (ZF - .72), x = (rg() - .5) * 2.4 * z, [px, py] = PX(x, z), k = FL / z, rx = (.01 + rg() * .04) * k;
      tb += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(rx)}" ry="${F(Math.max(.5, rx * E / z))}" fill="${tc(rg() < .5 ? "#5e3e2e" : "#a07a5e")}" opacity="${F(.25 + rg() * .3)}"/>`; }
    [-1.62, -.7, .55, 1.48].forEach(xj => tb += `<path d="M${PX(xj, ZF).map(F).join(",")} L${PX(xj * .45, .9).map(F).join(",")}" stroke="${tc("#3e2a20")}" stroke-width="2" opacity=".6"/>`);
    tb += `<rect x="-20" y="${F(yF - 3)}" width="${W + 40}" height="5" fill="${tc("#b08a6c")}"/><rect x="-20" y="${F(yF + 2)}" width="${W + 40}" height="2.4" fill="${tc("#4a3226")}" opacity=".6"/>`;
  }
  s += tb;

  /* ---------- the hanukkiah ---------- */
  const k = FL / ZM, [CX, YB] = PX(0, ZM), Y = y => YB - y * k, X = x => CX + x * k;
  const S8 = .043, YC = .228, YS = .272, SHADOW = NIGHT ? "#0c0610" : "#4a3a5a";
  /* contact shadow (day: cast off to the right, away from the low sun) */
  s += NIGHT ? `<ellipse cx="${F(CX)}" cy="${F(YB + 2)}" rx="${F(.2 * k)}" ry="9" fill="${SHADOW}" opacity=".5" filter="url(#mlBlur2)"/>`
    : `<path d="M${F(X(-.07))},${F(YB)} L${F(X(.07))},${F(YB)} L${F(X(.52))},${F(YB - 10)} L${F(X(.46))},${F(YB - 16)}Z" fill="${SHADOW}" opacity=".22" filter="url(#mlBlur6)"/><ellipse cx="${F(CX + 8)}" cy="${F(YB + 1)}" rx="${F(.09 * k)}" ry="6" fill="${SHADOW}" opacity=".4" filter="url(#mlBlur2)"/>`;
  if (NIGHT && NC + 1 > 0) s += `<ellipse cx="${F(CX + (NC < 8 ? .1 : 0) * k)}" cy="${F(YB)}" rx="${F(.55 * k)}" ry="${F(46)}" fill="url(#mlWarm)" style="mix-blend-mode:screen"/>`;
  let m = "";
  /* the foot: a stepped round base */
  const disc = (y, rx, c, cTop) => { const ry = Math.max(2, rx * k * (E - y) / ZM); return `<ellipse cx="${F(CX)}" cy="${F(Y(y))}" rx="${F(rx * k)}" ry="${F(ry)}" fill="${cTop || c}"/>`; };
  const band = (y0, y1, rx0, rx1) => { const ry0 = Math.max(2, rx0 * k * (E - y0) / ZM), ry1 = Math.max(2, rx1 * k * (E - y1) / ZM);
    return `<path d="M${F(X(-rx0))},${F(Y(y0))} A${F(rx0 * k)},${F(ry0)} 0 0 0 ${F(X(rx0))},${F(Y(y0))} L${F(X(rx1))},${F(Y(y1))} A${F(rx1 * k)},${F(ry1)} 0 0 1 ${F(X(-rx1))},${F(Y(y1))}Z" fill="url(#mlBrass)"/>`; };
  m += band(0, .008, .085, .085) + disc(.008, .085, "", tc("#e2b452"));
  m += band(.008, .02, .07, .062) + disc(.02, .062, "", tc("#ecc464"));
  m += `<ellipse cx="${F(CX - .02 * k)}" cy="${F(Y(.02) - 1)}" rx="${F(.03 * k)}" ry="2.4" fill="${tc("#fff2c0")}" opacity=".7"/>`;
  /* the stem: a turned baluster up to the shamash cup */
  const prof = [[.016, .02], [.011, .045], [.022, .06], [.011, .075], [.009, .12], [.012, .16], [.009, .2], [.014, .222], [.008, .232], [.008, YS - .012]];
  let L1 = "", R1 = "";
  prof.forEach(([rr, y], i) => { L1 += (i ? "L" : "M") + F(X(-rr)) + "," + F(Y(y)); R1 = `L${F(X(rr))},${F(Y(y))}` + R1; });
  m += `<path d="${L1}${R1}Z" fill="url(#mlBrass)"/><path d="M${F(X(-.004))},${F(Y(.05))} L${F(X(-.003))},${F(Y(YS - .015))}" stroke="${tc("#fff4c8")}" stroke-width="2" opacity=".55"/>`;
  [.06, .16, .222].forEach(y => m += `<ellipse cx="${F(CX)}" cy="${F(Y(y))}" rx="${F(.018 * k)}" ry="2.2" fill="${tc("#f6d47a")}" opacity=".8"/>`);
  /* the arms: four half-rounds each side of the stem, a brass tube with a lit and a shaded edge */
  for (let i = 4; i >= 1; i--) { const R = i * S8 * k, yc = Y(YC);
    const arc = `M${F(CX - R)},${F(yc)} A${F(R)},${F(R)} 0 0 0 ${F(CX + R)},${F(yc)}`;
    m += `<path d="${arc}" stroke="${tc("#4a300c")}" stroke-width="${F(.0105 * k)}" fill="none"/>`;
    m += `<path d="${arc}" stroke="url(#mlBrass)" stroke-width="${F(.0078 * k)}" fill="none"/>`;
    m += `<path d="M${F(CX - R + 2)},${F(yc - 2)} A${F(R - 2)},${F(R - 2)} 0 0 0 ${F(CX + R * .2)},${F(yc + R - 4)}" stroke="${tc(NIGHT ? "#ffe8a8" : "#fff6d0")}" stroke-width="${F(.0022 * k)}" fill="none" opacity=".75"/>`; }
  /* a small boss where the arms meet the stem */
  m += `<circle cx="${F(CX)}" cy="${F(Y(YC - 4 * S8))}" r="${F(.012 * k)}" fill="url(#mlBrassV)"/>`;
  /* cups and drip pans, then candles: Hanukkah candles stand from the right (as the user faces it) */
  const CAND = ["#2f5ec4", "#f2eee2", "#e8c23e", "#d8483a", "#4aa0d8", "#f2a2b8", "#7ac06a", "#3a58b8"];
  const cup = (x, y) => { const cx = X(x), cy = Y(y), cw = .013 * k, ch = .02 * k;
    return `<path d="M${F(cx - cw)},${F(cy - ch)} L${F(cx + cw)},${F(cy - ch)} L${F(cx + cw * .55)},${F(cy)} L${F(cx - cw * .55)},${F(cy)}Z" fill="url(#mlBrass)"/>` +
      `<ellipse cx="${F(cx)}" cy="${F(cy - ch)}" rx="${F(cw * 1.45)}" ry="${F(Math.max(2, cw * .32))}" fill="url(#mlBrassV)"/><ellipse cx="${F(cx - cw * .5)}" cy="${F(cy - ch - 1)}" rx="${F(cw * .5)}" ry="1.4" fill="${tc("#fff2c0")}" opacity=".7"/>`; };
  const flames = [];
  const candle = (x, yTop, col, stripe, burnt, lit) => { const cx = X(x), cw = .0046 * k, h = .085 * k * burnt, y0 = Y(yTop), y1 = y0 - h; let d = "";
    d += `<rect x="${F(cx - cw)}" y="${F(y1)}" width="${F(cw * 2)}" height="${F(h)}" fill="${tc(col)}"/>`;
    for (let q = 0; q < h; q += 9) d += `<path d="M${F(cx - cw)},${F(y1 + q + 5)} L${F(cx + cw)},${F(y1 + q)}" stroke="${tc(stripe)}" stroke-width="2.4" opacity=".7"/>`;
    d += `<rect x="${F(cx + cw * .25)}" y="${F(y1)}" width="${F(cw * .75)}" height="${F(h)}" fill="#000" opacity=".2"/><rect x="${F(cx - cw * .8)}" y="${F(y1)}" width="${F(cw * .35)}" height="${F(h)}" fill="#fff" opacity="${NIGHT ? .12 : .3}"/>`;
    if (lit) { d += `<path d="M${F(cx - cw)},${F(y1 + 1)} q${F(cw * .4)},5 ${F(cw * .3)},11" stroke="${tc(col)}" stroke-width="2.4" fill="none" opacity=".9"/>`;   // a drip of melted wax
      flames.push([cx, y1]); }
    d += `<path d="M${F(cx)},${F(y1)} l${F(.6)},-7" stroke="#2a2018" stroke-width="1.6"/>`;
    return d; };
  const slots = [4, 3, 2, 1, -1, -2, -3, -4];             // right to left as seen from the room
  for (let i = 4; i >= -4; i--) if (i) m += cup(i * S8, YC);
  m += cup(0, YS);
  m += candle(0, YS, "#f4f0e4", "#3a64c8", NIGHT ? .86 : 1, NIGHT && NC > 0);
  for (let j = 0; j < NC; j++) { const i = slots[j], col = CAND[(j * 3 + 1) % CAND.length], st = CAND[(j * 5 + 2) % CAND.length];
    m += candle(i * S8, YC, col, st === col ? "#ffffff" : st, NIGHT ? .78 + rc() * .14 : 1, NIGHT); }
  s += m;
  /* flames: a soft halo, an outer orange tongue, a bright core and a blue foot */
  flames.forEach(([fx, fy]) => { const L = 30 + rc() * 8, lean = (rc() - .5) * 4;
    s += `<circle cx="${F(fx)}" cy="${F(fy - 14)}" r="70" fill="url(#mlWarm)" style="mix-blend-mode:screen"/><circle cx="${F(fx)}" cy="${F(fy - 14)}" r="30" fill="url(#mlGlow)" opacity=".75"/>`;
    s += `<path d="M${F(fx + lean)},${F(fy - L)} Q${F(fx + 8)},${F(fy - 12)} ${F(fx)},${F(fy + 1)} Q${F(fx - 8)},${F(fy - 12)} ${F(fx + lean)},${F(fy - L)}Z" fill="#ffb648"/>`;
    s += `<path d="M${F(fx + lean * .6)},${F(fy - L * .7)} Q${F(fx + 4.4)},${F(fy - 9)} ${F(fx)},${F(fy - 1)} Q${F(fx - 4.4)},${F(fy - 9)} ${F(fx + lean * .6)},${F(fy - L * .7)}Z" fill="#fff6d0"/>`;
    s += `<ellipse cx="${F(fx)}" cy="${F(fy - 3)}" rx="2.6" ry="3.4" fill="#6a8cff" opacity=".6"/>`; });

  /* ---------- the dreidels (left) ---------- */
  const dreidel = (x, z, tilt, body, letter, lying) => { const [px, py] = PX(x, z), kk = FL / z, a = .034 * kk, top = (E - .034) / z * FL * .0 + a * Math.max(.18, (E - .034) / z * 1.6);
    const c1 = tc(body), c2 = tc(mix(body, "#000000", .32)), c3 = tc(mix(body, "#ffffff", .3));
    let d = `<ellipse cx="${F(px + a * .3)}" cy="${F(py + 2)}" rx="${F(a * .9)}" ry="${F(Math.max(3, a * .12))}" fill="${SHADOW}" opacity=".35" filter="url(#mlBlur2)"/>`;
    d += `<g transform="rotate(${F(tilt)} ${F(px)} ${F(py)})">`;
    if (!lying) {
      const yb = py - a * .5, yt = yb - a;   // body sits on its point
      d += `<path d="M${F(px - a * .5)},${F(yb)} L${F(px)},${F(py)} L${F(px + a * .32)},${F(yb + 1)} L${F(px + a * .32)},${F(yb)}Z" fill="${c2}"/><path d="M${F(px - a * .5)},${F(yb)} L${F(px + a * .2)},${F(yb)} L${F(px)},${F(py)}Z" fill="${c1}"/>`;
      d += `<rect x="${F(px - a * .5)}" y="${F(yt)}" width="${F(a * .7)}" height="${F(a)}" fill="${c1}"/><path d="M${F(px + a * .2)},${F(yt)} L${F(px + a * .5)},${F(yt - top * .5)} L${F(px + a * .5)},${F(yb - top * .5)} L${F(px + a * .2)},${F(yb)}Z" fill="${c2}"/>`;
      d += `<path d="M${F(px - a * .5)},${F(yt)} L${F(px + a * .2)},${F(yt)} L${F(px + a * .5)},${F(yt - top * .5)} L${F(px - a * .2)},${F(yt - top * .5)}Z" fill="${c3}"/>`;
      d += `<rect x="${F(px - a * .06)}" y="${F(yt - top * .25 - a * .45)}" width="${F(a * .14)}" height="${F(a * .45)}" fill="${c1}"/><rect x="${F(px - a * .06)}" y="${F(yt - top * .25 - a * .45)}" width="${F(a * .05)}" height="${F(a * .45)}" fill="${c3}"/>`;
      d += `<text x="${F(px - a * .15)}" y="${F(yt + a * .74)}" font-family="DejaVu Sans, Noto Sans Hebrew, Arial, sans-serif" font-weight="bold" font-size="${F(a * .7)}" text-anchor="middle" fill="${tc("#f6e8b0")}">${letter}</text>`;
    } else {
      /* tipped over on its side: the point toward the viewer's right, handle to the left */
      const yt = py - a * .9;
      d += `<rect x="${F(px - a * .5)}" y="${F(yt)}" width="${F(a)}" height="${F(a * .75)}" fill="${c1}"/><path d="M${F(px - a * .5)},${F(yt)} L${F(px + a * .5)},${F(yt)} L${F(px + a * .42)},${F(yt - top * .4)} L${F(px - a * .42)},${F(yt - top * .4)}Z" fill="${c3}"/>`;
      d += `<path d="M${F(px + a * .5)},${F(yt)} L${F(px + a * 1.05)},${F(yt + a * .5)} L${F(px + a * .5)},${F(yt + a * .75)}Z" fill="${c2}"/><rect x="${F(px - a * .95)}" y="${F(yt + a * .3)}" width="${F(a * .45)}" height="${F(a * .14)}" fill="${c1}"/>`;
      d += `<text x="${F(px)}" y="${F(yt + a * .62)}" font-family="DejaVu Sans, Noto Sans Hebrew, Arial, sans-serif" font-weight="bold" font-size="${F(a * .56)}" text-anchor="middle" fill="${tc("#f6e8b0")}">${letter}</text>`;
    }
    return d + `</g>`; };
  s += dreidel(-.38, 1.72, -4, "#2c5ab0", "ג", false);
  s += dreidel(-.27, 1.34, 0, "#b8322a", "נ", true);

  /* ---------- gelt (right): a red net bag and loose foil coins, two leaning on the bag ---------- */
  { const [bx, by] = PX(.33, 1.62), kb = FL / 1.62, R = .052 * kb;
    s += `<ellipse cx="${F(bx + R * .4)}" cy="${F(by + 2)}" rx="${F(R * 1.3)}" ry="7" fill="${SHADOW}" opacity=".35" filter="url(#mlBlur2)"/>`;
    s += `<path d="${blobP(bx, by - R * .62, R * 1.05, R * .66, 12, rk)}" fill="url(#mlGelt)"/>`;
    for (let i = 0; i < 16; i++) { const a = rk() * 6.28, q = Math.sqrt(rk()) * .8; s += `<ellipse cx="${F(bx + Math.cos(a) * q * R)}" cy="${F(by - R * .62 + Math.sin(a) * q * R * .6)}" rx="${F(R * .28)}" ry="${F(R * .2)}" fill="${tc(rk() < .5 ? "#fff0a0" : "#b88a20")}" opacity=".55"/>`; }
    let net = "";
    for (let i = -6; i <= 6; i++) { net += `<path d="M${F(bx + i * R * .17 - R * .4)},${F(by - R * 1.2)} Q${F(bx + i * R * .17)},${F(by - R * .5)} ${F(bx + i * R * .17 + R * .4)},${F(by)}" stroke="${tc("#c41e2a")}" stroke-width="1.6" fill="none"/>`;
      net += `<path d="M${F(bx + i * R * .17 + R * .4)},${F(by - R * 1.2)} Q${F(bx + i * R * .17)},${F(by - R * .5)} ${F(bx + i * R * .17 - R * .4)},${F(by)}" stroke="${tc("#9a141e")}" stroke-width="1.4" fill="none"/>`; }
    s += `<g clip-path="url(#mlBagClip)"><clipPath id="mlBagClip"><path d="${blobP(bx, by - R * .62, R * 1.12, R * .7, 12, rng(seed + 59))}"/></clipPath>${net}</g>`;
    s += `<path d="M${F(bx - R * .25)},${F(by - R * 1.2)} q${F(R * .25)},${F(-R * .5)} ${F(R * .5)},0" stroke="${tc("#d8b040")}" stroke-width="3" fill="none"/>`; }
  const coinFlat = (x, z) => { const [px, py] = PX(x, z), kk = FL / z, R = .0195 * kk, ry = Math.max(2, R * E / z * 1.1);
    return `<ellipse cx="${F(px + 2)}" cy="${F(py + 1.5)}" rx="${F(R)}" ry="${F(ry)}" fill="${SHADOW}" opacity=".3"/><ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(R)}" ry="${F(ry + 1.6)}" fill="${tc("#8a5e10")}"/><ellipse cx="${F(px)}" cy="${F(py - 1.6)}" rx="${F(R)}" ry="${F(ry)}" fill="url(#mlGelt)"/><ellipse cx="${F(px)}" cy="${F(py - 1.6)}" rx="${F(R * .7)}" ry="${F(ry * .7)}" fill="none" stroke="${tc("#fff4c0")}" stroke-width="1" opacity=".6"/>`; };
  const coinUp = (x, z, lean) => { const [px, py] = PX(x, z), kk = FL / z, R = .0195 * kk, cy = py - R * .96;
    return `<g transform="rotate(${F(lean)} ${F(px)} ${F(py)})"><ellipse cx="${F(px + 2)}" cy="${F(cy)}" rx="${F(R * .92)}" ry="${F(R)}" fill="${tc("#7a5210")}"/><ellipse cx="${F(px)}" cy="${F(cy)}" rx="${F(R * .92)}" ry="${F(R)}" fill="url(#mlGelt)"/><ellipse cx="${F(px)}" cy="${F(cy)}" rx="${F(R * .74)}" ry="${F(R * .8)}" fill="none" stroke="${tc("#9a6a14")}" stroke-width="1.4"/>` +
      `<path d="M${F(px - R * .42)},${F(cy - R * .1)} a${F(R * .42)},${F(R * .38)} 0 0 0 ${F(R * .84)},0 M${F(px)},${F(cy - R * .48)} L${F(px)},${F(cy + R * .4)} M${F(px - R * .2)},${F(cy - R * .1)} a${F(R * .2)},${F(R * .2)} 0 0 0 ${F(R * .4)},0" stroke="${tc("#a07018")}" stroke-width="1.6" fill="none"/><ellipse cx="${F(px - R * .35)}" cy="${F(cy - R * .4)}" rx="${F(R * .22)}" ry="${F(R * .14)}" fill="#fff" opacity="${NIGHT ? .25 : .6}"/></g>`; };
  s += coinUp(.25, 1.58, -14) + coinUp(.42, 1.6, 12);
  [[.2, 1.4], [.27, 1.33], [.36, 1.42], [.46, 1.36], [.31, 1.26], [.52, 1.5], [.16, 1.24], [.4, 1.22]].forEach(([x, z]) => s += coinFlat(x, z));
  /* a stack of three by the bag */
  { const [px, py] = PX(.58, 1.44), kk = FL / 1.44, R = .0195 * kk, ry = Math.max(2, R * E / 1.44 * 1.1);
    for (let i = 0; i < 3; i++) s += `<ellipse cx="${F(px)}" cy="${F(py - i * 3.4)}" rx="${F(R)}" ry="${F(ry + 1.6)}" fill="${tc(i % 2 ? "#8a5e10" : "#b88a24")}"/><ellipse cx="${F(px)}" cy="${F(py - i * 3.4 - 1.6)}" rx="${F(R)}" ry="${F(ry)}" fill="url(#mlGelt)"/>`; }

  /* candlelight on the snow and the ledge at night; none in the text corners */
  if (NIGHT && NC + 1 > 0) {
    s += `<ellipse cx="1280" cy="560" rx="760" ry="150" fill="url(#mlWarm)" opacity=".75" style="mix-blend-mode:screen"/>`;
    s += `<ellipse cx="1280" cy="300" rx="320" ry="190" fill="url(#mlWarm)" opacity=".35" style="mix-blend-mode:screen"/>`;
  }

  /* ---------------- finish ---------------- */
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#mlLight)" style="mix-blend-mode:soft-light" opacity=".7"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#mlPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
