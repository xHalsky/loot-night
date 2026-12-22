#!/usr/bin/env python3
"""Her at the door in the pink tube top, arms crossed (Paweł, 2026-12-22), for the couch fakeout's night. AI placeholder; never run on his
final art. The standing measure: 148 px from her hair to her soles, soles on row 154, her feet's middle on column 53; her 24 plus D2's flat rose.
   python3 tools/art/pink_door_pass.py <picture>"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fakeout_pass import her_palette, her_snap, classes, despill, resize, HER, DW, DH, FEET_ROW, TALL, A2_TOP
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); alpha, green, dark, skin, sat, mx = classes(a)
lab, n = ndimage.label(alpha > 0.5); sz = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1)); alpha = alpha * ndimage.binary_dilation(lab == 1 + int(np.argmax(sz)), iterations=6)
r, g, b = a[..., 0], a[..., 1], a[..., 2]; top = (r > g + 60) & (b > g + 20) & (sat > 0.4)
l2, n2 = ndimage.label(top); s2 = ndimage.sum(top, l2, range(1, n2 + 1)); top = np.isin(l2, 1 + np.where(s2 > 400)[0])
top = ndimage.binary_closing(top, iterations=3) & ~dark; a[top] = A2_TOP
ys, xs = np.where(alpha > 0.5); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); f = TALL / (y1 - y0 + 1)
fx = np.where((alpha > 0.5)[int(y1 - 0.08 * a.shape[0]):].any(0))[0]
rgb, al = resize(np.dstack([despill(a), alpha * 255]).clip(0, 255).astype(np.uint8)[y0:y1 + 1, x0:x1 + 1], f); h, w = al.shape
ox, oy = 53 - round(((fx.min() + fx.max()) / 2 - x0) * f), FEET_ROW + 1 - h
im = np.zeros((DH, DW, 4), np.uint8); im[oy:oy + h, ox:ox + w] = her_snap(rgb, al, her_palette([A2_TOP]), ox, oy)
Image.fromarray(im).save(os.path.join(HER, 'her_pink_door.png')); print(f'her_pink_door her {w} x {h} at {ox}, {oy}, factor {f:.4f}, top at {np.where(top)[0].min()}..{np.where(top)[0].max()} src')
