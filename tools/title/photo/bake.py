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
There is no mirror in this painting, so the title's twist (her reflection looking back, #198) has no place: TWIST = [].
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


def painting():
    im = Image.open(SRC).convert('RGB')
    w, h = im.size
    cw = int(round(h * 16 / 9)); x0 = (w - cw) // 2
    return np.asarray(im.crop((x0, 0, x0 + cw, h)).resize((W, H), Image.LANCZOS)).astype(float)


def to16(img):
    """The overlay's own mapping (title.js near2/put): the two nearest of the 16, the nearer one's share set by Bayer 8x8."""
    P = np.array([rgb(h) for h in P16], float)
    d = np.sqrt((((img[:, :, None, :] - P[None, None, :, :]) * np.array([0.9, 1.2, 0.8])) ** 2).sum(-1))
    o = np.argsort(d, axis=2); i1, i2 = o[:, :, 0], o[:, :, 1]
    d1 = np.take_along_axis(d, i1[:, :, None], 2)[:, :, 0]; d2 = np.take_along_axis(d, i2[:, :, None], 2)[:, :, 0]
    f = np.where(d1 < 6, 0, d1 / (d1 + d2 + 1e-9))
    yy, xx = np.mgrid[0:H, 0:W]
    thr = (BM[(yy * 3 + 1) & 7, (xx * 5 + 3) & 7] + 0.5) / 64
    return np.where(thr < f * 0.95, i2, i1), np.array([rgb(h) for h in P16], np.uint8)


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


# ---- what moves: marked by hand on the 16-colour picture ----
SCREEN = dict(x0=332, x1=420, y0=240, y1=283)                         # the lit glass; the shoulder's line cuts the lower left
SHOULDER = (325, 261, 0.95)                                           # his shoulder's rim: y = 261 + (x - 325) * 0.95; below it is him
WINDOW = dict(x0=335, x1=490, y0=211, y1=281)                         # the glass; the monitor (x <= 428, y >= 234) is in front of it
MONITOR = dict(x1=428, y0=234)
CITY_UNITS = (130, 71)                                                # the city's own size: windowPx's u * 130, v * 100 (v up to 71 here)
MAST = 56                                                             # the TV mast's column in city units (x 401 in the painting)
CITY = [  # the blocks of flats behind the glass: x0, x1, top y in the painting (dark = 0 the darkest, 1 the sky's blue-black); the four with tops in view are the painting's own
    (335, 355, 250, 1), (356, 376, 224, 0), (377, 390, 246, 1), (391, 409, 238, 1), (410, 439, 223, 0), (441, 473, 247, 0), (475, 491, 257, 1)]
SKY = dict(ramp=['#1e1a3e', '#263160', '#2d4e80'], k0=0.10, k1=0.35)  # the sky: the painting's own dark blues, a little lighter at the horizon
BLINK = [[121, 214, '#8a614d'], [122, 214, '#925673'], [134, 214, '#925673'], [135, 214, '#8a614d']]   # her eyes' whites, painted with skin
TWIST = []                                                            # no mirror in this painting
DUST = dict(
    warm=[dict(r=[70, 140, 147, 345], n=14), dict(r=[160, 192, 187, 290], n=6)],   # the hall door's light, and what spills on the wall by it
    cool=[dict(r=[335, 196, 470, 234], n=8), dict(r=[250, 200, 328, 300], n=6)],   # the monitor's light: above it (rising), and on the wall by his head
    skip=[[97, 186, 153, 362]],                                                    # where she stands: no dust in front of her
)


def city():
    """CITY in the city's own units: [u0, u1, top, shade], u across 0..130 over the glass, up from the sill (1 unit = 1 px up)."""
    w = WINDOW; gw = w['x1'] - w['x0'] + 1; sill = w['y1'] + 0.5
    return [[round((x0 - 0.5 - (w['x0'] - 0.5)) * 130 / gw, 2), round((x1 + 0.5 - (w['x0'] - 0.5)) * 130 / gw, 2), round(sill - top, 1), sh] for x0, x1, top, sh in CITY]


def main():
    parts = json.load(open(os.path.join(RUN, 'title_parts.json')))
    atlas = np.asarray(Image.open(os.path.join(RUN, 'title_parts.png')).convert('RGBA'))
    old = json.load(open(os.path.join(RUN, 'title_meta.json')))
    idx, pal = to16(painting())
    bg = pal[idx]
    base = compose(bg, parts, atlas)
    Image.fromarray(bg).save(os.path.join(RUN, 'title_bg.png'))
    Image.fromarray(base).save(os.path.join(RUN, 'title_base.png'))

    # the moving parts never paint over the logo, its shadows or the badge (what the parts cover is the atlas's own mask)
    cover = np.zeros((H, W), bool)
    for n in parts['order']:
        x0, y0, bw, bh, oy = parts['boxes'][n]
        cover[y0:y0 + bh, x0:x0 + bw] |= atlas[oy:oy + bh, 0:bw, 3] > 0
    s = SCREEN
    scr = np.zeros((H, W), bool)
    for y in range(s['y0'], s['y1'] + 1):
        xmin = max(s['x0'], int(np.ceil(SHOULDER[0] + (y - SHOULDER[1]) / SHOULDER[2] - 1e-9)))
        scr[y, xmin:s['x1'] + 1] = True
    w = WINDOW
    win = np.zeros((H, W), bool)
    for y in range(w['y0'], w['y1'] + 1):
        win[y, (MONITOR['x1'] + 1 if y >= MONITOR['y0'] else w['x0']):w['x1'] + 1] = True
    scr &= ~cover; win &= ~cover
    screen, window = rle(scr), rle(win)
    meta = {
        'p16': P16, 'logo': old['logo'], 'faceBox': old['faceBox'], 'mFace': old['mFace'],
        'mScreen': flat(screen), 'hScreen': quad(s['x0'], s['x1'], s['y0'], s['y1']),
        'mWindow': flat(window), 'hWindow': quad(w['x0'], w['x1'], w['y0'], w['y1'], CITY_UNITS[1] / 100),
        'mast': MAST, 'city': city(), 'sky': SKY, 'blink': BLINK, 'twist': TWIST, 'dust': DUST,
    }
    json.dump(meta, open(os.path.join(RUN, 'title_meta.json'), 'w'), separators=(',', ':'))
    print('bg/base/meta written: screen %d px, window %d px' % (sum(r[2] - r[1] + 1 for r in screen), sum(r[2] - r[1] + 1 for r in window)))
    # the painting under the marks, for a look: the screen in red, the window in blue, her blink in green, the dust zones
    chk = base.copy()
    for (y, x0, x1) in screen: chk[y, x0:x1 + 1] = (chk[y, x0:x1 + 1] * 0.5 + np.array([255, 0, 0]) * 0.5).astype(np.uint8)
    for (y, x0, x1) in window: chk[y, x0:x1 + 1] = (chk[y, x0:x1 + 1] * 0.5 + np.array([0, 120, 255]) * 0.5).astype(np.uint8)
    for x, y, _ in BLINK: chk[y, x] = (0, 255, 0)
    Image.fromarray(chk).resize((W * 2, H * 2), Image.NEAREST).save('/tmp/title_marks.png')


if __name__ == '__main__':
    sys.exit(main())
