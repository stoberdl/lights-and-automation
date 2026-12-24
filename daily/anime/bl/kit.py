"""Building kit for the Blender scenes. Metres: x right, y away from the camera, z up.
Pieces are gathered per material into one mesh, then handed to Blender by flush()."""
import bpy, math, random
from mathutils import Vector, Matrix, noise
R = random.Random(7); U = R.uniform; PI = math.pi
class Bag:
    def __init__(s): s.v = []; s.f = []
bags = {}; stack = [Matrix()]; warp = [None]
def bag(m): return bags.setdefault(m, Bag())
def put(m, vs, fs):
    b = bag(m); o = len(b.v); M = stack[-1]; w = warp[-1]
    for p in vs:
        p = Vector(p); p = w(p) if w else p; b.v.append(M @ p)
    b.f += [tuple(i + o for i in f) for f in fs]
class at:
    """with at(x,y,z,turn): local coordinates; w = a function bending every point first (nothing old is straight)"""
    def __init__(s, x=0, y=0, z=0, rot=0, k=1, tilt=0, w=None): s.m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X') @ Matrix.Scale(k, 4); s.w = w
    def __enter__(s): stack.append(stack[-1] @ s.m); warp.append(s.w or warp[-1] if s.w else warp[-1])
    def __exit__(s, *a): stack.pop(); warp.pop()
BOX = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def box(m, x0, y0, z0, x1, y1, z1): put(m, [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], BOX)
def bar(m, p, q, w, h, up=(0, 0, 1)):
    p, q = Vector(p), Vector(q); d = (q - p).normalized(); s = d.cross(Vector(up)); s = (s if s.length > 1e-4 else d.cross(Vector((0, 1, 0)))).normalized(); t = s.cross(d); s *= w / 2; t *= h / 2
    put(m, [e + a for e in (p, q) for a in (-s - t, s - t, s + t, -s + t)], BOX)
def quad(m, *p): put(m, p, [(0, 1, 2, 3)])
def poly(m, *p): put(m, p, [tuple(range(len(p)))])
def tube(m, pts, r, n=8, cap=True):
    pts = [Vector(p) for p in pts]; vs = []; fs = []; u = None
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); u = (d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))) if u is None else u - d * u.dot(d)).normalized(); v = d.cross(u); a = r(i / (len(pts) - 1)) if callable(r) else r
        vs += [p + (u * math.cos(k / n * 2 * PI) + v * math.sin(k / n * 2 * PI)) * a for k in range(n)]
    for i in range(len(pts) - 1):
        for k in range(n): a = i * n + k; b = i * n + (k + 1) % n; fs.append((a, b, b + n, a + n))
    if cap: fs += [tuple(range(n))[::-1], tuple(range(len(vs) - n, len(vs)))]
    put(m, vs, fs)
def lathe(m, x, y, prof, n=16):
    vs = [(x + r * math.cos(k / n * 2 * PI), y + r * math.sin(k / n * 2 * PI), z) for r, z in prof for k in range(n)]
    put(m, vs, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(prof) - 1) for k in range(n)])
def ball(m, x, y, z, a, b=None, c=None, n=8, wob=0):
    b = b or a; c = c or a; vs = []
    for j in range(n + 1):
        for i in range(2 * n):
            t = j / n * PI; p = i / n * PI; q = Vector((math.sin(t) * math.cos(p), math.sin(t) * math.sin(p), math.cos(t))); k = 1 + wob * noise.noise(q * 2 + Vector((x, y, z)) * 3); vs.append((x + q.x * a * k, y + q.y * b * k, z + q.z * c * k))
    put(m, vs, [(j * 2 * n + i, (j + 1) * 2 * n + i, (j + 1) * 2 * n + (i + 1) % (2 * n), j * 2 * n + (i + 1) % (2 * n)) for j in range(n) for i in range(2 * n)])
