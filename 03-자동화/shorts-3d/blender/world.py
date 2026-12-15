"""블렌더(bpy)로 '지구가 1초 멈추면' 장면을 만든다.
사용: python world.py <장면번호> <길이초> <출력폴더> [still]
렌더는 Cycles CPU. 그림은 1080x1080 정사각형(화면 가운데 그림 칸)."""
import bpy, math, random, sys
from mathutils import Vector, Euler

FPS = 24
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
SC = int(argv[0]); DUR = float(argv[1]); OUT = argv[2]; STILL = len(argv) > 3 and argv[3] == "still"
NF = max(1, round(DUR * FPS))
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = 14; S.cycles.use_denoising = True
S.cycles.max_bounces = 4; S.cycles.diffuse_bounces = 2; S.cycles.glossy_bounces = 2; S.cycles.transmission_bounces = 2
S.render.resolution_x = S.render.resolution_y = 1080; S.render.fps = FPS
S.frame_start = 1; S.frame_end = NF
S.view_settings.view_transform = "Standard"
S.render.image_settings.file_format = "JPEG"; S.render.image_settings.quality = 92
S.render.use_motion_blur = True; S.render.motion_blur_shutter = 0.35

# ------------------------------------------------------------------ 재료
_mats = {}
def mat(name, col, rough=0.55, emit=0.0, metal=0.0, alpha=1.0):
    k = (name, col, rough, emit)
    if k in _mats: return _mats[k]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    c = tuple(int(col[i:i+2], 16) / 255 for i in (1, 3, 5))
    c = tuple((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
    b.inputs["Base Color"].default_value = (*c, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*c, 1); b.inputs["Emission Strength"].default_value = emit
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    _mats[k] = m; return m

def put(o, m=None, parent=None, smooth=True):
    if m: o.data.materials.append(m)
    if smooth and o.type == "MESH":
        for p in o.data.polygons: p.use_smooth = True
    if parent: o.parent = parent
    return o

def sphere(r, loc=(0, 0, 0), scale=(1, 1, 1), m=None, parent=None, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    o = bpy.context.object; o.scale = scale; return put(o, m, parent)

def cube(size, loc=(0, 0, 0), m=None, parent=None, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.scale = size
    if bevel:
        md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = 3
    return put(o, m, parent, smooth=bool(bevel))

def cyl(r, h, loc=(0, 0, 0), m=None, parent=None, rot=(0, 0, 0), verts=32, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    return put(bpy.context.object, m, parent)

def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); S.collection.objects.link(o); o.location = loc
    if parent: o.parent = parent
    return o

# ------------------------------------------------------------------ 밤티 고양이
ORANGE, CREAM, PINK, INK = "#E9964A", "#FFE9C9", "#FF8FAB", "#1B1B1F"
def make_cat(name="cat"):
    root = empty(name)
    body = empty(name + "_body", (0, 0, 0), root)
    mo, mc, mi = mat("orange", ORANGE, .6), mat("cream", CREAM, .6), mat("ink", INK, .3)
    sphere(.55, (0, 0, .62), (1, .9, 1.05), mo, body)
    sphere(.42, (0, -.2, .58), (.95, .6, 1.0), mc, body)              # 배
    head = empty(name + "_head", (0, 0, 1.38), body)
    sphere(.6, (0, 0, 0), (1.12, .98, .92), mo, head)
    for s in (-1, 1):
        e = cyl(.2, .36, (s * .36, .05, .5), mo, head, rot=(0, s * .35, 0), verts=24, r2=.02)
        cyl(.12, .24, (s * .35, -.03, .47), mat("pinkin", PINK, .6), head, rot=(0, s * .35, 0), verts=24, r2=.01)
        sphere(.075, (s * .24, -.52, .07), (1, .6, 1.25), mi, head)      # 콩알 눈
        sphere(.022, (s * .24 + .025, -.57, .11), (1, 1, 1), mat("hi", "#FFFFFF", .2, emit=2), head, seg=12)
        sphere(.07, (s * .38, -.47, -.12), (1, .5, .7), mat("blush", "#FFB3C1", .7), head, seg=16)
    sphere(.2, (0, -.48, -.17), (1.2, .7, .75), mc, head)                 # 주둥이
    sphere(.045, (0, -.62, -.08), (1.3, 1, .8), mat("nose", PINK, .4), head, seg=16)
    flat = cube((.16, .03, .025), (0, -.62, -.21), mi, head, bevel=.012); flat.name = name + "_flat"
    bpy.ops.mesh.primitive_torus_add(major_radius=.055, minor_radius=.02, location=(0, -.62, -.23), rotation=(math.pi / 2, 0, 0))
    om = put(bpy.context.object, mi, head); om.name = name + "_O"; om.scale = (1, 1.25, 1)
    arms = []
    for s in (-1, 1):
        sh = empty(f"{name}_arm{s}", (s * .48, -.05, .95), body)
        a = sphere(.13, (0, 0, -.25), (1, 1, 2.1), mo, sh)
        sphere(.13, (0, -.02, -.52), (1, 1, 1), mc, sh)
        arms.append(sh)
        lg = empty(f"{name}_leg{s}", (s * .25, 0, .25), body)
        sphere(.16, (0, -.05, -.1), (1, 1.4, .8), mc, lg)
    # 꼬리
    cu = bpy.data.curves.new(name + "_tail", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .07; cu.bevel_resolution = 4
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(2)
    for p, c in zip(sp.bezier_points, [(0, .45, .4), (0, .85, .7), (.15, .8, 1.2)]):
        p.co = c; p.handle_left_type = p.handle_right_type = "AUTO"
    t = bpy.data.objects.new(name + "_tail", cu); S.collection.objects.link(t); t.parent = body; t.data.materials.append(mo)
    root["parts"] = 1
    return dict(root=root, body=body, head=head, arms=arms, flat=bpy.data.objects[name + "_flat"], O=bpy.data.objects[name + "_O"])

def face(cat, shock, f):
    for o, v in ((cat["O"], shock), (cat["flat"], not shock)):
        o.hide_render = not v; o.keyframe_insert("hide_render", frame=f)

# ------------------------------------------------------------------ 소품
def house(x, y, col, roof="#C8553D", s=1.0):
    g = empty("house", (x, y, 0))
    cube((2.4 * s, 2.2 * s, 2 * s), (0, 0, s), mat("h" + col, col, .7), g, bevel=.06)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=2.1 * s, depth=1.3 * s, location=(0, 0, 2.6 * s), rotation=(0, 0, math.pi / 4))
    put(bpy.context.object, mat("roof" + roof, roof, .6), g, smooth=False)
    cube((.5 * s, .05, .9 * s), (0, -1.11 * s, .45 * s), mat("door", "#7A4E2D", .6), g)
    for sx in (-.7, .7):
        cube((.5 * s, .05, .5 * s), (sx * s, -1.11 * s, 1.3 * s), mat("win", "#BDE7FF", .1, emit=.3), g)
    return g

def tree(x, y, s=1.0):
    g = empty("tree", (x, y, 0))
    cyl(.15 * s, 1.2 * s, (0, 0, .6 * s), mat("trunk", "#7A4E2D", .8), g)
    for dx, dz, r in ((0, 1.7, .8), (.35, 1.4, .55), (-.35, 1.45, .55)):
        sphere(r * s, (dx * s, 0, dz * s), (1, 1, 1), mat("leaf", "#3FA36B", .7), g, seg=20)
    return g

def car(x, y, col="#FFC233"):
    g = empty("car", (x, y, 0))
    cube((2, 1, .6), (0, 0, .55), mat("car" + col, col, .35), g, bevel=.12)
    cube((1.1, .9, .5), (-.1, 0, 1.05), mat("carw", "#CFEFFF", .1), g, bevel=.1)
    for a in (-.6, .6):
        for b in (-.5, .5):
            cyl(.22, .2, (a, b, .25), mat("tire", "#222226", .8), g, rot=(math.pi / 2, 0, 0))
    return g

def cloud(x, y, z, s=1.0):
    g = empty("cloud", (x, y, z))
    for i in range(6):
        sphere(random.uniform(.8, 1.4) * s, (random.uniform(-1.6, 1.6) * s, random.uniform(-.4, .4) * s, random.uniform(-.3, .5) * s),
               (1, 1, .8), mat("cloud", "#FFFFFF", .9, emit=.15), g, seg=16)
    return g

def streaks(parent, n=40, spread=(8, 8), length=4, vertical=False):
    g = empty("streaks", (0, 0, 0), parent); ls = []
    for i in range(n):
        o = cyl(.025, length, (0, 0, 0), mat("streak", "#FFFFFF", .5, emit=3), g, rot=(0, math.pi / 2, 0), verts=6)
        o["y"] = random.uniform(-spread[0], spread[0]); o["z"] = random.uniform(-spread[1], spread[1]); o["o"] = random.uniform(0, 40)
        ls.append(o)
    return ls

def world(top, bottom, strength=1.0):
    """카메라에 보이는 하늘은 top 색, 조명은 bottom 색(밝은 빛)."""
    w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes["Background"]; out = nt.nodes["World Output"]
    def lin(h): return tuple(((int(h[i:i+2], 16) / 255) / 12.92) if int(h[i:i+2], 16) / 255 <= .04045 else (((int(h[i:i+2], 16) / 255) + .055) / 1.055) ** 2.4 for i in (1, 3, 5)) + (1,)
    bg.inputs[0].default_value = lin(bottom); bg.inputs[1].default_value = strength * .8
    b2 = nt.nodes.new("ShaderNodeBackground"); b2.inputs[0].default_value = lin(top); b2.inputs[1].default_value = 1.0
    lp = nt.nodes.new("ShaderNodeLightPath"); mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], mx.inputs[0]); nt.links.new(bg.outputs[0], mx.inputs[1]); nt.links.new(b2.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs[0])

def sun(energy=3.5, rot=(math.radians(50), math.radians(10), math.radians(-30))):
    bpy.ops.object.light_add(type="SUN", rotation=rot); l = bpy.context.object; l.data.energy = energy; l.data.angle = math.radians(8)
    return l

def camera(lens=35):
    bpy.ops.object.camera_add(); c = bpy.context.object; S.camera = c; c.data.lens = lens; return c

def look(cam, pos, target, f, roll=0):
    cam.location = pos
    d = Vector(target) - Vector(pos); q = d.to_track_quat("-Z", "Y"); e = q.to_euler()
    if roll: e.rotate_axis("Z", roll)
    cam.rotation_euler = e
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)

def key(o, f, loc=None, rot=None, scale=None):
    if loc is not None: o.location = loc; o.keyframe_insert("location", frame=f)
    if rot is not None: o.rotation_euler = rot; o.keyframe_insert("rotation_euler", frame=f)
    if scale is not None: o.scale = scale if hasattr(scale, "__len__") else (scale,) * 3; o.keyframe_insert("scale", frame=f)

def linear_all():
    for o in bpy.data.objects:
        ad = o.animation_data
        if ad and ad.action:
            try:
                for fc in ad.action.fcurves:
                    for k in fc.keyframe_points: k.interpolation = "LINEAR"
            except AttributeError:
                for layer in ad.action.layers:
                    for strip in layer.strips:
                        for cb in strip.channelbags:
                            for fc in cb.fcurves:
                                for k in fc.keyframe_points: k.interpolation = "LINEAR"

def pose_arms(cat, f, up=0.0, l=None, r=None):
    for s, a in zip((-1, 1), cat["arms"]):
        ang = (l if s < 0 else r)
        if ang is None: ang = up * 2.6
        a.rotation_euler = (0, s * -ang * -1 if False else -s * -ang, 0) if False else (0, s * ang, 0)
        a.keyframe_insert("rotation_euler", frame=f)

def town(ground=True):
    world("#6EC3F5", "#FFFFFF", 1.0); sun()
    if ground:
        bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0)); put(bpy.context.object, mat("grass", "#79C77E", .9), smooth=False)
        cube((400, 3, .04), (0, 4.5, .02), mat("road", "#5C5F6B", .8))
    hs = [house(-9, 9, "#FFD6A5"), house(-3, 10, "#CAFFBF", "#3D6FC8"), house(4, 9.5, "#BDB2FF"), house(11, 10, "#FFADAD", "#8F5BC8"),
          tree(-6, 7), tree(1, 7.5, 1.2), tree(8, 7), car(-4, 4.5), car(6, 4.6, "#4CC9F0")]
    for i in range(8): cloud(random.uniform(-40, 40), random.uniform(30, 60), random.uniform(10, 18), random.uniform(1, 2))
    return hs

