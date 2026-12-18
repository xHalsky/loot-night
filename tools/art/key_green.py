"""Green-screen key (GF batch 5, watching her H3): soft alpha from greenness (green minus max(red, blue): 140 and over is the screen, 40
 and under is her), despill (no pixel greener than its red or blue allow, +6), and only her largest solid blob (speckles dropped).
   python3 tools/art/key_green.py <folder of .jpg> <out folder of .png>"""
import sys, os, numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
for f in sorted(os.listdir(src)):
    if not f.endswith('.jpg'): continue
    a = np.asarray(Image.open(os.path.join(src, f)).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    gn = g - np.maximum(r, b)                  # greenness
    alpha = np.clip((140 - gn) / (140 - 40), 0, 1)   # gn >= 140: background; <= 40: her
    # despill: no pixel greener than its own red/blue allow
    g2 = np.minimum(g, np.maximum(r, b) * 1.0 + 6)
    out = np.dstack([r, g2, b, alpha * 255]).clip(0, 255).astype(np.uint8)
    # drop speckles far from her: keep the largest blob of solid alpha
    from scipy import ndimage
    lab, k = ndimage.label(alpha > 0.5)
    if k > 1:
        sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, k + 1)); keep = 1 + int(np.argmax(sizes))
        mask = ndimage.binary_dilation(lab == keep, iterations=6)
        out[..., 3] = (out[..., 3] * mask).astype(np.uint8)
    Image.fromarray(out).save(os.path.join(dst, f[:-4] + '.png'))
    print(f, k)
