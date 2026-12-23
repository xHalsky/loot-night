#!/usr/bin/env python3
"""The fakeout D's peek (D1) at 1.5 times its first size, from Paweł's D1.jpg (2026-12-22: she was too small to read). She leans into the
room, so she is nearer than the doorway. AI placeholder; never run on his final art. Keyed by colour, the green and the grey slab, as
fakeout_pass.py did; her shared 24, 1-bit alpha. The slab's edge stays on column 102 (the doorway's right edge), her hair's top on row 10.
fakeout_pass.py still writes the old size: run this after it.
   python3 tools/art/peek_up_pass.py <D1.jpg> [height of her in px]"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fakeout_pass import her_palette, her_snap, classes, despill, resize, HER, DW, DH
CUT, TOP_ROW, H_PX = 102, 10, int(sys.argv[2]) if len(sys.argv) > 2 else 128   # the first one was 85 px tall
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); k = a.shape[1] / 832
alpha, green, dark, skin, sat, mx = classes(a)
grey = ~green & ~skin & (sat < 0.12) & (mx >= 90); x300 = round(300 * k)
slab = int(np.median([np.where(grey[y, x300:])[0].min() + x300 for y in range(100, a.shape[0] - 100, 20) if grey[y, x300:].any()]))
right = np.zeros_like(green); right[:, slab - 3:] = True
fingers = skin & right
keep = ~green & ~(grey & right)
keep &= ~(dark & right & ~ndimage.binary_dilation(fingers, iterations=6))   # the slab's edge line, but her fingers' own outline
lab, n = ndimage.label(keep); sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
keep &= np.isin(lab, 1 + np.where(sizes >= 1500 * k * k)[0])
al = np.where(keep, np.maximum(alpha, 0) * keep, 0); al = np.where(keep & right, 1.0, al)
rgba = np.dstack([despill(a), al * 255]).clip(0, 255).astype(np.uint8)
ys, xs = np.where(al > 0.5); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); f = H_PX / (y1 - y0 + 1)
rgb, al1 = resize(rgba[y0:y1 + 1, x0:x1 + 1], f); h, w = al1.shape; ox = CUT - round((slab - x0) * f); W = max(DW, ox + w)
assert ox >= 0 and TOP_ROW + h <= DH, (ox, h)
im = np.zeros((DH, W, 4), np.uint8); im[TOP_ROW:TOP_ROW + h, ox:ox + w] = her_snap(rgb, al1, her_palette(), ox, TOP_ROW)
Image.fromarray(im).save(os.path.join(HER, 'her_fake_peek.png')); print(f'her_fake_peek {W} x {DH}, her {w} x {h} at {ox}, {TOP_ROW}; slab {slab}, factor {f:.4f}')
