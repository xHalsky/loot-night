#!/usr/bin/env python3
"""Her tell on the couch (batch 2's couch_tell.jpg, green screen with the couch drawn in) at the closer view's size (#577). The green is keyed; from
the couch arms' top down she, her arm and the bowl are cut out by hand (KEEP, source px), because the couch's colours are too near the bowl's; cut at
the couch back's top edge under her. The bowl painted in and her hand in it go (#589: the room has Paweł's own bowl). 0.043 x CLOSE (the set's scale), her shared 24. AI placeholder.
   python3 tools/art/couch_tell_pass.py <couch_tell.jpg> [scale, 2.4 x the couch's FIT]"""
import sys, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fakeout_pass import her_palette, her_snap, classes, despill, HER
from her_lean_pass import CLOSE, FIT, resize
ARMS, CUT = 1524, 1856
KEEP = [[(195, 300), (632, 300), (629, 380), (580, 440), (548, 450), (546, 480), (220, 480), (222, 420), (200, 384)],   # half size, 900 down
        [(600, 380), (628, 378), (700, 330), (712, 308), (750, 310), (766, 350), (740, 380), (700, 385), (668, 425), (634, 480), (578, 480), (560, 441)],
        [(637, 362), (645, 345), (670, 336), (772, 336), (799, 350), (804, 365), (795, 400), (768, 438), (762, 452), (720, 456), (682, 452), (676, 436), (650, 395)]]
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); al = classes(a)[0].copy(); m = Image.new('1', (a.shape[1], a.shape[0]))
for p in KEEP: ImageDraw.Draw(m).polygon([(x * 2, y * 2 + 900) for x, y in p], fill=1)
al[ARMS:] *= np.asarray(m)[ARMS:]; al[CUT:] = 0
ys, xs = np.where(al > 0.5); f = 0.043 * (float(sys.argv[2]) if len(sys.argv) > 2 else CLOSE * FIT['couch_1'])
rgb, a2 = resize(np.dstack([despill(a), al * 255]).clip(0, 255).astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1], f)
im = her_snap(rgb, a2, her_palette()); yy, xx = np.mgrid[:im.shape[0], :im.shape[1]]
im[(yy > 95) & (xx > 113 - np.maximum(0, yy - 124) * 0.9)] = 0   # the bowl, her forearm and hand, right of her sleeve
lab, k = ndimage.label(im[..., 3] > 0, np.ones((3, 3))); im[lab != 1 + int(np.argmax(ndimage.sum(np.ones(lab.shape), lab, range(1, k + 1))))] = 0; im = im[:, :np.where(im[..., 3].any(0))[0].max() + 1]
Image.fromarray(im).save(os.path.join(HER, 'her_lean_couch_tell.png')); print(f'her_lean_couch_tell.png {im.shape[1]} x {im.shape[0]}, anchor column {round((615 - xs.min()) * f)}')
