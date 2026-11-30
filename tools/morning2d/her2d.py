"""Her, drawn flat (#208): her likeness from the build (long straight black hair with a cool sheen, blunt bangs cut in
points, pale skin with pink blush and hatching, the pink clip high on her head, no glasses), asleep. One head in local
units (upright, facing you, the face's centre at 0, 0; about 50 tall at s 1), turned and placed per scene."""
import math

from ink import C, catmull, ellipse, xf

BACK = [(-30, -10), (-28, -30), (-14, -38), (0, -39), (14, -38), (28, -30), (31, -8), (32, 20), (30, 40), (18, 46), (0, 40),
        (-18, 46), (-30, 40), (-32, 20)]
# her hair lying on the pillow: fanned out past her crown, longer on the side she lies on
def spread_pts(a0=-196, a1=16, n=5, r0=43, r1=49, cy=-6):
    """Her hair fanned on the pillow round her crown (local units): n + 1 pointed locks between angles a0 and a1
    (degrees, -90 up), the points out at r1, the notches between them at r0."""
    pts = []
    for k in range(0, 221):
        t = k / 220; a = math.radians(a0 + (a1 - a0) * t)
        r = r0 + (r1 - r0) * (1 - abs(math.sin(math.pi * t * n))) ** 1.15
        pts.append((math.cos(a) * r, cy + math.sin(a) * r))
    return pts + [(34, 24), (0, 32), (-34, 24)]


# her long hair lying on the pillow, falling to her right (the side she lies on): past her crown and down the pillow in
# straight locks with pointed ends (local units)
DRAPE = [(8, -45), (-10, -46), (-28, -40), (-42, -26), (-48, -4), (-51, 20), (-55, 46), (-60, 70), (-52, 62), (-47, 78), (-41, 62), (-34, 76),
         (-30, 58), (-24, 44), (-28, 20), (-28, -10), (-16, -36), (6, -38)]
DRAPE_STRANDS = [[(-14, -42), (-34, -30), (-42, -6), (-46, 24), (-52, 54)], [(-6, -43), (-28, -34), (-38, -10), (-41, 20), (-45, 50), (-48, 66)],
                 [(-22, -39), (-40, -22), (-46, 4), (-50, 34), (-56, 60)], [(-30, -28), (-34, 0), (-36, 28), (-38, 52)]]
SPREAD2 = [(-30, 34), (-44, 22), (-58, 2), (-52, -16), (-62, -34), (-46, -46), (-48, -62), (-26, -60), (-14, -74), (2, -60), (22, -66), (30, -50), (46, -44), (38, -28), (30, -10), (0, -28)]
SPREAD = [(-34, 30), (-46, 0), (-50, -34), (-36, -58), (-10, -66), (18, -62), (40, -46), (40, -20), (30, -8), (14, -30), (-14, -32), (-30, -8)]
FACE = [(-19, -12), (-18.5, 6), (-12, 19), (-3, 25), (0, 25.5), (3, 25), (12, 19), (18.5, 6), (19, -12), (12, -22), (0, -25), (-12, -22)]
NECK = [(-7, 16), (7, 16), (8, 36), (-8, 36)]
BANGS = [(-23, -24), (-14, -35), (0, -38), (14, -35), (23, -24), (23, -9), (19, -3), (16, -10), (12, -2), (8, -9), (3, -1), (-2, -8), (-6, -1),
         (-10, -8), (-14, -2), (-17, -9), (-20, -3), (-23, -10)]
LOCK_L = [(-17, -14), (-24, -12), (-25, 10), (-23, 34), (-18, 48), (-16, 34), (-15, 12), (-14, -2)]
LOCK_R = [(x * -1, y) for x, y in LOCK_L]


