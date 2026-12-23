"use strict";
self.LAYERED = 1; importScripts("/hifi/engine.js"); let Q, NM = 255 - 4 - 16; const A = [0, 0, 0];
const env = (dx, dy, dz) => { const P = Q.P, k = clamp((dz + .02) / .9, 0, 1), s = dz < -.02 ? 0 : 1; if(Q.interior && dy < 0){ for(let c = 0; c < 3; c++) A[c] = P.room[c]; return; } for(let c = 0; c < 3; c++) A[c] = s ? lerp(P.low[c], P.high[c], Math.sqrt(k)) : P.low[c] * .25; };
onmessage = e => { const d = e.data; if(d.init){ Q = d; useWorld(d.world); return postMessage({ ready: 1 }); }
  const { W, H: HH, out, cam, P, lamps, alb } = Q, y = d.y, T = [1, 1, 1], R = [0, 0, 0, 0, 0, 0], sun = P.sun; RS = (Math.imul(y + 1, 7919) ^ Math.imul(d.p + 1, 104729)) | 0;
  for(let x = 0; x < W; x++){ const o = (y * W + x) * 12; for(let s = 0; s < d.spp; s++){
    const c0 = d.p === 0 && s === 0, sx = ((x + (c0 ? .5 : rnd())) / W * 2560 - 1280) / cam.F, sz = (cam.cy - (y + (c0 ? .5 : rnd())) / HH * 720) / cam.F; let dx = cam.f[0] + cam.r[0] * sx, dy = cam.f[1] + cam.r[1] * sx, dz = sz, l = 1 / Math.hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l; let ox = cam.e[0], oy = cam.e[1], oz = cam.e[2]; T[0] = T[1] = T[2] = 1; R.fill(0);
    for(let b = 0; b < 5; b++){ if(!trace(ox, oy, oz, dx, dy, dz, 1e9, false, NM)){ if(b){ env(dx, dy, dz); for(let c = 0; c < 3; c++) R[c] += T[c] * Math.min(4, A[c]); } break; }
      resolveHit(ox, oy, oz, dx, dy, dz); if(c0 && !b){ out[o + 6] = H.nx; out[o + 7] = H.ny; out[o + 8] = H.nz; out[o + 9] = H.t * (dx * cam.f[0] + dy * cam.f[1]); }
      if(b){ const a = alb[H.mat]; for(let c = 0; c < 3; c++) T[c] *= a[c]; if(b > 1){ const m = Math.max(T[0], T[1], T[2]); if(rnd() > m) break; for(let c = 0; c < 3; c++) T[c] /= m; } }
      const nx = H.nx, ny = H.ny, nz = H.nz, X = H.x + H.gx * 3e-3, Y = H.y + H.gy * 3e-3, Z = H.z + H.gz * 3e-3;
      { const a = rnd() * 6.2832, q = Math.sqrt(rnd()) * P.soft; let ux = sun[0] + q * Math.cos(a), uy = sun[1] + q * Math.sin(a) * .7, uz = sun[2] + q * Math.sin(a) * .7; const k = nx * ux + ny * uy + nz * uz; if(k > 0 && P.sunC[1] > 0 && !trace(X, Y, Z, ux, uy, uz, 1e9, true, NM)) for(let c = 0; c < 3; c++) R[c] += T[c] * P.sunC[c] * k; }
      if(lamps.length){ let sum = 0; for(const L of lamps) sum += L.i / ((L.x - X) ** 2 + (L.y - Y) ** 2 + (L.z - Z) ** 2 + L.r2 + .05); let q = rnd() * sum, i = 0; for(; i < lamps.length - 1; i++){ const L = lamps[i]; q -= L.i / ((L.x - X) ** 2 + (L.y - Y) ** 2 + (L.z - Z) ** 2 + L.r2 + .05); if(q <= 0) break; }
        const L = lamps[i], j = L.fire ? .3 : .12; let vx = L.x + (rnd() - .5) * j - X, vy = L.y + (rnd() - .5) * j - Y, vz = L.z + (rnd() - .5) * j - Z; const D = Math.hypot(vx, vy, vz); vx /= D; vy /= D; vz /= D; const k = nx * vx + ny * vy + nz * vz; if(k > 0 && D > .02 && (D < .3 || !trace(X, Y, Z, vx, vy, vz, D - .22, true, NM))){ const g = L.fire ? 3 : 0; for(let c = 0; c < 3; c++) R[g + c] += Math.min(6, T[c] * sum * k * P.lampK) * P.lamp[c] * L.tint[c]; } }
      const z = rnd() * 2 - 1, a = rnd() * 6.2831853, s1 = Math.sqrt(1 - z * z); dx = nx + s1 * Math.cos(a) * .999; dy = ny + s1 * Math.sin(a) * .999; dz = nz + z * .999; l = 1 / (Math.hypot(dx, dy, dz) || 1); dx *= l; dy *= l; dz *= l; ox = X; oy = Y; oz = Z; }
    for(let c = 0; c < 6; c++) out[o + c] += Math.min(8, R[c]); } }
  postMessage({ done: y }); };
