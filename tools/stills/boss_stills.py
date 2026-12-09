#!/usr/bin/env python3
"""The two act-boss first-kill stills (biomes.md sections 4 and 5; Issues D and E): code-drawn placeholders for Pawel's own pictures.
334 x 232 (the battle area), Moonwell 32 only, no anti-aliasing, the bottom 16% left empty for the card.
  bellringer_dead: the bell split on the bone floor; under it the bones give way to riveted iron, the angel's hull. Umber family only.
  inquisitor_dead: he kneels on his broken shield; the great eye goes dark; through the tear in the hull, past the walls, other ribs
                   on the horizon. Stone darks and crimson only (the moon is the one pale thing).
Run: python3 tools/stills/boss_stills.py   (writes src/assets/scenes/placeholder/bellringer_dead.png and inquisitor_dead.png)"""
import math, os, re, random
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
W, H = 334, 232
FLOOR = int(H * 0.84)   # the card's strip below stays empty
src = open(os.path.join(ROOT, 'src/render/page/engine.js'), encoding='utf8').read()
HEX = re.findall(r'#[0-9a-fA-F]{6}', re.search(r'let PAL = \[(.*?)\];', src, re.S).group(1))
assert len(HEX) == 32
def _rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
C = {n: _rgb(HEX[i]) for n, i in dict(void=0, ink=1, navy=2, blue=3, sea=4, sky=5, ice=6, deep=7, teal=8, fir=9, moss=10, sage=11, lime=12,
     night=13, plum=14, mauve=15, rose=16, blush=17, pink=18, wine=19, rust=20, brown=21, bark=22, tan=23, sand=24, bone=25,
     blood=26, orange=27, gold=28, cream=29, crimson=30, violet=31).items()}
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

class Pic:
    def __init__(self, seed):
        self.im = Image.new('RGB', (W, H), C['void']); self.d = ImageDraw.Draw(self.im); self.R = random.Random(seed)
    def px(self, x, y, c):
        if 0 <= x < W and 0 <= y < FLOOR + 1 + (H - FLOOR) * 0 and True: self.im.putpixel((int(x), int(y)), C[c])
    def fillk(self, f, c, y0=0, y1=None):
        for y in range(y0, min(y1 or H, FLOOR + 1)):
            for x in range(W):
                v = f(x, y)
                if v > 0 and (BAYER[y & 3][x & 3] + 0.5) / 16 < v: self.px(x, y, c)
    def rect(self, x0, y0, x1, y1, c):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1): self.px(x, y, c)
    def clear_strip(self):   # the card's strip: plain void, so the card reads on it
        for y in range(FLOOR + 1, H):
            for x in range(W): self.im.putpixel((x, y), C['void'])
    def vignette(self):
        self.fillk(lambda x, y: max(0, (math.hypot((x - W / 2) / (W / 2), (y - FLOOR / 2) / (FLOOR / 2)) - 0.8)) * 1.5, 'void')
    def save(self, name):
        self.clear_strip()
        out = os.path.join(ROOT, 'src/assets/scenes/placeholder', name); self.im.save(out)
        print('wrote', os.path.relpath(out, ROOT), len(set(self.im.getdata())), 'colours')

# ---------------------------------------------------------------- the Bellringer's bell, split on the bone floor
p = Pic(318)
px, rect, fillk = p.px, p.rect, p.fillk
# the dark hall: void into ink, a haze of umber low down
for y in range(FLOOR + 1):
    for x in range(W):
        if (BAYER[y & 3][x & 3] + 0.5) / 16 < 0.25 + 0.3 * (y / FLOOR): px(x, y, 'ink')
fillk(lambda x, y: max(0, (y - 90) / 90) * 0.55, 'bark')
# the far bone wall: rows of skulls as dither lumps, dim
for row in range(5):
    for k in range(0, W, 9):
        x, y = k + (row % 2) * 4, 34 + row * 11
        rect(x, y, x + 4, y + 3, 'bark' if row < 3 else 'brown'); px(x + 1, y + 1, 'void'); px(x + 3, y + 1, 'void')
