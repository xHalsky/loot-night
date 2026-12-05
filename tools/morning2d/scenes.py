"""The four mornings, drawn flat (#208): python3 tools/morning2d/scenes.py [name...] writes test/shots/morning2d/<name>.png
(640 x 360, her 16 colours) and, with --bake, src/render/page/morning_img.js. Keep what matters left of x 430 and above
y 320: the summary and the caption cover the rest (grid doc 7h)."""
import base64
import io
import math
import os
import sys

import numpy as np
from PIL import Image

from ink import Pic, C, catmull, ellipse, xf, stripes, mask_of, LIGHTER, DARKER, W, H
from scipy import ndimage
from her2d import head, head_back, back_strands, face_lines, face_awake, clip_flower, spread_pts, DRAPE_STRANDS

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'test', 'shots', 'morning2d')   # previews (the build takes morning_img.js)
D = math.radians


# ---------------------------------------------------------------- the bedroom, in morning light
TOP = 150   # the bed's far edge, against the wall


def bedroom(p, blinds_up=False):
    """The wall with the window and its blinds, the headboard at the left, the bed seen from its side and a little from
    above (its top a band from the wall down to its near edge), its side, the floor. Returns the bed's shapes."""
    p.shape([(0, 0), (W, 0), (W, TOP + 4), (0, TOP + 4)], C['beige'], None)
    p.tone(1, [(0, 0), (W, 0), (W, 22), (0, 40)], C['tan'], band=2)                    # the ceiling's shade
    wid = p.shape([(236, 10), (416, 10), (416, 116), (236, 116)], C['tan'], C['brown'])
    gid = p.shape([(243, 16), (409, 16), (409, 109), (243, 109)], C['moon'], C['tan'])
    if not blinds_up:
        for k in range(9):   # the slats, tilted open: sun between them
            y = 18 + k * 10
            p.shape([(243, y), (409, y), (409, y + 5), (243, y + 6)], C['beige'], C['tan'], clip=p.mask(gid))
    else:
        p.shape([(243, 16), (409, 16), (409, 28), (243, 28)], C['beige'], C['tan'], clip=p.mask(gid))   # pulled up
        p.tone(gid, [(243, 28), (409, 28), (409, 109), (243, 109)], C['moon'], band=0)               # a grey sky
        p.tone(gid, [(243, 62), (409, 56), (409, 109), (243, 109)], C['lilac'], band=3)
        p.tone(gid, [(243, 92), (409, 88), (409, 109), (243, 109)], C['purple'], band=2)
    p.shape([(230, 114), (422, 114), (424, 121), (228, 121)], C['tan'], C['brown'])     # the sill
    hb = p.shape(catmull([(-6, 70), (24, 64), (46, 72), (50, 200), (-6, 214)], n=6), C['brown'], C['plum'])   # the headboard
    p.tone(hb, [(32, 66), (50, 72), (50, 210), (34, 210)], C['plum'], band=1)
    p.tone(hb, [(-6, 70), (20, 66), (20, 74), (-6, 78)], C['tan'], band=1)
    p.shape([(0, 330), (W, 330), (W, H), (0, H)], C['brown'], None)                     # the floor
    top = p.shape([(36, TOP), (W + 10, TOP), (W + 10, 318), (0, 318), (0, 170)], C['moon'], C['tan'])
    p.tone(top, [(36, TOP), (W + 10, TOP), (W + 10, TOP + 10), (36, TOP + 12)], C['beige'], band=1)   # its far edge, in the wall's shade
    side = p.shape([(0, 318), (W + 10, 318), (W + 10, 334), (0, 334)], C['beige'], C['tan'])
    p.tone(side, [(0, 328), (W + 10, 328), (W + 10, 334), (0, 334)], C['tan'], band=1)
    p.shape([(0, 334), (W + 10, 334), (W + 10, 342), (0, 342)], C['brown'], C['plum'])
    return dict(top=top, side=side, window=wid, glass=gid, head=hb)


def sunlight(p, skip=()):
    """The blinds' stripes of sun, falling down to the left across the wall, the bed and her."""
    st = stripes(D(-58), 16, 6, 0, 0)
    reach = mask_of([(236, 14), (416, 14), (520, 330), (70, 330)])
    p.light(st & reach, ramp=LIGHTER, band=0, skip=(C['void'], C['plum'], C['rose'], C['crimson'], C['brown'], C['denim'], C['cyan']) + tuple(skip))


