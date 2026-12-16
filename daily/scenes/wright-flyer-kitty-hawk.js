/* Wright Flyer at Kill Devil Hills, 17 December 1903: the 1903 Flyer (two cambered fabric wings,
   struts and crossed wires, the twin elevator out front, twin rudders behind, two pusher propellers)
   just off the end of its wooden launching rail on the flat sand, the big dune of Kill Devil Hill
   behind on the left, the two weathered camp sheds, the Atlantic on the right, sea oats in front.
   No people. All land and objects are placed in metres; the eye is 1.4 m above sea level.
   opts.time === "night": the Flyer back on its rail under a first-quarter moon, stars, a lit shed
   window and a lantern on the bench.
   Needs rng(), mix(), world3d() and noise2() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function wrightFlyerKittyHawkArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 1217;
  const r = rng(seed), rs = rng(seed + 5);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 455, EYE = 1.45, FL = 2100;
  const T = c => NIGHT ? mix(mix(c, "#3552b4", .52), "#0a1238", .38) : c;
  const HZ = NIGHT ? "#38487c" : "#e6e4de", SHADE = NIGHT ? "#1a2050" : "#8a7a86", LAMP = "#ffbc62";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const SUNX = NIGHT ? 1110 : 150, SUNY = NIGHT ? 112 : 250;

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#0a1236"/><stop offset=".55" stop-color="#1c2a5c"/><stop offset=".9" stop-color="#3a4a80"/><stop offset="1" stop-color="#55608c"/>`
    : `<stop offset="0" stop-color="#4f7fb4"/><stop offset=".45" stop-color="#86abcd"/><stop offset=".82" stop-color="#c8d6de"/><stop offset="1" stop-color="#f0e6d6"/>`;
  let s = `<defs>
    <linearGradient id="wfSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="wfGlow" cx="${SUNX}" cy="${SUNY}" r="${NIGHT ? 420 : 1300}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${NIGHT ? "#aac0ff" : "#fff2d0"}" stop-opacity="${NIGHT ? .45 : .85}"/><stop offset=".3" stop-color="${NIGHT ? "#8098e0" : "#ffe8c0"}" stop-opacity=".22"/><stop offset="1" stop-color="#ffe8c0" stop-opacity="0"/></radialGradient>
    <radialGradient id="wfPool"><stop offset="0" stop-color="#ffb860" stop-opacity=".75"/><stop offset=".4" stop-color="#ff9a40" stop-opacity=".25"/><stop offset="1" stop-color="#ff9a40" stop-opacity="0"/></radialGradient>
    <linearGradient id="wfSea" x1="0" y1="${WY}" x2="0" y2="${WY + 70}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${NIGHT ? "#26386a" : "#6c8ca6"}"/><stop offset="1" stop-color="${NIGHT ? "#101a44" : "#3e6274"}"/></linearGradient>
    <filter id="wfCloudy" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".011 .034" numOctaves="4" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="56" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="wfPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .44  0 0 0 0 .46  0 0 0 .6 0"/></filter>
    <filter id="wfSoft"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#wfSky)"/><rect width="${W}" height="${H}" fill="url(#wfGlow)"/>`;
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  if (NIGHT) {
    for (let i = 0; i < 420; i++) { const x = rs() * W, y = Math.pow(rs(), 1.5) * 400, R = rs() < .07 ? 1.9 : .9;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${R}" fill="#e8eeff" opacity="${F(.3 + rs() * .6)}"/>`; }
    // first-quarter moon: the right half lit
    const R = 34;
    s += `<circle cx="${SUNX}" cy="${SUNY}" r="${R}" fill="#2a3870" opacity=".6"/><path d="M${SUNX},${SUNY - R} A${R},${R} 0 0 1 ${SUNX},${SUNY + R} A${R * .08},${R} 0 0 1 ${SUNX},${SUNY - R}Z" fill="#f4f0de"/>`;
    s += `<circle cx="${SUNX + 14}" cy="${SUNY - 9}" r="7" fill="#cfcabc" opacity=".6"/><circle cx="${SUNX + 19}" cy="${SUNY + 12}" r="4.5" fill="#cfcabc" opacity=".55"/>`;
  }
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: wind-torn banks ---------------- */
  const cloud = (x, y, w, cls) => {
    let shade = "", body = "", top = "";
    for (let k = 0; k < 17; k++) { const t = k / 16, lx = x + (t - .5) * w + (rs() - .5) * w * .08, R = w * (.045 + .07 * Math.sin(Math.PI * t) * (.5 + rs()));
      const ly = y + (rs() - .5) * w * .02;
      shade += `<ellipse cx="${F(lx)}" cy="${F(ly + R * .18)}" rx="${F(R * 1.7)}" ry="${F(R * .42)}" fill="${NIGHT ? "#1e2a5a" : "#a4b4c8"}"/>`;
      body += `<ellipse cx="${F(lx - R * .1)}" cy="${F(ly - R * .06)}" rx="${F(R * 1.4)}" ry="${F(R * .42)}" fill="${NIGHT ? "#35457c" : "#dce2e8"}"/>`;
      top += `<ellipse cx="${F(lx - R * .35)}" cy="${F(ly - R * .28)}" rx="${F(R * .9)}" ry="${F(R * .24)}" fill="${NIGHT ? "#596a9e" : "#fdf6ea"}"/>`; }
    return `<g class="${cls}"><g filter="url(#wfCloudy)">${shade}${body}${top}</g></g>`; };
  s += `<g opacity="${NIGHT ? .7 : .92}">` + cloud(560, 118, 520, "drift1") + cloud(1480, 74, 340, "drift2") + cloud(2180, 280, 640, "drift3") + cloud(300, 330, 420, "drift2") + cloud(1560, 372, 520, "drift1") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const w = world3d({ h: EYE, hy: WY, f: FL, light: NIGHT ? [.4, .7, -.4] : [-.75, .45, -.35], tone: T, fog: HZ, fogK: .0007,
    shadow: SHADE, rim: NIGHT ? "#9ab0ee" : "#fff0d4", shade: .5, hi: .14 });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const coast = z => 34 + z * .27 + N1(z / 60, 3.3) * 9;
  const ground = (x, z) => {
    if (z > 90 && x > coast(z)) return -1;
    const roll = sm((z - 45) / 120);
    return .12 + .05 * N2(x / 3.2, z / 2.4) * sm((z - 3) / 9) + .07 * N3(x / 14, z / 14) + roll * Math.max(0, N1(x / 46, z / 38)) * .9; };

  const sandCol = (x, y, z) => {
    const n = N3(x / 11, z / 7) * .55 + N2(x / 2.2, z / 1.3) * .3 + N1(x / .6, z / .4) * .15;
    let c = mix("#dcc193", "#f0dcb0", sm(n * 1.3 + .4));
    c = mix(c, "#b89a72", sm(-n * 1.6 - .05) * .75);
    const g = N1(x / 9 + 4, z / 6); if (g > .3 && z > 16) c = mix(c, "#8e8a5c", sm((g - .3) * 3) * .6);
    return c; };

  /* ---------- the sea on the right: horizon band, swell lines and surf ---------- */
  let sea = `<rect x="1500" y="${WY}" width="${W - 1500}" height="70" fill="url(#wfSea)"/>`;
  const rw = rng(seed + 61);
  for (let i = 0; i < 150; i++) { const t = Math.pow(rw(), 1.7), y = WY + 2 + t * 46, x = 1600 + rw() * 960, L = 8 + t * 60;
    sea += `<path d="M${F(x)},${F(y)} q${F(L * .5)},${F(-1 - t * 3)} ${F(L)},0" stroke="${NIGHT ? "#8ca0d8" : "#eef4f4"}" stroke-width="${F(.6 + t * 1.6)}" fill="none" opacity="${F(.25 + rw() * .4)}"/>`; }
  if (NIGHT) for (let k = 0; k < 16; k++) sea += `<rect x="${F(2000 + (rw() - .5) * 120)}" y="${F(WY + 3 + k * 2.6)}" width="${F(20 + rw() * 70)}" height="1.4" fill="#cdd8ff" opacity=".35"/>`;

  /* ---------- Kill Devil Hill: a big rounded dune, traced per pixel ---------- */
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
  const bump = (x, z, px, pz, h, rx, rz) => { const dx = (x - px) / rx, dz = (z - pz) / rz; return h * Math.exp(-(dx * dx + dz * dz) * 1.25); };
  const duneH = (x, z) => {
    const h = Math.max(bump(x, z, -112, 330, 25, 66, 60), bump(x, z, -186, 372, 17, 70, 62), bump(x, z, -52, 352, 10, 44, 50));
    if (h < .9) return -1;
    return h * (1 + .07 * N2(x / 34, z / 30) + .025 * N3(x / 9, z / 9)); };
  w.raster({ z0: 210, z1: 480, top: 240, bottom: WY + 16, scale: .75, step: .0016, key: 300, h: duneH,
    fog: HZ, fogK: .0006, tone: NIGHT ? rgbTone(T) : undefined, light: NIGHT ? [.5, .6, -.3] : [-.85, .42, -.2], amb: .5,
    col: (x, y, z) => {
      let c = lerp([226, 200, 152], [242, 222, 178], N3(x / 22, z / 16) + .4);
      c = lerp(c, [190, 164, 122], N2(x / 16 + 2, z / 3.5) * 1.4 - .25);
      const grass = N1(x / 13, z / 11) * .8 + N2(x / 3.5, z / 3.5) * .5 - y * .055 + .38;
      if (grass > 0) c = lerp(c, lerp([132, 128, 84], [104, 100, 70], N3(x / 3, z / 3) + .5), grass * 2.4);
      return c; } });

  w.terrain({ x0: z => -z * .8 - 3, x1: z => z * .8 + 3, z0: 2.2, z1: 60, nx: 140, nz: 90, shade: .34, h: ground, col: sandCol });
  w.terrain({ x0: z => -z * .8 - 3, x1: z => z * .8 + 3, z0: 60, z1: 2600, nx: 130, nz: 70, shade: .3, h: ground, col: sandCol });

  const P = p => w.proj(p), PT = p => { const q = P(p); return F(q[0]) + "," + F(q[1]); };
  const poly = (pts, fill, extra = "") => `<path d="M${pts.map(PT).join("L")}Z" fill="${fill}" ${extra}/>`;
  const ln = (a, b, c, m, extra = "") => `<path d="M${PT(a)}L${PT(b)}" stroke="${c}" stroke-width="${F(Math.max(.8, m * FL / ((a[2] + b[2]) / 2)))}" stroke-linecap="round" fill="none" ${extra}/>`;
  const gy = (x, z) => Math.max(0, ground(x, z));

  /* ---------- the two camp sheds ---------- */
  const shed = (x, z, wd, d, h, rh, yaw, wall, roof, lit) => {
    const y = gy(x, z) - .05;
    w.house({ x, z, y, yaw, w: wd, d, h, rh, wall: T ? wall : wall, roof, trim: "#9a866a", clap: false, ov: .25, shingle: true,
      win: () => false, door: false, rng: rng(seed + Math.round(z)),
      extra: (name, q, len) => {
        for (let u = .42; u < len; u += .42) q(u - .025, .06, u + .025, h - .1, mix(wall, "#000000", .3), { off: .06 });
        if (name === "front") {
          q(len * .12, 0, len * .12 + 1.5, 2.15, "#4e3e30", { off: .08 });
          for (let k = 1; k < 4; k++) q(len * .12 + k * .37, 0, len * .12 + k * .37 + .04, 2.15, "#2e241c", { off: .09 });
          q(len * .6, .95, len * .6 + 1.15, 1.95, "#8a765a", { off: .08 });
          q(len * .6 + .1, 1.05, len * .6 + 1.05, 1.85, NIGHT && lit ? LAMP : "#3a4654", { glow: NIGHT && lit, off: .09 });
          q(len * .6 + .55, 1.05, len * .6 + .6, 1.85, "#5a4a38", { off: .1 });
        } } });
  };
  shed(-20.5, 66, 8.6, 5, 2.7, 1.3, 14, "#a8906c", "#6c6258", true);
  shed(-31, 80, 7, 6, 3.1, 1.5, -8, "#927c60", "#57504a", false);

  /* ---------- the launching rail: 18 m of plank and metal strip running back from under the Flyer ---------- */
  // flight heading (toward the viewer and to the left) and the wing axis
  const FW = [-.7, 0, -.714], SP = [.714, 0, -.7];
  const O = NIGHT ? [.7, .9, 22] : [.3, 2.05, 21.5];
  let rail = "";
  const railAt = (t, side, up) => { const x = O[0] - FW[0] * t + SP[0] * side, z = O[2] - FW[2] * t + SP[2] * side; return [x, gy(x, z) + up, z]; };
  for (let t = 15; t >= -3; t -= 1.5) rail += ln(railAt(t, -.55, .03), railAt(t, .55, .03), T("#7c6244"), .13);
  for (let t = 15; t > -3.2; t -= 1) rail += ln(railAt(t, 0, .13), railAt(t - 1, 0, .13), T("#a07e54"), .17) + ln(railAt(t, 0, .22), railAt(t - 1, 0, .22), T("#d8d4cc"), .035);

  /* ---------- the Flyer ---------- */
  // local: a spanwise, b up from the lower wing, c forward
  const L = (a, b, c) => [O[0] + SP[0] * a + FW[0] * c, O[1] + b, O[2] + SP[2] * a + FW[2] * c];
  const CLOTH = NIGHT ? "#aab4da" : "#efe4c8", CLOTH2 = NIGHT ? "#8690bc" : "#d6c6a2", RIB = T("#a8946c"), WOOD = T("#6e4e30"), WOODL = T("#a87c4c"), WIRE = T("#56504c"), METAL = T("#4a4c54");
  // a cambered wing or control surface from a0 to a1, leading edge at c0, chord ch
  const wing = (a0, a1, b, c0, ch, camber, fill, nRib) => {
    const tip = .3, pt = (a, v) => { const e = Math.max(0, (Math.abs(a) - (Math.max(Math.abs(a0), Math.abs(a1)) - .6)) / .6); return L(a, b + camber * Math.sin(Math.PI * v) * (1 - e * .5), c0 - ch * (v * (1 - e * e * tip) + e * e * tip * .5)); };
    const edge = v => Array.from({ length: 25 }, (_, i) => pt(a0 + (a1 - a0) * i / 24, v));
    let g = "";
    for (let j = 3; j >= 0; j--) g += poly([...edge(j / 4), ...edge((j + 1) / 4).reverse()], mix(fill, "#000000", [.0, .03, .09, .16][j]), `stroke="${mix(fill, "#000000", [.0, .03, .09, .16][j])}" stroke-width=".8"`);
    for (let i = 0; i <= nRib; i++) { const a = a0 + (a1 - a0) * i / nRib; g += `<path d="M${[0, .2, .4, .6, .8, 1].map(v => PT(pt(a, v))).join("L")}" stroke="${RIB}" stroke-width="1.6" fill="none" opacity=".8"/>`; }
    g += `<path d="M${edge(1).map(PT).join("L")}" stroke="${RIB}" stroke-width="2.4" fill="none"/>`;
    g += `<path d="M${edge(0).map(PT).join("L")}" stroke="${WOOD}" stroke-width="${F(.075 * FL / O[2])}" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M${edge(0).map(p => PT([p[0], p[1] + .025, p[2]])).join("L")}" stroke="${WOODL}" stroke-width="2" fill="none"/>`;
    return g; };
  const prop = a => { const hub = L(a, .92, -1.75); let g = "";
    g += ln(L(a, .0, -1.2), hub, WOOD, .07) + ln(L(a, 1.85, -1.2), hub, WOOD, .07);
    const tilt = a < 0 ? .5 : -.9;
    g += `<ellipse cx="${F(P(hub)[0])}" cy="${F(P(hub)[1])}" rx="${F(.95 * FL / hub[2])}" ry="${F(1.28 * FL / hub[2])}" fill="${T("#e8dcc0")}" opacity="${NIGHT ? 0 : .13}"/>`;
    [0, Math.PI].forEach(k => { const q = (rad, off) => L(a + Math.cos(tilt + k) * rad - Math.sin(tilt + k) * off, .92 + Math.sin(tilt + k) * rad + Math.cos(tilt + k) * off, -1.75);
      g += poly([q(.05, -.05), q(.5, -.13), q(1.0, -.15), q(1.28, -.04), q(1.2, .09), q(.7, .09), q(.05, .05)], NIGHT ? T("#8a6438") : WOODL, `stroke="${WOOD}" stroke-width="1.4"`); });
    return g + `<circle cx="${F(P(hub)[0])}" cy="${F(P(hub)[1])}" r="${F(.09 * FL / hub[2])}" fill="${METAL}"/>`; };
  const tail = () => { let g = "";
    [-1.6, -.4].forEach(a => { g += ln(L(a * .8, .05, -1.9), L(a * .3, .25, -3.9), WOOD, .06) + ln(L(a * .8, 1.75, -1.9), L(a * .3, 1.55, -3.9), WOOD, .06); });
    [-.28, .28].forEach(a => { const q = [L(a, -.05, -3.6), L(a, 2.0, -3.6), L(a, 1.9, -4.2), L(a, .05, -4.2)];
      g += poly(q, CLOTH2, `stroke="${WOOD}" stroke-width="2"`); });
    g += ln(L(-1.3, .1, -1.9), L(-.12, 1.55, -3.8), WIRE, .012) + ln(L(-.3, .1, -1.9), L(-.48, 1.55, -3.8), WIRE, .012);
    return g; };
  const BAYS = [-6.05, -4.55, -3.05, -1.55, -.45, .75, 1.55, 3.05, 4.55, 6.05];
  const GAP = 1.86;
  const struts = c => { let g = "";
    for (let i = 0; i < BAYS.length - 1; i++) { const a = BAYS[i], n = BAYS[i + 1];
      g += ln(L(a, 0, c), L(n, GAP, c), WIRE, .011) + ln(L(a, GAP, c), L(n, 0, c), WIRE, .011); }
    BAYS.forEach(a => { g += ln(L(a, 0, c), L(a, GAP, c), WOOD, .065) + ln(L(a - .012, 0, c), L(a - .012, GAP, c), WOODL, .02); });
    return g; };
  const engine = () => { let g = "";
    const box = (a0, a1, b0, b1, c0, c1, col) => poly([L(a0, b1, c0), L(a1, b1, c0), L(a1, b1, c1), L(a0, b1, c1)], mix(col, "#ffffff", .16)) +
      poly([L(a0, b0, c0), L(a0, b1, c0), L(a0, b1, c1), L(a0, b0, c1)], mix(col, "#000000", .25)) + poly([L(a0, b0, c0), L(a1, b0, c0), L(a1, b1, c0), L(a0, b1, c0)], col);
    g += box(.25, 1.05, .05, .42, -.2, -.85, METAL);
    for (let k = 0; k < 4; k++) g += ln(L(.36 + k * .19, .42, -.2), L(.36 + k * .19, .62, -.2), METAL, .11);
    g += box(-.5, -.28, .7, 1.75, -.25, -.45, T("#8a8c92"));                                   // radiator
    g += ln(L(.3, .25, -.5), L(-2.3, .92, -1.7), WIRE, .03) + ln(L(.9, .25, -.5), L(2.3, .92, -1.7), WIRE, .03);  // chain drives
    g += box(-.75, .05, .04, .1, .05, -1.0, WOODL);                                             // the empty hip cradle
    return g; };
  const skids = () => { let g = "";
    [-1.15, 1.15].forEach(a => { g += ln(L(a, -.6, -1.0), L(a, -.6, 1.7), WOOD, .09) + ln(L(a, -.6, 1.7), L(a, .28, 3.0), WOOD, .08) + ln(L(a, -.56, -1.0), L(a, -.56, 1.7), WOODL, .025);
      [-.8, .0].forEach(c => { g += ln(L(a, -.6, c), L(a, 0, c), WOOD, .06); });
      g += ln(L(a, -.6, 1.2), L(a, 0, 0), WOOD, .05) + ln(L(a, -.6, -.8), L(a, 0, 0), WIRE, .012) + ln(L(a, -.6, .0), L(a, 0, -1.0), WIRE, .012); });
    g += ln(L(-1.15, -.6, .9), L(1.15, -.6, .9), WOOD, .06);
    return g; };
  const elevator = () => { let g = "";
    [-.75, .75].forEach(a => { g += ln(L(a, .22, 3.0), L(a, .95, 3.0), WOOD, .05); });
    g += wing(-2.35, 2.35, .24, 3.35, .78, .05, CLOTH2, 8);
    g += ln(L(-.75, .24, 3.0), L(.75, .93, 3.0), WIRE, .011) + ln(L(.75, .24, 3.0), L(-.75, .93, 3.0), WIRE, .011);
    g += wing(-2.35, 2.35, .96, 3.35, .78, .05, CLOTH, 8);
    return g; };
  const flyer = tail() + prop(-2.3) + prop(2.3) + struts(-1.45) + wing(-6.15, 6.15, 0, 0, 1.95, .13, CLOTH2, 24) + engine() + struts(-.08) +
    wing(-6.15, 6.15, GAP, 0, 1.95, .13, CLOTH, 24) + skids() + elevator();
  // its shadow on the sand
  const sh = (a, c) => { const p = L(a, 0, c), x = p[0] + (NIGHT ? -.3 : .9), z = p[2]; return [x, gy(x, z) + .02, z]; };
  const shadow = `<g opacity="${NIGHT ? .45 : .34}" fill="${SHADE}">` + poly([sh(-6.1, 0), sh(6.1, 0), sh(6.0, -1.9), sh(-6.0, -1.9)], SHADE) +
    poly([sh(-2.3, 3.3), sh(2.3, 3.3), sh(2.3, 2.6), sh(-2.3, 2.6)], SHADE) + poly([sh(-1.3, 2.6), sh(-1.05, 2.6), sh(-1.05, -.1), sh(-1.3, -.1)], SHADE) + poly([sh(1.05, 2.6), sh(1.3, 2.6), sh(1.3, -.1), sh(1.05, -.1)], SHADE) + `</g>`;
  // night: the Flyer rests on a low trestle on the rail
  const rest = NIGHT ? [-4.5, 4.5].map(a => { const b = L(a, 0, -.9), g0 = gy(b[0], b[2]);
    return ln([b[0] - .25, g0, b[2]], [b[0], b[1], b[2]], WOOD, .09) + ln([b[0] + .25, g0, b[2]], [b[0], b[1], b[2]], WOOD, .09); }).join("") : "";

  /* ---------- camp things near the rail: a bench, a wooden crate, a wire coil, a wind gauge ---------- */
  const box3 = (x, z, wd, ht, dp, col, y0) => { const y = y0 ?? gy(x, z), a = x - wd / 2, b = x + wd / 2, n = z - dp / 2, f = z + dp / 2, t = y + ht; let g = "";
    g += poly([[a, t, n], [b, t, n], [b, t, f], [a, t, f]], T(mix(col, "#ffffff", .2)));
    if (a > 0) g += poly([[a, y, n], [a, t, n], [a, t, f], [a, y, f]], T(mix(col, "#000000", .28)));
    if (b < 0) g += poly([[b, y, n], [b, t, n], [b, t, f], [b, y, f]], T(mix(col, "#000000", .28)));
    return g + poly([[a, y, n], [b, y, n], [b, t, n], [a, t, n]], T(col)); };
  const cast = (x, z, rx) => { const p = P([x, gy(x, z), z]); return `<ellipse cx="${F(p[0] + rx * .35 * FL / z)}" cy="${F(p[1])}" rx="${F(rx * FL / z)}" ry="${F(rx * .16 * FL / z)}" fill="${SHADE}" opacity=".35"/>`; };
  let camp = "";
  { const x = -4.9, z = 15.5, y = gy(x, z);                                  // bench
    camp += cast(x, z, 1.0);
    [-.7, .7].forEach(d => { camp += ln([x + d - .12, y, z], [x + d, y + .5, z], T("#6e5236"), .08) + ln([x + d + .12, y, z], [x + d, y + .5, z], T("#6e5236"), .08); });
    camp += box3(x, z, 1.8, .09, .4, "#a8845a", y + .48);
    if (NIGHT) { const p = P([x + .45, y + .78, z - .1]), k = FL / z;
      camp += `<ellipse cx="${F(p[0])}" cy="${F(p[1] + .6 * k)}" rx="${F(2.6 * k)}" ry="${F(.8 * k)}" fill="url(#wfPool)"/><circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(.8 * k)}" fill="url(#wfPool)"/>`;
      camp += `<rect x="${F(p[0] - .09 * k)}" y="${F(p[1] - .12 * k)}" width="${F(.18 * k)}" height="${F(.26 * k)}" rx="${F(.04 * k)}" fill="#ffd488"/><path d="M${F(p[0] - .11 * k)},${F(p[1] - .12 * k)} q${F(.11 * k)},${F(-.16 * k)} ${F(.22 * k)},0" stroke="#3a2a1a" stroke-width="3" fill="none"/><rect x="${F(p[0] - .12 * k)}" y="${F(p[1] + .13 * k)}" width="${F(.24 * k)}" height="${F(.05 * k)}" fill="#3a2a1a"/>`; }
    else camp += box3(x + .35, z, .36, .2, .26, "#6a7480", y + .57); }
  { const x = 5.2, z = 16.5; camp += cast(x, z, .7) + box3(x, z, .95, .55, .6, "#a07c50");
    [-.25, .25].forEach(d => { camp += ln([x + d, gy(x, z), z - .31], [x + d, gy(x, z) + .55, z - .31], T("#6e5236"), .06); });
    camp += `<ellipse cx="${F(sx(x + .9, 16))}" cy="${F(P([x + .9, gy(x + .9, 16) + .05, 16])[1])}" rx="${F(.34 * FL / 16)}" ry="${F(.1 * FL / 16)}" fill="none" stroke="${T("#5a5450")}" stroke-width="4"/>`; }
  { const x = 6.7, z = 19, y = gy(x, z);                                        // hand anemometer on a pole
    camp += cast(x, z, .25) + ln([x, y, z], [x, y + 1.9, z], T("#6e5236"), .08) + ln([x - .28, y + 1.9, z], [x + .28, y + 1.9, z], T("#3e4048"), .035);
    [-.28, 0, .28].forEach(d => { const p = P([x + d, y + 1.9 + (d ? 0 : .09), z]); camp += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(.07 * FL / z)}" fill="${T("#b8bcc4")}"/>`; }); }

  /* ---------- footprints along the rail, wind streaks, sea-oat clumps ---------- */
  let marks = "";
  const rf = rng(seed + 33);
  for (let i = 0; i < 60; i++) { const t = rf() * 17 - 4, side = -1.2 - rf() * 1.4, p = railAt(t, side, .01); if (p[2] < 4) continue; const q = P(p), k = FL / p[2];
    marks += `<ellipse cx="${F(q[0])}" cy="${F(q[1])}" rx="${F(k * .11)}" ry="${F(k * .025)}" fill="${T("#a88c66")}" opacity=".75"/>`; }
  for (let i = 0; i < 240; i++) { const z = 6 + Math.pow(rf(), 1.6) * 70, x = (rf() * 2 - 1) * z * .65, q = P([x, gy(x, z) + .02, z]), L2 = (.5 + rf() * 1.6) * FL / z;
    marks += `<path d="M${F(q[0])},${F(q[1])} q${F(L2 * .5)},${F(-L2 * .03)} ${F(L2)},${F(L2 * .012)}" stroke="${T(rf() < .55 ? "#fbeecb" : "#bfa077")}" stroke-width="${F(Math.max(.7, .022 * FL / z))}" fill="none" stroke-linecap="round" opacity=".7"/>`; }
  const tuft = (x, z, hm) => { const rr = rng(seed + Math.round(x * 31 + z * 17)), q = P([x, gy(x, z), z]), hp = hm * FL / z; let g = `<ellipse cx="${F(q[0] + hp * .2)}" cy="${F(q[1])}" rx="${F(hp * .55)}" ry="${F(hp * .07)}" fill="${SHADE}" opacity=".3"/>`;
    const n = Math.round(14 + hm * 30);
    for (let i = 0; i < n; i++) { const bx = q[0] + (rr() - .5) * hp * .7, hh = hp * (.35 + rr() * .65), lean = hp * (.12 + rr() * .5) * (rr() < .85 ? 1 : -.5);
      const col = T(["#9a8a50", "#b8a266", "#7c7646", "#d0bc80"][Math.floor(rr() * 4)]);
      g += `<path d="M${F(bx)},${F(q[1])} Q${F(bx + lean * .2)},${F(q[1] - hh * .9)} ${F(bx + lean)},${F(q[1] - hh * .82)}" stroke="${col}" stroke-width="${F(Math.max(.8, hp * .016))}" fill="none" stroke-linecap="round"/>`;
      if (hm > .55 && rr() < .2) for (let k = 0; k < 6; k++) g += `<ellipse cx="${F(bx + lean * (.55 + k * .09))}" cy="${F(q[1] - hh * .87 + k * hh * .012 + (k % 2) * hp * .03)}" rx="${F(hp * .028)}" ry="${F(hp * .012)}" fill="${T("#c8a86a")}" transform="rotate(${k % 2 ? 35 : -10} ${F(bx + lean * (.55 + k * .09))} ${F(q[1] - hh * .87)})"/>`; }
    return g; };
  const tufts = [];
  for (let i = 0; i < 280; i++) { const z = 7 + Math.pow(r(), 1.5) * 90, x = (r() * 2 - 1) * z * .66;
    if (Math.abs(x) < 7 + (z < 30 ? 1 : 0) && z < 34) continue;
    tufts.push([x, z, .2 + r() * .4]); }
  [[-7.6, 13, .95], [-6.3, 11, .7], [-8.8, 16, 1.0], [7.4, 12.5, .95], [6.2, 10.4, .65], [9.2, 17, 1.05], [-3.4, 7.2, .4], [3.9, 7.8, .45]].forEach(t => tufts.push(t));
  tufts.sort((a, b) => b[1] - a[1]);

  /* ---------------- assemble ---------------- */
  s += sea;
  s += w.draw();
  s += marks + shadow;
  s += tufts.filter(t => t[1] > 27).map(t => tuft(...t)).join("");
  s += rail + rest + flyer + camp;
  s += tufts.filter(t => t[1] <= 27).map(t => tuft(...t)).join("");
  // two gulls riding the wind
  if (!NIGHT) [[1900, 330, 1], [1985, 356, .7], [760, 300, .6]].forEach(([x, y, k]) => { s += `<path d="M${x - 20 * k},${y - 4 * k} Q${x - 9 * k},${y - 11 * k} ${x},${y} Q${x + 9 * k},${y - 11 * k} ${x + 20 * k},${y - 4 * k}" stroke="#46525e" stroke-width="${F(3 * k)}" fill="none" stroke-linecap="round"/>`; });
  s += `<rect width="${W}" height="${H}" filter="url(#wfPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
