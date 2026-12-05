/* First Sunrise Lake: the first sunrise of the year over a frozen lake. The sun has
   just cleared a low wooded saddle in the far hills; its gold glade runs down the
   wind-swept lanes of clear black ice between drifts of snow. A point of snow-laden
   white pines and hoarfrosted birches closes the left; on the right a snowy shore
   carries an overturned rowboat, the stubs of an old dock in the ice and, further up,
   a small village with a white steepled church and chimney smoke. A pressure ridge of
   tumbled ice slabs crosses the lake, a fox's tracks wander over the snow, and a
   skein of geese crosses the dawn.
   opts.time === "night": New Year's Eve at midnight: stars, a waning moon over the
   saddle, the village windows lit, small fireworks over the church and their
   reflections in the clear ice.
   The land is a world3d() model (reference/scene-helpers.js); the hills are a raster.
   Needs rng(), mix(), world3d(), noise2(), mountainField(), rgbTone().
   opts.part = "sky" | "clouds" | "land".                                          */
function firstSunriseLakeArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 1271;
  const r = rng(seed), rs = rng(seed + 3), rl = rng(seed + 11), rg = rng(seed + 23);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 438, EYE = 2.4, FL = 2300;
  const SX = NIGHT ? 1080 : 1330, SY = NIGHT ? 268 : 386;           // sun at dawn, moon at midnight
  const T = c => NIGHT ? mix(mix(c, "#7c86b4", .42), "#0a1234", .6) : c;
  const HZ = NIGHT ? "#1e2a58" : "#f0c4b0", RIM = NIGHT ? "#b8c6f0" : "#ffd6a6", LAMP = "#ffc868", SHADE = NIGHT ? "#060a1e" : "#6a669c";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const cl = v => Math.max(0, Math.min(.999, v));
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .8 + rr() * .35; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02041a"/><stop offset=".5" stop-color="#081640"/><stop offset=".86" stop-color="#18285c"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#34558f"/><stop offset=".3" stop-color="#6f7fb6"/><stop offset=".58" stop-color="#cfa0b6"/><stop offset=".82" stop-color="#f4b88e"/><stop offset="1" stop-color="#ffdcaa"/>`;
  const light = NIGHT
    ? `<stop offset="0" stop-color="#dfe8ff" stop-opacity=".42"/><stop offset=".18" stop-color="#b8c8f0" stop-opacity=".14"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff6dc" stop-opacity=".95"/><stop offset=".12" stop-color="#ffe2a8" stop-opacity=".55"/><stop offset=".4" stop-color="#ffc890" stop-opacity=".18"/><stop offset="1" stop-color="#ffc890" stop-opacity="0"/>`;
  let s = `<defs id="fsDefs">
    <linearGradient id="fsSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="fsLight" cx="${SX}" cy="${SY}" r="${NIGHT ? 700 : 1200}" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="fsMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".8"/><stop offset="1" stop-color="${HZ}" stop-opacity=".2"/></linearGradient>
    <linearGradient id="fsIce" x1="0" y1="${WY}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">${NIGHT
      ? `<stop offset="0" stop-color="#2a3866"/><stop offset=".25" stop-color="#16224a"/><stop offset="1" stop-color="#070c24"/>`
      : `<stop offset="0" stop-color="#f8cc98"/><stop offset=".1" stop-color="#d8a4ac"/><stop offset=".4" stop-color="#8a88b0"/><stop offset="1" stop-color="#3c4a74"/>`}</linearGradient>
    <linearGradient id="fsGlade" x1="0" y1="${WY}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${NIGHT ? "#e8eeff" : "#fff4d0"}" stop-opacity=".95"/><stop offset=".5" stop-color="${NIGHT ? "#b8c8f0" : "#ffc878"}" stop-opacity=".5"/><stop offset="1" stop-color="${NIGHT ? "#8090c0" : "#ff9a58"}" stop-opacity=".15"/></linearGradient>
    <radialGradient id="fsGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".9"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <radialGradient id="fsSheen" cx="${SX}" cy="${WY + 40}" r="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${NIGHT ? "#c8d4ff" : "#ffd8a0"}" stop-opacity="${NIGHT ? .3 : .7}"/><stop offset=".45" stop-color="${NIGHT ? "#a0b0e0" : "#ffb890"}" stop-opacity="${NIGHT ? .1 : .25}"/><stop offset="1" stop-color="#ffb890" stop-opacity="0"/></radialGradient>
    <clipPath id="fsCW"><rect x="0" y="${WY}" width="${W}" height="${H - WY}"/></clipPath>
    <filter id="fsCloudy" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="3" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="30" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="fsWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .04" numOctaves="4" seed="17" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="4"/></filter>
    <filter id="fsPuff" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2"/></filter>
    <filter id="fsLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="13" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="fsFrost" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="1" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="fsSmear" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.6 .6"/></filter>
    <filter id="fsPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .42  0 0 0 0 .45  0 0 0 .6 0"/></filter>
    <filter id="fsSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="fsBloom" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="14"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#fsSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 950; i++) { const x = rs() * W, y = Math.pow(rs(), 1.25) * 410, big = rs() < .05;
      if (Math.hypot(x - SX, y - SY) < 90) continue;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.7 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 440)))}"/>`; }
    // a waning moon, about 55% lit, its lit limb on the left
    const R = 26;
    s += `<rect width="${W}" height="${H}" fill="url(#fsLight)"/><circle cx="${SX}" cy="${SY}" r="${R + 22}" fill="#cfdcff" opacity=".1"/>`;
    s += `<circle cx="${SX}" cy="${SY}" r="${R}" fill="#1c2650" opacity=".85"/>`;
    s += `<path d="M${SX},${SY - R} A${R},${R} 0 0 0 ${SX},${SY + R} A${F(R * .12)},${R} 0 0 0 ${SX},${SY - R}Z" fill="#f2f0e2" transform="translate(${F(R * .1)},0)"/>`;
    [[-10, -8, 5], [-4, 9, 4], [-14, 6, 3]].forEach(([dx, dy, q]) => s += `<circle cx="${SX + dx}" cy="${SY + dy}" r="${q}" fill="#c8c8b8" opacity=".4"/>`);
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#fsLight)"/>`;
    s += `<g class="rays" opacity=".08" filter="url(#fsSoft)">`;
    for (let k = 0; k < 9; k++) { const a = -Math.PI + .25 + k * .33, L = 1100;
      s += `<path d="M${SX},${SY} L${F(SX + Math.cos(a - .025) * L)},${F(SY + Math.sin(a - .025) * L)} L${F(SX + Math.cos(a + .025) * L)},${F(SY + Math.sin(a + .025) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
    s += `<circle cx="${SX}" cy="${SY}" r="70" fill="#ffe8b8" opacity=".35"/><circle cx="${SX}" cy="${SY}" r="34" fill="#fff4d6"/><circle cx="${SX}" cy="${SY}" r="31" fill="#fffbee"/>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: long stratus bands lit from below by the low sun ---------------- */
  const band = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#fsCloudy)">`, lobes = [];
    for (let k = 0; k < 12; k++) { const t = k / 11; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .015 * (.5 + rs() * .8), w * (.045 + rs() * .035)]); }
    if (NIGHT) { c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .02)}" fill="#16204a" opacity=".7"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly + R * .1)}" rx="${F(R * 1.3)}" ry="${F(R * .2)}" fill="#3a4a7e" opacity=".45"/>`); }
    else { const toward = x < SX ? 1 : -1;
      c += `<ellipse cx="${x}" cy="${F(y)}" rx="${F(w * .56)}" ry="${F(w * .026)}" fill="#8a7aa6" opacity=".75"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly - R * .05)}" rx="${F(R * 1.3)}" ry="${F(R * .3)}" fill="#a68eb4" opacity=".85"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + toward * R * .2)}" cy="${F(ly + R * .2)}" rx="${F(R * 1.05)}" ry="${F(R * .13)}" fill="#f6b48c"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + toward * R * .35)}" cy="${F(ly + R * .27)}" rx="${F(R * .55)}" ry="${F(R * .06)}" fill="#ffe2b0"/>`); }
    return c + `</g></g>`; };
  s += band(520, 150, 760, "drift1") + band(1250, 236, 520, "drift2") + band(2000, 120, 820, "drift3") + band(1720, 300, 380, "drift1") + band(260, 290, 420, "drift2");
  if (!NIGHT) {   // a skein of Canada geese crossing the dawn, dark against the sky
    s += `<g class="birds" fill="none" stroke="#2c2838" stroke-linecap="round" opacity=".85">`;
    for (let i = 0; i < 11; i++) { const arm = i % 2 ? 1 : -1, j = Math.ceil(i / 2), x = 1060 + j * 26, y = 196 + arm * j * 13 + j * 6, k = .9 - j * .04;
      s += `<path d="M${F(x - 10 * k)},${F(y - 1 * k)} q${F(5 * k)},${F(-5 * k)} ${F(10 * k)},${F(1 * k)} q${F(5 * k)},${F(-5 * k)} ${F(10 * k)},${F(-1 * k)}" stroke-width="${F(2.2 * k)}"/>`; }
    s += `</g>`;
  }
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const LV = NIGHT ? [-.25, .45, .85] : [.05, .3, .95];          // the light comes from ahead (sunrise) or the moon
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LV, tone: T, fog: HZ, fogK: .00028,
    shadow: SHADE, rim: RIM, shade: .5, hi: .3, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 5), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;

  // shores: the wooded point on the left, the village shore on the right, the far shore, our own bank
  const xL = z => -.27 * z - 5 + 9 * Math.sin(z / 47) + 4 * Math.sin(z / 13);
  const xR = z => .16 * z + 8 + 4 * Math.sin(z / 33) + 2 * Math.sin(z / 9);
  const zF = x => 1120 + 110 * Math.sin(x / 310 + .4) + 40 * Math.sin(x / 97);
  const zN = x => 15 + Math.max(0, Math.abs(x) - 5) * 1.35 + 1.2 * Math.sin(x / 3);
  const dist = (x, z) => Math.max(xL(z) - x, x - xR(z), z - zF(x), zN(x) - z);
  const MF = mountainField({ seed: 1277, scale: 1100, oct: 6, warp: .35, peaks: [
    { x: -900, z: 2600, h: 128, rx: 900, rz: 700 }, { x: 1300, z: 2900, h: 138, rx: 1000, rz: 800 },
    { x: -3300, z: 5200, h: 250, r: 1800 }, { x: 3900, z: 5600, h: 270, r: 2000 }, { x: 600, z: 1900, h: 46, rx: 700, rz: 500 } ] });
  const hills = (x, z) => { const d = z - zF(x); return d <= 0 ? 0 : MF(x, z) * sm(d / 420) + 16 * sm(d / 140); };
  const hT = (x, z) => { const d = dist(x, z);
    if (d < 0) {   // on the lake: wind-swept snow drifts; where this dips below 0 the bare ice shows
      const n = N1(x / 46, z / 13) * .8 + N2(x / 9, z / 4) * .25 - .06 - .25 * sm((z - 300) / 600) + .35 * sm((zN(x) + 14 - z) / 14);
      return Math.max(-.2, .05 * n); }
    return .12 + .9 * sm(d / 6) + 2.2 * sm(d / 50) * (.6 + .5 * N3(x / 30, z / 30)) + .25 * N2(x / 5, z / 5) * sm(d / 4) + hills(x, z); };

  /* the hills beyond the far shore: snowy fields and bare purple-grey woods with pine patches */
  const WOOD = hexRGB("#6a5a6e"), PINE = hexRGB("#2e4038"), SNOWC = hexRGB("#f4f0f6"), SNOWB = hexRGB("#c8c4dc");
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
  const hillCol = (x, y, z, n, ao) => { const k = N3(x / 160, z / 160) * .6 + N1(x / 50, z / 50) * .3, steep = 1 - n[1];
    const woods = sm((k + .05 + steep * 2.5) / .25), tex = N2(x / 7, z / 7) * .5 + N2(x / 2.6, z / 2.6) * .3;
    let c = lerp(lerp(SNOWC, SNOWB, .3 - ao * .6), WOOD.map(v => v * (1 + tex * .4)), woods * (.8 + tex * .2));
    if (N1(x / 70 + 9, z / 70) > .35) c = lerp(c, PINE.map(v => v * (1 + tex * .5)), woods * .85);
    return c; };
  w.raster({ tag: "hills", z0: 1000, z1: 12000, step: .0011, minStep: 1, scale: .75, top: 180, bottom: WY + 12, h: (x, z) => { const d = z - zF(x); return d <= 0 ? -1 : hills(x, z) + .9; },
    col: hillCol, tone: rgbTone(T), fog: HZ, fogK: .00026, amb: NIGHT ? .55 : .5, light: LV });

  /* snow: shores, our bank and the drifts on the lake (the bare lanes are clipped out at y = 0) */
  w.terrain({ x0: z => -z * .6 - 12, x1: z => z * .6 + 12, z0: 6, z1: 1350, nx: 190, nz: 120, shade: .14, h: hT,
    col: (x, y, z) => { const d = dist(x, z), n = N3(x / 12, z / 12) * .5 + N2(x / 3, z / 3) * .3;
      if (d < 0) return mix(mix("#f2f0f8", "#cfd0e6", sm(.45 - n)), "#e8e2ee", Math.abs(N1(x / 4, z / 2)) * .3);
      return mix(mix("#fbfaff", "#cdcde4", sm(.5 - n * .9) * .6), "#e4dcec", Math.abs(N1(x / 2, z / 2)) * .25); } });

  /* ---------- trees ---------- */
  const sideOf = px => px < SX ? 1 : -1;                     // the lit edge faces the sun/moon
  const G = ["#0e2220", "#16342c", "#1f4638", "#2c5a48", "#3e7060", "#52866e"];
  const pine = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), ls = sideOf(px);
    const n = hp > 150 ? 10 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    const SN = [C("#fffaf4"), C("#ece4f2"), C("#b8b4d6"), C("#9090bc")];
    let g = `<path d="M${F(px - hp * .022)},${F(py)} L${F(px - hp * .009)},${F(py - hp * .4)} L${F(px + hp * .009)},${F(py - hp * .4)} L${F(px + hp * .022)},${F(py)}Z" fill="${C("#3a2a26")}"/>`;
    const lean = (rr() - .5) * hp * .03;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n, apx = px + lean * (1 - i / n), y0 = py - hp * (1 - i * (.86 / n)), th = hp * (.86 / n) * 1.9;
      const wd = hp * (.07 + .2 * t) * (.8 + rr() * .4) * (i % 2 ? 1.08 : .92), y1 = y0 + th, m = hp > 70 ? 7 : 4, jag = [];
      for (let j = 0; j <= m; j++) { const u = j / m; jag.push([apx + wd - 2 * wd * u + (rr() - .5) * wd * .1, y1 - th * .05 + (j % 2 ? -th * .16 : th * .05) * (j && j < m ? 1 : .3) + (rr() - .5) * th * .06]); }
      const eR = [apx + wd * .5, y0 + th * .5], eL = [apx - wd * .5, y0 + th * .5];
      g += `<path d="M${F(apx)},${F(y0)} L${F(eR[0])},${F(eR[1])} ${jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ")} L${F(eL[0])},${F(eL[1])}Z" fill="${C(G[1])}"/>`;
      const half = ls > 0 ? jag.slice(0, Math.floor(m / 2) + 1) : jag.slice(Math.ceil(m / 2)).reverse();
      g += `<path d="M${F(apx)},${F(y0)} L${F(ls > 0 ? eR[0] : eL[0])},${F(eR[1])} ${half.map(p => `L${F(p[0])},${F(p[1])}`).join(" ")} L${F(apx)},${F(y1)}Z" fill="${C(G[3])}" opacity=".75"/>`;
      g += `<path d="M${F(jag[0][0])},${F(jag[0][1])} ${jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ")} L${F(apx)},${F(y1 - th * .22)}Z" fill="${C(G[0])}" opacity=".5"/>`;
      // snow resting on the tier: rim-lit on the sun side, lilac in shade, lumps along the skirt
      const sR = [apx + wd * .6, y0 + th * .58], sL = [apx - wd * .6, y0 + th * .58];
      g += `<path d="M${F(apx)},${F(y0)} L${F(sR[0])},${F(sR[1])} L${F(apx + wd * .32)},${F(y0 + th * .48)} L${F(apx + wd * .08)},${F(y0 + th * .6)} L${F(apx - wd * .2)},${F(y0 + th * .48)} L${F(apx - wd * .38)},${F(y0 + th * .58)} L${F(sL[0])},${F(sL[1])}Z" fill="${SN[2]}"/>`;
      const sl = ls > 0 ? sR : sL;
      g += `<path d="M${F(apx)},${F(y0)} L${F(sl[0])},${F(sl[1])} L${F(apx + ls * wd * .34)},${F(y0 + th * .5)} L${F(apx + ls * wd * .12)},${F(y0 + th * .44)} L${F(apx)},${F(y0 + th * .3)}Z" fill="${SN[0]}"/>`;
      if (hp > 60) for (let q = 0; q < 3; q++) { const u = (q - 1) * .55 + (rr() - .5) * .2;
        g += `<path d="${blobP(apx + wd * u * .9, y1 - th * .12, wd * (.14 + rr() * .1), th * .07, 6, rr)}" fill="${u * ls > 0 ? SN[0] : SN[1]}"/>`; }
      if (hp > 120) for (let q = 0; q < 8; q++) { const u = rr() * 2 - 1, v = .25 + rr() * .6;
        g += `<path d="M${F(apx + u * wd * v * .85)},${F(y0 + th * v * .95)} l${F((u < 0 ? -1 : 1) * wd * .1)},${F(th * .09)}" stroke="${C(u * ls > 0 ? G[5] : G[2])}" stroke-width="${F(Math.max(.6, hp * .004))}" stroke-linecap="round"/>`; }
    }
    return `<g filter="url(#fsLeafy)">${g}</g>`; };
  /* a hoarfrosted birch clump: white stems with dark lenticels, a fine crown of rimed twigs */
  const birch = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog)), ls = sideOf(px);
    const stems = 1 + Math.floor(rr() * 3), lev = [[], [], [], [], [], []];
    let g = `<ellipse cx="${F(px)}" cy="${F(py + 1)}" rx="${F(hp * .18)}" ry="${F(Math.max(1, hp * .02))}" fill="${NIGHT ? "#02061a" : "#5a5898"}" opacity=".3"/>`;
    const br = (x, y, a, L, d) => { const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
      lev[Math.min(5, d)].push(`M${F(x)},${F(y)}L${F(x2)},${F(y2)}`);
      if (d >= 5 || L < 2.2) return;
      const k = d < 2 ? 3 : 2;
      for (let i = 0; i < k; i++) br(x2, y2, a + (i - (k - 1) / 2) * (.55 + rr() * .3) + (rr() - .5) * .3 - (a + Math.PI / 2) * .12, L * (.62 + rr() * .14), d + 1); };
    let trunks = "", marks = "";
    for (let k = 0; k < stems; k++) {
      const bx = px + (k - (stems - 1) / 2) * hp * .05, lean = (k - (stems - 1) / 2) * .12 + (rr() - .5) * .08, hh = hp * (.66 + rr() * .1);   // the crown adds the rest
      const tx = bx + Math.sin(lean) * hh, ty = py - Math.cos(lean) * hh, tw = Math.max(1, hp * .018);
      trunks += `<path d="M${F(bx - tw)},${F(py)} L${F(tx - tw * .25)},${F(ty)} L${F(tx + tw * .25)},${F(ty)} L${F(bx + tw)},${F(py)}Z" fill="${C("#ece6ee")}"/>`;
      trunks += `<path d="M${F(bx - ls * tw)},${F(py)} L${F(tx - ls * tw * .25)},${F(ty)} L${F(tx)},${F(ty)} L${F(bx)},${F(py)}Z" fill="${C("#9c98b6")}" opacity=".8"/>`;
      if (hp > 50) for (let i = 0; i < hh / 9; i++) { const u = rr(), mx = bx + (tx - bx) * u, my = py + (ty - py) * u;
        marks += `<path d="M${F(mx - tw * (1 - u * .7))},${F(my)} l${F(tw * (1.2 - u * .8))},${F(-1 - rr())}" stroke="${C("#2c2630")}" stroke-width="${F(Math.max(.7, hp * .004))}" opacity=".8"/>`; }
      for (let i = 0; i < 5 + Math.floor(rr() * 3); i++) { const u = .35 + rr() * .55, mx = bx + (tx - bx) * u, my = py + (ty - py) * u, sd = i % 2 ? 1 : -1;
        br(mx, my, -Math.PI / 2 + lean + sd * (.5 + rr() * .5), hh * (.2 + rr() * .14) * (1.1 - u * .4), 1); }
      br(tx, ty, -Math.PI / 2 + lean, hh * .14, 2); }
    const W0 = [0, Math.max(1, hp * .012), Math.max(.8, hp * .008), Math.max(.6, hp * .005), Math.max(.5, hp * .0035), Math.max(.4, hp * .0025)];
    let crown = "";
    for (let d = 1; d < 6; d++) if (lev[d].length) crown += `<path d="${lev[d].join("")}" stroke="${C(d < 3 ? "#c8c2d2" : "#f2eef6")}" stroke-width="${F(W0[d])}" fill="none" stroke-linecap="round" opacity="${d < 3 ? .95 : .8}"/>`;
    // rime catching the light along the sun side of the crown
    if (!NIGHT || fog < .5) crown += `<path d="${lev[5].filter(() => rr() < .5).join("")}" stroke="${NIGHT ? "#dce4ff" : C("#ffe4c4")}" stroke-width="${F(W0[5] * 1.4)}" fill="none" stroke-linecap="round" opacity=".6" transform="translate(${F(ls * W0[2])},0)"/>`;
    return g + trunks + marks + `<g filter="url(#fsFrost)">${crown}</g>`; };
  /* far trees as tiny sprites: a bare hardwood fan or a snowy spire */
  const farBare = (px, py, sz, fog) => { const c = T(mix("#5c4c60", HZ, fog)); let d = `M${F(px)},${F(py)}L${F(px)},${F(py - sz)}`;
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .3, y0 = py - sz * (.35 + r() * .3); d += `M${F(px)},${F(y0)}L${F(px + Math.cos(a) * sz * .5)},${F(y0 + Math.sin(a) * sz * .55)}`; }
    return `<path d="${d}" stroke="${c}" stroke-width="${F(Math.max(.6, sz * .05))}" fill="none" opacity=".85"/>`; };
  const farSpire = (px, py, sz, fog) => { const c = T(mix("#203a30", HZ, fog)), sn = T(mix("#f2eef6", HZ, fog * .8)), q = sz * .3;
    // three jagged tiers (each a little skirt), a snow streak on each tier's upper face
    let g = "";
    [[0, .42, .5], [.28, .74, .78], [.56, 1, 1]].forEach(([t0, t1, wk]) => { const ya = py - sz * (1 - t0), yb = py - sz * (1 - t1) * .98, wv = q * wk;
      g += `<path d="M${F(px)},${F(ya)} L${F(px + wv)},${F(yb)} L${F(px + wv * .3)},${F(yb - sz * .05)} L${F(px - wv * .2)},${F(yb + sz * .01)} L${F(px - wv)},${F(yb - sz * .02)}Z" fill="${c}"/>`;
      g += `<path d="M${F(px)},${F(ya)} L${F(px - wv * .75)},${F(yb - sz * .06)} L${F(px + wv * .4)},${F(ya + (yb - ya) * .55)}Z" fill="${sn}" opacity=".55"/>`; });
    return g; };

  const cap = (x, z, y0) => { const X = sx(x, z); return (X < 900 || X > 1500) ? (WY - 266) * z / FL + EYE - y0 : 99; };
  const ok = [];
  const free = (x, z, R) => ok.every(([a, b, q]) => Math.hypot(x - a, z - b) > R + q);
  const tree = (x, z, kind, hM) => { const y0 = hT(x, z); if (y0 < .25) return;
    hM = Math.min(hM, cap(x, z, y0)); if (hM < 3) return;
    const rr = rng(seed + Math.round(x * 7.1 + z * 13.3));
    w.sprite({ x, z, y: y0 - .1, tag: "shore", fn: (px, py, k, fog) => { const hp = hM * k;
      if (hp < 14) return kind === "pine" ? farSpire(px, py, hp, fog) : farBare(px, py, hp, fog);
      return kind === "pine" ? pine(px, py, hp, fog, rr) : birch(px, py, hp, fog, rr); } }); };

  // the left point: white pines with birch clumps along its lake edge
  for (let k = 0; k < 1400 && ok.length < 170; k++) { const z = 34 + Math.pow(r(), 1.25) * 1000, x = xL(z) - 1.5 - Math.pow(r(), .9) * (z * .45 + 20);
    if (sx(x, z) < -80 || !free(x, z, 2) || dist(x, z) < 1.2) continue;
    ok.push([x, z, 1.6]); const edge = dist(x, z) < 9;
    tree(x, z, edge && r() < .6 ? "birch" : r() < .75 ? "pine" : "birch", edge ? 10 + r() * 6 : 14 + r() * 9); }
  // the right shore up to the village
  const nL = ok.length;
  for (let k = 0; k < 1400 && ok.length < nL + 150; k++) { const z = 70 + Math.pow(r(), 1.2) * 1000, x = xR(z) + 1.5 + Math.pow(r(), .9) * (z * .42 + 20);
    if (sx(x, z) > W + 80 || !free(x, z, 2) || dist(x, z) < 1.2) continue;
    if (z > 470 && z < 720 && x < xR(z) + 150) continue;           // the village sits here
    if (z < 720 && sx(x, z) > 1660 && sx(x, z) < 2280 && r() < .9) continue;   // and stays in view
    if (z < 230 && r() < .85) continue;                             // the boat bank stays open
    ok.push([x, z, 1.6]); tree(x, z, r() < .55 ? "pine" : "birch", 11 + r() * 9); }
  // the far shore's woods, a band at the foot of the hills
  for (let k = 0; k < 4200; k++) { const x = (r() - .5) * 2600, z = zF(x) + 6 + Math.pow(r(), 1.7) * 260, X = sx(x, z);
    if (X < -20 || X > W + 20) continue;
    const y0 = hT(x, z), hM = (7 + r() * 13) * (.7 + .5 * (N2(x / 60, z / 60) * .5 + .5));
    w.sprite({ x, z, y: y0 - .3, tag: "shore", fn: (px, py, kk, fog) => r() < .4 ? farSpire(px, py, hM * kk * .95, fog) : farBare(px, py, hM * kk, fog) }); }

  /* ---------- the village up the right shore: houses, a white church ---------- */
  const houses = [];
  const onGround = o => { const { P } = w.frame({ ...o, y: 0 }), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => P([a * o.w / 2, 0, b * o.d / 2]));
    const hs = c.map(p => hT(p[0], p[2])), top = Math.max(...hs), low = Math.min(...hs); return { ...o, y: top, fy: low - top - .3 }; };
  const village = [[118, 520, -18], [142, 548, -8], [104, 592, -24], [170, 600, 6], [136, 640, -14], [196, 668, -2], [118, 690, -20], [226, 560, 10]];
  village.forEach(([x, z, yaw], i) => { const base = w.randomHouse(rl, { x, z, yaw, rng: rl, kind: i === 3 ? "grand" : "village" });
    const o = onGround({ ...base, roof: mix("#f2f0f8", base.roof, .15), shingle: false });
    w.house(o); houses.push(o); });
  // the church: a white meeting house, its tower and spire on the lake end
  { const o = onGround({ x: 160, z: 516, yaw: -12, w: 9, d: 15, h: 6.4, rh: 4.2, gable: true, wall: "#f4f0ea", roof: "#eef0f8", trim: "#f8f6f0", shingle: false, door: .5, doorC: "#6a1e1a", rng: rl, winTall: 1.3 });
    w.house(o); houses.push(o);
    const { P } = w.frame({ x: o.x, z: o.z, y: o.y, yaw: o.yaw }), tb = P([0, 0, -8.2]);
    w.box({ x: tb[0], z: tb[2], y: o.y, yaw: o.yaw, w: 3.6, d: 3.6, h: 13.5, c: "#f4f0ea", top: "#eef0f8", bias: -1,
      dec: (fc, Pf) => { if (NIGHT) fc[0].dec = [{ P: [Pf([-.6, 10.2, -1.84]), Pf([.6, 10.2, -1.84]), Pf([.6, 12, -1.84]), Pf([-.6, 12, -1.84])], c: LAMP, glow: true }];
        else fc[0].dec = [{ P: [Pf([-.6, 10.2, -1.84]), Pf([.6, 10.2, -1.84]), Pf([.6, 12, -1.84]), Pf([-.6, 12, -1.84])], c: "#3a3a48" }]; } });
    w.box({ x: tb[0], z: tb[2], y: o.y + 13.5, yaw: o.yaw, w: 2.6, d: 2.6, h: 2.4, c: "#f4f0ea", top: "#eef0f8", bias: -1.1 });
    w.cyl({ x: tb[0], z: tb[2], y: o.y + 15.9, r0: 1.5, r1: 0, h: 9, n: 8, c: "#eeeef4", bias: -1.2, rot: .2 }); }
  const chimneys = houses.filter(o => o.chim !== undefined).map(o => { const { P } = w.frame({ x: o.x, z: o.z, y: o.y, yaw: o.yaw }), B = o.gable ? o.d / 2 : o.w / 2, along = (o.chim - .5) * 2 * B * .8;
    return w.proj(P(o.gable ? [0, o.h + o.rh + 1.1, along] : [along, o.h + o.rh + 1.1, 0])); });

  /* ---------- the boat bank: an overturned rowboat in the snow, the old dock's stubs in the ice ---------- */
  { const bx = 31, bz = 92, by = hT(bx, bz);
    w.sprite({ x: bx, z: bz, y: by, tag: "shore", fn: (px, py, k) => { const L = 3.8 * k, Hh = .62 * k;
      let g = `<ellipse cx="${F(px)}" cy="${F(py + 1)}" rx="${F(L * .58)}" ry="${F(Math.max(1.5, k * .12))}" fill="${NIGHT ? "#02061a" : "#5a5898"}" opacity=".35"/>`;
      g += `<path d="M${F(px - L / 2)},${F(py)} Q${F(px - L * .46)},${F(py - Hh)} ${F(px - L * .1)},${F(py - Hh * 1.05)} L${F(px + L * .3)},${F(py - Hh)} Q${F(px + L * .52)},${F(py - Hh * .9)} ${F(px + L / 2)},${F(py - Hh * .1)} L${F(px + L / 2)},${F(py)}Z" fill="${T("#2e6a5e")}"/>`;
      g += `<path d="M${F(px - L / 2)},${F(py)} L${F(px + L / 2)},${F(py)} L${F(px + L / 2)},${F(py - Hh * .18)} L${F(px - L * .49)},${F(py - Hh * .18)}Z" fill="${T("#9a2e26")}"/>`;
      for (let i = 1; i < 4; i++) g += `<path d="M${F(px - L * .47)},${F(py - Hh * (.18 + i * .2))} Q${F(px)},${F(py - Hh * (.25 + i * .22))} ${F(px + L * .48)},${F(py - Hh * (.12 + i * .2))}" stroke="${T("#1e4a42")}" stroke-width="${F(Math.max(.6, k * .03))}" fill="none"/>`;
      g += `<path d="M${F(px - L * .42)},${F(py - Hh * .72)} Q${F(px - L * .3)},${F(py - Hh * 1.18)} ${F(px - L * .1)},${F(py - Hh * 1.2)} L${F(px + L * .3)},${F(py - Hh * 1.14)} Q${F(px + L * .45)},${F(py - Hh * 1.1)} ${F(px + L * .48)},${F(py - Hh * .7)} Q${F(px)},${F(py - Hh * .9)} ${F(px - L * .42)},${F(py - Hh * .72)}Z" fill="${T("#f6f2fa")}"/>`;
      g += `<path d="M${F(px - L * .38)},${F(py - Hh * .9)} Q${F(px)},${F(py - Hh * 1.16)} ${F(px + L * .4)},${F(py - Hh * 1.02)}" stroke="${T("#ffffff")}" stroke-width="${F(Math.max(.8, k * .05))}" fill="none" opacity=".8"/>`;
      return g; } }); }
  [[24, 112, 1.1], [20.5, 113, .7], [17, 114, 1.25], [13.6, 115, .55], [10.2, 116.5, .95]].forEach(([x, z, hh], i) => {
    w.cyl({ x, z, y: -.3, r0: .16, r1: .14, h: hh + .3, n: 7, c: "#4a3a30", top: "#f4f2fa", bias: -.1, rot: i });
    w.cyl({ x, z, y: .01, r0: .34, r1: .2, h: .12, n: 9, c: "#e8e6f2", bias: -.2 }); });

  /* ---------- the pressure ridge: tumbled ice slabs across the lake ---------- */
  { const zr = x => 175 + 26 * Math.sin(x / 41 + 1) + 10 * Math.sin(x / 13);
    for (let x = xL(175) + 2; x < xR(175) - 2; x += .45 + r() * .5) { const z = zr(x) + (r() - .5) * 1.2, hh = .25 + r() * .55 * (.5 + .5 * Math.abs(N2(x / 20, 1))), wd = .4 + r() * .7, tilt = (r() - .5) * 1.1, rr = rng(seed + Math.round(x * 31));
      w.sprite({ x, z, y: 0, fn: (px, py, k, fog) => { const a = wd * k, b = hh * k, ls = sideOf(px), tx = Math.sin(tilt) * b;
        const P0 = [px - a / 2, py], P1 = [px + a / 2, py], P2 = [px + a / 2 + tx + (rr() - .5) * a * .2, py - b * (.7 + rr() * .3)], P3 = [px - a / 2 + tx, py - b];
        const blue = T(mix(NIGHT ? "#6878b0" : "#8aa8d0", HZ, fog * .6)), face = T(mix(NIGHT ? "#4a5890" : "#a8c4e4", HZ, fog * .6));
        let g = `<path d="M${F(P0[0])},${F(P0[1])} L${F(P1[0])},${F(P1[1])} L${F(P2[0])},${F(P2[1])} L${F(P3[0])},${F(P3[1])}Z" fill="${blue}"/>`;
        g += `<path d="M${F(ls > 0 ? P1[0] : P0[0])},${F(py)} L${F(ls > 0 ? P2[0] : P3[0])},${F(ls > 0 ? P2[1] : P3[1])} L${F(px + tx * .5)},${F(py - b * .85)} L${F(px)},${F(py)}Z" fill="${face}" opacity=".85"/>`;
        g += `<path d="M${F(P3[0])},${F(P3[1])} L${F(P2[0])},${F(P2[1])} L${F(P2[0] - a * .05)},${F(P2[1] + b * .16)} L${F(P3[0] + a * .05)},${F(P3[1] + b * .2)}Z" fill="${T(mix("#fbf8ff", HZ, fog * .5))}"/>`;
        if (!NIGHT && ls * (px - SX) < 0) g += `<path d="M${F(P3[0])},${F(P3[1])} L${F(P2[0])},${F(P2[1])}" stroke="#ffe0b0" stroke-width="${F(Math.max(.6, k * .03))}" opacity=".8"/>`;
        return `<g filter="url(#fsLeafy)">${g}</g>`; } }); } }

  /* ---------- fox tracks wandering out from the boat bank ---------- */
  { let x = 27, z = 84, a = Math.PI * .92;
    for (let i = 0; i < 380 && z < 260; i++) { a += Math.sin(i / 23) * .05 + (r() - .5) * .04; x += Math.cos(a) * .55 * 0 + Math.cos(a) * .5; z += Math.abs(Math.sin(a)) * .5 + .32;
      const xx = x + (i % 2 ? .07 : -.07), y = Math.max(.02, hT(xx, z)) + .005;
      if (hT(xx, z) < 0) continue;
      w.sprite({ x: xx, z, y, bias: .5, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(Math.max(.5, k * .05))}" ry="${F(Math.max(.35, k * .02))}" fill="${NIGHT ? "#0a1030" : "#7a74aa"}" opacity=".7"/>` }); } }

  /* ---------- our bank: frosted reeds and grass stalks in the lower corners ---------- */
  for (let k = 0; k < 520; k++) { const x = (r() - .5) * 70, z = 8 + r() * 40; if (dist(x, z) < .4 || Math.abs(sx(x, z) - 1280) < 380) continue;
    const reed = r() < .35;
    w.sprite({ x, z, y: hT(x, z) - .05, fn: (px, py, kk) => { const hh = (reed ? .9 + r() * .7 : .25 + r() * .3) * kk; let g = "";
      for (let i = 0; i < (reed ? 3 : 4); i++) { const bx = px + (r() - .5) * hh * .3, bend = (-3 + r() * 6) * (hh / 60);
        g += `<path d="M${F(bx)},${F(py)} q${F(bend * 4)},${F(-hh * .6)} ${F(bend * 8)},${F(-hh)}" stroke="${T(r() < .5 ? "#c8a872" : "#8a7050")}" stroke-width="${F(Math.max(1, kk * (reed ? .02 : .012)))}" fill="none" stroke-linecap="round"/>`;
        if (reed && i === 0) g += `<ellipse cx="${F(bx + bend * 7.4)}" cy="${F(py - hh * .88)}" rx="${F(Math.max(1, kk * .025))}" ry="${F(Math.max(2, kk * .09))}" fill="${T("#6a4a2e")}"/><ellipse cx="${F(bx + bend * 7.4 + kk * .01)}" cy="${F(py - hh * .9)}" rx="${F(Math.max(.6, kk * .014))}" ry="${F(Math.max(1.4, kk * .07))}" fill="${T("#f4eef6")}" opacity=".7"/>`; }
      return `<g filter="url(#fsFrost)">${g}</g>`; } }); }

  /* ---------- wind ripples (sastrugi) on the near snow: a shaded trough under a lit crest ---------- */
  for (let k = 0; k < 420; k++) { const z = 9 + Math.pow(r(), 1.4) * 110, x = (r() * 2 - 1) * z * .6, y = hT(x, z); if (y < .01) continue;
    const L = 1.2 + r() * 3.5;
    w.sprite({ x, z, y, bias: .3, fn: (px, py, kk) => { const a = L * kk, b = Math.max(.6, kk * .03), c = (r() - .5) * a * .1;
      return `<path d="M${F(px - a / 2)},${F(py)} q${F(a / 2)},${F(-b * 1.6 + c)} ${F(a)},${F(c * .5)}" stroke="${T(NIGHT ? "#3a4680" : "#a29cc8")}" stroke-width="${F(b)}" fill="none" opacity=".5" stroke-linecap="round"/>` +
        `<path d="M${F(px - a * .4)},${F(py - b * .9)} q${F(a * .4)},${F(-b * 1.4 + c)} ${F(a * .8)},${F(c * .4 - b * .6)}" stroke="${NIGHT ? "#c8d4ff" : "#fff6ec"}" stroke-width="${F(b * .7)}" fill="none" opacity=".55" stroke-linecap="round"/>`; } }); }

  /* ---------- the ice: sky colour, the mirrored world in the bare lanes, the glade ---------- */
  const isH = o => o.tag === "hills", isS = o => o.tag === "shore";
  // New Year's Eve fireworks over the village (night only); the ice mirrors them
  let FW = "";
  if (NIGHT) { const cols = [["#ffd870", "#fff2c0"], ["#ff6a7a", "#ffd0d8"], ["#7ad0ff", "#e0f4ff"], ["#b8ff8a", "#f0ffe0"]];
    [[1960, 318, 46, 0], [2140, 296, 38, 1], [1840, 344, 30, 2], [2260, 334, 26, 3]].forEach(([cx, cy, R, ci]) => { const [c0, c1] = cols[ci];
      FW += `<circle cx="${cx}" cy="${cy}" r="${F(R * .9)}" fill="${c0}" opacity=".16" filter="url(#fsBloom)"/>`;
      let d = "", dots = "";
      for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2 + rg() * .1, L = R * (.75 + rg() * .3), dr = R * .12 * (1 - Math.cos(a)) * .4;
        d += `M${F(cx + Math.cos(a) * L * .3)},${F(cy + Math.sin(a) * L * .3)}L${F(cx + Math.cos(a) * L)},${F(cy + Math.sin(a) * L + dr)}`;
        dots += `<circle cx="${F(cx + Math.cos(a) * L)}" cy="${F(cy + Math.sin(a) * L + dr)}" r="1.4" fill="${c1}"/>`; }
      FW += `<path d="${d}" stroke="${c0}" stroke-width="1.1" opacity=".75" fill="none" stroke-linecap="round"/>${dots}<circle cx="${cx}" cy="${cy}" r="2.4" fill="${c1}"/>`;
      FW += `<path d="M${cx},${WY - 2} L${F(cx + 3)},${F(cy + R * 1.1)}" stroke="${c0}" stroke-width=".8" opacity=".25" stroke-dasharray="3 5"/>`; }); }
  s += `<rect x="0" y="${WY - 1}" width="${W}" height="${H - WY + 1}" fill="url(#fsIce)"/>`;
  s += `<g clip-path="url(#fsCW)"><g opacity="${NIGHT ? .55 : .6}" filter="url(#fsSmear)">${w.draw({ mirror: true, where: isH })}${w.draw({ mirror: true, where: o => isS(o) && o.key > 1000 })}</g>`;
  if (NIGHT && FW) s += `<g opacity=".4" filter="url(#fsSmear)" transform="matrix(1,0,0,-.85,0,${F(WY * 1.85)})">${FW}</g>`;
  // the glade under the sun/moon, broken into streaks
  { let g = `<g filter="url(#fsSmear)">`;
    for (let y = WY + 2; y < H; y += 2 + (y - WY) * .02) { const t = (y - WY) / (H - WY), ww = 14 + t * 160;
      for (let k = 0; k < 1 + Math.floor(t * 3); k++) { const off = (rg() * 2 - 1) * ww * Math.pow(rg(), .7), L = 10 + rg() * (24 + t * 70);
        g += `<rect x="${F(SX + off - L / 2)}" y="${F(y)}" width="${F(L)}" height="${F(1.2 + t * 2)}" fill="url(#fsGlade)" opacity="${F((.9 - Math.abs(off) / ww * .6) * (1 - t * .3))}"/>`; } }
    s += g + `</g></g>`; }

  // hills, mist at their foot, then everything else
  s += w.draw({ where: isH });
  if (NIGHT && FW) s += FW;
  s += `<g filter="url(#fsWisp)"><rect x="-80" y="${WY - 34}" width="${W + 160}" height="44" fill="url(#fsMist)" opacity="${NIGHT ? .45 : .75}"/></g>`;
  s += w.draw({ where: o => !o.raster });
  // the low sun warming the snow toward it (soft light), a few sparkles on the near drifts
  s += `<rect x="0" y="${WY}" width="${W}" height="${H - WY}" fill="url(#fsSheen)" style="mix-blend-mode:${NIGHT ? "screen" : "soft-light"}"/>`;
  { let sp = `<g class="sparkle">`;
    for (let i = 0; i < 300; i++) { const z = 10 + Math.pow(rg(), 1.5) * 120, x = (rg() * 2 - 1) * z * .55, y = hT(x, z); if (y < 0) continue;
      const p = w.proj([x, y, z]); if (p[1] < WY + 4 || p[1] > 716) continue;
      sp += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(.6 + rg())}" fill="${NIGHT ? "#d8e4ff" : "#fff8e8"}" opacity="${F(.3 + rg() * .5)}"/>`; }
    s += sp + `</g>`; }
  // chimney smoke drifting left, thinning before the text
  { let g = `<g class="smoke" filter="url(#fsPuff)" opacity="${NIGHT ? .22 : .55}">`;
    chimneys.forEach(([cx, cy]) => { for (let i = 0; i < 8; i++) { const t = i / 7;
      g += `<ellipse cx="${F(cx - t * t * 40 + Math.sin(i * 1.4) * 2)}" cy="${F(cy - t * 46)}" rx="${F(2 + t * 9)}" ry="${F(1.6 + t * 5)}" fill="${NIGHT ? "#8890b0" : "#f6ecf0"}" opacity="${F(.7 - t * .55)}"/>`; } });
    s += g + `</g>`; }
  if (NIGHT) houses.forEach(o => { const p = w.proj([o.x, o.y + 2, o.z - o.d / 2 - .5]); s += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(FL / o.z * 3.5)}" fill="url(#fsGlow)" opacity=".4"/>`; });

  /* light + paper */
  s += `<rect width="${W}" height="${H}" fill="url(#fsLight)" style="mix-blend-mode:soft-light"/>`;
  if (NIGHT) s += `<defs><linearGradient id="fsDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".45"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#fsDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#fsPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
