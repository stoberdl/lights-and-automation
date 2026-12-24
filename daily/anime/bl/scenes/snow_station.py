"""A small country station in deep snow: a one-car train waits at the platform with its lamps on, forest and peaks behind."""
from wild import *
CAM = dict(z=3.2, f=1800, hor=318); WATER = False; SNOWY = True
WEATHER = ("", "-snow")
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (v - a) / (b - a))))
RAILS = (18.6, 31.0)
def h(x, y):
    n = fb(x * .06, y * .06, 3, 2.); bed = max(1 - sm(1.6, 4.2, abs(y - r)) for r in RAILS)
    v = .60 + .30 * n + .07 * fb(x * .4, y * .4, 3, 5.) + 1.5 * sm(44, 66, y) + 11 * sm(110, 268, y) * (1 + .5 * fb(x * .012, y * .012, 3, 8.))
    if 32 < y < 45: v = min(v, .62)
    return lerp(v, .33 + .03 * noise.noise(Vector((x * 2.2, y * 2.2, 4))), bed)
def track(y0):
    x = -26.
    while x < 26: box('bark', x, y0 - 1.15, .26, x + .24, y0 + 1.15, .375 + U(-.01, .012)); x += .62
    for s in (-1, 1): y = y0 + s * .56; box('iron', -40, y - .06, .37, 40, y + .06, .39); box('iron', -40, y - .015, .39, 40, y + .015, .46); box('zinc', -40, y - .035, .46, 40, y + .035, .50)
