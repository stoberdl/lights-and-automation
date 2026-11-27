/* Small Business Saturday: a country-town main street on the Saturday after Thanksgiving
   (the Nov 28, 2026 day scene, and a Christmas-season pool scene). Standing on the courthouse
   green in the low gold light of a dry, cold late-November afternoon: across the street a
   three-storey cream brick bookshop with a deep green storefront, red-and-white awning, gold
   lettering, a hung blade sign, a round wreath medallion on its pediment, pine garlands swagged
   over the sign band, wreaths on the windows and door, a "Shop Small" chalkboard A-frame, potted
   firs and a stack of wrapped gifts by the door. A toy shop, a corner cafe, a hardware store, a
   bakery and more shops run away along the street to both sides; acorn lamps carry wreaths and
   garland; the street maples are bare with a few bronze leaves; a white steeple and the town's
   bare treetops rise behind the roofs.
   opts.time === "night": a starry cold night, every storefront lit, lit upper windows, lamp pools,
   the awning bulbs, glowing firs, wreaths and garlands twinkling.
   Built with world3d() (reference/scene-helpers.js): buildings, lamps, trees and props are placed
   in metres and seen by one eye-level camera.
   Needs rng(), mix(), world3d() from reference/scene-helpers.js.
   opts.part = "sky" | "clouds" | "land".                                                    */
