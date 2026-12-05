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
# An adult woman's head (#208 after Paweł: the first pass read as a child): an oval face that tapers from the
# cheekbones to a defined chin, the eyes at the middle of the head (crown -39, chin 24), a slender neck, side locks
# framing it; the bangs end above the brows.
FACE = [(-16, -14), (-16.4, -3), (-15.2, 6), (-12, 13), (-6.5, 20), (-2, 23.4), (0, 24), (2, 23.4), (6.5, 20), (12, 13), (15.2, 6),
        (16.4, -3), (16, -14), (10, -22), (0, -25), (-10, -22)]
NECK = [(-6, 14), (6, 14), (6.4, 42), (-6.4, 42)]
BANGS = [(-22, -24), (-14, -35), (0, -38), (14, -35), (22, -24), (21, -12), (18, -7), (15, -12), (11, -6), (7.5, -11), (3, -5.5), (-1.5, -10.5),
         (-5.5, -5.5), (-9.5, -10.5), (-13, -6.5), (-16, -11.5), (-19, -7), (-21.5, -12)]
LOCK_L = [(-15.5, -14), (-22, -12), (-23, 10), (-22, 36), (-18, 58), (-15, 40), (-14, 14), (-13.5, -2)]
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
    p.tone(ids['face'], catmull(T([(-19, -14), (-19, 28), (-8, 28), (-12.5, 10), (-14, -4)])), C['pink'], band=1)
    p.tone(ids['face'], catmull(T([(-20, -16), (20, -16), (20, -11), (0, -8), (-20, -11)])), C['pink'], band=1)
    p.tone(ids['face'], catmull(T([(-6, 19), (0, 21), (6, 19), (6, 26), (-6, 26)]), n=4), C['pink'], band=1)   # under the chin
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
        # a closed eye at the middle of her head: a long, shallow arc, its outer end swept out into lashes
        eye = [(sgn * 3.5, -1.6), (sgn * 6.5, -0.4), (sgn * 10, -0.2), (sgn * 12.8, -1.2)]
        p.line(catmull(T(eye), closed=False, n=8), C['void'], width=w)
        p.line(T([(sgn * 12.8, -1.2), (sgn * 15, -2.6)]), C['void'], width=w)
        p.line(T([(sgn * 12.2, -0.6), (sgn * 14.6, 0.6)]), C['void'], width=w)
        p.line(catmull(T([(sgn * 4.5, -4.2), (sgn * 8.5, -3.6), (sgn * 12, -4.2)]), closed=False, n=6), C['pink'], clip=p.S == ids['face'])   # the lid's crease
        # the brow: long and slim, just under the bangs
        p.line(catmull(T([(sgn * 4, -7.4), (sgn * 9, -9.2), (sgn * 14, -8.4)] if mood == 'pout' else [(sgn * 4, -8.6), (sgn * 9, -9.8), (sgn * 14, -9.2)]), closed=False, n=5), C['brown'], clip=p.S == ids['face'])
        if blush:   # a light blush: three short rose hatches high on the cheek
            cx, cy = sgn * 10.5, 5
            for k in range(3):
                p.line(T([(cx - 3 + k * 2.6, cy + 1.6), (cx - 1.6 + k * 2.6, cy - 1.6)]), C['rose'])
    # the nose: its bridge and a shadow under its tip
    p.line(T([(0.6, 2.5), (1.6, 7.2)]), C['pink'], width=w)
    p.line(T([(-0.8, 8.4), (1.8, 8.4)]), C['pink'], width=w)
    # the lips: the upper lip's line with its dip, the lower lip a short rose stroke
    if mood == 'pout':
        p.line(catmull(T([(-3.6, 13.4), (-1, 12.6), (0, 13), (1, 12.6), (3.6, 13.4)]), closed=False, n=4), C['brown'], width=w)
        p.line(T([(-1.6, 15), (1.6, 15)]), C['rose'], width=w)
    else:
        p.line(catmull(T([(-3.8, 12.6), (-1.2, 13.4), (0, 13.1), (1.2, 13.4), (3.8, 12.6)]), closed=False, n=4), C['brown'], width=w)
        p.line(T([(-1.6, 14.8), (1.6, 14.8)]), C['rose'], width=w)


# her head from behind: about three quarters as wide as it is long, as an adult's (its hair included)
BACK_ROUND = [(-24, -6), (-22.5, -28), (-12.5, -39), (0, -41), (12.5, -39), (22.5, -28), (25, -6), (24, 14), (19, 30), (8, 38), (0, 39), (-8, 38),
              (-19, 30), (-24, 14)]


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
    ids['cheek'] = p.shape(catmull(T([(19, 2), (25.5, 6), (28, 16), (25, 28), (16, 37), (13, 22)]), n=5), C['skin'], C['brown'])
    p.tone(ids['cheek'], catmull(T([(10, 0), (19, 4), (17, 36), (10, 36)]), n=3), C['pink'], band=1)
    ids['back'] = p.shape(catmull(T(BACK_ROUND)), C['plum'], C['void'])
    # the sheen: a wide band across the back of her head, purple with denim in its middle
    sheen = [(-24, -12), (-16, -27), (0, -33), (16, -27), (24, -12), (23, -4), (14, -17), (0, -22), (-14, -17), (-23, -4)]
    p.tone(ids['back'], catmull(T(sheen)), C['purple'], band=1)
    p.tone(ids['back'], catmull(T([(-17, -20), (0, -28), (17, -20), (16, -17), (0, -25), (-16, -17)]), n=6), C['denim'], band=0)
    # the hair parted over her nape, falling to both sides
    ids['nape'] = [p.shape(catmull(T([(-2, 18), (-14, 26), (-22, 40), (-18, 56), (-10, 44), (-4, 32)]), n=5), C['plum'], C['void']),
                   p.shape(catmull(T([(2, 18), (14, 26), (22, 40), (18, 56), (10, 44), (4, 32)]), n=5), C['plum'], C['void'])]
    ids['T'] = T
    return ids


