"""The opener's picture (#271; claude/loot-night-prologue.md section 1): the living room in the evening, seen from where
he stands. She is on the couch under a blanket, her TV's cool light on her from the left, her feet tucked up, looking up
at you with a small smile. Drawn flat in 2D with her likeness, in her 16 PC-98 colours, as the mornings (#208): a stand-in
until Paweł draws it.

    python3 tools/morning2d/prologue.py          # previews in test/shots/morning2d/
    python3 tools/morning2d/prologue.py --bake   # and src/render/page/prologue_img.js

Four pictures of one scene: she smiles or raises an eyebrow (the "Liar." line), each open-eyed or mid-blink. The TV's
flicker is the page's (it lifts the lit side by a step in a checker). Her paper window covers y 284 and down: what
matters stays above it.

The adult rule (0.138.1, eye-candy.md): her head (crown to chin) is 69 px, her seated figure to the top of the
blanket's fold 2.4 heads below her crown, her shoulders 112 px (1.6 heads), the hair falls past them, the face an oval with a chin, the eyes at the
middle of the head, long lashes, a slender neck; cosy clothes, nothing suggestive, no age cues. The check is
`python3 tools/morning2d/prologue.py --check`: the head against the figure, measured from the picture.
"""
import base64
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from ink import Pic, C, catmull, ellipse, xf, mask_of, LIGHTER, W, H
from her2d import head, face_awake, clip_flower
import scenes as SC

D = math.radians
HX, HY, HS = 330, 80, 1.1   # her face's centre and the head's scale: crown at y 37, chin at y 106 (69 px)


def room(p):
    """The wall, the floor, the couch behind her, the lamp, the picture, the TV's corner."""
    p.shape([(0, 0), (W, 0), (W, 226), (0, 226)], C['purple'], None)
    wall = 1
    p.tone(wall, [(0, 0), (W, 0), (W, 26), (0, 40)], C['plum'], band=2)                    # the ceiling's shade
    p.tone(wall, [(0, 168), (W, 168), (W, 226), (0, 226)], C['plum'], band=2)              # the skirting's shade
    p.shape([(0, 226), (W, 226), (W, H), (0, H)], C['plum'], None)                          # the floor
    rug = p.shape(catmull([(90, 300), (330, 282), (580, 300), (600, 360), (60, 360)], n=6), C['brown'], C['plum'])
    p.tone(rug, [(90, 330), (580, 330), (600, 360), (60, 360)], C['plum'], band=2)
    # the picture on the wall, right: a pale moon over a dark hill, in a tan frame
    fr = p.shape([(452, 34), (526, 34), (526, 96), (452, 96)], C['tan'], C['brown'])
    p.shape([(458, 40), (520, 40), (520, 90), (458, 90)], C['denim'], None)
    p.shape(catmull(ellipse(492, 58, 7, 7, n=20), n=2), C['moon'], None)
    p.shape(catmull([(458, 90), (458, 78), (480, 72), (500, 78), (520, 70), (520, 90)], n=4), C['plum'], None)
    # the floor lamp, far right: a warm shade on a slim pole, its light a gold checker on the wall
    p.shape([(584, 100), (588, 100), (588, 232), (584, 232)], C['brown'], C['void'])
    p.shape([(570, 232), (602, 232), (602, 237), (570, 237)], C['brown'], C['void'])
    sh = p.shape(catmull([(566, 98), (576, 62), (596, 62), (606, 98)], n=3), C['beige'], C['brown'])
    p.tone(sh, [(566, 98), (576, 62), (580, 62), (580, 98)], C['tan'], band=1)
    glow = mask_of(catmull(ellipse(586, 90, 74, 64, n=36), n=2))
    p.light(glow, sids=[wall], ramp={2: 3, 1: 2}, band=3)
    # the TV, a corner of it at the left: its screen the room's cool light
    p.shape([(-12, 70), (74, 70), (74, 196), (-12, 196)], C['void'], C['plum'])
    scr = p.shape([(-4, 78), (66, 78), (66, 178), (-4, 178)], C['denim'], None)
    p.tone(scr, [(-4, 78), (66, 78), (66, 112), (-4, 124)], C['cyan'], band=2)
    p.tone(scr, [(-4, 150), (66, 146), (66, 178), (-4, 178)], C['plum'], band=2)
    p.shape(catmull(ellipse(30, 128, 12, 9, n=18), n=2), C['moon'], None, clip=p.mask(scr))   # a pale shape on it: a show
    p.shape([(-12, 196), (74, 196), (74, 204), (-12, 204)], C['brown'], C['void'])           # its stand
    # the couch: the back, its arms, the seat
    back = p.shape(catmull([(112, 232), (110, 168), (128, 140), (180, 128), (480, 128), (532, 140), (550, 168), (548, 232)], n=5), C['brown'], C['plum'])
    p.tone(back, [(112, 128), (548, 128), (548, 150), (112, 158)], C['tan'], band=2)        # its top edge, lit
    p.tone(back, [(112, 200), (548, 200), (548, 232), (112, 232)], C['plum'], band=2)
    for ax, sg in ((98, -1), (562, 1)):
        arm = p.shape(catmull([(ax - 22 * sg, 250), (ax - 22 * sg, 176), (ax - 6 * sg, 160), (ax + 20 * sg, 168), (ax + 24 * sg, 250)], n=4), C['brown'], C['plum'])
        p.tone(arm, [(ax - 24, 160), (ax + 26, 160), (ax + 26, 178), (ax - 24, 184)], C['tan'], band=1)
    seat = p.shape(catmull([(96, 330), (96, 244), (130, 232), (530, 232), (564, 244), (564, 330)], n=4), C['brown'], C['plum'])
    p.tone(seat, [(96, 232), (564, 232), (564, 250), (96, 252)], C['tan'], band=1)
    p.tone(seat, [(96, 300), (564, 300), (564, 330), (96, 330)], C['plum'], band=2)
    # a rose throw pillow in the corner of the couch, left of her
    pil = p.shape(catmull(xf([(-30, -26), (0, -30), (30, -26), (32, 0), (30, 26), (0, 30), (-30, 26), (-32, 0)], 168, 196, D(-8)), n=5), C['rose'], C['crimson'])
    p.tone(pil, catmull(xf([(-30, 8), (0, 12), (32, 8), (32, 32), (-30, 32)], 168, 196, D(-8)), n=3), C['crimson'], band=1)
    return dict(wall=wall, back=back, seat=seat, pil=pil)


