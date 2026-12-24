"""Christmas morning in a timber lodge: a fire on the hearth, stockings, the tree and its gifts, snowy peaks through the window."""
from wild import *
CAM = dict(z=1.35, f=1800, hor=310); WATER = False; SNOWY = True; INDOOR = True
WEATHER = ("", "-snow")
B = 11.; H = 3.15; FX = -1.55                                       # back wall, ceiling, the hearth's middle
def gift(x, y, z, a, b, c, m, rot=0.):
    with at(x, y, z, rot): box(m, -a / 2, -b / 2, 0, a / 2, b / 2, c); box('ribbon', -.02, -b / 2 - .004, 0, .02, b / 2 + .004, c + .004); box('ribbon', -a / 2 - .004, -.02, 0, a / 2 + .004, .02, c + .004); bow(0, -.02, c + .03, .10)
def candle(x, y, z, h): lathe('wax', x, y, [(.028, z), (.028, z + h), (0, z + h)], 12); lathe('brass', x, y, [(.06, z), (.055, z + .012), (.03, z + .015)], 14); ball('lampglow', x, y, z + h + .028, .010, None, .024, 6)
def armchair(m='leather'):
    box(m, -.46, -.42, .16, .46, .40, .40); box(m, -.33, -.46, .40, .33, .26, .54)
    for s in (-1, 1): box(m, s * .46 - .11, -.44, .16, s * .46 + .11, .40, .66); [lathe('timber', s * .42, y, [(.03, 0), (.045, .17)], 8) for y in (-.34, .32)]
    with at(0, .30, .40, 0, 1, -.16): box(m, -.44, -.10, 0, .44, .12, .74); [box(m, s * .44 - .07, -.22, .22, s * .44 + .07, .10, .70) for s in (-1, 1)]
    with at(.05, .12, .56, .1, 1, -.22): box('cushion', -.21, -.07, 0, .21, .08, .38)
