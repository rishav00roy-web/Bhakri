"""Bakes the bhakri's surface (colour, normal, height, outline) and the limewash wall.

Run from the project root:  python3 tools/bake_bhakri.py
"""
import json
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom

N = 2048
EXTENT = 1.1  # the texture covers x and z from -EXTENT to EXTENT; the bhakri's radius is about 1
rng = np.random.default_rng(11)


def noise(n, beta, low=0.0, high=1.0, seed=0):
    """Tileable noise with a power-law spectrum, scaled to mean 0 and deviation 1."""
    r = np.random.default_rng(seed)
    f = np.hypot(np.fft.fftfreq(n)[:, None], np.fft.rfftfreq(n)[None, :]) * n
    f[0, 0] = 1
    amp = f ** (-beta / 2)
    amp[(f < low * n) | (f > high * n)] = 0
    amp[0, 0] = 0
    out = np.fft.irfft2(np.fft.rfft2(r.standard_normal((n, n))) * amp, s=(n, n))
    return ((out - out.mean()) / out.std()).astype(np.float32)


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# Outline: hand-patted, so never a true circle, with small splits along the edge.
K = 1024
theta = np.arange(K) / K * 2 * np.pi
radius = np.ones(K)
for k in range(2, 60):
    radius += rng.normal(0, 0.013 / k**0.85) * np.cos(k * theta + rng.uniform(0, 6.28))
splits = []
for _ in range(22):
    t0, depth, width = rng.uniform(0, 2 * np.pi), rng.uniform(0.012, 0.05), rng.uniform(0.008, 0.02)
    d = (theta - t0 + np.pi) % (2 * np.pi) - np.pi
    radius -= depth * np.exp(-((d / width) ** 2))
    splits.append((t0, depth))
radius *= 1 / radius.mean()

axis = (np.arange(N) + 0.5) / N * 2 * EXTENT - EXTENT
X, Z = np.meshgrid(axis.astype(np.float32), axis.astype(np.float32))
rho = np.hypot(X, Z)
ang = np.arctan2(Z, X) % (2 * np.pi)
edge = np.interp(ang, np.append(theta, 2 * np.pi), np.append(radius, radius[0])).astype(np.float32)
inside = rho / edge  # 0 at the centre, 1 at the rim

coarse, mid = noise(N, 3.2, seed=1), noise(N, 2.2, 4 / N, 200 / N, seed=2)
fine, grain = noise(N, 1.0, 60 / N, 500 / N, seed=3), noise(N, 0.2, 200 / N, 0.5, seed=4)
patch = noise(N, 3.0, 3 / N, 40 / N, seed=5)
wx, wz = noise(N, 2.6, 3 / N, 60 / N, seed=6) * 0.012, noise(N, 2.6, 3 / N, 60 / N, seed=7) * 0.012

height = coarse * 0.10 + mid * 0.10 + fine * 0.035 + grain * 0.02

# Finger marks left by patting the dough out, in loose rings.
for ring, count in ((0.28, 7), (0.55, 14), (0.8, 21)):
    for i in range(count):
        a = (i + rng.uniform(-0.3, 0.3)) / count * 2 * np.pi
        r = ring + rng.uniform(-0.06, 0.06)
        g = np.exp(-(((X - r * np.cos(a)) ** 2 + (Z - r * np.sin(a)) ** 2) / rng.uniform(0.05, 0.075) ** 2))
        height -= 0.14 * g

# Blisters rise where steam lifts the crust, and they are what the tawa chars first.
blister = np.zeros((N, N), np.float32)
char = np.zeros((N, N), np.float32)
centres = [(rng.uniform(0, 0.86), rng.uniform(0, 6.28)) for _ in range(34)]
for r0, a0 in centres:
    for _ in range(rng.integers(3, 10)):
        cx = r0**0.6 * np.cos(a0) * 0.92 + rng.normal(0, 0.06)
        cz = r0**0.6 * np.sin(a0) * 0.92 + rng.normal(0, 0.06)
        s, q, heat = rng.uniform(0.007, 0.042), rng.uniform(0.6, 1.0), rng.uniform(0.3, 1.0)
        dx, dz = X + wx - cx, Z + wz - cz
        g = np.exp(-((dx / s) ** 2 + (dz / (s * q)) ** 2))
        blister = np.maximum(blister, g * (0.5 + s * 14))
        char = np.maximum(char, np.exp(-((dx / (s * 1.25)) ** 2 + (dz / (s * q * 1.25)) ** 2)) * heat)