def back_strands(p, ids):
    T = ids['T']
    for k in range(5):
        x = -16 + k * 8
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


# ---------------------------------------------------------------- awake (the opener, #271)
def face_awake(p, ids, state='smile', blink=False, s=1.0):
    """Her face awake and looking up at you: open eyes (a pale almond, a denim iris with a highlight, long upper lashes)
    or, in a blink, the closed arc; the brows, nose and lips. state 'smile': a small warm smile, the brows soft;
    'brow': her left brow (the right in the picture) raised high, the mouth pulled up on that side, the lids a little
    low (the \"Liar.\" look)."""
    T = ids['T']
    w = 2 if s >= 2 else 1
    for sgn in (-1, 1):
        raised = state == 'brow' and sgn == 1
        lid = 0.9 if state == 'brow' else 0.0   # the knowing look: the upper lid a touch lower
        if blink:
            eye = [(sgn * 3.5, -1.6), (sgn * 6.5, -0.2), (sgn * 10, 0.0), (sgn * 12.8, -1.2)]
            p.line(catmull(T(eye), closed=False, n=8), C['void'], width=w)
            p.line(T([(sgn * 12.8, -1.2), (sgn * 15, -2.8)]), C['void'], width=w)
            p.line(T([(sgn * 12.2, -0.4), (sgn * 14.6, 0.8)]), C['void'], width=w)
        else:
            top = [(sgn * 3.4, -1.0), (sgn * 6.4, -3.4 + lid), (sgn * 10.0, -3.9 + lid), (sgn * 13.0, -1.8)]
            bot = [(sgn * 13.0, -1.8), (sgn * 10.6, 1.4), (sgn * 7.0, 1.9), (sgn * 4.0, 0.8)]
            white = p.shape(catmull(T(top + bot), n=6), C['moon'], None)
            m = p.mask(white)
            ix, iy = sgn * 8.4, -0.9
            iris = p.shape(catmull(T(ellipse(ix, iy, 3.0, 3.1, n=20)), n=2), C['denim'], None, clip=m)
            p.shape(catmull(T(ellipse(ix, iy + 0.5, 1.5, 1.6, n=14)), n=2), C['void'], None, clip=m)
            p.tone(iris, catmull(T(ellipse(ix, iy + 1.8, 2.4, 1.2, n=12)), n=2), C['cyan'], band=0)   # the lower iris catches the light
            hx, hy = T([(ix - sgn * 1.1, iy - 1.3)])[0]
            p.dot(hx, hy, C['moon'])
            p.line(catmull(T(top), closed=False, n=8), C['void'], width=w)            # the upper lid's lash line
            p.line(T([(sgn * 13.0, -1.8), (sgn * 15.4, -3.2)]), C['void'], width=w)   # its flick
            p.line(T([(sgn * 12.4, -2.4), (sgn * 14.6, -4.4)]), C['void'], width=w)
            p.line(catmull(T(bot[1:]), closed=False, n=5), C['pink'])                  # the lower lid, soft
            p.line(catmull(T([(sgn * 4.5, -5.0), (sgn * 8.5, -5.4 + lid), (sgn * 12, -4.4)]), closed=False, n=6), C['pink'])   # the lid's crease
        if raised:
            brow = [(sgn * 3.6, -10.2), (sgn * 8.8, -14.4), (sgn * 14.6, -12.0)]
        elif state == 'brow':
            brow = [(sgn * 4, -8.2), (sgn * 9, -9.2), (sgn * 14, -8.0)]
        else:
            brow = [(sgn * 4, -9.0), (sgn * 9, -10.4), (sgn * 14, -9.4)]
        if raised:   # the bangs part over the lifted brow: a patch of forehead, the brow arched across it
            p.shape(catmull(T([(2.6, -8.6), (3.4, -13.6), (8.6, -17.2), (15.4, -14.6), (15.8, -9.6), (9.6, -11.0)]), n=4), C['skin'], None)
        p.line(catmull(T(brow), closed=False, n=5), C['brown'], width=2 if raised else w)   # lifted over the bangs: lighter, so it shows on the hair
        cx, cy = sgn * 10.5, 6
        for k in range(3):
            p.line(T([(cx - 3 + k * 2.6, cy + 1.6), (cx - 1.6 + k * 2.6, cy - 1.6)]), C['rose'])   # the blush
    p.line(T([(0.6, 2.9), (1.6, 7.4)]), C['pink'], width=w)
    p.line(T([(-0.8, 8.6), (1.8, 8.6)]), C['pink'], width=w)
    if state == 'brow':   # the smirk: pulled up on the raised side
        p.line(catmull(T([(-4.2, 13.2), (-1.5, 13.8), (1.5, 13.6), (4.0, 12.6), (5.4, 11.2)]), closed=False, n=5), C['brown'], width=w)
        p.line(T([(-1.2, 15.6), (2.4, 15.4)]), C['rose'], width=w)
    else:   # a small warm smile: the corners up, the lower lip rose
        p.line(catmull(T([(-5.0, 12.2), (-3.0, 14.0), (0, 14.8), (3.0, 14.0), (5.0, 12.2)]), closed=False, n=5), C['brown'], width=w)
        p.line(T([(-2.2, 16.0), (2.2, 16.0)]), C['rose'], width=w)
        p.dot(*T([(-5.6, 11.6)])[0], C['pink']); p.dot(*T([(5.6, 11.6)])[0], C['pink'])   # the dimples
