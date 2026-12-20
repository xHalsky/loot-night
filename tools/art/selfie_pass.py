#!/usr/bin/env python3
"""Her selfies to the game's photo size (weekday selfies, 0.368.0): crop to 3:4, area downscale to 180 x 240, then each pixel
to 24 colours taken from the picture itself (one colour, or a 50% checker between two close ones: the PC-98 look). The
same steps as tools/art/fit_polaroids.py (it supplies the levels, the palette and the snapping), at the selfies' size.

usage: selfie_pass.py SRC OUT [--crop-x 0.5] [--crop-y 0.5] [--colors 24]
"""
import argparse, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_polaroids import levels, adaptive_palette, snap  # noqa: E402

W, H = 180, 240


def crop_3_4(im, cx, cy):
    w, h = im.size
    if w / h > 0.75:   # wider than 3:4: cut the sides
        nw = int(round(h * 0.75)); x0 = int(round((w - nw) * cx))
        return im.crop((x0, 0, x0 + nw, h))
    nh = int(round(w / 0.75)); y0 = int(round((h - nh) * cy))
    return im.crop((0, y0, w, y0 + nh))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('out')
    ap.add_argument('--crop-x', type=float, default=0.5); ap.add_argument('--crop-y', type=float, default=0.5)
    ap.add_argument('--colors', type=int, default=24)
    ap.add_argument('--gamma', type=float, default=0.8); ap.add_argument('--sat', type=float, default=1.15)
    a = ap.parse_args()
    im = crop_3_4(Image.open(a.src).convert('RGB'), a.crop_x, a.crop_y)
    im = im.resize((W * 4, H * 4), Image.LANCZOS).resize((W, H), Image.BOX)   # area average in two steps (the source's own texture washes out)
    im = levels(im, gamma=a.gamma, sat=a.sat)
    pal = adaptive_palette(im, a.colors)
    snap(im, pal, keep=a.colors).save(a.out)
    print(os.path.basename(a.out), 'colours:', len(set(Image.open(a.out).convert('RGB').get_flattened_data())))


if __name__ == '__main__':
    main()
