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
Batch 4 (0.259.0, #366; lean_cut/ and bath_cut/ in GF_batch_4.zip):
  mirror_brush, _creme, _bun, _tell, _spotted (the routine at the mirror, standing in the sheet mask's slot): head top to soles = her full
    height at the bathroom spot from the second stop, 205 px (2148, 2148, 2195, 2133, 2133 src px)
  mirror_focus: 2.4 x mirror_creme, its top 340 rows kept (the cut at the bottom, 'frame': 152 rows under it, 9.3 u of her 30)
  mirror_her (her reflection in the hall mirror, the rig's mirrorMask spot (15, 64.5) reflected across y 108): her full height at that
    distance from the mirror stop, 650 x 30 / 143.4 = 136 px (2169 src px); mirror_her_focus: the focus lens, 1560 x 30 / 143.4 = 326 px
  bath_focus: 2.4 x bath_1 on the whole canvas (not cropped, so the foam's bottom edge stays the last row): 0.092 x 2.4 of bath_cut's
    1336 x 1507. All three bath pictures
    are tools/art/bath_wet_pass.py's since 0.403.0 (#574, her hair wet); don't run bath_focus here.
Batch 5 (watching her H3, #480; GF_batch_5.zip, green-screen JPEGs keyed by tools/art/key_green.py first): yoga's six poses, each with
  its own tell. Sized by her leg length, hip joint to heel along the leg, matched to the same landmarks measured on the built sprites
  (yoga_tell 76 px standing, yoga_2 80, yoga_3 67), so each tell matches its pose's stage picture:
  yoga_warrior 76 px over 830 src px; yoga_tell_warrior (yoga_warrior_curious) 76 / 1080
  yoga_dog (yoga_downward_dog) 76 / 1141; yoga_tell_dog (yoga_downward_dog_curious) 76 / 931
  yoga_bridge 76 / 1200 (thigh and shin); yoga_tell_bridge (yoga_bridge_curious) 76 / 981
  yoga_tell_sit (yoga_sitting_curious; pose 4 is yoga_2): heel to seat 80 / 1621; yoga_tell_lie (yoga_laying_curious; pose 6 is yoga_3): 67 / 977
   python3 tools/art/her_lean_pass.py --only yoga_warrior,yoga_dog,yoga_bridge,yoga_tell_ <batch 5's keyed folder>
Batch 6 (2026-12-23, green-screen JPEGs keyed by tools/art/key_green.py first): kitchen_2 (on tiptoe, replaces batch 2's), 646 px over 2035
  src px, crown to toes; kitchen_tell_empty and kitchen_spotted_empty (no mug), one scale for both, 667 px over 2286 (one body: a tuft of
  hair stands higher in spotted).
   python3 tools/art/her_lean_pass.py --only kitchen_2,kitchen_tell_empty,kitchen_spotted_empty <batch 6's keyed folder>
   python3 tools/art/her_lean_pass.py <batch 1's lean_cutouts_fullres> <batch 2's lean_cut>   (writes src/assets/her/placeholder/her_lean_*.png;
   a cutout is looked for in each folder in turn)
   python3 tools/art/her_lean_pass.py --only mirror_,bath_focus <batch 4's lean_cut> <batch 4's bath_cut>   (only the names starting so)"""
import sys, os, json, itertools, numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_polaroids import to_lab
H = 158
SIZE = {'yoga_1': H / 1853, 'yoga_spotted': H / 2107, 'yoga_2': H / 3130, 'yoga_3': H / 2450, 'yoga_focus': 2.4 * H / (3130 * 1.35),
        'couch_1': 22 / 480, 'couch_2': 22 / 645, 'couch_3': 22 / 387, 'couch_spotted': 22 / 554, 'couch_focus': 2.4 * 22 / 1068,
        'yoga_tell': H / 2153,
        'kitchen_1': 667 / 2288, 'kitchen_2': 646 / 2035, 'kitchen_tell_empty': 667 / 2286, 'kitchen_spotted_empty': 667 / 2286, 'kitchen_3': 675 / 2286, 'kitchen_tell': 667 / 2283, 'kitchen_spotted': 667 / 2287,
        'kitchen_focus': 2.4 * 646 / 2019 / 2.0,
        'mask_1': 168 / 2159, 'mask_2': 168 / 2081, 'mask_3': 168 / 2081, 'mask_tell': 168 / 2107, 'mask_spotted': 168 / 2081,
        'mask_focus': 2.4 * 168 / 2081 / 2.75,
        'mirror_brush': 205 / 2148, 'mirror_creme': 205 / 2148, 'mirror_bun': 205 / 2195, 'mirror_tell': 205 / 2133, 'mirror_spotted': 205 / 2133,
        'mirror_focus': 2.4 * 205 / 2148, 'mirror_her': 136 / 2169, 'mirror_her_focus': 326 / 2169, 'bath_focus': 2.4 * 0.092,
        'yoga_warrior': 76 / 830, 'yoga_tell_warrior': 76 / 1080, 'yoga_dog': 76 / 1141, 'yoga_tell_dog': 76 / 931,
        'yoga_bridge': 76 / 1200, 'yoga_tell_bridge': 76 / 981, 'yoga_tell_sit': 80 / 1621, 'yoga_tell_lie': 67 / 977}
SRC = {'mirror_focus': 'mirror_creme', 'mirror_her_focus': 'mirror_her', 'bath_focus': 'bath_1',
       'yoga_tell_warrior': 'yoga_warrior_curious', 'yoga_dog': 'yoga_downward_dog', 'yoga_tell_dog': 'yoga_downward_dog_curious',
       'yoga_tell_bridge': 'yoga_bridge_curious', 'yoga_tell_sit': 'yoga_sitting_curious', 'yoga_tell_lie': 'yoga_laying_curious'}   # a focus cut from another picture's cutout
KEEP_ROWS = {'mirror_focus': 340}   # the close-up cut at the bottom ('frame')
WHOLE = {'bath_focus'}   # the canvas kept whole (not cropped to her): the foam's bottom edge is its last row

def resize(rgba, f):   # area downscale of a premultiplied cutout (gfpass.resize)
    a = rgba[..., :3].astype(np.float32); al = rgba[..., 3].astype(np.float32) / 255
    h, w = al.shape; nw, nh = max(1, round(w * f)), max(1, round(h * f))
    pre = np.dstack([a * al[..., None], al * 255]).astype(np.float32)
    out = np.dstack([np.asarray(Image.fromarray(pre[..., i]).resize((nw, nh), Image.BOX)) for i in range(4)]); al2 = out[..., 3] / 255
    return np.where(al2[..., None] > 1e-3, out[..., :3] / np.maximum(al2[..., None], 1e-3), 0), al2

def main(*args):
    args = list(args); only = None
    if args and args[0] == '--only': only = args[1].split(','); args = args[2:]
    srcs = args
    hexes = json.load(open(os.path.join(ROOT, 'docs/design/her-sprites-palette.json')))
    PAL = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in hexes], float); K = len(PAL); lab_pal = to_lab(PAL)
    cands = [(i, i) for i in range(K)] + [(i, j) for i, j in itertools.combinations(range(K), 2) if np.linalg.norm(lab_pal[i] - lab_pal[j]) <= 22]
    cl = np.array([(lab_pal[i] + lab_pal[j]) / 2 for i, j in cands]); pen = np.array([0 if i == j else 6.0 for i, j in cands])
    out_dir = os.path.join(ROOT, 'src/assets/her/placeholder')
    for n, f in SIZE.items():
        if only and not any(n.startswith(o) for o in only): continue
        sn = SRC.get(n, n); src = next(d for d in srcs if os.path.exists(os.path.join(d, sn + '.png')))
        rgba = np.asarray(Image.open(os.path.join(src, sn + '.png')).convert('RGBA'))
        if n not in WHOLE: ys, xs = np.where(rgba[..., 3] > 127); rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        rgb, a = resize(rgba, f)
        if n in KEEP_ROWS: rgb, a = rgb[:KEEP_ROWS[n]], a[:KEEP_ROWS[n]]
        L = to_lab(rgb); h, w, _ = L.shape
        best = (np.linalg.norm(L[:, :, None] - cl[None, None], axis=-1) + pen).argmin(-1)
        out = np.zeros((h, w, 4), np.uint8)
        for y in range(h):
            for x in range(w):
                i, j = cands[best[y, x]]; out[y, x, :3] = PAL[i] if (i == j or (x + y) % 2 == 0) else PAL[j]
        out[..., 3] = np.where(a >= 0.5, 255, 0)
        Image.fromarray(out).save(os.path.join(out_dir, f'her_lean_{n}.png'))
        print(f'her_lean_{n}.png {w} x {h}')

if __name__ == '__main__': main(*sys.argv[1:])
