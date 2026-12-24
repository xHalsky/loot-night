#!/usr/bin/env python3
"""The big teases' pictures (claude/loot-night-big-teases.md): Paweł's full-size files (2576 x 1449) -> 606 x 330 (the scene frame's inside), each in its own 48 colours, no dither.
AI PLACEHOLDERS (Paweł redraws each one). The zip's three pictures share one 48: the game puts them together pixel by pixel. Outside her dress all three
are the closed one, byte for byte, so nothing in the room flickers. The pull is cut out of the closed one:
  tease_zip_closed   the dress shut, without its pull (the track runs up to the top)
  tease_zip_waist    open to her waist, the straps on, whole, with its own pull
  tease_zip_low      open to the end of the zip, the small of her back, the strap off her shoulder, whole, with its own pull
  tease_zip_pull     the pull alone, 1-bit alpha; it goes back at ZIP_PULL (src/data/zipPath.gen.ts) to give the closed picture as Paweł sent it
   python3 tools/art/tease_pass.py zip <closed> <waist> <low> [x0,y0,x1,y1: the pull's box in the closed file]
   python3 tools/art/tease_pass.py low <wide closed> <close closed> <close open> <out.png>   (sets a closer open picture into the wide closed one)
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
ZIP_TOP = 0.6     # the zip's three: her hair's tip is near the top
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

def one(f, n, box=None):
    im = load(f)
    if box: x, y, w = box; x, y, w = round(x * im.width), round(y * im.height), round(w * im.width); h = round(w * H / W); assert x + w <= im.width and y + h <= im.height and w >= W, (x, y, w, h); im = im.crop((x, y, x + w, y + h))
    a = small(im); p = palette(a); save(snap(a, p), p, n)
# the framings: "closer" is a new cut of the full-size file, never a zoom of the small picture
DESK = [('tease_mouse', [None, (.12, 0, .76), (.22, .02, .54)]), ('tease_kiss', [None, (.13, .02, .78), (.23, .06, .58)]), ('tease_legs', [None]), ('tease_bed', [None])]
def path(C, W_, E, pull, x0, x1):
    """the zip's own geometry, read off the three pictures: per row the closed track's middle column, her open back's first and last column in the waist picture and
    in the last one (the teeth sit just outside them), and the rows the pull stops on -> src/data/zipPath.gen.ts. x0..x1: the columns of her dress."""
    px, py, pw, ph = pull; skin = lambda a: (a[..., 0].astype(int) - a[..., 2] > 40) & (a[..., 0] > 150)
    grey = lambda a: (np.abs(a[..., 0].astype(int) - a[..., 2]) < 32) & (a.sum(-1) > 215)
    Z = {}; z = px + pw / 2
    for y in range(py + ph + 1, len(C)):   # the track: grey on navy, followed down from the pull till it ends
        xs = [x for x in range(int(z) - 3, int(z) + 5) if grey(C[y, x])]
        if not xs and y - max(Z, default=y) > 3: break
        if xs: z = np.mean(xs); Z[y] = z
    def back(O):
        L, R = {}, {}
        for y in range(py + 4, len(O)):
            mid = int(round(Z.get(y, Z[min(Z, key=lambda k: abs(k - y))]))); xs = [x for x in range(max(x0, mid - 9), min(x1, mid + 10)) if skin(O[y, x])]
            if not xs: break   # the back has closed: the pull is here
            l = r = mid if mid in xs else min(xs, key=lambda x: abs(x - mid))
            while l - 1 > x0 and (skin(O[y, l - 1]) or skin(O[y, l - 2])): l -= 1
            while r + 1 < x1 and (skin(O[y, r + 1]) or skin(O[y, r + 2])): r += 1
            L[y], R[y] = l, r
        return L, R, max(L) + 1
    (L, R, waist), (L2, R2, end) = back(W_), back(E); row0 = py - 5; ys = np.arange(row0, len(C)); f = lambda d: np.interp(ys, sorted(d), [d[k] for k in sorted(d)])
    F = {}   # the last picture's left flap folds back: its teeth run at its outer edge, away from her skin
    for y in L2:
        t = [x for x in range(L2[y] - 2, L2[y] - 34, -1) if grey(E[y, x]) and E[y, x + 1].sum() < 330]
        if F: t = [x for x in t if F[max(F)] - 1 <= x <= F[max(F)] + 2 * (y - max(F)) + 1]   # it runs in towards the pull
        if t and y > waist - 45: F[y] = t[0]
    F[end] = L2[max(L2)] - 1
    med = lambda v: [float(np.median(v[max(0, i - 2):i + 3])) for i in range(len(v))]
    z = np.convolve(np.pad(f(Z), 4, mode='edge'), np.ones(9) / 9, 'valid'); num = lambda v: ', '.join(str(round(float(q), 1)).removesuffix('.0') for q in v)
    open(os.path.join(OUT, '../../../data/zipPath.gen.ts'), 'w').write("// Generated by tools/art/tease_pass.py from the zip's three pictures, in the picture's own pixels: a redraw re-bakes it. One value a row, from ZIP_ROW0.\n"
      + f'export const ZIP_ROW0 = {row0};\n' + ''.join(f'export const {n} = [{num(v)}];\n' for n, v in (('ZIP_TRACK', z), ('ZIP_LEFT', med(f(L))), ('ZIP_RIGHT', med(f(R))), ('ZIP_LOW_RIGHT', med(f(R2))), ('ZIP_LOW_FLAP', med(f(F)))))
      + f'/** Where the pull sits in the closed picture (its top left), and its size. */\nexport const ZIP_PULL = {{ x: {px}, y: {py}, w: {pw}, h: {ph} }};\n/** Its top row at her waist, where it catches, and when the zip is all the way down. */\nexport const ZIP_WAIST = {waist};\nexport const ZIP_LOW = {end};\n')
    print('pull', pull, 'track to', max(Z), 'waist', waist, 'end', end, 'of', len(C))

def zip_three(fc, fw, fe, box='1176,478,1218,560'):
    top = Image.open(fc).height - load(fc).height; top = round(top * ZIP_TOP); c, w_, e = (np.asarray(load(f, ZIP_TOP)).copy() for f in (fc, fw, fe)); k = c.shape[1] / W
    # where they differ: her dress and her back, one blob; everywhere else each file takes the closed one's pixels
    bb = []
    def only(o):
        d = np.uint8(cv2.GaussianBlur(np.abs(c.astype(int) - o).max(2).astype(np.uint8), (0, 0), 3) > 14)
        n, l, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)))
        m = cv2.dilate(np.uint8(l == 1 + st[1:, 4].argmax()), np.ones((13, 13), np.uint8)); bb.append([v / k for v in cv2.boundingRect(m)]); return np.where(m[..., None] == 1, o, c)
    w_, e = only(w_), only(e); print('they differ in', [[round(v) for v in b] for b in bb]); X, Y = int(min(b[0] for b in bb)), int(min(b[1] for b in bb)); w = int(max(b[0] + b[2] for b in bb)) - X
    # the pull, at full size: grey metal on navy, the biggest blob in its box
    px0, py0, px1, py1 = map(int, box.split(',')); py0 -= top; py1 -= top; hsv = cv2.cvtColor(c[py0:py1, px0:px1], cv2.COLOR_RGB2HSV); s = np.uint8((hsv[..., 1] < 95) | (hsv[..., 2] < 45))
    s = cv2.morphologyEx(s, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); n, l, st, _ = cv2.connectedComponentsWithStats(s); s = np.uint8(l == 1 + st[1:, 4].argmax())
    full = np.zeros(c.shape[:2], np.uint8); full[py0:py1, px0:px1] = s * 255
    base = cv2.inpaint(c, cv2.dilate(full, np.ones((9, 9), np.uint8)), 7, cv2.INPAINT_TELEA)
    P4 = [small(Image.fromarray(v)) for v in (c, w_, e, base)]; p = palette(np.concatenate(P4[:3])); a = np.asarray(Image.fromarray(full).resize((W, H), Image.BOX)) >= 110
    ic, iw, ie, ib = (snap(v, p) for v in P4)
    warm = (p[:, 0].astype(int) - p[:, 2]) > 45; a = a & ~warm[ic] & ~np.roll(warm[ic], 1, 0)   # the neckline's skin that shows over the slider is not the slider
    P = p.astype(int); lab = to_lab(p[None].astype(float))[0]; near = lambda ix, bad: np.nonzero(~bad)[0][((lab[ix][:, None] - lab[~bad][None]) ** 2).sum(-1).argmin(1)]
    lamp = (P[:, 0] > 150) & ((P[:, 0] - P[:, 1] < 42) | (P.sum(1) >= P.sum(1).max() - 40)) & (P[:, 0] - P[:, 2] > 12)   # the lamp's and the bed's yellows and near-white stay there: on her back's soft shine they are square specks
    for ix, v in ((ic, P4[0]), (iw, P4[1]), (ie, P4[2]), (ib, P4[3])):
        r, sk = ix[Y - 8:, X:X + w], v[Y - 8:, X:X + w].astype(int); m = lamp[r] & (sk[..., 0] > 225) & (sk[..., 0] - sk[..., 2] > 40) & (sk[..., 0] - sk[..., 2] < 115); r[m] = near(r[m], lamp)
    ys, xs = np.nonzero(a); X0, Y0, X1, Y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    ib = np.where((ic != ib) & ~cv2.dilate(np.uint8(a), np.ones((3, 3), np.uint8)).astype(bool), ic, ib)   # the closed one is itself everywhere but under the pull
    save(ib, p, 'tease_zip_closed'); save(iw, p, 'tease_zip_waist'); save(ie, p, 'tease_zip_low'); save(ic[Y0:Y1, X0:X1], p, 'tease_zip_pull', np.uint8(a[Y0:Y1, X0:X1]))
    path(p[ic], p[iw], p[ie], (int(X0), int(Y0), int(X1 - X0), int(Y1 - Y0)), X, X + w)
def zip_low(fc, fc2, fo2, out):
    """the last picture: Paweł's open one of 12:27 (its closed twin is fc2) set into his wide closed one, only her dress and her back. Written at full size."""
    c, c0, o = (cv2.imread(f) for f in (fc, fc2, fo2)); g = lambda v: cv2.cvtColor(v, cv2.COLOR_BGR2GRAY); s = cv2.SIFT_create(6000); (a, da), (b, db) = s.detectAndCompute(g(c0), None), s.detectAndCompute(g(c), None)
    m = [x for x, y in cv2.BFMatcher().knnMatch(da, db, k=2) if x.distance < .6 * y.distance]; M, inl = cv2.estimateAffinePartial2D(np.float32([a[x.queryIdx].pt for x in m]), np.float32([b[x.trainIdx].pt for x in m]), ransacReprojThreshold=1.0, maxIters=20000, confidence=.9999)
    print('scale', round(float(np.hypot(M[0, 0], M[1, 0])), 4), 'from', int(inl.sum()), 'points')
    d = np.uint8(cv2.GaussianBlur(np.abs(o.astype(int) - c0).max(2).astype(np.uint8), (0, 0), 3) > 14); n, l, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)))
    m = cv2.dilate(np.uint8(l == 1 + st[1:, 4].argmax()), np.ones((13, 13), np.uint8)) * 255; S = (c.shape[1], c.shape[0]); foot = int(o.shape[0] * M[1, 1] + M[1, 2]) - 1
    T = cv2.warpAffine(cv2.GaussianBlur(o, (0, 0), .55), M, S, flags=cv2.INTER_CUBIC); yy, xx = np.mgrid[0:S[1], 0:S[0]].astype(np.float32)
    T = cv2.remap(T, xx - 9 * np.clip((yy - foot + 102) / 85, 0, 1) * np.clip((1190 - xx) / 60, 0, 1), yy, cv2.INTER_CUBIC)   # the wide picture's hip line sits 2 grid px further in: hers eases over to it
    al = cv2.GaussianBlur(cv2.warpAffine(m, M, S).astype(float) / 255, (0, 0), 2) * np.clip((foot - yy) / 14, 0, 1); cv2.imwrite(out, np.uint8(np.clip(T * al[..., None] + c * (1 - al[..., None]), 0, 255) + .5))
if __name__ == '__main__':
    if sys.argv[1] == 'zip': zip_three(*sys.argv[2:6])
    elif sys.argv[1] == 'low': zip_low(*sys.argv[2:6])
    elif sys.argv[1] == 'photo':   # a phone photo: 180 x 240, 3:4
        im = Image.open(sys.argv[2]).convert('RGB'); assert abs(im.width / im.height - 0.75) < 0.01, im.size
        a = np.asarray(im.resize((180, 240), Image.LANCZOS)); p = palette(a); save(snap(a, p), p, sys.argv[3])
    elif sys.argv[1] == 'desk':
        for n, fr in DESK:
            for i, b in enumerate(fr): one(f'{sys.argv[2]}/{n}.jpg', n + (f'_{i + 1}' if len(fr) > 1 else ''), b)
    else: one(sys.argv[2], sys.argv[3], tuple(float(v) for v in sys.argv[4].split(',')) if len(sys.argv) > 4 else None)