def pillow(p, cx, cy, w, h, rot=0, col='moon', squash=0.0, line='tan'):
    """A pillow seen from the side and a little above: a puffy rectangle, its corners pulled out into ears, its sides
    pinched in, lit on top, shaded under. squash: how much it gives where something presses it (0..1)."""
    hw, hh = w / 2, h / 2
    pts = [(-hw, -hh * 0.9), (-hw * 0.5, -hh * (1.0 - squash * 0.4)), (0, -hh * (0.92 - squash * 0.5)), (hw * 0.5, -hh * (1.0 - squash * 0.4)), (hw, -hh * 0.9),
           (hw * 0.92, 0), (hw, hh * 0.9), (hw * 0.5, hh), (0, hh * 0.96), (-hw * 0.5, hh), (-hw, hh * 0.9), (-hw * 0.92, 0)]
    pid = p.shape(catmull(xf(pts, cx, cy, rot), n=6), C[col], C[line])
    shade = {'moon': ('beige', 'tan'), 'purple': ('plum', 'void'), 'lilac': ('purple', 'plum')}[col]
    p.tone(pid, catmull(xf([(-hw, hh * 0.15), (0, hh * 0.32), (hw, hh * 0.15), (hw, hh * 1.1), (-hw, hh * 1.1)], cx, cy, rot), n=4), C[shade[0]], band=1)
    p.tone(pid, catmull(xf([(-hw * 0.95, hh * 0.72), (0, hh * 0.85), (hw * 0.95, hh * 0.72), (hw, hh * 1.2), (-hw, hh * 1.2)], cx, cy, rot), n=4), C[shade[1]], band=1)
    return pid


# ---------------------------------------------------------------- her bare feet, soles toward you
# An adult woman's sole (#208): long and slender (about 2.7 times as long as it is wide), the heel narrower than the
# ball, the arch drawn in on the inner side, five slim toes tapering from the big toe. 40 units heel to toe.
SOLE = [(0.4, 20), (3.6, 18.8), (4.8, 14), (4.8, 7), (6.0, -1), (7.2, -8), (7.0, -12.5), (4.4, -15), (0, -16.2), (-4, -16.2), (-6.8, -14),
        (-7.4, -9), (-6.4, -3), (-3.2, 3), (-2.8, 10), (-3.4, 16.4)]
TOES = [(-4.4, -18.2, 2.4, 3.4), (-0.7, -19.4, 1.7, 2.8), (2.3, -18.8, 1.55, 2.5), (4.8, -17.4, 1.4, 2.1), (6.7, -15.2, 1.2, 1.8)]


def sole(p, x, y, rot, s=1.0, mirror=False):
    """A bare foot seen from below, toes away from the heel: the sole with its heel and ball, the arch a step pinker,
    five toes. rot: radians, 0 is toes up. Returns its shapes."""
    m = -1 if mirror else 1
    T = lambda pts: xf([(px * m, py) for px, py in pts], x, y, rot, s)
    ids = [p.shape(catmull(T(SOLE), n=5), C['skin'], C['brown'])]
    p.tone(ids[0], catmull(T([(-6.6, -5), (-3.4, -5.6), (-0.6, 3), (-1, 11), (-4, 11), (-4.6, 3)]), n=4), C['pink'], band=1)   # the arch
    p.tone(ids[0], catmull(T([(4.2, -2), (6.4, -4), (6, 14), (4, 17.6), (3.2, 10)]), n=4), C['pink'], band=1)                 # the outer edge
    for tx, ty, rx, ry in TOES:
        t = p.shape(catmull(T(ellipse(tx, ty, rx, ry, n=14))), C['skin'], C['brown'])
        p.tone(t, catmull(T(ellipse(tx, ty + ry * 0.5, rx, ry * 0.6, n=10))), C['pink'], band=0)
        ids.append(t)
    return ids, T


def sole_lines(p, T):
    """The sole's soft creases, drawn after the outline: under the toes."""
    p.line(catmull(T([(-6.2, -13.6), (-2, -14.8), (2.6, -14.4), (6.2, -12)]), closed=False, n=6), C['pink'])


def leg(p, pts, col='skin'):
    """A lower leg or an ankle coming out from under the duvet."""
    lid = p.shape(catmull(pts, n=5), C[col], C['brown'])
    return lid


# ---------------------------------------------------------------- her, in his tee
def sleeve(p, pts, light=None):
    sid = p.shape(catmull(pts, n=6), C['denim'], C['void'])
    if light:
        p.tone(sid, catmull(light, n=4), C['cyan'], band=1)
    return sid


def hair_strands(p, hs, n=7):
    """A few dark strands down her hair; on the pillow, strands out from her crown to the locks' points."""
    T = hs['T']
    if 'spread' in hs:
        for st in DRAPE_STRANDS:
            p.line(catmull(T(st), closed=False, n=6), C['void'], clip=np.isin(p.S, hs['spread']))
    if 'back' in hs:
        for k in range(n):
            x = -24 + k * 8
            p.line(catmull(T([(x * 0.8, -30), (x * 1.05, -14), (x * 1.15, 6)]), closed=False, n=6), C['void'], clip=np.isin(p.S, [hs['back']]))


