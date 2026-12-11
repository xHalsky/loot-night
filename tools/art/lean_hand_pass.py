# His hand on the door in the lean view (#382; docs/design/lean-control.md D): Paweł's Gemini picture of a left hand reaching round a
# door's edge (a flat cel-shaded hand on a magenta door face, the gap green) to the AI placeholder `lean_hand`, the SHADOW version he
# picked on 2026-12-11 (the hand dark, lit only on the fingertips at the gap), in the desk's Graphite only. Never ships: listed in
# AI_PLACEHOLDERS with the code-drawn hand (render/page/lean.js leanHandCode) as its fallback; Paweł redraws it.
#
#   python3 tools/art/lean_hand_pass.py [src] [out]
#   src  tools/art/src/lean_hand_src.jpg (2336 x 1752; the original stays out of the bundle)
#   out  src/assets/scenes/placeholder/lean_hand.png (RGBA, see-through outside the hand)
#
# Parameters (the run that made the committed file):
#   KEY      60    the magenta (with its darker shadow under the hand): green below both red and blue by this; the green gap: green over both
#   EDGE     1160..1176, DARK 80, REACH 14: the door edge's black line, keyed where it runs outside the hand (dark, and keyed both sides)
#   F        6     box size: each output pixel is a 6 x 6 box of the source, its class by majority; an empty box below 50% is see-through
#   LINE     3     a box with 30% or more of a drawn line is that line (they are thin); 6 or more px of the lit edge make a lit box
#   classes  rim (the orange lit edge at the gap), outline, sleeve (grey), skin highlight, skin
#   SHADOW   rim -> u6 where the source is bright (lum over 150), else u5; outline -> s1; skin -> s2, its highlights -> s3; sleeve -> s1, its dark folds -> void
# Re-running it reproduces the committed PNG byte for byte.
import sys
import numpy as np
from PIL import Image

KEY, EDGE, DARK, REACH, F, LINE = 60, (1160, 1176), 80, 14, 6, 3
GRAPHITE = {'void': (10, 8, 20), 's1': (23, 25, 30), 's2': (36, 39, 46), 's3': (54, 59, 68), 'u5': (141, 132, 121), 'u6': (201, 195, 184)}
NONE, RIM, RIMB, OUT, SLEEVE, SLEEVED, SKIN, SKINH = range(8)
TO = {RIM: 'u5', RIMB: 'u6', OUT: 's1', SLEEVE: 's1', SLEEVED: 'void', SKIN: 's2', SKINH: 's3'}

def main(src='tools/art/src/lean_hand_src.jpg', out='src/assets/scenes/placeholder/lean_hand.png'):
    im = np.asarray(Image.open(src).convert('RGB')).astype(int)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    lum = (r * 3 + g * 6 + b) // 10
    keyed = (g < np.minimum(r, b) - KEY) | ((g > r + KEY) & (g > b + KEY))
    # the door edge's line where it runs outside the hand: dark, with the background on both sides
    H, W = lum.shape
    for x in range(EDGE[0], EDGE[1]):
        side = keyed[:, max(0, x - REACH)] & keyed[:, min(W - 1, x + REACH)]
        keyed[:, x] |= side & (lum[:, x] < DARK)
    cls = np.full((H, W), NONE, np.int8)
    sat = im.max(2) - im.min(2)
    orange = (r > 180) & (r - b > 110) & (g < r - 40)
    cls[~keyed] = SKIN
    cls[~keyed & (lum > 225)] = SKINH
    cls[~keyed & (sat < 28) & (lum < 150)] = SLEEVE
    cls[~keyed & (sat < 28) & (lum < 60)] = SLEEVED
    cls[~keyed & (lum < 60) & (sat >= 28)] = OUT
    cls[~keyed & orange] = RIM
    cls[~keyed & orange & (lum > 150)] = RIMB
    ys, xs = np.nonzero(cls != NONE)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    cls = cls[y0:y1, x0:x1]
    h, w = cls.shape[0] // F, cls.shape[1] // F
    outp = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            box = cls[j * F:(j + 1) * F, i * F:(i + 1) * F].ravel()
            n = np.bincount(box, minlength=8)
            if n[NONE] * 2 > box.size: continue
            if n[RIM] + n[RIMB] >= 6:   # the lit edge is thin: a box that carries enough of it is lit
                c = RIMB if n[RIMB] >= n[RIM] else RIM
            elif n[OUT] * 10 >= box.size * LINE:   # the drawn lines (creases, the cuff's edge) are thin: a box with enough of one keeps it
                c = OUT
            else:
                n[NONE] = 0; n[RIM] = n[RIMB] = 0; c = int(n.argmax())
            outp[j, i, :3] = GRAPHITE[TO[c]]; outp[j, i, 3] = 255
    Image.fromarray(outp, 'RGBA').save(out)
    print(out, w, 'x', h, 'from', (x0, y0, x1, y1))

if __name__ == '__main__':
    main(*sys.argv[1:])
