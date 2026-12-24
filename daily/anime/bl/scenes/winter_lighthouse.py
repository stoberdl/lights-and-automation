"""A striped lighthouse on a snowy point, the keeper's house beside it, a jetty with a red boat, dark sea and far white hills."""
from wild import *
CAM = dict(z=3.0, f=1800, hor=335); WATER = True; SNOWY = True
WEATHER = ("", "-snow")
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (v - a) / (b - a))))
LX, LY = 17.6, 64.
def h(x, y):
    n = fb(x * .06, y * .06, 4, 3.); k = fb(x * .28, y * .28, 3, 8.)
    d = math.hypot((x - 21.5) / 19.5, (y - 67) / 16.5) + .20 * n + .05 * k                                  # the point
    e = math.hypot((x + 25) / 13.5, (y - 43) / 15.) + .22 * n + .05 * k                                     # the near shore on the left
    v = max(2.7 * (1 - sm(.52, 1.02, d)) + .5 * (1 - sm(.96, 1.04, d)), 2.6 * (1 - sm(.30, 1.02, e)) + .5 * (1 - sm(.96, 1.04, e)))
    v = lerp(v, 1.0, 1 - sm(4.2, 7.5, math.hypot(x + 19.2, (y - 41.5) * .9))); far = sm(120 + 14 * n, 150 + 18 * n, y) * 3 + 14 * sm(140, 300, y) * (1 + .6 * fb(x * .010, y * .010, 3, 2.))
    return -.9 + max(v * 1.0 + (.45 + .20 * k) * sm(.15, .75, v), far)
def tower():
    H = 7.7; r = lambda z: lerp(2.15, 1.45, z / H)
    n = 5
    for i in range(n):
        a, b = H * i / n, H * (i + 1) / n; lathe('t_red' if i % 2 else 't_white', 0, 0, [(lerp(r(a), r(b), j / 6), lerp(a, b, j / 6)) for j in range(7)], 56)
    lathe('stone', 0, 0, [(2.55, -2.), (2.50, .35), (2.42, .45), (2.1, .46)], 56)
    for a, z in ((-PI / 2 - .25, 3.35), (-PI / 2 + .2, 5.4)):                          # small deep windows climbing with the stair
        with at(math.cos(a) * r(z), math.sin(a) * r(z), 0, a + PI / 2): box('p_cream', -.40, -.10, z - .12, .40, .3, z); [box('p_cream', s * .34 - .06, -.07, z, s * .34 + .06, .3, z + 1.1) for s in (-1, 1)]; box('p_cream', -.40, -.09, z + 1.1, .40, .3, z + 1.22); quad('room2', (-.28, -.045, z), (.28, -.045, z), (.28, -.045, z + 1.1), (-.28, -.045, z + 1.1)); box('p_cream', -.02, -.065, z, .02, 0, z + 1.1); box('p_cream', -.28, -.065, z + .53, .28, 0, z + .57); ball('snowy', 0, -.07, z + .02, .36, .09, .06, 6, .2)
    with at(0, -2.12, 0): box('p_green', -.52, -.10, .4, .52, .3, 2.5); [box('p_cream', s * .6 - .09, -.16, .4, s * .6 + .09, .3, 2.6) for s in (-1, 1)]; box('p_cream', -.72, -.2, 2.55, .72, .3, 2.75); lantern(.95, -.34, 2.35, 1.1, 40); wreath(0, -.15, 1.75, .26); [box('cap', -.8 + 0, -.55 - i * .32, -.3, .8, .1, .38 - i * .17) for i in range(3)]
    # gallery, brackets and rail
    lathe('cap', 0, 0, [(1.45, H - .3), (1.62, H - .1), (2.20, H + .05), (2.25, H + .22), (1.0, H + .24)], 56); lathe('snowy', 0, 0, [(2.20, H + .22), (2.16, H + .32), (1.9, H + .36), (1.2, H + .30)], 56)
    for i in range(20): a = i / 20 * 2 * PI; tube('iron', [(2.14 * math.cos(a), 2.14 * math.sin(a), H + .2), (2.14 * math.cos(a), 2.14 * math.sin(a), H + 1.25)], .026, 6); i % 2 or bar('t_white', (1.5 * math.cos(a), 1.5 * math.sin(a), H - .75), (2.1 * math.cos(a), 2.1 * math.sin(a), H + .02), .12, .16)
    for z in (.55, .90, 1.25): tube('iron', [(2.14 * math.cos(a), 2.14 * math.sin(a), H + z) for a in [i / 48 * 2 * PI for i in range(49)]], .024 if z > 1 else .014, 6, False)
    # the lantern room: glass, bars, the lamp and its lens, a red dome
    G = H + .24; lathe('t_red', 0, 0, [(1.18, G), (1.18, G + .7), (1.26, G + .72), (1.26, G + .80), (1.1, G + .82)], 12); lathe('glass', 0, 0, [(1.14, G + .8), (1.14, G + 2.5)], 12)
    for i in range(12): a = i / 12 * 2 * PI; bar('iron', (1.16 * math.cos(a), 1.16 * math.sin(a), G + .8), (1.16 * math.cos(a), 1.16 * math.sin(a), G + 2.5), .06, .06)
    lathe('iron', 0, 0, [(1.19, G + 1.62), (1.19, G + 1.68)], 12); lathe('lamp', 0, 0, [(.02, G + .9), (.34, G + 1.05), (.50, G + 1.35), (.54, G + 1.62), (.50, G + 1.90), (.34, G + 2.18), (.02, G + 2.32)], 24); [lathe('brass', 0, 0, [(.40 + .16 * math.sin(PI * j / 6), G + 1.0 + j * .21), (.42 + .16 * math.sin(PI * j / 6), G + 1.02 + j * .21)], 24) for j in range(7)]
    lathe('t_red', 0, 0, [(1.42, G + 2.48), (1.44, G + 2.60), (1.30, G + 2.70), (1.02, G + 3.10), (.58, G + 3.45), (.16, G + 3.62), (.14, G + 3.85)], 24); lathe('snowy', 0, 0, [(1.36, G + 2.68), (1.12, G + 3.08), (.66, G + 3.48), (.18, G + 3.68)], 24); ball('t_red', 0, 0, G + 3.95, .20, n=8); tube('iron', [(0, 0, G + 4.0), (0, 0, G + 5.0)], .02, 5)
    for i in range(60): a = U(0, 2 * PI); l = U(.1, .55); lathe('icy', 2.2 * math.cos(a), 2.2 * math.sin(a), [(.03, H + .08), (.016, H - l * .5), (.001, H + .05 - l)], 5)
    light(0, 0, G + 1.6, 260); light(0, -1.9, G + 1.2, 60)
