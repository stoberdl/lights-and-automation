"""Rainy canal town two days before Christmas: shops lit in the grey daylight, a tree on the quay, boats, a stone bridge."""
from town import *
CAM = dict(z=1.8, f=1800, hor=350); WATER = True
def build():
    Q = 1.0; D = 40.
    # quay: blocks with coping stones, cobbles behind, steps and iron rings
    def quay(x0, x1, y, back=60):
        box('stone', x0, y, -.02, x1, y + .5, Q - .16); x = x0
        while x < x1: l = U(.9, 1.3); box('cap', x, y - .07 + U(-.01, .01), Q - .16, min(x + l, x1) - .012, y + .55, Q + U(0, .012)); x += l
        for j in range(int((D - y - .5) / .17) + 4):
            x = x0 + (j % 2) * .1
            while x < x1: l = U(.16, .25); r = U(-.01, .012); box('cobble', x, y + .55 + j * .17, Q - .1, x + l - .015, y + .55 + j * .17 + .155, Q + r); x += l
        box('cobble', x0, y + .5, Q - .3, x1, back, Q - .05)
        for x in [x0 + 1.5 + i * 3.7 for i in range(int((x1 - x0) / 3.7))]: tube('iron', [(x + .11 * math.cos(a), y - .09, .52 + .11 * math.sin(a)) for a in [i / 16 * 2 * PI for i in range(17)]], .013, 6, False)
        for i in range(int((x1 - x0) * 30)): foliage('ivy', Vector((x0 + (x1 - x0) * R.random(), y - U(0, .05), U(0, 1) ** 2.5 * .5)), .05) if 0 else None
    quay(-8.2, 34, 34); quay(-36, -21.5, 34)
    for sx, x0, x1 in ((0, -8.26, -7.7), (0, -22., -21.44)): box('stone', x0, 34.6, -.02, x1, 66, Q); box('cap', x0 - .06, 34.62, Q - .05, x1 + .06, 66, Q + .05)
    for x in (-7.9, 5.6, 15.2): 
        for i in range(5): box('iron', x - .02 if 0 else x + 1.2, 33.86, .02 + i * .2, x + 1.6, 33.9, .05 + i * .2)
        for s in (1.2, 1.57): box('iron', x + s, 33.86, 0, x + s + .035, 33.93, Q + .25)
    with at(0, D, Q):
        def H(x, rot=0, **k):
            with at(x, 0, 0, rot): return house(**k)
        H(-4.45, w=6.5, floors=(2.62, 2.25), wall_='w_cream', roof='tile', pitch=1.08, shop=dict(c='p_red', awn='awn_red', goods=bread, door=1), chim=(.45,), lit=1, seed=1)
        H(1.62, w=5.3, floors=(2.55, 2.1), wall_='w_teal', roof='slate', side=True, pitch=.95, d=5.6, shop=dict(c='p_navy', awn=None, goods=books, door=-1), tim=False, shut='p_navy', dormers=2, chim=(-.8,), seed=2, frame='p_cream')
        H(7.75, w=6.2, floors=(2.55,), wall_='w_mustard', roof='tile2', side=True, pitch=.92, d=5.4, shop=dict(c='p_green', awn='awn_green', goods=toys, door=1), tim=True, dormers=2, chim=(.75,), seed=3)
        H(13.35, w=4.9, floors=(2.45, 1.95), wall_='w_rose', roof='tile', pitch=.98, tim=True, chim=(-.4,), seed=4, base='w_rose', lit=.6)
        H(18.9, w=6.0, floors=(2.45, 1.75), wall_='w_sage', roof='slate', side=True, pitch=.75, d=5.4, tim=False, shut='p_green', chim=(-.7,), seed=5, base='w_sage', lit=.5)
        H(25.2, w=6.4, floors=(2.45,), wall_='w_blue', roof='tile2', side=True, pitch=.95, d=5.6, tim=False, shut='p_cream', dormers=2, chim=(.6,), seed=6, base='w_blue', lit=.6)
        H(-25.0, w=6.6, floors=(2.4,), wall_='w_ochre', roof='tile', side=True, pitch=.9, d=5.4, tim=True, dormers=2, chim=(.7,), seed=7, base='w_ochre', lit=.8); H(-32.0, w=6.4, floors=(2.4, 1.8), wall_='w_cream', roof='slate', side=True, pitch=.8, d=5.4, tim=False, shut='p_teal', chim=(0,), seed=8, base='w_cream')
    # the bridge over the side canal
    x0, x1, y0, y1 = -21.9, -7.8, 45.2, 48.2; n = 28; cx = (x0 + x1) / 2; rx = 5.3; arc = lambda a: (cx - rx * math.cos(a), 2.5 * math.sin(a) + .05); top = lambda x: 2.05 + 1.55 * math.cos((x - cx) / (x1 - x0) * PI * .92)
    P = [arc(i / n * PI) for i in range(n + 1)]
    for y in (y0, y1): vs = [(x0, y, 0), (P[0][0], y, 0)] ; pts = [(x0, 0)] + P + [(x1, 0)]; tp = [(q[0] if 0 < i < len(pts) - 1 else q[0], top(q[0])) for i, q in enumerate(pts)]; put('stone', [(a, y, b) for a, b in pts] + [(a, y, b) for a, b in tp], [(i, i + 1, i + 1 + len(pts), i + len(pts)) for i in range(len(pts) - 1)])
    put('stone', [(a, y, b) for y in (y0, y1) for a, b in P], [(i, i + 1, i + n + 2, i + n + 1) for i in range(n)])
    for i in range(n): 
        a, b = i / n * PI + .012, (i + 1) / n * PI - .012; q = [(cx - (rx + e) * math.cos(t), y0 - .06, (2.5 + e) * math.sin(t) + .05) for e in (0, .42) for t in (a, b)]; put('cap', [q[0], q[1], q[3], q[2]] + [(p[0], y0 + .05, p[2]) for p in (q[0], q[1], q[3], q[2])], BOX)
    N_ = 40
    for i in range(N_):
        a, b = lerp(x0, x1, i / N_), lerp(x0, x1, (i + 1) / N_)
        for y in (y0 - .05, y1 - .2): bar('stone', (a, y + .12, top(a) + .28), (b, y + .12, top(b) + .28), .24, .62); bar('cap', (a + .01, y + .12, top(a) + .64), (b - .01, y + .12, top(b) + .64), .36, .13)
        quad('cobble', (a, y0, top(a)), (b, y0, top(b)), (b, y1, top(b)), (a, y1, top(a)))
    for i in range(6): X = lerp(x0 + .5, x1 - .5, i / 6); Y = lerp(x0 + .5, x1 - .5, (i + 1) / 6); garland((X, y0 - .15, top(X) + .60), (Y, y0 - .15, top(Y) + .60), .28)
    for x in (cx - 4.6, cx + 4.6): lamppost(x, y0 + .05, top(x) + .6, 1.7, .9, 60)
    # the quay's own life
    for x in (-7.2, -1.05, 10.9, 17.0, 23): lamppost(x, 35.1, Q, 3.0)
    def table(x, y):
        lathe('iron', x, y, [(.24, Q), (.22, Q + .03), (.03, Q + .06), (.03, Q + .70), (.10, Q + .72)], 14); lathe('p_teal', x, y, [(0, Q + .72), (.36, Q + .72), (.37, Q + .75), (.0, Q + .75)], 22); ball('ball0', x, y, Q + .80, .04, n=5); ball('lampglow', x + .10, y, Q + .82, .035, None, .06, 5)
        for s in (-1, 1):
            with at(x + s * .62, y + .05, Q, s * .3):
                box('p_teal', -.2, -.2, .43, .2, .2, .46); [tube('iron', [(a * .17, b * .17, 0), (a * .17, b * .17, .44)], .012, 5) for a in (-1, 1) for b in (-1, 1)]; [tube('iron', [(s * .19, b * .17, .44), (s * .22, b * .17, .92)], .012, 5) for b in (-1, 1)]; box('p_teal', s * .21 - .012, -.19, .70, s * .21 + .012, .19, .90)
    table(-6.1, 37.6); table(-3.9, 37.2)
    for x in (-6.1, -3.9): # furled and open umbrellas over the tables
        tube('timber', [(x, 37.45, Q), (x, 37.45, Q + 2.35)], .025, 8); n = 16; R_ = 1.15; put('tarp' if x < -5 else 'curtain', [(x, 37.45, Q + 2.36)] + [(x + R_ * k * math.cos(i / n * 2 * PI), 37.45 + R_ * k * math.sin(i / n * 2 * PI), Q + z - (.03 if i % 2 else 0)) for k, z in ((.5, 2.20), (1, 1.95), (1.0, 1.80)) for i in range(n)], [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + r * n + i, 1 + r * n + (i + 1) % n, 1 + (r + 1) * n + (i + 1) % n, 1 + (r + 1) * n + i) for r in range(2) for i in range(n)])
    barrel(-.35, 38.7, Q); barrel(.15, 38.9, Q, .85); crate(-.9, 38.5, Q, .55, .2, 'ball0'); crate(-.86, 38.52, Q + .39, .45, -.1, 'bread')
    with at(3.55, 38.9, Q, .08, tilt=-.10): bicycle()
    for i, (x, c) in enumerate(((5.9, 'g0'), (6.4, 'g1'), (6.15, 'g3'))): k = .5 - i * .09; box(c, x - k / 2, 36.2 - k / 2, Q + (.0 if i < 2 else .42), x + k / 2, 36.2 + k / 2, Q + (.0 if i < 2 else .42) + k * .8); box('ribbon', x - .03, 36.2 - k / 2 - .01, Q + (.0 if i < 2 else .42), x + .03, 36.2 + k / 2 + .01, Q + (.0 if i < 2 else .42) + k * .81); bow(x, 36.2, Q + (.0 if i < 2 else .42) + k * .86, .14)
    for x in (12.0, 20.2): # benches
        with at(x + .9, 35.6, Q): [box('plank', -.8, -.22 + i * .15, .44, .8, -.10 + i * .15, .48) for i in range(3)]; [box('plank', -.8, .24, .60 + i * .15, .8, .28, .72 + i * .15) for i in range(3)]; [tube('iron', [(s, -.2, 0), (s, -.2, .44), (s, .24, .44), (s, .30, 1.0)], .022, 6) for s in (-.65, .65)]
    for x in (9.2, 14.8, -7.6, 3.0): lathe('iron', x, 34.35, [(.13, Q), (.10, Q + .08), (.09, Q + .42), (.14, Q + .46), (.14, Q + .54), (0, Q + .58)], 14)
    for cx_, wd in ((-6.0, 1.3), (1.6, 1.0), (7.4, 1.6), (13.0, 1.2), (18.6, 1.8), (24, 1.2), (-24.4, 1.4), (-29, 1.8)):
        for i in range(int(wd * 420)): u = U(-1, 1); foliage('ivy' if R.random() < .8 else 'ivyred', Vector((cx_ + u * wd * U(.4, 1), 33.92 - U(0, .07), Q + .04 - abs(R.gauss(0, .30)) * (1.15 - abs(u)))), .085)
    for x in (-7.2, -1.05, 10.9, 17.0, 23):
        for s_ in (-1, 1):
            for i in range(90): foliage('needle' if i % 3 else 'ivy', Vector((x + s_ * .32 + U(-.12, .12), 35.1 + U(-.12, .12), Q + 2.28 + U(-.14, .10))), .10)
            for i in range(12): ball('berry', x + s_ * .32 + U(-.14, .14), 35.0 - U(0, .1), Q + 2.28 + U(-.12, .1), .018, n=3)
    for x, y in ((-7.9, 15.6), (-8.3, 15.75), (6.0, 21), (14.2, 26)): lathe('bark', x, y, [(.13, -.1), (.12, 1.35), (.10, 1.42), (0, 1.44)], 12); lathe('rope', x, y, [(.15, .95), (.16, 1.0), (.15, 1.05), (.16, 1.1), (.15, 1.15)], 12)
    flush('town')
    # everything the wind or the water moves, drawn apart from the rest
    L = [-7.2, -1.05, 4.35, 10.9, 17.0, 23]
    for a, b in zip(L, L[1:]):
        pts = sag((a, 35.1, Q + 3.55), (b, 35.1, Q + 3.55), .62, 30); tube('iron', pts, .010, 5)
        for i in range(1, 30, 2): p = pts[i]; tube('iron', [p, (p[0], p[1], p[2] - .09)], .010, 4); ball('bulb', p[0], p[1], p[2] - .14, .048, None, .06, 6)
        light((a + b) / 2, 35, Q + 3.0, 40)
    # boats: one near, two along the quay; mooring posts
    with at(-5.0, 14.6, 0, .30): boat('hull')
    with at(-3.6, 33.0, 0, .04, .93): boat('hull2', tarp=None)
    with at(9.6, 33.0, 0, 3.1, .93): boat('hull', tarp='tarp2')
    tube('rope', sag((-7.9, 15.5, 1.0), (-7.1, 13.95, .66), .18), .018, 6); tube('rope', sag((-5.7, 33, .6), (-7.6, 34.35, Q + .3), .15), .014, 6)
    flush('swing')
    # trees: instances
    fir(5.0, 230, True, 1.7); t = flush('xmastree', False); bpy.data.collections['swing'].objects.link(inst(t, 4.35, 36.9, Q)); light(4.35, 35.6, Q + 2.2, 150); light(4.35, 35.8, Q + 1., 90)
    fir(6.5, 0, False, .55); f = flush('fir', False); trees = []
    for s in range(3): bare(8, 11 + s); trees.append(flush('bare%d' % s, False))
    for x, y, k in ((-8.6, 50, .95), (-23.5, 52, 1.0), (16.2, 47, .85), (29.5, 46, .9), (-29, 49, .9)): inst(R.choice(trees), x, y, 1, U(0, 6), k)
    for i in range(70): y = U(75, 190); x = U(-.75, .75) * y; inst(f if R.random() < .7 else R.choice(trees), x, y, U(0, 3) + max(0, y - 100) * .04, U(0, 6), U(1.0, 1.8))
    # the far side of town, soft in the rain, and the church
    for i in range(3):
        house(U(5.5, 7), (2.6, 2.2) if i else (2.6, 2.1, 1.9), ('w_cream', 'w_rose', 'w_blue')[i], ('tile', 'slate', 'tile2')[i], side=i == 1, tim=i != 1, shut='p_green', garl=False, dormers=2, seed=20 + i, base=('w_cream', 'w_rose', 'w_blue')[i], box_=None); h = flush('far%d' % i, False); trees.append(h)
    for x, y, i in ((-13.5, 78, 0), (-20.3, 80, 1), (-27, 79, 2), (-6.8, 79, 2), (-33.5, 84, 0), (-41, 88, 1), (0, 64, 1), (7, 66, 0), (14, 64, 2), (21, 66, 1), (28, 64, 0), (35, 67, 2), (42, 70, 1)): inst(trees[3 + i], x, y, .9, U(-.05, .05))
    box('w_cream', -3., 0, 0, 3., 6, 13); [box('cap', -3.2, -.2, z, 3.2, 6.2, z + .35) for z in (6, 12.8)]; [box('roomdim', x - .35, -.05, 8, x + .35, .0, 10.6) for x in (-1.2, 1.2)]; lathe('slate', 0, 3, [(3.5, 13), (2.5, 14.6), (.03, 24.2)], 8); tube('brass', [(0, 3, 24), (0, 3, 25.6)], .06); box('brass', -.5, 2.95, 24.8, .5, 3.05, 24.95); ch = flush('church', False); inst(ch, -29.5, 118, 1.5, 0, 1.)
    quad('cobble', (-220, 70, .8), (220, 70, .8), (220, 400, 9), (-220, 400, 9)); flush('land')

