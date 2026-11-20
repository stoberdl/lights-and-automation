/* First Free Flight, Paris, 21 November 1783: the blue-and-gold Montgolfier balloon has just lifted off
   from the lawn of a royal château at the edge of the Bois (the Château de la Muette), the first untethered
   flight of people. Seen from the meadow (eye 3 m): the balloon (about 21 m tall, azure with gold sun,
   fleurs-de-lis, zodiac band and fringe, a wicker gallery under it) climbing over a gravel allée of gold
   lindens, the château on the right, a scorched fire pit with straw bales and a thin smoke plume below,
   a far band of woods and hazy rooftops, domes and the two Notre-Dame towers, a Montmartre windmill left.
   No people, no weather. Land, trees, château, bales and the allée are placed in metres with world3d();
   the balloon is a painted sprite at its true size and distance.
   opts.time === "night": the same field under a moon, the balloon glowing from its fire above the dark
   rooftops, lit château windows, lamps along the allée, stars.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(), mountainField(),
   mountainColor(), hexRGB() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                                       */
function firstFreeFlightParisArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 7783;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 438, EYE = 3.0, FL = 2200;
  const T = c => NIGHT ? mix(mix(c, "#6a7298", .42), "#0a1232", .62) : c;
  const HZ = NIGHT ? "#1e2a58" : "#f0e2c4", RIM = NIGHT ? "#a8b8e8" : "#fff0cc", LAMP = "#ffc060";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const LX = 640, LY = 150;

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#01041a"/><stop offset=".5" stop-color="#0a1744"/><stop offset=".85" stop-color="#1c2c60"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#6e9fd4"/><stop offset=".5" stop-color="#a9c9e8"/><stop offset=".85" stop-color="#e8e4cc"/><stop offset="1" stop-color="#f4e6c4"/>`;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff4d0" stop-opacity=".9"/><stop offset=".25" stop-color="#ffe6a8" stop-opacity=".42"/><stop offset=".65" stop-color="#ffe0a0" stop-opacity=".1"/><stop offset="1" stop-color="#ffe0a0" stop-opacity="0"/>`;
  let s = `<defs id="ffDefs">
    <linearGradient id="ffSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="ffLight" cx="${LX}" cy="${LY}" r="1800" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="ffMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".8"/><stop offset="1" stop-color="${HZ}" stop-opacity=".92"/></linearGradient>
    <radialGradient id="ffGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <filter id="ffCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="3" seed="23" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="38" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.8"/></filter>
    <filter id="ffPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="ffSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="ffSoft2"><feGaussianBlur stdDeviation="3.5"/></filter>
    <filter id="ffWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="ffLeafy" x="-10%" y="-8%" width="120%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".15" numOctaves="2" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="ffPuff" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="6" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.4"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#ffSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 1000; i++) { const x = rs() * W, y = Math.pow(rs(), 1.25) * 410, big = rs() < .04;
      s += `<circle class="${rs() < .3 ? "tw" : ""}" cx="${F(x)}" cy="${F(y)}" r="${big ? 1.7 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 440)))}"/>`; }
    // a half moon in the notch left of the balloon, clear of both text corners
    s += `<circle cx="1010" cy="190" r="74" fill="#c8d4ff" opacity=".12" filter="url(#ffSoft)"/><circle cx="1010" cy="190" r="27" fill="#f2f0e0"/>`
      + `<path d="M1010,163 A27,27 0 0 0 1010,217 A19,27 0 0 1 1010,163Z" fill="#20306a" opacity=".38"/><circle cx="1000" cy="182" r="4" fill="#b8b8a8" opacity=".5"/><circle cx="1016" cy="200" r="3" fill="#b8b8a8" opacity=".4"/>`;
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#ffLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#ffSoft)">`;
    for (let k = 0; k < 6; k++) { const a = .2 + k * .08, L = 2400;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#ffCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .03 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .02)}" fill="#14204a" opacity=".35"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#cfd4dc" opacity=".7"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .42)}" fill="#dfe2ea" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .4)}" fill="#fdfbf4" opacity=".93"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#fff6dc"/>`); }
    return c + `</g></g>`; };
  if (!NIGHT) s += `<g opacity=".78">` + cloud(380, 110, 400, "drift1") + cloud(1760, 60, 280, "drift2") + cloud(2250, 200, 420, "drift3") + cloud(120, 280, 240, "drift2") + cloud(1650, 330, 300, "drift1") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const w = world3d({ h: EYE, hy: WY, f: FL, light: NIGHT ? [.3, .8, -.2] : [-.62, .55, -.45], tone: T, fog: HZ, fogK: .00042,
    shadow: NIGHT ? "#050a1c" : "#4a4262", rim: RIM, shade: .55, hi: .12, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const pathX = z => 9 + z * .19 + 2 * N3(0, z / 30);           // the gravel allée toward the château
  const PIT = { x: .5, z: 58 };
  const ground = (x, z) => 1.5 + .4 * N1(x / 50, z / 50) + .15 * N2(x / 11, z / 11) + 5 * sm((z - 700) / 1800);

  /* ---------- a low band of far hills (Montmartre side) ---------- */
  { const R = { tag: "r1", zc: 3900, h: 92, sp: 900, rz: 700, xs: 9000, seed: 311 }, rP = rng(R.seed), PK = [];
    for (let x = -R.xs; x < R.xs; x += R.sp * (.6 + rP() * .7)) PK.push({ x, z: R.zc + (rP() - .5) * R.rz * .6, h: R.h * (.7 + rP() * .5), rx: R.sp * (.8 + rP() * .7), rz: R.rz });
    const MF = mountainField({ seed: R.seed, scale: R.zc * .3, oct: 6, warp: .3, peaks: PK });
    const col = mountainColor({ seed: 71, tree: 9000, goldK: .55, forest: "#6a7a4e", gold: "#a89a58", grass: "#8a9a5a", rock: "#9a9a8a", rock2: "#7a7a72" });
    w.raster({ tag: "r1", z0: R.zc - R.rz * 1.3, z1: R.zc + R.rz * 1.6, step: .0012, minStep: 1, scale: .75, top: 120, bottom: WY + 8, h: (x, z) => MF(x, z) * .85, col, tone: rgbTone(T), fog: HZ, fogK: .00016, amb: NIGHT ? .55 : .5 }); }

  /* ---------- the meadow, the allée, the pit ---------- */
  const GR = ["#9aa660", "#b4ac62", "#8c9a58", "#c4b06a", "#7e9050", "#a8a45c"];
  const meadowCol = (x, y, z) => { const n = N3(x / 11, z / 11) * .5 + N2(x / 2.6, z / 2.6) * .35 + .5, dp = Math.abs(x - pathX(z));
      let c = mix(GR[Math.floor(Math.max(0, Math.min(.999, n)) * GR.length)], GR[(Math.floor(n * 5.3) + 2) % 6], .4);
      const pit = Math.hypot(x - PIT.x, (z - PIT.z) * 1.3);
      c = mix(c, "#6a5a3a", sm(1 - pit / 14) * .6);                // trampled field round the pit
      c = mix(c, "#2c2420", sm(1 - pit / 4.2) * .9);               // scorched ring
      return c; };
  w.terrain({ x0: z => -z * 1.05 - 2, x1: z => z * 1.05 + 2, z0: 2.2, z1: 260, nx: 260, nz: 190, shade: .3, h: ground, col: meadowCol });
  w.terrain({ x0: z => -z * 1.05 - 2, x1: z => z * 1.05 + 2, z0: 258, z1: 2200, nx: 160, nz: 80, shade: .3, h: ground, col: meadowCol });
  // the gravel allée: flat strips laid along the path toward the château
  for (let z = 7; z < 230; z += 2.4 * (1 + z / 90)) { const x = pathX(z), n = N2(x * 3, z * 3) > 0;
    w.box({ x, z, y: ground(x, z), w: 3.5 + z * .004, d: 2.6 * (1 + z / 90) + .2, h: .07, c: n ? "#cbbd98" : "#bfb08c", top: n ? "#dccfaa" : "#d2c49e" }); }

  /* ---------- tree painters: lit leaf masses, no lollipops ---------- */
  const GLD = ["#5a4414", "#7e6218", "#a48220", "#c8a030", "#e4bc42", "#f6da6a"], BRZ = ["#3a2412", "#5a3418", "#7e4a1c", "#a0621f", "#c4822c", "#e0a444"];
  const crown = (px, py, hp, fog, rr, kind) => {
    const C = c => T(mix(c, HZ, fog)), ramp = kind === "bronze" ? BRZ : GLD;
    let g = `<ellipse cx="${F(px + hp * .3)}" cy="${F(py + hp * .01)}" rx="${F(hp * .4)}" ry="${F(Math.max(1, hp * .02))}" fill="${NIGHT ? "#02061a" : "#4a4262"}" opacity=".28"/>`;
    const tw = Math.max(1.2, hp * .035), th = hp * (kind === "bare" ? .5 : .36), cy = py - hp * (kind === "bare" ? .66 : .62);
    g += `<path d="M${F(px - tw)},${F(py)} L${F(px - tw * .6)},${F(py - th)} L${F(px + tw * .6)},${F(py - th)} L${F(px + tw)},${F(py)}Z" fill="${C("#4a3a2c")}"/>`;
    g += `<path d="M${F(px)},${F(py)} L${F(px - tw * .2)},${F(py - th)} L${F(px + tw * .6)},${F(py - th)} L${F(px + tw)},${F(py)}Z" fill="${C("#2a1c14")}" opacity=".5"/>`;
    if (kind === "bare") {
      const br = (x, y, a, L, d) => { if (d > 4 || L < hp * .02) return; const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
        g += `<path d="M${F(x)},${F(y)} L${F(ex)},${F(ey)}" stroke="${C(d < 2 ? "#5a4c46" : "#6c5e56")}" stroke-width="${F(Math.max(.7, tw * (1 - d * .22)))}" stroke-linecap="round"/>`;
        for (let i = 0; i < (d < 2 ? 3 : 2); i++) br(ex, ey, a + (rr() - .5) * 1.2, L * (.55 + rr() * .2), d + 1); };
      for (let i = 0; i < 6; i++) br(px, py - th, -Math.PI / 2 + (i - 2.5) * .36, hp * .24, 0);
      return g; }
    [[-.2, -.5], [.18, -.55], [-.02, -.7]].forEach(([dx, dy]) => g += `<path d="M${F(px)},${F(py - th * .9)} L${F(px + dx * hp * .55)},${F(py - hp * (.5 + Math.abs(dy) * .45))}" stroke="${C("#4a3a2c")}" stroke-width="${F(tw * .8)}" stroke-linecap="round"/>`);
    const n = hp > 160 ? 380 : hp > 60 ? 150 : 56, rx = hp * .38, ry = hp * .3, pts = [];
    for (let i = 0; i < n; i++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()); pts.push([Math.cos(a) * d, Math.sin(a) * d, rr()]); }
    pts.sort((a, b) => a[1] - b[1]).forEach(([dx, dy, q]) => {
      const lightK = -dx * .55 - dy * .6 + (q - .5) * .5 + .1, idx = Math.max(0, Math.min(5, Math.round((lightK + .6) * 3.3))), R = hp * (.032 + q * .03) * (hp > 160 ? 1 : 1.5);
      g += `<ellipse cx="${F(px + dx * rx)}" cy="${F(cy + dy * ry)}" rx="${F(R * 1.2)}" ry="${F(R * .8)}" fill="${C(ramp[idx])}"/>`; });
    return g; };
  const treeSprite = (x, z, h, kind, bias = 0, leafy = false) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, bias, fn: (px, py, k, fog) => { const gg = crown(px, py, Math.min(h * k, py - 150), fog, rr, kind); return leafy ? `<g filter="url(#ffLeafy)">${gg}</g>` : gg; } }); };

  // far woods and parkland trees
  for (let i = 0; i < 360; i++) { const x = (r() - .5) * 2 * 420, z = 260 + Math.pow(r(), 1.3) * 520, u = sx(x, z); if (u < -80 || u > W + 80) continue;
    const t = r(); treeSprite(x, z, 11 + r() * 9, t < .5 ? "gold" : t < .75 ? "bronze" : "bare"); }
  // the allée: two rows of pollarded lindens, gold, with a few bare
  for (let k = 0; k < 15; k++) { const z = 58 + k * 9.5; [-1, 1].forEach(sd => { const x = pathX(z) + sd * 5.2 + (r() - .5) * .7;
    if (sx(x, z) < -90 || sx(x, z) > W + 90) return; treeSprite(x, z, 7.5 + r() * 2, r() < .85 ? "gold" : "bare"); }); }
  // loose park trees on the left of the meadow
  [[-24, 40, 11, "bronze"], [-34, 64, 13, "gold"], [-52, 92, 14, "gold"], [-18, 120, 12, "bare"], [-70, 150, 15, "bronze"], [-96, 190, 14, "gold"], [60, 190, 12, "bronze"]]
    .forEach(([x, z, h, kind]) => { if (sx(x, z) > -60) treeSprite(x, z, h, kind, 0, true); });

  /* ---------- the château (hip roofs, stone, slate) and its wing ---------- */
  const HOUSE = { wall: "#e6dcc2", roof: "#566074", trim: "#f6f0e0", shut: "#6a7a8e", ov: .5 };
  w.house({ x: 40, z: 146, y: ground(40, 146), yaw: -10, w: 32, d: 12, h: 8.6, rh: 5.2, style: "hip", fy: -1, chim: .3, rng: rl, ...HOUSE });
  w.house({ x: 62, z: 138, y: ground(62, 138), yaw: -26, w: 13, d: 10, h: 8, rh: 4.6, style: "hip", fy: -1, chim: .6, rng: rl, ...HOUSE });
  w.house({ x: 20, z: 160, y: ground(20, 160), yaw: 8, w: 12, d: 9, h: 7, rh: 4, style: "hip", fy: -1, rng: rl, ...HOUSE, wall: "#d8cdb2" });
  // a clipped hedge line and a low wall along the lawn
  for (let i = 0; i < 18; i++) { const z = 128 + i * .1, x = 8 + i * 2.6; w.box({ x, z: 128 - i * .1 + 20, y: ground(x, 148), w: 2.7, d: 1.4, h: 1.1, c: "#6a7a3c", top: "#86963e" }); }

  /* ---------- far rooftops, domes and towers of Paris ---------- */
  const ZP = 2600;
  { const g0 = ground(0, ZP);
    for (let i = 0; i < 230; i++) { const x = -720 + i * 6.3 + (r() - .5) * 8, z = ZP + (r() - .5) * 240, hh = 12 + r() * 12, ww = 9 + r() * 14; if (Math.abs(x) > 760) continue;
      const roof = ["#6a6c78", "#7a7480", "#8a7466", "#5e6270"][i % 4], wall = ["#d8ceb4", "#cdc2a8", "#e2d8c0", "#b8b0a0"][(i * 3) % 4];
      w.sprite({ x, z, y: g0, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, Math.min(.92, fog + .18)));
        return `<rect x="${F(px - ww * k / 2)}" y="${F(py - hh * k)}" width="${F(ww * k)}" height="${F(hh * k)}" fill="${C(wall)}"/><path d="M${F(px - ww * k * .55)},${F(py - hh * k)} L${F(px - ww * k * .3)},${F(py - hh * k * 1.28)} L${F(px + ww * k * .3)},${F(py - hh * k * 1.28)} L${F(px + ww * k * .55)},${F(py - hh * k)}Z" fill="${C(roof)}"/>`; } }); }
    const tower = (x, h, wd, dome, gold) => w.sprite({ x, z: ZP + 30, y: g0, bias: -2, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, Math.min(.92, fog + .2))), hk = h * k, wk = wd * k; let o = "";
      if (dome) { o += `<rect x="${F(px - wk * .85)}" y="${F(py - hk * .52)}" width="${F(wk * 1.7)}" height="${F(hk * .52)}" fill="${C("#d8ceb4")}"/><rect x="${F(px - wk * .5)}" y="${F(py - hk * .74)}" width="${F(wk)}" height="${F(hk * .24)}" fill="${C("#cfc4a8")}"/>`;
        o += `<path d="M${F(px - wk * .5)},${F(py - hk * .74)} Q${F(px - wk * .45)},${F(py - hk * .98)} ${F(px)},${F(py - hk * .98)} Q${F(px + wk * .45)},${F(py - hk * .98)} ${F(px + wk * .5)},${F(py - hk * .74)}Z" fill="${C(gold ? "#d8b048" : "#8a92a0")}"/><path d="M${F(px)},${F(py - hk * .98)} L${F(px)},${F(py - hk)}" stroke="${C("#d8b048")}" stroke-width="${F(Math.max(1, k * .5))}"/>`; }
      else o += `<rect x="${F(px - wk / 2)}" y="${F(py - hk)}" width="${F(wk)}" height="${F(hk)}" fill="${C("#cfc4a8")}"/><rect x="${F(px - wk * .18)}" y="${F(py - hk * .86)}" width="${F(wk * .36)}" height="${F(hk * .5)}" fill="${C("#8a8274")}" opacity=".6"/>`;
      return o; } });
    tower(240, 105, 38, true, true);   // the Invalides dome, gilded
    tower(-300, 80, 34, true, false);  // the Panthéon-style dome
    tower(-78, 69, 12, false);         // Notre-Dame, two towers
    tower(-58, 69, 12, false); }

  /* ---------- a Montmartre windmill on the left skyline ---------- */
  { const x = -300, z = 900, y = ground(x, z);
    w.sprite({ x, z, y, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)), hk = 13 * k, wk = 4.2 * k; let o = "";
      o += `<path d="M${F(px - wk)},${F(py)} L${F(px - wk * .6)},${F(py - hk)} L${F(px + wk * .6)},${F(py - hk)} L${F(px + wk)},${F(py)}Z" fill="${C("#cdbd98")}"/><path d="M${F(px + wk * .1)},${F(py)} L${F(px + wk * .1)},${F(py - hk)} L${F(px + wk * .6)},${F(py - hk)} L${F(px + wk)},${F(py)}Z" fill="${C("#8a7a62")}" opacity=".5"/>`;
      o += `<path d="M${F(px - wk * .8)},${F(py - hk)} L${F(px)},${F(py - hk * 1.28)} L${F(px + wk * .8)},${F(py - hk)}Z" fill="${C("#6a4a38")}"/>`;
      const cx = px, cy = py - hk * 1.08; [.4, 1.35, 2.3, 3.3].forEach(a => { const L = 11 * k, ex = cx + Math.cos(a) * L, ey = cy - Math.sin(a) * L;
        o += `<path d="M${F(cx)},${F(cy)} L${F(ex)},${F(ey)}" stroke="${C("#5a4a3a")}" stroke-width="${F(Math.max(.8, k * .22))}"/><path d="M${F(cx + Math.cos(a) * L * .3 - Math.sin(a) * L * .1)},${F(cy - Math.sin(a) * L * .3 - Math.cos(a) * L * .1)} L${F(ex - Math.sin(a) * L * .12)},${F(ey - Math.cos(a) * L * .12)} L${F(ex)},${F(ey)} L${F(cx + Math.cos(a) * L * .3)},${F(cy - Math.sin(a) * L * .3)}Z" fill="${C("#e8dcc0")}" opacity=".92"/>`; });
      return o; } }); }

  /* ---------- foreground: grass tufts, fallen leaves, straw bales, the pit ---------- */
  const tuft = (px, py, k, fog, rr) => { const C = c => T(mix(c, HZ, fog)); let g = "";
    for (let i = 0; i < 9; i++) { const u = (i / 8 - .5) * 2, h0 = k * (.25 + rr() * .35); g += `<path d="M${F(px + u * k * .15)},${F(py)} q${F(u * k * .06)},${F(-h0 * .6)} ${F(u * k * .2 + (rr() - .5) * k * .1)},${F(-h0)}" stroke="${C(["#a8a252", "#8e9a48", "#c4b464", "#788a40"][i % 4])}" stroke-width="${F(Math.max(.8, k * .02))}" fill="none" stroke-linecap="round"/>`; }
    return g; };
  for (let i = 0; i < 240; i++) { const z = 5 + Math.pow(r(), 1.5) * 60, x = (r() - .5) * 2 * z * .9; if (Math.abs(x - pathX(z)) < 2.4) continue; const rr = rng(seed + i * 11), y = ground(x, z);
    w.sprite({ x, z, y, fn: (px, py, k, fog) => tuft(px, py, k * 1.1, fog, rr) }); }
  for (let i = 0; i < 160; i++) { const z = 5 + Math.pow(r(), 1.4) * 70, x = (r() - .5) * 2 * z * .9, y = ground(x, z), c = ["#e4b440", "#c8822c", "#a85a20", "#f0cc58"][i % 4];
    w.sprite({ x, z, y, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(Math.max(1, k * .09))}" ry="${F(Math.max(.5, k * .03))}" fill="${T(c)}" transform="rotate(${F(i * 37 % 90 - 45)} ${F(px)} ${F(py)})"/>` }); }
  // straw bales round the pit
  [[-4.7, -4, 20], [3.9, -3, -14], [-3, 4.4, 4], [4.7, 3, 38], [-6.1, 2, -30], [-.1, -7.4, 8]].forEach(([dx, dz, yaw], i) => { const x = PIT.x + dx, z = PIT.z + dz;
    w.box({ x, z, y: ground(x, z), yaw, w: 1.7, d: 1.0, h: .85, c: i % 2 ? "#c8a85a" : "#b89a50", top: "#dcc070" }); });
  // the pit: a ring of stones, embers and a thin smoke plume drifting toward the right
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = PIT.x + Math.cos(a) * 2.3, z = PIT.z + Math.sin(a) * 1.9;
    w.box({ x, z, y: ground(x, z), yaw: a * 57, w: .7, d: .5, h: .35, c: i % 2 ? "#6a6458" : "#58524a", top: "#7e7868" }); }
  w.sprite({ x: PIT.x, z: PIT.z, y: ground(PIT.x, PIT.z), bias: -1, fn: (px, py, k, fog) => {
    let g = `<ellipse cx="${F(px)}" cy="${F(py - k * .1)}" rx="${F(k * 1.6)}" ry="${F(k * .25)}" fill="${T("#2a1e18")}"/>`;
    g += `<ellipse cx="${F(px)}" cy="${F(py - k * .14)}" rx="${F(k * .9)}" ry="${F(k * .14)}" fill="${NIGHT ? "#ff7a28" : T("#c4522a")}" opacity="${NIGHT ? .9 : .7}"/>`;
    if (NIGHT) g += `<circle cx="${F(px)}" cy="${F(py - k * .3)}" r="${F(k * 5)}" fill="url(#ffGlow)" opacity=".6"/>`;
    g += `<g class="smoke" filter="url(#ffPuff)">`;
    for (let i = 0; i < 9; i++) { const t = i / 8; g += `<ellipse cx="${F(px + t * k * 4.4 + Math.sin(t * 5) * k * .4)}" cy="${F(py - k * .4 - t * k * 6.2)}" rx="${F(k * (.45 + t * 1.2))}" ry="${F(k * (.4 + t * .9))}" fill="${NIGHT ? "#38406a" : "#c8c4c0"}" opacity="${F(.5 * (1 - t * .8))}"/>`; }
    return g + `</g>`; } });

  /* ---------- lamps along the allée (night glow only; dark posts by day) ---------- */
  for (let k = 0; k < 7; k++) { const z = 66 + k * 19, x = pathX(z) - 2.9, y = ground(x, z);
    w.line([[x, y, z], [x, y + 3.2, z]], "#2c2a30", .12, { min: .8 });
    w.box({ x, z, y: y + 3.2, w: .42, d: .42, h: .5, c: NIGHT ? LAMP : "#8a8472", glow: NIGHT, bias: -.5 });
    if (NIGHT) w.sprite({ x, z: z - .3, y: y + 3.4, bias: -2, noRefl: true, fn: (px, py, kk) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(kk * 3.2)}" fill="url(#ffGlow)" opacity=".65"/>` }); }

  /* ---------- THE BALLOON: azure and gold, the wicker gallery beneath, no one visible ---------- */
  { const bx = -1.2, bz = 205, by = ground(bx, bz) + 12.5;
    w.sprite({ x: bx, z: bz, y: by, bias: -3, noRefl: true, fn: (px, py, k) => {
      const HH = 20.5, RM = 7.1, Y0 = 3.4;                              // envelope height, max radius, base above the gallery
      const phi0 = .33, prof = t => { const ph = phi0 + t * (Math.PI - phi0), yy = Math.pow((1 - Math.cos(ph)) / 2, .8), rad = Math.max(3.0, RM * Math.pow(Math.sin(ph), .75));
        return { y: Y0 + (yy - Math.pow((1 - Math.cos(phi0)) / 2, .8)) / (1 - Math.pow((1 - Math.cos(phi0)) / 2, .8)) * HH, rad }; };
      const NP = 56, L = [], Rr = [];
      for (let i = 0; i <= NP; i++) { const p = prof(i / NP); L.push([px - p.rad * k, py - p.y * k]); Rr.push([px + p.rad * k, py - p.y * k]); }
      const outline = `M${L.map(p => p.map(F).join(",")).join(" L")} L${Rr.reverse().map(p => p.map(F).join(",")).join(" L")}Z`; Rr.reverse();
      const at = (a, t) => { const p = prof(t); return [px + Math.sin(a) * p.rad * k, py - p.y * k, Math.cos(a)]; };
      const BLU = NIGHT ? "#d89040" : "#3a6cb8", GOLD = NIGHT ? "#ffe9a0" : "#e8c050";
      let g = `<defs><clipPath id="ffEnv"><path d="${outline}"/></clipPath>
        <linearGradient id="ffShade" x1="${F(px - RM * k)}" y1="0" x2="${F(px + RM * k)}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="${NIGHT ? 0 : .34}"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#0c1a40" stop-opacity="${NIGHT ? .1 : .3}"/><stop offset="1" stop-color="#0c1a40" stop-opacity="${NIGHT ? .5 : .62}"/></linearGradient>
        <radialGradient id="ffInner" cx="${F(px)}" cy="${F(py - Y0 * k)}" r="${F(HH * k * .9)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff2b0"/><stop offset=".3" stop-color="#ffb040"/><stop offset=".7" stop-color="#c0602a"/><stop offset="1" stop-color="#5a2a3a"/></radialGradient></defs>`;
      g += `<ellipse cx="${F(px + 2 * k)}" cy="${F(py + (16) * k * .02 + k * 17.3)}" rx="${F(7 * k)}" ry="${F(k * .5)}" fill="#3a3040" opacity="0"/>`;
      if (NIGHT) g += `<circle cx="${F(px)}" cy="${F(py - 11 * k)}" r="${F(16 * k)}" fill="url(#ffGlow)" opacity=".4"/>`;
      g += `<path d="${outline}" fill="${NIGHT ? "url(#ffInner)" : BLU}"/><g clip-path="url(#ffEnv)">`;
      // pale-blue lit gores and gold panels: meridians drawn as curves from the crown to the skirt
      for (let m = -5; m <= 5; m++) { const a = m / 5.6 * 1.45, pts = []; for (let i = 0; i <= 28; i++) { const q = at(a, i / 28); pts.push(`${F(q[0])},${F(q[1])}`); }
        g += `<path d="M${pts.join(" L")}" stroke="${NIGHT ? "#a05a28" : "#1c3a78"}" stroke-width="${F(Math.max(.7, k * .07))}" fill="none" opacity=".55"/>`; }
      // gold bands: a wide one near the skirt, a zodiac band mid-height, a crown band
      const band = (t0, t1, col, op) => { let d = "";
        for (let i = 0; i <= 28; i++) { const a = -1.57 + i / 28 * 3.14, p = at(a, t0); d += (i ? " L" : "M") + `${F(p[0])},${F(p[1])}`; }
        for (let i = 28; i >= 0; i--) { const a = -1.57 + i / 28 * 3.14, p = at(a, t1); d += ` L${F(p[0])},${F(p[1])}`; }
        return `<path d="${d}Z" fill="${col}" opacity="${op}"/>`; };
      g += band(.04, .11, GOLD, .95) + band(.115, .128, GOLD, .8) + band(.43, .5, GOLD, .9) + band(.87, .9, GOLD, .9);
      // zodiac signs on the mid band: little gold marks on a blue ground
      for (let i = 0; i < 13; i++) { const a = -1.35 + i * .225, p = at(a, .465), sq = Math.max(.25, p[2]);
        g += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(.46 * k * sq)}" ry="${F(1.02 * k)}" fill="${NIGHT ? "#a05a28" : "#264f96"}"/><circle cx="${F(p[0])}" cy="${F(p[1] - .35 * k)}" r="${F(.2 * k * sq)}" fill="${GOLD}"/><path d="M${F(p[0] - .26 * k * sq)},${F(p[1] + .45 * k)} L${F(p[0] + .26 * k * sq)},${F(p[1] + .1 * k)}" stroke="${GOLD}" stroke-width="${F(.1 * k)}"/>`; }
      // big gold medallions with fleurs-de-lis and the king's sun face on the centre gore
      [[-.95, .27], [-.42, .27], [.42, .27], [.95, .27], [-.95, .68], [-.46, .68], [.46, .68], [.95, .68]].forEach(([a, t]) => { const p = at(a, t), sq = Math.max(.3, p[2]), rr = 1.5 * k;
        g += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(rr * sq)}" ry="${F(rr)}" fill="${GOLD}" opacity=".95"/><ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(rr * sq * .78)}" ry="${F(rr * .78)}" fill="${BLU}"/>`
          + `<path d="M${F(p[0])},${F(p[1] - rr * .6)} q${F(rr * sq * .34)},${F(rr * .34)} 0,${F(rr * 1.1)} q${F(-rr * sq * .34)},${F(-rr * .76)} 0,${F(-rr * 1.1)}Z" fill="${GOLD}"/><path d="M${F(p[0] - rr * sq * .5)},${F(p[1] + rr * .18)} q${F(rr * sq * .5)},${F(-rr * .6)} ${F(rr * sq)},0" stroke="${GOLD}" stroke-width="${F(rr * .16)}" fill="none"/>`; });
      { const p = at(.0, .56), rr = 2.3 * k;
        g += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(rr * 1.35)}" fill="${GOLD}" opacity=".35"/>`;
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g += `<path d="M${F(p[0] + Math.cos(a) * rr * .95)},${F(p[1] + Math.sin(a) * rr * .95)} L${F(p[0] + Math.cos(a + .12) * rr * 1.5)},${F(p[1] + Math.sin(a + .12) * rr * 1.5)} L${F(p[0] + Math.cos(a + .24) * rr * .95)},${F(p[1] + Math.sin(a + .24) * rr * .95)}Z" fill="${GOLD}"/>`; }
        g += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(rr * .95)}" fill="${GOLD}"/><circle cx="${F(p[0] - rr * .3)}" cy="${F(p[1] - rr * .15)}" r="${F(rr * .1)}" fill="${BLU}"/><circle cx="${F(p[0] + rr * .3)}" cy="${F(p[1] - rr * .15)}" r="${F(rr * .1)}" fill="${BLU}"/><path d="M${F(p[0] - rr * .3)},${F(p[1] + rr * .35)} q${F(rr * .3)},${F(rr * .22)} ${F(rr * .6)},0" stroke="${BLU}" stroke-width="${F(rr * .1)}" fill="none"/>`; }
      // crown medallions and gold fringe tassels along the skirt
      for (let i = 0; i < 17; i++) { const a = -1.4 + i * .175, p = at(a, .035), sq = Math.max(.3, p[2]);
        g += `<path d="M${F(p[0] - .4 * k * sq)},${F(p[1])} L${F(p[0])},${F(p[1] + 1.5 * k)} L${F(p[0] + .4 * k * sq)},${F(p[1])}Z" fill="${GOLD}"/>`; }
      // shading: the light is upper left; a soft highlight streak and a lower-right shadow
      g += `<rect x="${F(px - RM * k)}" y="${F(py - (Y0 + HH) * k)}" width="${F(RM * 2 * k)}" height="${F((HH + 1) * k)}" fill="url(#ffShade)"/>`;
      g += `<ellipse cx="${F(px - RM * k * .52)}" cy="${F(py - (Y0 + HH * .6) * k)}" rx="${F(RM * k * .1)}" ry="${F(HH * k * .26)}" fill="#fff" opacity="${NIGHT ? .06 : .17}" filter="url(#ffSoft2)"/>`;
      g += `</g><path d="${outline}" fill="none" stroke="${NIGHT ? "#6a3a28" : "#16306a"}" stroke-width="${F(Math.max(.8, k * .08))}" opacity=".55"/>`;
      // gallery: a gold-trimmed wicker ring, a brazier flame in the neck, ropes up to the skirt
      const gw = 3.1 * k, gh = 1.5 * k, gy = py - 1.1 * k;
      for (const sd of [-1, 1]) { g += `<path d="M${F(px + sd * 2.9 * k)},${F(py - Y0 * k + k * .1)} L${F(px + sd * 2.7 * k)},${F(gy)}" stroke="#4a3a28" stroke-width="${F(Math.max(.9, k * .09))}"/>`;
        g += `<path d="M${F(px + sd * 1.5 * k)},${F(py - Y0 * k + k * .1)} L${F(px + sd * 1.5 * k)},${F(gy)}" stroke="#4a3a28" stroke-width="${F(Math.max(.8, k * .07))}"/>`; }
      g += `<path d="M${F(px - 1.6 * k)},${F(py - Y0 * k + k * .1)} L${F(px)},${F(py - 2.9 * k)} L${F(px + 1.6 * k)},${F(py - Y0 * k + k * .1)}Z" fill="${NIGHT ? "#ffe090" : "#ffb040"}" opacity="${NIGHT ? .95 : .85}"/><path d="M${F(px - .7 * k)},${F(py - 2.8 * k)} L${F(px)},${F(py - 3.7 * k)} L${F(px + .7 * k)},${F(py - 2.8 * k)}Z" fill="#fff4c0" opacity=".9"/>`;
      g += `<path d="M${F(px - gw)},${F(gy)} L${F(px + gw)},${F(gy)} L${F(px + gw * .86)},${F(gy + gh)} Q${F(px)},${F(gy + gh * 1.25)} ${F(px - gw * .86)},${F(gy + gh)}Z" fill="${T("#8a6a3a")}"/>`;
      for (let i = 0; i < 9; i++) { const x0 = px - gw + i * gw * 2 / 9; g += `<path d="M${F(x0)},${F(gy)} L${F(x0 + gw * .1)},${F(gy + gh * 1.1)}" stroke="${T("#5a4224")}" stroke-width="${F(Math.max(.7, k * .06))}"/>`; }
      g += `<path d="M${F(px - gw)},${F(gy)} L${F(px + gw)},${F(gy)}" stroke="${GOLD}" stroke-width="${F(Math.max(1, k * .2))}"/>`;
      g += `<path d="M${F(px - gw * .86)},${F(gy + gh)} Q${F(px)},${F(gy + gh * 1.25)} ${F(px + gw * .86)},${F(gy + gh)}" stroke="${T("#4a3820")}" stroke-width="${F(Math.max(1, k * .14))}" fill="none"/>`;
      return g; } }); }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#ffWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#ffMist)" opacity="${NIGHT ? op * .5 : op}"/></g>`;
  s += w.draw({ where: o => o.tag === "r1" });
  s += mist(380, WY + 4, .7);
  s += w.draw({ where: o => !o.raster });
  s += `<rect x="0" y="${WY - 30}" width="${W}" height="40" fill="url(#ffMist)" opacity="${NIGHT ? .2 : .3}"/>`;
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#ffLight)" style="mix-blend-mode:soft-light" opacity=".8"/>`;
  if (NIGHT) s += `<defs><linearGradient id="ffDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".4"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#ffDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#ffPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