def build():
    from covered_bridge import slab
    country(); surf('t_white', '#ece8de', .5, .3, .16, 6, .25, streak=.35); surf('t_red', '#b02a20', .42, .3, .2, 7, .25, streak=.3); surf('icy', '#cfe6f4', .12, 0, .08, 6, .1, smooth=True); surf('barn', '#a5301f', .6, .3, .34, 8, .5, streak=.45, pattern='wood', bevel=.006); surf('boulder', '#5d5c5e', .5, .6, .45, 5, .8, smooth=True); glow('lamp', '#ffdc9a', 9); glow('buoyl', '#ff5a3a', 5)
    grid('snowy', fan(620), steps(11, 310, 460), h)
    grid('peak', fan(640), steps(300, 950, 420), lambda x, y: 7 + 96 * ridge((x * .84 - y * .54) * .0036 + 5.2, (y * .84 + x * .54) * .0036, 7, 2.) * sm(302, 540, y) * (.6 + .4 * math.exp(-((x + 60) / 150) ** 2))); flush('land')
    with at(LX, LY, h(LX, LY) + .35): tower()
    flush('tower')
    CX, CY = 26.2, 65.5
    with at(CX, CY, h(CX, CY) + .20, -.12):                                                                # the keeper's house
        R.seed(6); house(8.2, [2.8], 'w_white', 'slate', side=True, tim=False, shut='p_navy', chim=(.5,), base='w_white', garl=False, seed=7, d=6.4, pitch=.80, box_=None, lit=1., cols=4)
        with at(-4.05, 0, .06): slab(8.1, 6.4, 2.8, 2.56, 4)
    fence([(9.5 + i * 2.05, 57.4 - 1.2 * math.sin(i * .28)) for i in range(12)], h)
    for x, y in ((13.4, 59.8), (21.9, 60.4)): lamppost(x, y, h(x, y), 2.6, 1., 58); ball('snowy', x, y, h(x, y) + 3.42, .17, None, .10, 6, .2)
    # boathouse and jetty on the near shore
    BX, BY = -19.2, 40.5; z0 = h(BX, BY) + .15
    with at(BX, BY, z0, .16):
        x = -3.
        while x < 3.: e = min(U(.2, .28), 3.0 - x); m = x + e / 2; box('barn', x, -.06, (-1. if abs(m) > 1.25 else 2.3), x + e - .012, 0, 3.0); x += e
        for s in (-3., 3.): box('barn', s - .05, 0, -1., s + .05, 6, 3.0); poly('barn', (s, 0, 3.), (s, 6, 3.), (s, 3, 5.1)); bar('p_cream', (s, -.08, -.5), (s, -.08, 3.), .16, .10, (0, 1, 0))
        for s in (-1, 1): bar('p_cream', (s * 1.25, -.09, 0), (s * 1.25, -.09, 2.3), .14, .08, (0, 1, 0))
        bar('p_cream', (-1.35, -.09, 2.35), (1.35, -.09, 2.35), .08, .16, (0, 0, 1)); [box('logs2', -2.95 + i * .3, 2.5, -.2, -2.665 + i * .3, 2.56, 3.) for i in range(20)]; tube('rope', [(.75 + .24 * math.cos(a), 2.42, 1.55 + .26 * math.sin(a)) for a in [i / 40 * 6 * PI for i in range(41)]], .03, 6); [tube('plank', [(q, 2.4, 0), (q + .12, 2.42, 2.1)], .03, 6) for q in (-.35, -.15)]; lathe('p_red', -1.0, 2.36, [(0, 1.5), (.0, 1.5)], 3); box('plank', -1.25, -.4, -.06, 1.25, 2.5, .02); barrel(-.75, 1.4); crate(.6, 1.5, 0, .7); crate(.7, 1.5, .5, .5, .3)
        with at(-3., 0, 0): slab(6., 6., 3.0, 2.1, 9)
        [lantern(s * 1.72, -.42, 2.0, 1.2, 34) for s in (-1, 1)]; light(0, .9, 2.1, 130)
    P = .85; J = 34.2; x = -15.6
    while x < -4.6: w = U(.20, .27); box('plank', x, J - .95 + U(-.04, .04), P - .06, x + w - .014, J + .95 + U(-.04, .04), P + U(-.004, .008)); x += w
    for x in (-14.4, -11.2, -8.0, -4.9):
        for s in (-1, 1): t = P + (.85 if s > 0 or x > -5 else .10); lathe('bark', x, J + s * .95, [(.12, -.8), (.11, t), (0, t + .02)], 10); ball('snowy', x, J + s * .95, t + .03, .15, None, .10, 6, .2)
    for i in range(9): r = U(.2, .5); ball('snowy', U(-15, -5.2), J + U(-.7, .7), P, r * 1.6, r, .06, 6, .3)
    lantern(-4.9, J - .95, P + 1.18, 1.4, 60, False); lantern(-11.2, J + .95, P + 1.18, 1.3, 46, False); barrel(-6.2, J + .45, P, 1.); crate(-7.0, J + .4, P, .6, .2); crate(-6.95, J + .42, P + .42, .45, .5)
    R.seed(4)
    for i in range(420):                                                                                    # the rocks the sea works on, all along both shores
        x, y = (U(0, 43), U(48, 76)) if i % 5 < 3 else (U(-34, -10), U(26, 50)); z = h(x, y)
        if not -.75 < z < .75 or (-23.5 < x < -3 and 31 < y < 41): continue
        r = U(.25, 1.0) * (1.25 if i % 7 == 0 else .85); ball('boulder', x, y, max(-.1, z - .1), r, r * .9, r * .75, 14, .65); ball('snowy', x, y + .03, max(-.1, z - .1) + r * .48, r * .84, r * .76, r * .30, 14, .45)
    for x, y, r in ((3.6, 25, .5), (4.6, 25.6, .32), (-7.4, 21.5, .42), (10.8, 27.5, .55), (12.0, 27.9, .35)): ball('boulder', x, y, -.08, r, r * .9, r * .7, 16, .6); ball('snowy', x, y + .02, r * .38, r * .86, r * .78, r * .32, 16, .45)
    flush('shore')
    with at(-9.6, 31.9, 0, .06): boat('hull2', L=5.4, B=1.7, tarp=None)
    with at(3.4, 40.5, 0, 0): lathe('t_red', 0, 0, [(0, -.4), (.62, -.35), (.68, .1), (.62, .32), (.30, .42), (.18, 1.5), (.26, 1.52), (.26, 1.6), (0, 1.62)], 20); ball('buoyl', 0, 0, 1.76, .10, None, .13, 6); light(0, -.2, 1.8, 14, '#ff6a40'); lathe('snowy', 0, 0, [(.60, .33), (.46, .42), (.29, .46)], 20)
    flush('swing'); T = []
    for s in range(3): R.seed(80 + s); laden(7 + s, .55 if s else .8); T.append(flush('laden%d' % s, False))
    R.seed(9)
    for x, y, k, i in ((-27.5, 38, 1.05, 1), (-24.6, 42.5, .9, 2), (-30.5, 44, 1.2, 0), (-25.8, 48.5, 1.1, 1), (-34, 50, 1.2, 2), (-21, 50, .9, 0), (33.8, 64, .8, 1), (36.0, 69, .95, 2), (30.6, 75, .95, 0), (9.0, 69, .6, 2), (12.0, 72, .75, 1), (22.2, 77, .85, 1)): z = h(x, y); z > .3 and inst(T[i], x, y, z - .15, U(0, 6), k)
    n = 0
    while n < 850:
        y = U(126, 305); x = U(-.76, .76) * y; z = h(x, y)
        if z < .8 or fb(x * .02, y * .02, 3, 3.) < U(-.4, .2): continue
        inst(R.choice(T), x, y, z - .2, U(0, 6), U(.6, 1.1)); n += 1
def live():
    return dict(bob=[(-9.6, 31.9, .1, 3.1, 1.1, 1.4)], smoke=[(28.0, 68.6, h(26.2, 65.5) + 7.0, 1.)],
        look=dict(all=dict(fogk=[90, 700, .95], wind=.6), day=dict(fog=[.62, .74, .88], skyT=[.18, .34, .58], skyM=[.44, .61, .80], cover=.8, expo=.64, glow=.34, con=1.33, sat=1.34, tint=[.97, 1., 1.04], lift=[-.03, -.02, 0]), dusk=dict(cover=.75), night=dict(expo=1.68, fog=[.050, .082, .140], cover=.4)))