height += blister * 0.75

# Cracks: thin lines where a noise field crosses zero, gathered towards the dry rim.
field = noise(N, 2.4, 5 / N, 120 / N, seed=8)
gate = step(0.3, 1.5, noise(N, 3.0, 2 / N, 14 / N, seed=9) + inside**4 * 1.5)
crack = np.exp(-((field / 0.035) ** 2)) * gate
for t0, depth in splits:
    d = ((ang + wx * 6 - t0 + np.pi) % (2 * np.pi) - np.pi) * rho
    crack = np.maximum(crack, np.exp(-((d / 0.0045) ** 2)) * step(1 - depth * 5, 1, inside))
height -= crack * 0.42
height -= step(0.93, 1.0, inside) * 0.35

# Colour
def rgb(*c):
    return np.array(c, np.float32) / 255


def mix(a, b, t):
    return a + (b - a) * t[..., None]


col = np.broadcast_to(rgb(182, 140, 86), (N, N, 3)).astype(np.float32)
col = mix(col, rgb(212, 176, 120), step(-0.2, 1.7, patch + fine * 0.35))
col = mix(col, rgb(146, 98, 52), step(0.3, 2.1, -patch + mid * 0.5) * 0.75)
col = mix(col, rgb(170, 104, 48), step(0.80, 1.02, inside + mid * 0.02) * 0.6)
toast = gaussian_filter(char, 14) * 1.5 + char * 0.5
col = mix(col, rgb(146, 82, 38), step(0.12, 0.75, toast + fine * 0.07) * 0.85)
col = mix(col, rgb(62, 32, 18), step(0.42, 0.85, char + fine * 0.12 + mid * 0.05) * 0.93)
edge_char = step(1.7, 2.6, noise(N, 2.6, 4 / N, 60 / N, seed=12) + np.minimum(inside, 1) ** 20 * 0.9) * step(0.9, 0.99, inside)
col = mix(col, rgb(70, 38, 22), edge_char * 0.8)
col = mix(col, rgb(120, 76, 40), crack * 0.6)
bran = noise(N, 0.6, 90 / N, 330 / N, seed=10)
col = mix(col, rgb(126, 78, 42), step(1.6, 2.6, bran) * 0.85)
col = mix(col, rgb(232, 208, 164), step(1.7, 3.0, noise(N, 1.2, 40 / N, 300 / N, seed=13) - char * 3) * 0.6)
col *= (1 + grain * 0.045 + fine * 0.03)[..., None]
col = np.clip(col, 0, 1)

# Normal map, tangent space, with image y pointing the same way as +z.
relief = gaussian_filter(height, 0.8) * 0.030
px = 2 * EXTENT / N
gz, gx = np.gradient(relief, px)
nrm = np.dstack([-gx, gz, np.ones_like(gx)])
nrm /= np.linalg.norm(nrm, axis=2, keepdims=True)

smooth = gaussian_filter(height, 7)
lo, hi = smooth[inside < 0.98].min(), smooth[inside < 0.98].max()
disp = zoom(np.clip((smooth - lo) / (hi - lo), 0, 1), 0.25, order=1)


def save(name, arr, **kw):
    Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"public/bhakri/{name}", **kw)


for size, tag in ((2048, ""), (1024, "-sm")):
    for name, arr, q in (("color", col, 80), ("normal", nrm * 0.5 + 0.5, 84)):
        im = Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8))
        if size != N:
            im = im.resize((size, size), Image.LANCZOS)
        im.save(f"public/bhakri/{name}{tag}.webp", quality=q, method=5)
save("height.webp", disp, quality=95)
json.dump([round(float(v), 4) for v in radius[::2]], open("lib/outline.json", "w"))

# Limewashed wall: broad overlapping brush strokes in the blue of old Maharashtrian houses. Tiles.
M = 1024
stroke = np.fft.irfft2(np.fft.rfft2(noise(M, 1.6, 2 / M, 1, seed=20)) * np.exp(-((np.fft.fftfreq(M)[:, None] * 40) ** 2)), s=(M, M))
stroke /= stroke.std()
wash = noise(M, 2.6, 2 / M, 90 / M, seed=21) * 0.6 + stroke * 0.35 + noise(M, 0.4, 100 / M, 0.5, seed=22) * 0.12
wall = mix(np.broadcast_to(rgb(27, 84, 150), (M, M, 3)).astype(np.float32), rgb(52, 118, 184), step(-2.4, 2.8, wash))
save("wall.webp", wall, quality=72)