def bench(x, y):
    g = empty("bench", (x, y, 0)); w = mat("wood", "#C47A3D", .7)
    cube((2.2, .5, .1), (0, 0, .5), w, g, bevel=.03); cube((2.2, .08, .5), (0, .25, .85), w, g, bevel=.03)
    for a in (-.9, .9): cube((.08, .4, .5), (a, 0, .25), mat("iron", "#33333A", .4, metal=.6), g)
    return g

def cup(parent=None, loc=(0, 0, 0)):
    g = empty("cup", loc, parent)
    cyl(.12, .26, (0, 0, 0), mat("cupw", "#FFFFFF", .3), g, verts=24, r2=.1)
    cyl(.105, .02, (0, 0, .12), mat("coffee", "#5A3A22", .2), g, verts=24)
    return g

# ------------------------------------------------------------------ 장면
def ease(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)
cam = camera()

if SC == 1:   # 벤치에서 커피 마시다가 마지막 순간 '쿵'
    hs = town(); bench(0, 0); c = make_cat(); c["root"].location = (0, -.05, .55); c["root"].scale = (.9,) * 3
    cp = cup(c["arms"][1], (0, -.15, -.55))
    stop = NF - int(.35 * FPS)
    for f in range(1, NF + 1, 2):
        t = f / FPS; k = max(0, f - stop) / FPS
        sip = (math.sin(t * 2.2) * .5 + .5) * (f < stop)
        pose_arms(c, f, l=.35, r=1.0 + sip * 1.1)
        c["head"].rotation_euler = (-.15 * sip, 0, 0); c["head"].keyframe_insert("rotation_euler", frame=f)
        face(c, f >= stop, f)
        shake = (math.sin(f * 7) * .25 * (1 - k * 2)) if f >= stop else 0
        look(cam, (3.2 - t * .05 + shake, -5.2, 2.0 + shake * .5), (0, 0, 1.4), f)
    for o in hs: pass
    key(c["root"], stop, loc=(0, -.05, .55), rot=(0, 0, 0)); key(c["root"], NF, loc=(1.2, -.05, 1.1), rot=(0, -.5, 0))