def duvet(p, pts, near=None, lit=None, col='lilac', line='purple', shade='purple', top='moon'):
    """The thick duvet: one soft mound, its near side a step darker, the light on its top."""
    did = p.shape(catmull(pts, n=8), C[col], C[line])
    if near:
        p.tone(did, catmull(near, n=4), C[shade], band=2)
    if lit:
        p.tone(did, catmull(lit, n=6), C[top], band=1)
    return did


# ---------------------------------------------------------------- her body: an adult woman's proportions
# Paweł (#208): the first pass read as a child (her head nearly half her length, her feet half a head). She is an
# adult woman, and every picture must read so. Measured in her head's length HL (crown to chin), as a figure drawing
# is: about 7.5 heads tall; shoulders about 1.6 heads wide, hips about 1.6, the waist about 1.1; shoulders 0.4 below
# the chin, the waist 1.6, the hips' widest 2.4, the hip joint 2.9; thigh 1.9, calf 1.8, foot 0.95, upper arm 1.35,
# forearm 1.15, hand 0.75. Lying on her side the camera's tilt squeezes her across the body by 0.85.
def capsule(a, b, ra, rb, n=14):
    """A tapered capsule from point a (radius ra) to point b (radius rb), as a polygon."""
    (ax, ay), (bx, by) = a, b
    ang = math.atan2(by - ay, bx - ax)
    pts = []
    for k in range(n + 1):
        t = ang + math.pi / 2 + math.pi * k / n
        pts.append((ax + math.cos(t) * ra, ay + math.sin(t) * ra))
    for k in range(n + 1):
        t = ang - math.pi / 2 + math.pi * k / n
        pts.append((bx + math.cos(t) * rb, by + math.sin(t) * rb))
    return pts


def body_mask(parts):
    m = np.zeros((H, W), bool)
    for a, b, ra, rb in parts:
        m |= mask_of(capsule(a, b, ra, rb))
    return m


def soften(m, grow, smooth=3.0):
    """The duvet over a body: grown by its thickness, its outline smoothed into soft curves."""
    g = ndimage.binary_dilation(m, iterations=grow) if grow > 0 else m
    return ndimage.gaussian_filter(g.astype(np.float32), smooth) > 0.5


def side_body(chin, HL, yc, sq=0.85, flex=60, bend=100):
    """Her body lying on her side along the bed (head at the left), knees drawn up toward you; returns the parts under
    the duvet and the landmarks (px). chin: the chin's point; yc: the body's centre line at the shoulders. flex: the
    thighs' angle forward from the body (degrees); bend: the knees' bend. Toward you reads as down the screen at half
    its length (the camera looks down at about 30 degrees)."""
    cx = chin[0]
    A = lambda k: cx + k * HL
    r = lambda w: w * HL / 2 * sq
    sh, wa, hp, hj = A(0.45), A(1.6), A(2.4), A(2.9)
    th, ca = math.radians(flex), math.radians(flex - bend)
    hjp = (hj, yc + 6)
    knee = (hj + 1.9 * HL * math.cos(th), yc + 6 + 1.9 * HL * math.sin(th) * 0.5)
    ankle = (knee[0] + 1.8 * HL * math.cos(ca), knee[1] + 1.8 * HL * math.sin(ca) * 0.5)
    parts = [((sh, yc), (wa, yc + 3), r(1.6), r(1.02)),          # the shoulders down to the waist
             ((wa, yc + 3), (hp, yc + 2), r(1.02), r(1.72)),       # the waist out to the hips
             ((hp, yc + 2), hjp, r(1.72), r(1.4)),
             (hjp, knee, r(1.15), r(0.6)),                        # the thighs, toward you
             (knee, ankle, r(0.6), r(0.32))]                      # the calves, back under the duvet
    return parts, dict(sh=sh, wa=wa, hp=hp, hj=hj, knee=knee, ankle=ankle, yc=yc)


FOOT_P = [(0, -2), (0.5, -9), (3, -17), (6, -24), (-14, -27), (-40, -28), (-40, -14), (-14, -14), (-6, -11),   # the heel, the Achilles, the leg
          (9, -24), (20, -22), (31, -17.5), (42, -13), (50, -10), (56, -7.6), (60, -4.6), (61, -1.8), (58, 0.6), (51, 0.6), (43, 1),
          (34, -1.4), (24, -3.4), (15, -2.2), (8, 0.8), (3, 1)]


def foot_side(p, x, y, length, rot=0.0, flip=False):
    """An adult woman's bare foot from the side, toes to the right (flip: to the left), its length about her head's:
    the heel, the arch lifted, the ball, the toes; the sole a step pinker. x, y: the heel's bottom."""
    k = length / 60
    m = -1 if flip else 1
    T = lambda pts: xf([(px * k * m, py * k) for px, py in pts], x, y, rot * m)
    fid = p.shape(T(LEG_FOOT), C['skin'], C['brown'])
    p.tone(fid, catmull(T([(-1, -2), (14, -4.4), (26, -5.6), (36, -3.4), (46, -1.2), (60, -1.4), (60, 3), (-1, 3)]), n=3), C['pink'], band=1)   # the sole
    p.tone(fid, catmull(T([(-46, -10), (-20, -9), (-4, -9), (-4, 3), (-46, 3)]), n=3), C['pink'], band=1)                                         # the calf's underside
    p.tone(fid, catmull(T([(-40, -18.5), (-8, -17.6), (8, -19.6), (22, -18.4), (40, -12), (30, -13.6), (12, -16.5), (-8, -15.6), (-40, -16.4)]), n=3), C['moon'], band=0)   # light along its top
    return fid, T


