"""A mountain village deep in snow on Christmas Eve: chalets with lit windows, a chapel on the rise, peaks behind."""
from wild import *
CAM = dict(z=3.6, f=1800, hor=300); WATER = False; SNOWY = True
WEATHER = ("", "-snow")
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (v - a) / (b - a))))
WAY = [(-1.5, 8), (-1.0, 16), (1.2, 24), (.8, 31), (-1.5, 38), (-3.6, 48), (-5.4, 64), (-7.0, 97)]
def way(x, y):
    for (a, p), (b, q) in zip(WAY, WAY[1:]):
        if p <= y <= q: return abs(x - lerp(a, b, sm(p, q, y)))
    return 99
def h(x, y):
    v = .75 + .55 * fb(x * .055, y * .055, 3, 2.) + .10 * fb(x * .3, y * .3, 3, 5.) + 2.6 * sm(44, 94, y) + 12 * sm(108, 262, y) * (1 + .5 * fb(x * .012, y * .012, 3, 8.)) + 2.2 * sm(14, 34, abs(x + 1)) * sm(30, 60, y)
    d = way(x, y); return max(.45, v) - .24 * (1 - sm(.75, 1.25, d)) + .10 * math.exp(-((d - 1.35) / .28) ** 2) + (.05 * noise.noise(Vector((x * 3.4, y * 3.4, 1))) if d < 1 else 0)
