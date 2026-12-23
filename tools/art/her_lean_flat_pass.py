#!/usr/bin/env python3
"""One size for her in every room of the lean's flat apartment (claude/loot-night-lean-rooms.md): 379 px standing. The living room's
pictures already are; the kitchen's were 667, the bathroom's 492. Shrinks those built sprites once and snaps them to her 24 again.
A sharper cut comes from the full-size files (her_lean_pass.py and bath_wet_pass.py with these sizes). Run once, on 0.406.0's files."""
import sys, os, glob, json, itertools, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_polaroids import to_lab
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
PAL = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in json.load(open(R + '/docs/design/her-sprites-palette.json'))], float); P = to_lab(PAL[None])[0]
for set_, f in (('kitchen', 379 / 667), ('mask', 379 / 492), ('mirror', 379 / 492), ('bath', 379 / 492)):
    for p in sorted(glob.glob(f'{R}/src/assets/her/placeholder/her_lean_{set_}_*.png')):
        if 'mirror_her' in p: continue
        im = Image.open(p).convert('RGBa'); w, h = round(im.width * f), round(im.height * f)
        a = np.asarray(im.resize((w, h), Image.LANCZOS).convert('RGBA')).astype(float); L = to_lab(a[..., :3])
        o = np.zeros((h, w, 4), np.uint8); o[..., :3] = PAL[((L[:, :, None] - P[None, None]) ** 2).sum(-1).argmin(-1)]; o[..., 3] = np.where(a[..., 3] >= 128, 255, 0)
        Image.fromarray(o).save(p); print(os.path.basename(p), w, h)
