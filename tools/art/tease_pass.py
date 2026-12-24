#!/usr/bin/env python3
"""The big teases' pictures (claude/loot-night-big-teases.md): Paweł's full-size files (2576 x 1449) -> 606 x 330 (the scene frame's inside), each in its own 48 colours, no dither.
AI PLACEHOLDERS (Paweł redraws each one). The zip's two pictures share one 48: the game draws the open one inside the opening and the closed one outside
it, pixel by pixel. Outside her dress the open file is the closed one, byte for byte, so nothing in the room flickers. The pull is cut out of the closed one:
  tease_zip_closed   the dress shut, without its pull (the track runs up to the top)
  tease_zip_open     open to the small of her back, whole, with its own pull, the strap off her shoulder (she lets it slip when the zip stops)
  tease_zip_teeth    an open edge: 5 px out from her back (teeth, then the dress's fold), cut from the open one's right side; the game mirrors it for the left
  tease_zip_pull     the pull alone, 1-bit alpha; it goes back at ZIP_PULL (src/data/zipPath.gen.ts) to give the closed picture as Paweł sent it
   python3 tools/art/tease_pass.py zip <tease_zip_closed.jpg> <tease_zip_open.jpg> [x0,y0,x1,y1: the pull's box in the closed file]
   python3 tools/art/tease_pass.py one <picture.jpg> <id> [x,y,w: a closer framing, in parts of the picture's width and height, cut from the full-size file]
   python3 tools/art/tease_pass.py desk <folder>   (Tuesday to Thursday's desk teases and Friday's bed, every framing: DESK below)
   python3 tools/art/tease_pass.py photo <goodnight_bed.jpg> goodnight_bed"""
import sys, os, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lean_rooms_pass import palette
from fit_polaroids import to_lab
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src/assets/scenes/placeholder'); W, H = 606, 330   # inside the scene frame's border
TOP = 0.73        # the 16:9 picture is 11 rows taller than that: this much of them comes off its top
ZIP_TOP = 0.88    # the zip's two: the open pull hangs near the foot of the picture, so more comes off the top (her hair's tip stays)
def load(f, TOP=TOP):
    im = Image.open(f).convert('RGB'); assert abs(im.width / im.height - 16 / 9) < 0.01, im.size
    h = round(im.width * H / W); t = round((im.height - h) * TOP); return im.crop((0, t, im.width, t + h))
small = lambda im: np.asarray(im.resize((W, H), Image.LANCZOS))
def snap(a, p):
    L, P = to_lab(a.astype(float)), to_lab(p[None].astype(float))[0]; return np.stack([((r[:, None] - P[None]) ** 2).sum(-1).argmin(1) for r in L]).astype(np.uint8)
def save(ix, p, n, alpha=None):
    a = p[ix]
    if alpha is not None: Image.fromarray(np.dstack([a * alpha[..., None], alpha * 255]).astype(np.uint8), 'RGBA').save(f'{OUT}/{n}.png')
    else: o = Image.fromarray(ix); o.putpalette(p.tobytes()); o.save(f'{OUT}/{n}.png')
    print(n, ix.shape[1], 'x', ix.shape[0], len(np.unique(a.reshape(-1, 3), axis=0)), 'colours')

