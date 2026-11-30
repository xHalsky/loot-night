"""The four mornings, drawn flat (#208): python3 tools/morning2d/scenes.py [name...] writes design/morning2d/<name>.png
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
from her2d import head, head_back, back_strands, face_lines, clip_flower, spread_pts, DRAPE_STRANDS

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'design', 'morning2d')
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
SOLE = [(0, 20), (4.6, 18.4), (6.2, 12), (6.4, 4), (7.8, -5), (8.4, -11), (7.2, -15.5), (3, -17.5), (-2, -18), (-6.2, -16.4), (-8, -11),
        (-7.4, -5), (-4.8, 2), (-4.4, 10), (-4.6, 17)]
TOES = [(-4.4, -18.6, 3.0, 3.6), (0.2, -20.0, 2.1, 2.5), (3.4, -19.2, 1.9, 2.3), (5.9, -17.4, 1.7, 2.0), (7.6, -14.6, 1.5, 1.8)]


def sole(p, x, y, rot, s=1.0, mirror=False):
    """A bare foot seen from below, toes away from the heel: the sole with its heel and ball, the arch a step pinker,
    five toes. rot: radians, 0 is toes up. Returns its shapes."""
    m = -1 if mirror else 1
    T = lambda pts: xf([(px * m, py) for px, py in pts], x, y, rot, s)
    ids = [p.shape(catmull(T(SOLE), n=5), C['skin'], C['brown'])]
    p.tone(ids[0], catmull(T([(-6, -6), (-3, -7), (-2, 4), (-2.4, 12), (-5.4, 12), (-5.8, 2)]), n=4), C['pink'], band=1)    # the arch
    p.tone(ids[0], catmull(T([(4.4, 0), (6.8, -2), (6.8, 14), (4.6, 17), (3.6, 10)]), n=4), C['pink'], band=1)             # the outer edge
    for tx, ty, rx, ry in TOES:
        t = p.shape(catmull(T(ellipse(tx, ty, rx, ry, n=14))), C['skin'], C['brown'])
        p.tone(t, catmull(T(ellipse(tx, ty + ry * 0.5, rx, ry * 0.6, n=10))), C['pink'], band=0)
        ids.append(t)
    return ids, T


def sole_lines(p, T):
    """The sole's soft creases, drawn after the outline: under the toes, across the ball."""
    p.line(catmull(T([(-6.6, -14.2), (-2, -15.4), (3, -15), (6.8, -12.8)]), closed=False, n=6), C['pink'])
    p.line(catmull(T([(-6.4, -8), (0, -9.4), (5.8, -8)]), closed=False, n=6), C['pink'])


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


# ---------------------------------------------------------------- green: asleep in your shirt, hugging your pillow
# From the bed's side, a little above: she lies curled on her side, facing you, across the bed; her face on her pillow,
# eyes shut, a little smile, her hair fanned out; the thick duvet up to her shoulder; his pillow in her arms; her bare
# feet out at the foot end, soles toward you. Sun through the blinds in stripes.
GX, GY, GR, GS = 104, 186, -60, 1.75


def green():
    p = Pic()
    bedroom(p)
    pillow(p, 96, 206, 176, 72, D(-4))
    hs = head(p, GX, GY, D(GR), GS, back=True, hair_spread=True)
    # the feet first: the duvet covers their ankles
    sb, Tb = sole(p, 398, 254, D(56), 1.15, mirror=True)
    sf, Tf = sole(p, 404, 282, D(46), 1.2)
    duvet(p, [(150, 216), (172, 198), (214, 188), (262, 182), (300, 170), (332, 166), (360, 174), (382, 198), (390, 232), (396, 266), (392, 300),
              (402, 340), (130, 342), (128, 300), (136, 256)],
          near=[(120, 300), (260, 306), (400, 296), (410, 344), (120, 344)],
          lit=[(176, 200), (216, 190), (262, 186), (300, 176), (336, 170), (366, 174), (340, 182), (300, 190), (262, 198), (214, 204), (184, 210)])
    # his pillow in her arms; his tee's sleeve on her upper arm over the duvet, her forearm and hand round the pillow
    nx, ny = xf([(0, 30)], GX, GY, D(GR), GS)[0]
    pillow(p, 222, 266, 112, 52, D(12), squash=0.5)
    arm = p.shape(catmull([(nx + 34, ny + 14), (nx + 52, ny + 26), (nx + 72, ny + 38), (nx + 86, ny + 40), (nx + 84, ny + 50), (nx + 66, ny + 50), (nx + 44, ny + 36), (nx + 28, ny + 24)], n=5), C['skin'], C['brown'])
    p.tone(arm, catmull([(nx + 28, ny + 32), (nx + 84, ny + 48), (nx + 84, ny + 54), (nx + 28, ny + 40)], n=3), C['pink'], band=1)
    slv = sleeve(p, [(nx - 4, ny - 10), (nx + 14, ny - 14), (nx + 32, ny - 6), (nx + 44, ny + 8), (nx + 52, ny + 18), (nx + 36, ny + 30), (nx + 18, ny + 20), (nx + 2, ny + 8), (nx - 8, ny)],
           light=[(nx - 2, ny - 10), (nx + 14, ny - 12), (nx + 30, ny - 4), (nx + 38, ny + 6), (nx + 24, ny + 2), (nx + 8, ny - 4)])
    clip_flower(p, *xf([(17, -31)], GX, GY, D(GR), GS)[0], r=5.4)
    sunlight(p)
    p.outline()
    face_lines(p, hs, 'sweet', s=GS)
    hair_strands(p, hs)
    sole_lines(p, Tb); sole_lines(p, Tf)
    p.line(catmull([(nx + 10, ny + 2), (nx + 26, ny + 12), (nx + 34, ny + 24)], closed=False, n=5), C['void'], clip=p.S == slv)   # a fold in the sleeve
    for f in ([(290, 182), (302, 226), (300, 270)], [(346, 172), (360, 214), (366, 262), (360, 300)], [(250, 296), (266, 316)], [(150, 300), (176, 318)]):
        p.line(catmull(f, closed=False, n=8), C['purple'])
    for k in range(3):   # her fingers on his pillow
        p.line([(nx + 76 + k * 3, ny + 41), (nx + 78 + k * 3, ny + 48)], C['pink'])
    return p


