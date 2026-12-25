#!/usr/bin/env python3
"""Her walking by on the hallway's runner through the webcam's crack (ui/door.ts drawHallway, #612): stand_neutral, 148 px, brought down to
FAR px head to sole. The hallway is a flat wall about two metres off, so she is a little smaller there, never a small figure at a corridor's end.
Her full-size cutout is not in the repo; with it, run her own pass instead. Nearest pixel: it keeps both eyes and her 24 colours (an average smears them).
   python3 tools/art/her_hall_far.py     (writes src/assets/her/placeholder/her_hallway_far.png; prints HALL_FEET.far)"""
import os, numpy as np
from PIL import Image
FAR = 118; P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src/assets/her/placeholder')
src = Image.open(os.path.join(P, 'her_stand_neutral.png')).convert('RGBA'); src = src.crop(src.getbbox())
out = src.resize((round(src.width * FAR / src.height), FAR), Image.NEAREST); out.save(os.path.join(P, 'her_hallway_far.png'))
ys, xs = np.where(np.asarray(out)[..., 3] > 127); fx = xs[ys > ys.max() - 12]   # both feet
print(f'{out.width} x {out.height}, feet [{round((fx.min() + fx.max()) / 2)}, {ys.max()}]')
