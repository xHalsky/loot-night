#!/usr/bin/env python3
"""The bed ladder's pictures (claude/loot-night-bed-ladder.md, #625): the approved page's (bed-ladder.zip, ready_2x: twice the game's size) baked to the grid, no dither. AI PLACEHOLDERS, Paweł redraws each one.
Three sets of 48 colours, so nothing flickers when a picture changes: the lamp on, the moonlight, the morning.
  night_hair, night_awake     606 x 330, the lamp on                       night_dark, night_asleep, night_duvet, night_mine   606 x 330, moonlight
  night_lift                  15 frames of 160 x 134 side by side: her lock swings back, each drawn at 109, 55 over night_awake
  night_dark_2x               1212 x 660: the same as night_dark, for his lean in and back
  night_chest                 606 x 330, the morning
   python3 -I tools/art/bed_ladder_pass.py <ready_2x folder>"""
import sys, os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lean_rooms_pass import palette
from tease_pass import snap
OUT = os.path.join(HERE, '..', '..', 'src/assets/scenes/placeholder'); R = sys.argv[1]; LX, LY, LW, LH, N = 109, 55, 160, 134, 15
load = lambda k: Image.open(f'{R}/{k}.png').convert('RGB')
half = lambda im: np.asarray(im.resize((606, 330), Image.LANCZOS))
def save(a, p, n): o = Image.fromarray(snap(a, p)); o.putpalette(p.tobytes()); o.save(f'{OUT}/night_{n}.png', optimize=True); print(n, a.shape[1], 'x', a.shape[0], os.path.getsize(f'{OUT}/night_{n}.png') // 1024, 'KB')
awake, strip, F = load('awake'), load('lift'), []
for i in range(N): im = awake.copy(); im.paste(strip.crop((i * 317, 0, i * 317 + 317, 267)), (219, 110)); F.append(half(im)[LY:LY + LH, LX:LX + LW])
A = {'hair': half(load('hair')), 'awake': half(awake), 'lift': np.concatenate(F, 1)}; p = palette(np.concatenate([a.reshape(-1, 3) for a in A.values()])[None])
for k, a in A.items(): save(a, p, k)
A = {k: half(load(k)) for k in ('dark', 'asleep', 'duvet', 'mine')}; p = palette(np.concatenate(list(A.values()))); A['dark_2x'] = np.asarray(load('dark'))
for k, a in A.items(): save(a, p, k)
a = half(load('chest')); save(a, palette(a), 'chest')
