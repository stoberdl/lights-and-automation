/* Brownstone corner bakery, a wet late-autumn street. Two rows of Brooklyn
   brownstones meet in a V at a corner bakery with a chamfered shopfront, a striped
   awning, pies in the window and a little copper dome. High stoops with iron rails,
   pumpkins and mums on the steps, parked cars and a yellow cab, ginkgos at their
   brightest gold, their fan leaves stuck to the wet pavement. Far roofs with water
   tanks, a church spire and an old bank clock tower fade into the damp air.
   The pavement is wet, so the street mirrors the buildings; no rain is drawn (the
   page's weather layer owns that).
   Day: bright overcast from the left, soft shadows, gold against grey-brown.
   opts.time === "night": moonless and overcast, a city glow on the cloud, the bakery
   and the windows lit, lamps on, long warm streaks on the road.
   Built with world3d() (reference/scene-helpers.js). Standing on the brick plaza
   in front of the corner, eye 1.7 m.
   Needs rng(), mix(), world3d(). opts.part = "sky" | "clouds" | "land".         */
function brownstoneCornerBakeryArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 1104;
  const r = rng(seed), rs = rng(seed + 3), rg = rng(seed + 11), rb = rng(seed + 23), rl = rng(seed + 37), rc = rng(seed + 51);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 424, EYE = 1.7, FL = 1900;
  const T = c => NIGHT ? mix(mix(c, "#6a6c88", .42), "#0a0c24", .6) : c;
  const HZ = NIGHT ? "#2e2c48" : "#c6c4c4", RIM = NIGHT ? "#a0a4c8" : "#f6eedc", SHADE = NIGHT ? "#04050e" : "#2c2a38", LAMP = "#ffc46a";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const cl = v => Math.max(0, Math.min(.999, v));
  const blobP = (cx, cy, rx, ry, n, rr) => { const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rr() * .3, k = .8 + rr() * .35; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    let d = `M${F(pts[0][0])},${F(pts[0][1])}`;
    for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = mx - cx, dy = my - cy, L = Math.hypot(dx, dy) || 1, b = .4 * Math.hypot(x1 - x0, y1 - y0);
      d += ` Q${F(mx + dx / L * b)},${F(my + dy / L * b)} ${F(x1)},${F(y1)}`; }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#0c0e22"/><stop offset=".5" stop-color="#1c1c38"/><stop offset=".82" stop-color="#3a3048"/><stop offset="1" stop-color="#6a4a50"/>`
    : `<stop offset="0" stop-color="#7c889c"/><stop offset=".45" stop-color="#a4acb8"/><stop offset=".8" stop-color="#cfcfcd"/><stop offset="1" stop-color="#ebdfc8"/>`;
  const light = NIGHT
    ? `<stop offset="0" stop-color="#e08a5a" stop-opacity=".32"/><stop offset=".5" stop-color="#8a5a6a" stop-opacity=".12"/><stop offset="1" stop-color="#8a5a6a" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff2d4" stop-opacity=".62"/><stop offset=".4" stop-color="#ffe8c0" stop-opacity=".2"/><stop offset="1" stop-color="#ffe8c0" stop-opacity="0"/>`;
  let s = `<defs id="bbdefs">
    <linearGradient id="bbSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="bbLight" cx="${NIGHT ? 1280 : 240}" cy="${WY}" r="${NIGHT ? 1500 : 1700}" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="bbHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".7" stop-color="${HZ}" stop-opacity=".8"/><stop offset="1" stop-color="${HZ}" stop-opacity="0"/></linearGradient>
    <linearGradient id="bbWetFade" x1="0" y1="${WY}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="${NIGHT ? .5 : .36}"/><stop offset=".2" stop-color="#fff" stop-opacity="${NIGHT ? .34 : .2}"/><stop offset="1" stop-color="#fff" stop-opacity="${NIGHT ? .2 : .08}"/></linearGradient>
    <linearGradient id="bbWetSky" x1="0" y1="${WY}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${NIGHT ? "#6a4a50" : "#e6e0d2"}" stop-opacity=".46"/><stop offset=".4" stop-color="${NIGHT ? "#2a2640" : "#b4b8c2"}" stop-opacity=".2"/><stop offset="1" stop-color="${NIGHT ? "#141428" : "#8a92a4"}" stop-opacity=".08"/></linearGradient>
    <radialGradient id="bbGlow"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".95"/><stop offset=".3" stop-color="${LAMP}" stop-opacity=".38"/><stop offset="1" stop-color="${LAMP}" stop-opacity="0"/></radialGradient>
    <radialGradient id="bbWarm"><stop offset="0" stop-color="#ffbe6a" stop-opacity=".6"/><stop offset=".5" stop-color="#ff9e48" stop-opacity=".18"/><stop offset="1" stop-color="#ff9e48" stop-opacity="0"/></radialGradient>
    <filter id="bbLeafy" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="29" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="bbCloudy" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".009 .03" numOctaves="3" seed="47" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="44" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="bbRipple" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".03 .2" numOctaves="2" seed="17" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1 5"/></filter>
    <filter id="bbPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="19"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .35  0 0 0 .6 0"/></filter>
    <filter id="bbSoft"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="bbPuddle" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="6 1.6"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bbSky)"/><rect width="${W}" height="${H}" fill="url(#bbLight)"/>`;
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: a soft stratus deck, brightest low on the left ---------------- */
  const roll = (x, y, w0, cls) => {
    let c = `<g class="${cls}"><g filter="url(#bbCloudy)">`;
    const n = 7 + Math.floor(rs() * 4), lobes = [];
    for (let k = 0; k < n; k++) { const t = k / (n - 1), R = w0 * (.05 + rs() * .05) * (1 - Math.abs(t - .5) * .8); lobes.push([x + (t - .5) * w0, y - R * (.2 + rs() * .4), R]); }
    const dim = cl(x / W);
    if (NIGHT) {
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 2.2)}" ry="${F(R * .6)}" fill="#26223c"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly + R * .32)}" rx="${F(R * 1.5)}" ry="${F(R * .2)}" fill="#5a4258" opacity=".7"/>`);
    } else {
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly + R * .1)}" rx="${F(R * 2.2)}" ry="${F(R * .62)}" fill="${mix("#8e93a2", "#7e8494", dim)}"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .2)}" cy="${F(ly - R * .14)}" rx="${F(R * 1.7)}" ry="${F(R * .4)}" fill="${mix("#d8d4cc", "#b4b6be", dim)}" opacity=".85"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .4)}" cy="${F(ly - R * .3)}" rx="${F(R)}" ry="${F(R * .16)}" fill="#efe8da" opacity="${F(.65 - dim * .4)}"/>`);
    }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? .8 : .86}">` + roll(380, 230, 760, "drift2") + roll(1120, 120, 640, "drift3") + roll(1840, 210, 780, "drift2") + roll(2360, 110, 520, "drift3") + roll(120, 90, 480, "drift3") + roll(1500, 310, 560, "drift2") + roll(700, 330, 520, "drift3") + `</g>`;
  if (!NIGHT) { s += `<g class="birds" fill="none" stroke="#3a3840" stroke-width="1.7" stroke-linecap="round" opacity=".62">`;   // pigeons wheeling off the roofs
    for (let i = 0; i < 9; i++) { const x = 1395 + rs() * 92, y = 118 + rs() * 54, k = .6 + rs() * .5; s += `<path d="M${F(x - 7 * k)},${F(y - 1)} q${F(3.5 * k)},${F(-4 * k)} ${F(7 * k)},${F(1.2)} q${F(3.5 * k)},${F(-4 * k)} ${F(7 * k)},${F(-1.2)}"/>`; }
    s += `</g>`; }
  const cloudPart = s; s = DEFS;

  /* ================= the world =================
     The block is a wedge pointing at the viewer. CL..CR is the chamfered shopfront;
     the two rows leave its ends along dirL and dirR. nL, nC, nR point out to the street. */
  const w = world3d({ h: EYE, hy: WY, f: FL, light: NIGHT ? [.1, .7, -.6] : [-.56, .62, -.55], tone: T, fog: HZ, fogK: NIGHT ? .0032 : .0027, shadow: SHADE, rim: RIM, shade: .36, hi: .12, night: NIGHT, lamp: LAMP });
  const sx = (x, z) => 1280 + FL * x / z, sy = (y, z) => WY + FL * (EYE - y) / z;
  const pr = (x, z, y = 0) => w.proj([x, y, z]);
  const gC = (c, z) => T(mix(c, HZ, w.fogAt(z)));
  const capY = px => 236 - 170 * sm((px - 880) / 150) * sm((1440 - px) / 90);   // keep roofs out of the text corners
  const room = (x, z) => (sy(0, z) - capY(sx(x, z))) * z / FL;
  const CL = [-6.5, 86], CR = [2.7, 89], YL = -48, YR = 52, BS = 8, rad = Math.PI / 180;
  const dirL = [-Math.cos(YL * rad), -Math.sin(YL * rad)], dirR = [Math.cos(YR * rad), Math.sin(YR * rad)];
  const nL = [Math.sin(YL * rad), -Math.cos(YL * rad)], nR = [Math.sin(YR * rad), -Math.cos(YR * rad)];
  const chU = [(CR[0] - CL[0]) / Math.hypot(CR[0] - CL[0], CR[1] - CL[1]), (CR[1] - CL[1]) / Math.hypot(CR[0] - CL[0], CR[1] - CL[1])], nC = [chU[1], -chU[0]];
  const FAR = 300, add = (p, u, k) => [p[0] + u[0] * k, p[1] + u[1] * k];
  const lf = add(CL, dirL, FAR), rf = add(CR, dirR, FAR);
  const pathW = pts => "M" + pts.map(p => { const q = pr(p[0], p[1]); return F(q[0]) + "," + F(q[1]); }).join("L") + "Z";
  const offset = k => [add(lf, nL, k), add(CL, nL, k), add(CL, nC, k), add(CR, nC, k), add(CR, nR, k), add(rf, nR, k)];

  /* ---------- the ground: road, wedge sidewalk, brick plaza (all y = 0) ---------- */
  let G = "";
  { const zs = Array.from({ length: 44 }, (_, i) => 6 * Math.pow(1200 / 6, i / 43));
    for (let i = zs.length - 1; i > 0; i--) { const z0 = zs[i - 1], z1 = zs[i]; G += `<rect x="0" y="${F(sy(0, z1) - .5)}" width="${W}" height="${F(sy(0, z0) - sy(0, z1) + 1)}" fill="${gC("#46464c", (z0 + z1) / 2)}"/>`; } }
  const walkPoly = [...offset(7), rf, CR, CL, lf], plazaPoly = [...offset(19), [rf[0] + 60, 5], [lf[0] - 60, 5]];
  G += `<clipPath id="bbPlaza"><path d="${pathW(plazaPoly)}"/></clipPath><clipPath id="bbWalk"><path d="${pathW(walkPoly)}"/></clipPath>`;
  // tar seams and patches on the asphalt
  for (let i = 0; i < 280; i++) { const z = 42 + Math.pow(rg(), 1.5) * 170, x = (rg() - .5) * 2.4 * z, p = pr(x, z), k = FL / z, rx = (.2 + rg() * .9) * k;
    if (p[0] < -30 || p[0] > W + 30) continue; G += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(rx)}" ry="${F(Math.max(.4, rx * EYE / z * 1.4))}" fill="${gC(rg() < .5 ? "#34343a" : "#5c5c62", z)}" opacity="${F(.3 + rg() * .4)}"/>`; }
  // crosswalk from the plaza to the bakery door
  for (let k = 0; k < 8; k++) { const o = 7.6 + k * 1.42, a = add(add(CL, nC, o), chU, 2.2), b = add(add(CL, nC, o), chU, 7.5), a2 = add(a, nC, .7), b2 = add(b, nC, .7);
    G += `<path d="${pathW([a, b, b2, a2])}" fill="${gC("#d8d4cc", a[1])}" opacity=".78"/>`; }
  // the wedge sidewalk: bluestone slabs with joints
  G += `<path d="${pathW(walkPoly)}" fill="${gC("#8e8b86", 110)}"/><g clip-path="url(#bbWalk)">`;
  [[CL, dirL, nL], [CR, dirR, nR]].forEach(([o, d, n]) => {
    for (let a = 0; a < 180; a += 1.7) { const p0 = add(add(o, d, a), n, 3), p1 = add(add(o, d, a), n, 7), z = p0[1], q0 = pr(p0[0], p0[1]), q1 = pr(p1[0], p1[1]);
      G += `<path d="M${F(q0[0])},${F(q0[1])}L${F(q1[0])},${F(q1[1])}" stroke="${gC("#66635e", z)}" stroke-width=".8" opacity=".6"/>`;
      if (rg() < .4) { const pm = add(add(o, d, a + .85), n, 3 + rg() * 3.8), qm = pr(pm[0], pm[1]), k = FL / z; G += `<ellipse cx="${F(qm[0])}" cy="${F(qm[1])}" rx="${F(.75 * k)}" ry="${F(Math.max(.5, .75 * k * EYE / z))}" fill="${gC(rg() < .5 ? "#a8a59e" : "#76736e", z)}" opacity=".5"/>`; } } });
  G += `</g>`;
  // curb lines
  [[offset(7), "#b4b0a6", .3], [offset(19), "#a8a49a", .34]].forEach(([pts, c, wd]) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], A = pr(a[0], a[1]), B = pr(b[0], b[1]), z = Math.min(a[1], b[1]);
    G += `<path d="M${F(A[0])},${F(A[1])}L${F(B[0])},${F(B[1])}" stroke="${gC(c, z)}" stroke-width="${F(Math.max(1.2, wd * FL / z * .5))}" stroke-linecap="round"/>`; } });
  // the plaza: herringbone-ish brick courses seen at a low angle, a darker bond every few rows
  G += `<path d="${pathW(plazaPoly)}" fill="${gC("#7c5c50", 50)}"/><g clip-path="url(#bbPlaza)">`;
  for (let i = 0; i < 110; i++) { const z = 10 + Math.pow(i / 110, 1.5) * 90, y = sy(0, z); G += `<rect x="0" y="${F(y)}" width="${W}" height="${F(Math.max(.6, FL * EYE / (z * z) * .1))}" fill="${gC("#4a3830", z)}" opacity=".28"/>`; }
  for (let i = 0; i < 3600; i++) { const z = 10 + Math.pow(rg(), .8) * 90, x = (rg() - .5) * 2.5 * z, p = pr(x, z), k = FL / z, rx = .13 * k * (.8 + rg() * .8); if (p[0] < -10 || p[0] > W + 10) continue;
    G += `<rect x="${F(p[0] - rx)}" y="${F(p[1])}" width="${F(rx * 2)}" height="${F(Math.max(.7, .1 * k * EYE / z))}" fill="${gC(["#94685a", "#6a483c", "#a07a68", "#84584a", "#5e4a44"][Math.floor(rg() * 5)], z)}" opacity=".7"/>`; }
  G += `</g>`;
  const GroundBase = G; G = "";
  // fallen ginkgo leaves, drawn over the mirror layer: stuck to the curbs and the walk, thinning across the road and plaza
  const LEAF = ["#e8b820", "#f2c834", "#f8d850", "#dca418", "#c88c14", "#fae27a"];
  const leaf = (x, z) => { if (z < 8) return ""; const p = pr(x, z), k = FL / z; if (p[0] < -10 || p[0] > W + 10) return "";
    const rx = Math.max(.7, (.035 + rl() * .03) * k), c = gC(LEAF[Math.floor(rl() * LEAF.length)], z), ang = (rl() - .5) * 90;
    if (rx > 2.4) { const ry = rx * (.3 + rl() * .2);   // a ginkgo fan: a notched wedge with a stem, flattened by the low view
      return `<g transform="translate(${F(p[0])} ${F(p[1])}) rotate(${F(ang * .5)}) scale(1 ${F(ry / rx)})"><path d="M0,${F(rx * .7)} Q${F(-rx * .3)},${F(rx * .1)} ${F(-rx)},${F(-rx * .35)} Q${F(-rx * .5)},${F(-rx * .85)} ${F(-rx * .06)},${F(-rx * .62)} L0,${F(-rx * .2)} L${F(rx * .06)},${F(-rx * .62)} Q${F(rx * .5)},${F(-rx * .85)} ${F(rx)},${F(-rx * .35)} Q${F(rx * .3)},${F(rx * .1)} 0,${F(rx * .7)}Z" fill="${c}"/></g>`; }
    return `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(rx)}" ry="${F(Math.max(.45, rx * (.22 + rl() * .2)))}" fill="${c}" transform="rotate(${F(ang * .5)} ${F(p[0])} ${F(p[1])})" opacity=".92"/>`; };
  for (let i = 0; i < 4200; i++) { const q = rl(), side = rl() < .5, o = side ? CL : CR, d = side ? dirL : dirR, n = side ? nL : nR, a = Math.pow(rl(), 1.2) * 170;
    const off = q < .5 ? 3 + rl() * 4 : q < .72 ? 7 + Math.pow(rl(), 2.2) * 2.4 : q < .84 ? 18.4 + rl() * 1.4 : 7 + rl() * 12; const p = add(add(o, d, a), n, off); G += leaf(p[0], p[1]); }
  for (let i = 0; i < 1100; i++) { const z = 12 + Math.pow(rl(), 1.2) * 55, x = (rl() - .5) * 2.3 * z; G += leaf(x, z); }
  // a soft contact shadow along the feet of both rows and the shopfront
  [[lf, CL], [CL, CR], [CR, rf]].forEach(([a, b]) => { const A = pr(a[0], a[1]), B = pr(b[0], b[1]); G += `<path d="M${F(A[0])},${F(A[1])}L${F(B[0])},${F(B[1])}" stroke="#000" stroke-width="5" opacity=".2" fill="none"/>`; });

  /* ---------- far city: roofs with water tanks, a spire, a clock tower ---------- */
  const FARB = ["#8a5a4a", "#7a6a60", "#9a7a62", "#6e5a58", "#a88a70", "#7e6e72"];
  for (let i = 0; i < 90; i++) { const z = 260 + r() * 340, x = (r() - .5) * 1.5 * z, h = Math.min(11 + r() * 15, room(x, z)); if (h < 8 || Math.abs(sx(x, z) - 1280) > 1400) continue;
    const c = FARB[Math.floor(r() * FARB.length)]; w.box({ x, z, w: 14 + r() * 18, d: 14, h, c, yaw: (r() - .5) * 18 }).tag = "far";
    if (r() < .45) { const tx = x + (r() - .5) * 6, y = h + 2.2; w.line([[tx - 1.1, h, z], [tx - 1.1, y, z]], "#3a3230", .16).key; w.line([[tx + 1.1, h, z], [tx + 1.1, y, z]], "#3a3230", .16);
      w.cyl({ x: tx, z, y, r0: 1.7, r1: 1.7, h: 3, n: 8, c: "#7a5a42" }).tag = "far"; w.cyl({ x: tx, z, y: y + 3, r0: 1.9, r1: 0, h: 1.1, n: 8, c: "#4a4240" }).tag = "far"; } }
  // the old bank tower (left of the dome), clock on its face, a small gilt-and-copper dome
  { const x = -122, z = 780, TW = 26, TH = 96, stone = "#a89684", c = w.box({ x, z, w: TW, d: TW, h: TH, c: stone, dec: (faces, P) => { const D = [];
      for (let a = -TW / 2 + 3; a < TW / 2 - 1; a += 5) for (let y = 12; y < TH - 22; y += 7) { const lt = NIGHT && rb() < .35; D.push({ P: [P([a, y, -TW / 2 - .1]), P([a + 2.6, y, -TW / 2 - .1]), P([a + 2.6, y + 4.4, -TW / 2 - .1]), P([a, y + 4.4, -TW / 2 - .1])], c: lt ? LAMP : "#54606e", glow: lt }); }
      faces[0].dec = D; } }); c.tag = "far";
    w.box({ x, z, y: TH, w: TW - 6, d: TW - 6, h: 14, c: stone }).tag = "far";
    const p = w.proj([x, TH + 7, z - (TW - 6) / 2]), k = FL / z; w.sprite({ x, z: z - 20, y: TH, tag: "far", fn: () => `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(k * 5.6)}" fill="${NIGHT ? "#ffe6a8" : T(mix("#efe8d6", HZ, w.fogAt(z)))}"/><path d="M${F(p[0])},${F(p[1])}V${F(p[1] - k * 4)}M${F(p[0])},${F(p[1])}L${F(p[0] + k * 3)},${F(p[1] + k)}" stroke="#2a2a30" stroke-width="1.3"/>` });
    w.cyl({ x, z, y: TH + 14, r0: 10, r1: 7, h: 7, n: 14, c: "#7a9a8c" }).tag = "far"; w.cyl({ x, z, y: TH + 21, r0: 7, r1: 0, h: 10, n: 14, c: "#7a9a8c" }).tag = "far"; }
  // a brownstone church spire right of the dome
  { const x = 29, z = 300, BR = "#7a5a4a", h1 = 30;
    w.box({ x, z, w: 10, d: 10, h: h1, c: BR, dec: (faces, P) => { const D = [{ P: [P([-1.6, h1 - 10, -5.1]), P([1.6, h1 - 10, -5.1]), P([1.6, h1 - 3, -5.1]), P([0, h1 - 1.4, -5.1]), P([-1.6, h1 - 3, -5.1])], c: NIGHT ? "#ffc46a" : "#2e2e38", glow: NIGHT }]; faces[0].dec = D; } }).tag = "far";
    w.cyl({ x, z, y: h1, r0: 6.8, r1: 0, h: 20, n: 8, rot: Math.PI / 8, c: "#4e4e58" }).tag = "far"; }

  /* ---------- a brownstone row house: high stoop, parlour floor, hooded windows, bracketed cornice ---------- */
  const STONE = ["#6e4a38", "#7c5240", "#5e3e30", "#745040", "#684434", "#845a46", "#8a3f2e", "#b0a084", "#6a5a52"];
  const TRIMS = ["#3a2a22", "#4a3428", "#2e2822", "#5a3e30"];
  const DOORS = ["#2a1c14", "#3a2014", "#1e2a24", "#4a1e18", "#1e2430"];
  const GLASS = "#333e4c", WARM = "#ffcf7a", MUM = ["#6a1e22", "#8e2c24", "#b84a24", "#d87a2c", "#e8a23c"];
  const pumpkin = (x, z, y, sc, rr) => w.sprite({ x, z, y, bias: -.6, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)), m = v => v * k * sc; let g = "";
    for (let i = 0; i < 5; i++) { const o = (i - 2) / 2; g += `<ellipse cx="${F(px + o * m(.13))}" cy="${F(py - m(.14))}" rx="${F(m(.1))}" ry="${F(m(.14))}" fill="${C(i < 2 ? "#ec8a24" : i < 4 ? "#d86a1c" : "#b85418")}"/>`; }
    return g + `<rect x="${F(px - m(.02))}" y="${F(py - m(.32))}" width="${F(Math.max(1, m(.04)))}" height="${F(m(.06))}" fill="${C("#4a5a24")}"/>`; } });
  const mums = (x, z, y, rr) => w.sprite({ x, z, y, bias: -.6, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)), m = v => v * k; let g = `<path d="M${F(px - m(.13))},${F(py)}L${F(px - m(.17))},${F(py - m(.2))}L${F(px + m(.17))},${F(py - m(.2))}L${F(px + m(.13))},${F(py)}Z" fill="${C("#7a4a30")}"/><ellipse cx="${F(px)}" cy="${F(py - m(.32))}" rx="${F(m(.26))}" ry="${F(m(.17))}" fill="${C("#3a4a24")}"/>`;
    const n = k > 14 ? 18 : 7; for (let i = 0; i < n; i++) { const a = rr() * 6.28, q = Math.sqrt(rr()); g += `<circle cx="${F(px + Math.cos(a) * q * m(.25))}" cy="${F(py - m(.34) + Math.sin(a) * q * m(.15))}" r="${F(Math.max(.6, m(.04)))}" fill="${C(MUM[Math.floor(rr() * MUM.length)])}"/>`; } return g; } });
  const windowDec = (D, at, a, y0, y1, hw, trim, hood) => { const lt = NIGHT ? rb() < .66 : rb() < .1, warm = lt;
    D.push({ P: [at(a - hw - .13, y0 - .16, .05), at(a + hw + .13, y0 - .16, .05), at(a + hw + .13, y1 + .1, .05), at(a - hw - .13, y1 + .1, .05)], c: trim });
    D.push({ P: [at(a - hw, y0, .07), at(a + hw, y0, .07), at(a + hw, y1, .07), at(a - hw, y1, .07)], c: warm ? (NIGHT ? (rb() < .25 ? "#ffe0a4" : LAMP) : "#e0b878") : GLASS, glow: warm });
    if (!warm) D.push({ P: [at(a - hw, (y0 + y1) * .5, .08), at(a + hw * .1, (y0 + y1) * .5, .08), at(a + hw * .1, y1, .08), at(a - hw, y1, .08)], c: "#b4c2d0", op: .34 });
    D.push({ P: [at(a, y0, .09), at(a, y1, .09)], c: trim, ln: .05, min: .3 }, { P: [at(a - hw, (y0 + y1) / 2, .09), at(a + hw, (y0 + y1) / 2, .09)], c: trim, ln: .05, min: .3 });
    if (hood) D.push({ P: [at(a - hw - .3, y1 + .12, .1), at(a + hw + .3, y1 + .12, .1), at(a + hw + .2, y1 + .52, .1), at(a - hw - .2, y1 + .52, .1)], c: mix(trim, "#b09880", .22) }); };
  const rowHouse = (cx, cz, yaw, wd, h, floors, o) => { const D0 = 15, col = o.col, trim = o.trim, doorA = o.door, near = cz < 165, hw = wd / 2, b = [-Math.sin(yaw * rad), Math.cos(yaw * rad)];
    const hx = cx + b[0] * D0 / 2, hz = cz + b[1] * D0 / 2, fr = w.frame({ x: hx, z: hz, yaw }), front = -D0 / 2, Y0 = 5.4;
    w.box({ x: hx, z: hz, yaw, w: wd, d: D0, h, c: col, dec: (faces, P) => { const at = (a, y, off = .05) => P([a, y, front - off]), D = [];
      // brown stone courses; the garden floor is a little darker and rusticated
      for (let y = .35; y < 2.05; y += .34) D.push({ P: [at(-hw, y, .02), at(hw, y, .02)], c: mix(col, "#000000", .4), ln: .03, min: .35, op: .6 });
      for (let y = 2.5; y < h - .3; y += .62) D.push({ P: [at(-hw, y, .02), at(hw, y, .02)], c: mix(col, "#000000", .25), ln: .02, min: .25, op: .4 });
      D.push({ P: [at(-hw, 2.05, .03), at(hw, 2.05, .03), at(hw, 2.3, .03), at(-hw, 2.3, .03)], c: mix(col, "#d8c8b0", .22) });
      const winA = doorA < 0 ? [doorA + wd * .36, doorA + wd * .68] : [doorA - wd * .36, doorA - wd * .68];
      // garden floor windows beside the stoop
      winA.forEach(a => { const lt = NIGHT && rb() < .35; D.push({ P: [at(a - .45, .6, .06), at(a + .45, .6, .06), at(a + .45, 1.75, .06), at(a - .45, 1.75, .06)], c: lt ? LAMP : "#2a3038", glow: lt });
        for (let u = -.3; u < .4; u += .3) D.push({ P: [at(a + u, .6, .08), at(a + u, 1.75, .08)], c: "#14141a", ln: .03, min: .3 }); });
      // parlour: tall windows, the door at the top of the stoop under a pediment
      winA.forEach(a => windowDec(D, at, a, 2.65, 4.85, .52, trim, true));
      D.push({ P: [at(doorA - .9, 2.2, .05), at(doorA + .9, 2.2, .05), at(doorA + .9, 5.15, .05), at(doorA - .9, 5.15, .05)], c: mix(col, "#c8b49c", .22) });
      D.push({ P: [at(doorA - .58, 2.2, .07), at(doorA + .58, 2.2, .07), at(doorA + .58, 4.3, .07), at(doorA - .58, 4.3, .07)], c: o.dc });
      D.push({ P: [at(doorA - .58, 4.38, .07), at(doorA + .58, 4.38, .07), at(doorA + .58, 4.85, .07), at(doorA - .58, 4.85, .07)], c: NIGHT ? WARM : GLASS, glow: NIGHT });
      D.push({ P: [at(doorA - 1.05, 5.15, .1), at(doorA + 1.05, 5.15, .1), at(doorA, 5.75, .1)], c: mix(col, "#000000", .22) });
      if (near) D.push({ P: [at(doorA - .3, 2.55, .09), at(doorA + .3, 2.55, .09), at(doorA + .3, 3.1, .09), at(doorA - .3, 3.1, .09)], c: "#6a5a22", op: .85 });   // a harvest wreath
      // upper floors
      const nW = Math.max(2, Math.round(wd / 2.2));
      for (let f = 0; f < floors; f++) { const y0 = Y0 + .4 + f * 3.1, y1 = y0 + 2.05; for (let k = 0; k < nW; k++) windowDec(D, at, -hw + wd * (k + .5) / nW, y0, y1, .46, trim, f < floors - 1 || true); }
      faces[0].dec = D; } });
    // the bracketed cornice
    w.box({ x: hx, z: hz, y: h, yaw, w: wd + .1, d: D0 + .3, h: .62, c: trim, dec: (faces, P) => { const D = []; for (let a = -hw + .25; a < hw; a += .72) D.push({ P: [P([a, .03, front - .22]), P([a, .5, front - .22])], c: mix(trim, "#c8b49c", .5), ln: .13, min: .4 }); faces[0].dec = D; } });
    // a three-sided bay on some houses, or a stoop-side chimney at the party wall
    if (o.bay) { const bx = -doorA * 1.0, p = fr.P([bx, 0, front - .35]), bw = Math.min(3.4, wd * .5), bh = h - .1;
      w.box({ x: p[0], z: p[2], yaw, w: bw, d: .7, h: bh, c: mix(col, "#a08a74", .1), bias: -.3, dec: (faces, P) => { const at = (a, y, off = .05) => P([a, y, -.35 - off]), D = [];
        for (let y = 2.5; y < bh - .3; y += .62) D.push({ P: [at(-bw / 2, y, .02), at(bw / 2, y, .02)], c: mix(col, "#000000", .25), ln: .02, min: .25, op: .4 });
        for (let f = 0; f <= floors; f++) { const y0 = f ? Y0 + .4 + (f - 1) * 3.1 : 2.65, y1 = f ? y0 + 2.05 : 4.85; [-bw * .28, bw * .28].forEach(a => windowDec(D, at, a, y0, y1, .42, trim, true)); }
        faces[0].dec = D; } }); }
    // the stoop: stacked steps, side rails, a newel at the foot
    const nS = near ? 8 : 3, stepD = 2.8 / nS, sw = 2.3;
    for (let i = 0; i < nS; i++) { const q = fr.P([doorA, 0, front - stepD * (i + .5)]); w.box({ x: q[0], z: q[2], yaw, w: sw, d: stepD, h: 2.2 * (nS - i) / nS, c: i % 2 ? mix(col, "#b09880", .25) : mix(col, "#b09880", .15), top: mix(col, "#c8bca8", .35), bias: -.2 - i * .02 }); }
    [-1, 1].forEach(sd => { const a = doorA + sd * (sw / 2 - .06), P0 = fr.P([a, 3.1, front - .02]), P1 = fr.P([a, 1.05, front - 2.75]), P1b = fr.P([a, 0, front - 2.75]);
      w.line([P0, P1], "#16161a", .07, { bias: -1.2 }); w.line([P1b, P1], "#16161a", .13, { bias: -1.2 });
      if (near) for (let t = .12; t < 1; t += .17) { const y = 2.2 * (1 - t), Pa = fr.P([a, y + .02, front - 2.75 * t]), Pb = fr.P([a, y + .92, front - 2.75 * t]); w.line([Pa, Pb], "#16161a", .03, { bias: -1.2 }); } });
    // the areaway fence
    { const a0 = doorA < 0 ? doorA + sw / 2 : -hw, a1 = doorA < 0 ? hw : doorA - sw / 2; w.line([fr.P([a0, 1.02, front - 2.9]), fr.P([a1, 1.02, front - 2.9])], "#16161a", .05, { bias: -.8 });
      if (near) for (let a = a0 + .15; a < a1; a += .38) w.line([fr.P([a, 0, front - 2.9]), fr.P([a, 1.06, front - 2.9])], "#16161a", .03, { bias: -.8 }); }
    // pumpkins and mums on the steps
    if (near && o.deco) { const rr = rng(seed + Math.round(cx * 11 + cz * 7)); [[.3, 1], [.55, 1]].forEach(([t, sc], i) => { const y = 2.2 * (1 - t) + .01, side = (i % 2 ? 1 : -1) * (sw / 2 - .35), q = fr.P([doorA + side, y, front - 2.75 * t]); if (rr() < .85) pumpkin(q[0], q[2], y, sc * (.8 + rr() * .5), rr); else mums(q[0], q[2], y, rr); });
      const q = fr.P([doorA + (rr() < .5 ? 1 : -1) * (sw / 2 + .4), 0, front - 2.6]); mums(q[0], q[2], 0, rr); } };
  const wing = (o, d, n, yaw, sign) => { let a = BS + .05, door = rb() < .5 ? -1 : 1;
    while (a < 270) { const wd = 5.6 + rb() * 1.9, c = add(o, d, a + wd / 2), z = c[1]; const near = add(o, d, a), roomN = Math.min(room(near[0], near[1]), room(c[0], c[1]));
      a += wd + .02; if (sx(c[0], z) < -70 || sx(c[0], z) > W + 70) continue;
      const fl0 = 1 + Math.floor(rb() * 3), floors = Math.max(0, Math.min(fl0, Math.floor((roomN - 6.1) / 3.1))), h = Y0h + floors * 3.1 + .15;
      const col = STONE[Math.floor(rb() * STONE.length)], trim = TRIMS[Math.floor(rb() * TRIMS.length)], dc = DOORS[Math.floor(rb() * DOORS.length)], db = (door = rb() < .78 ? door : -door) * wd * .27;
      // yaw + the door side so odd houses mirror
      rowHouse(c[0], c[1], yaw, wd, h, floors, { col, trim, door: db, dc, bay: rb() < .34 && floors >= 1, deco: rb() < .55 }); } };
  const Y0h = 5.5;
  wing(CL, dirL, nL, YL, -1); wing(CR, dirR, nR, YR, 1);

  /* ---------- the corner bakery ---------- */
  const BAK = "#8a4a34", BAK2 = "#a8624a", CREAM = "#e8dcc4", GILT = "#d8b04a", BH = 14;
  const wallOf = (A, B, deco) => { const len = Math.hypot(B[0] - A[0], B[1] - A[1]), U = [(B[0] - A[0]) / len, (B[1] - A[1]) / len], N = [U[1], -U[0]], at = (u, y, off = .05) => [A[0] + U[0] * u + N[0] * off, y, A[1] + U[1] * u + N[1] * off];
    return { P: [[A[0], 0, A[1]], [B[0], 0, B[1]], [B[0], BH, B[1]], [A[0], BH, A[1]]], c: BAK, dec: deco(at, len) }; };
  const shopFront = (D, at, len, big) => { const shopLit = true, gl = NIGHT ? "#ffd690" : "#e8c48c";
    D.push({ P: [at(0, 0, .03), at(len, 0, .03), at(len, 4.75, .03), at(0, 4.75, .03)], c: "#3a2a24" });   // painted timber shopfront
    D.push({ P: [at(.1, 0, .05), at(len - .1, 0, .05), at(len - .1, .58, .05), at(.1, .58, .05)], c: "#5a2e24" });
    D.push({ P: [at(.42, .64, .06), at(len - .42, .64, .06), at(len - .42, 3.05, .06), at(.42, 3.05, .06)], c: gl, glow: true });
    D.push({ P: [at(.42, 3.12, .06), at(len - .42, 3.12, .06), at(len - .42, 3.72, .06), at(.42, 3.72, .06)], c: NIGHT ? "#ffe0a8" : "#c4b4a0", glow: NIGHT });
    for (let u = .42 + 1.5; u < len - .6; u += 1.5) D.push({ P: [at(u, .64, .08), at(u, 3.72, .08)], c: "#2e201c", ln: .09, min: .6 });
    D.push({ P: [at(.42, 3.08, .08), at(len - .42, 3.08, .08)], c: "#2e201c", ln: .08, min: .6 });
    [1.26, 2.1].forEach(y => D.push({ P: [at(.5, y, .07), at(len - .5, y, .07)], c: NIGHT ? "#b47a3a" : "#a07e58", ln: .05, min: .5 }));
    if (big) { const c = len / 2; D.push({ P: [at(c - .85, 0, .07), at(c + .85, 0, .07), at(c + .85, 3.05, .07), at(c - .85, 3.05, .07)], c: "#3a2a24" }); D.push({ P: [at(c - .68, .5, .08), at(c + .68, .5, .08), at(c + .68, 2.9, .08), at(c - .68, 2.9, .08)], c: gl, glow: true });
      D.push({ P: [at(c, .5, .09), at(c, 2.9, .09)], c: "#2e201c", ln: .06, min: .5 }); }
    D.push({ P: [at(0, 3.9, .07), at(len, 3.9, .07), at(len, 4.75, .07), at(0, 4.75, .07)], c: "#23382e" });   // the sign band
    D.push({ P: [at(0, 4.75, .08), at(len, 4.75, .08), at(len, 5.05, .08), at(0, 5.05, .08)], c: CREAM }); };
  const upper = (D, at, len, nW) => { for (let y = 5.5; y < BH - .6; y += .52) D.push({ P: [at(0, y, .02), at(len, y, .02)], c: mix(BAK, "#000000", .24), ln: .025, min: .3, op: .45 });
    [5.65, 9.0].forEach((y0, fi) => { for (let k = 0; k < nW; k++) { const a = len * (k + .5) / nW, hw = .62, y1 = y0 + 2.2, lt = NIGHT ? rb() < .7 : rb() < .1;
      const arc = (R, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI; return [a + Math.cos(t) * R, y1 + Math.sin(t) * R]; });
      D.push({ P: [[a - hw - .18, y0 - .2], [a + hw + .18, y0 - .2], ...arc(hw + .18)].map(([u, y]) => at(u, y, .05)), c: CREAM });
      D.push({ P: [[a - hw, y0], [a + hw, y0], ...arc(hw)].map(([u, y]) => at(u, y, .07)), c: lt ? (NIGHT ? LAMP : "#e0b878") : GLASS, glow: lt });
      if (!lt) D.push({ P: [[a - hw, y0 + .9], [a, y0 + .9], [a, y1 + .4], [a - hw, y1 + .4]].map(([u, y]) => at(u, y, .08)), c: "#b4c2d0", op: .34 });
      D.push({ P: [at(a, y0, .09), at(a, y1 + hw, .09)], c: CREAM, ln: .05, min: .4 }, { P: [at(a - hw, y0 + 1.15, .09), at(a + hw, y0 + 1.15, .09)], c: CREAM, ln: .05, min: .4 }); } });
    D.push({ P: [at(0, BH - 1.2, .05), at(len, BH - 1.2, .05), at(len, BH - .95, .05), at(0, BH - .95, .05)], c: CREAM }); };
  const backL = add(CL, dirL, BS), backR = add(CR, dirR, BS);
  w.add([
    wallOf(backL, CL, (at, len) => { const D = []; shopFront(D, at, len, false); upper(D, at, len, 3); return D; }),
    wallOf(CL, CR, (at, len) => { const D = []; shopFront(D, at, len, true); upper(D, at, len, 3); return D; }),
    wallOf(CR, backR, (at, len) => { const D = []; shopFront(D, at, len, false); upper(D, at, len, 3); return D; }) ], { center: [-1, 7, 110], bias: 1 });
  // the bracketed cornice runs round all three faces
  [[backL, CL], [CL, CR], [CR, backR]].forEach(([A, B]) => { const len = Math.hypot(B[0] - A[0], B[1] - A[1]), U = [(B[0] - A[0]) / len, (B[1] - A[1]) / len], N = [U[1], -U[0]], at = (u, y, o) => [A[0] + U[0] * u + N[0] * o, y, A[1] + U[1] * u + N[1] * o], D = [];
    for (let u = .25; u < len; u += .7) D.push({ P: [at(u, BH - .05, .52), at(u, BH + .5, .52)], c: "#b8a88a", ln: .14, min: .5 });
    w.add([{ P: [at(-.3, BH, .5), at(len + .3, BH, .5), at(len + .3, BH + .62, .5), at(-.3, BH + .62, .5)], c: CREAM, dec: D, two: true }], { bias: -.2 }); });
  // the copper dome over the corner, drum with oculi, gilt finial
  { const dx = (CL[0] + CR[0]) / 2 + .1, dz = (CL[1] + CR[1]) / 2 + 3.6;
    w.cyl({ x: dx, z: dz, y: BH + .6, r0: 3.2, r1: 3.05, h: 1.5, n: 16, c: CREAM });
    const C1 = "#6aa48e", C2 = "#4e8a74"; for (let i = 0; i < 6; i++) { const t0 = i / 6, t1 = (i + 1) / 6, R = t => 3.15 * Math.sqrt(Math.max(0, 1 - t * t)); w.cyl({ x: dx, z: dz, y: BH + 2.1 + t0 * 2.6, r0: Math.max(.06, R(t0)), r1: Math.max(.06, R(t1)), h: 2.6 / 6, n: 16, c: i % 2 ? C1 : C2 }); }
    w.cyl({ x: dx, z: dz, y: BH + 4.7, r0: .34, r1: .22, h: .42, n: 8, c: CREAM });
    w.line([[dx, BH + 5.1, dz], [dx, BH + 6, dz]], GILT, .1); w.sprite({ x: dx, z: dz - .1, y: BH + 6, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(1.6, .15 * k))}" fill="${NIGHT ? "#c89a44" : GILT}"/>` }); }
  // the striped awning, a pitched run with a scalloped valance round the three faces
  const OX = "#74201c", CRM = "#efe6d0";
  [[backL, CL, 1], [CL, CR, 2], [CR, backR, 1]].forEach(([A, B]) => { const len = Math.hypot(B[0] - A[0], B[1] - A[1]), U = [(B[0] - A[0]) / len, (B[1] - A[1]) / len], N = [U[1], -U[0]], at = (u, y, o) => [A[0] + U[0] * u + N[0] * o, y, A[1] + U[1] * u + N[1] * o], n = Math.round(len / .55);
    for (let k = 0; k < n; k++) { const u0 = len * k / n, u1 = len * (k + 1) / n, c = k % 2 ? CRM : OX, um = (u0 + u1) / 2;
      w.add([{ P: [at(u0, 3.92, .08), at(u1, 3.92, .08), at(u1, 3.1, 1.6), at(u0, 3.1, 1.6)], c, two: true, back: mix(c, "#000000", .35) }, { P: [at(u0, 3.1, 1.6), at(u1, 3.1, 1.6), at(u1, 2.86, 1.6), at(um, 2.76, 1.6), at(u0, 2.86, 1.6)], c: mix(c, "#000000", .08) }], { bias: -.5 }); } });
  // a bench under the shop window, a pumpkin stack, corn shocks either side of the door, an A-board, mailbox and hydrant
  { const at = (u, o) => [CL[0] + chU[0] * u + nC[0] * o, CL[1] + chU[1] * u + nC[1] * o], len = Math.hypot(CR[0] - CL[0], CR[1] - CL[1]), rr = rng(seed + 77);
    const shock = (u, o) => { const p = at(u, o); w.sprite({ x: p[0], z: p[1], bias: -1, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)), m = v => v * k; let g = `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(m(.42))}" ry="${F(m(.06))}" fill="#000" opacity=".25"/>`;
      for (let i = 0; i < 40; i++) { const t = i / 39, x0 = (t - .5) * m(1.15), hh = m(1.55 + rr() * .4); g += `<path d="M${F(px + x0)},${F(py)} Q${F(px + x0 * .5)},${F(py - hh * .5)} ${F(px + x0 * .06 + (rr() - .5) * m(.2))},${F(py - hh)}" stroke="${C(["#c8a858", "#a8863e", "#dcc078", "#8c6e34"][Math.floor(rr() * 4)])}" stroke-width="${F(Math.max(1, m(.05)))}" fill="none" stroke-linecap="round"/>`; }
      return g + `<path d="M${F(px - m(.14))},${F(py - m(.98))}L${F(px + m(.14))},${F(py - m(.98))}" stroke="${C("#5a2e1a")}" stroke-width="${F(Math.max(1, m(.07)))}"/>`; } }); };
    shock(len / 2 - 2.05, .85); shock(len / 2 + 2.05, .85);
    [[1.0, .9, 1.25], [1.6, 1.08, .92], [1.2, 1.5, .7], [len - 1.1, .9, 1.2], [len - 1.7, 1.15, .86], [len - 1.25, 1.55, .68], [2.3, .95, .8], [len - 2.4, .95, .76]].forEach(([u, o, sc]) => { const p = at(u, o); pumpkin(p[0], p[1], 0, sc * 1.2, rr); });
    { const p = at(len / 2 + 3.6, 3.2); w.box({ x: p[0], z: p[1], yaw: 4, w: .62, d: .08, h: 1.02, c: "#26302c", bias: -.8, dec: (faces, P) => { const D = [{ P: [P([-.25, .12, -.05]), P([.25, .12, -.05]), P([.25, .9, -.05]), P([-.25, .9, -.05])], c: "#3a4a44" }]; for (let y = .24; y < .86; y += .12) D.push({ P: [P([-.2, y, -.07]), P([-.2 + .3 + rr() * .1, y, -.07])], c: "#e4e0d4", ln: .025, min: .5 }); faces[0].dec = D; } }); }
    { const p = at(-.8, 5.4); w.box({ x: p[0], z: p[1], y: .18, yaw: -12, w: .62, d: .46, h: .92, c: "#2a4a78", bias: -1 }); w.cyl({ x: p[0], z: p[1], y: 1.1, r0: .3, r1: .24, h: .12, n: 10, c: "#2e5284", bias: -1 }); [-.25, .25].forEach(a => w.line([[p[0] + a, 0, p[1]], [p[0] + a, .2, p[1]]], "#16161a", .06, { bias: -1 })); }
    { const p = at(len + 1.6, 6.2); w.cyl({ x: p[0], z: p[1], r0: .13, r1: .12, h: .66, n: 8, c: "#b4322a", bias: -1 }); w.cyl({ x: p[0], z: p[1], y: .66, r0: .16, r1: .02, h: .13, n: 8, c: "#b4322a", bias: -1 }); } }

  /* ---------- ginkgos: upright limbs, thousands of small gold fans ---------- */
  const GOLD = ["#8e6a12", "#b08414", "#cc9c18", "#e0b020", "#eec22e", "#f6d244", "#fbe066", "#fff09a"], BARK = ["#2c2622", "#3e3630", "#5a504a", "#7a6e66"];
  const LD = NIGHT ? [.2, -.6] : [-.7, -.5];
  const ginkgo = (px, py, hp, fog, rr) => { const C0 = c => T(mix(c, HZ, fog)), C = c => NIGHT ? mix(C0(c), "#b88c3a", .34 * (1 - fog)) : C0(c), B = BARK.map(C0), segs = [], tips = [], maxD = hp > 150 ? 5 : 4;
    const grow = (x, y, a, L, wd, d) => { const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L, bd = (rr() - .5) * .16; segs.push([x, y, x + Math.cos(a + bd) * L * .5, y + Math.sin(a + bd) * L * .5, x2, y2, wd, d]);
      if (d >= maxD) { tips.push([x2, y2]); return; } const nb = d === 0 ? 3 : 2 + (rr() < .35 ? 1 : 0);
      for (let k = 0; k < nb; k++) { let na = a + (k / Math.max(1, nb - 1) - .5) * .78 + (rr() - .5) * .42; na += (-Math.PI / 2 - na) * .3; grow(x2, y2, na, L * (.76 + rr() * .16), wd * .66, d + 1); } };
    grow(px, py, -Math.PI / 2 + (rr() - .5) * .05, hp * .24, hp * .05, 0);
    const top = Math.min(...segs.map(sg => sg[5])), sk = hp * .98 / Math.max(1, py - top), S = (x, y) => [px + (x - px) * sk * .92, py + (y - py) * sk];
    segs.forEach(sg => { [[0, 1], [2, 3], [4, 5]].forEach(([i, j]) => { const q = S(sg[i], sg[j]); sg[i] = q[0]; sg[j] = q[1]; }); }); tips.forEach(t => { const q = S(t[0], t[1]); t[0] = q[0]; t[1] = q[1]; });
    const xs = tips.map(t => t[0]), ys = tips.map(t => t[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, hx = (Math.max(...xs) - Math.min(...xs)) / 2 || 1, hy = (Math.max(...ys) - Math.min(...ys)) / 2 || 1;
    let g = `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(hp * .24)}" ry="${F(Math.max(1, hp * .02))}" fill="#000" opacity=".2"/>`;
    g += `<g filter="url(#bbLeafy)"><path d="${blobP(cx, cy + hy * .08, hx * .86, hy * .9, 11, rr)}" fill="${C(GOLD[1])}" opacity=".5"/></g>`;
    segs.sort((a, b) => a[7] - b[7]).forEach(([x0, y0, qx, qy, x1, y1, wd, d]) => { g += `<path d="M${F(x0)},${F(y0)} Q${F(qx)},${F(qy)} ${F(x1)},${F(y1)}" stroke="${B[d < 2 ? 1 : 2]}" stroke-width="${F(Math.max(.6, wd))}" fill="none" stroke-linecap="round"/>`; });
    const cs = [], perTip = hp > 150 ? 9 : hp > 90 ? 7 : 5, reach = hp * .13;
    [...tips, ...segs.filter(sg => sg[7] >= maxD - 2 && sg[5] < py - hp * .24).map(sg => [sg[4], sg[5]])].forEach(([x, y]) => { for (let k = 0; k < perTip; k++) { const qx = x + (rr() - .5) * reach, qy = y + (rr() - .5) * reach * .9, lit = ((qx - cx) / hx * LD[0] + (qy - cy) / hy * LD[1]) * .5 + .5; cs.push([qx, qy, cl(lit * .8 + (rr() - .5) * .32), hp * (.009 + rr() * .009)]); } });
    let lg = ""; cs.sort((a, b) => a[2] - b[2]).forEach(([x, y, v, R]) => { lg += `<path d="${blobP(x, y, R, R * .8, 5, rr)}" fill="${C(GOLD[Math.floor(v * GOLD.length)])}"/>`; });
    g += `<g filter="url(#bbLeafy)">${lg}</g>`;
    g += `<path d="M${F(px - hp * .03)},${F(py)} L${F(px - hp * .018)},${F(py - hp * .26)} L${F(px + hp * .018)},${F(py - hp * .26)} L${F(px + hp * .03)},${F(py)}Z" fill="${B[1]}"/><path d="M${F(px - hp * .012)},${F(py)} L${F(px - hp * .008)},${F(py - hp * .24)}" stroke="${B[3]}" stroke-width="${F(Math.max(.5, hp * .007))}"/>`;
    return g; };
  const plantRow = (o, d, n, seedK) => { for (let a = 15; a < 240; a += 13 + rb() * 9) { const p = add(add(o, d, a), n, 6.05), rm = room(p[0], p[1]), h = Math.min(rm - .4, 8 + rb() * 3.2); if (h < 5 || sx(p[0], p[1]) < -60 || sx(p[0], p[1]) > W + 60) continue; const rr = rng(seed + seedK + Math.round(a * 13));
      w.sprite({ x: p[0], z: p[1], bias: -1.6, fn: (px, py, k, fog) => ginkgo(px, py, h * k, fog, rr) }); } };
  plantRow(CL, dirL, nL, 200); plantRow(CR, dirR, nR, 400);

  /* ---------- parked cars along both curbs ---------- */
  const lamps = [];
  /* a sedan extruded from its side profile: hood, windshield, roof, rear glass, trunk, wheels */
  const car = (x, z, yaw, col, o = {}) => { const Wc = 1.8, hw = Wc / 2, fr = w.frame({ x, z, yaw }), bias = -1.8;
    const prof = [[-2.25, .32], [2.25, .32], [2.25, .74], [1.42, .84], [.72, 1.3], [-.98, 1.32], [-1.82, .88], [-2.25, .84]], Pt = (u, y, zz) => fr.P([u, y, zz]);
    const side = zz => { const off = zz < 0 ? -.015 : .015, q = (pts, c, e = {}) => ({ P: pts.map(([u, y]) => Pt(u, y, zz + off * (e.k || 1))), c, ...e }), wheel = u => Array.from({ length: 12 }, (_, i) => [u + Math.cos(i / 12 * 6.283) * .31, .31 + Math.sin(i / 12 * 6.283) * .31]), hub = u => Array.from({ length: 8 }, (_, i) => [u + Math.cos(i / 8 * 6.283) * .14, .31 + Math.sin(i / 8 * 6.283) * .14]);
      return { P: prof.map(([u, y]) => Pt(u, y, zz)), c: col, dec: [q([[.64, .9], [-.14, .9], [-.14, 1.24], [.52, 1.24]], "#1e242c"), q([[-.24, .9], [-1.6, .9], [-.96, 1.25], [-.24, 1.25]], "#1e242c"), q([[-1.2, 1.12], [-.5, 1.22], [-.5, 1.1]], "#88a0b4", { op: .4, k: 2 }),
        q([[-2.2, .68], [2.2, .68], [2.2, .72], [-2.2, .72]], mix(col, "#ffffff", .3), { op: .5 }), q(wheel(1.42), "#14141a", { k: 2 }), q(wheel(-1.42), "#14141a", { k: 2 }), q(hub(1.42), "#7a7c80", { k: 3 }), q(hub(-1.42), "#7a7c80", { k: 3 })] }; };
    const faces = [side(-hw), side(hw)];
    for (let i = 2; i < prof.length; i++) { const a = prof[i], b = prof[(i + 1) % prof.length], glass = i === 3 || i === 5; faces.push({ P: [Pt(a[0], a[1], -hw), Pt(a[0], a[1], hw), Pt(b[0], b[1], hw), Pt(b[0], b[1], -hw)], c: glass ? "#2a323c" : col }); }
    [[2.25, "#d8d4c4", "#ffe8b0"], [-2.25, "#7a1e1a", "#ff4a30"]].forEach(([u, lc, gc]) => { const lt = NIGHT && o.lit; faces.push({ P: [Pt(u, .32, -hw), Pt(u, .32, hw), Pt(u, u > 0 ? .74 : .84, hw), Pt(u, u > 0 ? .74 : .84, -hw)], c: mix(col, "#000000", .15), dec: [-1, 1].map(sd => ({ P: [Pt(u, .56, sd * .62), Pt(u, .56, sd * .84), Pt(u, .7, sd * .84), Pt(u, .7, sd * .62)], c: lt ? gc : lc, glow: lt })) }); });
    w.add(faces, { center: fr.P([0, .7, 0]), bias });
    if (o.taxi) { const qs = fr.P([-.1, 0, 0]); w.box({ x: qs[0], z: qs[2], y: 1.32, yaw, w: .75, d: .24, h: .18, c: NIGHT ? "#ffe8a8" : "#f2ecd6", glow: NIGHT, bias: -2.2 }); } };
  { const CC = ["#3a3f4a", "#7a2a26", "#585a5e", "#26303a", "#8a8c8e", "#2a3e36", "#4a3a2e"];
    [[CL, dirL, nL, YL, 300], [CR, dirR, nR, YR, 500]].forEach(([o, d, n, yaw]) => { let a = 16; while (a < 170) { const p = add(add(o, d, a), n, 8.3); if (sx(p[0], p[1]) > -60 && sx(p[0], p[1]) < W + 60 && rc() < .68) car(p[0], p[1], yaw, CC[Math.floor(rc() * CC.length)]); a += 5.6 + rc() * 3; } });
    { const p = add(add(CL, nC, 15), chU, -13.5); car(p[0], p[1], -22, "#e8b820", { taxi: true, lit: true }); } }

  /* ---------- iron lamp posts with a globe, along the walk and on the plaza ---------- */
  const lampPost = (x, z) => { lamps.push([x, z, 3.9]); w.sprite({ x, z, bias: -1.9, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)), m = v => v * k; let g = `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(m(.32))}" ry="${F(Math.max(.6, m(.05)))}" fill="#000" opacity=".3"/>`;
      g += `<path d="M${F(px - m(.14))},${F(py)}L${F(px - m(.07))},${F(py - m(.7))}L${F(px - m(.04))},${F(py - m(3.5))}L${F(px + m(.04))},${F(py - m(3.5))}L${F(px + m(.07))},${F(py - m(.7))}L${F(px + m(.14))},${F(py)}Z" fill="${C("#1e2a26")}"/><path d="M${F(px - m(.02))},${F(py)}V${F(py - m(3.4))}" stroke="${C("#526058")}" stroke-width="${F(Math.max(.5, m(.03)))}"/>`;
      g += `<circle cx="${F(px)}" cy="${F(py - m(3.82))}" r="${F(Math.max(1.5, m(.25)))}" fill="${NIGHT ? "#fff0c8" : C("#efe8da")}"/>`; return g; } }); };
  [[CL, dirL, nL], [CR, dirR, nR]].forEach(([o, d, n]) => { for (let a = 31; a < 190; a += 38) { const p = add(add(o, d, a), n, 6.3); if (sx(p[0], p[1]) > -40 && sx(p[0], p[1]) < W + 40) lampPost(p[0], p[1]); } });
  [-2.6, 12].forEach(u => { const p = add(add(CL, chU, u), nC, 6.2); lampPost(p[0], p[1]); });
  lampPost(-11, 46); lampPost(21.5, 50);

  /* ---------- the plaza: iron benches and half-barrel planters of mums ---------- */
  { const rr = rng(seed + 91), bench = (x, z, yaw) => { const fr = w.frame({ x, z, yaw }), BLK = "#1a2420", SLAT = "#6a4a30";
      w.box({ x, z, y: .44, yaw, w: 1.9, d: .46, h: .06, c: SLAT, bias: -.5 });
      const q = fr.P([0, 0, .24]); w.box({ x: q[0], z: q[2], y: .52, yaw, w: 1.9, d: .05, h: .44, c: SLAT, bias: -.3 });
      [-.85, .85].forEach(a => { w.line([fr.P([a, 0, -.22]), fr.P([a, .46, -.22])], BLK, .05, { bias: -.7 }); w.line([fr.P([a, 0, .22]), fr.P([a, .98, .26])], BLK, .05, { bias: -.7 }); }); };
    const planter = (x, z) => { w.cyl({ x, z, r0: .5, r1: .58, h: .58, n: 14, c: "#6a4a30", top: "#2e2a20", bias: -.4 });
      w.line([[x - .54, .2, z - .1], [x + .54, .2, z - .1]], "#26262a", .03, { bias: -.5 });
      w.sprite({ x, z: z - .01, y: .5, bias: -.6, fn: (px, py, k, fog) => { const C = c => T(mix(c, HZ, fog)); let g = `<ellipse cx="${F(px)}" cy="${F(py - k * .14)}" rx="${F(k * .56)}" ry="${F(k * .3)}" fill="${C("#34442a")}"/>`;
        for (let i = 0; i < 90; i++) { const a = rr() * 6.283, q = Math.sqrt(rr()), lit = cl((Math.cos(a) * q * LD[0] + Math.sin(a) * q * LD[1]) * .5 + .5 + (rr() - .5) * .3); g += `<circle cx="${F(px + Math.cos(a) * q * k * .54)}" cy="${F(py - k * .16 + Math.sin(a) * q * k * .28)}" r="${F(Math.max(.8, k * .05))}" fill="${C(MUM[Math.floor(lit * MUM.length)])}"/>`; }
        return g; } }); };
    bench(-23, 47, -8); bench(27, 49, 8); bench(-44, 58, -20);
    [[-18.6, 44], [-27, 49], [22.6, 45.6], [31.6, 52], [-7.5, 42], [12, 43]].forEach(([x, z]) => planter(x, z)); }

  /* ---------------- assemble ---------------- */
  const noFar = o => o.tag !== "far";
  // puddles add to the fading mirror mask so the wet shows as patches, not a sheet of glass
  let puddles = "";
  for (let i = 0; i < 60; i++) { const z = 28 + Math.pow(rg(), 1.2) * 70, x = (rg() - .5) * 2 * z, p = pr(x, z), k = FL / z, rx = (.9 + rg() * 2.2) * k; puddles += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(rx)}" ry="${F(Math.max(1, rx * EYE / z * 2.2))}" fill="#fff" opacity=".5"/>`; }
  s += `<rect x="0" y="${WY - 1}" width="${W}" height="${H - WY + 1}" fill="${gC("#46464c", 120)}"/>`;
  const groundAll = GroundBase;
  let world = "";
  world += `<mask id="bbWetMask" maskUnits="userSpaceOnUse" x="0" y="${WY}" width="${W}" height="${H - WY}"><rect x="0" y="${WY}" width="${W}" height="${H - WY}" fill="url(#bbWetFade)"/><g filter="url(#bbPuddle)" opacity="${NIGHT ? .7 : 1}">${puddles}</g></mask>`;
  world += groundAll;
  world += `<rect x="0" y="${WY}" width="${W}" height="${H - WY}" fill="url(#bbWetSky)"/>`;
  world += `<g mask="url(#bbWetMask)"><g filter="url(#bbRipple)">${w.draw({ mirror: true, where: noFar })}</g></g>`;
  world += G;
  s += world;
  s += w.draw({ where: o => o.tag === "far" });
  s += `<rect x="0" y="${WY - 92}" width="${W}" height="118" fill="url(#bbHaze)" opacity="${NIGHT ? .5 : .55}"/>`;
  s += w.draw({ where: noFar });
  // pies in the windows, and the gilt lettering on the sign band
  { const at = (u, y) => w.proj([CL[0] + chU[0] * u + nC[0] * .1, y, CL[1] + chU[1] * u + nC[1] * .1]), len = Math.hypot(CR[0] - CL[0], CR[1] - CL[1]), rr = rng(seed + 5);
    const CR1 = ["#b8732c", "#a85e22", "#c88a3e", "#7a2a22", "#94501e"], pies = [];
    [1.32, 2.16].forEach(y => { for (let u = .8; u < len - .7; u += .62 + rr() * .22) { if (u > len / 2 - 1 && u < len / 2 + 1) continue; pies.push([u, y]); } });
    pies.forEach(([u, y]) => { const p = at(u, y), k = FL / 90, c = CR1[Math.floor(rr() * CR1.length)]; s += `<ellipse cx="${F(p[0])}" cy="${F(p[1] - k * .12)}" rx="${F(k * .26)}" ry="${F(k * .11)}" fill="${c}"/><ellipse cx="${F(p[0] - k * .03)}" cy="${F(p[1] - k * .15)}" rx="${F(k * .17)}" ry="${F(k * .06)}" fill="${mix(c, "#e8b878", .4)}"/>`; });
    const a = at(0, 4.08), b = at(len, 4.08), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / rad, mid = at(len / 2, 4.08), k = FL / 88;
    s += `<text x="${F(mid[0])}" y="${F(mid[1])}" transform="rotate(${F(ang)} ${F(mid[0])} ${F(mid[1])})" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${F(k * .62)}" letter-spacing="${F(k * .1)}" fill="${NIGHT ? "#f0c868" : GILT}">BAKERY · PIES</text>`; }
  if (NIGHT) {
    s += `<g style="mix-blend-mode:screen">`;
    lamps.forEach(([x, z, y]) => { const q = w.proj([x, y, z]), k = FL / z, b = pr(x, z); s += `<circle cx="${F(q[0])}" cy="${F(q[1])}" r="${F(Math.max(5, k * 1.5))}" fill="url(#bbGlow)"/><ellipse cx="${F(b[0])}" cy="${F(b[1])}" rx="${F(k * 3.4)}" ry="${F(k * .6)}" fill="url(#bbWarm)" opacity=".8"/>`;
      s += `<rect x="${F(b[0] - k * .24)}" y="${F(b[1])}" width="${F(k * .48)}" height="${F(Math.min(H - b[1], k * (y + EYE) * .95))}" fill="#ffc878" opacity=".16" filter="url(#bbSoft)"/>`; });
    // the bakery throws its light across the wet road
    { const c = at2(CL, CR, .5, 2.4), k = FL / 88; s += `<ellipse cx="${F(c[0])}" cy="${F(c[1])}" rx="${F(k * 15)}" ry="${F(k * 3.2)}" fill="url(#bbWarm)" opacity=".85"/><rect x="${F(c[0] - k * 5.6)}" y="${F(WY + 40)}" width="${F(k * 11.2)}" height="${F(H - WY - 40)}" fill="#ffb868" opacity=".1" filter="url(#bbSoft)"/>`; }
    s += `</g>`;
  }
  // wet leaves and a rim of grit at the bottom corners, under the cards
  { const corner = (x0, x1) => { let g = ""; for (let i = 0; i < 80; i++) { const cx = x0 + r() * (x1 - x0), cy = 680 + r() * 40; g += `<ellipse cx="${F(cx)}" cy="${F(cy)}" rx="${F(6 + r() * 7)}" ry="${F(2 + r() * 2.2)}" fill="${T(LEAF[Math.floor(r() * LEAF.length)])}" transform="rotate(${F((r() - .5) * 60)} ${F(cx)} ${F(cy)})"/>`; } return g; }; s += corner(0, 340) + corner(2200, 2560); }
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#bbLight)" style="mix-blend-mode:soft-light"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#bbPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  function at2(A, B, t, y) { return w.proj([A[0] + (B[0] - A[0]) * t, y, A[1] + (B[1] - A[1]) * t]); }
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