elif SC in (2, 7):  # 날아가는 고양이 (2: 하늘 높이 / 7: 땅은 멈추고 모두 미끄러짐)
    hs = town(); c = make_cat(); cp = cup()
    ls = streaks(None, 50, (6, 5), 5)
    for f in range(1, NF + 1):
        t = f / FPS; x = t * 22
        if SC == 2:
            z = 1 + t * 4 + math.sin(t * 3) * .4
            key(c["root"], f, loc=(x, 0, z), rot=(math.sin(t * 7) * .25, -.9 + math.sin(t * 5) * .2, -.5 + math.sin(t * 3) * .3))
            key(cp, f, loc=(x + 1.4 + math.sin(t * 2) * .5, -.8, z + 1.2), rot=(t * 5, t * 3, 0))
            look(cam, (x + 2.2, -4.2, z + 1.0), (x, 0, z + .9), f, roll=math.sin(t * 9) * .06)
        else:
            z = .8 + t * 1.2
            key(c["root"], f, loc=(x, 0, z), rot=(0, -.4, t * 3))
            look(cam, (x - 3, -9, 2.6), (x + 2, 3, 2.2), f)
        for o in ls:
            o.location = (x + ((o["o"] - t * 60) % 40) - 14, 4.5 + o["y"] * .45, (z if SC == 2 else 3) + o["z"] * .6)
            o.keyframe_insert("location", frame=f)
        face(c, True, f); pose_arms(c, f, l=2.6 + math.sin(t * 20) * .3, r=2.6 + math.cos(t * 20) * .3)
    if SC == 7:
        for i, h in enumerate(hs):
            p = h.location.copy()
            for f in range(1, NF + 1, 2):
                t = f / FPS; key(h, f, loc=(p.x + t * 20, p.y, p.z + t * t * 1.2 + (i % 3) * t * .4), rot=(t * .3 * (i % 2), 0, -t * .4 * ((i % 3) - 1)))
    linear_all()

