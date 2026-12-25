#!/usr/bin/env python3
"""The clasp's pictures (claude/loot-night-clasp.md, #631): the approved page's (clasp.zip, ready_2x: twice the game's size) baked to the grid. AI PLACEHOLDERS, Paweł redraws each one.
Three sets of 48 colours, so nothing flickers when a picture changes: her back close, her face, the whole picture.
  clasp_close       606 x 330: her back without the clasp            clasp_l, clasp_r   195 x 183, 151 x 182 at twice the grid: the band's two ends, cut out (they lean and slide, so they are read between their pixels)
  clasp_smile, clasp_ow, clasp_laugh    196 x 216: her face for the box
  clasp_wide, clasp_open, clasp_slow    606 x 330: the whole picture, closed and undone; in his T-shirt     clasp_wide_2x, clasp_open_2x   1212 x 682, for the camera
  clasp_blur        606 x 330: what he sees through the lace, a quarter darker, dithered            clasp_lace   820 x 521, cut out: `net` 0 drops the fine net and keeps the flowers
   python3 -I tools/art/clasp_pass.py <ready_2x folder> [net]"""
import sys, os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lean_rooms_pass import palette
from tease_pass import snap
OUT = os.path.join(HERE, '..', '..', 'src/assets/scenes/placeholder'); R = sys.argv[1]; NET = sys.argv[2] if len(sys.argv) > 2 else '1'
op = lambda k: Image.open(f'{R}/{k}.png'); rs = lambda im, s, box=None: np.asarray(im.convert('RGB').resize(s, Image.LANCZOS, box))
def save(a, p, n, m=None, ix=None):
    ix = snap(a, p) if ix is None else ix; o = Image.fromarray(ix if m is None else np.where(m, ix, len(p)).astype(np.uint8)); o.putpalette(p.tobytes() + b'\0\0\0'); f = f'{OUT}/clasp_{n}.png'; o.save(f, optimize=True, **({} if m is None else {'transparency': len(p)})); print(n, ix.shape[1], 'x', ix.shape[0], os.path.getsize(f) // 1024, 'KB')
# her back
C = rs(op('close'), (606, 330)); F = {k: np.asarray(op(k).convert('RGBA')) for k in 'LR'}; p = palette(np.concatenate([C.reshape(-1, 3)] + [a[a[..., 3] > 127][:, :3] for a in F.values()])[None]); save(C, p, 'close')
for k, a in F.items(): save(a[..., :3], p, k.lower(), a[..., 3] > 127)
# her face
A = {k: rs(op('f_' + k), (196, 216)) for k in ('smile', 'ow', 'laugh')}; p = palette(np.concatenate(list(A.values())))
for k, a in A.items(): save(a, p, k)
# the whole picture
V = (0, (1134 - 2016 * 330 / 606) / 2, 2016, (1134 + 2016 * 330 / 606) / 2); A = {'wide': rs(op('wide'), (606, 330), V), 'open': rs(op('open'), (606, 330), V), 'slow': rs(op('slow'), (606, 330))}; B = rs(op('blur'), (606, 330)) * .75
L = np.asarray(op('lace')).astype(np.float32); al = L[..., 3] / 255; f = lambda x: np.asarray(Image.fromarray(x).resize((820, 521), Image.BOX)); la = f(al); lc = (np.stack([f(L[..., i] * al) for i in range(3)], -1) / np.maximum(la, 1e-3)[..., None]).clip(0, 255).astype(np.uint8)
p = palette(np.concatenate([a.reshape(-1, 3) for a in A.values()] + [B[::3, ::3].reshape(-1, 3).astype(np.uint8), lc[la > .5][::9]])[None])
for k, a in A.items(): save(a, p, k)
for k in ('wide', 'open'): save(rs(op(k), (1212, 682)), p, k + '_2x')
by = np.array([[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22], [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]]) / 64 - .5
save((B + np.tile(by, (42, 76))[:330, :606, None] * 14).clip(0, 255), p, 'blur')
if NET == '0':   # the net is what falls away when the lace is opened by three pixels
    from PIL import ImageFilter
    s = Image.fromarray((al * 255).astype(np.uint8)); core = s.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(9)); la = np.where(f(np.asarray(core).astype(np.float32)) > 100, la, 0)
save(lc, p, 'lace', la > .5)
