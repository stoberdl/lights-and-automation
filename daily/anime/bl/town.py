"""Pieces of an old waterside town: houses, shops, lamps, boats, trees."""
from kit import *
def window(x, z, w, h, frame='p_cream', lit='room', cols=2, rows=3, shut=None, box_=None, arch=False, sill='cap', curtains=True, depth=.20, deep=1.0, over=.4):
    """An opening at local y=0 (wall face), looking out to -y."""
    x0, x1 = x - w / 2, x + w / 2; y = depth; t = .055
    for a, b in ((x0, x0 + t), (x1 - t, x1)): box(frame, a, y - .05, z, b, y + .03, z + h)
    for a, b in ((z, z + t), (z + h - t, z + h)): box(frame, x0, y - .05, a, x1, y + .03, b)
    for i in range(1, cols): q = lerp(x0, x1, i / cols); e = .035 if i * 2 == cols else .016; box(frame, q - e, y - .05, z, q + e, y + .025, z + h)
    for i in range(1, rows): q = lerp(z, z + h, i / rows); box(frame, x0, y - .035, q - .014, x1, y + .02, q + .014)
    quad('glass', (x0, y, z), (x1, y, z), (x1, y, z + h), (x0, y, z + h)); quad(lit, (x0 - over, y + deep, z - over * .75), (x1 + over, y + deep, z - over * .75), (x1 + over, y + deep, z + h + over * .75), (x0 - over, y + deep, z + h + over * .75))
    for a in (x0 - .02, x1 + .02): quad('w_cream', (a, y + .03, z - over * .75), (a, y + deep, z - over * .75), (a, y + deep, z + h + over * .75), (a, y + .03, z + h + over * .75))
    if curtains:
        for s in (-1, 1):
            vs = []; n = 14; W = w * U(.20, .34)
            for i in range(n + 1):
                u = i / n; X = x + s * (w / 2 - u * W); Y = y + .12 + .035 * math.sin(u * 19); vs += [(X, Y, z + h), (X - s * .10 * math.sin(PI * .5) * (1 - u) * 0 + s * u * W * .35, Y, z + h * .45), (X + s * u * W * .15, Y, z)]
            put('curtain', vs, [(i * 3 + j, i * 3 + 3 + j, i * 3 + 4 + j, i * 3 + 1 + j) for i in range(n) for j in range(2)])
    box(sill, x0 - .10, -.10, z - .09, x1 + .10, y, z)
    if shut:
        for s in (-1, 1):
            a = x + s * (w / 2 + .05); b = a + s * w * .48; l, r = min(a, b), max(a, b); box(shut, l, -.055, z, l + .05, -.005, z + h); box(shut, r - .05, -.055, z, r, -.005, z + h)
            for q in (z, z + h * .5 - .03, z + h - .06): box(shut, l, -.055, q, r, -.005, q + .06)
            n = int(h / .055)
            for i in range(n): q = z + .06 + i * (h - .12) / n; bar(shut, (l + .05, -.03, q), (r - .05, -.03, q), .045, .012, (0, -.6, 1))
    if box_: flowerbox(x, -.12, z - .10, w, box_)
def flowerbox(x, y, z, w, kind='berry'):
    box('p_brown', x - w / 2, y - .20, z - .20, x + w / 2, y, z)
    for i in range(int(w * 130)):
        p = Vector((x + U(-.55, .55) * w, y - .10 + U(-.16, .10), z + U(-.10, .16))); foliage('needle' if R.random() < .75 else 'ivy', p, .09)
    for i in range(int(w * 26)): ball(kind, x + U(-.5, .5) * w, y - .14 + U(-.12, .06), z + U(-.06, .20), .017, n=3)
def foliage(m, p, s):
    d = Vector((U(-1, 1), U(-1, .4), U(-.7, 1))).normalized() * s * U(.6, 1.3); e = d.cross(Vector((U(-1, 1), U(-1, 1), U(-1, 1)))).normalized() * s * .22; put(m, [p, p + d * .5 + e, p + d, p + d * .5 - e], [(0, 1, 2, 3)])
def garland(a, b, s=.25, k=1., lights=True, bows=True, r=.075):
    L = (Vector(b) - Vector(a)).length; pts = sag(a, b, s, 40)
    for i in range(int(L * 260 * k)):
        t = R.random() * 39.99; j = int(t); p = Vector(pts[j]).lerp(Vector(pts[j + 1]), t - j) + Vector((U(-1, 1), U(-1, 1), U(-1, 1))) * r * .6; foliage('needle', p, .10)
    for i in range(int(L * 9)): p = pts[int(U(0, 40))]; ball('berry' if i % 3 else 'ball1', p[0] + U(-.05, .05), p[1] - r - .01, p[2] + U(-.05, .05), .022, n=4)
    if lights:
        for i in range(int(L * 5)): p = pts[int((i + .5) / int(L * 5) * 40)]; ball('fair', p[0], p[1] - r - .03, p[2] - .04, .015, n=4)
    if bows: [bow(p[0], p[1] - .1, p[2], .13) for p in (a, b)]
