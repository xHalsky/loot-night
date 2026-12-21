#!/usr/bin/env python3
"""The Eclipse's pictures (E4, #537; claude/loot-night-eclipse.md §8): Paweł's four AI placeholders to game pictures. Every output is an AI
placeholder listed in AI_PLACEHOLDERS (src/config/placeholders.ts); never run on his final art.

  eclipse_call, eclipse_smile, eclipse_final_warm (green screen): the doorway sprites' standing measure (fakeout_pass.py's d_pass): 148 px
    from the top of her hair to the sole, the sole on row 154, the 106 x 159 canvas, her shared 24. The three share one source framing (her
    head and body in the same place), so they share one factor and one origin, eclipse_smile's: her head never jumps when the picture steps.
    The wine glasses' mint tint (the green showing through) goes to its own grey before the snap.
  eclipse_cg: 640 x 360 whole, its own 32 colours, a 4 x 4 ordered dither (as wine.png); then her highlights (skin and the glass only, on the
    side the light comes from) take the two Ascendant colours.
   python3 tools/art/eclipse_pass.py <folder with the four .jpeg> [--before out.png]"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_polaroids import to_lab
from fakeout_pass import her_palette, her_snap, classes, despill, resize, HER, SCN, DW, DH, FEET_ROW, TALL


def keyed(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    alpha, green, dark, skin, sat, mx = classes(a)
    lab, k = ndimage.label(alpha > 0.5); sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, k + 1))
    keep = np.isin(lab, 1 + np.where(sizes >= 1500)[0])                         # her and the glasses; no dust
    alpha = alpha * ndimage.binary_dilation(keep, iterations=6)
    d = despill(a); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mint = (g > r + 4) & (g >= b) & (mx > 90)                                   # the glass: greenish and light. Her skin and hair never are
    lum = 0.3 * r + 0.45 * np.minimum(g, (r + b) / 2 + 6) + 0.25 * b
    d[mint] = np.stack([lum, lum, lum + 3], -1)[mint]
    return np.dstack([d, alpha * 255]).clip(0, 255).astype(np.uint8), alpha > 0.5, int(mint.sum())


def sprites(src, pal):
    P = {n: keyed(os.path.join(src, f'eclipse_{n}.jpeg')) for n in ('call', 'smile', 'final_warm')}
    _, solid, _ = P['smile']; ys, _x = np.where(solid); top, sole = ys.min(), ys.max()
    fx = np.where(solid[sole - 40:sole + 1].any(0))[0]; fcx = (fx.min() + fx.max()) / 2
    f = TALL / (sole - top + 1)
    for n, (rgba, solid, mint) in P.items():
        ys, xs = np.where(solid); t, s = ys.min(), ys.max(); x0, x1 = xs.min(), xs.max()
        rgb, al = resize(rgba[t:s + 1, x0:x1 + 1], TALL / (s - t + 1) if abs((s - t) - (sole - top)) < 40 else f)
        h, w = al.shape; oy = FEET_ROW - h + 1; ox = 53 - round((fcx - x0) * f)
        assert ox >= 0 and ox + w <= DW, (n, ox, w)
        img = np.zeros((DH, DW, 4), np.uint8); img[oy:oy + h, ox:ox + w] = her_snap(rgb, al, pal, ox, oy)
        Image.fromarray(img).save(os.path.join(HER, f'her_eclipse_{n}.png'))
        print(f'her_eclipse_{n}.png {DW} x {DH}, her {w} x {h} at {ox}, {oy}; source top {t} sole {s}; mint px {mint}')


ICE, WHITE = (0xa9, 0xdc, 0xff), (0xf7, 0xfb, 0xff)          # the Ascendant's two (0.382.0)
B4 = (np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) + 0.5) / 16 - 0.5
SPREAD = 14                                                  # the dither's reach, on 0 to 255
GLASS = (185, 36, 226, 122)                                  # the wine glass in the 640 x 360 picture
FACE = (308, 72, 368, 132)                                   # her face: one smooth shape for the light (no light in her eyes or on her lips)
HEM = (356, 276, 386, 296)                                   # the sliver of skin at the hem: no light there


def cg(src, before=None):
    im = Image.open(os.path.join(src, 'eclipse_cg.jpeg')).convert('RGB')
    h0 = round(im.width * 9 / 16); y0 = (im.height - h0) // 2
    im = im.crop((0, y0, im.width, y0 + h0)).resize((2560, 1440), Image.LANCZOS).resize((640, 360), Image.BOX)
    a = np.asarray(im).astype(np.float32); H, W, _ = a.shape
    # its own 32 colours: her skin, the wine and the door's light are small next to the dark room, so they get a share of their own
    mx, mn = a.max(-1), a.min(-1); warm = (a[..., 0] > a[..., 2] + 25) & (mx > 90)
    def pal_of(px, n):
        q = Image.fromarray(px.reshape(1, -1, 3).astype(np.uint8)).quantize(n, method=Image.Quantize.MEDIANCUT, kmeans=4)
        return np.array(q.getpalette()[:n * 3], float).reshape(-1, 3)
    wine = (a[..., 0] > a[..., 1] + 45) & (a[..., 0] > a[..., 2] + 30) & (mx > 60); wb = np.zeros_like(wine); wb[60:82, 185:226] = True; wine &= wb
    PAL = np.vstack([pal_of(a[warm & ~wine], 13), pal_of(a[wine], 3), pal_of(a[~warm & ~wine], 16)])
    t = np.tile(B4, (H // 4, W // 4))[..., None] * SPREAD
    L, PL = to_lab(np.clip(a + t, 0, 255)), to_lab(PAL)
    D = np.linalg.norm(L[:, :, None] - PL[None, None], axis=-1)
    fx0, fy0, fx1, fy1 = FACE; D[fy0:fy1 - 22, fx0:fx1, 13:16] = 1e9          # her eyes are brown: the wine's reds stay out of them
    idx = D.argmin(-1)
    out = PAL[idx].round().astype(np.uint8)
    if before: Image.fromarray(out).save(before)
    # the Reliquary's light: from the monitor, so from the viewer's side and the left. The skin mask's own roundness stands in for her shape
    skin = (a[..., 0] > a[..., 1] + 18) & (a[..., 1] > a[..., 2]) & (mx > 175) & ((mx - mn) < 150)
    lab, k = ndimage.label(skin); sizes = ndimage.sum(skin, lab, range(1, k + 1)); skin = np.isin(lab, 1 + np.where(sizes >= 60)[0])
    door = np.zeros_like(skin); door[:, 455:] = True; skin &= ~door
    f = np.zeros_like(skin); f[fy0:fy1, fx0:fx1] = True
    solid = ndimage.binary_closing(skin, iterations=2); solid |= f & ndimage.binary_fill_holes(ndimage.binary_closing(skin & f, iterations=6))
    inner = ndimage.binary_erosion(solid & f, iterations=4)                     # her features sit inside: only the edge of her face takes the light
    hx0, hy0, hx1, hy1 = HEM; skin &= ~inner; skin[hy0:hy1, hx0:hx1] = False
    m = ndimage.gaussian_filter(solid.astype(np.float32), 3.2); gy, gx = np.gradient(m)
    facing = (gx * 0.55 + gy * 0.83) * 9                       # > 0 where the surface turns up and left, to the light
    lum = a @ np.array([0.3, 0.59, 0.11]); spec = np.clip((lum - 222) / 18, 0, 1)
    v = np.where(skin, facing + 0.35 * spec, 0) + np.tile(B4, (H // 4, W // 4)) * 0.5
    ice = skin & (v > 0.62); white = skin & (v > 0.98)
    x0, y0, x1, y1 = GLASS; g = np.zeros_like(skin); g[y0:y1, x0:x1] = True
    pale = g & ((mx - mn) < 60); ice |= pale & (lum > 120); white |= pale & (lum > 195)
    out[ice] = ICE; out[white] = WHITE
    Image.fromarray(out).save(os.path.join(SCN, 'eclipse_cg.png'))
    print('eclipse_cg.png 640 x 360,', len(np.unique(out.reshape(-1, 3), axis=0)), 'colours; ice', int((ice & ~white).sum()), 'white', int(white.sum()), 'px')


if __name__ == '__main__':
    sprites(sys.argv[1], her_palette())
    cg(sys.argv[1], sys.argv[sys.argv.index('--before') + 1] if '--before' in sys.argv else None)
