#!/usr/bin/env python3
"""Her caught pictures (2026-12-24, claude/loot-night-caught-visits.md): one empty doorway and eight green cutouts of her -> 640 x 360 pictures.
AI PLACEHOLDERS (Paweł redraws each one). The doorway is zoomed so its opening is wider than she is; for `click` it stays far behind her: she has
walked up to the screen. Every cutout is sized by the same measure, eyes to chin (EYE_CHIN px). Colours: her own 24 a picture, flat; the doorway
its own 24 with a light 4 x 4 ordered dither. 1-bit cutout, no smoothing in the game.
  python3 tools/art/caught_pass.py <folder with caught_*.jpg and unplugged_cord.jpg> [out folder]
  python3 tools/art/caught_pass.py doorway <caught_door picture> [out folder]   a new doorway behind her: her cutouts (tools/art/caught_cut/, each in its place and colours) don't change"""
import sys, os
import numpy as np
from PIL import Image
NEW = sys.argv[1] == 'doorway'; ARG = sys.argv[2:] if NEW else sys.argv[1:]; SRC = ARG[0]; OUT = ARG[1] if len(ARG) > 1 else 'src/assets/scenes/placeholder'; CUTS = 'tools/art/caught_cut'
W, H = 640, 360
EYE_CHIN = 58
# id: eyes' row and chin's row in the source, the column that goes to the picture's centre, where the chin's row lands
JOBS = {
  'caught_letdown': (655, 1000, 830, 180), 'caught_smirk': (490, 722, 1300, 180), 'caught_worried': (535, 795, 1120, 184), 'caught_tank': (665, 985, 880, 180),
  'caught_towel': (610, 935, 835, 182), 'caught_glare': (715, 1040, 830, 184), 'unplugged_cord': (720, 1080, 820, 176),
}
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], float) / 16 - 0.47
def load(n): return np.asarray(Image.open(os.path.join(SRC, n + '.jpg')).convert('RGB')).astype(np.float32)
def cut(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; hi = np.maximum(r, b)
    al = 1 - np.clip((g - hi - 18) / 60, 0, 1)                       # the green and its yellow halo: green well over the other two
    out = a.copy(); out[..., 1] = np.minimum(g, hi + 2)              # despill
    return out, al
def fit(a, al, s, ox, oy):
    """premultiplied area downscale by s, the source's (0, 0) at (ox, oy) of the picture"""
    h, w = al.shape; nw, nh = round(w * s), round(h * s)
    pm = np.dstack([a * al[..., None], al * 255]); ch = [Image.fromarray(pm[..., k].astype(np.float32), 'F').resize((nw, nh), Image.BOX) for k in range(4)]
    p = np.dstack([np.asarray(c) for c in ch]); A = p[..., 3] / 255; rgb = p[..., :3] / np.maximum(A, 1e-3)[..., None]
    R = np.zeros((H, W, 3)); M = np.zeros((H, W), bool)
    x0, y0 = max(0, ox), max(0, oy); x1, y1 = min(W, ox + nw), min(H, oy + nh)
    R[y0:y1, x0:x1] = rgb[y0 - oy:y1 - oy, x0 - ox:x1 - ox]; M[y0:y1, x0:x1] = A[y0 - oy:y1 - oy, x0 - ox:x1 - ox] >= 0.5
    return np.clip(R, 0, 255), M
def kmeans(px, k, it=24, seed=3):
    rng = np.random.default_rng(seed); px = px[rng.permutation(len(px))[:24000]].astype(float)
    c = [px[0]]                                                     # farthest first, so a small bright thing (an ember, a gold pin) gets its colour
    d = ((px - c[0]) ** 2).sum(1)
    for _ in range(k - 1): c.append(px[(d * (0.4 + 0.6 * rng.random(len(px)))).argmax()]); d = np.minimum(d, ((px - c[-1]) ** 2).sum(1))
    c = np.array(c)
    for _ in range(it):
        l = ((px[:, None] - c[None]) ** 2).sum(2).argmin(1)
        for j in range(k):
            if (l == j).any(): c[j] = px[l == j].mean(0)
    return c.round()
def snap(a, pal): return pal[((a[..., None, :] - pal) ** 2).sum(-1).argmin(-1)]
def door(zoom, cy):
    a = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32) if NEW else load('caught_door'); h, w = a.shape[:2]; cw, ch = w / zoom, w / zoom * H / W; cx = 1286
    box = (cx - cw / 2, max(0, cy - ch / 2)); im = Image.fromarray(a.astype(np.uint8)).crop((int(box[0]), int(box[1]), int(box[0] + cw), int(box[1] + ch)))
    return np.asarray(im.resize((W, H), Image.BOX)).astype(float)
def dither(a, spread=9):
    pal = kmeans(a.reshape(-1, 3), 24); return snap(a + np.tile(BAYER, (H // 4, W // 4))[..., None] * spread, pal)
os.makedirs(OUT, exist_ok=True)
near, far = dither(door(1.62, 640)), dither(door(1.0, 724))
def save(n, bg, rgb, m):
    pal = kmeans(rgb[m], 24); her = snap(rgb, pal).astype(np.uint8); os.makedirs(CUTS, exist_ok=True)
    Image.fromarray(np.dstack([her * m[..., None], m * 255]).astype(np.uint8), 'RGBA').save(os.path.join(CUTS, n + '.png')); put(n, bg)
def put(n, bg):
    c = np.asarray(Image.open(os.path.join(CUTS, n + '.png'))); m = c[..., 3] > 0; out = bg.copy(); out[m] = c[m][:, :3]
    Image.fromarray(out.astype(np.uint8)).save(os.path.join(OUT, n + '.png')); print(n, 'colours', len(np.unique(out.reshape(-1, 3), axis=0)), 'bottom', m[-1].sum())
if NEW:
    for n in JOBS: put(n, near)
    put('caught_click', far); sys.exit()
for n, (ey, chin, cx, at) in JOBS.items():
    a, al = cut(load(n)); s = EYE_CHIN / (chin - ey); rgb, m = fit(a, al, s, round(W / 2 - cx * s), round(at - chin * s)); save(n, near, rgb, m)
a, al = cut(load('caught_click')); s = W / a.shape[1]; rgb, m = fit(a, al, s, 0, 0); save('caught_click', far, rgb, m)
