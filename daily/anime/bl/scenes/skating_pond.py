"""A frozen pond swept for skating: strings of bulbs round the ice, a warming hut, a fire on the near bank, chalets and peaks behind."""
from wild import *
CAM = dict(z=3.0, f=1800, hor=318); WATER = False; SNOWY = True
WEATHER = ("", "-snow")
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (v - a) / (b - a))))
ICE = .30; FIRE = (-6.3, 13.3)
POLES = [(-15.6, 30.2), (-8.4, 32.6), (-1.0, 33.4), (6.6, 33.0), (14.6, 30.6)]
def rim(x, y): return math.hypot(x / 15.2, (y - 23.2) / 8.1) + .05 * fb(x * .16, y * .16, 2, 4.)
def h(x, y):
    d = rim(x, y); n = fb(x * .055, y * .055, 3, 2.)
    v = .74 + .26 * n + .07 * fb(x * .4, y * .4, 3, 5.) + 1.9 * sm(42, 74, y) + 12 * sm(108, 266, y) * (1 + .5 * fb(x * .012, y * .012, 3, 8.)) + 1.6 * sm(17, 34, abs(x)) * sm(28, 50, y)
    v += .24 * math.exp(-((d - 1.13) / .05) ** 2) * (1 + .7 * noise.noise(Vector((x * .9, y * .9, 2))))              # what the shovels threw up
    v -= .16 * math.exp(-(((x - FIRE[0]) / 1.7) ** 2 + ((y - FIRE[1]) / 1.0) ** 2) ** 2)
    return lerp(.02, max(.5, v), sm(1.0, 1.09, d))
def ice():
    """Black ice under a skin of frost, scored by skates."""
    m, n = new('ice'); P = n('NewGeometry').outputs['Position']; a = n('TexNoise', Vector=P, Scale=.22, Detail=6., Roughness=.6).outputs[0]; b = n('TexNoise', Vector=P, Scale=2.6, Detail=8., Roughness=.7).outputs[0]
    k = n.ramp(n.math('ADD', a, n.math('MULTIPLY', n.math('SUBTRACT', b, .5), .35)), .36, .66); c = n.mix(k, (.10, .20, .28, 1), (.42, .56, .66, 1)); r = n('Mix', dict(data_type='FLOAT'), _0=k, _2=.07, _3=.30).outputs[0]
    p = n('BsdfPrincipled', Base_Color=c, Roughness=r, Normal=n('Bump', Strength=.10, Distance=.02, Height=b).outputs[0]); p.inputs['Specular IOR Level'].default_value = .8; n.t.links.new(p.outputs[0], n.out.inputs[0])
    put('ice', [(-19, 13, ICE), (19, 13, ICE), (19, 34, ICE), (-19, 34, ICE)], [(0, 1, 2, 3)]); R.seed(12)
    for _ in range(230):                                          # skate marks: long easy arcs
        x, y = U(-13, 13), U(16.5, 30); t = U(0, 6.3); c = U(-.16, .16); q = []
        for i in range(18):
            if rim(x, y) > .97: break
            q.append((x, y, ICE + .001)); x += .26 * math.cos(t); y += .26 * math.sin(t); t += c * .5
        len(q) > 5 and tube('snowy', q, .007, 4, False)
    for _ in range(26):                                           # snow blown over it
        x, y = U(-13, 13), U(16.4, 30); r = U(.3, 1.1); rim(x, y) < .95 and ball('snowy', x, y, ICE - .004, r * 1.8, r * .5, .014, 9, .5)
def bench(x, y, z, rot=0):
    with at(x, y, z, rot):
        [box('plank', -.9, -.28 + i * .13, .44, .9, -.17 + i * .13, .475) for i in range(4)]; [box('plank', -.9, .27, .60 + i * .14, .9, .30, .71 + i * .14) for i in range(3)]
        for s in (-.7, .7): tube('iron', [(s, -.24, 0), (s, -.22, .43), (s, .26, .43), (s, .32, 1.02)], .022, 6); tube('iron', [(s, .26, 0), (s, .26, .43)], .022, 6)