CAP = (25, 40)    # while the dress is still on her shoulders its back opens at most this far left and right of the track
def path(C, O, px, py, pw, ph, x0, x1):
    """the zip's own geometry, read off the two pictures: per row the closed track's middle column and the open back's first and last column (capped: in the
    open picture the dress has slipped off, wider than a zip opens), and the row the pull ends on -> src/data/zipPath.gen.ts. x0..x1: her dress's columns."""
    skin = lambda a: (a[..., 0].astype(int) - a[..., 2] > 40) & (a[..., 0] > 150)
    grey = lambda a: (np.abs(a[..., 0].astype(int) - a[..., 2]) < 32) & (a.sum(-1) > 240)
    Z, L, R = {}, {}, {}; z = px + pw / 2
    for y in range(py + ph + 1, len(C)):   # the track: grey on navy, followed down from the pull
        xs = [x for x in range(int(z) - 5, int(z) + 6) if grey(C[y, x])]; z = np.mean(xs) if xs else z; Z[y] = z
    last = py + 6
    for y in range(py + 6, len(O)):
        mid = int(round(Z.get(y, Z[py + ph + 1]))); xs = [x for x in range(max(x0, mid - 12), min(x1, mid + 13)) if skin(O[y, x])]
        if not xs: break   # the back has closed: the pull is here
        l = r = mid if mid in xs else min(xs, key=lambda x: abs(x - mid))
        while l - 1 > x0 and (skin(O[y, l - 1]) or skin(O[y, l - 2])): l -= 1
        while r + 1 < x1 and (skin(O[y, r + 1]) or skin(O[y, r + 2])): r += 1
        L[y], R[y] = l, r; last = y
    end = last + 1
    row0 = py - 6; ys = np.arange(row0, len(C)); f = lambda d: np.interp(ys, sorted(d), [d[k] for k in sorted(d)])
    med = lambda v: [float(np.median(v[max(0, i - 2):i + 3])) for i in range(len(v))]
    z = np.convolve(np.pad(f(Z), 6, mode='edge'), np.ones(13) / 13, 'valid'); sm = lambda v: np.convolve(np.pad(v, 4, mode='edge'), np.ones(9) / 9, 'valid')
    wl, wr = z - np.array(med(f(L))), np.array(med(f(R))) - z; wl, wr = np.minimum(wl - 1, sm(np.minimum(wl - 1, CAP[0]))), np.minimum(wr, sm(np.minimum(wr, CAP[1]))); lo, hi = np.round(z - wl), np.round(z + wr); num = lambda v: ', '.join(str(round(float(q), 1)).removesuffix('.0') for q in v)
    open(os.path.join(OUT, '../../../data/zipPath.gen.ts'), 'w').write("// Generated by tools/art/tease_pass.py from the zip's two pictures, in the picture's own pixels: a redraw re-bakes it. One value a row, from ZIP_ROW0.\n"
      + f'export const ZIP_ROW0 = {row0};\n' + ''.join(f'export const {n} = [{num(v)}];\n' for n, v in (('ZIP_TRACK', z), ('ZIP_LEFT', lo), ('ZIP_RIGHT', hi)))
      + f'/** Where the pull sits in the closed picture (its top left), and its size. */\nexport const ZIP_PULL = {{ x: {px}, y: {py}, w: {pw}, h: {ph} }};\n/** Its top row when the zip is all the way down. */\nexport const ZIP_END = {end};\n')
    print('pull', px, py, pw, ph, 'end', end, 'of', len(O)); return row0, R, end

def one(f, n, box=None):
    im = load(f)
    if box: x, y, w = box; x, y, w = round(x * im.width), round(y * im.height), round(w * im.width); h = round(w * H / W); assert x + w <= im.width and y + h <= im.height and w >= W, (x, y, w, h); im = im.crop((x, y, x + w, y + h))
    a = small(im); p = palette(a); save(snap(a, p), p, n)