def live():
    """What moves, in metres; see live.py."""
    Q = 1.0; L = [-7.2, -1.05, 4.35, 10.9, 17.0, 23]
    return dict(spans=[(a, b, 35.1, Q + 3.2) for a, b in zip(L, L[1:])], stand=[(4.35, 36.9, Q, 5.2, 1.9)], bob=[(-5.0, 14.6, 0, 3.0, 1.35, 3.6), (-3.6, 33.0, 0, 2.5, 1.3, 1.3), (9.6, 33.0, 0, 2.5, 1.3, 1.3)],
        drip=[(-7.4, -3.0, 38.6, Q + 2.05, Q), (-7.2, -5.0, 37.4, Q + 1.8, Q), (-5.0, -2.8, 37.4, Q + 1.8, Q), (5.0, 9.4, 38.6, Q + 2.0, Q), (-1.0, 4.2, 39.4, Q + 4.4, Q + .1), (4.6, 10.9, 39.5, Q + 2.3, Q + .1), (16, 21.8, 39.5, Q + 4.0, Q + .1), (-28.2, -21.7, 39.5, Q + 2.2, Q + .1), (-19.5, -10, 45.1, 2.4, 0)],
        splash=[(-8, 34, 34.0, 35.2, Q + .01, 1.), (-8, 34, 35.2, 38.5, Q + .01, .7), (-36, -21.5, 34, 36, Q + .01, 1.), (-21.5, -8.2, 45.1, 45.3, 3.2, .3)], smoke=[(-3.0, 43.4, 9.4, 1.0), (-.5, 43.2, 9.6, .8), (22.9, 43, 6.6, .8), (-22.7, 43, 6.6, .9)], tree=(4.35, 36.9, Q, 5.2))
