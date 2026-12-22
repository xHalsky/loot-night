#!/usr/bin/env python3
"""The fakeout D's walk away: Paweł's green-screen picture (her back, the pink tube top, one finger up) to her doorway sprite. An AI
placeholder; never run on his final art. The doorway canvas (106 x 159), 148 px from the top of her hair to the sole she stands on (the
viewer's RIGHT foot; the left one is lifted), that sole on row 154 and its centre on column 53. Her shared 24 plus D2's flat rose.
   python3 tools/art/fake_leave_pass.py <picture>"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fakeout_pass import her_palette, her_snap, classes, despill, resize, HER, DW, DH, FEET_ROW, TALL, A2_TOP
HAIR_X, PLANTED_X = (600, 960), 720   # src px at 1664 wide: her hair's columns (the raised finger is right of them), the gap between her feet

a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); k = a.shape[1] / 1664
hx0, hx1, px = (round(v * k) for v in (*HAIR_X, PLANTED_X))
alpha, green, dark, skin, sat, mx = classes(a)
lab, n = ndimage.label(alpha > 0.5); sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
alpha = alpha * ndimage.binary_dilation(lab == 1 + int(np.argmax(sizes)), iterations=6)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
top = (r > g + 60) & (b > g + 20) & (sat > 0.4)
l2, n2 = ndimage.label(top); top = l2 == 1 + int(np.argmax(ndimage.sum(top, l2, range(1, n2 + 1))))
top = ndimage.binary_closing(top, iterations=3) & ~dark; a[top] = A2_TOP
solid = alpha > 0.5
hair = np.where(solid[:, hx0:hx1].any(1))[0].min(); sole = np.where(solid[:, px:].any(1))[0].max()
fx = px + np.where(solid[sole - 40:sole + 1, px:].any(0))[0]; fcx = (fx.min() + fx.max()) / 2
f = TALL / (sole - hair + 1); ys, xs = np.where(solid); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
rgba = np.dstack([despill(a), alpha * 255]).clip(0, 255).astype(np.uint8)
rgb, al = resize(rgba[y0:y1 + 1, x0:x1 + 1], f); h, w = al.shape
oy = FEET_ROW - round((sole - y0 + 1) * f) + 1; ox = 53 - round((fcx - x0) * f)
assert ox >= 0 and ox + w <= DW and oy >= 0 and oy + h <= DH, (ox, oy, w, h)
img = np.zeros((DH, DW, 4), np.uint8); img[oy:oy + h, ox:ox + w] = her_snap(rgb, al, her_palette([A2_TOP]), ox, oy)
Image.fromarray(img).save(os.path.join(HER, 'her_fake_leaving.png'))
print(f'her_fake_leaving.png {DW} x {DH}, her {w} x {h} at {ox}, {oy}; factor {f:.4f}; colours', len({tuple(c) for c in img[img[..., 3] > 0][:, :3]}))
