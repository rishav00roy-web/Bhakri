import sys; sys.path.insert(0, '/root/art'); from scene import *
size, spp = int(sys.argv[2]), int(sys.argv[3])
for k in sys.argv[1].split(','):
    reset(size, size, spp); p = pack(k, dict(jowar=1, bajri=2, nachni=3)[k]); p.rotation_euler = (0, 0, math.radians(-14)); studio()
    camera((0, -5.2, 7.4), (0, 0, .12), 118); go(f'pack-{k}')