def bow(x, y, z, k=.14):
    for s in (-1, 1): ball('ribbon', x + s * k * .55, y, z + k * .1, k * .5, k * .2, k * .3, 5); quad('ribbon', (x, y - .01, z), (x + s * k * .3, y - .01, z), (x + s * k * .8, y - .02, z - k * 1.4), (x + s * k * .35, y - .02, z - k * 1.6))
    ball('ribbon', x, y - .03, z, k * .18, n=4)
def wreath(x, y, z, r=.3):
    for i in range(int(900 * r)): a = U(0, 2 * PI); b = U(0, 2 * PI); q = r + math.cos(b) * r * .22; foliage('needle', Vector((x + math.cos(a) * q, y - abs(math.sin(b)) * r * .22, z + math.sin(a) * q)), .085)
    for i in range(14): a = i / 14 * 2 * PI; ball('berry' if i % 2 else 'fair', x + math.cos(a) * r, y - r * .26, z + math.sin(a) * r, .018, n=4)
    bow(x, y - r * .28, z - r, r * .42)
def roofing(a, b, c, d, mat, tw=.17, th=.20, ridge=True):
    """Tiles laid on the slope a-b (eave, left to right), d-c (ridge), each tile a little different."""
    a, b, c, d = map(Vector, (a, b, c, d)); up = d - a; al = b - a; n = up.cross(al).normalized(); n = n if n.z > 0 else -n; rows = max(2, int(up.length / th)); u = up.normalized(); w = al.normalized()
    for j in range(rows):
        l, r = a.lerp(d, j / rows), b.lerp(c, j / rows); k = max(1, round((r - l).length / tw)); tr = (r - l).length / k
        for i in range(k + (j % 2)):
            x0 = (i - .5 * (j % 2)) * tr; x1 = min(x0 + tr * .96, (r - l).length); x0 = max(0, x0)
            if x1 - x0 < .02: continue
            z = U(-.004, .010); s = U(-.012, .012); q = up.length / rows; m = (x0 + x1) / 2; o = l + n * (.05 + z)
            P = [o + w * x0 + u * (q * .22 + s), o + w * (x0 * .8 + m * .2) + u * s, o + w * (x1 * .8 + m * .2) + u * s, o + w * x1 + u * (q * .22 + s), o + w * x1 + u * q * 1.12 - n * .035, o + w * x0 + u * q * 1.12 - n * .035]
            put(mat, P + [p - n * .022 for p in P], [(0, 1, 2, 3, 4, 5), (1, 0, 6, 7), (2, 1, 7, 8), (3, 2, 8, 9), (4, 3, 9, 10), (0, 5, 11, 6)])
    put(mat, [a - n * .02, b - n * .02, c - n * .02, d - n * .02], [(0, 1, 2, 3)])
    if ridge:
        L = (c - d).length; k = max(1, int(L / .34))
        for i in range(k): p = d.lerp(c, i / k); q = d.lerp(c, (i + 1.1) / k); tube(mat, [p + Vector((0, 0, .03)), q + Vector((0, 0, .045 + U(0, .01)))], .095, 8)
def chimney(x, y, z, h=1.3, pots=2, k=.42):
    box('brick', x - k * pots * .5 - .1, y - .28, z - 1.2, x + k * pots * .5 + .1, y + .28, z + h); box('cap', x - k * pots * .5 - .17, y - .35, z + h, x + k * pots * .5 + .17, y + .35, z + h + .10)
    for i in range(pots): X = x + (i - (pots - 1) / 2) * k; lathe('clay', X, y, [(.12, z + h + .1), (.10, z + h + .42), (.13, z + h + .46), (.13, z + h + .52), (.08, z + h + .52), (.08, z + h + .3)], 12)
def lantern(x, y, z, s=1., watts=22, hang=True):
    if hang: tube('iron', [(x, y + .32, z + .30 * s), (x, y + .12, z + .40 * s), (x, y, z + .30 * s), (x, y, z + .2 * s)], .012, 6)
    lathe('iron', x, y, [(.02, z + .22 * s), (.05 * s, z + .20 * s), (.13 * s, z + .11 * s), (.14 * s, z + .09 * s), (.11 * s, z + .09 * s)], 6); lathe('iron', x, y, [(.02, z - .19 * s), (.09 * s, z - .16 * s), (.09 * s, z - .13 * s), (.03, z - .13 * s)], 6)
    for i in range(6): a = i / 6 * 2 * PI; tube('iron', [(x + math.cos(a) * .085 * s, y + math.sin(a) * .085 * s, z - .14 * s), (x + math.cos(a) * .115 * s, y + math.sin(a) * .115 * s, z + .10 * s)], .007 * s, 4)
    ball('lampglow', x, y, z - .02 * s, .045 * s, None, .075 * s, 6); light(x, y - .16 * s, z, watts)