elif SC in (3, 4):  # 우주에서 본 지구
    world("#05061A", "#0B0D2A", 1.0); sun(4, (math.radians(30), math.radians(-40), math.radians(20)))
    for i in range(260):
        v = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))).normalized() * random.uniform(80, 120)
        sphere(random.uniform(.08, .22), tuple(v), (1, 1, 1), mat("star", "#FFFFFF", .5, emit=8), seg=6)
    g = empty("globe")
    sea = sphere(5, (0, 0, 0), (1, 1, 1), None, g, seg=64)
    m = bpy.data.materials.new("earth"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.6; nz.inputs["Detail"].default_value = 6
    rp = nt.nodes.new("ShaderNodeValToRGB"); rp.color_ramp.interpolation = "CONSTANT"
    rp.color_ramp.elements[0].color = (.03, .22, .75, 1); rp.color_ramp.elements[1].position = .55; rp.color_ramp.elements[1].color = (.18, .62, .25, 1)
    nt.links.new(nz.outputs["Fac"], rp.inputs[0]); nt.links.new(rp.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .5
    sea.data.materials.append(m)
    bpy.ops.mesh.primitive_torus_add(major_radius=5.06, minor_radius=.05); eq = put(bpy.context.object, mat("eq", "#FFD166", .3, emit=4), g)
    sphere(5.35, (0, 0, 0), (1, 1, 1), mat("atmo", "#8FD3FF", .1, emit=.6, alpha=.12), g, seg=48)
    c = make_cat(); c["root"].scale = (.55,) * 3
    for f in range(1, NF + 1, 2):
        t = f / FPS
        g.rotation_euler = (math.radians(23), 0, t * 1.2); g.keyframe_insert("rotation_euler", frame=f)
        face(c, True, f); pose_arms(c, f, l=2.5, r=2.5 + math.sin(t * 18) * .3)
        if SC == 3:
            c["root"].location = (0, 0, 5.0); c["root"].rotation_euler = (0, math.sin(t * 9) * .15, 0)
            c["root"].keyframe_insert("location", frame=f); c["root"].keyframe_insert("rotation_euler", frame=f)
            look(cam, (0, -9 + t * .4, 7.5 - t * .2), (0, 0, 4.4), f)
        else:
            c["root"].hide_render = True
            look(cam, (0, -16 + t * .6, 2.5), (0, 0, 0), f)
    if SC == 4:
        for o in bpy.data.objects:
            if o.name.startswith("cat"): o.hide_render = True
    # 회전 화살표
    bpy.ops.mesh.primitive_torus_add(major_radius=6.4, minor_radius=.1, location=(0, 0, 0))
    ar = put(bpy.context.object, mat("arrow", "#FF9F1C", .4, emit=1.5))
    ar.rotation_euler = (math.radians(23), 0, 0)
    linear_all()

elif SC == 5:  # 여객기를 추월하는 고양이
    world("#5FB4EE", "#FFFFFF", 1.0); sun()
    for i in range(16): cloud(random.uniform(-30, 120), random.uniform(15, 60), random.uniform(-14, 4), random.uniform(1.5, 3))
    pl = empty("plane"); w = mat("plw", "#F4F6F8", .35)
    cyl(.9, 9, (0, 0, 0), w, pl, rot=(0, math.pi / 2, 0)); sphere(.9, (4.5, 0, 0), (1.4, 1, 1), w, pl)
    sphere(.9, (-4.5, 0, .1), (1.6, .8, .8), w, pl)
    cyl(.92, 8.6, (0, 0, -.35), mat("belly", "#1D4E89", .35), pl, rot=(0, math.pi / 2, 0)); cube((2.2, 11, .15), (-.3, 0, -.2), mat("wing", "#AEB6C2", .4), pl, bevel=.05); cube((1.2, 4, .12), (-4.6, 0, .3), w, pl, bevel=.04)
    cube((1.3, .15, 2), (-4.8, 0, 1.2), mat("tail", "#E63946", .4), pl, bevel=.05)
    for s in (-2.8, 2.8): cyl(.38, 1.4, (.2, s, -.7), mat("eng", "#AEB6C2", .3, metal=.5), pl, rot=(0, math.pi / 2, 0))
    for i in range(8): sphere(.13, (3.2 - i * .9, -.86, .25), (1, .3, 1), mat("pw", "#2B3A55", .2), pl, seg=12)
    c = make_cat(); ls = streaks(None, 40, (6, 6), 5)
    for f in range(1, NF + 1):
        t = f / FPS; px = t * 9; cx = px - 11 + 17 * (t / DUR)
        key(pl, f, loc=(px, 4, 0), rot=(0, 0, 0))
        key(c["root"], f, loc=(cx, 0, .5 + math.sin(t * 4) * .3), rot=(.2, -.5, t * 6))
        face(c, True, f); pose_arms(c, f, l=2.6, r=2.6 + math.sin(t * 20) * .3)
        mid = px
        look(cam, (px + 1, -11, 1.2), (px + 1, 2, .6), f)
        for o in ls:
            o.location = (mid + ((o["o"] - t * 50) % 40) - 18, o["y"], o["z"]); o.keyframe_insert("location", frame=f)
    linear_all()

elif SC == 6:  # 버스 급정거
    world("#6EC3F5", "#FFFFFF", 1.0); sun()
    bus = empty("bus"); yel = mat("bus", "#FFB703", .4)
    cube((14, 3.2, .2), (0, 0, 0), mat("floor", "#8D99AE", .8), bus)
    cube((14, .2, 1.2), (0, 1.5, .7), yel, bus); cube((14, .2, .4), (0, 1.5, 3.0), yel, bus)
    cube((14, 3.2, .2), (0, 0, 3.3), mat("ceil", "#EDF2F4", .8), bus)
    cube((.2, 3.2, 3.3), (7, 0, 1.6), yel, bus)
    for x in range(-6, 7, 3):
        cyl(.06, 3.2, (x, -.6, 1.65), mat("pole", "#C0C0C8", .2, metal=.9), bus)
        cube((1.1, .9, .7), (x + 1.2, 1.0, .55), mat("seat", "#3A86FF", .6), bus, bevel=.08)
    # 창밖 풍경 (지나가는 나무)
    out = empty("out")
    for i in range(30): tree(i * 4 - 60, 9, 1.4).parent = out
    bpy.ops.mesh.primitive_plane_add(size=300, location=(0, 0, -.1)); put(bpy.context.object, mat("grass", "#79C77E", .9), smooth=False)
    c = make_cat(); stop = int(NF * .35)
    for f in range(1, NF + 1):
        t = f / FPS; ts = stop / FPS
        v = 1 if f < stop else max(0, 1 - (t - ts) * 6)
        out.location.x = (out.location.x if f > 1 else 0) - v * 1.2; out.keyframe_insert("location", frame=f)
        if f < stop:
            key(c["root"], f, loc=(-1.5, -1.0, .1), rot=(0, 0, 0)); pose_arms(c, f, l=.3, r=2.2); face(c, False, f)
        else:
            k = ease((t - ts) / .9)
            key(c["root"], f, loc=(-1.5 + k * 3.9, -1.0, .1 + math.sin(min(1, k) * math.pi) * .4), rot=(0, k * .9, 0))
            pose_arms(c, f, l=2.5, r=2.5); face(c, True, f)
        sh = (math.sin(f * 5) * .12 * max(0, 1 - (t - ts) * 3)) if f >= stop else 0
        look(cam, (1.2 + sh, -6.5, 1.8), (1.2, 0, 1.1), f)

elif SC == 8:  # 거대한 파도
    hs = town(); c = make_cat(); c["root"].location = (2, 2, 0)
    wv = empty("wave")
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=6, depth=60, rotation=(math.pi / 2, 0, 0), location=(0, 0, 0))
    o = put(bpy.context.object, mat("water", "#2F80ED", .08), wv); o.scale = (1.2, 2.4, 1)
    md = o.modifiers.new("d", "DISPLACE"); tx = bpy.data.textures.new("n", "CLOUDS"); tx.noise_scale = 1.5; md.texture = tx; md.strength = .6
    for i in range(40): sphere(random.uniform(.4, .9), (random.uniform(-2, 3), random.uniform(-30, 30), random.uniform(13, 14.5)), (1, 1, 1), mat("foam", "#FFFFFF", .6), wv, seg=12)
    for f in range(1, NF + 1, 2):
        t = f / FPS; k = ease(t / (DUR * .8))
        key(wv, f, loc=(-40 + k * 37, 8, -2))
        face(c, True, f); pose_arms(c, f, l=2.6, r=2.6)
        key(c["root"], f, loc=(2, 2, abs(math.sin(t * 9)) * .4), rot=(0, 0, .46))
        look(cam, (7, -8, 1.2), (-4, 5, 6), f)

elif SC == 9:  # 머리부터 땅에 박혔다가 쏙 빠져서 엄지척
    world("#6EC3F5", "#FFFFFF", 1.0); sun()
    bpy.ops.mesh.primitive_plane_add(size=300); put(bpy.context.object, mat("grass", "#79C77E", .9), smooth=False)
    for i in range(10): tree(random.uniform(-20, 20), random.uniform(10, 30), random.uniform(.8, 1.4))
    for i in range(6): cloud(random.uniform(-30, 30), random.uniform(30, 50), random.uniform(10, 16), 1.5)
    c = make_cat(); pop = int(NF * .45)
    stars = [sphere(.12, (0, 0, 0), (1, 1, 1), mat("ystar", "#FFD60A", .3, emit=3), seg=10) for _ in range(3)]
    for f in range(1, NF + 1):
        t = f / FPS; tp = pop / FPS
        if f < pop:   # 거꾸로 박혀 다리 버둥
            key(c["root"], f, loc=(0, 0, 2.1), rot=(math.pi, 0, math.sin(t * 14) * .15)); face(c, True, f)
            pose_arms(c, f, l=1.2 + math.sin(t * 20) * .5, r=1.2 + math.cos(t * 20) * .5)
            for s in stars: s.hide_render = True; s.keyframe_insert("hide_render", frame=f)
        else:
            k = ease((t - tp) / .5)
            key(c["root"], f, loc=(0, 0, 2.1 * (1 - k) + math.sin(min(1, k) * math.pi) * 1.2), rot=(math.pi * (1 - k), 0, 0))
            face(c, False, f)
            pose_arms(c, f, l=.4, r=(2.9 if t - tp > .7 else .4))
            for i, s in enumerate(stars):
                a = t * 5 + i * 2.1; s.hide_render = False; s.keyframe_insert("hide_render", frame=f)
                s.location = (math.cos(a) * .7, math.sin(a) * .7, 2.2); s.keyframe_insert("location", frame=f)
        look(cam, (2.2, -5.5, 2.0 if f < pop else 1.8), (0, 0, 1.2 if f < pop else 1.3), f)

if STILL:
    S.frame_set(max(1, int(NF * .6))); S.render.filepath = f"{OUT}/still_{SC}.jpg"; bpy.ops.render.render(write_still=True)
else:
    S.render.filepath = f"{OUT}/s{SC}_"; bpy.ops.render.render(animation=True)
