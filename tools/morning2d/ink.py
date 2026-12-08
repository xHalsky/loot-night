"""A small 2D inking kit for the morning CGs (#208): flat PC-98 dating-sim pictures in her 16 colours, drawn from
vector shapes at 4x and brought down to the 640 x 360 grid with hard edges, each shape a flat colour with its tones
(shade and light regions, a 50% checker band between tones, as PC-98 painters did), a 1 px outline where a shape meets
what is behind it, and drawn lines (hair strands, folds, lashes). No 3D: every shape is placed by hand.

Shapes are drawn in order; later is in front. Coordinates are grid pixels (floats are fine).
"""
import math

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

W, H, SS = 640, 360, 4
# The colours the baked CGs were painted in. The game's PC-98 palette moved to the opener's art in 0.201.0 (her.js PC98); the page
# matches these CGs by these hexes (PC98_BAKED) and shows them through the new ones, so a re-bake stays in this set.
PAL = ['#0a0814', '#331122', '#553366', '#aa88cc', '#5577aa', '#ee6688', '#d9a69c', '#ffddcc', '#eeddbb', '#bb9977',
       '#774433', '#f1a934', '#f2efdc', '#d23c5a', '#81c1c8', '#749970']
C = dict(void=0, plum=1, purple=2, lilac=3, denim=4, rose=5, pink=6, skin=7, beige=8, tan=9, brown=10, gold=11, moon=12,
         crimson=13, cyan=14, moss=15)
LIGHTER = {0: 1, 1: 2, 2: 3, 3: 12, 4: 14, 14: 12, 10: 9, 9: 8, 8: 12, 6: 7, 7: 12, 5: 6, 13: 5, 15: 14, 11: 12, 12: 12}
DARKER = {12: 8, 8: 9, 9: 10, 10: 1, 1: 0, 0: 0, 7: 6, 6: 10, 3: 2, 2: 1, 14: 4, 4: 1, 5: 13, 13: 1, 15: 4, 11: 9}


# ---------------------------------------------------------------- geometry
def catmull(pts, closed=True, n=10):
    """A smooth curve through the points (centripetal-ish Catmull-Rom), as a dense point list."""
    P = list(pts)
    if len(P) < 3:
        return P
    out = []
    m = len(P)
    rng = range(m) if closed else range(m - 1)
    for i in rng:
        p0 = P[(i - 1) % m] if closed else P[max(0, i - 1)]
        p1, p2 = P[i], P[(i + 1) % m]
        p3 = P[(i + 2) % m] if closed else P[min(m - 1, i + 2)]
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
            y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            out.append((x, y))
    if not closed:
        out.append(P[-1])
    return out


def ellipse(cx, cy, rx, ry, rot=0.0, n=48):
    c, s = math.cos(rot), math.sin(rot)
    return [(cx + rx * math.cos(a) * c - ry * math.sin(a) * s, cy + rx * math.cos(a) * s + ry * math.sin(a) * c)
            for a in (2 * math.pi * k / n for k in range(n))]


def xf(pts, ox=0.0, oy=0.0, rot=0.0, sx=1.0, sy=None):
    """Scale, rotate (radians) then move a local point list."""
    sy = sx if sy is None else sy
    c, s = math.cos(rot), math.sin(rot)
    return [(ox + (x * sx) * c - (y * sy) * s, oy + (x * sx) * s + (y * sy) * c) for x, y in pts]


def mask_of(poly):
    """Coverage >= 50% at 4x: the shape's pixels on the grid."""
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    x0, y0 = max(0, int(math.floor(min(xs))) - 1), max(0, int(math.floor(min(ys))) - 1)
    x1, y1 = min(W, int(math.ceil(max(xs))) + 2), min(H, int(math.ceil(max(ys))) + 2)
    m = np.zeros((H, W), bool)
    if x1 <= x0 or y1 <= y0:
        return m
    im = Image.new('L', ((x1 - x0) * SS, (y1 - y0) * SS), 0)
    ImageDraw.Draw(im).polygon([((x - x0) * SS, (y - y0) * SS) for x, y in poly], fill=255)
    a = np.asarray(im, np.float32).reshape(y1 - y0, SS, x1 - x0, SS).mean(axis=(1, 3))
    m[y0:y1, x0:x1] = a >= 128
    return m


