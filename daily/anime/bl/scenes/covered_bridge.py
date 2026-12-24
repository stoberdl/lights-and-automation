"""A red covered bridge over a half-frozen creek, an old water mill with its wheel stopped by ice, farmhouses and peaks behind."""
from wild import *
CAM = dict(z=2.8, f=1800, hor=325); WATER = True; SNOWY = True
WEATHER = ("", "-snow")
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (v - a) / (b - a))))
CREEK = [(9, 1.5, 11.5), (20, .5, 11.2), (32, .6, 10.2), (44, 8.2, 6.6), (58, 14.5, 4.6), (78, 12.5, 3.6), (104, 20, 3.0), (134, 17, 2.2)]
BX, BY, BR, BL, DECK = -.6, 39.5, .46, 19., 2.15                   # the bridge: near left corner, turn, length, height of the floor
END = (BX + BL * math.cos(BR), BY + BL * math.sin(BR))
def creek(y):
    for (a, c, w), (b, d, v) in zip(CREEK, CREEK[1:]):
        if y <= b: t = sm(a, b, y); return lerp(c, d, t), lerp(w, v, t)
    return CREEK[-1][1:]
def road(x, y):
    P = [(-3.0, 40.6), (-7, 41.8), (-13, 43.5), (-20, 48), (-24, 57)]; m = 99
    for (a, b), (c, d) in zip(P, P[1:]): t = min(1, max(0, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = min(m, math.hypot(x - lerp(a, c, t), y - lerp(b, d, t)))
    return m
def h(x, y):
    c, w = creek(y); n = fb(x * .06, y * .06, 3, 4.); d = (abs(x - c) - w - 1.1 * fb(x * .16, y * .16, 3, 7.)) if y < 140 else 9
    v = .95 + .45 * n + .08 * fb(x * .4, y * .4, 3, 5.) + 2.4 * sm(50, 96, y) + 12 * sm(112, 266, y) * (1 + .5 * fb(x * .012, y * .012, 3, 8.)) + 1.8 * sm(16, 34, abs(x)) * sm(30, 56, y)
    for (a, b), r in (((-3.0, 40.6), 6.), ((END[0] + 2.2, END[1] + 2.4), 6.5)): v = lerp(v, max(v, DECK - .06), 1 - sm(r * .45, r, math.hypot(x - a, y - b)))
    q = road(x, y); v = v - .16 * (1 - sm(.9, 1.5, q)) + .10 * math.exp(-((q - 1.7) / .3) ** 2)
    ice = 1.5 + 1.3 * fb(x * .22, y * .22, 3, 11.)                                # a shelf of snowy ice along the banks, open water between
    v = lerp(.07 + .02 * noise.noise(Vector((x, y, 3))), v, sm(-.1, 1.7, d)); pit = min(sm(-12.4, -11.6, x), sm(-5.9, -6.7, x), sm(38.2, 37.6, y), sm(26, 27, y)) if y < 40 else 0     # the race under the wheel
    return lerp(v, -.9, max(sm(-max(.1, ice) + .22, -max(.1, ice) - .22, d), pit))
def slab(L, w, ez, rise, seed=1, y0=0., oy=.5, ox=.45):
    """A long gable roof with its ridge along x: boards below, a thick bent quilt of snow, icicles."""
    m = y0 + w / 2; W = w / 2 + oy; ez2 = ez - oy * rise / (w / 2); nx, ny = int(L * 3.2), 14
    for s in (-1, 1):
        put('beam', [(x, m + s * W * k, z + e) for x in (-ox, L + ox) for k, z in ((1, ez2), (0, ez + rise)) for e in (0, .12)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (0, 2, 6, 4), (1, 5, 7, 3)]); vs = []
        for j in range(ny + 1):
            for i in range(nx + 1):
                u, v = i / nx, j / ny; x = lerp(-ox - .1, L + ox + .1, u); th = (.40 + .16 * noise.noise(Vector((x * .7 + seed, v * 3, s)))) * min(1, v * 7) ** .5 * min(1, min(u, 1 - u) * nx * .30 + .35) ** .5; vs.append((x, m + s * lerp(W + .08 + .06 * noise.noise(Vector((x * 1.3, s, seed))), 0, v), lerp(ez2 + .08, ez + rise + .12, v) + th))
        put('snowy', vs, [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)])
        for i in (0, nx):                                                          # cut faces at the ends
            e = [vs[j * (nx + 1) + i] for j in range(ny + 1)]; put('snowy', e + [(p[0], p[1], lerp(ez2 + .06, ez + rise + .1, j / ny)) for j, p in enumerate(e)], [(j, j + 1, j + 2 + ny, j + 1 + ny) for j in range(ny)])
    for i in range(int(L * 5)): x = U(-ox, L + ox); l = U(.06, .46) * (1 if R.random() < .6 else .4); lathe('icy', x, m - W - .02, [(.022, ez2 + .04), (.014, ez2 - l * .5), (.001, ez2 - l)], 5)
def bridge():
    L, w, D = BL, 4.4, DECK; top = D + 3.5; rise = 1.75; R.seed(3)
    for y in (.25, w / 2, w - .25): box('timber', -.6, y - .16, D - .62, L + .6, y + .16, D - .12)
    x = -.5
    while x < L + .5: e = U(.20, .26); box('plank', x, -.10, D - .12, x + e - .012, w + .1, D + U(-.006, .006)); x += e
    for x0, x1 in ((-1.5, .5), (L - .5, L + 1.5), (L * .52 - .7, L * .52 + .7)): box('stone', x0, -.35, -1.2, x1, w + .35, D - .64); box('cap', x0 - .1, -.45, D - .70, x1 + .1, w + .45, D - .58)
    for y, o in ((0., -1), (w, 1)):
        x = 0.
        while x < L - .02:                                                          # boards, each its own width; a long window under the eaves
            e = min(U(.19, .27), L - x); a = U(-.012, .012); box('barn', x, y + (-.05 if o < 0 else 0) + a, D - .75 + U(-.05, .03), x + e - .014, y + (0 if o < 0 else .05) + a, D + 1.55); box('barn', x, y + (-.05 if o < 0 else 0) + a, D + 2.75, x + e - .014, y + (0 if o < 0 else .05) + a, top + .05); x += e
        for z in (D + 1.55, D + 2.75): box('p_cream', -.02, y - .10, z - .06, L + .02, y + .08, z + .06)
        k = 10; i_ = -o * .16
        for i in range(k + 1): X = lerp(.1, L - .1, i / k); box('timber', X - .10, y + i_ - .10, D, X + .10, y + i_ + .10, top)
        for i in range(k): a, b = lerp(.1, L - .1, i / k), lerp(.1, L - .1, (i + 1) / k); bar('timber', (a, y + i_, D + .1), (b, y + i_, top - .1), .16, .12, (0, 1, 0)); bar('timber', (b, y + i_ * 1.7, D + .1), (a, y + i_ * 1.7, top - .1), .16, .12, (0, 1, 0))
        bar('timber', (0, y + i_, top), (L, y + i_, top), .2, .24)
    for x in (0., L):                                                              # portals: a board gable round a wide arch
        n = 30; A = lambda y: (D + 2.35 + .62 * math.sqrt(max(0, 1 - ((y - w / 2) / 1.62) ** 2))) if abs(y - w / 2) < 1.62 else D - .1
        for i in range(n): a, b = lerp(-.05, w + .05, i / n), lerp(-.05, w + .05, (i + 1) / n); m = (a + b) / 2; box('barn', x - .06, a + .006, A(m), x + .04, b - .006, top + rise * (1 - abs(m - w / 2) / (w / 2)) + .04)
        pts = [(x - .09, w / 2 + 1.66 * math.cos(t), D + 2.35 + .66 * math.sin(t)) for t in [i / 20 * PI for i in range(21)]]; pts = [(x - .09, w / 2 + 1.66, D)] + pts + [(x - .09, w / 2 - 1.66, D)]; [bar('p_cream', p, q, .10, .16, (1, 0, 0)) for p, q in zip(pts, pts[1:])]
        for s in (-1, 1): bar('p_cream', (x - .34, w / 2 + s * (w / 2 + .5), top - .5 * rise / (w / 2) + .0), (x - .34, w / 2, top + rise + .0), .08, .24, (1, 0, 0)); box('p_cream', x - .10, w / 2 + s * (w / 2 + .02) - .10, D - .1, x + .10, w / 2 + s * (w / 2 + .02) + .10, top)
    slab(L, w, top, rise)
    for i in range(4):
        X = lerp(2., L - 2., i / 3); bar('timber', (X, 0, top - .05), (X, w, top - .05), .16, .2); tube('iron', [(X, w / 2, top - .1), (X, w / 2, top - .5)], .012, 5); lantern(X, w / 2, top - .78, 1.6, 95, False)
    lantern(-.40, w / 2, D + 3.75, 1.5, 60, False); tube('iron', [(-.05, w / 2, D + 4.15), (-.40, w / 2, D + 4.15), (-.40, w / 2, D + 4.08)], .016, 5)
def wheel(r=2.45, w=1.15):
    """The mill wheel, its axle along y, held fast by ice."""
    n = 28; P = lambda a, q: (q * math.cos(a), q * math.sin(a))
    for y in (0, w):
        for q, t in ((r, .16), (r - .42, .10)): [bar('timber', (P(a, q)[0], y, P(a, q)[1]), (P(b, q)[0], y, P(b, q)[1]), .10, t, (0, 1, 0)) for a, b in [(i / n * 2 * PI, (i + 1.04) / n * 2 * PI) for i in range(n)]]
        for i in range(8): a = i / 8 * 2 * PI + .2; bar('beam', (P(a, .2)[0], y, P(a, .2)[1]), (P(a, r)[0], y, P(a, r)[1]), .11, .16, (0, 1, 0))
    for i in range(n):
        a = i / n * 2 * PI; p, q = P(a, r - .44), P(a + .13, r + .05); put('plank', [(p[0], 0, p[1]), (q[0], 0, q[1]), (q[0], w, q[1]), (p[0], w, p[1])], [(0, 1, 2, 3)]); x, z = P(a, r + .02)
        if z > .2: ball('snowy', x, w / 2, z + .07, .30, w * .56, .10 + .06 * z / r, 6, .4)
        for y in (-.07, w * .5):
            for _ in range(3): b = a + U(-.1, .1); x, z = P(b, r - .1 if z > 0 else r); l = U(.12, .75); lathe('icy', x, y + U(-.03, .03), [(U(.03, .055), z), (.025, z - l * .5), (.002, z - l)], 6)
    tube('timber', [(0, -.45, 0), (0, w + 1.6, 0)], .24, 12); tube('iron', [(0, -.47, 0), (0, -.38, 0)], .27, 12)
def mill():
    """Front along y=0: the house on the left, on the right the wheel house, stone below and boards above."""
    R.seed(21); house(7.2, [2.7, 2.4], 'w_white', 'slate', side=True, tim=False, shut='p_green', chim=(-.5,), base='stone', garl=False, seed=5, d=7, pitch=.72, box_=None, lit=1.)
    with at(-3.55, 0, .06): slab(7.1, 7., 5.1, 2.52, 8)
    with at(6.4, .9):
        wall('stone', -2.9, 3.0, -1.6, 3.5, [(1.5, 2.3, 1.95, 2.95)]); window(1.9, 1.95, .8, 1.0, 'p_cream', 'room', shut=None); [box('stone', a, .3, -1.6, b, 6, 3.5) for a, b in ((-2.9, -2.6), (2.7, 3.0))]; x = -2.95
        while x < 3.0: e = min(U(.2, .28), 3.05 - x); m = x + e / 2; (.45 < abs(m) or 0) and box('logs2', x, -.06, 3.45, x + e - .012, 0, 5.1); (abs(m) <= .45) and (box('logs2', x, -.06, 3.45, x + e - .012, 0, 3.8), box('logs2', x, -.06, 4.8, x + e - .012, 0, 5.1)); x += e
        window(0, 3.8, .9, 1.0, 'p_cream', 'room', depth=.05); box('logs2', 2.95, 0, 3.45, 3.02, 6, 5.1)
        for s, e in ((-2.95, 0), (3.02, 1)): poly('logs2', (s, 0, 5.1), (s, 6, 5.1), (s, 3, 7.0))
        with at(-2.95, 0, 0): slab(5.97, 6., 5.1, 1.9, 5)
        # the flume that brought the water, on trestles, hung with ice
        with at(0, -2.3, 0):
            box('plank', -3.0, .25, 3.02, .1, 1.05, 3.10); [box('plank', -3.0, y, 3.05, .1, y + .06, 3.42) for y in (.22, 1.03)]; ball('snowy', -1.45, .64, 3.36, 1.55, .42, .16, 10, .2)
            for x in (-2.8,): [bar('timber', (x, y, -1.), (x, y + (.12 if y < .5 else -.12), 3.02), .14, .14) for y in (.15, 1.15)]
            for i in range(44): x = U(-3.0, .1); l = U(.15, 1.1); lathe('icy', x, .22 + U(-.03, .02), [(U(.03, .06), 3.06), (.03, 3.06 - l * .5), (.002, 3.06 - l)], 6)
        with at(.3, -1.95, .55): wheel()
        box('stone', 2.95, -2.6, -1.4, 3.5, 0, .95); ball('snowy', 3.2, -1.3, .98, .42, 1.4, .16, 8, .2)
def build():
    country(); surf('barn', '#a5301f', .6, .3, .34, 8, .5, streak=.45, pattern='wood', bevel=.006); surf('boulder', '#6f6d6c', .5, .6, .45, 5, .7, smooth=True); surf('reed', '#6b4a2c', .8, .2, .3, 20, .4, smooth=True); surf('icy', '#cfe6f4', .12, 0, .08, 6, .1, smooth=True)
    grid('snowy', fan(620), steps(10.5, 285, 440), h)
    grid('peak', fan(640), steps(276, 900, 460), lambda x, y: 8 + 100 * ridge((-x * .82 + y * .57) * .0040 + 9.3, (y * .82 + x * .57) * .0040, 7, 2.) * sm(280, 520, y) * (1 - .4 * sm(640, 900, y)) * (.62 + .40 * math.exp(-((x + 20) / 130) ** 2) + .25 * math.exp(-((x - 300) / 120) ** 2))); flush('land')
    with at(BX, BY, 0, BR): bridge()
    flush('bridge')
    with at(-15.8, 37.2, .95, .10): mill()
    flush('mill')
    for x, y, a in ((-27.5, 66, dict(w=8.6, d=8, seed=2, chim=.4, rot=.25, wall_='logs2', garl=False)), (31.5, 66, dict(w=9., d=8, seed=3, chim=-.4, rot=-.3, shut='p_red', garl=False)), (2.5, 84, dict(w=8, d=8, seed=6, chim=.4, rot=.05, garl=False))):
        a = dict(a); r = a.pop('rot')
        with at(x, y, h(x, y) + .15, r): chalet(**a)
    for x, y in ((-4.3, 38.2), (-9.2, 44.6), (-21.6, 45.6), (21.2, 48.4)): lamppost(x, y, h(x, y), 2.6, 1., 60); ball('snowy', x, y, h(x, y) + 3.42, .17, None, .10, 6, .2)
    fence([(END[0] + 2.6 + i * 2.1, END[1] + .2 + i * .5) for i in range(7)], h); R.seed(4)
    for i in range(150):                                                            # stones in the creek and along it, each with a cap of snow
        y = U(15, 60); c, w = creek(y); x = c + R.choice((-1, 1)) * w * U(.55, 1.02) if i % 5 else c + U(-.5, .5) * w
        if abs(y - 44) < 7 and i % 2 or (x < -6 and 31 < y < 40): continue
        r = U(.16, .62) * (1 if i % 5 else .7); ball('boulder', x, y, -.04, r, r * .9, r * .66, 14, .55); ball('snowy', x, y + .02, r * .34, r * .90, r * .82, r * .36, 14, .40)
    for cx, cy in ((-12.6, 19.5), (-11.9, 24.5), (-14.6, 22.0), (12.6, 20.5), (14.4, 25.5), (13.1, 29.5)):      # reeds in tufts, heavy heads bent by snow
        for i in range(46):
            x = cx + R.gauss(0, .42); y = cy + R.gauss(0, .35); z = h(x, y); a = U(-.45, .45); H = U(.7, 1.45); q = [(x + a * t ** 2.2 * H, y, z - .05 + H * t * (1 - .12 * abs(a) * t)) for t in [k / 7 for k in range(8)]]
            tube('rope', q, lambda t: .011 * (1 - .6 * t), 4, False); i % 3 == 0 and tube('reed', [Vector(q[-2]), Vector(q[-1]), Vector(q[-1]) + Vector((a * .12, 0, .10))], .024, 6)
    flush('shore'); T = []
    for s in range(3): R.seed(70 + s); laden(7.5 + s, .55 if s else .8); T.append(flush('laden%d' % s, False))
    B = []
    for s in range(2): bare(8.5, 31 + s, 6); B.append(flush('bare%d' % s, False))
    R.seed(9)
    for x, y, k, i in ((-15.8, 23.5, .85, 1), (-19.5, 28, 1.05, 2), (-24.5, 36, 1.15, 0), (-29, 44, 1.2, 1), (-20, 58, 1.1, 2), (-35, 58, 1.2, 1), (17.2, 24.5, .8, 2), (20.8, 30, 1.0, 1), (25.5, 37, 1.15, 0), (28.5, 45, 1.1, 2), (24, 58, 1.1, 1), (38, 60, 1.2, 0), (-8, 62, 1.0, 1), (-13, 68, 1.1, 0), (8, 74, .9, 2), (22, 78, 1.1, 0)): inst(T[i], x, y, h(x, y) - .15, U(0, 6), k)
    for x, y, k, i in ((-6.2, 50, 1.15, 0), (-31, 52, 1.2, 1)): inst(B[i], x, y, h(x, y) - .1, U(0, 6), k)
    n = 0
    while n < 850:
        y = U(82, 272); x = U(-.76, .76) * y; c, w = creek(y)
        if (y < 140 and abs(x - c) < w + 3) or (y < 98 and abs(x - 2.5) < 9) or fb(x * .02, y * .02, 3, 3.) < U(-.4, .2): continue
        inst(R.choice(T), x, y, h(x, y) - .2, U(0, 6), U(.65, 1.15)); n += 1
def live():
    return dict(smoke=[(-17.6, 40.8, 10.6, 1.1), (4.1, 87.6, h(2.5, 84) + 8.2, 1.)],
        look=dict(all=dict(fogk=[70, 600, .95]), day=dict(fog=[.62, .74, .88], skyT=[.18, .33, .56], skyM=[.42, .59, .78], cover=.8, expo=.64, glow=.34, con=1.33, sat=1.34, tint=[.97, 1., 1.04], lift=[-.03, -.02, 0]), dusk=dict(cover=.75), night=dict(expo=1.68, fog=[.050, .082, .140], cover=.5)))