def build():
    country(); grid('snowy', fan(560), steps(11, 270, 330), h)
    def far(x, y): r = ridge(x * .0042 + 1.7, y * .0042, 7, 4.); return 13 + 86 * r * sm(270, 520, y) * (1 - .45 * sm(620, 900, y)) * (.62 + .38 * math.exp(-((x + 40) / 120) ** 2) + .30 * math.exp(-((x + 330) / 110) ** 2) + .22 * math.exp(-((x - 250) / 90) ** 2))
    grid('peak', fan(640), steps(262, 900, 230), far); flush('land')
    for x, y, a in ((-13.6, 37.5, dict(w=9.4, d=9, seed=1, chim=.45, rot=.16)), (10.2, 41, dict(w=8.2, d=8, seed=2, chim=-.4, rot=-.10, wall_='logs2', shut='p_red')), (21.5, 44, dict(w=8.8, d=8, seed=3, chim=.4, rot=-.22)), (-25.5, 47, dict(w=8.6, d=8, seed=5, chim=-.4, rot=.25, wall_='logs2')), (-13.5, 59, dict(w=7.6, d=7, seed=4, chim=.3, rot=.1, shut='p_red')), (8.5, 63, dict(w=7.6, d=7, seed=6, chim=.4, rot=-.1)), (33.5, 58, dict(w=8, d=8, seed=8, rot=-.3, wall_='logs2'))):
        a = dict(a); r = a.pop('rot')
        with at(x, y, h(x, y) + .15, r): chalet(**a)
    with at(-7.2, 100, h(-7.2, 100) + .1, .06, .8): chapel()
    for i in (0, 1, 2, 3, 4): x, y = [(1.0, 20.5), (3.1, 28), (-1.4, 34.2), (-1.3, 45), (-6.4, 58)][i]; lamppost(x, y, h(x, y), 2.9, 1., 62); ball('snowy', x, y, h(x, y) + 3.72, .17, None, .10, 6, .2); ball('snowy', x, y, h(x, y) + .05, .34, None, .16, 6, .2)
    fence([(-17 + i * 2.1, 22.5 + .5 * math.sin(i * .9) - i * .12) for i in range(8)], h); fence([(3.6 + i * 2.1, 22.0 + .10 * i * i * .35) for i in range(10)], h)
    with at(-6.4, 25.0, h(-6.4, 25) - .04, .25): snowman(1.05)
    with at(-4.6, 24.2, h(-4.6, 24.2) + .02, .5): sled()
    for i, (x, y, c) in enumerate(((4.4, 34.2, 'g0'), (5.0, 34.0, 'g1'), (4.7, 34.5, 'g3'), (2.3, 34.1, 'g2'), (1.8, 34.5, 'g0'))): k = .62 - i * .06; z = h(x, y) - .03; box(c, x - k / 2, y - k / 2, z, x + k / 2, y + k / 2, z + k * .8); box('ribbon', x - .035, y - k / 2 - .01, z, x + .035, y + k / 2 + .01, z + k * .81); bow(x, y - k * .3, z + k * .85, .17)
    for j in range(5):                                            # split wood under the big chalet's eaves
        for i in range(11 - j): lathe('bark', 0, 0, [(0, 0)], 3) if 0 else tube('plank', [(-7.2 + i * .23 + j * .11, 36.3, h(-7, 36.5) + .12 + j * .2), (-7.2 + i * .23 + j * .11, 37.1, h(-7, 36.5) + .12 + j * .2)], .105, 7)
    ball('snowy', -6.1, 36.7, h(-7, 36.5) + 1.08, .85, .5, .14, 8, .2); flush('village')
    # strings of bulbs over the way, blown by the wind
    for a, b in (((1.0, 20.5), (-6.9, 28.5)), ((3.1, 28), (-1.4, 34.2)), ((3.1, 28), (9.2, 34.2))):
        z0, z1 = h(*a) + 2.75, h(*b) + (2.75 if b != (-6.9, 28.5) else 2.6); pts = sag((*a, z0), (*b, z1), .5, 28); tube('iron', pts, .010, 5); [(tube('iron', [pts[i], (pts[i][0], pts[i][1], pts[i][2] - .09)], .010, 4), ball('bulb', pts[i][0], pts[i][1], pts[i][2] - .14, .05, None, .062, 6)) for i in range(1, 28, 2)]; m = pts[14]; light(m[0], m[1], m[2] - .4, 34)
    for x, y in ((-6.9, 28.5), (9.2, 34.2)): lathe('bark', x, y, [(.07, h(x, y) - .2), (.055, h(x, y) + 2.8), (0, h(x, y) + 2.82)], 8)
    flush('swing')
    fir(7.2, 420, True, 1.5); t = flush('xmastree', False); X, Y = 3.4, 36.5; bpy.data.collections['swing'].objects.link(inst(t, X, Y, h(X, Y))); [light(X + a, Y - 1.9, h(X, Y) + z, w) for a, z, w in ((0, 3., 210), (0, 1.1, 150), (-1.6, 1.6, 60), (1.6, 1.6, 60))]
    T = []
    for s in range(3): R.seed(40 + s); laden(7 + s, .55 if s else .8); T.append(flush('laden%d' % s, False))
    R.seed(5); near = [(-10.6, 19.5, .92, 1), (-13.4, 24, 1.05, 2), (11.8, 21.5, .9, 0), (15.2, 25.5, 1.1, 1), (19.5, 29, 1.05, 2), (-20.5, 33, 1.1, 0), (15.8, 38, .9, 1), (28, 40, 1.1, 0), (-19.8, 43, 1.0, 2), (3.0, 50, .9, 0), (-1.2, 66, .8, 1), (2.6, 82, .8, 2), (-14.5, 84, .85, 0)]
    for x, y, k, i in near: inst(T[i], x, y, h(x, y) - .15, U(0, 6), k)
    n = 0
    while n < 900:
        y = U(66, 262); x = U(-.76, .76) * y; k = fb(x * .02, y * .02, 3, 3.)
        if (y < 128 and abs(x + 6) < 17) or k < U(-.35, .25): continue
        inst(R.choice(T), x, y, h(x, y) - .2, U(0, 6), U(.75, 1.35)); n += 1
def live():
    S = [((1.0, 20.5), (-6.9, 28.5)), ((3.1, 28), (-1.4, 34.2)), ((3.1, 28), (9.2, 34.2))]; q = lambda a, y: h(*a) + 2.6
    return dict(tree=(3.4, 36.5, h(3.4, 36.5), 7.4), stand=[(3.4, 36.5, h(3.4, 36.5), 7.4, 3.4)], smoke=[(-11.6, 41.5, h(-13.6, 37.5) + 8.4, 1.1), (8.5, 44.6, h(10.2, 41) + 7.9, 1.0), (23.1, 47.6, h(21.5, 44) + 8.1, 1.0), (-27.2, 50.6, h(-25.5, 47) + 8.0, 1.0)],
        look=dict(all=dict(fogk=[70, 620, .95]), day=dict(fog=[.62, .74, .88], skyT=[.20, .34, .54], skyM=[.42, .58, .76], expo=.60, glow=.34, con=1.34, sat=1.36, tint=[.97, 1., 1.04], lift=[-.03, -.02, 0]), night=dict(expo=1.62, fog=[.050, .080, .140])))
