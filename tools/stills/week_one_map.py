#!/usr/bin/env python3
"""The week-one cliffhanger's map (biomes.md section 1; #312): a code-drawn placeholder for Pawel's own picture.
334 x 232 (the battle area), only Moonwell 32 colours, no anti-aliasing. Ravenhold in the angel's ribs on the left, the
cathedral marked cleared; beyond the walls three dark sites, each a silhouette with one hint of its kind (a cold glow under
snow; smoke and a forge light; a green glow in a marsh). No names, no icons, no text: the card carries the one line.
Run: python3 tools/stills/week_one_map.py   (writes src/assets/scenes/placeholder/week_one_map.png)"""
import math, os, re, random
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
W, H = 334, 232
src = open(os.path.join(ROOT, 'src/render/page/engine.js'), encoding='utf8').read()
HEX = re.findall(r'#[0-9a-fA-F]{6}', re.search(r'let PAL = \[(.*?)\];', src, re.S).group(1))
assert len(HEX) == 32
def _rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
C = {n: _rgb(HEX[i]) for n, i in dict(void=0, ink=1, navy=2, blue=3, sea=4, sky=5, ice=6, deep=7, teal=8, fir=9, moss=10, sage=11, lime=12,
     night=13, plum=14, mauve=15, rose=16, blush=17, pink=18, wine=19, rust=20, brown=21, bark=22, tan=23, sand=24, bone=25,
     blood=26, orange=27, gold=28, cream=29, crimson=30, violet=31).items()}

im = Image.new('RGB', (W, H), C['void'])
d = ImageDraw.Draw(im)
R = random.Random(312)
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def px(x, y, c):
    if 0 <= x < W and 0 <= y < H: im.putpixel((int(x), int(y)), C[c])
def dither(x0, y0, x1, y1, c, k):   # a Bayer-dithered patch, k 0..1 (density)
    for y in range(y0, y1):
        for x in range(x0, x1):
            if (BAYER[y & 3][x & 3] + 0.5) / 16 < k: px(x, y, c)
def fillk(f, c, k0=0, k1=1):   # f(x, y) -> 0..1 density, painted dithered
    for y in range(H):
        for x in range(W):
            v = f(x, y)
            if v > 0 and (BAYER[y & 3][x & 3] + 0.5) / 16 < v: px(x, y, c)

# the ground: ink into night toward the bottom, the far edges darker (the sites are in the dark)
for y in range(H):
    for x in range(W):
        px(x, y, 'ink' if (BAYER[y & 3][x & 3] + 0.5) / 16 < 0.35 + 0.4 * (y / H) else 'void')
fillk(lambda x, y: max(0, (x - 150) / 190) * 0.55, 'void')   # the dark beyond the walls closes in from the right

# hills: dark ridges, so the three sites sit in a land
for ridge, (base, amp, col) in enumerate([(70, 14, 'night'), (140, 12, 'night'), (190, 10, 'night')]):
    ph = R.random() * 6
    for x in range(150, W):
        top = base + amp * math.sin(x / 31 + ph) + 5 * math.sin(x / 9 + ph * 2)
        for y in range(int(top), int(top) + 7):
            if (BAYER[y & 3][x & 3] + 0.5) / 16 < 0.5: px(x, y, col)

# ---- the angel's ribs: a spine down the left, ribs curving out over Ravenhold ----
SPX = 18
for y in range(18, 186):
    px(SPX, y, 'tan'); px(SPX + 1, y, 'brown'); px(SPX - 1, y, 'sand' if y % 6 < 3 else 'tan')
