/* Goose Pond at Sundown: a marsh pond in the Ohio flyway on a warm November afternoon.
   Seen from the reeds at the water's edge (eye 1.0 m): Canada geese afloat close in, a weathered
   duck blind on posts at the left, a bronze oak on a little island, cattails framing both lower
   corners, a muskrat lodge, a far shore of bare maples and bronze oaks, two hazy hill ranges, and
   a skein of geese coming in overhead. Low sun off the left edge glitters on the water.
   All land, posts and the blind are placed in metres with world3d(); the hills are rasters.
   opts.time === "night": moonless (the day after new moon), Milky Way, the geese asleep on the
   water, a lantern on the blind with its streak, a far farm's lights, stars mirrored in the pond.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor(), hexRGB() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function goosePondSundownArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 5531;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 432, EYE = 1.0, FL = 1900;
  const T = c => NIGHT ? mix(mix(c, "#6a7298", .42), "#0a1232", .64) : c;
  const HZ = NIGHT ? "#222e5e" : "#efdfbc", RIM = NIGHT ? "#a8b8e8" : "#fff0cc", LAMP = "#ffc060";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const LX = 120, LY = 420;

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#01041a"/><stop offset=".5" stop-color="#091640"/><stop offset=".85" stop-color="#1a2a5c"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#6b9bd0"/><stop offset=".45" stop-color="#a6c6e6"/><stop offset=".8" stop-color="#f0e2c0"/><stop offset="1" stop-color="#f8d89c"/>`;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0c0" stop-opacity=".95"/><stop offset=".22" stop-color="#ffd890" stop-opacity=".5"/><stop offset=".6" stop-color="#ffcc80" stop-opacity=".14"/><stop offset="1" stop-color="#ffcc80" stop-opacity="0"/>`;
  let s = `<defs id="gpDefs">
    <linearGradient id="gpSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="gpLight" cx="${LX}" cy="${LY}" r="1700" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="gpMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".8"/><stop offset="1" stop-color="${HZ}" stop-opacity=".92"/></linearGradient>
    <linearGradient id="gpWater" x1="0" y1="${WY}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">${NIGHT
      ? `<stop offset="0" stop-color="#26346a"/><stop offset=".4" stop-color="#10204e"/><stop offset="1" stop-color="#040a22"/>`
      : `<stop offset="0" stop-color="#f4dca8"/><stop offset=".12" stop-color="#b8cfd8"/><stop offset=".5" stop-color="#5f8fb0"/><stop offset="1" stop-color="#2f5a7a"/>`}</linearGradient>
    <radialGradient id="gpGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <filter id="gpCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="3" seed="23" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="38" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.8"/></filter>
    <filter id="gpPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="gpSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="gpWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="gpRipple" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".004 .09" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".7 1.4"/></filter>
    <filter id="gpLeafy" x="-10%" y="-8%" width="120%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".15" numOctaves="2" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#gpSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 1100; i++) { const x = rs() * W, y = Math.pow(rs(), 1.25) * 410, big = rs() < .04;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.7 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 440)))}"/>`; }
    // Milky Way: a slanted band of blurred light and dense faint stars
    const mw = (x, y) => [x, y];
    s += `<g filter="url(#gpSoft)" opacity=".2"><path d="M${mw(-100, 380)} L${mw(900, 230)} L${mw(2000, 0)} L${mw(2300, 0)} L${mw(1100, 330)} L${mw(200, 440)}Z" fill="#aab8f0"/></g>`;
    for (let i = 0; i < 900; i++) { const t = rs(), x = -100 + t * 2400 + (rs() - .5) * 360, y = 400 - t * 400 + (rs() - .5) * 140 - 20;
      if (y < 0 || y > 420) continue; s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(.4 + rs() * .5)}" fill="#dfe6ff" opacity="${F(.2 + rs() * .45)}"/>`; }
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#gpLight)"/>`;
    s += `<g class="rays" opacity=".07" filter="url(#gpSoft)">`;
    for (let k = 0; k < 6; k++) { const a = -.35 + k * .07, L = 2400;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  // a skein of geese coming in over the pond (north to south): a loose V
  { const g = rng(seed + 99), bx = 1180, by = 190; let v = `<g class="birds">`;
    for (let i = 0; i < 19; i++) { const side = i % 2 ? 1 : -1, n = Math.ceil(i / 2), x = bx + side * n * 34 + (g() - .5) * 8, y = by + n * 15 + (g() - .5) * 6, k = 1 - n * .015, fl = g() < .5 ? 1 : .35;
      v += `<path d="M${F(x - 17 * k)},${F(y - 3 * k)} q${F(8 * k)},${F(-8 * k * fl)} ${F(17 * k)},${F(1 * k)} q${F(9 * k)},${F(-8 * k * fl)} ${F(17 * k)},${F(-1 * k)}" stroke="${NIGHT ? "#02040e" : "#3a3030"}" stroke-width="${F(3 * k)}" fill="none" stroke-linecap="round"/>`; }
    s += v + `</g>`; }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#gpCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .03 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .02)}" fill="#14204a" opacity=".35"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#d8c8b8" opacity=".75"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .42)}" fill="#ecdcd0" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .4)}" fill="#fff8ec" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#ffeac0"/>`); }
    return c + `</g></g>`; };
  if (!NIGHT) s += `<g opacity=".7">` + cloud(520, 120, 420, "drift1") + cloud(1750, 70, 300, "drift2") + cloud(2250, 190, 430, "drift3") + cloud(160, 250, 240, "drift2") + cloud(1180, 330, 330, "drift1") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const w = world3d({ h: EYE, hy: WY, f: FL, light: NIGHT ? [.3, .8, -.2] : [-.7, .36, -.5], tone: T, fog: HZ, fogK: .00042,
    shadow: NIGHT ? "#050a1c" : "#4a3a50", rim: RIM, shade: .55, hi: .12, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const nearZ = x => 9 + 3 * N1(x / 9, 1), farZ = x => 305 + 55 * N2(x / 60, 2), sideX = z => 34 + z * .46 + 12 * N3(0, z / 30);
  const pondQ = (x, z) => Math.min(z - nearZ(x), farZ(x) - z, sideX(z) - Math.abs(x));
  const ISL = { x: 3, z: 128 };
  const ground = (x, z) => {
    const q = pondQ(x, z), isl = 2.1 * Math.exp(-((x - ISL.x) ** 2 + (z - ISL.z) ** 2) / (2 * 8.5 * 8.5));
    const bank = q > 0 ? 0 : .9 * sm(-q / 2.4) + 2.6 * sm((-q - 8) / 80) + 7 * sm((z - 520) / 900);
    return -.45 + bank + isl + .22 * N1(x / 5 + 3, z / 5) * (q > 0 ? 0 : 1); };

  /* ---------- two low hill ranges behind the far shore ---------- */
  const ranges = [
    { tag: "r2", zc: 5200, h: 260, sp: 1500, rz: 1500, xs: 12000, seed: 611 },
    { tag: "r1", zc: 2300, h: 100, sp: 640, rz: 420, xs: 5000, seed: 233 } ];
  const hillA = mountainColor({ seed: 61, tree: 5000, goldK: .6, forest: "#4a4a3a", gold: "#8a6c48", grass: "#5a5036", rock: "#6e665a", rock2: "#4e4a44" });
  const hillB = mountainColor({ seed: 63, tree: 5000, goldK: .85, forest: "#443e30", gold: "#94683a", grass: "#5c4a2e", rock: "#6e665a", rock2: "#4e4a44" });
  ranges.forEach(R => { const rP = rng(R.seed), PK = [];
    for (let x = -R.xs; x < R.xs; x += R.sp * (.6 + rP() * .7)) PK.push({ x, z: R.zc + (rP() - .5) * R.rz * .6, h: R.h * (.8 + rP() * .4), rx: R.sp * (.8 + rP() * .7), rz: R.rz });
    const MF = mountainField({ seed: R.seed, scale: R.zc * .34, oct: 6, warp: .3, peaks: PK });
    const hh = (x, z) => MF(x, z) * (.5 + .4 * Math.exp(-Math.pow((x / z - .12) / .22, 2)));
    w.raster({ tag: R.tag, z0: R.zc - R.rz * 1.3, z1: R.zc + R.rz * 1.6, step: .0012, minStep: 1, scale: .75, top: 60, bottom: WY + 8, h: hh,
      col: R.tag === "r1" ? hillB : hillA, tone: rgbTone(T), fog: HZ, fogK: .00014, amb: NIGHT ? .55 : .46 }); });

  /* ---------- the marsh ground: banks, island, far shore ---------- */
  const MG = ["#8a7a44", "#a08c50", "#b89c58", "#7c7040", "#6a6038", "#c0a462"];
  w.terrain({ x0: z => -z * .95 - 2, x1: z => z * .95 + 2, z0: 2.2, z1: 1420, nx: 150, nz: 120, shade: .3, h: ground,
    col: (x, y, z) => { const n = N3(x / 11, z / 11) * .5 + N2(x / 2.5, z / 2.5) * .35 + .5, mud = sm((.35 - y) / .5);
      let c = mix(MG[Math.floor(Math.max(0, Math.min(.999, n)) * MG.length)], MG[(Math.floor(n * 5.3) + 2) % 6], .4);
      c = mix(c, "#4a3e2a", mud * .7); if (z > 500) c = mix(c, "#6a5030", sm((z - 500) / 600) * .6); return c; } });

  /* ---------- tree and reed painters ---------- */
  const BRZ = ["#2e1c10", "#4c2c16", "#6e3e1c", "#92561f", "#b8782c", "#d89c46"], GLD = ["#4a3a14", "#6e5418", "#947220", "#b8902c", "#d8b040", "#eed068"];
  const crown = (px, py, hp, fog, rr, kind) => {
    const C = c => T(mix(c, HZ, fog)), ramp = kind === "gold" ? GLD : BRZ;
    let g = `<ellipse cx="${F(px + hp * .3)}" cy="${F(py + hp * .01)}" rx="${F(hp * .42)}" ry="${F(Math.max(1, hp * .02))}" fill="${NIGHT ? "#02061a" : "#4a3a50"}" opacity=".25"/>`;
    const tw = Math.max(1.2, hp * .035), th = hp * (kind === "bare" ? .5 : .34), cy = py - hp * (kind === "bare" ? .66 : .64);
    g += `<path d="M${F(px - tw)},${F(py)} L${F(px - tw * .6)},${F(py - th)} L${F(px + tw * .6)},${F(py - th)} L${F(px + tw)},${F(py)}Z" fill="${C("#3c2a20")}"/>`;
    g += `<path d="M${F(px)},${F(py)} L${F(px - tw * .2)},${F(py - th)} L${F(px + tw * .6)},${F(py - th)} L${F(px + tw)},${F(py)}Z" fill="${C("#2a1c14")}" opacity=".5"/>`;
    const forks = [[-.2, -.5], [.18, -.55], [-.02, -.7]];
    forks.forEach(([dx, dy]) => g += `<path d="M${F(px)},${F(py - th * .9)} L${F(px + dx * hp * .55)},${F(py - hp * (.5 + Math.abs(dy) * .45))}" stroke="${C("#3c2a20")}" stroke-width="${F(tw * .8)}" stroke-linecap="round"/>`);
    if (kind === "bare") {
      const br = (x, y, a, L, d) => { if (d > 4 || L < hp * .02) return; const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
        g += `<path d="M${F(x)},${F(y)} L${F(ex)},${F(ey)}" stroke="${C(d < 2 ? "#5a4c46" : "#6c5e56")}" stroke-width="${F(Math.max(.7, tw * (1 - d * .22)))}" stroke-linecap="round"/>`;
        const n = d < 2 ? 3 : 2; for (let i = 0; i < n; i++) br(ex, ey, a + (rr() - .5) * 1.2, L * (.55 + rr() * .2), d + 1); };
      for (let i = 0; i < 6; i++) br(px, py - th, -Math.PI / 2 + (i - 2.5) * .36, hp * .24, 0);
      return g; }
    const n = hp > 180 ? 340 : hp > 70 ? 140 : 52, rx = hp * .4, ry = hp * .3;
    const pts = [];
    for (let i = 0; i < n; i++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()), dx = Math.cos(a) * d, dy = Math.sin(a) * d * (dy0(a)); pts.push([dx, dy, rr()]); }
    function dy0() { return 1; }
    pts.sort((a, b) => a[1] - b[1]).forEach(([dx, dy, q]) => {
      const lightK = -dx * .55 - dy * .6 + (q - .5) * .5 + .1, idx = Math.max(0, Math.min(5, Math.round((lightK + .6) * 3.3)));
      const R = hp * (.032 + q * .03) * (hp > 180 ? 1 : 1.5);
      g += `<ellipse cx="${F(px + dx * rx)}" cy="${F(cy + dy * ry)}" rx="${F(R * 1.2)}" ry="${F(R * .8)}" fill="${C(ramp[idx])}"/>`; });
    return g; };
  const treeSprite = (x, z, h, kind, bias = 0, leafy = false) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, bias, fn: (px, py, k, fog) => { const gg = crown(px, py, Math.min(h * k, py - 150), fog, rr, kind); return leafy ? `<g filter="url(#gpLeafy)">${gg}</g>` : gg; } }); };

  // far shore and side banks: bronze oaks, gold maples and bare silver maples in a loose band
  for (let i = 0; i < 380; i++) { const x = (r() - .5) * 2 * 380, z = farZ(x) + 4 + Math.pow(r(), 1.5) * 80;
    const u = sx(x, z); if (u < -80 || u > W + 80) continue;
    const t = r(); treeSprite(x, z, 9 + r() * 8, t < .5 ? "bronze" : t < .72 ? "gold" : "bare"); }
  for (let i = 0; i < 90; i++) { const sd = r() < .5 ? -1 : 1, z = 130 + r() * 180, x = sd * (sideX(z) + 5 + r() * 26), u = sx(x, z);
    if (u < -60 || u > W + 60) continue; const t = r(); treeSprite(x, z, 10 + r() * 6, t < .5 ? "bronze" : t < .7 ? "gold" : "bare"); }
  // the island oak
  treeSprite(ISL.x - .5, ISL.z + .5, 12.5, "bronze", -3, true);
  treeSprite(ISL.x + 5.5, ISL.z - 2, 5.5, "gold", -1);

  const cattail = (px, py, hp, fog, rr, dense) => {
    const C = c => T(mix(c, HZ, fog));
    let g = `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(hp * .38)}" ry="${F(Math.max(1, hp * .035))}" fill="${NIGHT ? "#02061a" : "#2a2418"}" opacity=".3"/>`;
    const ns = dense ? 16 : 7;
    for (let i = 0; i < ns; i++) { const u = (i / (ns - 1) - .5) * 2 + (rr() - .5) * .3, base = px + u * hp * .2, top = base + u * hp * .17 + (rr() - .5) * hp * .08, hh = hp * (.55 + rr() * .5);
      const lit = u < 0, col = lit ? ["#c8b45a", "#a89a46", "#d4c068"][i % 3] : ["#6e6a30", "#58542a", "#7c7436"][i % 3];
      g += `<path d="M${F(base)},${F(py)} Q${F(base + (top - base) * .3)},${F(py - hh * .6)} ${F(top + (rr() - .5) * hp * .12)},${F(py - hh)}" stroke="${C(col)}" stroke-width="${F(Math.max(.8, hp * .016))}" fill="none" stroke-linecap="round"/>`; }
    for (let i = 0; i < (dense ? 6 : 3); i++) { const u = (rr() * 2 - 1), hh = hp * (.8 + rr() * .3), bx = px + u * hp * .2 + u * hp * .17;
      g += `<path d="M${F(px + u * hp * .2)},${F(py)} L${F(bx)},${F(py - hh)}" stroke="${C("#6a5a32")}" stroke-width="${F(Math.max(.6, hp * .008))}"/>`;
      g += `<rect x="${F(bx - hp * .02)}" y="${F(py - hh - hp * .13)}" width="${F(hp * .04)}" height="${F(hp * .13)}" rx="${F(hp * .02)}" fill="${C(u < 0 ? "#7a4a2a" : "#4e2e1c")}"/>`; }
    return g; };
  const reedAt = (x, z, h, dense, bias = 0) => { const rr = rng(seed + Math.round(x * 5.1 + z * 11.7)), y = ground(x, z);
    w.sprite({ x, z, y, bias, fn: (px, py, k, fog) => cattail(px, py, h * k, fog, rr, dense) }); };
  // the edge reeds along both banks and the far shore
  for (let i = 0; i < 260; i++) { const t = r(), z = 12 + Math.pow(r(), 1.3) * 300, sd = r() < .5 ? -1 : 1;
    const x = t < .6 ? sd * (sideX(z) - 1 - r() * 5) : (r() - .5) * 2 * (sideX(z) - 2);
    if (pondQ(x, z) > 0 && t > .6) { /* far-edge reeds only where the shore is */ }
    const zz = t < .6 ? z : farZ(x) - 1 - r() * 4; if (zz < 12) continue; const u = sx(x, zz); if (u < -60 || u > W + 60) continue;
    reedAt(x, zz, 1.2 + r() * 1.0, zz < 120); }
  // framing reeds in the lower corners, tall
  [[-8.5, 17, 2.7], [-12.5, 21, 2.9], [-5.8, 13, 2.2], [-15, 14, 2.5], [8.6, 18, 2.6], [12.5, 15, 2.7], [6.2, 12.5, 2.1], [16, 20, 2.9]].forEach(([x, z, h]) => reedAt(x, z, h, true, -3));

  /* ---------- the duck blind on posts ---------- */
  { const bx = -7.2, bz = 46, yaw = 14, a = yaw * Math.PI / 180, at = (u, z) => [bx + u * Math.cos(a) - z * Math.sin(a), bz + u * Math.sin(a) + z * Math.cos(a)];
    const WOODS = ["#6e665a", "#7c7466", "#5e584c", "#847a6a"];
    [[-1.7, -1.2], [1.7, -1.2], [-1.7, 1.2], [1.7, 1.2]].forEach(([u, v], i) => { const [px, pz] = at(u, v); w.cyl({ x: px, z: pz, y: -.7, r0: .13, r1: .11, h: 2.1, n: 8, c: WOODS[i % 4], top: "#8a8272" }); });
    w.box({ x: bx, z: bz, yaw, y: 1.3, w: 4.2, d: 3.2, h: .2, c: "#7a705e", top: "#9a8f78" });
    w.box({ x: bx, z: bz, yaw, y: 1.5, w: 3.7, d: 2.7, h: 2.1, c: "#6c6254", top: "#7c7262", dec: (fc, P) => {
      for (let i = 0; i < 2; i++) fc[i * 2].dec = [];
      fc[0].dec = Array.from({ length: 7 }, (_, i) => ({ P: [P([-1.85, .25 + i * .3, -1.37]), P([1.85, .25 + i * .3, -1.37])], c: "#463e32", ln: .03, min: .5, op: .6 }))
        .concat([{ P: [P([-1.4, 1.2, -1.38]), P([.6, 1.2, -1.38]), P([.6, 1.55, -1.38]), P([-1.4, 1.55, -1.38])], c: NIGHT ? "#2a2010" : "#241c14" }]); } });
    w.box({ x: bx - .1, z: bz, yaw, y: 3.55, w: 4.5, d: 3.4, h: .16, c: "#4e4234", top: "#6a5a42" });
    w.box({ x: bx, z: bz, yaw, y: 3.7, w: 4.3, d: 3.2, h: .14, c: "#8a7a4e", top: "#a89458" });      // reed thatch on the roof
    { const [lx, lz] = at(2.1, -1.5); w.line([[lx, 3.4, lz], [lx, 2.7, lz]], "#2a2824", .03, { min: .6 });
      w.box({ x: lx, z: lz, y: 2.35, w: .26, d: .26, h: .34, c: NIGHT ? LAMP : "#8a7a62", glow: NIGHT, bias: -.5 });
      if (NIGHT) w.sprite({ x: lx, z: lz - .3, y: 2.5, bias: -2, noRefl: true, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.4)}" fill="url(#gpGlow)" opacity=".7"/>` }); }
    // a plank walk with a rail runs back toward the left bank
    for (let i = 0; i < 9; i++) { const [px, pz] = at(-2.2 - i * 1.4, 0); w.box({ x: px, z: pz, yaw, y: 1.1 - i * .02, w: 1.3, d: 1.0, h: .1, c: "#80765e", top: "#9a8f74" }); }
    // a mallard decoy spread beside the blind
    [[-3, 2.4], [-1.8, 3.4], [-4.2, 3.2], [-2.6, 4.4]].forEach(([u, v], i) => { const [px, pz] = at(u, v + 2); w.sprite({ x: px, z: pz, y: 0, fn: (sx0, sy, k) => `<ellipse cx="${F(sx0)}" cy="${F(sy - k * .1)}" rx="${F(k * .3)}" ry="${F(k * .13)}" fill="${T(i % 2 ? "#8a7a68" : "#9a8a76")}"/><circle cx="${F(sx0 + k * .24)}" cy="${F(sy - k * .3)}" r="${F(k * .09)}" fill="${T("#2a5a3a")}"/>` }); }); }

  /* ---------- a muskrat lodge of cut reeds ---------- */
  { const lx = 14, lz = 74;
    w.sprite({ x: lx, z: lz, y: 0, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)); let g = "";
      for (let i = 0; i < 70; i++) { const a = rg() * Math.PI, d = Math.sqrt(rg()), x = px + Math.cos(a) * d * k * 1.7, y = py - Math.sin(a) * d * k * (.8 + .1 * rg()) * Math.sin(a) * 1.0 + k * .02;
        g += `<path d="M${F(x - k * .26)},${F(y)} q${F(k * .26)},${F(-k * .1)} ${F(k * .52)},${F(rg() * k * .06)}" stroke="${C(["#7a6a3a", "#a08c4c", "#5a4c2c", "#bca25a"][i % 4])}" stroke-width="${F(Math.max(.9, k * .06))}" fill="none" stroke-linecap="round"/>`; }
      return `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 1.8)}" ry="${F(k * .1)}" fill="${C("#4a3e2a")}"/>` + g; } }); }

  /* ---------- Canada geese afloat (the foreground subject) ---------- */
  const goose = (px, py, k, fog, o) => {
    const C = c => T(mix(c, HZ, fog)), dir = o.dir, pose = o.pose;
    let g = `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * .7)}" ry="${F(k * .04)}" fill="${C(NIGHT ? "#0a1230" : "#3c6078")}" opacity=".5"/>`;
    const bx = px, by = py - k * .08;
    // tail (dark, pointed), body (grey-brown back, cream underside), wing line
    g += `<path d="M${F(bx - dir * k * .5)},${F(by - k * .2)} L${F(bx - dir * k * .78)},${F(by - k * .3)} L${F(bx - dir * k * .5)},${F(by - k * .06)}Z" fill="${C("#2a2420")}"/>`;
    g += `<path d="M${F(bx - dir * k * .56)},${F(by)} Q${F(bx - dir * k * .5)},${F(by - k * .38)} ${F(bx)},${F(by - k * .36)} Q${F(bx + dir * k * .5)},${F(by - k * .33)} ${F(bx + dir * k * .58)},${F(by - k * .06)} Q${F(bx)},${F(by + k * .06)} ${F(bx - dir * k * .56)},${F(by)}Z" fill="${C("#7a6650")}"/>`;
    g += `<path d="M${F(bx - dir * k * .5)},${F(by - k * .02)} Q${F(bx)},${F(by + k * .08)} ${F(bx + dir * k * .56)},${F(by - k * .05)} Q${F(bx + dir * k * .3)},${F(by - k * .17)} ${F(bx - dir * k * .1)},${F(by - k * .15)}Z" fill="${C("#e4d8bc")}" opacity=".9"/>`;
    g += `<path d="M${F(bx - dir * k * .42)},${F(by - k * .2)} Q${F(bx - dir * k * .05)},${F(by - k * .3)} ${F(bx + dir * k * .3)},${F(by - k * .2)}" stroke="${C("#4c3c2c")}" stroke-width="${F(k * .035)}" fill="none"/>`;
    g += `<path d="M${F(bx - dir * k * .5)},${F(by - k * .3)} Q${F(bx)},${F(by - k * .4)} ${F(bx + dir * k * .45)},${F(by - k * .27)}" stroke="${C("#a89472")}" stroke-width="${F(k * .05)}" fill="none" opacity=".8"/>`;
    // neck and head: up and alert, feeding (down into the water), or tucked (asleep)
    const nx = bx + dir * k * .5, ny = by - k * .26;
    let hx, hy, nk;
    if (pose === "feed") { hx = nx + dir * k * .34; hy = by + k * .02; nk = `M${F(nx)},${F(ny)} Q${F(nx + dir * k * .3)},${F(ny - k * .12)} ${F(hx)},${F(hy)}`; }
    else if (pose === "sleep") { hx = bx + dir * k * .1; hy = by - k * .4; nk = `M${F(nx)},${F(ny)} Q${F(nx - dir * k * .1)},${F(ny - k * .34)} ${F(hx)},${F(hy)}`; }
    else { hx = nx + dir * k * .12; hy = by - k * .92; nk = `M${F(nx)},${F(ny)} Q${F(nx - dir * k * .08)},${F(ny - k * .35)} ${F(hx)},${F(hy)}`; }
    g += `<path d="${nk}" stroke="${C("#1c1816")}" stroke-width="${F(k * .11)}" fill="none" stroke-linecap="round"/>`;
    if (pose !== "sleep") {
      g += `<ellipse cx="${F(hx)}" cy="${F(hy)}" rx="${F(k * .1)}" ry="${F(k * .07)}" fill="${C("#1c1816")}"/><path d="M${F(hx + dir * k * .06)},${F(hy - k * .01)} L${F(hx + dir * k * .17)},${F(hy + k * .02)} L${F(hx + dir * k * .06)},${F(hy + k * .05)}Z" fill="${C("#1c1816")}"/>`;
      g += `<path d="M${F(hx - dir * k * .03)},${F(hy + k * .01)} q${F(dir * k * .06)},${F(k * .1)} ${F(dir * k * .13)},${F(k * .03)}" stroke="${C("#f4f0e4")}" stroke-width="${F(k * .035)}" fill="none" stroke-linecap="round"/>`;
      g += `<path d="M${F(nx - dir * k * .02)},${F(ny - k * .02)} q${F(dir * k * .04)},${F(k * .1)} ${F(dir * k * .1)},${F(k * .12)}" stroke="${C("#ece4d0")}" stroke-width="${F(k * .05)}" fill="none" opacity=".6"/>`; }
    else g += `<ellipse cx="${F(hx)}" cy="${F(hy)}" rx="${F(k * .09)}" ry="${F(k * .07)}" fill="${C("#1c1816")}"/>`;
    return g; };
  [[1.2, 22, 1, "up", 1.0], [3.4, 24.5, 1, "feed", .95], [5.2, 22.6, -1, "up", 1.05], [-.4, 28, 1, "up", .9], [6.8, 28.5, -1, "feed", .95],
   [2.2, 33, 1, "up", 1.0], [4.9, 33.5, 1, "up", .85], [-2.2, 36, -1, "feed", .9], [8, 36.5, 1, "up", 1.0], [0.8, 42, -1, "up", .9], [-3.6, 40, 1, "up", .85]]
    .forEach(([x, z, dir, pose, sc]) => w.sprite({ x, z, y: 0, bias: -1, fn: (px, py, k, fog) => goose(px, py, k * 1.1 * sc, fog, { dir, pose: NIGHT ? "sleep" : pose }) }));
  // far rafts of geese and ducks
  for (let i = 0; i < 42; i++) { const x = -26 + r() * 70, z = 150 + r() * 120; if (pondQ(x, z) < 8) continue; const dir = r() < .5 ? -1 : 1;
    w.sprite({ x, z, y: 0, fn: (px, py, k, fog) => goose(px, py, k * 1.1, fog, { dir, pose: NIGHT ? "sleep" : r() < .3 ? "feed" : "up" }) }); }

  /* ---------- far farm lights (night) ---------- */
  if (NIGHT) [[148, 320], [156, 322], [-96, 330]].forEach(([x, z]) => w.sprite({ x, z, y: 3, bias: -2, noRefl: true, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 6)}" fill="url(#gpGlow)" opacity=".5"/><circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(1.3, k * .5))}" fill="#ffe8b0"/>` }));

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#gpWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#gpMist)" opacity="${NIGHT ? op * .5 : op}"/></g>`;
  ["r2", "r1"].forEach((t, i) => { s += w.draw({ where: o => o.tag === t }); s += mist([340, 380][i], WY + 4, [.6, .65][i]); });
  // the pond: sky-coloured water, the mirrored shore, ripple, glitter
  s += `<rect x="0" y="${WY - 1}" width="${W}" height="${H - WY + 1}" fill="url(#gpWater)"/>`;
  s += `<g opacity="${NIGHT ? .5 : .55}" filter="url(#gpRipple)">${w.draw({ mirror: true, where: o => !o.raster })}</g>`;
  s += `<g opacity="${NIGHT ? .35 : .5}" filter="url(#gpRipple)"><rect x="0" y="${WY}" width="${W}" height="30" fill="${NIGHT ? "#12183a" : "#5a4630"}" opacity=".5"/></g>`;
  let wtr = "";
  for (let k = 0; k < 220; k++) { const y = WY + 6 + Math.pow(r(), .8) * (H - WY - 6), t = (y - WY) / (H - WY);
    wtr += `<rect x="${F(r() * W)}" y="${F(y)}" width="${F(26 + r() * 130 * (.4 + t))}" height="${F(1 + t * 1.5)}" rx="1" fill="${NIGHT ? (r() < .5 ? "#6a78a8" : "#0a1030") : (r() < .55 ? "#f0f4f0" : "#28485e")}" opacity="${F(.08 + r() * .14)}"/>`; }
  wtr += `<g class="shimmer" filter="url(#gpRipple)">`;
  if (NIGHT) {
    for (let k = 0; k < 160; k++) { const y = WY + 6 + r() * (H - WY), t = (y - WY) / (H - WY); wtr += `<rect x="${F(r() * W)}" y="${F(y)}" width="${F(2 + r() * 6)}" height="${F(1 + t * 1.4)}" fill="#cfd8ff" opacity="${F(.2 + r() * .4)}"/>`; }
    const lamp = w.proj([-7.2 + 2.1, 2.4, 45]);
    for (let y = lamp[1] + 2; y < H; y += 3 + (y - WY) * .03) { const t = (y - WY) / (H - WY), Lr = 5 + r() * (14 + t * 40);
      wtr += `<rect x="${F(lamp[0] + (r() - .5) * (12 + t * 50) - Lr / 2)}" y="${F(y)}" width="${F(Lr)}" height="${F(1.2 + t * 1.5)}" rx="1" fill="#ffc870" opacity="${F(.5 * (.7 - t * .4) * (.5 + r() * .5))}"/>`; }
  } else {
    for (let y = WY + 4; y < H; y += 3 + (y - WY) * .025) { const t = (y - WY) / (H - WY), n = 3 + Math.floor(t * 6);
      for (let k = 0; k < n; k++) { const x = 40 + r() * 900 * (1 - t * .25), Lr = 8 + r() * (26 + t * 70);
        wtr += `<rect x="${F(x)}" y="${F(y)}" width="${F(Lr)}" height="${F(1.2 + t * 1.6)}" rx="1" fill="#fff4d0" opacity="${F((.7 - x / 1500) * (1 - t * .45))}"/>`; } }
  }
  s += wtr + `</g>`;
  s += w.draw({ where: o => !o.raster });
  s += `<rect x="0" y="${WY - 28}" width="${W}" height="38" fill="url(#gpMist)" opacity="${NIGHT ? .22 : .3}"/>`;
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#gpLight)" style="mix-blend-mode:soft-light" opacity=".8"/>`;
  if (NIGHT) s += `<defs><linearGradient id="gpDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".4"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#gpDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#gpPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