function smallBusinessSaturdayArt(opts = {}) {
  const NIGHT = opts.time === "night";
  const seed = opts.seed || 1128;
  const r = rng(seed), rs = rng(seed + 5), rp = rng(seed + 29), rb = rng(seed + 41), rl = rng(seed + 53);
  const W = 2560, H = 720, F = v => (+v).toFixed(1);
  const LX = -240, LY = 330, WY = 462;
  const T = c => NIGHT ? mix(mix(c, "#6e7488", .42), "#0a0e2a", .6) : c;
  const HZ = NIGHT ? "#2a3152" : "#efe2cc", RIM = NIGHT ? "#a8b4e0" : "#ffe9bc", SHADE = NIGHT ? "#04060e" : "#3a3a58", LAMP = "#ffc46a";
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
  const pathP = pts => "M" + pts.map(p => F(p[0]) + "," + F(p[1])).join("L") + "Z";

  /* ---------------- sky: pale cold blue warming to gold at the horizon, or a starry night ---------------- */
  const sky = NIGHT
    ? `<stop offset="0" stop-color="#03051a"/><stop offset=".5" stop-color="#0b1236"/><stop offset=".86" stop-color="#232a52"/><stop offset="1" stop-color="#3a3a58"/>`
    : `<stop offset="0" stop-color="#4f84c0"/><stop offset=".42" stop-color="#8db4d8"/><stop offset=".8" stop-color="#e2dccc"/><stop offset="1" stop-color="#f8e2b4"/>`;
  const light = NIGHT
    ? `<stop offset="0" stop-color="#e8a868" stop-opacity=".26"/><stop offset=".45" stop-color="#c88a6a" stop-opacity=".07"/><stop offset="1" stop-color="#c88a6a" stop-opacity="0"/>`
    : `<stop offset="0" stop-color="#fff2c8" stop-opacity=".75"/><stop offset=".18" stop-color="#ffe2a0" stop-opacity=".4"/><stop offset=".55" stop-color="#ffd08a" stop-opacity=".16"/><stop offset="1" stop-color="#ffd08a" stop-opacity="0"/>`;
  let s = `<defs id="sbdefs">
    <linearGradient id="sbSky" x1="0" y1="0" x2="0" y2="${WY}" gradientUnits="userSpaceOnUse">${sky}</linearGradient>
    <radialGradient id="sbLight" cx="${NIGHT ? 1280 : LX}" cy="${NIGHT ? WY + 40 : LY}" r="${NIGHT ? 1100 : 2100}" gradientUnits="userSpaceOnUse">${light}</radialGradient>
    <linearGradient id="sbHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HZ}" stop-opacity="0"/><stop offset=".7" stop-color="${HZ}" stop-opacity=".85"/><stop offset="1" stop-color="${HZ}" stop-opacity="0"/></linearGradient>
    <radialGradient id="sbGlow"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".95"/><stop offset=".3" stop-color="${LAMP}" stop-opacity=".42"/><stop offset="1" stop-color="${LAMP}" stop-opacity="0"/></radialGradient>
    <radialGradient id="sbWarm"><stop offset="0" stop-color="#ffbe6a" stop-opacity=".6"/><stop offset=".5" stop-color="#ff9e48" stop-opacity=".2"/><stop offset="1" stop-color="#ff9e48" stop-opacity="0"/></radialGradient>
    <filter id="sbLeafy" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="17" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="sbCloudy" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="3" seed="29" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="36" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2"/></filter>
    <filter id="sbPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="19"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .35  0 0 0 .6 0"/></filter>
    <filter id="sbSoft"><feGaussianBlur stdDeviation="18"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sbSky)"/>`;
  if (NIGHT) {
    s += `<rect width="${W}" height="${H}" fill="url(#sbLight)"/>`;
    for (let i = 0; i < 700; i++) { const x = rs() * W, y = Math.pow(rs(), 1.35) * 430, big = rs() < .05;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${big ? 1.7 : F(.5 + rs() * .7)}" fill="${rs() < .18 ? "#ffe6c4" : "#e6ecff"}" opacity="${F((.25 + rs() * .55) * (1 - y / 480))}"/>`; }
  } else {
    s += `<rect width="${W}" height="${H}" fill="url(#sbLight)"/>`;
    s += `<g class="rays" opacity=".07" filter="url(#sbSoft)">`;
    for (let k = 0; k < 6; k++) { const a = .02 + k * .07, L = 2500;
      s += `<path d="M${LX},${LY} L${F(LX + Math.cos(a - .02) * L)},${F(LY + Math.sin(a - .02) * L)} L${F(LX + Math.cos(a + .02) * L)},${F(LY + Math.sin(a + .02) * L)}Z" fill="#fff"/>`; }
    s += `</g>`;
  }
  const DEFS = s.slice(0, s.indexOf("</defs>") + 7);
  const skyPart = s; s = DEFS;

  /* ---------------- clouds: thin high cirrus streaks and a couple of low stratocumulus banks ---------------- */
  const bank = (x, y, w, cls) => {
    let c = `<g class="${cls}"><g filter="url(#sbCloudy)">`;
    const n = 6 + Math.floor(rs() * 3), lobes = [];
    for (let k = 0; k < n; k++) { const t = k / (n - 1), R = w * (.07 + rs() * .06) * (1 - Math.abs(t - .5) * .8);
      lobes.push([x + (t - .5) * w, y - R * (.2 + rs() * .3), R]); }
    if (NIGHT) {
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx)}" cy="${F(ly)}" rx="${F(R * 1.3)}" ry="${F(R * .5)}" fill="#1c2246"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .2)}" cy="${F(ly + R * .2)}" rx="${F(R * .8)}" ry="${F(R * .25)}" fill="#3a3a5a" opacity=".4"/>`);
    } else {
      c += `<ellipse cx="${x}" cy="${F(y + w * .02)}" rx="${F(w * .55)}" ry="${F(w * .035)}" fill="#cdbfc4"/>`;
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .1)}" cy="${F(ly + R * .22)}" rx="${F(R * 1.35)}" ry="${F(R * .55)}" fill="#dccdd0"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx + R * .05)}" cy="${F(ly)}" rx="${F(R * 1.2)}" ry="${F(R * .5)}" fill="#f6eee6"/>`);
      lobes.forEach(([lx, ly, R]) => c += `<ellipse cx="${F(lx - R * .35)}" cy="${F(ly - R * .15)}" rx="${F(R * .6)}" ry="${F(R * .22)}" fill="#fff2d6"/>`);
    }
    return c + `</g></g>`;
  };
  s += `<g opacity="${NIGHT ? .7 : .9}">` + bank(420, 300, 380, "drift2") + bank(1020, 150, 240, "drift3") + bank(1760, 318, 340, "drift3") + bank(2330, 190, 300, "drift2") + `</g>`;
  if (!NIGHT) {   // a loose V of geese heading south over the square
    s += `<g class="birds" fill="none" stroke="#2a2630" stroke-width="2.2" stroke-linecap="round" opacity=".75">`;
    [[1180, 176, 1], [1146, 192, .85], [1214, 194, .9], [1112, 208, .75], [1248, 210, .8], [1080, 224, .65], [1282, 226, .7]].forEach(([x, y, k]) =>
      s += `<path d="M${F(x - 10 * k)},${F(y - 2)} q${F(5 * k)},${F(-6 * k)} ${F(10 * k)},${F(2)} q${F(5 * k)},${F(-6 * k)} ${F(10 * k)},${F(-2)}"/>`);
    s += `</g>`;
  }
  const cloudPart = s; s = DEFS;

  /* ================= the world =================
     Eye 1.7 m above the courthouse green; metres, x right, y up, z away.
     The far frontage runs straight at z = 52 from x -10 to 24, bends away to the
     left at 11 degrees and to the right at 16; the street is 14.5 m wide.        */
  const EYE = 1.7, FL = 1900;
  const w = world3d({ h: EYE, hy: WY, f: FL, light: NIGHT ? [-.3, .6, -.75] : [-.66, .38, -.55], tone: T, fog: HZ, fogK: .0015,
    shadow: SHADE, rim: RIM, shade: .5, hi: .28, night: NIGHT, lamp: LAMP });
  const sx = (x, z) => 1280 + FL * x / z, sy = (y, z) => WY + FL * (EYE - y) / z;
  const fogC = (c, fog) => T(mix(c, HZ, fog));
  const D2R = Math.PI / 180, YL = -11, YR = 16;
  const uL = [-Math.cos(-YL * D2R), Math.sin(-YL * D2R)], nL = [-Math.sin(-YL * D2R), -Math.cos(-YL * D2R)];
  const uC = [1, 0], nC = [0, -1];
  const uR = [Math.cos(YR * D2R), Math.sin(YR * D2R)], nR = [Math.sin(YR * D2R), -Math.cos(YR * D2R)];
  const BND = [-10, 52], CND = [24, 52];
  const add2 = (p, n, k) => [p[0] + n[0] * k, p[1] + n[1] * k];
  const isect = (p, u, q, v) => { const den = u[0] * v[1] - u[1] * v[0], t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / den; return [p[0] + u[0] * t, p[1] + u[1] * t]; };
  const offLine = dd => { const b = isect(add2(BND, nL, dd), uL, add2(BND, nC, dd), uC), c = isect(add2(CND, nC, dd), uC, add2(CND, nR, dd), uR);
    return [add2(b, uL, 150), b, c, add2(c, uR, 150)]; };
  const SEG = { L: [BND, uL, nL, YL], C: [BND, uC, nC, 0], R: [CND, uR, nR, YR] };
  const pointAt = (sg, a, dd) => { const [o, u, n] = SEG[sg]; return add2(add2(o, u, a), n, dd); };
  const pr = (x, z, y = 0) => w.proj([x, y, z]);
  const ddOf = (x, z) => Math.max(...["L", "C", "R"].map(k => { const [o, , n] = SEG[k]; return (x - o[0]) * n[0] + (z - o[1]) * n[1]; }));

  /* ---------- the ground: straw-coloured green, near sidewalk, street, far sidewalk, cross street ---------- */
  const band = (d0, d1, fill) => { const pts = offLine(d0).concat(offLine(d1).reverse()).map(([x, z]) => pr(x, z)); return `<path d="${pathP(pts)}" fill="${fill}"/>`; };
  const gC = (c, z) => T(mix(c, HZ, w.fogAt(z)));
  const gquad = (a, b, wd, c, op = 1) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, px = -dz / L * wd / 2, pz = dx / L * wd / 2;
    return `<path d="${pathP([pr(a[0] + px, a[1] + pz), pr(b[0] + px, b[1] + pz), pr(b[0] - px, b[1] - pz), pr(a[0] - px, a[1] - pz)])}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ""}/>`; };
  let G = `<rect x="0" y="${WY - 2}" width="${W}" height="${H - WY + 2}" fill="${gC("#938f62", 150)}"/>`;
  G += `<path d="${pathP([pr(15, 47.3), pr(24, 47.3), pr(24 + 3, 900), pr(15 - 3, 900)])}" fill="${gC("#c4bcac", 80)}"/>`;
  G += `<path d="${pathP([pr(16.8, 47.3), pr(22.2, 47.3), pr(22.2, 900), pr(16.8, 900)])}" fill="${gC("#605f64", 80)}"/>`;
  G += `<path d="${pathP([pr(19.45, 47.3), pr(19.55, 47.3), pr(19.55, 900), pr(19.45, 900)])}" fill="${gC("#d8b040", 80)}"/>`;
  G += band(0, 4.5, gC("#cdc6b6", 50));
  G += `<path d="${pathP([pr(15, 52.2), pr(24, 52.2), pr(24, 47.3), pr(15, 47.3)])}" fill="${gC("#605f64", 50)}"/>`;
  G += `<path d="${pathP([pr(15, 47.3), pr(16.8, 47.3), pr(16.8, 52.2), pr(15, 52.2)])}" fill="${gC("#c4bcac", 50)}"/><path d="${pathP([pr(22.2, 47.3), pr(24, 47.3), pr(24, 52.2), pr(22.2, 52.2)])}" fill="${gC("#c4bcac", 50)}"/>`;
  G += band(4.5, 4.75, gC("#dcd6c8", 47));
  { const top = offLine(4.75).map(([x, z]) => pr(x, z, .15)), bot = offLine(4.75).reverse().map(([x, z]) => pr(x, z, 0));
    G += `<path d="${pathP(top.concat(bot))}" fill="${gC("#8e887c", 47)}"/>`; }
  G += band(4.75, 19.25, gC("#5e5f66", 40));
  for (let i = 0; i < 700; i++) { const sg = rl() < .55 ? "C" : rl() < .7 ? "L" : "R", a = sg === "C" ? rl() * 34 : rl() * 90, dd = 4.9 + rl() * 14.2, [x, z] = pointAt(sg, a, dd), p = pr(x, z), k = FL / z;
    if (p[0] < -40 || p[0] > W + 40) continue;
    const big = rl() < .12, rx = (big ? .6 + rl() * 1.4 : .08 + rl() * .3) * k;
    G += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(rx)}" ry="${F(Math.max(.5, rx * EYE / z * 1.4))}" fill="${gC(rl() < .5 ? "#4a4b52" : "#767780", z)}" opacity="${F(.35 + rl() * .4)}"/>`; }
  ["L", "C", "R"].forEach(sg => { const n = sg === "C" ? 12 : 30;
    for (let i = 0; i < n; i++) { const a = 1.2 + i * 3.0; if (sg === "C" && a > 23.5 && a < 35) continue;
      G += gquad(pointAt(sg, a, 4.85), pointAt(sg, a - 2.6, 9.6), .12, gC("#e8e6dc", 45), .85);
      G += gquad(pointAt(sg, a + .8, 14.4), pointAt(sg, a - 1.8, 19.1), .12, gC("#e8e6dc", 35), .85); }
    [11.95, 12.2].forEach(dd => { for (let a = 0; a < (sg === "C" ? 34 : 150); a += 2) G += gquad(pointAt(sg, a, dd), pointAt(sg, a + 2.02, dd), .1, gC("#e0b23a", 40), .95); }); });
  G += band(19.25, 19.5, gC("#d4cec0", 33));
  G += band(19.5, 22.5, gC("#a8604a", 31));
  for (let dd = 19.9; dd < 22.5; dd += .32) ["L", "C", "R"].forEach(sg => { for (let a = 0; a < (sg === "C" ? 34 : 60); a += 6) G += gquad(pointAt(sg, a, dd), pointAt(sg, a + 6, dd), .025, gC("#7a3e30", 30), .45); });
  G += band(22.5, 45, gC("#8f8c58", 20));
  for (let i = 0; i < 160; i++) { const z = 13 + rl() * 17, x = (rl() - .5) * 1.5 * z; if (ddOf(x, z) < 23.5) continue; const p = pr(x, z), k = FL / z, rx = (1 + rl() * 2.5) * k;
    G += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(rx)}" ry="${F(rx * EYE / z * 1.6)}" fill="${gC(rl() < .5 ? "#76743e" : "#a8a468", z)}" opacity=".35"/>`; }
  ["L", "C", "R"].forEach(sg => { for (let a = .75; a < (sg === "C" ? 34 : 80); a += 1.5) { if (sg === "C" && a > 25 && a < 34) continue; G += gquad(pointAt(sg, a, .1), pointAt(sg, a, 4.45), .03, gC("#9a9488", 50), .7); } });
  // the last bronze and brown leaves along the gutters, sidewalk and green
  const LEAF = ["#8a5a24", "#a8742e", "#6e4a22", "#c8923a", "#7a5a30", "#5e4426"];
  for (let i = 0; i < 900; i++) { const sg = rl() < .5 ? "C" : rl() < .6 ? "L" : "R", a = sg === "C" ? rl() * 34 : rl() * 70;
    const q = rl(), dd = q < .45 ? 4.8 + Math.pow(rl(), 2) * 1.6 : q < .7 ? rl() * 4.4 : q < .8 ? 17.5 + rl() * 1.7 : 19.6 + rl() * 3;
    const [x, z] = pointAt(sg, a, dd), p = pr(x, z), k = FL / z; if (p[0] < -10 || p[0] > W + 10) continue;
    const rx = (.06 + rl() * .06) * k; G += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(Math.max(.6, rx))}" ry="${F(Math.max(.4, rx * .35))}" fill="${gC(LEAF[Math.floor(rl() * LEAF.length)], z)}" opacity=".85"/>`; }
  for (let i = 0; i < 2600; i++) { const z = 12.5 + Math.pow(rl(), 1.3) * 18, x = (rl() - .5) * 1.5 * z, p = pr(x, z), k = FL / z;
    if (p[0] < -10 || p[0] > W + 10 || ddOf(x, z) < 22.7) continue;
    if (rl() < .06) { const rx = (.035 + rl() * .035) * k; G += `<ellipse cx="${F(p[0])}" cy="${F(p[1])}" rx="${F(rx)}" ry="${F(rx * .4)}" fill="${gC(LEAF[Math.floor(rl() * LEAF.length)], z)}" transform="rotate(${F((rl() - .5) * 50)} ${F(p[0])} ${F(p[1])})"/>`; continue; }
    const L = (.05 + rl() * .07) * k, bend = (rl() - .5) * L * .7;
    G += `<path d="M${F(p[0])},${F(p[1])} q${F(bend * .3)},${F(-L * .5)} ${F(bend)},${F(-L)}" stroke="${gC(rl() < .5 ? "#7a7a3c" : rl() < .5 ? "#a8a458" : "#c4b872", z)}" stroke-width="${F(Math.max(.8, L * .1))}" fill="none" stroke-linecap="round"/>`; }

  /* ---------- painterly pieces drawn as sprites ---------- */
  const GRN = ["#0e2a1c", "#16402a", "#1f5636", "#2b6c44", "#3c8456", "#56a06c"];
  const xcols = ["#d8342a", "#f2c23a", "#3a8ad8", "#f08a2a", "#e8e0d0", "#58b868"];
  /* a spruce in a tub: tiered jagged boughs lit from the left, string lights (glowing at night) */
  const tubFir = (px, py, hp, fog, lights, rr) => {
    const C = c => fogC(c, fog); let g = "";
    g += `<ellipse cx="${F(px + hp * .1)}" cy="${F(py)}" rx="${F(hp * .3)}" ry="${F(Math.max(1, hp * .022))}" fill="#000" opacity=".25"/>`;
    const tubH = hp * .16, tw = hp * .17;
    g += `<path d="M${F(px - tw)},${F(py - tubH)} L${F(px + tw)},${F(py - tubH)} L${F(px + tw * .86)},${F(py)} L${F(px - tw * .86)},${F(py)}Z" fill="${C("#8a3a26")}"/>`;
    g += `<path d="M${F(px - tw)},${F(py - tubH)} L${F(px - tw * .3)},${F(py - tubH)} L${F(px - tw * .28)},${F(py)} L${F(px - tw * .86)},${F(py)}Z" fill="${C("#b4583a")}" opacity=".8"/>`;
    g += `<rect x="${F(px - tw)}" y="${F(py - tubH - hp * .015)}" width="${F(tw * 2)}" height="${F(Math.max(1, hp * .03))}" fill="${C("#5a2418")}"/>`;
    const n = hp > 90 ? 6 : 4, top = py - hp, base = py - tubH;
    for (let i = 0; i < n; i++) { const t = (i + 1) / n, y1 = top + (base - top) * t * .98 + hp * .02, y0 = top + (base - top) * (i / n) - (i ? hp * .03 : 0), wd = hp * (.07 + .2 * t);
      const m = 6, pts = [[px, y0]];
      for (let j = 0; j <= m; j++) { const u = j / m; pts.push([px + wd - 2 * wd * u, y1 + (j % 2 ? -hp * .03 : hp * .015) * (j && j < m ? 1 : .2) + (rr() - .5) * hp * .01]); }
      g += `<path d="${pathP(pts)}" fill="${C(GRN[1])}"/>`;
      g += `<path d="${pathP([[px, y0], [px - wd * .05, y1 - hp * .01], ...pts.slice(Math.ceil(m / 2) + 1)])}" fill="${C(GRN[3])}" opacity=".0"/>`;
      g += `<path d="${pathP([[px, y0], ...pts.slice(1, Math.ceil(m / 2) + 1).reverse().map(p => [p[0] - wd * .0, p[1]]).reverse()])}" fill="${C(GRN[2])}" opacity=".0"/>`;
      g += `<path d="${pathP([[px, y0 + hp * .004], [px - wd * .86, y1 - hp * .02], [px - wd * .3, y1 - hp * .05]])}" fill="${C(GRN[4])}"/>`;
      g += `<path d="${pathP([[px + wd * .1, y0 + hp * .02], [px + wd * .9, y1 - hp * .02], [px + wd * .4, y1 - hp * .05]])}" fill="${C(GRN[0])}" opacity=".75"/>`; }
    if (lights) for (let i = 0; i < 16; i++) { const t = (i + .5) / 16, yy = top + hp * .1 + (base - top - hp * .1) * t, wd = hp * (.04 + .17 * t) * (.9 * Math.sin(i * 2.3) + .1), bx = px + wd, c = xcols[i % xcols.length];
      g += NIGHT ? `<circle cx="${F(bx)}" cy="${F(yy)}" r="${F(Math.max(2, hp * .06))}" fill="url(#sbGlow)" opacity=".8"/><circle cx="${F(bx)}" cy="${F(yy)}" r="${F(Math.max(.8, hp * .012))}" fill="#fff6d0"/>`
        : `<circle cx="${F(bx)}" cy="${F(yy)}" r="${F(Math.max(.8, hp * .012))}" fill="${C(c)}"/>`; }
    g += `<path d="${pathP([[px, top - hp * .035], [px + hp * .012, top + hp * .005], [px + hp * .04, top + hp * .005], [px + hp * .016, top + hp * .03], [px + hp * .03, top + hp * .06], [px, top + hp * .042], [px - hp * .03, top + hp * .06], [px - hp * .016, top + hp * .03], [px - hp * .04, top + hp * .005], [px - hp * .012, top + hp * .005]])}" fill="${NIGHT ? "#fff2b8" : C("#f2c23a")}"/>`;
    return g; };
  /* wrapped gifts stacked by the door */
  const gifts = (px, py, k, fog) => {
    const C = c => fogC(c, fog); let g = `<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(.75 * k)}" ry="${F(Math.max(.8, .06 * k))}" fill="#000" opacity=".22"/>`;
    [[-.38, 0, .5, .38, "#c8322a", "#f2ead2"], [.1, 0, .46, .5, "#2a6a4a", "#e8c24a"], [-.14, .38, .36, .3, "#2a4a8a", "#f2ead2"], [.4, 0, .3, .26, "#e8e0d0", "#c8322a"]].forEach(([dx, dy, bw, bh, c1, c2]) => {
      const x0 = px + (dx - bw / 2) * k, y1 = py - dy * k, y0 = y1 - bh * k, bww = bw * k;
      g += `<rect x="${F(x0)}" y="${F(y0)}" width="${F(bww)}" height="${F(bh * k)}" fill="${C(c1)}"/><rect x="${F(x0 + bww * .62)}" y="${F(y0)}" width="${F(bww * .38)}" height="${F(bh * k)}" fill="${C(mix(c1, "#000000", .3))}" opacity=".55"/>`;
      g += `<rect x="${F(x0 + bww * .42)}" y="${F(y0)}" width="${F(Math.max(1, bww * .14))}" height="${F(bh * k)}" fill="${C(c2)}"/><rect x="${F(x0)}" y="${F(y0 + bh * k * .42)}" width="${F(bww)}" height="${F(Math.max(1, bh * k * .12))}" fill="${C(c2)}"/>`;
      g += `<ellipse cx="${F(x0 + bww * .38)}" cy="${F(y0 - bh * k * .06)}" rx="${F(bww * .13)}" ry="${F(bh * k * .09)}" fill="${C(c2)}"/><ellipse cx="${F(x0 + bww * .62)}" cy="${F(y0 - bh * k * .06)}" rx="${F(bww * .13)}" ry="${F(bh * k * .09)}" fill="${C(c2)}"/>`; });
    return g; };
  /* "Shop Small": a chalkboard A-frame with a painted heart */
  const aframe = (px, py, k, fog) => {
    const C = c => fogC(c, fog), hw = .34 * k, hh = .95 * k; let g = `<ellipse cx="${F(px + .1 * k)}" cy="${F(py)}" rx="${F(.45 * k)}" ry="${F(Math.max(.8, .05 * k))}" fill="#000" opacity=".22"/>`;
    g += `<path d="M${F(px - hw - .06 * k)},${F(py)} L${F(px - hw * .62)},${F(py - hh)} L${F(px + hw * .62)},${F(py - hh)} L${F(px + hw + .06 * k)},${F(py)}Z" fill="${C("#7a5a3a")}"/>`;
    g += `<path d="M${F(px - hw * .86)},${F(py - hh * .18)} L${F(px - hw * .52)},${F(py - hh * .94)} L${F(px + hw * .52)},${F(py - hh * .94)} L${F(px + hw * .86)},${F(py - hh * .18)}Z" fill="${NIGHT ? C("#2a3238") : "#2e3a3c"}"/>`;
    const ch = NIGHT ? C("#d8d4c8") : "#f0ece0";
    [.26, .42, .58].forEach((t, i) => g += `<rect x="${F(px - hw * (.5 - i * .04))}" y="${F(py - hh * (.88 - t * .74))}" width="${F(hw * (1 - i * .08))}" height="${F(Math.max(1, hh * .05))}" fill="${ch}" opacity=".85"/>`);
    g += `<path d="M${F(px)},${F(py - hh * .33)} q${F(-hw * .36)},${F(-hh * .1)} ${F(-hw * .24)},${F(-hh * .2)} q${F(hw * .12)},${F(-hh * .06)} ${F(hw * .24)},${F(hh * .04)} q${F(hw * .12)},${F(-hh * .1)} ${F(hw * .24)},${F(-hh * .04)} q${F(hw * .12)},${F(hh * .1)} ${F(-hw * .24)},${F(hh * .2)}Z" fill="${C("#d8342a")}"/>`;
    return g; };

  /* ---------- trees: bare maples and oaks with a few bronze leaves; the town's bare crowns behind ---------- */
  const BARE = ["#3a3038", "#4e4048", "#665660", "#82707a", "#9c8892"];
  const BRONZE = ["#4a2e14", "#6a4420", "#8a5a2a", "#a87434", "#c48e44", "#dcaa5a"];
  const PINE = ["#10261c", "#183a2a", "#22503a", "#2e6648", "#417e5a", "#5a9a74"];
  const bareTree = (x, y, hp, fog, rr, leaves) => {
    const Tf = c => T(mix(c, HZ, fog)); let g = "";
    const tb = Math.max(1.4, hp * .028);
    g += `<ellipse cx="${F(x + hp * .3)}" cy="${F(y + 1)}" rx="${F(hp * .34)}" ry="${F(Math.max(1, hp * .028))}" fill="#000" opacity=".22"/>`;
    const ty = y - hp * .3;
    g += `<path d="M${F(x - tb)},${F(y)} L${F(x - tb * .55)},${F(ty)} L${F(x + tb * .55)},${F(ty)} L${F(x + tb)},${F(y)}Z" fill="${Tf("#5a4a44")}"/>`;
    g += `<path d="M${F(x - tb * .1)},${F(y)} L${F(x - tb * .1)},${F(ty)} L${F(x - tb * .55)},${F(ty)} L${F(x - tb)},${F(y)}Z" fill="${Tf("#8a7468")}" opacity=".8"/>`;
    g += `<path d="M${F(x + tb * .4)},${F(y)} L${F(x + tb * .35)},${F(ty)} L${F(x + tb * .55)},${F(ty)} L${F(x + tb)},${F(y)}Z" fill="${Tf("#2a2226")}" opacity=".7"/>`;
    let strokes = 0; const maxS = hp > 150 ? 900 : hp > 70 ? 380 : 160, tips = [];
    const br = (bx, by, ang, len, wd, depth) => {
      if (strokes > maxS) return; strokes++;
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len, mx = (bx + ex) / 2 + (rr() - .5) * len * .18, my = (by + ey) / 2 + (rr() - .5) * len * .1;
      const lit = Math.cos(ang) < 0 ? BARE[3] : BARE[1];
      g += `<path d="M${F(bx)},${F(by)} Q${F(mx)},${F(my)} ${F(ex)},${F(ey)}" stroke="${Tf(depth < 2 ? (Math.cos(ang) < 0 ? BARE[2] : BARE[0]) : lit)}" stroke-width="${F(Math.max(.7, wd))}" fill="none" stroke-linecap="round"/>`;
      if (depth >= 4 || len < hp * .03) { tips.push([ex, ey]); return; }
      const nb = depth < 2 ? 3 : 2;
      for (let i = 0; i < nb; i++) br(ex, ey, ang + (i - (nb - 1) / 2) * (.55 + rr() * .3) + (rr() - .5) * .2, len * (.62 + rr() * .16), wd * .62, depth + 1);
    };
    const nm = 3 + Math.floor(rr() * 2);
    for (let i = 0; i < nm; i++) br(x + (rr() - .5) * tb * .6, ty + hp * .03, -Math.PI / 2 + (i - (nm - 1) / 2) * (.5 + rr() * .25), hp * (.24 + rr() * .08), tb * .75, 0);
    if (leaves) tips.forEach(([ex, ey], i) => { if (i % 3) return; const R = hp * (.018 + rr() * .018); g += `<path d="${blobP(ex, ey, R, R * .8, 6, rr)}" fill="${Tf(BRONZE[2 + Math.floor(rr() * 4)])}"/>`; });
    return g; };
  const clump = (x, y, sz, fog, RAMP) => { const c = T(mix(RAMP[2 + Math.floor(r() * 3)], HZ, fog)), dk = mix(c, NIGHT ? "#050814" : "#2a2230", .35), lt = T(mix(mix(RAMP[4], RIM, NIGHT ? 0 : .12), HZ, fog));
    let g = `<path d="${blobP(x, y - sz * .45, sz * .5, sz * .48, 8)}" fill="${dk}"/>`;
    if (sz > 40) for (let i = 0; i < 3; i++) g += `<path d="${blobP(x + (i - 1) * sz * .26, y - sz * (.55 + r() * .15), sz * .26, sz * .24, 8)}" fill="${dk}"/>`;
    const m = Math.max(3, Math.min(40, Math.round(sz / 1.7)));
    for (let i = 0; i < m; i++) { const a = r() * Math.PI * 2, q = Math.sqrt(r()), px = x + Math.cos(a) * q * sz * .4, py = y - sz * .5 + Math.sin(a) * q * sz * .38;
      const side = (px - x) * -1 + (y - sz * .5 - py) * .6, R = sz * (.1 + r() * .09);
      g += `<path d="${blobP(px, py, R, R * .85, 6)}" fill="${side > sz * .1 ? lt : side > -sz * .1 ? c : mix(c, dk, .5)}" opacity=".92"/>`; }
    return g; };
  const pickRamp = q => q < .5 ? BARE : q < .78 ? BRONZE : PINE;
  const capY = px => 250 - 150 * sm((px - 860) / 160) * sm((1540 - px) / 160);
  const room = (x, z) => (sy(0, z) - capY(sx(x, z))) * z / FL;
  for (let i = 0; i < 900; i++) { const z = 74 + Math.pow(r(), .85) * 230, x = (r() - .5) * 2.6 * z, u = sx(x, z); if (u < -80 || u > W + 80) continue;
    if (Math.sin(x / 23 + z / 41) + Math.sin(x / 9.7 - z / 17) * .6 < -.3) continue;
    const h = Math.min(11 + r() * 10, room(x, z)); if (h < 8) continue;
    const RAMP = pickRamp(r());
    w.sprite({ x, z, y: 0, tag: "far", fn: (px, py, k, fog) => { const hp = h * k; return hp > 80 ? `<g filter="url(#sbLeafy)">${clump(px, py, hp, fog * .9, RAMP)}${clump(px - hp * .18, py, hp * .8, fog * .9, RAMP)}</g>` : `<g filter="url(#sbLeafy)">${clump(px, py, hp, fog * .9, RAMP)}</g>`; } }); }
  const far = ob => { ob.tag = "far"; return ob; };
  // a white church steeple behind the right of the row
  { const X = 34, Z = 150, Wc = "#f0ece2";
    far(w.box({ x: X - 7, z: Z + 8, w: 12, d: 24, h: 12, c: "#d8d2c4" }));
    far(w.box({ x: X, z: Z, w: 5.2, d: 5.2, h: 16, c: Wc }));
    far(w.box({ x: X, z: Z, y: 16, w: 5.6, d: 5.6, h: .5, c: "#e4e0d6" }));
    far(w.box({ x: X, z: Z, y: 16.5, w: 4.0, d: 4.0, h: 4.3, c: Wc, dec: (faces, P) => { faces[0].dec = [{ P: [P([-1.1, .6, -2.03]), P([1.1, .6, -2.03]), P([1.1, 3.4, -2.03]), P([-1.1, 3.4, -2.03])], c: "#2a2e36" }]; } }));
    far(w.box({ x: X, z: Z, y: 20.8, w: 4.4, d: 4.4, h: .4, c: "#e4e0d6" }));
    far(w.cyl({ x: X, z: Z, y: 21.2, r0: 2.0, r1: 0, h: 9.6, n: 8, rot: Math.PI / 8, c: "#ece8de" })); }
  { const hr = rng(seed + 61);
    [[30.5, 82], [31.5, 100], [30, 118], [32, 138], [12, 88]].forEach(([x, z], i) => far(w.house({ ...w.randomHouse(hr, { x, z, yaw: x > 20 ? -90 : 90, rng: hr, kind: "village" }) })));
    [[27, 76], [27.5, 94], [26.5, 112], [27, 130]].forEach(([x, z]) => { const RAMP = pickRamp(r()), h = Math.min(10 + r() * 4, room(x, z));
      w.sprite({ x, z, y: 0, tag: "far", fn: (px, py, k, fog) => `<g filter="url(#sbLeafy)">${clump(px, py, h * k, fog, RAMP)}</g>` }); }); }

  /* ---------- the buildings ---------- */
  const glassD = "#34424e";
  const circ = (cx, cy, R, n = 18) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
  const star8 = (cx, cy, R0, R1) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2 - Math.PI / 2, R = i % 2 ? R1 : R0; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
  const TOY = ["#d8342a", "#f2c23a", "#3a8ad8", "#58b868", "#f08a2a", "#9a5ad8", "#f8b8d0"];
  /* window displays: drawn on the glass, lit from inside at night */
  const goods = (kind, a, b, y0, y1, Q, Pl, Ln) => {
    const Gc = c => NIGHT ? mix(c, "#ffe0b0", .12) : mix(c, glassD, .28), gl = NIGHT;
    if (kind === "toys") {
      [1.12, 1.82, 2.5].forEach(ys => {
        for (let x = a + .07; x < b - .3; x += .3 + rb() * .1) { const c = TOY[Math.floor(rb() * TOY.length)], bh = .2 + rb() * .22, bw = .2 + rb() * .1;
          Q(x, ys + .02, x + bw, ys + bh, Gc(c), { glow: gl, off: .045 });
          if (rb() < .5) Pl(circ(x + bw / 2, ys + bh + .1, .09, 10), Gc(TOY[Math.floor(rb() * TOY.length)]), { glow: gl, off: .046 });
          Q(x + .02, ys + .06, x + .05, ys + bh - .03, "#ffffff", { glow: true, op: .35, off: .047 }); }
        Ln([[a, ys], [b, ys]], NIGHT ? "#c8885a" : "#5a3e30", .05, { off: .05, glow: NIGHT }); });
      // a toy train along the sill
      for (let x = a + .2, i = 0; x < b - .6 && i < 4; x += .5, i++) { Q(x, .66, x + .42, .84, Gc(i ? TOY[i] : "#2a2a30"), { glow: gl, off: .05 }); Pl(circ(x + .1, .66, .06, 8), "#2a2a30", { off: .052 }); Pl(circ(x + .32, .66, .06, 8), "#2a2a30", { off: .052 }); }
    } else if (kind === "books") {
      [1.12, 1.78, 2.44].forEach(ys => { for (let x = a + .05; x < b - .1;) { const bw = .04 + rb() * .05, bh = .3 + rb() * .16;
        Q(x, ys + .01, x + bw, ys + bh, Gc(["#7a2a22", "#2a4a6a", "#c8a050", "#3a5a3a", "#e8dcc0", "#5a3a5a", "#a8482a"][Math.floor(rb() * 7)]), { glow: gl, off: .045 }); x += bw + .01 + (rb() < .08 ? .2 : 0); }
        Ln([[a, ys], [b, ys]], NIGHT ? "#b88a5a" : "#4a3a2e", .04, { off: .05, glow: NIGHT }); });
      Pl([[a + .2, .64], [a + .9, .64], [a + .9, .82], [a + .2, .82]], Gc("#c8322a"), { glow: gl, off: .05 });
    } else if (kind === "hardware") {
      [1.3, 2.15].forEach(ys => { for (let x = a + .08; x < b - .2; x += .22 + rb() * .06) { const c = ["#a8aab0", "#c83a2a", "#3a6a4a", "#d8b040", "#6a7a8a"][Math.floor(rb() * 5)];
        Q(x, ys + .01, x + .15, ys + .2 + rb() * .1, Gc(c), { glow: gl, off: .045 }); }
        Ln([[a, ys], [b, ys]], NIGHT ? "#a8784a" : "#4a3a2e", .04, { off: .05, glow: NIGHT }); });
      for (let x = a + .3; x < b - .2; x += .5) Ln([[x, 2.95], [x + (rb() - .5) * .1, 2.45]], Gc("#6a5a4a"), .03, { off: .05, glow: gl });
    } else if (kind === "cafe") {
      Q(a, .62, b, 1.35, Gc("#5a3a2a"), { glow: gl, off: .045 });
      for (let x = a + .4; x < b - .2; x += .8) { Ln([[x, y1], [x, 2.55]], Gc("#2a2420"), .02, { off: .05, glow: gl }); Pl(circ(x, 2.48, .1, 10), NIGHT ? "#fff0c0" : "#e8d8a8", { glow: true, off: .052 }); }
      for (let x = a + .25; x < b - .2; x += .3) Q(x, 1.35, x + .12, 1.48, Gc("#f2ece0"), { glow: gl, off: .05 });
    } else {   // a bakery / gift shop: loaves and tins on shelves
      [1.4].forEach(ys => { for (let x = a + .1; x < b - .3; x += .34 + rb() * .1) Q(x, ys, x + .26, ys + .22 + rb() * .1, Gc(["#d8c8a8", "#8a3a2a", "#c8322a", "#c8a050", "#3a6a4a"][Math.floor(rb() * 5)]), { glow: gl, off: .045 });
        Ln([[a, ys], [b, ys]], NIGHT ? "#a8784a" : "#4a3a2e", .04, { off: .05, glow: NIGHT }); });
      Pl(circ(a + .5, .86, .22, 14), Gc("#c8923a"), { glow: gl, off: .05 });
    }
  };
  const ROWS = (h, sf) => h >= 10 ? [[sf + .85, sf + 2.5], [sf + 3.2, sf + 4.55]] : [[sf + .8, sf + 2.45]];
  /* a wreath with a red bow, drawn on a facade: ring of pine, berries, bow */
  const wreath = (Pl, cx, cy, R, inner, off) => {
    Pl(circ(cx, cy, R, 22), "#1f4a2e", { off });
    Pl(circ(cx, cy, R * .62, 22), inner, { off: off + .002 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .2; Pl(circ(cx + Math.cos(a) * R * .82, cy + Math.sin(a) * R * .82, R * .13, 6), i % 3 ? "#3c7a4a" : "#c8321e", { off: off + .004 }); }
    Pl([[cx, cy - R * .8], [cx - R * .42, cy - R * 1.1], [cx - R * .36, cy - R * .62]], "#c8321e", { off: off + .006 });
    Pl([[cx, cy - R * .8], [cx + R * .42, cy - R * 1.1], [cx + R * .36, cy - R * .62]], "#c8321e", { off: off + .006 });
    Pl(circ(cx, cy - R * .82, R * .13, 8), "#8a1e14", { off: off + .008 }); };
  const glows = [];          // night: light spill on the sidewalk in front of each storefront
  const facade = o => {
    const d = o.d || 16, hw = o.w / 2, fz = -d / 2, sf = o.sf || 4.2, yaw = o.yaw || 0, h = o.h;
    const ctr = w.frame({ x: o.x, z: o.z, yaw }).P([0, 0, d / 2]);
    const BP = w.frame({ x: ctr[0], z: ctr[2], yaw }).P;
    const trim = o.trim || "#efe6d2", sfC = o.sfC || "#2c3430", stone = o.stone || "#ddd2ba", mortar = mix(o.wall, "#000000", .3);
    const dx = o.door ?? (rb() - .5) * (o.w - 3.2);
    const interior = NIGHT ? (o.inC || "#f6c47a") : glassD;
    w.box({ x: ctr[0], z: ctr[2], yaw, w: o.w, d, h, c: o.wall, dec: (faces, P) => {
      const D = [];
      const at = (x, y, off) => P([x, y, fz - off]);
      const Q = (x0, y0, x1, y1, c, e = {}) => { const of = e.off ?? .03; D.push({ P: [at(x0, y0, of), at(x1, y0, of), at(x1, y1, of), at(x0, y1, of)], c, glow: e.glow, op: e.op }); };
      const Pl = (pts, c, e = {}) => { const of = e.off ?? .035; D.push({ P: pts.map(([x, y]) => at(x, y, of)), c, glow: e.glow, op: e.op }); };
      const Ln = (pts, c, wd, e = {}) => { const of = e.off ?? .04; D.push({ P: pts.map(([x, y]) => at(x, y, of)), c, ln: wd, min: e.min ?? .4, op: e.op, glow: e.glow }); };
      for (let i = 0; i < 12; i++) { const x = -hw + rb() * o.w, y = sf + rb() * (h - sf), ww = .5 + rb() * 1.6; Q(x, y, Math.min(hw, x + ww), Math.min(h, y + .3 + rb() * 1.1), rb() < .5 ? mix(o.wall, "#000000", .1) : mix(o.wall, "#ffffff", .08), { op: .55, off: .01 }); }
      if (o.stoneCourse) for (let y = sf + .6; y < h - .75; y += .6) Ln([[-hw, y], [hw, y]], mortar, .025, { op: .35, off: .015 });
      else { for (let y = sf + .3; y < h - .75; y += .3) Ln([[-hw, y], [hw, y]], mortar, .018, { op: .28, off: .015, min: .3 });
        const nb = Math.round(o.w * (h - sf) * (o.paint ? 1.2 : 2.6));
        for (let i = 0; i < nb; i++) { const row = Math.floor(rb() * (h - .75 - sf) / .3), y = sf + row * .3, x = -hw + rb() * (o.w - .45) + (row % 2) * .1;
          Q(x, y + .02, x + .38, y + .28, rb() < .5 ? mix(o.wall, "#000000", .14) : mix(o.wall, "#ffffff", .12), { op: o.paint ? .3 : .55, off: .012 }); } }
      if (o.pil) [-hw, hw - .45].forEach(x => { Q(x, sf, x + .45, h - .72, mix(o.wall, "#ffffff", .12), { off: .025 }); Q(x + (x < 0 ? .3 : 0), sf, x + (x < 0 ? .45 : .15), h - .72, mix(o.wall, "#000000", .12), { off: .027 }); });
      Q(-hw, h - 1.25, hw, h - .72, o.frieze || mix(o.wall, trim, .3), { off: .02 });
      Ln([[-hw, h - 1.25], [hw, h - 1.25]], trim, .07, { off: .025 });
      // upper windows (some with a wreath, some with a candle)
      const rows = o.rows || ROWS(h, sf), n = o.upN || Math.max(2, Math.round(o.w / 2.1));
      rows.forEach(([y0, y1], ri) => { for (let k = 0; k < n; k++) {
        const u = -hw + (k + .5) * o.w / n, ww = Math.min(1.05, o.w / n * .52), rr = ww / 2, litW = NIGHT && rb() < .58;
        const gl = litW ? (rb() < .5 ? "#ffc868" : "#ffd890") : glassD, arch = o.arch;
        Q(u - rr - .2, y0 - .22, u + rr + .2, y0 - .07, stone, { off: .05 });
        if (arch) {
          const arc = (R, yc, m = 9) => Array.from({ length: m }, (_, i) => { const a = Math.PI * i / (m - 1); return [u + Math.cos(a) * R, yc + Math.sin(a) * R]; });
          Pl([[u + rr + .16, y0 - .06], ...arc(rr + .16, y1), [u - rr - .16, y0 - .06]], o.hood || stone, { off: .035 });
          Pl([[u + rr, y0], ...arc(rr, y1), [u - rr, y0]], gl, { glow: litW, off: .045 });
          Q(u - .09, y1 + rr - .04, u + .09, y1 + rr + .2, mix(o.hood || stone, "#ffffff", .2), { off: .05 });
        } else {
          Q(u - rr - .1, y0 - .06, u + rr + .1, y1 + .06, trim, { off: .035 });
          Q(u - rr, y0, u + rr, y1, gl, { glow: litW, off: .045 });
          Q(u - rr - .2, y1 + .08, u + rr + .2, y1 + .36, o.hood || stone, { off: .05 });
          Q(u - .1, y1 + .06, u + .1, y1 + .42, mix(o.hood || stone, "#ffffff", .25), { off: .055 });
        }
        if (!litW) Q(u - rr, (y0 + y1) / 2, u, y1, NIGHT ? "#4a5a78" : "#a8bccc", { op: .3, off: .06 });
        else if (rb() < .6) Q(u - rr, y1 - .3 - rb() * .4, u + rr, y1, rb() < .5 ? "#e8a050" : "#d88a68", { glow: true, off: .06 });
        Ln([[u - rr, (y0 + y1) / 2], [u + rr, (y0 + y1) / 2]], trim, .05, { off: .065 });
        Ln([[u, y0], [u, y1]], trim, .035, { off: .065 });
        if (o.xmas !== false && ri === 0 && (k + (o.w | 0)) % 2 === 0) wreath(Pl, u, (y0 + y1) / 2 + .15, Math.min(.34, rr * .85), litW ? gl : glassD, .075);
        if (o.winFx) o.winFx(u, y0, y1, rr, ri, k, Q, Pl, Ln, litW);
      } });
      // the storefront: cast-iron frame, display windows, recessed door, transom, sign band
      const wx0 = -hw + .55, wx1 = hw - .55;
      Q(-hw + .3, 0, hw - .3, sf - .05, sfC, { off: .02 });
      [[wx0, dx - .8], [dx + .8, wx1]].forEach(([a, b]) => { if (b - a < .3) return;
        Q(a, .62, b, 3.0, interior, { glow: NIGHT, off: .04 });
        goods(o.goods, a, b, .62, 3.0, Q, Pl, Ln);
        if (!NIGHT) { Pl([[a + .25, .62], [Math.min(b, a + .75), .62], [Math.min(b, a + 1.55), 3.0], [Math.min(b, a + 1.05), 3.0]], "#ffffff", { op: .1, off: .08 });
          Pl([[Math.min(b, a + 1.8), .62], [Math.min(b, a + 1.95), .62], [Math.min(b, a + 2.75), 3.0], [Math.min(b, a + 2.6), 3.0]], "#ffffff", { op: .08, off: .08 }); }
        for (let x = a + 1.5; x < b - .4; x += 1.5) Ln([[x, .62], [x, 3.0]], sfC, .07, { off: .085 });
        Ln([[a, .62], [b, .62], [b, 3.0], [a, 3.0], [a, .62]], sfC, .08, { off: .086 }); });
      Q(-hw + .4, .05, hw - .4, .58, mix(sfC, "#000000", .15), { off: .03 });
      for (let x = -hw + .5; x < hw - .9; x += .9) if (Math.abs(x + .4 - dx) > 1) Ln([[x + .1, .15], [x + .8, .15], [x + .8, .48], [x + .1, .48], [x + .1, .15]], mix(sfC, "#ffffff", .22), .025, { off: .035, op: .7 });
      Q(dx - .72, 0, dx + .72, 2.85, "#16120f", { off: .035 });
      Q(dx - .5, 0, dx + .5, 2.5, o.doorC || "#5a3424", { off: .045 });
      Q(dx - .36, 1.05, dx + .36, 2.32, interior, { off: .05, glow: NIGHT });
      Q(dx - .36, .25, dx + .36, .85, mix(o.doorC || "#5a3424", "#000000", .2), { off: .05 });
      if (o.xmas !== false) wreath(Pl, dx, 1.72, .27, interior, .07);
      Q(wx0, 3.08, wx1, 3.62, NIGHT ? interior : "#3e4e5c", { glow: NIGHT, off: .04 });
      for (let x = wx0 + .5; x < wx1 - .1; x += .5) Ln([[x, 3.08], [x, 3.62]], sfC, .04, { off: .05 });
      Q(-hw + .3, 3.72, hw - .3, sf - .1, o.sign || sfC, { off: .04 });
      if (o.letters !== false) { let x = -hw + .9 + rb() * .3; const xe = hw - .9;
        while (x < xe) { const lw = .1 + rb() * .2; if (x + lw > xe) break; const tall = rb() < .25 ? .05 : 0; Q(x, 3.86 - tall, x + lw, sf - .24 + tall, o.letC || "#e8c870", { off: .05 }); x += lw + .07 + (rb() < .18 ? .28 : 0); } }
      Ln([[-hw + .25, sf - .02], [hw - .25, sf - .02]], trim, .14, { off: .06 });
      Ln([[-hw + .25, 3.68], [hw - .25, 3.68]], trim, .06, { off: .06 });
      // a pine garland swagged over the sign band, with berries and (at night) twinkle lights
      if (o.xmas !== false) { const gx0 = -hw + .3, gx1 = hw - .3, sw = Math.max(1, Math.round((gx1 - gx0) / 2.6));
        for (let q = 0; q < sw; q++) { const xa = gx0 + (gx1 - gx0) * q / sw, xb = gx0 + (gx1 - gx0) * (q + 1) / sw, pts = [];
          for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([xa + (xb - xa) * t, sf + .02 - .42 * Math.sin(t * Math.PI)]); }
          Ln(pts, "#1c4a2a", .2, { off: .09, min: 1.2 }); Ln(pts.map(([x, y]) => [x, y + .03]), "#3c7a4a", .1, { off: .092, min: .8 });
          pts.forEach(([x, y], i) => { if (i % 2) Pl(circ(x, y - .02, .045, 6), i % 4 === 1 ? "#c8321e" : (NIGHT ? "#fff0b0" : "#f2c23a"), { off: .095, glow: NIGHT }); }); } }
      if (o.awn && !NIGHT) Q(-hw + .35, sf - 2.1, hw - .35, sf - .05, "#0c1020", { op: .24, off: .09 });
      if (o.extra) o.extra(Q, Pl, Ln, hw, h, sf);
      faces[0].dec = D;
      if (o.side) faces[3].dec = o.side(P, hw, d, h);
    } });
    // cornice on brackets
    { const cc = BP([0, 0, fz - .28]), corn = o.corn || trim;
      w.box({ x: cc[0], z: cc[2], y: h - .72, yaw, w: o.w + .16, d: .56, h: .72, c: corn, dec: (faces, P) => {
        const D = [], at = (x, y) => P([x, y, -.28 - .03]);
        for (let x = -hw + .2; x < hw; x += .62) D.push({ P: [at(x - .07, .02), at(x + .07, .02), at(x + .07, .42), at(x - .07, .42)], c: mix(corn, "#000000", .32) });
        D.push({ P: [at(-hw - .08, .5), at(hw + .08, .5)], c: mix(corn, "#000000", .25), ln: .04, min: .4 });
        faces[0].dec = D; } }); }
    // awning: a sloped striped canvas with a valance
    if (o.awn) { const aw = hw - .3, ya = sf + .02, yb = sf - .95, out = 1.45, [c1, c2] = o.awn, sw = .32;
      const A = (x, t) => BP([x, ya + (yb - ya) * t, fz - .05 - out * t]), V = (x, y) => BP([x, yb - y, fz - .05 - out]);
      const st = [], vd = [];
      if (c2 !== c1) for (let x = -aw, i = 0; x < aw - .01; x += sw, i++) if (i % 2) { const x1 = Math.min(aw, x + sw);
        st.push({ P: [A(x, 0), A(x1, 0), A(x1, 1), A(x, 1)], c: c2 }); vd.push({ P: [V(x, 0), V(x1, 0), V(x1, .32), V(x, .32)], c: c2 }); }
      w.add([{ P: [A(-aw, 0), A(aw, 0), A(aw, 1), A(-aw, 1)], c: c1, two: true, back: mix(c1, "#000000", .5), dec: st }], { center: BP([0, ya - 1.5, fz + 1]) });
      w.add([{ P: [V(-aw, 0), V(aw, 0), V(aw, .32), V(-aw, .32)], c: c1, dec: vd }], { center: BP([0, yb, fz + 1]) });
      if (o.bulbs) for (let x = -aw + .12; x < aw; x += .3) { const p = V(x, .38); w.sprite({ x: p[0], z: p[2], y: p[1], bias: -.2, fn: bulb }); } }
    // a potted fir (some shops) and gifts / a blade sign
    if (o.props !== false) {
      [-1, 1].forEach(sd => { if (rp() < .55) return; const lx = dx + sd * (1.3 + rp() * .5); if (Math.abs(lx) > hw - .6) return;
        const p = BP([lx, 0, fz - .55]), hf = 1.3 + rp() * .7, rr = rng(seed + Math.round(lx * 100));
        w.sprite({ x: p[0], z: p[2], y: 0, fn: (px, py, k, fog) => tubFir(px, py, hf * k, fog, true, rr) }); }); }
    if (NIGHT) glows.push([BP([dx, 0, fz - 1.6]), o.w]);
    return { BP, fz, hw, dx };
  };
  const bulb = (px, py, k) => NIGHT
    ? `<circle cx="${F(px)}" cy="${F(py)}" r="${F(.3 * k)}" fill="url(#sbGlow)" opacity=".9"/><circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(1, .05 * k))}" fill="#fff4cc"/>`
    : `<circle cx="${F(px)}" cy="${F(py)}" r="${F(Math.max(.8, .045 * k))}" fill="${T("#f2ead2")}"/><circle cx="${F(px + .015 * k)}" cy="${F(py - .015 * k)}" r="${F(Math.max(.4, .015 * k))}" fill="#fff"/>`;

  const cap = (z, hW) => 1.7 + (WY - 252) * z / FL;
  const alongL = (s0, s1) => { const m = (s0 + s1) / 2, p = add2(BND, uL, m); return { x: p[0], z: p[1], yaw: YL, w: s1 - s0, zn: BND[1] + uL[1] * s0 }; };
  const alongR = (s0, s1) => { const m = (s0 + s1) / 2, p = add2(CND, uR, m); return { x: p[0], z: p[1], yaw: YR, w: s1 - s0, zn: CND[1] + uR[1] * s0 }; };

  // left: a row of shops bending away
  const LEFT = [
    [0, 8.6, { wall: "#c4a678", trim: "#f2ead8", sfC: "#2a4a5a", sign: "#2a4a5a", awn: ["#2a4a5a", "#e8e0cc"], goods: "toys", arch: true, upN: 3, h: 7.9 }],
    [8.6, 15.4, { wall: "#d4cab2", trim: "#efe8d8", sfC: "#4a2a2a", sign: "#4a2a2a", stoneCourse: true, pil: true, goods: "plain", arch: true, upN: 3, h: 8.4, letC: "#d8c890" }],
    [15.4, 21.4, { wall: "#7a4636", trim: "#e8dcc0", sfC: "#1e2a22", sign: "#1e3a2a", awn: ["#1e3a2a", "#e8e0cc"], goods: "cafe", h: 7.6 }],
    [21.4, 28.6, { wall: "#b8c0a8", trim: "#efe6d2", sfC: "#2a2a30", sign: "#5a2a4a", awn: ["#5a2a4a", "#e8dcc8"], goods: "plain", arch: true, h: 8.6 }],
    [28.6, 34.6, { wall: "#d8c08e", trim: "#f2ead8", sfC: "#8a2a22", sign: "#8a2a22", awn: ["#8a2a22", "#8a2a22"], goods: "books", h: 7.8 }],
    [34.6, 42, { wall: "#9a4a38", trim: "#efe6d2", sfC: "#22302a", sign: "#22302a", awn: ["#c86a2a", "#f2e6cc"], goods: "hardware", arch: true, h: 9.0 }],
    [42, 48.4, { wall: "#b8a888", trim: "#f2ead8", sfC: "#3a2a22", sign: "#6a2a1e", awn: ["#3e5a3a", "#e8e0cc"], goods: "toys", h: 8.2 }],
    [48.4, 56.4, { wall: "#6a5a4a", trim: "#e8dcc0", sfC: "#1e1e24", sign: "#1e1e24", awn: ["#8a1e2a", "#e8dcc8"], goods: "cafe", arch: true, h: 9.4 }],
    [56.4, 63, { wall: "#c8b07a", trim: "#f2ead8", sfC: "#2a3a4a", sign: "#2a3a4a", awn: ["#2a3a4a", "#d8c8a0"], goods: "books", h: 8.6 }],
    [63, 71, { wall: "#a85a40", trim: "#efe6d2", sfC: "#2a2a24", sign: "#4a3a1e", awn: ["#6a4a1e", "#6a4a1e"], goods: "plain", arch: true, h: 9.8 }],
    [71, 79, { wall: "#c4b8a0", trim: "#f2ead8", sfC: "#3a2a22", sign: "#3a2a22", awn: ["#2e4a3a", "#e8e0cc"], goods: "hardware", h: 9 }],
  ];
  LEFT.forEach(([s0, s1, o]) => { const g = alongL(s0, s1); facade({ ...o, ...g, h: Math.min(o.h, cap(g.zn)) }); });
  // centre block: a bakery, the bookshop, a toy shop, a corner cafe
  facade({ x: -7, z: 52, w: 6, h: 9.0, wall: "#c8a05a", trim: "#efe6d0", sfC: "#5a2e22", sign: "#5a2e22", awn: ["#e8dcc0", "#a83a2a"], goods: "plain", arch: true, upN: 3, door: -.6 });
  const CW = 9, CH = 10.6, CREAM = "#eadfc6", GREEN = "#24503a";
  const book = facade({ x: .5, z: 52, w: CW, h: CH, sf: 4.3, wall: CREAM, trim: "#faf4e6", sfC: GREEN, sign: "#1a3a2a", letC: "#e8c458", awn: ["#faf4e6", "#b8322a"],
    goods: "books", arch: true, hood: "#c8b48a", paint: true, upN: 3, door: 0, doorC: "#b8322a", corn: "#faf4e6", frieze: "#d8cfae", bulbs: true, inC: "#ffd8a0",
    extra: (Q, Pl, Ln, hw, h, sf) => {
      [-hw, -1.55, 1.55, hw - .32].forEach(x => { Q(x, sf, x + .32, h - 1.25, "#f4ecd8", { off: .028 }); Q(x - .06, h - 1.55, x + .38, h - 1.25, "#faf4e6", { off: .03 }); });
    } });
  // the bookshop's pediment: a round wreath medallion with a gold star, pine swags, finials
  { const { BP, fz } = book, h = CH, at = (x, y, off = .02) => BP([x, y, fz - off]);
    const pts = [[-3.0, h], [3.0, h], [3.0, h + .55], [2.4, h + .55]];
    for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; pts.push([Math.cos(a) * 2.4, h + .55 + Math.sin(a) * .85]); }
    pts.push([-2.4, h + .55], [-3.0, h + .55]);
    const dec = [];
    const P3 = (p, off) => p.map(([x, y]) => at(x, y, off));
    dec.push({ P: P3([[-3.0, h + .44], [3.0, h + .44], [3.0, h + .56], [-3.0, h + .56]], .03), c: GREEN });
    dec.push({ P: P3(circ(0, h + .8, .66, 26), .03), c: "#faf4e6" });
    dec.push({ P: P3(circ(0, h + .8, .58, 26), .035), c: "#1f4a2e" });
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; dec.push({ P: P3(circ(Math.cos(a) * .46, h + .8 + Math.sin(a) * .46, .09, 6), .04), c: i % 3 ? "#3c7a4a" : "#c8321e" }); }
    dec.push({ P: P3(circ(0, h + .8, .34, 22), .042), c: "#2a5a3a" });
    dec.push({ P: P3(star8(0, h + .8, .3, .13), .046), c: NIGHT ? "#fff2b8" : "#e8c458", glow: NIGHT });
    dec.push({ P: P3([[-2.4, h + .55], [-1.1, h + 1.3]], .03), c: GREEN, ln: .09, min: .5 });
    dec.push({ P: P3([[2.4, h + .55], [1.1, h + 1.3]], .03), c: GREEN, ln: .09, min: .5 });
    w.add([{ P: P3(pts, 0), c: CREAM, dec }], { center: BP([0, h, fz + 2]) });
    [-2.85, 2.85].forEach(x => { const p = BP([x, 0, fz - .2]); w.cyl({ x: p[0], z: p[2], y: h + .62, r0: .16, r1: .1, h: .45, n: 10, c: "#faf4e6", bias: -.6 }); w.cyl({ x: p[0], z: p[2], y: h + 1.07, r0: .14, r1: 0, h: .25, n: 10, c: "#b8322a", bias: -.6 }); });
    // a hung blade sign on an iron bracket beside the door, and a string of bulbs down each pilaster
    { const bx = BP([-3.6, 0, fz - .6]); w.box({ x: bx[0], z: bx[2], y: 3.0, w: .06, d: .7, h: .05, c: "#1a1a1a" });
      const p = BP([-3.6, 0, fz - 1.05]); w.box({ x: p[0], z: p[2], y: 2.35, w: .08, d: .72, h: .6, c: "#b8322a", dec: (fc, P) => { fc[0].dec = [{ P: [P([-.0, .1, -.38]), P([0, .5, -.38])], c: "#e8c458", ln: .06, min: .8 }]; } }); }
    // on the walk: a Shop Small A-frame, gifts, firs by the door
    const on = (lx, ly, lz, fn) => { const p = BP([lx, 0, lz]); w.sprite({ x: p[0], z: p[2], y: ly, bias: -.4, fn }); };
    on(-1.9, 0, fz - 1.4, (px, py, k, fog) => aframe(px, py, k, fog));
    on(2.0, 0, fz - 1.2, (px, py, k, fog) => gifts(px, py, k, fog));
    const rr1 = rng(seed + 301), rr2 = rng(seed + 302);
    on(-3.5, 0, fz - .8, (px, py, k, fog) => tubFir(px, py, 2.1 * k, fog, true, rr1));
    on(3.55, 0, fz - .8, (px, py, k, fog) => tubFir(px, py, 1.8 * k, fog, true, rr2));
  }
  facade({ x: 7.5, z: 52, w: 5, h: 7.7, wall: "#b8886a", trim: "#f2ead8", sfC: "#1e2a44", sign: "#24345a", awn: ["#24345a", "#24345a"], goods: "toys", upN: 2 });
  facade({ x: 12.5, z: 52, w: 5, h: 7.5, wall: "#6a8290", trim: "#efe8d8", sfC: "#efe8d8", sign: "#8a3a2a", awn: ["#c8902a", "#f0e4c8"], goods: "cafe", upN: 2, corn: "#e8e0d0", letC: "#f2e6c8" });
  // right: the corner block across the cross street, then more shops
  const RIGHT = [
    [0, 9, { wall: "#8a4a3a", trim: "#efe6d2", sfC: "#1e3a2a", sign: "#1e3a2a", awn: ["#1e3a2a", "#e8e0cc"], goods: "plain", arch: true, h: 7.6, d: 18 }],
    [9, 17, { wall: "#c49a6a", trim: "#f2ead8", sfC: "#3a2a22", sign: "#6a2a1e", awn: ["#6a2a1e", "#e8dcc8"], goods: "toys", h: 8 }],
    [17, 24, { wall: "#6a4a3a", trim: "#e8dcc0", sfC: "#22302a", sign: "#22302a", awn: ["#2e5a40", "#2e5a40"], goods: "hardware", arch: true, h: 8.4 }],
    [24, 32, { wall: "#d0c0a0", trim: "#f2ead8", sfC: "#2a3a4a", sign: "#2a3a4a", awn: ["#c83a2a", "#f2e6cc"], goods: "books", h: 8.8 }],
    [32, 40, { wall: "#9a4434", trim: "#efe6d2", sfC: "#2a2a30", sign: "#2a2a30", awn: ["#5a2a4a", "#5a2a4a"], goods: "cafe", h: 9 }],
  ];
  RIGHT.forEach(([s0, s1, o]) => { const g = alongR(s0, s1); facade({ ...o, ...g, h: Math.min(o.h, cap(g.zn)) }); });

  /* ---------- street furniture: acorn lamps with wreaths and garland, bare street trees ---------- */
  const lamp = (px, py, k, fog) => {
    const C = c => fogC(c, fog), m = v => v * k; let g = "";
    g += `<ellipse cx="${F(px + m(.35))}" cy="${F(py)}" rx="${F(m(.5))}" ry="${F(Math.max(.8, m(.05)))}" fill="#000" opacity=".25"/>`;
    g += `<path d="M${F(px - m(.17))},${F(py)} L${F(px + m(.17))},${F(py)} L${F(px + m(.11))},${F(py - m(.75))} L${F(px - m(.11))},${F(py - m(.75))}Z" fill="${C("#26382e")}"/>`;
    g += `<rect x="${F(px - m(.055))}" y="${F(py - m(3.7))}" width="${F(m(.11))}" height="${F(m(2.96))}" fill="${C("#22342a")}"/><rect x="${F(px - m(.05))}" y="${F(py - m(3.7))}" width="${F(m(.035))}" height="${F(m(2.96))}" fill="${C("#4a6656")}"/>`;
    // pine garland spiralling up the post, a wreath with a red bow below the lantern
    for (let i = 0; i < 7; i++) { const y = py - m(.95 + i * .36), dir = i % 2 ? 1 : -1;
      g += `<path d="M${F(px - m(.09))},${F(y)} q${F(m(.09) * dir)},${F(-m(.08))} ${F(m(.18))},${F(-m(.1))}" stroke="${C("#1f4a2e")}" stroke-width="${F(Math.max(1, m(.1)))}" fill="none" stroke-linecap="round"/>`; }
    const wr = m(.3), wy = py - m(3.2);
    g += `<circle cx="${F(px)}" cy="${F(wy)}" r="${F(wr)}" fill="${C("#1f4a2e")}"/><circle cx="${F(px)}" cy="${F(wy)}" r="${F(wr * .62)}" fill="${fogC(NIGHT ? "#0a1026" : "#c8d0d8", fog)}" opacity=".0"/>`;
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g += `<circle cx="${F(px + Math.cos(a) * wr * .8)}" cy="${F(wy + Math.sin(a) * wr * .8)}" r="${F(Math.max(.7, wr * .18))}" fill="${C(i % 3 ? "#3c7a4a" : "#c8321e")}"/>`; }
    g += `<path d="M${F(px)},${F(wy + wr * .9)} l${F(-wr * .55)},${F(wr * .5)} l${F(wr * .1)},${F(-wr * .55)}Z M${F(px)},${F(wy + wr * .9)} l${F(wr * .55)},${F(wr * .5)} l${F(-wr * .1)},${F(-wr * .55)}Z" fill="${C("#c8321e")}"/>`;
    g += `<path d="M${F(px - m(.16))},${F(py - m(3.7))} L${F(px + m(.16))},${F(py - m(3.7))} L${F(px + m(.1))},${F(py - m(3.82))} L${F(px - m(.1))},${F(py - m(3.82))}Z" fill="${C("#22342a")}"/>`;
    g += `<ellipse cx="${F(px)}" cy="${F(py - m(4.08))}" rx="${F(m(.19))}" ry="${F(m(.28))}" fill="${NIGHT ? "#fff2c8" : C("#e8e4d6")}"/>`;
    if (!NIGHT) g += `<ellipse cx="${F(px - m(.06))}" cy="${F(py - m(4.14))}" rx="${F(m(.07))}" ry="${F(m(.16))}" fill="#ffffff" opacity=".7"/><ellipse cx="${F(px + m(.08))}" cy="${F(py - m(4.0))}" rx="${F(m(.08))}" ry="${F(m(.2))}" fill="#8a8a90" opacity=".35"/>`;
    g += `<path d="M${F(px - m(.2))},${F(py - m(4.3))} Q${F(px)},${F(py - m(4.52))} ${F(px + m(.2))},${F(py - m(4.3))}Z" fill="${C("#22342a")}"/><rect x="${F(px - m(.02))}" y="${F(py - m(4.68))}" width="${F(m(.04))}" height="${F(m(.22))}" fill="${C("#22342a")}"/>`;
    if (NIGHT) g += `<circle cx="${F(px)}" cy="${F(py - m(4.08))}" r="${F(m(1.5))}" fill="url(#sbGlow)" opacity=".9"/>`;
    return g; };
  const lamps = [];
  const placeLamp = (sg, a) => { const [x, z] = pointAt(sg, a, 3.9); lamps.push([x, z]); w.sprite({ x, z, y: 0, fn: lamp }); };
  [["C", 3.5], ["C", 17.5], ["C", 33.2], ["L", 9], ["L", 25], ["L", 41], ["L", 57], ["L", 73], ["R", 10], ["R", 26]].forEach(([sg, a]) => placeLamp(sg, a));
  const streetTree = (sg, a, hM, leaves) => { const [x, z] = pointAt(sg, a, 3.0), h = Math.min(hM, room(x, z)), rr = rng(seed + Math.round(a * 13) + sg.charCodeAt(0));
    w.box({ x, z, y: 0, w: 1.2, d: 1.2, h: .03, c: "#4a4440", noRefl: true });
    w.sprite({ x, z, y: 0, bias: -.05, fn: (px, py, k, fog) => `<g filter="url(#sbLeafy)">${bareTree(px, py, h * k, fog, rr, leaves)}</g>` }); };
  streetTree("C", .6, 8.2, true); streetTree("C", 22, 8.0, false); streetTree("L", 17.5, 9, true); streetTree("L", 33, 9.5, false); streetTree("L", 50, 10, true); streetTree("R", 3.4, 8, false); streetTree("R", 18, 8.5, true);
  [["C", 15.2], ["L", 29], ["R", 22]].forEach(([sg, a]) => { const [x, z] = pointAt(sg, a, 2.2), yaw = SEG[sg][3];
    w.box({ x, z, yaw, w: 1.8, d: .45, h: .07, y: .45, c: "#7a5a3a" }); w.box({ x, z: z + .2, yaw, w: 1.8, d: .06, h: .45, y: .55, c: "#6a4a30" });
    [-.8, .8].forEach(dx => w.box({ x: x + dx * Math.cos(yaw * D2R), z: z + dx * Math.sin(yaw * D2R), yaw, w: .06, d: .45, h: .45, c: "#1e2622" })); });

  /* ---------------- assemble ---------------- */
  s += G;
  s += w.draw({ where: o => o.tag === "far" });
  s += `<rect x="0" y="${WY - 120}" width="${W}" height="170" fill="url(#sbHaze)" opacity="${NIGHT ? .35 : .4}"/>`;
  s += w.draw({ where: o => o.tag !== "far" });
  if (NIGHT) {
    s += `<g style="mix-blend-mode:screen">`;
    glows.forEach(([p, wd]) => { const q = w.proj(p), k = FL / p[2]; s += `<ellipse cx="${F(q[0])}" cy="${F(q[1])}" rx="${F(k * wd * .55)}" ry="${F(k * .5)}" fill="url(#sbWarm)" opacity=".9"/>`; });
    lamps.forEach(([x, z]) => { const q = pr(x, z), k = FL / z; s += `<ellipse cx="${F(q[0])}" cy="${F(q[1])}" rx="${F(k * 3.2)}" ry="${F(k * .5)}" fill="url(#sbWarm)" opacity=".8"/>`; });
    s += `</g>`;
  }
  // straw and a few bronze leaves in the bottom corners, under the cards
  const tuft = (x0, x1) => { let g = "";
    for (let i = 0; i < 80; i++) { const x = x0 + r() * (x1 - x0), y = 702 + r() * 30, hh = 30 + r() * 60, bend = (r() - .5) * 30;
      g += `<path d="M${F(x)},${F(y)} q${F(bend * .3)},${F(-hh * .5)} ${F(bend)},${F(-hh)}" stroke="${T(r() < .5 ? "#7a7a3c" : "#b4aa62")}" stroke-width="${F(1.6 + r() * 2)}" fill="none" stroke-linecap="round"/>`; }
    for (let i = 0; i < 40; i++) { const cx = x0 + r() * (x1 - x0), cy = 690 + r() * 30;
      g += `<ellipse cx="${F(cx)}" cy="${F(cy)}" rx="${F(5 + r() * 5)}" ry="${F(2 + r() * 2)}" fill="${T(LEAF[Math.floor(r() * LEAF.length)])}" transform="rotate(${F((r() - .5) * 60)} ${F(cx)} ${F(cy)})"/>`; }
    return g; };
  s += tuft(0, 320) + tuft(2240, 2560);

  if (!NIGHT) s += `<rect width="${W}" height="${H}" fill="url(#sbLight)" style="mix-blend-mode:soft-light"/>`;
  if (NIGHT) s += `<rect width="${W}" height="${H}" fill="#0a0c30" opacity=".06"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#sbPaper)" opacity=".1" style="mix-blend-mode:multiply"/>`;
  const wrap = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${x}</svg>`;
  if (opts.part === "sky") return wrap(skyPart);
  if (opts.part === "clouds") return wrap(cloudPart);
  if (opts.part === "land") return wrap(s);
  return wrap(skyPart + cloudPart.slice(DEFS.length) + s.slice(DEFS.length));
}
