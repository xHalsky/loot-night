#!/usr/bin/env python3
"""The pictures of the scenes that wait for a night (claude/loot-night-lotion-photos-tights.md, #634 to #636): the approved page's (lotion-photos-tights.zip, ready_2x: twice the game's size) baked to the grid, no dither, one set of 48
colours a scene, so a cut never flickers. AI PLACEHOLDERS, Paweł redraws each one. Into src/assets/hands/placeholder.
  photo_1, photo_2, photo_3   606 x 330: the three poses        photo_grab   1212 x 660, twice the grid, for the camera: "My turn!"
   python3 -I tools/art/hands_pass.py <ready_2x folder> [photo tights lotion]"""
import sys, os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lean_rooms_pass import palette
from tease_pass import snap
OUT = os.path.join(HERE, '..', '..', 'src/assets/hands/placeholder'); R = sys.argv[1]; WHAT = sys.argv[2:] or ['photo', 'tights', 'lotion']; os.makedirs(OUT, exist_ok=True)
G = (606, 330)
def big(k): return np.asarray(Image.open(f'{R}/{k}.png').convert('RGB'))
def half(a): return np.asarray(Image.fromarray(a).resize((a.shape[1] // 2, a.shape[0] // 2), Image.LANCZOS))
def save(a, p, n): o = Image.fromarray(snap(a, p)); o.putpalette(p.tobytes()); f = f'{OUT}/{n}.png'; o.save(f, optimize=True); print(n, a.shape[1], 'x', a.shape[0], os.path.getsize(f) // 1024, 'KB')
def photo():
    A = {k: half(big(f'p_{k}')) for k in (1, 2, 3)}; g = big('p_grab'); p = palette(np.concatenate([a.reshape(-1, 3) for a in A.values()] + [half(g).reshape(-1, 3)])[None])
    for k, a in A.items(): save(a, p, f'photo_{k}')
    save(g, p, 'photo_grab')
for w in WHAT: globals()[w]()
