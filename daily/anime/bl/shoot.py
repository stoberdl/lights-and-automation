"""blender -b -P shoot.py -- <scene> <look> <outdir> [--spp 64] [--scale 100] [--save x.blend] [--crop x0 y0 x1 y1]
Renders the place once and its mirror image in the water once, each with depth and the lamps apart from the daylight."""
import bpy, sys, os, time, math, argparse; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]; sys.path.insert(1, sys.path[0] + '/scenes')
a = argparse.ArgumentParser(); a.add_argument('scene'); a.add_argument('look'); a.add_argument('out'); a.add_argument('--spp', type=int, default=64); a.add_argument('--scale', type=int, default=100); a.add_argument('--only', default=''); a.add_argument('--crop', type=float, nargs=4); a = a.parse_args(sys.argv[sys.argv.index('--') + 1:])
bpy.ops.wm.read_factory_settings(use_empty=True); import kit, importlib; from kit import *
t = time.time(); S = importlib.import_module(a.scene); sc = bpy.context.scene; kit.SNOW[0] = int(a.look.endswith('-snow') or getattr(S, 'SNOWY', False)) and not getattr(S, 'INDOOR', False); kit.materials(); S.build(); print('built', round(time.time() - t), 's', sum(len(m.polygons) for m in bpy.data.meshes), 'faces', flush=True)
LOOK = dict(day=dict(top='#8ea6b8', mid='#b4c0c6', low='#c9c9c0', k=1.05, sun=3.4, sunc='#f4f1ea', ang=(.80, .1, -.7), warm=1.),
    dusk=dict(top='#5b70a4', mid='#8c8cb4', low='#f2b184', k=.46, sun=1.5, sunc='#ffc49a', ang=(1.15, .1, -1.0), warm=.55), night=dict(top='#1c2c4c', mid='#2a3d5e', low='#46587a', k=.17, sun=.42, sunc='#9fb8ea', ang=(.75, .2, .55), warm=.34))[a.look.split('-')[0]]
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes.clear(); n = kit.N(w.node_tree); z = n('SeparateXYZ', _0=n('TexCoord').outputs['Generated']).outputs[2]; c = n.mix(n.ramp(z, .0, .35), hexc(LOOK['low']), n.mix(n.ramp(z, .25, 1.), hexc(LOOK['mid']), hexc(LOOK['top']))); n('OutputWorld', Surface=n('Background', Color=c, Strength=LOOK['k']).outputs[0]); w.lightgroup = 'sky'
for q in bpy.data.lights: q.energy *= LOOK['warm']
for k in ('bulb', 'lampglow', 'fair', 'room', 'room2'):
    for nd in MAT[k].node_tree.nodes:
        if nd.type == 'EMISSION':
            i = nd.inputs['Strength']
            if i.is_linked: q = i.links[0].from_node; q.inputs[1].default_value *= LOOK['warm'] ** .8
            else: i.default_value *= LOOK['warm'] ** .8
nd = [x for x in MAT['roomdim'].node_tree.nodes if x.type == 'EMISSION'][0].inputs['Strength'].links[0].from_node; nd.inputs[1].default_value *= LOOK['k']
l = bpy.data.lights.new('sun', 'SUN'); l.energy = LOOK['sun']; l.angle = .5; l.color = hexc(LOOK['sunc'])[:3]; o = bpy.data.objects.new('sun', l); o.rotation_euler = LOOK['ang']; o.lightgroup = 'sky'; sc.collection.objects.link(o)
v = sc.view_layers[0]; [v.lightgroups.add(name=g) for g in ('warm', 'sky')]; v.use_pass_z = True
for ob in bpy.data.objects:
    if ob.name.split('.')[-1] in ('bulb', 'lampglow', 'fair', 'room', 'room2') or any(k in ob.name for k in ('.bulb', '.lampglow', '.fair', '.room')) and 'dim' not in ob.name: ob.lightgroup = 'warm'
    elif ob.type == 'MESH' : ob.lightgroup = 'sky'
C = S.CAM; cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.sensor_width = 36; cam.lens = 36 * C['f'] / 2560; cam.shift_y = -(360 - C['hor']) / 2560; cam.clip_end = 1000; co.rotation_euler = (math.pi / 2, 0, 0)
r = sc.render; r.engine = 'CYCLES'; r.resolution_x = 2560; r.resolution_y = 720; r.resolution_percentage = a.scale; r.film_transparent = True; r.use_persistent_data = False
if a.crop: r.use_border = True; r.use_crop_to_border = True; r.border_min_x, r.border_max_x = a.crop[0] / 2560, a.crop[2] / 2560; r.border_min_y, r.border_max_y = 1 - a.crop[3] / 720, 1 - a.crop[1] / 720
p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'CUDA'; p.get_devices(); [setattr(d, 'use', d.type == 'CUDA') for d in p.devices]
y = sc.cycles; y.device = 'GPU'; y.samples = a.spp; y.use_adaptive_sampling = True; y.adaptive_threshold = .02; y.use_denoising = True; y.denoiser = 'OPENIMAGEDENOISE'; y.max_bounces = 8; y.transparent_max_bounces = 12; y.sample_clamp_indirect = 6; y.caustics_reflective = y.caustics_refractive = False; y.use_light_tree = True
r.image_settings.media_type = 'MULTI_LAYER_IMAGE' if hasattr(r.image_settings, 'media_type') else None; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'ZIP'; os.makedirs(a.out, exist_ok=True)
import json; json.dump(dict(cam=C, water=bool(S.WATER), **(S.live() if hasattr(S, 'live') else {})), open(f'{a.out}/{a.scene}.json', 'w')); swing = bpy.data.collections.get('swing')
for part, z in (('main', C['z']), ('back', C['z']), ('refl', -C['z'])):
    if swing: swing.hide_render = part == 'back'
    if a.only and part != a.only or part == 'refl' and not S.WATER: continue
    co.location = (0, 0, z); cam.shift_y = -(360 - C['hor']) / 2560 * (1 if part != 'refl' else -1); t = time.time()
    if part == 'refl': cam.shift_y = (C['hor'] - 360) / 2560 * -1; y.samples = max(24, a.spp // 2)
    if a.scale > 100 and not a.crop:                              # large pictures in four strips (a bit of overlap, cut off by unpack.py): a quarter of the memory
        r.use_border = r.use_crop_to_border = True; r.border_min_y, r.border_max_y = 0, 1
        for i in range(4): r.border_min_x, r.border_max_x = max(0, i * 640 - 16) / 2560, min(2560, i * 640 + 656) / 2560; r.filepath = f'{a.out}/{a.scene}-{a.look}-{part}.{i}.exr'; bpy.ops.render.render(write_still=True)
    else: r.filepath = f'{a.out}/{a.scene}-{a.look}-{part}.exr'; bpy.ops.render.render(write_still=True)
    print(part, 'rendered', round(time.time() - t), 's', flush=True)
import resource; print('peak memory', resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, 'MB', flush=True)
