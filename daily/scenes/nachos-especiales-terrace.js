/* Nachos Especiales Terrace: the Nov 6, 2026 National Nachos Day scene, and a fall pool scene.
   A close-up still life: a heaped talavera platter of the 1943 original (fried tortilla
   triangles, melted cheese, pickled jalapeño, nothing else) on a tiled table on a hotel roof
   terrace in Piedras Negras, Coahuila, where Ignacio "Nacho" Anaya first made them. Beside it:
   a basalt molcajete of salsa, limes, a cold bottle, a pierced-tin lantern, a jar of jalapeños
   and a menu card. Beyond the coral parapet and its agaves: papel picado on two iron poles, the
   flat roofs and black water tanks of the town, a twin-towered church, a water tower, a thread
   of the Rio Grande with the international bridge, and the Texas bluff on the far side.
   opts.time === "night": moonless (Nov 6 moonrise is 4:26 AM), stars, lantern and bulb string
   lit, the church floodlit, the town's windows on, bridge lamps across the river.
   Town, parapet and far land are placed in metres with world3d(); table things are drawn in
   pixels at their projected size by the same camera (eye 10 cm above the tabletop, 16 m above
   the street). Needs rng(), mix(), world3d(), noise2(), mountainField(), hexRGB() and rgbTone()
   from reference/scene-helpers.js. opts.part = "sky" | "clouds" | "land".                    */
function nachosEspecialesTerraceArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 1106;
  const rs = rng(seed + 3), rb = rng(seed + 11), rt = rng(seed + 23), rc = rng(seed + 37), rv = rng(seed + 51), rf = rng(seed + 67);
  const W = 2560, H = 720, F = v => (+v).toFixed(1), WY = 410, FL = 1900, EYE = 24;
  const T = c => NIGHT ? mix(mix(c, "#5a6a98", .42), "#0a1030", .6) : c;
  /* near things at night are lit by the lantern and the bulbs, so they go warm and dim, not blue */
  const tc = c => NIGHT ? mix(mix(c, "#b06a38", .24), "#1a0e1c", .42) : c;
  const HZ = NIGHT ? "#232c58" : "#f0dcb8", LAMP = "#ffc070";
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const blobP = (cx, cy, rx, ry, n, rr = rc) => {
    n = n || 6 + Math.floor(rr() * 4);
    const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rr() * .3, k = .8 + rr() * .35; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    let d = `M${F((pts[0][0] + pts[n - 1][0]) / 2)},${F((pts[0][1] + pts[n - 1][1]) / 2)}`;
    for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n]; d += ` Q${F(x0)},${F(y0)} ${F((x0 + x1) / 2)},${F((y0 + y1) / 2)}`; }
    return d + "Z";
  };

  /* ---------------- sky: clear late afternoon with the sun behind the viewer, or moonless ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#040824"/><stop offset=".55" stop-color="#0c143c"/><stop offset=".88" stop-color="#242c5c"/><stop offset="1" stop-color="#4a3a5c"/>`
    : `<stop offset="0" stop-color="#3a9cc4"/><stop offset=".45" stop-color="#74c0d4"/><stop offset=".8" stop-color="#c0e0d4"/><stop offset="1" stop-color="#f8e4bc"/>`;
  const light = NIGHT
    ? `<stop offset="0" stop-color="#8a9ad8" stop-opacity=".05"/><stop offset="1" stop-color="#8a9ad8" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff0cc" stop-opacity=".5"/><stop offset=".3" stop-color="#ffe6c0" stop-opacity=".2"/><stop offset="1" stop-color="#ffdca0" stop-opacity="0"/>`;
  let s = `<defs id="nsdefs">
    <linearGradient id="nsSky" x1="0" y1="0" x2="0" y2="${WY + 10}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="nsLight" cx="-240" cy="620" r="2500" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="nsHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".65" stop-color="${HZ}" stop-opacity=".75"/><stop offset="1" stop-color="${HZ}" stop-opacity="0"/></linearGradient>
    <linearGradient id="nsRiver" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${NIGHT ? "#28345e" : "#f4d48c"}"/><stop offset=".5" stop-color="${NIGHT ? "#3a4470" : "#f8e8bc"}"/><stop offset="1" stop-color="${NIGHT ? "#28345e" : "#e8c880"}"/></linearGradient>
    <radialGradient id="nsGlow"><stop offset="0" stop-color="#fff0c4" stop-opacity=".95"/><stop offset=".28" stop-color="${LAMP}" stop-opacity=".42"/><stop offset="1" stop-color="${LAMP}" stop-opacity="0"/></radialGradient>
    <radialGradient id="nsWarm"><stop offset="0" stop-color="#ff9a48" stop-opacity=".5"/><stop offset=".55" stop-color="#ff8a40" stop-opacity=".16"/><stop offset="1" stop-color="#ff8a40" stop-opacity="0"/></radialGradient>
    <linearGradient id="nsBottle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#2e1606")}"/><stop offset=".2" stop-color="${tc("#a8601c")}"/><stop offset=".34" stop-color="${tc("#6e3a10")}"/><stop offset="1" stop-color="${tc("#1e0e04")}"/></linearGradient>
    <linearGradient id="nsTin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#d0ccc0")}"/><stop offset=".35" stop-color="${tc("#a8a498")}"/><stop offset="1" stop-color="${tc("#4e4c46")}"/></linearGradient>
    <linearGradient id="nsBasalt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#8a8680")}"/><stop offset=".4" stop-color="${tc("#5c5a56")}"/><stop offset="1" stop-color="${tc("#26262a")}"/></linearGradient>
    <linearGradient id="nsSalsa" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tc("#e0482a")}"/><stop offset="1" stop-color="${tc("#a02414")}"/></linearGradient>
    <filter id="nsEdge" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="17" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="nsLeafy" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".14" numOctaves="2" seed="29" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="nsCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="3" seed="43" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="30" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2"/></filter>
    <filter id="nsPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="13"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .35  0 0 0 .6 0"/></filter>
    <filter id="nsSoft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="nsBlur2"><feGaussianBlur stdDeviation="2.2"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#nsSky)"/>`;
  if (NIGHT) {
    for (let i = 0; i < 1500; i++) { const x = rs() * W, y = Math.pow(rs(), 1.2) * 390, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.7 : F(.5 + rs() * .7)}" fill="${rs() < .18 ? "#ffe6c4" : "#e6ecff"}" opacity="${F((.28 + rs() * .62) * (1 - y / 440))}"/>`; }
    s += `<g opacity=".1" filter="url(#nsSoft)"><path d="M1040,0 Q1240,180 1560,400 L1760,400 Q1400,170 1240,0Z" fill="#b8c4f0"/></g>`;
    for (let i = 0; i < 420; i++) { const t = rs(), x = 1140 + t * 520 + (rs() - .5) * 150, y = t * 390;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(.4 + rs() * .5)}" fill="#e8ecff" opacity="${F(.2 + rs() * .4)}"/>`; }
    s += `<ellipse cx="1280" cy="${WY}" rx="1500" ry="60" fill="#b0704c" opacity=".2" filter="url(#nsSoft)"/>`;
  }
  s += `<rect width="${W}" height="${H}" fill="url(#nsLight)"/>`;
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin cirrus, and a low bank in the east catching the last sun ---------------- */
  const heap = (x, y, wd, cls) => {
    let c = `<g class="${cls}"><g filter="url(#nsCloudy)">`;
    const n = 6 + Math.floor(rs() * 4), lobes = [];
    for (let k = 0; k < n; k++) { const t = k / (n - 1), R = wd * (.08 + rs() * .06) * (1 - Math.abs(t - .5) * .9); lobes.push([x + (t - .5) * wd, y - R * (.5 + rs() * .6), R]); }
    if (NIGHT) lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.3)}" ry="${F(R * .55)}" fill="#161c46"/>`);
    else {
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .1)}" cy="${F(ly + R * .24)}" rx="${F(R * 1.25)}" ry="${F(R * .68)}" fill="#d8b4b4"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .05)}" cy="${F(ly - R * .04)}" rx="${F(R * 1.1)}" ry="${F(R * .62)}" fill="#fbdcc0"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .32)}" cy="${F(ly - R * .26)}" rx="${F(R * .55)}" ry="${F(R * .32)}" fill="#fff4dc"/>`);
    }
    return c + `</g></g>`;
  };
  s += `<g opacity="${NIGHT ? .5 : .9}">`;
  [[240, 376, 340, "drift2"], [760, 388, 240, "drift3"], [1180, 368, 300, "drift1"], [1620, 382, 260, "drift2"], [2080, 372, 380, "drift1"], [2470, 390, 200, "drift3"],
   [520, 330, 180, "drift1"], [1900, 322, 170, "drift3"], [1420, 300, 130, "drift2"]].forEach(([x, y, wd, c]) => s += heap(x, y, wd, c));
  s += `</g>`;
  if (!NIGHT) { s += `<g filter="url(#nsSoft)" opacity=".34">`;
    [[300, 96, 460, -.05], [1160, 58, 520, .04], [2120, 110, 500, -.04], [720, 200, 340, .03], [1800, 208, 300, .05]].forEach(([x, y, wd, a]) =>
      s += `<ellipse cx="${x}" cy="${y}" rx="${wd}" ry="9" fill="#fff" transform="rotate(${a * 57},${x},${y})"/>`);
    s += `</g>`; }
  const cloudPart = s; s = DEFS;

  /* ================= the world =================
     Metres, x right, y up, z away; the street is y = 3 (the river cut is below it). The eye is
     24 m up, the tabletop 23.9. Terrace floor 23.15, parapet at z = 12. The town runs z 240-880,
     the river z 900-1120, the Texas bluff beyond it. Sun low behind the viewer's left shoulder. */
  const LIGHT = NIGHT ? [.2, .7, -.6] : [-.58, .56, -.6];
  const w = world3d({ h: EYE, hy: WY, f: FL, light: LIGHT, tone: T, fog: HZ, fogK: .00021, near: .3,
    shadow: NIGHT ? "#04060e" : "#7a5a58", rim: NIGHT ? "#b8c8f0" : "#fff0cc", shade: .5, hi: .3, night: NIGHT, lamp: "#ffb860" });
  const N1 = noise2(seed), N2 = noise2(seed + 5), N3 = noise2(seed + 13);
  const FAR = mountainField({ seed: 4721, scale: 5200, oct: 4, peaks: [
    { x: -9000, z: 22000, h: 170, rx: 9000, rz: 5000 }, { x: 1500, z: 26000, h: 210, r: 8000 }, { x: 11000, z: 21000, h: 190, rx: 9000, rz: 5000 } ] });
  const bluff = (x, z) => 3 + sm((z - 1125) / 340) * (36 + 7 * N1(x / 520, 3));
  const hG = (x, z) => {
    if (z > 895 && z < 1125) return -1;
    return bluff(x, z) + 7 * N2(x / 500, z / 500) * sm((z - 1500) / 800) + FAR(x, z) * sm((z - 7000) / 7000); };
  const C3 = hexRGB, L3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
  const STREET = C3("#c8a878"), SCRUB = C3("#8a8a54"), SCRUB2 = C3("#b09a62"), MESQ = C3("#5e6e40"), FARC = C3("#7c98b8");
  const colG = (x, y, z) => {
    if (z < 895) return L3(STREET, C3("#a08a68"), .5 + .6 * N3(x / 18, z / 18));
    if (z > 9000) return L3(FARC, MESQ, .22 + .14 * N1(x / 900, z / 900));
    return L3(L3(SCRUB, SCRUB2, .5 + .7 * N2(x / 70, z / 70)), MESQ, sm(.5 + 1.1 * N3(x / 34, z / 34))); };
  w.raster({ z0: 170, z1: 42000, top: 330, bottom: 520, h: hG, col: colG, tone: rgbTone(T), step: .0016, minStep: 1.2, scale: .75 });

  /* the town: flat-roofed plaster blocks in strong colours, with black water tanks on the roofs */
  const WALLS = ["#d96b4f", "#e2b44a", "#3fa49c", "#d45a7d", "#f0e6d2", "#6f94c8", "#e88a4a", "#c8d8a8", "#f4d0a8", "#a85a8a", "#efe2b8", "#c84a3a"];
  const ROOFS = ["#a89c8c", "#8e8a84", "#b8a690", "#9a8878", "#c0b6a4"];
  const CH = { x: -84.5, z: 220, yaw: 8 };
  const block = (x, z, wd, dp, h, wall, yaw, y0 = 3) => {
    const lit = NIGHT ? .52 : 0;
    const b = w.box({ x, y: y0, z, w: wd, d: dp, h, c: wall, top: ROOFS[Math.floor(rb() * ROOFS.length)], yaw, dec: z > 700 ? undefined : (faces, P) => {
      const dec = []; const rows = Math.max(1, Math.floor(h / 3.1)), cols = Math.max(1, Math.floor(wd / 3));
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const u = -wd / 2 + (i + .5) * wd / cols, v = 1.3 + j * 3.1, on = rb() < lit, a = .55, hh = .75;
        dec.push({ P: [[u - a, v - hh, -dp / 2 - .03], [u + a, v - hh, -dp / 2 - .03], [u + a, v + hh, -dp / 2 - .03], [u - a, v + hh, -dp / 2 - .03]].map(P), c: on ? "#ffc070" : "#3a4658", glow: on }); }
      faces[0].dec = dec; } });
    return b;
  };
  for (let i = 0; i < 760; i++) {
    const z = 240 + 640 * Math.pow(rb(), .8), x = (rb() - .5) * 2 * z * .74, ww = 7 + rb() * 12, dd = 8 + rb() * 8;
    const hh = 3.6 + Math.pow(rb(), 2) * 14, yaw = (rb() - .5) * 12;
    const lx = x - CH.x, lz = z - CH.z;
    if (Math.abs(lx) < 44 && lz > -70 && lz < 44) continue;
    if (Math.abs(x - 164) < 12 && Math.abs(z - 520) < 12) continue;
    const wall = WALLS[Math.floor(rb() * WALLS.length)], b = block(x, z, ww, dd, hh, wall, yaw);
    if (rb() < .42 && z < 780) { const t = w.cyl({ x: x + (rb() - .5) * ww * .6, y: 3 + hh, z: z + (rb() - .5) * dd * .5, r0: .62, r1: .62, h: 1.25, n: 8, c: "#1e2024", top: "#34363a" }); t.key = b.key - .2; }
  }
  /* street trees and palms between the blocks */
  const tree = (sx, sy, k, fog, ht, gold) => {
    const hh = ht * k, cc = c => T(mix(c, HZ, fog)); let d = `<path d="M${F(sx - k * .3)},${F(sy)} L${F(sx - k * .15)},${F(sy - hh * .55)} L${F(sx + k * .15)},${F(sy - hh * .55)} L${F(sx + k * .3)},${F(sy)}Z" fill="${cc("#5a4634")}"/>`;
    const ramp = gold ? ["#8a6e20", "#c8a030", "#ecc858"] : ["#3e5a2c", "#5e7e38", "#8aa64a"];
    for (let q = 0; q < 26; q++) { const a = rb() * Math.PI * 2, u = Math.sqrt(rb()), lx = Math.cos(a) * u * hh * .42, ly = Math.sin(a) * u * hh * .34;
      const tone = Math.min(2, Math.max(0, Math.floor(1 + (-lx / (hh * .42) - ly / (hh * .34)) * .9 + rb() * .7)));
      d += `<path d="${blobP(sx + lx, sy - hh * .66 + ly, hh * .13, hh * .1, 6, rb)}" fill="${cc(ramp[tone])}"/>`; }
    return d; };
  const palm = (sx, sy, k, fog, ht) => {
    const hh = ht * k, cc = c => T(mix(c, HZ, fog)), lean = (rb() - .5) * .1, tx = sx + lean * hh, ty = sy - hh;
    let d = `<path d="M${F(sx)},${F(sy)} Q${F(sx + lean * hh * .3)},${F(sy - hh * .5)} ${F(tx)},${F(ty)}" stroke="${cc("#6e5a44")}" stroke-width="${F(Math.max(1, k * .4))}" fill="none"/>`;
    for (let q = 0; q < 11; q++) { const a = -Math.PI * (q / 10), L = hh * (.3 + rb() * .08), ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .45 + L * .34;
      d += `<path d="M${F(tx)},${F(ty)} Q${F(tx + Math.cos(a) * L * .55)},${F(ty + Math.sin(a) * L * .6 - L * .1)} ${F(ex)},${F(ey)}" stroke="${cc(q % 2 ? "#4e6e34" : "#6e8e40")}" stroke-width="${F(Math.max(.9, k * .28))}" fill="none" stroke-linecap="round"/>`; }
    return d; };
  for (let i = 0; i < 190; i++) {
    const z = 210 + 660 * Math.pow(rb(), .8), x = (rb() - .5) * 2 * z * .74, isPalm = rb() < .26, ht = isPalm ? 15 + rb() * 7 : 9 + rb() * 6, gold = rb() < .28;
    if (Math.abs(x - CH.x) < 30 && Math.abs(z - CH.z) < 26) continue;
    w.sprite({ x, y: 3, z, fn: (sx, sy, k, fog) => isPalm ? palm(sx, sy, k, fog, ht) : tree(sx, sy, k, fog, ht, gold) });
  }

  /* the twin-towered church, turned a little toward the viewer. Floodlit at night (glow faces skip the tone). */
  { const a = CH.yaw * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), G = !!NIGHT;
    const at = (lx, lz) => [CH.x + lx * ca - lz * sa, CH.z + lx * sa + lz * ca];
    const PL = NIGHT ? "#d8a874" : "#f8eeda", PL2 = NIGHT ? "#a87a58" : "#e8d8ba", STN = NIGHT ? "#946a4c" : "#c8a884", CAP = NIGHT ? "#3a8a88" : "#3ea09c";
    const part = (lx, lz, y, wd, dp, h, c, top, dec) => { const [x, z] = at(lx, lz); return w.box({ x, z, y, w: wd, d: dp, h, c, top: top || c, yaw: CH.yaw, glow: G, dec }); };
    const arch = (P, dp, u, v0, v1, wd, c, glow) => { const hw = wd / 2, y1 = v1 - hw, pts = [[u - hw, v0], [u + hw, v0], [u + hw, y1]];
      for (let i = 1; i < 6; i++) { const t = i / 6 * Math.PI; pts.push([u + Math.cos(t) * hw, y1 + Math.sin(t) * hw]); }
      pts.push([u - hw, y1]); return { P: pts.map(([x, y]) => P([x, y, -dp / 2 - .05])), c, glow: glow || G }; };
    part(0, 26, 3, 24, 46, 19, PL2, NIGHT ? "#6a4238" : "#c07a4e");
    part(0, 0, 3, 22, 3, 24, PL, PL2, (faces, P) => { faces[0].dec = [
      { P: [[-3.6, 12.6, -1.55], [3.6, 12.6, -1.55], [3.6, 13.1, -1.55], [-3.6, 13.1, -1.55]].map(P), c: STN, glow: G },
      arch(P, 3, 0, 14.2, 18.8, 2.8, NIGHT ? "#ffcf7c" : "#3e5266", NIGHT),
      arch(P, 3, -6, 12.6, 16.6, 1.4, NIGHT ? "#ffcf7c" : "#3e5266", NIGHT), arch(P, 3, 6, 12.6, 16.6, 1.4, NIGHT ? "#ffcf7c" : "#3e5266", NIGHT),
      { P: [[-11, 23, -1.55], [11, 23, -1.55], [11, 23.6, -1.55], [-11, 23.6, -1.55]].map(P), c: STN, glow: G } ]; });
    { const [, pz] = at(0, -1.6); w.add([{ P: [[-7.5, 27, 0], [7.5, 27, 0], [0, 31.5, 0]].map(([u, v]) => { const [x, z] = at(u, -1.6); return [x, v, z]; }), c: PL, glow: G, two: true }], { key: pz - 1 }); }
    const tower = lx => {
      part(lx, -.5, 3, 7.4, 7.4, 29, PL, PL2, (faces, P) => { faces[0].dec = [arch(P, 7.4, 0, 16, 20.4, 1.5, NIGHT ? "#ffcf7c" : "#3e5266", NIGHT), { P: [[-3.7, 27.6, -3.75], [3.7, 27.6, -3.75], [3.7, 28.3, -3.75], [-3.7, 28.3, -3.75]].map(P), c: STN, glow: G }]; });
      part(lx, -.5, 32, 6, 6, 5, PL2, STN, (faces, P) => { faces[0].dec = [arch(P, 6, 0, .4, 4.4, 2.6, NIGHT ? "#3a2030" : "#3e3a44")]; });
      const [x, z] = at(lx, -.5);
      w.cyl({ x, z, y: 37, r0: 3.1, r1: .5, h: 3.4, n: 12, c: CAP, top: CAP, glow: G }).key = z - 6;
      w.line([[x, 40.4, z - 3], [x, 41.6, z - 3]], NIGHT ? "#e8c880" : "#6a5a44", .24, { glow: G });
      w.line([[x - .5, 41, z - 3], [x + .5, 41, z - 3]], NIGHT ? "#e8c880" : "#6a5a44", .2, { glow: G }); };
    tower(-11); tower(11);
    { const [x, z] = at(0, 34); w.cyl({ x, z, y: 22, r0: 6.4, r1: 1, h: 6, n: 14, c: CAP, top: CAP, glow: G }); }
  }

  /* an elevated town water tank on the right, the bridge and the Texas side beyond the river */
  { const X = 164, Z = 520, ST = "#7e8a90";
    [[-3, -3], [3, -3], [3, 3], [-3, 3]].forEach(([a, b]) => w.line([[X + a, 3, Z + b], [X + a * .6, 36, Z + b * .6]], ST, .35));
    for (let v = 8; v < 36; v += 6) w.line([[X - 3, v, Z - 3], [X + 3, v + 6, Z - 3]], ST, .18);
    w.cyl({ x: X, z: Z, y: 36, r0: 5, r1: 5, h: 6, n: 16, c: "#c6d6dc", top: "#b0c0c8" }).key = Z - 9;
    w.cyl({ x: X, z: Z, y: 42, r0: 5.2, r1: .4, h: 2.2, n: 16, c: "#a0b0b8" }).key = Z - 10; }
  { const A = [340, 15, 890], B = [560, 15, 1135], L = t => [A[0] + (B[0] - A[0]) * t, A[1], A[2] + (B[2] - A[2]) * t], ST = NIGHT ? "#8a93a8" : "#6a7078";
    w.line([A, B], ST, 1.1, { min: 1.1 }); w.line([[A[0], 24, A[2]], [B[0], 24, B[2]]], ST, .5, { min: .7 });
    for (let i = 0; i <= 12; i++) { const t = i / 12, p = L(t), q = L(Math.min(1, t + 1 / 12));
      w.line([[p[0], 15, p[2]], [p[0], 24, p[2]]], ST, .3, { min: .5 }); if (i < 12) w.line([[p[0], 15, p[2]], [q[0], 24, q[2]]], ST, .22, { min: .4 });
      if (i % 3 === 0) w.line([[p[0], -1, p[2]], [p[0], 15, p[2]]], ST, 1.2, { min: .9 }); }
    if (NIGHT) for (let i = 0; i <= 8; i++) { const p = L(i / 8); w.sprite({ x: p[0], y: 25, z: p[2], fn: (sx, sy) => `<circle cx="${F(sx)}" cy="${F(sy)}" r="6" fill="url(#nsGlow)" opacity=".8"/><circle cx="${F(sx)}" cy="${F(sy)}" r="1.1" fill="#fff0c8"/>` }); } }
  const TEX = ["#e8dcc4", "#d4c8ac", "#c8b89a", "#b4a68c", "#dcd4c4", "#a8ae9c"];
  for (let i = 0; i < 90; i++) { const z = 1260 + rb() * 900, x = (rb() - .5) * z * 1.4, y = bluff(x, z);
    const b = w.box({ x, z, y, w: 9 + rb() * 16, d: 9 + rb() * 12, h: 3.5 + rb() * rb() * 11, c: TEX[Math.floor(rb() * TEX.length)], top: "#a89c8c" });
    if (NIGHT && rb() < .7) w.sprite({ x, y: y + 3, z: z - 12, fn: (sx, sy) => `<rect x="${F(sx - 1)}" y="${F(sy - 1)}" width="2" height="1.6" fill="#ffc878"/>` }); }

  /* the terrace parapet: coral plaster, a tile cap */
  w.box({ x: 0, y: 23.15, z: 12, w: 70, d: .34, h: .35, c: "#d9765c", top: "#b8583a" });
  const pot = (sx, sy, k, h, wd, c) => `<path d="M${F(sx - wd * k)},${F(sy - h * k)} L${F(sx + wd * k)},${F(sy - h * k)} L${F(sx + wd * .72 * k)},${F(sy)} L${F(sx - wd * .72 * k)},${F(sy)}Z" fill="${T(c)}"/><path d="M${F(sx + wd * .15 * k)},${F(sy - h * k)} L${F(sx + wd * k)},${F(sy - h * k)} L${F(sx + wd * .72 * k)},${F(sy)} L${F(sx + wd * .1 * k)},${F(sy)}Z" fill="${T(mix(c, "#301820", .32))}"/><rect x="${F(sx - wd * 1.08 * k)}" y="${F(sy - h * 1.12 * k)}" width="${F(wd * 2.16 * k)}" height="${F(h * .18 * k)}" rx="1.5" fill="${T(mix(c, "#fff0d0", .14))}"/>`;
  const agave = (x, sc) => w.sprite({ x, y: 23.5, z: 11.9, fn: (sx, sy, k) => {
    let d = pot(sx, sy, k, .34, .24, "#b4562e"); const top = sy - .36 * k;
    for (let i = 0; i < 17; i++) { const a = -Math.PI * (.08 + i / 16 * .84), L = (.5 + rf() * .28) * sc * k, ex = sx + Math.cos(a) * L, ey = top + Math.sin(a) * L, wd = 7 * sc, lit = Math.cos(a) < .1;
      d += `<path d="M${F(sx - wd)},${F(top)} Q${F(sx + Math.cos(a) * L * .5 - wd)},${F(top + Math.sin(a) * L * .6)} ${F(ex)},${F(ey)} Q${F(sx + Math.cos(a) * L * .5 + wd)},${F(top + Math.sin(a) * L * .45)} ${F(sx + wd)},${F(top)}Z" fill="${T(lit ? (i % 2 ? "#7ea78a" : "#94bc98") : "#587e70")}"/><circle cx="${F(ex)}" cy="${F(ey)}" r="1.3" fill="${T("#4a3020")}"/>`; }
    return d; } });
  const geranium = (x) => w.sprite({ x, y: 23.5, z: 11.9, fn: (sx, sy, k) => {
    let d = pot(sx, sy, k, .28, .2, "#c0663a"); const top = sy - .3 * k;
    for (let i = 0; i < 190; i++) { const a = rf() * Math.PI * 2, u = Math.sqrt(rf()), lx = Math.cos(a) * u * .27 * k, ly = Math.sin(a) * u * .19 * k - .13 * k, lit = lx < 0 && ly < -.13 * k;
      d += `<path d="${blobP(sx + lx, top + ly, 6, 4.6, 5, rf)}" fill="${T(lit ? (rf() < .5 ? "#6a9c44" : "#4e8238") : (rf() < .5 ? "#2e5628" : "#3c6a30"))}"/>`; }
    for (let i = 0; i < 9; i++) { const a = rf() * Math.PI * 2, u = Math.sqrt(rf()), lx = Math.cos(a) * u * .22 * k, ly = Math.sin(a) * u * .1 * k - .26 * k;
      for (let q = 0; q < 8; q++) d += `<circle cx="${F(sx + lx + (rf() - .5) * 11)}" cy="${F(top + ly + (rf() - .5) * 9)}" r="${F(1.8 + rf() * 1.4)}" fill="${T(["#e8344a", "#f45a5a", "#c8203c"][Math.floor(rf() * 3)])}"/>`; }
    return d; } });
  agave(-5.75, .96); geranium(-3.3); agave(-2.65, .84);
  agave(4.2, .92);
  s += `<rect x="0" y="443" width="${W}" height="14" fill="url(#nsRiver)"/>`;
  s += w.draw();
  s += `<rect x="0" y="${WY - 24}" width="${W}" height="42" fill="url(#nsHaze)" opacity="${NIGHT ? .3 : .2}"/>`;
  if (NIGHT) s += `<ellipse cx="550" cy="370" rx="170" ry="110" fill="url(#nsWarm)" opacity=".4" style="mix-blend-mode:screen"/>`;

  /* ---------------- papel picado on two iron poles standing on the parapet ---------------- */
  { const X0 = 905, X1 = 1495, Y0 = 178, SAG = 38, sagAt = t => Y0 + 4 * SAG * t * (1 - t), poleC = T("#2e2e34");
    [X0, X1].forEach(x => s += `<rect x="${x - 4}" y="${Y0 - 6}" width="8" height="${489 - Y0 + 6}" fill="${poleC}"/><rect x="${x - 4}" y="${Y0 - 6}" width="2.6" height="${489 - Y0 + 6}" fill="${T("#6a6a72")}"/><circle cx="${x}" cy="${Y0 - 9}" r="7" fill="${poleC}"/><rect x="${x - 10}" y="485" width="20" height="5" fill="${poleC}"/>`);
    s += `<path d="M${X0},${Y0} Q${(X0 + X1) / 2},${Y0 + 2 * SAG} ${X1},${Y0}" stroke="${T("#3a3a40")}" stroke-width="1.8" fill="none"/>`;
    const CL = ["#e8357a", "#f28a1e", "#22b0a8", "#f2c81e", "#8cc63e", "#8a4ac8"], nF = 13;
    for (let i = 0; i < nF; i++) { const t = (i + .5) / nF, cx = X0 + (X1 - X0) * t, cy = sagAt(t) + 1, wd = 19, ht = 46, slope = 4 * SAG * (1 - 2 * t) / (X1 - X0) * 57.3;
      let d = `M${-wd},0 L${wd},0 L${wd},${ht - 6}`;
      for (let q = 3; q >= 0; q--) { const xa = -wd + q * wd / 2; d += ` Q${F(xa + wd / 4)},${ht + 5} ${F(xa)},${ht - 6}`; }
      d += ` Z`;
      for (let q = 0; q < 3; q++) { const xa = -wd + 7 + q * 12.4; d += ` M${F(xa)},7 L${F(xa + 3.6)},11 L${F(xa)},15 L${F(xa - 3.6)},11Z`; }
      d += ` M0,19 L6,27 L0,35 L-6,27Z`;
      [[-12, 27], [12, 27]].forEach(([u, v]) => d += ` M${u + 3.4},${v} A3.4,3.4 0 1,0 ${u - 3.4},${v} A3.4,3.4 0 1,0 ${u + 3.4},${v}Z`);
      s += `<path transform="translate(${F(cx)},${F(cy)}) rotate(${F(slope)})" d="${d}" fill="${NIGHT ? mix(mix(CL[i % 6], "#ffb070", .15), "#120a20", .34) : CL[i % 6]}" fill-rule="evenodd" opacity=".96"/>`;
      if (i < nF - 1) { const t2 = (i + 1) / nF, bx = X0 + (X1 - X0) * t2, by = sagAt(t2) + 2;
        s += NIGHT ? `<circle cx="${F(bx)}" cy="${F(by)}" r="30" fill="url(#nsGlow)" opacity=".62"/><circle cx="${F(bx)}" cy="${F(by)}" r="3.2" fill="#fff4cc"/>` : `<circle cx="${F(bx)}" cy="${F(by)}" r="2.6" fill="#f6efd8" stroke="#6a6a70" stroke-width=".7"/>`; } }
  }

  /* ---------------- near bougainvillea, from pots below the frame, closing both edges ---------------- */
  const bougain = (x0, x1, dir) => {
    let d = `<g filter="url(#nsLeafy)">`;
    const inner = dir > 0 ? x1 : x0, outer = dir > 0 ? x0 : x1, top = 292;
    const span0 = Math.abs(x1 - x0);
    d += `<path d="M${outer},720 L${outer},${top + 30} Q${F(outer + dir * span0 * .55)},${top + 50} ${F(outer + dir * span0 * .82)},${top + 250} Q${F(outer + dir * span0 * 1.02)},${top + 340} ${F(outer + dir * span0 * 1.08)},720Z" fill="${tc("#3a1c38")}"/>`;
    for (let i = 0; i < 7; i++) { const ax = outer + dir * rv() * 60, ex = outer + dir * (60 + rv() * span0 * .55), ey = top + 90 + rv() * 170;
      d += `<path d="M${F(ax)},720 Q${F((ax + ex) / 2 + dir * 30)},${F((720 + ey) / 2)} ${F(ex)},${F(ey)}" stroke="${tc("#4e3424")}" stroke-width="${F(3 + rv() * 4)}" fill="none" stroke-linecap="round"/>`; }
    const PET = ["#7c1650", "#a31c66", "#c4247a", "#dc3a92", "#ee64ac", "#f88cc4"], GRN = ["#26482a", "#3a6232", "#5a823c"];
    const items = [];
    for (let i = 0; i < 2300; i++) {
      const t = rv(), span = span0, ceil = top + Math.pow(t, 2.4) * 250 + 20 * Math.sin(t * 13);
      const py = ceil + Math.pow(rv(), .72) * (720 - ceil), px = outer + dir * Math.pow(t, 1.1) * span * (1 + .12 * (py - ceil) / (720 - ceil)) + dir * (rv() - .5) * 26, R = 4.6 + rv() * 4.6, facing = sm(.5 + ((dir > 0 ? (1 - t) : t) - .5) * .4 + (1 - (py - ceil) / (720 - ceil)) * .5 - .22 + (rv() - .5) * .5);
      const leaf = rv() < .3; items.push([py + rv() * 60, px, py, R, leaf, facing]);
    }
    items.sort((a, b) => a[0] - b[0]).forEach(([, px, py, R, leaf, fc]) => {
      const c = leaf ? GRN[Math.min(2, Math.floor(fc * 3))] : PET[Math.min(5, Math.floor(fc * 6))];
      d += `<path d="${blobP(px, py, R * (leaf ? 1.25 : 1.05), R * (leaf ? .7 : .86), 5, rv)}" fill="${tc(c)}"/>`;
      if (!leaf && rv() < .24) d += `<circle cx="${F(px)}" cy="${F(py)}" r="1.5" fill="${tc("#fff4d4")}"/>`; });
    return d + `</g>`; };
  const nearBush = bougain(-40, 330, 1) + bougain(2240, 2600, -1);

  /* ---------------- the table: glazed talavera tiles, one camera, eye 10 cm above it ---------------- */
  const E = .1, PX = (x, z, y = 0) => [1280 + FL * x / z, WY + FL * (E - y) / z], kAt = z => FL / z, ZF = 2.6, HW = 1;
  const poly = pts => "M" + pts.map(([x, z]) => { const p = PX(x, z); return F(p[0]) + "," + F(p[1]); }).join("L") + "Z";
  let tb = `<path d="M-40,720 L-40,492 L${W + 40},492 L${W + 40},720Z" fill="${T("#9a5a44")}"/>`;
  tb += `<path d="M-40,560 L${W + 40},560 L${W + 40},720 L-40,720Z" fill="${T("#a07458")}"/>`;
  const zs = []; for (let z = ZF; z > .58; z -= .2) zs.push(z);
  const TB = ["#264f9c", "#e8a828", "#2f7e8c"];
  zs.forEach((z1, j) => { const z0 = z1 - .2;
    for (let i = -5; i < 5; i++) { const x0 = i * .2, x1 = x0 + .2, cx = x0 + .1, cz = z0 + .1, q = (a, b) => [cx + a * .1, cz + b * .1], tone = .985 - .03 * ((i + j) & 1);
      tb += `<path d="${poly([[x0, z0], [x1, z0], [x1, z1], [x0, z1]])}" fill="${tc(mix("#efe9d4", "#c8bea0", 1 - tone))}" stroke="${tc("#a89c80")}" stroke-width="${F(Math.max(.6, 2.4 / z1))}"/>`;
      const a = TB[(i + j + 40) % 3], b = TB[(i * 2 + j + 41) % 3];
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v]) => tb += `<path d="${poly([q(u, v), q(u * .45, v), q(u, v * .45)])}" fill="${tc(a)}"/>`);
      const star = []; for (let k = 0; k < 8; k++) { const R = k % 2 ? .22 : .62, t = k / 8 * Math.PI * 2; star.push(q(Math.cos(t) * R, Math.sin(t) * R)); }
      tb += `<path d="${poly(star)}" fill="${tc(b)}"/>`;
      const dot = []; for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; dot.push(q(Math.cos(t) * .14, Math.sin(t) * .14)); }
      tb += `<path d="${poly(dot)}" fill="${tc("#f6f0dc")}"/>`; } });
  tb += `<path d="${poly([[-HW, ZF], [HW, ZF], [HW, ZF + .05], [-HW, ZF + .05]])}" fill="${tc("#6a4226")}"/>`;
  tb += `<path d="${poly([[-HW, .58], [-HW, ZF], [-HW - .03, ZF], [-HW - .03, .58]])}" fill="${tc("#54341e")}"/><path d="${poly([[HW, .58], [HW, ZF], [HW + .03, ZF], [HW + .03, .58]])}" fill="${tc("#7a4e2c")}"/>`;
  /* a pale sheen along the far tiles, from the low sky behind the table */
  if (!NIGHT) tb += `<path d="${poly([[-HW, 2.1], [HW, 2.1], [HW, ZF], [-HW, ZF]])}" fill="#fff4dc" opacity=".2"/>`;

  /* --- things on the table, far to near; shadows fall right and away from the low sun --- */
  const contact = (x, z, rx, op = .42) => { const [px, py] = PX(x, z), k = kAt(z); return `<ellipse cx="${F(px + rx * k * .55)}" cy="${F(py - 1)}" rx="${F(rx * k * 1.55)}" ry="${F(Math.max(2.5, rx * k * .09))}" fill="${NIGHT ? "#0e0610" : "#3a2438"}" opacity="${op}" filter="url(#nsBlur2)"/>`; };
  const lantern = (x, z) => { const [px, py] = PX(x, z), k = kAt(z), wd = .04 * k, hh = .115 * k; let d = contact(x, z, .045);
    d += `<rect x="${F(px - wd)}" y="${F(py - hh)}" width="${F(wd * 2)}" height="${F(hh)}" fill="url(#nsTin)"/><rect x="${F(px - wd * 1.12)}" y="${F(py - 6)}" width="${F(wd * 2.24)}" height="7" rx="2" fill="${tc("#6a675c")}"/><rect x="${F(px - wd * 1.08)}" y="${F(py - hh * .56)}" width="${F(wd * 2.16)}" height="3" fill="${tc("#77746a")}"/>`;
    for (let j = 0; j < 7; j++) for (let i = -3; i <= 3; i++) { const a = i / 3.5, xx = px + Math.sin(a * 1.4) * wd * .95, yy = py - hh + 9 + j * (hh - 20) / 6 + (i & 1) * 3;
      d += `<circle cx="${F(xx)}" cy="${F(yy)}" r="${NIGHT ? 1.8 : 1.15}" fill="${NIGHT ? "#ffd884" : tc("#3a3834")}"/>`; }
    d += `<path d="M${F(px - wd * 1.18)},${F(py - hh)} Q${F(px - wd * .3)},${F(py - hh - wd * .35)} ${F(px)},${F(py - hh - wd * .85)} Q${F(px + wd * .3)},${F(py - hh - wd * .35)} ${F(px + wd * 1.18)},${F(py - hh)}Z" fill="url(#nsTin)"/>`;
    d += `<path d="M${F(px - wd * .62)},${F(py - hh - 3)} Q${F(px)},${F(py - hh - wd * 1.9)} ${F(px + wd * .62)},${F(py - hh - 3)}" stroke="${tc("#55534a")}" stroke-width="2.4" fill="none"/>`;
    return d; };
  const bottle = (x, z) => { const [px, py] = PX(x, z), k = kAt(z), wd = .036 * k, hh = .235 * k, b = py - hh; let d = contact(x, z, .04);
    d += `<path d="M${F(px - wd)},${F(py)} L${F(px - wd)},${F(py - hh * .58)} Q${F(px - wd)},${F(py - hh * .7)} ${F(px - wd * .42)},${F(py - hh * .78)} L${F(px - wd * .4)},${F(b + 5)} L${F(px + wd * .4)},${F(b + 5)} L${F(px + wd * .42)},${F(py - hh * .78)} Q${F(px + wd)},${F(py - hh * .7)} ${F(px + wd)},${F(py - hh * .58)} L${F(px + wd)},${F(py)} Q${F(px)},${F(py + 4)} ${F(px - wd)},${F(py)}Z" fill="url(#nsBottle)"/>`;
    d += `<rect x="${F(px - wd * .46)}" y="${F(b)}" width="${F(wd * .92)}" height="7" rx="1.5" fill="${tc("#e8c860")}"/>`;
    d += `<rect x="${F(px - wd)}" y="${F(py - hh * .46)}" width="${F(wd * 2)}" height="${F(hh * .25)}" fill="${tc("#f0e6c4")}"/><rect x="${F(px - wd)}" y="${F(py - hh * .46)}" width="${F(wd * 2)}" height="4.5" fill="${tc("#c43a28")}"/><rect x="${F(px - wd)}" y="${F(py - hh * .21 - 4.5)}" width="${F(wd * 2)}" height="4.5" fill="${tc("#2c7a52")}"/><rect x="${F(px + wd * .15)}" y="${F(py - hh * .46)}" width="${F(wd * .85)}" height="${F(hh * .25)}" fill="${tc("#3a2030")}" opacity=".26"/>`;
    for (let i = 0; i < 46; i++) { const dx = (rc() * 1.9 - .95) * wd, dy = rc() * hh * .5; d += `<circle cx="${F(px + dx)}" cy="${F(py - dy - 2)}" r="${F(.5 + rc() * 1)}" fill="#fff4dc" opacity="${F(.22 + rc() * .4)}"/>`; }
    return d; };
  const limes = (x, z) => { const [px, py] = PX(x, z), k = kAt(z), R = .1 * k; let d = contact(x, z, .1, .34);
    d += `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(R)}" ry="6" fill="${tc("#cfc7ae")}"/><ellipse cx="${F(px)}" cy="${F(py - 2.5)}" rx="${F(R)}" ry="5.4" fill="${tc("#f2eddc")}"/>`;
    [[-.56, 0], [0, 0], [.52, 0]].forEach(([u], i) => { const lx = px + u * R, ly = py - 4, q = R * .4;
      d += `<path d="M${F(lx - q)},${F(ly)} A${F(q)},${F(q * 1.1)} 0 0 1 ${F(lx + q)},${F(ly)} Z" fill="${tc("#c6dc72")}" stroke="${tc("#47792a")}" stroke-width="3"/>`;
      for (let a = 1; a < 5; a++) { const t = Math.PI + a / 5 * Math.PI; d += `<path d="M${F(lx)},${F(ly)} L${F(lx + Math.cos(t) * q)},${F(ly + Math.sin(t) * q * 1.1)}" stroke="${tc("#eef2b4")}" stroke-width="1.3"/>`; } });
    return d; };
  const molcajete = (x, z) => { const [px, py] = PX(x, z), k = kAt(z), R = .098 * k, hh = .092 * k; let d = contact(x, z, .1);
    [[-.58, 0], [0, 3], [.58, 0]].forEach(([u, oy]) => d += `<path d="M${F(px + u * R - 9)},${F(py - hh * .28)} L${F(px + u * R + 9)},${F(py - hh * .28)} L${F(px + u * R + 6)},${F(py + oy)} L${F(px + u * R - 6)},${F(py + oy)}Z" fill="${tc("#34343a")}"/>`);
    d += `<path d="M${F(px - R)},${F(py - hh)} Q${F(px - R * .96)},${F(py - hh * .18)} ${F(px)},${F(py - hh * .16)} Q${F(px + R * .96)},${F(py - hh * .18)} ${F(px + R)},${F(py - hh)}Z" fill="url(#nsBasalt)"/>`;
    for (let i = 0; i < 130; i++) { const a = rc() * Math.PI, u = rc(), xx = px + Math.cos(a) * u * R * .96, yy = py - hh + Math.sin(a) * u * hh * .78;
      d += `<circle cx="${F(xx)}" cy="${F(yy)}" r="${F(.7 + rc() * 1.5)}" fill="${tc(rc() < .5 ? "#1c1c20" : "#8e8c86")}" opacity=".62"/>`; }
    d += `<ellipse cx="${F(px)}" cy="${F(py - hh)}" rx="${F(R)}" ry="7.5" fill="${tc("#6c6a64")}"/><ellipse cx="${F(px)}" cy="${F(py - hh + .8)}" rx="${F(R * .9)}" ry="5.6" fill="url(#nsSalsa)"/>`;
    for (let i = 0; i < 24; i++) { const a = rc() * 6.28, u = Math.sqrt(rc()); d += `<circle cx="${F(px + Math.cos(a) * u * R * .82)}" cy="${F(py - hh + .8 + Math.sin(a) * u * 4.6)}" r="${F(.8 + rc() * 1.1)}" fill="${tc(["#f6d88a", "#6a9a3c", "#f08a58"][Math.floor(rc() * 3)])}"/>`; }
    return d; };
  const jar = (x, z) => { const [px, py] = PX(x, z), k = kAt(z), wd = .04 * k, hh = .12 * k; let d = contact(x, z, .04, .3);
    d += `<rect x="${F(px - wd)}" y="${F(py - hh)}" width="${F(wd * 2)}" height="${F(hh)}" rx="3" fill="${tc("#b4bc78")}"/><rect x="${F(px - wd * .92)}" y="${F(py - hh * .96)}" width="${F(wd * .4)}" height="${F(hh * .9)}" fill="${tc("#e8ecc0")}" opacity=".55"/>`;
    for (let i = 0; i < 12; i++) d += `<circle cx="${F(px + (rc() - .5) * wd * 1.5)}" cy="${F(py - 4 - rc() * hh * .78)}" r="${F(4 + rc() * 2.4)}" fill="${tc("#587a2c")}" stroke="${tc("#c4cc80")}" stroke-width="1.4"/>`;
    d += `<rect x="${F(px - wd * .9)}" y="${F(py - hh - 7)}" width="${F(wd * 1.8)}" height="8" rx="1.5" fill="${tc("#c43a28")}"/>`;
    return d; };
  const card = (x, z) => { const [px, py] = PX(x, z), k = kAt(z), wd = .082 * k, hh = .12 * k; let d = contact(x, z, .08, .3);
    d += `<path d="M${F(px - wd)},${F(py)} L${F(px + wd)},${F(py)} L${F(px + wd * .95)},${F(py - hh)} L${F(px - wd * .95)},${F(py - hh)}Z" fill="${tc("#f6edd2")}"/><path d="M${F(px - wd * .86)},${F(py - 7)} L${F(px + wd * .86)},${F(py - 7)} L${F(px + wd * .82)},${F(py - hh + 7)} L${F(px - wd * .82)},${F(py - hh + 7)}Z" fill="none" stroke="${tc("#c43a28")}" stroke-width="1.8"/>`;
    d += `<text x="${F(px)}" y="${F(py - hh * .65)}" text-anchor="middle" font-family="Georgia,serif" font-size="${F(hh * .17)}" font-weight="700" fill="${tc("#3a2a1a")}">NACHOS</text><text x="${F(px)}" y="${F(py - hh * .43)}" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="${F(hh * .15)}" fill="${tc("#3a2a1a")}">Especiales</text><text x="${F(px)}" y="${F(py - hh * .17)}" text-anchor="middle" font-family="Georgia,serif" font-size="${F(hh * .13)}" fill="${tc("#c43a28")}">desde 1943</text>`;
    return d; };

  /* ---------------- the platter and the heap ---------------- */
  const PXC = 1262, Z0 = 2.02, XC = (PXC - 1280) * Z0 / FL, R0 = .35;
  const platter = () => { const [, py] = PX(XC, Z0), k = kAt(Z0), RX = R0 * k, RY = 16; let d = "";
    d += `<ellipse cx="${F(PXC + 70)}" cy="${F(py + 3)}" rx="${F(RX * 1.16)}" ry="${F(RY * 1.16)}" fill="${NIGHT ? "#0e0610" : "#3a2438"}" opacity=".38" filter="url(#nsBlur2)"/>`;
    d += `<ellipse cx="${F(PXC)}" cy="${F(py + 4)}" rx="${F(RX * .72)}" ry="${F(RY * .62)}" fill="${tc("#9e9682")}"/>`;
    d += `<ellipse cx="${F(PXC)}" cy="${F(py)}" rx="${F(RX)}" ry="${F(RY)}" fill="${tc("#cfc8b0")}"/><ellipse cx="${F(PXC)}" cy="${F(py - 3)}" rx="${F(RX)}" ry="${F(RY)}" fill="${tc("#f6f2e2")}"/>`;
    for (let i = 0; i < 74; i++) { const t = i / 74 * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t);
      d += `<path d="${blobP(PXC + c * RX * .93, py - 3 + sn * RY * .9, 11, 2.3, 5, rc)}" fill="${tc(i % 4 === 0 ? "#e8a828" : "#264f9c")}"/>`; }
    d += `<ellipse cx="${F(PXC)}" cy="${F(py - 3)}" rx="${F(RX * .84)}" ry="${F(RY * .7)}" fill="${tc("#ebe4cc")}"/>`;
    return d; };
  const L = (() => { const l = Math.hypot(...LIGHT), v = LIGHT.map(q => q / l); return v; })();
  const RAMP = ["#7c4e18", "#a2702a", "#c4923a", "#dfb14e", "#edc66a", "#f6da8c", "#fbe8ac"];
  const hAt = (u, a) => .232 * Math.pow(Math.max(0, 1 - Math.pow(u, 1.7)), .78) * (1 + .1 * Math.sin(a * 3 + 1) * u + .06 * Math.sin(a * 5 + 2) * u);
  const chips = [];
  /* a chip's plane may tilt freely but never edge-on to the camera, which would draw a needle */
  const chipAt = (x, y, z, n0, u, a, R) => {
    const vl = Math.hypot(x, E - y, z), V = [-x / vl, (E - y) / vl, -z / vl];
    let nl = Math.hypot(...n0), n = n0.map(v => v / nl), d = n[0] * V[0] + n[1] * V[1] + n[2] * V[2];
    if (d < 0) { n = n.map(v => -v); d = -d; }
    if (d < .5) { n = n.map((v, i) => v + V[i] * (.5 - d) * 1.5); nl = Math.hypot(...n); n = n.map(v => v / nl); }
    return { x, y, z, n, u, a, key: z - y * .42, R }; };
  for (let i = 0; i < 430; i++) {
    const a = rt() * Math.PI * 2, u = Math.pow(rt(), .58), j = () => (rt() - .5) * 1.25;
    // the front of the heap stops short of the rim, so the platter shows all round it
    const x = XC + Math.cos(a) * u * .262, z = Z0 + Math.sin(a) * u * (Math.sin(a) < 0 ? .17 : .22), y = .02 + hAt(u, a) + (rt() - .5) * .012;
    chips.push(chipAt(x, y, z, [Math.cos(a) * u * .95 + j(), .75 + rt() * .3, Math.sin(a) * u * .75 + j()], u, a, .037 + rt() * .019));
  }
  // low chips leaning on the platter along the front, so no gap shows under the heap
  for (let i = 0; i < 70; i++) {
    const a = Math.PI * (1.04 + rt() * .92), u = .8 + rt() * .22, x = XC + Math.cos(a) * u * .262, z = Z0 + Math.sin(a) * u * .17, y = .018 + rt() * .04;
    chips.push(chipAt(x, y, z, [(rt() - .5) * .8, .5 + rt() * .3, -.8 - rt() * .3], 1, a, .032 + rt() * .012));
  }
  chips.sort((p, q) => q.key - p.key);
  const heapBase = () => { const [, py] = PX(XC, Z0), k = kAt(Z0); let d = `M${F(PXC - .26 * k)},${F(py - 6)} `;
    for (let i = 0; i <= 28; i++) { const t = i / 28, u = Math.abs(t * 2 - 1); d += `L${F(PXC + (t * 2 - 1) * .26 * k)},${F(py - 8 - hAt(u, 1.57) * .92 * k)} `; }
    return `<path d="${d}L${F(PXC + .26 * k)},${F(py - 6)} Q${F(PXC)},${F(py + 3)} ${F(PXC - .26 * k)},${F(py - 6)}Z" fill="${tc("#8a5c22")}"/>`; };
  const chipSvg = c => {
    const { x, y, z, n, R } = c, up = Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
    const t1 = unit(cross(n, up)), t2 = cross(n, t1), rot = rt() * 6.28;
    const W3 = (lx, ly, lift = 0) => { const q = [0, 1, 2].map(i => [x, y, z][i] + t1[i] * lx + t2[i] * ly + n[i] * lift); return PX(q[0], q[2], q[1]); };
    const vs = [0, 1, 2].map(i => { const A = rot + i * 2.094 + (rt() - .5) * .18, RR = R * (.92 + rt() * .2); return [Math.cos(A) * RR, Math.sin(A) * RR]; });
    const ctrl = (a, b) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; return W3(mx * 1.16, my * 1.16, .009); };
    const p = vs.map(v => W3(v[0], v[1]));
    const d = `M${F(p[0][0])},${F(p[0][1])} Q${ctrl(vs[0], vs[1]).map(F).join(",")} ${F(p[1][0])},${F(p[1][1])} Q${ctrl(vs[1], vs[2]).map(F).join(",")} ${F(p[2][0])},${F(p[2][1])} Q${ctrl(vs[2], vs[0]).map(F).join(",")} ${F(p[0][0])},${F(p[0][1])}Z`;
    let l = n[0] * L[0] + n[1] * L[1] + n[2] * L[2]; l = .5 + l * .62 + (rt() - .5) * .16;
    const idx = Math.max(0, Math.min(6, Math.round(l * 6))), col = RAMP[idx];
    let o = `<path d="${d}" fill="#2a1408" opacity=".42" transform="translate(4,6)"/><path d="${d}" fill="${tc(col)}" stroke="${tc(mix(col, "#4a2a0c", .55))}" stroke-width="1.1" stroke-linejoin="round"/>`;
    const bary = () => { let a = rt(), b = rt(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const q = 1 - a - b; return [p[0][0] * a + p[1][0] * b + p[2][0] * q, p[0][1] * a + p[1][1] * b + p[2][1] * q]; };
    const nS = 5 + Math.floor(rt() * 6);
    for (let i = 0; i < nS; i++) { const [qx, qy] = bary(); o += `<circle cx="${F(qx)}" cy="${F(qy)}" r="${F(.7 + rt() * 1.8)}" fill="${tc(rt() < .62 ? "#94581a" : "#fff0b8")}" opacity="${F(.32 + rt() * .36)}"/>`; }
    const area = Math.abs((p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1])) / 2, size = Math.sqrt(area);
    if (size > 16 && c.u < .9 && rt() < .4 + (1 - c.u) * .4) {   // melted cheese: a thin irregular sheet slumped over the chip, a few short runs
      const [qx, qy] = bary(), rx = size * (.48 + rt() * .3), ry = rx * (.32 + rt() * .22), nD = Math.floor(rt() * 3), sheet = blobP(qx, qy, rx, ry, 10, rt);
      let ch = `<path d="${sheet}" fill="${tc("#a8640c")}" opacity=".4" transform="translate(1,2)"/><path d="${sheet}" fill="${tc("#efa324")}"/>`;
      for (let m = 0; m < nD; m++) { const dx = qx + (rt() - .5) * rx * 1.4, dw = 1.6 + rt() * 2, dl = 6 + rt() * 12, y0 = qy + ry * .3;
        ch += `<path d="M${F(dx - dw)},${F(y0)} Q${F(dx - dw * .6)},${F(y0 + dl * .7)} ${F(dx - dw * .5)},${F(y0 + dl)} A${F(dw * .55)},${F(dw * .65)} 0 0 0 ${F(dx + dw * .5)},${F(y0 + dl)} Q${F(dx + dw * .6)},${F(y0 + dl * .7)} ${F(dx + dw)},${F(y0)}Z" fill="${tc("#e8961a")}"/>`; }
      ch += `<path d="${blobP(qx - rx * .14, qy - ry * .22, rx * .7, ry * .52, 8, rt)}" fill="${tc("#f8b838")}"/><path d="M${F(qx - rx * .45)},${F(qy - ry * .42)} Q${F(qx - rx * .1)},${F(qy - ry * .68)} ${F(qx + rx * .22)},${F(qy - ry * .4)}" stroke="${tc("#ffe494")}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".85"/>`;
      o += ch;
    }
    if (size > 15 && rt() < .15) {   // a pickled jalapeño slice
      const [qx, qy] = bary(), RJ = 8 + rt() * 7.5, sq = .5 + rt() * .5, ro = rt() * 180;
      o += `<g transform="translate(${F(qx)},${F(qy)}) rotate(${F(ro)}) scale(1,${F(sq)})"><circle r="${F(RJ + .8)}" fill="#1a2c0a" opacity=".5" cx="1.2" cy="2"/><circle r="${F(RJ)}" fill="${tc("#467226")}"/><circle r="${F(RJ * .76)}" fill="${tc("#a4bc56")}"/><circle r="${F(RJ * .42)}" fill="${tc("#5e8a30")}"/>`;
      for (let i = 0; i < 6; i++) { const t = i / 6 * 6.28 + rt() * .3; o += `<circle cx="${F(Math.cos(t) * RJ * .3)}" cy="${F(Math.sin(t) * RJ * .3)}" r="1.3" fill="${tc("#f2eebc")}"/>`; }
      o += `<path d="M${F(-RJ * .7)},${F(-RJ * .42)} A${F(RJ * .8)},${F(RJ * .8)} 0 0 1 ${F(-RJ * .1)},${F(-RJ * .8)}" stroke="${tc("#c4dc78")}" stroke-width="1.4" fill="none"/></g>`;
    }
    return o; };
  const heapSvg = `<g filter="url(#nsEdge)">${heapBase()}${chips.map(chipSvg).join("")}</g>`;
  /* one chip that got away, on the tiles */
  const stray = (x, z, rot) => { const [px, py] = PX(x, z), k = kAt(z), R = .055 * k;
    const pts = [0, 1, 2].map(i => { const a = rot + i * 2.094; return [px + Math.cos(a) * R, py + Math.sin(a) * R * .18]; });
    return `<path d="M${pts.map(p => F(p[0]) + "," + F(p[1])).join("L")}Z" fill="#2a1a20" opacity=".35" transform="translate(5,2)"/><path d="M${pts.map(p => F(p[0]) + "," + F(p[1])).join("L")}Z" fill="${tc("#e6bb5c")}" stroke="${tc("#a2702a")}" stroke-width="1"/>`; };

  s += tb;
  s += jar(.74, 2.48) + limes(.8, 2.34) + lantern(-.5, 2.38) + card(.98, 2.2) + bottle(-.66, 2.16) + molcajete(.47, 2.02);
  s += platter() + heapSvg + stray(-.5, 1.82, .6);
  s += nearBush;

  /* lantern and bulb light at night: warm pools over the table and on the heap, none in the text corners */
  if (NIGHT) {
    const [lx, ly] = PX(-.5, 2.38);
    s += `<ellipse cx="1240" cy="470" rx="780" ry="200" fill="url(#nsWarm)" style="mix-blend-mode:screen"/>`;
    s += `<circle cx="${F(lx)}" cy="${F(ly - 50)}" r="220" fill="url(#nsWarm)" style="mix-blend-mode:screen"/>`;
    s += `<circle cx="${F(lx)}" cy="${F(ly - 50)}" r="74" fill="url(#nsGlow)" opacity=".42"/>`;
  }

  /* ---------------- finish ---------------- */
  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#nsLight)" style="mix-blend-mode:soft-light" opacity=".7"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#nsPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