def _leg_foot():
    """The lower leg and foot as one outline (heel at 0, 0, toes to +x, the leg going back to -x)."""
    top = catmull([(-46, -20), (-24, -19.5), (-8, -19), (6, -21.5), (20, -20.5), (31, -16.5), (42, -12.4), (50, -9.6), (56, -7.4), (60, -4.6), (61.5, -1.6)], closed=False, n=5)
    bot = catmull([(58.5, 0.8), (51, 0.8), (43, 1.2), (34, -1.2), (24, -3.2), (15, -2), (7, 1), (1, 0.6), (-2, -4), (-6, -7.6), (-20, -6.4), (-46, -4)], closed=False, n=5)
    return top + bot


LEG_FOOT = _leg_foot()


def foot_lines(p, T):
    p.line(catmull(T([(11, -13), (14, -11), (13, -8.5)]), closed=False, n=4), C['pink'])   # the ankle bone
    for tx in (51, 54.5, 57.5):
        p.line(T([(tx, -6.4 + (tx - 51) * 0.3), (tx + 0.6, -3.2 + (tx - 51) * 0.25)]), C['pink'])   # the toes


def leg_out(p, a, b, ra, rb):
    """A lower leg out from under the duvet to the ankle."""
    return p.shape(catmull(capsule(a, b, ra, rb), n=2), C['skin'], C['brown'])


def fill_down(m, bottom):
    """A duvet's front: each column of m filled from its top down to bottom(x) (it lies down to the bed, no gaps)."""
    out = m.copy()
    for x in range(W):
        ys = np.nonzero(m[:, x])[0]
        if len(ys):
            out[ys[0]:int(bottom(x)), x] = True
    return out


def lit_top(m, depth=4):
    """The band along a mask's top edge, where the light falls on it."""
    up = np.zeros_like(m)
    up[depth:, :] = m[:-depth, :]
    return m & ~up


# ---------------------------------------------------------------- green: asleep in your shirt, hugging your pillow
# From the bed's side, a little above: she lies on her side facing you, a little smile, her hair down over her pillow;
# the thick duvet over her shoulder, waist, hip and legs; his tee on her shoulder, her arm round his pillow; her bare
# feet out at the duvet's end. The sun through the blinds in stripes.
GX, GY, GR, GS = 71, 199, -82, 0.87


