#!/usr/bin/env python3
"""The fakeouts' pictures (#527; claude/loot-night-fakeouts.md §3 revised, §4, §5c): Paweł's six AI placeholders to game sprites.
Every output is an AI placeholder listed in AI_PLACEHOLDERS (src/config/placeholders.ts); never run on his final art.

  A1, A2 (the lean at the couch, green screen with the couch drawn in; A2's tube top flat rose, her panel's pink, added to her 24 for
    it alone, Paweł 2026-12-21 12:22): keyed by colour (the green, then the couch's own pixels
    above its top edge, the bowl kept), cut at the couch back's top edge like the built couch frames (her_lean_pass.py). Sized by the
    built couch measure, her hair mass 22 px wide (A1's is 520 src px); A2 at A1's factor (the two share one couch in the source), so
    she doesn't change size between them. Both at CLOSE times that, the closer view's size (0.406.0). The anchor row (LEAN_ANCHOR 'couch')
    is the cut row: A1 where her shoulders go behind the couch, A2 under her forearms, so they rest on the game couch's top edge.
  D1 (the peek, green with a grey slab): keyed by colour (the green AND the slab), so her fingertips over the slab stay and draw over
    the game's door frame. Sized so her head matches D2's (D1 has no feet). The slab's left edge is the cut edge (CUT_COL in the
    printout), placed on the doorway's right edge like peek_around's.
  D2 (the jump, green; its white tube top flat rose like A2's, Paweł 12:27): the doorway sprites' standing measure, 148 px from the top of her hair to the sole of the foot she stands on,
    that sole on the feet line (row 154) and its centre on the feet column. Its canvas is wider than 106 (her arms reach past the
    doorway): the printout gives its width and feet column.
  B, B_preview (the photo and its bubble picture): B through selfie_pass's steps (3:4, 180 x 240, 24 colours from the picture);
    B_preview scaled whole to 54 px tall, the columns the ratio leaves over trimmed evenly from both sides (never her face), 74 x 54,
    in the photo's 24. Her face's skin in each gets FACE_COLOURS of its own (Paweł: her blush didn't read in 24; this photo only).
Her sprites (A, D) snap to her shared 24 colours (docs/design/her-sprites-palette.json; a flat tone or a 50% checker between two closer
than 22 in Lab), 1-bit alpha.
   python3 tools/art/fakeout_pass.py <folder with A1.jpg A2.jpg B.jpg B_preview.jpg D1.jpg D2.jpg>"""
import sys, os, json, itertools, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_polaroids import to_lab, levels, adaptive_palette, snap
from her_lean_pass import resize, CLOSE
from selfie_pass import crop_3_4

HER = os.path.join(ROOT, 'src/assets/her/placeholder'); SCN = os.path.join(ROOT, 'src/assets/scenes/placeholder')
A_HAIR, A_F = 520, 22 / 520            # A1's hair mass (src px) and the couch measure
A_FIT = 1.24                            # her face the size of every other lean picture's (her_lean_pass.py, FIT)
A2_TOP = (0xee, 0x66, 0x88)   # A2's and D2's tube top: rose, her panel's pink (render/page/her.js PC98[5]), the one colour added to her 24 for it
D2_TOP_BOX = (730, 1110, 830, 1040)   # D2's tube top (src px: x0, x1, y0, y1), found by its white rows 840 to 1020
A_CUT = {'A1': 1860, 'A2': 1918}       # the couch back's top edge under her (A1: her shoulders go behind it; A2: under her forearms)
A_BOWL = {'A1': [(1260, 1320, 1612, 1525), (1260, 1525, 1556, 1610)], 'A2': []}   # the bowl, kept whole
A2_BOWL = [(1205, 1620), (1215, 1590), (1260, 1562), (1365, 1550), (1470, 1562), (1518, 1590), (1527, 1622), (1515, 1670), (1480, 1730), (1440, 1765), (1440, 1785), (1400, 1792),
           (1330, 1792), (1292, 1785), (1292, 1762), (1240, 1710), (1212, 1660)]   # A2's by its outline (x 1.0612, below): in a box a corner of the couch came with it
