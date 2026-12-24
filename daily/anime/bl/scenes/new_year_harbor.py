"""New Year's Eve in a small harbour: a lighthouse, sailing boats strung with lights, the town along the quay, fireworks over the water."""
from wild import *
CAM = dict(z=2.2, f=1800, hor=350); WATER = True
WEATHER = ("", "-wet", "-snow")
def yacht(col, L=7.6, B_=2.4, M=10.2, seed=0):
    """A wooden sailing boat, its sails furled, lamps up the stays. The bow points to +x."""
    boat(col, L, B_, tarp=None, seats=False); box('plank', -L * .40, -B_ * .36, .56, L * .36, B_ * .36, .62); box('p_cream', -L * .20, -B_ * .27, .6, L * .16, B_ * .27, 1.12); box('plank', -L * .22, -B_ * .30, 1.12, L * .18, B_ * .30, 1.18)
    for i in range(4): X = -L * .15 + i * L * .09; lathe('brass', 0, 0, [(0, 0)], 3) if 0 else None; put('room', [(X + .13 * math.cos(a), -B_ * .272, .87 + .13 * math.sin(a)) for a in [k / 16 * 2 * PI for k in range(16)]], [tuple(range(16))]); tube('brass', [(X + .14 * math.cos(a), -B_ * .275, .87 + .14 * math.sin(a)) for a in [k / 16 * 2 * PI for k in range(17)]], .02, 5, False)
    m = L * .12; tube('plank', [(m, 0, .5), (m, 0, M)], lambda t: .085 - .035 * t, 10); bm = [(m, 0, 1.75), (m - L * .52, 0, 1.85)]; tube('plank', bm, .055, 8); tube('w_white', [(m - .1, 0, 1.92)] + [(m - L * .52 * k / 8, 0, 1.96 + .04 * math.sin(k * 2.2)) for k in range(1, 8)] + [(m - L * .51, 0, 1.97)], lambda t: .15 - .05 * t + .02 * math.sin(t * 40), 10); [tube('rope', [(m - L * .52 * k, 0, 1.80), (m - L * .52 * k, -.16, 1.98), (m - L * .52 * k, 0, 2.13)], .014, 5) for k in (.15, .35, .55, .75, .92)]
    top = (m, 0, M - .1); bow_, st = (L * .50, 0, .95), (-L * .49, 0, .95); tube('plank', [(L * .42, 0, .82), (L * .62, 0, 1.12)], .05, 8)
    for e in (bow_, st): tube('iron', [e, top], .010, 4); n = 24; [ball('bulb', lerp(e[0], top[0], (i + .5) / n), -.02, lerp(e[2], top[2], (i + .5) / n) - .05, .042, n=5) for i in range(n)]
    for s in (-1, 1): tube('iron', [(m - .1, s * B_ * .46, .7), (m, s * .5, M * .62), top], .009, 4)
    bar('plank', (m, -.55, M * .62), (m, .55, M * .62), .05, .05); wreath(L * .46, -.16, .82, .20); light(m - 1., -1.1, 2.2, 18); light(m + 1., -1.1, 4.6, 12); ball('lampglow', m, 0, M + .02, .06, n=5)
