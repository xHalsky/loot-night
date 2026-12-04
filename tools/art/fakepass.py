#!/usr/bin/env python3
"""The fake pass (#256, 6.3b): turns a source picture (an AI image or a photo) into a stand-in for hand-made game art.
   python3 tools/art/fakepass.py tools/art/src/gaoler_thrown_out_src.png src/assets/scenes/placeholder/gaoler_thrown_out.png
Run once per placeholder, its output committed; it is not run on the final art (src/assets/scenes/own/ wins).
  1. crop to the battle area's aspect (334 x 232 on the grid), centred, --offset nudges it (px, + moves the window down);
     the crop is a few pixels at most and the guard stops it eating more than 3% of the height
  2. grade: --gamma 0.9, --contrast 1.15
  3. box-filter downscale to the battle area's native size (--size 334x232)
  4. quantize to Moonwell 32 (the renderer's RPG palette, src/render/page/engine.js) the way the renderer does it: its 8x8
     Bayer matrix, strength 0.2, added to each channel, then the nearest of the 32 colours in OKLab (lightness x1.3), no error
     diffusion
  5. crimson guard: #d23c5a (index 30) is the angels' and danger's colour; it is used only where the source is strongly
     saturated red (the halo's spark, a turnkey's eyes) and nowhere else
  6. write the picture at native size (drawn 1:1, no smoothing) and a contact sheet (--sheet)
"""
import argparse, sys
import numpy as np
from PIL import Image, ImageDraw

PAL = ["#0a0814", "#1e1a3e", "#263160", "#2d4e80", "#39719d", "#5398b5", "#81c1c8", "#092334", "#113c44", "#135a54", "#3f7960", "#749970", "#aebb89", "#241939", "#452750", "#6b3b62", "#925673", "#b87a83", "#d9a69c", "#241c2e", "#452c3d", "#6a4240", "#8a614d", "#aa8667", "#c7b18c", "#f2efdc", "#852e30", "#c16229", "#f1a934", "#fae299", "#d23c5a", "#8b5ad6"]  # engine.js, the RPG's Moonwell 32
CRIMSON = 30
BAYER_M = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
           3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
BAYER8 = ((np.array(BAYER_M, dtype=np.float64) + 0.5) / 64).reshape(8, 8)
STRENGTH = 0.2

def s2l(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def oklab(rgb):  # rgb 0..1 sRGB, shape (..., 3)
    r, g, b = (s2l(rgb[..., i]) for i in range(3))
    l = np.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    m = np.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    s = np.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    return np.stack([0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
                     1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
                     0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s], axis=-1)

PAL_RGB = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in PAL], dtype=np.float64)
PAL_LAB = oklab(PAL_RGB / 255)

def build_lut(exclude_crimson):
    """The renderer's 64^3 sRGB -> nearest-colour table (lightness weighted 1.3)."""
    g = np.arange(64) / 63
    r, gg, b = np.meshgrid(g, g, g, indexing='ij')
    lab = oklab(np.stack([r, gg, b], axis=-1)).reshape(-1, 3)
    best = np.zeros(len(lab), dtype=np.int64); bd = np.full(len(lab), 1e9)
    for k in range(32):
        if exclude_crimson and k == CRIMSON: continue
        q = PAL_LAB[k]; d = ((lab[:, 0] - q[0]) * 1.3) ** 2 + (lab[:, 1] - q[1]) ** 2 + (lab[:, 2] - q[2]) ** 2
        m = d < bd; best[m] = k; bd[m] = d[m]
    return best.reshape(64, 64, 64)

