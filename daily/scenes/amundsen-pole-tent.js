/* Amundsen Pole Tent: the polar plateau on 14 December 1911, as the Norwegian party left it. A small
   canvas pyramid tent stands right of centre with the Norwegian flag on a tall pole beside it; two
   loaded sledges, a pair of skis stuck upright in the snow and a few huskies curled in the snow
   (animals only, no people); a line of small black marker flags runs away to the horizon across
   wind-carved sastrugi. Low sun at the left with a faint 22 degree halo and a sundog.
   All land and objects are placed in metres with world3d(); the eye is 1.7 m above the snow.
   opts.time === "night": the midnight sun, a big orange sun skimming the horizon, a violet and rose
   sky, long blue shadows, a lit tent. (At the Pole in December the sun never sets.)
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function amundsenPoleTentArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 8821;
  const r = rng(seed), rs = rng(seed + 5);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 430, EYE = 1.7, FL = 2100;
  const T = c => NIGHT ? mix(mix(c, "#9484cc", .34), "#1e1a44", .26) : c;
  const HZ = NIGHT ? "#c890a8" : "#eef0f2", RIM = NIGHT ? "#ffb890" : "#fff6e4", LAMP = "#ffb060", SHADE = NIGHT ? "#3a3470" : "#8aa4cc";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const SUNX = NIGHT ? 300 : 230, SUNY = NIGHT ? 424 : 372;

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#1c2660"/><stop offset=".4" stop-color="#4a4084"/><stop offset=".75" stop-color="#b8749c"/><stop offset=".93" stop-color="#f0a890"/><stop offset="1" stop-color="#ffd0a0"/>`
    : `<stop offset="0" stop-color="#4a86cc"/><stop offset=".5" stop-color="#8ebce6"/><stop offset=".86" stop-color="#d8e8f4"/><stop offset="1" stop-color="#f4f2ee"/>`;
  const glowC = NIGHT ? "#ffb070" : "#fff6dc";
  let s = `<defs id="apDefs">
    <linearGradient id="apSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="apSun" cx="${SUNX}" cy="${SUNY}" r="1500" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${glowC}" stop-opacity=".95"/><stop offset=".12" stop-color="${glowC}" stop-opacity=".5"/><stop offset=".4" stop-color="${glowC}" stop-opacity=".14"/><stop offset="1" stop-color="${glowC}" stop-opacity="0"/></radialGradient>
    <radialGradient id="apDisc"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="${NIGHT ? "#ffd8a0" : "#fffbe8"}"/><stop offset="1" stop-color="${NIGHT ? "#ff9a48" : "#fff0c0"}" stop-opacity="0"/></radialGradient>
    <linearGradient id="apMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="apPool"><stop offset="0" stop-color="#ffb868" stop-opacity=".6"/><stop offset=".5" stop-color="#ff9a48" stop-opacity=".18"/><stop offset="1" stop-color="#ff9a48" stop-opacity="0"/></radialGradient>
    <linearGradient id="apDog" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd8d0" stop-opacity="0"/><stop offset=".5" stop-color="#fff0e0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd8d0" stop-opacity="0"/></linearGradient>
    <filter id="apCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="3" seed="14" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="3"/></filter>
    <filter id="apPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="apSoft"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="apHalo"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="apWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".006 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="apFine" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="43" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#apSky)"/>
  <rect width="${W}" height="${H}" fill="url(#apSun)"/>`;
  // the sun, with a faint 22 degree halo and a sundog on the right
  const HR = 835;
  s += `<g opacity="${NIGHT ? .22 : .3}" filter="url(#apHalo)"><circle cx="${SUNX}" cy="${SUNY}" r="${HR}" fill="none" stroke="#ffffff" stroke-width="16"/><circle cx="${SUNX}" cy="${SUNY}" r="${HR - 10}" fill="none" stroke="#ffc8b0" stroke-width="5" opacity=".7"/><circle cx="${SUNX}" cy="${SUNY}" r="${HR + 14}" fill="none" stroke="#b8d4ff" stroke-width="5" opacity=".6"/></g>`;
  s += `<g filter="url(#apHalo)"><ellipse cx="${SUNX + HR}" cy="${SUNY - 4}" rx="30" ry="22" fill="#ffffff" opacity="${NIGHT ? .45 : .6}"/><ellipse cx="${SUNX + HR - 22}" cy="${SUNY - 4}" rx="16" ry="14" fill="#ffb8a0" opacity=".4"/><path d="M${SUNX + HR + 30},${SUNY - 4} L${SUNX + HR + 190},${SUNY - 8}" stroke="#fff" stroke-width="5" opacity=".28"/></g>`;
  s += `<circle cx="${SUNX}" cy="${SUNY}" r="${NIGHT ? 64 : 48}" fill="url(#apDisc)"/><circle cx="${SUNX}" cy="${SUNY}" r="${NIGHT ? 26 : 20}" fill="#fff"/>`;
  s += `<g class="rays" opacity="${NIGHT ? .1 : .07}" filter="url(#apSoft)">`;
  for (let k = 0; k < 7; k++) { const a = -.5 + k * .12, L = 2800;
    s += `<path d="M${SUNX},${SUNY} L${F(SUNX + Math.cos(a - .018) * L)},${F(SUNY + Math.sin(a - .018) * L)} L${F(SUNX + Math.cos(a + .018) * L)},${F(SUNY + Math.sin(a + .018) * L)}Z" fill="#fff"/>`; }
  s += `</g>`;
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin high cirrus streaks ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#apCloudy)">`;
    for (let k = 0; k < 9; k++) { const t = k / 8, lx = x + (t - .5) * w, ly = y + Math.sin(t * 3 + x) * w * .01, R = w * (.05 + rs() * .04);
      c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .1)}" rx="${F(R * 1.5)}" ry="${F(R * .2)}" fill="${NIGHT ? "#9a6a96" : "#d4e0ee"}" opacity=".7"/>`;
      c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.2)}" ry="${F(R * .16)}" fill="${NIGHT ? "#ffc8b0" : "#ffffff"}" opacity=".85"/>`; }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? .8 : .7}">` + cloud(620, 130, 460, "drift1") + cloud(1420, 90, 300, "drift2") + cloud(2040, 215, 420, "drift3") + cloud(2440, 120, 260, "drift1") + cloud(180, 270, 240, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const LIGHTV = NIGHT ? [-.9, .12, -.15] : [-.75, .34, -.2];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: .00042,
    shadow: SHADE, rim: RIM, shade: .5, hi: .1, night: false, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const ground = (x, z) => {
    const near = sm((z - 3) / 30);
    const ridge = Math.max(0, N1(x / 20 + 2.6 * N2(x / 55, z / 55), z / 4.2));
    return .2 * N3(x / 90, z / 90) * sm((z - 20) / 200) + .3 * ridge * near + .08 * N2(x / 6, z / 1.6) * near; };
  const shadowOn = (px, py, k, len, wd) => `<path d="M${F(px - wd * k * .5)},${F(py)} L${F(px + len * k)},${F(py + k * len * .09 + 1)} L${F(px + len * k + wd * k * .5)},${F(py + k * len * .09 + 1)} L${F(px + wd * k * .5)},${F(py)}Z" fill="${SHADE}" opacity="${NIGHT ? .38 : .34}"/>`;
  const SL = NIGHT ? 6 : 2.4;   // shadow length per metre of height

  /* ---------- far swells: the plateau rolls away, almost flat ---------- */
  [[9000, 140, "r2"], [4200, 70, "r1"]].forEach(([zc, hh, tag], q) => {
    const rP = rng(7100 + q * 91), PK = [];
    for (let x = -14000; x < 14000; x += 2400 * (.6 + rP() * .8)) PK.push({ x, z: zc + (rP() - .5) * 800, h: hh * (.4 + rP() * .8), rx: 2400 * (.8 + rP() * .6), rz: 1800 });
    const MF = mountainField({ seed: 7100 + q * 91, scale: 2200, oct: 5, warp: .3, peaks: PK });
    const col = (x, y, z, n, ao) => { const t = Math.max(0, Math.min(1, (1 - n[1]) * 7)); return [248 - 40 * t, 250 - 30 * t, 255 - 12 * t]; };
    w.raster({ tag, z0: zc - 2600, z1: zc + 3600, step: .0012, minStep: 2, scale: .6, top: 280, bottom: WY + 8, h: (x, z) => MF(x, z),
      col, tone: rgbTone(T), fog: HZ, fogK: .00018 + q * .00006, amb: .58, light: LIGHTV }); });

  /* ---------- the snow ---------- */
  const snowCol = (x, y, z) => {
    const n = N3(x / 14, z / 14) * .5 + N2(x / 3, z / 1.1) * .25 + N1(x / 1.1, z / .5) * .1;
    return mix(mix("#f7faff", "#fdf2e6", sm(n + .35)), "#cddcf0", sm(-n * 1.5 + .1) * .75); };
  w.terrain({ x0: z => -z * .98 - 2, x1: z => z * .98 + 2, z0: 1.6, z1: 150, nx: 160, nz: 110, shade: .3, h: ground, col: snowCol });
  w.terrain({ x0: z => -z * .98 - 2, x1: z => z * .98 + 2, z0: 150, z1: 3200, nx: 130, nz: 110, shade: .3, h: ground, col: snowCol });

  const put = (fn, x, z, hm, bias) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, bias: bias || 0, fn: (px, py, k, fog) => fn(px, py, hm * k, fog, rr) }); };

  /* sastrugi: wind-carved lens-shaped ridges, long axis across the view */
  const sastrugi = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)), Lw = hp * (2.2 + rr() * 3), Hh = hp * .55, dx = (rr() - .5) * hp * .6;
    let g = `<path d="M${F(px - Lw)},${F(py)} Q${F(px - Lw * .2 + dx)},${F(py - Hh * 1.7)} ${F(px + Lw)},${F(py - Hh * .1)} Q${F(px + Lw * .3)},${F(py + Hh * .22)} ${F(px - Lw)},${F(py)}Z" fill="${C("#bfd0ea")}"/>`;
    g += `<path d="M${F(px - Lw * .9)},${F(py - Hh * .02)} Q${F(px - Lw * .2 + dx)},${F(py - Hh * 1.55)} ${F(px + Lw * .2)},${F(py - Hh * .85)} Q${F(px - Lw * .3)},${F(py - Hh * .35)} ${F(px - Lw * .9)},${F(py - Hh * .02)}Z" fill="${C("#fbfdff")}"/>`;
    g += `<path d="M${F(px - Lw * .5)},${F(py - Hh * .55)} Q${F(px)},${F(py - Hh * 1.1)} ${F(px + Lw * .4)},${F(py - Hh * .7)}" stroke="${C("#ffffff")}" stroke-width="${F(Math.max(.6, hp * .04))}" fill="none" opacity=".8"/>`;
    return g; };
  for (let i = 0; i < 380; i++) { const z = 14 + Math.pow(r(), 1.7) * 380, x = (r() * 2 - 1) * z * .8; put(sastrugi, x, z, .22 + r() * .5, -1); }
  const wisp = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)); let g = "";
    for (let i = 0; i < 5; i++) { const x = px + (rr() - .5) * hp * 8, y = py - rr() * hp * .3, L = hp * (2 + rr() * 5);
      g += `<path d="M${F(x)},${F(y)} q${F(L * .5)},${F(-hp * .5)} ${F(L)},${F(-hp * .05)}" stroke="${C("#ffffff")}" stroke-width="${F(Math.max(.6, hp * .1))}" fill="none" stroke-linecap="round" opacity=".7"/>`; }
    return g; };
  for (let i = 0; i < 70; i++) { const z = 12 + Math.pow(r(), 1.5) * 160, x = (r() * 2 - 1) * z * .8; put(wisp, x, z, .12 + r() * .2, -2); }

  /* ---------- the Norwegian flag on a tall pole ---------- */
  const flagpole = (px, py, hp, fog) => { const C = c => T(mix(c, HZ, fog)), k = hp / 6.2; let g = shadowOn(px, py, k, 6.2 * SL, .08);
    g += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * .5)}" ry="${F(k * .08)}" fill="${C("#e8f0fa")}"/><path d="M${F(px - k * .4)},${F(py)} Q${F(px)},${F(py - k * .35)} ${F(px + k * .4)},${F(py)}Z" fill="${C("#fdfeff")}"/>`;
    g += `<path d="M${F(px)},${F(py)} L${F(px)},${F(py - hp)}" stroke="${C("#6a4a30")}" stroke-width="${F(Math.max(1.6, k * .09))}" stroke-linecap="round"/><path d="M${F(px - k * .02)},${F(py)} L${F(px - k * .02)},${F(py - hp)}" stroke="${C("#b08858")}" stroke-width="${F(Math.max(.6, k * .03))}"/>`;
    const fx0 = px + k * .05, fy0 = py - hp + k * .05;
    g += `<g transform="translate(${F(fx0)},${F(fy0)}) scale(${F(k)})"><g transform="skewY(4)">`;
    const FW = 1.7, FH = 1.24;
    g += `<rect width="${FW}" height="${FH}" fill="${C("#c0262c")}"/><rect x="${FW * 6 / 22}" width="${FW * 4 / 22}" height="${FH}" fill="${C("#f6f4ee")}"/><rect y="${FH * 6 / 16}" width="${FW}" height="${FH * 4 / 16}" fill="${C("#f6f4ee")}"/>`;
    g += `<rect x="${FW * 7 / 22}" width="${FW * 2 / 22}" height="${FH}" fill="${C("#1c2c6c")}"/><rect y="${FH * 7 / 16}" width="${FW}" height="${FH * 2 / 16}" fill="${C("#1c2c6c")}"/>`;
    g += `<path d="M0,0 Q${FW * .22},${FH * .1} ${FW * .45},0 T${FW * .9},${FH * .02} L${FW},0 L${FW},${FH} L${FW * .9},${FH * .9} Q${FW * .68},${FH * 1.02} ${FW * .45},${FH * .94} T0,${FH}Z" fill="#fff" opacity=".12"/>`;
    g += `<path d="M${FW * .3},0 Q${FW * .36},${FH * .5} ${FW * .3},${FH} L${FW * .5},${FH} Q${FW * .56},${FH * .5} ${FW * .5},0Z" fill="#1a2040" opacity=".16"/>`;
    g += `</g></g><circle cx="${F(px)}" cy="${F(py - hp - k * .03)}" r="${F(Math.max(1, k * .05))}" fill="${C("#d8b060")}"/>`;
    return g; };
  w.sprite({ x: 4.0, z: 41, y: ground(4.0, 41) + .1, bias: -1, fn: (px, py, k, fog) => flagpole(px, py, 6.2 * k, fog) });

  /* ---------- the tent: a small canvas pyramid, snowed in at the foot ---------- */
  const tent = (px, py, hp, fog) => { const C = c => T(mix(c, HZ, fog)), k = hp / 2.4, bw = 3.0 * k; let g = shadowOn(px + bw * .3, py, k, 2.4 * SL * .8, 1.2);
    const A = [px - bw * .02, py - hp], L = [px - bw * .5, py - k * .04], Fr = [px + bw * .12, py + k * .16], Rr = [px + bw * .52, py - k * .08];
    g += `<path d="M${F(A[0])},${F(A[1])} L${F(L[0])},${F(L[1])} L${F(Fr[0])},${F(Fr[1])}Z" fill="${C(NIGHT ? "#f0d8c0" : "#f2ead6")}"/>`;
    g += `<path d="M${F(A[0])},${F(A[1])} L${F(Fr[0])},${F(Fr[1])} L${F(Rr[0])},${F(Rr[1])}Z" fill="${C("#a8b4cc")}"/>`;
    g += `<path d="M${F(A[0])},${F(A[1])} L${F(L[0] + bw * .1)},${F(L[1] - k * .1)} L${F(Fr[0] - bw * .22)},${F(Fr[1] - k * .06)}Z" fill="${C("#fffbf0")}" opacity=".7"/>`;
    g += `<path d="M${F(A[0])},${F(A[1])} L${F(Fr[0])},${F(Fr[1])}" stroke="${C("#7a6a58")}" stroke-width="${F(Math.max(.8, k * .04))}"/>`;
    // seams, patches, a door flap on the shaded face
    for (let i = 1; i < 4; i++) { const t = i / 4; g += `<path d="M${F(A[0])},${F(A[1])} L${F(L[0] + (Fr[0] - L[0]) * t)},${F(L[1] + (Fr[1] - L[1]) * t)}" stroke="${C("#b8a88c")}" stroke-width="${F(Math.max(.5, k * .02))}" opacity=".6"/>`; }
    g += `<path d="M${F(A[0] + bw * .12)},${F(A[1] + hp * .42)} L${F(Fr[0] + bw * .14)},${F(Fr[1] - k * .02)} L${F(Fr[0] + bw * .32)},${F(Fr[1] - k * .06)}Z" fill="${NIGHT ? "#ffd088" : C("#4a4c64")}" opacity="${NIGHT ? .95 : .85}"/>`;
    // snow banked at the skirt, guy lines to pegs
    g += `<path d="M${F(L[0] - k * .15)},${F(L[1] + k * .02)} Q${F(px - bw * .1)},${F(Fr[1] + k * .24)} ${F(Rr[0] + k * .2)},${F(Rr[1] + k * .03)} Q${F(px + bw * .1)},${F(Fr[1] - k * .1)} ${F(L[0] - k * .15)},${F(L[1] + k * .02)}Z" fill="${C("#fafcff")}"/><path d="M${F(L[0])},${F(L[1] + k * .06)} Q${F(px - bw * .1)},${F(Fr[1] + k * .26)} ${F(Rr[0])},${F(Rr[1] + k * .06)}" stroke="${C("#bccfe8")}" stroke-width="${F(Math.max(.8, k * .05))}" fill="none"/>`;
    [[A[0] - bw * .02, A[1] + hp * .1, L[0] - bw * .34, L[1] + k * .12], [A[0], A[1] + hp * .1, Rr[0] + bw * .4, Rr[1] + k * .14]].forEach(q =>
      g += `<path d="M${F(q[0])},${F(q[1])} L${F(q[2])},${F(q[3])}" stroke="${C("#6a5a48")}" stroke-width="${F(Math.max(.5, k * .016))}" opacity=".8"/><circle cx="${F(q[2])}" cy="${F(q[3])}" r="${F(Math.max(.6, k * .04))}" fill="${C("#4a3a2e")}"/>`);
    if (NIGHT) g += `<ellipse cx="${F(px + bw * .3)}" cy="${F(py - k * .3)}" rx="${F(bw * .9)}" ry="${F(k * .9)}" fill="url(#apPool)"/>`;
    return g; };
  w.sprite({ x: 0.2, z: 45, y: ground(0.2, 45), bias: -1, fn: (px, py, k, fog) => tent(px, py, 2.4 * k, fog) });

  /* ---------- sledges: runners, a lashed canvas load ---------- */
  const sledge = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)), k = hp / .9, Lw = 3.1 * k; let g = shadowOn(px - Lw * .3, py, k, 1.0 * SL, 2.6);
    g += `<path d="M${F(px - Lw * .5)},${F(py - k * .22)} Q${F(px - Lw * .54)},${F(py - k * .02)} ${F(px - Lw * .42)},${F(py)} L${F(px + Lw * .5)},${F(py)} L${F(px + Lw * .5)},${F(py - k * .06)} L${F(px - Lw * .4)},${F(py - k * .06)}" stroke="${C("#5a3a22")}" stroke-width="${F(Math.max(1.4, k * .09))}" fill="none" stroke-linecap="round"/>`;
    g += `<rect x="${F(px - Lw * .42)}" y="${F(py - k * .2)}" width="${F(Lw * .88)}" height="${F(k * .1)}" fill="${C("#8a5a34")}"/>`;
    g += `<path d="M${F(px - Lw * .4)},${F(py - k * .2)} Q${F(px - Lw * .38)},${F(py - k * .78)} ${F(px - Lw * .1)},${F(py - k * .8)} Q${F(px + Lw * .2)},${F(py - k * .86)} ${F(px + Lw * .4)},${F(py - k * .7)} Q${F(px + Lw * .46)},${F(py - k * .4)} ${F(px + Lw * .44)},${F(py - k * .2)}Z" fill="${C("#cfc6b0")}"/>`;
    g += `<path d="M${F(px - Lw * .38)},${F(py - k * .26)} Q${F(px - Lw * .36)},${F(py - k * .72)} ${F(px - Lw * .1)},${F(py - k * .76)} Q${F(px + Lw * .1)},${F(py - k * .8)} ${F(px + Lw * .12)},${F(py - k * .62)} Q${F(px - Lw * .05)},${F(py - k * .5)} ${F(px - Lw * .38)},${F(py - k * .26)}Z" fill="${C("#f4ecd4")}" opacity=".9"/>`;
    for (let i = 0; i < 6; i++) { const t = -.32 + i * .15; g += `<path d="M${F(px + Lw * t)},${F(py - k * .22)} Q${F(px + Lw * (t + .02))},${F(py - k * .6)} ${F(px + Lw * (t + .06))},${F(py - k * .8)}" stroke="${C("#6a4a2c")}" stroke-width="${F(Math.max(.6, k * .025))}" fill="none"/>`; }
    g += `<path d="M${F(px - Lw * .5)},${F(py - k * .02)} Q${F(px)},${F(py + k * .1)} ${F(px + Lw * .55)},${F(py - k * .04)} L${F(px + Lw * .5)},${F(py - k * .14)}Z" fill="${C("#f8fbff")}" opacity=".9"/>`;
    return g; };
  put(sledge, -4.6, 39, .9, -1);
  put(sledge, -8.2, 49, .9, -1);
  put(sledge, 9.2, 60, .9, -1);

  /* ---------- skis and sticks stuck upright in a drift ---------- */
  const skis = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)), k = hp / 2.1; let g = shadowOn(px, py, k, 2.1 * SL, .3);
    g += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * .5)}" ry="${F(k * .07)}" fill="${C("#e4edf8")}"/>`;
    [[-.07, -.05, 2.1, "#c89858"], [.06, .04, 2.05, "#b88848"], [.2, .12, 1.7, "#6a4a30"], [-.2, -.12, 1.65, "#6a4a30"]].forEach(([dx, lean, L, col], i) => {
      const x1 = px + dx * k + lean * L * k * .3, y1 = py - L * k * (i < 2 ? 1 : .95);
      g += `<path d="M${F(px + dx * k)},${F(py)} L${F(x1)},${F(y1)}" stroke="${C(col)}" stroke-width="${F(Math.max(1.2, k * (i < 2 ? .1 : .03)))}" stroke-linecap="round"/>`;
      if (i < 2) g += `<path d="M${F(x1)},${F(y1)} q${F(-k * .04)},${F(-k * .16)} ${F(-k * .12)},${F(-k * .2)}" stroke="${C(col)}" stroke-width="${F(Math.max(1.2, k * .1))}" fill="none" stroke-linecap="round"/>`;
      else g += `<circle cx="${F(x1)}" cy="${F(y1)}" r="${F(k * .07)}" fill="${C("#a08060")}"/>`; });
    return g; };
  put(skis, -1.9, 43, 2.1, -1);

  /* ---------- huskies, curled up asleep in the snow ---------- */
  const husky = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)), k = hp / .55, flip = rr() < .5 ? -1 : 1, fur = [["#5a5a62", "#8e90a0", "#d8dae4"], ["#caa468", "#e6c88c", "#f6e6c0"], ["#2c2a30", "#4c4a54", "#8a8a98"], ["#d8d4cc", "#f2efe8", "#ffffff"], ["#7a5a42", "#a8845e", "#d8b88c"]][Math.floor(rr() * 5)];
    const X = v => px + v * k * flip, Y = v => py + v * k; let g = shadowOn(px, py, k, .55 * SL, .8);
    g += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * .62)}" ry="${F(k * .09)}" fill="${C("#dbe6f6")}"/>`;
    g += `<ellipse cx="${F(X(0))}" cy="${F(Y(-.2))}" rx="${F(k * .44)}" ry="${F(k * .24)}" fill="${C(fur[0])}"/><ellipse cx="${F(X(-.04))}" cy="${F(Y(-.25))}" rx="${F(k * .38)}" ry="${F(k * .19)}" fill="${C(fur[1])}"/><ellipse cx="${F(X(-.12))}" cy="${F(Y(-.3))}" rx="${F(k * .22)}" ry="${F(k * .1)}" fill="${C(fur[2])}" opacity=".8"/>`;
    g += `<ellipse cx="${F(X(.4))}" cy="${F(Y(-.1))}" rx="${F(k * .18)}" ry="${F(k * .14)}" fill="${C(fur[1])}"/><ellipse cx="${F(X(.5))}" cy="${F(Y(-.07))}" rx="${F(k * .1)}" ry="${F(k * .07)}" fill="${C(fur[2])}"/><circle cx="${F(X(.57))}" cy="${F(Y(-.08))}" r="${F(k * .025)}" fill="${C("#1a1a20")}"/>`;
    g += `<path d="M${F(X(.34))},${F(Y(-.22))} l${F(k * .04 * flip)},${F(-k * .12)} l${F(k * .1 * flip)},${F(k * .08)}Z" fill="${C(fur[0])}"/><path d="M${F(X(.44))},${F(Y(-.21))} l${F(k * .06 * flip)},${F(-k * .1)} l${F(k * .06 * flip)},${F(k * .08)}Z" fill="${C(fur[1])}"/>`;
    g += `<path d="M${F(X(-.36))},${F(Y(-.1))} Q${F(X(-.3))},${F(Y(.04))} ${F(X(.2))},${F(Y(.02))} Q${F(X(.44))},${F(Y(.04))} ${F(X(.5))},${F(Y(-.02))}" stroke="${C(fur[2])}" stroke-width="${F(Math.max(1, k * .13))}" fill="none" stroke-linecap="round"/>`;
    if (NIGHT) g += `<ellipse cx="${F(X(-.1))}" cy="${F(Y(-.3))}" rx="${F(k * .3)}" ry="${F(k * .06)}" fill="#ffc890" opacity=".35"/>`;
    return g; };
  [[-1.4, 37.5, 1.0], [-.5, 38.6, .95], [2.3, 38.4, 1.05], [-3.4, 36.2, .9], [5.4, 37.0, .95], [7.4, 44, 1.0]].forEach(([x, z, sz]) => put(husky, x, z, .55 * sz, -1));
  put(husky, -12, 66, .55, -1); put(husky, -10.5, 67, .5, -1);

  /* ---------- a line of black marker flags receding to the horizon ---------- */
  const marker = (px, py, hp, fog) => { const C = c => T(mix(c, HZ, fog)), k = hp / 2.4; let g = shadowOn(px, py, k, 2.4 * SL, .05);
    g += `<path d="M${F(px)},${F(py)} L${F(px)},${F(py - hp)}" stroke="${C("#6a4a30")}" stroke-width="${F(Math.max(.8, k * .05))}"/><path d="M${F(px)},${F(py - hp)} l${F(k * .55)},${F(k * .06)} l${F(-k * .02)},${F(k * .38)} l${F(-k * .53)},${F(-k * .06)}Z" fill="${C("#1a1a24")}"/>`;
    g += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * .22)}" ry="${F(k * .04)}" fill="${C("#e4edf8")}"/>`; return g; };
  for (let i = 0; i < 22; i++) { const z = 70 + Math.pow(i, 1.75) * 5.8, x = -11 - (z - 60) * .105 + Math.sin(i * 1.7) * 2; if (sx(x, z) < -20) continue; put(marker, x, z, 2.4, -1); }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#apWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#apMist)" opacity="${op}"/></g>`;
  s += w.draw({ where: o => o.tag === "r2" });
  s += mist(350, WY + 6, .5);
  s += w.draw({ where: o => o.tag === "r1" });
  s += mist(370, WY + 6, .5);
  s += w.draw({ where: o => !o.raster });
  if (NIGHT) s += `<defs><linearGradient id="apDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#241a50" stop-opacity="0"/><stop offset="1" stop-color="#241a50" stop-opacity=".32"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#apDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#apPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
