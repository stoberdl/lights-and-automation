/* A steam train crosses a stone viaduct on its way to a lit country halt, mountains behind. */
var SCENE = { cam: { x: 0, y: 0, z: 3.2, f: 1900, cy: 440, look: [0, 46], move: { x: 2.8, y: 1.2, z: .4 } }, seed: 8, looks: { night: { moon: [1060, 84, 32] } }, shadow: { at: [0, 42, 6], w: 58, h: 36 }, drift: [-30, 30, 10, 34], clouds: [[420, 480, 250, .9], [2150, 520, 270, .9]],
  build(B, S, K){
    const TY = 52, TZ = 3.4; K.ground((x, y) => 2.9 * smooth(43, 49, y) * (1 - smooth(58, 72, y)) * (1 - .0 * x) - (y < 43 ? .25 * Math.exp(-(((y - 24) / 6) ** 2)) : 0));
    K.peaks(1500, 300, 1); K.peaks(1100, 170, 4);
    /* track */
    K.make(g => { for(const y of [TY - .75, TY + .75]) g.box("iron", -120, y - .05, TZ - .06, 120, y + .05, TZ + .10); for(let x = -70; x < 70; x += .8) g.box("darkwood", x - .13, TY - 1.3, TZ - .2, x + .13, TY + 1.3, TZ - .04); });
    /* the train: engine first, travelling left to right; out of sight for a while at each end */
    const wheel = (g, x, y, R) => { g.ball("iron", x, y, R, R, .10, R, 10); g.ball("red", x, y - .06, R, R * .72, .08, R * .72, 8); };
    const car = (g, x0, L, col) => { g.box(col, x0, -1.35, 1.0, x0 + L, 1.35, 3.5); g.box("gold", x0, -1.38, 1.55, x0 + L, -1.34, 1.62); g.box("black", x0 + .1, -1.2, .55, x0 + L - .1, 1.2, 1.0); g.bar("black", [x0 - .1, 0, 3.62], [x0 + L + .1, 0, 3.62], 2.9, .26); g.bar("snow", [x0, 0, 3.84], [x0 + L, 0, 3.84], 2.5, .22); const n = Math.round(L / 1.5); for(let i = 0; i < n; i++){ const x = x0 + (i + .5) * L / n; g.quad("window", [x - .45, -1.37, 2.0], [x + .45, -1.37, 2.0], [x + .45, -1.37, 3.05], [x - .45, -1.37, 3.05]); g.box("cream", x - .5, -1.40, 1.93, x + .5, -1.36, 2.0); g.box("cream", x - .5, -1.40, 3.05, x + .5, -1.36, 3.12); } for(const u of [.14, .24, .76, .86]) wheel(g, x0 + L * u, -.85, .45); g.light(x0 + L * .3, -2.6, 2.2, 1.6); g.light(x0 + L * .7, -2.6, 2.2, 1.6); K.garland(g, [x0 + .2, -1.42, 3.45], [x0 + L / 2, -1.42, 3.45], .22); K.garland(g, [x0 + L / 2, -1.42, 3.45], [x0 + L - .2, -1.42, 3.45], .22); };
    const cyl = (g, mat, x0, x1, z, R) => { g.tube(mat, [x0, 0, z], [x1, 0, z], R, R, 20, true); };
    K.mover(() => K.make(g => {
      cyl(g, "dkgreen", 1.6, 6.6, 2.25, .92); cyl(g, "black", 6.6, 7.7, 2.25, .96); for(const x of [2.6, 3.9, 5.2, 6.4]) cyl(g, "gold", x, x + .08, 2.25, .95); g.ball("black", 7.7, 0, 2.25, .2, .9, .9, 10); K.wreath(g, 0, 0, 0, .001);
      g.lathe("black", 7.1, 0, [[.30, 3.0], [.26, 3.9], [.44, 4.25], [.40, 4.3], [.0, 4.3]], 14); g.lathe("gold", 5.4, 0, [[.36, 3.0], [.34, 3.4], [.0, 3.65]], 12); g.lathe("gold", 3.6, 0, [[.30, 3.0], [.28, 3.35], [.0, 3.55]], 12);
      g.box("red", -1.0, -1.35, 1.0, 1.7, 1.35, 3.6); g.bar("black", [-1.2, 0, 3.72], [1.9, 0, 3.72], 3.0, .2); g.bar("snow", [-1.1, 0, 3.88], [1.8, 0, 3.88], 2.6, .16); g.quad("window", [-.4, -1.37, 2.3], [1.1, -1.37, 2.3], [1.1, -1.37, 3.2], [-.4, -1.37, 3.2]); g.box("black", -1, -1.3, .75, 8.2, 1.3, 1.1); g.box("red", 8.0, -1.4, .7, 8.3, 1.4, 1.2); g.tri("red", [8.3, -1.3, .15], [8.3, 1.3, .15], [9.3, 0, .15]); g.quad("red", [8.3, -1.3, .15], [9.3, 0, .15], [8.3, 0, 1.1], [8.3, -1.3, 1.1]);
      for(const x of [1.0, 2.9, 4.8]) wheel(g, x, -1.0, .82); g.bar("gold", [1.0, -1.2, .9], [4.8, -1.2, .9], .06, .14); for(const x of [6.6, 7.5]) wheel(g, x, -.95, .42); g.ball("lampglow", 7.95, 0, 3.25, .22, .22, .22, 8); g.lathe("gold", 7.8, 0, [[.26, 3.0], [.28, 3.3], [.05, 3.55]], 10); g.light(9.6, 0, 2.6, 9); g.light(.5, -2.4, 2.4, 1.6); g.smoke(7.1, 0, 4.4, 1.5); g.smoke(6.6, 0, 4.5, 1.2); g.smoke(8, -1.2, .7, .5);
      K.garland(g, [1.8, -1.0, 2.9], [7.4, -1.0, 2.9], .15);
      g.box("dkgreen", -6.4, -1.3, 1.0, -1.5, 1.3, 2.9); g.box("black", -6.4, -1.2, .55, -1.5, 1.2, 1.0); g.ball("black", -4, 0, 2.8, 2.2, 1.1, .5, 8, .3); for(const x of [-5.8, -4.6, -3.2, -2.1]) wheel(g, x, -.85, .45);
      car(g, -17.4, 10.4, "red"); car(g, -28.4, 10.4, "dkgreen"); car(g, -39.4, 10.4, "red"); car(g, -50.4, 10.4, "dkgreen"); }, 0, 0, 0), u => ({ x: -44 + 146 * ((u + .42) % 1), y: TY, z: TZ + .1 }));
    /* the halt */
    K.make(g => { g.box("stone", -5.2, -3.2, -.6, 21, 1.2, .42); g.box("snow", -5.2, -3.25, .42, 21, 1.2, .50); g.box("white", -5.2, -3.27, .30, 21, -3.2, .42); }, 3, TY - 3.6, TZ - .5);
    K.house(12.4, TY - 6.0, { w: 8.4, d: 3.4, h: 3.1, gable: false, wall: "cream", roof: "slate", trim: "red", win: [4, 1], door: 0, z: TZ - .06, sideWin: false, chimney: 2.6, pitch: .9 });
    for(const x of [0.2, 6.4, 19]) K.put(K.piece(g => { g.lathe("iron", 0, 0, [[.14, 0], [.10, .3], [.05, .5], [.045, 2.6], [.1, 2.7]], 8); g.lathe("iron", 0, 0, [[.30, 3.12], [.08, 3.4], [.02, 3.5]], 8); g.ball("lampglow", 0, 0, 2.92, .15, .15, .2, 8); K.wreath(g, 0, -.1, 2.1, .26); g.light(0, 0, 2.9, 3.6); }), x, TY - 6.2, TZ);
    K.xmas(2.9, TY - 5.9, 3.8, { z: TZ }); for(const [x, c] of [[1.9, "red"], [3.9, "teal"]]) K.gift(x, TY - 6.5, TZ, .5, c);
    /* near side: a lane, a fence and trees */
    K.way([[-9, 5], [-4, 14], [2, 22], [7, 30], [8, 40]], 1.3, "pave", .2); K.fence([[-24, 27], [-14, 25.5], [-3.5, 24]]); K.fence([[8, 24], [16, 25], [27, 27]]);
    K.fir(-15, 32, .62); K.fir(-19.5, 36, .8); K.fir(-23, 31, .7); K.fir(23, 34, .78); K.fir(27, 38, .85); K.fir(19.5, 31, .55); K.bare(-9.5, 20, .30, true); K.bare(12.5, 19.5, .30, true); K.snowman(-1.9, 24.5, 1.05, { rot: .2 }); K.lamp(-5.8, 18.6); K.lamp(5.9, 21.5); K.lamp(4.4, 31);
    K.backdrop({ clear: [500, 2060, 90], town: false, near: 40 });
  } };
