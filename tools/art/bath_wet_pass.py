#!/usr/bin/env python3
"""Her in the bath with wet hair (Paweł, 2026-12-23): the stages, her tell and spotted, from his three green-screen pictures; they replace
batch 4's (her hair up in a bun). AI placeholders; never run on his final art. Her shared 24, 1-bit alpha.
One canvas for all three (123 x 139, the size batch 4's had), the foam's flat bottom edge its last row, the foam's middle on column 61, so
nothing moves when she looks up. The dark line under the foam goes; the drops that hang loose beside her hair go.
  bath_1: the foam 123 px wide, the tub's width. bath_tell, bath_spotted: their source is framed wider, so they are sized to put the top of
  her head on bath_1's row. bath_focus: bath_1 at 2.4 times, on 295 x 333.
   python3 tools/art/bath_wet_pass.py <bath> <bath_tell> <bath_spotted> [scale] [out folder]   (scale 2.4: the three at the close size)"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fakeout_pass import her_palette, her_snap, resize, HER
PAL = her_palette(); W, H, MID = 123, 139, 61

def cut(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; gn = g - np.maximum(r, b)
    al = np.clip((140 - gn) / 100, 0, 1); a[..., 1] = np.minimum(g, np.maximum(r, b) + 6)
    y = np.where(((a.mean(2) < 90) & (al > 0.5)).sum(1) > 0.35 * a.shape[1])[0].min(); al[y - 2:] = 0   # the line under the foam, its soft edge too
    lab, n = ndimage.label(al > 0.5); sz = ndimage.sum(np.ones_like(al), lab, range(1, n + 1))
    al = al * ndimage.binary_dilation(lab == 1 + int(np.argmax(sz)), iterations=4)
    ys, xs = np.where(al > 0.5); foot = np.where((al > 0.5)[ys.max() - 12:ys.max() + 1].any(0))[0]
    return np.dstack([a, al * 255]).clip(0, 255).astype(np.uint8), ys.min(), ys.max(), xs.min(), xs.max(), (foot.min() + foot.max()) / 2

def put(name, c, f, k, out):
    px, y0, y1, x0, x1, mid = c; rgb, al = resize(px[y0:y1 + 1, x0:x1 + 1], f); h, w = al.shape; cw, ch = int(W * k), int(H * k)
    al[-1] = np.where(al[-1] > 0.2, 1, al[-1])   # the foam's bottom edge a whole row
    ox, oy = min(cw - w, max(0, round((MID + 0.5) * k - (mid - x0) * f))), ch - h; assert ox >= 0 and oy >= 0, (name, w, h, cw, ch)
    im = np.zeros((ch, cw, 4), np.uint8); im[oy:, ox:ox + w] = her_snap(rgb, al, PAL, ox, oy)
    Image.fromarray(im).save(os.path.join(out, f'her_lean_{name}.png')); print(name, f'her {w} x {h} at {ox}, {oy} of {cw} x {ch}, factor {f:.4f}')

if __name__ == '__main__':
    k = float(sys.argv[4]) if len(sys.argv) > 4 else 1; out = sys.argv[5] if len(sys.argv) > 5 else HER
    c = dict(zip(('bath_1', 'bath_tell', 'bath_spotted'), map(cut, sys.argv[1:4]))); b = c['bath_1']; f = W / (b[4] - b[3] + 1); tall = b[2] - b[1] + 1
    for n, x in c.items(): put(n, x, f * k * (1 if n == 'bath_1' else tall / (x[2] - x[1] + 1)), k, out)
    if k == 1: put('bath_focus', b, f * 2.4, 2.4, out)
