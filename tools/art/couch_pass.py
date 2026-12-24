#!/usr/bin/env python3
"""Her on the couch and the cuddle (claude/loot-night-couch-v2.md): Paweł's pictures exactly as sent, cut to size by him, brought to the grid 1:1, one shared set of colours a
group. AI PLACEHOLDERS (he redraws each one).
  couch/   seven faces, 410 x 242: Monday's opener and every evening. Outside her head all of them are couch_default's own pixels, so the 0.3 s dissolve changes only her
           face. couch_portrait 40 x 40: her card's face. couch_eyes_closed has no line yet: its source stays in tools/art/couch_src/.
  cuddle/  four, 492 x 360: the cuddle break.
  python3 tools/art/couch_pass.py <folder with couch/ and cuddle/>"""
import os, sys, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tease_pass import palette, snap, save
SRC = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 48
def load(f): return Image.open(os.path.join(SRC, f)).convert('RGB')
small = lambda im, w, h: np.asarray(im.resize((w, h), Image.LANCZOS))
FACES = ['default', 'smirk', 'tired', 'upset', 'laugh', 'teasing', 'sleepy']; HEAD = (160, 8, 290, 146)   # her head's box in all of them (checked: nothing else differs)
if __name__ == '__main__':
    P = {f: small(load(f'couch/couch_{f}.jpg'), 410, 242) for f in FACES}; x0, y0, x1, y1 = HEAD; base = P['default']
    for f, a in P.items():
        d = np.abs(a.astype(int) - base).max(-1); d[:y0] = d[y1:] = 0; d[:, :x0] = d[:, x1:] = 0; near = np.asarray(Image.fromarray(((d > 10) * 255).astype(np.uint8)).resize((410, 242)).convert('L')) > 0
        near |= np.roll(near, 1, 0) | np.roll(near, -1, 0) | np.roll(near, 1, 1) | np.roll(near, -1, 1); P[f] = np.where(near[..., None], a, base)
    por = small(load('couch/couch_default.jpg').crop((1070, 60, 1770, 760)), 40, 40)
    pal = palette(np.vstack([base] + [np.hstack([a[y0:y1, x0:x1]] * 3 + [a[y0:y1, x0:x0 + 20]]) for a in P.values()]), N)   # her faces count for more than the wall
    for f, a in P.items(): save(snap(a, pal), pal, 'couch_' + f)
    save(snap(por, pal), pal, 'couch_portrait')
    C = {f: small(load(f'cuddle/cuddle_{f}.jpg'), 492, 360) for f in ('smile', 'eyes_closed', 'annoyed', 'sleepy')}; pal = palette(np.vstack(list(C.values())), N)
    for f, a in C.items(): save(snap(a, pal), pal, 'cuddle_' + f)