def green():
    p = Pic()
    bedroom(p)
    pillow(p, 72, 224, 150, 52, D(-3))
    hs = head(p, GX, GY, D(GR), GS, back=True, hair_spread=True)
    chin = xf([(0, 24)], GX, GY, D(GR), GS)[0]
    HL = 63 * GS
    parts, L = side_body(chin, HL, chin[1] + 4)
    yc, (kx, ky), (ax, ay) = L['yc'], L['knee'], L['ankle']
    # her feet first, soles toward you, the duvet over her ankles
    k = 0.95 * HL / 40
    end = ax - 4
    for (hx, hy, rot, mir) in ((end + 2, ay + 22, 84, True), (end + 6, ay + 6, 78, False)):
        p.shape(catmull(capsule((hx - 16, hy - 2), (hx + 2, hy - 1), 6.5, 5.2), n=2), C['skin'], C['brown'])   # the ankle into the duvet
        c = (hx + 20 * k * math.sin(D(rot)), hy - 20 * k * math.cos(D(rot)))
        sid, Ts = sole(p, c[0], c[1], D(rot), k, mirror=mir)
        (Tb if False else None)
        if mir:
            Tb = Ts
        else:
            Tf = Ts
    # the thick duvet: over her (her body grown by its thickness, its top lit) and spread on toward you to the bed's
    # edge and over it; cut back at her shoulder; her feet come out at its end
    mound = soften(body_mask(parts), 8, 3.4)
    spread = fill_down(mound, lambda x: 344)
    hem = catmull([(L['sh'] - 2, yc - 40), (L['sh'] - 4, yc), (L['sh'] - 14, yc + 40), (L['sh'] - 30, H)], closed=False, n=6)
    foot_hem = catmull([(end - 6, 0), (end - 2, ay - 24), (end + 2, ay), (end + 4, ay + 22), (end + 10, 300), (end + 14, H)], closed=False, n=6)
    duv = soften((mound | spread) & mask_of(hem + [(W, H), (W, 0)]) & ~mask_of(foot_hem + [(W, H), (W, 0)]), 0, 2.4)
    did = p.shape(duv, C['lilac'], C['purple'])
    p.tone(did, lit_top(duv, 6), C['moon'], band=1)
    p.tone(did, mask_of([(0, 296), (W, 290), (W, H), (0, H)]), C['purple'], band=2)       # its front, falling to the bed's edge
    # his tee: her shoulder and upper arm over the duvet's edge; his pillow in her arms, her forearm and hand on it
    sx, sy = L['sh'], yc - 0.55 * HL
    el = (sx + 1.0 * HL, yc + 0.22 * HL)
    pillow(p, chin[0] + 52, yc + 0.8 * HL, 1.9 * HL, 0.75 * HL, D(8), squash=0.5)
    wr = (sx + 0.1 * HL, yc + 0.58 * HL)
    p.shape(catmull(capsule(el, wr, 0.16 * HL, 0.11 * HL), n=2), C['skin'], C['brown'])                     # her forearm
    hl = 0.75 * HL
    hand = p.shape(catmull([(wr[0] + 3, wr[1] - 5), (wr[0] - hl * 0.3, wr[1] - 6.5), (wr[0] - hl * 0.75, wr[1] - 4), (wr[0] - hl, wr[1] + 1),
                            (wr[0] - hl * 0.92, wr[1] + 5), (wr[0] - hl * 0.4, wr[1] + 6), (wr[0] + 3, wr[1] + 5)], n=4), C['skin'], C['brown'])   # her hand, long fingers
    p.tone(hand, [(wr[0] - hl - 2, wr[1] + 2), (wr[0] + 4, wr[1] + 2), (wr[0] + 4, wr[1] + 8), (wr[0] - hl - 2, wr[1] + 8)], C['pink'], band=1)
    slv = sleeve(p, catmull([(sx - 14, sy + 10), (sx - 4, sy - 4), (sx + 14, sy - 6), (el[0] - 2, el[1] - 16), (el[0] + 10, el[1] - 4), (el[0] + 4, el[1] + 10),
                             (sx + 22, sy + 30), (sx - 6, sy + 28)], n=4),
                 light=[(sx - 10, sy + 6), (sx, sy - 4), (sx + 14, sy - 4), (el[0] - 4, el[1] - 14), (sx + 16, sy + 8)])
    clip_flower(p, *xf([(17, -31)], GX, GY, D(GR), GS)[0], r=3.6)
    sunlight(p)
    p.outline()
    face_lines(p, hs, 'sweet', s=GS)
    hair_strands(p, hs)
    sole_lines(p, Tb); sole_lines(p, Tf)
    p.line(catmull([(sx + 4, sy + 6), (el[0] - 14, el[1] - 2), (el[0] - 4, el[1] + 4)], closed=False, n=5), C['void'], clip=p.S == slv)   # a fold in the sleeve
    for k in range(3):   # her fingers on his pillow
        p.line([(wr[0] - hl * 0.8 + k * 7, wr[1] - 2), (wr[0] - hl * 0.76 + k * 7, wr[1] + 4)], C['pink'])
    hp, wa = L['hp'], L['wa']
    for f in ([(wa + 2, yc - 14), (wa + 8, yc + 14), (wa + 4, yc + 44), (wa - 4, 300)], [(hp + 30, yc - 18), (hp + 40, yc + 12), (kx - 6, ky + 8), (kx - 14, 300)],
              [(kx + 22, ky - 26), (kx + 34, ky - 4), (kx + 36, ky + 30), (kx + 30, 304)], [(L['sh'] + 10, 270), (L['sh'] + 4, 306)]):
        p.line(catmull(f, closed=False, n=8), C['purple'], clip=p.S == did)
    return p


# ---------------------------------------------------------------- yellow: back turned, her phone still lit
# The blinds shut, the room dim. She lies on her side with her back to you, her knees drawn up away from you, the
# thick duvet over her shoulder, waist, hip and legs; the back of her head on her pillow, her hair down it, her clip;
# her phone lit on your pillow past her face, its cool glow on the pillows and her hair. She kicked one corner off:
# one foot out at the duvet's end, its sole toward you.
YX, YY, YR, YS = 66, 199, -82, 0.83
PHONE = (168, 166)


def phone_glow():
    return mask_of(catmull(ellipse(PHONE[0] - 26, PHONE[1] + 10, 64, 26, D(-6)), n=4))


