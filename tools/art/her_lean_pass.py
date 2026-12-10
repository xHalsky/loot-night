#!/usr/bin/env python3
"""Her lean-view sprites (0.239.0, #339; docs/design/her-sprites.md §4): the full-res cutouts from Paweł's batch (green key already
removed, transparent) set to their size for the lean camera and snapped to her shared 24 colours. Ported from the batch's run3.py
(the snap: a flat tone, or a 50% checker between two of the 24 closer than 22 in Lab; 1-bit alpha); the palette is NOT recomputed:
it is docs/design/her-sprites-palette.json, the same 24 as the doorway sprites. Never run on a finished sprite (no rescaling).

The sizes (src px -> grid px), measured against the lean camera (render/page/lean.js: f 650, the third stop, her at the yoga mat and
the couch d about 122 u, so her full height 30 u is 158 px; the focus framing is the lens x 2.4):
  yoga_1, yoga_spotted: head top to soles 158 px (1853 and 2107 src px of her standing)
  yoga_2 (sitting), yoga_3 (lying): her full height 158 px (3130 and 2450 src px, from her leg length heel to seat, 0.54 of her)
  yoga_focus: 2.4 x yoga_2 (the same pose, 1.35 x larger in its source)
  couch_1, _2, _3, _spotted: her hair mass 22 px wide (480, 645, 387, 554 src px), the rig's head being 24 px tall
  couch_focus: 2.4 x that (1068 src px)
Batch 2 (0.240.0, #341; lean_cut/ in GF_batch_2.zip):
  kitchen_1, _3, _tell, _spotted: head top to soles = her full height at the stage's spot from the first stop (667, 675, 667, 667 px;
    the kitchen is 2 m from the door, so the slit shows her from the waist up; 2288, 2286, 2283, 2287 src px of her)
  kitchen_2 (on tiptoe, reaching): 646 px over 2019 src px; kitchen_focus: 2.4 x kitchen_2 (the same pose, her hair 2.0 x larger)
  mask_1, _2, _3, _tell, _spotted: seated, head top to soles = 0.82 of her full height (the rig's seated head) at the bathroom spot
    from the second stop (205 px): 168 px (2159, 2081, 2081, 2107, 2081 src px)
  mask_focus: 2.4 x mask_2 (the sheet mask is 2.75 x wider in its source)
  yoga_tell: head top to soles 158 px (2153 src px)
  couch_tell is NOT made here: its full-res cutout keeps the couch's outlines; the batch's own 51 x 51 sprite (cut at the couch's top,
    its hair 24 px wide against the set's 22) is used as it is.
   python3 tools/art/her_lean_pass.py <batch 1's lean_cutouts_fullres> <batch 2's lean_cut>   (writes src/assets/her/placeholder/her_lean_*.png;
   a cutout is looked for in each folder in turn)"""
import sys, os, json, itertools, numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_polaroids import to_lab
H = 158
SIZE = {'yoga_1': H / 1853, 'yoga_spotted': H / 2107, 'yoga_2': H / 3130, 'yoga_3': H / 2450, 'yoga_focus': 2.4 * H / (3130 * 1.35),
        'couch_1': 22 / 480, 'couch_2': 22 / 645, 'couch_3': 22 / 387, 'couch_spotted': 22 / 554, 'couch_focus': 2.4 * 22 / 1068,
        'yoga_tell': H / 2153,
        'kitchen_1': 667 / 2288, 'kitchen_2': 646 / 2019, 'kitchen_3': 675 / 2286, 'kitchen_tell': 667 / 2283, 'kitchen_spotted': 667 / 2287,
        'kitchen_focus': 2.4 * 646 / 2019 / 2.0,
        'mask_1': 168 / 2159, 'mask_2': 168 / 2081, 'mask_3': 168 / 2081, 'mask_tell': 168 / 2107, 'mask_spotted': 168 / 2081,
        'mask_focus': 2.4 * 168 / 2081 / 2.75}

def resize(rgba, f):   # area downscale of a premultiplied cutout (gfpass.resize)
    a = rgba[..., :3].astype(np.float32); al = rgba[..., 3].astype(np.float32) / 255
    h, w = al.shape; nw, nh = max(1, round(w * f)), max(1, round(h * f))
    pre = np.dstack([a * al[..., None], al * 255]).astype(np.float32)
    out = np.dstack([np.asarray(Image.fromarray(pre[..., i]).resize((nw, nh), Image.BOX)) for i in range(4)]); al2 = out[..., 3] / 255
    return np.where(al2[..., None] > 1e-3, out[..., :3] / np.maximum(al2[..., None], 1e-3), 0), al2

def main(*srcs):
    hexes = json.load(open(os.path.join(ROOT, 'docs/design/her-sprites-palette.json')))
    PAL = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in hexes], float); K = len(PAL); lab_pal = to_lab(PAL)
    cands = [(i, i) for i in range(K)] + [(i, j) for i, j in itertools.combinations(range(K), 2) if np.linalg.norm(lab_pal[i] - lab_pal[j]) <= 22]
    cl = np.array([(lab_pal[i] + lab_pal[j]) / 2 for i, j in cands]); pen = np.array([0 if i == j else 6.0 for i, j in cands])
    out_dir = os.path.join(ROOT, 'src/assets/her/placeholder')
    for n, f in SIZE.items():
        src = next(d for d in srcs if os.path.exists(os.path.join(d, n + '.png')))
        rgba = np.asarray(Image.open(os.path.join(src, n + '.png')).convert('RGBA'))
        ys, xs = np.where(rgba[..., 3] > 127); rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        rgb, a = resize(rgba, f); L = to_lab(rgb); h, w, _ = L.shape
        best = (np.linalg.norm(L[:, :, None] - cl[None, None], axis=-1) + pen).argmin(-1)
        out = np.zeros((h, w, 4), np.uint8)
        for y in range(h):
            for x in range(w):
                i, j = cands[best[y, x]]; out[y, x, :3] = PAL[i] if (i == j or (x + y) % 2 == 0) else PAL[j]
        out[..., 3] = np.where(a >= 0.5, 255, 0)
        Image.fromarray(out).save(os.path.join(out_dir, f'her_lean_{n}.png'))
        print(f'her_lean_{n}.png {w} x {h}')

if __name__ == '__main__': main(*sys.argv[1:])
