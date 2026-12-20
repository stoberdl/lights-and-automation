/* Stonehenge Solstice Sunset: the winter solstice sun going down behind the great trilithon on Salisbury
   Plain. The camera stands out on the plain looking in through the gap in the sarsen circle (with a worn
   chalk track leading in); the horseshoe of five trilithons stands inside, the low sun sits in the gap
   of the tallest one, and every stone throws a long shadow toward the viewer. A ruined circle: some
   uprights missing, a few lintels in place, two stones fallen. Rolling winter downland, distant downs,
   bare beech copses. Animals, people: none.
   All stones and ground are placed in metres with world3d(); each stone is a rough prism projected
   through w.proj(), shaded by the low sun, with lichen, pits and cracks drawn in face space.
   opts.time === "night": the sun is gone, a bright afterglow glows in the gap, deep blue stones, stars.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2() from
   reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                                         */
function stonehengeSolsticeSunsetArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 5217;
  const r = rng(seed), rs = rng(seed + 5);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 430, EYE = 2.0, FL = 2100;
  const T = c => NIGHT ? mix(mix(c, "#6a74b8", .3), "#141a42", .34) : c;
  const HZ = NIGHT ? "#7a5a8c" : "#f2d4aa", RIM = NIGHT ? "#ff9a60" : "#ffd890", LAMP = "#ffb060", SHADE = NIGHT ? "#1c2250" : "#5a5a82";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const SUNX = 1280, SUNY = NIGHT ? 452 : 402;

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#070c2a"/><stop offset=".45" stop-color="#16225a"/><stop offset=".74" stop-color="#4c4284"/><stop offset=".9" stop-color="#c0627c"/><stop offset="1" stop-color="#ffa060"/>`
    : `<stop offset="0" stop-color="#3a64a6"/><stop offset=".45" stop-color="#7c9fcc"/><stop offset=".78" stop-color="#f0c898"/><stop offset=".93" stop-color="#ffcd88"/><stop offset="1" stop-color="#ffd890"/>`;
  const glowC = NIGHT ? "#ff9a58" : "#ffe4a8";
  let s = `<defs id="shDefs">
    <linearGradient id="shSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="shSun" cx="${SUNX}" cy="${SUNY}" r="1500" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${glowC}" stop-opacity="${NIGHT ? .8 : .95}"/><stop offset=".1" stop-color="${glowC}" stop-opacity=".5"/><stop offset=".4" stop-color="${glowC}" stop-opacity=".14"/><stop offset="1" stop-color="${glowC}" stop-opacity="0"/></radialGradient>
    <radialGradient id="shDisc"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ffe9b0"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient>
    <linearGradient id="shMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".8"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <filter id="shCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="3" seed="14" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="3"/></filter>
    <filter id="shPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="shSoft"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="shWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".006 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="shShadow" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.6"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#shSky)"/>
  <rect width="${W}" height="${H}" fill="url(#shSun)"/>`;
  if (NIGHT) {
    const q = rng(seed + 77);
    s += `<g fill="#fff">`;
    for (let i = 0; i < 520; i++) { const y = Math.pow(q(), 1.35) * 390, x = q() * W, a = (.25 + q() * .75) * (1 - y / 520), R = q() < .06 ? 1.9 : q() < .3 ? 1.2 : .8;
      s += `<circle class="${q() < .3 ? "tw" : ""}" cx="${F(x)}" cy="${F(y)}" r="${R}" opacity="${F(a)}"/>`; }
    s += `</g>`;
  } else {
    s += `<circle cx="${SUNX}" cy="${SUNY}" r="62" fill="url(#shDisc)"/><circle cx="${SUNX}" cy="${SUNY}" r="25" fill="#fffdf0"/>`;
    s += `<g opacity=".11" filter="url(#shSoft)">`;
    for (let k = 0; k < 9; k++) { const a = -2.9 + k * .13, L = 2800;
      s += `<path d="M${SUNX},${SUNY} L${F(SUNX + Math.cos(a - .016) * L)},${F(SUNY + Math.sin(a - .016) * L)} L${F(SUNX + Math.cos(a + .016) * L)},${F(SUNY + Math.sin(a + .016) * L)}Z" fill="#fff0c0"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: long streaks lit gold from below ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#shCloudy)">`;
    for (let k = 0; k < 10; k++) { const t = k / 9, lx = x + (t - .5) * w, ly = y + Math.sin(t * 3 + x) * w * .012, R = w * (.05 + rs() * .04);
      c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .12)}" rx="${F(R * 1.6)}" ry="${F(R * .2)}" fill="${NIGHT ? "#6a4a86" : "#c2a0a6"}" opacity=".7"/>`;
      c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.3)}" ry="${F(R * .15)}" fill="${NIGHT ? "#e08a74" : "#ffe0b0"}" opacity="${NIGHT ? .55 : .85}"/>`; }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? .7 : .85}">` + cloud(760, 330, 620, "drift1") + cloud(1760, 350, 560, "drift2") + cloud(300, 300, 380, "drift3") + cloud(2240, 300, 420, "drift1") + cloud(1280, 365, 380, "drift2") + cloud(520, 200, 360, "drift3") + cloud(2000, 215, 300, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const LV = NIGHT ? [-.5, .3, .6] : [-.88, .17, .4];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LV, tone: T, fog: HZ, fogK: .0006,
    shadow: SHADE, rim: RIM, shade: .5, hi: .1, night: false, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const CX = 0, CZ = 44;   // centre of the monument
  const pathX = z => Math.sin(z * .045) * 1.1 + .15;
  const ground = (x, z) => {
    const far = sm((z - 25) / 120);
    return .5 + .22 * N3(x / 70, z / 70) * sm((z - 12) / 70) + .5 * far * (N2(x / 160, z / 160) + .3)
      + .05 * N2(x / 5, z / 3) * (1 - far) + .04 * N1(x / 1.7, z / 1.2) * (1 - far); };

  const chalk = (x, z) => { const d = Math.abs(x - pathX(z)); return sm(1 - (d - .75) / .5) * sm((z - 2) / 4) * (1 - sm((z - 60) / 10)); };
  const grassCol = (x, y, z) => {
    const n = N3(x / 11, z / 11) * .5 + N2(x / 2.6, z / 1.6) * .3 + N1(x / .9, z / .5) * .18;
    let c = mix(mix("#8d8a4c", "#a8a05c", sm(n + .5)), "#6b7a44", sm(-n * 1.6 + .25) * .8);
    c = mix(c, "#b89868", sm(N2(x / 30, z / 30) * 2) * .35);
    return mix(c, mix("#e6dcc4", "#cfc3a8", sm(N1(x * 2, z * 3) + .4)), chalk(x, z) * .95); };
  w.terrain({ x0: z => -z * .98 - 2, x1: z => z * .98 + 2, z0: 1.8, z1: 160, nx: 150, nz: 120, shade: .3, h: ground, col: grassCol });
  w.terrain({ x0: z => -z * .98 - 2, x1: z => z * .98 + 2, z0: 160, z1: 3200, nx: 120, nz: 110, shade: .3, h: ground, col: grassCol });

  const put = (fn, x, z, hm, bias) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, bias: bias || 0, fn: (px, py, k, fog) => fn(px, py, hm * k, fog, rr) }); };

  /* ---------- grass tufts: blades leaning with the wind ---------- */
  const tuft = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)); let g = "";
    const n = 5 + Math.floor(rr() * 5), cols = ["#6e7a3e", "#9a9450", "#b4a868", "#7c8248", "#c0aa70"];
    for (let i = 0; i < n; i++) { const dx = (rr() - .5) * hp * .9, L = hp * (.45 + rr() * .6), lean = (rr() - .3) * hp * .5;
      g += `<path d="M${F(px + dx)},${F(py)} q${F(lean * .3)},${F(-L * .6)} ${F(lean)},${F(-L)}" stroke="${C(cols[Math.floor(rr() * 5)])}" stroke-width="${F(Math.max(.8, hp * .06))}" fill="none" stroke-linecap="round"/>`; }
    return g; };
  for (let i = 0; i < 620; i++) { const z = 4 + Math.pow(r(), 1.7) * 120, x = (r() * 2 - 1) * z * .8;
    if (chalk(x, z) > .3) continue;
    put(tuft, x, z, .22 + r() * .3, -3); }

  /* ---------- the stones ---------- */
  const SUNV = (() => { const l = Math.hypot(LV[0], LV[1], LV[2]); return [LV[0] / l, LV[1] / l, LV[2] / l]; })();
  const STONE = NIGHT ? "#6e7084" : "#948a7c";
  const rot = (lx, lz, a) => [lx * Math.cos(a) + lz * Math.sin(a), -lx * Math.sin(a) + lz * Math.cos(a)];
  // a rough sarsen: a tapering prism with an uneven top, weathered faces, lichen
  const stoneFns = [];
  const prism = (o, ord) => {
    const a = (o.yaw || 0) * Math.PI / 180, sr = rng((o.sd || 1) * 977 + 13), y0 = o.y0 ?? ground(o.x, o.z) - .25;
    const hw = o.w / 2, hd = o.d / 2, tp = o.taper ?? .06, ht = o.h;
    const loc = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
    const topJ = loc.map(() => (sr() - .5) * ht * .05), tl = .5 + sr() * .3;
    const wp = (lx, lz, y) => { const q = rot(lx, lz, a); return [o.x + q[0], y, o.z + q[1]]; };
    const B = loc.map(c => wp(c[0], c[1], y0));
    const Tp = loc.map((c, i) => wp(c[0] * (1 - tp), c[1] * (1 - tp), y0 + ht + topJ[i] - (o.lean && i === 1 ? ht * .05 : 0)));
    const fn = (px, py, k, fog) => {
      const C = c => T(mix(c, HZ, fog));
      const faces = [];
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4, a0 = loc[i], b0 = loc[j], mx = (a0[0] + b0[0]) / 2, mz = (a0[1] + b0[1]) / 2;
        const nl = rot(mx, mz, a), nn = Math.hypot(nl[0], nl[1]) || 1, n = [nl[0] / nn, 0, nl[1] / nn];
        const cc = [(B[i][0] + B[j][0]) / 2, y0 + ht / 2, (B[i][2] + B[j][2]) / 2];
        const vis = n[0] * (0 - cc[0]) + n[2] * (0 - cc[2]);
        if (vis <= 0) continue;
        faces.push({ i, j, n, depth: cc[2], vis });
      }
      let g = "";
      faces.sort((p, q) => q.depth - p.depth);
      faces.forEach(f => {
        const pb0 = w.proj(B[f.i]), pb1 = w.proj(B[f.j]), pt0 = w.proj(Tp[f.i]), pt1 = w.proj(Tp[f.j]);
        const lam = Math.max(0, f.n[0] * SUNV[0] + f.n[2] * SUNV[2]);
        let col;
        if (NIGHT) col = mix(mix(STONE, "#3a4478", .55), "#c8764c", lam * .3);
        else col = mix(mix(STONE, "#4a4a68", .5 * (1 - lam)), "#f2b878", Math.min(.8, lam * 1.15));
        col = C(col);
        // outline with a wobbling top edge
        const m = 5, top = [];
        for (let t = 0; t <= m; t++) { const u = t / m, j = (t === 0 || t === m) ? 0 : (sr() - .5) * ht * .06 * k * (o.rough ?? 1);
          top.push([pt0[0] + (pt1[0] - pt0[0]) * u, pt0[1] + (pt1[1] - pt0[1]) * u - j]); }
        const d = `M${F(pb0[0])},${F(pb0[1])} L${F(pb1[0])},${F(pb1[1])} ` + top.slice().reverse().map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + "Z";
        g += `<path d="${d}" fill="${col}"/>`;
        // bedding lines, pits, lichen in face space
        const at = (u, v) => [pb0[0] + (pb1[0] - pb0[0]) * u + (pt0[0] + (pt1[0] - pt0[0]) * u - pb0[0] - (pb1[0] - pb0[0]) * u) * v,
          pb0[1] + (pb1[1] - pb0[1]) * u + (pt0[1] + (pt1[1] - pt0[1]) * u - pb0[1] - (pb1[1] - pb0[1]) * u) * v];
        const area = Math.abs(pb1[0] - pb0[0]) * Math.abs(pb0[1] - pt0[1]);
        const nd = Math.min(46, Math.floor(area / 420));
        for (let q = 0; q < nd; q++) { const u = .06 + sr() * .88, v = .06 + sr() * .86, p = at(u, v), kind = sr();
          if (kind < .38) g += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(k * (.05 + sr() * .16))}" ry="${F(k * (.03 + sr() * .07))}" fill="${C(mix("#b4ac68", "#9aa268", sr()))}" opacity="${F(.35 + sr() * .35)}"/>`;
          else if (kind < .66) g += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(k * (.03 + sr() * .08))}" ry="${F(k * (.02 + sr() * .05))}" fill="${C("#3a3434")}" opacity="${F(.3 + sr() * .3)}"/>`;
          else if (kind < .84) g += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(k * (.06 + sr() * .2))}" ry="${F(k * (.02 + sr() * .03))}" fill="${C(mix(col, "#e8d8b8", .5))}" opacity=".35"/>`;
          else { const p2 = at(u + (sr() - .5) * .1, Math.max(.02, v - .1 - sr() * .2)); g += `<path d="M${F(p[0])},${F(p[1])} L${F(p2[0])},${F(p2[1])}" stroke="${C("#2e2a2c")}" stroke-width="${F(Math.max(.7, k * .03))}" opacity=".45" fill="none"/>`; } }
        // vertical weathering streaks
        for (let q = 0; q < 3; q++) { const u = .12 + sr() * .76, p = at(u, .92), p2 = at(u + (sr() - .5) * .06, .1 + sr() * .3);
          g += `<path d="M${F(p[0])},${F(p[1])} L${F(p2[0])},${F(p2[1])}" stroke="${C(mix(col, "#2a2630", .5))}" stroke-width="${F(Math.max(.8, k * .07))}" opacity=".18" fill="none"/>`; }
        // sun-side edge: a thin gold rim on the lit vertical edge
        if (lam > .45) g += `<path d="M${F(pb0[0])},${F(pb0[1])} L${F(pt0[0])},${F(pt0[1])}" stroke="${C(NIGHT ? "#e08a58" : "#ffe0a0")}" stroke-width="${F(Math.max(1.2, k * .07))}" opacity=".8" fill="none"/>`;
      });
      // top face: lit by the low sun
      const tt = Tp.map(p => w.proj(p));
      if (EYE > y0 + ht) g += `<path d="M${tt.map(p => F(p[0]) + "," + F(p[1])).join(" L")}Z" fill="${C(mix(STONE, NIGHT ? "#c8764c" : "#ffe4b0", NIGHT ? .25 : .6))}"/>`;
      else { const hi = tt.map(p => p).sort((p, q) => p[1] - q[1]).slice(0, 2);
        g += `<path d="M${F(hi[0][0])},${F(hi[0][1])} L${F(hi[1][0])},${F(hi[1][1])}" stroke="${C(NIGHT ? "#d88a60" : "#ffe8b8")}" stroke-width="${F(Math.max(1.4, k * .09))}" stroke-linecap="round" opacity=".85" fill="none"/>`; }
      // contact line at the base
      const b0 = w.proj(B[0]), b1 = w.proj(B[1]), b2 = w.proj(B[2]), b3 = w.proj(B[3]);
      const bx = (b0[0] + b1[0] + b2[0] + b3[0]) / 4, by = Math.max(b0[1], b1[1], b2[1], b3[1]);
      g += `<ellipse cx="${F(bx)}" cy="${F(by)}" rx="${F(Math.hypot(b1[0] - b0[0], b2[0] - b1[0]) * .6 + k * .2)}" ry="${F(k * .1)}" fill="${C("#4a4630")}" opacity=".45"/>`;
      return g; };
    w.sprite({ x: o.x, z: o.z, y: y0, bias: ord || 0, fn });
  };

  // ground shadow of a prism (and its lintel) thrown toward the viewer by the low sun
  const SD = (() => { const hx = -SUNV[0], hz = -SUNV[2], l = Math.hypot(hx, hz); return [hx / l, hz / l]; })();
  const SLEN = NIGHT ? 0 : 2.6;
  let shadowSvg = "";
  const hull = pts => { const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    P.forEach(p => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    P.slice().reverse().forEach(p => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
    return lo.slice(0, -1).concat(up.slice(0, -1)); };
  const castShadow = (x, z, wd, dp, yaw, hLo, hHi) => {
    if (NIGHT) return;
    const a = yaw * Math.PI / 180, pts = [];
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(c => { const q = rot(c[0] * wd / 2, c[1] * dp / 2, a);
      [hLo, hHi].forEach(h => pts.push([x + q[0] + SD[0] * h * SLEN, z + q[1] + SD[1] * h * SLEN])); });
    const H2 = hull(pts), y = ground(x, z);
    const P = H2.map(p => { const yy = ground(p[0], p[1]); return w.proj([p[0], yy + .02, Math.max(2.2, p[1])]); });
    shadowSvg += `<path d="M${P.map(p => F(p[0]) + "," + F(p[1])).join(" L")}Z" fill="${SHADE}" opacity=".5"/>`; };

  const upright = (x, z, ww, dd, hh, yaw, sd, extra) => { prism(Object.assign({ x, z, w: ww, d: dd, h: hh, yaw, sd }, extra || {})); castShadow(x, z, ww, dd, yaw, 0, hh); };
  const lintel = (x, z, len, dd, y, th, yaw, sd) => { prism({ x, z, y0: y, w: len, d: dd, h: th, yaw, sd, taper: .02, rough: .6 }, -.4); castShadow(x, z, len, dd, yaw, y, y + th); };

  /* the outer circle: uprights every 12 degrees, a ruin */
  const RC = 14.2, missing = new Set([0, 1, 29, 5, 14, 17, 23, 24]), fallen = new Set([8, 20]);
  const circ = [];
  for (let i = 0; i < 30; i++) {
    const ang = i * 12 * Math.PI / 180, x = CX + RC * Math.sin(ang), z = CZ - RC * Math.cos(ang);   // i = 0 at the near (entrance) side
    // the entrance gap: keep the line from the camera to the great trilithon clear, and clear the far side's centre too
    if (missing.has(i)) continue;
    circ.push({ i, x, z, ang });
    const yaw = i * 12, rr = rng(i * 31 + 7), hh = 4.0 + rr() * .35, ww = 2.0 + rr() * .45, dd = .95 + rr() * .25;
    if (fallen.has(i)) {
      prism({ x: x + 1.3, z: z + .5, y0: ground(x, z) - .3, w: 3.9, d: 1.5, h: 1.0, yaw: yaw + 70 + rr() * 20, sd: i + 400, taper: .08, rough: 2 }); castShadow(x + 1.3, z + .5, 3.9, 1.5, yaw + 80, 0, 1.0);
      continue; }
    // two stones lean a little, one is broken short
    const hx = i === 18 ? 2.4 : i === 11 ? 3.0 : hh;
    upright(x, z, ww, dd, hx, yaw, i + 50, { lean: i === 9 });
  }
  const have = i => circ.find(c => c.i === i);
  // lintels still sitting across neighbouring pairs (only where both uprights stand and are full height)
  for (let i = 2; i < 29; i++) { const a0 = have(i), a1 = have(i + 1);
    if (!a0 || !a1 || [8, 20, 18, 11].includes(i) || [8, 20, 18, 11].includes(i + 1)) continue;
    if (![2, 3, 12, 13, 15, 19, 21, 26, 27].includes(i)) continue;
    const mx = (a0.x + a1.x) / 2, mz = (a0.z + a1.z) / 2, yaw = (i + .5) * 12;
    lintel(mx, mz, 3.3, 1.0, ground(mx, mz) + 3.65, .8, yaw, i + 900); }

  /* the horseshoe of five trilithons, open toward the entrance */
  const RT = 7.4, tri = [[0, 7.3, 1.0], [52, 6.6, .95], [-52, 6.6, .95], [104, 6.0, .9], [-104, 6.0, .9]];
  tri.forEach(([ad, hh, sz], n) => {
    const a = ad * Math.PI / 180, tx = CX + RT * Math.sin(a), tz = CZ + RT * Math.cos(a), yaw = ad;
    const gap = n === 0 ? 1.55 : 1.0, up = [-1, 1].map(sg => { const q = rot(sg * (gap / 2 + .9), 0, a); return [tx + q[0], tz + q[1]]; });
    up.forEach((p, i) => upright(p[0], p[1], 1.8, 1.1, hh * (n === 4 && i === 1 ? .78 : 1), yaw, n * 10 + i + 100, { taper: .1 }));
    if (!(n === 4 || n === 2 && 0)) lintel(tx, tz, gap + 2.7, 1.15, ground(tx, tz) + hh - .25, .95, yaw, n + 700);
  });
  // a couple of low inner stones and the old altar slab
  prism({ x: CX - 1.3, z: CZ + 1.6, y0: ground(0, 44) - .2, w: 1.0, d: 3.6, h: .45, yaw: 82, sd: 311, taper: .1, rough: 2 }); castShadow(-1.3, CZ + 1.6, 1.0, 3.6, 82, 0, .45);
  prism({ x: CX + 3.6, z: CZ - 5.1, y0: ground(3.6, 39) - .3, w: .9, d: .7, h: 1.4, yaw: 20, sd: 312, taper: .15, rough: 2 }); castShadow(3.6, CZ - 5.1, .9, .7, 20, 0, 1.4);

  /* ---------- distant stone-less detail: bare copses and a barrow on the downs ---------- */
  const copse = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)); let g = "";
    const n = 11 + Math.floor(rr() * 6);
    for (let i = 0; i < n; i++) { const dx = (i - n / 2) * hp * .34 + (rr() - .5) * hp * .2, th = hp * (.6 + rr() * .5), lean = (rr() - .5) * hp * .15;
      g += `<path d="M${F(px + dx)},${F(py)} l${F(lean)},${F(-th)}" stroke="${C("#5a4a42")}" stroke-width="${F(Math.max(.9, hp * .055))}" stroke-linecap="round" fill="none"/>`;
      for (let b = 0; b < 5; b++) { const t = .45 + b * .13, bx = px + dx + lean * t, by = py - th * t, L = hp * (.25 + rr() * .3), s2 = rr() < .5 ? -1 : 1;
        g += `<path d="M${F(bx)},${F(by)} l${F(s2 * L)},${F(-L * .8)}" stroke="${C("#6a5648")}" stroke-width="${F(Math.max(.6, hp * .03))}" stroke-linecap="round" fill="none"/>`;
        if (rr() < .55) g += `<ellipse cx="${F(bx + s2 * L)}" cy="${F(by - L * .8)}" rx="${F(hp * .09)}" ry="${F(hp * .07)}" fill="${C(rr() < .5 ? "#b4783c" : "#9a6430")}" opacity=".85"/>`; } }
    return g; };
  put(copse, -170, 420, 22, -2); put(copse, 300, 560, 26, -2); put(copse, -330, 650, 24, -2);

  /* ---------------- assemble ---------------- */
  const swell = (q, base, amp, body, lit) => { const rP = rng(7100 + q * 91), P = [];
    for (let x = -100; x <= W + 300; x += 230 + rP() * 200) P.push([x, base - amp * (.2 + rP() * .8)]);
    let d = `M-100,${WY + 10} L${F(P[0][0])},${F(P[0][1])}`;
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], m = (b[0] - a[0]) / 2; d += ` C${F(a[0] + m)},${F(a[1])} ${F(b[0] - m)},${F(b[1])} ${F(b[0])},${F(b[1])}`; }
    let g = `<path d="${d} L${W + 400},${WY + 10}Z" fill="${T(body)}"/>`;
    for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], L = (b[0] - a[0]) * (.5 + rP() * .4);
      g += `<path d="M${F(a[0] - L * .5)},${F(a[1] + amp * .36)} Q${F(a[0])},${F(a[1] - 2)} ${F(a[0] + L * .5)},${F(a[1] + amp * .32)} Q${F(a[0])},${F(a[1] + amp * .12)} ${F(a[0] - L * .5)},${F(a[1] + amp * .36)}Z" fill="${T(lit)}" opacity=".7"/>`; }
    return g; };
  const mist = (y0, y1, op) => `<g filter="url(#shWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#shMist)" opacity="${op}"/></g>`;
  s += swell(0, WY - 8, 34, "#a8a4b0", "#d8c0a8");
  s += mist(380, WY + 6, .5);
  s += swell(1, WY + 1, 18, "#9a9a7c", "#c8b888");
  s += mist(405, WY + 8, .4);
  s += `<rect y="${WY}" width="${W}" height="${H - WY}" fill="${T("#8c8a50")}"/>`;
  s += w.draw({ where: o => !o.sprite });
  s += `<g filter="url(#shShadow)">${shadowSvg}</g>`;
  s += w.draw({ where: o => !!o.sprite });
  // the glowing gap: afterglow pours through at night
  if (NIGHT) s += `<defs><linearGradient id="shDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0c1034" stop-opacity="0"/><stop offset="1" stop-color="#0c1034" stop-opacity=".3"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#shDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#shPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
