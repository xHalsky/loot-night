#!/usr/bin/env python3
"""Her on the couch, redrawn for the flat living room (Paweł, 2026-12-23, 18:17 and 20:15): his cutouts lie on the living room's own 2986 x 1280,
so the room's scale (480 of 1280) puts her where he did, at the size he gave her. Her shared 24; A2's tube top flat rose as in her other pink pictures.
AI placeholders; never run on his final art. Replaces fakeout_pass.py's A1 and A2 (green screens, set by the couch's measure).
  A1 (her back) and A1_tell (her head turned, she heard something): behind the couch, cut along the couch back's own outline in the room's picture, column by column, so the outline stays whole.
  A2 (turned round): in front of it, her forearms and the bowl on its top; the sketch lines left round her elbows are taken off.
  couch_2 (the normal night's second picture, her elbow on the couch's back): in front of it like A2, her tee hangs over its edge.
  couch_1 (her back) and couch_spotted (looking round at him): behind the couch, as A1.
  bowl (the normal night's snack bowl, where he put it on the couch's back): lean_couch_bowl.png.
   python3 tools/art/fake_couch_pass.py [a1=<A1_fakeout.png>] [a2=<A2_fakeout.png>] [tell=<A1_fakeout_tell.png>] [couch1=<couch_2_new_2.png>] [couch2=<couch_2_new.png>] [spotted=<couch_2_new_spotted.png>] [bowl=<A3_bowl.png>]"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_polaroids import to_lab
from fakeout_pass import her_palette, her_snap, resize, HER, A2_TOP
F = 480 / 1280; SPOT = (300, 276)   # LEAN_SPOT.couch (data/leanFlat.ts): her anchor's point in the living room
TANS = np.array([(0xd6, 0xb5, 0x8f), (0xab, 0x86, 0x71), (0x81, 0x5b, 0x4e), (0x61, 0x45, 0x3b), (0xf1, 0xf2, 0xf6)]); SKIN, LINE = (0xf5, 0xbd, 0x9e), (0x1f, 0x1f, 0x23)   # all in her 24
ROOM = os.path.join(HER, '..', '..', 'scenes', 'placeholder', 'lean_room_living.png')

def couch_edge(x0, x1):   # the first row of the couch back's dark outline under the wall, for each column (the dip is where its two cushions meet)
    L = np.asarray(Image.open(ROOM).convert('RGB')).astype(float).mean(-1); e = np.array([270 + int(np.argmax(L[270:281, x] < 105)) for x in range(x0, x1)])
    return ndimage.median_filter(e, 5)

TEE = ('couch1', 'couch2', 'spotted')   # the normal night's: the white tee, no bowl in them
OUT = {'a1': 'her_lean_fakea_1', 'a2': 'her_lean_fakea_spotted', 'tell': 'her_lean_fakea_tell', 'couch1': 'her_lean_couch_1', 'couch2': 'her_lean_couch_2', 'spotted': 'her_lean_couch_spotted', 'bowl': 'lean_couch_bowl'}
for key, path in (q.split('=', 1) for q in sys.argv[1:]):
    name = OUT[key]
    a = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32).copy(); assert a.shape[:2] == (1280, 2986), (path, a.shape)
    r, g, b, al = (a[..., i] for i in range(4)); a2 = key == 'a2'; front = key in ('a2', 'couch2', 'bowl')
    if a2:
        top = (al > 200) & (r > g + 90) & (b > g + 25); top = ndimage.binary_closing(ndimage.binary_opening(top, iterations=2), iterations=2) & (a[..., :3].max(-1) > 110)
        a[top, :3] = A2_TOP
    if front:
        solid = al > 127; a[..., 3] = np.where(ndimage.binary_dilation(ndimage.binary_opening(solid, iterations=4), iterations=3) | (np.arange(1280)[:, None] < 640), al, 0)   # the sketch lines
    rgb, m = resize(a.clip(0, 255).astype(np.uint8), F)
    if not front:
        xs = np.where((m >= 0.5).any(0))[0]; e = couch_edge(xs.min(), xs.max() + 1)
        for x, y in zip(range(xs.min(), xs.max() + 1), e):
            if m[276, x] >= 0.5 and y > 277: m[277:y, x] = 1; rgb[277:y, x] = rgb[276, x]
            m[y:, x] = 0
    lab, k = ndimage.label(m >= 0.5, np.ones((3, 3))); sz = ndimage.sum(np.ones_like(m), lab, range(1, k + 1)); m = m * np.isin(lab, [i + 1 for i in range(k) if sz[i] > 60])
    ys, xs = np.where(m >= 0.5); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    c, ma = rgb[y0:y1, x0:x1], m[y0:y1, x0:x1]; im = her_snap(c, ma, her_palette([A2_TOP]) if a2 else her_palette(), x0, y0)
    # the popcorn in her 24's tans only (free, it took the skin's pinks)
    yy, xx = np.mgrid[y0:y1, x0:x1]; bowl = (xx >= (357 if front else 353)) & (yy < (260 if front else 257)) & (key not in TEE); gb, rg = c[..., 1] - c[..., 2], c[..., 0] - c[..., 1]
    corn = bowl & (c.max(-1) > 120) & (gb > 1.1 * rg) & (gb > 25); corn = ndimage.binary_closing(corn, iterations=2) & bowl & (c.max(-1) > 110)
    L = to_lab(c); tl = to_lab(TANS[None].astype(float))[0]; im[corn, :3] = TANS[np.linalg.norm(L[corn][:, None] - tl[None], axis=-1).argmin(-1)]
    # her outline whole: at this size his line came out dashed, with the cutout's pale edge in the gaps. The couch's edge (A1) has none of its own.
    on = im[..., 3] > 0; pad = np.pad(on, 1); inner = pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:]
    if not front:
        inner |= (yy >= 272) & pad[1:-1, :-2] & pad[1:-1, 2:]
        pale = (key not in TEE) & on & (im[..., :3].min(-1) > 140) & (im[..., 2] >= im[..., 0]) & (xx < 353) & ~((key == 'tell') & (xx > 305) & (yy < 215)); im[pale, :3] = SKIN
    if key == 'spotted':   # the warm light on her cheek's edge: her 24 have no warm white, it came out cold
        rim = on & (xx > 330) & (yy > 185) & (yy < 212) & (im[..., :3].min(-1) > 150); im[rim, :3] = SKIN
    im[on & ~inner, :3] = np.where(im[on & ~inner, :3].max(-1, keepdims=True) > 80, LINE, im[on & ~inner, :3])
    Image.fromarray(im).save(os.path.join(HER if key != 'bowl' else os.path.dirname(ROOM), name + '.png'))
    print(f'{name}.png {x1 - x0} x {y1 - y0} at {x0}, {y0}  anchor [{SPOT[0] - x0}, {SPOT[1] - y0}]')
