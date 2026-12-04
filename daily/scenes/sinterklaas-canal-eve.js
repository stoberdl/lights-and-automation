/* Sinterklaas Canal Eve: an Amsterdam canal on 5 December (pakjesavond, Sinterklaas evening).
   Seen from the water across a canal: a row of tall, narrow brick canal houses with step, neck, bell
   and cornice gables, white window frames and hoist beams; bare elms, lamp posts and parked bicycles
   along the quay; a brick hump bridge outlined in bulbs over the mouth of a side canal; a church tower
   (Westertoren-style crown) rising over the low roofs behind; and Sinterklaas's steamboat moored at the
   quay, red hull, white deckhouse, striped funnel, pennants and a deck load of wrapped presents.
   (opts.houseboat adds a green houseboat in the near left corner, a clog and carrot on its deck.)
   Day is a mild late afternoon (low sun off the left edge); night is moonless, lit windows, bulbs,
   lamp reflections streaking the water and a warm city glow on the horizon. No people.
   All land and objects are placed in metres with world3d(); the eye is 2.5 m above the water.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d() and noise2() from
   reference/scene-helpers.js.  opts.part = "sky" | "clouds" | "land".            */
function sinterklaasCanalEveArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 5120;
  const r = rng(seed), rs = rng(seed + 5), rh = rng(seed + 11), rt = rng(seed + 23), rg = rng(seed + 31), rb = rng(seed + 47);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 455, EYE = 2.5, FL = 1900, QY = 1.5, QZ = 108, FZ = 116;
  const T = c => NIGHT ? mix(mix(c, "#6a78a8", .38), "#0a1030", .6) : c;
  const HZ = NIGHT ? "#3a2c4a" : "#ead2b2", RIM = NIGHT ? "#a0a8d0" : "#ffe2b8", LAMP = "#ffc464", SHADE = NIGHT ? "#04081a" : "#4a3e5e";

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#030820"/><stop offset=".55" stop-color="#101c48"/><stop offset=".85" stop-color="#2c2a58"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#5a7cac"/><stop offset=".45" stop-color="#93acc8"/><stop offset=".8" stop-color="#d8c8bc"/><stop offset="1" stop-color="#f2d2a6"/>`;
  const LX = -120, LY = 330;
  const light = NIGHT
    ? `<stop offset="0" stop-color="#ff9a50" stop-opacity="0"/><stop offset="1" stop-color="#ff9a50" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0c8" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd8a0" stop-opacity=".45"/><stop offset=".6" stop-color="#f4c090" stop-opacity=".12"/><stop offset="1" stop-color="#f4c090" stop-opacity="0"/>`;
  let s = `<defs id="skDefs">
    <linearGradient id="skSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="skLight" cx="${LX}" cy="${LY}" r="1700" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="skCity" x1="0" y1="${WY - 200}" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ff9a58" stop-opacity="0"/><stop offset="1" stop-color="#ff9a58" stop-opacity="${NIGHT ? .38 : 0}"/></linearGradient>
    <linearGradient id="skWater" x1="0" y1="${WY}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">${NIGHT
      ? `<stop offset="0" stop-color="#2a2444"/><stop offset=".3" stop-color="#121a3a"/><stop offset="1" stop-color="#060a1e"/>`
      : `<stop offset="0" stop-color="#b8a894"/><stop offset=".25" stop-color="#6e7a78"/><stop offset="1" stop-color="#2a3a40"/>`}</linearGradient>
    <radialGradient id="skGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffa840" stop-opacity=".32"/><stop offset="1" stop-color="#ffa840" stop-opacity="0"/></radialGradient>
    <linearGradient id="skStreak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc870" stop-opacity=".7"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></linearGradient>
    <filter id="skCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="3" seed="41" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="36" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="skPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .42  0 0 0 0 .4  0 0 0 .6 0"/></filter>
    <filter id="skSoft"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="skTwig" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="2" seed="17" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="skRipple" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".003 .11" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.5"/></filter>
    <filter id="skWave" x="-20%" y="-5%" width="140%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05 .35" numOctaves="2" seed="13" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#skSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 380; i++) { const x = rs() * W, y = Math.pow(rs(), 1.4) * 330;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(.45 + rs() * .7)}" fill="${rs() < .2 ? "#ffe8c8" : "#e4e8ff"}" opacity="${F(Math.max(.08, .2 + rs() * .55 * (1 - y / 360)))}"/>`; }
    s += `<rect width="${W}" height="${WY}" fill="url(#skCity)"/>`;
  } else s += `<rect width="${W}" height="${H}" fill="url(#skLight)"/>`;
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: broken stratocumulus, lit from below-left ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#skCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 12; k++) { const t = k / 11; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .05 * (.5 + rs() * .8), w * (.06 + rs() * .05)]); }
    if (NIGHT) {
      c += `<ellipse cx="${x}" cy="${F(y + w * .02)}" rx="${F(w * .56)}" ry="${F(w * .04)}" fill="#3a3456" opacity=".55"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly + R * .3)}" rx="${F(R * 1.1)}" ry="${F(R * .42)}" fill="#5a4660" opacity=".45"/>`);
    } else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .04)}" rx="${F(w * .56)}" ry="${F(w * .045)}" fill="#8a8aa4" opacity=".7"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .3)}" rx="${F(R * 1.25)}" ry="${F(R * .55)}" fill="#b4acb8" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.02)}" ry="${F(R * .5)}" fill="#e4d4cc" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly + R * .22)}" rx="${F(R * .6)}" ry="${F(R * .2)}" fill="#ffd8a8" opacity=".8"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? .9 : .78}">` + cloud(480, 120, 520, "drift1") + cloud(1180, 70, 300, "drift2") + cloud(1860, 150, 560, "drift3") + cloud(2420, 70, 300, "drift1") + cloud(980, 205, 260, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const LIGHTV = NIGHT ? [.2, .7, -.6] : [-.7, .4, -.6];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: .0011,
    shadow: SHADE, rim: RIM, shade: .45, hi: .14, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed);
  const sx = (x, z) => 1280 + FL * x / z;
  const glowDot = (rad, op) => (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(2, k * rad))}" fill="url(#skGlow)" opacity="${op}"/>`;
  const STREAKS = [];                    // [x, y, z, strength] lights that streak on the water at night

  /* ---------- the church tower behind the roofs (brick shaft, stone stages, crown) ---------- */
  { const TX = 4, TZ = 360;
    w.box({ x: TX, z: TZ, y: 0, w: 9, d: 9, h: 30, c: "#7a4a36", top: "#5a3a2e" });
    w.box({ x: TX, z: TZ, y: 30, w: 7.4, d: 7.4, h: 9, c: "#d8ccb4", top: "#9a9080", dec: (fc, P) => { fc[0].dec = [{ P: [[-1, 1, -3.75], [1, 1, -3.75], [1, 4, -3.75], [-1, 4, -3.75]].map(p => P(p)), c: "#3a3a44" }]; } });
    w.cyl({ x: TX, z: TZ, y: 39, r0: 3.4, r1: 3.4, h: 6, n: 8, c: "#cfc2a8", rot: Math.PI / 8 });
    w.cyl({ x: TX, z: TZ, y: 45, r0: 2.6, r1: 2.6, h: 5, n: 8, c: "#3a5a8a", rot: Math.PI / 8 });       // blue stage
    w.cyl({ x: TX, z: TZ, y: 50, r0: 2.6, r1: 1.4, h: 3, n: 8, c: "#c8a040", rot: Math.PI / 8 });       // gilt shoulder
    w.cyl({ x: TX, z: TZ, y: 53, r0: 1.4, r1: 1.4, h: 3, n: 8, c: "#3a5a8a", rot: Math.PI / 8 });
    w.cyl({ x: TX, z: TZ, y: 56, r0: 1.5, r1: .05, h: 7, n: 8, c: "#2e4a72", rot: Math.PI / 8 });
    w.line([[TX, 63, TZ], [TX, 65.5, TZ]], "#e0b850", .35);
    w.sprite({ x: TX, z: TZ - 1, y: 59.5, bias: -10, fn: (px, py, k) => `<path d="M${F(px)},${F(py - k * 2.2)} L${F(px + k * 1.2)},${F(py)} L${F(px)},${F(py + k * .6)} L${F(px - k * 1.2)},${F(py)}Z" fill="${T("#e8c050")}"/>` });   // the imperial crown, gilt
    // clock faces on the stone stage
    w.sprite({ x: TX, z: TZ - 3.8, y: 34.5, bias: -2, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 1.5)}" fill="${NIGHT ? "#ffe0a0" : T("#2a3a5a")}"/><circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 1.5)}" fill="none" stroke="${T("#e0b850")}" stroke-width="${F(Math.max(.6, k * .2))}"/>` });
    // a roofscape band behind the canal row (only shows in gaps and over the low houses)
    for (let i = 0; i < 40; i++) { const x = -240 + i * 12.5 + (r() - .5) * 4, z = 240 + r() * 90;
      if (Math.abs(x - TX) < 8 && z > TZ - 15) continue;
      w.house({ x, z, y: 0, yaw: 0, w: 9 + r() * 4, d: 12, h: 11 + r() * 6, rh: 4 + r() * 3, gable: r() < .6, wall: ["#6a3a2e", "#5a4038", "#8a6a50", "#4a4048"][i % 4], roof: "#3a3030", trim: "#e8e0d0", rng: r, door: false, shingle: false, ao: false, clap: false, winGap: 2.4 }); } }

  /* ---------- the quay walls and the side canal ---------- */
  const QB = "#6e4232", QT = "#8a7c6e";
  const quayDec = (fc, P, x0, x1) => { fc[0].dec = [{ P: [[x0, -.25, 0], [x1, -.25, 0], [x1, .15, 0], [x0, .15, 0]].map(([a, b]) => P([a, b, -4.05])), c: "#2e3a2a", op: .8 }]; };
  w.box({ x: -72, z: 112, y: -.6, w: 76, d: 8, h: QY + .6, c: QB, top: QT, wet: true, dec: (fc, P) => quayDec(fc, P, -38, 38) });
  w.box({ x: 45, z: 112, y: -.6, w: 130, d: 8, h: QY + .6, c: QB, top: QT, wet: true, dec: (fc, P) => quayDec(fc, P, -65, 65) });
  w.box({ x: -36, z: 260, y: -.6, w: 4, d: 296, h: QY + .6, c: QB, top: QT, wet: true });
  w.box({ x: -18, z: 260, y: -.6, w: 4, d: 296, h: QY + .6, c: QB, top: QT, wet: true });

  /* ---------- canal houses ---------- */
  const BRICK = ["#6e3426", "#7a3c2a", "#5e2e24", "#8a4a32", "#3a3a3e", "#e2d8c0", "#5a5a4a", "#b8844a", "#6a7480", "#4a2e2a", "#7e4a3a", "#d8c8a4"];
  const DOORS = ["#1e3a2e", "#2a2a30", "#6a1e1a", "#1e2a44", "#3a4a2e"];
  const gableOutline = (type, hw, Hc, gh, rr) => {        // points from the right eave round to the left eave, above Hc
    const P = [];
    if (type === "step") { const n = 3 + (rr() < .5 ? 1 : 0), nw = .85, st = (hw - nw) / n, sh = gh / (n + .35);
      for (let i = 0; i < n; i++) { P.push([hw - st * i, Hc + sh * (i + 1)], [hw - st * (i + 1), Hc + sh * (i + 1)]); }
      P.push([nw, Hc + gh], [-nw, Hc + gh]);
      for (let i = n - 1; i >= 0; i--) { P.push([-hw + st * (i + 1), Hc + sh * (i + 1)], [-hw + st * i, Hc + sh * (i + 1)]); } }
    else if (type === "neck") { const nw = hw * .42;
      P.push([hw, Hc + .3]); for (let k = 1; k <= 6; k++) { const t = k / 6; P.push([hw - (hw - nw) * Math.sin(t * Math.PI / 2), Hc + .3 + gh * .45 * (1 - Math.cos(t * Math.PI / 2))]); }
      P.push([nw, Hc + gh * .82], [nw + .25, Hc + gh * .82], [0, Hc + gh + .25], [-nw - .25, Hc + gh * .82], [-nw, Hc + gh * .82]);
      for (let k = 6; k >= 1; k--) { const t = k / 6; P.push([-(hw - (hw - nw) * Math.sin(t * Math.PI / 2)), Hc + .3 + gh * .45 * (1 - Math.cos(t * Math.PI / 2))]); }
      P.push([-hw, Hc + .3]); }
    else if (type === "bell") { const prof = [[1, 0], [.86, .1], [.74, .26], [.66, .48], [.6, .66], [.48, .82], [.28, .94], [0, 1]];
      prof.forEach(([u, v]) => P.push([hw * u, Hc + gh * v])); P.push([0, Hc + gh + .3]); prof.slice().reverse().forEach(([u, v]) => P.push([-hw * u, Hc + gh * v])); }
    else if (type === "spout") { P.push([hw, Hc + .2], [hw * .42, Hc + gh * .62], [hw * .42, Hc + gh * .8], [0, Hc + gh], [-hw * .42, Hc + gh * .8], [-hw * .42, Hc + gh * .62], [-hw, Hc + .2]); }
    else { const ch = .9;                                   // cornice (lijstgevel) with a small attic crest
      P.push([hw + .15, Hc], [hw + .15, Hc + ch], [hw * .32, Hc + ch], [hw * .22, Hc + ch + 1.1], [0, Hc + ch + 1.5], [-hw * .22, Hc + ch + 1.1], [-hw * .32, Hc + ch], [-hw - .15, Hc + ch], [-hw - .15, Hc]); }
    return P; };
  const canalHouse = o => {
    const rr = o.rng, { P } = w.frame({ x: o.x, z: o.z, y: o.y ?? QY, yaw: o.yaw || 0 }), hw = o.wd / 2;
    const fh = o.fh, Hc = .8 + 3.6 + fh * (o.nf - 1), gh = o.gh, wall = o.wall, trim = o.trim || "#f2eee6", stone = o.stone || "#ddd2ba";
    const outline = [[-hw, 0], [hw, 0], [hw, Hc], ...gableOutline(o.type, hw, Hc, gh, rr), [-hw, Hc]];
    const dec = [], q = (u0, v0, u1, v1, c, ex = {}) => dec.push({ P: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => P([u, v, -(ex.off ?? .05)])), c, ...ex });
    const ln = (pts, c, wd, ex = {}) => dec.push({ P: pts.map(([u, v, d]) => P([u, v, -(d ?? .08)])), c, ln: wd, min: ex.min ?? .4, ...ex });
    // brick coursing: faint dark lines
    if (!o.plaster) for (let v = 1.2; v < Hc; v += .9) ln([[-hw, v], [hw, v]], mix(wall, "#000000", .3), .03, { op: .35, min: .3 });
    // plinth and stoop
    q(-hw, 0, hw, .8, mix(wall, "#2a2420", .45));
    const nb = o.wd > 8 ? 4 : o.wd > 5.6 ? 3 : 2, bay = o.wd / nb, door = Math.floor(rr() * nb);
    const lit = () => NIGHT ? rr() < .62 : rr() < .1;
    const win = (u, v0, v1, ww, frame) => { const L = lit();
      q(u - ww / 2 - .1, v0 - .1, u + ww / 2 + .1, v1 + .12, frame);
      q(u - ww / 2, v0, u + ww / 2, v1, L ? (rr() < .3 ? "#ffd890" : LAMP) : "#3a4654", { glow: L, off: .07 });
      if (!L) q(u - ww / 2, (v0 + v1) * .5, u, v1, "#b8c8d8", { off: .08, op: .28 });
      ln([[u, v0, .09], [u, v1, .09]], frame, .07, { min: .5 }); ln([[u - ww / 2, (v0 + v1) * .55, .09], [u + ww / 2, (v0 + v1) * .55, .09]], frame, .06, { min: .4 });
      if (L) LITW.push(P([u, (v0 + v1) / 2, -.3])); };
    for (let b = 0; b < nb; b++) { const u = -hw + bay * (b + .5);
      if (b === door) { q(u - .62, .8, u + .62, 3.5, trim); q(u - .5, .8, u + .5, 3.0, DOORS[Math.floor(rr() * DOORS.length)], { off: .07 }); q(u - .5, 3.08, u + .5, 3.42, NIGHT ? LAMP : "#4a5664", { off: .07, glow: NIGHT });
        q(u - .7, 0, u + .7, .8, mix(stone, "#000000", .15), { off: .3 }); }
      else win(u, 1.2, 3.6, Math.min(1.15, bay * .58), trim); }
    for (let f = 1; f < o.nf; f++) { const v0 = .8 + 3.6 + fh * (f - 1) + .55, v1 = v0 + fh * .66;
      for (let b = 0; b < nb; b++) win(-hw + bay * (b + .5), v0, v1, Math.min(1.05, bay * .52), trim); }
    // cornice band at the eaves
    ln([[-hw, Hc + .05], [hw, Hc + .05]], stone, .22, { min: .7 });
    // windows in the gable, hoist beam and hook
    const gTop = o.type === "cornice" ? Hc + .9 : Hc + gh;
    if (o.type !== "cornice") { const v0 = Hc + .5, v1 = Hc + Math.min(gh * .5, 2.1); if (v1 - v0 > .8) win(0, v0, v1, .9, trim);
      if (gh > 3.6 && o.type !== "spout") { const u0 = o.type === "step" ? .5 : .45; win(-hw * u0, Hc + .5, Hc + 1.9, .6, trim); win(hw * u0, Hc + .5, Hc + 1.9, .6, trim); } }
    else { for (let b = 0; b < nb; b++) { const u = -hw + bay * (b + .5); q(u - .35, Hc + .2, u + .35, Hc + .65, stone, { off: .07 }); } }   // attic vents in the frieze
    const hb = gTop - (o.type === "cornice" ? .3 : .9);
    ln([[0, hb, .05], [0, hb, 1.1]], "#3a2a22", .16, { min: .8 });
    ln([[0, hb, 1.05], [0, hb - .6, 1.05]], "#202024", .04, { min: .4 });
    // stone edging up the gable
    const go = outline.slice(2, outline.length);
    dec.push({ P: go.map(([u, v]) => P([u, v, -.09])), c: o.type === "bell" || o.type === "neck" ? stone : mix(stone, wall, .25), ln: .18, min: .7 });
    if (o.type === "neck" || o.type === "bell") { ln([[-hw * .45, Hc + gh * .82 - .05], [hw * .45, Hc + gh * .82 - .05]], stone, .14); }
    // façade, then a body behind it with a pitched roof (its sides show where neighbours are lower)
    const face = { P: outline.slice().reverse().map(([u, v]) => P([u, v, 0])), c: wall, dec };
    const D = o.d || 14, body = mix(wall, "#000000", .12), roof = o.roof || "#3a3434";
    const bf = [], b8 = [[-hw, 0, 0], [hw, 0, 0], [hw, 0, D], [-hw, 0, D], [-hw, Hc, 0], [hw, Hc, 0], [hw, Hc, D], [-hw, Hc, D]].map(P);
    [[1, 2, 6, 5], [3, 0, 4, 7]].forEach(qq => bf.push({ P: qq.map(i => b8[i]), c: body }));
    if (o.corner) { const sd = [];                // the side wall on the side canal gets windows too
      for (let f = 0; f < o.nf; f++) { const v0 = f ? .8 + 3.6 + fh * (f - 1) + .55 : 1.2, v1 = v0 + (f ? fh * .66 : 2.2);
        for (let zz = 2.2; zz < D - 1; zz += 2.8) { const L = NIGHT ? rr() < .6 : rr() < .1;
          sd.push({ P: [[zz - .62, v0 - .1], [zz + .62, v0 - .1], [zz + .62, v1 + .12], [zz - .62, v1 + .12]].map(([a, b]) => P([hw + .05, b, a])), c: trim },
                  { P: [[zz - .5, v0], [zz + .5, v0], [zz + .5, v1], [zz - .5, v1]].map(([a, b]) => P([hw + .08, b, a])), c: L ? LAMP : "#3a4654", glow: L }); } }
      bf[0].dec = sd; }
    const ry = Hc + Math.min(gh, 4.2) * .92;
    bf.push({ P: [[hw, Hc, .3], [hw, Hc, D], [0, ry, D], [0, ry, .3]].map(P), c: roof },
            { P: [[-hw, Hc, .3], [-hw, Hc, D], [0, ry, D], [0, ry, .3]].map(P), c: roof });
    w.add(bf, { center: P([0, Hc / 2, D / 2]) });
    const fo = w.add([face], { bias: -.3 });
    return { top: P([0, gTop, 0]), fo }; };
  const LITW = [];
  const maxTop = x => {                          // allowed height of a house top above the quay, by screen position
    const X = sx(x, FZ);
    if (X > 1120 && X < 1420) return 11.8;       // low under the church tower
    if (X > 860 && X < 1560) return 18.5;
    return 13.6; };
  const HOUSES = [];
  { let x = -92; while (x < 92) {
      if (x >= -34 && x < -20) { x = -20; continue; }                         // the side canal mouth
      let wd = 5.6 + rh() * 3.2; if (x < -34 && x + wd > -34) wd = -34 - x;   // the corner house fills up to it
      if (wd < 3.2) { x = -20; continue; }
      const xc = x + wd / 2;
      const lim = Math.min(maxTop(xc - wd / 2), maxTop(xc + wd / 2)), type = ["step", "neck", "bell", "cornice", "neck", "step", "cornice", "spout", "bell"][Math.floor(rh() * 9)];
      const gh = type === "cornice" ? 1.5 : 3.4 + rh() * 1.4, fh = 2.9 + rh() * .5;
      let nf = 5; while (nf > 2 && .8 + 3.6 + fh * (nf - 1) + gh > lim) nf--;
      const wall = BRICK[Math.floor(rh() * BRICK.length)];
      HOUSES.push({ x: xc, z: FZ + (rh() - .5) * .5, wd: wd - .04, nf, fh, gh, type, wall, plaster: wall === "#e2d8c0" || wall === "#d8c8a4" || wall === "#6a7480" || wall === "#3a3a3e",
        trim: wall === "#e2d8c0" || wall === "#d8c8a4" ? "#3a3a3e" : "#f2eee6", stone: wall === "#3a3a3e" ? "#e8e2d4" : "#ddd2ba", roof: rh() < .6 ? "#3a3434" : "#6a3a2e", rng: rng(seed + 300 + HOUSES.length) });
      x += wd; } }
  HOUSES.forEach(o => { if (Math.abs(o.x + o.wd / 2 + 34) < .3) o.corner = true; canalHouse(o); });
  // houses along the left bank of the side canal, facing it (+x), receding
  for (let z = 122, i = 0; z < 330; i++) { const wd = 5.6 + rh() * 2.6, type = ["step", "neck", "cornice", "bell"][i % 4];
    canalHouse({ x: -38.3, z: z + wd / 2, yaw: 90, wd, nf: 3 + (rh() < .5 ? 1 : 0), fh: 3, gh: type === "cornice" ? 1.5 : 3.6, type, wall: BRICK[(i * 5 + 3) % BRICK.length], rng: rng(seed + 700 + i) });
    z += wd; }

  /* ---------- the hump bridge over the side canal, bulbs on the arch ---------- */
  { const X0 = -34, X1 = -20, XC = -27, SPAN = 5, RISE = 2.3, SPR = .5, Z0 = QZ, Z1 = FZ, BR = "#7a4434", ST = "#d8ccb4";
    const deck = x => QY + 2.2 * Math.cos((x - XC) / (X1 - XC) * Math.PI / 2) ** 1.4, PAR = .95;
    const A = i => { const a = Math.PI * i / 16; return [XC + SPAN * Math.cos(a), SPR + RISE * Math.sin(a)]; };
    const faces = [];
    for (let i = 0; i < 16; i++) { const [xa, ya] = A(i), [xb, yb] = A(i + 1);
      faces.push({ P: [[xa, ya, Z0], [xb, yb, Z0], [xb, deck(xb) + PAR, Z0], [xa, deck(xa) + PAR, Z0]], c: BR, two: true },
                 { P: [[xa, ya, Z0], [xb, yb, Z0], [xb, yb, Z1], [xa, ya, Z1]], c: mix(BR, "#1a1418", .45), two: true }); }
    [[X0, XC - SPAN], [XC + SPAN, X1]].forEach(([a, b]) => { const n = 4;
      for (let i = 0; i < n; i++) { const xa = a + (b - a) * i / n, xb = a + (b - a) * (i + 1) / n;
        faces.push({ P: [[xa, -.6, Z0], [xb, -.6, Z0], [xb, deck(xb) + PAR, Z0], [xa, deck(xa) + PAR, Z0]], c: BR, wet: true, two: true }); } });
    const ring = [], cop = [];
    for (let i = 0; i <= 16; i++) { const [x, y] = A(i); ring.push([x, y, Z0 - .06]); }
    for (let i = 0; i <= 14; i++) { const x = X0 + (X1 - X0) * i / 14; cop.push([x, deck(x) + PAR + .06, Z0 - .06]); }
    faces.push({ P: ring, c: ST, ln: .32, min: 1 }, { P: cop, c: ST, ln: .22, min: .9 });
    w.add(faces, { bias: -.4 });
    ring.forEach((p, i) => { if (i % 2 === 0) w.sprite({ x: p[0], y: p[1], z: Z0 - .2, bias: -8, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(1, k * .07))}" fill="#fff0c0"/>` + glowDot(.35, NIGHT ? .9 : .5)(px, py, k) }); });
    cop.forEach((p, i) => w.sprite({ x: p[0], y: p[1] + .05, z: Z0 - .2, bias: -8, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(1, k * .07))}" fill="#fff0c0"/>` + glowDot(.3, NIGHT ? .85 : .45)(px, py, k) }));
    if (NIGHT) STREAKS.push([XC, 1.5, Z0, .8]); }

  /* ---------- bare elms along the quay ---------- */
  const elm = (px, py, k, fog, rr, Ht, bulbs) => {
    const C = c => T(mix(c, HZ, fog * 1.2)), buckets = {};
    const add = (wd, d) => { const key = Math.max(.35, Math.round(wd * 4) / 4); (buckets[key] = buckets[key] || []).push(d); };
    const tips = [];
    const br = (x, y, ang, len, wd, dep) => {
      const bend = (rr() - .5) * .25, x1 = x + Math.cos(ang) * len, y1 = y - Math.sin(ang) * len, mx = x + Math.cos(ang + bend) * len * .5, my = y - Math.sin(ang + bend) * len * .5;
      add(wd, `M${F(x)},${F(y)} Q${F(mx)},${F(my)} ${F(x1)},${F(y1)}`);
      if (dep <= 0 || len * k < 1.4) { tips.push([x1, y1]); return; }
      const nk = dep > 4 ? 2 + (rr() < .4 ? 1 : 0) : 2;
      for (let i = 0; i < nk; i++) { const a = ang + (i - (nk - 1) / 2) * (.5 + rr() * .35) + (rr() - .5) * .25;
        br(x1, y1, Math.max(.25, Math.min(Math.PI - .25, a)), len * (.66 + rr() * .14), wd * .62, dep - 1); } };
    const tH = Ht * .3 * k;
    add(Ht * .055 * k, `M${F(px)},${F(py)} L${F(px + (rr() - .5) * 3)},${F(py - tH)}`);
    const nl = 3 + Math.floor(rr() * 2);
    for (let i = 0; i < nl; i++) br(px, py - tH, Math.PI / 2 + (i - (nl - 1) / 2) * .42 + (rr() - .5) * .2, Ht * .26 * k, Ht * .03 * k, 6);
    let g = `<ellipse cx="${F(px + 4)}" cy="${F(py)}" rx="${F(Ht * k * .08)}" ry="${F(Math.max(1, k * .12))}" fill="#000" opacity=".25"/>`;
    Object.keys(buckets).sort((a, b) => b - a).forEach(wk => {
      const d = buckets[wk].join("");
      g += `<path d="${d}" stroke="${C(+wk > 2 ? "#3e3630" : "#4e4640")}" stroke-width="${wk}" fill="none" stroke-linecap="round"/>`;
      if (+wk > 1.5) g += `<path d="${d}" stroke="${C(NIGHT ? "#5a5470" : "#8a7a66")}" stroke-width="${F(wk * .35)}" fill="none" stroke-linecap="round" transform="translate(${F(-wk * .3)},0)" opacity=".7"/>`; });
    // a haze of fine twigs at the crown edge
    g += `<g opacity=".45">` + tips.filter((_, i) => i % 2 === 0).map(([x, y]) => `<path d="M${F(x)},${F(y)} l${F((rr() - .5) * k * .9)},${F(-k * (.3 + rr() * .5))}" stroke="${C("#5a5048")}" stroke-width=".6"/>`).join("") + `</g>`;
    if (bulbs) tips.forEach(([x, y], i) => { if (i % 3 === 0) g += `<circle cx="${F(x)}" cy="${F(y + 2)}" r="${F(NIGHT ? 1.5 : 1)}" fill="#ffe2a0" opacity="${NIGHT ? .95 : .7}"/>`; });
    return `<g filter="url(#skTwig)">${g}</g>`; };
  [[-84, 13], [-66, 14], [-49, 12.5], [-13, 13.5], [2, 12], [36, 13], [53, 14], [71, 12.5], [88, 13.5]].forEach(([x, Ht], i) => {
    const rr = rng(seed + 900 + i), bulbs = i % 3 !== 1;
    w.sprite({ x, z: 110.5, y: QY, fn: (px, py, k, fog) => elm(px, py, k, fog, rr, Ht, bulbs) }); });

  /* ---------- lamp posts, bicycles, bollards on the quay edge ---------- */
  [-75, -57, -40, -8, 12, 44, 62, 80].forEach(x => {
    w.sprite({ x, z: 109.2, y: QY, fn: (px, py, k) => { const hp = 4.3 * k, gc = T("#24382e");
      return `<path d="M${F(px - k * .12)},${F(py)} L${F(px - k * .06)},${F(py - hp)} L${F(px + k * .06)},${F(py - hp)} L${F(px + k * .12)},${F(py)}Z" fill="${gc}"/>` +
        `<path d="M${F(px - k * .28)},${F(py - hp)} L${F(px + k * .28)},${F(py - hp)} L${F(px + k * .2)},${F(py - hp - k * .7)} L${F(px - k * .2)},${F(py - hp - k * .7)}Z" fill="${NIGHT ? "#ffe0a0" : T("#d8d0b4")}"/>` +
        `<path d="M${F(px - k * .3)},${F(py - hp - k * .7)} L${F(px)},${F(py - hp - k * 1.0)} L${F(px + k * .3)},${F(py - hp - k * .7)}Z" fill="${gc}"/>` +
        (NIGHT ? glowDot(1.6, .9)(px, py - hp - k * .35, k) : ""); } });
    if (NIGHT) STREAKS.push([x, QY + 4.6, 109.2, 1]); });
  for (let i = 0; i < 26; i++) { const x = -88 + rb() * 176; if (x > -36 && x < -18) continue;
    const col = T(["#1a1a1e", "#2a2a30", "#6a1e1e", "#1e3a5a", "#e8e0d0", "#2e4a3a"][Math.floor(rb() * 6)]), fl = rb() < .5 ? 1 : -1;
    w.sprite({ x, z: 108.6, y: QY, bias: -.5, fn: (px, py, k) => { const R = .33 * k, L = .55 * k, sw = Math.max(.6, k * .04);
      return `<g stroke="${col}" stroke-width="${F(sw)}" fill="none"><circle cx="${F(px - L * fl)}" cy="${F(py - R)}" r="${F(R)}"/><circle cx="${F(px + L * fl)}" cy="${F(py - R)}" r="${F(R)}"/>` +
        `<path d="M${F(px - L * fl)},${F(py - R)} L${F(px)},${F(py - R)} L${F(px - L * .2 * fl)},${F(py - R * 2.4)} L${F(px + L * .65 * fl)},${F(py - R * 2.4)} L${F(px + L * fl)},${F(py - R)} M${F(px)},${F(py - R)} L${F(px + L * .65 * fl)},${F(py - R * 2.4)} M${F(px + L * .65 * fl)},${F(py - R * 2.4)} L${F(px + L * .75 * fl)},${F(py - R * 3)}"/></g>`; } }); }
  for (let x = -90; x < 92; x += 2.6) { if (x > -36 && x < -18) continue;
    w.sprite({ x, z: 108.25, y: QY, bias: -.6, fn: (px, py, k) => `<rect x="${F(px - k * .07)}" y="${F(py - k * .8)}" width="${F(k * .14)}" height="${F(k * .8)}" rx="${F(k * .05)}" fill="${T("#5a2a22")}"/>` }); }

  /* ---------- Sinterklaas's steamboat, moored at the quay ---------- */
  { const BX = 15.5, BZ = 101.5, HULL = "#b8241e", { P } = w.frame({ x: BX, z: BZ, y: 0 });
    const st = [[-10, 1.2, 2.3], [-9.2, 1.9, 2.15], [-7, 2.25, 2.05], [-2, 2.35, 2.0], [3, 2.3, 2.05], [6.5, 1.95, 2.2], [8.8, 1.2, 2.45], [10, .2, 2.7]];
    const faces = [];
    for (let i = 0; i < st.length - 1; i++) [-1, 1].forEach(sd => { const a = st[i], b = st[i + 1];
      faces.push({ P: [[a[0], -.5, sd * a[1] * .85], [b[0], -.5, sd * b[1] * .85], [b[0], b[2], sd * b[1]], [a[0], a[2], sd * a[1]]].map(P), c: HULL,
        dec: [{ ln: .16, min: .7, c: "#f4f0e6", P: [[a[0], a[2] - .35, sd * a[1] * 1.01], [b[0], b[2] - .35, sd * b[1] * 1.01]].map(P) },
              { ln: .1, min: .5, c: "#e0b040", P: [[a[0], a[2] - .06, sd * a[1] * 1.01], [b[0], b[2] - .06, sd * b[1] * 1.01]].map(P) }] }); });
    faces.push({ P: [[-10, -.5, -1.02], [-10, -.5, 1.02], [-10, 2.3, 1.2], [-10, 2.3, -1.2]].map(P), c: HULL });
    faces.push({ P: [...st.map(([x, hb, y]) => [x, y - .15, -hb * .96]), ...st.slice().reverse().map(([x, hb, y]) => [x, y - .15, hb * .96])].map(P), c: "#a89878", up: true });
    const hull = w.add(faces, { center: P([0, 1, 0]) });
    const after = (o, d = .2) => { o.key = hull.key - d; return o; };
    const winRow = (fc, Pc, u0, u1, n, y0, y1, zz) => { const out = [];
      for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * (i + .18) / n, b = u0 + (u1 - u0) * (i + .82) / n;
        out.push({ P: [[a, y0, zz], [b, y0, zz], [b, y1, zz], [a, y1, zz]].map(Pc), c: NIGHT || i % 3 === 1 ? LAMP : "#3a4a5a", glow: NIGHT || i % 3 === 1 }); }
      return out; };
    after(w.box({ x: BX - 2.5, z: BZ, y: 2.1, w: 9.5, d: 3.2, h: 2.1, c: "#f4f0e8", top: "#c8b8a0", dec: (fc, Pc) => { fc[0].dec = winRow(fc, Pc, -4.5, 4.5, 6, .7, 1.6, -1.62); } }));
    after(w.box({ x: BX + .2, z: BZ, y: 4.2, w: 3.6, d: 2.6, h: 1.9, c: "#f4f0e8", top: "#a82a24", dec: (fc, Pc) => { fc[0].dec = winRow(fc, Pc, -1.6, 1.6, 3, .6, 1.5, -1.32); } }), .3);
    after(w.cyl({ x: BX - 4.6, z: BZ, y: 4.2, r0: .55, r1: .55, h: 2.6, n: 12, c: "#f0ece4" }), .3);
    after(w.cyl({ x: BX - 4.6, z: BZ, y: 5.0, r0: .57, r1: .57, h: .8, n: 12, c: "#c8241e", top: false }), .35);
    after(w.cyl({ x: BX - 4.6, z: BZ, y: 6.8, r0: .58, r1: .58, h: .5, n: 12, c: "#1e1e24", top: "#0e0e12" }), .4);
    // rail round the after deck, mast and pennant lines
    after(w.add([{ P: [P([-9.6, 3.05, -1.9]), P([-4, 3.15, -1.85])], c: "#f4f0e6", ln: .06, min: .6 }, { P: [P([6, 3.25, -1.9]), P([9.4, 3.1, -1.2])], c: "#f4f0e6", ln: .06, min: .6 }]), .5);
    const mast = P([5.8, 10.2, 0]), bow = P([10.1, 2.8, 0]), stern = P([-9.9, 3.2, 0]), ftop = P([-4.6, 7.4, 0]);
    after(w.line([P([5.8, 2.3, 0]), mast], "#e8e2d4", .12), .3);
    const PEN = ["#c8241e", "#f4f0e6", "#2a4a9a", "#e8b030"];
    [[mast, bow, 7], [mast, ftop, 6], [ftop, stern, 6]].forEach(([a, b, n]) => {
      const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * .5, a[2] + (b[2] - a[2]) * t - .02]); }
      after(w.add([{ P: pts, c: "#2a2a2a", ln: .03, min: .5 }]), .6);
      pts.slice(0, -1).forEach((p, i) => after(w.sprite({ x: p[0], y: p[1], z: p[2] - .05, fn: (px, py, k) => `<path d="M${F(px - k * .22)},${F(py)} L${F(px + k * .22)},${F(py)} L${F(px)},${F(py + k * .75)}Z" fill="${T(PEN[(i + n) % 4])}"/>` + (NIGHT ? glowDot(.25, .6)(px, py, k) : "") }), .7)); });
    // the gilt mitre on the wheelhouse front and a deck load of wrapped presents on the foredeck
    const mt = P([.2, 5.2, -1.34]);
    after(w.sprite({ x: mt[0], y: mt[1], z: mt[2] - .05, fn: (px, py, k) => `<path d="M${F(px - k * .45)},${F(py + k * .5)} L${F(px - k * .42)},${F(py - k * .1)} Q${F(px - k * .3)},${F(py - k * .55)} ${F(px)},${F(py - k * .78)} Q${F(px + k * .3)},${F(py - k * .55)} ${F(px + k * .42)},${F(py - k * .1)} L${F(px + k * .45)},${F(py + k * .5)}Z" fill="${T("#d8a838")}"/><path d="M${F(px)},${F(py - k * .6)} L${F(px)},${F(py + k * .4)} M${F(px - k * .22)},${F(py - k * .1)} L${F(px + k * .22)},${F(py - k * .1)}" stroke="${T("#b8241e")}" stroke-width="${F(Math.max(.8, k * .09))}"/>` }), .8);
    const GIFT = ["#c8241e", "#2a6a3a", "#e8b030", "#2a4a9a", "#f4f0e6", "#8a2a6a"];
    [[3.6, -1.1, 1.1, .9, .8], [4.9, -1.0, .9, .8, .7], [4.2, .2, 1.0, 1.0, .9], [6.0, -.6, .8, .7, .6], [3.4, -1.2, .7, .6, .55, 2.9], [4.7, -.9, .6, .6, .5, 2.8]].forEach(([u, v, bw, bd, bh, y0], i) => {
      const p = P([u, 0, v]), c = GIFT[i % GIFT.length], rib = i % 2 ? "#e8c040" : "#f4f0e6";
      after(w.box({ x: p[0], z: p[2], y: y0 ?? 2.25, yaw: (i * 13) % 20 - 10, w: bw, d: bd, h: bh, c, top: mix(c, "#ffffff", .15),
        dec: (fc, Pc) => { fc[0].dec = [{ P: [Pc([0, 0, -bd / 2 - .02]), Pc([0, bh, -bd / 2 - .02])], c: rib, ln: .08, min: .6 }, { P: [Pc([-bw / 2, bh * .5, -bd / 2 - .02]), Pc([bw / 2, bh * .5, -bd / 2 - .02])], c: rib, ln: .08, min: .6 }]; } }), .4 + i * .02); });
    // mooring lines to the bollards
    after(w.add([{ P: [P([-9.4, 2.6, 2.0]), [BX - 9.6, QY + .7, 108.25]], c: "#c8b890", ln: .05, min: .5 }, { P: [P([8.6, 2.7, 1.9]), [BX + 8.4, QY + .7, 108.25]], c: "#c8b890", ln: .05, min: .5 }]), .1);
    if (NIGHT) { STREAKS.push([BX - 2.5, 3, BZ - 1.6, .9], [BX + 3, 3, BZ - 1.6, .6]); } }

  /* ---------- opt-in (opts.houseboat): a green houseboat in the near left corner, clog and carrot on deck.
     Off by default: at 33 m it reads as a plain slab and sits under the weather card. ---------- */
  if (opts.houseboat) { const HX = -25, HZ0 = 33;
    w.box({ x: HX, z: HZ0, y: -.4, w: 22, d: 4.6, h: 1.25, c: "#1e2a26", top: "#6a5a48", wet: true,
      dec: (fc, P) => { fc[0].dec = [{ P: [P([-11, .95, -2.32]), P([11, .95, -2.32])], c: "#c8b890", ln: .08, min: .6 }]; } });
    { const rr = rng(seed + 61), CW = 16.5, CD = 3.4, CH = 2.0, WALLC = "#2e5a46";
      const cab = w.box({ x: HX - 1, z: HZ0 + .2, y: .85, w: CW, d: CD, h: CH, c: WALLC, top: "#34343a", dec: (fc, P) => {
        const d = [], qq = (u0, v0, u1, v1, c, ex = {}) => d.push({ P: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => P([u, v, -CD / 2 - (ex.off ?? .04)])), c, ...ex });
        for (let v = .25; v < CH; v += .28) d.push({ P: [P([-CW / 2, v, -CD / 2 - .02]), P([CW / 2, v, -CD / 2 - .02])], c: mix(WALLC, "#000000", .3), ln: .025, min: .4, op: .6 });
        for (let i = 0; i < 7; i++) { const u = -CW / 2 + 1.2 + i * 2.05; if (i === 5) { qq(u - .5, 0, u + .5, 1.85, "#f2eee4"); qq(u - .4, 0, u + .4, 1.75, "#6a2a22", { off: .06 }); continue; }
          const L = NIGHT ? rr() < .8 : false; qq(u - .62, .7, u + .62, 1.62, "#f2eee4"); qq(u - .52, .78, u + .52, 1.54, L ? LAMP : "#3a4a58", { glow: L, off: .06 });
          if (!L) qq(u - .52, 1.16, u, 1.54, "#b8c8d8", { off: .07, op: .3 }); }
        d.push({ P: [P([-CW / 2 - .1, CH, -CD / 2 - .08]), P([CW / 2 + .1, CH, -CD / 2 - .08])], c: "#f2eee4", ln: .12, min: .8 });
        fc[0].dec = d; } });
      w.cyl({ x: HX - 6, z: HZ0 + .6, y: .85 + CH, r0: .12, r1: .12, h: 1.2, n: 6, c: "#2a2a2a" }).key = cab.key - .1; }
    const pot = (x, z, c) => w.sprite({ x, z, y: .85, bias: -1, fn: (px, py, k) => { let g = `<path d="M${F(px - k * .22)},${F(py - k * .4)} L${F(px + k * .22)},${F(py - k * .4)} L${F(px + k * .17)},${F(py)} L${F(px - k * .17)},${F(py)}Z" fill="${T("#a85a3a")}"/>`;
      for (let i = 0; i < 14; i++) { const a = Math.PI * (.1 + .8 * i / 13); g += `<circle cx="${F(px + Math.cos(a) * k * .3)}" cy="${F(py - k * .45 - Math.sin(a) * k * .35)}" r="${F(k * .1)}" fill="${T(i % 3 ? c : mix(c, "#ffffff", .3))}"/>`; }
      return g; } });
    pot(-38, 30.6, "#3a6a3a"); pot(-36.6, 30.6, "#4a7a3a"); pot(-22.5, 30.6, "#2e5a34");
    w.sprite({ x: -20.6, z: 30.7, y: .85, bias: -1.2, fn: (px, py, k) => `<path d="M${F(px - k * .16)},${F(py)} L${F(px - k * .16)},${F(py - k * .16)} Q${F(px - k * .1)},${F(py - k * .28)} ${F(px + k * .05)},${F(py - k * .2)} L${F(px + k * .14)},${F(py - k * .12)} Q${F(px + k * .2)},${F(py - k * .04)} ${F(px + k * .14)},${F(py)}Z" fill="${T("#e8c870")}"/>` +
      `<path d="M${F(px - k * .1)},${F(py - k * .2)} L${F(px + k * .02)},${F(py - k * .48)}" stroke="${T("#e07020")}" stroke-width="${F(k * .05)}" stroke-linecap="round"/><path d="M${F(px + k * .02)},${F(py - k * .48)} l${F(-k * .05)},${F(-k * .08)} M${F(px + k * .02)},${F(py - k * .48)} l${F(k * .05)},${F(-k * .07)}" stroke="${T("#3a7a2a")}" stroke-width="${F(k * .025)}"/>` });
    if (NIGHT) STREAKS.push([-30, 2, 31, .7], [-24, 2, 31, .5]); }

  /* ---------------- assemble ---------------- */
  s += `<rect x="0" y="${WY - 1}" width="${W}" height="${H - WY + 1}" fill="url(#skWater)"/>`;
  s += `<g opacity="${NIGHT ? .66 : .48}" filter="url(#skRipple)">${w.draw({ mirror: true })}</g>`;
  // wind ripples and floating light: thin horizontal dashes, denser toward the viewer
  for (let k = 0; k < 230; k++) { const y = WY + 4 + Math.pow(rg(), .75) * (H - WY - 4), t = (y - WY) / (H - WY);
    s += `<rect x="${F(rg() * W)}" y="${F(y)}" width="${F(20 + rg() * 110 * (.3 + t))}" height="${F(.8 + t * 1.6)}" rx="1" fill="${NIGHT ? (rg() < .4 ? "#6a6a9a" : "#060a1e") : (rg() < .5 ? "#e8d8c0" : "#1e2a30")}" opacity="${F(.06 + rg() * .12)}"/>`; }
  // night: lights streak down the water below where they stand
  if (NIGHT) { s += `<g filter="url(#skWave)">`;
    [...STREAKS, ...LITW.filter((_, i) => i % 4 === 0).map(p => [p[0], p[1], p[2], .35])].forEach(([x, y, z, a]) => {
      const p = w.proj([x, -y, z]), top = w.proj([x, 0, z])[1], wd = Math.max(3, FL / z * .9 * a);
      if (p[0] < -40 || p[0] > W + 40) return;
      s += `<rect x="${F(p[0] - wd / 2)}" y="${F(top)}" width="${F(wd)}" height="${F(Math.min(H - top, (p[1] - top) * 1.6 + 30))}" fill="url(#skStreak)" opacity="${F(.5 * a + .15)}"/>`; });
    s += `</g>`; }
  s += w.draw();
  // chimney smoke from the houseboat stove
  if (opts.houseboat) { const top = w.proj([-30.4, 4.1, 33.2]); let g = `<g class="smoke" opacity="${NIGHT ? .3 : .5}" filter="url(#skCloudy)">`;
    for (let i = 0; i < 10; i++) { const t = i / 9; g += `<ellipse cx="${F(top[0] + t * t * 60)}" cy="${F(top[1] - t * 80)}" rx="${F(4 + t * 16)}" ry="${F(3 + t * 9)}" fill="${NIGHT ? "#8088a8" : "#ece4dc"}" opacity="${F(.7 - t * .55)}"/>`; }
    s += g + `</g>`; }
  if (NIGHT) s += `<defs><linearGradient id="skDark" x1="0" y1="${WY + 40}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".3"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#skDark)"/>`;
  else s += `<rect width="${W}" height="${H}" fill="url(#skLight)" style="mix-blend-mode:soft-light"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#skPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
