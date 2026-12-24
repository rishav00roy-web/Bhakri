"""The three grain ears used on the labels and the site, as single-colour SVGs."""
import math, random, os, sys
out = sys.argv[1]
def seed(x, y, a, rx, ry): return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" transform="rotate({a:.0f} {x:.1f} {y:.1f})"/>'
def leaf(x, y, dx, dy, w):
    """One long blade from the stem, arching over."""
    ex, ey = x + dx, y + dy
    cx, cy = x + dx * .35, y - abs(dx) * .75
    return f'<path d="M{x} {y}Q{cx-w*.2:.0f} {cy-w:.0f} {ex} {ey}Q{cx+w*.2:.0f} {cy+w:.0f} {x} {y+w*1.3:.0f}Z"/>'
def stem(y0, bend=0): return f'<path d="M96 430Q{98+bend} 330 97 {y0}h6Q{106+bend} 330 106 430Z"/>'
random.seed(4)
def jowar():
    s = [stem(190), leaf(100, 330, -88, 10, 13), leaf(100, 372, 92, -30, 13)]
    y, row = 22, 0
    while y < 214:
        t = (y - 14) / 200
        half = 60 * math.sin(math.pi * min(1, t ** .8)) ** .7 + 3
        n = max(1, round(half * 2 / 17))
        for i in range(n):
            x = 100 + (i - (n - 1) / 2) * 17 + random.uniform(-2, 2)
            s.append(seed(x, y + random.uniform(-2, 2) + abs(x - 100) * .1, random.uniform(-30, 30), 7.4, 8.6))
        y += 14.5; row += 1
    return s
def bajri():
    s = [stem(230), leaf(100, 320, 90, 6, 13), leaf(100, 368, -90, -22, 13)]
    y = 14
    k = 0
    while y < 246:
        t = (y - 8) / 240
        half = 21 * min(1, (t * 6) ** .5) * (1 - .25 * t)
        n = 4 if half > 14 else 2 if half > 8 else 1
        for i in range(n):
            x = 100 + (i - (n - 1) / 2) * half * 2 / max(1, n - 1 + .6) + (3 if k % 2 else -3) * (n > 1)
            s.append(seed(x, y, (x - 100) * 1.6, 4.6, 6.6))
        y += 11.5; k += 1
    return s
def nachni():
    s = [stem(196), leaf(100, 322, -90, 4, 13), leaf(100, 370, 90, -24, 13)]
    for a, l, c in [(-62, 128, 1.25), (-30, 158, .8), (0, 172, .22), (30, 158, -.8), (62, 128, -1.25)]:
        x, y, th = 100.0, 204.0, math.radians(a)
        steps = int(l / 11)
        for i in range(steps):
            t = i / steps
            x += math.sin(th) * 11; y -= math.cos(th) * 11
            th += (c * (.02 + .5 * max(0, t - .45) ** 1.2))
            r = 8.2 * (1 - .35 * t)
            for side in (-1, 1):
                s.append(seed(x + math.cos(th) * side * r * .8, y + math.sin(th) * side * r * .8, math.degrees(th) + side * 28, 5.2 * (1 - .25 * t), 7.6 * (1 - .2 * t)))
    return s
for n, f in dict(jowar=jowar, bajri=bajri, nachni=nachni).items():
    open(f'{out}/ear-{n}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 432">{"".join(f())}</svg>')
