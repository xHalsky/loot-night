#!/usr/bin/env python3
"""Her doorway sprites from Paweł's keyed cutouts (V2, the leave beat; docs/design/her-sprites.md): the doorway canvas (106 x 159), her
148 px tall from the top of her hair to the sole of her planted foot, that foot's sole on the feet line (row 154) and its centre on the
feet column (53), so the shadow sits under the foot that carries her; a lifted rear foot may reach below the line. Snapped to her
shared 24 colours (docs/design/her-sprites-palette.json, the lean pass's rule: a flat tone, or a 50% checker between two of the 24
closer than 22 in Lab), 1-bit alpha. Key the green JPEGs first with tools/art/key_green.py.
   python3 tools/art/her_door_pass.py <keyed folder>     (writes src/assets/her/placeholder/her_leaving.png and her_leaving_smile.png)
The planted foot: the lowest solid row among the columns left of PLANTED_X (src px), for the walking_out pair (the viewer-left foot, flat;
the right one is the rear foot, heel up, toes nearest the camera)."""
import sys, os, json, itertools, numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_polaroids import to_lab
from her_lean_pass import resize
W, H, FEET_ROW, FEET_COL, TALL = 106, 159, 154, 53, 148
JOBS = {'her_leaving': ('walking_out_neutral', 830), 'her_leaving_smile': ('walking_out_smile', 830)}   # id: (cutout, PLANTED_X)

def main(src):
    hexes = json.load(open(os.path.join(ROOT, 'docs/design/her-sprites-palette.json')))
    PAL = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in hexes], float); K = len(PAL); lab_pal = to_lab(PAL)
    cands = [(i, i) for i in range(K)] + [(i, j) for i, j in itertools.combinations(range(K), 2) if np.linalg.norm(lab_pal[i] - lab_pal[j]) <= 22]
    cl = np.array([(lab_pal[i] + lab_pal[j]) / 2 for i, j in cands]); pen = np.array([0 if i == j else 6.0 for i, j in cands])
    for out_id, (name, px) in JOBS.items():
        rgba = np.asarray(Image.open(os.path.join(src, name + '.png')).convert('RGBA')); solid = rgba[..., 3] > 127
        top = np.where(solid.any(1))[0].min()
        sole = np.where(solid[:, :px].any(1))[0].max()                       # the planted foot's sole
        fx = np.where(solid[sole - 30:sole + 1, :px].any(0))[0]; fcx = (fx.min() + fx.max()) / 2   # its centre
        f = TALL / (sole - top + 1)
        ys, xs = np.where(solid); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
        rgb, a = resize(rgba[y0:y1 + 1, x0:x1 + 1], f)
        oy = FEET_ROW - round((sole - y0 + 1) * f) + 1; ox = FEET_COL - round((fcx - x0) * f)
        L = to_lab(rgb); h, w, _ = L.shape
        best = (np.linalg.norm(L[:, :, None] - cl[None, None], axis=-1) + pen).argmin(-1)
        out = np.zeros((H, W, 4), np.uint8)
        for y in range(h):
            for x in range(w):
                Y, X = oy + y, ox + x
                if not (0 <= Y < H and 0 <= X < W) or a[y, x] < 0.5: continue
                i, j = cands[best[y, x]]; out[Y, X, :3] = PAL[i] if (i == j or (X + Y) % 2 == 0) else PAL[j]; out[Y, X, 3] = 255
        cut = (a >= 0.5).sum() - (out[..., 3] > 0).sum()
        Image.fromarray(out).save(os.path.join(ROOT, 'src/assets/her/placeholder', out_id + '.png'))
        print(f'{out_id}.png {W} x {H}: scale {f:.4f}, her {w} x {h} at ({ox}, {oy}), planted sole row {oy + round((sole - y0 + 1) * f) - 1}, cut off {cut} px')

if __name__ == '__main__': main(sys.argv[1])
