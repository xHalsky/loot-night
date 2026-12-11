#!/usr/bin/env python3
"""The title picture from Paweł's painting (#253): source/title_source.jpg -> tools/title/runtime/.

    python3 tools/title/photo/bake.py        then      python3 tools/title/make_img.py

The painting (2576 x 1438, 16:9) is cropped to its centre 16:9, scaled to the 640 x 360 grid and put into the title's
16 colours (PC-98 16, the same ordered dither the overlay uses for what moves). Everything that is not the painting
comes from the parts atlas (title_parts.png / title_parts.json: the logo, its shadows, the badge), which does not
depend on the background; the base picture is the background with those parts stacked on it, as the intro stacks
them. Outputs, all in runtime/: title_bg.png (the painting alone: the intro's background), title_base.png (the
finished title picture), title_meta.json (what moves and where). title_parts.* and the logo keys of the meta
(logo, faceBox, mFace, p16) are kept as they are.

What moves is a place in the painting, marked here by hand (the numbers below were read off a 5x zoom of the 16-colour
picture, x and y in grid pixels):
  - the game on his monitor: SCREEN, the lit glass of the monitor. The left edge is where his headphones start, the
    lower left is cut by the line of his shoulder.
  - the night outside: WINDOW, the glass behind the monitor (not the monitor, not the blinds above it). The city
    drawn there is one 130 x 71 unit picture (1 unit = 1.2 px across, 1 px up); MAST is the TV mast in the painting.
  - her blink: the four pixels of her eyes' whites, painted with skin.
  - the dust: ZONES, where the light of the hall door (warm) and of the monitor (cool) falls; SKIP is where she stands.
  - the twist hint (#198, every 17 s for 0.22 s, two crimson pixels in her reflection's eyes): the painting's framed vinyl
    poster is a framed mirror in the picture (#254, Paweł: it hangs where her face would show in it). MIRROR is its frame
    and glass; her reflection is cut out of the painting itself (REFLECTION: her head and shoulders, flipped, smaller,
    darker, cooler, faded into the glass), so the picture is the painting everywhere but in that frame. TWIST is the two
    reflected eyes, found from her own (REFLECTION['eyes']).
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
RUN = os.path.join(HERE, '..', 'runtime')
SRC = os.path.join(HERE, 'source', 'title_source.jpg')
W, H = 640, 360

P16 = ['#0a0814', '#1e1a3e', '#263160', '#39719d', '#81c1c8', '#f2efdc', '#452750', '#925673', '#d9a69c', '#452c3d', '#8a614d', '#c7b18c', '#f1a934', '#fae299', '#852e30', '#d23c5a']
BM = np.array([[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22],
               [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]])
rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]


def source():
    """The painting cropped to its centre 16:9, at its own size."""
    im = Image.open(SRC).convert('RGB')
    w, h = im.size
    cw = int(round(h * 16 / 9)); x0 = (w - cw) // 2
    return im.crop((x0, 0, x0 + cw, h))


FACE = (124, 136, 184, 214)   # her head (grid px, edges): drawn line-preserving and without dither, so her eyes, brows and mouth survive


def painting():
    src = source(); img = np.asarray(src.resize((W, H), Image.LANCZOS)).astype(float)
    # her face: each pixel the mean of its block, unless the block holds a line (a clearly darker part), then the line's colour
    S = np.asarray(src).astype(float); f = S.shape[1] / W
    x0, y0, x1, y1 = FACE
    for y in range(y0, y1):
        for x in range(x0, x1):
            b = S[int(y * f):int((y + 1) * f), int(x * f):int((x + 1) * f)].reshape(-1, 3)
            l = b @ np.array([0.3, 0.55, 0.15]); m = l.mean(); dark = l < m - 35
            img[y, x] = b[dark].mean(0) if dark.mean() > 0.18 else b.mean(0)
    return img


def to16(img, P16=None):
    """The overlay's own mapping (title.js near2/put): the two nearest of the 16, the nearer one's share set by Bayer 8x8."""
    P16 = P16 or PAL
    P = np.array([rgb(h) for h in P16], float)
    d = np.sqrt((((img[:, :, None, :] - P[None, None, :, :]) * np.array([0.9, 1.2, 0.8])) ** 2).sum(-1))
    o = np.argsort(d, axis=2); i1, i2 = o[:, :, 0], o[:, :, 1]
    d1 = np.take_along_axis(d, i1[:, :, None], 2)[:, :, 0]; d2 = np.take_along_axis(d, i2[:, :, None], 2)[:, :, 0]
    f = np.where(d1 < 6, 0, d1 / (d1 + d2 + 1e-9))
    yy, xx = np.mgrid[0:H, 0:W]
    thr = (BM[(yy * 3 + 1) & 7, (xx * 5 + 3) & 7] + 0.5) / 64
    fx0, fy0, fx1, fy1 = FACE; f[fy0:fy1, fx0:fx1] = np.where(d1[fy0:fy1, fx0:fx1] < 18, 0, f[fy0:fy1, fx0:fx1] * 0.6)   # her face: flat where a colour is close, gentle dither elsewhere
    return np.where(thr < f * 0.95, i2, i1), np.array([rgb(h) for h in P16], np.uint8)


PAL = list(P16)
KEEP = ['#0a0814', '#f2efdc', '#fae299', '#f1a934', '#d23c5a', '#81c1c8',   # the overlay's own colours: the glint, the sparks, the twist, the rain's light
        '#263160', '#2d4e80', '#39719d', '#5398b5', '#c16229', '#8b5ad6', '#749970', '#852e30',   # and the game on his monitor: its stone, the four classes, the HUD
        '#f0c4a4', '#e0a888', '#c08470', '#2a161a', '#5c3428', '#c07068']   # and her face: a skin ramp, her lashes, her eyes, her lips


def palette(img, n=32):
    """The painting's own n colours (median cut), with the overlay's own colours kept."""
    q = Image.fromarray(np.uint8(np.clip(img, 0, 255))).quantize(colors=n, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()[:n * 3]
    out = ['#%02x%02x%02x' % tuple(pal[i:i + 3]) for i in range(0, n * 3, 3)]
    return sorted(set(out + KEEP))


LOGO_S, LOGO_AT, BADGE_AT = 0.68, (170, 12), (472, 28)   # the logo smaller (Paweł, 12-11) and its new top left; the badge's new top left (upper right, under the fullscreen hint)


def relayout():
    """The parts' atlas from title_parts_src.*: the logo's parts scaled by LOGO_S about the logo's top left, the badge moved.
    Each part is shrunk on its own (a box filter, snapped back to its own colours, alpha at half), so they still stack."""
    src = json.load(open(os.path.join(RUN, 'title_parts_src.json'))); A = np.asarray(Image.open(os.path.join(RUN, 'title_parts_src.png')).convert('RGBA'))
    meta0 = json.load(open(os.path.join(RUN, 'title_meta_src.json'))); LX0, LY0 = meta0['logo'][0], meta0['logo'][1]
    layers, boxes = {}, {}
    for n in src['order']:
        x0, y0, w, h, oy = src['boxes'][n]; a = A[oy:oy + h, 0:w]
        if n == 'badge': continue   # no sponsor badge on the title (Paweł, 12-11)
        fx0, fy0 = (x0 - LX0) * LOGO_S, (y0 - LY0) * LOGO_S
        W2, H2 = max(1, int(np.ceil(w * LOGO_S + (fx0 % 1)))), max(1, int(np.ceil(h * LOGO_S + (fy0 % 1))))
        # place the part on a canvas at its sub-pixel offset, then shrink
        big = np.zeros((int(np.ceil(H2 / LOGO_S)) + 2, int(np.ceil(W2 / LOGO_S)) + 2, 4), np.uint8)
        ox, oy2 = int(round((fx0 % 1) / LOGO_S)), int(round((fy0 % 1) / LOGO_S)); big[oy2:oy2 + h, ox:ox + w] = a
        al = big[:, :, 3:4].astype(float) / 255; rgbp = big[:, :, :3].astype(float) * al
        R = np.asarray(Image.fromarray(np.uint8(rgbp)).resize((W2, H2), Image.BOX)).astype(float)
        aa = np.asarray(Image.fromarray(np.uint8(al[:, :, 0] * 255)).resize((W2, H2), Image.BOX)).astype(float) / 255
        R = R / np.maximum(aa[:, :, None], 1e-3)
        cols = np.unique(a[a[:, :, 3] > 0][:, :3], axis=0).astype(float)
        idx = ((R[:, :, None, :] - cols[None, None]) ** 2).sum(-1).argmin(-1)
        out = np.zeros((H2, W2, 4), np.uint8); out[:, :, :3] = cols[idx]; out[:, :, 3] = np.where(aa > 0.5, 255, 0)
        layers[n] = out; boxes[n] = [LOGO_AT[0] + int(np.floor(fx0)), LOGO_AT[1] + int(np.floor(fy0)), W2, H2]
    # the studio's logo (Paweł, 12-11): his head and HALSKY LABS in an early-90s chrome logotype, bottom right
    st = np.asarray(Image.open(os.path.join(RUN, 'studio_logo.png')).convert('RGBA')).copy(); st[:, :, 3] = np.where(st[:, :, 3] > 0, 255, 0)
    layers['studio'] = st; boxes['studio'] = [628 - st.shape[1], 352 - st.shape[0], st.shape[1], st.shape[0]]
    src = dict(src); src['order'] = src['order'] + ['studio']
    aw = max(l.shape[1] for l in layers.values()); ah = sum(l.shape[0] for l in layers.values())
    atlas = np.zeros((ah, aw, 4), np.uint8); oy = 0; parts = {'order': [n for n in src['order'] if n in layers], 'boxes': {}}
    for n in parts['order']:
        l = layers[n]; atlas[oy:oy + l.shape[0], 0:l.shape[1]] = l; parts['boxes'][n] = boxes[n] + [oy]; oy += l.shape[0]
    Image.fromarray(atlas).save(os.path.join(RUN, 'title_parts.png')); json.dump(parts, open(os.path.join(RUN, 'title_parts.json'), 'w'), separators=(',', ':'))
    # the logo's meta: its box, the glint's face mask and box, scaled the same way
    lx, ly, lw, lh = meta0['logo']; logo = [LOGO_AT[0], LOGO_AT[1], int(round(lw * LOGO_S)), int(round(lh * LOGO_S))]
    fb = meta0['faceBox']; faceBox = [int(round(LOGO_AT[0] + (fb[0] - LX0) * LOGO_S)), int(round(LOGO_AT[1] + (fb[1] - LY0) * LOGO_S)), int(round(LOGO_AT[0] + (fb[2] - LX0) * LOGO_S)), int(round(LOGO_AT[1] + (fb[3] - LY0) * LOGO_S))]
    m0 = np.zeros((H, W), bool); r = meta0['mFace']
    for k in range(0, len(r), 3): m0[r[k], r[k + 1]:r[k + 2] + 1] = True
    m1 = np.zeros((H, W), bool); yy, xx = np.mgrid[0:H, 0:W]
    sx = np.floor(LX0 + (xx + 0.5 - LOGO_AT[0]) / LOGO_S).astype(int); sy = np.floor(LY0 + (yy + 0.5 - LOGO_AT[1]) / LOGO_S).astype(int)
    ok = (sx >= 0) & (sy >= 0) & (sx < W) & (sy < H); m1[ok] = m0[sy[ok], sx[ok]]
    return parts, atlas, {'logo': logo, 'faceBox': faceBox, 'mFace': flat(rle(m1))}


def compose(bg, parts, atlas):
    """The intro's stack: every shadow, then every part, then the badge (its order in the atlas)."""
    out = bg.copy()
    for shadows in (True, False):
        for n in parts['order']:
            if n.endswith('~') != shadows: continue
            x0, y0, w, h, oy = parts['boxes'][n]
            a = atlas[oy:oy + h, 0:w]; m = a[:, :, 3] > 0
            sub = out[y0:y0 + h, x0:x0 + w]; sub[m] = a[:, :, :3][m]
    return out


