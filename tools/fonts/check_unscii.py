#!/usr/bin/env python3
"""The baked u16 and u8 faces against Unscii's own bitmaps (0.366.0): every ASCII glyph in src/assets/glyphs/<face>.png sits
in its 8 x 16 (8 x 8) cell exactly as fontfiles/unscii-16.hex (-8.hex) draws it, 8 px advance. The hex lines are kept here
(tools/fonts/unscii-*-ascii.hex, public domain, from github.com/viznut/unscii). Run: python3 tools/fonts/check_unscii.py"""
import json, os, sys
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fail = 0
for face, rows in (('u16', 16), ('u8', 8)):
    J = json.load(open(os.path.join(ROOT, 'src/assets/glyphs', face + '.json')))
    A = Image.open(os.path.join(ROOT, 'src/assets/glyphs', face + '.png')).convert('L')
    hexd = {int(l.split(':')[0], 16): l.strip().split(':')[1] for l in open(os.path.join(ROOT, 'tools/fonts', f'unscii-{rows}-ascii.hex'))}
    bad = []
    for e in J['glyphs']:
        cell = [[0] * 8 for _ in range(rows)]
        for j in range(e['h']):
            for i in range(e['w']):
                if A.getpixel((e['ax'] + i, e['ay'] + j)) > 127: cell[rows + e['top'] + j][e['ox'] + i] = 1
        d = hexd.get(e['cp'])
        want = [[(int(d[r * 2:r * 2 + 2], 16) >> (7 - x)) & 1 for x in range(8)] for r in range(rows)] if d else None
        if cell != want or e['adv'] != 8: bad.append(e['ch'])
    ok = not bad and len(J['glyphs']) == 95
    fail += not ok
    print(('ok  ' if ok else 'FAIL') + f' {face}: {len(J["glyphs"])} glyphs, each as the hex draws it' + ('' if ok else f' (differ: {bad[:10]})'))
sys.exit(1 if fail else 0)