def figure(p, state, blink):
    """Her: the long hair behind and over her shoulders, the cosy sweater, her hands on the blanket she holds up, the
    blanket over her lap and tucked feet, her head turned up to you."""
    # her long hair falls past her shoulders, behind them (drawn over the couch, under the sweater)
    for sg in (-1, 1):
        hair = p.shape(catmull([(HX + sg * 26, HY + 12), (HX + sg * 38, HY + 40), (HX + sg * 44, HY + 90), (HX + sg * 42, HY + 128),
                                (HX + sg * 34, HY + 118), (HX + sg * 28, HY + 130), (HX + sg * 22, HY + 100), (HX + sg * 20, HY + 40)], n=5), C['plum'], C['void'])
        p.tone(hair, catmull([(HX + sg * 30, HY + 14), (HX + sg * 37, HY + 44), (HX + sg * 41, HY + 90), (HX + sg * 38, HY + 92), (HX + sg * 33, HY + 46), (HX + sg * 27, HY + 18)], n=4), C['purple'], band=1)
    # the sweater: a wide soft neckline, the shoulders at 1.6 heads, sleeves to the hands
    sw = p.shape(catmull([(HX - 15, HY + 36), (HX - 40, HY + 44), (HX - 56, HY + 58), (HX - 64, HY + 100), (HX - 70, HY + 130), (HX - 64, HY + 156),
                          (HX - 44, HY + 168), (HX - 20, HY + 190), (HX + 20, HY + 190), (HX + 44, HY + 168), (HX + 64, HY + 156), (HX + 70, HY + 130),
                          (HX + 64, HY + 100), (HX + 56, HY + 58), (HX + 40, HY + 44), (HX + 15, HY + 36)], n=5), C['beige'], C['brown'])
    p.tone(sw, [(HX + 24, HY + 40), (HX + 76, HY + 40), (HX + 76, HY + 200), (HX + 30, HY + 200)], C['tan'], band=1)           # the shade, on the side away from the TV
    p.tone(sw, catmull([(HX - 16, HY + 36), (HX, HY + 52), (HX + 16, HY + 36), (HX + 22, HY + 40), (HX, HY + 62), (HX - 22, HY + 40)], n=4), C['pink'], band=0)   # the neckline's skin
    for k in range(5):   # the knit's ribs, down the front
        x = HX - 20 + k * 10
        p.line([(x, HY + 76), (x, HY + 150)], C['tan'], clip=p.S == sw)
    # the blanket: held up to her chest in both hands, thick and soft, over the lap and the tucked feet
    bl = p.shape(catmull([(176, 360), (170, 284), (186, 244), (222, 226), (262, 220), (330, 210), (400, 220), (440, 226), (476, 244), (494, 290), (500, 360)], n=6), C['lilac'], C['purple'])
    p.tone(bl, [(170, 214), (500, 214), (500, 232), (170, 238)], C['moon'], band=1)                                       # the fold's lit top
    p.tone(bl, [(380, 236), (500, 236), (500, 360), (380, 360)], C['purple'], band=4)                                    # the side away from the TV in shade
    for k in range(7):   # the knit: soft stripes
        y = 246 + k * 16
        p.line(catmull([(176, y + 4), (250, y - 2), (330, y + 3), (410, y - 2), (498, y + 4)], closed=False, n=6), C['purple'] if k % 2 else C['tan'], clip=p.S == bl)
    # her hands on the blanket's edge, at her chest
    for sg in (-1, 1):
        sl = p.shape(catmull([(HX + sg * 60, HY + 104), (HX + sg * 72, HY + 132), (HX + sg * 62, HY + 160), (HX + sg * 38, HY + 156), (HX + sg * 30, HY + 140), (HX + sg * 44, HY + 112)], n=4), C['beige'], C['brown'])
        p.tone(sl, [(HX + sg * 28, HY + 150), (HX + sg * 76, HY + 150), (HX + sg * 76, HY + 168), (HX + sg * 28, HY + 168)], C['tan'], band=1)
        hd = p.shape(catmull([(HX + sg * 26, HY + 150), (HX + sg * 38, HY + 146), (HX + sg * 44, HY + 154), (HX + sg * 38, HY + 162), (HX + sg * 24, HY + 160)], n=4), C['skin'], C['brown'])
        for k in range(3):
            p.line([(HX + sg * (28 + k * 3.4), HY + 152 + k * 1.2), (HX + sg * (24 + k * 3.4), HY + 160 + k * 1.2)], C['pink'])
    # her head last: the neck out of the neckline, the face, the hair with its sheen
    hs = head(p, HX, HY, 0, HS, back=True)
    clip_flower(p, *xf([(17, -31)], HX, HY, 0, HS)[0], r=3.8)
    return hs