def homog(src, dst):
    """The 8 numbers of the homography taking the 4 src points to the 4 dst points (title.js hom: u = (a x + b y + c) / (g x + h y + 1))."""
    A, b = [], []
    for (x, y), (u, v) in zip(src, dst):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); b.append(v)
    return [float('%.9g' % v) for v in np.linalg.solve(np.array(A, float), np.array(b, float))]


def quad(x0, x1, y0, y1, vtop=1.0):
    """The homography of an upright rectangle of pixels x0..x1, y0..y1 (inclusive): the pixels' own coordinates, centres at whole numbers.
    (0,0) bottom left, (1, vtop) top right: v runs up, as in the title's own city."""
    l, r, t, b = x0 - 0.5, x1 + 0.5, y0 - 0.5, y1 + 0.5
    return homog([(l, b), (r, b), (r, t), (l, t)], [(0, 0), (1, 0), (1, vtop), (0, vtop)])


def rle(mask):
    """A mask as the run list the overlay reads: rows of (y, x0, x1), inclusive."""
    out = []
    for y in range(H):
        x = 0
        while x < W:
            if mask[y, x]:
                x0 = x
                while x < W and mask[y, x]: x += 1
                out.append((y, x0, x - 1))
            else: x += 1
    return out


def flat(rows):
    return [int(v) for r in rows for v in r]


