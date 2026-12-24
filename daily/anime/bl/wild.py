"""Pieces of the open country: snowy ground, peaks, laden firs, chalets, a chapel, a snowman."""
from town import *
def country():
    """Extra materials; call at the start of build()."""
    m, n = new('snowy'); P = n('NewGeometry').outputs['Position']; a = n('TexNoise', Vector=P, Scale=.35, Detail=5.).outputs[0]; b = n('TexNoise', Vector=P, Scale=2.2, Detail=8., Roughness=.6).outputs[0]; e = n('TexNoise', Vector=P, Scale=38., Detail=3.).outputs[0]
    h = n.math('ADD', b, n.math('MULTIPLY', e, .06)); c = n.mix(n.ramp(a, .35, .65), (.76, .83, .94, 1), (.88, .90, .95, 1)); p = n('BsdfPrincipled', Base_Color=c, Roughness=.58, Normal=n('Bump', Strength=.45, Distance=.16, Height=h).outputs[0]); n.t.links.new(p.outputs[0], n.out.inputs[0]); soft.add('snowy')
    m, n = new('peak'); g = n('NewGeometry'); P = g.outputs['Position']; up = n('SeparateXYZ', _0=g.outputs['Normal']).outputs[2]; a = n('TexNoise', Vector=P, Scale=.035, Detail=9., Roughness=.62).outputs[0]; s = n('Mapping', Vector=P, Scale=(.05, .05, .30)); b = n('TexNoise', Vector=s.outputs[0], Scale=1., Detail=8., Roughness=.68).outputs[0]
    rock = n.mix(n.ramp(b, .35, .65), (.055, .065, .085, 1), (.21, .215, .235, 1)); k = n.ramp(n.math('ADD', up, n.math('MULTIPLY', n.math('SUBTRACT', a, .5), .75)), .56, .68); c = n.mix(k, rock, (.80, .86, .95, 1)); bp = n('Bump', Strength=.75, Distance=5., Height=n.math('ADD', b, a)).outputs[0]
    p = n('BsdfPrincipled', Base_Color=c, Roughness=.75, Normal=bp); n.t.links.new(p.outputs[0], n.out.inputs[0]); soft.add('peak')
    surf('logs', '#7a4c2e', .6, .3, .35, 8, .45, pattern='wood', bevel=.012); surf('logs2', '#93633c', .6, .3, .35, 8, .45, pattern='wood', bevel=.012); surf('lime', '#d9d4c6', .8, .2, .22, 6, .5); glow('stained', '#ffb45c', 3.2); surf('coal', '#17181a', .6, 0, .2, 9, .3); surf('carrot', '#d8702a', .6, 0, .2, 9, .2); cloth('scarf', '#b8241e', '#efe4cc', .05)
def grid(m, X, Y, h):
    """A sheet over rows Y (distances) and columns X (slopes: x = X * y), h(x, y) high. What lies under water is left out: the mirror camera looks up from below and would see only the lake bed."""
    n = len(X); vs = [(u * y, y, h(u * y, y)) for y in Y for u in X]; put(m, vs, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1) if max(vs[k][2] for k in (j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i)) > -.12])
def steps(a, b, n): return [a * (b / a) ** (i / n) for i in range(n + 1)]
def fan(n=460, w=.78): return [lerp(-w, w, i / n) for i in range(n + 1)]
def fb(x, y, o=5, s=0.): return sum(noise.noise(Vector((x * 2 ** i, y * 2 ** i, s + i * 3.1))) * .5 ** i for i in range(o))
def ridge(x, y, o=7, s=0.):
    v = 0; a = 1; w = 1
    for i in range(o): q = 1 - abs(noise.noise(Vector((x * 2.07 ** i, y * 2.07 ** i, s + i * 5.3)))) * 1.9; q = max(0, q) ** 2 * w; v += q * a; w = min(1, q * 1.4); a *= .47
    return v / 1.7