fillk(lambda x, y: max(0, 1 - y / 92) * 0.85, 'void', 0, 100)   # the top falls into dark
# the floor: bones laid on stone, a broad hole in the middle where they have given way
FY = 150
for y in range(FY, FLOOR + 1):
    for x in range(W):
        px(x, y, 'bark' if (BAYER[y & 3][x & 3] + 0.5) / 16 < 0.55 else 'brown')
for _ in range(260):   # scattered bones and skulls
    x, y = p.R.random() * W, FY + 2 + p.R.random() * (FLOOR - FY - 2)
    L = 3 + p.R.random() * 5
    a = p.R.random() * math.pi
    for t in range(int(L)): px(x + t * math.cos(a), y + t * math.sin(a) * 0.5, 'bone' if p.R.random() < .6 else 'sand')
# the hole: an ellipse of riveted iron, the angel's hull, seen from above
HX, HY, HRX, HRY = 168, 176, 70, 20
for y in range(HY - HRY - 2, HY + HRY + 3):
    for x in range(HX - HRX - 2, HX + HRX + 3):
        e = math.hypot((x - HX) / HRX, (y - HY) / HRY)
        if e < 1.0:
            shade = 'ink' if e > 0.45 else 'void'
            px(x, y, shade)
            if (x % 12 == 3 and y % 8 == 2) and e < 0.9: px(x, y, 'brown'); px(x + 1, y, 'bark')   # rivets
            if y % 8 == 6 and e < 0.95 and (x + y) % 2 == 0: px(x, y, 'night')   # plate seams
        elif e < 1.12:
            px(x, y, 'sand' if (x + y) % 3 else 'bone')   # the broken lip of the floor
# one pale rib of the hull rising out of the hole's far edge
for t in range(0, 22): px(HX - 6 + t * 0.6, HY - 12 - t * 0.2, 'night')
# the bell: a dome with a flared lip, cracked down the middle; the right half has slumped outward and down, its dark inside showing
def bell_w(t): return 34 * (1 - (1 - t) ** 2.6) ** 0.55 + (9 * ((t - 0.82) / 0.18) ** 2 if t > 0.82 else 0)
BCX, BBY, BH = 150, 164, 58   # centre, base, height
for i in range(BH + 1):
    t = i / BH; y = BBY - BH + i; w = bell_w(t)
    for x in range(int(-w), 1):   # the left half, standing
        edge = x < -w + 4
        c = 'tan' if edge else ('sand' if x > -4 else 'brown')
        if (x + y) % 11 == 0 and not edge: c = 'rust'
        if i > BH - 4: c = 'bark'
        px(BCX + x, y, c)
    ox, oy = 14 + int(t * 6), 6   # the right half, slumped: pushed out and down, its inside dark, its lip toward us
    for x in range(0, int(w) + 1):
        edge = x > w - 4
        c = 'tan' if edge else ('void' if x < w * 0.55 else 'night')
        if (x + y) % 11 == 0 and not edge and c == 'night': c = 'bark'
        px(BCX + ox + x, y + oy, c)
for i in range(BH + 1):   # the crack's bright edges
    px(BCX, BBY - BH + i, 'bone' if i % 3 else 'sand')
    px(BCX + 14 + int(i / BH * 6), BBY - BH + i + 6, 'sand')
# the left half's lip, a flared rim in bone
for x in range(-int(bell_w(1)), 1): px(BCX + x, BBY, 'bone'); px(BCX + x, BBY + 1, 'bark')
# the clapper, fallen across the hole: a long dark shaft with a ball end
for t in range(0, 44): px(96 + t, 192 + t * 0.12, 'brown'); px(96 + t, 193 + t * 0.12, 'bark')
rect(136, 195, 142, 201, 'tan'); px(138, 196, 'bone')
# dust hanging in the air above, umber motes
for _ in range(90): px(p.R.random() * W, 40 + p.R.random() * 110, 'tan' if p.R.random() < .25 else 'bark')
p.vignette()
p.save('bellringer_dead.png')

