#!/usr/bin/env python3
"""Her outfits' pictures (Paweł, 2026-12-22): the wet towel at the door and its walk away, the tank top's walk away; and tease_stretch at
her standing size. AI placeholders; never run on his final art. Doorway canvas 106 x 159, her shared 24, 1-bit alpha.
  towel, towel_leave: one source framing, so one factor and one origin (the front's: 148 px from her hair to her soles, soles on row 154):
    she doesn't change size when she turns.
  tank_leave: 148 px from her hair to her lowest toes, on row 154; the middle of her feet on column 53.
  stretch: the batch counted her raised hands in the 148 px, so her body was 133 px. No source in the repo: the sprite itself is enlarged
    (Scale2x three times, then an area downscale) so her crown is where stand_neutral's is; its canvas is 16 rows taller, for her arms.
   python3 tools/art/her_wear_pass.py <towel> <towel_leave> <tank_leave> <the old her_tease_stretch.png> <towel_happy>"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fakeout_pass import her_palette, her_snap, classes, despill, resize, HER, DW, DH, FEET_ROW, TALL
PAL = her_palette()

def keyed(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); alpha, *_ = classes(a)
    lab, n = ndimage.label(alpha > 0.5); sz = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
    alpha = alpha * ndimage.binary_dilation(lab == 1 + int(np.argmax(sz)), iterations=6)   # no loose drops
    ys, xs = np.where(alpha > 0.5); feet = np.where((alpha > 0.5)[int(ys.max() - 0.03 * a.shape[0]):].any(0))[0]
    low = np.where((alpha > 0.5)[int(ys.max() - 0.08 * a.shape[0]):].any(0))[0]
    return np.dstack([despill(a), alpha * 255]).clip(0, 255).astype(np.uint8), (ys.min(), ys.max(), xs.min(), xs.max()), (low.min() + low.max()) / 2

def put(name, rgba, box, f, y_sole, cx):
    y0, y1, x0, x1 = box; rgb, al = resize(rgba[y0:y1 + 1, x0:x1 + 1], f); h, w = al.shape
    oy = FEET_ROW + 1 - round((y_sole + 1 - y0) * f); ox = 53 - round((cx - x0) * f)
    assert ox >= 0 and oy >= 0 and ox + w <= DW and oy + h <= DH, (name, ox, oy, w, h)
    im = np.zeros((DH, DW, 4), np.uint8); im[oy:oy + h, ox:ox + w] = her_snap(rgb, al, PAL, ox, oy)
    Image.fromarray(im).save(os.path.join(HER, name + '.png')); print(name, f'her {w} x {h} at {ox}, {oy}, factor {f:.4f}')

def crown(s):   # the first row of her hair 8 px wide, between her arms
    dark = (s[..., 3] > 0) & (s[..., :3].max(-1) < 60)
    return next(y for y in range(s.shape[0]) if dark[y, 45:62].sum() >= 8)

def scale2x(a):
    h, w = a.shape; p = np.pad(a, 1, mode='edge'); P = p[1:-1, 1:-1]; A, B, C, D = p[:-2, 1:-1], p[1:-1, 2:], p[1:-1, :-2], p[2:, 1:-1]
    o = np.repeat(np.repeat(a, 2, 0), 2, 1)
    o[::2, ::2] = np.where((C == A) & (C != D) & (A != B), A, P); o[::2, 1::2] = np.where((A == B) & (A != C) & (B != D), B, P)
    o[1::2, ::2] = np.where((D == C) & (D != B) & (C != A), C, P); o[1::2, 1::2] = np.where((B == D) & (B != A) & (D != C), D, P)
    return o

if __name__ == '__main__':
    t, tl, k, st, th = sys.argv[1:6]
    rgba, b, cx = keyed(t); f = TALL / (b[1] - b[0] + 1); put('her_towel', rgba, b, f, b[1], cx)
    r2, b2, _ = keyed(tl); put('her_leaving_towel', r2, b2, f, b[1], cx)
    r4, b4, c4 = keyed(th); put('her_towel_happy', r4, b4, f, b4[1], c4)   # the same framing, so the same factor
    r3, b3, c3 = keyed(k); put('her_leaving_tank', r3, b3, TALL / (b3[1] - b3[0] + 1), b3[1], c3)
    s = np.asarray(Image.open(st).convert('RGBA'))
    hair = crown(s); f = (FEET_ROW - crown(np.asarray(Image.open(os.path.join(HER, 'her_stand_neutral.png')).convert('RGBA'))) + 1) / (FEET_ROW - hair + 1)   # her crown as in stand_neutral
    code = (s[..., 0].astype(np.int64) << 24) | (s[..., 1].astype(np.int64) << 16) | (s[..., 2].astype(np.int64) << 8) | s[..., 3]
    for _ in range(3): code = scale2x(code)
    big = np.dstack([(code >> 24) & 255, (code >> 16) & 255, (code >> 8) & 255, code & 255]).astype(np.uint8)
    ys, xs = np.where(big[..., 3] > 0); y0, x0, x1 = ys.min(), xs.min(), xs.max()
    rgb, al = resize(big[y0:(FEET_ROW + 1) * 8, x0:x1 + 1], f / 8); h, w = al.shape; UP = 16
    ox = 53 - round((53.5 * 8 - x0) * f / 8); oy = FEET_ROW + UP - h + 1
    assert oy >= 0, oy
    im = np.zeros((DH + UP, DW, 4), np.uint8); im[oy:oy + h, ox:ox + w] = her_snap(rgb, al, PAL, ox, oy)
    Image.fromarray(im).save(os.path.join(HER, 'her_tease_stretch.png')); print('her_tease_stretch crown row', hair, f'factor {f:.3f}, her {w} x {h} at {ox}, {oy}')
