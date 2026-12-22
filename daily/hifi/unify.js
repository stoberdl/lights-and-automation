/* Turns a built scene into what the live 3D player draws. Shared by the light baker and the player, so
   both see the same vertices in the same order.
   Things placed once or a few times become one big vertex list (their light is baked per vertex);
   things placed many times stay instanced (their light comes from the light grid).                     */
"use strict";
function unify(B){
  const count = new Map(); for(const q of B.inst) count.set(q[0], (count.get(q[0]) || 0) + 1);
  const normals = m => { const v = m.v, N = new Float32Array(v.length); for(let i = 0; i < m.t.length; i += 3){ const a = m.t[i] * 3, b = m.t[i + 1] * 3, c = m.t[i + 2] * 3, ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; for(const q of [a, b, c]){ N[q] += x; N[q + 1] += y; N[q + 2] += z; } } for(let i = 0; i < N.length; i += 3){ const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; };
  const LEAFY = new Set([7, 8, 9, 10, 11, 12, 27]), solo = [], many = new Map();
  B.inst.forEach(q => { const m = B.meshes[q[0]]; if(m.mask === 4 || m.mask === 16 || (count.get(q[0]) <= 8 && !(LEAFY.has(m.mat) && m.mask === 1) && m.mask !== 8)) solo.push(q); else { if(!many.has(q[0])) many.set(q[0], []); many.get(q[0]).push(q); } });
  const group = list => { let nv = 0, nt = 0; for(const q of list){ nv += B.meshes[q[0]].v.length / 3; nt += B.meshes[q[0]].t.length; } const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), A = new Uint8Array(nv * 4), T = new Uint32Array(nt); let v0 = 0, t0 = 0; const cache = new Map();
    for(const [mi, x, y, z, c, s, k, tag] of list){ const m = B.meshes[mi], n = m.v.length / 3; if(!cache.has(mi)) cache.set(mi, normals(m)); const N0 = cache.get(mi); for(let i = 0; i < n; i++){ const X = m.v[i * 3], Y = m.v[i * 3 + 1], o = (v0 + i) * 3, a = N0[i * 3], b = N0[i * 3 + 1]; P[o] = x + k * (c * X - s * Y); P[o + 1] = y + k * (s * X + c * Y); P[o + 2] = z + k * m.v[i * 3 + 2]; N[o] = c * a - s * b; N[o + 1] = s * a + c * b; N[o + 2] = N0[i * 3 + 2]; A[(v0 + i) * 4] = m.mat; A[(v0 + i) * 4 + 1] = Math.round((tag % 1) * 255); A[(v0 + i) * 4 + 2] = Math.floor(tag); } for(let i = 0; i < m.t.length; i++) T[t0 + i] = m.t[i] + v0; v0 += n; t0 += m.t.length; }
    return { P, N, A, T }; };
  const isGlass = q => B.meshes[q[0]].mask === 4 || B.meshes[q[0]].mask === 16, inst = [];
  for(const [mi, L] of many){ const m = B.meshes[mi], M = new Float32Array(L.length * 8); L.forEach((q, i) => M.set([q[1], q[2], q[3], q[6], q[4], q[5], q[7], 0], i * 8)); inst.push({ mat: m.mat, bulb: m.mask === 8, P: Float32Array.from(m.v), N: normals(m), T: Uint32Array.from(m.t), M, n: L.length }); }
  return { solid: group(solo.filter(q => !isGlass(q))), glass: group(solo.filter(isGlass)), inst };
}
/* the two light grids: the house, finely, and the garden, coarsely. [origin, step, counts] */
const GRIDS = [{ o: [-23.75, 52.75, .3], d: .5, n: [98, 28, 26] }, { o: [-60, 10, .6], d: 2.5, n: [49, 50, 5] }];
