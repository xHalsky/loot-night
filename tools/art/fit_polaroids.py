#!/usr/bin/env python3
"""Fit a picture to the game's grid and a palette.

Crop to 3:2, downscale (area average) to the polaroid art size, then snap each
pixel to the palette. A pixel takes either one palette colour (flat tone) or a
50% checker between two CLOSE palette colours, the PC-98 look. Nothing else is
mixed: no gradients, no new colours.

usage: fit_polaroids.py SRC OUT --pal her|moonwell [--size 100x66]
                        [--crop-y FRACTION] [--crop-x FRACTION]
Palettes are stand-ins: replace PAL_HER and PAL_MOONWELL with the live palette
slots' hexes (palettes.json) and re-run. Every output pixel is one of them.
"""
import argparse
import itertools
import numpy as np
from PIL import Image

# Moonwell 32, exact (rpg-grid section 8).
PAL_MOONWELL = """
0a0814 f2efdc
1e1a3e 263160 2d4e80 39719d 5398b5 81c1c8
092334 113c44 135a54 3f7960 749970 aebb89
241939 452750 6b3b62 925673 b87a83 d9a69c
241c2e 452c3d 6a4240 8a614d aa8667 c7b18c
852e30 c16229 f1a934 fae299 d23c5a 8b5ad6
""".split()

# STAND-IN for her PC-98 16: the 16 Moonwell colours the title screen uses
# (title-screen doc, round three). Her live 16 are in the repo, not here.
PAL_HER = """
0a0814 1e1a3e 263160 39719d 81c1c8 f2efdc 452750 925673
d9a69c 452c3d 8a614d c7b18c f1a934 fae299 852e30 d23c5a
""".split()


def hex_rgb(h):
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def to_lab(rgb):
    """sRGB 0..255 (..., 3) -> CIE Lab."""
    c = np.asarray(rgb, dtype=np.float64) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805],
                  [0.2126, 0.7152, 0.0722],
                  [0.0193, 0.1192, 0.9505]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16,
                     500 * (f[..., 0] - f[..., 1]),
                     200 * (f[..., 1] - f[..., 2])], axis=-1)


def crop_3_2(im, cx, cy):
    w, h = im.size
    if w / h >= 1.5:  # wider than 3:2: cut the sides
        nw = int(round(h * 1.5))
        x0 = int(round((w - nw) * cx))
        return im.crop((x0, 0, x0 + nw, h))
    nh = int(round(w / 1.5))  # taller than 3:2: cut top and bottom
    y0 = int(round((h - nh) * cy))
    return im.crop((0, y0, w, y0 + nh))


def zoom_box(im, z, ax, ay):
    """Keep a z-sized (0..1) part of an already 3:2 picture, anchored at ax, ay."""
    if z >= 1:
        return im
    w, h = im.size
    nw, nh = int(round(w * z)), int(round(h * z))
    x0, y0 = int(round((w - nw) * ax)), int(round((h - nh) * ay))
    return im.crop((x0, y0, x0 + nw, y0 + nh))


def levels(img, lo=1.0, hi=99.0, gamma=0.8, sat=1.15):
    """Stretch to the picture's own range, lift the shadows a little."""
    arr = np.asarray(img.convert("RGB"), dtype=np.float64)
    l, h = np.percentile(arr, lo), np.percentile(arr, hi)
    arr = np.clip((arr - l) / max(h - l, 1), 0, 1) ** gamma * 255
    g = arr.mean(axis=-1, keepdims=True)
    arr = np.clip(g + (arr - g) * sat, 0, 255)
    return Image.fromarray(arr.astype(np.uint8))


