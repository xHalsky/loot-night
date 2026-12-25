#!/usr/bin/env python3
"""Her at the door in the black tank top, arms crossed (Paweł, 2026-12-25, #594): on a check after yoga or the sheet mask, and when he woke her. AI placeholder; never run on his
final art. As pink_door_pass.py: 148 px from her hair to her soles, soles on row 154, her feet's middle on column 53, her shared 24 colours, nothing repainted.
   python3 -I tools/art/tank_door_pass.py <picture> [out.png]"""
import sys, os, numpy as np
from PIL import Image, ImageOps
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fakeout_pass import her_palette, her_snap, classes, despill, resize, HER, DW, DH, FEET_ROW, TALL
a = np.asarray(ImageOps.exif_transpose(Image.open(sys.argv[1])).convert('RGB')).astype(np.float32); alpha = classes(a)[0]
lab, n = ndimage.label(alpha > 0.5); sz = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1)); alpha = alpha * ndimage.binary_dilation(lab == 1 + int(np.argmax(sz)), iterations=6)
ys, xs = np.where(alpha > 0.5); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); f = TALL / (y1 - y0 + 1)
fx = np.where((alpha > 0.5)[int(y1 - 0.08 * a.shape[0]):].any(0))[0]
rgb, al = resize(np.dstack([despill(a), alpha * 255]).clip(0, 255).astype(np.uint8)[y0:y1 + 1, x0:x1 + 1], f); h, w = al.shape
ox, oy = 53 - round(((fx.min() + fx.max()) / 2 - x0) * f), FEET_ROW + 1 - h
im = np.zeros((DH, DW, 4), np.uint8); im[oy:oy + h, ox:ox + w] = her_snap(rgb, al, her_palette(), ox, oy)
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HER, 'her_tank_door.png'); Image.fromarray(im).save(out); print(f'her_tank_door her {w} x {h} at {ox}, {oy}, factor {f:.4f}')