def yellow():
    p = Pic()
    bedroom(p)
    pillow(p, 140, 172, 136, 36, D(-2))     # your pillow, by the wall
    pillow(p, 72, 224, 150, 52, D(-3))
    # her phone on your pillow past her head: face up, lit
    ph = p.shape(xf([(-10, -5.5), (10, -5.5), (10, 5.5), (-10, 5.5)], PHONE[0], PHONE[1], D(-10)), C['void'], C['void'])
    scr = p.shape(xf([(-8.5, -4), (8.5, -4), (8.5, 4), (-8.5, 4)], PHONE[0], PHONE[1], D(-10)), C['cyan'], None)
    p.tone(scr, xf([(-8.5, -4), (1, -4), (-5, 4), (-8.5, 4)], PHONE[0], PHONE[1], D(-10)), C['moon'], band=1)
    hs = head_back(p, YX, YY, D(YR), YS)
    nape = xf([(0, 24)], YX, YY, D(YR), YS)[0]
    HL = 63 * YS
    parts, L = side_body(nape, HL, nape[1] + 4)
    yc, (kx, ky), (ax, ay) = L['yc'], L['knee'], L['ankle']
    # she kicked the duvet's corner off: one foot out at its end, the sole toward you (as green's, one foot)
    k = 0.95 * HL / 40
    end = ax - 4
    hx, hy, rot = end + 4, ay + 8, D(80)
    p.shape(catmull(capsule((hx - 18, hy - 2), (hx + 2, hy - 1), 7.5, 6.2), n=2), C['skin'], C['brown'])   # the ankle into the duvet
    sid, Tf = sole(p, hx + 20 * k * math.sin(rot), hy - 20 * k * math.cos(rot), rot, k)
    # her back in his tee, from her nape to where the duvet starts at her waist
    torso = body_mask(parts[:2])
    hx0 = L['sh'] + 0.62 * HL
    tee = p.shape(torso & mask_of([(nape[0] - 6, 0), (hx0 + 10, 0), (hx0 + 10, H), (nape[0] - 6, H)]), C['denim'], C['void'])
    p.tone(tee, lit_top(torso, 5), C['cyan'], band=1)
    p.tone(tee, mask_of([(0, yc + 0.35 * HL), (W, yc + 0.35 * HL), (W, H), (0, H)]), C['plum'], band=1)   # its underside, in shade
    mound = soften(body_mask(parts), 8, 3.4)
    hem = catmull([(hx0, yc - 50), (hx0 - 2, yc - 10), (hx0 - 8, yc + 30), (hx0 - 24, 300), (hx0 - 30, H)], closed=False, n=6)
    foot_hem = catmull([(end - 6, 0), (end - 2, hy - 24), (end + 2, hy), (end + 4, hy + 22), (end + 10, 300), (end + 14, H)], closed=False, n=6)
    duv = soften(fill_down(mound, lambda x: 344) & mask_of(hem + [(W, H), (W, 0)]) & ~mask_of(foot_hem + [(W, H), (W, 0)]), 0, 2.4)
    did = p.shape(duv, C['lilac'], C['purple'])
    p.tone(did, lit_top(duv, 6), C['moon'], band=1)
    p.tone(did, mask_of([(0, 296), (W, 290), (W, H), (0, H)]), C['purple'], band=2)
    clip_flower(p, *xf([(13, -30)], YX, YY, D(YR), YS)[0], r=3.6)
    # the room in the blinds' dim light; her phone's glow on the pillow and her hair the brightest thing in it
    glow = phone_glow()
    p.light(~np.isin(p.S, [scr]), ramp=DARKER_SOFT, band=0)
    reach = [s_ for s_ in range(1, p.n + 1) if p.lines.get(s_) in (C['tan'], C['void'], C['brown']) and s_ not in (ph, scr, tee, did)]
    p.light(glow, sids=reach, ramp=COOL, band=2)
    p.outline()
    back_strands(p, hs)
    sole_lines(p, Tf)
    hp, wa = L['hp'], L['wa']
    for f in ([(hp + 30, yc - 18), (hp + 40, yc + 12), (kx - 6, ky + 8), (kx - 14, 300)], [(kx + 22, ky - 26), (kx + 34, ky - 4), (kx + 36, ky + 30), (kx + 30, 304)]):
        p.line(catmull(f, closed=False, n=8), C['plum'], clip=p.S == did)
    return p


# The dim room: everything a step down (the duvet, her tee and hair keep their darks); her phone's glow: a step up,
# toward cool.
DARKER_SOFT = {12: 8, 8: 9, 9: 10, 7: 6, 6: 9, 14: 4, 11: 9, 15: 4}
COOL = {8: 12, 9: 8, 10: 9, 1: 2, 2: 4, 6: 7, 7: 12}


# ---------------------------------------------------------------- red: asleep on the couch, the TV still on
# The living room at night, lit only by the TV behind you: cool light from the front, the room falling off to dark. She
# lies on the couch on her side facing you, wrapped from shoulder to toes in the lilac duvet she dragged out of bed,
# her head on its arm cushion, a little pout (she went to sleep annoyed).
RX, RY, RR, RS = 72, 184, -82, 0.82


