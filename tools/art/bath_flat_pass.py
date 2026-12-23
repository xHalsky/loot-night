#!/usr/bin/env python3
"""Her in the bath in the flat bathroom (Paweł, 2026-12-23, 14:47): relaxed (every stage), her tell, spotted. His three cutouts lie on the bathroom's own
2688 x 1512, so the room's scale (480 of 1512) puts her where he did, on the tub's rim. One shared canvas, her shared 24. AI placeholders.
  Relaxed: the last rows of his cutout hold a stray dark line; they repeat the row above it. Spotted: his cutout has no foam at the rim, his guide
  picture has; the foam is the relaxed picture's, the left part in front of her, the right part behind her legs. The tell's leg hangs over the rim.
And the wine glass and the candles from his sheet (2026-12-10, #578), `lean_bath_props`: a row a stage (full, half, nearly gone), cells GLASS, CANDLE, CANDLE.
   python3 tools/art/bath_flat_pass.py <bath> <bath_tell> <bath_spotted> <wine_candle_sheet>"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fakeout_pass import her_palette, her_snap, resize, HER
from fit_polaroids import to_lab
K = 0.87; F = 480 / 1512 * K   # K: her face came out a sixth bigger than standing (Paweł, 2026-12-23, 16:04), so she is made smaller round her place on the rim
OX, OY = 51, 40   # 392 and 304 x (1 - K): her place stays
X0, Y0, X1, Y1 = 344, 208, 546, 333; RIM = 304   # the canvas and the rim's row in the bathroom's 853 x 480
SCENES = os.path.join(HER, '..', '..', 'scenes', 'placeholder')

def load(p):
    a = np.asarray(Image.open(p).convert('RGBA')).astype(np.float32); assert a.shape[:2] == (1512, 2688), (p, a.shape)
    a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 4); return a   # the green left between her toes

def over(a, b):   # a over b, straight alpha
    aa, ba = a[..., 3:] / 255, b[..., 3:] / 255; o = aa + ba * (1 - aa)
    return np.dstack([np.where(o > 0, (a[..., :3] * aa + b[..., :3] * ba * (1 - aa)) / np.maximum(o, 1e-3), 0), o * 255])

def bath(p1, p2, p3):
    b, t, s = load(p1), load(p2), load(p3); b[954:960] = b[953]; b[960:] = 0
    foam = b.copy(); f = (b[..., 3] > 0) & (b[..., 2] >= b[..., 0] - 4) & (b[..., :3].min(-1) > 150)
    f = ndimage.binary_opening(ndimage.binary_closing(f, iterations=3), iterations=2); foam[..., 3] *= ndimage.binary_dilation(f, iterations=2)
    left, right = foam.copy(), foam.copy(); left[:, 1262:] = 0; right[:, :1560] = 0
    s = over(left, over(s, right)); s[960:] = 0
    for n, a in (('bath_1', b), ('bath_tell', t), ('bath_spotted', s)):
        rgb, al = resize(a.clip(0, 255).astype(np.uint8), F); big = np.zeros((480, 853, 3), np.float32); ba = np.zeros((480, 853), np.float32); h, w = al.shape; big[OY:OY + h, OX:OX + w] = rgb; ba[OY:OY + h, OX:OX + w] = al; rgb, al = big, ba
        if n != 'bath_tell': al[RIM - 1] = np.where(al[RIM - 1] > 0.2, 1, al[RIM - 1]); al[RIM:] = 0
        lab, k = ndimage.label(al > 0.5); sz = ndimage.sum(np.ones_like(al), lab, range(1, k + 1)); al = al * np.isin(lab, [i + 1 for i in range(k) if sz[i] > 12])   # loose specks
        thin = (al > 0.5) & ~ndimage.binary_dilation(ndimage.binary_opening(al > 0.5, np.ones((3, 3))), iterations=2); al = np.where(thin & (rgb.mean(-1) < 90), 0, al)   # hairs one pixel thin: at this size a broken dotted line
        ys, xs = np.where(al > 0.5); assert xs.min() >= X0 and xs.max() < X1 and ys.min() >= Y0 and ys.max() < Y1, (n, xs.min(), xs.max(), ys.min(), ys.max())
        im = her_snap(rgb[Y0:Y1, X0:X1], al[Y0:Y1, X0:X1], her_palette(), 0, 0); Image.fromarray(im).save(os.path.join(HER, f'her_lean_{n}.png')); print(n, 'columns', xs.min(), xs.max(), 'rows', ys.min(), ys.max())

# the props: 46 px a glass (22 cm at her scale), 34 px a new candle; the bathroom's own 48 colours and her crimson and plum for the wine, the lean's gold for the flames
GLASS, CANDLE, ROW = 22, 18, 48
def props(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); gn = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); al = np.clip((140 - gn) / 100, 0, 1)
    a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 4); lab, k = ndimage.label(al > 0.5); bx = [(o, i + 1) for i, o in enumerate(ndimage.find_objects(lab)) if (o[0].stop - o[0].start) > 150]
    g = sorted([b for b in bx if b[0][0].start < 700], key=lambda b: b[0][1].start); c = sorted([b for b in bx if b[0][0].start >= 700], key=lambda b: b[0][1].start); assert len(g) == 3 and len(c) == 6, (len(g), len(c))
    P = np.unique(np.asarray(Image.open(os.path.join(SCENES, 'lean_room_bathroom.png')).convert('RGB')).reshape(-1, 3), axis=0).astype(float); P = np.vstack([P, [241, 169, 52]])   # and the lean's gold, for the flames
    LP = to_lab(P[None])[0]; out = np.zeros((ROW * 3, GLASS + 2 * CANDLE, 4), np.uint8); gh = g[0][0][0].stop - g[0][0][0].start; fl = []
    for st in range(3):
        for q, (o, i) in enumerate([g[st], c[st * 2], c[st * 2 + 1]]):
            f = 46 / gh if q == 0 else 34 / 525; px = np.dstack([a[o], al[o] * (lab[o] == i) * 255]).astype(np.uint8); rgb, m = resize(px, f); h, w = m.shape; cw = GLASS if q == 0 else CANDLE
            L = to_lab(rgb); ix = ((L[:, :, None] - LP[None, None]) ** 2).sum(-1).argmin(-1); col = P[ix]; yy, xx = np.mgrid[:h, :w]
            if q == 0:   # the glass: the wine by its light, dark to bright; the empty part clear, but for its edge and the light on it
                lum = rgb.mean(-1); wine = (rgb[..., 0] > 1.6 * rgb[..., 1]) & (rgb[..., 0] > 50); k2 = np.where(lum < 60, 0, np.where(lum < 74, (yy + xx) % 2, 1))
                col = np.where(wine[..., None], np.where(k2[..., None] == 1, [213, 53, 79], [47, 19, 30]), col); inner = ndimage.binary_erosion(m >= 0.45, np.ones((3, 3)))
                clear = inner & ~wine & (yy < h * 0.6) & (lum < 226) & (lum > 120); m = np.where(clear, 0, m)
            x = (0 if q == 0 else GLASS + (q - 1) * CANDLE) + (cw - w) // 2; y = ROW * (st + 1) - h; assert w <= cw and h <= ROW, (st, q, w, h)
            out[y:y + h, x:x + w] = np.dstack([col, np.where(m >= 0.45, 255, 0)]); wid = (m >= 0.45).sum(1)
            if q: fl.append(int(np.argmax(wid > w * 0.45)) + ROW - h)   # the wax's first row in its cell: the flame is above it
    Image.fromarray(out).save(os.path.join(SCENES, 'lean_bath_props.png')); print('props', out.shape[1], out.shape[0], 'wax rows', fl)

if __name__ == '__main__': bath(*sys.argv[1:4]); props(sys.argv[4])
