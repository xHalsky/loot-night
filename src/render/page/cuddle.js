// ===========================================================================
// The cuddle break (redesign of the build's cuddle minigame, docs/design/her.md). The build gives the content and the
// rules: she asks you over, her breath drifts once round a heart over 12 s; keep the cursor within 17 px (34 CSS px) of it;
// warmth builds near it, drains when far, drops fast if the mouse rushes (over 450 px/s here, the build's 900 CSS px/s),
// "too fast!"; 60% warmth at the end passes; the close box is pulling away.
// 0.225.0 (claude/loot-night-cuddle-window.md): the window in the scene frame's look (sceneframe.js sfFrame), bottom left on
// the right screen over his hoodie, a sunk board with a quiet heart lattice, the heart as a rose track behind her breath and
// lilac stitches ahead, warmth filling the heart from the bottom. Behind it the right screen shows the picture of the two of
// them on the couch (one still per face, drawn 1:1 in its own colours), or, without it, the battle dimmed to 42%.
// Her 16 PC-98 colours only; anything softer is a 50% checker of two of them.
// ===========================================================================
const CUD = { x: 8, y: 150, w: 268, h: 204 };            // the window, right-screen px (render/herWinView.ts CUD_WIN)
const CUD_TAB = 11, CUD_SH = 4;                           // the name tab above it, the shadow below and right
const CUD_SEC = 12, CUD_R = 11, CUD_HALO = 14, CUD_PASS = 0.6;
const CUD_BOARD = { x: 11, y: 36, w: 246, h: 135 };       // the sunk board, window px
const CUD_C = { x: 134, y: 94 };                          // the heart's origin (herWinView's WIN): its box centred in the board
// the heart in window px, p 0..1 (the build's curve, halved to the grid, so the rules map exactly)
function cudDot(p) {
  const a = p * Math.PI * 2, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
  return [CUD_C.x + x * 4.5, CUD_C.y - y * 3.75];
}
// the heart as one clean 1 px line: dense samples, consecutive duplicates dropped, L-corners removed
const CUD_PATH = (() => {
  const pts = [];
  for (let k = 0; k <= 4000; k++) {
    const [x, y] = cudDot(k / 4000), q = [Math.round(x), Math.round(y), k / 4000], l = pts[pts.length - 1];
    if (!l || l[0] !== q[0] || l[1] !== q[1]) pts.push(q);
  }
  for (let i = 1; i < pts.length - 1; i++) {   // an L-corner: the neighbours touch diagonally, so the middle pixel is extra
    const a = pts[i - 1], c = pts[i + 1];
    if (Math.abs(a[0] - c[0]) === 1 && Math.abs(a[1] - c[1]) === 1) { pts.splice(i, 1); i--; }
  }
  return pts;
})();
const CUD_GLYPH = {
  heart5: ['.x.x.', 'xxxxx', '.xxx.', '..x..'],
  hand: ['...oo.....', '..o##o.o..', '..o##oo#o.', 'o.o##o##o.', 'ooo##o##oo', 'o#o##o##o#o', 'o##########o', '.o#########o', '.o########o.', '..o######o..', '...o####o...', '...oooooo...'],
};
function cudGlyph(rows, x, y, map) { rows.forEach((r, j) => [...r].forEach((c, i) => { const v = map[c]; if (v != null) putI(x + i, y + j, v); })); }
const cudMask = (rows, i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[0].length && rows[j][i] === 'x';
let CUD_BUF = null, CUD_CANVAS = null;
const CUD_BW = CUD.w + CUD_SH, CUD_BH = CUD_TAB + CUD.h + CUD_SH;
// the quiet lattice: a 5 x 4 heart every 16 px across and 12 down, every other row offset 8, its pixels a plum and purple
// checker; laid on the window's own grid so it runs on from the body into the board. skip(x, y): leave that pixel.
function cudLattice(x0, y0, x1, y1, oy, skip) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const row = Math.floor((y - oy) / 12), gx = (((x - (row & 1) * 8) % 16) + 16) % 16 - 5, gy = (y - oy) - row * 12 - 4;
    if (!cudMask(CUD_GLYPH.heart5, gx, gy) || (skip && skip(x, y))) continue;
    putI(x, y, (x + y) & 1 ? C9.purple : C9.plum);
  }
}
// st: { p: 0..1 round the heart, warmth: 0..1, mx, my: the cursor in window px (null: off the window, or the end), jerk: s left
// of "too fast", near: cursor within the catch radius, secs, done: the cuddle is over (frozen, no hand) }. Floating hearts are
// seeded from t, so a still is repeatable.
function cuddleWindow(st, t) {
  const { w, h } = CUD, oy = CUD_TAB;
  if (!CUD_BUF) { CUD_BUF = mkBuf(CUD_BW, CUD_BH, true); CUD_CANVAS = document.createElement('canvas'); CUD_CANVAS.width = CUD_BW; CUD_CANVAS.height = CUD_BH; }
  setRes(CUD_BW, CUD_BH); CLIP = null; const F = CUD_BUF; F.I.fill(-1); bind(F);
  const wm = clamp(st.warmth), rush = st.jerk > 0, on = st.near && !rush;
  const at = (x, y) => F.I[y * CUD_BW + x];
  // the shadow, the scene frame on a plum body, the lattice
  rectI(CUD_SH, oy + CUD_SH, w, h, C9.void);
  sfFrame(0, oy, w, h, C9.plum);
  cudLattice(5, oy + 5, w - 5, oy + h - 5, oy);
  // the header band: purple, a lavender line under it, then ink; the title, the hint, the close box
  rectI(5, oy + 5, w - 10, 24, C9.purple); rectI(5, oy + 29, w - 10, 1, C9.lilac); rectI(5, oy + 30, w - 10, 1, C9.void);
  text('CUDDLE BREAK', 10, oy + 7, 'head', C9.moon);
  text('stay on her breathing, slowly', 10, oy + 20, 'tiny', C9.lilac);
  rectI(246, oy + 10, 13, 13, C9.crimson); frameI(246, oy + 10, 13, 13, C9.void);
  for (let k = 0; k < 5; k++) { putI(250 + k, oy + 14 + k, C9.moon); putI(254 - k, oy + 14 + k, C9.moon); }
  // the board: sunk (ink edge, ink top inner line, purple bottom inner line), an ink and plum checker, the lattice over it
  const B = CUD_BOARD, bx = B.x, by = oy + B.y, inside = cudInside();
  frameI(bx, by, B.w, B.h, C9.void);
  for (let y = by + 1; y < by + B.h - 1; y++) for (let x = bx + 1; x < bx + B.w - 1; x++) putI(x, y, (x + y) & 1 ? C9.plum : C9.void);
  rectI(bx + 1, by + 1, B.w - 2, 1, C9.void); rectI(bx + 1, by + B.h - 2, B.w - 2, 1, C9.purple);
  cudLattice(bx + 1, by + 2, bx + B.w - 1, by + B.h - 2, oy, (x, y) => inside[(y - oy) * w + x]);
  // inside the heart: plum; warmth fills it from the bottom up (purple and plum, then purple and pink from 60%)
  let top = 1e9, bot = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside[y * w + x]) { if (y < top) top = y; if (y > bot) bot = y; }
  const lvl = bot + 1 - Math.round((bot + 1 - top) * wm);
  for (let y = top; y <= bot; y++) for (let x = 0; x < w; x++) {
    if (!inside[y * w + x]) continue;
    putI(x, y + oy, y < lvl ? C9.plum : (x + y) & 1 ? C9.purple : wm >= CUD_PASS ? C9.pink : C9.plum);
  }
  // the heart's line: lilac stitches ahead of her breath (2 px thick, 5 on, 3 off); behind it, a 2 px rose track with an ink
  // outline and a cream shine (crimson while too fast)
  const n = CUD_PATH.length, pp = clamp(st.p);
  let k0 = 0; while (k0 + 1 < n && CUD_PATH[k0 + 1][2] <= pp) k0++;   // the last point behind her breath (each point keeps its own p)
  for (let k = k0 + 1; k < n; k++) if (k % 8 < 5) { const [x, y] = CUD_PATH[k]; putI(x, y + oy, C9.lilac); putI(x + 1, y + oy, C9.lilac); }
  const S = new Set();
  for (let k = 0; k <= k0; k++) { const [x, y] = CUD_PATH[k]; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) S.add((y + dy) * w + x + dx); }
  const inS = (x, y) => S.has(y * w + x);
  for (const q of S) { const x = q % w, y = (q / w) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!inS(x + dx, y + dy)) putI(x + dx, y + dy + oy, C9.void); }
  for (const q of S) { const x = q % w, y = (q / w) | 0; putI(x, y + oy, rush ? C9.crimson : !inS(x - 1, y - 1) && !inS(x, y - 1) ? C9.moon : C9.rose); }
  // her breath: a 7 x 6 heart on an ink backing with a cream shine, in a ring of radius 11 that grows 1 px on the in-breath
  // (a breath every 4 s). On it: the ring solid rose, a dotted purple halo at 14, hearts floating up. Off it: the ring dotted
  // lilac. Too fast: crimson, the halo a crimson and plum checker, the heart trembles.
  const [dx0, dy0] = cudDot(st.p), breath = 0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 4);
  const jx = rush ? Math.round(Math.sin(t * 70) * 1.5) : 0, cx = Math.round(dx0) + jx, cy = Math.round(dy0) + oy, R = CUD_R + (breath > 0.5 ? 1 : 0);
  const circle = (r, col) => { for (let a = 0; a < 720; a++) { const x = Math.round(cx + r * Math.cos((a * Math.PI) / 360)), y = Math.round(cy + r * Math.sin((a * Math.PI) / 360)); const c = col(x, y, a); if (c != null) putI(x, y, c); } };
  if (on) circle(CUD_HALO, (x, y) => ((x + y) & 1 ? C9.purple : null));
  if (rush) circle(CUD_HALO, (x, y) => ((x + y) & 1 ? C9.crimson : C9.plum));
  circle(R, (x, y, a) => (rush ? C9.crimson : on ? C9.rose : (Math.floor(a / 16) & 1) === 0 ? C9.lilac : null));
  const H7 = heartRows7(), hx = cx - 3, hy = cy - 3;
  for (let j = -1; j <= 6; j++) for (let i = -1; i <= 7; i++) if (!cudMask(H7, i, j) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => cudMask(H7, i + a, j + b))) putI(hx + i, hy + j, C9.void);
  cudGlyph(H7, hx, hy, { x: rush ? C9.crimson : C9.rose }); putI(hx + 1, hy + 1, C9.moon);
  if (on) for (let k = 0; k < 4; k++) {   // hearts float up from her: a new one every 0.45 s, each for 1.6 s
    const age = (t + k * 0.45) % 1.8, seed = Math.floor((t + k * 0.45) / 1.8) * 7 + k;
    if (age > 1.6) continue;
    const fx = cx + Math.round(Math.sin(seed * 2.3) * 9 + Math.sin(age * 4 + seed) * 2) - 3, fy = cy - 14 - Math.round(age * 16);
    if (fy > by + 2) cudGlyph(H7, fx, fy, { x: [C9.pink, C9.lilac, C9.purple][seed % 3] });
  }
  if (rush) {   // "too fast!" in a small plum box beside the ring
    const tw = measure('too fast!', 'tiny'), lx = Math.min(cx + CUD_HALO + 3, bx + B.w - tw - 8), ly = cy - 6;
    rectI(lx, ly, tw + 6, 11, C9.plum); frameI(lx, ly, tw + 6, 11, C9.void); text('too fast!', lx + 3, ly + 3, 'tiny', C9.crimson);
  }
  // your hand: the cursor
  if (st.mx != null && !st.done) cudGlyph(CUD_GLYPH.hand, Math.round(st.mx) - 5, Math.round(st.my) + oy - 6, { o: C9.brown, '#': C9.skin });
  // the footer band: an ink line, a lavender top line, purple; warmth, its bar, the 60% mark, the seconds left
  const fy = oy + 177;
  rectI(5, fy - 1, w - 10, 1, C9.void); rectI(5, fy, w - 10, 1, C9.lilac); rectI(5, fy + 1, w - 10, 21, C9.purple);
  text('warmth', 10, fy + 9, 'tiny', C9.beige);
  const pass = wm >= CUD_PASS, fillC = rush ? C9.crimson : pass ? C9.rose : C9.lilac, bw = 150, bbx = 63, bby = oy + 185, fill = Math.round((bw - 2) * wm);
  rectI(bbx, bby, bw, 8, C9.void); rectI(bbx + 1, bby + 1, bw - 2, 6, C9.plum);
  if (fill > 0) { rectI(bbx + 1, bby + 1, fill, 6, fillC); rectI(bbx + 1, bby + 1, fill, 1, C9.moon); }
  const mk = bbx + 1 + Math.round((bw - 2) * CUD_PASS);
  rectI(mk, bby - 2, 1, 12, C9.beige);
  cudGlyph(CUD_GLYPH.heart5, mk - 2, bby - 7, { x: pass ? C9.rose : C9.lilac });
  text((st.secs != null ? st.secs : Math.max(1, Math.ceil(CUD_SEC * (1 - st.p)))) + 's', w - 10, fy + 9, 'tiny', C9.beige, { align: 'r' });
  // her name on a pink tab over the top edge: ink edge, an ink heart, "Babe" in ink
  rectI(14, 0, 64, 16, C9.rose); frameI(14, 0, 64, 16, C9.void);
  sfHeart(19, 5, C9.void, null); text('Jessie', 30, 3, 'head', C9.void);
  // out
  const ctx = CUD_CANVAS.getContext('2d'), img = ctx.createImageData(CUD_BW, CUD_BH), D = img.data;
  for (let k = 0; k < CUD_BW * CUD_BH; k++) { const q = F.I[k]; if (q < 0) continue; const c = PC98_RGB[q]; D[k * 4] = c[0]; D[k * 4 + 1] = c[1]; D[k * 4 + 2] = c[2]; D[k * 4 + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  return CUD_CANVAS;
}
// which window pixels lie inside the heart (even-odd against its line), once
let CUD_IN = null;
function cudInside() {
  if (CUD_IN) return CUD_IN;
  const m = new Uint8Array(CUD.w * CUD.h), P2 = CUD_PATH;
  for (let y = 0; y < CUD.h; y++) {
    const xs = [];
    for (let k = 0; k < P2.length; k++) { const a = P2[k], b = P2[(k + 1) % P2.length]; if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) xs.push(a[0] + ((y + 0.01 - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] + 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) if (x >= 0 && x < CUD.w) m[y * CUD.w + x] = 1;
  }
  return (CUD_IN = m);
}
const heartRows7 = () => ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
// dim the right screen behind a window (the energy break's way: each colour x 0.42 back into the desk palette, a soft
// shadow round the window)
function dimRS(ctx, x, y, w, h) {
  const img = ctx.getImageData(0, 0, RS_W, RS_H), D = img.data, lut = deskSet('graphite').LUT;
  for (let j = 0; j < RS_H; j++) for (let i = 0; i < RS_W; i++) {
    const ex = Math.max(x + 3 - i - 0.5, i + 0.5 - (x + w + 3), 0), ey = Math.max(y + 5 - j - 0.5, j + 0.5 - (y + h + 5), 0), d = Math.hypot(ex, ey);
    const k = 0.42 * (d < 8 ? 0.55 + 0.45 * (d / 8) : 1), o = (j * RS_W + i) * 4, th = (BAYER8[((j & 7) << 3) | (i & 7)] - 0.5) * 0.06;
    const r = (D[o] / 255) * k + th, g = (D[o + 1] / 255) * k + th, b = (D[o + 2] / 255) * k + th;
    const q = lut[((r <= 0 ? 0 : r >= 1 ? 63 : (r * 63 + 0.5) | 0) << 12) | ((g <= 0 ? 0 : g >= 1 ? 63 : (g * 63 + 0.5) | 0) << 6) | (b <= 0 ? 0 : b >= 1 ? 63 : (b * 63 + 0.5) | 0)], c = EB_RGB[q];
    D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2];
  }
  ctx.putImageData(img, 0, 0);
}

// ---------------------------------------------------------------- live (V9, #74): the game's cuddle
// The rules stay the game's (systems/cuddle.ts, in the build's units, twice the grid's); the view comes in window px.
// bg: the right screen to dim behind the window (four times a second, as under the energy break), or null to keep it.
// pic (0.225.0): the cuddle picture for her face now (an image of exactly 492 x 360, drawn 1:1 in its own colours), or null:
// then the dimmed right screen, as a release build shows it.
let CUD_BG = null, CUD_OUT = null;
function drawCuddleLive(bg, st, t, pic) {
  if (!CUD_OUT) { CUD_OUT = document.createElement('canvas'); CUD_OUT.width = RS_W; CUD_OUT.height = RS_H; }
  const art = pic && pic.naturalWidth === RS_W && pic.naturalHeight === RS_H ? pic : null;
  if (bg && !art) {
    if (!CUD_BG) { CUD_BG = document.createElement('canvas'); CUD_BG.width = RS_W; CUD_BG.height = RS_H; }
    const b = CUD_BG.getContext('2d', { willReadFrequently: true }); b.drawImage(bg, 0, 0); dimRS(b, CUD.x, CUD.y - CUD_TAB, CUD.w, CUD.h + CUD_TAB);
  }
  const ctx = CUD_OUT.getContext('2d'); ctx.imageSmoothingEnabled = false;
  if (art) ctx.drawImage(art, 0, 0); else if (CUD_BG) ctx.drawImage(CUD_BG, 0, 0); else { ctx.fillStyle = EB_PAL[P.void]; ctx.fillRect(0, 0, RS_W, RS_H); }
  ctx.drawImage(cuddleWindow(st, t), CUD.x, CUD.y - CUD_TAB);
  return { canvas: CUD_OUT, hits: st.done ? [] : [{ x: CUD.x + 246, y: CUD.y + 10, w: 13, h: 13, act: 'cuddleQuit', arg: '', tip: 'cuddleQuit' }] };
}
