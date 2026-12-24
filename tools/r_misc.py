import sys; sys.path.insert(0, '/root/art'); from scene import *
q = float(sys.argv[2]); spp = int(sys.argv[3])
def dough(i, n=7):
    """Dough patted from a ball (i=0) to a flat round (i=n-1), keeping its volume."""
    t = i/(n-1); R = .40+.60*t**.85; H = .40*(.40/R)**2*1.05+.012; V, F = [], []; NA, NR = 240, 60
    for a_ in range(NR+1):
        ph = math.pi*a_/NR
        for b in range(NA):
            th = b/NA*math.tau; p = 2.0+3.0*t
            sx, cz = abs(math.sin(ph))**(2/p if t else 1), abs(math.cos(ph))**(2/p if t else 1)*(1 if math.cos(ph) >= 0 else -1)
            crack = t*(.030*noise.noise(Vector((math.cos(th)*7, math.sin(th)*7, i)))+.018*noise.noise(Vector((math.cos(th)*22, math.sin(th)*22, i))))
            r = R*sx*(1+crack*sx); x, y = r*math.cos(th), r*math.sin(th)
            dent = 0
            if t and cz > 0:
                for f in range(9):
                    fa = f*2.4+i*1.1; fr = R*(.25+.55*((f*.37) % 1)); d = (x-fr*math.cos(fa))**2+(y-fr*math.sin(fa))**2; dent -= .16*H*math.exp(-d/(.018*(.6+t)))
            V.append((x, y, H*cz+H+dent+noise.noise(Vector((x*9, y*9, cz*3+i)))*.012))
    for a_ in range(NR):
        for b in range(NA): F.append((a_*NA+b, (a_+1)*NA+b, (a_+1)*NA+(b+1)%NA, a_*NA+(b+1)%NA))
    m = mat('dough', (222, 200, 165), rough=.9, bump=.35, scale=38, spec=.12); n_ = m.node_tree.nodes; b = n_['Principled BSDF']
    z = n_.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 5; z.inputs['Detail'].default_value = 9; c = n_.new('ShaderNodeValToRGB')
    c.color_ramp.elements[0].position = .35; c.color_ramp.elements[0].color = (.70, .57, .40, 1); c.color_ramp.elements[1].position = .7; c.color_ramp.elements[1].color = (.80, .69, .52, 1)
    m.node_tree.links.new(z.outputs[0], c.inputs[0]); m.node_tree.links.new(c.outputs[0], b.inputs['Base Color'])
    return add('dough', V, F, None, m)
def top(): studio(); camera((0, -2.6, 8.6), (0, 0, .05), 118)
job = sys.argv[1]
if job == 'dough':
    for i in range(7): reset(int(1000*q), int(1000*q), spp); dough(i); top(); go(f'dough-{i}')
    reset(int(1000*q), int(1000*q), spp); bread('jowar', 5); top(); go('dough-7')
if job == 'heap':
    for k in GRAIN:
        reset(int(1100*q), int(1100*q), spp); heap(k, n=dict(jowar=7500, bajri=15000, nachni=26000)[k], loose=dict(jowar=130, bajri=260, nachni=420)[k]); studio(); camera((0, -5.2, 6.4), (0, 0, .1), 100); go(f'heap-{k}')
if job == 'bread':
    for k, s in dict(jowar=5, bajri=8, nachni=11).items(): reset(int(1100*q), int(1100*q), spp); b = bread(k, s, drape=.03); b.rotation_euler[2] = .5; studio(); camera((0, -5.2, 7.4), (0, 0, .05), 118); go(f'bread-{k}')
if job == 'fold':
    reset(int(1300*q), int(1000*q), spp); b = bread('jowar', 5, fold=.075); b.rotation_euler[2] = math.radians(68); b.location = (-.05, .25, 0); studio(); camera((0, -5.2, 6.4), (0, 0, .05), 112); go('fold')
    reset(int(1300*q), int(1000*q), spp); m = mat('nk', image=f'{T}/bajri.png', rough=.95, bump=.5, spec=.08)
    for w in (1, -1):
        b = bread('bajri', 8, m=m, wedge=w); b.location = (w*.13, w*.03, 0 if w < 0 else .02); b.rotation_euler = (0, 0, w*-.09)
    rng = random.Random(3)
    for i in range(46):
        s = rng.choice((.008, .012, .018, .03)); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=s, location=(rng.gauss(.06, .1), rng.uniform(-1.05, 1.0), .01)); o = bpy.context.object; o.scale = (1, rng.uniform(.6, 1.6), .6); o.rotation_euler[2] = rng.random()*6; o.data.materials.append(m)
        uv = o.data.uv_layers.active.data; 
        for d in uv: d.uv = (.5+rng.uniform(-.02,.02), .5+rng.uniform(-.02,.02))
    studio(); camera((0, -5.2, 6.4), (0, 0, .05), 112); go('snap')
if job == 'table':
    reset(int(2400*q), int(1100*q), spp, False); bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value = .5
    add('ground', [(-20, -20, -.03), (20, -20, -.03), (20, 20, -.03), (-20, 20, -.03)], [(0, 1, 2, 3)], None, mat('g', (118, 40, 90), rough=.85, bump=.25, scale=3, spec=.15), False)
    for k, l, r in (('jowar', (-1.55, .55, 0), -20), ('bajri', (.85, .95, 0), 9), ('nachni', (3.1, -.1, 0), -9)):
        p = pack(k, dict(jowar=1, bajri=2, nachni=3)[k]); p.location = l; p.rotation_euler[2] = math.radians(r)
    h = heap('jowar', .5, .2, 2200, 1, 330); h.location = (-.25, -.75, -.01)
    h = heap('nachni', .42, .18, 5200, 2, 700); h.location = (1.65, -.95, -.01)
    h = heap('bajri', .5, .2, 4400, 3, 500); h.location = (4.35, 1.25, -.01)
    m = mat('jl', image=f'{T}/jowar.png', rough=.95, bump=.5, spec=.08)
    b = bread('jowar', 5, m=m, wedge=-1, drape=.04); b.location = (-3.25, -.55, 0); b.rotation_euler[2] = .5
    b = bread('jowar', 5, m=m, wedge=1, drape=.04); b.location = (-3.0, -.62, .03); b.rotation_euler[2] = .25
    light((-6, 5, 7), 4.2, .012, (1, .93, .82), kind='SUN')
    gm = mat('leaf', (20, 40, 20)); rng = random.Random(5)
    for i in range(15):
        L, W0 = rng.uniform(2.5, 4.5), rng.uniform(.10, .2); V, F = [], []
        for s in range(13): t = s/12; w = W0*math.sin(math.pi*min(1, t*.9+.08)); V += [(t*L, -w, -t*t*.9), (t*L, w, -t*t*.9)]
        for s in range(12): F.append((2*s, 2*s+2, 2*s+3, 2*s+1))
        o = add('leaf', V, F, None, gm); o.location = (rng.uniform(-9, 0), rng.uniform(3.2, 5.6), rng.uniform(3.0, 4.6)); o.rotation_euler = (rng.uniform(-.5, .5), 0, rng.uniform(-1.5, .4)); o.visible_camera = False
    camera((.75, -7, 7.6), (.75, .1, .1), 49); go('table')
