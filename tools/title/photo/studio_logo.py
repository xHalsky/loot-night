"""HALSKY LABS, after the 16-bit studio logos: letters drawn on the pixel grid (not a downscaled font), heavy blocks
with flat fills split light over shade, a 1 px crimson keyline and a black outline, a hard drop shadow; the head in a round
emblem with a crimson ring; LABS on a small crimson tag. Usage: python3 mark16.py out.png"""
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage

G = {
 'H': ["###...###"] * 4 + ["#########"] * 2 + ["###...###"] * 5,
 'A': [".#######.", "#########", "###...###", "###...###", "###...###", "#########", "#########", "###...###", "###...###", "###...###", "###...###"],
 'L': ["###......"] * 9 + ["#########"] * 2,
 'S': [".########", "#########", "###......", "###......", "########.", ".########", "......###", "......###", "......###", "#########", "########."],
 'K': ["###...###", "###..###.", "###.###..", "######...", "#####....", "#####....", "######...", "###.###..", "###..###.", "###...###", "###...###"],
 'Y': ["###...###", "###...###", "###...###", "###...###", ".#######.", "..#####..", "...###...", "...###...", "...###...", "...###...", "...###..."],
}
# LABS for the tag, 5 px tall, 2 px strokes where it fits
g = {
 'L': ["##...", "##...", "##...", "##...", "#####"],
 'A': [".###.", "##.##", "#####", "##.##", "##.##"],
 'B': ["####.", "##.##", "####.", "##.##", "####."],
 'S': [".####", "##...", ".###.", "...##", "####."],
}
VOID, INK, KEY, FACE, SHADE, HI = (10, 8, 20), (18, 12, 30), (150, 30, 54), (246, 238, 220), (214, 196, 168), (255, 255, 248)
CRIMSON, WINE, CREAM = (214, 52, 84), (120, 22, 46), (246, 238, 220)