def train(L=15.6, W=2.7):
    """One railcar along x, its middle at the origin, wheels on z = 0. Real seats and lamps inside."""
    H0, S0, S1, H1 = .95, 1.80, 2.72, 3.12; x0, x1 = -L / 2, L / 2; f = -W / 2; doors = (-5.6, 5.6); wins = [-3.75 + i * 1.5 for i in range(6)]
    ops = sorted([(d - .55, d + .55, 1) for d in doors] + [(w - .56, w + .56, 0) for w in wins] + [(s * 7.05 - .32, s * 7.05 + .32, 0) for s in (-1, 1)])
    box('w_cream', x0 + .1, -f - .13, S0, x1 - .1, -f - .08, S1)          # the far side is all wall: the lamps light it
    for y, s in ((f, 1), (-f, -1)):
        a, b = min(y, y + s * .07), max(y, y + s * .07); p = x0
        for u, v, d in ops + [(x1, x1, 0)]:
            box('p_cream', p, a, S0, u, b, S1); box('p_red', p, a, H0, u, b, S0)
            if v > u and not d: box('p_red', u, a, H0, v, b, S0)
            p = v
        box('p_cream', x0, a, S1, x1, b, H1)
    for z, m, t in ((S0, 'p_gold', .025), (H0 + .10, 'p_gold', .015)):
        p = x0
        for u, v in [(d - .55, d + .55) for d in doors] + [(x1, x1)]: box(m, p, f - .012, z - t, u, f + .01, z + t); p = v
    for u, v, d in ops:
        z0 = H0 + .08 if d else S0; m = 'p_red' if d else 'zinc'
        if d:
            c = (u + v) / 2; box('p_red', u, f + .05, H0, v, f + .10, S0 - .08); box('iron', c - .012, f + .035, H0, c + .012, f + .11, S1); box('p_red', u, f + .05, S0 - .08, u + .07, f + .10, S1); box('p_red', v - .07, f + .05, S0 - .08, v, f + .10, S1); box('zinc', u - .02, f - .16, H0 - .10, v + .02, f + .1, H0 - .04); [tube('brass', [(u - .10 if s < 0 else v + .10, f - .05, 1.35), (u - .10 if s < 0 else v + .10, f - .05, 2.2)], .016, 6) for s in (-1, 1)]
        else: [box(m, *q) for q in ((u, f - .01, S0, u + .035, f + .06, S1), (v - .035, f - .01, S0, v, f + .06, S1), (u, f - .01, S0, v, f + .06, S0 + .035), (u, f - .01, S1 - .035, v, f + .06, S1), (u, f - .005, S0 + .55, v, f + .05, S0 + .575))]
        quad('glass', (u, f + .04, S0 - .08 if d else S0), (v, f + .04, S0 - .08 if d else S0), (v, f + .04, S1), (u, f + .04, S1))
    # inside: floor, ceiling, seats, luggage rack, lamps
    box('plank', x0, f + .1, H0 - .06, x1, -f - .1, H0); box('w_cream', x0 + .05, f + .1, H1 - .06, x1 - .05, -f - .1, H1); box('w_cream', -6.6, -f - .12, H0, 6.6, -f - .08, S0)
    for w in wins:
        for y in (-f - .62, f + .62): box('p_green', w - .62, y - .42, H0 + .1, w - .20, y + .42, H0 + .46); box('p_green', w - .70, y - .42, H0 + .1, w - .58, y + .42, H0 + 1.08); box('timber', w - .72, y - .44, H0 + 1.06, w - .56, y + .44, H0 + 1.12)
    tube('brass', [(-4.8, .55, 2.55), (4.8, .55, 2.55)], .02, 6); [ball('lampglow', x, 0, H1 - .12, .13, None, .07, 8) for x in (-6., -3.6, -1.2, 1.2, 3.6, 6.)]; [light(x, -.35, 2.55, 46, r=.25) for x in (-7.1, -5.4, -3., -1., 1., 3., 5.4, 7.1)]
    for s in (-1, 1): box('timber', s * 6.55 - .03, f + .1, H0, s * 6.55 + .03, -f - .1, H1)
    # ends
    for s in (-1, 1): X = s * L / 2; a, b = min(X, X + s * .06), max(X, X + s * .06); box('p_red', a, f, H0, b, -f, S0); box('p_cream', a, f, S1, b, -f, H1); [box('p_cream', a, y - .06, S0, b, y + .06, S1) for y in (f + .06, -.45, .45, -f - .06)]; quad('glass', (X, f, S0), (X, -f, S0), (X, -f, S1), (X, f, S1)); [lathe('iron', X + s * .05, y, [(.05, 1.3), (.15, 1.3), (.15, 1.56), (0, 1.56)], 14) for y in (-.85, .85)]; [ball('lampglow', X + s * .14, y, 1.43, .10, None, None, 8) for y in (-.85, .85)]; box('iron', a, -.2, .55, b + (.35 if s > 0 else 0), .2, .75)
    # roof with its snow
    n = 14; arc = lambda t, k, e: ((t - .5) * (W + e), H1 + k * math.sin(PI * t) ** .75)
    for m, k, e, z in (('slate', .34, .12, 0), ('snowy', .50, .02, .03)):
        P = [arc(i / n, k, e) for i in range(n + 1)]; vs = [(X, y, q + z) for X in (x0 - .1, x1 + .1) for y, q in P]; put(m, vs, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)] + [tuple(range(n + 1)), tuple(range(n + 1, 2 * n + 2))])
    for x in (-4.4, 0, 4.4): box('zinc', x - .35, -.3, H1 + .40, x + .35, .3, H1 + .62); ball('snowy', x, 0, H1 + .62, .42, .36, .12, 8, .2)
    # running gear
    box('iron', x0 + .2, f + .18, .62, x1 - .2, -f - .18, H0 - .05)
    for x in (-5.4, 5.4):
        box('iron', x - 1.35, f + .28, .40, x + 1.35, f + .38, .62)
        for w in (-.85, .85): tube('iron', [(x + w, -.62, .40), (x + w, -.50, .40)], .40, 24); tube('zinc', [(x + w, f + .24, .40), (x + w, f + .30, .40)], .12, 14)
        for w in (-.3, .3): [tube('iron', [(x + w + .06 * math.cos(q), f + .26 + .06 * math.sin(q), .42 + q * .011) for q in [k * .5 for k in range(34)]], .012, 4, False)]
    for x, w in ((-2.2, 1.6), (.9, 1.1), (2.6, .8)): box('coal', x - w / 2, f + .22, .30, x + w / 2, f + .8, .72)
