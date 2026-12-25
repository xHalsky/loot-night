// The lotion (#636): the drawing on her back, thick and white with a shadow under it, the lotioned skin that comes through where he rubs, the soft light that goes with his hand, the bottle on the bed whose level is all he has left. The
// skin is worked out in full colour, pixel by pixel of the box round her back, and put back into the picture's own 48 with a little of the grid's dither, so the glow has no bands.
let LO_GLOSS = null;
/** How far the light reaches (0..1 at a distance). */
const loLight = (r) => (r < 5 ? 0.95 : r < 45 ? 0.95 - 0.45 * (r - 5) / 40 : r < 95 ? 0.5 - 0.44 * (r - 45) / 50 : 0.06);
function loSkin(v, set) {
  const h = v.h, d = h.d, m = h.mode, { box: B, skin: S } = v.lotion, dry = fmIx(v.art('dry'), set).ix, oil = fmIx(v.art('oil'), set).ix, G = TW_G, pal = set.pal, W = B.w, C = S.cream, O = S.oil;
  if (!LO_GLOSS) { const g = sfRGB(v.art('gloss')).D, k = sfRGB(v.art('skin')).D; LO_GLOSS = { g: Float32Array.from({ length: FM_N }, (_, i) => g[i * 4] / 255), on: Uint8Array.from({ length: FM_N }, (_, i) => k[i * 4] >> 7) }; }
  const show = m === 'fin' ? 1 - fmC(h.t / 0.9) : m === 'draw' || m === 'rub' ? 1 : 0, lit = d.cover > 0.01, at = (i, j) => (i < 0 || j < 0 || i >= W || j >= B.h ? 0 : C[j * W + i]);
  for (let j = 0; j < B.h; j++) for (let i = 0; i < W; i++) {
    const o = (j + B.y) * FM_W + i + B.x, a = O[j * W + i], on = show && LO_GLOSS.on[o], sh = on ? at(i - 1, j - 2) : 0, c = on ? at(i, j) : 0, hi = on ? at(i, j + 1) : 0; if (a < 0.004 && !sh && !c && !hi) continue;
    const p = pal[dry[o]], q = pal[oil[o]]; let R = p[0] + (q[0] - p[0]) * a, g = p[1] + (q[1] - p[1]) * a, U = p[2] + (q[2] - p[2]) * a;
    if (lit && a > 0) { const k = LO_GLOSS.g[o] * a * loLight(Math.hypot(i + B.x - d.lx, j + B.y - d.ly)) * 48; R += k; g += k; U += k; }
    if (sh) { const k = 0.42 * sh * show; R += (120 - R) * k; g += (58 - g) * k; U += (40 - U) * k; } if (c) { const k = c * show; R += (220 - R) * k; g += (211 - g) * k; U += (226 - U) * k; } if (hi && c) { const k = 0.9 * hi * c * show; R += (255 - R) * k; g += (255 - g) * k; U += (255 - U) * k; }
    const e = (fmBay(i, j) / 64 - 0.5) * 9; G[o] = fmNear(set, R + e, g + e, U + e);
  }
}
/** The bottle: it stands on its cap, and what is left in it is the bar. */
function loBottle(v, X, Y) {
  const h = v.h, d = h.d, f = fmC(1 - d.len / v.lotion.tank), low = f < 0.25 && f > 0 && Math.sin(h.T * 9) > 0, x0 = X + 560, y0 = Y + 226, H = 70, q = d.sq > 0 ? 3 : 0;
  const half = (j) => { const t = j / H; return Math.round(21 - 5 * t * t - q * Math.sin(Math.PI * t)); }, top = Math.round(H * (1 - f)), line = low ? C9.rose : C9.void;
  for (let i = -26; i <= 30; i++) for (let j = 84; j <= 92; j++) if (((i - 3) / 26) ** 2 + ((j - 87) / 5) ** 2 <= 1 && (i + j) & 1) fmDot(x0 + i, y0 + j, C9.purple);
  for (let j = 0; j <= H; j++) { const w = half(j); for (let i = -w; i <= w; i++) { const e = w - Math.abs(i), wave = Math.round(Math.sin(i * 0.24 + h.T * 5) * (q ? 1.6 : 0.6)); let c = j >= top + wave && f > 0 ? C9.moon : C9.purple; if (c === C9.moon && i > 6 && i < w - 3 && (i + j) & 1 && i > 10) c = C9.skin; if (c === C9.purple && i > -15 && i < -11 && j > 4 && j < H - 10) c = C9.lilac; if (e < 2) c = line; rectI(x0 + i, y0 + j, 1, 1, c); } }
  hnRound(x0 - 26, y0 - 12, 52, 12, 3, C9.void); hnRound(x0 - 24, y0 - 10, 48, 8, 2, C9.rose); hnRound(x0 - 15, y0 + H - 1, 30, 16, 4, C9.void); hnRound(x0 - 13, y0 + H + 1, 26, 12, 3, C9.rose); rectI(x0 - 20, y0 - 9, 14, 1, C9.pink); rectI(x0 - 9, y0 + H + 2, 8, 1, C9.pink);
  text('lotion', x0, y0 + 33, 'tiny', top > 36 ? C9.moon : C9.void, { align: 'c' });
}
HN.lotion = {
  draw(v) {
    const h = v.h, m = h.mode, set = HN_SET('lotion'); for (const k of ['oil', 'f_cold', 'f_melt', 'f_knows']) fmIx(v.art(k), set); TW_G.set(fmIx(v.art('dry'), set).ix); loSkin(v, set);
    if (h.face) { const P = fmIx(v.art('f_' + h.face), set); for (let y = 0; y < P.h; y++) TW_G.set(P.ix.subarray(y * P.w, y * P.w + P.w), (y + 126) * FM_W + 122); }
    return { set, dark: m === 'in' ? 1 - h.t / 0.5 : 0 };
  },
  say(v) { const m = v.h.mode; return [m === 'slip' || m === 'end' ? 215 : 170, 60]; },
  ui(v, X, Y) {
    const h = v.h, m = h.mode, b = v.lotion.btn; if (m === 'in' || m === 'draw') loBottle(v, X, Y);
    if (m === 'slip' || m === 'end') { rectI(X + b.x, Y + b.y, b.w, b.h, C9.void); frameI(X + b.x + 1, Y + b.y + 1, b.w - 2, b.h - 2, C9.gold); text(b.label, X + b.x + b.w / 2, Y + b.y + 10, 'head', C9.gold, { align: 'c' }); }
  },
  over(v, X, Y) {
    const h = v.h, m = h.mode; if (m === 'slip' || m === 'end') return; const x = X + Math.round(h.x), y = Y + Math.round(h.y), R = v.ring - (h.down ? 1.5 : 0); fmRing(x, y, R, 4, C9.void); fmRing(x, y, R, 2, C9.moon);
    if (m === 'draw' && h.down && h.d.len < v.lotion.tank) fmBall(x, y, 3 + Math.sin(h.T * 30) * 0.7, C9.moon);
  },
};
