#!/usr/bin/env python3
"""The lean's flat apartment (claude/loot-night-lean-rooms.md): Paweł's four room pictures (Gemini placeholders, 2576 px wide) set to 480 grid px
tall, each in its own 48 colours (24 turned the kitchen's mugs brown). No dither: the view scrolls, and a dither would crawl.
Also `lean_room_shut`: a closed door in a plain wall, code-drawn here (not AI), shown instead of a room she is in with its door shut.
   python3 tools/art/lean_rooms_pass.py <living_room> <kitchen> <bedroom> <bathroom>"""
import sys, os, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_polaroids import to_lab
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src/assets/scenes/placeholder')
SIZE = {'living': 1120, 'kitchen': 853, 'bedroom': 853, 'bathroom': 853}; H = 480; K = 48

def palette(a, k=K):   # k-means in Lab over the colours that occur, each weighted by the root of its count, so small bright things keep theirs
    q = (a >> 3).reshape(-1, 3); key = (q[:, 0].astype(int) << 10) | (q[:, 1].astype(int) << 5) | q[:, 2]
    u, inv, n = np.unique(key, return_inverse=True, return_counts=True)
    rgb = np.stack([np.bincount(inv.ravel(), a.reshape(-1, 3)[:, i]) / n for i in range(3)], 1); lab, w = to_lab(rgb[None])[0], np.sqrt(n)
    c = [lab[n.argmax()]]; d = np.full(len(u), 1e9)
    for _ in range(k - 1): d = np.minimum(d, ((lab - c[-1]) ** 2).sum(1)); c.append(lab[(d * w).argmax()])
    c = np.array(c)
    for _ in range(40):
        m = ((lab[:, None] - c[None]) ** 2).sum(-1).argmin(1)
        for i in range(k):
            s = m == i
            if s.any(): c[i] = np.average(lab[s], axis=0, weights=w[s])
    m = ((lab[:, None] - c[None]) ** 2).sum(-1).argmin(1)
    return np.array([np.average(rgb[m == i], axis=0, weights=w[m == i]) if (m == i).any() else [0, 0, 0] for i in range(k)]).round().astype(np.uint8)

def snap(im, k=K):
    a = np.asarray(im.convert('RGB')); p = palette(a, k); L, P = to_lab(a.astype(float)), to_lab(p[None].astype(float))[0]
    ix = np.zeros(a.shape[:2], np.uint8)
    for y in range(a.shape[0]): ix[y] = ((L[y][:, None] - P[None]) ** 2).sum(-1).argmin(1)
    o = Image.fromarray(ix); o.putpalette(p.tobytes()); return o

def shut():
    W, k = 853, 4; im = Image.new('RGB', (W * k, H * k), '#c9ab86'); d = ImageDraw.Draw(im)
    r = lambda x0, y0, x1, y1, c, w=2: d.rectangle([x0 * k, y0 * k, x1 * k, y1 * k], fill=c, outline='#2a2028' if w else None, width=w * k // 2 if w else 0)
    r(-5, 418, W + 5, 485, '#8a5a40'); [r(-5, y, W + 5, y, '#5e3c30', 0) or d.line([0, y * k, W * k, y * k], fill='#5e3c30', width=k) for y in (432, 448, 466)]
    r(-5, 398, W + 5, 420, '#efe6da')
    r(296, -20, 556, 424, '#efe6da'); r(316, -6, 536, 422, '#e2d6c8')                        # the casing, the leaf
    for y0, y1 in ((22, 188), (232, 396)):
        for x0 in (338, 434): r(x0, y0, x0 + 80, y1, '#d3c4b4'); r(x0 + 9, y0 + 9, x0 + 71, y1 - 9, '#eadfd2')
    r(512, 198, 526, 230, '#b08a3c'); d.rounded_rectangle([486 * k, 206 * k, 522 * k, 214 * k], 4 * k, fill='#d0a850', outline='#2a2028', width=k)   # its handle
    r(316, 418, 536, 422, '#3a2a28', 0)
    r(-5, -5, 24, 485, '#2a2430'); r(W - 24, -5, W + 5, 485, '#2a2430')
    return im.resize((W, H), Image.LANCZOS)

if __name__ == '__main__':
    for (n, w), f in zip(SIZE.items(), sys.argv[1:]):
        im = Image.open(f).convert('RGB'); assert abs(im.width / im.height * H - w) < 2, (n, im.size)
        o = snap(im.resize((w, H), Image.LANCZOS)); o.save(f'{OUT}/lean_room_{n}.png'); print(n, o.size)
    snap(shut(), 24).save(f'{OUT}/lean_room_shut.png')