def clock(x, y, z, r=.36):
    c = lambda r, n=32: [(x + r * math.cos(a), z + r * math.sin(a)) for a in [k / n * 2 * PI for k in range(n)]]
    poly('dial', *[(a, y - .10, b) for a, b in c(r)]); tube('iron', [(a, y - .11, b) for a, b in c(r) + c(r)[:1]], .035, 8, False); [bar('iron', (x + .80 * r * math.cos(a), y - .115, z + .80 * r * math.sin(a)), (x + .93 * r * math.cos(a), y - .115, z + .93 * r * math.sin(a)), .02, .01) for a in [k / 12 * 2 * PI for k in range(12)]]
    for a, l, w in ((1.05, .5, .035), (2.2, .74, .022)): bar('iron', (x, y - .12, z), (x + l * r * math.cos(a), y - .12, z + l * r * math.sin(a)), w, .01)
def bench(x, y, z):
    for i in range(4): box('plank', x - .9, y - .28 + i * .13, z + .44, x + .9, y - .17 + i * .13, z + .475)
    for i in range(3): box('plank', x - .9, y + .27, z + .60 + i * .14, x + .9, y + .30, z + .71 + i * .14)
    for s in (-.7, .7): tube('iron', [(x + s, y - .24, z), (x + s, y - .22, z + .43), (x + s, y + .26, z + .43), (x + s, y + .32, z + 1.02)], .022, 6); tube('iron', [(x + s, y + .26, z), (x + s, y + .26, z + .43)], .022, 6)
