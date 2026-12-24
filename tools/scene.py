import bpy, bmesh, math, random, json, sys
from mathutils import Vector, noise
import numpy as np
T = '/root/art/tex'; OUT = '/root/art/out'
def reset(w, h, samples, transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 5
    s.render.resolution_x, s.render.resolution_y = w, h; s.render.film_transparent = transparent
    s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    wd = bpy.data.worlds.new('w'); s.world = wd; wd.use_nodes = True
    bg = wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (1, .97, .95, 1); bg.inputs[1].default_value = .42
    return s
def mat(name, color=None, image=None, rough=.8, bump=0, scale=120, spec=.2):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec
    if color: b.inputs['Base Color'].default_value = (*[((c/255+.055)/1.055)**2.4 if c > 10 else c/255/12.92 for c in color], 1)
    if image:
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(image, check_existing=True); t.extension = 'EXTEND'
        l.new(t.outputs[0], b.inputs['Base Color'])
        if image.count('seal'): l.new(t.outputs[1], b.inputs['Alpha'])
    if bump:
        z = n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = scale; z.inputs['Detail'].default_value = 6
        q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .02
        l.new(z.outputs[0], q.inputs['Height']); l.new(q.outputs[0], b.inputs['Normal'])
        if image and 'seal' not in image and 'band' not in image:
            l.new(t.outputs[0], q.inputs['Height']); q.inputs['Distance'].default_value = .012
    return m
def add(name, verts, faces, uvs=None, m=None, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    if uvs:
        u = me.uv_layers.new()
        for lp in me.loops: u.data[lp.index].uv = uvs[lp.vertex_index]
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    if m: me.materials.append(m)
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def bread(kind, seed, R=1, thick=.045, m=None, drape=0, wedge=None, fold=0):
    """A photographed bhakri wrapped on a real, slightly buckled disc."""
    j = json.load(open(f'{T}/{kind}.json')); rng = random.Random(seed); off = Vector((seed*7.3, seed*3.1, 0))
    NR, NA = 44, 360; V, U, F = [], [], []
    mean = np.convolve(np.r_[j['r'], j['r'], j['r']], np.ones(41)/41, 'same')[360:720]
    for side in (1, -1):
        for i in range(NR+1):
            p = i/NR
            for a in range(NA):
                t = 2*math.pi*a/NA; r = R*p*min(1.03, max(.95, j['r'][a]/mean[a]))
                x, y = r*math.cos(t), r*math.sin(t)
                e = 1-max(0, (p-.93)/.07)**2*.75
                n = noise.noise(Vector((x*1.6, y*1.6, 0))+off)*.035+noise.noise(Vector((x*5, y*5, 3))+off)*.014+noise.noise(Vector((x*16, y*16, 5))+off)*.005
                V.append((x, y, n+side*thick/2*e+drape*p**3*math.sin(2*t+seed)))
                q = p*.985*j['r'][a]; U.append(((j['cx']+math.cos(t)*q)/j['w'], 1-(j['cy']-math.sin(t)*q)/j['h']))
    def id(s, i, a): return s*(NR+1)*NA+i*NA+a % NA
    for i in range(NR):
        for a in range(NA):
            F.append((id(0,i,a), id(0,i+1,a), id(0,i+1,a+1), id(0,i,a+1))); F.append((id(1,i,a), id(1,i,a+1), id(1,i+1,a+1), id(1,i+1,a)))
    for a in range(NA): F.append((id(0,NR,a), id(1,NR,a), id(1,NR,a+1), id(0,NR,a+1)))
    if wedge:
        ln = lambda y: .06+.05*noise.noise(Vector((y*3, 1, 1)))+.03*noise.noise(Vector((y*11, 4, 1)))
        keep = lambda f: (sum(V[i][0] for i in f)/len(f) > ln(sum(V[i][1] for i in f)/len(f))) == (wedge > 0)
        F = [f for f in F if keep(f)]
    if fold:
        def bend(p):
            x, y, zz = p; ax = x-.04*math.sin(y*2)
            if ax <= 0: return p
            r = fold; q = ax/r
            if q < math.pi*.93: return (math.sin(q)*(r-zz), y, r-math.cos(q)*(r-zz))
            t = math.pi*.93; d = ax-t*r; bx, bz = math.sin(t)*(r-zz), r-math.cos(t)*(r-zz)
            return (bx+math.cos(t)*d, y, bz+math.sin(t)*d*.2)
        V = [bend(p) for p in V]
    return add('bread', V, F, U, m or mat(kind, image=f'{T}/{kind}.png', rough=.95, bump=.5, spec=.08))
def pack(kind, seed=1):
    """Five bhakris held by a printed paper band with the brand seal on top."""
    root = bpy.data.objects.new('pack', None); bpy.context.collection.objects.link(root)
    m = mat(kind, image=f'{T}/{kind}.png', rough=.95, bump=.5, spec=.08); z = 0
    for i in range(6):
        b = bread(kind, seed*10+i, 1-.012*(i % 3), .05, m); b.location = (random.Random(seed+i).uniform(-.02,.02), random.Random(seed*3+i).uniform(-.02,.02), z); b.rotation_euler[2] = 0 if i == 5 else i*1.3; b.parent = root; z += .068
    top, W, X = z-.068+.062, .46, 1.02
    path = []
    for s in (-1, 1):
        pts = [(-X+.1, -.05), (-X, .0)] + [(-X, top*.5)] + [(-X+.09*(1-math.cos(q)), top-.09+.09*math.sin(q)) for q in np.linspace(0, math.pi/2, 8)]
        path += pts if s < 0 else []
    mid = [(x, top+.012*(1-x*x)) for x in np.linspace(-X+.12, X-.12, 40)]
    path = path+mid+[(-x, zz) for x, zz in reversed(path)]
    L = [0]
    for p, q in zip(path, path[1:]): L.append(L[-1]+math.dist(p, q))
    V, U, F = [], [], []; N = 14
    for (x, zz), l in zip(path, L):
        for k in range(N+1):
            v = k/N*2-1; V.append((x, v*W, zz+noise.noise(Vector((x*2, v*2, seed)))*.006)); U.append((l/L[-1], k/N))
    for i in range(len(path)-1):
        for k in range(N): a = i*(N+1)+k; F.append((a, a+1, a+N+2, a+N+1))
    b = add('band', V, F, U, mat('band'+kind, image=f'{T}/band-{kind}.png', rough=.55, bump=.05, scale=300, spec=.35)); b.parent = root
    b.modifiers.new('s', 'SOLIDIFY').thickness = .008
    S = .69
    g = 24; V = [((i/g*2-1)*S, (k/g*2-1)*S, top+.03+.004*noise.noise(Vector((i*.3, k*.3, 2)))) for i in range(g+1) for k in range(g+1)]
    U = [(i/g, k/g) for i in range(g+1) for k in range(g+1)]; F = [(i*(g+1)+k, (i+1)*(g+1)+k, (i+1)*(g+1)+k+1, i*(g+1)+k+1) for i in range(g) for k in range(g)]
    c = add('seal', V, F, U, mat('seal'+kind, image=f'{T}/seal-{kind}.png', rough=.5, spec=.4, bump=.03, scale=400)); c.parent = root
    return root
GRAIN = dict(jowar=((235,214,170),(222,190,136),.031,1.0), bajri=((142,139,108),(172,163,122),.023,1.4), nachni=((112,42,28),(142,60,38),.0165,1.0))
def heap(kind, R=1, H=.42, n=5200, seed=1, loose=260):
    """A pile of raw grain: thousands of separate seeds over a cone."""
    c1, c2, s, stretch = GRAIN[kind]; rng = random.Random(seed); root = bpy.data.objects.new('heap', None); bpy.context.collection.objects.link(root)
    protos = []
    for i in range(5):
        t = i/4; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=s); o = bpy.context.object; me = o.data
        for v in me.vertices:
            v.co.x *= stretch*(1-.25*(v.co.x/s if stretch > 1 else 0)); v.co.z *= .86; v.co *= 1+noise.noise(v.co*25+Vector((i, 0, 0)))*.12
        me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
        me.materials.append(mat(f'{kind}{i}', [int(a+(b-a)*t) for a, b in zip(c1, c2)], rough=.5, bump=.1, scale=60, spec=.3)); protos.append(me); bpy.data.objects.remove(o)
    def h(r): return H*(max(0, 1-(r/R)**1.25))
    core = add('core', [(0, 0, H-.05)]+[(R*.93*p*math.cos(a*math.tau/60), R*.93*p*math.sin(a*math.tau/60), h(R*.93*p)-.05) for p in (.25,.5,.75,1) for a in range(60)], [(0, 1+a, 1+(a+1)%60) for a in range(60)]+[(1+q*60+a, 1+(q+1)*60+a, 1+(q+1)*60+(a+1)%60, 1+q*60+(a+1)%60) for q in range(3) for a in range(60)], None, protos[0].materials[0]); core.parent = root
    for i in range(n+loose):
        r = R*math.sqrt(rng.random()) if i < n else R*(1+rng.expovariate(5)); a = rng.random()*math.tau
        o = bpy.data.objects.new('g', rng.choice(protos)); bpy.context.collection.objects.link(o); o.parent = root
        o.location = (r*math.cos(a), r*math.sin(a), h(r)+(rng.random()*s*.9 if i < n else s*.7)); o.rotation_euler = [rng.random()*6 for _ in range(3)] if stretch == 1 else (rng.uniform(-.4,.4), rng.uniform(-.4,.4), rng.random()*6); o.scale = [rng.uniform(.85, 1.12)]*3
    return root
def light(loc, energy, size, color=(1, 1, 1), target=(0, 0, 0), kind='AREA'):
    d = bpy.data.lights.new('l', kind); d.energy = energy; d.color = color
    if kind == 'AREA': d.size = size
    else: d.angle = size
    o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def camera(loc, target, lens=85, ortho=None, shift=(0, 0)):
    d = bpy.data.cameras.new('c'); d.lens = lens
    if ortho: d.type = 'ORTHO'; d.ortho_scale = ortho
    d.shift_x, d.shift_y = shift
    o = bpy.data.objects.new('c', d); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o; return o
def go(name): bpy.context.scene.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
def studio(): light((-3.2, 2.2, 4.5), 285, 2, (1, .96, .9)); light((4, -2, 3), 70, 4, (1, .93, .97))