def scene(state='smile', blink=False):
    p = Pic()
    R = room(p)
    hs = figure(p, state, blink)
    # the TV's cool light on the left of everything: a step lighter in a wedge, a checker band at its edge
    wedge = mask_of([(0, 80), (340, 20), (260, 360), (0, 360)])
    p.light(wedge, ramp=LIGHTER, band=3, skip=(C['void'], C['skin'], C['pink'], C['rose'], C['crimson'], C['gold'], C['moon'], C['cyan'], C['denim'], C['brown'], C['tan'], C['beige'], C['lilac']))
    p.outline()
    face_awake(p, hs, state, blink, s=HS)
    SC.hair_strands(p, hs) if hasattr(SC, 'hair_strands') else None
    return p


SCENES = {'prologue_smile': lambda: scene('smile', False), 'prologue_smile_blink': lambda: scene('smile', True),
          'prologue_brow': lambda: scene('brow', False), 'prologue_brow_blink': lambda: scene('brow', True)}


def check(p):
    """The adult rule, measured from the picture: her head (crown to chin) against the figure, the shoulders against the head."""
    I = p.I
    # the face's skin rows: the topmost hair-plum above the face to the chin
    ys = [y for y in range(0, 360) if (I[y, HX - 12:HX + 12] == C['skin']).any()]
    chin = max(y for y in ys if y < HY + 40)
    head_px = 69
    print(f'head {head_px} px (crown {HY - 39 * HS:.0f} to chin {chin}); shoulders ~{2 * 56} px = {2 * 56 / head_px:.2f} heads; '
          f'the sweater to the blanket {206 - chin} px below the chin = {(206 - chin) / head_px:.1f} heads; seated to the top of the blanket {(206 - (HY - 39 * HS)) / head_px:.1f} heads')


if __name__ == '__main__':
    os.makedirs(SC.OUT, exist_ok=True)
    bake = '--bake' in sys.argv
    src = {}
    for n, f in SCENES.items():
        pic = f()
        pic.png(os.path.join(SC.OUT, n + '.png'))
        src[n] = 'data:image/png;base64,' + base64.b64encode(SC.indexed_png(pic)).decode()
        print('wrote', n, len(src[n]) // 1024, 'KB')
    if '--check' in sys.argv:
        check(SCENES['prologue_smile']())
    if bake:
        js = ('// the opener\'s pictures: 640 x 360, her PC-98 16 colours (indexed PNGs): she smiles or raises a brow, open-eyed or\n'
              '// mid-blink; drawn flat (tools/morning2d/prologue.py --bake, #271)\nconst PROLOGUE_SRC = {\n' + ',\n'.join(f'  {k}: "{v}"' for k, v in src.items()) + '\n};\n')
        open(os.path.join(SC.ROOT, 'src', 'render', 'page', 'prologue_img.js'), 'w').write(js)
        print('baked src/render/page/prologue_img.js')
