/* Village Skating Pond: a frozen village pond on a winter afternoon.
   A round pond of black-and-white ice fills the middle of the picture: skate scratches
   curve across it, a small hockey goal stands on the ice, and a snowbank rings the shore
   with four lamp posts and strings of bulbs swagged between them. A red warming hut with a
   smoking chimney sits on the left bank, benches on the far bank, bare maples dusted with
   snow; across the pond a village of snow-roofed houses gathers round a white church with a
   steeple, with a wooded wall and one low blue ridge behind.
   All land and objects are placed in metres with world3d().
   opts.time === "night": the same pond under a moon, lamps and bulb strings lit, windows
   glowing, lamp light on the ice.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor(), hexRGB() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function villageSkatingPondArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 8231;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 412, EYE = 4.2, FL = 1750;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .4), "#0a1436", .62) : c;
  const HZ = NIGHT ? "#1c2a56" : "#ecd6c8", RIM = NIGHT ? "#b8c8f0" : "#fff0dc", LAMP = "#ffc868", SHADE = NIGHT ? "#050a1c" : "#7a7aa8";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const cl = v => Math.max(0, Math.min(.999, v));
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .8 + rr() * .35; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02051a"/><stop offset=".5" stop-color="#0a1840"/><stop offset=".86" stop-color="#1c2e62"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#6f94c8"/><stop offset=".42" stop-color="#a9c4e0"/><stop offset=".8" stop-color="#f2dcc8"/><stop offset="1" stop-color="#fbd0a8"/>`;
  const LX = -140, LY = 330;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0cc" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd8a8" stop-opacity=".45"/><stop offset=".6" stop-color="#ffd0a0" stop-opacity=".12"/><stop offset="1" stop-color="#ffd0a0" stop-opacity="0"/>`;
  let s = `<defs id="vpDefs">
    <linearGradient id="vpSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="vpLight" cx="${LX}" cy="${LY}" r="1700" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="vpMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="vpGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <radialGradient id="vpPool"><stop offset="0" stop-color="#ffc070" stop-opacity=".5"/><stop offset=".55" stop-color="#ffb060" stop-opacity=".14"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>
    <radialGradient id="vpMoon"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".5"/><stop offset=".3" stop-color="#9fb8f0" stop-opacity=".16"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
    <filter id="vpCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="vpPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="vpSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="vpWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="vpPuff" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="15" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="vpLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#vpSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 900; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 390, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 420)))}"/>`; }
    s += `<circle cx="1210" cy="150" r="190" fill="url(#vpMoon)"/><circle cx="1210" cy="150" r="30" fill="#f2f0e2"/><circle cx="1200" cy="142" r="6" fill="#c8c8b8" opacity=".45"/><circle cx="1220" cy="160" r="4.5" fill="#c8c8b8" opacity=".4"/><circle cx="1218" cy="136" r="3.5" fill="#c8c8b8" opacity=".35"/>`;
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#vpLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#vpSoft)">`;
    for (let k = 0; k < 6; k++) { const a = -.12 + k * .06, L = 2300;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin winter stratus ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#vpCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .02 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .025)}" fill="#14204a" opacity=".6"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#d8c8d0" opacity=".8"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .42)}" fill="#ecdcdc" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .4)}" fill="#fbf6f0" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#fff0d8"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .7}">` + cloud(540, 120, 420, "drift1") + cloud(1300, 70, 250, "drift2") + cloud(1950, 160, 440, "drift3") + cloud(2420, 80, 230, "drift1") + cloud(200, 220, 240, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const w = world3d({ h: EYE, hy: WY, f: FL, light: NIGHT ? [.3, .8, -.2] : [-.7, .3, -.5], tone: T, fog: HZ, fogK: .00022,
    shadow: SHADE, rim: RIM, shade: .55, hi: .08, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;

  /* ---------- firs ---------- */
  const G = ["#0e2420", "#16382f", "#1f4a3c", "#2b5e4a", "#3c7660", "#4e8c74"];
  const fir = (px, py, hp, fog, rr, o = {}) => {
    const C = c => T(mix(c, HZ, fog));
    const n = hp > 300 ? 13 : hp > 150 ? 11 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    const SN = [C("#f8faff"), C("#e2eaf8"), C("#b6c6e4"), C("#8fa4cc")];
    let g = `<ellipse cx="${F(px + hp * .42)}" cy="${F(py + hp * .01)}" rx="${F(hp * .46)}" ry="${F(Math.max(1, hp * .026))}" fill="${NIGHT ? "#02061a" : "#5a72a8"}" opacity="${NIGHT ? .3 : .3}"/>`;
    g += `<path d="M${F(px - hp * .02)},${F(py)} L${F(px - hp * .008)},${F(py - hp * .35)} L${F(px + hp * .008)},${F(py - hp * .35)} L${F(px + hp * .02)},${F(py)}Z" fill="${C("#3a2a24")}"/>`;
    const lean = (rr() - .5) * hp * .02;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n, apx = px + lean * (1 - i / n), y0 = py - hp * (1 - i * (.88 / n)), th = hp * (.88 / n) * 1.95;
      const wd = hp * (.06 + .215 * t) * (.88 + rr() * .26), y1 = y0 + th;
      const m = hp > 70 ? 7 : 4, jag = [];
      for (let j = 0; j <= m; j++) { const u = j / m; jag.push([apx + wd - 2 * wd * u + (rr() - .5) * wd * .06, y1 - th * .05 + (j % 2 ? -th * .13 : th * .05) * (j && j < m ? 1 : .3) + (rr() - .5) * th * .04]); }
      const eR = [apx + wd * .5, y0 + th * .5], eL = [apx - wd * .5, y0 + th * .5];
      const sil = `M${F(apx)},${F(y0)} L${F(eR[0])},${F(eR[1])} ` + jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(eL[0])},${F(eL[1])}Z`;
      g += `<path d="${sil}" fill="${C(G[1])}"/>`;
      const half = `M${F(apx)},${F(y0)} L${F(eL[0])},${F(eL[1])} ` + jag.slice(Math.ceil(m / 2)).reverse().map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(apx)},${F(y1)}Z`;
      g += `<path d="${half}" fill="${C(G[3])}" opacity=".78"/>`;
      g += `<path d="M${F(jag[0][0])},${F(jag[0][1])} ` + jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(apx)},${F(y1 - th * .2)}Z" fill="${C(G[0])}" opacity=".55"/>`;
      const sR = [apx + wd * .62, y0 + th * .6], sL = [apx - wd * .62, y0 + th * .6];
      const cap = `M${F(apx)},${F(y0)} L${F(sR[0])},${F(sR[1])} L${F(apx + wd * .3)},${F(y0 + th * .5)} L${F(apx + wd * .1)},${F(y0 + th * .62)} L${F(apx - wd * .22)},${F(y0 + th * .5)} L${F(apx - wd * .36)},${F(y0 + th * .6)} L${F(sL[0])},${F(sL[1])}Z`;
      g += `<path d="${cap}" fill="${SN[2]}"/>`;
      g += `<path d="M${F(apx)},${F(y0)} L${F(sL[0])},${F(sL[1])} L${F(apx - wd * .36)},${F(y0 + th * .6)} L${F(apx - wd * .22)},${F(y0 + th * .5)} L${F(apx)},${F(y0 + th * .34)}Z" fill="${SN[0]}"/>`;
      if (hp > 70) for (let q = 0; q < 3; q++) { const u = (q - 1) * .55 + (rr() - .5) * .2, bx = apx + wd * u * .9, by = y1 - th * .12 + (rr() - .5) * th * .06;
        g += `<path d="${blobP(bx, by, wd * (.16 + rr() * .1), th * .075, 6, rr)}" fill="${u < 0 ? SN[0] : SN[1]}"/>`; }
      if (hp > 150) for (let q = 0; q < 10; q++) { const u = rr() * 2 - 1, v = .25 + rr() * .6, bx = apx + u * wd * v * .85, by = y0 + th * v * .95;
        g += `<path d="M${F(bx)},${F(by)} l${F((u < 0 ? -1 : 1) * wd * .1)},${F(th * .09)}" stroke="${C(u < 0 ? G[5] : G[2])}" stroke-width="${F(Math.max(.6, hp * .0035))}" stroke-linecap="round"/>`; }
    }
    g += `<path d="M${F(px + lean * .1)},${F(py - hp * .985)} l0,${F(-hp * .03)}" stroke="${C("#2a4a3c")}" stroke-width="${F(Math.max(.8, hp * .006))}"/>`;
    return `<g filter="url(#vpLeafy)">${g}</g>`; };

  /* ---------- the world: pond, bank, snow ---------- */
  const PC = { x: 0, z: 62, rx: 34, rz: 26 };
  const pe = (x, z) => Math.hypot((x - PC.x) / PC.rx, (z - PC.z) / PC.rz);
  const ground = (x, z) => { const e = pe(x, z);
    return .12 + .55 * sm((e - 1) / .22) + .3 * N1(x / 22, z / 22) * sm((e - 1.2) / .5) * sm(z / 10) + .06 * N2(x / 4, z / 4) * sm((e - 1) / .4) + 6 * sm((z - 300) / 500); };
  const LIGHTV = NIGHT ? [.3, .8, -.2] : [-.7, .3, -.5];

  /* ---------- one low wooded ridge far behind ---------- */
  { const rP = rng(5521), PK = [];
    for (let x = -14000; x < 14000; x += 1300 * (.6 + rP() * .7)) PK.push({ x, z: 6200 + (rP() - .5) * 700, h: 330 * (.7 + rP() * .5), rx: 1400 * (.8 + rP() * .7), rz: 1300 });
    const MF = mountainField({ seed: 5521, scale: 2100, oct: 6, warp: .3, peaks: PK });
    const colR = mountainColor({ seed: 81, snow: 230, tree: 650, forest: "#3a4a4e", rock: "#8a8294", rock2: "#605a70", snowC: "#f6f8fc" });
    w.raster({ tag: "r1", z0: 4400, z1: 9000, step: .0012, minStep: 1, scale: .75, top: 120, bottom: WY + 8, h: (x, z) => MF(x, z) * .8,
      col: colR, tone: rgbTone(T), fog: HZ, fogK: .00014, amb: NIGHT ? .56 : .5, light: LIGHTV }); }

  w.terrain({ x0: z => -z * .95 - 2, x1: z => z * .95 + 2, z0: 2.2, z1: 900, nx: 130, nz: 100, shade: .3, h: ground,
    col: (x, y, z) => { const n = N3(x / 14, z / 14) * .5 + N2(x / 3, z / 3) * .3; return mix(mix("#fdfeff", "#c8d4ee", sm(.5 - n * .9) * .25), "#eef0f8", Math.abs(N1(x / 2, z / 2)) * .1); } });

  /* ---------- the ice: strips of cells, near water-dark, far pale, frost patches ---------- */
  const ICE = .16, E0 = .985;
  { const z0 = PC.z - PC.rz * E0, z1 = PC.z + PC.rz * E0, nz = 44, nxc = 12;
    const xr = z => { const t = (z - PC.z) / PC.rz; return PC.rx * Math.sqrt(Math.max(0, E0 * E0 - t * t)); };
    for (let j = 0; j < nz; j++) { const za = z0 + (z1 - z0) * j / nz, zb = z0 + (z1 - z0) * (j + 1) / nz, fa = [], t = (j + .5) / nz;
      for (let i = 0; i < nxc; i++) { const ua = -1 + 2 * i / nxc, ub = -1 + 2 * (i + 1) / nxc, xa0 = ua * xr(za), xa1 = ub * xr(za), xb0 = ua * xr(zb), xb1 = ub * xr(zb);
        const cx0 = (xa0 + xa1 + xb0 + xb1) / 4, cz0 = (za + zb) / 2;
        const frost = sm(N2(cx0 / 3.4, cz0 / 3.4) * 1.5 + .25) * .55, streak = sm(-N1(cx0 / 9, cz0 / 2.2) * 2 - .1) * .5;
        let c = mix("#7fa0c8", "#d6e2f0", Math.pow(t, .8) * .9);
        c = mix(c, "#f4f8ff", frost); c = mix(c, "#587aa4", streak * (1 - frost) * (1 - t * .5));
        fa.push({ P: [[xa0, ICE, za], [xa1, ICE, za], [xb1, ICE, zb], [xb0, ICE, zb]], c, up: true, sh: .08, seam: true }); }
      w.add(fa, { key: za, bias: -.5 }); } }
  // shore lip of shovelled snow where ice meets bank
  { const pts = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, x = PC.x + Math.cos(a) * PC.rx * 1.0, z = PC.z + Math.sin(a) * PC.rz * 1.0;
      if (z < 16) continue; pts.push([x, ground(x, z) + .02, z]); }
    w.add([{ P: pts, c: "#f6f8ff", ln: .3, min: 1.2, op: .85 }], { bias: 40 }); }
  // skate scratches
  { const rS = rng(seed + 211), fa = [];
    for (let k = 0; k < 90; k++) { let a = rS() * Math.PI * 2, x = (rS() - .5) * 56, z = PC.z + (rS() - .5) * 42, cur = (rS() - .5) * .16; const P = [];
      for (let i = 0; i < 9; i++) { if (pe(x, z) > .94) break; P.push([x, ICE + .01, z]); a += cur; x += Math.cos(a) * 1.8; z += Math.sin(a) * 1.8; }
      if (P.length > 2) fa.push({ P, c: rS() < .6 ? "#f4f8ff" : "#8aa6cc", ln: .05, min: .6, op: .35 + rS() * .3 }); }
    w.add(fa, { key: 16.5 }); }

  /* ---------- bare maples ---------- */
  const bare = (px, py, hp, fog, rr) => { const C = c => T(mix(c, HZ, fog)); let g = `<ellipse cx="${F(px + hp * .2)}" cy="${F(py)}" rx="${F(hp * .3)}" ry="${F(Math.max(1, hp * .022))}" fill="${NIGHT ? "#02061a" : "#5a72a8"}" opacity=".3"/>`;
    const maxD = hp > 150 ? 5 : hp > 60 ? 4 : 3;
    const br = (x, y, a, len, d, wd) => { const x2 = x + Math.sin(a) * len, y2 = y - Math.cos(a) * len;
      g += `<path d="M${F(x)},${F(y)} L${F(x2)},${F(y2)}" stroke="${C(d < 2 ? "#3a2e2c" : "#4e403c")}" stroke-width="${F(Math.max(.5, wd))}" stroke-linecap="round"/>`;
      if (wd > 1.2) g += `<path d="M${F(x - wd * .22)},${F(y)} L${F(x2 - wd * .22)},${F(y2)}" stroke="${C("#8a7a72")}" stroke-width="${F(wd * .3)}" opacity=".6"/>`;
      if (Math.abs(Math.sin(a)) > .45 || d === 0) g += `<path d="M${F(x)},${F(y - wd * .4)} L${F(x2)},${F(y2 - wd * .4)}" stroke="${C("#f4f8ff")}" stroke-width="${F(Math.max(.5, wd * .4))}" opacity=".85" stroke-linecap="round"/>`;
      if (d < maxD) { const n = d < 2 ? 3 : 2;
        for (let i = 0; i < n; i++) { const t = .4 + rr() * .55; br(x + (x2 - x) * t, y + (y2 - y) * t, a + (i % 2 ? .55 : -.55) + (rr() - .5) * .7, len * (.5 + rr() * .2), d + 1, wd * .62); }
        br(x2, y2, a + (rr() - .5) * .6, len * .62, d + 1, wd * .66); } };
    br(px, py, (rr() - .5) * .1, hp * .3, 0, Math.max(1.2, hp * .05));
    return `<g>${g}</g>`; };
  const bareAt = (x, z, h) => { const rr = rng(seed + Math.round(x * 5.1 + z * 9.7)), y = ground(x, z);
    w.sprite({ x, z, y, fn: (px, py, k, fog) => bare(px, py, Math.min(h * k, py - 232), fog, rr) }); };
  [[-42, 62, 10], [-38, 96, 11], [-22, 104, 11], [18, 104, 10], [40, 92, 11], [44, 64, 10], [-52, 108, 12], [54, 112, 12]].forEach(([x, z, h]) => bareAt(x, z, h));

  /* ---------- the village across the pond ---------- */
  const HOUSES = [[-62, 116], [-44, 128], [-29, 114], [-14, 130], [24, 124], [40, 136], [56, 118], [72, 132], [-82, 146], [90, 148]];
  const SMOKERS = [];
  const RH = rng(seed + 101);
  HOUSES.forEach(([x, z], i) => {
    const smoke = i === 2 || i === 5, snowRoof = ["#eef2f8", "#e4eaf4", "#f4f6fa", "#58606c", "#eef2f8"][i % 5];
    const o = w.randomHouse(RH, { x, z, y: ground(x, z), yaw: (RH() - .5) * 40, rng: rl, roof: snowRoof, fy: -.3, stone: "#8a8278" });
    if (smoke) { o.roof3 = "gable"; o.gable = false; o.chim = .3; o.chimC = "#7a5a4a"; }
    w.house(o);
    if (smoke) SMOKERS.push(w.frame({ x, z, y: ground(x, z), yaw: o.yaw }).P([(o.chim - .5) * o.w * .8, o.h + o.rh + 1.1, 0])); });

  // the white church with its steeple
  { const CX = 6, CZ = 148, CY = ground(CX, CZ), YAW = -5;
    w.house({ x: CX, z: CZ, y: CY, yaw: YAW, w: 8, d: 15, h: 5.6, rh: 3.6, gable: true, wall: "#f4f1ea", roof: "#eaeff7", trim: "#d8d4ca", rng: rl, door: false, winTall: 1.3, fy: -.3, stone: "#8a8278", ao: false });
    const T0 = w.frame({ x: CX, z: CZ, y: CY, yaw: YAW }).P, q = T0([0, 0, -7.9]);
    w.box({ x: q[0], z: q[2], y: CY, yaw: YAW, w: 4.2, d: 4.2, h: 12, c: "#f4f1ea", top: "#eaeff7", bias: -3 });
    w.box({ x: q[0], z: q[2], y: CY + 8.4, yaw: YAW, w: 3.2, d: 3.2, h: 3.2, c: "#e8e4da", top: "#eaeff7", bias: -3.2 });
    w.cyl({ x: q[0], z: q[2], y: CY + 12, r0: 2.7, r1: 0, h: 8, n: 8, rot: .39, c: "#5c6676", top: "#5c6676", bias: -3.4 });
    w.add([{ P: [[q[0], CY + 19.8, q[2]], [q[0], CY + 21.4, q[2]]], c: "#d8b048", ln: .12, min: 1 }, { P: [[q[0] - .45, CY + 20.9, q[2]], [q[0] + .45, CY + 20.9, q[2]]], c: "#d8b048", ln: .1, min: 1 }], { bias: -3.6 });
    // belfry opening and the tower door (lit at night)
    const f0 = w.frame({ x: q[0], z: q[2], y: CY, yaw: YAW }).P;
    w.add([{ P: [f0([-.8, 9.1, -1.66]), f0([.8, 9.1, -1.66]), f0([.8, 10.9, -1.66]), f0([-.8, 10.9, -1.66])], c: NIGHT ? LAMP : "#3a3a48", glow: NIGHT }], { bias: -4 });
    w.add([{ P: [f0([-.8, 3.2, -2.14]), f0([.8, 3.2, -2.14]), f0([.8, 5.4, -2.14]), f0([-.8, 5.4, -2.14])], c: NIGHT ? LAMP : "#3a3a48", glow: NIGHT }], { bias: -4 });
    w.box({ x: q[0], z: q[2] - 2.6, y: CY, yaw: YAW, w: 2.2, d: 1.0, h: 3.1, c: "#6a4a3c", top: "#eef2f8", bias: -3.5 }); }

  /* ---------- firs: the wooded wall and a few on the banks ---------- */
  const treeAt = (x, z, h, o = {}) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, bias: o.bias || 0, fn: (px, py, k, fog) => fir(px, py, Math.min(h * k, py - 232), fog, rr, o) }); };
  for (let i = 0; i < 560; i++) { const z = 165 + Math.pow(r(), .82) * 600, x = (r() - .5) * 2.8 * z, u = sx(x, z);
    if (u < -60 || u > W + 60) continue;
    if (z < 230 && Math.abs(x - 6) < 22) continue;
    if (N2(x / 120, z / 120) < -.4 && z > 160) continue;
    treeAt(x, z, (11 + r() * 8) * (.75 + .25 * sm(z / 160))); }
  [[-47, 64, 7], [49, 62, 6.5], [-60, 96, 9], [58, 80, 8]].forEach(([x, z, h]) => treeAt(x, z, h, { bias: z < 30 ? -3 : 0 }));

  /* ---------- the warming hut on the left bank ---------- */
  const HX = -46, HZ0 = 96, HY0 = ground(HX, HZ0), HYAW = 18;
  w.house({ x: HX, z: HZ0, y: HY0, yaw: HYAW, w: 6.6, d: 5, h: 2.8, rh: 2, wall: "#a8402e", roof: "#eef2f8", trim: "#f2eee4", shingle: false, rng: rl, chim: .75, chimC: "#6a5a4e", fy: -.25, stone: "#8e8678", winGap: 2.4, doorC: "#3a2a22" });
  const HF = w.frame({ x: HX, z: HZ0, y: HY0, yaw: HYAW }).P, HSMOKE = HF([1.3, 2.8 + 2 + 1.1, 0]);
  { const bx = HX + 5.5, bz = HZ0 - 4, by = ground(bx, bz);
    w.cyl({ x: bx, z: bz, y: by, r0: .38, r1: .34, h: .85, n: 10, c: "#2e2a28", top: NIGHT ? "#ff9a3a" : "#4a2e24", bias: -3 });
    if (NIGHT) w.sprite({ x: bx, z: bz - .1, y: by + .9, bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 1.3)}" fill="url(#vpGlow)" opacity=".8"/><ellipse cx="${F(px)}" cy="${F(py + k * .9)}" rx="${F(k * 4)}" ry="${F(k * .4)}" fill="url(#vpPool)"/>` }); }

  /* ---------- lamp posts, bulb strings, benches, goal ---------- */
  const LAMPS = [160, 125, 55, 20].map(deg => { const a = deg * Math.PI / 180, x = PC.x + Math.cos(a) * PC.rx * 1.1, z = PC.z + Math.sin(a) * PC.rz * 1.1; return { x, z, y: ground(x, z) }; });
  LAMPS.forEach(({ x: lx, z: lz, y: ly }) => {
    w.cyl({ x: lx, z: lz, y: ly, r0: .12, r1: .09, h: 3.4, n: 8, c: "#2a2824", top: "#2a2824", bias: -3 });
    w.box({ x: lx, z: lz, y: ly + 3.4, w: .44, d: .44, h: .55, c: NIGHT ? LAMP : "#d4dce4", glow: NIGHT, top: "#e8eef8", bias: -3.2 });
    w.box({ x: lx, z: lz, y: ly + 3.95, w: .64, d: .64, h: .14, c: "#2a2824", top: "#f4f8ff", bias: -3.3 });
    if (NIGHT) {
      w.sprite({ x: lx, z: lz - .2, y: ly + 3.6, bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.4)}" fill="url(#vpGlow)" opacity=".6"/>` });
      w.sprite({ x: lx, z: lz, y: ly, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 6)}" ry="${F(k * .55)}" fill="url(#vpPool)"/>` });
      const ix = lx * .8, iz = PC.z + (lz - PC.z) * .8;
      w.sprite({ x: ix, z: iz, y: ICE, bias: -2, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 5)}" ry="${F(k * .55)}" fill="url(#vpPool)"/><ellipse cx="${F(px)}" cy="${F(py + k * .5)}" rx="${F(k * .5)}" ry="${F(k * 1.8)}" fill="url(#vpPool)" opacity=".6"/>` }); } });
  for (let s2 = 0; s2 < LAMPS.length - 1; s2++) { const A = LAMPS[s2], B = LAMPS[s2 + 1], n = 9, cols = ["#ff5a4a", "#ffd24a", "#5ac8ff", "#ff9a3a", "#8aff8a"], pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = A.x + (B.x - A.x) * t, z = A.z + (B.z - A.z) * t, y = A.y + 3.5 - Math.sin(t * Math.PI) * .7 + (B.y - A.y) * t; pts.push([x, y, z]); }
    w.add([{ P: pts, c: "#2a2824", ln: .02, min: .6, op: .8 }], { bias: -3 });
    pts.forEach(([x, y, z], i) => { const c = cols[(i + s2) % 5];
      w.sprite({ x, z, y, bias: -4, fn: (px, py, k) => (NIGHT ? `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * .22)}" fill="${c}" opacity=".25"/>` : "") + `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(1.3, k * .09))}" fill="${NIGHT ? mix(c, "#ffffff", .5) : T(c)}"/>` }); }); }
  [[-14, 92], [16, 92]].forEach(([x, z]) => { const y = ground(x, z);
    w.box({ x, z, y: y + .42, w: 1.8, d: .5, h: .08, c: "#7a5636", top: "#f0f4fa", bias: -3 });
    w.box({ x, z: z + .3, y: y + .55, w: 1.8, d: .07, h: .5, c: "#6a4a30", top: "#f0f4fa", bias: -3 });
    [-.8, .8].forEach(o => w.box({ x: x + o, z, y, w: .08, d: .4, h: .45, c: "#2a2824", bias: -3 })); });
  { const gx = 12, gz = 56, P = (x, y, z) => [gx + x, ICE + y, gz + z], red = "#d2382c", faces = [];
    const L = (a, b, c, ln, op) => faces.push({ P: [a, b], c, ln: ln || .06, min: .8, op });
    L(P(-.9, 0, 0), P(-.9, 1.2, 0), red, .08); L(P(.9, 0, 0), P(.9, 1.2, 0), red, .08); L(P(-.9, 1.2, 0), P(.9, 1.2, 0), red, .08);
    L(P(-.9, 1.2, 0), P(-.9, .6, .9), red); L(P(.9, 1.2, 0), P(.9, .6, .9), red); L(P(-.9, .6, .9), P(.9, .6, .9), red);
    L(P(-.9, 0, 0), P(-.9, 0, .9), red); L(P(.9, 0, 0), P(.9, 0, .9), red); L(P(-.9, 0, .9), P(.9, 0, .9), red);
    L(P(-.9, .6, .9), P(-.9, 0, .9), red); L(P(.9, .6, .9), P(.9, 0, .9), red);
    for (let i = -8; i <= 8; i++) { L(P(i * .1125, 1.2, 0), P(i * .1125, .6, .9), "#e8eef6", .015, .55); L(P(i * .1125, .6, .9), P(i * .1125, 0, .9), "#e8eef6", .015, .5); }
    w.add(faces, { bias: -2.5 }); }

  /* ---------- window light ---------- */
  if (NIGHT) {
    { const q = HF([0, 1.4, -2.6]); w.sprite({ x: q[0], z: q[2] - .1, y: q[1], bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.6)}" fill="url(#vpGlow)" opacity=".6"/>` });
      w.sprite({ x: q[0], z: q[2] - 1.2, y: HY0, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 6)}" ry="${F(k * .6)}" fill="url(#vpPool)"/>` }); }
    HOUSES.forEach(([x, z], i) => { if (i % 2) return; w.sprite({ x, z: z - 3, y: ground(x, z) + 2, bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 3)}" fill="url(#vpGlow)" opacity=".4"/>` }); });
    w.sprite({ x: 6, z: 138, y: ground(6, 148) + 4.2, bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 3.2)}" fill="url(#vpGlow)" opacity=".5"/>` });
  }

  /* ---------- snow-grain sparkle in the near snow ---------- */
  { let sp = "";
    for (let i = 0; i < 260; i++) { const z = 22 + Math.pow(rg(), 1.4) * 80, x = (rg() * 2 - 1) * z * .9, p = w.proj([x, Math.max(ground(x, z), pe(x, z) < 1 ? ICE : 0), z]);
      if (p[1] < WY + 4 || p[1] > 715) continue;
      sp += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(.6 + rg() * 1.0)}" fill="${NIGHT ? "#d8e4ff" : "#ffffff"}" opacity="${F(.35 + rg() * .5)}"/>`; }
    w.sprite({ x: 0, z: 4, y: 0, bias: -20, fn: () => `<g class="sparkle">${sp}</g>` }); }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#vpWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#vpMist)" opacity="${NIGHT ? op * .55 : op}"/></g>`;
  s += w.draw({ where: o => o.tag === "r1" });
  s += mist(330, WY + 6, .6);
  s += w.draw({ where: o => !o.raster });
  const puff = (top, dx, op) => { let g = `<g class="smoke" filter="url(#vpPuff)" opacity="${NIGHT ? op * .45 : op}">`;
    for (let i = 0; i < 12; i++) { const t = i / 11;
      g += `<ellipse cx="${F(top[0] + t * t * dx + Math.sin(i * 1.3) * 5)}" cy="${F(top[1] - t * 100)}" rx="${F(3 + t * 22)}" ry="${F(3 + t * 13)}" fill="${NIGHT ? "#8088a8" : "#f4f2ee"}" opacity="${F(.72 - t * .58)}"/>`; }
    return g + `</g>`; };
  s += puff(w.proj(HSMOKE), 90, .65);
  SMOKERS.forEach(q => { s += puff(w.proj(q), 50, .5); });
  if (NIGHT) s += `<defs><linearGradient id="vpDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".45"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#vpDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#vpPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