def laden(H=7., dens=.7):
    """A fir with the night's snow on its boughs."""
    st = R.getstate(); fir(H, 0, False, dens); z = H * .10
    while z < H * .97:
        t = z / H; L0 = H * .27 * (1 - t) ** .85 + .06; n = int(6 + L0 * 5)
        for k in range(n):
            a = k / n * 2 * PI + U(-.3, .3); L = L0 * U(.75, 1.05); dr = U(.28, .48); d = Vector((math.cos(a), math.sin(a), 0))
            for i in range(max(2, int(L / .34))):
                q = (i + .7) / max(2, int(L / .34)); p = d * L * q + Vector((0, 0, z - L * dr * q ** 1.5 + .10 * L * math.sin(q * 3) + .05)); r = (.34 * L0 ** .5 * (1 - q * .62)) * U(.45, .85); ball('snowy', p.x, p.y, p.z, r, r, r * .34, 4, .7)
        z += .30 * (H / 5) ** .7 * (1.15 - t * .5)
    ball('snowy', 0, 0, H * .99, .07, None, .16, 4)
def chalet(w=8., d=8., h1=2.5, h2=2.3, pitch=.52, seed=1, lit=.85, wall_='logs', shut='p_green', chim=.4, garl=True):
    """Stone below, logs above, a balcony, a wide roof with half a metre of snow, icicles, strings of lights. Front along y=0."""
    W = w / 2; q = random.Random(seed); n = max(3, round(w / 1.9)); ov = 1.05
    with at(w=bent(seed + 30, .025)):
        door = q.randrange(n); ops = [(-W + w * (i + .5) / n - (.52 if i == door else .5), -W + w * (i + .5) / n + (.52 if i == door else .5), 0. if i == door else .85, 2.1) for i in range(n)]
        wall('lime', -W, W, -1.2, h1, [(a, b, l, t) for a, b, l, t in ops]); [box('lime', s * W - (.3 if s > 0 else 0), .28, -1.2, s * W + (.3 if s < 0 else 0), d, h1) for s in (-1, 1)]
        for s in (-1, 1):
            z = -.4
            while z < h1 - .1: k = q.uniform(.26, .4); l = q.uniform(.3, .55); box('rock', s * W - (l if s > 0 else .05), -.06, z, s * W + (.05 if s > 0 else l), .2, z + k - .02); z += k
        for a, b, l, t in ops:
            X = (a + b) / 2
            if l == 0: box('p_red' if seed % 2 else 'p_green', a, .12, 0, b, .2, t); [box('p_red' if seed % 2 else 'p_green', X + s * .24 - .18, .08, z, X + s * .24 + .18, .14, z + .55) for s in (-1, 1) for z in (.12, .82)]; quad('room', (a + .12, .11, 1.52), (b - .12, .11, 1.52), (b - .12, .11, 1.98), (a + .12, .11, 1.98)); wreath(X, .02, 1.42, .25); lantern(b + .3, -.36, 1.95, 1., 26); box('cap', a - .2, -.9, -.6, b + .2, .1, .02); bar('beam', (a - .18, -.02, t + .1), (b + .18, -.02, t + .1), .14, .2)
            else: window(X, l, b - a, t - l, 'p_cream', 'room' if q.random() < lit else 'roomdim', shut=shut if n < 5 else None, box_='berry', sill='beam'); bar('beam', (a - .14, -.02, t + .08), (b + .14, -.02, t + .08), .1, .16)
        # logs, laid one on another, crossing at the corners
        z = h1; rise = W * pitch; ops2 = [(-W + w * (i + .5) / n - .5, -W + w * (i + .5) / n + .5, h1 + (.12 if i == n // 2 else .72), h1 + 2.0) for i in range(n)]; top = h1 + h2
        gw = [(-.55, .55, top + .28, top + min(1.45, rise - .75))] if rise > 1.7 else []; r = .125
        while z < top + rise - .15:
            half_ = W if z < top else max(.05, (top + rise - z) / pitch - .1); cut = [(a, b) for a, b, l, t in ops2 + gw if l - .02 < z + r < t + .04]; x = -half_ - (.22 if z < top else 0)
            for a, b in sorted(cut) + [(half_ + (.22 if z < top else 0), None)]: (a > x) and tube(wall_, [(x, .0, z + r), (a, .0, z + r)], r * 1.04, 8); x = b
            if z < top: [tube(wall_, [(s * W, -.22, z + r * 1.9), (s * W, d, z + r * 1.9)], r * 1.04, 8) for s in (-1, 1)]
            z += r * 1.9
        for i, (a, b, l, t) in enumerate(ops2 + gw): window((a + b) / 2, l, b - a, t - l, 'p_cream', 'room' if q.random() < lit else 'roomdim', shut=shut if i < n and n < 5 and i != n // 2 else None, rows=3, sill='beam', depth=.12); [bar('beam', (c, -.12, l), (c, -.12, t + .1), .10, .06, (0, 1, 0)) for c in (a - .03, b + .03)]; bar('beam', (a - .12, -.13, t + .06), (b + .12, -.13, t + .06), .07, .14)
        # balcony with turned boards, a garland and lights
        B = -1.25; box('beam', -W - .1, B, h1 - .14, W + .1, .1, h1); k = int(w / 1.6)
        for i in range(k + 1): X = lerp(-W + .1, W - .1, i / k); bar('beam', (X, .05, h1 - .85), (X, B + .1, h1 - .16), .13, .13); box('beam', X - .06, B, h1, X + .06, B + .12, h1 + 1.02)
        bar(wall_, (-W - .1, B + .05, h1 + 1.0), (W + .1, B + .05, h1 + 1.0), .14, .09); k = int(w / .17)
        for i in range(k): X = lerp(-W, W, (i + .5) / k); box(wall_ + ('2' if wall_ == 'logs' else ''), X - .062, B + .03, h1 + .08, X + .062, B + .06, h1 + .95) if i % 6 != 5 else None
        ball('snowy', 0, B + .05, h1 + 1.05, W + .1, .10, .07, 10, .1); m = max(2, round(w / 1.7)); garl and [garland((lerp(-W, W, i / m), B - .04, h1 + .98), (lerp(-W, W, (i + 1) / m), B - .04, h1 + .98), .22) for i in range(m)]
        # roof: beams, boards and a thick bent slab of snow
        ez = top - ov * pitch; y0, y1 = -1.7, d + .5
        for s in (-1, 1):
            E, T = (s * (W + ov), ez), (0, top + rise); put('beam', [(E[0], y0, E[1]), (E[0], y1, E[1]), (T[0], y1, T[1]), (T[0], y0, T[1]), (E[0], y0, E[1] + .16), (E[0], y1, E[1] + .16), (T[0], y1, T[1] + .16), (T[0], y0, T[1] + .16)], BOX); bar('logs2', (E[0], y0 - .03, E[1] + .02), (T[0], y0 - .03, T[1] + .02), .07, .34, (0, 1, 0)) if 0 else put('logs2', [(E[0], y0 - .06, E[1] - .14), (0, y0 - .06, T[1] - .16), (0, y0 - .06, T[1] + .2), (E[0], y0 - .06, E[1] + .2), (E[0], y0, E[1] - .14), (0, y0, T[1] - .16), (0, y0, T[1] + .2), (E[0], y0, E[1] + .2)], BOX)
            nx, ny = 26, 26; vs = []
            for j in range(ny + 1):
                for i in range(nx + 1):
                    u, v = i / nx, j / ny; th = (.42 + .16 * noise.noise(Vector((u * 4 + seed, v * 5, s)))) * (min(1, u * 7) ** .5 if u else 0) * min(1, min(v, 1 - v) * 12 + .35) ** .5; x = lerp(E[0] + s * .10, 0, u); vs.append((x + s * .05 * noise.noise(Vector((v * 9, s, seed))) * (1 - u), lerp(y0 - .16, y1, v), lerp(E[1] + .10, T[1] + .16, u) + th))
            put('snowy', vs, [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)])
            vs = [];                                                                       # its cut face at the front
            for i in range(nx + 1): u = i / nx; p = (lerp(E[0] + s * .10, 0, u), lerp(E[1] + .10, T[1] + .16, u)); th = (.42 + .16 * noise.noise(Vector((u * 4 + seed, 0, s)))) * (min(1, u * 7) ** .5 if u else 0) * .35 ** .5; vs += [(p[0], y0 - .16, p[1] - .02), (p[0], y0 - .16, p[1] + th)]
            put('snowy', vs, [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(nx)])
            k = int(W * 6)
            for i in range(k): u = q.random(); p = (lerp(E[0], 0, u), lerp(E[1], T[1], u) - .14); l = q.uniform(.05, .34); lathe('glass', p[0], y0 - .05, [(.018, p[1]), (.012, p[1] - l * .5), (.001, p[1] - l)], 5)
            garl and [ball('fair', lerp(E[0], 0, i / 26), y0 - .10, lerp(E[1], T[1], i / 26) - .19, .022, n=4) for i in range(27)]
        for y in (.0, d * .5): [bar('beam', (s * W * .98, -1.6, top + .0), (s * W * .98, .3, top + .0), .18, .22) for s in (-1, 1)]
        bar('beam', (0, -1.62, top + rise - .16), (0, .3, top + rise - .16), .2, .26); X = W * chim; cz = top + rise - abs(X) * pitch; box('rock', X - .42, d * .45 - .4, cz - .5, X + .42, d * .45 + .4, cz + 1.25); box('cap', X - .5, d * .45 - .48, cz + 1.25, X + .5, d * .45 + .48, cz + 1.36); ball('snowy', X, d * .45, cz + 1.38, .46, .44, .16, 6, .2)
    light(0, -1.0, h1 - .35, 34); return cz + 1.4
def chapel():
    """White walls, tall lit windows, a steep shingled spire. Front at y=0, 5 m wide."""
    W = 2.6; d = 11; h = 4.6; rise = 3.6; op = [(-.75, .75, 0, 2.6)]; wall('lime', -W, W, -1.5, h, op); [box('lime', s * W - (.3 if s > 0 else 0), .3, -1.5, s * W + (.3 if s < 0 else 0), d, h) for s in (-1, 1)]; poly('lime', (-W, 0, h), (W, 0, h), (0, 0, h + rise))
    box('logs', -.75, .15, 0, .75, .22, 2.6); [box('logs2', s * .37 - .3, .11, .15, s * .37 + .3, .15, 2.4) for s in (-1, 1)]; wreath(0, .06, 1.7, .34); lathe('stained', 0, 0, [(0, 0)], 3) if 0 else None
    for r_, m, y in ((.62, 'beam', -.06), (.52, 'stained', -.08)): put(m, [(0, y, h + .4)] + [(r_ * math.cos(a), y, h + .4 + r_ * math.sin(a)) for a in [i / 24 * 2 * PI for i in range(24)]], [(0, i + 1, (i + 1) % 24 + 1) for i in range(24)])
    for a in range(4): bar('beam', (.55 * math.cos(a * PI / 4), -.10, h + .4 + .55 * math.sin(a * PI / 4)), (-.55 * math.cos(a * PI / 4), -.10, h + .4 - .55 * math.sin(a * PI / 4)), .035, .03, (0, 1, 0))
    for s in (-1, 1):
        for i in range(4): y = 2 + i * 2.5; x = s * (W + .02); pts = [(x, y - .4, 1.3), (x, y + .4, 1.3)] + [(x, y + .4 * math.cos(a), 3.0 + .5 * math.sin(a)) for a in [k / 8 * PI for k in range(9)]]; poly('stained', *pts)
        A = [(s * (W + .5), -.4, h - .65), (s * (W + .5), d + .3, h - .65), (0, d + .3, h + rise + .1), (0, -.4, h + rise + .1)]; put('slate', A, [(0, 1, 2, 3)]); put('snowy', [(p[0], p[1] + (-.05 if p[1] < 0 else 0), p[2] + e) for e in (.03, .32) for p in A], BOX)
    t = 1.35; box('lime', -t, .3, h, t, .3 + 2 * t, h + rise + 2.6); [box('cap', -t - .1, .2, z, t + .1, .4 + 2 * t, z + .16) for z in (h + rise + .5, h + rise + 2.55)]; z = h + rise + .9; poly('stained', *[(-.42, .28, z), (.42, .28, z)] + [(.42 * math.cos(a), .28, z + .9 + .42 * math.sin(a)) for a in [k / 10 * PI for k in range(11)]]); lathe('brass', 0, .25, [(.05, z + .95), (.12, z + .9), (.16, z + .6), (.24, z + .42)], 14)
    z = h + rise + 2.7; lathe('slate', 0, .3 + t, [(2.05, z), (1.25, z + 1.2), (.03, z + 6.6)], 8); lathe('snowy', 0, .3 + t, [(2.09, z + .05), (1.32, z + 1.22), (.62, z + 4.0), (.5, z + 4.0)], 8) if 0 else None; tube('brass', [(0, .3 + t, z + 6.4), (0, .3 + t, z + 7.6)], .05, 6); box('brass', -.34, .3 + t - .04, z + 7.05, .34, .3 + t + .04, z + 7.14)
    light(0, -1.2, 2.4, 60); light(0, 1.6, h + rise + 1.4, 20)
def snowman(k=1.):
    for r, z in ((.46, .36), (.34, .98), (.23, 1.44)): ball('snowy', 0, 0, z * k, r * k, None, r * .92 * k, 12, .10)
    [ball('coal', x * k, -y * k, z * k, .022 * k, n=4) for x, y, z in ((-.08, .205, 1.51), (.08, .205, 1.51), (0, .33, 1.12), (0, .335, .98), (0, .33, .84), (-.09, .205, 1.38), (-.045, .215, 1.355), (0, .22, 1.35), (.045, .215, 1.355), (.09, .205, 1.38))]
    lathe('coal', 0, 0, [(.29 * k, 1.60 * k), (.29 * k, 1.625 * k), (.17 * k, 1.63 * k), (.18 * k, 1.90 * k), (0, 1.91 * k)], 20); lathe('ribbon', 0, 0, [(.182 * k, 1.64 * k), (.184 * k, 1.70 * k)], 20)
    tube('carrot', [(0, -.21 * k, 1.45 * k), (0, -.45 * k, 1.42 * k)], lambda t: .032 * k * (1 - t * .9), 8); tube('scarf', [(.21 * k * math.cos(a), .21 * k * math.sin(a), 1.255 * k) for a in [i / 20 * 2 * PI for i in range(21)]], .055 * k, 8); put('scarf', [(.05 * k, -.27 * k, 1.27 * k), (.17 * k, -.25 * k, 1.27 * k), (.21 * k, -.37 * k, .80 * k), (.09 * k, -.38 * k, .80 * k)], [(0, 1, 2, 3)])
    for s in (-1, 1): p = Vector((s * .30 * k, 0, 1.06 * k)); q = Vector((s * .78 * k, -.10 * k, 1.36 * k)); tube('bark', [p, (p + q) / 2 + Vector((0, 0, .04)), q], .014 * k, 5); [tube('bark', [p.lerp(q, .75), q + Vector((s * a * k, 0, b * k))], .009 * k, 4) for a, b in ((.02, .14), (.14, -.03))]
def sled():
    for s in (-1, 1): tube('p_red', [(-.62, s * .22, .16), (-.55, s * .22, .03), (.40, s * .22, .03), (.58, s * .22, .12), (.62, s * .22, .30), (.52, s * .22, .36)], .018, 6); [tube('p_red', [(x, s * .22, .03), (x, s * .2, .24)], .016, 5) for x in (-.4, .0, .36)]
    [box('plank', -.62, y - .045, .24, .5, y + .045, .27) for y in (-.21, -.105, 0, .105, .21)]; tube('rope', [(.55, -.2, .34), (.9, -.12, .05), (1.1, .1, .03), (.95, .22, .05), (.55, .2, .34)], .011, 5)
def fence(pts, h):
    """Split rails from post to post, capped with snow."""
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        a, b = h(x0, y0), h(x1, y1); lathe('bark', x0, y0, [(.075, a - .2), (.07, a + 1.0), (0, a + 1.02)], 8); ball('snowy', x0, y0, a + 1.03, .12, None, .09, 6, .2)
        for z in (.36, .74): tube('logs', [(x0, y0, a + z + U(-.03, .03)), (x1, y1, b + z + U(-.03, .03))], .048, 7); tube('snowy', [Vector((x0, y0, a + z + .05)).lerp(Vector((x1, y1, b + z + .05)), i / 8) for i in range(9)], lambda t: .042 + .012 * math.sin(t * 17 + x0), 6)