def lerp(a, b, t): return a + (b - a) * t
def sag(a, b, s, n=16): return [(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), lerp(a[2], b[2], i / n) - s * 4 * (i / n) * (1 - i / n)) for i in range(n + 1)]
# ---------- materials ----------
MAT = {}; soft = set(); bev = {}; SNOW = [0]      # SNOW[0] = 1: a night's snow lies on everything that faces up
def hexc(h): return tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5)) + (1,)
class N:
    """short hand for shader nodes: N(mat)('ShaderNodeTexNoise', Scale=3)"""
    def __init__(s, t): s.t = t
    def __call__(s, kind, _p=None, **k):
        n = s.t.nodes.new('ShaderNode' + kind)
        for a, v in (_p or {}).items(): setattr(n, a, v)
        for a, v in k.items():
            i = n.inputs[int(a[1:])] if a[0] == '_' else n.inputs[a.replace('_', ' ')]
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, i)
            else: i.default_value = v
        return n
    def math(s, op, a, b=0.0, clamp=False): return s('Math', dict(operation=op, use_clamp=clamp), _0=a, _1=b).outputs[0]
    def mix(s, f, a, b, mode='MIX'): n = s('Mix', dict(data_type='RGBA', blend_type=mode), _0=f, _6=a, _7=b); return n.outputs[2]
    def ramp(s, f, lo, hi): return s('MapRange', dict(interpolation_type='SMOOTHSTEP'), _0=f, _1=lo, _2=hi).outputs[0]