# ---------------------------------------------------------------- yellow: back turned, her phone still lit
# The blinds shut, the room dim. She lies on her side with her back to you, the duvet up over her shoulder, the back of
# her head on her pillow, her hair down it, her clip; her phone lies lit on the pillow past her face, its cool glow on
# the pillow and her hair. She kicked one corner off: one foot out at the foot end.
YX, YY, YR, YS = 110, 190, -62, 1.75
PHONE = (190, 158)


def phone_glow():
    return mask_of(catmull(ellipse(PHONE[0] - 14, PHONE[1] + 10, 58, 34, D(-12)), n=4))


def yellow():
    p = Pic()
    bedroom(p)
    pillow(p, 104, 204, 182, 74, D(-4))
    # her phone on the pillow past her head: face up, lit
    ph = p.shape(xf([(-13, -7), (13, -7), (13, 7), (-13, 7)], PHONE[0], PHONE[1], D(-14)), C['void'], C['void'])
    scr = p.shape(xf([(-11, -5), (11, -5), (11, 5), (-11, 5)], PHONE[0], PHONE[1], D(-14)), C['cyan'], None)
    p.tone(scr, xf([(-11, -5), (2, -5), (-6, 5), (-11, 5)], PHONE[0], PHONE[1], D(-14)), C['moon'], band=1)
    hs = head_back(p, YX, YY, D(YR), YS)
    leg(p, [(370, 290), (386, 280), (398, 282), (394, 294), (380, 300)])
    sf, Tf = sole(p, 402, 266, D(40), 1.2)
    nx, ny = xf([(0, 40)], YX, YY, D(YR), YS)[0]
    duvet(p, [(nx - 18, ny - 8), (nx + 4, ny - 30), (nx + 40, ny - 40), (250, 176), (300, 168), (340, 170), (372, 184), (388, 214), (392, 250), (386, 292),
              (402, 340), (124, 342), (120, 300), (nx - 26, ny + 22)],
          near=[(118, 280), (220, 262), (300, 250), (380, 256), (410, 344), (118, 344)],
          lit=[(nx + 6, ny - 26), (nx + 40, ny - 36), (250, 182), (300, 174), (338, 176), (300, 184), (250, 192), (nx + 40, ny - 26)])
    # his tee's collar and the top of her shoulder at the duvet's edge
    tee = sleeve(p, [(nx - 20, ny + 2), (nx - 12, ny - 14), (nx + 4, ny - 24), (nx + 24, ny - 28), (nx + 40, ny - 26), (nx + 22, ny - 14), (nx + 2, ny - 2), (nx - 10, ny + 10)],
                 light=[(nx - 10, ny - 12), (nx + 4, ny - 22), (nx + 24, ny - 26), (nx + 8, ny - 16)])
    clip_flower(p, *xf([(16, -30)], YX, YY, D(YR), YS)[0], r=5.4)
    # the room in the blinds' dim light; her phone's glow on the pillow and her hair the brightest thing in it
    glow = phone_glow()
    p.light(~np.isin(p.S, [scr]), ramp=DARKER_SOFT, band=0)
    reach = [s_ for s_ in range(1, p.n + 1) if p.lines.get(s_) in (C['tan'], C['void'], C['brown']) and s_ not in (ph, scr, tee)]
    p.light(glow, sids=reach, ramp=COOL, band=2)
    p.outline()
    back_strands(p, hs)
    sole_lines(p, Tf)
    for f in ([(270, 180), (282, 226), (290, 266)], [(334, 172), (350, 214), (356, 258), (352, 296)], [(170, 290), (196, 312)]):
        p.line(catmull(f, closed=False, n=8), C['plum'])
    return p