DW, DH, FEET_ROW, TALL = 106, 159, 154, 148
# her eyes' centres (src px), read by hand off labelled close-ups: D1's head is tilted, so the two are matched by the distance between
# her eyes, not by hair-to-chin. D1's eyes sit PEEK_DROP rows under D2's (the built peek_around's head is 8 rows under standing).
D2_EYES, D1_EYES, PEEK_DROP = ((787, 540), (885, 502)), ((357, 297), (413, 240)), 8


def her_palette(extra=()):
    hexes = json.load(open(os.path.join(ROOT, 'docs/design/her-sprites-palette.json'))) + ['#%02x%02x%02x' % c for c in extra]
    PAL = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in hexes], float); K = len(PAL); lab = to_lab(PAL)
    cands = [(i, i) for i in range(K)] + [(i, j) for i, j in itertools.combinations(range(K), 2) if np.linalg.norm(lab[i] - lab[j]) <= 22]
    cl = np.array([(lab[i] + lab[j]) / 2 for i, j in cands]); pen = np.array([0 if i == j else 6.0 for i, j in cands])
    return PAL, cands, cl, pen


def her_snap(rgb, a, pal, ox=0, oy=0):   # the lean pass's snap; ox, oy keep the checker's phase on the canvas
    PAL, cands, cl, pen = pal
    L = to_lab(rgb); h, w, _ = L.shape
    best = (np.linalg.norm(L[:, :, None] - cl[None, None], axis=-1) + pen).argmin(-1)
    out = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        for x in range(w):
            i, j = cands[best[y, x]]; out[y, x, :3] = PAL[i] if (i == j or (x + ox + y + oy) % 2 == 0) else PAL[j]
    out[..., 3] = np.where(a >= 0.5, 255, 0)
    return out


def classes(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a.max(-1); mn = a.min(-1); sat = (mx - mn) / np.maximum(mx, 1)
    gn = g - np.maximum(r, b)
    alpha = np.clip((140 - gn) / 100, 0, 1)                        # key_green.py's soft key
    green = gn > 90; dark = (mx < 90) & ~green
    skin = ~green & ~dark & (r > g + 25) & (sat > 0.22)            # skin, the tube top's pink, the popcorn
    return alpha, green, dark, skin, sat, mx


def despill(a):
    g2 = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 6)
    return np.dstack([a[..., 0], g2, a[..., 2]])


def couch_cut(src, name):
    a = np.asarray(Image.open(os.path.join(src, name + '.jpg')).convert('RGB')).astype(np.float32)
    alpha, green, dark, skin, sat, mx = classes(a)
    if name == 'A2':   # Paweł 12:22: the tube top in her pink, rose from her panel's 16 (her 24 have no pink), one flat colour (the outline stays)
        r, g, b = a[..., 0], a[..., 1], a[..., 2]; top = (r > g + 60) & (b > g + 20) & (sat > 0.4)
        top = ndimage.binary_closing(top, iterations=2) & ~dark
        a = a.copy(); a[top] = A2_TOP
    h, w = alpha.shape; cut = A_CUT[name]
    bowl = np.zeros((h, w), bool)
    for x0, y0, x1, y1 in A_BOWL[name]: bowl[y0:y1, x0:x1] = True
    if name == 'A2':
        m = Image.new('1', (w, h)); ImageDraw.Draw(m).polygon([(x * 1.0612, y * 1.0612) for x, y in A2_BOWL], fill=1); bowl |= np.asarray(m)
    couch = ~green & ~dark & ~skin & ~bowl                          # the couch's own fabric (light, unsaturated)
    couch[:1520] = False                                          # nothing of the couch is that high: the whites of her eyes stay
    keep = ~green & ~couch
    near = ndimage.binary_dilation(skin | (bowl & ~green), iterations=5)
    thick = ndimage.binary_opening(dark, iterations=4)               # her hair; the couch's thin outlines drop out
    keep &= ~dark | thick | near | bowl
    keep[cut:] = False
    lab, k = ndimage.label(keep)
    if k > 1:                                                        # stray bits of couch line
        sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, k + 1))
        keep &= np.isin(lab, 1 + np.where(sizes >= 4000)[0])
    al = np.where(keep, np.maximum(alpha, (~green).astype(np.float32)) * keep, 0)
    rgba = np.dstack([despill(a), al * 255]).clip(0, 255).astype(np.uint8)
    return rgba, cut