def red():
    p = Pic()
    p.shape([(0, 0), (W, 0), (W, 250), (0, 250)], C['plum'], None)                     # the wall, in the dark
    p.tone(1, [(0, 0), (W, 0), (W, 60), (0, 80)], C['void'], band=2)
    p.shape([(300, 18), (430, 18), (430, 112), (300, 112)], C['void'], C['purple'])      # the window: night
    for k, (sx, sy) in enumerate([(318, 40), (352, 30), (396, 52), (414, 86), (336, 92), (372, 70)]):
        p.dot(sx, sy, C['lilac'] if k % 2 else C['moon'])
    p.shape([(364, 18), (366, 18), (366, 112), (364, 112)], C['purple'], None)
    p.shape([(0, 250), (W, 250), (W, H), (0, H)], C['void'], None)                    # the floor
    # the couch: its back, seat and arms, in the TV's cool light
    back = p.shape([(6, 118), (440, 118), (440, 200), (6, 200)], C['denim'], C['void'])
    p.tone(back, [(6, 112), (470, 112), (470, 126), (6, 128)], C['cyan'], band=1)
    p.tone(back, [(6, 176), (470, 176), (470, 200), (6, 200)], C['plum'], band=2)
    seat = p.shape([(14, 196), (440, 196), (440, 300), (14, 300)], C['denim'], C['void'])
    p.tone(seat, [(14, 196), (470, 196), (470, 206), (14, 208)], C['cyan'], band=1)
    p.tone(seat, [(14, 262), (470, 262), (470, 300), (14, 300)], C['plum'], band=2)
    arm2 = p.shape(catmull([(428, 146), (452, 136), (488, 146), (490, 300), (428, 300)], n=5), C['denim'], C['void'])
    p.tone(arm2, [(420, 136), (492, 136), (492, 152), (420, 154)], C['cyan'], band=1)
    p.tone(arm2, [(420, 146), (440, 146), (440, 300), (420, 300)], C['plum'], band=1)
    arm = p.shape(catmull([(-10, 146), (14, 136), (34, 146), (38, 300), (-10, 300)], n=5), C['denim'], C['void'])
    p.tone(arm, [(-10, 136), (38, 136), (38, 152), (-10, 154)], C['cyan'], band=1)
    p.tone(arm, [(20, 146), (42, 146), (42, 300), (24, 300)], C['plum'], band=1)
    # the cushion under her head
    pillow(p, 70, 206, 104, 44, D(-4), col='purple', line='void')
    hs = head(p, RX, RY, D(RR), RS, back=True, hair_spread=True)
    chin = xf([(0, 24)], RX, RY, D(RR), RS)[0]
    HL = 63 * RS
    parts, L = side_body(chin, HL, chin[1] + 4, flex=58, bend=112)
    yc, (kx, ky), (ax, ay) = L['yc'], L['knee'], L['ankle']
    # the duvet wrapped round all of her, shoulder to toes, falling over the seat's edge
    feet = [((ax - 10, ay), (ax + 0.7 * HL, ay + 10), 0.3 * HL, 0.22 * HL)]
    mound = soften(body_mask(parts + feet), 9, 3.4)
    hem = catmull([(L['sh'] - 2, yc - 40), (L['sh'] - 6, yc), (L['sh'] - 16, yc + 40), (L['sh'] - 30, H)], closed=False, n=6)
    xr = max(np.nonzero(mound.any(axis=0))[0])
    duv = soften((fill_down(mound, lambda x: 312 - max(0, x - (xr - 70)) * 1.6) | mound) & mask_of(hem + [(W, H), (W, 0)]), 0, 2.4)
    did = p.shape(duv, C['lilac'], C['purple'])
    p.tone(did, lit_top(duv, 6), C['cyan'], band=1)                    # the TV's light along its top
    p.tone(did, mask_of([(0, 284), (W, 278), (W, H), (0, H)]), C['purple'], band=2)
    clip_flower(p, *xf([(17, -31)], RX, RY, D(RR), RS)[0], r=3.6)
    p.outline()
    face_lines(p, hs, 'pout', s=RS)
    hair_strands(p, hs)
    hp, wa = L['hp'], L['wa']
    for f in ([(wa + 2, yc - 14), (wa + 8, yc + 16), (wa + 4, yc + 46), (wa - 4, 296)], [(hp + 30, yc - 18), (hp + 40, yc + 12), (kx - 6, ky + 8), (kx - 14, 300)],
              [(ax - 6, ay - 22), (ax + 4, ay), (ax + 8, ay + 24)]):
        p.line(catmull(f, closed=False, n=8), C['purple'], clip=p.S == did)
    return p