def timbering(x0, x1, z0, z1, openings, y=0, brace=True):
    """Oak frame over plaster: sills, posts beside the windows, braces in the free bays."""
    P = -.045; box('timber', x0 - .04, P + y, z0, x1 + .04, .02 + y, z0 + .17); box('timber', x0 - .04, P + y, z1 - .17, x1 + .04, .02 + y, z1)
    posts = {x0 + .08, x1 - .08}; [posts.update((a - .10, b + .10)) for a, b, *_ in openings]; ps = sorted(posts); clean = []
    for p in ps:
        if not clean or p - clean[-1] > .16: clean.append(p)
    for p in clean: bar('timber', (p + U(-.01, .01), y - .012, z0 + .1), (p + U(-.02, .02), y - .012, z1 - .1), .15, .065, (0, 1, 0))
    for a, b in zip(clean, clean[1:]):
        o = [q for q in openings if q[0] >= a - .05 and q[1] <= b + .05]
        if o: 
            for q in (o[0][2] - .13, o[0][3] + .07): box('timber', a, P + y, q - .045, b, .02 + y, q + .055)
            continue
        if b - a < .35: continue
        if brace and b - a < 1.6: s = R.random() < .5; bar('timber', (a if s else b, y - .01, z0 + .15), (b if s else a, y - .01, z1 - .15), .13, .055, (0, 1, 0)); box('timber', a, P + y, (z0 + z1) / 2 - .05, b, .02 + y, (z0 + z1) / 2 + .05)
        else:
            m = (a + b) / 2; bar('timber', (m, y - .012, z0 + .1), (m, y - .012, z1 - .1), .13, .06, (0, 1, 0))
            for s, e in ((m, a), (m, b)): bar('timber', (s, y - .01, z0 + .15), (e, y - .01, z1 - .3), .12, .055, (0, 1, 0))
def wall(mat, x0, x1, z0, z1, ops, y=0, t=.3):
    xs = sorted(ops); c = x0
    for a, b, l, h in xs: box(mat, c, y, z0, a, y + t, z1); box(mat, a, y, z0, b, y + t, l); box(mat, a, y, h, b, y + t, z1); c = b
    box(mat, c, y, z0, x1, y + t, z1)
def bent(seed, k=.05):
    def f(p): q = Vector((p.x * .23 + seed * 5.1, p.y * .15, p.z * .28)); return p + Vector((noise.noise(q), .4 * noise.noise(q + Vector((9, 0, 0))), .75 * noise.noise(q + Vector((0, 9, 0))) * min(1, max(0, p.z) / 2))) * k * 2.2
    return f
def shopfront(w, c, awn, goods, x0=None, door=1, lit='room2', h=2.55):
    """Ground floor shop: panelled base, big glazed window with goods, door, fascia, awning, lanterns."""
    W = w / 2; dw = 1.05; dx = (W - .75) * door; a, b = (-W + .30, dx - dw / 2 - .22) if door > 0 else (dx + dw / 2 + .22, W - .30); H = h - .42
    for q in (-W, W - .22, *((dx - dw / 2 - .2, dx + dw / 2 + .02) if 1 else ())): box(c, q, -.09, 0, q + .20, .16, H + .05); box(c, q - .03, -.12, 0, q + .23, .16, .25); box(c, q - .03, -.12, H - .1, q + .23, .16, H + .02)
    box(c, a, -.07, 0, b, .14, .62); n = max(2, round((b - a) / .8))
    for i in range(n): l = lerp(a, b, i / n) + .07; r = lerp(a, b, (i + 1) / n) - .07; box(c, l, -.095, .14, r, -.06, .52); box(c, l + .06, -.11, .20, r - .06, -.08, .46)
    box('cap', a - .02, -.14, .62, b + .02, .14, .68)
    m = max(3, round((b - a) / .62)); [box(c, lerp(a, b, i / m) - .022, -.02, .68, lerp(a, b, i / m) + .022, .06, H) for i in range(m + 1)]; box(c, a, -.02, 1.72, b, .06, 1.765); quad('glass', (a, .03, .68), (b, .03, .68), (b, .03, H), (a, .03, H))
    # inside: a lit back wall, shelves and what the shop sells
    quad(lit, (-W, 2.0, 0), (W, 2.0, 0), (W, 2.0, H + .1), (-W, 2.0, H + .1)); box('plank', -W, .1, H + .04, W, 2.0, H + .08); box('plank', -W, .1, -.02, W, 2.0, .02); [box('w_mustard', s, .1, 0, s + .05, 2., H) for s in (-W + .02, W - .07)]
    for y, zs in ((.18, (.70,)), (.42, (.98,)), (1.72, (.9, 1.32, 1.74))):
        for z in zs:
            box('plank', a, y - .10, z - .03, b, y + .14, z); x = a + .08
            while x < b - .1:
                k = U(.09, .2); goods(x + k / 2, y, z, k); x += k + U(.02, .08)
    for i in range(max(2, int((b - a) / 1.1))): X = lerp(a, b, (i + .5) / max(2, int((b - a) / 1.1))); tube('iron', [(X, .55, H + .04), (X, .55, H - .32)], .006, 4); lathe('p_green', X, .55, [(.02, H - .30), (.05, H - .33), (.15, H - .43), (.14, H - .43)], 12); ball('bulb', X, .55, H - .43, .04, n=6)
    light(0, .9, H - .3, 0, '#ffbe72') if 0 else None; l = light((a + b) / 2, .95, H - .05, 60, '#ffbf76', kind='AREA', size=(b - a, .8))
    # door
    box(c, dx - dw / 2, .02, .12, dx + dw / 2, .10, .95); box(c, dx - dw / 2 + .12, .0, .24, dx + dw / 2 - .12, .04, .82); [box(c, dx + s * (dw / 2 - .05) - .05, .02, .9, dx + s * (dw / 2 - .05) + .05, .10, H) for s in (-1, 1)]; box(c, dx - .02, .03, .95, dx + .02, .08, H); [box(c, dx - dw / 2, .03, q, dx + dw / 2, .08, q + .03) for q in (1.42, 1.88)]; box(c, dx - dw / 2, .02, H - .1, dx + dw / 2, .1, H); quad('glass', (dx - dw / 2, .06, .95), (dx + dw / 2, .06, .95), (dx + dw / 2, .06, H), (dx - dw / 2, .06, H)); ball('brass', dx - door * .38, -.02, 1.0, .035, n=6); box('cap', dx - .7, -.45, -.05, dx + .7, .1, .10); wreath(dx, -.02, 1.62, .23)
    # fascia with a hanging sign, awning
    box(c, -W - .03, -.16, H, W + .03, .16, H + .36); box('p_gold', -W + .1, -.175, H + .055, W - .1, -.15, H + .075); box('p_gold', -W + .1, -.175, H + .275, W - .1, -.15, H + .295); box('p_cream', -W - .08, -.24, H + .36, W + .08, .16, H + .44)
    if awn:
        y0, z0, y1, z1 = -.18, H + .02, -1.15, H - .42; n = 40; vs = []
        for i in range(n + 1): X = lerp(a - .12, b + .12, i / n); vs += [(X, y0, z0), (X, (y0 + y1) / 2, (z0 + z1) / 2 - .035), (X, y1, z1), (X, y1 - .012, z1 - .15 - .05 * abs(math.sin(i / 2 * PI * .5)))]
        put(awn, vs, [(i * 4 + j, i * 4 + 4 + j, i * 4 + 5 + j, i * 4 + 1 + j) for i in range(n) for j in range(3)]); tube('iron', [(a - .12, y1, z1), (b + .12, y1, z1)], .014, 6); [tube('iron', [(X, -.1, 1.55), (X, y1, z1)], .012, 6) for X in (a - .1, b + .1)]
        [ball('fair', lerp(a - .1, b + .1, i / 26), y1 - .03, z1 - .19, .016, n=4) for i in range(27)]
    lantern(dx + door * .52 if abs(dx) + .6 < W + .2 else dx - door * .7, -.42, H - .28, 1.1, 26); box('p_brown', -door * (W - .1) - .02, -.95, H + .52, -door * (W - .1) + .02, -.35, H + .98); tube('iron', [(-door * (W - .1), .05, H + 1.05), (-door * (W - .1), -1.0, H + 1.05)], .014, 6)
