#!/usr/bin/env python3
"""The fake pass (#256, gate doc 6.3b; the stills handoff, claude/loot-night-stills-handoff.md 1): turns a source picture (an
AI test image Paweł generated and retouched) into a stand-in for his hand-made still. Run once per placeholder, its output
committed; never on the final art (src/assets/scenes/own/ wins with no code change). Paweł's reference method:
  1. crop to the battle area's aspect (334 x 232). --offset is the share of the cut-away height taken from the TOP (0.5 the
     centre; 0.15 keeps the sky and takes most of the cut from the bottom). A source wider than the aspect is cut at the sides,
     centred. The cut is reported; it never takes the bottom band or the heroes if the source was made for it.
  2. grade: x ** --gamma, then contrast --contrast about mid grey
  3. box-filter downscale to 334 x 232 (snapping the source's uneven pixel grid onto the game's)
  4. quantize to Moonwell 32 without crimson (the renderer's palette, read from src/render/page/engine.js): the renderer's 4 x 4
     Bayer (src/render/page/dog.js BAYER4, value/16 - 0.5) times --spread (on 0 to 255) added to each channel, then the nearest
     colour in RGB. No error diffusion.
  5. crimson guard: #d23c5a, the angels' and danger's colour, only where the source is strongly crimson: red over 170, green
     under 90, blue between 75 and 150 and over green, red minus the larger of green and blue > 80, on at least --red-share (12%) of a game
     pixel's source area. The blue test is what keeps orange fire from turning crimson.
  6. write the picture at native size (drawn 1:1, no smoothing) and a contact sheet, tools/art/out/<id>_sheet.png
     (the source cropped, graded, the picture at x1 and x3)
The placeholders and their parameters (every one gamma 0.9, contrast 1.15, spread 38, red share 0.12):
  gaoler_dead   tools/art/src/gaoler_dead_src.png (2464 x 1728, retouched: its right third lifted)  --offset 0.5
  the_fall      tools/art/src/the_fall_src.png (2400 x 1792)                                       --offset 0.15
  bellringer_dead tools/art/src/bellringer_dead_src.jpg (2422 x 1696, Gemini; no empty bottom band)
                --offset 1 --band 37 --gamma 0.80 --contrast 1.12 --red-min 150 --red-gap 100 --green-max 70 --blue-min 0
                (--offset 1: the whole cut comes off the TOP of the source, the dark vault ceiling; the floor, the pit and Hixx stay)
  inquisitor_dead tools/art/src/inquisitor_dead_src.jpg (2422 x 1696, Gemini; its bottom band already empty)
                --offset 0.5 --void-band 37 --gamma 0.80 --contrast 1.12 --red-min 140 --red-gap 80 --green-max 100 --blue-min 0
                (both: a duller crimson than the Gaoler's, so the guard's red floor is lower, its blue floor off; b > g stays, which keeps orange
                 fire and copper out. Bellringer 150/100/70 catches the seam and not Hixx's hood (the seam is the brighter red); the Inquisitor
                 140/80/100 keeps the eye ring and lets 7 px of Hixx's hood in. The ember and sparks are orange-red in the source (g > b) and
                 too small to survive a 7x downscale: they are not crimson.)
  gaoler_thrown_out was made in 0.174.0 by this script's earlier version (OKLab, the 8 x 8 Bayer at 0.2, a centred crop):
                re-running it here gives a slightly different picture, so its committed PNG is kept as it is.
   python3 tools/art/fakepass.py tools/art/src/the_fall_src.png src/assets/scenes/placeholder/the_fall.png --offset 0.15
"""
import argparse, os, re
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
W, H = 334, 232
CRIMSON_HEX = '#d23c5a'

def renderer_palette():
    """Moonwell 32, as the renderer has it (engine.js PAL), crimson apart."""
    src = open(os.path.join(ROOT, 'src/render/page/engine.js'), encoding='utf8').read()
    hexes = re.findall(r'#[0-9a-fA-F]{6}', re.search(r'let PAL = \[(.*?)\];', src, re.S).group(1))
    rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    assert len(hexes) == 32 and CRIMSON_HEX in hexes, 'engine.js PAL is not Moonwell 32'
    return np.array([rgb(h) for h in hexes if h.lower() != CRIMSON_HEX], float), np.array(rgb(CRIMSON_HEX), float)

def renderer_bayer4():
    """The renderer's 4 x 4 ordered-dither matrix (dog.js BAYER4), centred on 0."""
    src = open(os.path.join(ROOT, 'src/render/page/dog.js'), encoding='utf8').read()
    vals = [int(v) for v in re.search(r'const BAYER4 = \[(.*?)\];', src).group(1).split(',')]
    return np.array(vals, float).reshape(4, 4) / 16.0 - 0.5

GUARD = dict(red_min=170, red_gap=80, green_max=90, blue_min=75)   # the Gaoler's guard; a duller source passes its own (--red-min, --red-gap, ...)
def crimson_source(big, red_min=170, red_gap=80, green_max=90, blue_min=75):
    r, g, b = big[..., 0], big[..., 1], big[..., 2]
    return (r > red_min) & (g < green_max) & (b > blue_min) & (b > g) & (b < 150) & (r - np.maximum(g, b) > red_gap)

