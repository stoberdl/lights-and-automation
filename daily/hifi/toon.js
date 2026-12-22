/* Worker for toon.html: one sharp look per sample. Per sample: mat, tag, normal 3, depth, sun, warm, place 3, glass */
"use strict";
importScripts("layered.js");
{ let S, W, HT, k, G, sun, cam; const lum = [];
self.onmessage = ev => { const d = ev.data;
  if(d.init){ importScripts(d.scene); useWorld(d.world); S = self.SCENE.setup(d.opts); ({ W, HT, k, G, sun, cam } = d); for(const set of d.lights) for(const L of set) lum.push(L); return postMessage(0); }
  const y = d.y, cp = Math.cos(cam.pitch || 0), sp = Math.sin(cam.pitch || 0);
  for(let x = 0; x < W; x++){ const o = (y * W + x) * 12, px = (x + .5) / k, py = (y + .5) / k; let dx = (px - cam.cx) / cam.f, dz = (cam.cy - py) / cam.f, dy = 1; const l = 1 / Math.hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l; let ox = cam.x, oy = cam.y, oz = cam.z, t0 = 0, glass = 0;
    G[o] = 0; G[o + 5] = 1e6;
    if(trace(ox, oy, oz, dx, dy, dz, 1e9, false, 4)){ resolveHit(ox, oy, oz, dx, dy, dz); glass = H.t; }
    if(!trace(ox, oy, oz, dx, dy, dz, 1e9, false, 11)){ G[o + 11] = glass; continue; }
    resolveHit(ox, oy, oz, dx, dy, dz); if(glass > H.t) glass = 0; const X = H.x, Y = H.y, Z = H.z, nx = H.nx, ny = H.ny, nz = H.nz, gx = H.gx, gy = H.gy, gz = H.gz, mat = H.mat, t = H.t, leaf = (mat >= 7 && mat <= 12) || mat === 14 || mat === 15 || mat === 16 || mat === 26 || mat === 27, e = .004 + t * 1e-5;
    G[o] = mat; G[o + 1] = H.tag; G[o + 2] = nx; G[o + 3] = ny; G[o + 4] = nz; G[o + 5] = t; G[o + 8] = X; G[o + 9] = Y; G[o + 10] = Z; G[o + 11] = glass;
    let w = 0, best = 0, bl = null; for(const L of lum){ const ax = L.x - X, ay = L.y - Y, az = L.z - Z, d2 = ax * ax + ay * ay + az * az + L.r2 + .05; if(d2 > 500) continue; const c = (nx * ax + ny * ay + nz * az) / Math.sqrt(d2), q = L.i / d2 * (leaf ? .35 + .65 * Math.abs(c) : Math.max(0, c * .85 + .15)); w += q; if(q > best){ best = q; bl = L; } }
    if(bl && best > .25 * w && best > .01 && mat !== 19){ let ax = bl.x - X, ay = bl.y - Y, az = bl.z - Z; const q = Math.hypot(ax, ay, az); ax /= q; ay /= q; az /= q; const s = gx * ax + gy * ay + gz * az > 0 ? e : -e; if(q > .3 && trace(X + gx * s, Y + gy * s, Z + gz * s, ax, ay, az, q - .25, true, 3)) w -= best * .8; }
    G[o + 7] = w; let c = nx * sun[0] + ny * sun[1] + nz * sun[2]; if(leaf) c = Math.abs(c) * .7 + .3; if(c > 0){ const s = gx * sun[0] + gy * sun[1] + gz * sun[2] > 0 ? e : -e; if(trace(X + gx * s, Y + gy * s, Z + gz * s, sun[0], sun[1], sun[2], 1e9, true, 3)) c = 0; } G[o + 6] = c; }
  postMessage(0); }; }