def bread(x, y, z, k):
    t = R.random()
    if t < .4: ball('bread', x, y, z + k * .32, k * .55, k * .45, k * .36, 6)
    elif t < .7: [tube('bread', [(x + U(-.03, .03), y, z), (x + U(-.05, .05), y + .05, z + .32)], .024, 6) for _ in range(3)]
    else: lathe('g4', x, y, [(k * .5, z), (k * .55, z + .02), (.02, z + .02)], 12); ball('bread', x, y, z + .07, k * .4, n=5); ball('berry', x, y - .02, z + .13, .02, n=4)
def books(x, y, z, k): 
    q = x - k / 2
    while q < x + k / 2: e = U(.018, .035); box('g%d' % R.randrange(6), q, y - .07, z, q + e, y + .06, z + U(.17, .26)); q += e + .003
def toys(x, y, z, k):
    t = R.random(); m = 'g%d' % R.randrange(6)
    if t < .35: box(m, x - k / 2, y - k / 2, z, x + k / 2, y + k / 2, z + k * .8); box('ribbon', x - .012, y - k / 2 - .004, z, x + .012, y + k / 2 + .004, z + k * .81); bow(x, y - .02, z + k * .86, k * .35)
    elif t < .6: ball('bread', x, y, z + k * .4, k * .4, n=6); ball('bread', x, y - .01, z + k * .95, k * .3, n=6); [ball('bread', x + s * k * .22, y, z + k * 1.2, k * .11, n=4) for s in (-1, 1)]; bow(x, y - k * .3, z + k * .68, k * .25)
    elif t < .8: lathe(m, x, y, [(k * .4, z), (k * .35, z + k * .3), (.005, z + k * 1.7)], 10); ball('ball1', x, y, z + k * 1.75, .02, n=4)
    else: ball('ball%d' % R.randrange(4), x, y, z + k * .42, k * .42, n=7)