def skates(x, y, z, rot=0, m='w_white'):
    with at(x, y, z, rot):
        for s in (-.085, .085):
            tube(m, [(s, -.150, .085), (s, -.120, .092), (s, -.06, .100), (s, .02, .112), (s, .075, .135), (s, .088, .19), (s, .092, .25), (s, .098, .30)], lambda t: (.026 + .018 * min(1, t * 5)) * (1 + .10 * max(0, t - .7) * 3), 12); box('coal', s - .032, -.155, .045, s + .032, .125, .060); tube('snowy' if m == 'p_brown' else 'p_red', [(s + .046 * math.cos(a), .098 + .046 * math.sin(a), .30) for a in [k / 12 * 2 * PI for k in range(13)]], .010, 6)
            [tube('rope', [(s - .026, q, z), (s + .026, q, z + .012)], .005, 4) for q, z in ((-.055, .142), (-.02, .150), (.015, .158), (.034, .190), (.040, .225), (.046, .262))]
            tube('zinc', [(s, -.215, .055), (s, -.205, .022), (s, -.17, .008), (s, .13, .008), (s, .155, .02)], .006, 5); [box('zinc', s - .006, q, .008, s + .006, q + .025, .05) for q in (-.10, .07)]
def goal(x, y, rot):
    with at(x, y, ICE, rot):
        W, H, D = .92, 1.22, .85; tube('p_red', [(-W, 0, 0), (-W, 0, H), (W, 0, H), (W, 0, 0)], .032, 8); tube('p_red', [(-W, 0, .03), (-W * .8, D, .03), (W * .8, D, .03), (W, 0, .03)], .024, 6); [tube('p_red', [(s * W, 0, H), (s * W * .8, D * .45, H - .02), (s * W * .8, D, .03)], .02, 6) for s in (-1, 1)]
        for i in range(17): u = lerp(-1, 1, i / 16); tube('rope', [(u * W, 0, H), (u * W * .8, D * .45, H - .02), (u * W * .8, D, .03)], .005, 3, False)
        for i in range(9): t = i / 8; tube('rope', [(-W * .8, lerp(D * .45, D, t), lerp(H - .02, .03, t)), (W * .8, lerp(D * .45, D, t), lerp(H - .02, .03, t))], .005, 3, False)