def head(p, ox, oy, rot, s=1.0, mood='sweet', clip_side=1, hair_spread=None, back=True, face_light=None):
    """Draw her sleeping head. rot: radians (0 upright). mood: 'sweet' (a soft smile), 'pout' (red: she went to sleep
    annoyed), 'calm'. hair_spread: an extra local point list for hair fanned on the pillow. Returns the shapes."""
    T = lambda pts: xf(pts, ox, oy, rot, s)
    ids = {}
    if back:
        if hair_spread:   # her long hair lying on the pillow, falling to the side she lies on
            pts = hair_spread if isinstance(hair_spread, (list, tuple)) else DRAPE
            sp = p.shape(catmull(T(pts), n=6), C['plum'], C['void'])
            ids['spread'] = [sp]
            p.tone(sp, catmull(T([(-6, -44), (-26, -39), (-40, -26), (-46, -4), (-49, 22), (-53, 48), (-49, 48), (-45, 22), (-42, -4), (-36, -24), (-24, -35), (-6, -40)]), n=6), C['purple'], band=1)
            p.tone(sp, catmull(T([(-30, -34), (-41, -20), (-45, 0), (-43, 0), (-39, -20), (-29, -32)]), n=4), C['denim'], band=0)
        ids['back'] = p.shape(catmull(T(BACK)), C['plum'], C['void'])
    ids['neck'] = p.shape(catmull(T(NECK), n=4), C['pink'], C['brown'])
    ids['face'] = p.shape(catmull(T(FACE)), C['skin'], C['brown'])
    # the face's shade: the side away from the light, under the bangs
    p.tone(ids['face'], catmull(T([(-21, -14), (-21, 30), (-10, 30), (-14, 8), (-16, -6)])), C['pink'], band=1)
    p.tone(ids['face'], catmull(T([(-22, -14), (22, -14), (22, -6), (0, -3), (-22, -6)])), C['pink'], band=1)
    ids['lockL'] = p.shape(catmull(T(LOCK_L)), C['plum'], C['void'])
    ids['lockR'] = p.shape(catmull(T(LOCK_R)), C['plum'], C['void'])
    ids['bangs'] = p.shape(catmull(T(BANGS), n=6), C['plum'], C['void'])
    hair = [ids['bangs'], ids['lockL'], ids['lockR']] + ([ids['back']] if back else [])
    # the sheen: a cool band round the crown, purple with denim in its middle
    p.tone(hair, catmull(T([(-26, -27), (-14, -34), (0, -36), (14, -34), (26, -27), (24, -23), (13, -29), (0, -31), (-13, -29), (-24, -23)])), C['purple'], band=1)
    p.tone(hair, catmull(T([(-12, -31.5), (0, -33.5), (12, -31.5), (11, -30), (0, -32), (-11, -30)]), n=4), C['denim'], band=0)
    p.tone(hair, catmull(T([(-25, 0), (-24.5, 30), (-21, 30), (-21, 2)]), n=4), C['purple'], band=1)
    p.tone(hair, catmull(T([(25, 0), (24.5, 30), (21, 30), (21, 2)]), n=4), C['purple'], band=1)
    ids['T'] = T
    return ids


def face_lines(p, ids, mood='sweet', blush=True, s=1.0):
    """The closed eyes, lashes, brows, nose, mouth and blush: drawn after the outline pass. s: the head's scale (lines
    thicken with it)."""
    T = ids['T']
    w = 2 if s >= 2 else 1
    for sgn in (-1, 1):
        # a closed eye: a soft downward arc, heavier to its outer corner, lashes off it
        eye = [(sgn * 4, 2.5), (sgn * 7, 4.6), (sgn * 10.5, 4.8), (sgn * 13.5, 3.2), (sgn * 15, 1.6)]
        p.line(catmull(T(eye), closed=False, n=8), C['void'], width=w)
        p.line(catmull(T([(x, y + 0.7) for x, y in eye[1:4]]), closed=False, n=6), C['void'], width=w)
        p.line(T([(sgn * 15, 1.6), (sgn * 17.2, 0.6)]), C['void'], width=w)
        p.line(T([(sgn * 13.5, 3.4), (sgn * 15.6, 5.0)]), C['void'], width=w)
        if s >= 2:   # close up: the lid's crease above, a lash between
            p.line(catmull(T([(sgn * 5, 0.4), (sgn * 9, 1.4), (sgn * 13, 0.6)]), closed=False, n=6), C['pink'])
            p.line(T([(sgn * 10.5, 5.2), (sgn * 11, 6.6)]), C['void'])
            p.line(T([(sgn * 8, 5.1), (sgn * 8.2, 6.3)]), C['void'])
        # the brow, a thin soft line under the bangs' tips
        p.line(catmull(T([(sgn * 5, -6.5), (sgn * 10, -8), (sgn * 15, -7.4)] if mood == 'pout' else [(sgn * 5, -8), (sgn * 10, -9.2), (sgn * 15, -8.4)]), closed=False, n=5), C['brown'], clip=p.S == ids['face'])
        if blush:   # blush: rose hatching across the cheek, as the build's her
            cx, cy = sgn * 11, 10
            for k in range(4):
                p.line(T([(cx - 4 + k * 2.4, cy + 2.2), (cx - 2.2 + k * 2.4, cy - 2)]), C['rose'])
    # nose and mouth
    p.line(T([(0.4, 9.6), (1.0, 11.0)]), C['pink'], width=w)
    if mood == 'pout':
        p.line(catmull(T([(-3, 17.5), (0, 16.6), (3, 17.5)]), closed=False, n=4), C['brown'], width=w)
    else:
        p.line(catmull(T([(-3.2, 16.2), (-1, 17.6), (1, 17.6), (3.2, 16.2)]), closed=False, n=4), C['brown'], width=w)
        p.line(T([(-1, 18.6), (1, 18.6)]), C['rose'])


