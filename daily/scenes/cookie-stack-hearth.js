/* Cookie Stack Hearth: the Dec 18, 2026 Bake Cookies Day scene.
   A food close-up: a tall stack of iced sugar cookies on a milk-glass plate, a big royal-iced star cookie
   and a green iced tree cookie leaning behind it, a baking sheet of fresh round cookies on parchment, a jar
   of sprinkles, a mug of cocoa, brass tapers and flour dust on a sage-painted counter. Beyond the counter,
   seen through the window: a snowbound village at dusk, a white steepled church, snow-roofed houses with
   smoking chimneys, snow-laden firs and a pale blue ridge.
   opts.time === "night": the tapers lit, warm light on the cookies and counter, a young moon, lit windows.
   The village is placed in metres with world3d(); the counter things are drawn in pixels at their
   projected size by the same camera (eye 10 cm above the counter).
   Needs rng(), mix(), world3d(), noise2(), mountainField(), mountainColor(), rgbTone()
   from reference/scene-helpers.js. opts.part = "sky" | "clouds" | "land".                    */
function cookieStackHearthArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 1218;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rc = rng(seed + 29), rg = rng(seed + 53);
  const W = 2560, H = 720, F = v => (+v).toFixed(1), WY = 412, FL = 1800, EYE = 6;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .4), "#0a1436", .62) : c;
  const tc = c => NIGHT ? mix(mix(c, "#b06a38", .26), "#1a0e1c", .4) : c;
  const HZ = NIGHT ? "#1c2a56" : "#f2dcd0", LAMP = "#ffc070", SHADE = NIGHT ? "#050a1c" : "#6a78a8", RIM = NIGHT ? "#b8c8f0" : "#fff0dc";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const cl01 = v => Math.max(0, Math.min(1, v));

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02051a"/><stop offset=".5" stop-color="#0a1840"/><stop offset=".86" stop-color="#1c2e62"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#7fa6d2"/><stop offset=".42" stop-color="#b8cfe6"/><stop offset=".8" stop-color="#f6dcc8"/><stop offset="1" stop-color="#fbd2b0"/>`;
  const LX = -140, LY = 340;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0cc" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd0a0" stop-opacity=".45"/><stop offset=".6" stop-color="#ffc898" stop-opacity=".12"/><stop offset="1" stop-color="#ffc898" stop-opacity="0"/>`;
  let s = `<defs id="ckDefs">
    <linearGradient id="ckSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="ckLight" cx="${LX}" cy="${LY}" r="1900" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="ckMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".8"/><stop offset="1" stop-color="${HZ}" stop-opacity="0"/></linearGradient>
    <radialGradient id="ckGlow"><stop offset="0" stop-color="#fff0c4" stop-opacity=".95"/><stop offset=".3" stop-color="${LAMP}" stop-opacity=".4"/><stop offset="1" stop-color="${LAMP}" stop-opacity="0"/></radialGradient>
    <radialGradient id="ckWarm"><stop offset="0" stop-color="#ff9a48" stop-opacity=".55"/><stop offset=".55" stop-color="#ff8a40" stop-opacity=".16"/><stop offset="1" stop-color="#ff8a40" stop-opacity="0"/></radialGradient>
    <radialGradient id="ckMoon"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".45"/><stop offset=".3" stop-color="#9fb8f0" stop-opacity=".14"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
    <linearGradient id="ckGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#fbfaf4")}"/><stop offset=".45" stop-color="${tc("#e8e6dc")}"/><stop offset="1" stop-color="${tc("#9c9cb4")}"/></linearGradient>
    <linearGradient id="ckBrass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#f0d27a")}"/><stop offset=".4" stop-color="${tc("#c8993a")}"/><stop offset="1" stop-color="${tc("#5e3e14")}"/></linearGradient>
    <linearGradient id="ckMug" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#c85a4a")}"/><stop offset=".5" stop-color="${tc("#a8402e")}"/><stop offset="1" stop-color="${tc("#5a2018")}"/></linearGradient>
    <linearGradient id="ckJar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#f6fbff")}" stop-opacity=".75"/><stop offset=".5" stop-color="${tc("#dce8f0")}" stop-opacity=".5"/><stop offset="1" stop-color="${tc("#8a98b0")}" stop-opacity=".7"/></linearGradient>
    <linearGradient id="ckBis" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#e8c080")}"/><stop offset=".5" stop-color="${tc("#d0a058")}"/><stop offset="1" stop-color="${tc("#8a5a28")}"/></linearGradient>
    <filter id="ckCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="ckPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .42  0 0 0 0 .4  0 0 0 .6 0"/></filter>
    <filter id="ckSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="ckBlur2"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="ckLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
    <mask id="ckCres"><rect width="${W}" height="${H}" fill="#000"/><circle cx="1980" cy="330" r="23" fill="#fff"/><circle cx="1994" cy="322" r="21" fill="#000"/></mask>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#ckSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 900; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 390, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 420)))}"/>`; }
    s += `<circle cx="1980" cy="330" r="170" fill="url(#ckMoon)"/><rect width="${W}" height="${H}" fill="#f2f0e2" mask="url(#ckCres)"/>`;
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#ckLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#ckSoft)">`;
    for (let k = 0; k < 6; k++) { const a = -.12 + k * .06, L = 2300;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#ckCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .03 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .025)}" fill="#14204a" opacity=".6"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#d8c0c8" opacity=".8"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .5)}" fill="#f0d4d4" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .46)}" fill="#fcf2ee" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .16)}" rx="${F(R * .55)}" ry="${F(R * .2)}" fill="#fff0d8"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .8}">` + cloud(520, 120, 400, "drift1") + cloud(1260, 70, 250, "drift2") + cloud(2000, 175, 440, "drift3") + cloud(2430, 95, 230, "drift1") + cloud(150, 240, 240, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world: a snowbound village beyond the window ================= */
  const LIGHTV = NIGHT ? [.3, .8, -.2] : [-.62, .42, -.55];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: .00028,
    shadow: SHADE, rim: RIM, shade: .55, hi: .08, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const ground = (x, z) => .3 * N1(x / 30, z / 30) + 1.1 * N2(x / 110, z / 110) + 16 * sm((z - 380) / 560) + .06 * N3(x / 6, z / 6);

  /* a pale blue ridge far behind, snow above the tree line */
  { const rP = rng(7741), PK = [];
    for (let x = -14000; x < 14000; x += 1200 * (.6 + rP() * .7)) PK.push({ x, z: 6000 + (rP() - .5) * 800, h: 420 * (.7 + rP() * .5), rx: 1300 * (.8 + rP() * .7), rz: 1300 });
    const MF = mountainField({ seed: 7741, scale: 2000, oct: 6, warp: .3, peaks: PK });
    const colR = mountainColor({ seed: 91, snow: 160, tree: 120, forest: "#5a6a70", rock: "#8c8a9c", rock2: "#625c74", snowC: "#f4f6fc" });
    w.raster({ tag: "r1", z0: 4200, z1: 8800, step: .0012, minStep: 1, scale: .75, top: 120, bottom: WY + 8, h: (x, z) => MF(x, z) * .8,
      col: colR, tone: rgbTone(T), fog: HZ, fogK: .00014, amb: NIGHT ? .56 : .5, light: LIGHTV }); }

  /* deep snow with wind-sculpted swells and a trodden lane winding in */
  w.terrain({ x0: z => -z * .95 - 2, x1: z => z * .95 + 2, z0: 40, z1: 1000, nx: 120, nz: 90, shade: .3, h: ground,
    col: (x, y, z) => { const n = N3(x / 14, z / 14) * .5 + N2(x / 3, z / 3) * .3, lane = Math.exp(-Math.pow((x - (-14 + 0.2 * (z - 120))) / 2.6, 2)) * sm((z - 90) / 40) * sm((330 - z) / 80);
      let c = mix(mix("#f2f6fc", "#d4e0f2", sm(.5 - n * .9) * .7), "#e4ecf8", Math.abs(N1(x / 2, z / 2)) * .3);
      return mix(c, "#c2cee0", lane * .6); } });

  /* ---------- snow-laden firs ---------- */
  const G = ["#0e2420", "#16382f", "#1f4a3c", "#2b5e4a", "#3c7660", "#4e8c74"];
  const fir = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog));
    const n = hp > 300 ? 13 : hp > 150 ? 11 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    let g = `<ellipse cx="${F(px + hp * .42)}" cy="${F(py + hp * .01)}" rx="${F(hp * .46)}" ry="${F(Math.max(1, hp * .026))}" fill="${NIGHT ? "#02061a" : "#7a88b8"}" opacity=".3"/>`;
    g += `<path d="M${F(px - hp * .02)},${F(py)} L${F(px - hp * .008)},${F(py - hp * .35)} L${F(px + hp * .008)},${F(py - hp * .35)} L${F(px + hp * .02)},${F(py)}Z" fill="${C("#3a2a24")}"/>`;
    const lean = (rr() - .5) * hp * .02;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n, apx = px + lean * (1 - i / n), y0 = py - hp * (1 - i * (.88 / n)), th = hp * (.88 / n) * 1.95;
      const wd = hp * (.06 + .215 * t) * (.88 + rr() * .26), y1 = y0 + th;
      const m = hp > 70 ? 7 : 4, jag = [];
      for (let j = 0; j <= m; j++) { const u = j / m; jag.push([apx + wd - 2 * wd * u + (rr() - .5) * wd * .06, y1 - th * .05 + (j % 2 ? -th * .13 : th * .05) * (j && j < m ? 1 : .3) + (rr() - .5) * th * .04]); }
      const eR = [apx + wd * .5, y0 + th * .5], eL = [apx - wd * .5, y0 + th * .5];
      g += `<path d="M${F(apx)},${F(y0)} L${F(eR[0])},${F(eR[1])} ${jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ")} L${F(eL[0])},${F(eL[1])}Z" fill="${C(G[1])}"/>`;
      g += `<path d="M${F(apx)},${F(y0)} L${F(eL[0])},${F(eL[1])} ${jag.slice(Math.ceil(m / 2)).reverse().map(p => `L${F(p[0])},${F(p[1])}`).join(" ")} L${F(apx)},${F(y1)}Z" fill="${C(G[4])}" opacity=".8"/>`;
      /* snow resting on the upper surface of the tier */
      g += `<path d="M${F(apx)},${F(y0)} L${F(apx + (eR[0] - apx) * 1.25)},${F(y0 + (eR[1] - y0) * 1.1)} L${F(apx + wd * .5)},${F(y0 + th * .5 + th * .08)} L${F(apx + wd * .1)},${F(y0 + th * .42)} L${F(apx - wd * .3)},${F(y0 + th * .55)} L${F(apx - (apx - eL[0]) * 1.25)},${F(y0 + (eL[1] - y0) * 1.1)}Z" fill="${C("#f4f8ff")}" opacity=".92"/>`;
      g += `<path d="M${F(apx)},${F(y0)} L${F(apx - (apx - eL[0]) * 1.25)},${F(y0 + (eL[1] - y0) * 1.1)} L${F(apx - wd * .3)},${F(y0 + th * .5)}Z" fill="${C("#b8c8e4")}" opacity=".55"/>`;
    }
    return `<g filter="url(#ckLeafy)">${g}</g>`; };
  const treeAt = (x, z, h) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, fn: (px, py, k, fog) => fir(px, py, Math.min(h * k, py - 232), fog, rr) }); };

  /* ---------- the village ---------- */
  const HOUSES = [[-92, 190], [-66, 214], [-44, 188], [-20, 236], [60, 196], [86, 222], [112, 190], [138, 240], [-120, 246], [164, 214]];
  const SMOKERS = [];
  const RH = rng(seed + 101);
  HOUSES.forEach(([x, z], i) => {
    const smoke = i === 1 || i === 5 || i === 7, snowRoof = ["#eef2f8", "#e6ecf6", "#f4f6fa", "#dfe6f2", "#eef2f8"][i % 5];
    const o = w.randomHouse(RH, { x, z, y: ground(x, z), yaw: (RH() - .5) * 40, rng: rl, roof: snowRoof, fy: -.3, stone: "#8a8278" });
    if (smoke) { o.roof3 = "gable"; o.gable = false; o.chim = .3; o.chimC = "#7a5a4a"; }
    w.house(o);
    if (smoke) SMOKERS.push(w.frame({ x, z, y: ground(x, z), yaw: o.yaw }).P([(o.chim - .5) * o.w * .8, o.h + o.rh + 1.1, 0])); });
  /* the white church with its steeple */
  { const CX = 16, CZ = 216, CY = ground(CX, CZ), YAW = -6;
    w.house({ x: CX, z: CZ, y: CY, yaw: YAW, w: 8, d: 15, h: 5.6, rh: 3.6, gable: true, wall: "#f4f1ea", roof: "#eaeff7", trim: "#d8d4ca", rng: rl, door: false, winTall: 1.3, fy: -.3, stone: "#8a8278", ao: false });
    const T0 = w.frame({ x: CX, z: CZ, y: CY, yaw: YAW }).P, q = T0([0, 0, -7.9]);
    w.box({ x: q[0], z: q[2], y: CY, yaw: YAW, w: 4.2, d: 4.2, h: 12, c: "#f4f1ea", top: "#eaeff7", bias: -3 });
    w.box({ x: q[0], z: q[2], y: CY + 8.4, yaw: YAW, w: 3.2, d: 3.2, h: 3.2, c: "#e8e4da", top: "#eaeff7", bias: -3.2 });
    w.cyl({ x: q[0], z: q[2], y: CY + 12, r0: 2.7, r1: 0, h: 8, n: 8, rot: .39, c: "#5c6676", top: "#5c6676", bias: -3.4 });
    w.add([{ P: [[q[0], CY + 19.8, q[2]], [q[0], CY + 21.4, q[2]]], c: "#d8b048", ln: .12, min: 1 }, { P: [[q[0] - .45, CY + 20.9, q[2]], [q[0] + .45, CY + 20.9, q[2]]], c: "#d8b048", ln: .1, min: 1 }], { bias: -3.6 });
    const f0 = w.frame({ x: q[0], z: q[2], y: CY, yaw: YAW }).P;
    w.add([{ P: [f0([-.8, 9.1, -2.16]), f0([.8, 9.1, -2.16]), f0([.8, 10.9, -2.16]), f0([-.8, 10.9, -2.16])], c: NIGHT ? LAMP : "#3a3a48", glow: NIGHT }], { bias: -4 });
    w.add([{ P: [f0([-.8, 3.2, -2.14]), f0([.8, 3.2, -2.14]), f0([.8, 5.4, -2.14]), f0([-.8, 5.4, -2.14])], c: NIGHT ? LAMP : "#3a3a48", glow: NIGHT }], { bias: -4 });
    w.box({ x: q[0], z: q[2] - 2.6, y: CY, yaw: YAW, w: 2.2, d: 1.0, h: 3.1, c: "#6a4a3c", top: "#eef2f8", bias: -3.5 }); }
  /* lamp posts along the lane */
  [[-24, 150], [4, 168], [-50, 160]].forEach(([x, z]) => { const y = ground(x, z);
    w.cyl({ x, z, y, r0: .1, r1: .08, h: 3.6, n: 6, c: "#2a2824", bias: -2 });
    w.box({ x, z, y: y + 3.5, w: .44, d: .44, h: .5, c: NIGHT ? LAMP : "#d4dce4", glow: NIGHT, top: "#e8eef8", bias: -2.2 }); });
  /* firs behind and between */
  for (let i = 0; i < 320; i++) { const z = 260 + Math.pow(r(), .82) * 620, x = (r() - .5) * 2.8 * z, u = sx(x, z);
    if (u < -60 || u > W + 60) continue;
    treeAt(x, z, (12 + r() * 9) * (.75 + .25 * sm(z / 200))); }
  [[-150, 205, 11], [190, 262, 11], [-160, 290, 12], [210, 300, 12], [-8, 330, 13]].forEach(([x, z, h]) => treeAt(x, z, h));

  s += w.draw();
  s += `<rect x="0" y="${WY - 30}" width="${W}" height="48" fill="url(#ckMist)" opacity="${NIGHT ? .25 : .35}"/>`;
  SMOKERS.forEach(P => { const px = sx(P[0], P[2]), py = WY + FL * (EYE - P[1]) / P[2], k = FL / P[2];
    for (let i = 0; i < 7; i++) s += `<ellipse cx="${F(px + i * k * .9 + i * i * 1.6)}" cy="${F(py - i * k * 1.7)}" rx="${F(k * (1.1 + i * .38))}" ry="${F(k * (.8 + i * .26))}" fill="${NIGHT ? "#6a7498" : "#f6f6fa"}" opacity="${F(.5 - i * .06)}"/>`; });

  /* ================= the counter, drawn at its projected size ================= */
  const E = .1, XA = 1262, ZF = 1.9;
  const PX = (x, z, y = 0) => [XA + FL * x / z, WY + FL * (E - y) / z];
  const poly = pts => "M" + pts.map(p => F(p[0]) + "," + F(p[1])).join("L") + "Z";
  const SHADOW = NIGHT ? "#0e0610" : "#4a3a58";
  const contactShadow = (x, z, rx, op = .4) => { const [px, py] = PX(x, z); return `<ellipse cx="${F(px + rx * FL / z * .5)}" cy="${F(py)}" rx="${F(rx * FL / z * 1.5)}" ry="${F(Math.max(2.5, rx * FL / z * .1))}" fill="${SHADOW}" opacity="${op}" filter="url(#ckBlur2)"/>`; };
  let tb = "";
  const yF = WY + FL * E / ZF;
  tb += `<rect x="-40" y="${F(yF)}" width="${W + 80}" height="${F(H - yF + 40)}" fill="${tc("#9eb09c")}"/>`;
  for (let i = -9; i < 9; i++) { const x0 = i * .24 + .06, x1 = x0 + .24, tone = ["#aebfaa", "#a2b49e", "#b6c6b2", "#9aac96", "#a8baa4"][(i + 90) % 5];
    tb += `<path d="${poly([PX(x0, ZF), PX(x1, ZF), PX(x1, .5), PX(x0, .5)])}" fill="${tc(tone)}"/>`;
    for (let g = 0; g < 8; g++) { const gx = x0 + .02 + rg() * .2, z0 = .6 + rg() * 1.0, z1 = z0 + .3 + rg() * .6;
      tb += `<path d="M${PX(gx, Math.min(ZF, z1)).map(F).join(",")} L${PX(gx + (rg() - .5) * .01, z0).map(F).join(",")}" stroke="${tc(rg() < .5 ? "#7a8c76" : "#cddcc8")}" stroke-width="${F(.7 + rg() * .8)}" opacity=".4" fill="none"/>`; }
    tb += `<path d="M${PX(x0, ZF).map(F).join(",")} L${PX(x0, .5).map(F).join(",")}" stroke="${tc("#566852")}" stroke-width="2.2" opacity=".7" fill="none"/>`; }
  /* a blue-and-white striped linen under the plate and the mug */
  { const x0 = -.78, x1 = .78, zN = 1.0, zFr = 1.66, nx = 20;
    for (let i = 0; i < nx; i++) { const a = x0 + (x1 - x0) * i / nx, b = x0 + (x1 - x0) * (i + 1) / nx;
      tb += `<path d="${poly([PX(a, zFr), PX(b, zFr), PX(b, zN), PX(a, zN)])}" fill="${tc(i % 2 ? "#4a6a9a" : "#f4efe4")}" opacity=".95"/>`; } }
  /* flour dusting the counter */
  for (let i = 0; i < 260; i++) { const x = (rg() - .5) * 2.2, z = .85 + rg() * .9, [px, py] = PX(x, z);
    tb += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(1 + rg() * 2.6)}" ry="${F(.5 + rg() * .8)}" fill="${tc("#fbf8f0")}" opacity="${F(.25 + rg() * .45)}"/>`; }
  if (!NIGHT) tb += `<path d="${poly([PX(-4, ZF), PX(4, ZF), PX(4, 1.7), PX(-4, 1.7)])}" fill="#fff4dc" opacity=".2"/>`;
  tb += `<rect x="-40" y="${F(yF - 3)}" width="${W + 80}" height="3.4" fill="${tc("#5a6a56")}"/>`;
  s += tb;

  /* ---------- the hero: a plate of stacked iced cookies with two big cookies leaning behind ---------- */
  const Z0 = 1.3, k0 = FL / Z0;
  const [cx, fy] = PX(0, Z0);
  const RY = r0 => Math.max(3, r0 * k0 * E / Z0);
  s += `<ellipse cx="${F(cx + 90)}" cy="${F(fy + 2)}" rx="270" ry="11" fill="${SHADOW}" opacity="${NIGHT ? .5 : .32}" filter="url(#ckBlur2)"/>`;
  /* a flat plate */
  const RP = .17 * k0;
  s += `<ellipse cx="${F(cx)}" cy="${F(fy + 3)}" rx="${F(RP * .98)}" ry="${F(RY(.17) + 1)}" fill="${tc("#8a8aa0")}"/><ellipse cx="${F(cx)}" cy="${F(fy)}" rx="${F(RP)}" ry="${F(RY(.17) + 1)}" fill="url(#ckGlass)"/><ellipse cx="${F(cx)}" cy="${F(fy - 1)}" rx="${F(RP * .82)}" ry="${F(RY(.17) - 1)}" fill="${tc("#f8f6ee")}"/>`;
  const base = fy - 3;
  const starPts = (x, y, R0, rot, inner = .46) => { const p = []; for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, R1 = i % 2 ? R0 * inner : R0; p.push([x + Math.cos(a) * R1, y + Math.sin(a) * R1]); } return p; };
  const dots = (x, y, R0, n, cols, rot, sz) => { let d = ""; for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n; d += `<circle cx="${F(x + Math.cos(a) * R0)}" cy="${F(y + Math.sin(a) * R0)}" r="${F(sz)}" fill="${tc(cols[i % cols.length])}"/>`; } return d; };
  /* a big star cookie leaning on the right, royal icing outline, red and gold dots */
  { const R0 = .105 * k0, tilt = -.16, scx = cx + .125 * k0, scy = base - R0 * .98, rot = -Math.PI / 2 + tilt;
    s += `<ellipse cx="${F(scx + 20)}" cy="${F(base + 1)}" rx="${F(R0 * .6)}" ry="4" fill="${SHADOW}" opacity=".3" filter="url(#ckBlur2)"/>`;
    s += `<path d="${poly(starPts(scx, scy, R0, rot))}" fill="url(#ckBis)" stroke="${tc("#8a5a28")}" stroke-width="1.4" stroke-linejoin="round"/>`;
    s += `<path d="${poly(starPts(scx, scy, R0 * .88, rot))}" fill="${tc("#fbf7ec")}" stroke="${tc("#e4d8c0")}" stroke-width="1.2" stroke-linejoin="round"/>`;
    s += `<path d="${poly(starPts(scx, scy, R0 * .62, rot))}" fill="${tc("#c8403a")}"/><path d="${poly(starPts(scx, scy, R0 * .62, rot).map(p => [p[0] + (scx - p[0]) * .0 + 1.5, p[1] + 1.5]))}" fill="none" stroke="${tc("#e87a6a")}" stroke-width="1.2" opacity=".6"/>`;
    s += dots(scx, scy, R0 * .45, 10, ["#f4d060", "#fbf7ec"], rot, 2.6) + `<circle cx="${F(scx)}" cy="${F(scy)}" r="${F(R0 * .12)}" fill="${tc("#f4d060")}"/>`;
    s += dots(scx, scy, R0 * .76, 10, ["#2a7a4a", "#e8c050"], rot + .31, 2.2);
    /* shade the lower-right half */
    s += `<path d="${poly(starPts(scx, scy, R0, rot).filter((p, i) => i >= 2 && i <= 6))}" fill="${SHADOW}" opacity=".13"/>`; }
  /* a green iced tree cookie leaning on the left */
  { const TH = .2 * k0, tcx = cx - .13 * k0, tb0 = base, tl = .14, ca = Math.cos(tl), sa = Math.sin(tl);
    const T2 = (u, v) => [tcx + u * ca + v * sa, tb0 - v * ca + u * sa];
    const tiers = [[.062, 0, .08], [.052, .06, .13], [.04, .11, .17], [.028, .15, .2]];
    const outline = []; const rside = [], lside = [];
    tiers.forEach(([hw, y0, y1]) => { lside.push(T2(-hw * k0, y0 * k0)); lside.push(T2(-hw * .35 * k0, y1 * k0)); rside.push(T2(hw * .35 * k0, y1 * k0)); rside.push(T2(hw * k0, y0 * k0)); });
    s += `<ellipse cx="${F(tcx + 14)}" cy="${F(base + 1)}" rx="${F(.05 * k0)}" ry="3" fill="${SHADOW}" opacity=".3" filter="url(#ckBlur2)"/>`;
    const trunk = [T2(-.012 * k0, -.012 * k0), T2(.012 * k0, -.012 * k0), T2(.012 * k0, .01 * k0), T2(-.012 * k0, .01 * k0)];
    s += `<path d="${poly(trunk)}" fill="url(#ckBis)"/>`;
    const tri = (hw, y0, y1, sc, fill) => poly([T2(-hw * sc * k0, y0 * k0), T2(0, (y1 + .01 * (1 - sc)) * k0), T2(hw * sc * k0, y0 * k0)]);
    tiers.forEach(([hw, y0, y1]) => { s += `<path d="${tri(hw, y0, y1, 1, "")}" fill="url(#ckBis)" stroke="${tc("#8a5a28")}" stroke-width="1.2" stroke-linejoin="round"/>`; });
    tiers.forEach(([hw, y0, y1], i) => { s += `<path d="${tri(hw, y0 + .004, y1, .88, "")}" fill="${tc(i % 2 ? "#2f7a4a" : "#3a8a52")}"/>`; });
    for (let i = 0; i < 26; i++) { const t = tiers[i % 4], v = (t[1] + (t[2] - t[1]) * (.2 + rc() * .5)) * k0, hwAt = t[0] * (1 - (v / k0 - t[1]) / (t[2] - t[1])) * .8 * k0, u = (rc() - .5) * 2 * hwAt, [px, py] = T2(u, v);
      s += `<circle cx="${F(px)}" cy="${F(py)}" r="${F(1.6 + rc() * 1.2)}" fill="${tc(["#e8c040", "#f4f0e4", "#c8403a", "#7ac0e8"][i % 4])}"/>`; }
    const [spx, spy] = T2(0, .21 * k0 / k0 * k0 * 0 + .206 * k0);
    s += `<path d="${poly(starPts(spx, spy, .02 * k0, -Math.PI / 2 + tl, .5))}" fill="${tc("#f4d060")}" stroke="${tc("#a8802a")}" stroke-width="1"/>`; }
  /* the stack: nine iced round cookies, brown biscuit edges with white icing layers */
  { const RS = .088 * k0, ry = Math.max(6, RS * .085), N = 9, th = .0115 * k0, y0 = base - 2;
    const ICE = ["#fbf7ec", "#f6d8de", "#fbf7ec", "#cfe4d0", "#fbf7ec", "#f6d8de", "#fbf7ec", "#d8e4f4", "#fbf7ec"];
    for (let i = 0; i < N; i++) { const yb = y0 - i * th, wob = (rc() - .5) * 4, rr = RS * (.97 + rc() * .05);
      s += `<path d="M${F(cx - rr + wob)},${F(yb - th)} L${F(cx - rr + wob)},${F(yb)} A${F(rr)},${F(ry)} 0 0 0 ${F(cx + rr + wob)},${F(yb)} L${F(cx + rr + wob)},${F(yb - th)}Z" fill="url(#ckBis)"/>`;
      s += `<path d="M${F(cx - rr + wob)},${F(yb - th * .46)} L${F(cx - rr + wob)},${F(yb - th * .12)} A${F(rr)},${F(ry)} 0 0 0 ${F(cx + rr + wob)},${F(yb - th * .12)} L${F(cx + rr + wob)},${F(yb - th * .46)} A${F(rr)},${F(ry)} 0 0 1 ${F(cx - rr + wob)},${F(yb - th * .46)}Z" fill="${tc(ICE[i])}" opacity=".95"/>`;
      s += `<path d="M${F(cx - rr + wob)},${F(yb - th * .1)} A${F(rr)},${F(ry)} 0 0 0 ${F(cx + rr + wob)},${F(yb - th * .1)}" stroke="${tc("#8a5a28")}" stroke-width="1.2" fill="none" opacity=".7"/>`; }
    const yt = y0 - (N - 1) * th - th, rtop = RS;
    s += `<ellipse cx="${F(cx)}" cy="${F(yt)}" rx="${F(rtop)}" ry="${F(ry)}" fill="${tc("#e4b868")}"/><ellipse cx="${F(cx)}" cy="${F(yt)}" rx="${F(rtop * .93)}" ry="${F(ry * .9)}" fill="${tc("#f8d8de")}"/>`;
    s += `<ellipse cx="${F(cx - rtop * .3)}" cy="${F(yt - 1)}" rx="${F(rtop * .5)}" ry="${F(ry * .5)}" fill="#fff" opacity=".28"/>`;
    for (let i = 0; i < 46; i++) { const a = rc() * Math.PI * 2, d = Math.sqrt(rc()) * .85;
      s += `<ellipse cx="${F(cx + Math.cos(a) * rtop * d)}" cy="${F(yt + Math.sin(a) * ry * d)}" rx="${F(2.2 + rc() * 1.2)}" ry="1.1" fill="${tc(["#c8403a", "#2f7a4a", "#f4f0e4", "#e8c040"][i % 4])}" transform="rotate(${F(rc() * 180)} ${F(cx + Math.cos(a) * rtop * d)} ${F(yt + Math.sin(a) * ry * d)})"/>`; }
    /* a few crumbs and sugar around the plate */
    for (let i = 0; i < 16; i++) s += `<circle cx="${F(cx + (rc() - .5) * RP * 1.7)}" cy="${F(fy + (rc() - .3) * 8)}" r="${F(.8 + rc() * 1.2)}" fill="${tc(rc() < .5 ? "#d0a058" : "#fbf7ec")}"/>`; }

  /* ---------- counter things, far to near ---------- */
  const candle = (x, z) => { const [px, py] = PX(x, z), k = FL / z, bw = .034 * k, cw = .012 * k; let d = contactShadow(x, z, .05);
    d += `<path d="M${F(px - bw)},${F(py)} L${F(px + bw)},${F(py)} L${F(px + bw * .5)},${F(py - .012 * k)} L${F(px + .008 * k)},${F(py - .04 * k)} L${F(px + .014 * k)},${F(py - .056 * k)} L${F(px - .014 * k)},${F(py - .056 * k)} L${F(px - .008 * k)},${F(py - .04 * k)} L${F(px - bw * .5)},${F(py - .012 * k)}Z" fill="url(#ckBrass)"/>`;
    d += `<rect x="${F(px - bw * 1.1)}" y="${F(py - .058 * k)}" width="${F(bw * 2.2)}" height="3" rx="1.4" fill="${tc("#e0b850")}"/><rect x="${F(px - cw)}" y="${F(py - .21 * k)}" width="${F(cw * 2)}" height="${F(.154 * k)}" fill="${tc("#c8403a")}"/><rect x="${F(px + cw * .25)}" y="${F(py - .21 * k)}" width="${F(cw * .75)}" height="${F(.154 * k)}" fill="${tc("#7a1e1c")}" opacity=".6"/>`;
    const fy2 = py - .222 * k;
    if (NIGHT) d += `<circle cx="${F(px)}" cy="${F(fy2 - 6)}" r="${F(.16 * k)}" fill="url(#ckWarm)" style="mix-blend-mode:screen"/><circle cx="${F(px)}" cy="${F(fy2 - 6)}" r="38" fill="url(#ckGlow)" opacity=".7"/><path d="M${F(px)},${F(fy2 - 24)} Q${F(px + 6)},${F(fy2 - 8)} ${F(px)},${F(fy2 + 2)} Q${F(px - 6)},${F(fy2 - 8)} ${F(px)},${F(fy2 - 24)}Z" fill="#ffe08a"/><path d="M${F(px)},${F(fy2 - 14)} Q${F(px + 2.6)},${F(fy2 - 6)} ${F(px)},${F(fy2)} Q${F(px - 2.6)},${F(fy2 - 6)} ${F(px)},${F(fy2 - 14)}Z" fill="#fff8d8"/>`;
    else d += `<path d="M${F(px - 1.2)},${F(fy2 + 2)} L${F(px + 1.2)},${F(fy2 + 2)} L${F(px)},${F(fy2 - 5)}Z" fill="${tc("#3a3028")}"/>`;
    return d; };
  /* a mug of cocoa with marshmallows */
  const mug = (x, z) => { const [px, py] = PX(x, z), k = FL / z, R = .042 * k, hh = .092 * k; let d = contactShadow(x, z, .05);
    d += `<path d="M${F(px - R)},${F(py - hh)} L${F(px - R * .9)},${F(py - 4)} Q${F(px)},${F(py + 5)} ${F(px + R * .9)},${F(py - 4)} L${F(px + R)},${F(py - hh)}Z" fill="url(#ckMug)"/>`;
    d += `<path d="M${F(px + R)},${F(py - hh * .8)} q${F(R * .9)},${F(-hh * .02)} ${F(R * .7)},${F(hh * .42)} q${F(-R * .1)},${F(hh * .22)} ${F(-R * .72)},${F(hh * .2)}" stroke="${tc("#a8402e")}" stroke-width="${F(R * .26)}" fill="none" stroke-linecap="round"/>`;
    d += `<rect x="${F(px - R)}" y="${F(py - hh * .56)}" width="${F(R * 2)}" height="${F(R * .3)}" fill="${tc("#f4efe4")}" opacity=".9"/><ellipse cx="${F(px)}" cy="${F(py - hh)}" rx="${F(R)}" ry="5" fill="${tc("#c8bca8")}"/><ellipse cx="${F(px)}" cy="${F(py - hh + 1)}" rx="${F(R * .86)}" ry="4" fill="${tc("#4a2a1c")}"/>`;
    [-.4, .1, .45].forEach(o => d += `<ellipse cx="${F(px + o * R)}" cy="${F(py - hh - 1)}" rx="${F(R * .3)}" ry="3.6" fill="${tc("#fbf7ec")}"/>`);
    return d; };
  /* a jar of sprinkles */
  const jar = (x, z) => { const [px, py] = PX(x, z), k = FL / z, jw = .036 * k, jh = .13 * k; let d = contactShadow(x, z, .045);
    d += `<rect x="${F(px - jw)}" y="${F(py - jh)}" width="${F(jw * 2)}" height="${F(jh)}" rx="5" fill="url(#ckJar)"/>`;
    const fill = jh * .7; d += `<rect x="${F(px - jw + 2)}" y="${F(py - fill)}" width="${F(jw * 2 - 4)}" height="${F(fill - 3)}" fill="${tc("#e8e0d8")}" opacity=".55"/>`;
    for (let i = 0; i < 70; i++) d += `<circle cx="${F(px - jw + 4 + rc() * (jw * 2 - 8))}" cy="${F(py - 5 - rc() * (fill - 8))}" r="${F(1.4 + rc() * 1.1)}" fill="${tc(["#c8403a", "#2f7a4a", "#f4f0e4", "#e8c040", "#4a7ac8"][i % 5])}"/>`;
    d += `<rect x="${F(px - jw * 1.05)}" y="${F(py - jh - .02 * k)}" width="${F(jw * 2.1)}" height="${F(.026 * k)}" rx="4" fill="${tc("#c8403a")}"/><rect x="${F(px - jw * .9)}" y="${F(py - jh - .02 * k)}" width="${F(jw * .5)}" height="${F(.026 * k)}" fill="#fff" opacity=".25"/>`;
    return d; };
  /* a baking sheet of fresh cookies on parchment */
  const tray = (x, z) => { const a = PX(x - .26, z + .14), b = PX(x + .26, z + .14), c = PX(x + .3, z - .12), d0 = PX(x - .3, z - .12); let d = contactShadow(x + .05, z - .12, .26, .3);
    d += `<path d="${poly([a, b, c, d0])}" fill="${tc("#8a8ca0")}"/>`;
    const ins = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    d += `<path d="${poly([ins(a, d0, .1), ins(b, c, .1), ins(c, b, .1), ins(d0, a, .1)])}" fill="${tc("#f2e8d0")}"/>`;
    d += `<path d="M${F(d0[0])},${F(d0[1])} L${F(c[0])},${F(c[1])}" stroke="${tc("#c8c8d6")}" stroke-width="2.4"/>`;
    const cols = ["#fbf7ec", "#f6d8de", "#cfe4d0", "#fbf7ec", "#d8e4f4", "#f6d8de"];
    [[-.17, .06], [0, .08], [.17, .06], [-.19, -.06], [.0, -.04], [.19, -.06]].forEach(([dx, dz], i) => { const [px, py] = PX(x + dx, z + dz), kk = FL / (z + dz), R = .05 * kk, ry = Math.max(4, R * .12);
      d += `<ellipse cx="${F(px + 3)}" cy="${F(py + 2)}" rx="${F(R)}" ry="${F(ry)}" fill="${SHADOW}" opacity=".25"/><ellipse cx="${F(px)}" cy="${F(py - 3)}" rx="${F(R)}" ry="${F(ry)}" fill="${tc("#a8743a")}"/><ellipse cx="${F(px)}" cy="${F(py - 5)}" rx="${F(R)}" ry="${F(ry)}" fill="${tc("#d8a860")}"/><ellipse cx="${F(px)}" cy="${F(py - 6)}" rx="${F(R * .84)}" ry="${F(ry * .84)}" fill="${tc(cols[i])}"/>`;
      d += dots(px, py - 6, R * .5, 6, ["#c8403a", "#2f7a4a"], i, 1.8); });
    return d; };
  s += candle(-.9, 1.52) + candle(.92, 1.58);
  s += mug(-.7, 1.5);
  s += jar(-.44, 1.42);
  s += tray(.62, 1.5);

  if (NIGHT) {
    s += `<ellipse cx="1262" cy="500" rx="760" ry="170" fill="url(#ckWarm)" opacity=".8" style="mix-blend-mode:screen"/>`;
    s += `<ellipse cx="1262" cy="380" rx="300" ry="170" fill="url(#ckWarm)" opacity=".4" style="mix-blend-mode:screen"/>`;
  }

  /* ---------------- finish ---------------- */
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#ckLight)" style="mix-blend-mode:soft-light" opacity=".7"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#ckPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
