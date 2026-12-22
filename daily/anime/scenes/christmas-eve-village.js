/* Christmas Eve: a white church on a rise, a lane of cottages, a frozen brook under a stone bridge. */
var SCENE = { cam: { x: 0, y: 0, z: 3.5, f: 1900, cy: 456, look: [0, 48], move: { x: 2.8, y: 1.8, z: .4 } }, seed: 14, looks: { night: { moon: [860, 84, 36] } }, shadow: { at: [0, 40, 6], w: 56, h: 38 }, drift: [-30, 30, 9, 40],
  build(B, S, K){
    const brook = x => 25 + 1.6 * Math.sin(x * .16) + .06 * x; K.ground((x, y) => 2.2 * smooth(44, 74, y) * (1 - smooth(20, 46, Math.abs(x))) - .95 * (1 - smooth(1.6, 3.4, Math.abs(y - brook(x)))));
    K.make(g => { const m = g.m("ice"); for(let i = 0; i < 90; i++){ const a = -45 + i, b = a + 1; M_quad(m, a, b); } function M_quad(m, a, b){ Model.quad(m, [a, brook(a) - 3, -.62], [b, brook(b) - 3, -.62], [b, brook(b) + 3, -.62], [a, brook(a) + 3, -.62]); } });
    /* bridge */
    K.make(g => { const N = 16, L = 5.4, top = v => .15 + .55 * Math.sin(Math.PI * v); for(const s of [-1, 1]) for(let i = 0; i < N; i++){ const a = i / N, b = (i + 1) / N, ya = -L / 2 + a * L, yb = -L / 2 + b * L, ar = v => { const q = (v - .5) * L / 1.75; return q * q < 1 ? -.75 + 1.05 * Math.sqrt(1 - q * q) : -1.2; }; for(const e of [1.75, 2.1]) g.quad("stone", [s * e, ya, ar(a)], [s * e, yb, ar(b)], [s * e, yb, top(b) + .75], [s * e, ya, top(a) + .75]); g.quad("snow", [s * 1.7, ya, top(a) + .86], [s * 1.7, yb, top(b) + .86], [s * 2.16, yb, top(b) + .86], [s * 2.16, ya, top(a) + .86]); g.quad("stone", [s * 1.7, ya, top(a) + .7], [s * 1.7, yb, top(b) + .7], [s * 1.7, yb, top(b) + .87], [s * 1.7, ya, top(a) + .87]); } for(let i = 0; i < N; i++){ const a = i / N, b = (i + 1) / N; g.quad("pave", [-1.75, -L / 2 + a * L, top(a)], [1.75, -L / 2 + a * L, top(a)], [1.75, -L / 2 + b * L, top(b)], [-1.75, -L / 2 + b * L, top(b)]); } }, -1, brook(-1), 0);
    K.way([[-3.5, 5], [-2, 14], [-1.1, 22.2]], 1.55, "pave"); K.way([[-1, 28], [0, 36], [2.6, 46], [2.2, 60], [1, 82]], 1.45, "pave");
    K.church(1, 88, { wall: "white", roof: "slate" }, 0, .74);
    K.house(-11.5, 40, { w: 6.6, d: 7, h: 2.9, wall: "redwood", roof: "slate", win: [2, 1], door: 0, chimney: -1.8, wreaths: 1 }, .28); K.house(12, 40, { w: 7.4, d: 6.4, h: 2.9, gable: false, wall: "cream", roof: "shingle", win: [3, 1], door: 0, chimney: 2, shutters: "dkgreen" }, -.26);
    K.house(-20.5, 46, { w: 7, d: 7, h: 3, wall: "blue", roof: "roof", win: [2, 1], door: 0, chimney: 1.7, porch: 1 }, .32); K.house(22, 47, { w: 6.8, d: 7, h: 3, wall: "sage", roof: "slate", win: [2, 1], door: 0, chimney: -1.7, wreaths: 1 }, -.34);
    K.house(-14, 60, { w: 6.6, d: 7, h: 2.9, wall: "plaster", roof: "shingle", win: [2, 1], door: 0, chimney: 1.6 }, .2); K.house(16.5, 61, { w: 6.6, d: 7, h: 2.9, wall: "brick", roof: "slate", win: [2, 1], door: 0, chimney: -1.6 }, -.2);
    for(const [x, y] of [[-4.6, 20.5], [2.6, 21], [-3, 32], [4.3, 38], [-.2, 50], [4.6, 58]]) K.lamp(x, y); K.xmas(-5.8, 34, 4.6); K.xmas(8.8, 30.5, 3.0);
    K.snowman(6.6, 30.5, 1.1, { rot: -.3 }); K.bench(-8.6, 20.2, .3); K.fence([[-26, 32], [-15, 33.5], [-7.6, 33]]); K.fence([[6.8, 33.4], [15, 34], [27, 33]]);
    K.bare(-15.2, 21.5, .34, true); K.bare(15.4, 22, .34, true); K.fir(-25, 40, .8); K.fir(-19, 30.5, .5); K.fir(27, 41, .8); K.fir(20, 31, .55); K.fir(-8, 64, .8); K.fir(10.5, 66, .85); K.fir(13.8, 74, 1); K.fir(-12, 75, 1);
    K.backdrop({ clear: [900, 1640, 100] });
  } };
