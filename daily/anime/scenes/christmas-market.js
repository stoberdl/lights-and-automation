/* A Christmas market in an old town square: a great lit tree, striped stalls, timbered houses, a church behind. */
var SCENE = { cam: { x: 0, y: 0, z: 2.5, f: 1900, cy: 452, look: [0, 40], move: { x: 3, y: 1.6, z: .4 } }, seed: 33, shadow: { at: [0, 36, 6], w: 52, h: 36 }, drift: [-28, 28, 9, 30],
  build(B, S, K){
    K.ground(); K.way([[-1, 5], [0, 14], [-.5, 22], [0, 33]], 3.4, "cobble", .2);
    K.xmas(0, 40, 8.6); for(const [x, y, s, c, r] of [[-2.6, 35, .9, "red", .3], [-1.4, 34.4, .7, "teal", -.2], [1.5, 34.6, .8, "green", .2], [2.7, 35.2, 1, "purple", -.3], [.3, 34, .55, "gold", .5]]) K.gift(x, y, K.h(x, y), s, c, c === "gold" ? "red" : "gold", r);
    K.stall(-8.2, 26, .30, { s: 1.15 }); K.stall(8.4, 27, -.30, { s: 1.15, cloth: "cloth" }); K.stall(-13.4, 33, .35, { s: 1.15 }); K.stall(13.8, 34, -.35, { s: 1.15 }); K.stall(-7.2, 37, .15, { s: 1.1 }); K.stall(7.6, 38, -.15, { s: 1.1 });
    const row = [["plaster", "roof", 7, 5.6], ["blue", "slate", 6, 4.6], ["cream", "shingle", 7.4, 5.4], ["brick", "slate", 6.4, 4.6], ["sage", "roof", 7, 5.2]]; for(const sd of [-1, 1]) row.forEach(([w, rf, W, h], i) => K.house(sd * (12.5 + i * 8.0), 60 - i * 1.6, { w: W, d: 9, h, wall: w, roof: rf, win: [3, 2], door: 0, chimney: i % 2 ? 1.6 : -1.7, wreaths: i === 0, shutters: i % 2 ? undefined : "dkgreen", doorMat: i % 2 ? "red" : "dkgreen" }, -sd * .10 * i));
    K.church(4.6, 92, {}, 0, .8);
    for(const [x, y] of [[-5.2, 19], [5.6, 19.5], [-10.4, 30], [10.8, 30.5]]) K.lamp(x, y);
    for(const sd of [-1, 1]) K.string([sd * 5.3, 19.3, 4.0], [sd * 10.5, 30.2, 4.0], .7);
    K.string([-10.4, 30, 4.1], [0, 39.4, 6.6], 1.2); K.string([10.8, 30.5, 4.1], [0, 39.4, 6.6], 1.2);
    K.snowman(-3.5, 25, 1.1, { rot: .25 }); K.bench(9.8, 21, -.5); K.bench(-11.2, 21.5, .5); K.bare(-15.6, 22, .36, true); K.bare(16.4, 23, .37, true);
    K.backdrop({ clear: [700, 1900, 100] });
  } };
