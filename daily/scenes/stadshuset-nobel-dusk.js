/* Stadshuset Nobel Dusk: Stockholm City Hall across the water on 10 December (Nobel Day).
   Seen from a quay across Riddarfjärden, 8 m above the water: the long red-brown brick hall turned a few
   degrees toward the viewer, a pale three-arch loggia in its water front, rows of arched windows, a snow-dusted
   tile roof and the 106 m square tower at its east end (brick shaft, stone belfry stage, verdigris hood,
   spire, the three gilded crowns). A snowy quay and park in front of it with bare lindens and lamp posts, a
   Kungsholmen skyline of ochre apartment blocks and a copper spire behind, timber mooring piles with gulls,
   ice floes and a white archipelago steamer on the open water.
   Day is the short low-sun afternoon (sunset about 2:50 PM); night is the blue hour after the ceremony:
   every hall window lit, the tower floodlit, the gilded crowns glowing, lamp streaks on the water. No people.
   All land and objects are placed in metres with world3d(). Same shape as reference/autumn-valley.js.
   Needs rng(), mix(), world3d() from reference/scene-helpers.js.  opts.part = "sky" | "clouds" | "land". */
function stadshusetNobelDuskArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 6210;
  const r = rng(seed), rs = rng(seed + 5), rh = rng(seed + 11), rg = rng(seed + 31), rw = rng(seed + 47), rf = rng(seed + 61);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 425, EYE = 9, FL = 1450;
  const T = c => NIGHT ? mix(mix(c, "#6a78a8", .38), "#0a1030", .6) : c;
  const HZ = NIGHT ? "#4a3c66" : "#f2d4b4", RIM = NIGHT ? "#a0a8d8" : "#ffd8b0", LAMP = "#ffc464", SHADE = NIGHT ? "#04081a" : "#52465e";

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#040a24"/><stop offset=".5" stop-color="#101e4c"/><stop offset=".85" stop-color="#2e2c62"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#6a8cb8"/><stop offset=".4" stop-color="#9db8d0"/><stop offset=".78" stop-color="#e6cdbc"/><stop offset="1" stop-color="#f6d4a8"/>`;
  const LX = -80, LY = 400;
  const light = NIGHT
    ? `<stop offset="0" stop-color="#ff9a50" stop-opacity="0"/><stop offset="1" stop-color="#ff9a50" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0c8" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd0a0" stop-opacity=".45"/><stop offset=".6" stop-color="#f4b890" stop-opacity=".12"/><stop offset="1" stop-color="#f4b890" stop-opacity="0"/>`;
  let s = `<defs id="shDefs">
    <linearGradient id="shSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="shLight" cx="${LX}" cy="${LY}" r="1700" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="shCity" x1="0" y1="${WY - 200}" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ff9a58" stop-opacity="0"/><stop offset="1" stop-color="#ff9a58" stop-opacity="${NIGHT ? .34 : 0}"/></linearGradient>
    <linearGradient id="shWater" x1="0" y1="${WY}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">${NIGHT
      ? `<stop offset="0" stop-color="#2c2848"/><stop offset=".3" stop-color="#121a3c"/><stop offset="1" stop-color="#060a20"/>`
      : `<stop offset="0" stop-color="#c8b0b0"/><stop offset=".25" stop-color="#6c7e8e"/><stop offset="1" stop-color="#2c3e4e"/>`}</linearGradient>
    <radialGradient id="shGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffa840" stop-opacity=".32"/><stop offset="1" stop-color="#ffa840" stop-opacity="0"/></radialGradient>
    <linearGradient id="shStreak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc870" stop-opacity=".7"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></linearGradient>
    <filter id="shCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="3" seed="41" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="36" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="shPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .42  0 0 0 0 .4  0 0 0 .6 0"/></filter>
    <filter id="shTwig" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="2" seed="17" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="shRipple" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".003 .11" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.5"/></filter>
    <filter id="shWave" x="-20%" y="-5%" width="140%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05 .35" numOctaves="2" seed="13" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#shSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 360; i++) { const x = rs() * W, y = Math.pow(rs(), 1.4) * 330;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(.45 + rs() * .7)}" fill="${rs() < .2 ? "#ffe8c8" : "#e4e8ff"}" opacity="${F(Math.max(.08, .2 + rs() * .55 * (1 - y / 360)))}"/>`; }
    s += `<rect width="${W}" height="${WY}" fill="url(#shCity)"/>`;
  } else s += `<rect width="${W}" height="${H}" fill="url(#shLight)"/>`;
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin winter stratocumulus, lit from below-left ---------------- */
  const cloud = (x, y, wd, cls) => {
    let c = `<g class="${cls}"><g filter="url(#shCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 12; k++) { const t = k / 11; lobes.push([x + (t - .5) * wd, y - Math.sin(t * Math.PI) * wd * .05 * (.5 + rs() * .8), wd * (.06 + rs() * .05)]); }
    if (NIGHT) {
      c += `<ellipse cx="${x}" cy="${F(y + wd * .02)}" rx="${F(wd * .56)}" ry="${F(wd * .04)}" fill="#3a3456" opacity=".55"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly + R * .3)}" rx="${F(R * 1.1)}" ry="${F(R * .42)}" fill="#5a4660" opacity=".45"/>`);
    } else {
      c += `<ellipse cx="${x}" cy="${F(y + wd * .04)}" rx="${F(wd * .56)}" ry="${F(wd * .045)}" fill="#9090aa" opacity=".7"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .3)}" rx="${F(R * 1.25)}" ry="${F(R * .55)}" fill="#b8aebc" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.02)}" ry="${F(R * .5)}" fill="#ecdcd4" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly + R * .22)}" rx="${F(R * .6)}" ry="${F(R * .2)}" fill="#ffd0a8" opacity=".8"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? .85 : .78}">` + cloud(480, 120, 520, "drift1") + cloud(1180, 80, 300, "drift2") + cloud(1900, 150, 560, "drift3") + cloud(2440, 70, 300, "drift1") + cloud(900, 215, 260, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const LIGHTV = NIGHT ? [.2, .7, -.6] : [-.7, .35, -.6];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: .0007,
    shadow: SHADE, rim: RIM, shade: .45, hi: .14, night: NIGHT, lamp: LAMP });
  const glowDot = (rad, op) => (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(2, k * rad))}" fill="url(#shGlow)" opacity="${op}"/>`;
  const STREAKS = [], LITW = [];
  const QT = 2.2, SNOW = "#e8ecf6", BRK = "#9a4a34", STN = "#d8c8a6";

  /* ---------- the Kungsholmen skyline: two ranks of apartment blocks and a copper spire ---------- */
  const APT = ["#c8a46c", "#b8785a", "#d8c8a6", "#a89480", "#a86a50", "#cfb48a", "#8f7a6a"];
  for (let i = 0; i < 58; i++) { const x = -640 + i * 22 + (r() - .5) * 9, z = 540 + r() * 170;
    w.house({ x, z, y: QT, yaw: 0, w: 12 + r() * 10, d: 14, h: 16 + r() * 8 + (i % 7 === 3 ? 12 : 0) + (i % 11 === 5 ? 8 : 0), rh: 3 + r() * 4, gable: r() < .5, wall: APT[i % 7],
      roof: r() < .55 ? "#c4c8d8" : "#4a5a54", trim: "#efe8da", rng: r, door: false, shingle: false, ao: false, clap: false, winGap: 2.6 }); }
  for (let i = 0; i < 34; i++) { const x = -420 + i * 25 + (r() - .5) * 8;
    if (Math.abs(x) < 80) continue;
    w.house({ x, z: 448 + r() * 14, y: QT, yaw: 0, w: 16 + r() * 7, d: 16, h: 19 + r() * 8, rh: 3 + r() * 3, gable: r() < .4, wall: APT[(i * 3 + 2) % 7],
      roof: r() < .5 ? "#c4c8d8" : "#5a4a44", trim: "#efe8da", rng: r, door: false, shingle: false, ao: false, clap: false, winGap: 2.6 }); }
  { const SX = -215, SZ = 520;                       // a church spire over the roofs at left
    w.box({ x: SX, z: SZ, y: QT, w: 9, d: 9, h: 34, c: "#d4c4a4", top: "#a89878" });
    w.cyl({ x: SX, z: SZ, y: QT + 34, r0: 4.6, r1: .12, h: 30, n: 8, c: "#5a8a76", rot: Math.PI / 8 });
    w.line([[SX, QT + 64, SZ], [SX, QT + 67, SZ]], "#e0b850", .3); }

  /* ---------- the quay wall and the snowy park in front of the hall ---------- */
  w.box({ x: 0, z: 352, y: -.8, w: 900, d: 8, h: 3, c: "#6c6c76", top: "#dedde8", wet: true,
    dec: (fc, P) => { fc[0].dec = [{ P: [[-450, -.3, -4.05], [450, -.3, -4.05], [450, .1, -4.05], [-450, .1, -4.05]].map(p => P(p)), c: "#2e3a2e", op: .75 }]; } });
  w.box({ x: 0, z: 376, y: QT, w: 900, d: 44, h: .25, c: "#d8dcea", top: "#eef0f8" });

  /* ---------- the City Hall: block, loggia, hip roof, west wing, tower ---------- */
  const YAW = -18, HF = w.frame({ x: -6, z: 412, y: QT + .25, yaw: YAW }), HP = HF.P;
  const part = (lx, lz, ly, o) => { const p = HP([lx, ly, lz]); return w.box({ x: p[0], z: p[2], y: p[1], yaw: YAW, ...o }); };
  const mkdec = (fc, P, zf, fn) => { const d = [];
    const q = (u0, v0, u1, v1, c, ex = {}) => d.push({ P: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => P([u, v, zf - (ex.off || 0)])), c, ...ex });
    const pg = (pts, c, ex = {}) => d.push({ P: pts.map(([u, v]) => P([u, v, zf - (ex.off || 0)])), c, ...ex });
    const ln = (pts, c, wd, ex = {}) => d.push({ P: pts.map(([u, v]) => P([u, v, zf - .08])), c, ln: wd, ...ex });
    fn(q, pg, ln, P); fc[0].dec = d; };
  const winLit = () => NIGHT ? rw() < .8 : rw() < .08;
  // main block: 110 long, 30 deep, 33 to the eaves, centred on the hall frame origin
  part(-8, 0, 0, { w: 110, d: 30, h: 33, c: BRK, top: "#8a4a3a", dec: (fc, P) => mkdec(fc, P, -15.05, (q, pg, ln, PP) => {
    q(-55, 0, 55, 3.2, "#6a4638");
    for (let v = 3.8; v < 32.5; v += 1.5) ln([[-55, v], [55, v]], "#7a3a2a", .05, { op: .35, min: .3 });
    q(-55, 32.4, 55, 33, STN, { off: .02 });
    for (let f = 0; f < 3; f++) { const v0 = 5.6 + f * 9.2, v1 = v0 + 5.0;
      for (let u = -52; u <= 52; u += 4.4) { if (u > -30 && u < 0) continue;
        const L = winLit();
        pg([[u - 1.25, v0 - .25], [u + 1.25, v0 - .25], [u + 1.25, v1 + .1], [u, v1 + 1.1], [u - 1.25, v1 + .1]], "#e6dcc6", { off: .02 });
        pg([[u - .95, v0], [u + .95, v0], [u + .95, v1], [u, v1 + .8], [u - .95, v1]], L ? (rw() < .3 ? "#ffd890" : LAMP) : "#3a4658", { glow: L, off: .04 });
        if (L) LITW.push(PP([u, (v0 + v1) / 2, -15.3])); } }
    // the loggia: three tall arches between cream piers, a lit hall behind
    q(-31, 3.2, 1, 30.5, STN, { off: .02 });
    [-24, -15, -6].forEach(u => { pg([[u - 3.4, 4], [u + 3.4, 4], [u + 3.4, 21], [u + 2.6, 24], [u, 26.4], [u - 2.6, 24], [u - 3.4, 21]], NIGHT ? "#ffcf80" : "#2c3040", { glow: NIGHT, off: .05 });
      if (NIGHT) LITW.push(PP([u, 14, -15.3]));
      q(u - .3, 4, u + .3, 22, STN, { off: .07 }); q(u - 3.5, 20.4, u + 3.5, 21.2, STN, { off: .07 }); });
    q(-31, 29.6, 1, 32.4, "#cdbb98", { off: .03 }); }) });
  // the roof, two hipped planes in snow-dusted tile with a chimney stack and dormers
  { const RH = 11, HW = 55.8, D0 = 15.8, E = 33, RC = mix("#7a4a3c", SNOW, .38), P = HF.P, X = -8;
    const rf = [{ P: [[X - HW, E, -D0], [X + HW, E, -D0], [X + HW - 18, E + RH, 0], [X - HW + 18, E + RH, 0]].map(P), c: RC, seam: true },
      { P: [[X - HW, E, D0], [X + HW, E, D0], [X + HW - 18, E + RH, 0], [X - HW + 18, E + RH, 0]].map(P), c: RC, seam: true },
      { P: [[X - HW, E, -D0], [X - HW, E, D0], [X - HW + 18, E + RH, 0]].map(P), c: mix(RC, "#000000", .1) },
      { P: [[X + HW, E, -D0], [X + HW, E, D0], [X + HW - 18, E + RH, 0]].map(P), c: mix(RC, "#000000", .1) }];
    w.add(rf, { center: P([X, E - 8, 0]), bias: -.5 });
    [[-36, 2.4], [-14, 3], [14, 3], [34, 2.4]].forEach(([dx, hh]) => part(X + dx, -D0 + 3.4, E + 2.4, { w: 3.6, d: 3, h: hh, c: "#d8c8a8", top: "#cfc0c8", bias: -.6,
      dec: (fc, P) => mkdec(fc, P, -1.55, (q) => { const L = winLit(); q(-.9, .5, .9, hh - .5, L ? LAMP : "#3a4658", { glow: L, off: .03 }); }) }));
    part(X + 22, 4, E + 8, { w: 3, d: 3, h: 5, c: "#7a4a3c", top: "#dfe2ee", bias: -.6 }); }
  // west wing: a lower block stepping down at the left end, with its own roof
  part(-70, 4, 0, { w: 34, d: 24, h: 22, c: mix(BRK, "#b86a4a", .3), top: "#8a4a3a", dec: (fc, P) => mkdec(fc, P, -12.05, (q, pg, ln, PP) => {
    q(-17, 0, 17, 3, "#6a4638"); q(-17, 21.4, 17, 22, STN, { off: .02 });
    for (let f = 0; f < 2; f++) { const v0 = 5.4 + f * 8.4, v1 = v0 + 4.6;
      for (let u = -14; u <= 14; u += 4.4) { const L = winLit();
        q(u - 1.2, v0 - .25, u + 1.2, v1 + .25, "#e6dcc6", { off: .02 }); q(u - .95, v0, u + .95, v1, L ? LAMP : "#3a4658", { glow: L, off: .04 });
        if (L) LITW.push(PP([u, (v0 + v1) / 2, -12.3])); } } }) });
  { const P = HF.P, X = -70, Z = 4, HW = 17.8, D0 = 12.8, E = 22, RH = 7, RC = mix("#7a4a3c", SNOW, .42);
    w.add([{ P: [[X - HW, E, Z - D0], [X + HW, E, Z - D0], [X + HW - 9, E + RH, Z], [X - HW + 9, E + RH, Z]].map(P), c: RC, seam: true },
      { P: [[X - HW, E, Z + D0], [X + HW, E, Z + D0], [X + HW - 9, E + RH, Z], [X - HW + 9, E + RH, Z]].map(P), c: RC, seam: true },
      { P: [[X - HW, E, Z - D0], [X - HW, E, Z + D0], [X - HW + 9, E + RH, Z]].map(P), c: mix(RC, "#000000", .1) },
      { P: [[X + HW, E, Z - D0], [X + HW, E, Z + D0], [X + HW - 9, E + RH, Z]].map(P), c: mix(RC, "#000000", .1) }], { center: P([X, 8, Z]), bias: -.5 }); }
  // the tower: brick shaft with slit windows, stone bands, an open belfry stage, a verdigris hood, spire, three crowns
  { const TX = 33, TZ = -9, tower = (ly, o) => part(TX, TZ, ly, o);
    tower(0, { w: 12, d: 12, h: 63, c: NIGHT ? "#a05c3c" : "#8e4630", top: NIGHT ? "#8a4e34" : "#7a3a2a", glow: NIGHT, dec: (fc, P) => mkdec(fc, P, -6.05, (q, pg, ln, PP) => {
      for (let v = 2; v < 62; v += 1.5) ln([[-6, v], [6, v]], "#722f20", .05, { op: .3, min: .3 });
      [14, 30, 46].forEach(v => q(-6.2, v, 6.2, v + .7, STN, { off: .02 }));
      [8, 22, 38, 54].forEach(v => [-2.4, 2.4].forEach(u => { const L = NIGHT ? rw() < .55 : false; q(u - .4, v, u + .4, v + 4, L ? LAMP : "#2a2e3c", { glow: L, off: .04 }); if (L) LITW.push(PP([u, v + 2, -6.3])); })); }) });
    tower(63, { w: 13.2, d: 13.2, h: 2.6, c: STN, top: "#b8a888" });
    tower(65.6, { w: 9, d: 9, h: 14, c: NIGHT ? "#e4cc98" : "#d6c6a4", top: NIGHT ? "#c8aa78" : "#a89878", glow: NIGHT, dec: (fc, P) => mkdec(fc, P, -4.55, (q, pg) => {
      [-2.7, 0, 2.7].forEach(u => pg([[u - .95, 1], [u + .95, 1], [u + .95, 9.6], [u, 11.4], [u - .95, 9.6]], NIGHT ? "#ffcf80" : "#2c3040", { glow: NIGHT, off: .04 })); }) });
    const wc = HP([TX, 0, TZ]);
    w.cyl({ x: wc[0], z: wc[2], y: wc[1] + 79.6, r0: 5.8, r1: 5.8, h: 1.2, n: 8, c: "#c8b898", rot: Math.PI / 8 });
    w.cyl({ x: wc[0], z: wc[2], y: wc[1] + 80.8, r0: 5.4, r1: 2.6, h: 6, n: 8, c: "#58907e", rot: Math.PI / 8 });
    w.cyl({ x: wc[0], z: wc[2], y: wc[1] + 86.8, r0: 2.6, r1: 2.6, h: 2.4, n: 8, c: "#d8b448", rot: Math.PI / 8 });
    w.cyl({ x: wc[0], z: wc[2], y: wc[1] + 89.2, r0: 3.2, r1: .8, h: 5.6, n: 8, c: "#58907e", rot: Math.PI / 8 });
    w.line([[wc[0], wc[1] + 94.8, wc[2]], [wc[0], wc[1] + 100, wc[2]]], "#58907e", .34);
    w.sprite({ x: wc[0], z: wc[2] - 1, y: wc[1] + 100, bias: -10, fn: (px, py, k) => {       // Tre Kronor: three gilded crowns on the spire
      let g = NIGHT ? glowDot(5, .8)(px, py - k * 2.4, k) : "";
      [[-1.5, 1], [0, 1.25], [1.5, 1]].forEach(([dx, sc]) => { const cx = px + dx * k * .9, bw = k * .62 * sc, hh = k * 1.6 * sc;
        g += `<path d="M${F(cx - bw)},${F(py - k * .6)} L${F(cx - bw)},${F(py - hh * .75)} L${F(cx - bw * .5)},${F(py - hh * .55)} L${F(cx)},${F(py - hh)} L${F(cx + bw * .5)},${F(py - hh * .55)} L${F(cx + bw)},${F(py - hh * .75)} L${F(cx + bw)},${F(py - k * .6)}Z" fill="${NIGHT ? "#ffe08a" : T("#e8c050")}"/>`; });
      return g; } });
    if (NIGHT) STREAKS.push([wc[0], 4, wc[2] - 6.4, 1.2]); }

  /* ---------- bare lindens along the quay walk, lamp posts, bollards ---------- */
  const tree = (px, py, k, fog, rr, Ht, bulbs) => {
    const C = c => T(mix(c, HZ, fog * 1.2)), buckets = {}, tips = [];
    const add = (wd, d) => { const key = Math.max(.35, Math.round(wd * 4) / 4); (buckets[key] = buckets[key] || []).push(d); };
    const br = (x, y, ang, len, wd, dep) => {
      const bend = (rr() - .5) * .25, x1 = x + Math.cos(ang) * len, y1 = y - Math.sin(ang) * len, mx = x + Math.cos(ang + bend) * len * .5, my = y - Math.sin(ang + bend) * len * .5;
      add(wd, `M${F(x)},${F(y)} Q${F(mx)},${F(my)} ${F(x1)},${F(y1)}`);
      if (dep <= 0 || len * k < 1.2) { tips.push([x1, y1]); return; }
      const nk = dep > 4 ? 2 + (rr() < .4 ? 1 : 0) : 2;
      for (let i = 0; i < nk; i++) { const a = ang + (i - (nk - 1) / 2) * (.5 + rr() * .35) + (rr() - .5) * .25;
        br(x1, y1, Math.max(.25, Math.min(Math.PI - .25, a)), len * (.66 + rr() * .14), wd * .62, dep - 1); } };
    const tH = Ht * .3 * k;
    add(Ht * .055 * k, `M${F(px)},${F(py)} L${F(px + (rr() - .5) * 2)},${F(py - tH)}`);
    const nl = 3 + Math.floor(rr() * 2);
    for (let i = 0; i < nl; i++) br(px, py - tH, Math.PI / 2 + (i - (nl - 1) / 2) * .42 + (rr() - .5) * .2, Ht * .26 * k, Ht * .03 * k, 6);
    let g = `<ellipse cx="${F(px + 3)}" cy="${F(py)}" rx="${F(Ht * k * .08)}" ry="${F(Math.max(1, k * .12))}" fill="#000" opacity=".2"/>`;
    Object.keys(buckets).sort((a, b) => b - a).forEach(wk => { const d = buckets[wk].join("");
      g += `<path d="${d}" stroke="${C(+wk > 2 ? "#40382f" : "#50483f")}" stroke-width="${wk}" fill="none" stroke-linecap="round"/>`;
      if (+wk > 1.2) g += `<path d="${d}" stroke="${C("#e6eaf4")}" stroke-width="${F(wk * .32)}" fill="none" stroke-linecap="round" transform="translate(${F(-wk * .1)},${F(-wk * .22)})" opacity=".75"/>`; });
    g += `<g opacity=".4">` + tips.filter((_, i) => i % 2 === 0).map(([x, y]) => `<path d="M${F(x)},${F(y)} l${F((rr() - .5) * k * .9)},${F(-k * (.3 + rr() * .5))}" stroke="${C("#5a5048")}" stroke-width=".6"/>`).join("") + `</g>`;
    if (bulbs && NIGHT) tips.forEach(([x, y], i) => { if (i % 3 === 0) g += `<circle cx="${F(x)}" cy="${F(y + 2)}" r="1.5" fill="#ffe2a0" opacity=".9"/>`; });
    return `<g filter="url(#shTwig)">${g}</g>`; };
  [-310, -262, -214, -170, -128, -96, 70, 100, 134, 168, 212, 256, 300].forEach((x, i) => {
    const rr = rng(seed + 900 + i);
    w.sprite({ x: x + (rr() - .5) * 4, z: 360 + rr() * 14, y: QT + .25, fn: (px, py, k, fog) => tree(px, py, k, fog, rr, 11 + rr() * 4, i % 2 === 0) }); });
  [-300, -230, -160, -90, 85, 150, 220, 290].forEach(x => {
    w.sprite({ x, z: 352.5, y: QT, fn: (px, py, k) => { const hp = 4.6 * k, gc = T("#24382e");
      return `<path d="M${F(px - k * .12)},${F(py)} L${F(px - k * .06)},${F(py - hp)} L${F(px + k * .06)},${F(py - hp)} L${F(px + k * .12)},${F(py)}Z" fill="${gc}"/>` +
        `<path d="M${F(px - k * .3)},${F(py - hp)} L${F(px + k * .3)},${F(py - hp)} L${F(px + k * .22)},${F(py - hp - k * .75)} L${F(px - k * .22)},${F(py - hp - k * .75)}Z" fill="${NIGHT ? "#ffe0a0" : T("#d8d0b4")}"/>` +
        `<path d="M${F(px - k * .32)},${F(py - hp - k * .75)} L${F(px)},${F(py - hp - k * 1.05)} L${F(px + k * .32)},${F(py - hp - k * .75)}Z" fill="${gc}"/>` +
        (NIGHT ? glowDot(1.8, .9)(px, py - hp - k * .4, k) : ""); } });
    if (NIGHT) STREAKS.push([x, QT + 5, 352.5, 1]); });
  for (let x = -330; x < 340; x += 7.5) w.sprite({ x, z: 349, y: QT, bias: -.6, fn: (px, py, k) => `<rect x="${F(px - k * .16)}" y="${F(py - k * .7)}" width="${F(k * .32)}" height="${F(k * .7)}" rx="${F(k * .1)}" fill="${T("#3a3a44")}"/><rect x="${F(px - k * .18)}" y="${F(py - k * .78)}" width="${F(k * .36)}" height="${F(k * .16)}" rx="${F(k * .08)}" fill="${T(SNOW)}"/>` });

  /* ---------- timber mooring piles with gulls, ice floes, the steamer ---------- */
  [[-22, 128, 3.6], [-19.2, 129.5, 3.1], [-16.6, 127.6, 3.4], [30, 215, 3.4], [33, 214, 3.0]].forEach(([x, z, hh], i) => {
    w.cyl({ x, z, y: 0, r0: .34, r1: .3, h: hh, n: 8, c: "#4a3a30", top: SNOW });
    if (i === 1 || i === 3) w.sprite({ x, z: z - .2, y: hh, bias: -.5, fn: (px, py, k) => `<g fill="${T("#f2f2f4")}"><ellipse cx="${F(px)}" cy="${F(py - k * .32)}" rx="${F(k * .42)}" ry="${F(k * .26)}"/><circle cx="${F(px - k * .34)}" cy="${F(py - k * .58)}" r="${F(k * .16)}"/><path d="M${F(px + k * .3)},${F(py - k * .36)} L${F(px + k * .78)},${F(py - k * .26)} L${F(px + k * .3)},${F(py - k * .22)}Z" fill="${T("#8a8a92")}"/></g><path d="M${F(px - k * .5)},${F(py - k * .6)} l${F(-k * .22)},${F(k * .05)}" stroke="${T("#e0a030")}" stroke-width="${F(Math.max(.8, k * .07))}"/>` }); });
  for (let i = 0; i < 46; i++) { const z = 62 + Math.pow(rf(), 1.5) * 280, x = (rf() - .5) * z * 1.75, sz = .9 + rf() * 2.6, flat = .22 + rf() * .1;
    w.sprite({ x, z, y: 0, noRefl: true, bias: -2, fn: (px, py, k) => `<g><ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * sz)}" ry="${F(Math.max(.8, k * sz * flat * .22))}" fill="${T("#dfe8f0")}" opacity=".85"/><ellipse cx="${F(px - k * sz * .12)}" cy="${F(py - k * sz * flat * .04)}" rx="${F(k * sz * .8)}" ry="${F(Math.max(.5, k * sz * flat * .12))}" fill="${T("#ffffff")}" opacity=".7"/></g>` }); }
  { const BX = -66, BZ = 150, HULL = "#f2eee6", { P } = w.frame({ x: BX, z: BZ, y: 0 });        // a white archipelago steamer, bow right
    const st = [[-10, 1.3, 1.9], [-9.2, 1.9, 1.85], [-6, 2.2, 1.8], [-1, 2.3, 1.8], [4, 2.25, 1.85], [7.4, 1.8, 2.0], [9.4, 1.0, 2.35], [10.4, .2, 2.7]];
    const faces = [];
    for (let i = 0; i < st.length - 1; i++) [-1, 1].forEach(sd => { const a = st[i], b = st[i + 1];
      faces.push({ P: [[a[0], -.4, sd * a[1] * .85], [b[0], -.4, sd * b[1] * .85], [b[0], b[2], sd * b[1]], [a[0], a[2], sd * a[1]]].map(P), c: HULL,
        dec: [{ ln: .22, min: .8, c: "#1e2630", P: [[a[0], .35, sd * a[1] * 1.01], [b[0], .35, sd * b[1] * 1.01]].map(P) },
              { ln: .12, min: .6, c: "#a82a24", P: [[a[0], a[2] - .1, sd * a[1] * 1.01], [b[0], a[0] === b[0] ? b[2] - .1 : b[2] - .1, sd * b[1] * 1.01]].map(P) }] }); });
    faces.push({ P: [[-10, -.4, -1.1], [-10, -.4, 1.1], [-10, 1.9, 1.3], [-10, 1.9, -1.3]].map(P), c: HULL });
    faces.push({ P: [...st.map(([x, hb, y]) => [x, y - .12, -hb * .96]), ...st.slice().reverse().map(([x, hb, y]) => [x, y - .12, hb * .96])].map(P), c: "#b0a088", up: true });
    const hull = w.add(faces, { center: P([0, 1, 0]) });
    const after = (o, d = .2) => { o.key = hull.key - d; return o; };
    const winRow = (Pc, u0, u1, n, y0, y1, zz) => { const out = [];
      for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * (i + .18) / n, b = u0 + (u1 - u0) * (i + .82) / n, L = NIGHT || i % 3 === 1;
        out.push({ P: [[a, y0, zz], [b, y0, zz], [b, y1, zz], [a, y1, zz]].map(Pc), c: L ? LAMP : "#3a4a5a", glow: L }); }
      return out; };
    after(w.box({ x: BX - 1.2, z: BZ, y: 1.9, w: 12, d: 3.4, h: 1.9, c: "#f6f2ea", top: "#c8b8a0", dec: (fc, Pc) => { fc[0].dec = winRow(Pc, -5.6, 5.6, 9, .6, 1.5, -1.72); } }));
    after(w.box({ x: BX - .6, z: BZ, y: 3.8, w: 7, d: 2.8, h: 1.7, c: "#f6f2ea", top: "#b8a890", dec: (fc, Pc) => { fc[0].dec = winRow(Pc, -3.2, 3.2, 5, .5, 1.3, -1.42); } }), .3);
    after(w.cyl({ x: BX - 1.4, z: BZ, y: 3.8, r0: .6, r1: .5, h: 3.6, n: 12, c: "#1e1e24", top: "#0e0e12" }), .4);
    after(w.cyl({ x: BX - 1.4, z: BZ, y: 5.3, r0: .56, r1: .55, h: .7, n: 12, c: "#d8b030", top: false }), .45);
    after(w.line([P([5.6, 1.9, 0]), P([5.6, 8.4, 0])], "#e8e2d4", .12), .3);
    after(w.add([{ P: [P([5.6, 8.2, 0]), P([9.8, 2.6, 0])], c: "#2a2a2a", ln: .03, min: .5 }, { P: [P([5.6, 8.2, 0]), P([-9.8, 2.2, 0])], c: "#2a2a2a", ln: .03, min: .5 }]), .5);
    after(w.sprite({ x: P([5.6, 0, 0])[0], z: P([5.6, 0, 0])[2] - .1, y: 8.0, bias: -1, fn: (px, py, k) => `<path d="M${F(px)},${F(py)} l${F(-k * 1.6)},${F(k * .18)} l${F(k * .25)},${F(k * .45)} l${F(-k * .25)},${F(k * .5)} l${F(k * 1.6)},${F(-k * .3)}Z" fill="${T("#2a5aa0")}"/><path d="M${F(px - k * .55)},${F(py + k * .15)} v${F(k * 1.1)} M${F(px - k * 1.6)},${F(py + k * .5)} h${F(k * 1.5)}" stroke="${T("#f0d030")}" stroke-width="${F(Math.max(.8, k * .14))}"/>` }), .7);   // Swedish flag
    if (NIGHT) STREAKS.push([BX - 1.2, 3, BZ - 1.7, .9], [BX + 3, 3, BZ - 1.7, .6]); }

  /* ---------------- assemble ---------------- */
  s += `<rect x="0" y="${WY - 1}" width="${W}" height="${H - WY + 1}" fill="url(#shWater)"/>`;
  s += `<g opacity="${NIGHT ? .66 : .5}" filter="url(#shRipple)">${w.draw({ mirror: true })}</g>`;
  for (let k = 0; k < 220; k++) { const y = WY + 4 + Math.pow(rg(), .75) * (H - WY - 4), t = (y - WY) / (H - WY);
    s += `<rect x="${F(rg() * W)}" y="${F(y)}" width="${F(20 + rg() * 110 * (.3 + t))}" height="${F(.8 + t * 1.6)}" rx="1" fill="${NIGHT ? (rg() < .4 ? "#6a6a9a" : "#060a1e") : (rg() < .5 ? "#f0dcd0" : "#1e2a36")}" opacity="${F(.06 + rg() * .12)}"/>`; }
  if (NIGHT) { s += `<g filter="url(#shWave)">`;
    [...STREAKS, ...LITW.filter((_, i) => i % 5 === 0).map(p => [p[0], p[1] - QT, p[2], .3])].forEach(([x, y, z, a]) => {
      const p = w.proj([x, -y, z]), top = w.proj([x, 0, z])[1], wd = Math.max(3, FL / z * .9 * a);
      if (p[0] < -40 || p[0] > W + 40) return;
      s += `<rect x="${F(p[0] - wd / 2)}" y="${F(top)}" width="${F(wd)}" height="${F(Math.min(H - top, (p[1] - top) * 1.6 + 30))}" fill="url(#shStreak)" opacity="${F(.5 * a + .15)}"/>`; });
    s += `</g>`; }
  s += w.draw();
  if (NIGHT) s += `<defs><linearGradient id="shDark" x1="0" y1="${WY + 40}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".3"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#shDark)"/>`;
  else s += `<rect width="${W}" height="${H}" fill="url(#shLight)" style="mix-blend-mode:soft-light"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#shPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