def build():
    country()
    surf('floor', '#7a4a2c', .32, .25, .35, 5, .25, pattern='wood', bevel=.006); surf('leather', '#8a3a26', .45, 0, .3, 6, .15, bevel=.055); surf('cushion', '#d9c79c', .85, 0, .15, 30, .25, bevel=.06); surf('wax', '#efe6d0', .5, 0, .05, 6, .05, smooth=True); surf('soot', '#1b1613', .95, 0, .4, 6, .4); surf('hearth', '#8d8578', .8, 0, .45, 5, .6, bevel=.03); glow('ember', '#ff5a1c', 7); cloth('knit', '#b8241e', '#efe4cc', .035); cloth('knit2', '#2f6b4e', '#efe4cc', .035); cloth('rug', '#7e2620', '#6b1f1b', .05); cloth('rug3', '#2f4a3c'); cloth('rug2', '#d8c49a'); cloth('linen', '#cdbb98')
    # floor boards, log walls with a wide window and a smaller one
    x = -8.4
    while x < 8.4:
        w = U(.17, .24); y = U(3, 5)
        while y < B: l = U(1.6, 3.2); box('floor', x, y, -.05, x + w - .005, min(B, y + l) - .006, U(-.003, .003)); y += l
        x += w
    W1 = (-7.15, -3.55, .78, 2.62); W2 = (5.15, 6.95, 1.0, 2.45); z = 0; r = .125
    while z < H:
        x = -8.4
        for a, b, l, t in (W1, W2):
            if l < z + r < t: tube('logs', [(x, B, z + r), (a, B, z + r)], r * 1.05, 12); x = b
        tube('logs', [(x, B, z + r), (8.4, B, z + r)], r * 1.05, 12); [tube('logs', [(s * 8.2, B, z + r), (s * 8.2, 3, z + r)], r * 1.05, 10) for s in (-1, 1)]; z += r * 1.92
    for (a, b, l, t), n, m in ((W1, 4, 2), (W2, 2, 2)):
        for q in (a, b): box('beam', q - .09, B - .20, l - .1, q + .09, B + .16, t + .1)
        box('beam', a - .22, B - .32, l - .13, b + .22, B + .16, l); box('beam', a - .22, B - .24, t, b + .22, B + .16, t + .17)
        for i in range(1, n): q = lerp(a, b, i / n); box('timber', q - .035, B - .05, l, q + .035, B + .03, t)
        for i in range(1, m): q = lerp(l, t, i / m); box('timber', a, B - .04, q - .02, b, B + .02, q + .02)
        for s, q in ((-1, a), (1, b)):                              # curtains, tied back
            vs = []; k = 26
            for i in range(k + 1):
                u = i / k; e = .055 * math.sin(u * 30); w = .62 if n > 2 else .42; vs += [(q - s * (-.16 + u * w), B - .30 + e, zz) if zz > 1.3 else (q - s * (-.16 + u * w * f), B - .30 + e * .7, zz) for zz, f in ((t + .16, 1), (1.7, 1), (1.22, .42), (.9, .55), (.16, .72))]
            put('curtain' if 0 else 'linen', vs, [(i * 5 + j, i * 5 + 5 + j, i * 5 + 6 + j, i * 5 + 1 + j) for i in range(k) for j in range(4)])
        tube('iron', [(a - .35, B - .30, t + .19), (b + .35, B - .30, t + .19)], .018, 8); m_ = max(1, round((b - a) / 1.2)); [garland((lerp(a - .2, b + .2, i / m_), B - .36, t + .20), (lerp(a - .2, b + .2, (i + 1) / m_), B - .36, t + .20), .15) for i in range(m_)]
    for i in range(5): candle(-6.6 + i * .62, B - .22, W1[2], (.16, .24, .12, .20, .15)[i])
    for x in (-6.0, -2.0, 2.2, 6.2): bar('beam', (x, 3, H - .06), (x, B, H - .06), .22, .26)
    bar('beam', (-8.3, B - .3, H - .22), (8.3, B - .3, H - .22), .22, .2)
    # the hearth: field stones round the opening, a thick mantel, the chimney breast up to the ceiling
    y0 = B - .78; W = 1.02; O = (.60, .92); R.seed(3); z = 0
    while z < H:
        k = U(.17, .27); w = W if z < 1.35 else .80; x = -w
        while x < w - .02:
            l = min(U(.22, .46), w - x); l = l if w - x - l > .12 else w - x
            if not (z < O[1] + .12 and x + l > -O[0] and x < O[0]): box('hearth', FX + x + .008, y0 + (.0 if z < 1.35 else .16) + U(-.02, .02), z + .006, FX + x + l - .008, B, z + k - .006)
            elif x < -O[0]: box('hearth', FX + x + .008, y0 + U(-.02, .02), z + .006, FX - O[0], B, z + k - .006)
            elif x + l > O[0]: box('hearth', FX + O[0], y0 + U(-.02, .02), z + .006, FX + x + l - .008, B, z + k - .006)
            x += l
        z += k
    box('hearth', FX - .95, y0 + .05, 0, FX - O[0], B, 1.30); box('hearth', FX + O[0], y0 + .05, 0, FX + .95, B, 1.30); box('hearth', FX - .76, y0 + .22, 1.3, FX + .76, B, H); box('hearth', FX - O[0], y0 + .05, O[1] + .1, FX + O[0], B, 1.3); n = 9
    for i in range(n): a, b = [lerp(-O[0] - .1, O[0] + .1, (i + e) / n) for e in (.04, .96)]; box('cap', FX + a, y0 - .05, O[1] - .02, FX + b, y0 + .2, O[1] + .24 + .05 * (i == n // 2))
    box('soot', FX - O[0], B - .16, .0, FX + O[0], B - .1, O[1] + .15); [box('soot', FX + s * O[0] - .02, y0 + .2, 0, FX + s * O[0] + .02, B - .1, O[1] + .1) for s in (-1, 1)]; box('soot', FX - O[0], y0 + .2, O[1] + .05, FX + O[0], B - .1, O[1] + .1)
    box('cap', FX - 1.25, y0 - .55, 0, FX + 1.25, B, .13); box('timber', FX - 1.28, y0 - .26, 1.32, FX + 1.28, B - .4, 1.47); [box('timber', FX + s * 1.0 - .07, y0 - .18, 1.10, FX + s * 1.0 + .07, y0 + .1, 1.32) for s in (-1, 1)]
    for a, b, zz in (((-.36, .02), (.36, .10), .25), ((-.32, .20), (.34, .12), .26), ((-.22, .06), (.26, .20), .38)): tube('bark', [(FX + a[0], y0 + .22 + a[1], zz), (FX + b[0], y0 + .22 + b[1], zz + .02)], .062, 9)
    [ball('ember', FX + U(-.36, .36), y0 + .30 + U(-.1, .12), .155 + U(0, .03), U(.02, .045), n=4) for _ in range(46)]; [tube('iron', [(FX + q, y0 + .10, .13), (FX + q, y0 + .10, .34)], .012, 6) for q in (-.42, .42)]; tube('iron', [(FX - .44, y0 + .10, .19), (FX + .44, y0 + .10, .19)], .012, 6)
    light(FX, y0 + .28, .52, 34, '#ff8a3c', .16); light(FX, y0 - .30, .55, 24, '#ff9448', .2)
    for i in range(3): garland((FX - 1.26 + i * .84, y0 - .29, 1.45), (FX - .42 + i * .84, y0 - .29, 1.45), .13, 1.3)
    for i, x in enumerate((-.78, -.40, .40, .78)):                    # stockings
        m = 'knit' if i % 2 == 0 else 'knit2'; X = FX + x; Y = y0 - .30; tube(m, [(X, Y, 1.27), (X, Y, 1.02), (X + .01, Y, .93), (X + .07, Y - .01, .87), (X + .14, Y - .02, .86)], lambda t: .062 + .012 * math.sin(t * 5), 12); tube('snowy', [(X, Y, 1.24), (X, Y, 1.315)], .077, 14)
        [ball('ball%d' % ((i + k) % 4), X + (k - .5) * .06, Y, 1.33, .035, n=5) for k in range(2)]
    for x, h in ((-1.12, .22), (-1.0, .15), (1.02, .20), (1.14, .13)): candle(FX + x, y0 - .10, 1.47, h)
    wreath(FX, y0 + .10, 2.18, .34); [lantern(FX + s * .98, B - .42, 2.0, 1.2, 20) for s in (-1, 1)]
    # the right side: books, a lamp, a chair by the fire
    X0, X1 = 2.75, 4.65; box('timber', X0, B - .5, 0, X1, B - .16, .06); [box('timber', q, B - .5, 0, q + .05, B - .14, 2.45) for q in (X0, (X0 + X1) / 2, X1 - .05)]; box('timber', X0 - .06, B - .54, 2.45, X1 + .06, B - .14, 2.53); box('timber', X0, B - .17, 0, X1, B - .14, 2.45)
    for i in range(6):
        zz = .06 + i * .40; box('timber', X0, B - .49, zz - .03, X1, B - .16, zz)
        for a, b in ((X0 + .06, (X0 + X1) / 2 - .02), ((X0 + X1) / 2 + .07, X1 - .07)):
            x = a
            while x < b - .1:
                k = min(U(.16, .5), b - x)
                if R.random() < .78: books(x + k / 2, B - .32, zz, k)
                elif R.random() < .5: toys(x + k / 2, B - .34, zz, min(k, .16))
                else: candle(x + k / 2, B - .34, zz, .1)
                x += k + .02
    with at(3.35, 8.7, 0, -.55): armchair()
    with at(-4.2, 8.5, 0, .75): armchair()
    for x, y, h in ((4.55, 9.5, .62), (-5.35, 9.3, .60)): lathe('timber', x, y, [(.20, 0), (.05, .05), (.04, h - .05), (.27, h - .02), (.27, h), (0, h)], 18); lathe('brass', x, y, [(.09, h), (.03, h + .03), (.025, h + .26)], 14); lathe('lampshade', x, y, [(.20, h + .24), (.12, h + .50)], 24) if 'lampshade' in MAT else (glow('lampshade', '#ffbe78', 1.9), lathe('lampshade', x, y, [(.20, h + .24), (.12, h + .50)], 24)); light(x, y, h + .34, 24)
    lathe('g4', 4.35, 9.34, [(.035, .62), (.04, .70), (.034, .70), (.03, .64)], 14)
    put('rug', [(-3.4, 7.2, .012), (1.9, 7.2, .012), (1.9, 9.7, .012), (-3.4, 9.7, .012)], [(0, 1, 2, 3)]); [box(m, -3.4 + i, 7.2 + i, zz, 1.9 - i, 7.2 + i + w, zz + .004) or box(m, -3.4 + i, 9.7 - i - w, zz, 1.9 - i, 9.7 - i, zz + .004) or box(m, -3.4 + i, 7.2 + i, zz + .001, -3.4 + i + w, 9.7 - i, zz + .005) or box(m, 1.9 - i - w, 7.2 + i, zz + .001, 1.9 - i, 9.7 - i, zz + .005) for m, i, w, zz in (('rug3', 0, .16, .013), ('rug2', .16, .05, .014), ('rug2', .34, .03, .014))]
    for i in range(6): X, Y = -3.4 + .9 + i * .70, 8.45; [quad('rug2' if k == 0 else 'rug3', (X - q, Y, .014 + k * .003), (X, Y - q * 1.5, .014 + k * .003), (X + q, Y, .014 + k * .003), (X, Y + q * 1.5, .014 + k * .003)) for k, q in enumerate((.26, .19))]
    R.seed(9)
    for i, (x, y) in enumerate(((.15, 9.0), (.55, 8.75), (1.0, 8.62), (1.5, 8.8), (1.85, 9.15), (.35, 9.3), (1.2, 8.35), (.75, 8.4), (2.1, 8.75))): a, b, c = U(.24, .44), U(.22, .36), U(.14, .34); m = ('g0', 'g1', 'g4', 'g3', 'g0', 'g2', 'g1', 'g4', 'g5')[i]; gift(x, y, .012, a, b, c, m, U(-.5, .5)); i % 3 == 0 and gift(x + .02, y, .012 + c, a * .6, b * .6, .12, ('g2', 'g0', 'g3')[i // 3], U(-.6, .6))
    [garland((-8 + i * 2, B - .44, H - .28), (-6 + i * 2, B - .44, H - .28), .16) for i in range(8)]; light(0, 7.5, 2.9, 34, '#ffc98c', .5); flush('room')
    fir(2.75, 300, True, 1.5); t = flush('xmastree', False); inst(t, 1.05, 9.75, .02, 0, .87); light(1.05, 9.0, 1.3, 26); light(.4, 9.1, .6, 14); light(1.7, 9.1, .7, 14)
    # outside: the valley under snow
    h = lambda x, y: -2.6 + .8 * fb(x * .05, y * .05, 3, 2.) + 7 * max(0, (y - 60) / 200) ** 1.3
    grid('snowy', fan(200, 1.0), steps(13, 270, 120), h); grid('peak', fan(420, .95), steps(262, 900, 170), lambda x, y: 8 + 92 * ridge(x * .0045 + 5.2, y * .0045, 7, 9.) * min(1, (y - 255) / 200)); flush('land'); T = []
    for s in range(2): R.seed(70 + s); laden(7 + s, .5); T.append(flush('laden%d' % s, False))
    R.seed(6)
    for x, y, k in ((-17.5, 30, 1), (-13.6, 34, .85), (-23, 36, 1.1), (-10.6, 27, .6), (19, 32, 1)): inst(T[R.randrange(2)], x, y, h(x, y) - .2, U(0, 6), k)
    for _ in range(420): y = U(60, 255); x = U(-.8, .8) * y; inst(R.choice(T), x, y, h(x, y) - .2, U(0, 6), U(.7, 1.3))
def live():
    return dict(tree=(1.05, 9.75, .02, 2.6), fire=(FX, B - .40, .19, .50, .80), inner=11.5, look=dict(all=dict(fogk=[70, 620, .95], wind=.35), day=dict(expo=.80, glow=.45, con=1.22, sat=1.24, fog=[.62, .74, .88], skyT=[.34, .47, .64], skyM=[.50, .63, .78], cloud=[.50, .61, .75]), night=dict(expo=1.5, cloud=[.034, .056, .100], fog=[.050, .080, .140])))
