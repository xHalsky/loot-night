#!/usr/bin/env python3
"""The foot massage and the wine (claude/loot-night-massage.md, #621, #622): the approved prototype's pictures (massage.zip, ready_2x: twice the game's size) baked to the grid. AI PLACEHOLDERS, Paweł
redraws each one. No dither. Per scene three sets of 48 colours, so nothing flickers when a picture changes: the close pictures; her portraits; the opening pictures.
  rub_<s>_<pose>     668 x 330: the frame's 606 x 330 plus the room to pan
  rub_<s>_f_<face>   197 x 227: her portrait, 1.2% bigger than its window (195 x 225), so she can breathe by whole pixels; _f_closed_1..3 and _f_melt_1..3 lean in 1.7, 3.3 and 5% for the long stretch
  rub_<s>_wide       870 tall: all of her, for the way in (at its end one pixel of it is one of the grid)
  rub_<s>_open, rub_bath_wine, rub_bath_hold   606 x 330: the same pictures standing still
  rub_<s>_give       668 x 330 a pose, stacked: how much the skin may give (red the first foot, green the second), blue where a foot is
   python3 -I tools/art/massage_pass.py <ready_2x folder>"""
import sys, os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lean_rooms_pass import palette
from tease_pass import snap
OUT = os.path.join(HERE, '..', '..', 'src/assets/scenes/placeholder'); R = sys.argv[1]
S = {'bed': ('bedroom', ['base', 'splay', 'half', 'full', 'curlU', 'curlL', 'curlB', 'ow1', 'ow2'], ['watch', 'closed', 'melt', 'ouch', 'tickle', 'drowsy', 'asleep'], ['base', 'curlU', 'curlL', 'curlB'], 6),
     'bath': ('bath', ['base', 'splay', 'half', 'full', 'curl', 'ow1', 'ow2'], ['watch', 'closed', 'melt', 'ouch', 'tickle'], ['base', 'curl'], 0)}
def load(s, k): return Image.open(f'{R}/{S[s][0]}/{k}.png').convert('RGB')
def fit(im, w, h): return np.asarray(im.resize((w, h), Image.LANCZOS))
def save(a, p, n): o = Image.fromarray(snap(a, p)); o.putpalette(p.tobytes()); o.save(f'{OUT}/{n}.png', optimize=True); print(n, a.shape[1], 'x', a.shape[0], os.path.getsize(f'{OUT}/{n}.png') // 1024, 'KB')
for s, (d, poses, faces, gives, y0) in S.items():
    A = {k: fit(load(s, k), 668, 330) for k in poses}; p = palette(np.concatenate(list(A.values())))
    for k, a in A.items(): save(a, p, f'rub_{s}_{k.lower()}')
    def face(k, z):   # z: how much bigger than the window; the window keeps its place: the middle, and 70% of the growth above her
        im = load(s, 'f_' + k); w, h = round(195 * z), round(225 * z); a = fit(im, w, h); x, y = (w - 197) // 2, round((h - 227) * .7); return a[y:y + 227, x:x + 197]
    F = {k: face(k, 1.012) for k in faces}; p = palette(np.concatenate(list(F.values())))
    for k in ('closed', 'melt'):
        for i in (1, 2, 3): F[f'{k}_{i}'] = face(k, 1.012 + .05 * i / 3)
    for k, a in F.items(): save(a, p, f'rub_{s}_f_{k}')
    wide = load(s, 'wide'); W = fit(wide, round(wide.width * 870 / 1087), 870); k = 1932 / 606; still = lambda im, top=0: np.asarray(im.crop((0, round(top * .75), 1932, round(top * .75 + 330 * k))).resize((606, 330), Image.LANCZOS))
    O = {'wide': W, 'open': still(wide, y0), **({'wine': still(load(s, 'wine')), 'hold': still(load(s, 'hold'))} if s == 'bath' else {})}; p = palette(np.concatenate([a.reshape(-1, 3) for a in O.values()])[None])
    for n, a in O.items(): save(a, p, f'rub_{s}_{n}')
    M = np.asarray(Image.open(f'{R}/{d}/mask.png').resize((668, 330), Image.BOX))[..., 3]; G = [np.dstack([fit(load(s, 'm_' + k), 668, 330)[..., :2], M]) for k in gives]
    Image.fromarray(np.concatenate(G)).save(f'{OUT}/rub_{s}_give.png', optimize=True); print(f'rub_{s}_give', os.path.getsize(f'{OUT}/rub_{s}_give.png') // 1024, 'KB')