# ---- what moves: marked by hand on the 16-colour picture (the 2026-12-11 painting: her in the door on the left, the window in the middle, him at the desk on the right) ----
SCREEN_Q = [(545.1, 254.0), (646.6, 283.5), (646.6, 181.4), (544.6, 184.7)]   # Paweł's marked quad (12-11): bottom left, bottom right, top right, top left (pixel edges); the right edge is past the frame
WINDOW = dict(x0=258, x1=383, y0=130, y1=234)                         # the glass of both panes
WINDOW_OUT = [(316, 321, 130, 234), (258, 383, 180, 185), (376, 383, 186, 234), (322, 360, 224, 234)]   # the mullion, the cross bar, his chair's back, the clock and the figurine on the sill
CITY_UNITS = (130, 71)
HALL = dict(src=(126, 230), r=170, box=(100, 96, 300, 352))           # the hall door's light: where it comes from, how far it reaches, the box it can touch
HALL_SKIP = [(118, 138, 180, 352)]                                    # her: the light's breathing never touches her
BLINK = []   # filled by face(): her eyes shut, the skin over them and the lash line one row lower   # her eyes shut: skin, the lash line under it
MIRROR = dict(x0=38, x1=82, y0=186, y1=282)                           # a framed mirror on the dark wall left of the door (#254); the poster's place is under the logo now
REFLECTION = dict(crop=(124, 140, 178, 215), s=0.7, at=(42, 196), eyes=[(146.5, 161.5), (155.5, 161.5)], eye_w=2)
TWIST = []
DUST = dict(
    warm=[dict(r=[100, 100, 150, 330], n=10), dict(r=[150, 250, 300, 345], n=10)],   # in the doorway's light, and over its wedge on the floor
    cool=[dict(r=[540, 150, 636, 182], n=8), dict(r=[440, 160, 540, 240], n=6)],     # the monitor's light: above it, and round his head
    skip=[[118, 138, 180, 352]],
)