# ---------------------------------------------------------------- the picture
class Pic:
    def __init__(self, bg=0):
        self.I = np.full((H, W), bg, np.int16)     # colour index
        self.S = np.zeros((H, W), np.int32)        # which shape is on top (0: the background)
        self.lines = {0: None}
        self.n = 0

    def shape(self, poly, fill, line=None, clip=None):
        """A flat shape in front of everything so far. line: its outline colour (None: none). clip: a mask it stays in.
        Returns its id (for tones)."""
        m = mask_of(poly) if not isinstance(poly, np.ndarray) else poly
        if clip is not None:
            m = m & clip
        self.n += 1
        self.lines[self.n] = line
        self.I[m] = fill
        self.S[m] = self.n
        return self.n

    def mask(self, sid):
        return self.S == sid

    def tone(self, sid, region, col, band=1, under=None):
        """Paint a tone inside shape sid (or a list of ids): where the region covers it, col; a checker band `band` px
        wide outside the region's edge. region: a polygon or a mask. under: only over these colours."""
        ids = sid if isinstance(sid, (list, tuple)) else [sid]
        M = np.isin(self.S, ids)
        R = mask_of(region) if not isinstance(region, np.ndarray) else region
        inside = R & M
        yy, xx = np.mgrid[0:H, 0:W]
        if band > 0:
            d = ndimage.distance_transform_edt(~R)
            ring = (d > 0) & (d <= band) & M & (((xx + yy) & 1) == 0)
            inside = inside | ring
        if under is not None:
            inside &= np.isin(self.I, under)
        self.I[inside] = col

    def light(self, region, sids=None, ramp=LIGHTER, band=1, skip=()):
        """Shift every colour in the region one step along a ramp (the sun's stripes, the TV's glow), with a checker
        band at its edge. sids: only over these shapes."""
        R = mask_of(region) if not isinstance(region, np.ndarray) else region
        M = R if sids is None else R & np.isin(self.S, sids)
        yy, xx = np.mgrid[0:H, 0:W]
        if band > 0:
            d = ndimage.distance_transform_edt(~R)
            ring = (d > 0) & (d <= band) & (((xx + yy) & 1) == 0)
            if sids is not None:
                ring &= np.isin(self.S, sids)
            M = M | ring
        src = self.I.copy()
        for a, b in ramp.items():
            if a in skip:
                continue
            self.I[M & (src == a)] = b

    def outline(self):
        """A 1 px line where a shape meets something behind it, in the shape's line colour."""
        S, I = self.S, self.I.copy()
        z = S  # draw order is the id
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            nb = np.roll(np.roll(S, dy, 0), dx, 1)
            edge = nb < z
            if dy == 1: edge[0, :] = False
            if dy == -1: edge[-1, :] = False
            if dx == 1: edge[:, 0] = False
            if dx == -1: edge[:, -1] = False
            for sid, col in self.lines.items():
                if col is None or sid == 0:
                    continue
                I[edge & (S == sid)] = col
        self.I = I

    def line(self, pts, col, closed=False, clip=None, width=1):
        """A 1 px line through the points (straight segments; feed it catmull() for curves)."""
        P = list(pts) + ([pts[0]] if closed else [])
        for (x0, y0), (x1, y1) in zip(P, P[1:]):
            n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
            for k in range(n + 1):
                x = int(round(x0 + (x1 - x0) * k / n)); y = int(round(y0 + (y1 - y0) * k / n))
                o = (width - 1) // 2
                for wy in range(width):
                    for wx in range(width):
                        X, Y = x + wx - o, y + wy - o
                        if 0 <= X < W and 0 <= Y < H and (clip is None or clip[Y, X]):
                            self.I[Y, X] = col

    def dot(self, x, y, col):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < W and 0 <= y < H:
            self.I[y, x] = col

    def png(self, path):
        rgb = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in PAL], np.uint8)
        Image.fromarray(rgb[self.I.clip(0, 15)]).save(path)


def stripes(angle, period, duty, x0=0, y0=0, box=None):
    """A mask of parallel bands (the blinds' light): angle in radians, period and duty in px."""
    yy, xx = np.mgrid[0:H, 0:W]
    u = (xx - x0) * math.cos(angle) + (yy - y0) * math.sin(angle)
    m = (np.mod(u, period) < duty)
    if box is not None:
        bx0, by0, bx1, by1 = box
        m &= (xx >= bx0) & (xx < bx1) & (yy >= by0) & (yy < by1)
    return m