def word(text, gap=1, slant=3):
    """The letters side by side, slanted a pixel every `slant` rows (the classic stepped italic)."""
    rows = len(G['H']); cols = sum(len(G[c][0]) for c in text) + gap * (len(text) - 1)
    m = np.zeros((rows, cols + rows // slant + 1), bool); x = 0
    for c in text:
        gl = G[c]
        for y, r in enumerate(gl):
            off = (rows - 1 - y) // slant
            for i, ch in enumerate(r):
                if ch == '#': m[y, x + i + off] = True
        x += len(gl[0]) + gap
    return m


def small(text, gap=1):
    w = sum(len(g[c][0]) for c in text) + gap * (len(text) - 1); m = np.zeros((5, w), bool); x = 0
    for c in text:
        for y, r in enumerate(g[c]):
            for i, ch in enumerate(r):
                if ch == '#': m[y, x + i] = True
        x += len(g[c][0]) + gap
    return m


def head(h):
    """His head at h px: the photo softened to the grid, then four flat tones (a stencil); a dither loses the face."""
    im = np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'halsky_head_source.png')).convert('L')).astype(float)
    bg = im > 200; lab, _ = ndimage.label(bg); outside = np.isin(lab, [lab[0, 0], lab[0, -1], lab[-1, 0], lab[-1, -1]])
    inside = ~outside; ys, xs = np.where(inside)
    im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; inside = inside[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    s = h / im.shape[0]; W = max(1, round(im.shape[1] * s))
    b = ndimage.gaussian_filter(np.where(inside, im, 0), 0.65 / s)
    gg = np.asarray(Image.fromarray(np.uint8(np.clip(b, 0, 255))).resize((W, h), Image.LANCZOS)).astype(float)
    m = np.asarray(Image.fromarray(np.uint8(inside * 255)).resize((W, h), Image.BOX)) > 110
    lo, hi = np.percentile(gg[m], 20), np.percentile(gg[m], 99.5); gn = np.clip((gg - lo) / (hi - lo), 0, 1)
    return m, np.digitize(gn, (0.18, 0.32, 0.46, 0.60, 0.74, 0.88))   # seven flat tones


def build(R=23, gapx=4):
    wd = word('HALSKY'); tag = small('LABS')
    D = 2 * R + 1                                  # the emblem's diameter
    TW = tag.shape[1] + 6; TH = 9                  # the tag: LABS with 3 px either side, 2 px above and below
    textH = wd.shape[0] + 4 + TH                   # the word (+2 outline each side), the tag under it
    H = max(D + 2, textH) + 4; Wt = D + 2 + gapx + wd.shape[1] + 6
    img = np.zeros((H, Wt, 4), np.uint8)
    def put(mask, x0, y0, col):
        ys, xs = np.where(mask)
        for y, x in zip(ys + y0, xs + x0):
            if 0 <= y < H and 0 <= x < Wt: img[y, x] = (*col, 255)
    # ---- the emblem: a black disc edge, a crimson ring, the head on void inside, clipped round ----
    cy = H // 2; cx = R + 1
    yy, xx = np.mgrid[0:H, 0:Wt]; d = np.hypot(xx - cx, yy - cy)
    put(d <= R + 0.5, 0, 0, VOID); put((d <= R - 0.5) & (d > R - 2.5), 0, 0, CRIMSON); put((d <= R - 2.5) & (d > R - 3.5), 0, 0, WINE)
    inner = d <= R - 3.5; put(inner, 0, 0, VOID)
    hm, lv = head(2 * R - 3)
    hx0 = cx - hm.shape[1] // 2; hy0 = cy - hm.shape[0] // 2
    TONES = [VOID, (44, 36, 50), (84, 72, 84), (126, 112, 116), (168, 152, 148), (208, 194, 184), (246, 240, 228)]   # warm greys, void to cream
    for y in range(hm.shape[0]):
        for x in range(hm.shape[1]):
            X, Y = hx0 + x, hy0 + y
            if hm[y, x] and 0 <= Y < H and 0 <= X < Wt and inner[Y, X]: img[Y, X] = (*TONES[lv[y, x]], 255)
    # ---- the word: a hard shadow, a black outline, a crimson keyline, the fill split light over shade, a top highlight ----
    wx = D + 2 + gapx; wy = (H - textH) // 2 + 2
    o1 = ndimage.binary_dilation(wd, iterations=1); o2 = ndimage.binary_dilation(o1, iterations=1)
    put(np.pad(o2, ((2, 0), (2, 0)))[:o2.shape[0], :o2.shape[1]], wx - 2 + 2, wy - 2 + 2, VOID)   # the drop shadow
    put(o2, wx - 2, wy - 2, VOID) if False else None
    P = lambda m, k: np.pad(m, k)
    put(P(o2, 0), wx - 0, wy - 0, VOID) if False else None
    big = np.pad(wd, 2); o1 = ndimage.binary_dilation(big, iterations=1); o2 = ndimage.binary_dilation(o1, iterations=1)
    put(o2, wx - 2 + 2, wy - 2 + 2, VOID)           # shadow, 2 px down-right
    put(o2, wx - 2, wy - 2, INK)                    # outline
    put(o1, wx - 2, wy - 2, KEY)                    # keyline
    rows = wd.shape[0]
    fill = np.zeros_like(big)
    for y in range(big.shape[0]):
        r = y - 2
        col = HI if r == 0 else FACE if r < rows * 0.55 else SHADE
        put(big & (np.arange(big.shape[0])[:, None] == y), wx - 2, wy - 2, col)
    # ---- LABS on a crimson tag under the word's right end, a thin crimson rule running into it ----
    ty = wy + rows + 4; tx = wx + wd.shape[1] - TW
    tagm = np.zeros((TH, TW), bool); tagm[:, :] = True; tagm[0, 0] = tagm[0, -1] = tagm[-1, 0] = tagm[-1, -1] = False
    put(np.pad(tagm, 1) | ndimage.binary_dilation(np.pad(tagm, 1)), tx - 1 + 1, ty - 1 + 1, VOID)
    put(tagm, tx, ty, CRIMSON); put(tagm & (np.arange(TH)[:, None] == TH - 1), tx, ty, WINE)
    put(tag, tx + 3, ty + 2, CREAM)
    for x in range(wx + 1, tx - 2): img[ty + TH // 2, x] = (*CRIMSON, 255); img[ty + TH // 2 + 1, x] = (*VOID, 255)
    ys, xs = np.where(img[:, :, 3] > 0)
    return img[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


if __name__ == '__main__':
    out = build(); Image.fromarray(out).save(sys.argv[1] if len(sys.argv) > 1 else 'studio_logo.png'); print(out.shape)