# her features, re-drawn at grid size over the quantised face (a 13 px face loses them in any downscale): (x, y, colour)
SKIN, LASH, IRIS, LIP, SHADE = (240, 196, 164), (42, 22, 26), (92, 52, 40), (192, 112, 104), (192, 132, 112)
FEATURES = [(144, 162, LASH), (145, 162, LASH), (146, 162, LASH), (147, 162, LASH), (145, 163, IRIS), (146, 163, IRIS),
            (152, 162, LASH), (153, 162, LASH), (154, 162, LASH), (155, 162, LASH), (153, 163, IRIS), (154, 163, IRIS),
            (151, 166, SHADE), (151, 167, SHADE), (149, 169, LIP), (150, 169, LIP)]


def face(bg):
    """Draw her features on the finished picture (palette colours nearest to each) and make her blink's pixels."""
    P = np.array([rgb(h) for h in PAL], float)
    near = lambda c: P[((P - np.array(c, float)) ** 2).sum(1).argmin()].astype(np.uint8)
    hexof = lambda c: '#%02x%02x%02x' % tuple(int(v) for v in near(c))
    for x, y, c in FEATURES: bg[y, x] = near(c)
    BLINK[:] = [[x, 162, hexof(SKIN)] for x in (144, 145, 146, 147, 152, 153, 154, 155)] + [[x, 163, hexof(LASH)] for x in (144, 145, 146, 147, 152, 153, 154, 155)]


def smooth(a):
    a = np.clip(a, 0, 1)
    return a * a * (3 - 2 * a)