# the framings: "closer" is a new cut of the full-size file, never a zoom of the small picture
DESK = [('tease_mouse', [None, (.12, 0, .76), (.22, .02, .54)]), ('tease_kiss', [None, (.13, .02, .78), (.23, .06, .58)]), ('tease_legs', [None]), ('tease_bed', [None])]
def zip_pair(fc, fo, box='1134,668,1190,776'):
    top = Image.open(fc).height - load(fc).height; top = round(top * ZIP_TOP)
    c, o = np.asarray(load(fc, ZIP_TOP)).copy(), np.asarray(load(fo, ZIP_TOP)).copy()
    k = o.shape[1] / W
    # where the two differ: her dress and her back, one blob; everywhere else the open file takes the closed one's pixels
    d = np.uint8(cv2.GaussianBlur(np.abs(c.astype(int) - o).max(2).astype(np.uint8), (0, 0), 3) > 14)
    n, l, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)))
    m = np.uint8(l == 1 + st[1:, 4].argmax()); m = cv2.dilate(m, np.ones((13, 13), np.uint8)); x, y, w, h = cv2.boundingRect(m); print('differs in', x / k, y / k, w / k, h / k)
    o = np.where(m[..., None] == 1, o, c)
    # the pull, at full size: grey metal on navy, the biggest blob in its box
    px0, py0, px1, py1 = map(int, box.split(',')); py0 -= top; py1 -= top; hsv = cv2.cvtColor(c[py0:py1, px0:px1], cv2.COLOR_RGB2HSV); s = np.uint8((hsv[..., 1] < 95) | (hsv[..., 2] < 45))
    s = cv2.morphologyEx(s, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); n, l, st, _ = cv2.connectedComponentsWithStats(s); s = np.uint8(l == 1 + st[1:, 4].argmax())
    full = np.zeros(c.shape[:2], np.uint8); full[py0:py1, px0:px1] = s * 255
    base = cv2.inpaint(c, cv2.dilate(full, np.ones((9, 9), np.uint8)), 7, cv2.INPAINT_TELEA)
    C, O, B = small(Image.fromarray(c)), small(Image.fromarray(o)), small(Image.fromarray(base))
    p = palette(np.concatenate([C, O])); a = np.asarray(Image.fromarray(full).resize((W, H), Image.BOX)) >= 110
    ic, io, ib = snap(C, p), snap(O, p), snap(B, p)
    warm = (p[:, 0].astype(int) - p[:, 2]) > 45; a = a & ~warm[ic] & ~np.roll(warm[ic], 1, 0)   # the neckline's skin that shows over the slider is not the slider
    P = p.astype(int); lamp = (P[:, 0] > 170) & (P[:, 0] - P[:, 1] < 38) & (P[:, 0] - P[:, 2] > 45); q = np.nonzero(~lamp)[0]   # the lamp's yellow stays in the lamp: on her neck it is a square blot
    X, Y, w = int(x / k), int(y / k), int(w / k)
    for ix in (ic, io, ib): r = ix[Y - 10:, X:X + w]; r[lamp[r]] = q[((to_lab(p[None].astype(float))[0][r[lamp[r]]][:, None] - to_lab(p[None].astype(float))[0][q][None]) ** 2).sum(-1).argmin(1)]
    r = io[Y - 10:, X:X + w]; dim = np.nonzero(p.astype(int).sum(1) < np.sort(p.astype(int).sum(1))[-1] - 40)[0]; hot = ~np.isin(r, dim)   # her back's soft shine is a scatter of near-white specks at this size: the next skin instead
    r[hot] = dim[((to_lab(p[None].astype(float))[0][r[hot]][:, None] - to_lab(p[None].astype(float))[0][dim][None]) ** 2).sum(-1).argmin(1)]
    ys, xs = np.nonzero(a); X0, Y0, X1, Y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    ib = np.where((ic != ib) & ~cv2.dilate(np.uint8(a), np.ones((3, 3), np.uint8)).astype(bool), ic, ib)   # the closed one is itself everywhere but under the pull
    save(ib, p, 'tease_zip_closed'); save(io, p, 'tease_zip_open'); save(ic[Y0:Y1, X0:X1], p, 'tease_zip_pull', np.uint8(a[Y0:Y1, X0:X1]))
    row0, R, end = path(p[ic], p[io], X0, Y0, X1 - X0, Y1 - Y0, X, X + w)
    # the edge: the longest run of rows where the open right side stands nearly straight, an even number of them
    metal = lambda q: any(abs(int(v[0]) - int(v[2])) < 34 and v.sum() > 220 for v in p[io[q, R[q] + 1:R[q] + 4]])
    runs = [(a, b) for a in R for b in range(a + 16, min(end - 8, a + 61), 2) if all(q in R and metal(q) for q in range(a, b)) and np.ptp([R[q] for q in range(a, b)]) <= 3]
    run = max(runs, key=lambda r: r[1] - r[0]); print('teeth from rows', run)
    save(np.stack([io[q, R[q] + 1:R[q] + 6] for q in range(*run)]), p, 'tease_zip_teeth')
if __name__ == '__main__':
    if sys.argv[1] == 'zip': zip_pair(*sys.argv[2:5])
    elif sys.argv[1] == 'photo':   # a phone photo: 180 x 240, 3:4
        im = Image.open(sys.argv[2]).convert('RGB'); assert abs(im.width / im.height - 0.75) < 0.01, im.size
        a = np.asarray(im.resize((180, 240), Image.LANCZOS)); p = palette(a); save(snap(a, p), p, sys.argv[3])
    elif sys.argv[1] == 'desk':
        for n, fr in DESK:
            for i, b in enumerate(fr): one(f'{sys.argv[2]}/{n}.jpg', n + (f'_{i + 1}' if len(fr) > 1 else ''), b)
    else: one(sys.argv[2], sys.argv[3], tuple(float(v) for v in sys.argv[4].split(',')) if len(sys.argv) > 4 else None)