def a_pass(src, pal):
    out = {}
    for name, outs in (('A1', [('her_lean_fakea_1', CLOSE * A_FIT)]), ('A2', [('her_lean_fakea_spotted', CLOSE * A_FIT)])):
        rgba, cut = couch_cut(src, name)
        ys, xs = np.where(rgba[..., 3] > 127); x0, x1, y0 = xs.min(), xs.max(), ys.min()
        for oid, m in outs:
            f = A_F * m
            rgb, al = resize(rgba[y0:cut, x0:x1 + 1], f)
            img = her_snap(rgb, al, her_palette([A2_TOP]) if name == 'A2' else pal)
            Image.fromarray(img).save(os.path.join(HER, oid + '.png'))
            # the anchor: the column of her centre (her hair's middle in A1, her chin in A2: the source's centre column) and the cut row
            col = round((832 - x0) * f); row = img.shape[0]
            out[oid] = (col, row, img.shape[1], img.shape[0])
            print(f'{oid}.png {img.shape[1]} x {img.shape[0]}  anchor [{col}, {row}, couch]')
    return out


def d_pass(src, pal):
    # D2: the standing measure
    a = np.asarray(Image.open(os.path.join(src, 'D2.jpg')).convert('RGB')).astype(np.float32)
    alpha, green, dark, skin, sat, mx = classes(a)
    lab, k = ndimage.label(alpha > 0.5); sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, k + 1))
    body = ndimage.binary_dilation(lab == 1 + int(np.argmax(sizes)), iterations=6); alpha = alpha * body
    # Paweł 12:27: D2's white tube top in the same flat rose as A2's (its box only, so her eyes and teeth stay white)
    x0t, x1t, y0t, y1t = D2_TOP_BOX; mxc, mnc = a.max(-1), a.min(-1)
    tt = np.zeros(alpha.shape, bool); tt[y0t:y1t, x0t:x1t] = ((mnc > 150) & ((mxc - mnc) < 45))[y0t:y1t, x0t:x1t]
    tt = ndimage.binary_closing(tt, iterations=3) & ~dark
    a = a.copy(); a[tt] = A2_TOP
    rgba = np.dstack([despill(a), alpha * 255]).clip(0, 255).astype(np.uint8); solid = alpha > 0.5
    ys, xs = np.where(solid); top, sole = ys.min(), ys.max()
    fx = np.where(solid[sole - 40:sole + 1].any(0))[0]; fcx = (fx.min() + fx.max()) / 2
    f2 = TALL / (sole - top + 1)
    x0, x1 = xs.min(), xs.max()
    rgb, al = resize(rgba[top:sole + 1, x0:x1 + 1], f2)
    h, w = al.shape; W = max(DW, w + 4); fcol = round((fcx - x0) * f2) + (W - w) // 2
    oy = FEET_ROW - h + 1; ox = (W - w) // 2
    img = np.zeros((DH, W, 4), np.uint8); img[oy:oy + h, ox:ox + w] = her_snap(rgb, al, her_palette([A2_TOP]), ox, oy)
    Image.fromarray(img).save(os.path.join(HER, 'her_fake_jump.png'))
    ed2 = np.hypot(*np.subtract(*D2_EYES)); eye_row = FEET_ROW - (sole - np.mean([e[1] for e in D2_EYES])) * f2
    print(f'her_fake_jump.png {W} x {DH}  feet column {fcol}  height {TALL} px over {sole - top + 1} src px  head (hair top to chin, 355 src '
          f'px) {355 * f2:.1f} px')
    # D1: the green AND the grey slab keyed by colour
    a = np.asarray(Image.open(os.path.join(src, 'D1.jpg')).convert('RGB')).astype(np.float32)
    alpha, green, dark, skin, sat, mx = classes(a)
    grey = ~green & ~skin & (sat < 0.12) & (mx >= 90)
    slab_col = int(np.median([np.where(grey[y, 300:])[0].min() + 300 for y in range(100, a.shape[0] - 100, 20) if grey[y, 300:].any()]))
    right = np.zeros_like(green); right[:, slab_col - 3:] = True
    fingers = skin & right
    keep = ~green & ~(grey & right)
    keep &= ~(dark & right & ~ndimage.binary_dilation(fingers, iterations=6))   # the slab's edge line, but the fingers' own outline
    lab, k = ndimage.label(keep); sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, k + 1))
    keep &= np.isin(lab, 1 + np.where(sizes >= 1500)[0])
    al = np.where(keep, np.maximum(alpha, 0) * keep, 0); al = np.where(keep & right, 1.0, al)
    rgba = np.dstack([despill(a), al * 255]).clip(0, 255).astype(np.uint8)
    ys, xs = np.where(al > 0.5); top1 = ys.min()
    f1 = f2 * ed2 / np.hypot(*np.subtract(*D1_EYES))
    x0, x1, y1 = xs.min(), xs.max(), ys.max()
    rgb, al1 = resize(rgba[top1:y1 + 1, x0:x1 + 1], f1)
    h, w = al1.shape; cut = round((slab_col - x0) * f1)
    oy = round(eye_row + PEEK_DROP - (np.mean([e[1] for e in D1_EYES]) - top1) * f1); ox = DW - w
    img = np.zeros((DH, DW, 4), np.uint8); img[oy:oy + h, ox:ox + w] = her_snap(rgb, al1, pal, ox, oy); cut += ox
    Image.fromarray(img).save(os.path.join(HER, 'her_fake_peek.png'))
    print(f'her_fake_peek.png {DW} x {DH} (her {w} x {h} at {ox}, {oy})  CUT_COL {cut}  factor {f1:.4f}')