def build():
    country(); glow('dial', '#ffe2b0', .42); grid('snowy', fan(560), steps(6, 285, 430), h)
    grid('peak', fan(640), steps(276, 900, 460), lambda x, y: 9 + 118 * ridge((x * .82 + y * .57) * .0041 + 4.6, (y * .82 - x * .57) * .0041, 7, 6.) * sm(280, 520, y) * (1 - .4 * sm(640, 900, y)) * (.62 + .42 * math.exp(-((x - 60) / 120) ** 2) + .25 * math.exp(-((x + 280) / 120) ** 2))); flush('land')
    [track(y) for y in RAILS]; TX = -8.2
    with at(TX, RAILS[1], .50): train()
    # the platform
    Q = 1.18; x = -27.
    while x < 30: l = U(1.1, 1.6); box('stone', x, 32.75, .2, x + l - .012, 33.0, Q - .10); box('cap', x, 32.66, Q - .10, x + l - .014, 33.25, Q + U(-.004, .006)); x += l
    box('cobble', -27, 33.2, .3, 30, 44, Q - .02); vs = []; nx, ny = 170, 26
    for j in range(ny + 1):
        for i in range(nx + 1): a, b = lerp(-27, 30, i / nx), lerp(33.45, 44, j / ny); walk = math.exp(-((b - 35.0 - .3 * math.sin(a * .3)) / .8) ** 2); vs.append((a, b, Q - .02 + (.14 + .05 * fb(a * .7, b * .7, 3, 1.)) * sm(0, .5, b - 33.45) * (1 - .62 * walk)))
    put('snowy', vs, [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)])
    SX, SY = 10.6, 41.0
    with at(SX, SY - 1.6, Q): house(w=11.0, floors=(2.9,), wall_='w_cream', roof='slate', side=True, d=6, pitch=.9, tim=True, shut='p_green', base='w_cream', dormers=2, seed=61, lit=1., chim=(.55,))
    # the canopy on its posts
    A, B, Y0, Y1, Z0, Z1 = 4.2, 17.0, 36.4, 39.5, Q + 2.75, Q + 3.25
    put('p_green', [(A, Y0, Z0), (B, Y0, Z0), (B, Y1, Z1), (A, Y1, Z1), (A, Y0, Z0 + .08), (B, Y0, Z0 + .08), (B, Y1, Z1 + .08), (A, Y1, Z1 + .08)], BOX); n = 40; vs = [(lerp(A - .05, B + .05, i / n), lerp(Y0 - .08, Y1, j / 6), lerp(Z0, Z1, j / 6) + .08 + (.20 + .05 * noise.noise(Vector((i * .4, j, 3)))) * min(1, j * .9 + .12) * min(1, i * .7, (n - i) * .7)) for j in range(7) for i in range(n + 1)]; put('snowy', vs, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(6) for i in range(n)])
    k = A
    while k < B - .05: poly('p_cream', (k, Y0 - .02, Z0 + .06), (k + .2, Y0 - .02, Z0 + .06), (k + .2, Y0 - .02, Z0 - .12), (k + .1, Y0 - .02, Z0 - .20), (k, Y0 - .02, Z0 - .12)); k += .2
    for x in (4.6, 8.7, 12.5, 16.6): box('p_green', x - .07, Y0 + .12, Q, x + .07, Y0 + .26, Z0); lathe('p_green', x, Y0 + .19, [(.17, Q), (.17, Q + .28), (.11, Q + .34), (.09, Q + .36)], 12); [tube('p_green', [(x, Y0 + .19, Z0 - .62), (x + s * .3, Y0 + .19, Z0 - .30), (x + s * .62, Y0 + .19, Z0 - .02)], .035, 6) for s in (-1, 1)]
    for a, b in ((4.6, 8.7), (8.7, 12.5), (12.5, 16.6)): garland((a, Y0 + .04, Z0 - .22), (b, Y0 + .04, Z0 - .22), .22); lantern((a + b) / 2, Y0 + 1.1, Z0 + .10, 1.1, 60)
    clock(2.9, 36.3, Q + 2.75, .42); lathe('iron', 2.9, 36.4, [(.12, Q), (.10, Q + .3), (.05, Q + .4), (.045, Q + 2.3), (0, Q + 2.31)], 12); light(2.9, 35.2, Q + 2.0, 12)
    bench(7.0, 37.6, Q); bench(14.4, 37.6, Q); [box(c, x, 36.9, Q, x + w, 37.25, Q + t) for c, x, w, t in (('p_brown', 9.5, .7, .46), ('p_navy', 10.3, .5, .62))]; box('p_red', 9.62, 36.95, Q + .46, 10.1, 37.2, Q + .72); [tube('brass', [(x - .09, 37.07, t), (x - .07, 37.07, t + .07), (x + .07, 37.07, t + .07), (x + .09, 37.07, t)], .014, 5) for x, t in ((9.86, Q + .72), (10.55, Q + .62))]
    barrel(17.6, 37.4, Q, 1.05); crate(18.4, 37.6, Q, .6, .2); crate(18.5, 37.6, Q + .6, .46, -.1)
    for x in (-21., -13.5, -2.2, 1.0, 20.5): lamppost(x, 35.9, Q, 3.0, 1., 120); ball('snowy', x, 35.9, Q + 3.84, .17, None, .10, 6, .2)
    # a boarded crossing to the platform, a lamp beside it, a bank of snow left by the plough
    for y0 in RAILS[:1]:
        for i in range(9): box('plank', 5.2, y0 - 1.05 + i * .235, .44, 8.2, y0 - .83 + i * .235, .515 + U(-.006, .006))
    for x, y in ((4.6, 21.6), (9.0, 21.4)): z = h(x, y); lathe('timber', x, y, [(.07, z - .2), (.065, z + 1.25), (0, z + 1.28)], 8); lantern(x, y, z + 1.45, 1.15, 60, False); ball('snowy', x, y, z + .02, .26, None, .12, 6, .2)
    fence([(-16 + i * 2.1, 14.9 + .25 * math.sin(i * .8)) for i in range(7)], h); fence([(9.6 + i * 2.1, 15.1 + .2 * math.sin(i)) for i in range(4)], h)
    # a signal, the fence behind the platform, telegraph poles along the line
    lathe('iron', 21.6, 28.4, [(.10, .3), (.08, 5.0), (0, 5.02)], 10); box('p_red', 20.45, 28.32, 4.45, 21.6, 28.36, 4.72); box('p_cream', 20.62, 28.31, 4.45, 20.78, 28.365, 4.72); ball('ball0', 21.85, 28.3, 4.58, .13); ball('lampglow', 21.85, 28.26, 4.2, .11); ladder = [box('iron', 21.72, 28.36, .6 + i * .32, 22.02, 28.39, .63 + i * .32) for i in range(12)]; [tube('iron', [(q, 28.38, .4), (q, 28.38, 4.4)], .014, 5) for q in (21.72, 22.02)]
    fence([(-29 + i * 2.2, 44.6) for i in range(15)], lambda x, y: Q - .1); PO = [(-30, 47), (-16.5, 47), (-3, 47), (19.5, 47), (33, 47)]
    for x, y in PO:
        z = h(x, y); lathe('bark', x, y, [(.13, z - .3), (.09, z + 6.6), (0, z + 6.62)], 8); [box('timber', x - .7, y - .05, z + q, x + .7, y + .05, z + q + .1) for q in (5.7, 6.2)]; [lathe('w_white', x + a, y, [(.035, z + q + .1), (.05, z + q + .16), (.03, z + q + .22), (0, z + q + .23)], 8) for a in (-.6, .6) for q in (5.7, 6.2)]; ball('snowy', x, y, z + 6.62, .14, None, .08, 5, .2)
    with at(3.4, 25.2, h(3.4, 25.2) - .04, .15): snowman(.95)
    flush('station')
    for (a, p), (b, q) in zip(PO, PO[1:]): [tube('iron', sag((a + s, p, h(a, p) + z), (b + s, q, h(b, q) + z), .5, 24), .012, 4) for s in (-.6, .6) for z in (5.93, 6.43)]
    flush('swing'); T = []
    for s in range(3): R.seed(70 + s); laden(7.5 + s, .55 if s else .8); T.append(flush('laden%d' % s, False))
    R.seed(6)
    for x, y, k, i in ((-11.6, 14.6, .82, 1), (-18.4, 25.4, 1., 2), (16.2, 24.6, .74, 0), (19.0, 25.6, .95, 1), (-24, 50, 1.1, 1), (-19.5, 53, 1.2, 2), (-12, 51, 1., 0), (-7.5, 55, 1.15, 1), (.6, 52, 1.05, 2), (3.4, 57, 1.2, 1), (20.5, 51, 1.1, 0), (25, 49, 1.15, 2), (30, 53, 1.2, 1)): inst(T[i], x, y, h(x, y) - .15, U(0, 6), k)
    n = 0
    while n < 850:
        y = U(66, 272); x = U(-.76, .76) * y
        if fb(x * .02, y * .02, 3, 3.) < U(-.4, .2): continue
        inst(R.choice(T), x, y, h(x, y) - .2, U(0, 6), U(.65, 1.15)); n += 1
def live():
    return dict(smoke=[(13.6, 42.4, 8.9, 1.1)],
        look=dict(all=dict(fogk=[70, 600, .95]), day=dict(fog=[.62, .74, .88], skyT=[.18, .33, .56], skyM=[.42, .59, .78], cover=.8, expo=.62, glow=.34, con=1.33, sat=1.34, tint=[.97, 1., 1.04], lift=[-.03, -.02, 0]), night=dict(expo=1.65, fog=[.050, .082, .140], cover=.8)))
