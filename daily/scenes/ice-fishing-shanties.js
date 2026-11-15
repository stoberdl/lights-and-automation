/* Ice-Fishing Shanties: a village of fishing huts out on a frozen northern lake.
   A bright red hut with white trim stands just right of centre close in, a teal one and a
   mustard one flank it, and more huts, tip-up flags, a sled, a bucket and an auger are
   scattered out across the snow-skinned ice toward a far shore of snow-laden firs and one
   low blue ridge. Drifts, cracks and sled tracks cross the ice.
   All land and objects are placed in metres with world3d(); the eye is 1.7 m above the ice.
   opts.time === "night": a clear cold sky over the lake with the first-quarter moon low
   to the right of the huts, lantern light in the hut windows and on the ice, and, on this
   week's nights, Jupiter and Mars close together plus a few Leonid meteors
   (opts.planets === false and opts.leonids === false turn those off).
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor() and rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function iceFishingShantiesArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const PLANETS = opts.planets !== false, LEO = opts.leonids !== false;
  const seed = opts.seed || 6417;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 400, EYE = 1.7, FL = 1900;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .4), "#0a1436", .6) : c;
  const HZ = NIGHT ? "#17285a" : "#e6d0dc", RIM = NIGHT ? "#b8c8f0" : "#ffe6d8", LAMP = "#ffc060", SHADE = NIGHT ? "#050a1c" : "#6a78b0";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .8 + rr() * .35; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#01041a"/><stop offset=".5" stop-color="#091a44"/><stop offset=".86" stop-color="#1a3066"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#5f8ac4"/><stop offset=".42" stop-color="#9ebfe0"/><stop offset=".8" stop-color="#ecd4dc"/><stop offset="1" stop-color="#f8cfc0"/>`;
  const LX = 2700, LY = 340;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0d8" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd2c0" stop-opacity=".45"/><stop offset=".6" stop-color="#ffc8c0" stop-opacity=".12"/><stop offset="1" stop-color="#ffc8c0" stop-opacity="0"/>`;
  let s = `<defs id="ifDefs">
    <linearGradient id="ifSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="ifLight" cx="${LX}" cy="${LY}" r="1700" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="ifMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="ifGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffa840" stop-opacity=".3"/><stop offset="1" stop-color="#ffa840" stop-opacity="0"/></radialGradient>
    <radialGradient id="ifPool"><stop offset="0" stop-color="#ffbc60" stop-opacity=".55"/><stop offset=".55" stop-color="#ffac50" stop-opacity=".16"/><stop offset="1" stop-color="#ffac50" stop-opacity="0"/></radialGradient>
    <radialGradient id="ifMoon"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".5"/><stop offset=".3" stop-color="#9fb8f0" stop-opacity=".16"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
    <radialGradient id="ifJup"><stop offset="0" stop-color="#fff6dc" stop-opacity="1"/><stop offset=".25" stop-color="#ffeec8" stop-opacity=".5"/><stop offset="1" stop-color="#ffeec8" stop-opacity="0"/></radialGradient>
    <radialGradient id="ifMars"><stop offset="0" stop-color="#ffb08a" stop-opacity="1"/><stop offset=".3" stop-color="#ff8a5a" stop-opacity=".45"/><stop offset="1" stop-color="#ff8a5a" stop-opacity="0"/></radialGradient>
    <filter id="ifCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="23" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="ifPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="ifSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="ifWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="ifPuff" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="15" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
    <filter id="ifLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#ifSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 1000; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 385, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 420)))}"/>`; }
    // a faint Milky Way band
    s += `<g filter="url(#ifSoft)" opacity=".5">`;
    for (let i = 0; i < 26; i++) { const t = i / 25, x = 200 + t * 2000, y = 330 - t * 250 + Math.sin(t * 6) * 18;
      s += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(120 + rs() * 70)}" ry="${F(26 + rs() * 22)}" transform="rotate(-6 ${F(x)} ${F(y)})" fill="#6a7cb8" opacity="${F(.18 + rs() * .16)}"/>`; }
    s += `</g>`;
    // first-quarter moon, low in the south-west, right of the huts
    s += `<circle cx="1850" cy="300" r="170" fill="url(#ifMoon)"/><circle cx="1850" cy="300" r="26" fill="#2a3560"/><path d="M1850,274 A26,26 0 0 1 1850,326 Z" fill="#f2f0e2"/>`;
    if (PLANETS) { // Jupiter and Mars 1.2 degrees (about 40 px) apart
      s += `<circle cx="1180" cy="262" r="30" fill="url(#ifJup)"/><circle cx="1180" cy="262" r="4.6" fill="#fffbea"/>`;
      s += `<circle cx="1222" cy="274" r="16" fill="url(#ifMars)"/><circle cx="1222" cy="274" r="2.8" fill="#ffc8a8"/>`; }
    if (LEO) { const RX = 1250, RY = 285;
      [[-60, -170, 140], [150, -120, 120], [-205, 15, 100], [270, 8, 90]].forEach(([dx, dy, L], k) => { const a = Math.atan2(dy, dx), x0 = RX + dx, y0 = RY + dy, x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L;
        if (y0 < 40 && x0 > 1500) return;
        s += `<path d="M${F(x0)},${F(y0)} L${F(x1)},${F(y1)}" stroke="#eaf2ff" stroke-width="${F(1.4 + k % 2 * .5)}" stroke-linecap="round" opacity=".8"/><path d="M${F(x0)},${F(y0)} L${F(x0 + (x1 - x0) * .35)},${F(y0 + (y1 - y0) * .35)}" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>`; }); }
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#ifLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#ifSoft)">`;
    for (let k = 0; k < 6; k++) { const a = Math.PI + .12 - k * .06, L = 2300;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: long cold cirrus bands ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#ifCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .02 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .02)}" fill="#14204a" opacity=".5"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .028)}" fill="#cdbcd4" opacity=".75"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .4)}" fill="#e8d8e0" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .38)}" fill="#fbf2f0" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#fff0e0"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .7}">` + cloud(480, 130, 460, "drift1") + cloud(1200, 80, 240, "drift2") + cloud(1880, 190, 400, "drift3") + cloud(2380, 100, 260, "drift1") + cloud(160, 240, 220, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const LIGHTV = NIGHT ? [-.3, .8, -.2] : [.7, .3, -.5];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: .00022,
    shadow: SHADE, rim: RIM, shade: .55, hi: .08, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  const LAKE = .12;
  const ground = (x, z) => LAKE + 7 * sm((z - 520) / 300) + .9 * N1(x / 40, z / 40) * sm((z - 480) / 120) + .5 * N2(x / 9, z / 9) * sm((z - 500) / 80);

  /* ---------- firs (tiered, lit side and shaded side, snow on the tiers) ---------- */
  const G = ["#0e2420", "#16382f", "#1f4a3c", "#2b5e4a", "#3c7660", "#4e8c74"];
  const fir = (px, py, hp, fog, rr) => {
    const C = c => T(mix(c, HZ, fog));
    const n = hp > 300 ? 13 : hp > 150 ? 11 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    const SN = [C("#f8faff"), C("#e2eaf8"), C("#b6c6e4"), C("#8fa4cc")];
    let g = `<ellipse cx="${F(px - hp * .42)}" cy="${F(py + hp * .01)}" rx="${F(hp * .46)}" ry="${F(Math.max(1, hp * .026))}" fill="${NIGHT ? "#02061a" : "#5a72a8"}" opacity=".3"/>`;
    g += `<path d="M${F(px - hp * .02)},${F(py)} L${F(px - hp * .008)},${F(py - hp * .35)} L${F(px + hp * .008)},${F(py - hp * .35)} L${F(px + hp * .02)},${F(py)}Z" fill="${C("#3a2a24")}"/>`;
    const lean = (rr() - .5) * hp * .02;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n, apx = px + lean * (1 - i / n), y0 = py - hp * (1 - i * (.88 / n)), th = hp * (.88 / n) * 1.95;
      const wd = hp * (.06 + .215 * t) * (.88 + rr() * .26), y1 = y0 + th;
      const m = hp > 70 ? 7 : 4, jag = [];
      for (let j = 0; j <= m; j++) { const u = j / m; jag.push([apx + wd - 2 * wd * u + (rr() - .5) * wd * .06, y1 - th * .05 + (j % 2 ? -th * .13 : th * .05) * (j && j < m ? 1 : .3) + (rr() - .5) * th * .04]); }
      const eR = [apx + wd * .5, y0 + th * .5], eL = [apx - wd * .5, y0 + th * .5];
      g += `<path d="M${F(apx)},${F(y0)} L${F(eR[0])},${F(eR[1])} ` + jag.map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(eL[0])},${F(eL[1])}Z" fill="${C(G[1])}"/>`;
      // lit side faces the sun on the right
      g += `<path d="M${F(apx)},${F(y0)} L${F(eR[0])},${F(eR[1])} ` + jag.slice(0, Math.ceil(m / 2) + 1).map(p => `L${F(p[0])},${F(p[1])}`).join(" ") + ` L${F(apx)},${F(y1)}Z" fill="${C(G[3])}" opacity=".78"/>`;
      g += `<path d="M${F(jag[m][0])},${F(jag[m][1])} ` + jag.map(p => `L${F(p[0])},${F(p[1])}`).reverse().join(" ") + ` L${F(apx)},${F(y1 - th * .2)}Z" fill="${C(G[0])}" opacity=".5"/>`;
      const sR = [apx + wd * .62, y0 + th * .6], sL = [apx - wd * .62, y0 + th * .6];
      g += `<path d="M${F(apx)},${F(y0)} L${F(sR[0])},${F(sR[1])} L${F(apx + wd * .3)},${F(y0 + th * .5)} L${F(apx + wd * .1)},${F(y0 + th * .62)} L${F(apx - wd * .22)},${F(y0 + th * .5)} L${F(apx - wd * .36)},${F(y0 + th * .6)} L${F(sL[0])},${F(sL[1])}Z" fill="${SN[2]}"/>`;
      g += `<path d="M${F(apx)},${F(y0)} L${F(sR[0])},${F(sR[1])} L${F(apx + wd * .36)},${F(y0 + th * .6)} L${F(apx + wd * .22)},${F(y0 + th * .5)} L${F(apx)},${F(y0 + th * .34)}Z" fill="${SN[0]}"/>`;
      if (hp > 70) for (let q = 0; q < 3; q++) { const u = (q - 1) * .55 + (rr() - .5) * .2, bx = apx + wd * u * .9, by = y1 - th * .12 + (rr() - .5) * th * .06;
        g += `<path d="${blobP(bx, by, wd * (.16 + rr() * .1), th * .075, 6, rr)}" fill="${u > 0 ? SN[0] : SN[1]}"/>`; }
      if (hp > 150) for (let q = 0; q < 10; q++) { const u = rr() * 2 - 1, v = .25 + rr() * .6, bx = apx + u * wd * v * .85, by = y0 + th * v * .95;
        g += `<path d="M${F(bx)},${F(by)} l${F((u < 0 ? -1 : 1) * wd * .1)},${F(th * .09)}" stroke="${C(u > 0 ? G[5] : G[2])}" stroke-width="${F(Math.max(.6, hp * .0035))}" stroke-linecap="round"/>`; }
    }
    return `<g filter="url(#ifLeafy)">${g}</g>`; };

  /* ---------- one low blue ridge behind the far shore ---------- */
  { const rP = rng(7733), PK = [];
    for (let x = -14000; x < 14000; x += 1400 * (.6 + rP() * .7)) PK.push({ x, z: 6600 + (rP() - .5) * 800, h: 380 * (.6 + rP() * .7), rx: 1500 * (.8 + rP() * .7), rz: 1400 });
    const MF = mountainField({ seed: 7733, scale: 2300, oct: 6, warp: .3, peaks: PK });
    const colR = mountainColor({ seed: 41, snow: 200, tree: 700, forest: "#3a4a58", rock: "#8a90a0", rock2: "#606878", snowC: "#f4f8fc" });
    w.raster({ tag: "r1", z0: 4400, z1: 9000, step: .0012, minStep: 1, scale: .75, top: 100, bottom: WY + 8, h: (x, z) => MF(x, z) * .8,
      col: colR, tone: rgbTone(T), fog: HZ, fogK: .00014, amb: NIGHT ? .56 : .5, light: LIGHTV }); }

  /* ---------- the lake and the far shore ---------- */
  w.terrain({ x0: z => -z * .95 - 2, x1: z => z * .95 + 2, z0: 2.2, z1: 1100, nx: 130, nz: 110, shade: .3, h: ground,
    col: (x, y, z) => { if (z < 500) { const n = N3(x / 30, z / 30) * .5 + N2(x / 7, z / 7) * .3; return mix(mix("#b4cae0", "#fdfeff", sm(n * 1.3 + .1) * .5), "#d2e0f0", .2); }
      const n = N3(x / 14, z / 14) * .5 + N2(x / 3, z / 3) * .3; return mix(mix("#fdfeff", "#c8d4ee", sm(.5 - n * .9) * .25), "#eef0f8", Math.abs(N1(x / 2, z / 2)) * .1); } });

  // near ice in cells: black-ice patches, snow drifts and frost, with pale lines for cracks
  { const ICE = LAKE + .03, nz = 60, nxc = 44, zs = j => 3 * Math.pow(220 / 3, j / nz);
    for (let j = 0; j < nz; j++) { const za = zs(j), zb = zs(j + 1), fa = [], t = Math.pow(j / nz, .8);
      for (let i = 0; i < nxc; i++) { const ua = -1 + 2 * i / nxc, ub = -1 + 2 * (i + 1) / nxc, A = za * .85, B = zb * .85;
        const xa0 = ua * A, xa1 = ub * A, xb0 = ua * B, xb1 = ub * B, cx = (xa0 + xa1 + xb0 + xb1) / 4, cz = (za + zb) / 2;
        const drift = sm(N2(cx / 9, cz / 6) * 1.3 + .1) * .7, black = sm(-N1(cx / 11, cz / 4) * 2.2 - .1) * (1 - drift);
        let c = mix("#a8c2dc", "#dce6f2", t * .85);
        c = mix(c, "#f8fbff", drift * .85); c = mix(c, "#5c82aa", black * .4 * (1 - t * .5));
        fa.push({ P: [[xa0, ICE, za], [xa1, ICE, za], [xb1, ICE, zb], [xb0, ICE, zb]], c, up: true, sh: .08, seam: true }); }
      w.add(fa, { key: za, bias: -.5 }); } }
  // cracks and a sled track
  { const rC = rng(seed + 211), fa = [];
    for (let k = 0; k < 16; k++) { let x = (rC() - .5) * 90, z = 6 + rC() * 90, a = rC() * Math.PI * 2; const P = [];
      for (let i = 0; i < 12; i++) { P.push([x, LAKE + .04, z]); a += (rC() - .5) * .7; x += Math.cos(a) * 3.2; z += Math.abs(Math.sin(a)) * 3.2 * .9 + .4; }
      fa.push({ P, c: rC() < .5 ? "#f6faff" : "#7a9ac0", ln: .06, min: .7, op: .55 }); }
    const P = []; for (let i = 0; i <= 24; i++) { const t = i / 24; P.push([3 + Math.sin(t * 5) * 1.2 - t * 14, LAKE + .04, 26 + t * 70]); }
    fa.push({ P, c: "#8aa6cc", ln: .05, min: .8, op: .5 }); fa.push({ P: P.map(p => [p[0] + .6, p[1], p[2]]), c: "#8aa6cc", ln: .05, min: .8, op: .5 });
    w.add(fa, { key: 7 }); }

  /* ---------- fishing huts ---------- */
  // [x, z, yaw, w, d, h, rh, wall, roof, trim]
  const HUTS = [
    [1.8, 30, -14, 3.4, 2.8, 2.4, .9, "#c4322a", "#e8eef6", "#f6f2ea"],
    [-7.5, 47, 22, 2.8, 2.4, 2.1, .7, "#2e8c92", "#e4ecf4", "#f2eee4"],
    [12, 60, -28, 2.6, 2.2, 2.0, .7, "#d8a42c", "#eaf0f8", "#f4f0e6"],
    [-30, 82, 14, 2.6, 2.2, 2.0, .6, "#7a6a58", "#e4ecf4", "#e0d8c8"],
    [30, 98, 30, 2.8, 2.4, 2.1, .7, "#3c64a8", "#e8eef6", "#f2eee4"],
    [-5, 124, -10, 2.6, 2.2, 2.0, .6, "#d8742c", "#eaf0f8", "#f4f0e6"],
    [62, 142, 20, 2.8, 2.4, 2.0, .7, "#5a8a54", "#e4ecf4", "#f2eee4"],
    [-58, 172, -24, 2.6, 2.2, 2.0, .6, "#a83a58", "#eaf0f8", "#f4f0e6"],
    [18, 205, 12, 2.6, 2.2, 1.9, .6, "#6a7a8a", "#e4ecf4", "#e8e4da"]];
  const SMOKERS = [], LIT = [];
  HUTS.forEach(([x, z, yaw, hw, hd, hh, rh, wall, roof, trim], i) => {
    w.house({ x, z, y: LAKE + .02, yaw, w: hw, d: hd, h: hh, rh, gable: true, wall, roof, trim, rng: rl, door: true, shingle: false, fy: -.1, ao: false, winGap: 1.6 });
    const F0 = w.frame({ x, z, y: LAKE + .02, yaw }).P;
    // stovepipe
    if (i % 3 !== 1) { const q = F0([hw * .22, hh + rh * .7, hd * .15]);
      w.cyl({ x: q[0], z: q[2], y: q[1], r0: .09, r1: .09, h: .9, n: 8, c: "#2a2824", top: "#3a3a3a", bias: -3 });
      SMOKERS.push(F0([hw * .22, hh + rh * .7 + 1.0, hd * .15])); }
    LIT.push({ x, z, front: F0([0, hh * .55, -hd / 2 - .25]), base: F0([0, 0, -hd / 2 - 1.4]) }); });
  // tip-up flags, holes, bucket, sled and auger by the red hut
  { const holes = [[-1.6, 21], [-.2, 19.5], [2.6, 20.6], [-4.6, 25], [7.6, 33.5], [-10, 38]];
    holes.forEach(([x, z], i) => { const dk = i % 2 ? "#2c486c" : "#3a5c84";
      w.sprite({ x, z, y: LAKE + .05, bias: -2, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * .16)}" ry="${F(Math.max(.6, k * .16 * EYE / z * 1.3))}" fill="${NIGHT ? "#050a20" : dk}"/><ellipse cx="${F(px)}" cy="${F(py - .4)}" rx="${F(k * .22)}" ry="${F(Math.max(.7, k * .22 * EYE / z * 1.3))}" fill="none" stroke="#f4f8ff" stroke-width="${F(Math.max(.6, k * .06))}" opacity=".8"/>` });
      if (i < 4) { const faces = [{ P: [[x - .45, LAKE + .08, z], [x + .45, LAKE + .08, z]], c: "#5a4030", ln: .04, min: .8 }, { P: [[x, LAKE + .08, z], [x, LAKE + .75, z]], c: "#5a4030", ln: .04, min: .8 },
          { P: [[x, LAKE + .75, z], [x + .02, LAKE + .98, z]], c: "#5a4030", ln: .03, min: .8 }, { P: [[x, LAKE + .9, z], [x + .26, LAKE + .84, z]], c: "#ff6a2a", ln: .07, min: 1.2 }];
        w.add(faces, { bias: -3 }); } });
    w.cyl({ x: -3.4, z: 28.5, y: LAKE + .03, r0: .22, r1: .26, h: .5, n: 10, c: "#d8702a", top: "#e8f0fa", bias: -3 });
    w.box({ x: 6.2, z: 26.5, y: LAKE + .03, yaw: 24, w: .8, d: 1.7, h: .22, c: "#2e6a4a", top: "#e6eef8", bias: -3 });
    w.add([{ P: [[6.6, LAKE + .15, 25.7], [4.6, LAKE + .05, 22.5], [3.2, LAKE + .04, 24.4]], c: "#8a6a3a", ln: .03, min: .8 }], { bias: -3 });
    w.add([{ P: [[-2.2, LAKE + .04, 27.5], [-2.0, LAKE + 1.1, 27.7]], c: "#b8402a", ln: .05, min: 1 }, { P: [[-2.4, LAKE + 1.1, 27.7], [-1.6, LAKE + 1.1, 27.7]], c: "#2a2824", ln: .05, min: 1 }], { bias: -3 }); }

  /* ---------- the far shore wood ---------- */
  const treeAt = (x, z, h) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = ground(x, z);
    w.sprite({ x, z, y, fn: (px, py, k, fog) => fir(px, py, Math.min(h * k, py - 215), fog, rr) }); };
  for (let i = 0; i < 640; i++) { const z = 520 + Math.pow(r(), .9) * 520, x = (r() - .5) * 2.7 * z, u = sx(x, z);
    if (u < -60 || u > W + 60) continue;
    if (N2(x / 130, z / 130) < -.45) continue;
    treeAt(x, z, (13 + r() * 9) * (.8 + .2 * sm((z - 500) / 300))); }
  // a few snowy points of fir at the edges nearer in
  [[-110, 330, 12], [-96, 300, 11], [128, 360, 13], [150, 400, 12]].forEach(([x, z, h]) => treeAt(x, z, h));

  /* ---------- night: lantern light ---------- */
  if (NIGHT) LIT.forEach(({ x, z, front, base }) => {
    w.sprite({ x: front[0], z: front[2] - .1, y: front[1], bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.6)}" fill="url(#ifGlow)" opacity=".7"/>` });
    w.sprite({ x: base[0], z: base[2], y: LAKE + .04, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 6)}" ry="${F(Math.max(2, k * .7))}" fill="url(#ifPool)"/>` }); });

  /* ---------- snow-grain sparkle on the ice ---------- */
  { let sp = "";
    for (let i = 0; i < 320; i++) { const z = 8 + Math.pow(rg(), 1.5) * 110, x = (rg() * 2 - 1) * z * .8, p = w.proj([x, LAKE + .05, z]);
      if (p[1] < WY + 4 || p[1] > 715) continue;
      sp += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(.6 + rg() * 1.0)}" fill="${NIGHT ? "#d8e4ff" : "#ffffff"}" opacity="${F(.35 + rg() * .5)}"/>`; }
    w.sprite({ x: 0, z: 4, y: 0, bias: -20, fn: () => `<g class="sparkle">${sp}</g>` }); }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#ifWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#ifMist)" opacity="${NIGHT ? op * .55 : op}"/></g>`;
  s += w.draw({ where: o => o.tag === "r1" });
  s += mist(320, WY + 6, .6);
  s += w.draw({ where: o => !o.raster });
  const puff = (top, dx, op) => { let g = `<g class="smoke" filter="url(#ifPuff)" opacity="${NIGHT ? op * .45 : op}">`;
    for (let i = 0; i < 12; i++) { const t = i / 11;
      g += `<ellipse cx="${F(top[0] + t * t * dx + Math.sin(i * 1.3) * 4)}" cy="${F(top[1] - t * 90)}" rx="${F(3 + t * 18)}" ry="${F(3 + t * 11)}" fill="${NIGHT ? "#8088a8" : "#f4f2ee"}" opacity="${F(.72 - t * .58)}"/>`; }
    return g + `</g>`; };
  SMOKERS.forEach((q, i) => { s += puff(w.proj(q), -40 - i * 8, .5); });
  if (NIGHT) s += `<defs><linearGradient id="ifDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".4"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#ifDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#ifPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