def house(w, floors, wall_, roof='tile', side=False, pitch=1.15, d=7, shop=None, shut=None, tim=True, frame='p_cream', cols=None, dormers=0, chim=(.3,), lit=.7, jut=.18, box_='berry', attic=True, garl=True, seed=1, base='stone', wh=1.18):
    """One old house, its front along local y=0. floors: heights, ground first. shop: dict for shopfront()."""
    W = w / 2; z = 0; y = 0; n = cols or max(2, round(w / 1.7))
    with at(w=bent(seed)):
        for fi, h in enumerate(floors):
            if fi == 0:
                if shop:
                    shopfront(w, h=h, **shop); [box('stone', s * W - (.25 if s > 0 else 0), .02, 0, s * W + (.25 if s < 0 else 0), d, h) for s in (-1, 1)]; box('timber', -W, .1, h - .12, W, .3, h)
                else:
                    dx = -W + w * (R.randrange(n) + .5) / n; ops = []; 
                    for i in range(n):
                        X = -W + w * (i + .5) / n
                        if abs(X - dx) < .1: ops.append((X - .5, X + .5, .0, 2.12))
                        else: ops.append((X - .43, X + .43, .92, .92 + wh))
                    wall(base, -W, W, 0, h, ops); [box(base, s * W - (.3 if s > 0 else 0), .28, 0, s * W + (.3 if s < 0 else 0), d, h) for s in (-1, 1)]; box('cap', -W - .04, -.05, 0, W + .04, .1, .24)
                    if tim: timbering(-W, W, .24, h, [q for q in ops if q[2] > 0] + [(q[0], q[1], .3, q[3]) for q in ops if q[2] == 0])
                    for a, b, l, t in ops:
                        X = (a + b) / 2
                        if l == 0: box('p_' + ('green' if seed % 2 else 'red'), a, .14, 0, b, .2, t); [box('p_' + ('green' if seed % 2 else 'red'), X + s * .24 - .17, .11, q, X + s * .24 + .17, .15, q + .55) for s in (-1, 1) for q in (.15, .85)]; quad('room', (a + .1, .135, 1.55), (b - .1, .135, 1.55), (b - .1, .135, 2.0), (a + .1, .135, 2.0)); box('cap', a - .15, -.3, -.05, b + .15, .15, .12); box('cap', a - .14, -.05, t, b + .14, .1, t + .16); wreath(X, .08, 1.4, .24); lantern(b + .28, -.36, 1.95, .9, 16)
                        else: window(X, l, b - a, t - l, frame, 'room' if R.random() < lit else 'roomdim', shut=shut, box_=box_ if R.random() < .7 else None); box('cap', a - .1, -.03, t, b + .1, .1, t + .13)
            else:
                j = jut if fi == 1 and tim else 0
                if j:
                    y -= j; k = int(w / .42)
                    for i in range(k + 1): q = lerp(-W + .08, W - .08, i / k); box('beam', q - .06, y - .06, z - .13, q + .06, y + .5, z + .02)
                ops = [(-W + w * (i + .5) / n - .40, -W + w * (i + .5) / n + .40, z + .72, z + .72 + min(wh, h - 1.02)) for i in range(n)]; wall(wall_, -W, W, z, z + h, ops, y); 
                with at(y=y):
                    if tim: timbering(-W, W, z, z + h, ops)
                    for i, (a, b, l, t) in enumerate(ops): window((a + b) / 2, l, b - a, t - l, frame, 'room' if R.random() < lit else 'roomdim', shut=None if tim else shut, box_=box_ if R.random() < .75 else None, sill='timber' if tim else 'cap')
                    if garl and fi == 1: m = max(2, round(w / 1.9)); [garland((lerp(-W, W, i / m), -.12, z + .16), (lerp(-W, W, (i + 1) / m), -.12, z + .16), .20) for i in range(m)]
                for s in (-1, 1): box(wall_, s * W - (.3 if s > 0 else 0), y + .02, z, s * W + (.3 if s < 0 else 0), d, z + h)
            z += h
        ov = .38
        if tim and seed < 20:
            for sd in (-1, 1):
                with at(sd * (W + .005), (0 if sd > 0 else d), 0, sd * PI / 2): timbering(.02, d - .02, .24 if not shop else floors[0], z, [])
        if side:                                                     # eaves to the front
            rise = d / 2 * pitch; yb = (y + d) / 2 + .0; run = yb - y; rise = run * pitch; e = ov; ez = z - e * pitch; roofing((-W - .22, y - e, ez), (W + .22, y - e, ez), (W + .22, yb, z + rise), (-W - .22, yb, z + rise), roof); quad(roof, (-W - .22, yb, z + rise), (W + .22, yb, z + rise), (W + .22, d + e, ez), (-W - .22, d + e, ez))
            for s in (-1, 1): poly(wall_, (s * W, y, z), (s * W, d, z), (s * W, yb, z + rise)); bar('p_cream', (s * (W + .22), y - e, ez + .0), (s * (W + .22), yb, z + rise), .05, .20)
            tube('zinc', [(-W - .25, y - e - .05, ez - .02), (W + .25, y - e - .05, ez - .06)], .062, 8); tube('zinc', [(W - .05, y - e - .05, ez - .06), (W - .05, y - .1, ez - .35), (W - .05, y - .08, .1)], .042, 8); k = int(w / .5); [box('beam', lerp(-W, W, i / k) - .05, y - e + .02, ez - .02, lerp(-W, W, i / k) + .05, y + .1, z + .02) for i in range(k + 1)]
            for i in range(dormers):
                X = -W + w * (i + .5) / dormers; yy = y + run * .22; zz = z + run * .22 * pitch - .1
                with at(X, yy, zz):
                    wall(wall_, -.55, .55, 0, 1.05, [(-.33, .33, .14, .92)], t=.12); window(0, .14, .66, .78, frame, 'room' if R.random() < .8 else 'roomdim', rows=2, depth=.08, deep=.35, over=.06); [poly(wall_, (s * .55, 0, 0), (s * .55, 1.05 / pitch, 1.05), (s * .55, 0, 1.05)) for s in (-1, 1)]; poly(wall_, (-.55, 0, 1.05), (.55, 0, 1.05), (0, 0, 1.62)); [bar('timber', (s * .62, -.03, 1.0), (0, -.03, 1.66), .10, .05, (0, 1, 0)) for s in (-1, 1)]
                    for s in (-1, 1): A = [(s * .74, -.2, .90), (s * .74, 1.0, .90), (0, 1.55, 1.66), (0, -.2, 1.66)]; roofing(*(A if s > 0 else [A[1], A[0], A[3], A[2]]), roof, .15, .18, ridge=s > 0)
            top = z + rise
        else:                                                        # gable to the front
            rise = W * pitch; y0 = y - ov; ez = z - ov * pitch; g = []
            if attic and rise > 1.9: g = [(-.36, .36, z + .45, z + .45 + min(1.05, rise - 1.5))]
            H = rise
            for a, b, l, t in g: 
                poly(wall_, (-W, y, z), (a, y, z), (a, y, z + H * (1 + a / W)), ); poly(wall_, (b, y, z), (W, y, z), (b, y, z + H * (1 - b / W))); poly(wall_, (a, y, z), (b, y, z), (b, y, l), (a, y, l)); poly(wall_, (a, y, t), (b, y, t), (b, y, z + H * (1 - b / W)), (0, y, z + H), (a, y, z + H * (1 + a / W)))
                with at(y=y): window(0, l, b - a, t - l, frame, 'room' if R.random() < .85 else 'roomdim', box_=box_, sill='timber')
            if not g: poly(wall_, (-W, y, z), (W, y, z), (0, y, z + H))
            if tim:
                box('timber', -W, y - .045, z - .02, W, y + .02, z + .14)
                for q in ([-.48, .48] if g else [0]): bar('timber', (q, y - .012, z), (q, y - .012, z + H * (1 - abs(q) / W) - .1), .13, .06, (0, 1, 0))
                for q in (.45, .72): zz = z + H * q; X = W * (1 - q); box('timber', -X + .1, y - .04, zz - .06, X - .1, y + .02, zz + .05) if zz > (g[0][3] + .1 if g else 0) else [box('timber', min(s * .48, s * X), y - .04, zz - .06, max(s * .48, s * X), y + .02, zz + .05) for s in (-1, 1)]
                for s in (-1, 1): bar('timber', (s * W * .82, y - .01, z + .1), (s * W * .42, y - .01, z + H * .5), .12, .05, (0, 1, 0)); bar('timber', (s * W * .30, y - .01, z + .1), (s * W * .50, y - .01, z + H * .43), .11, .05, (0, 1, 0))
            for s in (-1, 1):
                A = [(s * (W + ov), y0, ez), (s * (W + ov), d, ez), (0, d, z + H), (0, y0, z + H)]; roofing(*(A if s > 0 else [A[1], A[0], A[3], A[2]]), roof, ridge=s > 0); bar('beam', (s * (W + ov), y0 - .02, ez - .03), (0, y0 - .02, z + H - .03), .055, .20, (0, 1, 0)) if 0 else put('beam', [(s * (W + ov), y0 - .05, ez - .16), (0, y0 - .05, z + H - .18), (0, y0 - .05, z + H + .05), (s * (W + ov), y0 - .05, ez + .06), (s * (W + ov), y0 + .02, ez - .16), (0, y0 + .02, z + H - .18), (0, y0 + .02, z + H + .05), (s * (W + ov), y0 + .02, ez + .06)], BOX)
                tube('zinc', [(s * (W + ov + .05), y0, ez), (s * (W + ov + .05), d, ez - .05)], .06, 8)
                k = int(W * 5); [ball('fair', s * lerp(W + ov, 0, i / k), y0 - .09, lerp(ez, z + H, i / k) - .16, .017, n=4) for i in range(k)] if garl else 0
            top = z + H
        for c in chim: X = c * W; chimney(X, d * .42 if not side else (y + d) / 2 + .1, (top - abs(X) * pitch) if not side else top - .1, U(.7, 1.1), R.choice((1, 2, 2)))
    return top