# The dim room: everything a step down (the duvet, her tee and hair keep their darks); her phone's glow: a step up,
# toward cool.
DARKER_SOFT = {12: 8, 8: 9, 9: 10, 7: 6, 6: 9, 14: 4, 11: 9, 15: 4}
COOL = {8: 12, 9: 8, 10: 9, 1: 2, 2: 4, 6: 7, 7: 12}


# ---------------------------------------------------------------- red: asleep on the couch, the TV still on
# The living room at night, lit only by the TV behind you: cool light from the front, the room falling off to dark. She
# lies on the couch, wrapped from shoulder to toes in the lilac duvet she dragged out of bed, her head on its arm
# cushion, facing you, a little pout (she went to sleep annoyed).
RX, RY, RR, RS = 106, 178, -70, 1.75


def red():
    p = Pic()
    p.shape([(0, 0), (W, 0), (W, 250), (0, 250)], C['plum'], None)                     # the wall, in the dark
    p.tone(1, [(0, 0), (W, 0), (W, 60), (0, 80)], C['void'], band=2)
    win = p.shape([(300, 18), (430, 18), (430, 120), (300, 120)], C['void'], C['purple'])   # the window: night
    for k, (sx, sy) in enumerate([(318, 40), (352, 30), (396, 52), (414, 86), (336, 92), (372, 70)]):
        p.dot(sx, sy, C['lilac'] if k % 2 else C['moon'])
    p.shape([(364, 18), (366, 18), (366, 120), (364, 120)], C['purple'], None)
    p.shape([(0, 250), (W, 250), (W, H), (0, H)], C['void'], None)                    # the floor
    # the couch: its back, seat and arm, in the TV's cool light
    back = p.shape([(10, 116), (436, 116), (436, 214), (10, 214)], C['denim'], C['void'])
    p.tone(back, [(10, 112), (470, 112), (470, 124), (10, 126)], C['cyan'], band=1)
    p.tone(back, [(10, 186), (470, 186), (470, 214), (10, 214)], C['plum'], band=2)
    seat = p.shape([(20, 206), (436, 206), (436, 300), (20, 300)], C['denim'], C['void'])
    p.tone(seat, [(20, 206), (470, 206), (470, 216), (20, 218)], C['cyan'], band=1)
    p.tone(seat, [(20, 262), (470, 262), (470, 300), (20, 300)], C['plum'], band=2)
    arm2 = p.shape(catmull([(424, 150), (450, 140), (488, 150), (490, 300), (424, 300)], n=5), C['denim'], C['void'])
    p.tone(arm2, [(420, 140), (492, 140), (492, 156), (420, 158)], C['cyan'], band=1)
    p.tone(arm2, [(420, 150), (440, 150), (440, 300), (420, 300)], C['plum'], band=1)
    arm = p.shape(catmull([(-10, 150), (30, 140), (62, 150), (66, 300), (-10, 300)], n=5), C['denim'], C['void'])
    p.tone(arm, [(-10, 140), (66, 140), (66, 156), (-10, 158)], C['cyan'], band=1)
    p.tone(arm, [(40, 150), (70, 150), (70, 300), (44, 300)], C['plum'], band=1)
    # the cushion under her head
    pillow(p, 96, 196, 120, 56, D(-8), col='purple', line='void')
    hs = head(p, RX, RY, D(RR), RS, back=True, hair_spread=True)
    nx, ny = xf([(0, 34)], RX, RY, D(RR), RS)[0]
    # the duvet wrapped round her, shoulder to toes, falling over the seat's edge
    duvet(p, [(nx - 14, ny - 10), (nx + 10, ny - 26), (220, 170), (290, 164), (360, 170), (404, 184), (420, 208), (414, 240), (420, 280), (410, 310),
              (300, 318), (200, 320), (130, 316), (120, 280), (nx - 22, ny + 26)],
          near=[(116, 262), (250, 270), (420, 256), (424, 322), (116, 322)],
          lit=[(nx + 12, ny - 20), (220, 176), (290, 170), (360, 176), (400, 190), (360, 186), (290, 182), (220, 188), (nx + 14, ny - 8)],
          top='cyan')
    clip_flower(p, *xf([(17, -31)], RX, RY, D(RR), RS)[0], r=5.4)
    # the TV's light: cool, from the front, the far side of everything falling into dark
    p.light(np.ones((H, W), bool), sids=[hs['face'], hs['neck']], ramp=TV_SKIN, band=0)
    p.outline()
    face_lines(p, hs, 'pout', s=RS)
    hair_strands(p, hs)
    for f in ([(256, 172), (270, 220), (276, 262)], [(340, 170), (356, 216), (360, 258), (354, 300)], [(170, 290), (200, 312)]):
        p.line(catmull(f, closed=False, n=8), C['purple'])
    return p


TV_SKIN = {}   # her skin keeps its colours in the TV's light; the far side of her face is shaded in head()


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
