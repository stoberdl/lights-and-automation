/* Winter Palm House: a Victorian iron-and-glass conservatory in a snowed-over botanical garden.
   A domed octagon with a lantern and gilt star stands between two barrel-vaulted wings that end in
   gabled pavilions stepping forward. Palms, tree ferns and banana leaves fill the glass. A brick
   path runs up to the wreathed door between clipped yews hung with lights, iron lamp posts and
   urns of red poinsettias. Bare park trees and a hazy town stand behind.
   Everything on the ground is placed in metres and projected by one camera (world3d().proj).
   opts.time === "night": the house glows from inside, moon, stars, lamps and yew lights.
   Same shape as reference/autumn-valley.js. Needs rng(), mix() and world3d() from
   reference/scene-helpers.js. opts.part = "sky" | "clouds" | "land".                     */
function winterPalmHouseArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 4471;
  const r = rng(seed), rs = rng(seed + 3), rt = rng(seed + 11), rp = rng(seed + 19), rg = rng(seed + 23);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 424, EYE = 3.1, FL = 1900;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .35), "#0a1334", .58) : mix(c, "#ffd8c0", .06);
  const HZ = NIGHT ? "#232f5a" : "#e8d8d8";
  const w = world3d({ h: EYE, hy: WY, f: FL, light: [-.7, .4, -.5], tone: T });
  const P = (x, y, z) => w.proj([x, y, z]);
  const K = z => FL / z;
  const pt = p => F(p[0]) + "," + F(p[1]);
  const poly = (pts, fill, extra = "") => `<path d="M${pts.map(pt).join("L")}Z" fill="${fill}" ${extra}/>`;
  const line = (pts, c, wd, extra = "") => `<path d="M${pts.map(pt).join("L")}" fill="none" stroke="${c}" stroke-width="${F(wd)}" ${extra}/>`;
  const ell = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(rx)}" ry="${F(ry)}" fill="${fill}" ${extra}/>`;

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#040720"/><stop offset=".55" stop-color="#0e1a44"/><stop offset="1" stop-color="#2c3866"/>`
    : `<stop offset="0" stop-color="#6c93c6"/><stop offset=".45" stop-color="#a9c4e2"/><stop offset=".8" stop-color="#ecd8da"/><stop offset="1" stop-color="#ffdcc0"/>`;
  let s = `<defs>
    <linearGradient id="phSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <linearGradient id="phSnow" x1="0" y1="${WY}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${NIGHT ? "#39467a" : "#e4dcea"}"/><stop offset=".25" stop-color="${NIGHT ? "#2c3a70" : "#f6f2f8"}"/><stop offset="1" stop-color="${NIGHT ? "#121c44" : "#bccae8"}"/></linearGradient>
    <radialGradient id="phSun" cx="-120" cy="320" r="1500" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff0cc" stop-opacity=".9"/><stop offset=".3" stop-color="#ffd0a8" stop-opacity=".35"/><stop offset="1" stop-color="#ffc098" stop-opacity="0"/></radialGradient>
    <linearGradient id="phGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NIGHT ? "#a8742c" : "#c4dcea"}"/><stop offset=".6" stop-color="${NIGHT ? "#e8b050" : "#8fb4b8"}"/><stop offset="1" stop-color="${NIGHT ? "#ffd684" : "#557a70"}"/></linearGradient>
    <radialGradient id="phGlow"><stop offset="0" stop-color="#ffd890" stop-opacity=".9"/><stop offset=".4" stop-color="#ffb450" stop-opacity=".28"/><stop offset="1" stop-color="#ffb450" stop-opacity="0"/></radialGradient>
    <radialGradient id="phMoon"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".5"/><stop offset=".35" stop-color="#9fb8f0" stop-opacity=".14"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
    <filter id="phCloudy" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="36" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="3"/></filter>
    <filter id="phLeafy" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="phSoft" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="phPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
  </defs>`;
  const DEFS = s;
  s += `<rect width="${W}" height="${H}" fill="url(#phSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 800; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 390;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(rs() < .04 ? 1.7 : .45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(.2 + rs() * .6 * (1 - y / 430))}"/>`; }
    s += `<circle cx="1010" cy="100" r="170" fill="url(#phMoon)"/><circle cx="1010" cy="100" r="27" fill="#f2f0e2"/><circle cx="1002" cy="93" r="6" fill="#c8c8b8" opacity=".45"/><circle cx="1019" cy="108" r="4" fill="#c8c8b8" opacity=".4"/>`;
  } else s += `<rect width="${W}" height="${H}" fill="url(#phSun)"/>`;
  const skyPart = s;

  /* ---------------- clouds ---------------- */
  const cloud = (x, y, wd, cls) => {
    let c = `<g class="${cls}"><g filter="url(#phCloudy)">`;
    const L = [];
    for (let k = 0; k < 11; k++) { const t = k / 10; L.push([x + (t - .5) * wd, y - Math.sin(t * Math.PI) * wd * .05 * (.5 + rs()), wd * (.05 + rs() * .05)]); }
    L.forEach(([a, b, R]) => c += ell(a + R * .15, b + R * .22, R * 1.3, R * .45, NIGHT ? "#141f4c" : "#d4bccc", `opacity=".85"`));
    L.forEach(([a, b, R]) => c += ell(a, b, R * 1.05, R * .45, NIGHT ? "#222e60" : "#fbe8e2", `opacity=".9"`));
    L.forEach(([a, b, R]) => c += ell(a - R * .3, b - R * .16, R * .6, R * .2, NIGHT ? "#34427a" : "#fff8ec"));
    return c + `</g></g>`; };
  const clouds = `<g opacity="${NIGHT ? .75 : .85}">` + cloud(380, 285, 520, "drift1") + cloud(1560, 75, 300, "drift2") + cloud(2160, 292, 560, "drift3") + cloud(660, 52, 230, "drift2") + `</g>`;

  /* ---------------- far: hills, town, bare woods ---------------- */
  let L = "";
  const band = (base, amp, col, rr) => { let d = `M0,${H} L0,${base}`;
    for (let x = 0; x <= W; x += 80) d += ` L${x},${F(base - amp * (.5 + .35 * Math.sin(x / 310 + base) + .3 * rr()))}`;
    return `<path d="${d} L${W},${H}Z" fill="${col}"/>`; };
  L += band(404, 44, NIGHT ? "#1d2854" : "#bcc0da", rt);
  // town roofs and two spires in the haze
  for (let x = 10; x < W; x += 26 + rt() * 40) { const hh = 14 + rt() * 24, wd = 20 + rt() * 26, y = 412, c = NIGHT ? "#18224a" : mix("#a49cb8", "#b8a8b4", rt());
    L += `<path d="M${F(x)},${y} v${F(-hh)} l${F(wd / 2)},${F(-6 - rt() * 9)} l${F(wd / 2)},${F(6 + rt() * 6)} V${y}Z" fill="${c}"/>`;
    L += `<path d="M${F(x)},${F(y - hh)} l${F(wd / 2)},-8 l${F(wd / 2)},7" stroke="${NIGHT ? "#4a5890" : "#f4eef6"}" stroke-width="3" fill="none"/>`;
    for (let q = 0; q < 3; q++) if (rt() < (NIGHT ? .5 : .7)) L += `<rect x="${F(x + 4 + q * (wd - 8) / 3)}" y="${F(y - hh * .7)}" width="3" height="4.5" fill="${NIGHT ? "#ffce78" : "#7c7894"}"/>`; }
  [[520, 76], [2230, 62]].forEach(([x, h]) => L += `<path d="M${x - 9},412 V${412 - h * .55} L${x},${412 - h} L${x + 9},${412 - h * .55} V412Z" fill="${NIGHT ? "#1a244e" : "#a8a0be"}"/>`);

  // a bare tree: forking limbs, then a haze of twigs, with snow on the upper side of the big limbs
  const bare = (px, py, hp, col, snow, rr) => {
    let limbs = "", twigs = "", sn = "";
    const br = (x, y, a, len, wd, d) => {
      const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
      const seg = `M${F(x)},${F(y)} Q${F((x + ex) / 2 + (rr() - .5) * len * .25)},${F((y + ey) / 2)} ${F(ex)},${F(ey)}`;
      if (d < 3) limbs += `<path d="${seg}" stroke="${col}" stroke-width="${F(Math.max(.7, wd))}" fill="none" stroke-linecap="round"/>`;
      else twigs += seg;
      if (snow && d > 0 && d < 3) sn += `M${F(x)},${F(y - wd * .5)} L${F(ex)},${F(ey - wd * .4)}`;
      if (d < (hp > 140 ? 5 : 3)) { const n = d < 2 ? 3 : 2;
        for (let i = 0; i < n; i++) br(ex, ey, a + (i - (n - 1) / 2) * .62 + (rr() - .5) * .5 + (-Math.PI / 2 - a) * .14, len * (.66 + rr() * .16), wd * .58, d + 1); } };
    br(px, py, -Math.PI / 2 + (rr() - .5) * .12, hp * .3, hp * .045, 0);
    return limbs + `<path d="${twigs}" stroke="${col}" stroke-width="${F(Math.max(.5, hp * .0035))}" fill="none" opacity=".75"/>` + (sn ? `<path d="${sn}" stroke="${NIGHT ? "#56669c" : "#fdfaff"}" stroke-width="${F(Math.max(.8, hp * .006))}" fill="none"/>` : ""); };
  const fir = (px, py, hp, col, snow) => { let g = "";
    for (let i = 0; i < 7; i++) { const y = py - hp * (1 - i * .125), wd = hp * (.07 + i * .035);
      g += `<path d="M${F(px)},${F(y)} L${F(px + wd)},${F(y + hp * .2)} L${F(px + wd * .4)},${F(y + hp * .17)} L${F(px)},${F(y + hp * .22)} L${F(px - wd * .45)},${F(y + hp * .17)} L${F(px - wd)},${F(y + hp * .2)}Z" fill="${col}"/><path d="M${F(px)},${F(y)} L${F(px - wd * .85)},${F(y + hp * .17)} L${F(px - wd * .25)},${F(y + hp * .11)}Z" fill="${snow}"/>`; }
    return g; };

  L += `<rect x="0" y="406" width="${W}" height="${H - 406}" fill="url(#phSnow)"/>`;
  // two belts of park woods; trees thin out directly behind the glass so the dome reads against sky
  [[190, 150, .55], [120, 90, .28]].forEach(([z, n, haze]) => {
    const items = [];
    for (let i = 0; i < n; i++) items.push([(rt() - .5) * z * 1.5, z + rt() * 30, 7 + rt() * 6, rt()]);
    items.sort((a, b) => b[1] - a[1]);
    items.forEach(([x, zz, h, kind]) => {
      const p = P(x, 0, zz), mid = p[0] > 860 && p[0] < 1740, hp = h * K(zz) * (mid ? .62 : 1);
      if (kind < .22) L += fir(p[0], p[1], hp * .9, mix(T("#2c4a48"), HZ, haze), mix(T("#e8eefa"), HZ, haze));
      else L += bare(p[0], p[1], hp, mix(T("#4a3c46"), HZ, haze), false, rt); });
    L += `<rect x="-50" y="${F(P(0, 0, z)[1] - 8)}" width="${W + 100}" height="26" fill="${HZ}" opacity=".42" filter="url(#phSoft)"/>`; });

  /* ---------------- the palm house ---------------- */
  const CX = .6, CZ = 58, RO = 6.4, DR = 5.6, DH = 5.2;       // centre, octagon radius, drum height, dome rise
  const WZ = 60, WR = 3.5, WH = 3.2;                           // wing axis depth, vault radius, wall height
  const IRON = NIGHT ? "#16222c" : "#f2f4ee", IRON2 = NIGHT ? "#0c141e" : "#b4c4bc", STONE = T("#c9b8a6"), BRICK = T("#a4584a"), SNOW = NIGHT ? "#96a6d8" : "#fdfbff";
  const glass = pts => poly(pts, "url(#phGlass)");

  // foliage seen through the glass
  const PG = NIGHT ? ["#23300f", "#36481a", "#566420"] : ["#1d4a34", "#2f6a44", "#54905a"];
  const palm = (x, z, h, rr) => { const b = P(x, 0, z), k = K(z), top = [b[0] + (rr() - .5) * k * .8, b[1] - h * k];
    let g = `<path d="M${pt(b)} Q${F(b[0] + (rr() - .5) * k)},${F((b[1] + top[1]) / 2)} ${pt(top)}" stroke="${NIGHT ? "#3a2810" : "#5c4a34"}" stroke-width="${F(k * .24)}" fill="none"/>`;
    for (let i = 0; i < 11; i++) { const a = -Math.PI + i / 10 * Math.PI + (rr() - .5) * .3, len = k * (1.5 + rr() * .8);
      const ex = top[0] + Math.cos(a) * len, ey = top[1] + Math.sin(a) * len * .55 + len * .38, mx = top[0] + Math.cos(a) * len * .6, my = top[1] + Math.sin(a) * len * .75 - len * .1;
      const c = PG[1 + (i % 2)];
      g += `<path d="M${pt(top)} Q${F(mx)},${F(my)} ${F(ex)},${F(ey)} Q${F(mx)},${F(my + len * .24)} ${pt(top)}Z" fill="${c}"/>`;
      for (let q = .3; q < 1; q += .13) { const qx = (1 - q) * (1 - q) * top[0] + 2 * q * (1 - q) * mx + q * q * ex, qy = (1 - q) * (1 - q) * top[1] + 2 * q * (1 - q) * my + q * q * ey;
        g += `<path d="M${F(qx)},${F(qy)} l${F(Math.cos(a) * len * .08)},${F(len * .22 * (1 - q * .4))}" stroke="${c}" stroke-width="${F(Math.max(1, k * .07))}"/>`; } }
    return g; };
  const banana = (x, z, h, rr) => { const b = P(x, 0, z), k = K(z); let g = "";
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .34 + (rr() - .5) * .2, len = h * k * (.6 + rr() * .4), ex = b[0] + Math.cos(a) * len, ey = b[1] + Math.sin(a) * len, wd = len * .17;
      g += `<path d="M${pt(b)} Q${F((b[0] + ex) / 2 - wd)},${F((b[1] + ey) / 2 - wd * .3)} ${F(ex)},${F(ey)} Q${F((b[0] + ex) / 2 + wd)},${F((b[1] + ey) / 2 + wd * .3)} ${pt(b)}Z" fill="${PG[i % 3]}"/><path d="M${pt(b)} L${F(ex)},${F(ey)}" stroke="${PG[2]}" stroke-width="1.4"/>`; }
    return g; };
  const bush = (x, z, rad, rr) => { const b = P(x, .8, z), k = K(z); let g = "";
    for (let i = 0; i < 26; i++) g += ell(b[0] + (rr() - .5) * rad * k * 2, b[1] + (rr() - .6) * rad * k, k * (.18 + rr() * .22), k * (.12 + rr() * .14), PG[Math.floor(rr() * 3)]);
    return g; };

  // one wing: a brick plinth, glazed wall and a half-round vault running from x0 to x1
  const wing = (x0, x1) => {
    const zf = WZ - WR, n = Math.round(Math.abs(x1 - x0) / 1.05);
    const arc = (x, a) => P(x, WH + WR * Math.sin(a), WZ - WR * Math.cos(a));
    const A = []; for (let j = 0; j <= 8; j++) A.push(j / 8 * Math.PI / 2);
    const out = [P(x0, .8, zf), ...A.map(a => arc(x0, a)), ...A.slice().reverse().map(a => arc(x1, a)), P(x1, .8, zf)];
    let g = glass(out);
    for (let x = Math.min(x0, x1) + 1.2; x < Math.max(x0, x1) - .5; x += 2 + rp() * .8) {
      const k = rp(); g += k < .4 ? palm(x, WZ + .5, 3 + rp() * 2, rp) : k < .7 ? banana(x, WZ - .5, 3 + rp() * 1.5, rp) : bush(x, WZ - 1, 1.2, rp);
      g += bush(x + 1, WZ - 2, .9, rp); }
    // pane sheen
    if (!NIGHT) for (let i = 0; i < n; i += 3) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + .8) / n;
      g += poly([arc(a, .25), arc(b, .25), arc(b, 1.2), arc(a, 1.2)], "#ffffff", `opacity=".2"`); }
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n;
      g += line([P(x, .8, zf), ...A.map(a => arc(x, a))], IRON, i % 4 ? 1.6 : 4); }
    [0, .42, .8, 1.15].forEach(a => g += line([arc(x0, a), arc(x1, a)], IRON, a ? 1.5 : 5));
    g += line([P(x0, 2.5, zf), P(x1, 2.5, zf)], IRON, 2);
    // ridge cresting and snow lying on the crown of the vault
    g += poly([arc(x0, 1.2), arc(x1, 1.2), arc(x1, Math.PI / 2), arc(x0, Math.PI / 2)], SNOW, `opacity=".86"`);
    g += line([arc(x0, Math.PI / 2), arc(x1, Math.PI / 2)], IRON2, 4);
    for (let i = 0; i <= n * 2; i++) { const p = arc(x0 + (x1 - x0) * i / (n * 2), Math.PI / 2);
      g += `<path d="M${pt(p)} v-9 m-3,3 l3,-4 l3,4" stroke="${NIGHT ? "#202c50" : "#7c948c"}" stroke-width="1.5" fill="none"/>`; }
    g += poly([P(x0, 0, zf - .1), P(x1, 0, zf - .1), P(x1, .85, zf - .1), P(x0, .85, zf - .1)], BRICK);
    for (let y = .2; y < .8; y += .2) g += line([P(x0, y, zf - .12), P(x1, y, zf - .12)], T("#d8b4a0"), .9);
    g += line([P(x0, .9, zf - .15), P(x1, .9, zf - .15)], STONE, 5) + line([P(x0, 1, zf - .15), P(x1, 1, zf - .15)], SNOW, 3);
    return g; };

  // gabled end pavilion standing forward of the wing, with its inner side wall in view
  const endHouse = (x, side) => {
    const hw = 3, zf = 53.5, zb = WZ - 1, hh = 4.1, pk = 6.7, xi = x - side * hw;
    let g = glass([P(xi, .8, zf), P(xi, hh, zf), P(xi, hh, zb), P(xi, .8, zb)]);
    for (let i = 0; i <= 4; i++) { const z = zf + (zb - zf) * i / 4; g += line([P(xi, .8, z), P(xi, hh, z)], IRON, 2); }
    g += poly([P(xi, 0, zf), P(xi, .85, zf), P(xi, .85, zb), P(xi, 0, zb)], T("#80463c"));
    g += poly([P(xi, hh, zf - .2), P(x, pk, zf - .2), P(x, pk, zb), P(xi, hh, zb)], SNOW) + line([P(xi, hh, zf - .2), P(xi, hh, zb)], IRON2, 3);
    const front = [P(x - hw, .8, zf), P(x - hw, hh, zf), P(x, pk, zf), P(x + hw, hh, zf), P(x + hw, .8, zf)];
    g += glass(front) + palm(x - .8, zf + 2, 3.6 + rp(), rp) + banana(x + 1.2, zf + 1.5, 3, rp) + bush(x - 1.6, zf + 1, .9, rp) + bush(x + .4, zf + 1, 1, rp);
    if (!NIGHT) g += poly([P(x - 2.4, 1, zf), P(x - 1.5, 1, zf), P(x - .3, 4, zf), P(x - 1.2, 4, zf)], "#fff", `opacity=".18"`);
    for (let u = -hw; u <= hw + .01; u += 1) g += line([P(x + u, .8, zf), P(x + u, hh + (pk - hh) * (1 - Math.abs(u) / hw), zf)], IRON, Math.abs(u) === hw ? 5 : 1.8);
    [2.4, hh].forEach(y => g += line([P(x - hw, y, zf), P(x + hw, y, zf)], IRON, y === hh ? 4 : 2));
    const fan = []; for (let j = 0; j <= 12; j++) { const a = Math.PI * j / 12; fan.push(P(x - 1.5 * Math.cos(a), hh + 1.5 * Math.sin(a), zf)); }
    g += line(fan, IRON, 2.5);
    g += line([P(x - hw - .3, hh - .1, zf), P(x, pk + .15, zf), P(x + hw + .3, hh - .1, zf)], IRON, 6);
    g += line([P(x - hw - .3, hh + .08, zf), P(x, pk + .35, zf), P(x + hw + .3, hh + .08, zf)], SNOW, 5, `stroke-linejoin="round"`);
    g += line([P(x, pk + .3, zf), P(x, pk + 1.1, zf)], IRON2, 3) + ell(...P(x, pk + 1.15, zf), 4.5, 4.5, "#d8a838");
    g += poly([P(x - hw, 0, zf), P(x + hw, 0, zf), P(x + hw, .85, zf), P(x - hw, .85, zf)], BRICK);
    for (let y = .2; y < .8; y += .2) g += line([P(x - hw, y, zf), P(x + hw, y, zf)], T("#d8b4a0"), .9);
    g += line([P(x - hw - .1, .9, zf), P(x + hw + .1, .9, zf)], STONE, 6) + line([P(x - hw, 1.02, zf), P(x + hw, 1.02, zf)], SNOW, 3);
    return g; };

  let G = "";
  // shadow and warm spill under the whole house
  { const a = P(CX - 24, 0, 55), b = P(CX + 24, 0, 55);
    G += ell((a[0] + b[0]) / 2, a[1] + 4, (b[0] - a[0]) / 2 * 1.06, 14, NIGHT ? "#070d2a" : "#7488bc", `opacity=".4" filter="url(#phSoft)"`); }
  G += wing(CX - 19, CX - RO + .4) + wing(CX + RO - .4, CX + 19);
  G += endHouse(CX - 19.5, -1) + endHouse(CX + 19.5, 1);

  // the central octagon and its dome (only the faces toward the viewer)
  const ang = []; for (let i = 0; i < 5; i++) ang.push(-Math.PI / 2 + i * Math.PI / 4);
  const fine = []; for (let i = 0; i <= 16; i++) fine.push(-Math.PI / 2 + i * Math.PI / 16);
  const V = (a, rad, y) => P(CX + rad * Math.sin(a), y, CZ - rad * Math.cos(a));
  const dome = (t, a) => { const u = t * 1.32; return V(a, RO * .96 * Math.pow(Math.cos(u), .82), DR + DH * Math.sin(u) / Math.sin(1.32)); };
  const TS = []; for (let j = 0; j <= 10; j++) TS.push(j / 10);
  const domeOut = [...TS.map(t => dome(t, -Math.PI / 2)), ...fine.map(a => dome(1, a)), ...TS.slice().reverse().map(t => dome(t, Math.PI / 2))];
  G += glass([...ang.map(a => V(a, RO, DR)), ...ang.slice().reverse().map(a => V(a, RO, .8))]);
  G += glass([...domeOut, ...fine.slice().reverse().map(a => dome(0, a))]);
  G += palm(CX - 2.6, CZ + 1, 7.2, rp) + palm(CX + 2.4, CZ + 2, 8, rp) + palm(CX + .3, CZ + 3, 6, rp) + banana(CX - 3.8, CZ - 2, 4.2, rp) + banana(CX + 3.9, CZ - 2, 3.8, rp) + bush(CX - 2, CZ - 3, 1.5, rp) + bush(CX + 2.2, CZ - 3, 1.5, rp);
  // facet shading (light from the left) and sheen
  for (let i = 0; i < 4; i++) {
    const face = [V(ang[i], RO, .8), V(ang[i], RO, DR), V(ang[i + 1], RO, DR), V(ang[i + 1], RO, .8)];
    G += poly(face, i < 2 ? "#fff4dc" : "#22405c", `opacity="${NIGHT ? .05 : [.2, .1, .1, .24][i]}"`); }
  if (!NIGHT) G += poly([...TS.slice(0, 9).map(t => dome(t, -1.15)), ...TS.slice(0, 9).reverse().map(t => dome(t, -.7))], "#fff", `opacity=".28"`);
  // drum ironwork
  for (let i = 0; i < 4; i++) {
    const a0 = ang[i], a1 = ang[i + 1], at = (u, y) => { const x0 = CX + RO * Math.sin(a0), z0 = CZ - RO * Math.cos(a0), x1 = CX + RO * Math.sin(a1), z1 = CZ - RO * Math.cos(a1);
      return P(x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * u); };
    for (let u = .25; u < .9; u += .25) { G += line([at(u, .85), at(u, DR - 1)], IRON, 2);
      const arch = []; for (let j = 0; j <= 8; j++) { const q = Math.PI * j / 8; arch.push(at(u - .125 - .125 * Math.cos(q), DR - 1.45 + .65 * Math.sin(q))); } G += line(arch, IRON, 1.8); }
    const last = []; for (let j = 0; j <= 8; j++) { const q = Math.PI * j / 8; last.push(at(.875 - .125 * Math.cos(q), DR - 1.45 + .65 * Math.sin(q))); } G += line(last, IRON, 1.8);
    G += line([at(0, 2.9), at(1, 2.9)], IRON, 2) + line([at(0, DR - .6), at(1, DR - .6)], IRON, 2.5);
    G += poly([at(0, 0), at(1, 0), at(1, .85), at(0, .85)], i < 2 ? BRICK : T("#84463c"));
    for (let y = .2; y < .8; y += .2) G += line([at(0, y), at(1, y)], T("#d8b4a0"), .9);
    G += line([at(0, .9), at(1, .9)], STONE, 6); }
  ang.forEach(a => G += line([V(a, RO, 0), V(a, RO, DR)], IRON, 6));
  // dome ribs and rings
  fine.forEach((a, i) => G += line(TS.map(t => dome(t, a)), IRON, i % 4 ? 1.5 : 4.5));
  [.24, .47, .68, .86].forEach(t => G += line(fine.map(a => dome(t, a)), IRON, 1.6));
  // cornice with snow, then a garland swagged under it
  const ring = (rad, y) => fine.map(a => V(a, rad, y));
  G += line(ring(RO + .15, DR), IRON2, 11) + line(ring(RO + .15, DR + .2), SNOW, 6) + line(ring(RO + .15, DR - .14), IRON, 3);
  { const sw = []; for (let i = 0; i <= 64; i++) { const a = -Math.PI / 2 + i / 64 * Math.PI; sw.push(V(a, RO + .2, DR - .25 - .45 * Math.abs(Math.sin(i / 8 * Math.PI)))); }
    G += line(sw, T("#1f4a30"), 6, `stroke-linejoin="round"`);
    sw.forEach((p, i) => { if (i % 2 === 0) G += (NIGHT ? ell(p[0], p[1] + 2, 8, 8, "url(#phGlow)") : "") + ell(p[0], p[1] + 2, 2, 2, NIGHT ? "#fff0b8" : "#e8b848"); });
    for (let i = 0; i <= 64; i += 8) G += ell(sw[i][0], sw[i][1] + 5, 4.5, 6.5, T("#c8342c")); }
  // snow cap on the dome's shoulder, lantern, cupola and gilt star
  G += poly([...fine.map(a => dome(.82, a)), ...fine.slice().reverse().map(a => dome(1, a))], SNOW, `opacity=".9"`);
  const LY = DR + DH;
  G += glass([...ang.map(a => V(a, 1.7, LY + 1.5)), ...ang.slice().reverse().map(a => V(a, 1.7, LY))]);
  fine.forEach((a, i) => { if (i % 2 === 0) G += line([V(a, 1.7, LY), V(a, 1.7, LY + 1.5)], IRON, i % 4 ? 1.4 : 3); });
  G += line(ring(1.75, LY), IRON2, 6) + line(ring(1.9, LY + 1.5), IRON2, 6) + line(ring(1.9, LY + 1.66), SNOW, 4);
  { const cap = (t, a) => V(a, 1.85 * Math.cos(t * 1.45), LY + 1.6 + 1.25 * Math.sin(t * 1.45));
    G += poly([...TS.map(t => cap(t, -Math.PI / 2)), ...TS.slice().reverse().map(t => cap(t, Math.PI / 2))], SNOW);
    [-1.1, -.5, 0, .5, 1.1].forEach(a => G += line(TS.map(t => cap(t, a)), IRON2, 1.6));
    G += line([P(CX, LY + 2.8, CZ), P(CX, LY + 3.9, CZ)], IRON2, 4);
    const [sx, sy] = P(CX, LY + 4.1, CZ), star = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 6 : 15; star.push([sx + Math.cos(a) * q, sy + Math.sin(a) * q]); }
    G += (NIGHT ? ell(sx, sy, 48, 48, "url(#phGlow)") : "") + poly(star, NIGHT ? "#fff2b4" : "#e0ac34"); }
  // the entrance porch: gabled, with open double doors and a wreath
  { const zf = CZ - RO - 1.6, zb = CZ - RO + .3, hw = 1.8, hh = 3.5, pk = 4.8;
    [-1, 1].forEach(sd => { const x = CX + sd * hw; G += poly([P(x, 0, zf), P(x, hh, zf), P(x, hh, zb), P(x, 0, zb)], T(sd < 0 ? "#d8dcd4" : "#9caca4")); });
    const gab = [P(CX - hw, 0, zf), P(CX - hw, hh, zf), P(CX, pk, zf), P(CX + hw, hh, zf), P(CX + hw, 0, zf)];
    G += poly(gab, T("#e8ebe2"));
    const door = [P(CX - 1.15, 0, zf - .05), P(CX - 1.15, 2.4, zf - .05)];
    for (let j = 1; j < 12; j++) { const a = Math.PI * j / 12; door.push(P(CX - 1.15 * Math.cos(a), 2.4 + .95 * Math.sin(a), zf - .05)); }
    door.push(P(CX + 1.15, 2.4, zf - .05), P(CX + 1.15, 0, zf - .05));
    G += poly(door, NIGHT ? "#ffd27c" : "#3c5a52", `stroke="${T("#2c4a40")}" stroke-width="4"`);
    G += line([P(CX, 0, zf - .06), P(CX, 3.3, zf - .06)], T("#2c4a40"), 3) + line([P(CX - 1.15, 2.4, zf - .06), P(CX + 1.15, 2.4, zf - .06)], T("#2c4a40"), 3);
    const [wx, wy] = P(CX, 3.9, zf - .1);
    G += `<circle cx="${F(wx)}" cy="${F(wy)}" r="14" fill="none" stroke="${T("#24583a")}" stroke-width="9" filter="url(#phLeafy)"/>` + ell(wx, wy + 13, 7, 5, T("#d0342c"));
    G += line([P(CX - hw - .25, hh - .1, zf), P(CX, pk + .1, zf), P(CX + hw + .25, hh - .1, zf)], IRON2, 6) + line([P(CX - hw - .25, hh + .1, zf), P(CX, pk + .32, zf), P(CX + hw + .25, hh + .1, zf)], SNOW, 6); }
  L += G;

  /* ---------------- garden ---------------- */
  // clipped hedges along the front of the wings, snow on top
  const hedge = (x0, x1, z) => { let g = poly([P(x0, 0, z), P(x1, 0, z), P(x1, .75, z), P(x0, .75, z)], T("#274a38"), `filter="url(#phLeafy)"`);
    for (let x = Math.min(x0, x1); x < Math.max(x0, x1); x += .28) { const p = P(x, .15 + rg() * .55, z - .02); g += ell(p[0], p[1], 3.4, 2.4, T(rg() < .5 ? "#35604a" : "#1c3a2c")); }
    return g + line([P(x0, .8, z), P(x1, .8, z)], SNOW, 8, `stroke-linecap="round" filter="url(#phLeafy)"`); };
  L += hedge(CX - 15.5, CX - 4.5, 47) + hedge(CX + 4.5, CX + 15.5, 47);

  // the brick path: straight from the viewer's right to the door, swept, with snow banked at its edges
  const DZ = CZ - RO - 1.7;
  const pathX = z => CX + (3.4 - CX) * Math.pow(Math.max(0, (DZ - z) / (DZ - 6)), 1.2);
  const zs = []; for (let z = 6; z < DZ; z *= 1.09) zs.push(z); zs.push(DZ);
  const edge = o => zs.map(z => P(pathX(z) + o, .01, z));
  L += poly([...edge(-1.6), ...edge(1.6).reverse()], T("#a87468"));
  zs.forEach((z, i) => { if (!i) return; L += line([P(pathX(z) - 1.6, .02, z), P(pathX(z) + 1.6, .02, z)], T("#7c5048"), Math.max(.8, K(z) * .025)); });
  for (let i = 0; i < 380; i++) { const z = 6 + Math.pow(rg(), 1.5) * (DZ - 7), p = P(pathX(z) + (rg() - .5) * 2.9, .02, z), k = K(z);
    L += ell(p[0], p[1], k * (.04 + rg() * .09), k * .012 + .6, rg() < .4 ? SNOW : T("#c8948a"), `opacity=".75"`); }
  [-1.75, 1.75].forEach(o => L += line(edge(o), SNOW, 7, `filter="url(#phLeafy)"`));
  if (NIGHT) { const p = P(CX, 0, DZ - 3); L += ell(p[0], p[1], 230, 30, "url(#phGlow)");
    [-19.5, -12, 12, 19.5].forEach(x => { const q = P(CX + x, 0, 50); L += ell(q[0], q[1] + 6, 150, 20, "url(#phGlow)", `opacity=".6"`); }); }

  // objects standing on the lawn, painted far to near
  const things = [];
  const shadow = (px, py, k, wd) => ell(px + wd * k * .6, py, wd * k, wd * k * .13 + 1, NIGHT ? "#050a24" : "#6678b0", `opacity=".35"`);
  const yew = (x, z, h) => things.push([z, () => { const [px, py] = P(x, 0, z), k = K(z), hp = h * k, wd = hp * .27;
    let g = shadow(px, py, k, h * .38);
    const sil = `M${F(px)},${F(py - hp)} Q${F(px + wd * 1.05)},${F(py - hp * .35)} ${F(px + wd)},${F(py - hp * .05)} Q${F(px)},${F(py + hp * .04)} ${F(px - wd)},${F(py - hp * .05)} Q${F(px - wd * 1.05)},${F(py - hp * .35)} ${F(px)},${F(py - hp)}Z`;
    g += `<g filter="url(#phLeafy)"><path d="${sil}" fill="${T("#21463a")}"/>`;
    for (let i = 0; i < 150; i++) { const t = Math.sqrt(rg()), u = rg() * 2 - 1, x2 = px + u * wd * t * .92, y2 = py - hp * (1 - t * .92);
      g += ell(x2, y2, hp * .022, hp * .014, T(u < -.2 ? "#4c8060" : u < .35 ? "#2f5c46" : "#17342a")); }
    g += `<path d="M${F(px)},${F(py - hp)} Q${F(px - wd * .55)},${F(py - hp * .72)} ${F(px - wd * .6)},${F(py - hp * .55)} Q${F(px - wd * .15)},${F(py - hp * .66)} ${F(px + wd * .3)},${F(py - hp * .68)}Z" fill="${SNOW}"/></g>`;
    for (let i = 0; i < 26; i++) { const t = (i + 1) / 27, u = Math.sin(i * 2.4), x2 = px + u * wd * Math.sqrt(t) * .82, y2 = py - hp * (1 - t * .9);
      g += (NIGHT ? ell(x2, y2, hp * .05, hp * .05, "url(#phGlow)") : "") + ell(x2, y2, Math.max(1, hp * .011), Math.max(1, hp * .011), NIGHT ? "#fff0b8" : "#f4d880"); }
    return g; }]);
  const lamp = (x, z) => things.push([z, () => { const [px, py] = P(x, 0, z), k = K(z), top = py - 3.1 * k, ir = T("#232c34");
    let g = shadow(px, py, k, .7) + (NIGHT ? ell(px, py, k * 2.6, k * .35, "url(#phGlow)") : "");
    g += `<path d="M${F(px - k * .16)},${F(py)} L${F(px - k * .06)},${F(py - k * .5)} L${F(px - k * .035)},${F(top)} h${F(k * .07)} L${F(px + k * .06)},${F(py - k * .5)} L${F(px + k * .16)},${F(py)}Z" fill="${ir}"/>`;
    if (NIGHT) g += ell(px, top - k * .25, k * 1.4, k * 1.4, "url(#phGlow)");
    g += `<path d="M${F(px - k * .16)},${F(top)} L${F(px - k * .24)},${F(top - k * .42)} h${F(k * .48)} L${F(px + k * .16)},${F(top)}Z" fill="${NIGHT ? "#ffe4a0" : "#c4d4dc"}" stroke="${ir}" stroke-width="${F(k * .045)}"/><path d="M${F(px - k * .31)},${F(top - k * .42)} L${F(px)},${F(top - k * .68)} L${F(px + k * .31)},${F(top - k * .42)}Z" fill="${ir}"/><path d="M${F(px - k * .25)},${F(top - k * .48)} L${F(px)},${F(top - k * .7)} L${F(px + k * .25)},${F(top - k * .48)}" stroke="${SNOW}" stroke-width="${F(k * .07)}" fill="none" stroke-linecap="round"/>`;
    const by = top + k * .5;
    g += `<circle cx="${F(px)}" cy="${F(by)}" r="${F(k * .2)}" fill="none" stroke="${T("#24583a")}" stroke-width="${F(k * .13)}"/><path d="M${F(px)},${F(by + k * .2)} l${F(-k * .18)},${F(k * .3)} l${F(k * .18)},${F(-k * .1)} l${F(k * .18)},${F(k * .1)}Z" fill="${T("#c8342c")}"/>`;
    return g; }]);
  const urn = (x, z, sc = 1) => things.push([z, () => { const [px, py] = P(x, 0, z), k = K(z) * sc;
    let g = shadow(px, py, k, .8);
    g += `<path d="M${F(px - k * .42)},${F(py)} h${F(k * .84)} v${F(-k * .2)} h${F(-k * .24)} L${F(px + k * .14)},${F(py - k * .45)} Q${F(px + k * .62)},${F(py - k * .6)} ${F(px + k * .66)},${F(py - k * .98)} H${F(px - k * .66)} Q${F(px - k * .62)},${F(py - k * .6)} ${F(px - k * .14)},${F(py - k * .45)} L${F(px - k * .18)},${F(py - k * .2)} H${F(px - k * .42)}Z" fill="${T("#b4a490")}"/><path d="M${F(px - k * .66)},${F(py - k * .98)} Q${F(px - k * .6)},${F(py - k * .6)} ${F(px - k * .14)},${F(py - k * .45)} L${F(px - k * .05)},${F(py - k * .98)}Z" fill="${T("#e0d4c0")}"/><rect x="${F(px - k * .72)}" y="${F(py - k * 1.08)}" width="${F(k * 1.44)}" height="${F(k * .12)}" fill="${T("#cfc0aa")}"/>`;
    for (let i = 0; i < 34; i++) { const a = rg() * Math.PI, d = Math.sqrt(rg()), cx = px + Math.cos(a) * d * k * .66, cy = py - k * 1.1 - Math.sin(a) * d * k * .5;
      const red = i > 12, c = T(red ? ["#d8302c", "#b82028", "#f05040"][i % 3] : ["#1f4a30", "#2f6240"][i % 2]), q = k * (red ? .15 : .19);
      let star = ""; for (let j = 0; j < 10; j++) { const b = j * Math.PI / 5 + i, rr = j % 2 ? q * .42 : q; star += (j ? "L" : "M") + F(cx + Math.cos(b) * rr) + "," + F(cy + Math.sin(b) * rr * .7); }
      g += `<path d="${star}Z" fill="${c}"/>`; if (red && i % 3 === 0) g += ell(cx, cy, k * .025, k * .025, T("#f4d060")); }
    return g; }]);
  const tree = (x, z, h) => things.push([z, () => { const [px, py] = P(x, 0, z), k = K(z);
    return shadow(px, py, k, h * .3) + bare(px, py, h * k, T("#4c3a38"), true, rt); }]);
  const bench = (x, z) => things.push([z, () => { const k = K(z), ir = T("#1e3a30"), wd = T("#8a5a38");
    let g = shadow(...P(x, 0, z), k, 1.2);
    [-1, 1].forEach(sd => g += line([P(x + sd * .9, 0, z), P(x + sd * .9, .5, z), P(x + sd * .9, 1.05, z + .35)], ir, k * .09) + line([P(x + sd * .9, 0, z + .5), P(x + sd * .9, .5, z + .4)], ir, k * .09));
    [.68, .86, 1.04].forEach(y => g += line([P(x - 1, y, z + .38), P(x + 1, y, z + .38)], wd, k * .1));
    g += poly([P(x - 1, .5, z - .05), P(x + 1, .5, z - .05), P(x + 1, .52, z + .4), P(x - 1, .52, z + .4)], wd);
    return g + line([P(x - .98, .55, z), P(x + .98, .55, z)], SNOW, k * .09, `stroke-linecap="round"`); }]);

  [[-3.6, 48, 2.9], [4.8, 48, 2.9], [-9.5, 40, 2.3], [11, 41, 2.5], [-14.5, 33, 2.8], [14, 31, 2.4]].forEach(a => yew(...a));
  [[-2.1, 38], [4.4, 38], [-3.6, 23], [6.9, 23]].forEach(a => lamp(...a));
  urn(CX - 2.7, DZ - .5, 1.15); urn(CX + 2.7, DZ - .5, 1.15); urn(-1.5, 28, 1); urn(5.8, 28, 1);
  tree(-22, 46, 7); tree(-27, 40, 6); tree(24, 44, 6.4); tree(-13.5, 24, 4); tree(13, 23, 3.7); tree(28, 52, 7.2);
  bench(-6.5, 27); bench(10.5, 29);
  things.sort((a, b) => b[0] - a[0]).forEach(t => L += t[1]());

  // drifts, footprints, dry grass and glitter on the open snow
  for (let i = 0; i < 90; i++) { const z = 8 + Math.pow(rg(), 1.4) * 34, x = (rg() - .5) * z * 1.3; if (Math.abs(x - pathX(z)) < 3) continue;
    const p = P(x, 0, z), k = K(z);
    L += `<path d="M${F(p[0] - k * .9)},${F(p[1])} q${F(k * .9)},${F(-k * (.08 + rg() * .08))} ${F(k * 1.8)},0" stroke="${NIGHT ? "#4a5a98" : "#ffffff"}" stroke-width="${F(1 + k * .02)}" fill="none" opacity=".6"/>`; }
  for (let i = 0; i < 90; i++) { const z = 7 + rg() * 24, x = (rg() - .5) * z * 1.35; if (Math.abs(x - pathX(z)) < 2.6) continue;
    const p = P(x, 0, z), k = K(z);
    for (let j = 0; j < 7; j++) L += `<path d="M${F(p[0] + (j - 3) * k * .025)},${F(p[1])} q${F((j - 3) * k * .02)},${F(-k * .14)} ${F((j - 3) * k * .07 + (rg() - .5) * k * .08)},${F(-k * (.14 + rg() * .18))}" stroke="${T(j % 2 ? "#a89068" : "#7c6448")}" stroke-width="1.3" fill="none"/>`; }
  for (let i = 0; i < 17; i++) { const z = 8 + i * 1.25, p = P(-3.6 - i * .22 + (i % 2) * .35, 0, z), k = K(z); L += ell(p[0], p[1], k * .11, k * .022, NIGHT ? "#10183c" : "#98a8d0", `opacity=".7"`); }
  for (let i = 0; i < 300; i++) { const x = rg() * W, y = 500 + rg() * 215; L += ell(x, y, .9, .9, NIGHT ? "#c8d8ff" : "#ffffff", `opacity="${F(.3 + rg() * .5)}"`); }

  if (NIGHT) {
    // warm halo off the glass
    [[CX, 6, 58, 330, 230], [CX - 13, 4, 57, 260, 130], [CX + 13, 4, 57, 260, 130]].forEach(([x, y, z, rx, ry]) => { const p = P(x, y, z); L += ell(p[0], p[1], rx, ry, "url(#phGlow)", `opacity=".28" style="mix-blend-mode:screen"`); });
  }
  L += `<rect width="${W}" height="${H}" filter="url(#phPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;

  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(DEFS + clouds);
  if (opts.part === "land") return wrap(DEFS + L);
  return wrap(skyPart + clouds + L);
}
