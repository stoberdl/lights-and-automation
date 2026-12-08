/* Llama Snow Paddock: three llamas in a snowy hill-farm paddock on a clear winter day.
   A cream-and-cocoa llama in a red woven blanket and a tasselled halter stands close in,
   a rust-brown one lies kushed in the snow to the right and a grey one waits by the
   timber run-in shed. A split-rail fence hung with fir swags and red bows crosses the
   paddock; beyond it a white farmhouse, bare hardwoods, firs and two rolling hills.
   Land, fence, shed and house are placed in metres with world3d(); the llamas and trees
   are painted sprites sized by their distance.
   opts.time === "night": moonless stars (Dec 9 is the day after new moon), lit bulbs on
   the swags, a barn lantern at the shed, lamplit farmhouse windows.
   Needs rng(), mix(), world3d(), noise2(), hexRGB() and rgbTone() from
   reference/scene-helpers.js. opts.part = "sky" | "clouds" | "land".          */
function llamaSnowPaddockArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 1209;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 396, EYE = 1.2, FL = 2000;
  const T = c => NIGHT ? mix(mix(c, "#6c7cb4", .38), "#0a1232", .56) : c;
  const HZ = NIGHT ? "#1e2c58" : "#d6e2f0", LAMP = "#ffc666", SHADE = NIGHT ? "#050a1c" : "#6a80b4";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02041a"/><stop offset=".55" stop-color="#0b1842"/><stop offset="1" stop-color="#263a6e"/>`
    : `<stop offset="0" stop-color="#3f7cc4"/><stop offset=".45" stop-color="#7fb0e0"/><stop offset=".82" stop-color="#cfe2f2"/><stop offset="1" stop-color="#f6ead8"/>`;
  let s = `<defs>
    <linearGradient id="lpSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="lpSun" cx="2720" cy="250" r="1600" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff0c0" stop-opacity=".7"/><stop offset=".3" stop-color="#ffd8b0" stop-opacity=".16"/><stop offset="1" stop-color="#ffe0a8" stop-opacity="0"/></radialGradient>
    <radialGradient id="lpGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <filter id="lpCloudy" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="3" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="lpFuzz" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="lpLeafy" x="-10%" y="-8%" width="120%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".15" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="lpPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="lpSoft" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="14"/></filter>
  </defs>`;
  const DEFS = s;
  s += `<rect width="${W}" height="${H}" fill="url(#lpSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 1100; i++) { const x = rs() * W, y = Math.pow(rs(), 1.25) * 370, big = rs() < .045;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.7 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(.25 + rs() * .65)}"/>`; }
    for (let i = 0; i < 700; i++) { const t = rs(), x = 820 + t * 900 + (rs() - .5) * 150, y = 330 - t * 360 + (rs() - .5) * 90;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(.35 + rs() * .5)}" fill="#cfd8ff" opacity="${F(.18 + rs() * .35)}"/>`; }
  } else s += `<rect width="${W}" height="${H}" fill="url(#lpSun)"/>`;
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: a few bright winter heaps, low and flat-bottomed ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#lpCloudy)" opacity="${NIGHT ? .5 : .95}">`;
    const L = [];
    for (let k = 0; k < 13; k++) { const t = k / 12; L.push([x + (t - .5) * w + (rs() - .5) * 20, y - Math.sin(t * Math.PI) * w * .07 * (.5 + rs()), w * (.055 + rs() * .05)]); }
    L.forEach(([a, b, R]) => c += `<ellipse cx="${F(a)}" cy="${F(b + R * .25)}" rx="${F(R * 1.35)}" ry="${F(R * .55)}" fill="${NIGHT ? "#101a40" : "#b4c6e0"}"/>`);
    L.forEach(([a, b, R]) => c += `<ellipse cx="${F(a + R * .15)}" cy="${F(b - R * .05)}" rx="${F(R)}" ry="${F(R * .6)}" fill="${NIGHT ? "#1a2650" : "#eef2f8"}"/>`);
    if (!NIGHT) L.forEach(([a, b, R]) => c += `<ellipse cx="${F(a + R * .4)}" cy="${F(b - R * .25)}" rx="${F(R * .55)}" ry="${F(R * .3)}" fill="#fff9ec"/>`);
    return c + `</g></g>`; };
  s += cloud(520, 250, 430, "drift1") + cloud(1180, 120, 260, "drift2") + cloud(1880, 276, 520, "drift3") + cloud(2380, 130, 240, "drift1") + cloud(90, 110, 200, "drift2");
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const SUN = NIGHT ? [.2, .85, -.3] : [.66, .5, -.45];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: SUN, tone: T, fog: HZ, fogK: .0016, shadow: SHADE, rim: NIGHT ? "#b8c8f0" : "#fff6e0", shade: .55, hi: .12, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const ground = (x, z) => .14 + .09 * N1(x / 9, z / 9) * sm((z - 4) / 10) + .025 * N2(x / 2.2, z / 2.2) + 2.2 * sm((z - 90) / 200);

  /* ---------- two rolling hills: snow fields broken by woodlots and hedgerows ---------- */
  [{ tag: "h2", z0: 1500, z1: 2600, zc: 2050, h: 170, sc: 560, seed: 61, fk: .00028 },
   { tag: "h1", z0: 520, z1: 1000, zc: 760, h: 44, sc: 230, seed: 83, fk: .0003 }].forEach(R => {
    const A = noise2(R.seed), B = noise2(R.seed + 1), C = noise2(R.seed + 2);
    const hh = (x, z) => { const m = Math.exp(-Math.pow((z - R.zc) / ((R.z1 - R.z0) * .34), 2));
      return m * R.h * (.62 + .42 * A(x / R.sc, z / R.sc) + .2 * B(x / (R.sc * .37), z / (R.sc * .37))); };
    const col = (x, y, z) => { const wood = B(x / (R.sc * .3) + 4, z / (R.sc * .45)) + .5 * C(x / (R.sc * .09), z / (R.sc * .09));
      const k = C(x / 5, z / 9);
      if (wood > .12) return [96 + 46 * k, 90 + 36 * k, 108 + 30 * k];
      const hedge = Math.abs(A(x / (R.sc * .34) + 9, z / (R.sc * .8)));
      return hedge < .035 ? [132, 122, 138] : [240 + 12 * k, 244 + 9 * k, 252]; };
    w.raster({ tag: R.tag, z0: R.z0, z1: R.z1, step: .0016, scale: .75, top: 150, bottom: WY + 10, h: hh, col, tone: rgbTone(T), fog: HZ, fogK: R.fk, amb: NIGHT ? .55 : .5, light: SUN }); });

  /* ---------- the snow ---------- */
  w.terrain({ tag: "gnd", x0: z => -z * .8 - 2, x1: z => z * .8 + 2, z0: 3.2, z1: 420, nx: 120, nz: 110, shade: .34, h: ground,
    col: (x, y, z) => { const n = N3(x / 7, z / 7) * .5 + N2(x / 1.8, z / 1.8) * .3; return mix("#fcfdff", "#cad8f0", sm(.45 - n) * .45); } });

  /* ---------- trees ---------- */
  const bare = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), bark = C("#55454a"), lit = C("#a88c80");
    let g = "", twigs = "";
    const br = (x, y, a, L, wd, d) => {
      const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L, mx = (x + ex) / 2 + (rr() - .5) * L * .22, my = (y + ey) / 2 + (rr() - .5) * L * .12;
      if (wd > 1.6) g += `<path d="M${F(x)},${F(y)} Q${F(mx)},${F(my)} ${F(ex)},${F(ey)}" stroke="${bark}" stroke-width="${F(wd)}" fill="none" stroke-linecap="round"/><path d="M${F(x + wd * .25)},${F(y)} Q${F(mx + wd * .25)},${F(my)} ${F(ex + wd * .2)},${F(ey)}" stroke="${lit}" stroke-width="${F(wd * .28)}" fill="none" stroke-linecap="round"/>`;
      else twigs += `M${F(x)},${F(y)}Q${F(mx)},${F(my)} ${F(ex)},${F(ey)}`;
      if (d >= (hp > 130 ? 6 : 4)) return;
      const n = d < 2 ? 3 : 2;
      for (let i = 0; i < n; i++) br(ex, ey, a + (i - (n - 1) / 2) * (.5 + rr() * .35) + (rr() - .5) * .3 - (a + Math.PI / 2) * .12, L * (.66 + rr() * .16), wd * .6, d + 1);
    };
    br(px, py, -Math.PI / 2 + (rr() - .5) * .1, hp * .3, hp * .05, 0);
    return `<g>${g}<path d="${twigs}" stroke="${bark}" stroke-width="${F(Math.max(.6, hp * .0042))}" fill="none" stroke-linecap="round"/></g>`; };
  const fir = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), n = hp > 120 ? 10 : hp > 60 ? 7 : 5;
    let g = `<rect x="${F(px - hp * .018)}" y="${F(py - hp * .2)}" width="${F(hp * .036)}" height="${F(hp * .2)}" fill="${C("#3a2a26")}"/>`;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n, y0 = py - hp * (1 - i * (.86 / n)), th = hp * (.86 / n) * 1.9, wd = hp * (.05 + .2 * t) * (.86 + rr() * .28);
      const pts = [];
      for (let j = 0; j <= 6; j++) pts.push([px + wd - 2 * wd * j / 6 + (rr() - .5) * wd * .1, y0 + th - (j % 2 ? th * .2 : 0)]);
      const edge = pts.map(p => `L${F(p[0])},${F(p[1])}`).join("");
      g += `<path d="M${F(px)},${F(y0)}${edge}Z" fill="${C("#17392f")}"/>`;
      g += `<path d="M${F(px)},${F(y0)}L${F(pts[0][0])},${F(pts[0][1])}L${F(pts[2][0])},${F(pts[2][1])}L${F(px)},${F(y0 + th * .8)}Z" fill="${C("#35684e")}"/>`;
      g += `<path d="M${F(px)},${F(y0)}L${F(px + wd * .62)},${F(y0 + th * .62)}L${F(px + wd * .2)},${F(y0 + th * .5)}L${F(px - wd * .1)},${F(y0 + th * .62)}L${F(px - wd * .6)},${F(y0 + th * .6)}Z" fill="${C("#e6eefa")}"/>`;
      g += `<path d="M${F(px)},${F(y0)}L${F(px - wd * .6)},${F(y0 + th * .6)}L${F(px - wd * .1)},${F(y0 + th * .62)}L${F(px)},${F(y0 + th * .36)}Z" fill="${C("#aabcde")}"/>`;
    }
    return `<g filter="url(#lpLeafy)">${g}</g>`; };
  const treeAt = (kind, x, z, h, cap = 262) => { const rr = rng(seed + Math.round(x * 31.7 + z * 11.3)), y = ground(x, z);
    w.sprite({ x, z, y, fn: (px, py, k, fog) => (kind === "fir" ? fir : bare)(px, py, Math.min(h * k, py - cap), fog * .8, rr) }); };
  // woodland edge across the back, in clumps with gaps for the hills
  for (let i = 0; i < 430; i++) { const z = 100 + Math.pow(r(), .9) * 280, x = (r() - .5) * 1.5 * z, u = sx(x, z);
    if (N2(x / 34 + 5, z / 60) < -.08) continue;
    if (u > 520 && u < 1040 && z < 190) continue;
    treeAt(r() < .32 ? "fir" : "bare", x, z, 6 + r() * 7); }
  // nearer trees that frame the paddock, kept out of the top corners
  [["bare", -27, 52, 10], ["fir", -23, 47, 6], ["fir", -31, 56, 8], ["bare", 24, 46, 9], ["fir", 28, 50, 7.5], ["fir", 20, 58, 6.5], ["bare", 34, 62, 11], ["bare", -40, 78, 11]]
    .forEach(([k, x, z, h]) => treeAt(k, x, z, h));

  /* ---------- the white farmhouse, far left of centre ---------- */
  const house = (x, z, o) => w.house(w.randomHouse(rl, { x, z, y: ground(x, z), fy: -.4, rng: rl, kind: "farm", roof: "#eef2fa", trim: "#3c4a5a", shingle: false, ...o }));
  house(-19, 128, { yaw: 22, wall: "#f4efe4", roof3: "gable", gable: false, w: 10, d: 7, h: 5.6, rh: 2.8, shut: "#2a3a32", porch: true, chim: .8 });
  house(-31, 140, { yaw: -12, wall: "#7e8a86", roof3: "saltbox", w: 7, d: 6, h: 3.2, rh: 2.4, porch: false, chim: undefined, door: false });

  /* ---------- the run-in shed: weathered boards, open front, hay inside ---------- */
  const SH = { x: 8.6, z: 31, yaw: 18, w: 7.4, d: 4, h: 2.5, rh: .9 };
  const SY = ground(SH.x, SH.z);
  w.house({ ...SH, y: SY, fy: -.2, stone: "#7a746c", roof3: "shed", wall: "#8a6c52", roof: "#eef3fb", trim: "#5a4232", clap: false, win: () => false, door: false, shingle: false, rng: rl,
    extra: (n, q, len) => {
      for (let u = 0; u < len - .1; u += .3) { q(u, 0, Math.min(len, u + .26), SH.h, ["#8a6c52", "#9a7a5c", "#745a44", "#866a54"][Math.floor(rl() * 4)], { off: .03 });
        q(u + .26, 0, Math.min(len, u + .3), SH.h, "#3a2a20", { off: .035 }); }
      if (n === "front") {
        q(.5, 0, len - .5, 2.2, "#4a3426", { off: .05 }); q(.65, 0, len - .65, 2.06, NIGHT ? "#8a5a2c" : "#2a1e1a", { off: .06, glow: NIGHT });
        q(1.1, .55, len - 1.1, 1.1, NIGHT ? "#c8943c" : "#a8863c", { off: .07, glow: NIGHT });
        for (let i = 0; i < 120; i++) { const u = 1 + rl() * (len - 2.2), v = .5 + rl() * .75; q(u, v, u + .22, v + .035, ["#d8b45a", "#c8a048", "#e8cc7a"][i % 3], { off: .08, glow: NIGHT }); }
        for (let u = 1.1; u < len - 1; u += .34) q(u, .5, u + .05, 1.35, "#4a3426", { off: .09 });
        q(len / 2 - .09, 0, len / 2 + .09, 2.2, "#6a4c36", { off: .1 }); } } });
  const SP = w.frame({ ...SH, y: SY }).P;
  // lantern under the shed eave
  { const q = SP([-SH.w / 2 + .35, 2.35, -SH.d / 2 - .25]);
    w.sprite({ x: q[0], z: q[2], y: q[1], bias: -4, fn: (px, py, k) => (NIGHT ? `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 1.7)}" fill="url(#lpGlow)" opacity=".75"/>` : "") +
      `<path d="M${F(px)},${F(py - k * .3)} v${F(k * .14)}" stroke="${T("#2a2420")}" stroke-width="2"/><rect x="${F(px - k * .1)}" y="${F(py - k * .16)}" width="${F(k * .2)}" height="${F(k * .28)}" rx="2" fill="${NIGHT ? "#ffe2a0" : "#c8d4de"}" stroke="${T("#2a2420")}" stroke-width="2.5"/><path d="M${F(px - k * .14)},${F(py - k * .15)} L${F(px)},${F(py - k * .25)} L${F(px + k * .14)},${F(py - k * .15)}Z" fill="${T("#2a2420")}"/>` }); }

  /* ---------- split-rail fence with fir swags, red bows and bulbs ---------- */
  { const P0 = [-17, 24], P1 = [5.2, 29], n = 10, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = P0[0] + (P1[0] - P0[0]) * t, z = P0[1] + (P1[1] - P0[1]) * t; pts.push([x, z, ground(x, z)]); }
    // the same fence picks up on the far side of the shed
    const pts2 = []; for (let i = 0; i <= 6; i++) { const x = 12.6 + i * 2, z = 31 - i * 1.5; pts2.push([x, z, ground(x, z)]); }
    [pts, pts2].forEach(P => {
      P.forEach(([x, z, y]) => w.add([{ P: [[x, y - .05, z], [x, y + 1.12, z]], c: "#5a4434", ln: .15, min: 1 }, { P: [[x + .045, y, z], [x + .045, y + 1.1, z]], c: "#a8845e", ln: .045, min: .6, bias: .5 }, { P: [[x - .09, y + 1.15, z], [x + .09, y + 1.15, z]], c: "#f6f9ff", ln: .1, min: 1.4, bias: 1 }], { key: z - .3 }));
      for (let i = 0; i < P.length - 1; i++) { const [xa, za, ya] = P[i], [xb, zb, yb] = P[i + 1];
        [.42, .72, 1.0].forEach(v => w.add([{ P: [[xa, ya + v, za], [xb, yb + v + (rl() - .5) * .04, zb]], c: "#7a5c42", ln: .09, min: .9 }, { P: [[xa, ya + v + .05, za], [xb, yb + v + .05, zb]], c: "#f2f6ff", ln: .035, min: .5, bias: .5 }], { key: Math.min(za, zb) - .2 }));
        const mx = (xa + xb) / 2, mz = Math.min(za, zb) - .35, base = Math.max(ya, yb);
        w.sprite({ x: mx, z: mz, y: base, fn: (px, py, k) => {
          const a = w.proj([xa, ya + 1.04, za]), b = w.proj([xb, yb + 1.04, zb]), sag = .3 * k;
          const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 4 * t * (1 - t) * sag];
          let g = "", bulbs = "";
          for (let j = 0; j <= 46; j++) { const [qx, qy] = at(j / 46);
            for (let q = 0; q < 3; q++) { const an = rg() * 6.28, L = k * (.07 + rg() * .07);
              g += `<path d="M${F(qx)},${F(qy)} l${F(Math.cos(an) * L)},${F(Math.sin(an) * L * .8)}" stroke="${T(["#1e4a32", "#2e6642", "#42805a"][q])}" stroke-width="${F(k * .035)}" stroke-linecap="round"/>`; }
            if (j % 6 === 3) { const c = ["#ff5a4a", "#ffd24a", "#5ac8ff", "#8aff8a"][(j / 6 | 0) % 4];
              bulbs += (NIGHT ? `<circle cx="${F(qx)}" cy="${F(qy)}" r="${F(k * .09)}" fill="${c}" opacity=".24"/>` : "") + `<circle cx="${F(qx)}" cy="${F(qy + k * .02)}" r="${F(Math.max(1.4, k * .035))}" fill="${NIGHT ? mix(c, "#ffffff", .45) : c}"/>`; } }
          const bow = ([bx, by]) => `<path d="M${F(bx)},${F(by)} l${F(-k * .15)},${F(-k * .09)} v${F(k * .17)}Z M${F(bx)},${F(by)} l${F(k * .15)},${F(-k * .09)} v${F(k * .17)}Z" fill="${T("#c8282e")}"/><path d="M${F(bx)},${F(by)} l${F(-k * .07)},${F(k * .24)} M${F(bx)},${F(by)} l${F(k * .08)},${F(k * .22)}" stroke="${T("#a81c24")}" stroke-width="${F(k * .045)}" fill="none"/><circle cx="${F(bx)}" cy="${F(by)}" r="${F(k * .035)}" fill="${T("#e84a48")}"/>`;
          return `<g>${g}${bulbs}${bow(a)}${bow(b)}</g>`; } }); } }); }

  /* ---------------- llamas ----------------
     Drawn facing right in metres (origin on the ground under the body), then scaled by distance.
     flip mirrors the drawing; the fleece is hundreds of small curled locks lit from the sun side. */
  const inPoly = (x, y, P) => { let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
    return c; };
  const llama = (px, py, k, o) => {
    const rr = rng(o.seed), fl = o.flip ? -1 : 1, sun = fl;          // sun is on the right of the picture
    const X = x => px + x * k * fl, Y = y => py - y * k, pt = (x, y) => `${F(X(x))},${F(Y(y))}`;
    // at night the lanterns warm whichever llama stands near them
    const C = c => NIGHT && o.warm ? mix(T(c), mix(c, "#e8903c", .34), o.warm) : T(c);
    const smooth = P => { let d = `M${pt(...P[0])}`; const n = P.length;
      for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], e = P[(i + 2) % n];
        d += `C${pt(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6)} ${pt(c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6)} ${pt(...c)}`; }
      return d + "Z"; };
    const path = (P, c, extra = "") => `<path d="${smooth(P)}" fill="${C(c)}"${extra}/>`;
    const line = (P, c, wd, op = 1) => `<path d="M${P.map(p => pt(...p)).join("L")}" stroke="${C(c)}" stroke-width="${F(wd * k)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
    const fleece = (P, base, n, len) => {
      const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      let g = path(P, base), locks = ["", "", "", ""];
      for (let i = 0, got = 0; got < n && i < n * 6; i++) { const x = x0 + rr() * (x1 - x0), y = y0 + rr() * (y1 - y0);
        if (!inPoly(x, y, P)) continue; got++;
        const l = ((x - x0) / (x1 - x0 || 1) - .5) * fl * .8 +((y - y0) / (y1 - y0 || 1) - .5) * 1.1 + (rr() - .5) * .45;
        const t = l < -.34 ? 0 : l < -.02 ? 1 : l < .32 ? 2 : 3, L = len * (.6 + rr() * .8), d = (rr() - .5) * L;
        locks[t] += `M${pt(x, y)}q${F((d + L * .45) * k * fl)},${F(L * .4 * k)} ${F(d * k * fl)},${F(L * k)}`; }
      const tones = [mix(base, "#3c3860", .34), mix(base, "#3c3860", .15), mix(base, "#fff6e4", .26), mix(base, "#fffaf0", .55)];
      locks.forEach((d, t) => { if (d) g += `<path d="${d}" stroke="${C(tones[t])}" stroke-width="${F(Math.max(1, len * .26 * k))}" fill="none" stroke-linecap="round" opacity=".85"/>`; });
      return g; };

    const lie = !!o.lie, drop = lie ? .58 : 0;                     // kushed: the body rests on the snow
    const B = P => P.map(([x, y]) => [x, y - drop]);
    let g = `<ellipse cx="${F(X(-.06))}" cy="${F(py)}" rx="${F(k * (lie ? .92 : .78))}" ry="${F(k * .075)}" fill="${NIGHT ? "#02061a" : "#54699c"}" opacity=".34"/>`;
    const leg = (x, far, hind) => {
      const c = far ? mix(o.leg, "#2a2844", .3) : o.leg;
      const P = hind ? [[x - .11, .78], [x + .12, .76], [x + .05, .48], [x - .03, .27], [x + .045, .05], [x - .075, .045], [x - .13, .29], [x - .07, .5]]
        : [[x - .09, .78], [x + .1, .78], [x + .062, .42], [x + .05, .06], [x - .05, .06], [x - .055, .42]];
      const fx0 = hind ? x - .015 : x;
      return path(P, c) + (far ? "" : line([[fx0 + .035, .4], [fx0 + .03, .1]], mix(o.leg, "#fff6e4", .5), .022, .7)) +
        path([[fx0 - .06, .075], [fx0 + .04, .08], [fx0 + .105, .01], [fx0 + .02, .012], [fx0 + .005, -.005], [fx0 - .062, .004]], "#4a3a34"); };
    const body = B([[-.74, 1.08], [-.62, 1.24], [-.34, 1.27], [0, 1.23], [.3, 1.27], [.52, 1.18], [.62, .96], [.55, .72], [.36, .6], [.05, .57], [-.28, .62], [-.55, .62], [-.72, .78]]);
    const tail = B([[-.66, 1.2], [-.82, 1.22], [-.92, 1.05], [-.9, .84], [-.8, .86], [-.76, 1.02], [-.66, 1.08]]);
    const neck = B([[.18, 1.12], [.34, 1.32], [.42, 1.58], [.43, 1.84], [.5, 1.97], [.66, 1.96], [.68, 1.76], [.66, 1.52], [.68, 1.24], [.64, 1.02], [.44, .88], [.24, .96]]);
    if (!lie) g += leg(-.38, true, true) + leg(.3, true, false);
    g += `<g filter="url(#lpFuzz)">${fleece(tail, o.saddle, 70, .09)}</g>`;
    if (!lie) g += leg(-.55, false, true) + leg(.45, false, false);
    g += `<g filter="url(#lpFuzz)">${fleece(body, o.coat, 620, .085)}`;
    g += fleece(B([[-.7, 1.04], [-.56, 1.22], [-.32, 1.25], [-.3, 1.02], [-.44, .86], [-.66, .84]]), o.saddle, 110, .08);
    if (lie) g += fleece([[-.7, .24], [-.45, .38], [-.18, .3], [-.12, .08], [-.4, .0], [-.72, .03]], o.coat, 130, .075) + fleece([[.3, .24], [.62, .2], [.82, .06], [.74, 0], [.34, .01]], o.leg, 60, .06);
    g += `</g>`;
    if (lie) g += path([[.66, .09], [.86, .07], [.92, .0], [.68, .0]], "#4a3a34");
    // woven blanket with stripes and a tasselled hem
    if (o.blanket) {
      const bl = B([[-.38, 1.29], [-.04, 1.255], [.26, 1.29], [.3, .98], [.27, .8], [-.05, .77], [-.37, .8], [-.42, 1.02]]);
      g += path(bl, o.blanket);
      [[1.17, "#f4e6c8", .05], [1.1, "#1f8a8c", .035], [.98, "#f2b02c", .06], [.9, "#f4e6c8", .025], [.85, "#2c3a78", .04]].forEach(([y, c, wd]) => g += line(B([[-.385, y], [-.05, y - .025], [.27, y]]), c, wd));
      for (let x = -.34; x < .26; x += .075) g += `<path d="M${pt(x, 1.04 - drop)}L${pt(x + .028, 1.005 - drop)}L${pt(x, .97 - drop)}L${pt(x - .028, 1.005 - drop)}Z" fill="${C("#2c3a78")}"/>`;
      for (let x = -.36; x < .27; x += .07) { g += line(B([[x, .8], [x + .005, .72]]), "#f4e6c8", .012) + `<circle cx="${F(X(x + .005))}" cy="${F(Y(.705 - drop))}" r="${F(k * .027)}" fill="${C(["#e0407a", "#f2b02c", "#1f9a9c"][Math.round((x + .36) / .07) % 3])}"/>`; }
      g += `<path d="${smooth(bl)}" fill="url(#lpShade${o.seed})" opacity=".55"/><defs><linearGradient id="lpShade${o.seed}" x1="${sun > 0 ? 1 : 0}" y1="0" x2="${sun > 0 ? 0 : 1}" y2="0"><stop offset=".35" stop-color="#1a1440" stop-opacity="0"/><stop offset="1" stop-color="#1a1440" stop-opacity=".6"/></linearGradient></defs>`;
    }
    // far ear, neck, near ear
    const ear = (x, lean, c, inner) => path(B([[x - .045, 1.98], [x - .07 + lean * .4, 2.12], [x - .02 + lean, 2.26], [x + .035 + lean * .7, 2.17], [x + .055, 1.99]]), c) +
      (inner ? path(B([[x - .02, 2.01], [x - .035 + lean * .4, 2.12], [x - .012 + lean * .85, 2.21], [x + .018 + lean * .5, 2.12], [x + .025, 2.01]]), "#b8807a") : "");
    g += ear(.62, .035, mix(o.face, "#2a2844", .3), false);
    g += `<g filter="url(#lpFuzz)">${fleece(neck, o.coat, 330, .075)}</g>`;
    const head = B([[.45, 1.9], [.5, 2.02], [.62, 2.05], [.73, 1.99], [.84, 1.93], [.96, 1.89], [.99, 1.81], [.94, 1.74], [.83, 1.73], [.7, 1.73], [.58, 1.72], [.48, 1.78]]);
    g += path(head, o.face);
    g += ear(.51, -.05, o.face, true);
    // pale muzzle, jaw shading, nostril, split lip and a small smile
    g += path(B([[.78, 1.925], [.9, 1.915], [.975, 1.87], [.99, 1.8], [.93, 1.745], [.8, 1.74], [.76, 1.83]]), mix(o.face, "#fff4e2", .5));
    g += path(B([[.55, 1.74], [.7, 1.75], [.86, 1.745], [.78, 1.722], [.62, 1.715]]), mix(o.face, "#3c3060", .3), ` opacity=".6"`);
    g += line(B([[.925, 1.875], [.95, 1.862], [.958, 1.84]]), "#4a2e30", .017);
    g += line(B([[.985, 1.815], [.955, 1.79], [.945, 1.76]]), "#5a3a38", .009) + line(B([[.945, 1.775], [.89, 1.762], [.84, 1.772], [.81, 1.792]]), "#4a2e30", .01);
    // eye with lid, glint and long lashes
    g += `<ellipse cx="${F(X(.672))}" cy="${F(Y(1.928 - drop))}" rx="${F(k * .036)}" ry="${F(k * (o.blink ? .006 : .029))}" fill="${C("#1c1214")}"/>`;
    if (!o.blink) g += `<circle cx="${F(X(.682))}" cy="${F(Y(1.938 - drop))}" r="${F(k * .009)}" fill="${NIGHT ? "#a8b8e0" : "#ffffff"}"/>`;
    g += line(B([[.63, 1.945], [.668, 1.964], [.712, 1.945]]), "#3a2420", .013);
    [[.69, 1.958, .72, 1.985], [.705, 1.95, .74, 1.966], [.668, 1.964, .685, 1.995]].forEach(([a, b, c, d]) => g += line(B([[a, b], [c, d]]), "#2a1a18", .006));
    // forelock tuft
    g += `<g filter="url(#lpFuzz)">${fleece(B([[.48, 1.98], [.52, 2.09], [.62, 2.1], [.7, 2.02], [.6, 1.99]]), o.coat, 60, .06)}</g>`;
    // halter, pompom tassels at the ear, collar and bell
    if (o.halter) {
      g += line(B([[.815, 1.93], [.825, 1.84], [.82, 1.735]]), o.halter, .034) + line(B([[.82, 1.84], [.69, 1.85], [.555, 1.93], [.52, 2.0]]), o.halter, .028) + line(B([[.555, 1.93], [.52, 1.8], [.45, 1.76]]), o.halter, .026);
      g += line(B([[.815, 1.93], [.825, 1.84], [.82, 1.735]]), "#f4e6c8", .007);
      g += `<circle cx="${F(X(.822))}" cy="${F(Y(1.842 - drop))}" r="${F(k * .022)}" fill="${C("#f2b02c")}"/>`;
      [["#e0407a", .49, 2.04], ["#f2b02c", .52, 1.985], ["#1f9a9c", .475, 1.96]].forEach(([c, x, y], i) => {
        for (let j = 0; j < 7; j++) g += line(B([[x, y], [x - .05 + j * .008 - i * .012, y - .13 - (j % 3) * .015 - i * .02]]), c, .011);
        g += `<circle cx="${F(X(x))}" cy="${F(Y(y - drop))}" r="${F(k * .034)}" fill="${C(c)}"/><circle cx="${F(X(x) + k * .01)}" cy="${F(Y(y - drop) - k * .01)}" r="${F(k * .013)}" fill="${C(mix(c, "#ffffff", .45))}"/>`; });
      g += line(B([[.38, 1.46], [.5, 1.36], [.67, 1.4]]), "#b8242c", .05) + line(B([[.38, 1.46], [.5, 1.36], [.67, 1.4]]), "#f4e6c8", .008);
      for (let i = 0; i < 9; i++) { const t = i / 8, x = .39 + t * .27, y = 1.452 - Math.sin(t * Math.PI) * .09 - .03 * t;
        g += `<circle cx="${F(X(x))}" cy="${F(Y(y - .04 - drop))}" r="${F(k * .019)}" fill="${C(["#f2b02c", "#1f9a9c", "#e0407a"][i % 3])}"/>`; }
      g += path(B([[.535, 1.34], [.575, 1.34], [.605, 1.25], [.505, 1.25]]), "#d8a838") + `<circle cx="${F(X(.555))}" cy="${F(Y(1.245 - drop))}" r="${F(k * .018)}" fill="${C("#5a3a18")}"/>`;
    }
    // breath in the cold air
    if (!NIGHT && o.breath) for (let i = 0; i < 5; i++) g += `<ellipse cx="${F(X(1.07 + i * .065))}" cy="${F(Y(1.84 - drop + i * .018))}" rx="${F(k * (.03 + i * .018))}" ry="${F(k * (.02 + i * .011))}" fill="#ffffff" opacity="${F(.5 - i * .09)}" filter="url(#lpFuzz)"/>`;
    // snow around the feet
    for (let i = 0; i < 46; i++) { const x = -.8 + rr() * 1.65; g += `<ellipse cx="${F(X(x))}" cy="${F(py + (rr() - .3) * k * .045)}" rx="${F(k * (.03 + rr() * .055))}" ry="${F(k * (.008 + rr() * .014))}" fill="${C(rr() < .6 ? "#fbfcff" : "#d4e0f4")}"/>`; }
    return g; };

  const herd = [
    { x: -.55, z: 11.2, o: { seed: 41, coat: "#efe0c4", saddle: "#8a5a3a", face: "#ead8bc", leg: "#d8c2a0", blanket: "#c0303a", halter: "#c8283a", breath: true, warm: .56 } },
    { x: 3.95, z: 14.5, o: { seed: 57, coat: "#a8623a", saddle: "#6a3a26", face: "#c08a62", leg: "#80503a", halter: "#1f8a8c", lie: true, flip: true, warm: .4 } },
    { x: 4.3, z: 25, o: { seed: 73, coat: "#a9a6ac", saddle: "#5c5862", face: "#e4dcd2", leg: "#6e6872", flip: true } } ];
  herd.forEach(a => w.sprite({ x: a.x, z: a.z, y: ground(a.x, a.z), fn: (px, py, k) => llama(px, py, k, a.o) }));

  /* ---------- hay bale, bucket, straw and hoof prints ---------- */
  { const hx = -3.5, hz = 13.5, hy0 = ground(hx, hz);
    w.sprite({ x: hx, z: hz, y: hy0, fn: (px, py, k) => {
      const P = (x, y) => `${F(px + x * k)},${F(py - y * k)}`;
      let g = `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * .78)}" ry="${F(k * .07)}" fill="${NIGHT ? "#02061a" : "#54699c"}" opacity=".3"/>`;
      g += `<path d="M${P(-.6, 0)}L${P(-.62, .46)}L${P(.45, .48)}L${P(.46, 0)}Z" fill="${T("#c09a48")}"/><path d="M${P(.46, 0)}L${P(.45, .48)}L${P(.68, .56)}L${P(.68, .09)}Z" fill="${T("#e4c26a")}"/><path d="M${P(-.62, .46)}L${P(-.38, .56)}L${P(.68, .56)}L${P(.45, .48)}Z" fill="${T("#f4f8ff")}"/>`;
      for (let i = 0; i < 260; i++) { const x = -.62 + rg() * 1.08, y = .02 + rg() * .43; g += `<path d="M${P(x, y)}l${F((rg() - .3) * k * .1)},${F((rg() - .5) * k * .025)}" stroke="${T(["#e8cc7a", "#a07c34", "#d4b058"][i % 3])}" stroke-width="${F(k * .008)}"/>`; }
      [-.3, .18].forEach(x => g += `<path d="M${P(x, 0)}L${P(x - .005, .475)}" stroke="${T("#8a3a28")}" stroke-width="${F(k * .018)}"/>`);
      return g; } }); }
  { let st = "";
    for (let i = 0; i < 240; i++) { const z = 11 + rg() * 5, x = -3.3 + (rg() - .5) * (rg() * 4), p = w.proj([x, ground(x, z) + .02, z]), L = w.px(z) * .13;
      st += `M${F(p[0])},${F(p[1])}l${F((rg() - .5) * L)},${F((rg() - .5) * L * .22)}`; }
    w.sprite({ x: -3, z: 16.2, y: 0, fn: () => `<path d="${st}" stroke="${T("#c8a452")}" stroke-width="1.8" fill="none" stroke-linecap="round"/>` }); }
  // two lines of hoof prints and a few dry stalks poking through
  { let pr = "";
    for (let i = 0; i < 38; i++) { const z = 4.4 + i * .2, x = -2.4 + Math.sin(i * .17) * .5 + i * .055 + (i % 2 ? .14 : -.14), p = w.proj([x, ground(x, z), z]), k = w.px(z);
      pr += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(k * .05)}" ry="${F(k * .012)}" fill="${NIGHT ? "#080f2c" : "#8ea4cc"}" opacity=".65"/>`; }
    for (let c = 0; c < 150; c++) { const z = 4.5 + Math.pow(rg(), 1.4) * 17, x = (rg() * 2 - 1) * z * .68;
      if (Math.abs(x) < 2.2 && z > 8 && z < 12) continue;
      const p = w.proj([x, ground(x, z), z]), k = w.px(z);
      for (let j = 0; j < 7; j++) pr += `<path d="M${F(p[0] + (rg() - .5) * k * .1)},${F(p[1])}q${F((rg() - .5) * k * .08)},${F(-k * .08)} ${F((rg() - .5) * k * .2)},${F(-k * (.07 + rg() * .13))}" stroke="${T(["#b89860", "#8a6e48", "#d4bc84"][j % 3])}" stroke-width="${F(Math.max(.7, k * .008))}" fill="none"/>`; }
    w.sprite({ x: 0, z: 22, y: 0, bias: -.1, fn: () => "" });
    w.sprite({ x: 0, z: 17, y: 0, fn: () => `<g>${pr}</g>` }); }

  /* ---------- lamplight and snow sparkle ---------- */
  if (NIGHT) {
    const pool = (x, z, R, op) => w.sprite({ x, z, y: ground(x, z), fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * R)}" ry="${F(k * R * .11)}" fill="url(#lpGlow)" opacity="${op}"/>` });
    pool(6.4, 27.6, 5, .6); pool(-.6, 11.1, 2.4, .3); pool(-8, 23.5, 3.5, .28); pool(-2, 24.8, 3.5, .28);
    // a second lantern hung on a post by the near llama lights its face and fleece
    const lx = 1.15, lz = 11.8, ly = ground(lx, lz);
    w.sprite({ x: lx, z: lz, y: ly, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py - k * 1.15)}" r="${F(k * 2)}" fill="url(#lpGlow)" opacity=".34" style="mix-blend-mode:screen"/>` });
  }
  { const lx = 1.15, lz = 11.8, ly = ground(lx, lz);
    w.sprite({ x: lx, z: lz - .05, y: ly, fn: (px, py, k) => { const P = (x, y) => `${F(px + x * k)},${F(py - y * k)}`;
      return `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * .2)}" ry="${F(k * .03)}" fill="${NIGHT ? "#02061a" : "#54699c"}" opacity=".3"/><path d="M${P(0, 0)}L${P(0, 1.02)}" stroke="${T("#5a4232")}" stroke-width="${F(k * .075)}"/><path d="M${P(.02, 0)}L${P(.02, 1.02)}" stroke="${T("#a8845e")}" stroke-width="${F(k * .02)}"/>` +
        (NIGHT ? `<circle cx="${F(px)}" cy="${F(py - k * 1.16)}" r="${F(k * .5)}" fill="url(#lpGlow)"/>` : "") +
        `<rect x="${F(px - k * .085)}" y="${F(py - k * 1.27)}" width="${F(k * .17)}" height="${F(k * .23)}" rx="3" fill="${NIGHT ? "#ffe6a8" : "#c4d4e4"}" stroke="${T("#2a2420")}" stroke-width="${F(k * .022)}"/><path d="M${P(0, 1.27)}L${P(0, 1.04)}" stroke="${T("#2a2420")}" stroke-width="${F(k * .012)}"/><path d="M${P(-.13, 1.27)}L${P(0, 1.36)}L${P(.13, 1.27)}Z" fill="${T("#2a2420")}"/><path d="M${P(-.09, 1.3)}Q${P(0, 1.4)} ${P(.09, 1.3)}Q${P(0, 1.345)} ${P(-.09, 1.3)}Z" fill="${T("#f6f9ff")}"/>`; } }); }
  { let sp = "";
    for (let i = 0; i < 340; i++) { const z = 4.2 + Math.pow(rg(), 1.5) * 30, x = (rg() * 2 - 1) * z * .75, p = w.proj([x, ground(x, z), z]);
      if (p[1] < WY + 40 || p[1] > 715) continue;
      sp += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(.5 + rg())}" fill="${NIGHT ? "#d8e4ff" : "#ffffff"}" opacity="${F(.35 + rg() * .5)}"/>`; }
    w.sprite({ x: 0, z: 18, y: 0, fn: () => `<g class="sparkle">${sp}</g>` }); }

  /* ---------------- assemble ---------------- */
  const mist = y => `<g filter="url(#lpSoft)"><rect x="-80" y="${y}" width="${W + 160}" height="22" fill="${HZ}" opacity="${NIGHT ? .3 : .55}"/></g>`;
  s += w.draw({ where: o => o.tag === "h2" }) + mist(372);
  s += w.draw({ where: o => o.tag === "h1" }) + mist(390);
  s += w.draw({ where: o => o.tag === "gnd" });
  // wind drifts (blue lee, bright crest) and the long shadows of the fence posts
  { const rd = rng(seed + 61); let soft = "", crisp = "", sh = "";
    for (let i = 0; i < 90; i++) { const z = 4.6 + Math.pow(rd(), 1.3) * 30, x = (rd() * 2 - 1) * z * .72, p = w.proj([x, ground(x, z), z]), k = w.px(z), L = k * (.6 + rd() * 1.6), t = k * (.025 + rd() * .045);
      soft += `<path d="M${F(p[0] - L)},${F(p[1])}Q${F(p[0] - L * .1)},${F(p[1] - t * 1.4)} ${F(p[0] + L)},${F(p[1] + t * .2)}Q${F(p[0])},${F(p[1] + t * 1.3)} ${F(p[0] - L)},${F(p[1])}Z" fill="${NIGHT ? "#0a1438" : "#9fb4de"}" opacity="${F(.28 + rd() * .3)}"/>`;
      crisp += `<path d="M${F(p[0] - L * .8)},${F(p[1] - t * .35)}Q${F(p[0] - L * .1)},${F(p[1] - t * 1.5)} ${F(p[0] + L * .8)},${F(p[1] - t * .1)}" stroke="${NIGHT ? "#6878ac" : "#ffffff"}" stroke-width="${F(Math.max(1, k * .012))}" fill="none" stroke-linecap="round" opacity=".38"/>`; }
    const post = (x, z) => { const a = w.proj([x, ground(x, z), z]), b = w.proj([x - 2.1, ground(x - 2.1, z + .7), z + .7]), t = w.px(z) * .08;
      sh += `M${F(a[0])},${F(a[1] - t * .3)}L${F(b[0])},${F(b[1])}L${F(a[0])},${F(a[1] + t * .5)}Z`; };
    for (let i = 0; i <= 10; i++) post(-17 + 22.2 * i / 10, 24 + 5 * i / 10);
    for (let i = 0; i <= 6; i++) post(12.6 + i * 2, 31 - i * 1.5);
    post(1.15, 11.8);
    s += `<g filter="url(#lpFuzz)">${soft}</g>${crisp}<path d="${sh}" fill="${NIGHT ? "#060d2c" : "#7690c4"}" opacity=".45"/>`; }
  s += w.draw({ where: o => !o.raster && o.tag !== "gnd" });
  s += `<rect width="${W}" height="${H}" filter="url(#lpPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