B_FACE, PV_FACE = (62, 28, 118, 92), (12, 0, 64, 44)   # her face in the 180 x 240 photo and in the 74 x 54 bubble picture
FACE_COLOURS = 48   # Paweł 2026-12-21 12:08 and 12:22: her blush didn't read in 24; her face (its skin only, not her hair) gets its own


def face_pass(img, snapped, box):
    """Her face's skin pixels in an ellipse in `box` from the levelled picture, in FACE_COLOURS of their own (flat, median cut), over the
    24-colour picture; her hair, the background and everything else keep the 24."""
    x0, y0, x1, y1 = box; face = img.crop(box)
    q = np.asarray(face.quantize(colors=FACE_COLOURS, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'))
    src = np.asarray(face).astype(int); out = np.asarray(snapped).copy()
    h, w = q.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]
    ell = ((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2 <= 1
    skin = (src[..., 0] > 110) & (src[..., 0] > src[..., 2] + 25) & (src[..., 0] >= src[..., 1])
    m = ell & skin
    out[y0:y1, x0:x1][m] = q[m]
    return Image.fromarray(out)


def b_pass(src):
    im = crop_3_4(Image.open(os.path.join(src, 'B.jpg')).convert('RGB'), 0.5, 0.5)
    im = im.resize((180 * 4, 240 * 4), Image.LANCZOS).resize((180, 240), Image.BOX)
    im = levels(im, gamma=0.8, sat=1.15)
    pv = Image.open(os.path.join(src, 'B_preview.jpg')).convert('RGB')
    w = round(pv.width * 54 / pv.height)
    pv = pv.resize((w * 4, 54 * 4), Image.LANCZOS).resize((w, 54), Image.BOX)
    l = (w - 74) // 2; pv0 = pv.crop((l, 0, l + 74, 54))
    pv = levels(pv0, gamma=0.8, sat=1.15)
    pal = adaptive_palette(im, 24)
    face_pass(im, snap(im, pal, keep=24), B_FACE).save(os.path.join(SCN, 'selfie_fake_couch.png'))
    face_pass(pv0, snap(pv, pal, keep=24), PV_FACE).save(os.path.join(SCN, 'selfie_fake_couch_preview.png'))   # the bubble's face unlevelled: at 74 x 54 the levels step takes its blush
    n = [len(set(Image.open(os.path.join(SCN, f)).convert('RGB').getdata())) for f in ('selfie_fake_couch.png', 'selfie_fake_couch_preview.png')]
    print('selfie_fake_couch.png 180 x 240,', n[0], 'colours; selfie_fake_couch_preview.png 74 x 54 (scaled to', w, 'x 54, trimmed', l, 'and', w - 74 - l, '),', n[1], 'colours')


if __name__ == '__main__':
    src = sys.argv[1]; pal = her_palette()
    a_pass(src, pal); d_pass(src, pal); b_pass(src)
