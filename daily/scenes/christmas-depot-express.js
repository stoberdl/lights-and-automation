/* Christmas Depot Express: a small-town railway station on a snowy afternoon.
   Seen from a platform edge, looking down a straight track into the winter distance: a black
   steam locomotive with a wreath on its smokebox stands at the platform with a tender and a
   maroon coach behind it, steam rising. The snowy platform on the right carries lamp posts with
   bulb strings, a tall lit fir, a stack of presents and a bench; a mustard-yellow depot with a
   snow roof runs away beside it. Telegraph poles and firs on the left, one low blue ridge behind.
   All land and objects are placed in metres with world3d().
   opts.decor === false drops the Christmas dressing (wreaths, bulbs, presents, lit fir).
   opts.time === "night": a moon, lamps, headlamp and windows lit, bulbs glowing, steam lit.
   Same shape as reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor(), rgbTone() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                      */
function christmasDepotExpressArt(opts = {}) {
  const NIGHT = opts.time === "night", XM = opts.decor !== false;
  const seed = opts.seed || 6143;
  const r = rng(seed), rs = rng(seed + 5), rl = rng(seed + 17), rg = rng(seed + 29);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 420, EYE = 2.6, FL = 1900;
  const T = c => NIGHT ? mix(mix(c, "#7a88b8", .4), "#0a1436", .62) : c;
  const HZ = NIGHT ? "#1c2a56" : "#ead4cc", RIM = NIGHT ? "#b8c8f0" : "#fff0dc", LAMP = "#ffc868", SHADE = NIGHT ? "#050a1c" : "#76789e";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const blobP = (x, y, rx, ry, n, rr) => { let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = .8 + rr() * .35; d += (i ? "L" : "M") + F(x + Math.cos(a) * rx * q) + "," + F(y + Math.sin(a) * ry * q); }
    return d + "Z"; };

  /* ---------------- sky ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#02051a"/><stop offset=".5" stop-color="#0a1840"/><stop offset=".86" stop-color="#1c2e62"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#5f86bd"/><stop offset=".4" stop-color="#9bb8da"/><stop offset=".78" stop-color="#eed6cc"/><stop offset="1" stop-color="#f6c8a4"/>`;
  const LX = -160, LY = 340;
  const light = NIGHT ? `<stop offset="0" stop-color="#8090c0" stop-opacity="0"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0cc" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd8a8" stop-opacity=".45"/><stop offset=".6" stop-color="#ffd0a0" stop-opacity=".12"/><stop offset="1" stop-color="#ffd0a0" stop-opacity="0"/>`;
  let s = `<defs id="cdDefs">
    <linearGradient id="cdSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="cdLight" cx="${LX}" cy="${LY}" r="1700" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="cdMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity=".95"/></linearGradient>
    <radialGradient id="cdGlow"><stop offset="0" stop-color="${LAMP}" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".3"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <radialGradient id="cdPool"><stop offset="0" stop-color="#ffc070" stop-opacity=".5"/><stop offset=".55" stop-color="#ffb060" stop-opacity=".14"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>
    <radialGradient id="cdMoon"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".5"/><stop offset=".3" stop-color="#9fb8f0" stop-opacity=".16"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
    <filter id="cdCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="3" seed="23" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="cdPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .45  0 0 0 0 .5  0 0 0 .6 0"/></filter>
    <filter id="cdSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="cdWisp" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".005 .03" numOctaves="4" seed="19" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="5"/></filter>
    <filter id="cdPuff" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="15" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
    <filter id="cdLeafy" x="-10%" y="-6%" width="120%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="27" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#cdSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 900; i++) { const x = rs() * W, y = Math.pow(rs(), 1.3) * 390, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.6 : F(.45 + rs() * .6)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(Math.max(.1, .25 + rs() * .6 * (1 - y / 420)))}"/>`; }
    s += `<circle cx="1180" cy="140" r="190" fill="url(#cdMoon)"/><circle cx="1180" cy="140" r="30" fill="#f2f0e2"/><circle cx="1170" cy="132" r="6" fill="#c8c8b8" opacity=".45"/><circle cx="1190" cy="150" r="4.5" fill="#c8c8b8" opacity=".4"/><circle cx="1188" cy="126" r="3.5" fill="#c8c8b8" opacity=".35"/>`;
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#cdLight)"/>`;
    s += `<g class="rays" opacity=".06" filter="url(#cdSoft)">`;
    for (let k = 0; k < 6; k++) { const a = -.12 + k * .06, L = 2300;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin winter stratus ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#cdCloudy)">`;
    const lobes = [];
    for (let k = 0; k < 10; k++) { const t = k / 9; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .02 * (.6 + rs() * .7), w * (.05 + rs() * .04)]); }
    if (NIGHT) c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .025)}" fill="#14204a" opacity=".6"/>`;
    else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .03)}" rx="${F(w * .56)}" ry="${F(w * .03)}" fill="#d6c4cc" opacity=".8"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .25)}" rx="${F(R * 1.3)}" ry="${F(R * .42)}" fill="#e8d6d8" opacity=".9"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.05)}" ry="${F(R * .4)}" fill="#faf2ee" opacity=".92"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .3)}" cy="${F(ly - R * .14)}" rx="${F(R * .55)}" ry="${F(R * .18)}" fill="#ffeed8"/>`); }
    return c + `</g></g>`; };
  s += `<g opacity="${NIGHT ? 1 : .72}">` + cloud(480, 110, 440, "drift1") + cloud(1320, 60, 240, "drift2") + cloud(1980, 150, 460, "drift3") + cloud(2430, 70, 230, "drift1") + cloud(240, 230, 250, "drift2") + `</g>`;
  const cloudPart = s; s = DEFS;

  /* ================= the world ================= */
  const LIGHTV = NIGHT ? [.3, .8, -.2] : [-.65, .32, -.45];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHTV, tone: T, fog: HZ, fogK: .00022,
    shadow: SHADE, rim: RIM, shade: .55, hi: .08, night: NIGHT, lamp: LAMP });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z;
  let KB = 0;   // painter-order offset: the train is drawn after (over) the track and ground
  { const wb = w.box, wc = w.cyl, wa = w.add, wsp = w.sprite;
    w.box = o => wb({ ...o, bias: (o.bias || 0) + KB });
    w.cyl = o => wc({ ...o, bias: (o.bias || 0) + KB });
    w.add = (f, o = {}) => wa(f, { ...o, key: o.key === undefined ? undefined : o.key + KB, bias: (o.bias || 0) + KB });
    w.sprite = o => wsp({ ...o, bias: (o.bias || 0) + KB }); }
  const TX = -2.2;                       // track centre line (x), running straight away down +z
  const DECK = .95, DX0 = -.3, DX1 = 7.8;  // platform: x range and height

  /* ---------- firs (tiered, snow on every tier) ---------- */
  const G = ["#0e2420", "#16382f", "#1f4a3c", "#2b5e4a", "#3c7660", "#4e8c74"];
  const fir = (px, py, hp, fog, rr, o = {}) => {
    const C = c => T(mix(c, HZ, fog));
    const n = hp > 300 ? 13 : hp > 150 ? 11 : hp > 70 ? 8 : hp > 30 ? 6 : 4;
    const SN = [C("#f8faff"), C("#e2eaf8"), C("#b6c6e4"), C("#8fa4cc")];
    let g = `<ellipse cx="${F(px + hp * .42)}" cy="${F(py + hp * .01)}" rx="${F(hp * .46)}" ry="${F(Math.max(1, hp * .026))}" fill="${NIGHT ? "#02061a" : "#5a72a8"}" opacity=".3"/>`;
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
    if (o.deco) {                               // the platform Christmas tree: bulbs, tinsel, a star
      const cols = ["#ff5a4a", "#ffd24a", "#5ac8ff", "#ff9a3a", "#9aff9a", "#ff7ad0"], nb = Math.round(hp * .5);
      for (let q = 0; q < nb; q++) { const t = .08 + rr() * .84, hw = hp * (.06 + .215 * t) * .85, bx = px + (rr() * 2 - 1) * hw * .85, by = py - hp * (1 - t * .88) + hp * .06 * rr() + hp * .04, c = cols[q % cols.length];
        if (NIGHT) g += `<circle cx="${F(bx)}" cy="${F(by)}" r="${F(Math.max(2, hp * .02))}" fill="${c}" opacity=".3"/>`;
        g += `<circle cx="${F(bx)}" cy="${F(by)}" r="${F(Math.max(1, hp * .0085))}" fill="${NIGHT ? mix(c, "#ffffff", .45) : c}"/>`; }
      const sy = py - hp * 1.0, sr = Math.max(3, hp * .028);
      if (NIGHT) g += `<circle cx="${F(px)}" cy="${F(sy)}" r="${F(sr * 3.4)}" fill="url(#cdGlow)"/>`;
      let star = ""; for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr2 = q % 2 ? sr * .45 : sr; star += (q ? "L" : "M") + F(px + Math.cos(a) * rr2) + "," + F(sy + Math.sin(a) * rr2); }
      g += `<path d="${star}Z" fill="#ffd24a"/>`;
      if (NIGHT) g += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(hp * .3)}" ry="${F(hp * .03)}" fill="url(#cdPool)"/>`; }
    return `<g filter="url(#cdLeafy)">${g}</g>`; };
  const treeAt = (x, z, h, o = {}) => { const rr = rng(seed + Math.round(x * 7.3 + z * 13.1)), y = (o.y ?? ground(x, z));
    w.sprite({ x, z, y, bias: o.bias || 0, fn: (px, py, k, fog) => fir(px, py, Math.min(h * k, py - 200), fog, rr, o) }); };

  /* ---------- ground: snow field, flat around the tracks ---------- */
  const ground = (x, z) => { const d = Math.abs(x - TX);
    return .12 + .09 * N1(x / 18, z / 18) * sm((d - 4) / 8) * sm((z - 8) / 30) + .02 * N2(x / 4, z / 4) * sm((d - 3) / 6) + 7 * sm((z - 260) / 500); };

  /* ---------- one low wooded ridge far behind ---------- */
  { const rP = rng(7731), PK = [];
    for (let x = -14000; x < 14000; x += 1300 * (.6 + rP() * .7)) PK.push({ x, z: 6200 + (rP() - .5) * 700, h: 360 * (.7 + rP() * .5), rx: 1400 * (.8 + rP() * .7), rz: 1300 });
    const MF = mountainField({ seed: 7731, scale: 2100, oct: 6, warp: .3, peaks: PK });
    const colR = mountainColor({ seed: 83, snow: 230, tree: 650, forest: "#3a4a54", rock: "#8a8294", rock2: "#605a70", snowC: "#f6f8fc" });
    w.raster({ tag: "r1", z0: 4400, z1: 9000, step: .0012, minStep: 1, scale: .75, top: 130, bottom: WY + 8, h: (x, z) => MF(x, z) * .8,
      col: colR, tone: rgbTone(T), fog: HZ, fogK: .00014, amb: NIGHT ? .56 : .5, light: LIGHTV }); }

  w.terrain({ x0: z => -z * .95 - 2, x1: z => z * .95 + 2, z0: 2.2, z1: 900, nx: 130, nz: 100, shade: .3, h: ground,
    col: (x, y, z) => { const n = N3(x / 14, z / 14) * .5 + N2(x / 3, z / 3) * .3; return mix(mix("#fdfeff", "#c8d4ee", sm(.5 - n * .9) * .25), "#eef0f8", Math.abs(N1(x / 2, z / 2)) * .1); } });

  /* ---------- the track: ballast, ties, rails (straight, one vanishing point) ---------- */
  const ZE = [4, 7, 11, 16, 19.5, 24, 33, 48, 70, 105, 160, 300];
  const Q = (x0, x1, z0, z1, y) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
  for (let i = 0; i < ZE.length - 1; i++) {
    const za = ZE[i], zb = ZE[i + 1];
    w.add([{ P: Q(TX - 2.1, TX + 2.1, za, zb, .14), c: "#aab0bd", up: true, sh: .15, seam: true },
           { P: Q(TX - 1.5, TX + 1.5, za, zb, .16), c: "#8a8e9c", up: true, sh: .15, seam: true }], { key: za - .5 });
    const ties = []; for (let z = za; z < zb; z += .75) ties.push({ P: Q(TX - 1.3, TX + 1.3, z, Math.min(zb, z + .24), .2), c: "#4a3a32", up: true, sh: .3 });
    w.add(ties, { key: za - .52 });
    [-.72, .72].forEach(o => { w.add([{ P: [[TX + o, .3, za], [TX + o, .3, zb]], c: "#6e7482", ln: .12, min: 1 }, { P: [[TX + o + .02, .35, za], [TX + o + .02, .35, zb]], c: "#f2f6ff", ln: .05, min: .5, op: .8 }], { key: za - .54 }); });
    [-1, 1].forEach(sd => w.add([{ P: [[TX + sd * 2.15, .2, za], [TX + sd * 2.15, .2, zb]], c: "#f4f8ff", ln: .4, min: 1.2 }], { key: za - .55 })); }

  /* ---------- the platform ---------- */
  w.add([{ P: [[DX0, .1, 16], [DX1, .1, 16], [DX1, DECK, 22], [DX0, DECK, 22]], c: "#e6ebf5", up: true, sh: .2, seam: true },
         { P: [[DX0, .1, 16], [DX0, DECK, 22], [DX0 + .02, DECK, 22]], c: "#d8e0f0", up: true }], { key: 21.5 });
  for (let z0 = 22; z0 < 86; z0 += 4) {          // slabs, so lamps and presents sort over the deck
    w.box({ x: (DX0 + DX1) / 2, z: z0 + 2, y: 0, w: DX1 - DX0, d: 4.02, h: DECK, c: "#6a5a4e", top: "#d9dfec", bias: 2 });
    w.add([{ P: [[DX0 - .01, DECK - .02, z0], [DX0 - .01, DECK - .02, z0 + 4]], c: "#e6b84a", ln: .09, min: 1 },
           { P: [[DX0 - .015, .12, z0 + 1.1], [DX0 - .015, DECK, z0 + 1.1]], c: "#4a3e36", ln: .03, min: .4, op: .5 }, { P: [[DX0 - .015, .12, z0 + 3.1], [DX0 - .015, DECK, z0 + 3.1]], c: "#4a3e36", ln: .03, min: .4, op: .5 }], { key: z0 + 1.9 }); }

  /* ---------- the locomotive: a black 4-6-0 with a green cab, head-on ---------- */
  KB = -12;
  const EX = TX, ZN = 22.6;
  const ring = (z, rad, yc, n = 12, xc = EX) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + .26; return [xc + Math.cos(a) * rad, yc + Math.sin(a) * rad, z]; });
  const prism = (z0, z1, rad, yc, c, n = 12) => { const A = ring(z0, rad, yc, n), B = ring(z1, rad, yc, n), f = [];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push({ P: [A[i], A[j], B[j], B[i]], c, seam: true }); } return f; };
  { const f = prism(ZN, 30.4, 1.02, 1.95, "#23252c");
    f.push({ P: ring(ZN, 1.02, 1.95), c: "#2c2f38", two: true });                       // smokebox front
    f.push({ P: ring(ZN - .02, .78, 1.95, 12), c: "#3a3e48", two: true }, { P: ring(ZN - .04, .5, 1.95, 12), c: "#23252c", two: true });
    [24.3, 26.9, 29.5].forEach(z => f.push(...prism(z - .09, z + .09, 1.07, 1.95, "#b08a3c")));  // brass boiler bands
    f.push({ P: [[EX - .08, 1.95, ZN - .06], [EX + .08, 1.95, ZN - .06], [EX + .08, 1.1, ZN - .06], [EX - .08, 1.1, ZN - .06]], c: "#8a8e98", two: true });
    w.add(f, { center: [EX, 1.95, 26.5], bias: -3 }); }
  w.cyl({ x: EX, z: 23.7, y: 2.75, r0: .3, r1: .46, h: 1.25, n: 10, c: "#17181d", top: "#0e0f12", bias: -4 });      // stack
  w.cyl({ x: EX, z: 23.7, y: 3.9, r0: .5, r1: .5, h: .1, n: 10, c: "#17181d", top: "#303440", bias: -4.1 });
  w.cyl({ x: EX, z: 26.6, y: 2.88, r0: .56, r1: .42, h: .78, n: 10, c: "#b08a3c", top: "#d8b45a", bias: -4 });       // steam dome
  w.cyl({ x: EX, z: 28.2, y: 2.9, r0: .36, r1: .3, h: .55, n: 10, c: "#23252c", top: "#3a3e48", bias: -4 });        // sand dome
  w.box({ x: EX, z: 23.2, y: 2.9, w: .62, d: .5, h: .62, c: "#1a1b20", top: "#e8eef8", bias: -4.2 });                // headlamp
  w.box({ x: EX, z: 22.45, y: .62, w: 2.9, d: .4, h: .55, c: "#a82a28", top: "#c8c0b8", bias: -3.5 });               // buffer beam
  [-.95, .95].forEach(o => w.box({ x: EX + o, z: 22.1, y: .74, w: .26, d: .35, h: .26, c: "#6a6e78", bias: -3.6 }));
  w.box({ x: EX, z: 26.5, y: 1.0, w: 2.9, d: 8.4, h: .14, c: "#2a2a30", top: "#e8eef8", bias: -2 });                  // footplate
  [-1.18, 1.18].forEach(o => w.box({ x: EX + o, z: 23.9, y: 1.12, w: .55, d: 1.6, h: .7, c: "#2e3038", top: "#e8eef8", bias: -3.6 }));   // cylinders
  // pilot (cowcatcher): a sloped bar frame under the buffer beam
  { const f = [{ P: [[EX - 1.1, 1.0, ZN - .2], [EX + 1.1, 1.0, ZN - .2], [EX + .25, .22, ZN - 1.3], [EX - .25, .22, ZN - 1.3]], c: "#34363e", two: true }];
    for (let i = -4; i <= 4; i++) f.push({ P: [[EX + i * .26, .98, ZN - .22], [EX + i * .085, .24, ZN - 1.28]], c: "#8a8e98", ln: .035, min: .5 });
    w.add(f, { key: 21, bias: -3 }); }
  // cab
  w.box({ x: EX, z: 32.5, y: 1.1, w: 2.8, d: 4.0, h: 2.4, c: "#1f4a3a", top: "#20382e", bias: -3 });
  w.box({ x: EX, z: 32.5, y: 3.45, w: 3.2, d: 4.5, h: .24, c: "#2a2a30", top: "#eef2f8", bias: -3.2 });
  { const f = [], X = EX + 1.41;                                              // cab side windows on the platform side
    [[31.0, 32.0], [32.8, 33.9]].forEach(([a, b]) => f.push({ P: [[X, 2.2, a], [X, 2.2, b], [X, 3.1, b], [X, 3.1, a]], c: NIGHT ? LAMP : "#3a4a5a", glow: NIGHT }));
    f.push({ P: [[X, 1.2, 30.6], [X, 1.2, 34.4]], c: "#b08a3c", ln: .07, min: 1 });
    w.add(f, { center: [EX, 2, 32.5], bias: -4 }); }
  // wheels on the platform side: leading truck and three drivers, coupling rod, spokes
  { const f = [], X = EX + 1.26, wheel = (zc, rad) => { const n = 16, P = [], Pr = [];
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push([X, rad + Math.sin(a) * rad, zc + Math.cos(a) * rad]); Pr.push([X + .01, rad + Math.sin(a) * rad * .78, zc + Math.cos(a) * rad * .78]); }
      f.push({ P, c: "#a82a28", two: true }, { P: Pr, c: "#1c1e24", two: true });
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + .3; f.push({ P: [[X + .02, rad, zc], [X + .02, rad + Math.sin(a) * rad * .8, zc + Math.cos(a) * rad * .8]], c: "#8a8e98", ln: .05, min: .5 }); }
      f.push({ P: [[X + .03, rad, zc - .02], [X + .03, rad, zc + .02]], c: "#d8b45a", ln: rad * .5, min: 1.2 }); };
    wheel(23.6, .46); [25.2, 27.4, 29.6].forEach(z => wheel(z, .8));
    f.push({ P: [[X + .06, .9, 25.2], [X + .06, .9, 29.6]], c: "#b8bcc6", ln: .09, min: 1 });
    f.push({ P: [[X - .02, 1.15, 24.3], [X - .02, 1.15, 25.6]], c: "#b8bcc6", ln: .1, min: 1 });
    w.add(f, { center: [EX, 1, 26.5], bias: -4.5 }); }
  // tender and coach (the camera sees their platform-side flanks and fronts)
  w.box({ x: EX, z: 38.0, y: .85, w: 2.7, d: 6.2, h: 1.55, c: "#1e2026", top: "#2a2c34", bias: -3 });
  w.box({ x: EX, z: 38.0, y: 2.4, w: 2.2, d: 5.3, h: .55, c: "#15161b", top: "#e8eef8", bias: -3.2 });
  w.add([{ P: [[EX + 1.36, 2.2, 35], [EX + 1.36, 2.2, 41]], c: "#b08a3c", ln: .06, min: 1 }], { key: 35, bias: -4 });
  { const f = []; [36.0, 40.0].forEach(zc => { const n = 12, P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push([EX + 1.37, .45 + Math.sin(a) * .45, zc + Math.cos(a) * .45]); } f.push({ P, c: "#1c1e24", two: true }); });
    w.add(f, { center: [EX, 1, 38], bias: -4 }); }
  w.box({ x: EX, z: 51.0, y: .8, w: 2.9, d: 17, h: 2.9, c: "#7c2326", top: "#7c2326", bias: -3 });
  w.box({ x: EX, z: 51.0, y: 3.7, w: 3.1, d: 17.4, h: .4, c: "#3a2a2a", top: "#eef2f8", bias: -3.2 });
  { const f = [], X = EX + 1.46;
    for (let k = 0; k < 6; k++) { const a = 43.2 + k * 2.6; f.push({ P: [[X, 1.9, a], [X, 1.9, a + 1.5], [X, 3.2, a + 1.5], [X, 3.2, a]], c: NIGHT ? LAMP : "#e8dca8", glow: true }); }
    f.push({ P: [[X, 1.3, 42.4], [X, 1.3, 59.6]], c: "#d8b45a", ln: .08, min: 1 });
    w.add(f, { center: [EX, 2, 51], bias: -4 }); }
  { const f = [], X = EX + 1.47; [43.5, 46, 56, 58.5].forEach(zc => { const n = 12, P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push([X - .05, .45 + Math.sin(a) * .42, zc + Math.cos(a) * .42]); } f.push({ P, c: "#1c1e24", two: true }); });
    w.add(f, { center: [EX, 1, 51], bias: -4 }); }

  /* ---------- Christmas on the engine: wreath, bulb strings, headlamp glow ---------- */
  const wreath = (x, y, z, rad) => w.sprite({ x, y, z, bias: -6, fn: (px, py, k) => { const R = rad * k; let g = `<circle cx="${F(px)}" cy="${F(py)}" r="${F(R)}" fill="none" stroke="${T("#1f5a34")}" stroke-width="${F(R * .42)}"/><circle cx="${F(px)}" cy="${F(py)}" r="${F(R)}" fill="none" stroke="${T("#3c8a50")}" stroke-width="${F(R * .16)}" stroke-dasharray="${F(R * .5)} ${F(R * .35)}"/>`;
      for (let q = 0; q < 7; q++) { const a = q * .9; g += `<circle cx="${F(px + Math.cos(a) * R)}" cy="${F(py + Math.sin(a) * R)}" r="${F(Math.max(.8, R * .09))}" fill="#d63a34"/>`; }
      g += `<path d="M${F(px - R * .5)},${F(py + R * .95)} l${F(R * .5)},${F(-R * .2)} l${F(R * .5)},${F(R * .2)} l${F(-R * .5)},${F(R * .2)}Z" fill="${T("#d63a34")}"/>`;
      if (NIGHT) g += `<circle cx="${F(px)}" cy="${F(py)}" r="${F(R * 1.6)}" fill="url(#cdGlow)" opacity=".3"/>`;
      return g; } });
  const BULBS = ["#ff5a4a", "#ffd24a", "#5ac8ff", "#ff9a3a", "#8aff8a"];
  const swag = (A, B, n, sag, off = 0) => { const pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - Math.sin(t * Math.PI) * sag, A[2] + (B[2] - A[2]) * t]); }
    w.add([{ P: pts, c: "#26282a", ln: .02, min: .6, op: .8 }], { key: Math.min(A[2], B[2]), bias: -5 });
    pts.forEach(([x, y, z], i) => { const c = BULBS[(i + off) % 5];
      w.sprite({ x, z, y, bias: -6, fn: (px, py, k) => (NIGHT ? `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(2.5, k * .2))}" fill="${c}" opacity=".28"/>` : "") + `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(1.2, k * .075))}" fill="${NIGHT ? mix(c, "#ffffff", .5) : T(c)}"/>` }); }); };
  if (XM) {
    wreath(EX, 1.95, ZN - .1, .62);
    swag([EX + 1.2, 1.75, 23.2], [EX + 1.2, 1.75, 30.0], 10, .25);
    swag([EX + 1.49, 3.75, 42.2], [EX + 1.49, 3.75, 59.8], 22, .0, 2);
    swag([EX - 1.38, 1.25, ZN - .2], [EX + 1.38, 1.25, ZN - .2], 8, .12, 1);
  }
  if (NIGHT) {
    w.sprite({ x: EX, z: ZN - .5, y: 3.2, bias: -8, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 1.9)}" fill="url(#cdGlow)"/><circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(2.5, k * .22))}" fill="#fffbe6"/>` });
    w.sprite({ x: EX, z: ZN - 1.2, y: 0, bias: -8, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py + 2)}" rx="${F(k * 3.2)}" ry="${F(k * .3)}" fill="url(#cdPool)" opacity=".9"/>` });
  }

  KB = 0;
  /* ---------- lamp posts, presents, bench, the platform tree ---------- */
  const LAMPZ = [28, 40, 52, 64], LP = LAMPZ.map(z => ({ x: .9, z, y: DECK }));
  LP.forEach(({ x: lx, z: lz, y: ly }) => {
    w.cyl({ x: lx, z: lz, y: ly, r0: .13, r1: .09, h: 3.4, n: 8, c: "#26282c", top: "#26282c", bias: -3 });
    w.box({ x: lx, z: lz, y: ly + 3.4, w: .46, d: .46, h: .58, c: NIGHT ? LAMP : "#d4dce4", glow: NIGHT, top: "#e8eef8", bias: -3.2 });
    w.box({ x: lx, z: lz, y: ly + 3.98, w: .66, d: .66, h: .14, c: "#26282c", top: "#f4f8ff", bias: -3.3 });
    if (XM) wreath(lx - .02, ly + 2.6, lz - .15, .38);
    if (NIGHT) {
      w.sprite({ x: lx, z: lz - .2, y: ly + 3.7, bias: -9, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 2.6)}" fill="url(#cdGlow)" opacity=".6"/>` });
      w.sprite({ x: lx, z: lz, y: ly, bias: -9, fn: (px, py, k) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(k * 6.5)}" ry="${F(k * .6)}" fill="url(#cdPool)"/>` }); } });
  if (XM) for (let i = 0; i < LP.length - 1; i++) swag([LP[i].x, LP[i].y + 3.7, LP[i].z], [LP[i + 1].x, LP[i + 1].y + 3.7, LP[i + 1].z], 14, .9, i);
  // the platform fir (dressed only on Christmas days)
  treeAt(6.0, 25, 4.4, { y: DECK, deco: XM, bias: -4 });
  if (XM) {
    const gift = (x, z, wd, dp, ht, c, rb) => { w.box({ x, z, y: DECK, w: wd, d: dp, h: ht, c, top: mix(c, "#ffffff", .25), bias: -3 });
      w.add([{ P: [[x - wd / 2 - .01, DECK + ht * .5, z - dp / 2 - .01], [x + wd / 2 + .01, DECK + ht * .5, z - dp / 2 - .01]], c: rb, ln: .07, min: .8 },
             { P: [[x, DECK + ht + .005, z - dp / 2], [x, DECK + ht + .005, z + dp / 2]], c: rb, ln: .07, min: .8 }], { key: z - 1, bias: -4 }); };
    gift(3.6, 30.5, .9, .8, .65, "#b02a30", "#f2d060"); gift(4.5, 31.6, .7, .7, .5, "#2a6a4a", "#f4f0e6"); gift(2.9, 31.6, .6, .55, .42, "#2a4a9a", "#f2d060");
    gift(4.1, 30.8, .5, .5, .38, "#f4f0e6", "#b02a30"); gift(5.3, 30.2, 1.0, .75, .55, "#8a2a6a", "#f2d060"); gift(3.9, 34.5, .8, .7, .6, "#c8802a", "#2a6a4a");
    // a trunk and a milk churn on the deck
    w.box({ x: 1.9, z: 25.5, y: DECK, w: 1.1, d: .65, h: .6, c: "#5a3a26", top: "#6a4a32", bias: -3 }); w.cyl({ x: 6.6, z: 27, y: DECK, r0: .25, r1: .22, h: .75, n: 10, c: "#9aa0a8", top: "#c8ccd4", bias: -3 });
  }
  { const bx = 2.9, bz = 40; // bench on the deck, back to the depot
    w.box({ x: bx, z: bz, y: DECK + .42, w: .5, d: 1.9, h: .08, c: "#7a5636", top: "#f0f4fa", bias: -3 });
    w.box({ x: bx + .3, z: bz, y: DECK + .55, w: .07, d: 1.9, h: .5, c: "#6a4a30", top: "#f0f4fa", bias: -3 });
    [-.8, .8].forEach(o => w.box({ x: bx, z: bz + o, y: DECK, w: .4, d: .08, h: .45, c: "#26282c", bias: -3 })); }

  /* ---------- the depot ---------- */
  const DEP = { x: 11.6, z: 52, y: DECK, yaw: -90 }, DW = 24, DD = 5.4;
  w.house({ ...DEP, w: DW, d: DD, h: 3.0, rh: 1.3, wall: "#d6b062", roof: "#eef2f8", trim: "#f4ecd8", shut: "#5a3a2a", rng: rl, chim: .3, chimC: "#7a5a4a", roof3: "hip", winGap: 3.1, door: .5, doorC: "#5a2a22", shingle: false, ao: false, fy: undefined, ov: .6,
    win: (u, ri, n) => n === "front" || n === "back" });
  // the platform canopy: a snow-capped roof on posts along the depot front
  { w.box({ x: 6.9, z: 52, y: DECK + 2.95, w: 4.4, d: 25, h: .22, c: "#5a3a2a", top: "#f4f7fd", bias: -3 });
    for (let z = 41; z <= 63; z += 4.4) w.box({ x: 4.8, z, y: DECK, w: .2, d: .2, h: 2.95, c: "#f0ead8", bias: -3.5 }); }
  { const FR = w.frame(DEP).P, bg = [];
    // eave brackets and a platform-side bench board along the wall
    for (let k = 0; k < 9; k++) { const u = -DW / 2 + 1.8 + k * 3.0; bg.push({ P: [FR([u, 3.0, -DD / 2 - .05]), FR([u, 2.3, -DD / 2 - .55])], c: "#5a3a2a", ln: .1, min: .8 }); }
    w.add(bg, { key: 30, bias: -4 });
    // the station board over the door
    const dm = FR([0, 3.4, -DD / 2 - .12]);
    w.sprite({ x: dm[0], z: dm[2], y: dm[1], bias: -6, fn: (px, py, k) => `<rect x="${F(px - 1.6 * k * .6)}" y="${F(py - .55 * k)}" width="${F(3.2 * k * .6)}" height="${F(.6 * k)}" fill="${T("#1f4a3a")}" stroke="${T("#f4ecd8")}" stroke-width="${F(Math.max(.6, k * .05))}"/>` });
    if (XM) { const wr = FR([0, 2.1, -DD / 2 - .2]); wreath(wr[0], DECK + 2.9 - .0, wr[2], .5);
      for (let k = -3; k <= 3; k++) { if (!k) continue; const u = k * 3.1, q = FR([u, 2.55, -DD / 2 - .25]); wreath(q[0], q[1], q[2], .32); }
      const a = FR([-DW / 2 + .6, 3.05, -DD / 2 - .35]), b = FR([DW / 2 - .6, 3.05, -DD / 2 - .35]);
      swag(a, b, 36, .5, 1); }
    if (NIGHT) for (let k = -4; k <= 4; k++) { const q = FR([k * 3.0, 1.6, -DD / 2 - 1]);
      w.sprite({ x: q[0], z: q[2], y: DECK, bias: -9, fn: (px, py, kk) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(kk * 1.8)}" ry="${F(kk * .2)}" fill="url(#cdPool)" opacity=".7"/>` }); } }

  /* ---------- a slatted snow fence along the far side of the track ---------- */
  { const FX = TX - 7.5, fl = [];
    for (let z = 14; z < 120; z += 2.6) { const y = ground(FX, z); w.box({ x: FX, z, y, w: .14, d: .14, h: 1.25, c: "#5a4638", top: "#f4f8ff", bias: -2 }); }
    [.45, .9].forEach(hh => fl.push({ P: [[FX, hh, 14], [FX, hh, 120]], c: "#7a6450", ln: .08, min: .8 }));
    for (let z = 14.8; z < 120; z += .5) fl.push({ P: [[FX, .15, z], [FX, 1.1, z]], c: "#8a7460", ln: .05, min: .5, op: .6 });
    w.add(fl, { key: 13, bias: -2 }); }

  /* ---------- telegraph poles and wires on the far side ---------- */
  { const PX = TX - 4.6, PZ = [30, 52, 78, 108, 142, 182, 230]; let prev = null;
    PZ.forEach(z => { const y = ground(PX, z);
      w.cyl({ x: PX, z, y, r0: .16, r1: .11, h: 5.6, n: 7, c: "#4a3a30", top: "#e8eef8", bias: -2 });
      w.box({ x: PX, z, y: y + 4.9, w: 1.8, d: .14, h: .12, c: "#3a2e28", top: "#e8eef8", bias: -2.2 });
      const tops = [-.8, 0, .8].map(o => [PX + o, y + 5.05, z]);
      if (prev) tops.forEach((t, i) => w.add([{ P: [prev[i], t].map((p, j) => [p[0], p[1] - (j ? 0 : 0), p[2]]), c: "#2a2c30", ln: .02, min: .6, op: .8 }], { key: prev[i][2], bias: 0 }));
      prev = tops; }); }

  /* ---------- firs: the wooded wall behind, a few on the field side ---------- */
  for (let i = 0; i < 560; i++) { const z = 90 + Math.pow(r(), .82) * 560, x = (r() - .5) * 2.6 * z, u = sx(x, z);
    if (u < -60 || u > W + 60) continue;
    if (Math.abs(x - TX) < 5 + z * .01) continue;
    if (x > 0 && x < 9 && z < 140) continue;
    if (N2(x / 120, z / 120) < -.4) continue;
    treeAt(x, z, (11 + r() * 8) * (.78 + .22 * sm(z / 160))); }
  [[-12, 34, 8], [-17, 46, 9.5], [-9.5, 70, 10], [-21, 62, 11], [-26, 90, 12], [19, 62, 10], [24, 78, 11.5], [30, 56, 10], [17, 100, 12]].forEach(([x, z, h]) => treeAt(x, z, h));

  /* ---------- window light ---------- */
  if (NIGHT) { const FR = w.frame(DEP).P;
    for (let k = -4; k <= 4; k += 2) { const q = FR([k * 3.0, 1.9, -DD / 2 - .4]);
      w.sprite({ x: q[0], z: q[2], y: q[1], bias: -9, fn: (px, py, kk) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(kk * 2.8)}" fill="url(#cdGlow)" opacity=".4"/>` }); } }

  /* ---------- snow-grain sparkle on the deck and field ---------- */
  { let sp = "";
    for (let i = 0; i < 260; i++) { const z = 14 + Math.pow(rg(), 1.5) * 90, x = (rg() * 2 - 1) * z * .85, y = (x > DX0 && x < DX1) ? DECK : ground(x, z), p = w.proj([x, y, z]);
      if (p[1] < WY + 4 || p[1] > 715) continue;
      sp += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(.6 + rg() * 1.0)}" fill="${NIGHT ? "#d8e4ff" : "#ffffff"}" opacity="${F(.35 + rg() * .5)}"/>`; }
    w.sprite({ x: 0, z: 4, y: 0, bias: -20, fn: () => `<g class="sparkle">${sp}</g>` }); }

  /* ---------------- assemble ---------------- */
  const mist = (y0, y1, op) => `<g filter="url(#cdWisp)"><rect x="-80" y="${y0}" width="${W + 160}" height="${y1 - y0}" fill="url(#cdMist)" opacity="${NIGHT ? op * .55 : op}"/></g>`;
  s += w.draw({ where: o => o.tag === "r1" });
  s += mist(340, WY + 6, .6);
  s += w.draw({ where: o => !o.raster });
  const puff = (top, dx, rise, op, n = 14) => { let g = `<g class="smoke" filter="url(#cdPuff)" opacity="${NIGHT ? op * .5 : op}">`;
    for (let i = 0; i < n; i++) { const t = i / (n - 1);
      g += `<ellipse cx="${F(top[0] + t * t * dx + Math.sin(i * 1.3) * 6)}" cy="${F(top[1] - t * rise)}" rx="${F(5 + t * 34)}" ry="${F(4 + t * 20)}" fill="${NIGHT ? "#8890b0" : "#f6f2ee"}" opacity="${F(.8 - t * .62)}"/>`; }
    return g + `</g>`; };
  s += puff(w.proj([EX, 4.0, 23.7]), 150, 150, .85);
  s += puff(w.proj([EX + .4, 3.5, 26.6]), 90, 70, .35, 8);
  s += puff(w.proj([DEP.x - .2, DECK + 4.4, 43 - 4]), 40, 60, .5, 9);
  if (NIGHT) s += `<defs><linearGradient id="cdDark" x1="0" y1="${WY + 30}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#040818" stop-opacity="0"/><stop offset="1" stop-color="#040818" stop-opacity=".45"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#cdDark)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#cdPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
