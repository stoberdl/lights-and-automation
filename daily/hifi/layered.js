/* Path tracing into separate light groups and two layers, so the bar can relight and move the picture.
   Layers: FRONT (all that is seen first, plus frost and reflections on glass) and INNER (what is seen
   through the glass). Mesh masks: 1 everything ordinary, 2 front shell and garden, 4 glass, 8 glowing bulbs. */
"use strict";
if(typeof WorkerGlobalScope !== "undefined"){ self.LAYERED = 1; importScripts("engine.js", "model.js"); }
const ORD = 1, FRONT = 2, GLASS_BIT = 4, BULB = 8, SOLID = 3;
const FT = { ar: 0, ag: 0, ab: 0, nx: 0, ny: 0, nz: 0, z: 0, sway: 0, snow: 0 };
/* Follow one path. G collects light per group (rgb each). have: H already holds the first hit. */
function pathL(S, ox, oy, oz, dx, dy, dz, mask, bounces, G, w0, feat, have, tCam){
  let tr = w0, tg = w0, tb = w0, spec = true; const sun = S.sun, cl = S.lights, cap = S.clamp;
  const put = (g, r, gg, b) => { g *= 3; G[g] += r > cap * w0 ? cap * w0 : r; G[g + 1] += gg > cap * w0 ? cap * w0 : gg; G[g + 2] += b > cap * w0 ? cap * w0 : b; };
  for(let b = 0; b <= bounces; b++){
    if(!(b === 0 && have) && !trace(ox, oy, oz, dx, dy, dz, 1e9, false, b === 0 ? mask : SOLID)){ if(b === 0 && feat) return 0; S.env(dx, dy, dz, E3, spec); put(0, tr * E3[0], tg * E3[1], tb * E3[2]); return 1; }
    if(!(b === 0 && have)) resolveHit(ox, oy, oz, dx, dy, dz);
    M.er = M.eg = M.eb = M.mirror = M.spec = M.tr = M.tg = M.tb = 0; M.nx = H.nx; M.ny = H.ny; M.nz = H.nz; M.grp = 0; M.sway = 0; M.snow = 0; const dist = H.t + (b === 0 ? tCam : 0);
    S.shade(M, H, dist, b);
    if(b === 0 && feat){ const e = M.er > 0 ? 1 : 0; feat.ar = e ? 1 : M.r + M.tr; feat.ag = e ? 1 : M.g + M.tg; feat.ab = e ? 1 : M.b + M.tb; feat.nx = M.nx; feat.ny = M.ny; feat.nz = M.nz; feat.z = dist; feat.sway = M.sway; feat.snow = M.snow;
      const f = Math.exp(-dist * S.fog); S.hazeColor(dx, dz, E3); put(0, tr * (1 - f) * E3[0], tg * (1 - f) * E3[1], tb * (1 - f) * E3[2]); tr *= f; tg *= f; tb *= f; }
    if(M.er > 0){ if(b === 0) { const g = M.grp * 3; G[g] += tr * M.er; G[g + 1] += tg * M.eg; G[g + 2] += tb * M.eb; } return 1; }
    const nx = M.nx, ny = M.ny, nz = M.nz, e = 1.5e-3 + dist * 1e-5, gx = H.gx, gy = H.gy, gz = H.gz, X = H.x, Y = H.y, Z = H.z, leaf = M.tr + M.tg + M.tb > 0, mr = M.r, mg = M.g, mb = M.b, mtr = M.tr, mtg = M.tg, mtb = M.tb, msp = M.spec, mgl = M.gloss;
    const lit = (lx, ly, lz, tmax, lr, lg, lb, grp) => { const c = nx * lx + ny * ly + nz * lz; if(c <= 0 && !leaf) return; const f = c > 0, q = f ? e : -e; if(trace(X + gx * q, Y + gy * q, Z + gz * q, lx, ly, lz, tmax, true, SOLID)) return; const k = Math.abs(c); let R = lr * k * (f ? mr : mtr), g = lg * k * (f ? mg : mtg), B = lb * k * (f ? mb : mtb);
      if(msp > 0 && f){ let hx = lx - dx, hy = ly - dy, hz = lz - dz; const hl = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz), nh = Math.max(0, (nx * hx + ny * hy + nz * hz) * hl), vh = Math.max(0, -(dx * hx + dy * hy + dz * hz) * hl), s = msp * (.04 + .96 * Math.pow(1 - vh, 5)) * Math.pow(nh, mgl) * (mgl + 8) / 25 * k; R += lr * s; g += lg * s; B += lb * s; } put(grp, tr * R, tg * g, tb * B); };
    if(!(b === 0 && S.skipSun)){ const a = rnd() * 6.2831853, q = Math.sqrt(rnd()) * sun.size; const [u, v] = sun.frame, c = q * Math.cos(a), s = q * Math.sin(a); lit(sun.x + u[0] * c + v[0] * s, sun.y + u[1] * c + v[1] * s, sun.z + u[2] * c + v[2] * s, 1e9, sun.r, sun.g, sun.b, sun.grp); }
    /* lamps: light clusters in two sets (house and posts; fairy lights), one pick from each */
    for(const set of cl){ let sum = 0; const n = set.length; if(!n) continue; for(let i = 0; i < n; i++){ const L = set[i]; sum += L.i / ((L.x - X) ** 2 + (L.y - Y) ** 2 + (L.z - Z) ** 2 + L.r2); } if(sum < 2e-4) continue;
      let q = rnd() * sum, i = 0, pk = 0; for(; i < n; i++){ const L = set[i]; pk = L.i / ((L.x - X) ** 2 + (L.y - Y) ** 2 + (L.z - Z) ** 2 + L.r2); q -= pk; if(q <= 0) break; } const L = set[Math.min(i, n - 1)], P = L.pts, j = P ? ((rnd() * P.length / 3) | 0) * 3 : 0; let lx = (P ? P[j] : L.x) + (rnd() - .5) * L.s - X, ly = (P ? P[j + 1] : L.y) + (rnd() - .5) * L.s - Y, lz = (P ? P[j + 2] : L.z) + (rnd() - .5) * L.s - Z; const d2 = lx * lx + ly * ly + lz * lz, d = Math.sqrt(d2); if(d < .02) continue; const k = L.i / (d2 + .01) * sum / pk; lit(lx / d, ly / d, lz / d, d - .02, L.c[0] * k, L.c[1] * k, L.c[2] * k, L.g); }
    if(b === bounces) return 1;
    let side = 1; if(leaf){ const a = mr + mg + mb, c = mtr + mtg + mtb, p = a / (a + c); if(rnd() < p){ tr *= mr / p; tg *= mg / p; tb *= mb / p; } else { side = -1; tr *= mtr / (1 - p); tg *= mtg / (1 - p); tb *= mtb / (1 - p); } } else { tr *= mr; tg *= mg; tb *= mb; }
    if(tr + tg + tb < .01) return 1; const z = rnd() * 2 - 1, a = rnd() * 6.2831853, s = Math.sqrt(1 - z * z); dx = nx * side + s * Math.cos(a) * .999; dy = ny * side + s * Math.sin(a) * .999; dz = nz * side + z * .999; const l = 1 / (Math.sqrt(dx * dx + dy * dy + dz * dz) || 1); dx *= l; dy *= l; dz *= l; ox = X + gx * e * side; oy = Y + gy * e * side; oz = Z + gz * e * side; spec = false;
  }
  return 1;
}
/* what is stored per pixel and layer: groups*3 light, then alpha, albedo 3, normal 3, depth, sway, snow */
const EXTRA = 10;
if(typeof WorkerGlobalScope !== "undefined"){
  let S, W, HH, k, NG, ST, lay, irr, sky, cloud;
  const add = (B, o, G, a, f) => { for(let i = 0; i < NG * 3; i++) B[o + i] += G[i]; o += NG * 3; B[o] += a; if(f){ B[o + 1] += f.ar * a; B[o + 2] += f.ag * a; B[o + 3] += f.ab * a; B[o + 4] += f.nx * a; B[o + 5] += f.ny * a; B[o + 6] += f.nz * a; B[o + 7] += f.z * a; B[o + 8] += f.sway * a; B[o + 9] += f.snow * a; } };
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  self.onmessage = ev => { const d = ev.data;
    if(d.init){ importScripts(d.scene); useWorld(d.world); S = self.SCENE.setup(d.opts); S.lights = d.lights; ({ W, H: HH, k, lay, irr, sky, cloud } = d); NG = S.groups; ST = NG * 3 + EXTRA; return postMessage({ ready: 1 }); }
    const y = d.y; RS = (Math.imul(y + 1, 7919) ^ Math.imul(d.pass + 1, 104729)) | 0; const cam = S.cam;
    if(d.kind === "sky"){ const o = new Float64Array(3), c = new Float64Array(4); for(let x = 0; x < W; x++){ const X = (x + .5) / k, Y = (y + .5) / k, i = y * W + x; let dx = (X - cam.cx) / cam.f, dz = (cam.cy - Y) / cam.f; const l = 1 / Math.sqrt(dx * dx + 1 + dz * dz); S.sky(dx * l, l, dz * l, X, Y, o); S.clouds(dx * l, l, dz * l, X, Y, c, rnd); for(let q = 0; q < 3; q++) sky[i * 3 + q] = o[q]; for(let q = 0; q < 4; q++) cloud[i * 4 + q] = c[q]; } }
    else if(d.kind === "trace"){ const G = new Float64Array(NG * 3); for(let x = 0; x < W; x++){ const o = (y * W + x) * ST;
      for(let s = 0; s < d.spp; s++){ const px = (x + rnd() + rnd() - .5) / k, py = (y + rnd() + rnd() - .5) / k; let dx = (px - cam.cx) / cam.f, dy = 1, dz = (cam.cy - py) / cam.f; const l = 1 / Math.sqrt(dx * dx + 1 + dz * dz); dx *= l; dy *= l; dz *= l; const ox = cam.x, oy = cam.y, oz = cam.z;
        if(!trace(ox, oy, oz, dx, dy, dz, 1e9, false, 15)) continue; resolveHit(ox, oy, oz, dx, dy, dz); G.fill(0); let pane = H.mat === S.GLASS, tG = H.t;
        if(!pane) add(lay[0], o, G, pathL(S, ox, oy, oz, dx, dy, dz, 15, S.bounces, G, 1, FT, true, 0), FT) , G.fill(0);
        else { const id = (H.tri >> 1) + H.inst * 977, t = H.t, X = H.x, Y = H.y, Z = H.z; const f = S.frost(H); let nx = H.gx + (hash(id, 1) - .5) * .05 + .012 * noise3(X * 2.5, Y * 2.5, Z * 2.5), ny = H.gy + (hash(id, 2) - .5) * .05, nz = H.gz + (hash(id, 3) - .5) * .05 + .012 * noise3(X * 2.5, Y * 2.5 + 9, Z * 2.5);
          if((s + rnd()) / d.spp < f){ H.mat = S.FROST; add(lay[0], o, G, pathL(S, ox, oy, oz, dx, dy, dz, 15, S.bounces, G, 1, FT, true, 0), FT); G.fill(0); pane = false; }
          else { const q = 1 / Math.hypot(nx, ny, nz); nx *= q; ny *= q; nz *= q; const c = -(dx * nx + dy * ny + dz * nz); if(c > 0){ const F = Math.min(.9, (.045 + .955 * Math.pow(1 - c, 5)) * 1.75); if(rnd() < .4){ const rx = dx + 2 * c * nx, ry = dy + 2 * c * ny, rz = dz + 2 * c * nz; pathL(S, X + H.gx * .01, Y + H.gy * .01, Z + H.gz * .01, rx, ry, rz, 3, 1, G, F / .4, null, false, t); } FT.ar = FT.ag = FT.ab = 1; FT.nx = nx; FT.ny = ny; FT.nz = nz; FT.z = t; FT.sway = FT.snow = 0; add(lay[0], o, G, F, FT); G.fill(0); } } }
        /* and separately what the glass shows, even where ironwork covers it, so moving leaves have something behind */
        if(H.mat !== S.GLASS || !pane){ if(!trace(ox, oy, oz, dx, dy, dz, 1e9, false, GLASS_BIT)) continue; tG = H.t; } else { if(!trace(ox, oy, oz, dx, dy, dz, 1e9, false, GLASS_BIT)) continue; tG = H.t; }
        const ix = ox + dx * (tG + .02), iy = oy + dy * (tG + .02), iz = oz + dz * (tG + .02); const a = pathL(S, ix, iy, iz, dx, dy, dz, ORD | BULB, S.bounces, G, 1, FT, false, tG); if(a) add(lay[1], o, G, a, FT); } } }
    else if(d.kind === "bakev"){ /* light arriving at vertices: a white surface there, seen by the path tracer */
      const { vp, vn, vo } = d, G = new Float64Array(NG * 3), real = S.shade; S.shade = (m, h, t, b) => { if(b === 0){ m.r = m.g = m.b = 1; } else real(m, h, t, b); }; S.skipSun = true;
      for(let i = d.a; i < d.b; i++){ G.fill(0); const n = i * 3; for(let s = 0; s < d.spp; s++){ H.x = vp[n]; H.y = vp[n + 1]; H.z = vp[n + 2]; H.nx = H.gx = vn[n]; H.ny = H.gy = vn[n + 1]; H.nz = H.gz = vn[n + 2]; H.t = 300; H.mat = 0; pathL(S, 0, 0, 0, -H.gx, -H.gy, -H.gz, SOLID, 2, G, 1, null, true, 0); } for(let g = 0; g < NG * 3; g++) vo[i * NG * 3 + g] = G[g] / d.spp; }
      S.shade = real; S.skipSun = false; }
    else if(d.kind === "bakep"){ /* light passing through points in the air, sorted into six directions */
      const { vp, po } = d, G = new Float64Array(NG * 3), n = NG * 3; const put6 = (o, x, y, z, k) => { const w = [Math.max(0, x), Math.max(0, -x), Math.max(0, y), Math.max(0, -y), Math.max(0, z), Math.max(0, -z)]; for(let a = 0; a < 6; a++) if(w[a] > 0) for(let g = 0; g < n; g++) po[o + a * n + g] += G[g] * w[a] * k; };
      for(let i = d.a; i < d.b; i++){ const X = vp[i * 3], Y = vp[i * 3 + 1], Z = vp[i * 3 + 2], o = i * 6 * n; for(let s = 0; s < d.spp; s++){ const z = 1 - 2 * (s + rnd()) / d.spp, a = rnd() * 6.2831853, r = Math.sqrt(1 - z * z), dx = r * Math.cos(a), dy = r * Math.sin(a); G.fill(0); if(!trace(X, Y, Z, dx, dy, z, 1e9, false, SOLID)){ S.env(dx, dy, z, E3, false); G[0] = E3[0]; G[1] = E3[1]; G[2] = E3[2]; } else { resolveHit(X, Y, Z, dx, dy, z); pathL(S, X, Y, Z, dx, dy, z, SOLID, 1, G, 1, null, true, 0); } put6(o, dx, dy, z, 4 / d.spp);
          for(const set of S.lights){ let sum = 0; if(!set.length) continue; for(const L of set) sum += L.i / ((L.x - X) ** 2 + (L.y - Y) ** 2 + (L.z - Z) ** 2 + L.r2 + .15); if(sum < 1e-4) continue; let q = rnd() * sum, L = set[0], pk = 0; for(const c of set){ L = c; pk = c.i / ((c.x - X) ** 2 + (c.y - Y) ** 2 + (c.z - Z) ** 2 + c.r2 + .15); q -= pk; if(q <= 0) break; } const P = L.pts, j = P ? ((rnd() * P.length / 3) | 0) * 3 : 0; let lx = (P ? P[j] : L.x) - X, ly = (P ? P[j + 1] : L.y) - Y, lz = (P ? P[j + 2] : L.z) - Z; const d2 = lx * lx + ly * ly + lz * lz, l = Math.sqrt(d2) || 1; lx /= l; ly /= l; lz /= l; if(trace(X, Y, Z, lx, ly, lz, l - .03, true, SOLID)) continue; const k = L.i / (d2 + .15) * sum / pk; G.fill(0); G[L.g * 3] = L.c[0]; G[L.g * 3 + 1] = L.c[1]; G[L.g * 3 + 2] = L.c[2]; put6(o, lx, ly, lz, k / d.spp); } } } }
    else if(d.kind === "prep"){ /* light divided by colour of the surface: smooth, so it can be cleaned without blurring detail */
      for(const q of [0, 1]) for(let x = 0; x < W; x++){ const p = y * W + x, o = p * ST, a = lay[q][o + NG * 3], n = NG * 3; if(a > 0) for(let j = 1; j < EXTRA; j++) lay[q][o + n + j] /= a; const A = lay[q]; for(let g = 0; g < NG; g++) for(let c = 0; c < 3; c++) irr[q][0][p * n + g * 3 + c] = a > 0 ? A[o + g * 3 + c] / a / (A[o + n + 1 + c] + .03) : 0; } }
    else if(d.kind === "clean"){ const st = d.step, q = d.layer, A = lay[q], src = irr[q][d.src], dst = irr[q][1 - d.src], n = NG * 3, K = [.0625, .25, .375, .25, .0625], sum = new Float64Array(n), wg = new Float64Array(NG), lc = new Float64Array(NG), rel = d.rel;
      for(let x = 0; x < W; x++){ const p = y * W + x, o = p * ST + n, a = A[o]; if(!(a > 0)) { for(let i = 0; i < n; i++) dst[p * n + i] = 0; continue; } sum.fill(0); wg.fill(0); for(let g = 0; g < NG; g++) lc[g] = src[p * n + g * 3] + src[p * n + g * 3 + 1] + src[p * n + g * 3 + 2];
        for(let j = -2; j <= 2; j++){ const yy = y + j * st; if(yy < 0 || yy >= HH) continue; for(let i = -2; i <= 2; i++){ const xx = x + i * st; if(xx < 0 || xx >= W) continue; const r = yy * W + xx, u = r * ST + n, b = A[u]; if(!(b > 0)) continue; const dn = Math.abs(A[o + 4] - A[u + 4]) + Math.abs(A[o + 5] - A[u + 5]) + Math.abs(A[o + 6] - A[u + 6]), da = Math.abs(A[o + 1] - A[u + 1]) + Math.abs(A[o + 2] - A[u + 2]) + Math.abs(A[o + 3] - A[u + 3]), dz = Math.abs(A[o + 7] - A[u + 7]) / A[o + 7]; const w0 = K[i + 2] * K[j + 2] * Math.min(b, d.cnt) * Math.exp(-dn * 2.6 - da * 5 - dz * 40); if(w0 < 1e-4) continue;
            for(let g = 0; g < NG; g++){ const v = r * n + g * 3, l = src[v] + src[v + 1] + src[v + 2], w = w0 * Math.exp(-Math.abs(l - lc[g]) / (rel * (l + lc[g]) * .5 + .004)); sum[g * 3] += src[v] * w; sum[g * 3 + 1] += src[v + 1] * w; sum[g * 3 + 2] += src[v + 2] * w; wg[g] += w; } } }
        for(let g = 0; g < NG; g++) for(let c = 0; c < 3; c++) dst[p * n + g * 3 + c] = wg[g] > 0 ? sum[g * 3 + c] / wg[g] : src[p * n + g * 3 + c]; } }
    postMessage({ done: 1 }); };
}
