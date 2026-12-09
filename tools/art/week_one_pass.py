#!/usr/bin/env python3
"""Fake pass for the week-one realm map (placeholder, direction only; never ships).
Gate doc 6.3b steps: crop, grade, box-downscale, quantize to Moonwell 32 with 4x4 Bayer (spread 38,
no error diffusion), crimson guard. Plus one extra step for this still: the 'coming soon' veil
(everything beyond Ravenhold sinks under a dim, misty night; the entrances and the far eye keep their light).
Parameters: crop offset 0.5, gamma 0.80 (darker source than the Gaoler stills), contrast 1.12, spread 38.
"""
import os, re, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

SRC = sys.argv[1]; OUT = sys.argv[2]; SHEET = sys.argv[3]
VEIL = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
W, H = 334, 232
OFFSET, GAMMA, CONTRAST, SPREAD = 0.5, 0.80, 1.12, 38

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
CRIMSON = 'd23c5a'
hexrgb = lambda h: tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def renderer_hexes():
    """Moonwell 32 as the renderer has it (engine.js PAL, the same read as fakepass.py), crimson apart."""
    src = open(os.path.join(ROOT, 'src/render/page/engine.js'), encoding='utf8').read()
    hx = [h[1:].lower() for h in re.findall(r'#[0-9a-fA-F]{6}', re.search(r'let PAL = \[(.*?)\];', src, re.S).group(1))]
    assert len(hx) == 32 and CRIMSON in hx, 'engine.js PAL is not Moonwell 32'
    return [h for h in hx if h != CRIMSON]
PAL = renderer_hexes()
P = np.array([hexrgb(h) for h in PAL], float)           # 31 slots without crimson
PC = np.vstack([P, hexrgb(CRIMSON)])                    # crimson is slot 32, guarded

src = Image.open(SRC).convert('RGB')
sw, sh = src.size
cw = round(sh * W / H)
x0 = round((sw - cw) * OFFSET)
crop = src.crop((x0, 0, x0 + cw, sh))
A = np.asarray(crop, float) / 255

# crimson guard mask from the SOURCE (as in the stills handoff), 12% area pass
a = A * 255
r, g, b = a[..., 0], a[..., 1], a[..., 2]
red = (r >= 170) & (g < 90) & (b >= 75) & (b <= 150) & (b >= g) & (r - np.maximum(g, b) > 80)
redm = np.asarray(Image.fromarray((red * 255).astype(np.uint8)).resize((W, H), Image.BOX), float) / 255 >= 0.12

# grade
G = np.clip(A, 0, 1) ** GAMMA
G = np.clip((G - 0.5) * CONTRAST + 0.5, 0, 1)
graded_full = G.copy()

# box downscale (snaps Gemini's grid onto ours)
D = np.asarray(Image.fromarray((G * 255).astype(np.uint8)).resize((W, H), Image.BOX), float) / 255
graded_small = D.copy()

# ---- the coming-soon veil -------------------------------------------------
yy, xx = np.mgrid[0:H, 0:W].astype(float)
cx, cy, rx, ry = 77, 172, 66, 47                       # Ravenhold, the only place in the game
d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
t = np.clip((d - 1.08) / 0.55, 0, 1); veil = t * t * (3 - 2 * t)

# lit pools that keep their light: crypt door, foundry tunnel, hive maw, the far eye
pools = [(40, 30, 30), (260, 146, 36), (215, 58, 30), (281, 22, 11)]
keep = np.zeros((H, W))
for px, py, pr in pools:
    dd = np.sqrt((xx - px) ** 2 + (yy - py) ** 2)
    tt = np.clip((dd - pr * 0.5) / (pr * 0.9), 0, 1)
    keep = np.maximum(keep, 1 - tt * tt * (3 - 2 * tt))
veil_eff = veil * (1 - keep * 0.95) * VEIL
lift = 1 + 0.38 * (1 - veil) * VEIL

lum = (D * [0.3, 0.59, 0.11]).sum(-1, keepdims=True)
fog = np.array(hexrgb('263160')) / 255
V = np.clip(D * (lift * (1 + 0.28 * keep))[..., None], 0, 1)
V = V * (1 - 0.58 * veil_eff[..., None])
V = lum * 0.50 * veil_eff[..., None] + V * (1 - 0.50 * veil_eff[..., None])  # desaturate
V = V * (1 - 0.16 * veil_eff[..., None]) + fog * 0.16 * veil_eff[..., None]   # blue night haze

# drifting mist banks, thresholded noise, only in the veil zone, kept off the lit pools
rng = np.random.default_rng(7)
n = sum(gaussian_filter(rng.standard_normal((H, W)), s) * s for s in (14, 7))
n = (n - n.mean()) / n.std()
mist = np.clip((n - 0.15) / 0.9, 0, 1)
mist = gaussian_filter(mist, 1.2) * np.clip(veil * 1.2, 0, 1) * (1 - keep)
mistc = np.array(hexrgb('2d4e80')) / 255
V = V * (1 - 0.22 * mist[..., None]) + mistc * 0.22 * mist[..., None]
V = np.clip(V, 0, 1)

# ---- quantize: Moonwell 32, 4x4 Bayer, no error diffusion ------------------
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], float)
bay = (np.tile(B4, (H // 4 + 1, W // 4 + 1))[:H, :W] + 0.5) / 16 - 0.5
def rgb2lab(c):
    c = np.clip(c, 0, 255) / 255
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
PAL_LAB = rgb2lab(PC)
def quant(img, with_crimson_mask):
    X = img * 255 + bay[..., None] * SPREAD
    pal = PC
    XL = rgb2lab(X)
    dist = np.empty((H, W, len(pal)))
    for i in range(len(pal)):
        dist[..., i] = ((XL - PAL_LAB[i]) ** 2).sum(-1)
    dist[..., 31] = np.where(with_crimson_mask, dist[..., 31], 1e12)   # crimson only where the source is red
    return pal[np.argmin(dist, -1)].astype(np.uint8)
Q = quant(V, redm)
Q_noveil = quant(graded_small, redm)

Image.fromarray(Q).save(OUT)

# contact sheet: source, graded, no-veil quantized, final; x1 row and x3 final
def up(a, k): return Image.fromarray(a).resize((a.shape[1] * k, a.shape[0] * k), Image.NEAREST)
src_s = np.asarray(crop.resize((W, H), Image.BOX))
gr_s = (graded_small * 255).astype(np.uint8)
tiles = [src_s, gr_s, Q_noveil, Q]
row = Image.new('RGB', (W * 4 + 30, H + 20), (10, 8, 20))
for i, t_ in enumerate(tiles): row.paste(Image.fromarray(t_), (10 + i * (W + 3), 10))
big = up(Q, 3)
sheet = Image.new('RGB', (max(row.width, big.width) + 20, row.height + big.height + 30), (10, 8, 20))
sheet.paste(row, (10, 5)); sheet.paste(big, (10, row.height + 15))
sheet.save(SHEET)
up(Q, 3).save(OUT.replace('.png', '_x3.png'))
print('ok', Image.open(OUT).size, 'colours used:', len({tuple(c) for c in Q.reshape(-1, 3)}))
