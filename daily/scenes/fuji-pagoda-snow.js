/* Fuji Pagoda Snow: a vermilion five-storey pagoda on a snowy hillside, a
   town spread across the valley below and Mount Fuji filling the sky behind.
   The land is a world3d() model (reference/scene-helpers.js): Fuji, the
   foothills and the valley floor are one per-pixel raster field; the town,
   train, pagoda, steps, lanterns and trees stand at real positions under one
   camera (eye 60 m above the valley floor).
   opts.time === "night": thin crescent, stars, moonlit snow, the town lit,
   the pagoda floodlit and the stone lanterns glowing.
   opts.fireworks: small New Year fireworks over the town (night only).
   opts.part = "sky" | "clouds" | "land".                                     */
function fujiPagodaSnowArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const r = rng(4417), rs = rng(912), rt = rng(2203);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const HY = 420, EYE = 60, FL = 2000, LX = 330, LY = 300;
  const T = c => NIGHT ? mix(mix(c, "#6a6e8a", .35), "#0a1232", .56) : c;
  const HZ = NIGHT ? "#2c3862" : "#e4d9de", LAMP = "#ffc668";
  const poly = pts => "M" + pts.map(p => F(p[0]) + "," + F(p[1])).join(" L") + "Z";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const sX = (x, z) => 1280 + FL * x / z;

  /* ---------- sky ---------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#040920"/><stop offset=".5" stop-color="#0e1a44"/><stop offset=".85" stop-color="#26376a"/><stop offset="1" stop-color="#3a4670"/>`
    : `<stop offset="0" stop-color="#3f74b8"/><stop offset=".42" stop-color="#7ca8d6"/><stop offset=".74" stop-color="#c4d2e6"/><stop offset=".9" stop-color="#f4d8ce"/><stop offset="1" stop-color="#f8dcc0"/>`;
  const glowStops = NIGHT
    ? `<stop offset="0" stop-color="#b8c8f4" stop-opacity=".25"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#ffe6c0" stop-opacity=".8"/><stop offset=".35" stop-color="#ffd8b8" stop-opacity=".28"/><stop offset="1" stop-color="#ffd0b0" stop-opacity="0"/>`;
  let s = `<defs>
    <linearGradient id="fjSky" x1="0" y1="0" x2="0" y2="${HY + 20}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="fjLight" cx="${LX - 330}" cy="${LY}" r="1300" gradientUnits="userSpaceOnUse">${glowStops}</radialGradient>
    <radialGradient id="fjGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".9"/><stop offset=".35" stop-color="#ffab48" stop-opacity=".32"/><stop offset="1" stop-color="#ffab48" stop-opacity="0"/></radialGradient>
    <linearGradient id="fjHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".55" stop-color="${HZ}" stop-opacity=".75"/><stop offset="1" stop-color="${HZ}" stop-opacity="0"/></linearGradient>
    <filter id="fjCloudy" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".016 .04" numOctaves="3" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="30" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="fjLeafy" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="fjPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="6"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .38  0 0 0 .6 0"/></filter>
  </defs>`;
  const DEFS = s;
  s += `<rect width="${W}" height="${H}" fill="url(#fjSky)"/><rect width="${W}" height="${H}" fill="url(#fjLight)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 560; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 380, big = rs() < .07;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.8 : F(.6 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(.25 + rs() * .6 * (1 - y / 460))}"/>`; }
    /* young crescent, lit side toward the set sun (lower right) */
    const mx = 1700, my = 292, R = 22;
    s += `<radialGradient id="fjMoon"><stop offset="0" stop-color="#cfdcff" stop-opacity=".28"/><stop offset="1" stop-color="#cfdcff" stop-opacity="0"/></radialGradient><circle cx="${mx}" cy="${my}" r="${R * 5}" fill="url(#fjMoon)"/><circle cx="${mx}" cy="${my}" r="${R}" fill="#8a96c0" opacity=".18"/>`;
    s += `<path d="M${mx},${my - R} A${R},${R} 0 0 1 ${mx},${my + R} A${R * .62},${R} 0 0 0 ${mx},${my - R}Z" fill="#fdf6dc" transform="rotate(32 ${mx} ${my})"/>`;
  }
  const skyPart = s;

  /* ---------- clouds: long thin winter bars, lit pink from below ---------- */
  let c = "";
  const bar = (x, y, w, cls) => { let g = `<g class="${cls}"><g filter="url(#fjCloudy)">`;
    for (let k = 0; k < 9; k++) { const t = k / 8 - .5, px = x + t * w + (rs() - .5) * 40, py = y + (rs() - .5) * 12, rx = w * (.1 + rs() * .09), ry = 5 + rs() * 9 * (1 - Math.abs(t));
      g += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(rx)}" ry="${F(ry)}" fill="${NIGHT ? "#1e2850" : "#eef0f8"}" opacity=".85"/>`;
      g += `<ellipse cx="${F(px - 8)}" cy="${F(py + ry * .55)}" rx="${F(rx * .8)}" ry="${F(ry * .4)}" fill="${NIGHT ? "#46567e" : "#f8c4b4"}" opacity=".8"/>`; }
    return g + `</g></g>`; };
  c += bar(420, 105, 520, "drift1") + bar(260, 335, 460, "drift2") + bar(1960, 90, 420, "drift3") + bar(2230, 285, 560, "drift1") + bar(1640, 190, 240, "drift2");
  const cloudPart = c;

  /* ================= the world ================= */
  const w = world3d({ h: EYE, hy: HY, f: FL, light: [-.75, .45, -.3], tone: T, fog: HZ, fogK: .00007,
    shadow: NIGHT ? "#04060e" : "#28304e", rim: NIGHT ? "#b8c8f4" : "#ffe2bc", shade: .5, hi: .28, night: NIGHT, lamp: LAMP });

  /* Fuji: a concave volcanic cone with a broken crater rim, radial gullies and one
     flank bump (the Hoei shoulder); foothills in front; a flat valley floor */
  const FX = -1380, FZ = 12000, FH = 1640;
  const N = noise2(77), N2 = noise2(131), N3 = noise2(59);
  const fuji = (x, z) => { const dx = x - FX, dz = z - FZ, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
    const R = dx > 0 ? 7400 : 6700, r0 = 330;
    if (d >= R) return 0;
    const t = Math.max(0, (d - r0) / (R - r0));
    let h = FH * Math.pow(1 - t, 1.9);
    if (d < r0) h = FH - 55 * (1 - d / r0) + 40 * N2(a * 5, d / 90);
    const wob = N(d / 900, a * 3) * .7;
    const gully = Math.abs(N(a * 11 + wob, d / 2600)) * .65 + Math.abs(N2(a * 27 + wob * 2, d / 1100)) * .35;
    h += (gully - .28) * 150 * sm(d / 700) * (1 - t) ;
    h += 120 * Math.exp(-(((x - FX - 1550) / 380) ** 2 + ((z - FZ + 900) / 700) ** 2));
    return h; };
  const hills = mountainField({ seed: 23, scale: 900, oct: 6, peaks: [
    { x: -2100, z: 4300, h: 190, rx: 900, rz: 500 }, { x: -700, z: 5200, h: 120, rx: 900, rz: 500 },
    { x: 1500, z: 4000, h: 230, rx: 800, rz: 520 }, { x: 3000, z: 5200, h: 330, rx: 1200, rz: 700 }, { x: -3900, z: 6000, h: 300, rx: 1300, rz: 800 } ] });
  const ground = (x, z) => { const m = sm((z - 2700) / 900); return Math.max(2 + hills(x, z) * m, fuji(x, z) * sm((z - 4600) / 900)); };
  const rgb = hexRGB, lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
  const SNOW = rgb("#f6f4f8"), ROCK = rgb("#44548a"), ROCK2 = rgb("#5e608e"), WOOD = rgb("#2e3e46"), WOOD2 = rgb("#5a4e52"), FIELD = rgb("#e6e6ee"), STUB = rgb("#a89c8c");
  const col = (x, y, z, n, ao) => {
    const k = N3(x / 120, z / 120) * .6 + N3(x / 37, z / 37) * .4;
    if (y < 8 && z < 4400) {                                   // valley: snowy plots, stubble, dark copses
      const px = Math.floor((x + z * .18) / 70), pz = Math.floor(z / 110), q = Math.abs(Math.sin(px * 12.9898 + pz * 78.233) * 43758.5453) % 1;
      let v = lerp(FIELD, STUB, q < .3 ? .55 + k * .3 : q < .45 ? .25 : 0);
      const wood = sm((N3(x / 160 + 9, z / 220) + N3(x / 23, z / 31) * .18 - .3) / .12);
      return lerp(v, lerp(rgb("#8c8a98"), rgb("#b8b6c4"), .5 + N3(x / 7, z / 9)), wood); }
    const d = Math.hypot(x - FX, z - FZ), a = Math.atan2(z - FZ, x - FX);
    if (z > 5000 && y > 280) {                                 // the cone: snow down to a ragged line, in long tongues
      const tongue = N(a * 17, d / 1900) * 230 + N2(a * 43, d / 700) * 120;
      const snow = sm((y - (760 - tongue + ao * 150)) / 120);
      const streak = sm((N2(a * 60 + N(d / 300, a) * .8, d / 1300) - .22) / .25) * sm((1560 - y) / 200);
      let v = lerp(ROCK, ROCK2, .5 + k);
      v = lerp(v, WOOD, sm((640 - y + tongue * .5) / 130));
      return lerp(v, SNOW, snow * (1 - streak * .65)); }
    let v = lerp(WOOD, WOOD2, .5 + k * 1.2 + N3(x / 11, z / 11) * .5);
    return lerp(v, SNOW, sm((k + N3(x / 20, z / 20) * .4 - .12) / .3) * .6); };
  w.raster({ z0: 330, z1: 15000, step: .0012, scale: .75, top: 100, bottom: H, h: ground, col, tone: c => { const o = rgbTone(T)(c); if (!NIGHT) return o;       /* moonlight lifts the snow */
      const b = sm(((c[0] + c[1] + c[2]) / 765 - .62) / .25) * .5; return o.map((v, i) => v + ([158, 176, 222][i] - v) * b); }, fog: NIGHT ? HZ : "#d8d8e8", fogK: .000042, amb: .54 });

  /* ---- the town: low houses with dark or snowed roofs, in loose blocks ---- */
  const lights = [];
  const WALL = ["#e8e0d0", "#c8bcae", "#8a7468", "#d8d4d0", "#a89a8a", "#f0e8dc", "#7a8490", "#b87a5c"];
  const ROOF = ["#eef0f6", "#e4e8f2", "#f4f2f6", "#3e4654", "#5a3e3a", "#33566a", "#4a4e58"];
  const pick = a => a[Math.floor(rt() * a.length)];
  const taken = [];
  for (let k = 0; k < 2600 && taken.length < 430; k++) {
    const z = 380 + Math.pow(rt(), 1.5) * 2100, x = (rt() - .5) * z * 1.36;
    if (N3(x / 160 + 9, z / 220) > .3 || Math.abs(z - 640 - x * .12) < 26) continue;
    if (taken.some(([a, b]) => Math.abs(a - x) < 13 && Math.abs(b - z) < 18)) continue;
    taken.push([x, z]);
    const big = rt() < .07;
    w.house({ x, z, y: 2, yaw: -25 + rt() * 20 + (rt() < .3 ? 90 : 0), w: big ? 17 + rt() * 9 : 7 + rt() * 5, d: 6 + rt() * 4, h: big ? 7 + rt() * 4 : 3.2 + rt() * 3, rh: big ? .8 : 1.6 + rt() * 1.4,
      roof3: big ? "hip" : rt() < .3 ? "hip" : "gable", wall: pick(WALL), roof: pick(ROOF), trim: "#d8d2c6", clap: false, shingle: false, door: false, ao: false, winGap: 3.2, rng: rt });
    if (NIGHT && rt() < .75) lights.push([x + (rt() - .5) * 14, 3 + rt() * 3, z - 8]);
  }
  /* copses between the blocks: clumps of cedars and bare winter crowns */
  const rc = rng(641);
  for (let k = 0, n = 0; k < 40000 && n < 2300; k++) {
    const z = 360 + Math.pow(rc(), 1.4) * 2500, x = (rc() - .5) * z * 1.36;
    if (N3(x / 160 + 9, z / 220) < .32 || Math.abs(z - 640 - x * .12) < 14) continue;
    n++;
    const cedarish = rc() < .55, hM = 7 + rc() * 7, tint = rc();
    w.sprite({ x, z, y: 2, fn: (px, py, kk, fog) => { const h = hM * kk, Tf = cc => T(mix(cc, HZ, fog));
      if (cedarish) return `<path d="M${F(px)},${F(py - h)} L${F(px + h * .17)},${F(py - h * .6)} L${F(px + h * .1)},${F(py - h * .6)} L${F(px + h * .27)},${F(py - h * .24)} L${F(px + h * .15)},${F(py - h * .24)} L${F(px + h * .32)},${F(py)} L${F(px - h * .32)},${F(py)} L${F(px - h * .15)},${F(py - h * .24)} L${F(px - h * .27)},${F(py - h * .24)} L${F(px - h * .1)},${F(py - h * .6)} L${F(px - h * .17)},${F(py - h * .6)}Z" fill="${Tf(mix("#2c463e", "#4e6052", tint))}"/><path d="M${F(px)},${F(py - h)} L${F(px - h * .17)},${F(py - h * .6)} L${F(px - h * .02)},${F(py - h * .68)}Z" fill="${Tf("#eef0f8")}"/>`;
      return `<ellipse cx="${F(px)}" cy="${F(py - h * .42)}" rx="${F(h * .36)}" ry="${F(h * .42)}" fill="${Tf(mix("#6e5a56", "#8a7a78", tint))}" opacity=".75"/><path d="M${F(px)},${F(py)} L${F(px)},${F(py - h * .6)} M${F(px)},${F(py - h * .3)} L${F(px - h * .24)},${F(py - h * .62)} M${F(px)},${F(py - h * .38)} L${F(px + h * .22)},${F(py - h * .68)}" stroke="${Tf("#4a3a36")}" stroke-width="${F(Math.max(.7, h * .06))}" fill="none"/>`; } });
  }

  /* a local train crossing the valley */
  for (let k = 0; k < 4; k++) { const x = 40 + k * 21, z = 640 + x * .12;
    w.box({ x, z, y: 2.6, yaw: 7, w: 19.6, d: 3.2, h: 3.4, c: "#e8e4dc", top: "#8a8e98", dec: (fc, P) => {
      fc[0].dec = [{ P: [[-9.8, .7, -1.65], [9.8, .7, -1.65], [9.8, 1.3, -1.65], [-9.8, 1.3, -1.65]].map(P), c: "#2a6aa8" }];
      for (let i = 0; i < 7; i++) { const u = -8.4 + i * 2.5; fc[0].dec.push({ P: [[u, 1.7, -1.66], [u + 1.6, 1.7, -1.66], [u + 1.6, 2.8, -1.66], [u, 2.8, -1.66]].map(P), c: NIGHT ? LAMP : "#3e5266", glow: NIGHT }); } } }); }

  /* ---------- near hillside ---------- */
  const PX = 8.4, PZ = 112, PY = 51.2;
  const hill = (x, z) => {
    const left = sm((-x - 8 - 2.5 * Math.sin(z / 13)) / 34);             // falls away to the left so the town shows
    const back = sm((z - 126 - 5 * Math.sin(x / 11) + Math.max(0, -x) * .5) / 45);
    let h = 49.2 + 2 * sm((z - 55) / 45) + 3.2 * sm((x - 20) / 24) + .45 * Math.sin(x / 6.3 + z / 11) + .3 * Math.sin(x / 2.9 - z / 7);
    const pad = Math.exp(-(((x - PX) / 10) ** 4 + ((z - PZ) / 10) ** 4));
    h = h * (1 - pad) + PY * pad;
    return h - left * 24 - back * 44; };
  const gcol = (x, y, z) => { const k = N3(x / 7, z / 9), g = N2(x / 3.1, z / 4.3);
    let v = mix("#eef0f8", "#d4dcee", Math.max(0, Math.min(1, .5 + k)));
    if (g > .42) v = mix(v, "#a89478", Math.min(1, (g - .42) * 2.2));
    return v; };
  w.terrain({ x0: z => -z * .7 - 4, x1: z => z * .7 + 4, z0: 34, z1: 190, nx: 170, nz: 90, h: hill, col: gcol, shade: .42 });

  /* ---- the pagoda ---- */
  const YAW = 24 * Math.PI / 180, cs = Math.cos(YAW), sn = Math.sin(YAW);
  const at = (u, y, v) => [PX + u * cs - v * sn, y, PZ + u * sn + v * cs];
  const sq = (a, y) => [at(-a, y, -a), at(a, y, -a), at(a, y, a), at(-a, y, a)];
  const RED = NIGHT ? "#e0583a" : "#c23a28", REDD = NIGHT ? "#8a2c22" : "#7e241c", PLAS = NIGHT ? "#f4cfa0" : "#f2e8da", TILE = "#38424a";
  let key = PZ - 8;
  const part = (faces, center) => { const o = w.add(faces, { center }); o.key = key; key -= .02; return o; };
  /* stone platform */
  { const b = sq(5, PY - 1), t = sq(5, PY + .9);
    part([0, 1, 2, 3].map(i => ({ P: [b[i], b[(i + 1) % 4], t[(i + 1) % 4], t[i]], c: "#8e8a8c" })).concat([{ P: t, c: "#e8eaf2" }]), at(0, PY, 0)); }
  let y = PY + .9;
  for (let i = 0; i < 5; i++) {
    const a = 3.05 - i * .24, bh = i ? 1.75 : 2.7, e = y + bh, ea = 5.5 - i * .37, na = i < 4 ? 3.05 - (i + 1) * .24 + .25 : .45, rise = i < 4 ? 1.35 : 2.1;
    const b = sq(a, y), t = sq(a, e + .35);
    part([0, 1, 2, 3].map(j => { const p0 = b[j], p1 = b[(j + 1) % 4], p2 = t[(j + 1) % 4], p3 = t[j];
      const L = (u, v) => [0, 1, 2].map(n => { const lo = p0[n] + (p1[n] - p0[n]) * u, hi = p3[n] + (p2[n] - p3[n]) * u; return lo + (hi - lo) * v; });
      const q = (u0, v0, u1, v1, c, glow) => ({ P: [L(u0, v0), L(u1, v0), L(u1, v1), L(u0, v1)], c, glow });
      const dec = [q(0, .66, 1, .8, RED), q(0, .8, 1, 1, REDD), q(0, 0, 1, .09, RED)];
      [0, .31, .65, .94].forEach(u => dec.push(q(u, 0, u + .06, .82, RED)));
      dec.push(q(.4, .09, .62, .62, NIGHT ? LAMP : "#6a261e", NIGHT), { P: [L(.51, .09), L(.51, .62)], c: REDD, ln: .09, min: .6 });
      [.12, .72].forEach(u => { dec.push(q(u, .24, u + .15, .58, "#3e5a4a")); for (let n = 1; n < 4; n++) dec.push({ P: [L(u + n * .0375, .24), L(u + n * .0375, .58)], c: "#9ab09a", ln: .045, min: .4 }); });
      return { P: [p0, p1, p2, p3], c: PLAS, glow: NIGHT, dec }; }), at(0, y + 1, 0));
    /* balcony rail on the upper storeys */
    if (i) { const f0 = sq(a + .75, y + .12), f1 = sq(a + .75, y + .85), faces = [];
      for (let j = 0; j < 4; j++) { const p = f0[j], q = f0[(j + 1) % 4], u = f1[j], v = f1[(j + 1) % 4];
        const mz = (p[2] + q[2]) / 2; if (mz > PZ + 1) continue;
        faces.push({ P: [u, v], c: RED, ln: .17, min: 1 }, { P: [p, q], c: REDD, ln: .2, min: 1 });
        for (let n = 0; n <= 6; n++) faces.push({ P: [[0, 1, 2].map(m => p[m] + (q[m] - p[m]) * n / 6), [0, 1, 2].map(m => u[m] + (v[m] - u[m]) * n / 6)], c: RED, ln: .11, min: .7 }); }
      part(faces, at(0, y, 0)); }
    /* roof: each side sweeps up at the corners; snow lies on the upper tiles */
    const E = sq(ea, e + .45), Ti = sq(na, e + rise), faces = [];
    for (let j = 0; j < 4; j++) {
      const c0 = E[j], c1 = E[(j + 1) % 4], t0 = Ti[j], t1 = Ti[(j + 1) % 4];
      const edge = u => { const p = [0, 1, 2].map(n => c0[n] + (c1[n] - c0[n]) * u); p[1] = e - .05 + .65 * Math.pow(Math.abs(u * 2 - 1), 3); return p; };
      const top = u => [0, 1, 2].map(n => t0[n] + (t1[n] - t0[n]) * u);
      const on = (u, v) => { const p = edge(u), q = top(u); const m = [0, 1, 2].map(n => p[n] + (q[n] - p[n]) * v); m[1] -= Math.sin(v * Math.PI) * .22; return m; };
      const us = Array.from({ length: 11 }, (_, n) => n / 10);
      const dec = [];
      for (let n = 1; n < 18; n++) dec.push({ P: [on(n / 18, 0), on(n / 18, .5), on(n / 18, 1)], c: "#1e262e", ln: .07, min: .5, op: .7 });
      const low = us.map((u, n) => on(u, .27 + (n % 2 ? .13 : 0) + rt() * .1));
      dec.push({ P: [...low, ...us.slice().reverse().map(u => on(u, .99))], c: "#f4f4fa" });
      faces.push({ P: [...us.map(edge), top(1), top(0)], c: TILE, two: true, up: true, dec });
      faces.push({ P: [...us.map(edge), ...us.slice().reverse().map(u => { const p = edge(u); return [p[0], p[1] - .32, p[2]]; })], c: REDD, two: true, bias: .3 });
      faces.push({ P: us.map(edge), c: "#f6f6fc", ln: .12, min: .8, bias: .5 });
      faces.push({ P: [edge(0), on(0, .5), top(0)], c: "#222a32", ln: .3, min: 1.2, bias: .8 });
    }
    part(faces, at(0, e - 3, 0));
    y = e + rise - .15;
  }
  /* the bronze finial: post, nine rings and a jewel */
  { const faces = [{ P: [at(0, y, 0), at(0, y + 4.6, 0)], c: "#a88a3c", ln: .18, min: 2 }];
    for (let n = 0; n < 9; n++) { const yy = y + .9 + n * .31, hw = .62 - n * .035; faces.push({ P: [[PX - hw, yy, PZ - .1], [PX + hw, yy, PZ - .1]], c: "#d8b456", ln: .13, min: 1.4 }); }
    faces.push({ P: [[PX - .5, y + 3.9, PZ], [PX, y + 4.5, PZ], [PX + .5, y + 3.9, PZ]], c: "#d8b456", ln: .1, min: 1.2 });
    faces.push({ P: [[PX - .22, y + 4.7, PZ], [PX, y + 5.1, PZ], [PX + .22, y + 4.7, PZ], [PX, y + 4.45, PZ]], c: "#f0d070", two: true });
    part(faces, at(0, y, 0)); }

  /* ---- sprites: cedars and pines with snow on every tier ---- */
  const cedar = (x, yy, h, wide, fog) => {
    const Tf = cc => T(mix(cc, HZ, fog)), dark = Tf("#14282a"), midc = Tf("#24423c"), litc = Tf("#4a6650"), snow = Tf("#f2f4fc"), shade = Tf("#bcc8e4");
    let g = `<ellipse cx="${F(x + h * .14)}" cy="${F(yy + 1)}" rx="${F(h * .26)}" ry="${F(h * .03)}" fill="${Tf("#7a8ab4")}" opacity=".45"/>`;
    g += `<path d="M${F(x - h * .03)},${F(yy)} L${F(x - h * .012)},${F(yy - h * .9)} L${F(x + h * .012)},${F(yy - h * .9)} L${F(x + h * .03)},${F(yy)}Z" fill="${Tf("#4a3226")}"/>`;
    const tiers = Math.max(5, Math.min(11, Math.round(h / 22)));
    for (let t = 0; t < tiers; t++) {
      const u = t / tiers, yb = yy - h * .1 - h * .84 * u, th = h * (.22 - .09 * u), ww = h * wide * (1 - u * .82) * (.82 + r() * .36), ax = x + (r() - .5) * ww * .14;
      const n = Math.max(4, Math.round(ww / 7)) * 2, edge = [];
      for (let k = 0; k <= n; k++) { const q = k / n * 2 - 1; edge.push([ax + q * ww + (r() - .5) * 3, yb + (k % 2 ? -th * (.18 + r() * .16) : q * q * th * .22 + r() * 2)]); }
      const A = [ax, yb - th];
      g += `<path d="${poly([A, ...edge])}" fill="${midc}"/><path d="${poly([A, ...edge.filter(p => p[0] >= ax), [ax, yb - th * .2]])}" fill="${dark}"/>`;
      g += `<path d="${poly([A, ...edge.filter(p => p[0] < ax - ww * .4), [ax - ww * .25, yb - th * .35]])}" fill="${litc}"/>`;
      const cap = edge.map(([px, py], k) => [ax + (px - ax) * .78, A[1] + (py - A[1]) * (k % 2 ? .46 : .7)]);
      g += `<path d="${poly([A, ...cap])}" fill="${shade}"/><path d="${poly([A, ...cap.filter(p => p[0] < ax + ww * .1), [ax, yb - th * .62]])}" fill="${snow}"/>`;
    }
    return `<g filter="url(#fjLeafy)">${g}</g>`; };
  const tree = (x, z, hM, wide = .27) => { const y0 = hill(x, z);
    w.sprite({ x, z, y: y0 - .3, fn: (px, py, k, fog) => cedar(px, py, hM * k, wide, fog) }); };
  /* the grove behind and right of the pagoda; tops stay out of the headline corner */
  const capH = (x, z, want) => { const X = sX(x, z), top = X > 1490 ? 285 : X < 900 ? 300 : 200; return Math.min(want, EYE + (HY - top) * z / FL - hill(x, z)); };
  [[20, 118, 11], [25, 108, 13], [31, 122, 12], [36, 104, 14], [29, 96, 9], [43, 114, 12], [48, 97, 13], [18, 130, 9], [39, 132, 10], [55, 120, 12], [62, 105, 11], [24, 84, 7], [34, 78, 9], [44, 72, 8], [52, 84, 12], [-3, 131, 7], [1, 136, 8], [-9, 122, 5]].forEach(([x, z, h]) => { const hh = capH(x, z, h); if (hh > 3) tree(x, z, hh, .24 + r() * .09); });
  for (let k = 0; k < 150; k++) { const z = 122 + r() * 55, x = (r() - .3) * 130, hh = capH(x, z, 4 + r() * 7);
    if (Math.abs(sX(x, z) - sX(PX, PZ)) < 90 && z < 130) continue;
    if (hh > 2.5 && hill(x, z) > 8) tree(x, z, hh, .22 + r() * .1); }
  [[-17, 74, 6.5], [-21, 83, 8], [-14, 66, 3.6], [-27, 70, 7], [-33, 90, 9]].forEach(([x, z, h]) => tree(x, z, h, .3));

  /* ---- a persimmon tree, bare but still hung with fruit ---- */
  { const x = -9.5, z = 74;
    w.sprite({ x, z, y: hill(x, z) - .2, fn: (px, py, k) => { let g = `<ellipse cx="${F(px + 30)}" cy="${F(py + 2)}" rx="${F(2.6 * k)}" ry="${F(.22 * k)}" fill="${T("#7a8ab4")}" opacity=".45"/>`, fruit = ""; const rp = rng(88);
      const limb = (bx, by, a, L, wd, d) => { const ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L, qx = (bx + ex) / 2 + (rp() - .5) * L * .35, qy = (by + ey) / 2 + (rp() - .5) * L * .25;
        g += `<path d="M${F(bx)},${F(by)} Q${F(qx)},${F(qy)} ${F(ex)},${F(ey)}" stroke="${T("#3a2a26")}" stroke-width="${F(wd)}" fill="none" stroke-linecap="round"/>`;
        if (wd > 3) g += `<path d="M${F(bx)},${F(by - wd * .4)} Q${F(qx)},${F(qy - wd * .4)} ${F(ex)},${F(ey - wd * .3)}" stroke="${T("#f2f4fc")}" stroke-width="${F(wd * .28)}" fill="none" stroke-linecap="round" opacity=".85"/>`;
        if (d >= 2 && rp() < .75) { const fr = k * (.1 + rp() * .035), fx2 = ex + (rp() - .5) * 8, fy2 = ey + fr * .8;
          fruit += `<circle cx="${F(fx2)}" cy="${F(fy2)}" r="${F(fr)}" fill="${T("#c8521a")}"/><circle cx="${F(fx2 - fr * .25)}" cy="${F(fy2 - fr * .2)}" r="${F(fr * .62)}" fill="${T("#f28a24")}"/><path d="M${F(fx2 - fr * .7)},${F(fy2 - fr * .85)} q${F(fr * .7)},${F(-fr * .7)} ${F(fr * 1.4)},0Z" fill="${T("#f6f8fe")}"/>`; }
        if (d < 4) { const n = d < 2 ? 3 : 2; for (let i = 0; i < n; i++) limb(ex, ey, a + (i - (n - 1) / 2) * (.75 + rp() * .35) + (-Math.PI / 2 - a) * .18, L * (.68 + rp() * .14), wd * .58, d + 1); } };
      limb(px, py, -Math.PI / 2 - .08, 1.9 * k, .42 * k, 0);
      return g + fruit; } }); }

  /* ---- stone steps climbing to the platform, with lanterns beside them ---- */
  const path = t => { const x = -3.5 + (PX - 1.9 + 3.5) * t + Math.sin(t * Math.PI * 1.6) * 3.2, z = 55 + (PZ - 6.5 - 55) * t; return [x, z]; };
  for (let i = 0; i < 44; i++) { const t = i / 43, [x, z] = path(t), [nx, nz] = path(Math.min(1, t + .02)), yy = hill(x, z);
    const yaw = -Math.atan2(nx - x, nz - z + .001) * 90 / Math.PI;
    w.box({ x, z, y: yy - .15, yaw, w: 2.5, d: .85, h: .34, c: "#807a80", top: i % 4 ? "#b4b4c2" : "#c8cad8" }).key = z - .6; }
  const lamps = [];
  [[.08, -1], [.27, 1], [.47, -1], [.68, 1], [.88, -1], [.96, 1]].forEach(([t, side]) => { const [px, z] = path(t), x = px + side * 2.4, yy = hill(x, z) - .1;
    lamps.push([x, yy + 1.55, z]);
    const k0 = z - 1;
    [w.cyl({ x, z, y: yy, r0: .42, r1: .32, h: .3, n: 8, c: "#8a8686" }), w.cyl({ x, z, y: yy + .3, r0: .17, h: .95, n: 8, c: "#9a9694" }),
     w.cyl({ x, z, y: yy + 1.25, r0: .4, h: .16, n: 8, c: "#8a8686" }), w.box({ x, z, y: yy + 1.41, w: .46, d: .46, h: .42, c: NIGHT ? LAMP : "#6a6664", glow: NIGHT }),
     w.cyl({ x, z, y: yy + 1.83, r0: .62, r1: .12, h: .34, n: 6, c: "#eef0f8" }), w.cyl({ x, z, y: yy + 2.17, r0: .12, r1: .02, h: .22, n: 6, c: "#7a7676" })].forEach((o, i) => o.key = k0 - i * .02); });
  /* a red torii at the foot of the steps */
  { const [x, z] = path(.16), yy = hill(x, z), k0 = z - 1.2;
    const beam = (dx, y0, wd, hh, cc) => w.box({ x: x + dx, z, y: y0, w: wd, d: .34, h: hh, c: cc });
    [beam(-1.75, yy - .2, .34, 3.7, RED), beam(1.75, yy - .2, .34, 3.7, RED), beam(0, yy + 2.65, 4.1, .24, RED), beam(0, yy + 3.45, 4.9, .3, RED), beam(0, yy + 3.75, 5.3, .22, "#2a262a"), beam(0, yy + 3.97, 5.2, .1, "#f2f4fc")].forEach((o, i) => o.key = k0 - i * .02); }

  /* ---- snowy shrubs and dry grass over the near slope ---- */
  for (let k = 0; k < 420; k++) { const z = 42 + Math.pow(r(), 1.2) * 78, x = (r() - .45) * z * 1.25, yy = hill(x, z);
    if (yy < 44) continue;
    const t = Math.max(0, Math.min(1, (z - 55) / 50.5)); if (Math.abs(x - path(t)[0]) < 3) continue;
    if (Math.hypot(x - PX, z - PZ) < 8) continue;
    const bush = r() < .22;
    w.sprite({ x, z, y: yy, fn: (px, py, kk) => { let g = "";
      if (bush) { const R = (.4 + r() * .7) * kk;
        g += `<ellipse cx="${F(px + R * .3)}" cy="${F(py)}" rx="${F(R * 1.15)}" ry="${F(R * .18)}" fill="${T("#8292bc")}" opacity=".5"/>`;
        for (let i = 0; i < 16; i++) { const a = -Math.PI * (.08 + r() * .84), L = R * (.5 + r() * .6); g += `<path d="M${F(px + (r() - .5) * R)},${F(py)} q${F(Math.cos(a) * L * .4)},${F(Math.sin(a) * L)} ${F(Math.cos(a) * L)},${F(Math.sin(a) * L * .95)}" stroke="${T(r() < .5 ? "#4a362e" : "#6a4a38")}" stroke-width="${F(Math.max(1, kk * .045))}" fill="none"/>`; }
        for (let i = 0; i < 7; i++) g += `<ellipse cx="${F(px + (r() - .5) * R * 1.5)}" cy="${F(py - R * (.15 + r() * .55))}" rx="${F(R * (.18 + r() * .2))}" ry="${F(R * .11)}" fill="${T(r() < .6 ? "#f4f6fd" : "#cdd7ee")}"/>`;
      } else { const hh = (.18 + r() * .35) * kk;
        for (let i = 0; i < 6; i++) { const bx = px + (r() - .5) * hh; g += `<path d="M${F(bx)},${F(py)} q${F((r() - .5) * 4)},${F(-hh * .6)} ${F((r() - .5) * hh * .9)},${F(-hh * (.6 + r() * .5))}" stroke="${T(r() < .5 ? "#c8a870" : "#8a7050")}" stroke-width="${F(Math.max(1, kk * .025))}" fill="none"/>`; } }
      return g; } }); }

  /* town lamps stand in the world, so the near hill and trees hide them */
  lights.forEach(([x, yy, z]) => { const cool = rs() < .2, halo = rs() < .1;
    w.sprite({ x, z, y: yy, fn: (px, py) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(1.1, 900 / z))}" fill="${cool ? "#dce8ff" : LAMP}" opacity=".9"/>` + (halo ? `<circle cx="${F(px)}" cy="${F(py)}" r="${F(7000 / z + 3)}" fill="url(#fjGlow)" opacity=".6"/>` : "") }); });

  /* ---------- paint ---------- */
  let land = w.draw({ where: o => o.raster });
  land += `<rect x="0" y="${HY - 34}" width="${W}" height="78" fill="url(#fjHaze)" opacity="${NIGHT ? .5 : .7}"/>`;
  land += w.draw({ where: o => !o.raster });
  if (NIGHT) {
    lamps.forEach(([x, yy, z]) => { const [px, py] = w.proj([x, yy, z]); land += `<circle cx="${F(px)}" cy="${F(py)}" r="${F(FL / z * 2.4)}" fill="url(#fjGlow)" opacity=".75"/>`; });
    const [gx, gy] = w.proj([PX, PY + 3, PZ - 7]);
    land += `<ellipse cx="${F(gx)}" cy="${F(gy)}" rx="190" ry="120" fill="url(#fjGlow)" opacity=".45" style="mix-blend-mode:screen"/>`;
    if (opts.fireworks) [[640, 372, 46, "#ffd070"], [742, 340, 32, "#ff8a9a"], [872, 376, 52, "#8ad8ff"], [548, 402, 27, "#b8f0a0"]].forEach(([x, yy, R, cc], i) => {
      land += `<radialGradient id="fjBurst${i}"><stop offset="0" stop-color="${cc}" stop-opacity=".28"/><stop offset="1" stop-color="${cc}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${yy}" r="${R * 2}" fill="url(#fjBurst${i})"/>`;
      for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2 + rs() * .15, L = R * (.75 + rs() * .35), ex = x + Math.cos(a) * L, ey = yy + Math.sin(a) * L + L * .12;
        land += `<path d="M${F(x + Math.cos(a) * L * .35)},${F(yy + Math.sin(a) * L * .35)} Q${F(x + Math.cos(a) * L * .75)},${F(yy + Math.sin(a) * L * .75)} ${F(ex)},${F(ey)}" stroke="${cc}" stroke-width="1.6" fill="none" opacity=".85"/><circle cx="${F(ex)}" cy="${F(ey)}" r="2.2" fill="#fff6e0"/>`; } });
  } else {
    /* a line of crows heading to roost */
    land += `<g class="birds" fill="none" stroke="#2a2a38" stroke-width="2.4" stroke-linecap="round">`;
    [[720, 318, 1], [756, 306, .85], [788, 322, .75], [826, 311, .65]].forEach(([x, yy, k]) => land += `<path d="M${F(x - 12 * k)},${F(yy - 2 * k)} q${F(7 * k)},${F(-7 * k)} ${F(12 * k)},${F(2 * k)} q${F(5 * k)},${F(-8 * k)} ${F(12 * k)},${F(-3 * k)}"/>`);
    land += `</g>`;
  }
  land += `<rect width="${W}" height="${H}" fill="url(#fjLight)" style="mix-blend-mode:soft-light"/>`;
  land += `<rect width="${W}" height="${H}" filter="url(#fjPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;

  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(DEFS + cloudPart);
  if (opts.part === "land") return wrap(DEFS + land);
  return wrap(skyPart + cloudPart + land);
}