def build():
    country(); surf('ember2', '#2a1a14', .9, 0, .4, 9, .5); glow('ember', '#ff5a1c', 7); cloth('blanket', '#a8322a', '#e9dcc0', .11); cloth('blanket2', '#2f5a72', '#e9dcc0', .13)
    grid('snowy', fan(620), steps(9.5, 285, 460), h); ice()
    grid('peak', fan(640), steps(276, 900, 460), lambda x, y: 9 + 84 * ridge((x * .80 + y * .60) * .0040 + 13.1, (y * .80 - x * .60) * .0040, 7, 3.) * sm(280, 520, y) * (1 - .4 * sm(640, 900, y)) * (.60 + .45 * math.exp(-((x + 70) / 130) ** 2) + .25 * math.exp(-((x - 290) / 120) ** 2))); flush('land')
    # the warming hut and its deck
    HX, HY = 3.0, 42.6; Q = 1.18
    with at(HX, HY, Q, .0): chalet(w=9.0, d=7.5, seed=12, chim=.42, wall_='logs', shut='p_green', lit=1., garl=False)
    y = 36.6
    while y < 41.6: box('plank', HX - 6.2 + U(-.03, .03), y, Q - .07, HX + 6.2 + U(-.03, .03), y + .19, Q + U(-.004, .006)); y += .205
    box('beam', HX - 6.2, 36.62, Q - .30, HX + 6.2, 36.72, Q - .06); [lathe('bark', HX + q, 36.75, [(.10, .2), (.10, Q - .06)], 8) for q in (-6, -3, 0, 3, 6)]; [box('plank', HX - 1.3, 35.55 + i * .34, .62 + i * .19, HX + 1.3, 35.95 + i * .34, .68 + i * .19) for i in range(3)]
    for a, b in ((-6.1, -1.5), (1.5, 6.1)):                        # railing with snow on it
        k = 4
        for i in range(k + 1): X = HX + lerp(a, b, i / k); box('beam', X - .05, 36.66, Q, X + .05, 36.76, Q + .95)
        for z in (.45, .92): bar('logs', (HX + a, 36.71, Q + z), (HX + b, 36.71, Q + z), .08, .08)
        ball('snowy', HX + (a + b) / 2, 36.71, Q + .97, (b - a) / 2 + .06, .09, .07, 12, .15)
    bench(HX - 4.2, 38.4, Q); bench(HX + 4.2, 38.4, Q); skates(HX - 3.7, 38.3, Q + .475, .3); skates(HX - 4.6, 37.7, Q, -.4, 'p_brown'); skates(HX + 4.7, 37.7, Q, .5); box('blanket', HX + 3.4, 38.1, Q + .478, HX + 4.0, 38.64, Q + .52); box('blanket', HX + 3.4, 38.08, Q + .2, HX + 4.0, 38.1, Q + .50); box('blanket2', HX - 5.0, 38.62, Q + .55, HX - 4.3, 38.70, Q + 1.06)
    for q in (-2.6, 2.4): lathe('plank', HX + q, 39.6, [(.34, Q), (.36, Q + .3), (.33, Q + .82), (.42, Q + .84), (.42, Q + .89), (0, Q + .89)], 18); lathe('brass', HX + q, 39.55, [(.09, Q + .89), (.11, Q + 1.0), (.10, Q + 1.12), (.03, Q + 1.18), (0, Q + 1.2)], 14); [lathe('g%d' % c, HX + q + a, 39.45, [(.035, Q + .89), (.04, Q + .98), (.03, Q + .98), (.03, Q + .92)], 10) for a, c in ((-.22, 0), (.2, 1), (.28, 3))]
    for q in (-5.6, 5.6): lantern(HX + q, 36.7, Q + 1.18, 1.2, 40, False)
    box('p_navy', HX - 6.0, 41.0, Q, HX - 4.9, 41.4, Q + .5); [tube('timber', [(HX + 5.2 + i * .16, 40.9, Q), (HX + 5.25 + i * .16, 41.6, Q + 1.5)], .018, 6) or box('timber', HX + 5.18 + i * .16, 40.55, Q, HX + 5.22 + i * .16, 40.92, Q + .07) for i in range(4)]
    for x, y, a in ((-19.5, 50, dict(w=8.8, d=8, seed=21, chim=-.4, rot=.2, wall_='logs2')), (20.5, 52, dict(w=8.6, d=8, seed=23, chim=.4, rot=-.2, shut='p_red')), (-31, 62, dict(w=8.4, d=8, seed=25, chim=.4, rot=.3)), (12.5, 68, dict(w=7.6, d=7, seed=24, chim=-.3, rot=-.05, wall_='logs2')), (34, 66, dict(w=8.4, d=8, seed=26, chim=.3, rot=-.3))):
        r = a.pop('rot')
        with at(x, y, h(x, y) + .15, r): chalet(garl=False, **a)
    with at(-9.5, 92, h(-9.5, 92) + .1, .08, .8): chapel()
    # on the ice and round it
    goal(-9.4, 26.2, -.28); [bar('timber', p, q, .03, .022) or bar('timber', q, r, .055, .02) for p, q, r in (((-7.1, 23.6, ICE + .02), (-6.0, 24.1, ICE + .02), (-5.75, 23.95, ICE + .02)), ((-9.9, 23.4, ICE + .02), (-8.9, 22.7, ICE + .02), (-8.62, 22.8, ICE + .02)))]; lathe('coal', -6.6, 23.0, [(.05, ICE), (.05, ICE + .03), (0, ICE + .03)], 14)
    with at(5.2, 31.9, h(5.2, 31.9) + .02, .4): sled()
    with at(10.6, 33.4, h(10.6, 33.4) - .04, .1): snowman(1.08)
    bench(-11.6, 32.9, h(-11.6, 32.9) + .02, .12); bench(-4.7, 34.2, h(-4.7, 34.2) + .02)
    for x, y in ((9.2, 34.6),): z = h(x, y); tube('timber', [(x, y, z), (x + .1, y + .12, z + 1.25)], .02, 6); box('p_red', x - .22, y - .04, z - .05, x + .2, y, z + .38)
    for x, y in ((-6.6, 37.2), (11.2, 37.6), (-14.2, 40.5), (15.6, 42)): lamppost(x, y, h(x, y), 2.9, 1., 66); ball('snowy', x, y, h(x, y) + 3.72, .17, None, .10, 6, .2)
    # the fire on the near bank: a ring of stones, crossed logs, two log seats
    X, Y = FIRE; z = h(X, Y); R.seed(5)
    for i in range(13): a = i / 13 * 2 * PI; r = U(.12, .17); ball('rock', X + .60 * math.cos(a), Y + .50 * math.sin(a), z + .06, r, r * .9, r * .8, 14, .35)
    ball('ember2', X, Y, z - .02, .52, .42, .09, 9, .3); [tube('bark', [(X + .40 * math.cos(a), Y + .30 * math.sin(a), z + .06), (X - .16 * math.cos(a), Y - .12 * math.sin(a), z + .36)], .05, 8) for a in (.3, 1.5, 2.7, 3.9, 5.2)]; [ball('ember', X + U(-.3, .3), Y + U(-.2, .2), z + .07 + U(0, .05), U(.02, .045), n=4) for _ in range(50)]; light(X, Y - .1, z + .55, 120, '#ff8a3c', .2)
    for x, y, r in ((X - 1.75, Y + .55, 1.1), (X + 1.8, Y + .75, -1.0)):
        with at(x, y, h(x, y), r): tube('bark', [(-.85, 0, .20), (.85, 0, .22)], .20, 14); [tube('plank', [(s * .85, 0, .21), (s * .862, 0, .21)], .175, 14) for s in (-1, 1)]; ball('snowy', .3, .02, .40, .5, .13, .05, 7, .3)
    with at(X - 1.7, Y + .5, h(X - 1.75, Y + .55), 1.1): box('blanket', -.55, -.22, .39, .05, .22, .425); box('blanket', -.55, -.24, .1, .05, -.215, .42)
    skates(X + 1.15, Y - .35, h(X + 1.15, Y - .35), .7); skates(X + 1.95, Y - .2, h(X + 1.95, Y - .2), -.3, 'p_brown')
    for j in range(3): [tube('plank', [(X - 3.6 + i * .21 + j * .105, Y + 1.0, z + .16 + j * .18), (X - 3.6 + i * .21 + j * .105, Y + 1.5, z + .16 + j * .18)], .095, 8) for i in range(5 - j)]
    fence([(-13.5 + i * 2.0, 44.2 + .2 * math.sin(i)) for i in range(4)], h); fence([(12.6 + i * 2.1, 45 + .2 * math.sin(i)) for i in range(4)], h); flush('pond')
    for (a, b), (c, d) in zip(POLES, POLES[1:]):
        pts = sag((a, b, h(a, b) + 3.5), (c, d, h(c, d) + 3.5), .62, 30); tube('iron', pts, .010, 5); [(tube('iron', [pts[i], (pts[i][0], pts[i][1], pts[i][2] - .09)], .010, 4), ball('bulb', pts[i][0], pts[i][1], pts[i][2] - .14, .05, None, .062, 6)) for i in range(1, 30, 2)]; m = pts[15]; light(m[0], m[1] - .2, m[2] - .4, 60)
    flush('swing')
    for x, y in POLES: z = h(x, y); lathe('bark', x, y, [(.08, z - .3), (.06, z + 3.55), (0, z + 3.57)], 8); ball('snowy', x, y, z + 3.57, .10, None, .07, 5, .2)
    flush('poles'); T = []
    for s in range(3): R.seed(90 + s); laden(7.5 + s, .55 if s else .8); T.append(flush('laden%d' % s, False))
    R.seed(6)
    for x, y, k, i in ((-13.2, 16.2, .80, 1), (15.6, 18.6, .86, 0), (-20.5, 27, 1.1, 2), (21.5, 27.5, 1.05, 1), (-16.8, 37.5, .95, 0), (-11.2, 46.5, 1.0, 1), (12.2, 47.5, .9, 0), (27.5, 40, 1.15, 2), (-26, 42, 1.15, 1), (-4.6, 56, 1.1, 2), (5.5, 60, 1.1, 1), (27.5, 58, 1.1, 0), (-15.8, 66, 1., 1), (-24, 74, 1.1, 2)): inst(T[i], x, y, h(x, y) - .15, U(0, 6), k)
    n = 0
    while n < 850:
        y = U(76, 268); x = U(-.76, .76) * y
        if (y < 125 and abs(x + 9) < 15) or fb(x * .02, y * .02, 3, 3.) < U(-.4, .2): continue
        inst(R.choice(T), x, y, h(x, y) - .2, U(0, 6), U(.65, 1.2)); n += 1
def live():
    S = list(zip(POLES, POLES[1:])); X, Y = FIRE
    return dict(spans=[(a, c, (b + d) / 2, h(a, b) + 3.2) for (a, b), (c, d) in S], fire=(X, Y, h(X, Y) + .10, .42, .85), smoke=[(4.9, 46.0, 9.6, 1.1), (-21.2, 53.6, h(-19.5, 50) + 8.1, 1.)],
        look=dict(all=dict(fogk=[70, 600, .95], wind=.8), day=dict(fog=[.62, .74, .88], skyT=[.18, .33, .56], skyM=[.42, .59, .78], cover=.7, expo=.62, glow=.34, con=1.33, sat=1.34, tint=[.97, 1., 1.04], lift=[-.03, -.02, 0]), night=dict(expo=1.65, fog=[.050, .082, .140], cover=.55)))
