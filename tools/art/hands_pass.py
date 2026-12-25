#!/usr/bin/env python3
"""The pictures of the scenes that wait for a night (claude/loot-night-lotion-photos-tights.md, #634 to #636): the approved page's (lotion-photos-tights.zip, ready_2x: twice the game's size) baked to the grid, no dither, one set of 48
colours a scene, so a cut never flickers. AI PLACEHOLDERS, Paweł redraws each one. Into src/assets/hands/placeholder.
  photo_1, photo_2, photo_3   606 x 330: the three poses        photo_grab   1212 x 660, twice the grid, for the camera: "My turn!"
  tights_off      606 x 330: bare legs, the room behind everything        tights_on    the same with the tights, face and all as in off; only what lies past the hem is taken from it
  tights_mask     606 x 330, black and white: where the tights themselves are (the hem's lines stay on them)
  tights_f_on, _laugh, _free   76 x 76 at 367, 46: her face        tights_toes   123 x 115 at 57, 64, three in a row: the upper foot's toes spread, the lower's, both
  tights_cloth    320 x 96, cut out: the stretched cloth, its left end at her toes, its right end in his hand        tights_ball    680 x 440, cut out: the cloth that hits his face
  lotion_dry, lotion_oil    606 x 330: her back dry, and lotioned        lotion_skin    606 x 330, black and white: her back        lotion_gloss    606 x 330, grey: the light that moves over it
  lotion_f_cold, _melt, _knows    90 x 86 at 122, 126: her face
   python3 -I tools/art/hands_pass.py <ready_2x folder> [photo tights lotion]"""
import sys, os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lean_rooms_pass import palette
from tease_pass import snap
OUT = os.path.join(HERE, '..', '..', 'src/assets/hands/placeholder'); R = sys.argv[1]; WHAT = sys.argv[2:] or ['photo', 'tights', 'lotion']; os.makedirs(OUT, exist_ok=True)
G = (606, 330)
def big(k): return np.asarray(Image.open(f'{R}/{k}.png').convert('RGB'))
def half(a): return np.asarray(Image.fromarray(a).resize((a.shape[1] // 2, a.shape[0] // 2), Image.LANCZOS))
def save(a, p, n): o = Image.fromarray(snap(a, p)); o.putpalette(p.tobytes()); f = f'{OUT}/{n}.png'; o.save(f, optimize=True); print(n, a.shape[1], 'x', a.shape[0], os.path.getsize(f) // 1024, 'KB')
def photo():
    A = {k: half(big(f'p_{k}')) for k in (1, 2, 3)}; g = big('p_grab'); p = palette(np.concatenate([a.reshape(-1, 3) for a in A.values()] + [half(g).reshape(-1, 3)])[None])
    for k, a in A.items(): save(a, p, f'photo_{k}')
    save(g, p, 'photo_grab')
def rgba(k): return Image.open(f'{R}/{k}.png').convert('RGBA')
def over(base, *lay):   # a soft-edged patch laid on the whole picture, at twice the grid
    im = Image.fromarray(base).convert('RGBA')
    for k, xy in lay: q = Image.new('RGBA', im.size); q.paste(rgba(k), xy); im = Image.alpha_composite(im, q)
    return np.asarray(im.convert('RGB'))
def tights():
    off = big('t_off'); F = (367, 46, 443, 122); T = (57, 64, 180, 179); cut = lambda a, b: half(a)[b[1]:b[3], b[0]:b[2]]
    A = {'off': half(off), 'on': half(over(off, ('t_wide', (0, 0))))}; f = {k: cut(over(off, (f'f_t_{k}', (733, 92))), F) for k in ('on', 'laugh', 'free')}
    t = np.concatenate([cut(over(off, *q), T) for q in ([('w_up', (200, 128))], [('w_low', (114, 200))], [('w_up', (200, 128)), ('w_low', (114, 200))])], 1)
    C, B = np.asarray(rgba('t_cloth')), np.asarray(rgba('t_ball')); solid = lambda a: a[a[..., 3] > 250][:, :3]
    p = palette(np.concatenate([a.reshape(-1, 3) for a in (*A.values(), *f.values(), t)] + [solid(C)[::3], solid(B)[::8]])[None])
    for k, a in A.items(): save(a, p, f'tights_{k}')
    for k, a in f.items(): save(a, p, f'tights_f_{k}')
    save(t, p, 'tights_toes'); m = np.asarray(rgba('t_legs').resize(G, Image.BOX))[..., 3] >= 128; Image.fromarray((m * 255).astype(np.uint8)).convert('1').save(f'{OUT}/tights_mask.png', optimize=True)
    Image.fromarray(np.dstack([p[snap(C[..., :3], p)], C[..., 3]])).save(f'{OUT}/tights_cloth.png', optimize=True); b = B[..., 3] >= 128; Image.fromarray(np.dstack([p[snap(B[..., :3], p)] * b[..., None], (b * 255).astype(np.uint8)])).save(f'{OUT}/tights_ball.png', optimize=True)
    print('mask, cloth, ball', [os.path.getsize(f'{OUT}/tights_{k}.png') // 1024 for k in ('mask', 'cloth', 'ball')], 'KB')
def lotion():
    dry = big('l_dry'); F = (122, 126, 212, 212); A = {'dry': half(dry), 'oil': half(big('l_shine2'))}; f = {k: half(over(dry, (f'f_l_{k}', (244, 252))))[F[1]:F[3], F[0]:F[2]] for k in ('cold', 'melt', 'knows')}
    gl = np.asarray(rgba('l_gloss').split()[3].resize(G, Image.BOX)) / 255.; lit = [np.clip(A['oil'][gl > .25] + gl[gl > .25][:, None] * 48 * k, 0, 255).astype(np.uint8) for k in (.95, .6, .3)]   # the light at its strongest and on its way, so her skin stays skin under it and never takes the lamp's yellow
    p = palette(np.concatenate([a.reshape(-1, 3) for a in (*A.values(), *f.values())] + lit * 4)[None])
    for k, a in A.items(): save(a, p, f'lotion_{k}')
    for k, a in f.items(): save(a, p, f'lotion_f_{k}')
    al = lambda k: np.asarray(rgba(k).split()[3].resize(G, Image.BOX)); Image.fromarray((al('l_skin') >= 128).astype(np.uint8) * 255).convert('1').save(f'{OUT}/lotion_skin.png', optimize=True); Image.fromarray(al('l_gloss')).save(f'{OUT}/lotion_gloss.png', optimize=True)
for w in WHAT: globals()[w]()