# ---------------------------------------------------------------- unplugged: the empty bed
# The bed she left, in grey light with the blinds up: the duvet smooth on your side, folded back on hers; the sheet
# where she lay; her flower clip on her pillow; a folded note with a small heart on yours.
def unplugged():
    p = Pic()
    bedroom(p, blinds_up=True)
    pillow(p, 104, 176, 168, 56, D(-3))                   # yours, against the wall
    hers = pillow(p, 92, 228, 176, 70, D(-4), squash=0.6)   # hers, nearer, with the dent of her head
    p.tone(hers, catmull(ellipse(98, 222, 42, 14, D(-4)), n=4), C['beige'], band=1)
    # the duvet: smooth over your side; on hers its corner folded back over itself, corner to corner
    du = p.shape(catmull([(150, 168), (160, 162), (300, 158), (W + 10, 158), (W + 10, 342), (336, 342), (250, 290), (152, 240), (146, 200)], n=4), C['lilac'], C['purple'])
    p.tone(du, [(330, 318), (W + 10, 318), (W + 10, 344), (330, 344)], C['purple'], band=2)          # hanging over the bed's side
    p.tone(du, [(150, 166), (300, 160), (W + 10, 160), (W + 10, 172), (300, 174), (156, 178)], C['moon'], band=1)
    flap = p.shape(catmull([(152, 240), (190, 206), (218, 192), (228, 198), (280, 270), (334, 340), (250, 288)], n=4), C['beige'], C['purple'])   # the corner, folded back: its inside
    p.tone(flap, [(152, 238), (222, 192), (226, 200), (166, 240)], C['moon'], band=1)
    p.tone(du, [(152, 238), (222, 192), (228, 190), (236, 214), (344, 340), (334, 344)], C['purple'], band=1)   # its shadow on the duvet
    p.tone(du, [(222, 192), (250, 196), (300, 250), (344, 300), (344, 340)], C['lilac'], band=0)
    for f in ([(380, 170), (396, 240), (392, 316)], [(470, 168), (488, 240), (484, 316)], [(560, 170), (574, 236)]):   # its soft folds
        p.line(catmull(f, closed=False, n=8), C['purple'])
    # where she lay: the sheet's creases
    for f in ([(160, 262), (200, 270), (236, 290)], [(170, 296), (214, 302), (246, 316)], [(196, 252), (226, 262)]):
        p.line(catmull(f, closed=False, n=8), C['tan'])
    # the note on your pillow, folded, a heart on it; her clip in the dent of hers
    NX, NY = 128, 166
    note = p.shape(xf([(-17, -11), (17, -11), (17, 11), (-17, 11)], NX, NY, D(-8)), C['moon'], C['tan'])
    p.tone(note, xf([(-17, 0), (17, 0), (17, 11), (-17, 11)], NX, NY, D(-8)), C['beige'], band=1)
    clip_flower(p, 106, 224, r=5.4)
    # grey light: the window's light soft from the top, nothing in stripes
    p.outline()
    hx, hy = xf([(0, -4)], NX, NY, D(-8))[0]
    for (dx, dy) in ((-2, -2), (-1, -3), (1, -3), (2, -2), (-3, -1), (3, -1), (-3, 0), (3, 0), (-2, 1), (2, 1), (-1, 2), (1, 2), (0, 3),
                     (-2, -1), (-1, -1), (1, -1), (2, -1), (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0), (-1, 1), (0, 1), (1, 1), (0, 2), (0, -2), (-1, -2), (1, -2)):
        p.dot(hx + dx, hy + dy, C['rose'])
    p.line(xf([(-17, 0), (17, 0)], NX, NY, D(-8)), C['tan'])
    return p


GREY_DIM = {12: 8, 8: 9, 3: 2, 7: 6}


SCENES = {'green': green, 'yellow': yellow, 'red': red, 'unplugged': unplugged}

def indexed_png(pic):
    """The picture as a 4-bit indexed PNG in her 16 colours (the game reads it back by exact colour)."""
    from ink import PAL
    im = Image.fromarray(pic.I.clip(0, 15).astype(np.uint8), 'P')
    im.putpalette([int(h[i:i + 2], 16) for h in PAL for i in (1, 3, 5)])
    buf = io.BytesIO()
    im.save(buf, 'PNG', optimize=True, bits=4)
    return buf.getvalue()


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    bake = '--bake' in sys.argv
    names = [a for a in sys.argv[1:] if not a.startswith('--')] or list(SCENES)
    if bake:
        names = list(SCENES)
    src = {}
    for n in names:
        pic = SCENES[n]()
        pic.png(os.path.join(OUT, n + '.png'))
        src[n] = 'data:image/png;base64,' + base64.b64encode(indexed_png(pic)).decode()
        print('wrote', n, len(src[n]) // 1024, 'KB')
    if bake:
        js = ('// the morning CGs: 640 x 360, her PC-98 16 colours (indexed PNGs), one per way the night ended, drawn flat\n'
              '// (tools/morning2d/scenes.py --bake, #208)\nconst MORNING_SRC = {\n' + ',\n'.join(f'  {k}: "{v}"' for k, v in src.items()) + '\n};\n')
        open(os.path.join(ROOT, 'src', 'render', 'page', 'morning_img.js'), 'w').write(js)
        print('baked src/render/page/morning_img.js')