# ---------------------------------------------------------------- the Inquisitor, kneeling, his eye gone dark
q = Pic(319)
px, rect, fillk = q.px, q.rect, q.fillk
d = q.d
# the hall: void and ink, riveted hull plates in navy, seams in a row
for y in range(FLOOR + 1):
    for x in range(W):
        px(x, y, 'void' if (BAYER[y & 3][x & 3] + 0.5) / 16 < 0.5 + 0.2 * (1 - y / FLOOR) else 'ink')
for x in range(0, W, 28):   # hull plates: tall panels with seams and rivets
    rect(x, 0, x + 1, FLOOR, 'navy')
    for y in range(6, FLOOR, 14): px(x + 6, y, 'blue'); px(x + 20, y, 'blue')
fillk(lambda x, y: max(0, (y - 20) / FLOOR) * 0.5, 'navy')
# the tear in the hull (top left): a ragged hole, the moon in it, past the walls the other ribs on the horizon
TX, TY = 82, 66
tear = [(TX - 4, 0), (TX + 24, 0), (TX + 38, 30), (TX + 30, 66), (TX + 40, 104), (TX + 42, 150), (TX - 28, 150), (TX - 22, 74), (TX - 12, 34)]
d.polygon(tear, fill=C['night'])
for y in range(0, 150):   # the night sky inside the tear: dithered navy to night, stars
    for x in range(TX - 24, TX + 42):
        if d.im.getpixel((x, y)) == C['night']:
            px(x, y, 'navy' if (BAYER[y & 3][x & 3] + 0.5) / 16 < 0.5 else 'night')
for _ in range(30):
    x, y = TX - 18 + q.R.random() * 56, 6 + q.R.random() * 100
    if d.im.getpixel((int(x), int(y))) in (C['navy'], C['night']): px(x, y, 'sky' if q.R.random() < .3 else 'blue')
for a in range(0, 360, 6):   # the moon
    for r in range(0, 8):
        px(TX + 12 + r * math.cos(math.radians(a)) * 0.9, 36 + r * math.sin(math.radians(a)) * 0.9, 'ice')
# the horizon through the tear: a dark ridge and ribs of other angels standing on it
for x in range(TX - 20, TX + 40):
    top = 126 + 5 * math.sin(x / 6) + 3 * math.sin(x / 2.3)
    for y in range(int(top), 150):
        if d.im.getpixel((x, y)) in (C['navy'], C['night'], C['sky'], C['blue']): px(x, y, 'void')
for rx, rh in [(TX - 14, 40), (TX + 2, 56), (TX + 16, 36), (TX + 28, 48)]:   # ribs, thin curved arcs on the ridge
    for t in range(rh):
        x = rx + 7 * math.sin(t / rh * math.pi * 0.7); y = 126 - t
        if d.im.getpixel((int(x), int(y))) in (C['navy'], C['night'], C['blue']): px(x, y, 'void'); px(x + 1, y, 'void')
for y in range(0, 150):   # the torn edge of the plate: a lit rim of blue on the tear's left
    for x in range(TX - 26, TX + 44):
        if d.im.getpixel((x, y)) in (C['navy'], C['night'], C['blue']) and d.im.getpixel((x - 1, y)) in (C['ink'], C['void']): px(x - 1, y, 'blue')
