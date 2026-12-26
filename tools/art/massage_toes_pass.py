#!/usr/bin/env python3
"""Where her toes give under his thumb (#647; claude/loot-night-massage-feel.md): one mask a pose he can rub a toe in, off the baked pictures (massage_pass.py first). The design chat's toe_mask.py, for every pose.
  rub_<s>_toes   668 x 330 a pose, stacked in RUB_TOES' order (data/massage.ts): red which toe (number x 20: the bedroom's upper foot 1 to 5, its lower 6 to 10, the bath's 1 to 5, big toe first), green how
                 much it gives, 0 at its drawn outline and its root, so only the toe under his thumb moves. A toe keeps its number when it curls. The places are set by hand for these pictures.
   python3 -I tools/art/massage_toes_pass.py [preview folder]"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as N
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src/assets/scenes/placeholder')
UP = [(1, 237, 47, 20, 28, 15), (2, 268, 49, 12, 16, 20), (3, 281.5, 62, 11, 14, 20), (4, 290.5, 79, 10.5, 12, 20), (5, 296, 97, 10, 12, 15)]   # number, x, y, rx, ry, lean in degrees
LOW = [(6, 343, 127, 15, 28, -5), (7, 321, 126.5, 11, 15, 10), (8, 304, 139.5, 11, 14, 15), (9, 287.5, 154.5, 13, 11, 0), (10, 276, 174, 12, 13, 20)]
POSES = {'bed': [('base', UP + LOW), ('curlu', LOW), ('curll', UP)],   # curled, he is on the other foot
         'bath': [('base', [(1, 345, 72, 15, 30, -5), (2, 320, 64, 10, 19, 6), (3, 303, 72, 10, 16, 10), (4, 285, 82, 10, 15, 25), (5, 267, 99, 11, 14, 30)]),
                  ('curl', [(1, 353, 94, 19, 20, 0), (2, 324, 83, 13, 18, -45), (3, 306, 88, 12, 19, -45), (4, 289, 97, 12, 19, -50), (5, 276, 111, 12, 15, -50)])]}
y, x = np.mgrid[:330, :668]
for s, poses in POSES.items():
    out = []; foot = np.asarray(Image.open(f'{OUT}/rub_{s}_give.png').convert('RGB'))[:330, :, 2] > 120
    for pose, toes in poses:
        b = np.asarray(Image.open(f'{OUT}/rub_{s}_{pose}.png').convert('RGB')).astype(int); D = []
        for _, cx, cy, rx, ry, a in toes:
            t = np.radians(a); u = (x - cx) * np.cos(t) + (y - cy) * np.sin(t); v = -(x - cx) * np.sin(t) + (y - cy) * np.cos(t); D.append(np.hypot(u / rx, v / ry))
        D = np.array(D); near = D.argmin(0); free = (foot if (s, pose) != ('bath', 'curl') else b[..., 0] - b[..., 2] > 14) & (b.sum(2) > 300) & (D.min(0) < 1.12); own = np.zeros((330, 668), int); w = np.zeros((330, 668))
        for k, (num, cx, cy, *_) in enumerate(toes):
            m = N.binary_fill_holes(N.binary_opening(free & (near == k))); lab, _n = N.label(m); at = lab[int(cy), int(cx)]; assert at, (s, pose, num); m = lab == at
            own[m] = num; e = np.clip((N.distance_transform_edt(m) - 1) / (6 if num in (1, 6) else 4.5), 0, 1); w = np.maximum(w, e * e * (3 - 2 * e)); print(s, pose, num, 'px', m.sum())
        out.append(np.dstack([own * 20, w * 255, own * 0]).astype('uint8'))
        if len(sys.argv) > 1:
            c = np.random.default_rng(5).integers(40, 255, (12, 3)); a = (w * .7)[..., None]; box = (190, 10, 400, 210) if s == 'bed' else (240, 30, 390, 160)
            im = Image.fromarray((b * (1 - a) + c[own] * a).astype('uint8')).crop(box); im.resize((im.width * 4, im.height * 4), 0).save(f'{sys.argv[1]}/toes_{s}_{pose}.png')
    Image.fromarray(np.concatenate(out)).save(f'{OUT}/rub_{s}_toes.png', optimize=True); print(f'rub_{s}_toes', os.path.getsize(f'{OUT}/rub_{s}_toes.png'), 'bytes')