def lamppost(x, y, z=0, h=3.1, s=1., watts=70):
    lathe('iron', x, y, [(.17, z), (.17, z + .12), (.12, z + .16), (.11, z + .5), (.075, z + .58), (.05, z + .7), (.042, z + h - .5), (.07, z + h - .46), (.045, z + h - .4), (.04, z + h - .1), (.10, z + h)], 14); tube('iron', [(x - .32, y, z + h - .55), (x + .32, y, z + h - .55)], .016, 6)
    lathe('iron', x, y, [(.10, z + h), (.12, z + h + .03), (.10, z + h + .05)], 6); lathe('iron', x, y, [(.225, z + h + .44), (.20, z + h + .50), (.07, z + h + .66), (.05, z + h + .72), (.02, z + h + .82)], 6); [tube('iron', [(x + math.cos(a) * .10, y + math.sin(a) * .10, z + h + .04), (x + math.cos(a) * .19, y + math.sin(a) * .19, z + h + .45)], .010, 4) for a in [i / 6 * 2 * PI for i in range(6)]]
    ball('lampglow', x, y, z + h + .24, .07, None, .12, 8); light(x, y - .02, z + h + .24, watts, r=.1)
    with at(x, y - .10, 0): wreath(0, 0, z + h - .95, .26)