def red_mask(rgb):
    """Strongly saturated red in the source, 0..255 float array in, boolean out."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    return (r > 170) & (r - np.maximum(g, b) > 100) & (g < 110) & (b < 130)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('src'); ap.add_argument('dst')
    ap.add_argument('--size', default='334x232'); ap.add_argument('--offset', type=int, default=0)
    ap.add_argument('--gamma', type=float, default=0.9); ap.add_argument('--contrast', type=float, default=1.15)
    ap.add_argument('--sheet', default='tools/art/out/gaoler_thrown_out_sheet.png')
    ap.add_argument('--red-share', type=float, default=0.2, help='share of a cell\'s source pixels that must be strong red for crimson')
    a = ap.parse_args()
    tw, th = (int(x) for x in a.size.split('x'))
    src = Image.open(a.src).convert('RGB'); sw, sh = src.size
    # 1. crop
    aspect = tw / th
    if sw / sh > aspect: cw, ch = round(sh * aspect), sh
    else: cw, ch = sw, round(sw / aspect)
    x0 = (sw - cw) // 2; y0 = (sh - ch) // 2 + a.offset
    y0 = max(0, min(sh - ch, y0)); x0 = max(0, min(sw - cw, x0))
    if (sh - ch) > 0.03 * sh or (sw - cw) > 0.03 * sw:
        sys.exit(f'FAIL the crop would cut {sw - cw} x {sh - ch} px off a {sw} x {sh} picture (more than 3%): the source is the wrong shape for {a.size}')
    crop = src.crop((x0, y0, x0 + cw, y0 + ch))
    print(f'crop {sw}x{sh} -> {cw}x{ch} at ({x0},{y0}): {sw - cw} px off the width, {sh - ch} off the height')
    # 2. grade
    arr = np.asarray(crop, dtype=np.float64) / 255
    arr = np.clip(arr, 0, 1) ** a.gamma
    arr = np.clip((arr - 0.5) * a.contrast + 0.5, 0, 1)
    graded_full = Image.fromarray((arr * 255 + 0.5).astype(np.uint8))
    # the red mask, in source pixels, then as a share per game pixel
    mask_full = red_mask(np.asarray(crop, dtype=np.float64))
    share = np.asarray(Image.fromarray((mask_full * 255).astype(np.uint8)).resize((tw, th), Image.BOX), dtype=np.float64) / 255
    crimson_ok = share >= a.red_share
    # 3. box-filter downscale
    small = np.asarray(graded_full.resize((tw, th), Image.BOX), dtype=np.float64) / 255
    # 4. quantize like the renderer
    t = (np.tile(BAYER8, (th // 8 + 1, tw // 8 + 1))[:th, :tw] - 0.5) * STRENGTH
    q = np.clip(small + t[..., None], 0, 1)
    idx = (q * 63 + 0.5).astype(np.int64)
    lut_all, lut_no = build_lut(False), build_lut(True)
    out_idx = lut_no[idx[..., 0], idx[..., 1], idx[..., 2]]
    # 5. crimson guard: only where the source is strongly red, and then only if the renderer's own pick is crimson
    full = lut_all[idx[..., 0], idx[..., 1], idx[..., 2]]
    out_idx = np.where(crimson_ok & (full == CRIMSON), CRIMSON, out_idx)
    out = PAL_RGB[out_idx].astype(np.uint8)
    n_crim = int((out_idx == CRIMSON).sum())
    used = sorted(set(int(v) for v in np.unique(out_idx)))
    # 6. write
    Image.fromarray(out).save(a.dst, optimize=True)
    print(f'wrote {a.dst} {tw}x{th}: {len(used)} of 32 colours, crimson on {n_crim} px ({100 * n_crim / (tw * th):.2f}%)')
    # the contact sheet: source, graded; the picture at x1 and x3
    pad, lab_h = 12, 18
    W1 = tw * 2
    sheet = Image.new('RGB', (W1 * 2 + pad * 3, lab_h + th * 2 + pad + lab_h + th * 3 + pad), (24, 24, 30))
    d = ImageDraw.Draw(sheet)
    def put(im, x, y, label): d.text((x, y), label, fill=(220, 220, 220)); sheet.paste(im, (x, y + lab_h))
    put(crop.resize((W1, th * 2), Image.LANCZOS), pad, pad, f'source, cropped ({sw}x{sh})')
    put(Image.fromarray((small * 255 + 0.5).astype(np.uint8)).resize((W1, th * 2), Image.NEAREST), W1 + pad * 2, pad, f'graded (gamma {a.gamma}, contrast {a.contrast}), box-filtered to {tw}x{th}, x2')
    y2 = pad + lab_h + th * 2 + pad
    put(Image.fromarray(out), pad, y2, f'Moonwell 32, 8x8 Bayer {STRENGTH}: native {tw}x{th} (x1)')
    put(Image.fromarray(out).resize((tw * 3, th * 3), Image.NEAREST), pad * 2 + tw + 0, y2, 'x3')
    sheet = sheet.crop((0, 0, max(sheet.width, pad * 3 + tw + tw * 3), y2 + lab_h + th * 3 + pad)) if sheet.width < pad * 3 + tw + tw * 3 else sheet.crop((0, 0, sheet.width, y2 + lab_h + th * 3 + pad))
    sheet.save(a.sheet, optimize=True)
    print(f'wrote {a.sheet} {sheet.width}x{sheet.height}')

if __name__ == '__main__': main()