def mirror(img):
    """Paint the framed mirror into the float painting (in place) and return the reflected eyes' pixels.
    The frame is flat palette colours (lit wood on the hall's side, shade on the other); the glass is a dark blue
    gradient with a faint warm sheen from the hall door at its top left; her reflection is her own head and shoulders cut
    from the painting at its own resolution, flipped, scaled, darkened and cooled, and faded into the glass at its edges."""
    m = MIRROR; R = REFLECTION
    x0, x1, y0, y1 = m['x0'], m['x1'], m['y0'], m['y1']
    gx0, gx1, gy0, gy1 = x0 + 2, x1 - 2, y0 + 2, y1 - 2
    gw, gh = gx1 - gx0 + 1, gy1 - gy0 + 1
    # the glass
    yy, xx = np.mgrid[gy0:gy1 + 1, gx0:gx1 + 1]
    top, bot = np.array(rgb('#263160'), float), np.array(rgb('#1e1a3e'), float)
    k = ((yy - gy0) / (gh - 1))[:, :, None]
    glass = top * (1 - k) + bot * k
    # her reflection
    cx0, cy0, cx1, cy1 = R['crop']; s = R['s']
    sx = source(); f = sx.size[0] / W
    crop = sx.crop((int(round(cx0 * f)), int(round(cy0 * f)), int(round(cx1 * f)), int(round(cy1 * f)))).transpose(Image.FLIP_LEFT_RIGHT)
    rw, rh = int(round((cx1 - cx0) * s)), int(round((cy1 - cy0) * s))
    refl = np.asarray(crop.resize((rw, rh), Image.LANCZOS)).astype(float)
    refl = refl * 0.68 + np.array(rgb('#263160'), float) * 0.3                # darker and cooler than she is
    px, py = R['at']
    ry, rx = np.mgrid[0:rh, 0:rw]
    feather = np.minimum(np.minimum(rx, rw - 1 - rx) / 6.0, np.minimum(ry / 5.0, (rh - 1 - ry) / 16.0))   # soft at the sides and top, long at the bottom
    alpha = smooth(feather) * 0.92
    for j in range(rh):
        for i in range(rw):
            gx, gy = px + i, py + j
            if gx0 <= gx <= gx1 and gy0 <= gy <= gy1:
                a = alpha[j, i]; g = glass[gy - gy0, gx - gx0]
                glass[gy - gy0, gx - gx0] = g * (1 - a) + refl[j, i] * a
    # the sheen: the hall door's light on the glass, from the top left
    d = (xx - gx0) + (yy - gy0) * 0.6
    sheen = np.clip((24 - d) / 24, 0, 1) * 0.20 + np.clip(1 - np.abs(d - 34) / 2.5, 0, 1) * 0.07
    glass = glass * (1 - sheen[:, :, None]) + np.array(rgb('#d9a69c'), float) * sheen[:, :, None]
    img[gy0:gy1 + 1, gx0:gx1 + 1] = glass
    # the frame, 2 px: an outer line all round, then lit wood top and left, shade bottom and right
    out = np.array(rgb('#452c3d'), float); lit = np.array(rgb('#8a614d'), float); sh = np.array(rgb('#452750'), float)
    img[y0:y1 + 1, x0:x1 + 1][0:2, :] = out; img[y0:y1 + 1, x0:x1 + 1][-2:, :] = out
    img[y0:y1 + 1, x0:x1 + 1][:, 0:2] = out; img[y0:y1 + 1, x0:x1 + 1][:, -2:] = out
    img[y0 + 1, x0 + 1:x1] = lit; img[y0 + 1:y1, x0 + 1] = lit
    img[y1 - 1, x0 + 1:x1] = sh; img[y0 + 1:y1, x1 - 1] = sh
    img[y0, x0:x1 + 1] = np.array(rgb('#8a614d'), float); img[y0:y1 + 1, x0] = np.array(rgb('#8a614d'), float)   # the lit edge
    img[y1, x0:x1 + 1] = np.array(rgb('#1e1a3e'), float); img[y0:y1 + 1, x1] = np.array(rgb('#1e1a3e'), float)
    # her eyes in the glass: hers, flipped through the crop and scaled
    eyes = []
    for ex, ey in R['eyes']:
        cxm = px + (cx1 - ex) * s; cym = py + (ey - cy0) * s
        w = R['eye_w']; xa = int(round(cxm - w / 2.0))
        for q in range(w): eyes.append([xa + q, int(np.floor(cym))])
    return eyes


