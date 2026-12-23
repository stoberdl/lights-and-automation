/* A small CPU path tracer for the bar's backgrounds. Plain JavaScript, no dependencies: it runs in the
   headless Chromium that already takes the bar's screenshots, one web worker per core.
   World: metres, x right, y away from the viewer, z up.
   render.html builds the scene once (Builder), shares it with the workers, and develops the result.
   A scene file sets self.SCENE; see scenes/stonehenge.js.                                            */
"use strict";

/* ------------------------------------------------------------ random + noise */
function mulberry(a){ return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const PERM = new Uint8Array(512), GX = new Float32Array(256), GY = new Float32Array(256), GZ = new Float32Array(256);
{ const r = mulberry(90210), p = [...Array(256).keys()];
  for(let i = 255; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for(let i = 0; i < 512; i++) PERM[i] = p[i & 255];
  for(let i = 0; i < 256; i++){ const z = r() * 2 - 1, a = r() * 6.2831853, s = Math.sqrt(1 - z * z); GX[i] = s * Math.cos(a); GY[i] = s * Math.sin(a); GZ[i] = z; } }
/* gradient noise, about -1..1 */
function noise3(x, y, z){
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  x -= xi; y -= yi; z -= zi;
  const X = xi & 255, Y = yi & 255, Z = zi & 255;
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10);
  const A = PERM[X] + Y, B = PERM[(X + 1) & 255] + Y;
  const AA = PERM[A & 255] + Z, AB = PERM[(A + 1) & 255] + Z, BA = PERM[B & 255] + Z, BB = PERM[(B + 1) & 255] + Z;
  const a = PERM[AA & 255], b = PERM[BA & 255], c = PERM[AB & 255], d = PERM[BB & 255];
  const e = PERM[(AA + 1) & 255], f = PERM[(BA + 1) & 255], g = PERM[(AB + 1) & 255], h = PERM[(BB + 1) & 255];
  const x1 = x - 1, y1 = y - 1, z1 = z - 1;
  const n0 = GX[a] * x + GY[a] * y + GZ[a] * z,   n1 = GX[b] * x1 + GY[b] * y + GZ[b] * z;
  const n2 = GX[c] * x + GY[c] * y1 + GZ[c] * z,  n3 = GX[d] * x1 + GY[d] * y1 + GZ[d] * z;
  const n4 = GX[e] * x + GY[e] * y + GZ[e] * z1,  n5 = GX[f] * x1 + GY[f] * y + GZ[f] * z1;
  const n6 = GX[g] * x + GY[g] * y1 + GZ[g] * z1, n7 = GX[h] * x1 + GY[h] * y1 + GZ[h] * z1;
  const p = n0 + u * (n1 - n0), q = n2 + u * (n3 - n2), s = n4 + u * (n5 - n4), t = n6 + u * (n7 - n6);
  const l = p + v * (q - p), m = s + v * (t - s);
  return (l + w * (m - l)) * 1.5;
}
function fbm(x, y, z, oct){ let a = .5, s = 0; for(let i = 0; i < oct; i++){ s += a * noise3(x, y, z); x = x * 2.03 + 11.3; y = y * 2.03 + 4.7; z = z * 2.03 + 7.9; a *= .5; } return s; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------------------------- BVH */
/* boxes: Float32Array 6 per primitive. Returns {nodes (8 per node), order}. */
function buildBVH(boxes, n, leaf){
  const order = new Uint32Array(n); for(let i = 0; i < n; i++) order[i] = i;
  const cen = new Float32Array(n * 3);
  for(let i = 0; i < n; i++) for(let k = 0; k < 3; k++) cen[i * 3 + k] = (boxes[i * 6 + k] + boxes[i * 6 + 3 + k]) * .5;
  const F = new Float32Array(Math.max(2, 2 * n) * 8), I = new Int32Array(F.buffer);
  const BN = 14, bb = new Float64Array(BN * 6), bc = new Int32Array(BN), ra = new Float64Array(BN);
  let used = 1; const st = [0, 0, n];
  const area = (a, b, c) => a * b + b * c + c * a;
  while(st.length){
    const cnt = st.pop(), first = st.pop(), node = st.pop(), o = node * 8;
    let x0 = 1e30, y0 = 1e30, z0 = 1e30, x1 = -1e30, y1 = -1e30, z1 = -1e30;
    let cx0 = 1e30, cy0 = 1e30, cz0 = 1e30, cx1 = -1e30, cy1 = -1e30, cz1 = -1e30;
    for(let i = first; i < first + cnt; i++){
      const p = order[i], q = p * 6, c = p * 3;
      if(boxes[q] < x0) x0 = boxes[q]; if(boxes[q + 1] < y0) y0 = boxes[q + 1]; if(boxes[q + 2] < z0) z0 = boxes[q + 2];
      if(boxes[q + 3] > x1) x1 = boxes[q + 3]; if(boxes[q + 4] > y1) y1 = boxes[q + 4]; if(boxes[q + 5] > z1) z1 = boxes[q + 5];
      if(cen[c] < cx0) cx0 = cen[c]; if(cen[c] > cx1) cx1 = cen[c];
      if(cen[c + 1] < cy0) cy0 = cen[c + 1]; if(cen[c + 1] > cy1) cy1 = cen[c + 1];
      if(cen[c + 2] < cz0) cz0 = cen[c + 2]; if(cen[c + 2] > cz1) cz1 = cen[c + 2];
    }
    F[o] = x0; F[o + 1] = y0; F[o + 2] = z0; F[o + 3] = x1; F[o + 4] = y1; F[o + 5] = z1;
    I[o + 6] = first; I[o + 7] = cnt;
    if(cnt <= leaf) continue;
    let best = 1e30, bAxis = -1, bSplit = 0;
    for(let ax = 0; ax < 3; ax++){
      const lo = ax === 0 ? cx0 : ax === 1 ? cy0 : cz0, hi = ax === 0 ? cx1 : ax === 1 ? cy1 : cz1;
      if(hi - lo < 1e-7) continue;
      const k = BN * .9999 / (hi - lo);
      for(let b = 0; b < BN; b++){ bc[b] = 0; for(let j = 0; j < 3; j++){ bb[b * 6 + j] = 1e30; bb[b * 6 + 3 + j] = -1e30; } }
      for(let i = first; i < first + cnt; i++){
        const p = order[i], q = p * 6, b = Math.min(BN - 1, ((cen[p * 3 + ax] - lo) * k) | 0), t = b * 6; bc[b]++;
        if(boxes[q] < bb[t]) bb[t] = boxes[q]; if(boxes[q + 1] < bb[t + 1]) bb[t + 1] = boxes[q + 1]; if(boxes[q + 2] < bb[t + 2]) bb[t + 2] = boxes[q + 2];
        if(boxes[q + 3] > bb[t + 3]) bb[t + 3] = boxes[q + 3]; if(boxes[q + 4] > bb[t + 4]) bb[t + 4] = boxes[q + 4]; if(boxes[q + 5] > bb[t + 5]) bb[t + 5] = boxes[q + 5];
      }
      let a0 = 1e30, a1 = 1e30, a2 = 1e30, b0 = -1e30, b1 = -1e30, b2 = -1e30, c = 0;
      for(let b = BN - 1; b > 0; b--){ const t = b * 6; c += bc[b];
        a0 = Math.min(a0, bb[t]); a1 = Math.min(a1, bb[t + 1]); a2 = Math.min(a2, bb[t + 2]); b0 = Math.max(b0, bb[t + 3]); b1 = Math.max(b1, bb[t + 4]); b2 = Math.max(b2, bb[t + 5]);
        ra[b] = c ? c * area(b0 - a0, b1 - a1, b2 - a2) : 0; }
      a0 = a1 = a2 = 1e30; b0 = b1 = b2 = -1e30; c = 0;
      for(let b = 0; b < BN - 1; b++){ const t = b * 6; c += bc[b];
        a0 = Math.min(a0, bb[t]); a1 = Math.min(a1, bb[t + 1]); a2 = Math.min(a2, bb[t + 2]); b0 = Math.max(b0, bb[t + 3]); b1 = Math.max(b1, bb[t + 4]); b2 = Math.max(b2, bb[t + 5]);
        if(!c || c === cnt) continue;
        const s = c * area(b0 - a0, b1 - a1, b2 - a2) + ra[b + 1];
        if(s < best){ best = s; bAxis = ax; bSplit = lo + (b + 1) / k; } }
    }
    let i = first, j = first + cnt - 1;
    if(bAxis >= 0) while(i <= j){ if(cen[order[i] * 3 + bAxis] < bSplit) i++; else { const t = order[i]; order[i] = order[j]; order[j] = t; j--; } }
    let nl = i - first;
    if(nl === 0 || nl === cnt) nl = cnt >> 1;
    const L = used; used += 2;
    I[o + 6] = L; I[o + 7] = 0;
    st.push(L, first, nl, L + 1, first + nl, cnt - nl);
  }
  return { nodes: F.slice(0, used * 8), order };
}

/* --------------------------------------------------------------- builder */
class Mesh {
  constructor(){ this.v = []; this.t = []; }
  vert(x, y, z){ this.v.push(x, y, z); return this.v.length / 3 - 1; }
  tri(a, b, c){ this.t.push(a, b, c); }
}
class Builder {
  constructor(){ this.meshes = []; this.inst = []; }
  mesh(m, mat, mask = 1){ this.meshes.push({ v: m.v, t: m.t, mat, mask }); return this.meshes.length - 1; }
  place(mesh, x = 0, y = 0, z = 0, rot = 0, s = 1, tag = 0){ this.inst.push([mesh, x, y, z, Math.cos(rot), Math.sin(rot), s, tag]); }
  finish(log){
    const sab = (T, n) => new T(new SharedArrayBuffer(Math.max(8, n * T.BYTES_PER_ELEMENT)));
    let nt = 0, nv = 0; for(const m of this.meshes){ nt += m.t.length / 3; nv += m.v.length / 3; }
    const TRI = sab(Float32Array, nt * 9), IDX = sab(Uint32Array, nt * 3), NRM = sab(Float32Array, nv * 3), parts = [];
    const ROOT = sab(Int32Array, this.meshes.length * 3);
    let tb = 0, vb = 0, nb = 0; const mb = [];
    this.meshes.forEach((m, mi) => {
      const n = m.t.length / 3, box = new Float32Array(n * 6), v = m.v, N = new Float32Array(v.length);
      for(let i = 0; i < n; i++){
        const a = m.t[i * 3] * 3, b = m.t[i * 3 + 1] * 3, c = m.t[i * 3 + 2] * 3;
        for(let k = 0; k < 3; k++){ box[i * 6 + k] = Math.min(v[a + k], v[b + k], v[c + k]) - 1e-5; box[i * 6 + 3 + k] = Math.max(v[a + k], v[b + k], v[c + k]) + 1e-5; }
        const ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2];
        const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
        for(const q of [a, b, c]){ N[q] += nx; N[q + 1] += ny; N[q + 2] += nz; }
      }
      for(let i = 0; i < N.length; i += 3){ const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; NRM[vb * 3 + i] = N[i] / l; NRM[vb * 3 + i + 1] = N[i + 1] / l; NRM[vb * 3 + i + 2] = N[i + 2] / l; }
      const { nodes, order } = buildBVH(box, n, 3), I = new Int32Array(nodes.buffer, nodes.byteOffset, nodes.length);
      let bx = nodes.slice(0, 6); mb.push(bx);
      for(let i = 0; i < nodes.length; i += 8) I[i + 6] += I[i + 7] ? tb : nb;
      for(let i = 0; i < n; i++){
        const s = order[i], a = m.t[s * 3], b = m.t[s * 3 + 1], c = m.t[s * 3 + 2], o = (tb + i) * 9;
        for(let k = 0; k < 3; k++){ TRI[o + k] = v[a * 3 + k]; TRI[o + 3 + k] = v[b * 3 + k] - v[a * 3 + k]; TRI[o + 6 + k] = v[c * 3 + k] - v[a * 3 + k]; }
        IDX[(tb + i) * 3] = a + vb; IDX[(tb + i) * 3 + 1] = b + vb; IDX[(tb + i) * 3 + 2] = c + vb;
      }
      ROOT[mi * 3] = nb; ROOT[mi * 3 + 1] = m.mat; ROOT[mi * 3 + 2] = m.mask;
      parts.push(nodes); nb += nodes.length / 8; tb += n; vb += v.length / 3;
      m.v = m.t = null;
    });
    const NODE = sab(Float32Array, nb * 8); let o = 0; const NI = new Int32Array(NODE.buffer);
    for(const p of parts){ NI.set(new Int32Array(p.buffer, p.byteOffset, p.length), o); o += p.length; }
    const ni = this.inst.length, ibox = new Float32Array(ni * 6);
    this.inst.forEach((q, i) => {
      const [m, x, y, z, c, s, k] = q, b = mb[m]; let X0 = 1e30, Y0 = 1e30, X1 = -1e30, Y1 = -1e30;
      for(const lx of [b[0], b[3]]) for(const ly of [b[1], b[4]]){ const wx = x + k * (c * lx - s * ly), wy = y + k * (s * lx + c * ly); X0 = Math.min(X0, wx); X1 = Math.max(X1, wx); Y0 = Math.min(Y0, wy); Y1 = Math.max(Y1, wy); }
      ibox.set([X0 - 1e-4, Y0 - 1e-4, z + k * b[2] - 1e-4, X1 + 1e-4, Y1 + 1e-4, z + k * b[5] + 1e-4], i * 6);
    });
    const top = buildBVH(ibox, ni, 1), TOP = sab(Float32Array, top.nodes.length), TI = new Int32Array(TOP.buffer);
    TI.set(new Int32Array(top.nodes.buffer, top.nodes.byteOffset, top.nodes.length));
    const INST = sab(Float32Array, ni * 8);
    for(let i = 0; i < ni; i++) INST.set(this.inst[top.order[i]], i * 8);
    log && log(`${(nt / 1e6).toFixed(2)}M triangles, ${ni} instances`);
    return { TRI, IDX, NRM, NODE, TOP, INST, ROOT };
  }
}

/* --------------------------------------------------------------- tracing */
let TRI, IDX, NRM, NODE, NODEI, TOP, TOPI, INST, ROOT;
function useWorld(w){ ({ TRI, IDX, NRM, NODE, TOP, INST, ROOT } = w); NODEI = new Int32Array(NODE.buffer); TOPI = new Int32Array(TOP.buffer); }
const H = { t: 0, tri: 0, inst: 0, u: 0, v: 0, mat: 0, tag: 0, x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, gx: 0, gy: 0, gz: 0, lz: 0 };
const ST1 = new Int32Array(96), ST2 = new Int32Array(96), SD1 = new Float64Array(96), SD2 = new Float64Array(96);
/* Closest hit into H (returns true/false); any=true stops at the first hit. */
/* mask picks which kinds of mesh the ray can see (bits given to Builder.mesh). */
function trace(ox, oy, oz, dx, dy, dz, tmax, any, mask = 255){
  if(Math.abs(dx) < 1e-9) dx = 1e-9; if(Math.abs(dy) < 1e-9) dy = 1e-9; if(Math.abs(dz) < 1e-9) dz = 1e-9;
  const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let hit = false, sp = 0, best = tmax; ST1[sp] = 0; SD1[sp++] = 0;
  while(sp){
    let n = ST1[--sp]; if(SD1[sp] >= best) continue;
    for(;;){
      const o = n * 8, cnt = TOPI[o + 7];
      if(cnt){
        for(let q = TOPI[o + 6], e = q + cnt; q < e; q++){
          const j = q * 8, mesh = INST[j]; if(!(ROOT[mesh * 3 + 2] & mask)) continue; const c = INST[j + 4], s = INST[j + 5], k = 1 / INST[j + 6];
          const rx = ox - INST[j + 1], ry = oy - INST[j + 2], rz = oz - INST[j + 3];
          const lx = (c * rx + s * ry) * k, ly = (c * ry - s * rx) * k, lz = rz * k;
          let ex = (c * dx + s * dy) * k, ey = (c * dy - s * dx) * k; const ez = dz * k;
          if(Math.abs(ex) < 1e-12) ex = 1e-12; if(Math.abs(ey) < 1e-12) ey = 1e-12;
          const jx = 1 / ex, jy = 1 / ey, jz = 1 / ez;
          let sq = 0; ST2[sq] = ROOT[mesh * 3]; SD2[sq++] = 0;
          while(sq){
            let m = ST2[--sq]; if(SD2[sq] >= best) continue;
            for(;;){
              const p = m * 8, tc = NODEI[p + 7];
              if(tc){
                for(let t = NODEI[p + 6], te = t + tc; t < te; t++){
                  const a = t * 9, e1x = TRI[a + 3], e1y = TRI[a + 4], e1z = TRI[a + 5], e2x = TRI[a + 6], e2y = TRI[a + 7], e2z = TRI[a + 8];
                  const px = ey * e2z - ez * e2y, py = ez * e2x - ex * e2z, pz = ex * e2y - ey * e2x, det = e1x * px + e1y * py + e1z * pz;
                  if(det === 0) continue; const f = 1 / det, sx = lx - TRI[a], sy = ly - TRI[a + 1], sz = lz - TRI[a + 2], u = f * (sx * px + sy * py + sz * pz);
                  if(u < 0 || u > 1) continue; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (ex * qx + ey * qy + ez * qz);
                  if(v < 0 || u + v > 1) continue; const d = f * (e2x * qx + e2y * qy + e2z * qz);
                  if(d > 1e-4 && d < best){ if(any) return true; best = d; hit = true; H.t = d; H.tri = t; H.inst = q; H.u = u; H.v = v; }
                }
                break;
              }
              const L = NODEI[p + 6], l = L * 8, r = l + 8;
              let a = (NODE[l] - lx) * jx, b = (NODE[l + 3] - lx) * jx, t0 = a < b ? a : b, t1 = a < b ? b : a;
              a = (NODE[l + 1] - ly) * jy; b = (NODE[l + 4] - ly) * jy; if(a > b){ const h = a; a = b; b = h; } if(a > t0) t0 = a; if(b < t1) t1 = b;
              a = (NODE[l + 2] - lz) * jz; b = (NODE[l + 5] - lz) * jz; if(a > b){ const h = a; a = b; b = h; } if(a > t0) t0 = a; if(b < t1) t1 = b;
              const hl = t1 >= t0 && t1 > 0 && t0 < best;
              a = (NODE[r] - lx) * jx; b = (NODE[r + 3] - lx) * jx; let r0 = a < b ? a : b, r1 = a < b ? b : a;
              a = (NODE[r + 1] - ly) * jy; b = (NODE[r + 4] - ly) * jy; if(a > b){ const h = a; a = b; b = h; } if(a > r0) r0 = a; if(b < r1) r1 = b;
              a = (NODE[r + 2] - lz) * jz; b = (NODE[r + 5] - lz) * jz; if(a > b){ const h = a; a = b; b = h; } if(a > r0) r0 = a; if(b < r1) r1 = b;
              const hr = r1 >= r0 && r1 > 0 && r0 < best;
              if(hl && hr){ if(t0 < r0){ ST2[sq] = L + 1; SD2[sq++] = r0; m = L; } else { ST2[sq] = L; SD2[sq++] = t0; m = L + 1; } }
              else if(hl) m = L; else if(hr) m = L + 1; else break;
            }
          }
        }
        break;
      }
      const L = TOPI[o + 6], l = L * 8, r = l + 8;
      let a = (TOP[l] - ox) * ix, b = (TOP[l + 3] - ox) * ix, t0 = a < b ? a : b, t1 = a < b ? b : a;
      a = (TOP[l + 1] - oy) * iy; b = (TOP[l + 4] - oy) * iy; if(a > b){ const h = a; a = b; b = h; } if(a > t0) t0 = a; if(b < t1) t1 = b;
      a = (TOP[l + 2] - oz) * iz; b = (TOP[l + 5] - oz) * iz; if(a > b){ const h = a; a = b; b = h; } if(a > t0) t0 = a; if(b < t1) t1 = b;
      const hl = t1 >= t0 && t1 > 0 && t0 < best;
      a = (TOP[r] - ox) * ix; b = (TOP[r + 3] - ox) * ix; let r0 = a < b ? a : b, r1 = a < b ? b : a;
      a = (TOP[r + 1] - oy) * iy; b = (TOP[r + 4] - oy) * iy; if(a > b){ const h = a; a = b; b = h; } if(a > r0) r0 = a; if(b < r1) r1 = b;
      a = (TOP[r + 2] - oz) * iz; b = (TOP[r + 5] - oz) * iz; if(a > b){ const h = a; a = b; b = h; } if(a > r0) r0 = a; if(b < r1) r1 = b;
      const hr = r1 >= r0 && r1 > 0 && r0 < best;
      if(hl && hr){ if(t0 < r0){ ST1[sp] = L + 1; SD1[sp++] = r0; n = L; } else { ST1[sp] = L; SD1[sp++] = t0; n = L + 1; } }
      else if(hl) n = L; else if(hr) n = L + 1; else break;
    }
  }
  return hit;
}
/* position, shading normal (n) and geometric normal (g), both turned toward the viewer */
function resolveHit(ox, oy, oz, dx, dy, dz){
  const j = H.inst * 8, mesh = INST[j], c = INST[j + 4], s = INST[j + 5], a = H.tri * 9, i = H.tri * 3, w = 1 - H.u - H.v;
  H.mat = ROOT[mesh * 3 + 1]; H.tag = INST[j + 7]; H.x = ox + dx * H.t; H.y = oy + dy * H.t; H.z = oz + dz * H.t; H.lz = (H.z - INST[j + 3]) / INST[j + 6];
  let gx = TRI[a + 4] * TRI[a + 8] - TRI[a + 5] * TRI[a + 7], gy = TRI[a + 5] * TRI[a + 6] - TRI[a + 3] * TRI[a + 8], gz = TRI[a + 3] * TRI[a + 7] - TRI[a + 4] * TRI[a + 6];
  let l = 1 / (Math.sqrt(gx * gx + gy * gy + gz * gz) || 1), X = (c * gx - s * gy) * l, Y = (s * gx + c * gy) * l, Z = gz * l;
  if(X * dx + Y * dy + Z * dz > 0){ X = -X; Y = -Y; Z = -Z; } H.gx = X; H.gy = Y; H.gz = Z;
  const A = IDX[i] * 3, B = IDX[i + 1] * 3, C = IDX[i + 2] * 3;
  const nx = NRM[A] * w + NRM[B] * H.u + NRM[C] * H.v, ny = NRM[A + 1] * w + NRM[B + 1] * H.u + NRM[C + 1] * H.v, nz = NRM[A + 2] * w + NRM[B + 2] * H.u + NRM[C + 2] * H.v;
  X = c * nx - s * ny; Y = s * nx + c * ny; Z = nz;
  if(X * H.gx + Y * H.gy + Z * H.gz < 0){ X = -X; Y = -Y; Z = -Z; }
  l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1); H.nx = X * l; H.ny = Y * l; H.nz = Z * l;
}