def build():
    country(); Q = 1.15
    # the quay and the houses along it
    box('stone', 3.6, 50, -.05, 70, 50.6, Q - .16); x = 3.6
    while x < 62: l = U(1.0, 1.5); box('cap', x, 49.9, Q - .16, x + l - .014, 50.7, Q + U(0, .015)); x += l
    box('cobble', 3.6, 50.6, Q - .3, 70, 70, Q - .02); box('stone', 3.55, 50, -.05, 4.1, 90, Q - .02)
    A = ((7.4, dict(w=5.6, floors=(2.55, 2.1), wall_='w_white', roof='slate', shop=dict(c='p_navy', awn=None, goods=bread, door=1), tim=False, shut='p_navy', pitch=1.0)), (13.1, dict(w=5.4, floors=(2.5, 2.1), wall_='w_rose', roof='tile', side=True, pitch=.9, d=5.6, tim=False, shut='p_cream', dormers=2, base='w_rose')), (18.6, dict(w=5.2, floors=(2.5, 2.1, 1.9), wall_='w_blue', roof='slate', tim=False, shut='p_cream', base='w_blue', pitch=.95)),
         (24.2, dict(w=5.8, floors=(2.55, 2.0), wall_='w_mustard', roof='tile2', side=True, pitch=.9, d=5.6, tim=False, shut='p_green', shop=dict(c='p_green', awn='awn_green', goods=toys, door=-1), dormers=2)), (30.2, dict(w=5.6, floors=(2.5, 2.1), wall_='w_teal', roof='tile', tim=False, shut='p_cream', base='w_teal')), (36.0, dict(w=5.6, floors=(2.5, 2.0), wall_='w_cream', roof='slate', side=True, pitch=.9, d=5.6, tim=False, shut='p_red', dormers=2, base='w_cream')), (41.8, dict(w=5.4, floors=(2.5, 2.1), wall_='w_brickred', roof='tile2', tim=False, shut='p_cream', base='w_brickred')))
    for i, (x, k) in enumerate(A):
        with at(x, 56.5, Q): house(seed=31 + i, chim=((-.4,), (.6,), (.4,), (-.7,), (.4,), (.6,), (-.4,))[i], lit=.8, **k)
    for x in (5.4, 11.2, 17, 22.8, 28.6, 34.4, 40.2): lamppost(x, 51.6, Q, 3.0, 1., 80)
    for x in (9, 15.5, 26, 33): lathe('iron', x, 50.4, [(.15, Q), (.11, Q + .08), (.10, Q + .45), (.16, Q + .5), (.16, Q + .58), (0, Q + .62)], 14)
    # the lighthouse on its rocks, and the breakwater running out of the picture
    R.seed(12); LX, LY = -11.2, 80
    for i in range(190): a = R.random(); x = lerp(-62, LX + 6.5, a); r = U(.6, 1.5); ball('rock', x, LY + U(-2.4, 2.5) - (1.5 if abs(x - LX) < 5 else 0), U(-.35, .5) + (.7 if abs(x - LX) < 4.5 else 0), r, r * U(.7, 1.1), r * U(.5, .8), 5, .9)
    z0 = 1.7; prof = lambda z: 1.75 - .62 * ((z - z0) / 11.) ** .8
    for i in range(5): a, b = z0 + i * 2.2, z0 + (i + 1) * 2.2; lathe('w_white' if i % 2 == 0 else 'p_red', LX, LY, [(prof(lerp(a, b, k / 6)), lerp(a, b, k / 6)) for k in range(7)], 40)
    lathe('cap', LX, LY, [(2.3, .9), (2.25, z0 + .1), (1.8, z0 + .12)], 32); zt = z0 + 11.; lathe('p_navy', LX, LY, [(1.15, zt - .1), (1.75, zt + .15), (1.78, zt + .3), (0, zt + .3)], 32); [tube('p_navy', [(LX + 1.66 * math.cos(a), LY + 1.66 * math.sin(a), zt + .3), (LX + 1.66 * math.cos(a), LY + 1.66 * math.sin(a), zt + 1.15)], .03, 5) for a in [k / 20 * 2 * PI for k in range(20)]]
    for h in (.72, 1.15): tube('p_navy', [(LX + 1.66 * math.cos(a), LY + 1.66 * math.sin(a), zt + h) for a in [k / 40 * 2 * PI for k in range(41)]], .035, 6, False)
    lathe('w_white', LX, LY, [(.95, zt + .3), (.95, zt + .7)], 24); [tube('p_navy', [(LX + .92 * math.cos(a), LY + .92 * math.sin(a), zt + .7), (LX + .92 * math.cos(a), LY + .92 * math.sin(a), zt + 2.1)], .04, 5) for a in [k / 10 * 2 * PI for k in range(10)]]; ball('lampglow', LX, LY, zt + 1.4, .55, None, .6, 10); lathe('p_red', LX, LY, [(1.15, zt + 2.1), (1.1, zt + 2.2), (.55, zt + 2.85), (.1, zt + 3.1), (.1, zt + 3.4), (0, zt + 3.42)], 28); light(LX, LY - 2.6, zt + 1.5, 420, r=.5)
    for z in (4.4, 8.0, 11.0): box('p_navy', LX - .34, LY - prof(z) - .04, z - .55, LX + .34, LY - prof(z) + .3, z + .55); quad('room', (LX - .25, LY - prof(z) - .06, z - .45), (LX + .25, LY - prof(z) - .06, z - .45), (LX + .25, LY - prof(z) - .06, z + .45), (LX - .25, LY - prof(z) - .06, z + .45))
    with at(LX - 5.8, LY - .5, .9): house(w=4.6, floors=(2.4,), wall_='w_white', roof='tile', side=True, pitch=.85, d=4.6, tim=False, shut='p_red', base='w_white', seed=44, lit=1, chim=(.5,), garl=True)
    # the near pier
    P = .95; x = -17.
    while x < -5.6: w = U(.20, .27); box('plank', x, 17.6 + U(-.05, .05), P - .06, x + w - .014, 21.6 + U(-.05, .05), P + U(-.004, .008)); x += w
    for x in (-15.6, -12.6, -9.6, -6.2):
        for y in (17.9, 21.3): lathe('bark', x, y, [(.16, -.3), (.15, P + .55), (.13, P + .6), (0, P + .62)], 12); lathe('rope', x, y, [(.18, P + .22), (.19, P + .27), (.18, P + .32), (.19, P + .37), (.18, P + .42)], 12)
    box('beam', -17, 17.75, P - .30, -5.7, 17.95, P - .06); [lamppost(x, 21., P, 2.6, .9, 44) for x in (-12.6, -7.6)]
    barrel(-10.2, 20.3, P, 1.1); barrel(-9.55, 20.6, P, .95); crate(-11.0, 20.2, P, .62, .2, 'ball0'); crate(-8.7, 20.2, P, .55, -.2)
    for i in range(5): tube('rope', [(-6.9 + (.34 - i * .02) * math.cos(a), 19.0 + (.34 - i * .02) * math.sin(a), P + .03 + i * .045) for a in [k / 20 * 2 * PI for k in range(21)]], .024, 6, False)
    lathe('g4', -12.6, 17.62, [(.0, 0)], 3) if 0 else None; tube('p_red', [(-9.6 + .30 * math.cos(a), 17.66, P - .02 + .30 * math.sin(a)) for a in [k / 28 * 2 * PI for k in range(29)]], .07, 10, False); flush('harbor')
    for x, y, c, r, k in ((.4, 33, 'hull', .10, 1.), (8.6, 40, 'hull2', -.06, 1.05), (17.6, 43, 'hull', .08, 1.05), (27.0, 45, 'hull2', .05, 1.)):
        with at(x, y, 0, r, k): yacht(c)
    with at(-9.2, 26.5, 0, .15, .95): boat('hull2', tarp='tarp')
    flush('swing')
    def hill(x, y): return -1.5 + (26 + 15 * fb(x * .006, y * .006, 5, 4.)) * min(1, max(0, (y - 150) / 170)) * min(1, max(.12, .55 + .5 * math.sin(x * .011 + 1.2)))
    grid('snowy' if SNOW[0] else 'rock', fan(260), steps(150, 520, 70), hill); flush('land')
def live():
    B = [(.4, 33, 1.), (8.6, 40, 1.05), (17.6, 43, 1.05), (27., 45, 1.)]
    return dict(bob=[(x, y, 5.2, 5.6, 6.4, .8) for x, y, k in B] + [(-9.2, 26.5, .3, 2.9, 1.3, 1.6)], smoke=[(12.1 + 2.6, 59.4, 9.3, .9), (22.2, 59.4, 9.4, .9)],
        look=dict(all=dict(fogk=[90, 330, .9]), night=dict(fw=1.5, expo=1.7)))
