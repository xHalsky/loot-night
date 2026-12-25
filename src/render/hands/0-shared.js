// ===========================================================================
// The scenes of his hands (claude/loot-night-lotion-photos-tights.md, #634 to #636), in the zip's frame, 1:1 on the grid. Appended after the facade, and only in a build that isn't a release. The picture is worked out in numbers of its
// own 48 colours (a set a scene: tools/art/hands_pass.py), so nothing falls between two pixels; what lies over it is in her 16. Each scene's file adds itself to HN.
//   v = { h (src/hands/shell.ts), art: (key) => image, gold: the label's words or '', typed, fade 0..1, ring, slip: { img, hot, x, y } or null, photo | tights | lotion: the scene's own }
// ===========================================================================
const HN = {}, HN_SET = (k) => fmSet('hand:' + k), HN_WHITE = [255, 253, 248];
/** The picture seen through an affine camera: grid pixel (x, y) shows (a x + b y + c, d x + e y + f) of `img`, the mean of four when that is more than a pixel of it. */
function hnCam(img, set, [a, b, c, d, e, f]) {
  const A = fmIx(img, set), pal = set.pal, W = A.w - 1, H = A.h - 1, G = TW_G, q = (X, Y) => A.ix[(Y <= 0 ? 0 : Y >= H ? H : Y | 0) * A.w + (X <= 0 ? 0 : X >= W ? W : X | 0)];
  for (let y = 0, i = 0; y < FM_H; y++) for (let x = 0; x < FM_W; x++, i++) {
    const X = a * (x + 0.5) + b * (y + 0.5) + c, Y = d * (x + 0.5) + e * (y + 0.5) + f, p = (a + b) / 4, r = (d + e) / 4, s = (a - b) / 4, t = (d - e) / 4, k0 = q(X - p, Y - r), k1 = q(X + s, Y + t), k2 = q(X - s, Y - t), k3 = q(X + p, Y + r);
    if (k0 === k1 && k0 === k2 && k0 === k3) { G[i] = k0; continue; } const P = pal[k0], Q = pal[k1], R = pal[k2], S = pal[k3]; G[i] = fmNear(set, (P[0] + Q[0] + R[0] + S[0]) / 4, (P[1] + Q[1] + R[1] + S[1]) / 4, (P[2] + Q[2] + R[2] + S[2]) / 4);
  }
}
/** Every pixel of a box (of the whole picture) `a` of the way to `col`. */
function hnTint(set, a, col, x0 = 0, y0 = 0, w = FM_W, h = FM_H) { if (a <= 0) return; const M = twTint(set, a, col); for (let y = Math.max(0, y0); y < Math.min(FM_H, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(FM_W, x0 + w); x++) { const o = y * FM_W + x; TW_G[o] = M[TW_G[o] * 64 + (y & 7) * 8 + (x & 7)]; } }
const hnWhite = (set, a) => { if (a <= 0) return; const c = fmNear(set, ...HN_WHITE), f = fmC(a) * 64; for (let y = 0, i = 0; y < FM_H; y++) for (let x = 0; x < FM_W; x++, i++) if (fmBay(x, y) < f) TW_G[i] = c; };
/** `ui` in frame pixels: a filled box with its corners cut round, less a hole. */
function hnRound(x, y, w, h, r, c, hole) { for (let j = 0; j < h; j++) { const k = Math.min(j, h - 1 - j), cut = k >= r ? 0 : Math.round(r - Math.sqrt(r * r - (r - k - 0.5) ** 2)); for (let i = cut; i < w - cut; i++) { const X = x + i, Y = y + j; if (hole && X >= hole[0] && Y >= hole[1] && X < hole[0] + hole[2] && Y < hole[1] + hole[3]) continue; fmDot(X, Y, c); } } }
/** `slip`: his pointer when it slides away from his hand, the game's own (ui/pointer.ts). */
PK.hands = (v) => {
  bdInit(); if (!TW_G) { TW_G = new Uint8Array(FM_N); TW_S = new Uint8Array(FM_N); }
  const S = HN[v.h.kind], h = v.h, X = TZ_ART.x, Y = TZ_ART.y, r = S.draw(v), set = r.set, P = set.p32, f = fmC(Math.max(r.dark || 0, v.fade || 0)) * 64, black = BD_16[C9.void]; BD_U.set(BD_FRAME);
  for (let y = 0, i = 0; y < FM_H; y++) { let o = (y + Y) * 640 + X; for (let x = 0; x < FM_W; x++, i++) BD_U[o++] = f > 0 && fmBay(x, y) < f ? black : r.raw ? r.raw[i] : P[TW_G[i]]; }
  setRes(640, 360); CLIP = null; const F = buf('handui', 640, 360); F.I.fill(-1); bind(F);
  if (!v.fade) { if (S.ui) S.ui(v, X, Y); if (h.lt > 0 && h.line) { const [x, y, w] = S.say(v); fmBubble(h.line, X + x, Y + y - (h.ls < 0.06 ? 2 : 0), w || 220, false, v.typed ?? 999); } if (v.gold) fmGold(v.gold, X + 303, Y + 296); if (S.over) S.over(v, X, Y); }
  for (let i = 0; i < 640 * 360; i++) if (F.I[i] >= 0) BD_U[i] = BD_16[F.I[i]];
  const c = BD_CV.getContext('2d'); c.putImageData(BD_ID, 0, 0); if (v.slip) c.drawImage(v.slip.img, X + Math.round(v.slip.x) - v.slip.hot[0], Y + Math.round(v.slip.y) - v.slip.hot[1]); return BD_CV;
};