/* ---------------------------------------------------------- path tracing */
/* The scene's shade(M) fills M from H: r,g,b albedo; tr,tg,tb light let through (leaves); nx,ny,nz;
   er,eg,eb glow; mirror 0..1 (water); spec sun glint strength.                                        */
const M = { r: 0, g: 0, b: 0, tr: 0, tg: 0, tb: 0, nx: 0, ny: 0, nz: 0, er: 0, eg: 0, eb: 0, mirror: 0, spec: 0, gloss: 20 };
const E3 = new Float64Array(3);
let RS = 1; const rnd = () => { RS = (RS + 0x6D2B79F5) | 0; let t = Math.imul(RS ^ (RS >>> 15), 1 | RS); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const OUT = new Float64Array(4);
function samplePath(S, px, py, bounces){
  const cam = S.cam, sun = S.sun, haze = S.haze, lamps = S.lamps;
  let ox = cam.x, oy = cam.y, oz = cam.z, dx = (px - cam.cx) / cam.f, dy = 1, dz = (cam.cy - py) / cam.f;
  let l = 1 / Math.sqrt(dx * dx + 1 + dz * dz); dx *= l; dy *= l; dz *= l;
  let R = 0, G = 0, B = 0, tr = 1, tg = 1, tb = 1, spec = false; OUT[3] = 0;
  for(let b = 0; b <= bounces; b++){
    if(!trace(ox, oy, oz, dx, dy, dz, 1e9, false)){
      if(b === 0){ OUT[0] = OUT[1] = OUT[2] = 0; return; }
      S.env(dx, dy, dz, E3, spec); R += tr * E3[0]; G += tg * E3[1]; B += tb * E3[2]; break;
    }
    resolveHit(ox, oy, oz, dx, dy, dz);
    const t = H.t;
    if(b === 0){
      OUT[3] = 1;
      /* haze between the viewer and the hit, one random point per sample: this is what draws light shafts */
      const near = Math.min(t, haze.reach), T0 = haze.near * near, T1 = haze.far * t, tt = rnd() * near;
      const hx = ox + dx * tt, hy = oy + dy * tt, hz = oz + dz * tt, hx1 = H.x, hy1 = H.y, hz1 = H.z;
      const cs = dx * sun.x + dy * sun.y + dz * sun.z, g = haze.g, ph = (1 - g * g) / Math.pow(1 + g * g - 2 * g * cs, 1.5) * haze.gain;
      const sv = { t, tri: H.tri, inst: H.inst, u: H.u, v: H.v };
      const lit = trace(hx, hy, hz, sun.x, sun.y, sun.z, 1e9, true) ? 0 : 1;
      Object.assign(H, sv);
      const dens = Math.exp(-Math.max(0, hz) / haze.height) * T0, k = dens * Math.exp(-haze.near * tt);
      R += k * (sun.r * ph * lit + haze.ar); G += k * (sun.g * ph * lit + haze.ag); B += k * (sun.b * ph * lit + haze.ab);
      if(lamps.length){ const i = (rnd() * lamps.length) | 0, L = lamps[i], q = lamps.length * L.i * haze.lamp * dens / (.15 + (L.x - hx) ** 2 + (L.y - hy) ** 2 + (L.z - hz) ** 2); R += q * sun.lr; G += q * sun.lg; B += q * sun.lb; }
      const f0 = Math.exp(-dens), f1 = Math.exp(-T1); S.hazeColor(dx, dz, E3);
      R += f0 * (1 - f1) * E3[0]; G += f0 * (1 - f1) * E3[1]; B += f0 * (1 - f1) * E3[2]; tr = tg = tb = f0 * f1;
    }
    M.er = M.eg = M.eb = M.mirror = M.spec = M.tr = M.tg = M.tb = 0; M.nx = H.nx; M.ny = H.ny; M.nz = H.nz;
    S.shade(M, H, t, b);
    if(b === 0 || spec){ R += tr * M.er; G += tg * M.eg; B += tb * M.eb; }
    let nx = M.nx, ny = M.ny, nz = M.nz; const X = H.x + H.gx * 2e-3, Y = H.y + H.gy * 2e-3, Z = H.z + H.gz * 2e-3, X2 = H.x - H.gx * 2e-3, Y2 = H.y - H.gy * 2e-3, Z2 = H.z - H.gz * 2e-3;
    if(M.mirror > 0){
      const cs = Math.max(0, -(dx * nx + dy * ny + dz * nz)), F = (.03 + .97 * Math.pow(1 - cs, 5)) * M.mirror;
      if(rnd() < F){ const k = 2 * (dx * nx + dy * ny + dz * nz); dx -= k * nx; dy -= k * ny; dz = Math.abs(dz - k * nz) + 1e-4; ox = X; oy = Y; oz = Z; spec = true; continue; }
    }
    spec = false;
    const leaf = M.tr + M.tg + M.tb > 0;
    /* sun or moon */
    { const a = rnd() * 6.2831853, q = Math.sqrt(rnd()) * sun.size; const sx = sun.x + q * Math.cos(a), sy = sun.y, sz = sun.z + q * Math.sin(a), c = nx * sx + ny * sy + nz * sz;
      if(c > 0 ? true : leaf){ const f = c > 0;
        if(!trace(f ? X : X2, f ? Y : Y2, f ? Z : Z2, sx, sy, sz, 1e9, true)){
          const k = Math.abs(c); R += tr * sun.r * k * (f ? M.r : M.tr); G += tg * sun.g * k * (f ? M.g : M.tg); B += tb * sun.b * k * (f ? M.b : M.tb);
          if(M.spec > 0 && f){ let hx = sx - dx, hy = sy - dy, hz = sz - dz; const hl = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz), nh = Math.max(0, (nx * hx + ny * hy + nz * hz) * hl), vh = Math.max(0, -(dx * hx + dy * hy + dz * hz) * hl);
            const s = M.spec * (.04 + .96 * Math.pow(1 - vh, 5)) * Math.pow(nh, M.gloss) * (M.gloss + 8) / 25 * k; R += tr * sun.r * s; G += tg * sun.g * s; B += tb * sun.b * s; }
        } } }
    /* lanterns: pick one in proportion to what it could give here */
    if(lamps.length){ let sum = 0; const wx = X, wy = Y, wz = Z;
      for(let i = 0; i < lamps.length; i++){ const L = lamps[i], d2 = (L.x - wx) ** 2 + (L.y - wy) ** 2 + (L.z - wz) ** 2; sum += L.i / (d2 + .02); }
      let q = rnd() * sum, i = 0; for(; i < lamps.length - 1; i++){ const L = lamps[i]; q -= L.i / ((L.x - wx) ** 2 + (L.y - wy) ** 2 + (L.z - wz) ** 2 + .02); if(q <= 0) break; }
      const L = lamps[i]; let sx = L.x + (rnd() - .5) * .08 - wx, sy = L.y + (rnd() - .5) * .08 - wy, sz = L.z + (rnd() - .5) * .12 - wz; const d = Math.sqrt(sx * sx + sy * sy + sz * sz); sx /= d; sy /= d; sz /= d;
      const c = nx * sx + ny * sy + nz * sz; if(d > .1 && sum > 1e-4 && (c > 0 || leaf)){ const f = c > 0;
        if(!trace(f ? X : X2, f ? Y : Y2, f ? Z : Z2, sx, sy, sz, d - .13, true)){ const k = sum * Math.abs(c); R += tr * sun.lr * k * (f ? M.r : M.tr); G += tg * sun.lg * k * (f ? M.g : M.tg); B += tb * sun.lb * k * (f ? M.b : M.tb); } } }
    if(b === bounces) break;
    /* bounce */
    let side = 1; if(leaf){ const a = M.r + M.g + M.b, c = M.tr + M.tg + M.tb, p = a / (a + c); if(rnd() < p){ tr *= M.r / p; tg *= M.g / p; tb *= M.b / p; } else { side = -1; tr *= M.tr / (1 - p); tg *= M.tg / (1 - p); tb *= M.tb / (1 - p); } }
    else { tr *= M.r; tg *= M.g; tb *= M.b; }
    const z = rnd() * 2 - 1, a = rnd() * 6.2831853, s = Math.sqrt(1 - z * z); dx = nx * side + s * Math.cos(a) * .999; dy = ny * side + s * Math.sin(a) * .999; dz = nz * side + z * .999;
    l = 1 / (Math.sqrt(dx * dx + dy * dy + dz * dz) || 1); dx *= l; dy *= l; dz *= l;
    if(side > 0){ ox = X; oy = Y; oz = Z; } else { ox = X2; oy = Y2; oz = Z2; }
  }
  OUT[0] = Math.min(R, S.clamp); OUT[1] = Math.min(G, S.clamp); OUT[2] = Math.min(B, S.clamp);
}

