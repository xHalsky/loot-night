#!/usr/bin/env python3
"""The towel's pictures (claude/loot-night-towel.md, #629): the approved page's (towel.zip, ready_2x: twice the game's size) baked to the grid, no dither. AI PLACEHOLDERS, Paweł redraws each one.
Two sets of 48 colours, so nothing flickers when a picture changes: the bath with the towel and the foam, and her on the rim.
  towel_ask, towel_rise, towel_catch   606 x 330: her open hand; "Seriously?"; she has it in one fist
  towel_prop      141 x 321, cut out: the towel from its pinched corner, at 107, 11
  towel_wave      750 x 540, cut out: the foam that comes up over him
  towel_smile, towel_laugh    776 x 651, from 150, 9 of the picture at half size: only what the camera's tilt passes over (the whole picture is never shown)
   python3 -I tools/art/towel_pass.py <ready_2x folder>"""
import sys, os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lean_rooms_pass import palette
from tease_pass import snap
OUT = os.path.join(HERE, '..', '..', 'src/assets/scenes/placeholder'); R = sys.argv[1]
def rgb(k, size): return np.asarray(Image.open(f'{R}/{k}.png').convert('RGB').resize(size, Image.LANCZOS))
def cut(k, size):   # colours weighted by their alpha, so no edge takes the empty's black
    a = np.asarray(Image.open(f'{R}/{k}.png').convert('RGBA')).astype(np.float32); al = a[..., 3:] / 255; f = lambda x: np.asarray(Image.fromarray(x.astype(np.float32)).resize(size, Image.BOX)); A = f(al[..., 0])
    return np.stack([f(a[..., i] * al[..., 0]) / np.maximum(A, 1e-3) for i in range(3)], -1).clip(0, 255).round().astype(np.uint8), A >= .5
def save(a, p, n, m=None):
    ix = snap(a, p); o = Image.fromarray(ix if m is None else np.where(m, ix, len(p)).astype(np.uint8)); o.putpalette(p.tobytes() + b'\0\0\0'); f = f'{OUT}/towel_{n}.png'; o.save(f, optimize=True, **({} if m is None else {'transparency': len(p)})); print(n, a.shape[1], 'x', a.shape[0], os.path.getsize(f) // 1024, 'KB')
A = {k: rgb(k, (606, 330)) for k in ('ask', 'rise', 'catch')}; T, Tm = cut('towel', (141, 321)); W, Wm = cut('wave', (750, 540))
E = np.pad(Tm, 1); T[Tm & ~(E[:-2, 1:-1] & E[2:, 1:-1] & E[1:-1, :-2] & E[1:-1, 2:])] = (112, 92, 118)   # its thin line came through in dashes: one whole pixel all the way round
p = palette(np.concatenate([a.reshape(-1, 3) for a in A.values()] + [T[Tm], W[Wm][::4]])[None])
for k, a in A.items(): save(a, p, k)
save(T, p, 'prop', Tm); save(W, p, 'wave', Wm)
B = {k: rgb(k, (1174, 660))[9:660, 150:926] for k in ('smile', 'laugh')}; p = palette(np.concatenate(list(B.values())))
for k, a in B.items(): save(a, p, k)