def nearest(px, pal):
    d = ((px[:, None, :] - pal[None, :, :]) ** 2).sum(-1)
    return pal[d.argmin(1)]

def run(src, dst, offset=0.5, gamma=0.9, contrast=1.15, spread=38.0, red_share=0.12, sheet=None, band=0, void_band=0, guard=None):
    pal, crimson = renderer_palette()
    bayer = renderer_bayer4()
    im = Image.open(src).convert('RGB'); sw, sh = im.size
    PH = H - band   # the picture's rows; the band under it (the card's) is plain void (0.237.0, --band: a source with no empty bottom band)
    ch = int(round(sw * PH / W))
    if ch <= sh:   # 1. crop: taller than the aspect, cut top and bottom
        y0 = int(round((sh - ch) * offset)); crop = im.crop((0, y0, sw, y0 + ch)); cut = f'{sh - ch} px off the height ({y0} from the top)'
    else:          # wider: cut the sides, centred
        cw = int(round(sh * W / PH)); x0 = (sw - cw) // 2; crop = im.crop((x0, 0, x0 + cw, sh)); cut = f'{sw - cw} px off the width, centred'
    a = np.asarray(crop, float) / 255   # 2. grade
    a = np.clip(a, 0, 1) ** gamma
    a = np.clip((a - 0.5) * contrast + 0.5, 0, 1)
    big = a * 255
    mask = np.asarray(Image.fromarray(crimson_source(big, **(guard or GUARD)).astype(np.uint8) * 255).resize((W, PH), Image.BOX), float) / 255 > red_share   # 5's mask
    small = np.asarray(Image.fromarray(big.astype(np.uint8)).resize((W, PH), Image.BOX), float)   # 3. downscale
    t = np.tile(bayer, (PH // 4 + 1, W // 4 + 1))[:PH, :W][..., None] * spread   # 4. quantize
    out = nearest((small + t).reshape(-1, 3), pal).reshape(PH, W, 3)
    if mask.any(): out[mask] = crimson   # 5. the guard
    if band: out = np.vstack([out, np.tile(pal[0], (band, W, 1))])   # the band: void (Moonwell slot 0), nothing real under the card
    if void_band: out[H - void_band:] = pal[0]   # the card's strip, forced to void where the source's own band is only dark, not empty
    out = out.astype(np.uint8)
    small = np.vstack([small, np.zeros((band, W, 3))]) if band else small
    Image.fromarray(out).save(dst)   # 6. write
    used = len({tuple(p) for p in out.reshape(-1, 3)})
    print(f'{dst}: crop {sw}x{sh}, {cut}; {used} colours, crimson on {int(mask.sum())} px')
    if sheet:
        pad, lab = 12, 18
        S = Image.new('RGB', (pad * 3 + W * 2 * 2, pad * 3 + lab * 2 + H * 2 + H * 3), (24, 24, 30)); d = ImageDraw.Draw(S)
        def put(img, x, y, label): d.text((x, y), label, fill=(220, 220, 220)); S.paste(img, (x, y + lab))
        put(crop.resize((W * 2, H * 2), Image.LANCZOS), pad, pad, f'source, cropped ({sw}x{sh}, offset {offset})')
        put(Image.fromarray(small.astype(np.uint8)).resize((W * 2, H * 2), Image.NEAREST), pad * 2 + W * 2, pad, f'graded (gamma {gamma}, contrast {contrast}), box-filtered to {W}x{H}, x2')
        y2 = pad * 2 + lab + H * 2
        put(Image.fromarray(out), pad, y2, f'Moonwell 32, 4x4 Bayer spread {spread}: native (x1)')
        put(Image.fromarray(out).resize((W * 3, H * 3), Image.NEAREST), pad * 2 + W, y2, 'x3')
        S.save(sheet, optimize=True)
        print(f'{sheet}: the contact sheet')
    return out

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('src'); ap.add_argument('dst')
    ap.add_argument('--offset', type=float, default=0.5, help='share of the cut-away height taken from the top (0.5 the centre)')
    ap.add_argument('--gamma', type=float, default=0.9); ap.add_argument('--contrast', type=float, default=1.15)
    ap.add_argument('--spread', type=float, default=38.0, help='the dither spread on 0 to 255')
    ap.add_argument('--red-share', type=float, default=0.12, help="share of a game pixel's source area that must be crimson")
    ap.add_argument('--band', type=int, default=0, help='rows of plain void under the picture (the card strip); the source is cropped to W x (H - band) instead, from the top by --offset 0')
    ap.add_argument('--void-band', type=int, default=0, help='force the bottom N rows to plain void (the crop stays the full 334 x 232), for a source whose bottom band is only dark')
    for k, v in GUARD.items(): ap.add_argument('--' + k.replace('_', '-'), type=int, default=v, help=f'the crimson guard: {k} (default {v}, the Gaoler\'s)')
    ap.add_argument('--sheet', help='the contact sheet (default tools/art/out/<id>_sheet.png)')
    a = ap.parse_args()
    sid = os.path.basename(a.dst).rsplit('.', 1)[0]
    run(a.src, a.dst, a.offset, a.gamma, a.contrast, a.spread, a.red_share, a.sheet or os.path.join(ROOT, 'tools/art/out', f'{sid}_sheet.png'), a.band, a.void_band, {k: getattr(a, k) for k in GUARD})