for k in range(7):
    y0 = 30 + k * 22
    pts = []
    for t in range(0, 60):
        a = t / 59
        x = SPX + 2 + a * (118 + k * 3) * (1 - 0.18 * a)
        y = y0 + math.sin(a * math.pi) * (-26 - k * 1.2) + a * a * 22
        pts.append((x, y))
    for (x, y) in pts:
        px(x, y, 'sand'); px(x, y + 1, 'bark'); px(x, y - 1, 'bone' if (int(x) % 5) < 2 else 'tan')
    ex, ey = pts[-1]
    for t in range(4): px(ex + t, ey + t // 2, 'bone')   # the rib's tip

# ---- Ravenhold: the walls, the roofs, the gate ----
TX0, TY0, TX1, TY1 = 52, 78, 128, 140
d.rectangle([TX0, TY0, TX1, TY1], fill=C['night'], outline=C['sage'])
d.rectangle([TX0 + 1, TY0 + 1, TX1 - 1, TY1 - 1], outline=C['moss'])
for x in range(TX0, TX1 + 1, 6): d.rectangle([x, TY0 - 3, x + 2, TY0], fill=C['sage'])   # the battlements
for x in range(TX0, TX1 + 1, 6): d.rectangle([x, TY1, x + 2, TY1 + 3], fill=C['sage'])
for (hx, hy, w, h) in [(58, 118, 9, 8), (70, 122, 8, 7), (82, 118, 10, 8), (96, 122, 9, 7), (108, 118, 9, 8), (60, 100, 8, 7), (112, 100, 9, 7), (96, 106, 8, 6)]:
    d.rectangle([hx, hy, hx + w, hy + h], fill=C['plum'], outline=C['mauve'])
    d.polygon([(hx - 1, hy), (hx + w // 2, hy - 4), (hx + w + 1, hy)], fill=C['wine'])
    px(hx + 3, hy + 3, 'gold') if (hx + hy) % 3 == 0 else None   # a few lit windows
# the cathedral: the tall spire, marked cleared by a moon ring (a dotted circle), its windows dark
cx, cy = 84, 96
d.rectangle([cx - 7, cy, cx + 7, cy + 18], fill=C['plum'], outline=C['mauve'])
d.polygon([(cx - 8, cy), (cx, cy - 30), (cx + 8, cy)], fill=C['wine'], outline=C['mauve'])
d.rectangle([cx - 2, cy + 6, cx + 2, cy + 18], fill=C['void'])
d.line([(cx, cy - 38), (cx, cy - 30)], fill=C['bone'])
d.line([(cx - 3, cy - 35), (cx + 3, cy - 35)], fill=C['bone'])
for a in range(0, 360, 14):   # the ring: cleared
    px(cx + 22 * math.cos(math.radians(a)), cy - 10 + 22 * math.sin(math.radians(a)), 'cream')
# the gate on the right wall
d.rectangle([TX1 - 1, 106, TX1 + 2, 118], fill=C['void'], outline=C['sage'])
for y in (108, 116): px(TX1 + 4, y, 'orange')   # the gate lamps

# ---- trails from the gate: three faint dotted ways into the dark ----
def trail(pts, col='brown'):
    prev = pts[0]
    for p in pts[1:]:
        n = int(max(abs(p[0] - prev[0]), abs(p[1] - prev[1])))
        for i in range(0, n, 3): px(prev[0] + (p[0] - prev[0]) * i / n, prev[1] + (p[1] - prev[1]) * i / n, col)
        prev = p
GATE = (TX1 + 5, 112)
trail([GATE, (160, 100), (200, 70), (236, 52)])
trail([GATE, (170, 114), (230, 112), (262, 108)])
trail([GATE, (160, 130), (190, 156), (222, 168)])

# ---- site 1: a cold glow under snow (top right) ----
sx, sy = 240, 46
d.polygon([(sx - 36, sy + 18), (sx - 20, sy), (sx - 8, sy + 8), (sx + 6, sy - 10), (sx + 22, sy + 6), (sx + 38, sy + 18)], fill=C['void'], outline=C['night'])
fillk(lambda x, y: max(0, 1 - math.hypot((x - sx) / 30, (y - (sy + 12)) / 12)) * 0.9, 'deep')
fillk(lambda x, y: max(0, 1 - math.hypot((x - sx) / 20, (y - (sy + 12)) / 7)) * 0.9, 'sea')
fillk(lambda x, y: max(0, 1 - math.hypot((x - sx) / 11, (y - (sy + 12)) / 4)) * 0.95, 'ice')
for _ in range(40): px(sx - 40 + R.random() * 80, sy - 14 + R.random() * 40, 'bone' if R.random() < .4 else 'ice')   # snow

# ---- site 2: smoke and a forge light (middle right) ----
fx, fy = 276, 104
d.rectangle([fx - 24, fy, fx + 24, fy + 20], fill=C['void'], outline=C['night'])
d.polygon([(fx - 28, fy), (fx - 10, fy - 14), (fx + 28, fy)], fill=C['void'], outline=C['night'])
d.rectangle([fx + 6, fy - 26, fx + 12, fy - 4], fill=C['void'], outline=C['night'])   # the chimney
d.rectangle([fx - 6, fy + 8, fx + 2, fy + 20], fill=C['rust'])   # the forge mouth
fillk(lambda x, y: max(0, 1 - math.hypot((x - (fx - 2)) / 12, (y - (fy + 16)) / 9)) * 0.9, 'orange')
d.rectangle([fx - 4, fy + 12, fx, fy + 20], fill=C['orange'])
d.rectangle([fx - 3, fy + 15, fx - 1, fy + 20], fill=C['gold'])
for i in range(9):   # the smoke, drifting right and up
    x, y = fx + 9 + i * 1.4 + math.sin(i) * 2, fy - 28 - i * 3.0
    r = 2 + i * 0.5
    fillk(lambda a, b, x=x, y=y, r=r: max(0, 1 - math.hypot(a - x, b - y) / r) * 0.9, 'blue' if i < 5 else 'navy')

# ---- site 3: a green glow in a marsh (bottom right) ----
mx, my = 232, 158
for x in range(mx - 52, mx + 52):   # the flat black water, reeds above it
    for y in range(my + 4, my + 26):
        if (BAYER[y & 3][x & 3] + 0.5) / 16 < 0.6: px(x, y, 'void')
for x in range(mx - 54, mx + 56, 3):
    h = 4 + R.random() * 9
    d.line([(x, my + 10), (x + R.choice([-1, 0, 1]), my + 10 - h)], fill=C['deep'])
fillk(lambda x, y: max(0, 1 - math.hypot((x - mx) / 34, (y - (my + 8)) / 13)) * 0.9, 'teal')
fillk(lambda x, y: max(0, 1 - math.hypot((x - mx) / 20, (y - (my + 8)) / 8)) * 0.95, 'moss')
fillk(lambda x, y: max(0, 1 - math.hypot((x - mx) / 9, (y - (my + 8)) / 4)) * 1.0, 'lime')
for _ in range(14): px(mx - 30 + R.random() * 60, my + 4 + R.random() * 14, 'sage')   # motes

# the vignette: the dark takes the corners
fillk(lambda x, y: max(0, (math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2)) - 0.85)) * 1.4, 'void')

out = os.path.join(ROOT, 'src/assets/scenes/placeholder/week_one_map.png')
im.save(out)
print('wrote', os.path.relpath(out, ROOT), len(set(im.getdata())), 'colours')