/* ---------------------------------------------------------------- worker */
if(typeof WorkerGlobalScope !== "undefined" && !self.LAYERED){
  let S, W, HH, k, land, sky, cloud;
  self.onmessage = e => { const d = e.data;
    if(d.init){ importScripts(d.scene); useWorld(d.world); S = self.SCENE.setup(d.opts); S.lamps = d.lamps; ({ W, H: HH, k, land, sky, cloud } = d); return postMessage({ ready: 1 }); }
    const y = d.y; RS = (Math.imul(y + 1, 7919) ^ Math.imul(d.pass + 1, 104729)) | 0;
    if(d.kind === "sky"){ const o = new Float64Array(3), c = new Float64Array(4);
      for(let x = 0; x < W; x++){ const X = (x + .5) / k, Y = (y + .5) / k, i = y * W + x; let dx = (X - S.cam.cx) / S.cam.f, dz = (S.cam.cy - Y) / S.cam.f; const l = 1 / Math.sqrt(dx * dx + 1 + dz * dz);
        S.sky(dx * l, l, dz * l, X, Y, o); S.clouds(dx * l, l, dz * l, X, Y, c, rnd);
        for(let q = 0; q < 3; q++){ sky[i * 3 + q] = o[q]; } for(let q = 0; q < 4; q++) cloud[i * 4 + q] = c[q]; }
    } else for(let x = 0; x < W; x++){ const i = (y * W + x) * 4; let r = 0, g = 0, b = 0, a = 0;
      for(let s = 0; s < d.spp; s++){ const jx = rnd() + rnd() - .5, jy = rnd() + rnd() - .5; samplePath(S, (x + jx) / k, (y + jy) / k, S.bounces); r += OUT[0]; g += OUT[1]; b += OUT[2]; a += OUT[3];
        if(s === 5 && d.pass === 0 && a === 0 && y < S.cam.cy * k * .4) break; }
      land[i] += r; land[i + 1] += g; land[i + 2] += b; land[i + 3] += a; }
    postMessage({ done: y, kind: d.kind }); };
}