def boat(col='hull', L=4.6, B=1.55, tarp='tarp', seats=True):
    """A clinker rowing boat, its middle at the origin on the water."""
    n = 26; m = 12; vs = []; prof = lambda t: (math.sin(PI * min(1, .10 + .90 * t) ** .85) ** .62) if t < .5 else (math.sin(PI * (.5 + (t - .5) * .92)) ** .55)
    def P(i, j, g=0): t = i / n; X = (t - .5) * L; b = B / 2 * prof(t) * (1 - .0) ; sh = .42 + .30 * (2 * t - 1) ** 2; a = (j / m - .5) * PI; k = abs(math.sin(a)) ** .7 * (1 if a > 0 else -1); return (X + (.10 * (2 * t - 1) ** 3) * (1 - math.cos(a)), (b - g) * k, -.18 + (sh + .18) * (1 - math.cos(a)) ** .85 + g * .4)
    for g in (0, .035): vs = [P(i, j, g) for i in range(n + 1) for j in range(m + 1)]; put(col if g == 0 else 'plank', vs, [((i * (m + 1) + j), (i + 1) * (m + 1) + j, (i + 1) * (m + 1) + j + 1, i * (m + 1) + j + 1) for i in range(n) for j in range(m)])
    for j in range(1, m):
        if j != m // 2: tube(col, [Vector(P(i, j)) * 1. + Vector((0, (-.012 if j < m / 2 else .012), 0)) for i in range(1, n)], .013, 5)
    for i in range(3, n - 2, 3): tube('plank', [P(i, j, .05) for j in range(m + 1)], .016, 5)
    for s in (-1, 1): tube('iron', [(L * .12, s * B * .5, .40), (L * .12, s * B * .5, .56)], .014, 5)
    for s in (0, m): tube('p_cream' if col == 'hull' else 'timber', [Vector(P(i, s)) + Vector((0, 0, .015)) for i in range(n + 1)], .032, 6)
    if seats:
        for t in (.28, .5, .74): b = B / 2 * prof(t) * .95; box('plank', (t - .5) * L - .13, -b, .30, (t - .5) * L + .13, b, .335)
        for s in (-1, 1): tube('plank', [(-L * .30, s * .18, .37), (L * .36, s * .26, .46)], .022, 6); box('plank', -L * .30 - .42, s * .18 - .07, .355, -L * .30, s * .18 + .07, .375)
    if tarp: vs = [(Vector(P(i, j)) + Vector((0, 0, .03 + .16 * math.sin(PI * j / m) * (1 + .4 * math.sin(i * 1.7))))) if j in (0, m) else (Vector(((i / n - .5) * L, lerp(-1, 1, j / m) * B / 2 * prof(i / n), .47 + .30 * (2 * i / n - 1) ** 2 + .20 * math.sin(PI * j / m) + .03 * noise.noise(Vector((i * .7, j * .7, 1)))))) for i in range(int(n * .52), n + 1) for j in range(m + 1)]; k = n - int(n * .52); put(tarp, vs, [((i * (m + 1) + j), (i + 1) * (m + 1) + j, (i + 1) * (m + 1) + j + 1, i * (m + 1) + j + 1) for i in range(k) for j in range(m)])