def new(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; m.node_tree.nodes.clear(); MAT[name] = m; n = N(m.node_tree); n.out = n('OutputMaterial'); return m, n
def surf(name, col, rough=.6, wet=.6, vary=.25, grain=6, bump=.3, streak=0, pattern=None, bevel=0, smooth=False, spec=.5, moss=0, metal=0, tide=0):
    """A real-world surface: uneven colour, grime streaks, small bumps, and rain on whatever faces up."""
    m, n = new(name); tc = n('NewGeometry'); P = tc.outputs['Position']; c = hexc(col); isl = tc.outputs['Random Per Island']
    a = n('TexNoise', Vector=P, Scale=grain * .18, Detail=6.).outputs[0]; b = n('TexNoise', Vector=P, Scale=grain, Detail=8., Roughness=.65).outputs[0]
    col1 = n.mix(1.0, c, n('CombineColor', _0=n.math('ADD', 1 - vary * .9, n.math('MULTIPLY', a, vary * 1.8)), _1=n.math('ADD', 1 - vary * .85, n.math('MULTIPLY', a, vary * 1.7)), _2=n.math('ADD', 1 - vary * .7, n.math('MULTIPLY', a, vary * 1.4))).outputs[0], 'MULTIPLY')
    k = n.math('ADD', 1 - vary * .5, n.math('MULTIPLY', b, vary)); col1 = n.mix(1.0, col1, n('CombineColor', _0=k, _1=k, _2=k).outputs[0], 'MULTIPLY')
    if smooth is not True: q = n.math('ADD', .84, n.math('MULTIPLY', isl, .32)); col1 = n.mix(1.0 if bevel or pattern == 'tile' else 0., col1, n('CombineColor', _0=q, _1=q, _2=q).outputs[0], 'MULTIPLY')
    h = b
    if pattern in ('brick', 'stone'):
        s = n('SeparateXYZ', _0=P); w = n('TexNoise', Vector=P, Scale=1.6, Detail=3.); uv = n('CombineXYZ', _0=n.math('ADD', n.math('ADD', s.outputs[0], n.math('MULTIPLY', s.outputs[1], .9)), n.math('MULTIPLY', w.outputs[0], .10)), _1=n.math('ADD', s.outputs[2], n.math('MULTIPLY', w.outputs[0], .06))).outputs[0]
        W, H = (.24, .075) if pattern == 'brick' else (.62, .30); t = n('TexBrick', Vector=uv, Color1=(.75, .75, .75, 1), Color2=(1.15, 1.1, 1.05, 1), Mortar=(.55, .55, .52, 1), Scale=1., Mortar_Size=.010 if pattern == 'brick' else .022, Mortar_Smooth=.4, Brick_Width=W, Row_Height=H); col1 = n.mix(1.0, col1, t.outputs[0], 'MULTIPLY'); h = n.math('SUBTRACT', n.math('MULTIPLY', b, .5), t.outputs[1])
    if pattern == 'wood':
        s = n('Mapping', Vector=P, Scale=(9., 9., 1.2)); g = n('TexNoise', Vector=s.outputs[0], Scale=4., Detail=8., Roughness=.7, Distortion=.6).outputs[0]; col1 = n.mix(n.ramp(g, .42, .62), n.mix(1., col1, (.62, .58, .55, 1), 'MULTIPLY'), col1); h = g
    if streak:
        s = n('Mapping', Vector=P, Scale=(3.2, 3.2, .22)); g = n('TexNoise', Vector=s.outputs[0], Scale=2.2, Detail=6., Roughness=.6).outputs[0]; col1 = n.mix(n.math('MULTIPLY', n.ramp(g, .47, .68), streak), col1, n.mix(1., col1, (.46, .47, .46, 1), 'MULTIPLY'))
    up = n('SeparateXYZ', _0=tc.outputs['Normal']).outputs[2]
    if tide: zz = n('SeparateXYZ', _0=P).outputs[2]; col1 = n.mix(n.ramp(n.math('ADD', zz, n.math('MULTIPLY', a, -.5)), .30, -.12), col1, n.mix(1., col1, (.30, .36, .26, 1), 'MULTIPLY'))
    if moss: g = n('TexNoise', Vector=P, Scale=1.7, Detail=7., Roughness=.7).outputs[0]; col1 = n.mix(n.math('MULTIPLY', n.ramp(g, .52, .66), moss), col1, hexc('#5f7a3c'))
    wt = n.math('MULTIPLY', n.ramp(up, -.2, .5), n.math('MULTIPLY', n.ramp(a, .25, .6), wet)); wt = n.math('MAXIMUM', wt, n.math('MULTIPLY', n.ramp(a, .5, .7), wet * .45))
    col1 = n.mix(wt, col1, n.mix(1., col1, (.55, .56, .60, 1), 'MULTIPLY')); rg = n('Mix', dict(data_type='FLOAT'), _0=wt, _2=rough, _3=.10).outputs[0]
    if SNOW[0] and name not in ('hull', 'hull2'):
        e = n('TexNoise', Vector=P, Scale=3.2, Detail=5., Roughness=.6).outputs[0]; sn = n.ramp(n.math('ADD', up, n.math('MULTIPLY', n.math('SUBTRACT', e, .5), .55)), .42, .56)
        if pattern == 'tile': sn = n.math('MULTIPLY', sn, n.ramp(n('TexNoise', Vector=P, Scale=.9, Detail=4.).outputs[0], .30, .40))
        col1 = n.mix(sn, col1, (.80, .85, .93, 1)); rg = n('Mix', dict(data_type='FLOAT'), _0=sn, _2=rg, _3=.62).outputs[0]
    bp = n('Bump', Strength=bump, Distance=.03, Height=h).outputs[0]
    p = n('BsdfPrincipled', Base_Color=col1, Roughness=rg, Metallic=float(metal), Normal=bp); p.inputs['Specular IOR Level'].default_value = spec; n('OutputMaterial', Surface=p.outputs[0]); m.node_tree.nodes.remove(n.out)
    if smooth: soft.add(name)
    if bevel: bev[name] = bevel
    return m
def glow(name, col, k, group='warm'):
    m, n = new(name); e = n('Emission', Color=hexc(col), Strength=float(k)); n.t.links.new(e.outputs[0], n.out.inputs[0]); soft.add(name)
def room(name, col='#ffb862', k=2.2):
    """The back of a lit room seen through a window: brighter near the lamp, darker shapes of furniture."""
    m, n = new(name); g = n('NewGeometry'); P = g.outputs['Position']; a = n('TexNoise', Vector=P, Scale=1.3, Detail=1.).outputs[0]; v = n('TexVoronoi', dict(distance='CHEBYCHEV', feature='F1'), Vector=P, Scale=2.6).outputs[1]; s = n('SeparateColor', _0=v)
    c = n.mix(n.math('MULTIPLY', s.outputs[0], .55), hexc(col), hexc('#b8552a')); e = n('Emission', Color=c, Strength=n.math('MULTIPLY', n.math('ADD', .25, n.ramp(a, .30, .75)), float(k))); n.t.links.new(e.outputs[0], n.out.inputs[0])
def glassy(name, tint=(.9, .95, .97, 1), f=1.45):
    m, n = new(name); t = n('BsdfTransparent', Color=tint); g = n('BsdfGlossy', Roughness=.03, Normal=n('Bump', Strength=.06, Distance=.02, Height=n('TexNoise', Vector=n('NewGeometry').outputs['Position'], Scale=2.4, Detail=2.).outputs[0]).outputs[0]); x = n('MixShader', _0=n.math('ADD', n.math('MULTIPLY', n('Fresnel', IOR=f).outputs[0], .8), .05), _1=t.outputs[0], _2=g.outputs[0]); n.t.links.new(x.outputs[0], n.out.inputs[0])
def cloth(name, a, b=None, w=.3):
    m, n = new(name); g = n('NewGeometry'); P = g.outputs['Position']; c = hexc(a)
    if b: s = n('SeparateXYZ', _0=P).outputs[0]; c = n.mix(n.ramp(n.math('PINGPONG', s, w), w * .47, w * .53), hexc(a), hexc(b))
    d = n('BsdfDiffuse', Color=c); t = n('BsdfTranslucent', Color=c); g2 = n('BsdfGlossy', Roughness=.35, Color=(.7, .75, .8, 1)); x = n('MixShader', _0=.35, _1=d.outputs[0], _2=t.outputs[0]); y = n('MixShader', _0=.06, _1=x.outputs[0], _2=g2.outputs[0]); n.t.links.new(y.outputs[0], n.out.inputs[0]); soft.add(name)
def leaf(name, a, b, tr=.3):
    m, n = new(name); g = n('NewGeometry'); c = n.mix(g.outputs['Random Per Island'], hexc(a), hexc(b))
    if SNOW[0]: c = n.mix(n.math('MULTIPLY', n.ramp(n.math('ABSOLUTE', n('SeparateXYZ', _0=g.outputs['Normal']).outputs[2]), .55, .85), n.ramp(n('TexNoise', Vector=g.outputs['Position'], Scale=2.4, Detail=3.).outputs[0], .42, .56)), c, (.80, .85, .93, 1))
    d = n('BsdfPrincipled', Base_Color=c, Roughness=.38); t = n('BsdfTranslucent', Color=c); x = n('MixShader', _0=tr, _1=d.outputs[0], _2=t.outputs[0]); n.t.links.new(x.outputs[0], n.out.inputs[0])
def materials():
    for k, c in dict(cream='#e9dcbd', ochre='#dba85a', rose='#d08a72', sage='#93a982', blue='#7f9fb4', brickred='#b4614a', white='#e6e2d6', teal='#5f918c', mustard='#cf9a3e').items(): surf('w_' + k, c, .75, .35, .30, 7, .25, streak=.55)
    surf('timber', '#5a3a28', .55, .5, .35, 8, .45, pattern='wood', bevel=.012); surf('beam', '#6d4630', .55, .5, .3, 8, .45, pattern='wood', bevel=.012); surf('plank', '#8a5c3a', .5, .6, .3, 8, .5, pattern='wood', bevel=.008)
    for k, c in dict(red='#a83428', green='#2f5f45', navy='#2f4a66', cream='#eadfc6', brown='#6a4028', teal='#2f6f70', gold='#c8973a').items(): surf('p_' + k, c, .35, .5, .22, 9, .15, bevel=.008)
    surf('tile', '#a05238', .5, .8, .42, 5, .4, pattern='tile', bevel=0, moss=.35); surf('tile2', '#7a4a3c', .5, .8, .42, 5, .4, pattern='tile', moss=.45); surf('slate', '#56606e', .42, .9, .40, 5, .4, pattern='tile', moss=.25)
    surf('brick', '#a85c44', .75, .4, .35, 9, .6, pattern='brick', streak=.3); surf('stone', '#9a948a', .7, .7, .35, 5, .7, pattern='stone', streak=.6, moss=.45, tide=1); surf('cap', '#a8a298', .55, 1., .3, 5, .5, bevel=.03, moss=.2); surf('cobble', '#7e7a76', .5, 1., .4, 6, .6); surf('rock', '#87827a', .7, .7, .4, 4, .8, bevel=.03, moss=.4)
    surf('iron', '#23282c', .35, .6, .2, 12, .2, metal=.6, smooth=True); surf('zinc', '#76808a', .3, .7, .25, 6, .1, metal=.7, smooth=True); surf('brass', '#c89a4a', .3, .3, .2, 9, .1, metal=.9, smooth=True); surf('bark', '#4a4038', .7, .7, .4, 9, .8, smooth=True); surf('rope', '#b39a6c', .8, .3, .3, 20, .5, smooth=True); surf('clay', '#b4623e', .6, .5, .3, 8, .3, smooth=True); surf('hull', '#3a6d80', .32, .6, .3, 8, .3, pattern='wood', streak=.35); surf('hull2', '#9c3a2a', .32, .6, .3, 8, .3, pattern='wood', streak=.35); surf('bread', '#c8843c', .6, 0, .4, 14, .3, smooth=True)
    for i, c in enumerate(('#b83a2e', '#2f6b4a', '#d9a13c', '#3a5f8a', '#e8dcc4', '#7a3f5f')): surf('g%d' % i, c, .5, 0, .15, 8, .05, bevel=.004)
    for i, c in enumerate(('#d8261e', '#e9b43a', '#d8261e', '#c9d4dc')): surf('ball%d' % i, c, .12, .2, .05, 4, 0, smooth=True, metal=.35)
    leaf('needle', '#1f4a2c', '#3f7440', .15); leaf('ivy', '#2c5a2a', '#6f8f3a'); leaf('ivyred', '#8f3320', '#c8702a'); leaf('berry', '#c81e1e', '#e8443a', .05); leaf('flower', '#e8e4ee', '#d83a4a')
    cloth('awn_red', '#c23a2c', '#efe4cc'); cloth('awn_green', '#2f6b4e', '#efe4cc'); cloth('awn_gold', '#d59a34', '#f1e6cf'); cloth('curtain', '#f3dcae'); cloth('tarp', '#5d7a66'); cloth('ribbon', '#c4221c'); cloth('tarp2', '#8a5a3a')
    glow('bulb', '#ffc877', 8); glow('lampglow', '#ffb65a', 8); glow('fair', '#ffd9a0', 11); room('room', k=1.7); room('room2', '#ffc987', 2.1); room('roomdim', '#9fb0b8', .22); glassy('glass')
# ---------- Blender side ----------
COL = {}
def flush(name, link=True):
    """Turn the gathered pieces into Blender objects; returns them."""
    c = bpy.data.collections.new(name); COL[name] = c; out = []
    if link: bpy.context.scene.collection.children.link(c)
    for m, b in bags.items():
        me = bpy.data.meshes.new(name + '.' + m); me.from_pydata([tuple(p) for p in b.v], [], b.f); me.materials.append(MAT[m]); o = bpy.data.objects.new(name + '.' + m, me); c.objects.link(o); out.append(o)
        if m in soft: me.shade_smooth()
        if m in bev and bev[m] > .04: me.shade_smooth()                     # upholstery: round, not cut
        if m in bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev[m]; q.segments = 6 if bev[m] > .04 else 2; q.harden_normals = bev[m] > .04; q.limit_method = 'ANGLE'; q.angle_limit = .7
    bags.clear(); return c
def inst(c, x, y, z=0, rot=0, k=1, into=None):
    o = bpy.data.objects.new('i.' + c.name, None); o.instance_type = 'COLLECTION'; o.instance_collection = c; o.location = (x, y, z); o.rotation_euler = (0, 0, rot); o.scale = (k,) * 3 if not isinstance(k, tuple) else k; (into or bpy.context.scene.collection).objects.link(o); return o
def light(x, y, z, watts, col='#ffb15e', r=.12, group='warm', kind='POINT', size=None, rot=None):
    l = bpy.data.lights.new('l', kind); l.energy = watts * 2.0; l.color = hexc(col)[:3]
    if kind == 'POINT': l.shadow_soft_size = r
    else: l.shape = 'RECTANGLE'; l.size, l.size_y = size
    o = bpy.data.objects.new('l', l); p = stack[-1] @ Vector((x, y, z)); o.location = p; o.lightgroup = group
    if rot: o.rotation_euler = rot
    bpy.context.scene.collection.objects.link(o); return o