# the great eye (right): its rings, the iris and pupil gone dark, one dull crimson ember at the very centre
EX, EY = 252, 78
for y in range(EY - 46, EY + 47):
    for x in range(EX - 46, EX + 47):
        r = math.hypot(x - EX, y - EY)
        if r < 44 and r > 40: px(x, y, 'blue')
        elif r <= 40 and r > 34: px(x, y, 'navy')
        elif r <= 34 and r > 31: px(x, y, 'blue' if (math.atan2(y - EY, x - EX) * 8 // 1) % 2 else 'navy')
        elif r <= 31 and r > 14: px(x, y, 'ink' if (BAYER[y & 3][x & 3] + 0.5) / 16 < 0.7 else 'navy')
        elif r <= 14: px(x, y, 'void')
for y in range(EY - 2, EY + 3):
    for x in range(EX - 2, EX + 3):
        px(x, y, 'blood' if abs(x - EX) + abs(y - EY) < 3 else 'void')
px(EX, EY, 'crimson')   # the last ember
for k in range(10):   # the shutter lines of a closing lid across the eye: three dark bars
    px(EX - 30 + k * 6, EY - 18 + k, 'void')
# the floor: dark stone with iron seams
for y in range(150, FLOOR + 1):
    for x in range(W):
        px(x, y, 'ink' if (BAYER[y & 3][x & 3] + 0.5) / 16 < 0.6 else 'void')
for x in range(0, W, 24): rect(x, 150, x, FLOOR, 'navy')
rect(0, 150, W - 1, 150, 'blue')
# his broken shield, flat on the floor, split: two halves with a crimson crack of light between
SX, SY = 176, 206
d.polygon([(SX - 46, SY - 6), (SX - 2, SY - 8), (SX - 6, SY + 8), (SX - 40, SY + 12)], fill=C['navy'], outline=C['blue'])
d.polygon([(SX + 4, SY - 8), (SX + 50, SY - 4), (SX + 40, SY + 12), (SX + 2, SY + 8)], fill=C['navy'], outline=C['blue'])
for t in range(18): px(SX - 3 + (t % 3), SY - 8 + t, 'crimson' if t % 4 < 3 else 'blood')   # the crack
for k in range(4): px(SX - 36 + k * 9, SY - 2, 'blue'); px(SX + 10 + k * 9, SY, 'blue')   # rivets
# the Inquisitor: kneeling in dark iron, head bowed, one hand on the floor, his halo a broken ring, the cloak pooled round him (scaled 1.6)
K = 1.6
def P(dx, dy): return (KX + dx * K, KY + dy * K)
KX, KY = 176, 184
d.polygon([P(-30, 14), P(-14, -6), P(-8, -40), P(8, -42), P(16, -8), P(36, 14)], fill=C['void'], outline=C['ink'])
d.polygon([P(-12, -4), P(-6, -38), P(6, -40), P(12, -6)], fill=C['navy'])   # the breastplate
for y in range(-36, -6, 6): d.line([P(-8, y), P(8, y)], fill=C['blue'])   # its plates
d.ellipse([P(-8, -56)[0], P(-8, -56)[1], P(8, -40)[0], P(8, -40)[1]], fill=C['ink'], outline=C['navy'])   # the bowed head
d.polygon([P(-7, -44), P(0, -36), P(7, -44)], fill=C['void'])   # the face in shadow
for a in range(40, 330, 6):   # the broken halo: a ring with a gap
    x, y = P(15 * math.cos(math.radians(a)), -62 + 5 * math.sin(math.radians(a)))
    px(x, y, 'crimson' if a % 12 == 0 else 'blood')
d.ellipse([P(-18, -40)[0], P(-18, -40)[1], P(-4, -28)[0], P(-4, -28)[1]], fill=C['blue'])   # the shoulders
d.ellipse([P(4, -40)[0], P(4, -40)[1], P(18, -28)[0], P(18, -28)[1]], fill=C['navy'])
d.line([P(16, -10), P(34, 10)], fill=C['blue'], width=3)   # his arm to the floor
d.rectangle([P(33, 9)[0], P(33, 9)[1], P(40, 13)[0], P(40, 13)[1]], fill=C['blue'])
# the lance fallen across the floor, a long dark line with a point
for t in range(80): px(KX - 100 + t, KY + 34 - t * 0.12, 'blue' if t % 5 else 'navy')
px(KX - 101, KY + 35, 'ice')
# crimson, almost out: a few sparks drifting up from the eye's side
for _ in range(22): px(EX - 40 + q.R.random() * 80, EY + 20 + q.R.random() * 80, 'blood' if q.R.random() < .7 else 'crimson')
q.vignette()
q.save('inquisitor_dead.png')