def snap(img, pal_hex, pair_max=26.0, mix_penalty=7.0, keep=12, extra=None):
    extra = extra or {}
    pal = np.array([hex_rgb(h) for h in pal_hex], dtype=np.float64)
    pal_hex_kept = list(pal_hex)
    if keep and keep < len(pal):
        # use only the colours this picture really needs: fewer, calmer tones
        lp = to_lab(pal)
        l0 = to_lab(np.asarray(img.convert("RGB"), dtype=np.float64))
        near = np.linalg.norm(l0[:, :, None, :] - lp[None, None], axis=-1).argmin(-1)
        top = np.argsort(-np.bincount(near.ravel(), minlength=len(pal)))[:keep]
        pal = pal[np.sort(top)]
    pal_hex_kept = ["%02x%02x%02x" % tuple(int(v) for v in c) for c in pal]
    lab_pal = to_lab(pal)
    px = np.asarray(img.convert("RGB"), dtype=np.float64)
    lab = to_lab(px)
    H, W, _ = lab.shape
    n = len(pal)
    # candidates: each colour alone, and each close pair as a 50% mix
    cands = [(i, i) for i in range(n)]
    for i, j in itertools.combinations(range(n), 2):
        if np.linalg.norm(lab_pal[i] - lab_pal[j]) <= pair_max:
            cands.append((i, j))
    cand_lab = np.array([(lab_pal[i] + lab_pal[j]) / 2 for i, j in cands])
    pen = np.array([(0.0 if i == j else mix_penalty)
                    + extra.get(pal_hex_kept[i], 0.0) + (extra.get(pal_hex_kept[j], 0.0) if i != j else 0.0)
                    for i, j in cands])
    d = np.linalg.norm(lab[:, :, None, :] - cand_lab[None, None, :, :], axis=-1) + pen
    best = d.argmin(axis=-1)
    out = np.zeros((H, W, 3), dtype=np.uint8)
    for y in range(H):
        for x in range(W):
            i, j = cands[best[y, x]]
            out[y, x] = pal[i] if (i == j or (x + y) % 2 == 0) else pal[j]
    return Image.fromarray(out, "RGB")


def adaptive_palette(img, n):
    """n colours taken from the picture itself (median cut)."""
    q = img.convert("RGB").quantize(colors=n, method=Image.Quantize.MEDIANCUT,
                                    dither=Image.Dither.NONE)
    p = q.getpalette()[:n * 3]
    return ["%02x%02x%02x" % tuple(p[i:i + 3]) for i in range(0, len(p), 3)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--pal", choices=["her", "moonwell", "adaptive"], required=True)
    ap.add_argument("--size", default="100x66")
    ap.add_argument("--crop-x", type=float, default=0.5)
    ap.add_argument("--crop-y", type=float, default=0.5)
    ap.add_argument("--contrast", type=float, default=1.0)
    ap.add_argument("--gamma", type=float, default=0.8)
    ap.add_argument("--keep", type=int, default=12)
    ap.add_argument("--pair-max", type=float, default=26.0)
    ap.add_argument("--mix-penalty", type=float, default=7.0)
    ap.add_argument("--penalty", default="", help="hex=cost,... extra cost to use a colour")
    ap.add_argument("--colors", type=int, default=24, help="adaptive palette size")
    ap.add_argument("--zoom", type=float, default=1.0)
    ap.add_argument("--zoom-x", type=float, default=0.5)
    ap.add_argument("--zoom-y", type=float, default=0.5)
    ap.add_argument("--sat", type=float, default=1.15)
    ap.add_argument("--drop", default="", help="comma hexes to leave out")
    a = ap.parse_args()
    w, h = (int(v) for v in a.size.split("x"))
    im = Image.open(a.src).convert("RGB")
    im = crop_3_2(im, a.crop_x, a.crop_y)
    im = zoom_box(im, a.zoom, a.zoom_x, a.zoom_y)
    # area average in two steps so the source's own dither washes out
    im = im.resize((w * 4, h * 4), Image.LANCZOS).resize((w, h), Image.BOX)
    if a.contrast != 1.0:
        arr = np.asarray(im, dtype=np.float64)
        arr = (arr - 128) * a.contrast + 128
        im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    im = levels(im, gamma=a.gamma, sat=a.sat)
    if a.pal == "adaptive":
        pal = adaptive_palette(im, a.colors)
        print("palette:", " ".join("#" + h for h in pal))
    else:
        pal = PAL_HER if a.pal == "her" else PAL_MOONWELL
    drop = [d.strip().lstrip("#") for d in a.drop.split(",") if d.strip()]
    pal = [p for p in pal if p not in drop]
    extra = {k.strip().lstrip("#"): float(v) for k, v in
             (p.split("=") for p in a.penalty.split(",") if p.strip())}
    snap(im, pal, pair_max=a.pair_max, mix_penalty=a.mix_penalty,
         keep=a.keep, extra=extra).save(a.out)


if __name__ == "__main__":
    main()
