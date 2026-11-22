/* Beaver Moon Pond: a beaver pond in the Ohio hills at moonrise, the evening before the November
   supermoon is full. Seen from the bank at the water's edge (eye 1.3 m): a domed stick lodge of
   peeled branches on the left of centre, a beaver swimming out from it with a V wake, a gnawed
   sapling on the near bank, grey dead snags standing in the flooded timber, a mud-and-stick dam
   across the right, cattail edges, and a far shore of tamarack gold, bare maples and spruce. The
   big moon (a supermoon) sits just above the far hills on the right, clear of the text corners.
   All land, the lodge, the dam and the snags are placed in metres with world3d(); the hills are
   rasters. opts.time === "night": the moon is bright and pale gold, the pond carries a glitter
   column, the lodge is moonlit from the right, stars, a faint skim of ice at the near reeds.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor(), hexRGB() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function beaverMoonPondArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 7741;
  const r = rng(seed), rs = rng(seed + 5), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 428, EYE = 1.3, FL = 1850;
  const T = c => NIGHT ? mix(mix(c, "#6a7298", .42), "#0a1232", .62) : c;
  const HZ = NIGHT ? "#202c5a" : "#f0dcc0", RIM = NIGHT ? "#b8c4f0" : "#fff0cc", LAMP = "#ffc060";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const LX = 90, LY = 410, MX = 1625, MY = 338, MR = 62;

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#01041a"/><stop offset=".5" stop-color="#0a1842"/><stop offset=".85" stop-color="#1c2c60"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#5f8cc4"/><stop offset=".45" stop-color="#a0bedf"/><stop offset=".8" stop-color="#f0dcc4"/><stop offset="1" stop-color="#f6c88e"/>`;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0c0" stop-opacity=".9"/><stop offset=".22" stop-color="#ffd890" stop-opacity=".45"/><stop offset=".6" stop-color="#ffcc80" stop-opacity=".12"/><stop offset="1" stop-color="#ffcc80" stop-opacity="0"/>`;
  let s = `<defs id="bmDefs">
    <linearGradient id="bmSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="bmLight" cx="${LX}" cy="${LY}" r="1700" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="bmMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".8"/><stop offset="1" stop-color="${HZ}" stop-opacity=".92"/></linearGradient>
    <linearGradient id="bmWater" x1="0" y1="${WY}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">${NIGHT
      ? `<stop offset="0" stop-color="#2a386e"/><stop offset=".4" stop-color="#11214f"/><stop offset="1" stop-color="#050b24"/>`
      : `<stop offset="0" stop-color="#f4d8a8"/><stop offset=".12" stop-color="#bccfd8"/><stop offset=".5" stop-color="#6a94b0"/><stop offset="1" stop-color="#34607c"/>`}</linearGradient>
    <radialGradient id="bmMoonG" cx=".42" cy=".4" r=".7"><stop offset="0" stop-color="${NIGHT ? "#fffaf0" : "#fbf6ec"}"/><stop offset=".7" stop-color="${NIGHT ? "#f1e6cc" : "#ece6dc"}"/><stop offset="1" stop-color="${NIGHT ? "#d8c9a6" : "#d6d2cc"}"/></radialGradient>
    <radialGradient id="bmHalo"><stop offset="0" stop-color="#fff2cc" stop-opacity="${NIGHT ? .55 : .3}"/><stop offset=".4" stop-color="#ffe8b0" stop-opacity="${NIGHT ? .18 : .08}"/><stop offset="1" stop-color="#ffe8b0" stop-opacity="0"/></radialGradient>
    <radialGradient id="bmGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <filter id="bmCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="3" seed="23" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="38" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.8"/></filter>
    <filter id="bmPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="bmSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="bmSoft2"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="bmWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="bmRipple" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".004 .09" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".7 1.4"/></filter>
    <filter id="bmLeafy" x="-10%" y="-8%" width="120%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".15" numOctaves="2" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bmSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 900; i++) { const x = rs() * W, y = Math.pow(rs(), 1.25) * 400, big = rs() < .035;
      if (Math.hypot(x - MX, y - MY) < MR * 2.4) continue;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.7 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .22 + rs() * .55 * (1 - y / 440)))}"/>`; }
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#bmLight)"/>`;
    s += `<g class="rays" opacity=".07" filter="url(#bmSoft)">`;
    for (let k = 0; k < 6; k++) { const a = -.33 + k * .07, L = 2400;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  // the supermoon, a day or less from full, low over the far hills
  if (opts.moon !== false) {
    s += `<circle cx="${MX}" cy="${MY}" r="${MR * (NIGHT ? 4.2 : 3.2)}" fill="url(#bmHalo)"/>`;
    s += `<g opacity="${NIGHT ? 1 : .86}"><circle cx="${MX}" cy="${MY}" r="${MR}" fill="url(#bmMoonG)"/>`;
    const maria = [[-.28, -.2, .3, .22, 20], [.1, -.32, .24, .17, 30], [.3, -.02, .2, .22, -10], [-.1, .12, .4, .2, 5], [-.34, .26, .16, .12, 0], [.06, .42, .22, .12, 0]];
    maria.forEach(([dx, dy, rx, ry, rot]) => s += `<ellipse cx="${F(MX + dx * MR)}" cy="${F(MY + dy * MR)}" rx="${F(rx * MR)}" ry="${F(ry * MR)}" transform="rotate(${rot} ${F(MX + dx * MR)} ${F(MY + dy * MR)})" fill="${NIGHT ? "#a89a88" : "#b4b2b4"}" opacity="${NIGHT ? .42 : .34}" filter="url(#bmSoft2)"/>`);
    for (let i = 0; i < 12; i++) { const a = rs() * 6.28, d = Math.sqrt(rs()) * .85; s += `<circle cx="${F(MX + Math.cos(a) * d * MR)}" cy="${F(MY + Math.sin(a) * d * MR)}" r="${F(1.2 + rs() * 3)}" fill="#fff" opacity=".18"/>`; }
    s += `<circle cx="${MX}" cy="${MY}" r="${MR}" fill="none" stroke="${NIGHT ? "#fff6dc" : "#f0e8dc"}" stroke-width="1.5" opacity=".5"/></g>`;
  }
  // geese going over late, far off: a small loose line
  { const g = rng(seed + 99), bx = 700, by = 120; let v = `<g class="birds">`;
    for (let i = 0; i < 9; i++) { const side = i % 2 ? 1 : -1, n = Math.ceil(i / 2), x = bx + side * n * 26 + (g() - .5) * 6, y = by + n * 11 + (g() - .5) * 4, k = .8 - n * .03, fl = g() < .5 ? 1 : .35;
      v += `<path d="M${F(x - 17 * k)},${F(y - 3 * k)} q${F(8 * k)},${F(-8 * k * fl)} ${F(17 * k)},${F(1 * k)} q${F(9 * k)},${F(-8 * k * fl)} ${F(17 * k)},${F(-1 * k)}" stroke="${NIGHT ? "#02040e" : "#3a3030"}" stroke-width="${F(2.6 * k)}" fill="none" stroke-linecap="round"/>`; }
    if (!NIGHT) s += v + `</g>`; }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#bmCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .03 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .02)}" fill="#16224e" opacity=".3"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#d8c4b8" opacity=".75"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .42)}" fill="#ecd8d0" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .4)}" fill="#fff6ec" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#ffe4c0"/>`); }
    return c + `</g></g>`; };
  if (!NIGHT) s += `<g opacity=".7">` + cloud(440, 130, 400, "drift1") + cloud(1180, 70, 280, "drift2") + cloud(2250, 170, 420, "drift3") + cloud(120, 260, 230, "drift2") + cloud(980, 330, 300, "drift1") + `</g>`;
  else s += `<g opacity=".8">` + cloud(520, 200, 360, "drift1") + cloud(2150, 120, 300, "drift3") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const w = world3d({ h: EYE, hy: WY, f: FL, light: NIGHT ? [.55, .55, -.25] : [-.7, .34, -.5], tone: T, fog: HZ, fogK: .0004,
    shadow: NIGHT ? "#050a1c" : "#4a3a50", rim: RIM, shade: .55, hi: .12, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const nearZ = x => 8 + 3 * N1(x / 8, 1), farZ = x => 250 + 45 * N2(x / 50, 2), sideX = z => 30 + z * .5 + 11 * N3(0, z / 28);
  const pondQ = (x, z) => Math.min(z - nearZ(x), farZ(x) - z, sideX(z) - Math.abs(x));
  const ground = (x, z) => {
    const q = pondQ(x, z), bank = q > 0 ? 0 : .8 * sm(-q / 2.2) + 2.8 * sm((-q - 7) / 70) + 7 * sm((z - 480) / 900);
    return -.5 + bank + .2 * N1(x / 5 + 3, z / 5) * (q > 0 ? 0 : 1); };

  /* ---------- low hills behind the far shore (kept low so the moon clears them) ---------- */
  const ranges = [
    { tag: "r2", zc: 5200, h: 150, sp: 1500, rz: 1500, xs: 12000, seed: 811 },
    { tag: "r1", zc: 2300, h: 70, sp: 640, rz: 420, xs: 5000, seed: 433 } ];
  const hillA = mountainColor({ seed: 71, tree: 5000, goldK: .45, forest: "#3e4638", gold: "#7a6c48", grass: "#54503a", rock: "#6e665a", rock2: "#4e4a44" });
  const hillB = mountainColor({ seed: 73, tree: 5000, goldK: .65, forest: "#384034", gold: "#86683c", grass: "#564a30", rock: "#6e665a", rock2: "#4e4a44" });
  ranges.forEach(R => { const rP = rng(R.seed), PK = [];
    for (let x = -R.xs; x < R.xs; x += R.sp * (.6 + rP() * .7)) PK.push({ x, z: R.zc + (rP() - .5) * R.rz * .6, h: R.h * (.8 + rP() * .4), rx: R.sp * (.8 + rP() * .7), rz: R.rz });
    const MF = mountainField({ seed: R.seed, scale: R.zc * .34, oct: 6, warp: .3, peaks: PK });
    const hh = (x, z) => MF(x, z) * (.5 + .4 * Math.exp(-Math.pow((x / z - .12) / .22, 2)));
    w.raster({ tag: R.tag, z0: R.zc - R.rz * 1.3, z1: R.zc + R.rz * 1.6, step: .0012, minStep: 1, scale: .75, top: 60, bottom: WY + 8, h: hh,
      col: R.tag === "r1" ? hillB : hillA, tone: rgbTone(T), fog: HZ, fogK: .00014, amb: NIGHT ? .55 : .46 }); });

  /* ---------- the banks ---------- */
  const MG = ["#847444", "#9a8650", "#b09a58", "#766a3e", "#665c38", "#bca262"];
  w.terrain({ x0: z => -z * .95 - 2, x1: z => z * .95 + 2, z0: 2.2, z1: 1300, nx: 150, nz: 120, shade: .3, h: ground,
    col: (x, y, z) => { const n = N3(x / 11, z / 11) * .5 + N2(x / 2.5, z / 2.5) * .35 + .5, mud = sm((.3 - y) / .5);
      let c = mix(MG[Math.floor(Math.max(0, Math.min(.999, n)) * MG.length)], MG[(Math.floor(n * 5.3) + 2) % 6], .4);
      c = mix(c, "#463a28", mud * .7); if (z > 480) c = mix(c, "#5e4a30", sm((z - 480) / 600) * .6); return c; } });

  /* ---------- tree painters: crowns, spruce, snags ---------- */
  const BRZ = ["#2e1c10", "#4c2c16", "#6e3e1c", "#92561f", "#b8782c", "#d89c46"], GLD = ["#4a3a14", "#6e5418", "#947220", "#b8902c", "#d8b040", "#eed068"];
  const crown = (px, py, hp, fog, rr, kind) => {
    const C = c => T(mix(c, HZ, fog)), ramp = kind === "gold" ? GLD : BRZ;
    let g = `<ellipse cx="${F(px + hp * .3)}" cy="${F(py + hp * .01)}" rx="${F(hp * .42)}" ry="${F(Math.max(1, hp * .02))}" fill="${NIGHT ? "#02061a" : "#4a3a50"}" opacity=".25"/>`;
    const tw = Math.max(1.2, hp * .035), th = hp * (kind === "bare" ? .5 : .34), cy = py - hp * (kind === "bare" ? .66 : .64);
    g += `<path d="M${F(px - tw)},${F(py)} L${F(px - tw * .6)},${F(py - th)} L${F(px + tw * .6)},${F(py - th)} L${F(px + tw)},${F(py)}Z" fill="${C("#3c2a20")}"/>`;
    g += `<path d="M${F(px)},${F(py)} L${F(px - tw * .2)},${F(py - th)} L${F(px + tw * .6)},${F(py - th)} L${F(px + tw)},${F(py)}Z" fill="${C("#2a1c14")}" opacity=".5"/>`;
    [[-.2, -.5], [.18, -.55], [-.02, -.7]].forEach(([dx, dy]) => g += `<path d="M${F(px)},${F(py - th * .9)} L${F(px + dx * hp * .55)},${F(py - hp * (.5 + Math.abs(dy) * .45))}" stroke="${C("#3c2a20")}" stroke-width="${F(tw * .8)}" stroke-linecap="round"/>`);
    if (kind === "bare") {
      const br = (x, y, a, L, d) => { if (d > 4 || L < hp * .02) return; const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
        g += `<path d="M${F(x)},${F(y)} L${F(ex)},${F(ey)}" stroke="${C(d < 2 ? "#5a4c46" : "#6c5e56")}" stroke-width="${F(Math.max(.7, tw * (1 - d * .22)))}" stroke-linecap="round"/>`;
        const n = d < 2 ? 3 : 2; for (let i = 0; i < n; i++) br(ex, ey, a + (rr() - .5) * 1.2, L * (.55 + rr() * .2), d + 1); };
      for (let i = 0; i < 6; i++) br(px, py - th, -Math.PI / 2 + (i - 2.5) * .36, hp * .24, 0);
      return g; }
    const n = hp > 180 ? 340 : hp > 70 ? 140 : 52, rx = hp * .4, ry = hp * .3, pts = [];
    for (let i = 0; i < n; i++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()); pts.push([Math.cos(a) * d, Math.sin(a) * d, rr()]); }
    pts.sort((a, b) => a[1] - b[1]).forEach(([dx, dy, q]) => {
      const lightK = (NIGHT ? 1 : -1) * dx * .55 - dy * .6 + (q - .5) * .5 + .1, idx = Math.max(0, Math.min(5, Math.round((lightK + .6) * 3.3)));
      const R = hp * (.032 + q * .03) * (hp > 180 ? 1 : 1.5);
      g += `<ellipse cx="${F(px + dx * rx)}" cy="${F(cy + dy * ry)}" rx="${F(R * 1.2)}" ry="${F(R * .8)}" fill="${C(ramp[idx])}"/>`; });
    return g; };
  const spruce = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), tiers = hp > 80 ? 9 : 6, wmax = hp * .2;
    let g = `<ellipse cx="${F(px + hp * .2)}" cy="${F(py + hp * .01)}" rx="${F(hp * .3)}" ry="${F(Math.max(1, hp * .018))}" fill="${NIGHT ? "#02061a" : "#3a3a48"}" opacity=".25"/>`;
    g += `<path d="M${F(px - hp * .018)},${F(py)} L${F(px - hp * .01)},${F(py - hp * .3)} L${F(px + hp * .01)},${F(py - hp * .3)} L${F(px + hp * .018)},${F(py)}Z" fill="${C("#3a2a1e")}"/>`;
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1), yb = py - hp * (.12 + t * .78) , yt = yb - hp * (.34 - t * .14), hw = wmax * (1 - t * .8) * (.9 + rr() * .2), teeth = 5;
      let d = `M${F(px)},${F(yt - hp * .02)} L${F(px - hw)},${F(yb)}`; const lo = [];
      for (let k = 1; k <= teeth; k++) { const u = k / teeth; lo.push([px - hw + 2 * hw * u, yb + (k % 2 ? hp * .035 : -hp * .005) * (.6 + rr() * .8)]); }
      lo.forEach(([x, y]) => d += ` L${F(x)},${F(y)}`);
      g += `<path d="${d}Z" fill="${C(i % 2 ? "#1f3a2c" : "#244434")}"/>`;
      const mid = Math.floor(teeth / 2) + 1; let dl = `M${F(px)},${F(yt - hp * .02)} L${F(px - hw)},${F(yb)}`;
      lo.slice(0, mid).forEach(([x, y]) => dl += ` L${F(x)},${F(y)}`);
      g += `<path d="${dl} L${F(px)},${F(yb)}Z" fill="${C(NIGHT ? "#2a5a46" : "#3a6a48")}" opacity=".9"/>`; }
    return g; };
  const snag = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), tw = Math.max(1.4, hp * .028);
    let g = `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(tw * 3.5)}" ry="${F(Math.max(1, tw * .5))}" fill="${NIGHT ? "#02061a" : "#35505a"}" opacity=".35"/>`;
    g += `<path d="M${F(px - tw)},${F(py)} L${F(px - tw * .55)},${F(py - hp)} L${F(px + tw * .15)},${F(py - hp - tw)} L${F(px + tw * .55)},${F(py - hp)} L${F(px + tw)},${F(py)}Z" fill="${C("#6e665e")}"/>`;
    g += `<path d="M${F(px + tw * .1)},${F(py)} L${F(px + tw * .1)},${F(py - hp - tw * .6)} L${F(px + tw * .55)},${F(py - hp)} L${F(px + tw)},${F(py)}Z" fill="${C("#3e3a38")}" opacity=".55"/>`;
    for (let i = 0; i < 4; i++) { const by = py - hp * (.4 + i * .15 + rr() * .05), dir = i % 2 ? 1 : -1, L = hp * (.2 + rr() * .16);
      g += `<path d="M${F(px)},${F(by)} L${F(px + dir * L)},${F(by - L * (.35 + rr() * .4))}" stroke="${C("#5e5650")}" stroke-width="${F(Math.max(.8, tw * .5))}" stroke-linecap="round"/>`; }
    for (let i = 0; i < 6; i++) g += `<path d="M${F(px - tw * .6 + rr() * tw * 1.2)},${F(py - hp * rr() * .8)} l0,${F(hp * .08)}" stroke="${C("#3e3a38")}" stroke-width="${F(Math.max(.5, tw * .14))}" opacity=".6"/>`;
    g += `<ellipse cx="${F(px + tw * .1)}" cy="${F(py - hp * .72)}" rx="${F(tw * .24)}" ry="${F(tw * .3)}" fill="${C("#1c1816")}"/>`; // a woodpecker hole
    return g; };
  const place = (x, z, h, kind, bias = 0, leafy = false) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = kind === "snag" ? -.5 : ground(x, z);
    w.sprite({ x, z, y, bias, fn: (px, py, k, fog) => { const hh = Math.min(h * k, py - 262);
      const gg = kind === "spruce" ? spruce(px, py, hh, fog, rr) : kind === "snag" ? snag(px, py, hh, fog, rr) : crown(px, py, hh, fog, rr, kind);
      return leafy ? `<g filter="url(#bmLeafy)">${gg}</g>` : gg; } }); };

  // far shore and side banks: tamarack gold, bare maples, bronze oaks, spruce
  for (let i = 0; i < 380; i++) { const x = (r() - .5) * 2 * 340, z = farZ(x) + 4 + Math.pow(r(), 1.5) * 80;
    const u = sx(x, z); if (u < -80 || u > W + 80) continue;
    const t = r(); place(x, z, 8 + r() * 9, t < .3 ? "spruce" : t < .52 ? "gold" : t < .78 ? "bare" : "bronze"); }
  for (let i = 0; i < 100; i++) { const sd = r() < .5 ? -1 : 1, z = 90 + r() * 170, x = sd * (sideX(z) + 5 + r() * 26), u = sx(x, z);
    if (u < -60 || u > W + 60) continue; const t = r(); place(x, z, 9 + r() * 6, t < .35 ? "spruce" : t < .55 ? "gold" : t < .8 ? "bare" : "bronze"); }
  // dead snags standing in the flooded timber
  [[-14, 58, 7.5], [-6, 92, 9], [9, 72, 6.8], [22, 118, 9.5], [-20, 106, 8], [34, 84, 7], [-30, 140, 10], [5, 150, 8.5], [46, 150, 9], [-3, 120, 6.5], [18, 52, 5.5]]
    .forEach(([x, z, h]) => { if (pondQ(x, z) > 3) place(x, z, h, "snag", 0, false); });

  /* ---------- cattails (copied from the marsh pond, tuned shorter) ---------- */
  const cattail = (px, py, hp, fog, rr, dense) => {
    const C = c => T(mix(c, HZ, fog));
    let g = `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(hp * .38)}" ry="${F(Math.max(1, hp * .035))}" fill="${NIGHT ? "#02061a" : "#2a2418"}" opacity=".3"/>`;
    const ns = dense ? 14 : 6;
    for (let i = 0; i < ns; i++) { const u = (i / (ns - 1) - .5) * 2 + (rr() - .5) * .3, base = px + u * hp * .2, top = base + u * hp * .17 + (rr() - .5) * hp * .08, hh = hp * (.55 + rr() * .5);
      const lit = NIGHT ? u > 0 : u < 0, col = lit ? ["#c8b45a", "#a89a46", "#d4c068"][i % 3] : ["#6e6a30", "#58542a", "#7c7436"][i % 3];
      g += `<path d="M${F(base)},${F(py)} Q${F(base + (top - base) * .3)},${F(py - hh * .6)} ${F(top + (rr() - .5) * hp * .12)},${F(py - hh)}" stroke="${C(col)}" stroke-width="${F(Math.max(.8, hp * .016))}" fill="none" stroke-linecap="round"/>`; }
    for (let i = 0; i < (dense ? 5 : 2); i++) { const u = (rr() * 2 - 1), hh = hp * (.8 + rr() * .3), bx = px + u * hp * .2 + u * hp * .17;
      g += `<path d="M${F(px + u * hp * .2)},${F(py)} L${F(bx)},${F(py - hh)}" stroke="${C("#6a5a32")}" stroke-width="${F(Math.max(.6, hp * .008))}"/>`;
      g += `<rect x="${F(bx - hp * .02)}" y="${F(py - hh - hp * .13)}" width="${F(hp * .04)}" height="${F(hp * .13)}" rx="${F(hp * .02)}" fill="${C(u < 0 ? "#7a4a2a" : "#4e2e1c")}"/>`; }
    return g; };
  const reedAt = (x, z, h, dense, bias = 0) => { const rr = rng(seed + Math.round(x * 5.1 + z * 11.7)), y = ground(x, z);
    w.sprite({ x, z, y, bias, fn: (px, py, k, fog) => cattail(px, py, h * k, fog, rr, dense) }); };
  for (let i = 0; i < 240; i++) { const t = r(), z = 12 + Math.pow(r(), 1.3) * 250, sd = r() < .5 ? -1 : 1;
    const x = t < .65 ? sd * (sideX(z) - 1 - r() * 5) : (r() - .5) * 2 * (sideX(z) - 2);
    const zz = t < .65 ? z : farZ(x) - 1 - r() * 4; if (zz < 12) continue; const u = sx(x, zz); if (u < -60 || u > W + 60) continue;
    reedAt(x, zz, 1.1 + r() * .9, zz < 100); }
  [[-8.5, 14, 2.5], [-12, 18, 2.7], [-5.6, 11.5, 2.1], [-15, 12, 2.4], [8.4, 15, 2.5], [12.4, 13, 2.6], [6, 11, 2], [16, 17, 2.7]].forEach(([x, z, h]) => reedAt(x, z, h, true, -3));

  /* ---------- stick structures: the lodge, the dam, floating cuttings ---------- */
  const STK = ["#4a3220", "#6a4a2c", "#8a6a3e", "#a8844e", "#c8a468", "#dcc088"];     // peeled sticks go pale
  const sticks = (px, py, k, fog, rr, hw, hh, count, o = {}) => {
    const C = c => T(mix(c, HZ, fog)), dome = o.dome !== false;
    let g = `<ellipse cx="${F(px)}" cy="${F(py + k * .03)}" rx="${F(hw * k * 1.12)}" ry="${F(Math.max(1.5, k * .14))}" fill="${C(NIGHT ? "#050a1c" : "#3c3226")}" opacity=".55"/>`;
    const topY = py - hh * k * 1.3;
    g += `<path d="M${F(px - hw * k)},${F(py)} C${F(px - hw * k * .9)},${F(py - hh * k * 1.62)} ${F(px + hw * k * .9)},${F(py - hh * k * 1.62)} ${F(px + hw * k)},${F(py)}Z" fill="${C("#2a1e14")}"/>`;
    const pts = [];
    for (let i = 0; i < count; i++) { const a = Math.acos(1 - 2 * rr()) * .5 + (rr() - .5) * .1, ang = rr() * Math.PI, d = Math.sqrt(rr()); pts.push([Math.cos(ang) * (.15 + .85 * d), Math.sin(ang) * d, rr()]); }
    pts.sort((a, b) => a[1] - b[1]).forEach(([u, v, q]) => {
      const edge = 1 - Math.pow(Math.abs(u), 2.4), x = px + u * hw * k, y = py - v * hh * k * 1.28 * edge * (dome ? 1 : .6) + k * .02;
      if (y > py + k * .05) return;
      const lit = (NIGHT ? u : -u) * .5 + v * .3 + (q - .5) * .7, idx = Math.max(0, Math.min(5, Math.round((lit + .4) * 4)));
      const L = k * (.35 + q * .55) * (hw > 2 ? 1 : .8), tilt = (rr() - .5) * .9 + (u > 0 ? -.2 : .2) * v;
      g += `<path d="M${F(x - Math.cos(tilt) * L / 2)},${F(y - Math.sin(tilt) * L / 2)} L${F(x + Math.cos(tilt) * L / 2)},${F(y + Math.sin(tilt) * L / 2)}" stroke="${C(STK[idx])}" stroke-width="${F(Math.max(.9, k * (.045 + q * .035)))}" stroke-linecap="round"/>`; });
    // mud plaster patches on the crown
    if (o.mud) for (let i = 0; i < 9; i++) { const u = (rr() - .5) * 1.4, v = .3 + rr() * .6; g += `<ellipse cx="${F(px + u * hw * k * .8)}" cy="${F(py - v * hh * k * 1.1)}" rx="${F(k * (.2 + rr() * .3))}" ry="${F(k * (.08 + rr() * .1))}" fill="${C("#5a4630")}" opacity=".55"/>`; }
    return g; };
  // the lodge
  w.sprite({ x: -3.2, z: 34, y: 0, bias: -1, fn: (px, py, k, fog) => sticks(px, py, k, fog, rng(seed + 61), 3.3, 1.7, 1500, { mud: true }) });
  // a smaller bank lodge on the left shore, half in the reeds
  w.sprite({ x: -24, z: 80, y: ground(-24, 80) + .05, bias: -1, fn: (px, py, k, fog) => sticks(px, py, k, fog, rng(seed + 62), 2.5, 1.3, 600, { mud: true }) });
  // the dam: a low arc of mud and sticks across the right, spilling water
  for (let i = 0; i < 16; i++) { const t = i / 15, x = 12 + t * 46, z = 98 + Math.sin(t * Math.PI) * -10 + t * 20;
    w.sprite({ x, z, y: 0, fn: (px, py, k, fog) => sticks(px, py, k, fog, rng(seed + 70 + i), 3.4, .7 + .15 * Math.sin(i * 1.7), 220, { dome: false, mud: true }) }); }
  // cuttings afloat: a few peeled branches drifting near the lodge
  [[1, 24, 0.4], [-1.4, 26, -.2], [2.6, 29, .3], [-6, 21, .1]].forEach(([x, z, a], i) => w.sprite({ x, z, y: 0, bias: -1, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog));
    return `<ellipse cx="${F(px)}" cy="${F(py + k * .01)}" rx="${F(k * .8)}" ry="${F(k * .03)}" fill="${C(NIGHT ? "#0a1230" : "#3c6078")}" opacity=".5"/><path d="M${F(px - k * .8)},${F(py - k * .02 * (1 + a))} L${F(px + k * .8)},${F(py - k * .02 * (1 - a))}" stroke="${C("#d8bc84")}" stroke-width="${F(Math.max(1.4, k * .07))}" stroke-linecap="round"/><path d="M${F(px - k * .5)},${F(py - k * .04)} l${F(k * .3)},${F(-k * .12)}" stroke="${C("#b8985c")}" stroke-width="${F(Math.max(.9, k * .035))}" stroke-linecap="round"/>`; } }));

  /* ---------- the beaver, swimming out from the lodge ---------- */
  const beaver = (px, py, k, fog) => {
    const C = c => T(mix(c, HZ, fog)), dir = 1;
    let g = "";
    // V wake spreading behind
    for (let i = 0; i < 3; i++) { const L = k * (1.1 + i * .7), o = k * (.18 + i * .1);
      g += `<path d="M${F(px - k * .15)},${F(py + o * .1)} L${F(px - L)},${F(py - o * .22)} M${F(px - k * .15)},${F(py + o * .1)} L${F(px - L)},${F(py + o * .5)}" stroke="${NIGHT ? "#b8c4e8" : "#f4f6f2"}" stroke-width="${F(Math.max(.8, k * .025))}" fill="none" opacity="${F(.5 - i * .13)}" stroke-linecap="round"/>`; }
    g += `<ellipse cx="${F(px)}" cy="${F(py + k * .015)}" rx="${F(k * .55)}" ry="${F(k * .035)}" fill="${C(NIGHT ? "#0a1230" : "#3a5870")}" opacity=".5"/>`;
    // back (wet dark brown hump), head, nose, ear, eye, whiskers
    g += `<path d="M${F(px - k * .5)},${F(py)} Q${F(px - k * .38)},${F(py - k * .2)} ${F(px - k * .02)},${F(py - k * .17)} Q${F(px + k * .12)},${F(py - k * .06)} ${F(px + k * .06)},${F(py)}Z" fill="${C("#4a2c1a")}"/>`;
    g += `<path d="M${F(px - k * .4)},${F(py - k * .1)} Q${F(px - k * .22)},${F(py - k * .19)} ${F(px - k * .02)},${F(py - k * .16)}" stroke="${C(NIGHT ? "#8a7a68" : "#9a6a44")}" stroke-width="${F(k * .03)}" fill="none" opacity=".7"/>`;
    const hx = px + k * .22, hy = py - k * .1;
    g += `<path d="M${F(hx - k * .13)},${F(hy + k * .1)} Q${F(hx - k * .14)},${F(hy - k * .1)} ${F(hx + k * .06)},${F(hy - k * .12)} Q${F(hx + k * .24)},${F(hy - k * .1)} ${F(hx + k * .26)},${F(hy + k * .02)} L${F(hx + k * .2)},${F(hy + k * .1)}Z" fill="${C("#5a361f")}"/>`;
    g += `<ellipse cx="${F(hx + k * .25)}" cy="${F(hy + k * .01)}" rx="${F(k * .035)}" ry="${F(k * .028)}" fill="${C("#1c1210")}"/>`;
    g += `<circle cx="${F(hx + k * .02)}" cy="${F(hy - k * .06)}" r="${F(Math.max(.7, k * .02))}" fill="#0c0806"/><ellipse cx="${F(hx - k * .08)}" cy="${F(hy - k * .12)}" rx="${F(k * .035)}" ry="${F(k * .03)}" fill="${C("#3a2214")}"/>`;
    g += `<path d="M${F(hx + k * .2)},${F(hy + k * .04)} l${F(k * .12)},${F(k * .01)} M${F(hx + k * .2)},${F(hy + k * .06)} l${F(k * .11)},${F(k * .05)}" stroke="${C("#c8b8a0")}" stroke-width="${F(Math.max(.5, k * .012))}" opacity=".7"/>`;
    // the flat tail just breaking the surface behind
    g += `<path d="M${F(px - k * .5)},${F(py)} q${F(-k * .22)},${F(-k * .02)} ${F(-k * .42)},${F(k * .01)} q${F(k * .2)},${F(k * .05)} ${F(k * .42)},${F(k * .01)}Z" fill="${C("#241810")}"/>`;
    return g; };
  w.sprite({ x: 4.4, z: 21, y: 0, bias: -2, fn: (px, py, k, fog) => beaver(px, py, k * 1.5, fog) });

  /* ---------- a gnawed sapling on the near left bank, pointed like a pencil ---------- */
  w.sprite({ x: -10.5, z: 13, y: ground(-10.5, 13), bias: -3, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog));
    let g = `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 1.3)}" ry="${F(k * .1)}" fill="${C(NIGHT ? "#050a1c" : "#3c3226")}" opacity=".4"/>`;
    for (let i = 0; i < 16; i++) { const a = rg() * 6.28, d = .15 + rg() * .9; g += `<path d="M${F(px + Math.cos(a) * d * k)},${F(py + Math.sin(a) * d * k * .1)} l${F(k * .12)},${F(-k * .03)}" stroke="${C("#e4cc98")}" stroke-width="${F(Math.max(1, k * .035))}" stroke-linecap="round"/>`; }
    const tw = k * .17;
    g += `<path d="M${F(px - tw * 1.3)},${F(py)} L${F(px - tw * .9)},${F(py - k * .55)} L${F(px - tw * .25)},${F(py - k * .78)} L${F(px + tw * .25)},${F(py - k * .78)} L${F(px + tw * .9)},${F(py - k * .55)} L${F(px + tw * 1.3)},${F(py)}Z" fill="${C("#d8bc84")}"/>`;
    g += `<path d="M${F(px)},${F(py)} L${F(px)},${F(py - k * .78)} L${F(px + tw * .25)},${F(py - k * .78)} L${F(px + tw * .9)},${F(py - k * .55)} L${F(px + tw * 1.3)},${F(py)}Z" fill="${C("#a88a5a")}" opacity=".6"/>`;
    // the pencil-point taper above the cut, standing as a thin trunk with a few bare twigs
    g += `<path d="M${F(px - tw * .25)},${F(py - k * .78)} L${F(px - tw * .2)},${F(py - k * 2.5)} L${F(px + tw * .2)},${F(py - k * 2.5)} L${F(px + tw * .25)},${F(py - k * .78)}Z" fill="${C("#7a6a58")}"/>`;
    for (let i = 0; i < 5; i++) { const by = py - k * (1.1 + i * .3), dir = i % 2 ? 1 : -1; g += `<path d="M${F(px)},${F(by)} l${F(dir * k * (.3 + rg() * .25))},${F(-k * .25)}" stroke="${C("#6a5a48")}" stroke-width="${F(Math.max(.8, k * .02))}" stroke-linecap="round"/>`; }
    for (let i = 0; i < 10; i++) g += `<path d="M${F(px - tw * .9 + rg() * tw * 1.8)},${F(py - k * (.1 + rg() * .45))} l${F(tw * .5)},${F(k * .03)}" stroke="${C("#8a6c3c")}" stroke-width="${F(Math.max(.6, k * .015))}" opacity=".7"/>`;
    return g; } });

  /* ---------- far farm lights and a lit window (night) ---------- */
  if (NIGHT) [[150, 262], [160, 264], [-110, 272]].forEach(([x, z]) => w.sprite({ x, z, y: 3, bias: -2, noRefl: true, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 6)}" fill="url(#bmGlow)" opacity=".5"/><circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(1.3, k * .5))}" fill="#ffe8b0"/>` }));

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#bmWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#bmMist)" opacity="${NIGHT ? op * .5 : op}"/></g>`;
  ["r2", "r1"].forEach((t, i) => { s += w.draw({ where: o => o.tag === t }); s += mist([350, 385][i], WY + 4, [.6, .65][i]); });
  s += `<rect x="0" y="${WY - 1}" width="${W}" height="${H - WY + 1}" fill="url(#bmWater)"/>`;
  s += `<g opacity="${NIGHT ? .5 : .55}" filter="url(#bmRipple)">${w.draw({ mirror: true, where: o => !o.raster })}</g>`;
  s += `<g opacity="${NIGHT ? .35 : .5}" filter="url(#bmRipple)"><rect x="0" y="${WY}" width="${W}" height="30" fill="${NIGHT ? "#12183a" : "#5a4630"}" opacity=".5"/></g>`;
  let wtr = "";
  for (let k = 0; k < 220; k++) { const y = WY + 6 + Math.pow(r(), .8) * (H - WY - 6), t = (y - WY) / (H - WY);
    wtr += `<rect x="${F(r() * W)}" y="${F(y)}" width="${F(26 + r() * 130 * (.4 + t))}" height="${F(1 + t * 1.5)}" rx="1" fill="${NIGHT ? (r() < .5 ? "#6a78a8" : "#0a1030") : (r() < .55 ? "#f0f4f0" : "#28485e")}" opacity="${F(.08 + r() * .14)}"/>`; }
  wtr += `<g class="shimmer" filter="url(#bmRipple)">`;
  if (NIGHT) {
    // the moon's glitter column: short bright dashes stacked below the moon, widening toward the viewer
    for (let y = WY + 3; y < H; y += 2.6 + (y - WY) * .02) { const t = (y - WY) / (H - WY), n = 2 + Math.floor(t * 4);
      for (let k = 0; k < n; k++) { const Lr = 6 + r() * (16 + t * 60), x = MX + (r() - .5) * (46 + t * 330) - Lr / 2;
        wtr += `<rect x="${F(x)}" y="${F(y)}" width="${F(Lr)}" height="${F(1.2 + t * 1.8)}" rx="1" fill="#fff0c8" opacity="${F(.75 * (1 - t * .5) * (.5 + r() * .5))}"/>`; } }
    for (let k = 0; k < 120; k++) { const y = WY + 6 + r() * (H - WY), t = (y - WY) / (H - WY); wtr += `<rect x="${F(r() * W)}" y="${F(y)}" width="${F(2 + r() * 6)}" height="${F(1 + t * 1.4)}" fill="#cfd8ff" opacity="${F(.15 + r() * .35)}"/>`; }
  } else {
    for (let y = WY + 4; y < H; y += 3 + (y - WY) * .025) { const t = (y - WY) / (H - WY), n = 3 + Math.floor(t * 6);
      for (let k = 0; k < n; k++) { const x = 40 + r() * 900 * (1 - t * .25), Lr = 8 + r() * (26 + t * 70);
        wtr += `<rect x="${F(x)}" y="${F(y)}" width="${F(Lr)}" height="${F(1.2 + t * 1.6)}" rx="1" fill="#fff4d0" opacity="${F((.7 - x / 1500) * (1 - t * .45))}"/>`; } }
    for (let y = WY + 3; y < H; y += 5 + (y - WY) * .03) { const t = (y - WY) / (H - WY), Lr = 4 + r() * (12 + t * 30);
      wtr += `<rect x="${F(MX + (r() - .5) * (30 + t * 160) - Lr / 2)}" y="${F(y)}" width="${F(Lr)}" height="${F(1 + t * 1.2)}" rx="1" fill="#f6f2e8" opacity="${F(.3 * (1 - t * .5))}"/>`; }
  }
  s += wtr + `</g>`;
  s += w.draw({ where: o => !o.raster });
  s += `<rect x="0" y="${WY - 28}" width="${W}" height="38" fill="url(#bmMist)" opacity="${NIGHT ? .22 : .3}"/>`;
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#bmLight)" style="mix-blend-mode:soft-light" opacity=".8"/>`;
  if (NIGHT) s += `<defs><linearGradient id="bmDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".38"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bmDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#bmPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
