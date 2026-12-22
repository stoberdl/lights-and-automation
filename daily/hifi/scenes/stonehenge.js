/* Winter solstice sunset at Stonehenge. The low sun stands in the gap of the great trilithon, seen through
   the ruined sarsen circle; a worn chalk path with puddles leads in. Night: afterglow, stars, moonlight
   from behind the viewer, and candle lanterns along the path and at the feet of the stones.            */
"use strict";
{
const GROUND = 1, STONE = 2, GRASS = 3, TALL = 4, BARK = 5, WOOL = 6, DARK = 7, FLAME = 8, METAL = 9, HEDGE = 10;
const CAMY = -46;
const pathX = y => 2.3 * Math.sin((y + 15) * .068) * smooth(-13, -24, y);
/* 0 on grass, 1 on the bare track */
const pathMask = (x, y) => { if(y > -6 || y < CAMY - 5) return 0; const w = 1.0 + .35 * noise3(x * .5, y * .35, 3.1) + .5 * fbm(x * 2.1, y * 2.1, 8, 3), d = Math.abs(x - pathX(y)); return (1 - smooth(w * .62, w * 1.12, d)) * smooth(-6, -14, y); };
const puddle = (x, y) => { const m = pathMask(x, y); return m > .5 ? smooth(.10, .22, noise3(x * .62 + 4, y * .27, 21.5) + .3 * noise3(x * 2, y * 1.1, 5) - .12) * smooth(.5, .95, m) : 0; };
const height = (x, y) => { const d = Math.hypot(x, y - CAMY);
  let h = .28 * noise3(x * .045, y * .045, 1.7) + .05 * noise3(x * .33, y * .33, 4.2);
  h += 1.6 * noise3(x * .009, y * .009, 7.7) * smooth(60, 220, d);
  if(d > 200){ const k = smooth(200, 1900, d); h += k * (17 + 30 * noise3(x * .0011 + 3, y * .0009, 2.2) + 9 * noise3(x * .0035, y * .003, 9)) - 5 * smooth(200, 700, d) * (1 - smooth(900, 1700, d)); }
  const m = pathMask(x, y); if(m > 0) h -= .07 * m;
  return h; };

self.SCENE = {
  setup(opts){
    const NIGHT = opts.time === "night";
    const el = 3.75 * Math.PI / 180, S = { bounces: 3, clamp: NIGHT ? 3.5 : 14, lamps: [] };
    S.cam = { x: 0, y: CAMY, z: height(0, CAMY) + 1.85, f: 2100, cx: 1280, cy: 440 };
    if(NIGHT){ const m = [-.62, -.52, .59], l = Math.hypot(...m); S.sun = { x: m[0] / l, y: m[1] / l, z: m[2] / l, r: .19, g: .27, b: .47, size: .012, lr: 1.0, lg: .47, lb: .15 };
      S.haze = { near: .0022, reach: 130, height: 6, far: .00042, g: .2, gain: .25, ar: .035, ag: .034, ab: .075, lamp: .45 }; S.exposure = 1.25; S.saturation = 1.08; S.bloom = [[3, .10], [14, .07], [60, .05]]; }
    else { S.sun = { x: 0, y: Math.cos(el), z: Math.sin(el), r: 7.2, g: 3.7, b: 1.45, size: .007, lr: 0, lg: 0, lb: 0 };
      S.haze = { near: .0022, reach: 130, height: 6, far: .00034, g: .72, gain: .036, ar: .20, ag: .17, ab: .22, lamp: 0 }; S.exposure = .62; S.saturation = 1.10; S.bloom = [[4, .06], [22, .05], [80, .035]]; }

    /* ---- sky: only 0-12 degrees of elevation are on screen, so the gradient is packed into that ---- */
    const stops = NIGHT
      ? [[-.02, .62, .20, .13], [0, .60, .20, .14], [.018, .42, .14, .16], [.045, .19, .085, .17], [.085, .075, .055, .15], [.14, .030, .036, .11], [.21, .014, .022, .075], [1, .008, .014, .05]]
      : [[-.02, 1.55, .66, .25], [0, 1.50, .66, .27], [.02, 1.28, .60, .33], [.05, .92, .52, .43], [.09, .54, .44, .52], [.14, .27, .33, .54], [.21, .12, .21, .46], [.5, .11, .21, .45], [1, .09, .17, .38]];
    const base = (z, o) => { let i = 1; while(i < stops.length - 1 && z > stops[i][0]) i++; const a = stops[i - 1], b = stops[i], t = smooth(0, 1, (z - a[0]) / (b[0] - a[0])) * .5 + clamp((z - a[0]) / (b[0] - a[0]), 0, 1) * .5; for(let c = 0; c < 3; c++) o[c] = lerp(a[c + 1], b[c + 1], t); };
    const glow = (dx, dy, dz, o) => { if(NIGHT){ const h = Math.hypot(dx, dy) || 1, a = Math.max(0, dy / h), k = Math.pow(a, 5); o[0] *= .42 + .75 * k; o[1] *= .5 + .6 * k; o[2] *= .75 + .28 * k; return; }
      const c = dx * S.sun.x + dy * S.sun.y + dz * S.sun.z, a = Math.acos(clamp(c, -1, 1)), g = 1.5 * Math.exp(-a * 24) + .42 * Math.exp(-a * 6); o[0] += g * 1.65; o[1] += g * .86; o[2] += g * .30; const k = dy > 0 ? 1 : 1 + .55 * -dy; o[0] *= k; o[1] *= k; o[2] *= k; };
    S.env = (dx, dy, dz, o, spec) => { if(dz < -.02){ o[0] = NIGHT ? .02 : .10; o[1] = NIGHT ? .02 : .10; o[2] = NIGHT ? .04 : .07; return; } base(dz, o); glow(dx, dy, dz, o);
      if(spec && !NIGHT && dx * S.sun.x + dy * S.sun.y + dz * S.sun.z > .99985){ o[0] += 13; o[1] += 9; o[2] += 4; } };
    S.hazeColor = (dx, dz, o) => { base(.012, o); const l = Math.sqrt(Math.max(.01, 1 - dx * dx)); glow(dx, l, .012, o); const k = NIGHT ? .5 : .62; o[0] *= k; o[1] *= k * 1.02; o[2] *= k * (NIGHT ? 1.25 : 1.2); };
    /* stars, placed once */
    const cell = 26, r = mulberry(77), grid = new Map(); if(NIGHT) for(let i = 0; i < 1500; i++){ const x = r() * 2560, y = Math.pow(r(), 1.25) * 430, m = Math.pow(r(), 7), key = ((y / cell) | 0) * 1000 + ((x / cell) | 0); if(!grid.has(key)) grid.set(key, []); grid.get(key).push([x, y, (.08 + 2.2 * m), .5 + .45 * m, r()]); }
    S.sky = (dx, dy, dz, X, Y, o) => { base(dz, o); glow(dx, dy, dz, o);
      if(!NIGHT){ const a = Math.acos(clamp(dx * S.sun.x + dy * S.sun.y + dz * S.sun.z, -1, 1)), d = 1 - smooth(.0060, .0072, a); o[0] += 15 * d; o[1] += 11 * d; o[2] += 5.5 * d; return; }
      const mw = Math.exp(-((((X - 300) * .32 + (Y - 40)) / 150) ** 2)) * (.6 + .8 * fbm(X * .006, Y * .008, 3, 5)), f = Math.max(0, mw) * smooth(430, 120, Y) * .035; o[0] += f * .9; o[1] += f * .85; o[2] += f * 1.25;
      const gx = (X / cell) | 0, gy = (Y / cell) | 0; for(let j = -1; j < 2; j++) for(let i = -1; i < 2; i++){ const g = grid.get((gy + j) * 1000 + gx + i); if(g) for(const s of g){ const q = ((X - s[0]) ** 2 + (Y - s[1]) ** 2) / (s[3] * s[3]); if(q < 14){ const v = s[2] * Math.exp(-q) * smooth(425, 250, s[1]); o[0] += v * (.8 + .4 * s[4]); o[1] += v * .92; o[2] += v * (1.25 - .4 * s[4]); } } } };

    /* ---- clouds: a real layer of vapour from 1.5 to 2.4 km up, marched through and lit by the low sun ---- */
    const Z0 = 1500, Z1 = 2450;
    const dens = (x, y, z, o) => { const v = (z - Z0) / (Z1 - Z0); if(v <= 0 || v >= 1) return 0;
      const cover = fbm(x * .00016 + 5.3, y * .00011 + 2.1, 1.5, 3) * 1.5 + S.cover; const e = cover - 1.5 * v * v - .35 * (1 - smooth(0, .12, v)); if(e < -.55) return 0;
      return clamp((e + 1.05 * fbm(x * .0011, y * .0011, z * .0019, o)) * 2.6, 0, 1); };
    S.cover = NIGHT ? -.30 : -.17;
    S.clouds = (dx, dy, dz, X, Y, o, rnd) => { o[0] = o[1] = o[2] = o[3] = 0; if(dz < .022) return; const t0 = Z0 / dz, t1 = Math.min(Z1 / dz, t0 + 26000), n = 72, st = (t1 - t0) / n; if(t0 > 70000) return;
      const c = Math.max(0, dy * S.sun.y + dx * S.sun.x + dz * S.sun.z), sy = NIGHT ? 1 : S.sun.y, sz = NIGHT ? .03 : S.sun.z, ca = Math.max(0, dy), ph = .32 + 1.9 * Math.pow(ca, 60) + .55 * Math.pow(ca, 9); let T = 1, R = 0, G = 0, B = 0, tw = 0, w = 0;
      for(let i = 0, t = t0 + rnd() * st; i < n; i++, t += st){ const x = dx * t, y = dy * t, z = dz * t, d = dens(x, y, z, 6); if(d <= .002) continue;
        let q = 0; for(let j = 0, s = 90; j < 5; j++, s *= 1.75) q += dens(x, y + sy * s, z + sz * s, 3) * s * .8;
        const L = Math.exp(-q * .0042) * .8 + Math.exp(-q * .0010) * .2, a = 1 - Math.exp(-d * st * .0042), v = (z - Z0) / (Z1 - Z0), under = 1 - v;
        const sr = NIGHT ? .85 : 4.1, sg = NIGHT ? .27 : 2.0, sb = NIGHT ? .22 : .92, ar = NIGHT ? .030 : lerp(.36, .30, v), ag = NIGHT ? .030 : lerp(.27, .36, v), ab = NIGHT ? .070 : lerp(.34, .52, v);
        const k = NIGHT ? .20 + .5 * ph * under : ph; R += T * a * (sr * L * k + ar); G += T * a * (sg * L * k + ag); B += T * a * (sb * L * k + ab); w += T * a; tw += T * a * t; T *= 1 - a; if(T < .01) break; }
      if(w < .002) return; const f = 1 - Math.exp(-(tw / w) * .000026), h = [0, 0, 0]; base(dz, h); glow(dx, dy, dz, h);
      R = lerp(R, h[0] * w, f); G = lerp(G, h[1] * w, f); B = lerp(B, h[2] * w, f); const e = smooth(0, 150, X) * smooth(2560, 2410, X) * smooth(.022, .035, dz); o[0] = R * e; o[1] = G * e; o[2] = B * e; o[3] = w * e; };

    /* ---- surfaces ---- */
    const bump = (M, x, y, z, f, a, oct) => { const e = .35 / f, c = fbm(x * f, y * f, z * f, oct), gx = (fbm((x + e) * f, y * f, z * f, oct) - c) / e, gy = (fbm(x * f, (y + e) * f, z * f, oct) - c) / e, gz = (fbm(x * f, y * f, (z + e) * f, oct) - c) / e; M.nx -= a * gx; M.ny -= a * gy; M.nz -= a * gz; };
    const norm = M => { const l = 1 / Math.hypot(M.nx, M.ny, M.nz); M.nx *= l; M.ny *= l; M.nz *= l; };
    const set = (M, r, g, b) => { M.r = r; M.g = g; M.b = b; };
    S.shade = (M, h, t, depth) => { const { x, y, z } = h;
      switch(h.mat){
        case STONE: { const q = h.tag * 7.31, n1 = fbm(x * .9 + q, y * .9, z * .9, 4), n2 = noise3(x * 5 + q, y * 5, z * 1.3), n3 = fbm(x * 9, y * 9 + q, z * 9, 3);
          let k = .30 + .16 * n1 + .07 * n2 + .12 * n3; k *= 1 - .35 * smooth(.05, .5, noise3(x * 2.3 + q, y * 2.3, z * .35)); let r = k * 1.04, g = k * .98, b = k * .88;
          const l1 = smooth(.13, .30, fbm(x * 2.6, y * 2.6 + q, z * 2.6, 4)) * .75, l2 = smooth(.22, .34, fbm(x * 3.7 + 9, y * 3.7 + q, z * 3.7, 4)) * .85, l3 = smooth(.18, .4, fbm(x * 5.3 + 31, y * 5.3, z * 5.3 + q, 3)) * .7;
          r = lerp(r, .47, l1); g = lerp(g, .48, l1); b = lerp(b, .37, l1); r = lerp(r, .52, l2); g = lerp(g, .35, l2); b = lerp(b, .10, l2); r = lerp(r, .11, l3); g = lerp(g, .11, l3); b = lerp(b, .10, l3);
          const w = 1 - smooth(.1, .9, z + .5 * n1); r = lerp(r, .10, w * .7); g = lerp(g, .125, w * .7); b = lerp(b, .055, w * .7); const top = smooth(.55, .9, h.nz) * .5; r = lerp(r, .17, top); g = lerp(g, .20, top); b = lerp(b, .09, top);
          set(M, Math.max(.03, r), Math.max(.03, g), Math.max(.025, b)); if(depth === 0){ bump(M, x, y, z, 6, .035, 4); bump(M, x + q, y, z, 24, .011, 2); norm(M); } M.spec = .8; M.gloss = 9; return; }
        case GRASS: case TALL: { const id = h.tri * .61803 % 1, tall = h.mat === TALL, H0 = tall ? .42 : .13, v = clamp(h.lz / H0, 0, 1), dry = clamp((tall ? .95 : .34) + .5 * noise3(x * .16, y * .16, 6.6) + (id - .5) * .75, 0, 1);
          const sh = .55 + .55 * v, r = lerp(.060, .33, dry) * sh, g = lerp(.092, .235, dry) * sh, b = lerp(.026, .105, dry) * sh; set(M, r, g, b); M.tr = r * .72; M.tg = g * .66; M.tb = b * .45;
          M.nx = lerp(M.nx, 0, .3); M.ny = lerp(M.ny, 0, .3); M.nz = lerp(M.nz, 1, .3); norm(M); if(M.nx * h.gx + M.ny * h.gy + M.nz * h.gz < .02){ M.nx = h.gx; M.ny = h.gy; M.nz = h.gz; } M.spec = .5; M.gloss = 14; return; }
        case GROUND: { const d = Math.hypot(x, y - CAMY), pm = d < 60 ? pathMask(x, y) : 0;
          if(d < 125){ const n = fbm(x * 1.3, y * 1.3, 2, 4); let r = .085 + .05 * n, g = .088 + .05 * n, b = .035 + .02 * n; if(pm > 0){ const c = .40 + .22 * fbm(x * 3.1, y * 3.1, 9, 4) - .20 * smooth(.1, .5, noise3(x * 1.1, y * .9, 14)), pd = puddle(x, y), wet = smooth(0, .4, pd);
              r = lerp(r, c, pm); g = lerp(g, c * .90, pm); b = lerp(b, c * .74, pm); const k = 1 - .62 * wet; r *= k; g *= k; b *= k; if(pd > .45){ M.mirror = 1; M.nx = .010 * noise3(x * 5, y * 5, 1); M.ny = .010 * noise3(x * 5, y * 5, 7); M.nz = 1; norm(M); set(M, .05, .042, .03); return; } if(depth === 0){ bump(M, x, y, z, 7, .03, 4); bump(M, x, y, z, 30, .009, 2); norm(M); } M.spec = 1.2 * wet + .3; M.gloss = 18; }
            set(M, r, g, b); return; }
          /* far country: pasture, plough and hedged fields */
          const fx = x * .0042 + .35 * noise3(x * .002, y * .002, 3), fy = y * .0026 + .3 * noise3(x * .002, y * .002, 8), id = Math.abs(Math.sin(Math.floor(fx) * 12.9 + Math.floor(fy) * 78.2) * 43758.5) % 1, n = .85 + .5 * fbm(x * .05, y * .02, 1, 4) + .3 * noise3(x * .9, y * .35, 4);
          let r = .15, g = .165, b = .06; if(d > 330){ if(id > .66){ r = .19; g = .135; b = .08; } else if(id > .4){ r = .12; g = .17; b = .05; } else { r = .20; g = .18; b = .085; } } set(M, r * n, g * n, b * n); return; }
        case BARK: { const n = .8 + .5 * noise3(x * 3, y * 3, z * .8); set(M, .13 * n, .105 * n, .085 * n); return; }
        case HEDGE: { const n = .7 + .8 * (h.tri * .618 % 1); set(M, .10 * n, .085 * n, .05 * n); M.tr = .03; M.tg = .025; M.tb = .01; return; }
        case WOOL: { const n = .75 + .4 * fbm(x * 14, y * 14, z * 14, 3); set(M, .60 * n, .54 * n, .44 * n); M.tr = .10; M.tg = .08; M.tb = .05; return; }
        case DARK: set(M, .035, .03, .028); return;
        case METAL: set(M, .05, .045, .04); M.spec = 1.5; M.gloss = 30; return;
        case FLAME: set(M, .5, .4, .3); { const v = clamp(h.lz / .3, 0, 1), k = 9 * (1 - .55 * v); M.er = k; M.eg = k * .50; M.eb = k * .15; } return;
      } };
    return S;
  },

  build(B, S, opts){
    const r = mulberry(1221), NIGHT = opts.time === "night", R = (a, b) => a + (b - a) * r();
    /* ground: a fan of cells that get bigger with distance, so detail matches the pixels everywhere */
    { const m = new Mesh(), NA = 760, ND = 620; for(let j = 0; j <= ND; j++){ const d = 6 * Math.pow(4600 / 6, Math.pow(j / ND, 1.12)); for(let i = 0; i <= NA; i++){ const a = (i / NA * 2 - 1) * .80, x = Math.sin(a) * d, y = CAMY + Math.cos(a) * d; m.vert(x, y, height(x, y)); } }
      for(let j = 0; j < ND; j++) for(let i = 0; i < NA; i++){ const a = j * (NA + 1) + i, b = a + 1, c = a + NA + 1, d = c + 1; m.tri(a, b, d); m.tri(a, d, c); } B.place(B.mesh(m, GROUND)); }

    /* one weathered block: a cube pushed to a rounded box, corners split off, then worn by noise */
    let sid = 0;
    const stone = (x, y, z0, rot, w, d, h, o = {}) => { sid++; const stands = z0 < 1 && h > w * 1.05; if(stands){ z0 -= .9; h += .9; }   /* rooted: no chipped foot above the turf */
      const m = new Mesh(), q = sid * 13.7, cell = o.cell || .055, cuts = [], size = [w / 2, d / 2, h / 2], c = Math.cos(rot), s = Math.sin(rot), lean = o.lean || 0, roll = o.roll || 0;
      for(let i = 0; i < 9; i++){ const v = [R(-1, 1), R(-1, 1), R(-.9, 1)], l = Math.hypot(...v); cuts.push([v[0] / l, v[1] / l, (stands ? Math.abs(v[2]) : v[2]) / l, R(.98, 1.28)]); }
      const at = (px, py, pz) => { const e = 14, l = Math.pow(Math.abs(px) ** e + Math.abs(py) ** e + Math.abs(pz) ** e, 1 / e); px /= l; py /= l; pz /= l;
        for(const k of cuts){ const v = px * k[0] + py * k[1] + pz * k[2] - k[3]; if(v > 0){ px -= k[0] * v; py -= k[1] * v; pz -= k[2] * v; } }
        const taper = 1 - (o.taper ?? .13) * (pz + 1) * .5; let X = px * size[0] * taper, Y = py * size[1] * taper, Z = pz * size[2]; const nl = Math.hypot(px, py, pz * .6) || 1, nx = px / nl, ny = py / nl, nz = pz * .6 / nl;
        const amp = o.amp ?? 1, big = .13 * fbm(X * .8 + q, Y * .8, Z * .6, 3), groove = -.085 * Math.pow(1 - Math.abs(noise3(X * 1.7 + q, Y * 1.7, Z * .34)), 5), pit = -.07 * smooth(.28, .55, noise3(X * 3.1, Y * 3.1 + q, Z * 2.4)), fine = .045 * fbm(X * 4.5, Y * 4.5, Z * 4.5 + q, 4), D = amp * (big + (h > w ? groove : .3 * groove) + pit + fine);
        X += nx * D; Y += ny * D; Z += nz * D; Z += h / 2; X += .06 * Z * noise3(q, 2.2, 1) ; Y += Z * lean; if(roll){ const a = X; X = a * Math.cos(roll) - Z * Math.sin(roll); Z = a * Math.sin(roll) + Z * Math.cos(roll); }
        return m.vert(x + c * X - s * Y, y + s * X + c * Y, z0 + Z); };
      const face = (U, V, f) => { const nu = Math.max(4, Math.ceil(U / cell)), nv = Math.max(4, Math.ceil(V / cell)), b0 = m.v.length / 3; for(let j = 0; j <= nv; j++) for(let i = 0; i <= nu; i++) at(...f(i / nu * 2 - 1, j / nv * 2 - 1)); for(let j = 0; j < nv; j++) for(let i = 0; i < nu; i++){ const a = b0 + j * (nu + 1) + i; m.tri(a, a + 1, a + nu + 2); m.tri(a, a + nu + 2, a + nu + 1); } };
      face(w, h, (a, b) => [a, -1, b]); face(w, h, (a, b) => [-a, 1, b]); face(d, h, (a, b) => [1, a, b]); face(d, h, (a, b) => [-1, -a, b]); face(w, d, (a, b) => [a, b, 1]); if(z0 > 1 || roll) face(w, d, (a, b) => [-a, b, -1]);
      B.place(B.mesh(m, STONE), 0, 0, 0, 0, 1, sid); };
    /* the outer circle. Angle 0 faces the viewer; the two front uprights are gone, which opens the view */
    const RAD = 15.2, pos = a => [RAD * Math.sin(a * Math.PI / 180), -RAD * Math.cos(a * Math.PI / 180)];
    for(const [a, h] of [[-90, 4.1], [-78, 4.15], [-66, 4.1], [-54, 4.15], [-30, 4.15], [-18, 4.1], [18, 4.1], [30, 4.15], [42, 2.1], [66, 4.0], [78, 4.1], [102, 3.1], [126, 4.1], [150, 4.1], [162, 4.1], [-162, 4.1], [-150, 2.6], [-126, 4.1], [-114, 4.1]]){ const [x, y] = pos(a); stone(x, y, height(x, y) - .35, a * Math.PI / 180, R(1.95, 2.3), R(.95, 1.2), h + .35, { lean: R(-.02, .02), amp: h < 3.5 ? 1.5 : 1 }); }
    for(const a of [-72, -60, -24, 24, 156, -120]){ const [x, y] = pos(a); stone(x, y, 4.03 + height(x, y), a * Math.PI / 180, 3.25, 1.08, .82, { taper: .05, amp: .7 }); }
    /* the horseshoe of trilithons */
    const tri = (x, y, a, h, gap, lintel = true, both = true) => { const c = Math.cos(a), s = Math.sin(a), w = 2.15, o = gap / 2 + w / 2, z = height(x, y); stone(x - c * o, y - s * o, z - .3, a, w, 1.25, h + .3, { taper: .12 }); if(both) stone(x + c * o, y + s * o, z - .3, a, w, 1.25, h + .3, { taper: .12 }); if(lintel) stone(x, y, z + h - .08, a, 2 * w + gap + .15, 1.25, 1.08, { taper: -.04, amp: .8 }); };
    tri(0, 6.6, 0, 6.65, 1.25); tri(-7.0, 1.6, .95, 6.0, .55); tri(7.0, 1.6, -.95, 6.0, .55); tri(-7.6, -5.2, 1.35, 5.4, .5, true); tri(7.6, -5.2, -1.35, 5.4, .5, false, false);
    /* fallen blocks and the small bluestones */
    stone(6.4, -11.6, height(6, -11) - .25, .35, 4.0, 1.5, 1.05, { taper: .1, amp: 1.2 }); stone(9.9, -12.6, height(10, -12) - .2, -.5, 2.4, 1.3, .9, { taper: .2, amp: 1.3 }); stone(-2.9, -7.0, height(-3, -7) - .3, 1.1, 3.1, 1.2, .85, { amp: 1.2 }); stone(3.1, 1.5, height(3, 1) - .3, -.2, 4.4, 1.2, .8, { amp: 1.1 });
    for(const [a, h] of [[-58, 1.7], [-44, 1.2], [-31, 1.9], [27, 1.5], [41, 1.9], [55, 1.1], [72, 1.6], [-75, 1.4], [140, 1.7], [-150, 1.8]]){ const q = a * Math.PI / 180; stone(11.4 * Math.sin(q), -11.4 * Math.cos(q), -.3, q + R(-.3, .3), R(.6, .9), R(.45, .7), h + .3, { taper: .35, lean: R(-.08, .08), cell: .05, amp: .7 }); }

    /* grass: square-metre tufts of real blades, scattered over the visible wedge */
    const tuft = (n, h0, h1, wd, spread, seeds) => { const m = new Mesh(); for(let i = 0; i < n; i++){ const x = R(-spread, spread), y = R(-spread, spread), a = R(0, 6.283), h = R(h0, h1), b = h * R(.15, .75), c = Math.cos(a), s = Math.sin(a), w = wd * R(.6, 1.2), q = R(0, 6.283), wx = Math.cos(q) * w, wy = Math.sin(q) * w;
        const p0 = m.vert(x - wx, y - wy, -.03), p1 = m.vert(x + wx, y + wy, -.03), mx = x + c * b * .35, my = y + s * b * .35, p2 = m.vert(mx - wx * .8, my - wy * .8, h * .62), p3 = m.vert(mx + wx * .8, my + wy * .8, h * .62), tx = x + c * b, ty = y + s * b, tz = h * R(.86, 1), p4 = m.vert(tx, ty, tz); m.tri(p0, p1, p3); m.tri(p0, p3, p2); m.tri(p2, p3, p4);
        if(seeds && r() < .5) for(let k = 0; k < 7; k++){ const u = k / 7, X = lerp(tx, tx + c * .03, u), Y = lerp(ty, ty + s * .03, u), Z = tz - .02 + u * .09, e = .009 * (1 - u * .6), g = R(0, 6.28), A = m.vert(X - Math.cos(g) * e, Y - Math.sin(g) * e, Z), C = m.vert(X + Math.cos(g) * e, Y + Math.sin(g) * e, Z), D = m.vert(X + Math.cos(g) * e * 1.6, Y + Math.sin(g) * e * 1.6, Z + .022); m.tri(A, C, D); } } return m; };
    const nearT = [], farT = [], tallT = []; for(let i = 0; i < 5; i++){ nearT.push(B.mesh(tuft(1000, .05, .15, .0024, .55), GRASS)); farT.push(B.mesh(tuft(300, .06, .16, .0065, .62), GRASS)); tallT.push(B.mesh(tuft(170, .22, .52, .0022, .22, true), TALL)); }
    const onStone = (x, y) => { const q = Math.hypot(x, y); return q < 13.5 && noise3(x * .4, y * .4, 2) > .1 ? .75 : 1; };
    for(let d = 9.5; d < 128;){ const st = d < 48 ? .78 : .95, hw = d * .66 + 2; for(let x = -hw; x < hw; x += st){ const X = x + R(-.35, .35), Y = CAMY + d + R(-.35, .35), pm = pathMask(X, Y); if(pm > .55 || (pm > .1 && r() < pm)) continue; const n = noise3(X * .22, Y * .22, 5.5), k = (.85 + .55 * n + R(-.12, .2)) * onStone(X, Y) * (1 - .4 * pm); B.place((d < 48 ? nearT : farT)[(r() * 5) | 0], X, Y, height(X, Y) - .012, R(0, 6.28), clamp(k, .4, 1.6), r());
        const tl = noise3(X * .13 + 9, Y * .13, 1.2) + (d < 26 ? .10 : -.05) + .12 * smooth(8, 24, Math.abs(X)); if(tl > .24 && pm < .05 && r() < .6 && Math.hypot(X, Y) > 17) B.place(tallT[(r() * 5) | 0], X, Y, height(X, Y) - .02, R(0, 6.28), R(.6, 1.15), r()); } d += st; }
    /* longer grass where the mower cannot reach: round every stone's foot */
    for(let i = 0; i < 420; i++){ const a = ([-90, -78, -66, -54, -42, -30, -18, 18, 30, 42, 66, 78][(r() * 12) | 0] + R(-4.6, 4.6)) * Math.PI / 180, q = RAD + R(.5, .95); const x = q * Math.sin(a), y = -q * Math.cos(a); B.place(tallT[(r() * 5) | 0], x, y, height(x, y) - .02, R(0, 6.28), R(.45, .8), r()); }

    /* bare winter trees, grown branch by branch */
    const tree = (seed, depth) => { const m = new Mesh(), q = mulberry(seed), U = (a, b) => a + (b - a) * q(); const tube = (p, e, a, b, sides) => { const d = [e[0] - p[0], e[1] - p[1], e[2] - p[2]], l = Math.hypot(...d) || 1, w = d.map(v => v / l), u = Math.abs(w[2]) < .9 ? [w[1], -w[0], 0] : [0, w[2], -w[1]], ul = Math.hypot(...u); u[0] /= ul; u[1] /= ul; u[2] /= ul; const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], b0 = m.v.length / 3;
        for(let i = 0; i < sides; i++){ const t = i / sides * 6.283, c = Math.cos(t), s = Math.sin(t); m.vert(p[0] + (u[0] * c + v[0] * s) * a, p[1] + (u[1] * c + v[1] * s) * a, p[2] + (u[2] * c + v[2] * s) * a); m.vert(e[0] + (u[0] * c + v[0] * s) * b, e[1] + (u[1] * c + v[1] * s) * b, e[2] + (u[2] * c + v[2] * s) * b); } for(let i = 0; i < sides; i++){ const A = b0 + i * 2, C = b0 + ((i + 1) % sides) * 2; m.tri(A, C, C + 1); m.tri(A, C + 1, A + 1); } };
      const grow = (p, dir, len, rad, lv) => { let d = dir, at = p, n = lv === 0 ? 5 : 3; for(let i = 0; i < n; i++){ const j = .16 + lv * .035; d = [d[0] + U(-j, j), d[1] + U(-j, j), d[2] + U(-j, j) + (lv > 2 ? .05 : .03)]; const l = Math.hypot(...d); d = d.map(v => v / l); const e = [at[0] + d[0] * len / n, at[1] + d[1] * len / n, at[2] + d[2] * len / n], a = rad * (1 - .42 * i / n), b = rad * (1 - .42 * (i + 1) / n); tube(at, e, a, b, lv < 2 ? 7 : lv < 4 ? 4 : 3); at = e;
          if(lv < depth && (lv > 0 || i >= 1)){ const k = lv === 0 ? 2 : lv > 4 ? 2 : 1 + (q() < .55); for(let c = 0; c < k; c++){ const t = U(0, 6.283), sp = U(.55, 1.05), nd = [d[0] * .75 + Math.cos(t) * sp, d[1] * .75 + Math.sin(t) * sp, d[2] * .75 + U(-.15, .5)], nl = Math.hypot(...nd); grow(at, nd.map(v => v / nl), len * U(.52, .74), b * U(.45, .68), lv + 1); } } }
        if(lv < depth){ grow(at, d, len * .66, rad * .55, lv + 1); } };
      grow([0, 0, -.3], [U(-.05, .05), U(-.05, .05), 1], 5.6, .42, 0); return m; };
    const trees = [11, 23, 37, 58].map(s => B.mesh(tree(s, 5), BARK)), small = [71, 83].map(s => B.mesh(tree(s, 4), BARK));
    const put = (px, d, k, set = trees) => { const x = (px - 1280) / 2100 * d, y = CAMY + d; B.place(set[(r() * set.length) | 0], x, y, height(x, y), R(0, 6.28), k, r()); };
    for(const [px, d, k] of [[60, 150, 1.0], [140, 172, 1.05], [205, 158, .85], [262, 181, 1.1], [330, 166, .95], [392, 178, .8], [448, 200, .85], [2190, 205, .8], [2262, 182, .95], [2335, 170, 1.0], [2405, 186, 1.1], [2468, 160, .95], [2530, 172, 1.1]]) put(px, d, k * R(.92, 1.08));
    for(let i = 0; i < 150; i++){ const d = 420 + 1500 * Math.pow(r(), 1.5), c = R(-100, 2660), n = noise3(c * .004, d * .002, 3); if(n > -.05) put(c, d, R(.6, 1.05), small); }
    /* hedgerows: low tangles in lines across the far fields */
    { const m = new Mesh(); for(let i = 0; i < 1500; i++){ const x = R(-3, 3), y = R(-.8, .8), z = R(0, 1.9) * (1 - .3 * Math.abs(y)), a = R(0, 6.28), e = R(.1, .3), A = m.vert(x, y, z), C = m.vert(x + Math.cos(a) * e, y + Math.sin(a) * e, z + R(-.1, .25)), D = m.vert(x + R(-.12, .12), y + R(-.1, .1), z + e); m.tri(A, C, D); } const h = B.mesh(m, HEDGE);
      for(const [d0, tilt, x0, x1] of [[290, .05, -330, 330], [470, -.09, -420, 420], [760, .06, -620, 620], [1150, -.05, -900, 900]]) for(let x = x0; x < x1; x += 5){ if(noise3(x * .02, d0, 2) > .42) continue; const y = CAMY + d0 + x * tilt + 6 * noise3(x * .01, d0, 5); B.place(h, x, y, height(x, y) - .2, tilt + R(-.1, .1) + (r() < .5 ? Math.PI : 0), R(.8, 1.35) * (d0 > 700 ? 1.5 : 1), r()); } }

    /* a few sheep on the right-hand pasture */
    { const ball = (m, cx, cy, cz, a, b, c, n, wob) => { const b0 = m.v.length / 3; for(let j = 0; j <= n; j++) for(let i = 0; i <= 2 * n; i++){ const t = j / n * Math.PI, p = i / n * Math.PI, x = Math.sin(t) * Math.cos(p), y = Math.sin(t) * Math.sin(p), z = Math.cos(t), k = 1 + wob * (Math.abs(noise3(x * 5 + cx, y * 5, z * 5)) + .5 * noise3(x * 11, y * 11, z * 11)); m.vert(cx + x * a * k, cy + y * b * k, cz + z * c * k); } for(let j = 0; j < n; j++) for(let i = 0; i < 2 * n; i++){ const q = b0 + j * (2 * n + 1) + i; m.tri(q, q + 2 * n + 1, q + 2 * n + 2); m.tri(q, q + 2 * n + 2, q + 1); } };
      const leg = (m, x, y) => { const b0 = m.v.length / 3; for(let i = 0; i < 6; i++){ const a = i / 6 * 6.283; m.vert(x + Math.cos(a) * .035, y + Math.sin(a) * .035, -.02); m.vert(x + Math.cos(a) * .05, y + Math.sin(a) * .05, .42); } for(let i = 0; i < 6; i++){ const a = b0 + i * 2, c = b0 + ((i + 1) % 6) * 2; m.tri(a, c, c + 1); m.tri(a, c + 1, a + 1); } };
      const wool = new Mesh(); ball(wool, 0, 0, .62, .56, .30, .31, 34, .22); ball(wool, .5, 0, .74, .2, .17, .2, 18, .2); const W = B.mesh(wool, WOOL), mk = low => { const d = new Mesh(); const hz = low ? .22 : .9, hx = low ? .82 : .76; ball(d, hx, 0, hz, .17, .085, .10, 12, .02); ball(d, hx - .1, .11, hz + .05, .035, .08, .03, 8, 0); ball(d, hx - .1, -.11, hz + .05, .035, .08, .03, 8, 0); ball(d, low ? .68 : .66, 0, low ? .45 : .84, .14, .08, .17, 10, 0); for(const x of [-.33, .34]) for(const y of [-.14, .14]) leg(d, x + R(-.04, .04), y); return B.mesh(d, DARK); }, D = [mk(true), mk(false)];
      for(const [px, d, a, k, h] of [[1985, 66, .3, 1, 0], [2052, 72, 2.9, 1.02, 0], [2118, 62, 3.5, .97, 1], [2170, 80, .1, 1, 0], [1925, 88, 2.7, 1, 0], [2245, 70, .5, .7, 1], [560, 92, .2, 1, 0], [508, 84, 3.0, 1, 0]]){ const x = (px - 1280) / 2100 * d, y = CAMY + d, z = height(x, y) + .02; B.place(W, x, y, z, a, k); B.place(D[h], x, y, z, a, k); } }

    /* candle lanterns, night only */
    if(NIGHT){ const cage = new Mesh(), box = (m, x, y, z, a, b, c) => { const o = m.v.length / 3; for(let i = 0; i < 8; i++) m.vert(x + (i & 1 ? a : -a), y + (i & 2 ? b : -b), z + (i & 4 ? c : -c)); for(const f of [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5], [4, 5, 7, 6], [1, 0, 2, 3]]){ m.tri(o + f[0], o + f[1], o + f[2]); m.tri(o + f[0], o + f[2], o + f[3]); } };
      box(cage, 0, 0, .02, .12, .12, .02); box(cage, 0, 0, .40, .125, .125, .015); box(cage, 0, 0, .44, .08, .08, .03); box(cage, 0, 0, .49, .02, .02, .03); for(const x of [-.105, .105]) for(const y of [-.105, .105]) box(cage, x, y, .2, .01, .01, .19);
      const fl = new Mesh(); box(fl, 0, 0, .13, .035, .035, .09); { const o = fl.v.length / 3; for(let i = 0; i < 6; i++) fl.vert(Math.cos(i * 1.047) * .028, Math.sin(i * 1.047) * .028, .26); const t = fl.vert(0, 0, .36), u = fl.vert(0, 0, .22); for(let i = 0; i < 6; i++){ fl.tri(o + i, o + (i + 1) % 6, t); fl.tri(o + (i + 1) % 6, o + i, u); } }
      const C = B.mesh(cage, METAL), Fm = B.mesh(fl, FLAME), lamp = (x, y, i) => { const z = height(x, y), a = R(0, 1.5); B.place(C, x, y, z, a, 1.15); B.place(Fm, x, y, z, a, 1.15); S.lamps.push({ x, y, z: z + .34, i }); };
      for(let y = -31.5; y < -14; y += 2.9) for(const s of [-1, 1]) lamp(pathX(y) + s * R(1.45, 1.75), y + (s > 0 ? 1.2 : 0), .55);
      for(const a of [-66, -54, -42, -30, -18, 18, 30, 66]){ const q = a * Math.PI / 180, d = RAD - R(1.2, 1.5); lamp(d * Math.sin(q + .06), -d * Math.cos(q + .06), 1.5); }
      for(const [x, y] of [[-2.7, 5.1], [2.6, 5.0], [-5.6, 0], [5.6, .2], [0, -1.5], [-6.0, -6.4], [6.2, -6.8], [-.9, 9.5], [9.2, -10.9]]) lamp(x, y, 1.9); }
  },
};
}
