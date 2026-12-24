"""A log cabin on a still mountain lake in deep winter: smoke from the chimney, a jetty and a canoe, northern lights over the peaks."""
from wild import *
CAM = dict(z=2.4, f=1800, hor=330); WATER = True; SNOWY = True
WEATHER = ("", "-snow")
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (v - a) / (b - a))))
def h(x, y):
    n = fb(x * .05, y * .05, 4, 6.); far = sm(118 + 14 * n, 150 + 20 * n, y) * 3.4 + 11 * sm(140, 275, y) * (1 + .5 * fb(x * .011, y * .011, 3, 2.))
    right = 2.3 * sm(3.5 + 2.2 * n, 11.5, x - max(0, (y - 50) * .22)) * sm(27 + 5 * n, 36, y); left = 2.6 * sm(0, 7, -x - 9.5 - .16 * y + 2.5 * n) * sm(12, 20, y)
    return -.9 + max(far, right, left) + .16 * fb(x * .3, y * .3, 3, 9.)
def build():
    country(); grid('snowy', fan(560), steps(11, 285, 360), h)
    grid('peak', fan(640), steps(276, 900, 460), lambda x, y: 8 + 104 * ridge((x * .82 + y * .57) * .0040 + 9.3, (y * .82 - x * .57) * .0040, 7, 2.) * sm(280, 520, y) * (1 - .4 * sm(640, 900, y)) * (.62 + .45 * math.exp(-((x - 20) / 130) ** 2) + .25 * math.exp(-((x + 300) / 120) ** 2))); flush('land')
    CX, CY = 13.2, 41.
    with at(CX, CY, h(CX, CY) + .25, -.16): chalet(w=8.4, d=7.5, seed=2, chim=-.42, wall_='logs', shut='p_red', lit=1.)
    # a boardwalk down to the jetty
    J = 5.0; P = .62; y = 26.6
    while y < 38.2: w = U(.20, .27); box('plank', J - .85 + U(-.04, .04), y, P - .06, J + .85 + U(-.04, .04), y + w - .014, P + U(-.004, .008)); y += w
    for y in (26.9, 29.9, 32.9):
        for s in (-1, 1): lathe('bark', J + s * .84, y, [(.11, -.4), (.10, P + (.95 if y < 27 or s > 0 else .12)), (0, P + (.97 if y < 27 or s > 0 else .14))], 10); ball('snowy', J + s * .84, y, P + (.99 if y < 27 or s > 0 else .16), .13, None, .08, 5, .2)
    for i in range(6): r = U(.16, .3); ball('snowy', J + U(-.7, .7), U(27.2, 37), P, r, r * U(1, 1.8), .05, 5, .3)
    lantern(J + .84, 26.75, P + 1.22, 1.3, 46, False); lantern(J - .84, 26.75, P + 1.22, 1.3, 46, False)
    for x, y in ((8.2, 36.5), (18.5, 37.2)): lamppost(x, y, h(x, y), 2.6, 1., 56); ball('snowy', x, y, h(x, y) + 3.42, .17, None, .10, 6, .2)
    with at(10.2, 35.4, h(10.2, 35.4) - .03, .2): snowman(1.)
    R.seed(4)
    for i in range(34):                                            # stones along the shore, each with its cap of snow
        x = U(3, 26); y = 27.
        while h(x, y) < -.05 and y < 60: y += .3
        if y >= 44: continue
        r = U(.22, .62); ball('rock', x, y - .3, -.02, r, r * .9, r * .62, 6, .8); ball('snowy', x, y - .28, r * .40, r * .86, r * .8, r * .30, 6, .5)
    for i in range(7): tube('plank', [(17.4 + i * .23, 38.8, h(17.6, 39) + .12), (17.4 + i * .23, 39.7, h(17.6, 39) + .12)], .105, 7); i < 6 and tube('plank', [(17.51 + i * .23, 38.8, h(17.6, 39) + .32), (17.51 + i * .23, 39.7, h(17.6, 39) + .32)], .105, 7)
    ball('snowy', 18.1, 39.2, h(17.6, 39) + .45, .85, .5, .12, 6, .2)
    for i in range(170):                                           # reeds
        x = U(-16.5, -11.8); y = U(20, 24); (h(x, y) < .12) and tube('rope', [(x, y, -.1), (x + U(-.05, .05), y, U(.5, .9)), (x + U(-.25, .25), y, U(1.0, 1.7))], .010, 4, False)
    flush('shore')
    with at(1.0, 27.4, 0, .13, 1.): boat('hull2', L=5.2, B=1.15, tarp=None)
    flush('swing'); T = []
    for s in range(3): R.seed(50 + s); laden(7.5 + s, .55 if s else .8); T.append(flush('laden%d' % s, False))
    R.seed(8)
    for x, y, k, i in ((-12.6, 22.5, 1.0, 1), (-16.4, 25, 1.2, 2), (-15.0, 30, .95, 0), (-20.5, 32, 1.25, 1), (-19, 40, 1.1, 2), (21.8, 39, 1.05, 1), (25.5, 43, 1.2, 2), (22.5, 50, 1.1, 0), (16.5, 53, 1.15, 1), (31, 47, 1.15, 0), (28, 58, 1.2, 2), (13.5, 62, 1., 0)): inst(T[i], x, y, h(x, y) - .15, U(0, 6), k)
    n = 0
    while n < 950:
        y = U(124, 272); x = U(-.76, .76) * y; z = h(x, y)
        if z < .3 or fb(x * .02, y * .02, 3, 3.) < U(-.4, .2): continue
        inst(R.choice(T), x, y, z - .2, U(0, 6), U(.6, 1.1)); n += 1
def live():
    return dict(bob=[(1.0, 27.4, .1, 2.9, .9, 1.3)], smoke=[(11.8, 44.4, h(13.2, 41) + 8.4, 1.1)],
        look=dict(all=dict(fogk=[70, 560, .95], wind=.45), day=dict(fog=[.62, .74, .88], skyT=[.17, .33, .58], skyM=[.42, .60, .80], cover=.75, expo=.66, glow=.34, con=1.32, sat=1.34, tint=[.97, 1., 1.04], lift=[-.03, -.02, 0]), dusk=dict(cover=.7), night=dict(aur=.95, cover=.15, expo=1.7, fog=[.050, .085, .140])))
