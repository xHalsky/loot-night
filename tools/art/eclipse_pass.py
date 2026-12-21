#!/usr/bin/env python3
"""The Eclipse's pictures (E4, #537; claude/loot-night-eclipse.md §8): Paweł's four AI placeholders to game pictures. Every output is an AI
placeholder listed in AI_PLACEHOLDERS (src/config/placeholders.ts); never run on his final art.

  eclipse_call, eclipse_smile, eclipse_final_warm (green screen): the doorway sprites' standing measure (fakeout_pass.py's d_pass): 148 px
    from the top of her hair to the sole, the sole on row 154, the 106 x 159 canvas, her shared 24. The three share one source framing (her
    head and body in the same place), so they share one factor and one origin, eclipse_smile's: her head never jumps when the picture steps.
    The wine glasses' mint tint (the green showing through) goes to its own grey before the snap.
  eclipse_pout (#541): the same framing, the same origin.
  eclipse_leaving (#541): her back, walking away, at eclipse_smile's factor; the foot she stands on (the viewer's left) on row 154 and on
    the feet column, as her_door_pass.py.
  eclipse_cg: 640 x 360 whole, its own 32 colours, a 4 x 4 ordered dither (as wine.png). No cold light on her (Paweł, 2026-12-21 23:46).
   python3 tools/art/eclipse_pass.py <folder with the six .jpeg>"""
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
    P = {n: keyed(os.path.join(src, f'eclipse_{n}.jpeg')) for n in ('call', 'smile', 'final_warm', 'pout')}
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

    # her back: the planted foot is the lowest solid row left of the gap between her feet
    rgba, solid, mint = keyed(os.path.join(src, 'eclipse_leaving.jpeg'))
    ys, xs = np.where(solid); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    s = np.where(solid[:, :PLANTED_X].any(1))[0].max(); px = np.where(solid[s - 40:s + 1, :PLANTED_X].any(0))[0]
    rgb, al = resize(rgba[y0:y1 + 1, x0:x1 + 1], f); h, w = al.shape
    oy = FEET_ROW - round((s - y0 + 1) * f) + 1; ox = 53 - round(((px.min() + px.max()) / 2 - x0) * f)
    assert ox >= 0 and ox + w <= DW and oy >= 0 and oy + h <= DH, ('leaving', ox, oy, w, h)
    img = np.zeros((DH, DW, 4), np.uint8); img[oy:oy + h, ox:ox + w] = her_snap(rgb, al, pal, ox, oy)
    Image.fromarray(img).save(os.path.join(HER, 'her_eclipse_leaving.png'))
    print(f'her_eclipse_leaving.png {DW} x {DH}, her {w} x {h} at {ox}, {oy}; planted sole {s}; mint px {mint}')


B4 = (np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) + 0.5) / 16 - 0.5
SPREAD = 14                                                  # the dither's reach, on 0 to 255
PLANTED_X = 856                                              # eclipse_leaving: the gap between her feet (src px)
FACE = (308, 72, 368, 132)                                   # her face in the 640 x 360 picture


def cg(src):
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
    Image.fromarray(out).save(os.path.join(SCN, 'eclipse_cg.png'))
    print('eclipse_cg.png 640 x 360,', len(np.unique(out.reshape(-1, 3), axis=0)), 'colours')


if __name__ == '__main__':
    sprites(sys.argv[1], her_palette())
    cg(sys.argv[1])