def fir(H=6., lights=0, dress=False, dens=1.):
    """A fir built bough by bough out of single needles sprays."""
    lathe('bark', 0, 0, [(.10 * H / 5, -.2), (.07 * H / 5, H * .4), (.01, H)], 8); z = H * .10
    while z < H * .985:
        t = z / H; L0 = H * .27 * (1 - t) ** .85 + .06; n = int(7 + L0 * 6)
        for k in range(n):
            a = k / n * 2 * PI + U(-.3, .3); L = L0 * U(.78, 1.12); dr = U(.25, .5); d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)); m = max(3, int(L / .10))
            for i in range(m):
                q = (i + .6) / m; p = d * L * q + Vector((0, 0, z - L * dr * q ** 1.5 + .10 * L * math.sin(q * 3))); wd = .30 * L0 ** .5 * (1 - q * .72) * .62
                for _ in range(int(9 * dens)): g = R.choice((-1, 1)); c = p + d * U(-.06, .06); e = c + s * g * wd * U(.4, 1.1) + d * wd * U(.2, .7) + Vector((0, 0, U(-.10, .03))); w = Vector((U(-.3, .3), U(-.3, .3), 1)).cross(e - c).normalized() * .020 * (H / 5) ** .4; put('needle', [c - w, e, c + w], [(0, 1, 2)])
        z += .15 * (H / 5) ** .7 * (1.15 - t * .5)
    rad = lambda q: H * .27 * (1 - q) ** .85 + .06
    for i in range(lights): t = (i + .5) / lights; q = .10 + .87 * (1 - math.sqrt(1 - t * .985)); a = i * 2.39996; r = rad(q) * .97; ball('fair', r * math.cos(a), r * math.sin(a), q * H - r * .32, .019, n=4)
    if dress:
        for i in range(int(H * 16)): t = (i + .5) / (H * 16); q = .12 + .82 * (1 - math.sqrt(1 - t * .97)); a = i * 2.39996 + 1; r = rad(q) * 1.0; ball('ball%d' % (i % 4), r * math.cos(a), r * math.sin(a), q * H - r * .40, .062 * (H / 5) ** .5, n=7)
        P = [(math.cos(PI / 2 + i * PI / 5) * (.26 if i % 2 == 0 else .11), 0, H + .16 + math.sin(PI / 2 + i * PI / 5) * (.26 if i % 2 == 0 else .11)) for i in range(10)]; [put('fair' if 0 else 'lampglow', [P[i], P[(i + 1) % 10], (0, s * .07, H + .16)], [(0, 1, 2)]) for s in (-1, 1) for i in range(10)]
def bare(H=7., seed=1, lv=6):
    q = random.Random(seed); u = q.uniform
    def grow(p, d, L, r, l):
        pts = [p]; 
        for i in range(4): d = (d + Vector((u(-.2, .2), u(-.2, .2), u(-.1, .18)))).normalized(); p = p + d * L / 4; pts.append(p)
        tube('bark', pts, lambda t: r * (1 - .42 * t), 7 if l < 2 else 4, False)
        if l < lv:
            for k in range(2 if l else 4): a = u(0, 2 * PI); grow(pts[-1] if k < 2 else pts[2 + k % 2], (d + Vector((math.cos(a), math.sin(a), u(-.1, .3))) * u(.55, .95)).normalized(), L * u(.62, .80), r * .58, l + 1)
    grow(Vector((0, 0, -.1)), Vector((0, 0, 1)), H * .27, H * .024, 0)
def bicycle(m='p_teal'):
    m2 = 'iron'
    for x in (-.52, .52): tube(m2, [(x + .33 * math.cos(a), 0, .35 + .33 * math.sin(a)) for a in [i / 28 * 2 * PI for i in range(29)]], .017, 6, False); [tube('zinc', [(x, 0, .35), (x + .32 * math.cos(a), 0, .35 + .32 * math.sin(a))], .003, 3) for a in [i / 14 * 2 * PI for i in range(14)]]
    for p, q in (((-.52, .35), (-.08, .32)), ((-.08, .32), (-.22, .85)), ((-.52, .35), (-.2, .72)), ((-.08, .32), (.38, .72)), ((-.2, .76), (.36, .84)), ((.52, .35), (.34, .95))): tube('p_teal', [(p[0], 0, p[1]), (q[0], 0, q[1])], .017, 7)
    tube(m2, [(.34, 0, .95), (.32, 0, 1.02)], .014, 6); tube(m2, [(.14, -.24, 1.0), (.30, -.2, 1.05), (.33, 0, 1.03), (.30, .2, 1.05), (.14, .24, 1.0)], .013, 6); ball('p_brown', -.24, 0, .91, .14, .075, .045, 6); box('plank', .42, -.16, .82, .72, .16, 1.02); [foliage('needle', Vector((U(.44, .70), U(-.14, .14), 1.02)), .13) for _ in range(90)]; [ball('berry', U(.44, .7), U(-.14, .14), U(1.0, 1.1), .02, n=4) for _ in range(16)]
def barrel(x, y, z=0, k=1.): lathe('plank', x, y, [(.22 * k, z), (.28 * k, z + .22 * k), (.29 * k, z + .38 * k), (.27 * k, z + .56 * k), (.22 * k, z + .76 * k), (.19 * k, z + .76 * k), (.19 * k, z + .70 * k), (0, z + .70 * k)], 18); [lathe('iron', x, y, [(r * k + .006, z + q * k), (r * k + .008, z + (q + .045) * k)], 18) for r, q in ((.245, .08), (.283, .24), (.278, .50), (.24, .66))]
def crate(x, y, z=0, s=.5, rot=0, fill=None):
    with at(x, y, z, rot):
        for i in range(4): q = i * s * .17; [box('plank', -s / 2, e, q, s / 2, e + .018, q + s * .14) for e in (-s / 2, s / 2 - .018)]; [box('plank', e, -s / 2, q, e + .018, s / 2, q + s * .14) for e in (-s / 2, s / 2 - .018)]
        [box('plank', a * (s / 2 - .03) - .02, b * (s / 2 - .03) - .02, 0, a * (s / 2 - .03) + .02, b * (s / 2 - .03) + .02, s * .68) for a in (-1, 1) for b in (-1, 1)]
        if fill: [ball(fill, U(-.4, .4) * s, U(-.4, .4) * s, s * .6 + U(0, .05), .05, n=5) for _ in range(int(120 * s * s))]
