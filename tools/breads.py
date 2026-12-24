"""Cut the bhakris out of their plates and derive the colour studies and the raw dough."""
import cv2, numpy as np, sys
from PIL import Image
src, out = "/tmp/orig", "/root/art/tex"

def cut(name, rect):
    im = cv2.imread(f"{src}/{name}")
    h, w = im.shape[:2]
    m = np.full((h, w), cv2.GC_BGD, np.uint8)
    cx, cy, rx, ry = rect
    cv2.ellipse(m, (cx, cy), (int(rx*1.07), int(ry*1.07)), 0, 0, 360, cv2.GC_PR_BGD, -1)
    cv2.ellipse(m, (cx, cy), (rx, ry), 0, 0, 360, cv2.GC_PR_FGD, -1)
    cv2.ellipse(m, (cx, cy), (int(rx*.86), int(ry*.86)), 0, 0, 360, cv2.GC_FGD, -1)
    a, b = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(im, m, None, a, b, 6, cv2.GC_INIT_WITH_MASK)
    f = ((m == 1) | (m == 3)).astype(np.uint8)
    f = cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    c, _ = cv2.findContours(f, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    f = cv2.drawContours(np.zeros_like(f), [max(c, key=cv2.contourArea)], -1, 255, -1)
    f = cv2.GaussianBlur(cv2.erode(f, np.ones((5, 5), np.uint8)), (0, 0), 1.2)
    rgba = np.dstack([im[..., ::-1], f])
    y, x = np.where(f > 8)
    return rgba[y.min():y.max()+1, x.min():x.max()+1]

def save(a, n, w=1000):
    i = Image.fromarray(a); i.thumbnail((w, w)); i.save(f"{out}/{n}.webp", quality=86)

def grade(a, lab):
    """Shift the bread's average colour to `lab`, keeping its marks."""
    l = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2LAB).astype(np.float32)
    mean = l[a[..., 3] > 200].mean(0)
    L, A, B = lab
    l[..., 0] = (l[..., 0] - mean[0]) * .95 + L
    l[..., 1] = (l[..., 1] - mean[1]) + A
    l[..., 2] = (l[..., 2] - mean[2]) * .9 + B
    r = cv2.cvtColor(np.clip(l, 0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)
    return np.dstack([r, a[..., 3]])


j = cut("jowar-bhakri.webp", (594, 588, 505, 488)); b = cut("bajri-bhakri.webp", (585, 580, 492, 378)); k = cut("range.webp", (1190, 432, 435, 350))
n = grade(k, (88, 143, 146)); n[..., :3] = np.clip(n[..., :3].astype(float) * 1.0, 0, 255)
import json
for name, a in dict(jowar=j, bajri=b, nachni=n).items():
    a = np.ascontiguousarray(a); m = (a[..., 3] > 128).astype(np.uint8)
    h, w = m.shape; yy, xx = np.nonzero(m); cx, cy = (xx.min()+xx.max())/2, (yy.min()+yy.max())/2
    rad = []
    for t in np.linspace(0, 2*np.pi, 360, endpoint=False):
        q = np.arange(0, max(w, h)); X = (cx+np.cos(t)*q).astype(int); Y = (cy-np.sin(t)*q).astype(int)
        ok = (X >= 0)&(X < w)&(Y >= 0)&(Y < h); v = np.zeros(len(q)); v[ok] = m[Y[ok], X[ok]]
        rad.append(float(np.nonzero(v)[0].max()-3))
    json.dump(dict(w=w, h=h, cx=cx, cy=cy, r=rad), open(f"{out}/{name}.json", "w"))
    rgb = a[..., :3].copy()
    fill = cv2.inpaint(rgb, (1-cv2.erode(m, np.ones((5,5),np.uint8)))*255, 6, cv2.INPAINT_TELEA) if False else rgb
    Image.fromarray(fill).save(f"{out}/{name}.png")