def city():
    """CITY in the city's own units: [u0, u1, top, shade], u across 0..130 over the glass, up from the sill (1 unit = 1 px up)."""
    w = WINDOW; gw = w['x1'] - w['x0'] + 1; sill = w['y1'] + 0.5
    return [[round((x0 - 0.5 - (w['x0'] - 0.5)) * 130 / gw, 2), round((x1 + 0.5 - (w['x0'] - 0.5)) * 130 / gw, 2), round(sill - top, 1), sh] for x0, x1, top, sh in CITY]


def main():
    parts, atlas, old = relayout()
    img = painting()
    # no mirror and no twist hint on this title (Paweł, 12-11: the mirror doesn't fit the new direction)
    PAL[:] = palette(img)
    idx, pal = to16(img)
    bg = pal[idx]
    face(bg)
    base = compose(bg, parts, atlas)
    Image.fromarray(bg).save(os.path.join(RUN, 'title_bg.png'))
    Image.fromarray(base).save(os.path.join(RUN, 'title_base.png'))

    # the moving parts never paint over the logo, its shadows or the badge (what the parts cover is the atlas's own mask)
    cover = np.zeros((H, W), bool)
    for n in parts['order']:
        x0, y0, bw, bh, oy = parts['boxes'][n]
        cover[y0:y0 + bh, x0:x0 + bw] |= atlas[oy:oy + bh, 0:bw, 3] > 0
    from matplotlib.path import Path
    yy, xx = np.mgrid[0:H, 0:W]
    pts = np.stack([xx.ravel(), yy.ravel()], 1)
    scr = Path(SCREEN_Q).contains_points(pts).reshape(H, W)
    w = WINDOW
    win = np.zeros((H, W), bool); win[w['y0']:w['y1'] + 1, w['x0']:w['x1'] + 1] = True
    for x0, x1, y0, y1 in WINDOW_OUT: win[y0:y1 + 1, x0:x1 + 1] = False
    hb = HALL['box']; hall = np.zeros((H, W), bool); hall[hb[1]:hb[3], hb[0]:hb[2]] = True
    for x0, y0, x1, y1 in HALL_SKIP: hall[y0:y1 + 1, x0:x1 + 1] = False
    bg = bg
    lum = bg.astype(float) @ np.array([0.3, 0.55, 0.15])
    hall &= lum > 40                                                 # only what the light already reaches, not the black
    scr &= ~cover; win &= ~cover; hall &= ~cover
    screen, window, hallr = rle(scr), rle(win), rle(hall)
    S = [(0, 0), (1, 0), (1, 1), (0, 1)]
    meta = {
        'p16': PAL, 'logo': old['logo'], 'faceBox': old['faceBox'], 'mFace': old['mFace'],
        'mScreen': flat(screen), 'hScreen': homog(SCREEN_Q, S),
        'mWindow': flat(window), 'hWindow': quad(w['x0'], w['x1'], w['y0'], w['y1'], CITY_UNITS[1] / 100),
        'painted': True, 'mHall': flat(hallr), 'hall': [HALL['src'][0], HALL['src'][1], HALL['r']],
        'blink': BLINK, 'twist': TWIST, 'dust': DUST,
    }
    json.dump(meta, open(os.path.join(RUN, 'title_meta.json'), 'w'), separators=(',', ':'))
    print('bg/base/meta written: screen %d px, window %d px' % (sum(r[2] - r[1] + 1 for r in screen), sum(r[2] - r[1] + 1 for r in window)))
    # the painting under the marks, for a look: the screen in red, the window in blue, her blink in green, the dust zones
    chk = base.copy()
    for (y, x0, x1) in screen: chk[y, x0:x1 + 1] = (chk[y, x0:x1 + 1] * 0.5 + np.array([255, 0, 0]) * 0.5).astype(np.uint8)
    for (y, x0, x1) in window: chk[y, x0:x1 + 1] = (chk[y, x0:x1 + 1] * 0.5 + np.array([0, 120, 255]) * 0.5).astype(np.uint8)
    for (y, x0, x1) in hallr: chk[y, x0:x1 + 1] = (chk[y, x0:x1 + 1] * 0.6 + np.array([255, 200, 0]) * 0.4).astype(np.uint8)
    for x, y, _ in BLINK: chk[y, x] = (0, 255, 0)
    for x, y in TWIST: chk[y, x] = (255, 0, 255)
    Image.fromarray(chk).resize((W * 2, H * 2), Image.NEAREST).save('/tmp/title_marks.png')


if __name__ == '__main__':
    sys.exit(main())
