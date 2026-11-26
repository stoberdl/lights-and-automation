/* Frozen Falls Pass (redo, 2026-11-26): a granite mountain pass in deep winter.
   A waterfall frozen into blue-white ice columns hangs 30 m from a notch in a
   horseshoe granite headwall, just right of centre; snowy peaks show through the
   notch behind it. The frozen creek winds out of the iced-over plunge pool toward
   us, under an old hump-backed stone footbridge (one elliptical arch, icicles on
   the arch ring, snow on the parapets), turned 18 degrees so its right end
   recedes toward the falls. A small stone refuge hut with a smoking chimney sits
   on the left bank; snow-loaded firs stand on the floor and crowd the rim; snowy
   granite boulders, dry grass stalks, a snowy log and a line of fox tracks fill
   the foreground. Seen standing on the snow, eye 2.2 m, f 2000.
   opts.time === "night": a waning gibbous moon over the notch, stars, the hut's
   windows and a bridge lantern lit, blue moonlit snow.
   Land is one world3d() raster, shaded per pixel (snow shades to blue, not grey);
   the bridge, hut, trees, rocks and the falls are placed in metres by the same
   camera. Scenes are drawn dry: no falling snow. Same shape as
   reference/autumn-valley.js. Needs rng(), mix(), world3d(), noise2(),
   mountainField(), mountainColor(), hexRGB() and rgbTone() from
   reference/scene-helpers.js. opts.part = "sky" | "clouds" | "land".          */
function frozenFallsPassArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 1126;
  const r = rng(seed), rs = rng(seed + 5), rb = rng(seed + 31), rt2 = rng(seed + 47);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const WY = 430, EYE = 2.2, FL = 2000;
  const MX = 1140, MY = 66, MR = 26;
  const LX = NIGHT ? MX : -160, LY = NIGHT ? MY : 70;
  const T = c => NIGHT ? mix(mix(c, "#7080a8", .4), "#0a1236", .56) : c;
  const HZ = NIGHT ? "#24305a" : "#dfe7f0", RIM = NIGHT ? "#c4d0f4" : "#fff4dc", SHADE = NIGHT ? "#04060e" : "#3a4466";
  const cl = v => Math.max(0, Math.min(.999, v));
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const blobP = (cx, cy, rx, ry, n, rr = r) => {
    n = n || 7 + Math.floor(rr() * 4);
    const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rr() * .3, k = .8 + rr() * .35;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    let d = `M${F(pts[0][0])},${F(pts[0][1])}`;
    for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n];
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = mx - cx, dy = my - cy, L = Math.hypot(dx, dy) || 1, b = .45 * Math.hypot(x1 - x0, y1 - y0);
      d += ` Q${F(mx + dx / L * b)},${F(my + dy / L * b)} ${F(x1)},${F(y1)}`; }
    return d + "Z";
  };

  /* ---------------- sky: cold clear winter blue, or a moonlit night ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#030719"/><stop offset=".45" stop-color="#0b163c"/><stop offset=".8" stop-color="#1c2a56"/><stop offset="1" stop-color="${HZ}"/>`
    : `<stop offset="0" stop-color="#3a6cb4"/><stop offset=".4" stop-color="#7aa6d8"/><stop offset=".78" stop-color="#c2d6ea"/><stop offset="1" stop-color="#f0e8e0"/>`;
  const light = NIGHT
    ? `<stop offset="0" stop-color="#d4deff" stop-opacity=".36"/><stop offset=".22" stop-color="#9aaae0" stop-opacity=".12"/><stop offset="1" stop-color="#8090c0" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff8e4" stop-opacity=".95"/><stop offset=".18" stop-color="#fff0d0" stop-opacity=".42"/><stop offset=".55" stop-color="#ffe4c0" stop-opacity=".1"/><stop offset="1" stop-color="#ffe4c0" stop-opacity="0"/>`;
  let s = `<defs id="ffdefs">
    <linearGradient id="ffSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="ffLight" cx="${LX}" cy="${LY}" r="${NIGHT ? 820 : 1500}" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="ffHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".6" stop-color="${HZ}" stop-opacity=".7"/><stop offset="1" stop-color="${HZ}" stop-opacity="0"/></linearGradient>
    <radialGradient id="ffMist"><stop offset="0" stop-color="${NIGHT ? "#b4c0e4" : "#ffffff"}" stop-opacity="1"/><stop offset=".55" stop-color="${NIGHT ? "#8a98c4" : "#f2f6fa"}" stop-opacity=".5"/><stop offset="1" stop-color="${NIGHT ? "#8a98c4" : "#f2f6fa"}" stop-opacity="0"/></radialGradient>
    <radialGradient id="ffLamp"><stop offset="0" stop-color="#fff0c0" stop-opacity=".95"/><stop offset=".25" stop-color="#ffc868" stop-opacity=".45"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <radialGradient id="ffMoon" cx=".42" cy=".4"><stop offset="0" stop-color="#fffef6"/><stop offset=".7" stop-color="#f2eedc"/><stop offset="1" stop-color="#d8d4c4"/></radialGradient>
    <filter id="ffNeedle" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="2" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="ffCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".017" numOctaves="3" seed="37" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="30" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.2"/></filter>
    <filter id="ffIce" x="-20%" y="-5%" width="140%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09 .02" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="ffPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="6"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .42  0 0 0 0 .4  0 0 0 .6 0"/></filter>
    <filter id="ffSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="ffFog" x="-30%" y="-80%" width="160%" height="260%"><feTurbulence type="fractalNoise" baseFrequency=".01 .04" numOctaves="3" seed="12" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="30" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="4"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#ffSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 680; i++) { const x = rs() * W, y = Math.pow(rs(), 1.25) * 400, big = rs() < .07;
      if (Math.hypot(x - MX, y - MY) < 150 && rs() < .85) continue;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.7 : F(.5 + rs() * .7)}" fill="${rs() < .2 ? "#ffe8c8" : "#e8ecff"}" opacity="${F(.2 + rs() * .6 * (1 - y / 440))}"/>`; }
    s += `<rect width="${W}" height="${H}" fill="url(#ffLight)"/>`;
    // a waning gibbous moon (about 85% lit, the dark limb to the right), soft maria
    s += `<circle cx="${MX}" cy="${MY}" r="${MR * 1.7}" fill="#fffbe8" opacity=".14" filter="url(#ffSoft)"/>`;
    s += `<circle cx="${MX}" cy="${MY}" r="${MR}" fill="url(#ffMoon)"/>`;
    [[-8, -6, 7, .1], [5, 3, 9, .09], [-3, 9, 5, .08], [9, -8, 4, .07]].forEach(([dx, dy, R, o]) => s += `<ellipse cx="${MX + dx}" cy="${MY + dy}" rx="${R}" ry="${R * .8}" fill="#9a9a90" opacity="${o}"/>`);
    { const a = Math.PI + .25, ca = Math.cos(a), sa = Math.sin(a), k = .55;
      const p = (u, v) => `${F(MX + u * ca - v * sa)},${F(MY + u * sa + v * ca)}`;
      s += `<path d="M${p(0, -MR)} A${MR},${MR} 0 0 0 ${p(0, MR)} A${F(MR * k)},${MR} ${F(a * 57.3)} 0 1 ${p(0, -MR)}Z" fill="#1a2238" opacity=".7"/>`; }
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#ffLight)"/>`;
    s += `<g class="rays" opacity=".07" filter="url(#ffSoft)">`;
    for (let k = 0; k < 6; k++) { const a = .1 + k * .08, L = 1900;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .022) * L)},${F(LY + Math.sin(a - .022) * L)} L${F(LX + Math.cos(a + .022) * L)},${F(LY + Math.sin(a + .022) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin winter heaps, faint over the text corners ---------------- */
  const cloud = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#ffCloudy)">`;
    const lobes = [];
    if (NIGHT) {
      for (let k = 0; k < 9; k++) { const t = k / 8; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .04 * (.6 + rs() * .7), w * (.05 + rs() * .045)]); }
      c += `<ellipse cx="${x}" cy="${y}" rx="${F(w * .55)}" ry="${F(w * .03)}" fill="#141e42"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.4)}" ry="${F(R * .4)}" fill="#1e2a54"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .3)}" cy="${F(ly - R * .12)}" rx="${F(R * .9)}" ry="${F(R * .15)}" fill="#4a5a8c" opacity=".7"/>`);
    } else {
      for (let k = 0; k < 8; k++) { const t = k / 7; lobes.push([x + (t - .5) * w, y - Math.sin(t * Math.PI) * w * .07 * (.6 + rs() * .7), w * (.06 + rs() * .05)]); }
      c += `<ellipse cx="${x}" cy="${F(y + w * .04)}" rx="${F(w * .55)}" ry="${F(w * .04)}" fill="#b4c4da"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .2)}" cy="${F(ly + R * .3)}" rx="${F(R * 1.15)}" ry="${F(R * .6)}" fill="#cad6e6"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R)}" ry="${F(R * .7)}" fill="#f4f6f8"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .32)}" cy="${F(ly - R * .28)}" rx="${F(R * .56)}" ry="${F(R * .3)}" fill="#fffaf0"/>`);
    }
    return c + `</g></g>`;
  };
  s += cloud(520, 150, 240, "drift1") + cloud(1560, 52, 280, "drift2") + cloud(2120, 120, 360, "drift3") + cloud(980, 96, 200, "drift1");
  if (!NIGHT) {   // a pair of ravens over the pass
    s += `<g class="birds" fill="none" stroke="#1e1e26" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".8">`;
    [[1080, 150, 1.1, .1], [1132, 128, .9, -.15]].forEach(([x, y, k, tilt]) =>
      s += `<path transform="rotate(${F(tilt * 30)} ${x} ${y})" d="M${F(x - 16 * k)},${F(y - 4 * k)} q${F(8 * k)},${F(2 * k)} ${F(16 * k)},${F(4 * k)} q${F(8 * k)},${F(-1 * k)} ${F(16 * k)},${F(-4 * k)}"/>`);
    s += `</g>`;
  }
  const cloudPart = s; s = DEFS;

  /* ================= the world =================
     Eye 2.2 m above the valley floor; metres, x right, y up, z away. The falls hang
     from a notch in the headwall at (XF, ZF); the glacial floor widens toward us and
     the frozen creek winds out to the lower left. */
  const XF = 15.4, ZF = 220, LIP = 30;
  const LIGHT = NIGHT ? [-.2, .6, .5] : [-.64, .5, -.32];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHT, tone: T, fog: HZ, fogK: .00055,
    shadow: SHADE, rim: RIM, shade: .5, hi: .25, night: NIGHT, lamp: "#ffc868" });
  const N1 = noise2(seed), N2 = noise2(seed + 3), N3 = noise2(seed + 9);
  const sx = (x, z) => 1280 + FL * x / z, sy = (y, z) => WY + FL * (EYE - y) / z;
  /* the land never rises above yLim on screen: low over the text corners, open in the middle */
  const cen = u => Math.exp(-(((u - 1250) / 260) ** 2));
  const yLim = u => 262 - 220 * cen(u);
  const cenW = u => Math.exp(-(((u - 1330) / 420) ** 2));
  const capH = (x, z) => EYE + (WY - yLim(sx(x, z))) * z / FL * (.95 + .05 * N3(x / 60, z / 60));
  const ax = z => -2 + 17.4 * sm((z - 50) / 170);                                         // valley axis
  const hw = z => 26 + .55 * Math.max(0, ZF - 14 - z) + 4 * N1(z / 30, 1.7);               // half width to the wall foot
  const ZH = x => ZF + .01 * (x - XF) ** 2 + 3 * N2(x / 18, 4.2);                           // the horseshoe headwall
  const smin = (a, b, k) => -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k));
  const xc = z => -6 + 21.4 * sm((z - 55) / 160) + 2.5 * Math.sin(z / 23 + .6) * (1 - sm((z - 150) / 60));
  const cw = z => 2.4 + .8 * Math.sin(z / 19) + Math.max(0, 40 - z) * .05;
  const MF = mountainField({ seed: 1311, scale: 1500, oct: 6, peaks: [
    { x: -60, z: 2900, h: 620, rx: 700, rz: 600 }, { x: 420, z: 3300, h: 470, rx: 600, rz: 700 }, { x: -950, z: 3300, h: 250, r: 1100 }, { x: 1600, z: 3700, h: 260, r: 1100 }, { x: -520, z: 2400, h: 330, r: 600 } ] });
  const geo = (x, z) => {
    const e = smin(hw(z) - Math.abs(x - ax(z)), ZH(x) - z, 4);
    const nearF = Math.hypot((x - XF) / 1.6, Math.max(0, ZF - 34 - z) * .9);
    const tal = (9 + 3 * N2(x / 20, z / 20)) * sm(nearF / 16);
    return { e, tal }; };
  const chan = (x, z) => Math.min(Math.abs(x - xc(z)) - cw(z), Math.hypot((x - XF) / 1.3, z - (ZF - 9)) - 12) + .8 * N3(x / 9, z / 9);
  const hT = (x, z) => {
    const { e, tal } = geo(x, z);
    const cw2 = cenW(sx(x, z)), rimH = (LIP + 6 + 2 * N3(x / 50, z / 50)) * cw2 + z * (.05 + .012 * N1(x / 40, z / 40)) * (1 - cw2);
    let h;
    if (e >= 0) {                                    // the valley floor under deep, wind-rippled snow
      h = .9 + .35 * N2(x / 9, z / 9) + .14 * N1(x / 2.7, z / 2.7) + .04 * N3(x / .9, z / .9);
      if (e < tal) h += (5 + 2 * N1(x / 25, z / 25)) * Math.pow(1 - e / tal, 1.6);
      const cd = chan(x, z);
      if (cd < 0) h = .25 + .03 * N1(x / 3, z / 3);                                     // the frozen creek
      else if (cd < 2.2) h = .25 + (h - .25) * sm(cd / 2.2);
    } else {
      const d = -e, base = tal > .5 ? 5.6 + 2 * N1(x / 25, z / 25) : .9;
      const rv = Math.abs(x - XF - 2 * N1(z / 40, 6)), rav = z > ZF - 8 ? 1 - sm((rv - 4) / 16) : 0;
      const top = rimH - (rimH - LIP) * rav, CW = 4.5 + 1.2 * N2(x / 30, z / 30);
      if (d < CW) { const q = d / CW, q2 = q + .04 * Math.sin(q * Math.PI * 6 + N1(x / 9, z / 9) * 2);   // granite steps and ledges
        h = base + (top - base) * (1 - Math.pow(1 - Math.max(0, Math.min(1, q2)), 1.3)); }
      else h = top + Math.min(z * .026 + 8 * cw2, (d - CW) * .12) * (1 - rav) + 2 * N2(x / 30, z / 30) * sm((d - CW) / 10);
    }
    if (z > 450) { const far = MF(x, z) * sm((z - 450) / 900); if (far > h) h = far; }
    const cap = capH(x, z) * (.9 + .1 * N2(sx(x, z) / 90, 7.7));
    return h > cap - 3 ? cap - 3 * Math.exp(-(h - cap + 3) / 3) : h; };

  /* colour: the raster lights it; this picks the material. Snow does its own
     lit-to-blue shading (and divides out the raster's light) so shade reads blue, not grey. */
  const H3 = hexRGB, L3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
  const Lr = (v => { const l = Math.hypot(...v); return v.map(q => q / l); })(LIGHT), AMB = NIGHT ? .5 : .45;
  const SNW = H3("#fbfcff"), SNB = H3(NIGHT ? "#8ea4d8" : "#9fb6dc"), SNWARM = H3("#fff6ea");
  const snowC = (x, z, n, k0 = 1) => { const l = Math.max(0, n[0] * Lr[0] + n[1] * Lr[1] + n[2] * Lr[2]), k = AMB + (1 - AMB) * l;
    let c = L3(SNB, SNW, sm(l * 1.5 - .15));
    if (!NIGHT && l > .75) c = L3(c, SNWARM, (l - .75) * 2);
    c = c.map(v => v * (.975 + .04 * N3(x / 1.3, z / 1.3)) * k0);
    return c.map(v => v / k); };
  const GR = ["#c4bdb4", "#a49e96", "#86827c", "#686664", "#4c4c50"].map(H3), FELD = H3("#b89a8e"), ICEW = H3("#cfe8f4"), ICEB = H3("#7fb4d2"), LICH = H3("#3e4038");
  const granite = (x, y, z) => {
    const al = x - z * .6, t = y * .75 + 2.2 * N1(al / 22, 3.3);
    const band = .5 + .14 * Math.sin(t) + .12 * Math.sin(t * 2.7 + 1) + .2 * N3(al / 9, y / 9);
    const k = cl(band * .6 + .4 * (N2(al / 4, y / 3) * .5 + .5)) * (GR.length - 1), i0 = Math.floor(k);
    let c = L3(GR[i0], GR[Math.min(GR.length - 1, i0 + 1)], k - i0);
    c = L3(c, FELD, .25 * (N3(al / 7, y / 7) * .5 + .5));
    if (Math.abs(N1(al / 7, y / 16)) < .045) c = c.map(v => v * .62);                    // joints
    const lc = N2(al / 3, y / 18) + .3 * N3(al / 1.1, y / 5);                              // dark lichen and seep streaks
    if (lc > .3) c = L3(c, LICH, Math.min(.6, (lc - .3) * 2));
    const ic = N1(al / 2.4 + 9, y / 24) + .35 * N3(al / .9, y / 6);                        // frozen seeps: ice curtains on the rock
    if (ic > .42) c = L3(c, L3(ICEB, ICEW, N2(al / 1.5, y / 3) * .5 + .5), Math.min(.9, (ic - .42) * 3));
    return c; };
  const MCOL = mountainColor({ seed: 41, snow: 40, tree: 160, forest: "#2a3c36", rock: "#7a7c86", rock2: "#4a4e5c", snowC: "#f2f5fa", scree: "#9a9aa4" });
  const FIRD = H3("#1e3228");
  const col = (x, y, z, n, ao) => {
    const steep = 1 - n[1];
    if (z > 450) return MCOL(x, y, z, n, ao);
    const { e } = geo(x, z);
    if (steep > .42 && y > 1.2) {                     // granite, with snow held on every ledge
      let c = granite(x, y, z);
      if (steep < .7) { const k = (.7 - steep) * 4.5 + .5 * N2(x / 3, y / 2); if (k > .3) c = L3(c, snowC(x, z, n), Math.min(1, (k - .3) * 2)); }
      return c; }
    if (e < -3) {                                     // the snowy rim and slopes: snow with fir woods showing through
      const k = N1(x / 6, z / 6) * .6 + N3(x / 2.2, z / 2.2) * .4;
      const c = snowC(x, z, n); return k > .18 ? L3(c, FIRD, Math.min(.85, (k - .18) * 2.5)) : c; }
    if (y < .32 && chan(x, z) < .4) {                 // creek ice: clear blue-green ice, snow drifted over most of it
      const l = Math.max(0, n[0] * Lr[0] + n[1] * Lr[1] + n[2] * Lr[2]), k = AMB + (1 - AMB) * l;
      const dr = N1(x / 2.2, z / 2.6) + .4 * N3(x / .7, z / .8);
      const ice = L3(H3("#7eaabe"), H3("#c4e0ec"), N2(x / 1.6, z / 4) * .5 + .5);
      return dr > -.12 ? snowC(x, z, n, .98) : L3(ice, snowC(x, z, n), sm((dr + .3) * 3)).map(v => v / k * .92); }
    if (steep > .3) return L3(snowC(x, z, n), granite(x, y, z), (steep - .3) * 2.5);
    return snowC(x, z, n); };
  const rtn = rgbTone(T);
  w.raster({ z0: 6, z1: 450, step: .0007, minStep: .03, scale: .75, top: 0, bottom: H, h: hT, col, tone: rtn, fog: HZ, fogK: .00055, amb: AMB, noRefl: true });
  w.raster({ z0: 450, z1: 6000, step: .002, scale: .75, top: 0, bottom: WY + 20, h: hT, col, tone: rtn, fog: HZ, fogK: .00055, amb: AMB, noRefl: true });

  /* ---------- 2D drawings placed as sprites ---------- */
  const SNL = NIGHT ? "#c8d4f2" : "#fbfcff", SNS = NIGHT ? "#7a8cc4" : "#a8bcdf", SNM = NIGHT ? "#a4b4e4" : "#dfe8f6";
  const FIRC = ["#0c1c16", "#14291e", "#1c3826", "#274a30", "#365c3c", "#4a724c"];
  /* a snow-loaded fir: a short visible trunk, tiers of stiff, jagged sprays (lit on the left,
     shaded on the right), each carrying a lumpy band of snow on its upper edge */
  const snowFir = (x, y, hp, fog, load) => {
    const Tf = c => T(mix(c, HZ, fog)), wd = hp * (.19 + r() * .08); let g = "", ng = "";
    g += `<ellipse cx="${F(x + hp * .12)}" cy="${F(y + 1)}" rx="${F(wd * 1.3)}" ry="${F(Math.max(1, hp * .03))}" fill="${Tf(SNS)}" opacity=".7"/>`;
    const tb = Math.max(1, hp * .024);
    g += `<path d="M${F(x - tb)},${F(y)} L${F(x - tb * .4)},${F(y - hp * .5)} L${F(x + tb * .4)},${F(y - hp * .5)} L${F(x + tb)},${F(y)}Z" fill="${Tf("#3e2c24")}"/>`;
    const n = Math.max(5, Math.min(16, Math.round(hp / 8)));
    for (let i = 0; i < n; i++) { const t = i / (n - 1), ty = y - hp * (.1 + .82 * t), half = wd * Math.pow(1 - t * .93, .95) * (.8 + r() * .35) + hp * .015;
      [-1, 1].forEach(sd => { const L = half * (.85 + r() * .3), dr = L * (.2 + r() * .12), m = Math.max(4, Math.round(L / 2.5));
        const lit = sd < 0 ? 3 + (r() < .4 ? 1 : 0) : 1 + (r() < .3 ? 1 : 0);
        const P0 = [x, ty - hp * .015], P1 = [x + sd * L * .5, ty - dr * .2], P2 = [x + sd * L, ty + dr];
        let d = `M${F(P0[0])},${F(P0[1])} Q${F(P1[0])},${F(P1[1])} ${F(P2[0])},${F(P2[1])}`;
        for (let k = m; k >= 0; k--) { const u = k / m, px = x + sd * L * u, py = ty + dr * Math.pow(u, 1.3) + hp * .035 * (1 - u * .4) + (k % 2 ? hp * .022 : 0); d += ` L${F(px)},${F(py)}`; }
        ng += `<path d="${d}Z" fill="${Tf(FIRC[lit])}"/>`;
        if (load > 0) { const th = hp * .02 * load * (.7 + r() * .6), M = Math.max(4, m), top = [], bot = [];
          for (let k = 0; k <= M; k++) { const q = .06 + .86 * k / M, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
            const bx = a * P0[0] + b * P1[0] + c2 * P2[0], by = a * P0[1] + b * P1[1] + c2 * P2[1];
            top.push([bx, by - th * (.55 + .7 * r()) * (1 - q * .45)]); bot.push([bx, by + th * .3]); }
          const pts = top.concat(bot.reverse());
          ng += `<path d="M${pts.map(p => F(p[0]) + "," + F(p[1])).join(" L")}Z" fill="${Tf(sd < 0 ? SNL : r() < .5 ? SNS : SNM)}" stroke="${Tf(sd < 0 ? SNL : SNS)}" stroke-width="${F(Math.max(.5, th * .5))}" stroke-linejoin="round"/>`; } }); }
    const tt = y - hp;
    ng += `<path d="M${F(x - hp * .02)},${F(tt + hp * .1)} L${F(x)},${F(tt)} L${F(x + hp * .02)},${F(tt + hp * .1)}Z" fill="${Tf(FIRC[2])}"/>`;
    if (load > 0) ng += `<path d="${blobP(x - hp * .004, tt + hp * .06, hp * .022, hp * .03, 6)}" fill="${Tf(SNL)}"/>`;
    return g + `<g filter="url(#ffNeedle)">${ng}</g>`; };
  /* a small far fir: a jagged spire, lit on the left, with dabs of snow on its tiers */
  const spire = (x, y, sz, fog) => { const Tf = c => T(mix(c, HZ, fog)), wd = sz * (.2 + r() * .09), m = Math.max(3, Math.round(sz / 4));
    const side = sd => { const p = []; for (let k = 0; k <= m; k++) { const t = k / m; p.push([x + sd * wd * (1 - t) * (k % 2 ? .62 : 1.05), y - sz * (.06 + .94 * t)]); } return p; };
    const Lp = side(-1), Rp = side(1).reverse();
    let g = `<path d="M${F(x)},${F(y)} L${Lp.concat(Rp).map(p => F(p[0]) + "," + F(p[1])).join(" L")}Z" fill="${Tf(FIRC[1])}"/>`;
    g += `<path d="M${F(x)},${F(y)} L${Lp.map(p => F(p[0]) + "," + F(p[1])).join(" L")} L${F(x)},${F(y - sz)}Z" fill="${Tf(FIRC[3])}"/>`;
    for (let k = 1; k < m; k += 2) { const [lx, ly] = Lp[k - 1] || Lp[0], [rx2, ry2] = Rp[m - k + 1] || Rp[0], R = Math.max(.7, sz * .07);
      g += `<ellipse cx="${F((lx + x) / 2 - wd * .1)}" cy="${F(ly - R * .4)}" rx="${F(Math.abs(x - lx) * .5 + R * .5)}" ry="${F(R * .55)}" fill="${Tf(SNL)}"/>`;
      g += `<ellipse cx="${F((rx2 + x) / 2)}" cy="${F(ry2 - R * .4)}" rx="${F(Math.abs(rx2 - x) * .45 + R * .4)}" ry="${F(R * .5)}" fill="${Tf(SNS)}"/>`; }
    return g; };
  /* a granite boulder under a cap of snow: grey sides shaded right, a white lumpy cap
     (lit on the left, blue on the right) and a blue shadow on the snow */
  const boulder = (x, y, R, fog, hR) => { const Tf = c => T(mix(c, HZ, fog)), hh = R * hR, n = 9;
    const P = Array.from({ length: n }, (_, i) => { const a = Math.PI + i / (n - 1) * Math.PI, k = .78 + rb() * .3;
      return [x + Math.cos(a) * R * k, Math.min(y, y + Math.sin(a) * hh * k * (1 + .2 * Math.sin(a * 3 + rb())))]; });
    const path = pts => "M" + pts.map(p => `${F(p[0])},${F(p[1])}`).join(" L") + "Z";
    const body = P;
    let g = `<ellipse cx="${F(x + R * .45)}" cy="${F(y)}" rx="${F(R * 1.35)}" ry="${F(Math.max(1, R * .12))}" fill="${Tf(SNS)}" opacity=".8"/>`;
    g += `<path d="${path(body)}" fill="${Tf("#8a8680")}" stroke="${Tf("#8a8680")}" stroke-width="${F(R * .14)}" stroke-linejoin="round"/>`;
    const sh = [[x + R * .05, y], ...P.slice(Math.floor(n * .5)).map(([px, py]) => [px, py + hh * .1]), [P[n - 1][0], y]];
    g += `<path d="${path(sh)}" fill="${Tf("#55545a")}" stroke="${Tf("#55545a")}" stroke-width="${F(R * .1)}" stroke-linejoin="round" opacity=".9"/>`;
    g += `<path d="${blobP(x - R * .05, y - hh * .86, R * .78, hh * .26 + 1, 10, rb)}" fill="${Tf(SNM)}"/>`;
    g += `<path d="${blobP(x - R * .25, y - hh * .92, R * .5, hh * .2 + 1, 9, rb)}" fill="${Tf(SNL)}"/>`;
    g += `<path d="${blobP(x + R * .4, y - hh * .78, R * .32, hh * .14 + 1, 7, rb)}" fill="${Tf(SNS)}" opacity=".8"/>`;
    g += `<ellipse cx="${F(x - R * .2)}" cy="${F(y - 1)}" rx="${F(R * 1.05)}" ry="${F(Math.max(1, hh * .1))}" fill="${Tf(SNM)}"/>`;      // drift at the foot
    return g; };

  const seen = (x, z, y0 = hT(x, z)) => { const yS = sy(y0, z) - 1.5;
    for (let q = 8; q < z * .985; q += Math.max(.3, q * .012)) { const xq = x * q / z, hq = hT(xq, q); if (sy(hq, q) < yS) return false; }
    return true; };
  const used = []; const free = (x, z, R) => used.every(([a, b, q]) => Math.hypot(x - a, z - b) > R + q);
  const okTop = (x, z, topY) => topY > yLim(sx(x, z)) - 22;

  /* ---------- the frozen falls: ice columns off the notch, icicle fringes, an ice cone at the foot ---------- */
  const ZFW = ZH(XF) - 1.2;
  w.sprite({ x: XF, z: ZFW, y: .2, bias: -1, fn: (px, py, k) => {
    const top = py - (LIP - .2) * k, w0 = 3.6 * k, w1 = 7.2 * k;
    const IC = NIGHT ? ["#dce6ff", "#b8caf0", "#94acdc", "#7290c4", "#5272a8", "#34528a"] : ["#ffffff", "#eaf7fc", "#c6e6f4", "#9ccce4", "#6aa8cc", "#3e7ca6"];
    const X = (u, v) => px + u * (w0 + (w1 - w0) * v);       // u -1..1 across, v 0 top .. 1 foot
    let g = `<path d="M${F(X(-1.1, .06))},${F(top + k * 1.5)} L${F(X(1.1, .06))},${F(top + k * 1.5)} L${F(X(1.4, 1))},${F(py)} L${F(X(-1.4, 1))},${F(py)}Z" fill="${T("#2a3040")}" opacity=".35" filter="url(#ffIce)"/>`;
    let b = `M${F(X(-1, 0))},${F(top)}`;
    for (let i = 0; i <= 12; i++) { const v = i / 12; b += ` L${F(X(-1, v) - k * (.6 + .6 * Math.sin(v * 9)))},${F(top + (py - top) * v)}`; }
    for (let i = 12; i >= 0; i--) { const v = i / 12; b += ` L${F(X(1, v) + k * (.6 + .6 * Math.sin(v * 7 + 1)))},${F(top + (py - top) * v)}`; }
    g += `<path d="${b}Z" fill="${IC[3]}"/>`;
    g += `<g filter="url(#ffIce)">`;
    for (let i = 0; i < 110; i++) { const u = r() * 2 - 1, v0 = Math.pow(r(), 2) * .35, v1 = .55 + r() * .45, wd = k * (.25 + r() * .8);
      const ci = u < -.35 ? Math.floor(r() * 3) : u > .45 ? 3 + Math.floor(r() * 3) : 1 + Math.floor(r() * 4);
      const x0 = X(u, v0), x1 = X(u * (.95 + r() * .1), v1), ym = top + (py - top) * (v0 + v1) / 2;
      g += `<path d="M${F(x0)},${F(top + (py - top) * v0)} Q${F((x0 + x1) / 2 + (r() - .5) * k * 1.4)},${F(ym)} ${F(x1)},${F(top + (py - top) * v1)}" stroke="${IC[ci]}" stroke-width="${F(wd)}" fill="none" stroke-linecap="round" opacity="${F(.55 + r() * .45)}"/>`; }
    for (let i = 0; i < 26; i++) { const u = r() * 1.6 - .9, v = .15 + r() * .7, R = k * (.5 + r() * 1.1);      // bulges of cauliflower ice
      g += `<ellipse cx="${F(X(u, v))}" cy="${F(top + (py - top) * v)}" rx="${F(R)}" ry="${F(R * 1.6)}" fill="${IC[u < 0 ? 1 : 3]}" opacity=".7"/>`;
      g += `<ellipse cx="${F(X(u, v) - R * .3)}" cy="${F(top + (py - top) * v - R * .5)}" rx="${F(R * .45)}" ry="${F(R * .8)}" fill="${IC[0]}" opacity=".6"/>`; }
    g += `</g>`;
    // a thin dark slot where water still runs behind the ice
    g += `<path d="M${F(X(.18, .2))},${F(top + (py - top) * .2)} Q${F(X(.24, .5))},${F(top + (py - top) * .5)} ${F(X(.16, .85))},${F(top + (py - top) * .85)}" stroke="${T("#1c3048")}" stroke-width="${F(k * .7)}" fill="none" opacity=".75"/>`;
    // icicle fringe along the lip, spreading onto the wall either side
    for (let i = 0; i < 46; i++) { const u = (r() * 2 - 1) * 2.6, xl = px + u * w0, yt = top + Math.abs(u) * k * .9 - k * .4, L = k * (1.2 + r() * (Math.abs(u) < 1 ? 3 : 6)), wd = k * (.18 + r() * .3);
      g += `<path d="M${F(xl - wd)},${F(yt)} L${F(xl + wd)},${F(yt)} L${F(xl + wd * .1)},${F(yt + L)}Z" fill="${IC[Math.abs(u) > 1 ? 2 + Math.floor(r() * 2) : Math.floor(r() * 3)]}" opacity=".9"/>`; }
    g += `<ellipse cx="${F(px)}" cy="${F(top - k * .2)}" rx="${F(w0 * 1.1)}" ry="${F(k * .35)}" fill="${NIGHT ? SNL : "#ffffff"}" opacity=".8"/>`;
    // the ice cone built up at the foot, then snow drifted round it
    for (let i = 0; i < 40; i++) { const a = r() * Math.PI, q = Math.sqrt(r()), R = k * (.8 + r() * 1.8);
      const ex = px + Math.cos(a) * w1 * 1.5 * q, ey = py - k * .3 - Math.sin(a) * k * 4.5 * q * (1 - Math.abs(Math.cos(a)) * .6);
      g += `<ellipse cx="${F(ex)}" cy="${F(ey)}" rx="${F(R)}" ry="${F(R * .7)}" fill="${IC[ex < px ? Math.floor(r() * 2) : 2 + Math.floor(r() * 2)]}" opacity="${F(.75 + r() * .25)}"/>`; }
    g += `<path d="${blobP(px, py - k * .2, w1 * 1.9, k * 1.1, 11)}" fill="${T(SNM)}"/>`;
    return g; } });
  w.sprite({ x: XF, z: ZFW - 3, y: .3, bias: -2, fn: (px, py, k) => {   // a breath of ice fog at the foot
    let g = ""; for (let i = 0; i < 6; i++) { const R = k * (5 + r() * 6);
      g += `<ellipse cx="${F(px + (r() - .5) * k * 12)}" cy="${F(py - k * (1 + r() * 3))}" rx="${F(R)}" ry="${F(R * .4)}" fill="url(#ffMist)" opacity="${F(NIGHT ? .2 : .3)}" filter="url(#ffFog)"/>`; }
    return g; } });
  used.push([XF, ZF - 8, 14]);

  /* ---------- the stone footbridge: one elliptical arch, hump-backed, parapets capped with snow ---------- */
  const BZ = 62, BX = xc(BZ), BL = 17, BW = 2.6, BS = 4.4, BR = 3.0, BTOP = 4.6;
  const bf = w.frame({ x: BX, z: BZ, yaw: 32 }), BP = (u, y, v) => bf.P([u, y, v]);
  const gAt = (u, v) => { const p = BP(u, 0, v); return hT(p[0], p[2]); };
  const deckY = u => { const g = Math.max(gAt(u, 0), .3); return g + (BTOP - g) * (1 - Math.pow(Math.min(1, Math.abs(2 * u / BL)), 2.2)); };
  const parH = u => .85 * (1 - .65 * Math.pow(Math.min(1, Math.abs(2 * u / BL)), 3));
  const topY = u => deckY(u) + parH(u);
  const ysp = Math.min(.7, Math.max(.3, (gAt(-BS, 0) + gAt(BS, 0)) / 2 - .15));
  const archY = u => ysp + BR * Math.sqrt(Math.max(0, 1 - (u / BS) ** 2));
  const STONE = ["#a29c92", "#8e8880", "#7a766e", "#b2aa9e", "#968c80", "#6e6a64"];
  { const v0 = -BW / 2, faces = [], dec = [], VF = v0 - .03;
    const pts = [];
    for (let i = 0; i <= 34; i++) { const u = -BL / 2 + BL * i / 34; pts.push(BP(u, topY(u), v0)); }
    for (let i = 0; i <= 8; i++) { const u = BL / 2 - (BL / 2 - BS) * i / 8; pts.push(BP(u, Math.min(gAt(u, v0) - .05, topY(u) - .02), v0)); }
    for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; pts.push(BP(BS * Math.cos(a), ysp + BR * Math.sin(a), v0)); }
    for (let i = 0; i <= 8; i++) { const u = -BS - (BL / 2 - BS) * i / 8; pts.push(BP(u, Math.min(gAt(u, v0) - .05, topY(u) - .02), v0)); }
    // the arch ring: voussoirs radiating round the opening
    const RING = .62, NV = 19;
    for (let i = 0; i < NV; i++) { const a0 = i / NV * Math.PI + .012, a1 = (i + 1) / NV * Math.PI - .012;
      const p = (a, t) => BP((BS + t) * Math.cos(a), ysp + (BR + t) * Math.sin(a), VF);
      dec.push({ P: [p(a0, .02), p(a1, .02), p(a1, RING), p(a0, RING)], c: STONE[Math.floor(rt2() * STONE.length)] }); }
    // coursed stones on the spandrels and parapet, kept inside the face and off the ring
    const inside = (u, y) => y > gAt(u, v0) + .04 && y < topY(u) - .06 && !(Math.abs(u) < BS + RING + .05 && y < archY(u * BS / (BS + RING)) + RING * (Math.abs(u) < BS ? 1 : 0) + .08);
    for (let y0 = 0, row = 0; y0 < BTOP + 1; row++) { const hgt = .34 + rt2() * .14, y1 = y0 + hgt;
      let u = -BL / 2 + (row % 2 ? .3 : 0);
      while (u < BL / 2) { const L = .5 + rt2() * .6, u1 = u + L;
        if (inside(u + .03, y0 + .03) && inside(u1 - .03, y0 + .03) && inside(u + .03, y1 - .03) && inside(u1 - .03, y1 - .03))
          dec.push({ P: [BP(u + .03, y0 + .03, VF), BP(u1 - .03, y0 + .03, VF), BP(u1 - .03, y1 - .03, VF), BP(u + .03, y1 - .03, VF)], c: STONE[Math.floor(rt2() * STONE.length)] });
        u = u1; }
      y0 = y1; }
    // coping line, then the snow riding on the parapet, its lip hanging over the front
    const cop = []; for (let i = 0; i <= 30; i++) { const u = -BL / 2 + .2 + (BL - .4) * i / 30; cop.push(BP(u, topY(u) - .05, VF - .01)); }
    dec.push({ P: cop, c: "#5a5650", ln: .07, min: .6 });
    const snT = [], snB = [];
    for (let i = 0; i <= 40; i++) { const u = -BL / 2 + .15 + (BL - .3) * i / 40; snT.push(BP(u, topY(u) + .14 + .1 * Math.abs(Math.sin(i * 1.7 + rt2())), VF - .04)); snB.push(BP(u, topY(u) - .08 - .06 * rt2(), VF - .04)); }
    dec.push({ P: snT.concat(snB.reverse()), c: "#f4f7fc" });
    // icicles off the arch ring and the parapet snow
    for (let a = .2; a < Math.PI - .2; a += .07 + rt2() * .08) { const u = BS * Math.cos(a), y = ysp + BR * Math.sin(a), L = .15 + rt2() * (a > .7 && a < 2.4 ? .75 : .3);
      dec.push({ P: [BP(u, y, VF - .05), BP(u, y - L, VF - .05)], c: "#d4ecf8", ln: .07, min: .7, op: .9 }); }
    for (let i = 0; i < 26; i++) { const u = -BL / 2 + 1.5 + rt2() * (BL - 3), L = .1 + rt2() * .35;
      dec.push({ P: [BP(u, topY(u) - .1, VF - .05), BP(u, topY(u) - .1 - L, VF - .05)], c: "#dcf0fa", ln: .05, min: .6, op: .85 }); }
    faces.push({ P: pts, c: "#5e5850", dec });
    // the arch soffit, seen from below
    for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI, a1 = (i + 1) / 24 * Math.PI;
      const q = (a, v) => BP(BS * Math.cos(a), ysp + BR * Math.sin(a), v);
      faces.push({ P: [q(a0, v0), q(a1, v0), q(a1, -v0), q(a0, -v0)], c: i % 3 ? "#5a5650" : "#625c56", two: true }); }
    // snow on the deck and on the far parapet, and the far parapet's inner face (seen over the low ends)
    const vi = BW / 2 - .35;
    for (let i = 0; i < 20; i++) { const u0 = -BL / 2 + BL * i / 20, u1 = -BL / 2 + BL * (i + 1) / 20;
      faces.push({ P: [BP(u0, deckY(u0) + .15, -vi), BP(u1, deckY(u1) + .15, -vi), BP(u1, deckY(u1) + .15, vi), BP(u0, deckY(u0) + .15, vi)], c: "#f2f6fb", up: true });
      faces.push({ P: [BP(u0, deckY(u0), vi), BP(u1, deckY(u1), vi), BP(u1, topY(u1), vi), BP(u0, topY(u0), vi)], c: "#847e76", two: true });
      [[-BW / 2, -vi], [vi, BW / 2]].forEach(([a, b]) => faces.push({ P: [BP(u0, topY(u0) + .12, a), BP(u1, topY(u1) + .12, a), BP(u1, topY(u1) + .12, b), BP(u0, topY(u0) + .12, b)], c: "#f6f8fc", up: true })); }
    w.add(faces, { center: BP(0, 6, 0) });
    used.push([BX, BZ, 11]); }
  // snow drifted against the abutments
  [[-BS - 1.6, .9], [-BL / 2 + .8, .6], [BS + 1.6, .8], [BL / 2 - .8, .55]].forEach(([u, hd]) => { const p = BP(u, 0, -BW / 2 - .5), g = hT(p[0], p[2]);
    w.sprite({ x: p[0], z: p[2], y: g - .1, bias: -.4, fn: (px, py, k, fog) => { const Tf = c => T(mix(c, HZ, fog));
      return `<path d="${blobP(px, py - hd * k * .3, 2.2 * k, hd * k * .5, 10, rb)}" fill="${Tf(SNM)}"/><path d="${blobP(px - .5 * k, py - hd * k * .45, 1.4 * k, hd * k * .35, 9, rb)}" fill="${Tf(SNL)}"/>`; } }); });
  // a lantern on an iron post at the near parapet's left end, lit at night
  { const u = -5.6, top = topY(u), p0 = BP(u, top + .1, -BW / 2 + .15), p1 = BP(u, top + 1.0, -BW / 2 + .15);
    w.line([p0, p1], "#22201e", .06, { min: 1 });
    w.box({ x: p1[0], z: p1[2], y: p1[1], w: .26, d: .26, h: .34, c: NIGHT ? "#ffc868" : "#2a2826", top: "#f4f7fc", glow: NIGHT, bias: -.6 });
    if (NIGHT) w.sprite({ x: p1[0], z: p1[2] - .4, y: p1[1] + .17, bias: -1, fn: (px, py, k) => `<circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 3.2)}" fill="url(#ffLamp)"/><circle cx="${F(px)}" cy="${F(py)}" r="${F(k * 9)}" fill="url(#ffLamp)" opacity=".35"/>` }); }
  // a trail post with two arrow boards by the bridge's left end
  { const p = BP(-BL / 2 - 1.6, 0, -BW / 2 - 1.2), g = hT(p[0], p[2]);
    w.line([[p[0], g - .1, p[2]], [p[0], g + 1.9, p[2]]], "#5a4030", .12, { min: 1 });
    w.line([[p[0] - .05, g + 1.6, p[2]], [p[0] + .7, g + 1.65, p[2] - .1]], "#8a5a34", .16, { min: 1 });
    w.line([[p[0] + .05, g + 1.25, p[2]], [p[0] - .62, g + 1.2, p[2] + .1]], "#7a4e2e", .15, { min: 1 });
    w.line([[p[0], g + 1.92, p[2]], [p[0] + .02, g + 2.0, p[2]]], "#f4f7fc", .18, { min: 1 });
    used.push([p[0], p[2], 1.5]); }

  /* ---------- the refuge hut: stone walls, a snow-covered roof, smoking chimney, woodpile ---------- */
  const HX = -36, HZc = 126, HY = Math.max(...[[-3.5, -3], [3.5, -3], [3.5, 3], [-3.5, 3]].map(([a, b]) => hT(HX + a, HZc + b)));
  const HYmin = Math.min(...[[-3.5, -3], [3.5, -3], [3.5, 3], [-3.5, 3]].map(([a, b]) => hT(HX + a, HZc + b)));
  w.house({ x: HX, z: HZc, y: HY, yaw: Math.atan2(-HX, HZc) * 180 / Math.PI + 14, w: 6.6, d: 5.2, h: 3.05, rh: 2.4, wall: "#8c857a", roof: "#e8eef6",
    trim: "#4a3a2c", clap: false, shingle: false, shut: "#6a3424", chim: .8, chimC: "#7a746a", door: .3, doorC: "#4a2e20", winGap: 2.2, fy: HYmin - HY - .3, stone: "#6e6a62", rng: r, ov: .5 });
  w.box({ x: HX + 4.6, z: HZc - 1.5, y: HYmin, yaw: 14, w: 1.2, d: 2.6, h: 1.3, c: "#6a4a30", top: "#eef2f8" });
  used.push([HX, HZc, 7]);
  const smokeAt = w.proj([HX + 2.1, HY + 3.05 + 2.4 + 1.4, HZc]).map(v => Math.round(v));

  /* ---------- a snowy log on the right bank (off: it read as a bench at this eye height) ---------- */
  if (opts.log) { const zL = 44, x0 = xc(zL) + cw(zL) + 2.4, x1 = x0 + 4.5, z0 = zL - 1.5, z1 = zL + 2.5, R = .3, n = 8, faces = [];
    const y0 = hT(x0, z0) + R * .5, y1 = hT(x1, z1) + R * .5;
    const ring = (x, y, z) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [x, y + Math.sin(a) * R, z + Math.cos(a) * R]; });
    const A = ring(x0, y0, z0), B = ring(x1, y1, z1);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; faces.push({ P: [A[i], A[j], B[j], B[i]], c: Math.sin((i + .5) / n * Math.PI * 2) > .3 ? "#f2f6fb" : "#5a4232" }); }
    faces.push({ P: A, c: "#a08262" }); w.add(faces, { center: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
    used.push([(x0 + x1) / 2, zL + 1, 5]); }

  /* ---------- trees: the rim crowded with snowy fir, firs on the floor and the ledges ---------- */
  for (let k = 0, n = 0; k < 60000 && n < 3600; k++) { const z = 130 + Math.pow(r(), 1.4) * 900, x = (r() - .5) * 1.5 * z;
    const { e } = geo(x, z); if (e > -4.5) continue;
    const rv = Math.abs(x - XF - 2 * N1(z / 40, 6)); if (z > ZF - 10 && rv < 19) continue;          // the notch stays open
    const y0 = hT(x, z); if (y0 < 9 || !seen(x, z, y0)) continue;
    if (y0 > LIP + 12 + 30 * (1 - cenW(sx(x, z)))) continue;                          // the summit stays bare snow and rock
    const hM = 12 + r() * 12, topS = sy(y0 + hM, z);
    if (!okTop(x, z, topS)) continue;
    if (sx(x, z) > 950 && sx(x, z) < 1480 && topS < 215) continue;                         // nothing on the peak above the falls
    n++;
    w.sprite({ x, z, y: y0 - .3, fn: (px, py, kk, fog) => hM * kk > 52 ? snowFir(px, py, hM * kk, fog, .8 + r() * .6) : spire(px, py, hM * kk, fog) }); }
  for (let k = 0, n = 0; k < 40000 && n < 150; k++) { const z = 16 + Math.pow(r(), .7) * 180, x = ax(z) + (r() - .5) * 2 * hw(z);
    const { e, tal } = geo(x, z); if (e < .5 || e > tal + 26 * r()) continue;
    if (chan(x, z) < 3) continue;
    const y0 = hT(x, z); if (!free(x, z, 2.4) || !seen(x, z, y0)) continue;
    const sxx = sx(x, z); if (sxx < -80 || sxx > W + 80) continue;
    const hM = (z < 50 ? 2.5 : 6) + r() * (z < 50 ? 6 : 14), topS = sy(y0 + hM, z);
    if (!okTop(x, z, topS)) continue;
    if (Math.abs(sxx - sx(XF, ZF)) < 150 && topS < sy(LIP, ZF) + 300) continue;     // keep the falls in view
    if (Math.abs(sxx - sx(BX, BZ)) < 300 && z > BZ - 6 && z < BZ + 60) continue;      // and the bridge
    if (Math.abs(sxx - sx(-36, 126)) < 150 && z < 140 && z > 60) continue;              // and the hut
    used.push([x, z, 2.4]); n++;
    const load = .7 + r() * .7;
    w.sprite({ x, z, y: y0 - .2, fn: (px, py, kk, fog) => hM * kk > 52 ? snowFir(px, py, hM * kk, fog, load) : spire(px, py, hM * kk, fog) }); }
  for (let k = 0, n = 0; k < 8000 && n < 36; k++) { const z = 120 + r() * 120, x = (r() - .5) * 1.6 * z;
    const { e } = geo(x, z); if (e > -.6 || e < -3.5) continue;
    const y0 = hT(x, z); if (y0 < 8 || !seen(x, z, y0)) continue;
    const hM = 3 + r() * 4, topS = sy(y0 + hM, z); if (!okTop(x, z, topS) || Math.abs(sx(x, z) - sx(XF, ZF)) < 80) continue; n++;
    w.sprite({ x, z: z - .8, y: y0 - .2, fn: (px, py, kk, fog) => spire(px, py, hM * kk, fog) }); }

  /* ---------- snowy boulders, dry grass through the snow, and a line of fox tracks ---------- */
  for (let k = 0, n = 0; k < 8000 && n < 44; k++) { const z = 14 + Math.pow(r(), .8) * 190, x = ax(z) + (r() - .5) * 2 * hw(z);
    const { e } = geo(x, z); if (e < 1 || chan(x, z) < 1.2) continue;
    const y0 = hT(x, z), R = (.5 + Math.pow(r(), 2) * 2.2) * (z < 45 ? .55 : 1); if (!free(x, z, R + 1) || sx(x, z) < -100 || sx(x, z) > W + 100) continue;
    if (Math.abs(sx(x, z) - sx(XF, ZF)) < 130 && z > 130) continue;
    used.push([x, z, R]); n++; const hR = .55 + r() * .5;
    w.sprite({ x, z, y: y0 - .25, fn: (px, py, kk, fog) => boulder(px, py, R * kk, fog, hR) }); }
  for (let k = 0, n = 0; k < 3000 && n < 90; k++) { const z = 8 + Math.pow(r(), 1.2) * 46, x = (r() - .5) * 1.5 * z;
    if (chan(x, z) < .8 || !free(x, z, .4)) continue; const y0 = hT(x, z); n++;
    const ns = 4 + Math.floor(r() * 6), Ls = Array.from({ length: ns }, () => [(.2 + r() * .4), (r() - .5) * .5, r()]);
    w.sprite({ x, z, y: y0 - .05, fn: (px, py, kk, fog) => { let g = "";
      Ls.forEach(([L, lean, c]) => { const ex = px + lean * L * kk, ey = py - L * kk;
        g += `<path d="M${F(px + lean * 3)},${F(py)} Q${F(px + lean * L * kk * .3)},${F(py - L * kk * .6)} ${F(ex)},${F(ey)}" stroke="${T(mix(c < .4 ? "#b8985a" : c < .75 ? "#9a7a46" : "#d6bc80", HZ, fog))}" stroke-width="${F(Math.max(.7, kk * .012))}" fill="none" stroke-linecap="round"/>`;
        if (c > .88) g += `<ellipse cx="${F(ex)}" cy="${F(ey)}" rx="${F(Math.max(.8, kk * .015))}" ry="${F(Math.max(1.4, kk * .035))}" fill="${T(mix("#8a6a3a", HZ, fog))}"/>`; });
      return g + `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(kk * .12)}" ry="${F(Math.max(.6, kk * .02))}" fill="${T(SNS)}" opacity=".6"/>`; } }); }
  for (let z = 13, i = 0; z < 92; z += .42, i++) { const x = -26 + (z - 13) * .2 + 1.6 * Math.sin(z / 7) + (i % 2 ? .09 : -.09);
    if (chan(x, z) < .6) continue; const y0 = hT(x, z);
    w.sprite({ x, z, y: y0 - .02, bias: -.2, fn: (px, py, kk) => `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(Math.max(.8, kk * .07))}" ry="${F(Math.max(.4, kk * .03))}" fill="${T(NIGHT ? "#3a4c80" : "#8ea4cc")}" opacity=".75"/>` }); }

  /* ---------------- assemble: the land, then everything on it ---------------- */
  const isR = o => o.raster, notR = o => !o.raster;
  s += w.draw({ where: isR });
  s += `<rect x="0" y="330" width="${W}" height="140" fill="url(#ffHaze)" opacity=".2"/>`;
  s += w.draw({ where: notR });
  if (NIGHT) {   // lamplight from the hut windows and the lantern spilling on the snow
    const hp = w.proj([HX, HY, HZc - 3.2]); s += `<ellipse cx="${F(hp[0])}" cy="${F(hp[1] + 4)}" rx="60" ry="9" fill="#ffc868" opacity=".22" filter="url(#ffSoft)"/>`; }

  s += `<rect width="${W}" height="${H}" fill="url(#ffLight)" style="mix-blend-mode:soft-light"/>`;
  if (NIGHT) s += `<rect width="${W}" height="${H}" fill="#0a1030" opacity=".06"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#ffPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  s += `<!-- smoke ${smokeAt[0]},${smokeAt[1]} -->`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
