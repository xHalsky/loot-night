#!/usr/bin/env python3
"""Batch 7 (2026-12-23; docs/design/lean-bedroom.md, #581): her in the bedroom for the lean's flat apartment. AI placeholders.
  Her: green-screen JPEGs keyed by tools/art/key_green.py first; the snap and the resize are her_lean_pass.py's. Each set is cropped to one shared canvas, so its
  pictures swap without moving her. The call: crown to soles seated = 0.82 of 379 = 311 px over 2053 src px. Reading: x 0.9, so her face
  and her hips are a little smaller than when she sits: she is further back on the bed (at x 1.12 she was bigger, Paweł 2026-12-23, 16:04).
  lean_room_asleep: the bedroom with the lamp off and her asleep in it, a whole room; 48 colours of its own, chosen with her box counted ten times over (a plain
  reduction turned her face grey). It lines up with lean_room_bedroom pixel for pixel.
  lean_bed_shadow: her shadow on the duvet when she reads, under her hips and her foot: the bedroom's own pixels darkened to 0.7 and snapped to its colours.
   python3 tools/art/bed_pass.py <keyed folder> <bed_asleep.jpg>"""
import sys, os, json, itertools, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_polaroids import to_lab
from her_lean_pass import resize
from lean_rooms_pass import palette
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); HER, SC = os.path.join(ROOT, 'src/assets/her/placeholder'), os.path.join(ROOT, 'src/assets/scenes/placeholder')
C = 311 / 2053; READ = (336, 164); HERBOX = (300, 238, 480, 335)   # reading's canvas in the bedroom (its top left); her asleep [x0, y0, x1, y1]
GROUPS = [(C, ['bed_call_1', 'bed_call_2', 'bed_tell', 'bed_spotted']), (C * 0.9, ['bed_read', 'bed_read_tell', 'bed_read_spotted'])]

def sprites(src):
    PAL = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in json.load(open(os.path.join(ROOT, 'docs/design/her-sprites-palette.json')))], float); K = len(PAL); lp = to_lab(PAL)
    cands = [(i, i) for i in range(K)] + [(i, j) for i, j in itertools.combinations(range(K), 2) if np.linalg.norm(lp[i] - lp[j]) <= 22]
    cl = np.array([(lp[i] + lp[j]) / 2 for i, j in cands]); pen = np.array([0 if i == j else 6.0 for i, j in cands]); cd = np.array(cands)
    for f, names in GROUPS:
        ims = {n: np.asarray(Image.open(os.path.join(src, n + '.png')).convert('RGBA')) for n in names}
        u = np.max([a[..., 3] > 127 for a in ims.values()], axis=0); ys, xs = np.where(u); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        for n, a in ims.items():
            rgb, al = resize(a[y0:y1, x0:x1], f); L = to_lab(rgb); h, w, _ = L.shape
            b = (np.linalg.norm(L[:, :, None] - cl[None, None], axis=-1) + pen).argmin(-1)
            yy, xx = np.mgrid[:h, :w]; pick = np.where((yy + xx) % 2 == 0, cd[b, 0], cd[b, 1])
            Image.fromarray(np.dstack([PAL[pick], np.where(al >= .5, 255, 0)]).astype(np.uint8)).save(os.path.join(HER, f'her_lean_{n}.png')); print(n, w, h)

def nearest(rgb, pal):
    P = to_lab(pal[None].astype(float))[0]; L = to_lab(rgb.astype(float)); return ((L[:, :, None] - P[None, None]) ** 2).sum(-1).argmin(-1)

def asleep(p):
    a = np.asarray(Image.open(p).convert('RGB').resize((853, 480), Image.LANCZOS)); x0, y0, x1, y1 = HERBOX; box = a[y0:y1, x0:x1].reshape(-1, 3)
    pal = palette(np.vstack([a.reshape(-1, 3)] + [box] * 10)[None]); o = Image.fromarray(nearest(a, pal).astype(np.uint8)); o.putpalette(pal.tobytes()); o.save(os.path.join(SC, 'lean_room_asleep.png')); print('asleep', o.size)

def shadow():
    room = np.asarray(Image.open(os.path.join(SC, 'lean_room_bedroom.png')).convert('RGB')); pal = np.unique(room.reshape(-1, 3), axis=0)
    al = np.asarray(Image.open(os.path.join(HER, 'her_lean_bed_read.png')))[..., 3] > 0; h, w = al.shape; bot = np.array([np.where(al[:, x])[0].max() if al[:, x].any() else -1 for x in range(w)])
    foot = [x for x in range(w) if bot[x] >= h - 6]; fx = (foot[0] + foot[-1]) / 2; hip = [x for x in range(w) if bot[x] >= h - 24 and x < foot[0] - 4]; hx, hy = (hip[0] + hip[-1]) / 2, max(bot[hip[0]:hip[-1] + 1])
    yy, xx = np.mgrid[:h + 8, :w]; m = np.zeros((h + 8, w), bool)
    for cx, cy, rx, ry in ((hx, hy - 1, (hip[-1] - hip[0]) / 2 + 12, 8), (fx, h - 2, (foot[-1] - foot[0]) / 2 + 9, 5)): m |= ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1
    X, Y = READ; r = room[Y:Y + h + 8, X:X + w]; out = np.dstack([pal[nearest(r * 0.7, pal)], np.where(m, 255, 0)]).astype(np.uint8); Image.fromarray(out).save(os.path.join(SC, 'lean_bed_shadow.png')); print('shadow', out.shape[1], out.shape[0], 'hips', hx, hy, 'foot', fx)

if __name__ == '__main__': sprites(sys.argv[1]); asleep(sys.argv[2]); shadow()
