#!/usr/bin/env python3
"""Her in the kitchen through the webcam's crack (the hallway picture, ui/door.ts): the lean's three kitchen stages at the size the code-drawn
her had there (72 grid px, head to soles), snapped to her shared 24 colours. Made from the finished lean sprites (667 px, a 9x reduction),
since the full-res cutouts are not in the repo; with them, run it on those instead.
   python3 tools/art/her_kitchen_far.py     (writes src/assets/her/placeholder/her_hall_kitchen_1.png to _3.png)
Prints each picture's feet: the column between her soles and the sole's row, for HALL_KITCHEN in data/herSprites.ts."""
import sys, os, json, itertools, numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_polaroids import to_lab
from her_lean_pass import resize
P = os.path.join(ROOT, 'src/assets/her/placeholder'); F = 72 / 667
hexes = json.load(open(os.path.join(ROOT, 'docs/design/her-sprites-palette.json')))
PAL = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in hexes], float); lp = to_lab(PAL)
for n in '123':
    rgb, a = resize(np.asarray(Image.open(os.path.join(P, f'her_lean_kitchen_{n}.png')).convert('RGBA')), F)
    best = np.linalg.norm(to_lab(rgb)[:, :, None] - lp[None, None], axis=-1).argmin(-1)   # flat tones only: a checker reads as noise at this size
    out = np.zeros((*a.shape, 4), np.uint8); out[..., :3] = PAL[best]; out[..., 3] = np.where(a >= 0.5, 255, 0)
    Image.fromarray(out).save(os.path.join(P, f'her_hall_kitchen_{n}.png'))
    ys, xs = np.where(out[..., 3] > 0); fx = xs[ys > ys.max() - 4]
    print(f'her_hall_kitchen_{n}.png {a.shape[1]} x {a.shape[0]}, feet [{round((fx.min() + fx.max()) / 2)}, {ys.max()}]')