BACK_ROUND = [(-31, -6), (-29, -28), (-16, -39), (0, -41), (16, -39), (29, -28), (32, -6), (31, 14), (24, 30), (10, 38), (0, 39), (-10, 38),
              (-24, 30), (-31, 14)]


def head_back(p, ox, oy, rot, s=1.0, drape=True):
    """Her head from behind, lying on her pillow (back turned): the back of her hair with its sheen, the long hair
    falling to the pillow, the nape at the bottom. Returns the shapes, as head() does."""
    T = lambda pts: xf(pts, ox, oy, rot, s)
    ids = {}
    if drape:
        sp = p.shape(catmull(T(DRAPE), n=6), C['plum'], C['void'])
        ids['spread'] = [sp]
        p.tone(sp, catmull(T([(-6, -44), (-26, -39), (-40, -26), (-46, -4), (-49, 22), (-53, 48), (-49, 48), (-45, 22), (-42, -4), (-36, -24), (-24, -35), (-6, -40)]), n=6), C['purple'], band=1)
    ids['neck'] = p.shape(catmull(T([(-9, 26), (9, 26), (10, 46), (-10, 46)]), n=4), C['pink'], C['brown'])
    # the edge of her cheek and jaw past her hair, on the side up off the pillow
    ids['cheek'] = p.shape(catmull(T([(24, 4), (32, 8), (35.5, 18), (32, 30), (22, 39), (18, 24)]), n=5), C['skin'], C['brown'])
    p.tone(ids['cheek'], catmull(T([(14, 0), (24, 4), (22, 36), (14, 36)]), n=3), C['pink'], band=1)
    ids['back'] = p.shape(catmull(T(BACK_ROUND)), C['plum'], C['void'])
    # the sheen: a wide band across the back of her head, purple with denim in its middle
    sheen = [(-30, -12), (-20, -27), (0, -33), (20, -27), (30, -12), (29, -4), (18, -17), (0, -22), (-18, -17), (-29, -4)]
    p.tone(ids['back'], catmull(T(sheen)), C['purple'], band=1)
    p.tone(ids['back'], catmull(T([(-22, -20), (0, -28), (22, -20), (21, -17), (0, -25), (-21, -17)]), n=6), C['denim'], band=0)
    # the hair parted over her nape, falling to both sides
    ids['nape'] = [p.shape(catmull(T([(-2, 18), (-14, 26), (-22, 40), (-18, 56), (-10, 44), (-4, 32)]), n=5), C['plum'], C['void']),
                   p.shape(catmull(T([(2, 18), (14, 26), (22, 40), (18, 56), (10, 44), (4, 32)]), n=5), C['plum'], C['void'])]
    ids['T'] = T
    return ids


def back_strands(p, ids):
    T = ids['T']
    for k in range(5):
        x = -20 + k * 10
        p.line(catmull(T([(x * 0.6, -36), (x * 1.0, -14), (x * 0.95, 12), (x * 0.5, 30)]), closed=False, n=6), C['void'], clip=p.S == ids['back'])
    if 'spread' in ids:
        for st in DRAPE_STRANDS:
            p.line(catmull(T(st), closed=False, n=6), C['void'], clip=p.S == ids['spread'][0])


def clip_flower(p, ox, oy, r=3.6):
    """Her pink clip: a small flower, rose petals round a pale centre."""
    for k in range(5):
        a = -math.pi / 2 + k * 2 * math.pi / 5
        p.shape(catmull(ellipse(ox + math.cos(a) * r * 0.75, oy + math.sin(a) * r * 0.75, r * 0.62, r * 0.62, n=12)), C['rose'], C['crimson'])
    p.shape(catmull(ellipse(ox, oy, r * 0.42, r * 0.42, n=10)), C['skin'], None)
