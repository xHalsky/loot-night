#!/usr/bin/env python3
"""A morning's picture (#642: the yellow one, Paweł's morning_yellow.jpeg): the 16:9 file at 640 x 360 in 48 colours of its own, no dither, no repainting. AI PLACEHOLDER, Paweł redraws it.
   python3 -I tools/art/morning_pass.py <picture.jpg> <id> [out folder]"""
import sys, os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lean_rooms_pass import palette
from tease_pass import snap
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(HERE, '..', '..', 'src/assets/scenes/placeholder')
im = Image.open(sys.argv[1]).convert('RGB'); assert abs(im.width / im.height - 16 / 9) < 0.005, im.size
a = np.asarray(im.resize((640, 360), Image.LANCZOS)); p = palette(a); o = Image.fromarray(snap(a, p)); o.putpalette(p.tobytes()); f = f'{OUT}/{sys.argv[2]}.png'; o.save(f, optimize=True)
print(f, o.size, len(o.getcolors()), 'colours', os.path.getsize(f) // 1024, 'KB')
