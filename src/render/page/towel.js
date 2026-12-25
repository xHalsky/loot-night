// ===========================================================================
// The towel (claude/loot-night-towel.md, #629), in the zip's frame, 1:1 on the grid: her open hand, the towel that hangs from his grip and swings row by row, her out of the foam, the yank, a second under water, and the camera from
// her legs to her face, dry or through the water on his eyes. Everything is drawn in numbers of the picture's own 48 colours (two sets: the bath, the rim), so nothing is ever between two pixels; the water's tint, the drops and
// the candles are worked out in full colour and put back into them. Under water has eleven of its own. Shapes and timing are the approved page's (tools/art/towel_pass.py bakes the pictures).
//   v = { w (systems/towel.ts), art: (key) => image, at: TOWEL_AT, tilt: TOWEL_TILT, tiltSec, gold: the label's words or '', typed, fade 0..1, ring }
// ===========================================================================
const TW_BATH = () => fmSet('towel:bath'), TW_RIM = () => fmSet('towel:rim'), TW_CUT = new Map(), TW_GLOWS = new Map(), TW_TINT = new Map(), TW_WHITE = [251, 250, 252];
let TW_G = null, TW_S = null, TW_DROPS = null, TW_AT = -1, TW_SEED = 1;
const twRnd = () => { TW_SEED = (Math.imul(TW_SEED, 1103515245) + 12345) >>> 0; return (TW_SEED >>> 8) / 0x1000000; }, twHash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
/** A cut-out picture as numbers in the set, -1 where it is empty. */
function twCut(img, set) {
  let a = TW_CUT.get(img); if (a) return a; const P = sfRGB(img), n = P.w * P.h, ix = new Int16Array(n);
  for (let i = 0; i < n; i++) ix[i] = P.D[i * 4 + 3] < 128 ? -1 : fmNear(set, P.D[i * 4], P.D[i * 4 + 1], P.D[i * 4 + 2]); a = { w: P.w, h: P.h, ix }; TW_CUT.set(img, a); return a;
}
/** Every colour of the set, `a` 0..1 of the way to `col`, per dither step, back in the set. */
function twTint(set, a, col) {
  const k = Math.round(fmC(a) * 24), key = set.key + k + col; let T = TW_TINT.get(key); if (T) return T; const f = k / 24; T = new Uint8Array(set.pal.length * 64);
  set.pal.forEach((p, i) => { for (let b = 0; b < 64; b++) { const e = k ? (SF_BAYER[b] / 64 - 0.5) * 8 : 0; T[i * 64 + b] = fmNear(set, p[0] + (col[0] - p[0]) * f + e, p[1] + (col[1] - p[1]) * f + e, p[2] + (col[2] - p[2]) * f + e); } }); TW_TINT.set(key, T); return T;
}
/** Picture `k` of the bath, `dy` rows lower and `jx` to the side, with the candles' light on the wall. */
function twPut(v, k, dy = 0, jx = 0) {
  const set = TW_BATH(), A = fmIx(v.art(k), set).ix, G = TW_G; if (!dy && !jx) G.set(A); else for (let y = 0; y < FM_H; y++) for (let x = 0, s = Math.max(0, y - dy) * FM_W; x < FM_W; x++) G[y * FM_W + x] = A[s + fmC(x - jx, 0, FM_W - 1)];
  if (dy || jx) return set; const f = Math.round((0.5 + 0.2 * Math.sin(v.w.T * 7.3) + 0.15 * Math.sin(v.w.T * 12.7 + 1)) * 5), key = k + f, X = 0, Y = 40, W = 175, H = 230; let L = TW_GLOWS.get(key);
  if (!L) { L = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y + Y) * FM_W + x + X, a = 0.2 * f / 5 * fmC(1 - (Math.hypot(x + X - 60, y + Y - 155) - 4) / 111), p = set.pal[A[i]]; L[y * W + x] = a < 0.02 ? A[i] : fmNear(set, p[0] + (255 - p[0]) * a, p[1] + (255 - p[1]) * 0.745 * a, p[2] + (255 - p[2]) * 0.43 * a); } TW_GLOWS.set(key, L); }
  for (let y = 0; y < H; y++) G.set(L.subarray(y * W, y * W + W), (y + Y) * FM_W + X); return set;
}
/** How far a row of the towel lags behind his grip. */
const twLag = (w, q, sw) => sw * q ** 1.45 + Math.sin(w.T * 2.1 - q * 3) * 1.1 * q;
function twTowel(v, gx, gy, sw, z = 1) {
  const A = twCut(v.art('prop'), TW_BATH()), P = v.at.grip, G = TW_G, set = TW_BATH();
  if (z <= 1.01) { for (let j = 0; j < A.h; j++) { const y = Math.round(gy) - P.y + j; if (y < 0 || y >= FM_H) continue; const x0 = Math.round(gx) - P.x + Math.round(twLag(v.w, j / A.h, sw)); for (let i = Math.max(0, -x0); i < A.w && x0 + i < FM_W; i++) { const c = A.ix[j * A.w + i]; if (c >= 0) G[y * FM_W + x0 + i] = c; } } return; }
  for (let y = 0; y < FM_H; y++) {   // thrown over his head: nearer and nearer, each grid pixel the mean of what it covers
    const sy = (y - gy) / z + P.y; if (sy < 0 || sy >= A.h - 1) continue; const lag = twLag(v.w, sy / A.h, sw), b = sy | 0, fy = sy - b;
    for (let x = 0; x < FM_W; x++) { const sx = (x - gx) / z + P.x - lag; if (sx < 0 || sx >= A.w - 1) continue; const a = sx | 0, fx = sx - a, s = b * A.w + a, q = [A.ix[s], A.ix[s + 1], A.ix[s + A.w], A.ix[s + A.w + 1]], m = [(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy]; let k = 0, R = 0, g = 0, B = 0;
      for (let i = 0; i < 4; i++) if (q[i] >= 0) { const c = set.pal[q[i]]; k += m[i]; R += c[0] * m[i]; g += c[1] * m[i]; B += c[2] * m[i]; } if (k >= 0.5) G[y * FM_W + x] = fmNear(set, R / k, g / k, B / k); }
  }
}
/** The bath nearer by `z`, round (cx, cy). */
function twNear(v, k, z, cx, cy, jx, jy) {
  const set = TW_BATH(), P = fmIx(v.art(k), set).ix, pal = set.pal, st = 1 / z, ox = cx * (1 - st) - jx, oy = cy * (1 - st) - jy;
  for (let y = 0, i = 0; y < FM_H; y++) { const fy0 = fmC(oy + y * st, 0, FM_H - 1.01), b = fy0 | 0, fy = fy0 - b; for (let x = 0; x < FM_W; x++, i++) { const fx0 = fmC(ox + x * st, 0, FM_W - 1.01), a = fx0 | 0, fx = fx0 - a, s = b * FM_W + a, p0 = pal[P[s]], p1 = pal[P[s + 1]], p2 = pal[P[s + FM_W]], p3 = pal[P[s + FM_W + 1]];
    if (p0 === p1 && p0 === p2 && p0 === p3) { TW_G[i] = P[s]; continue; } const w3 = fx * fy, w1 = fx - w3, w2 = fy - w3, w0 = 1 - fx - w2; TW_G[i] = fmNear(set, p0[0] * w0 + p1[0] * w1 + p2[0] * w2 + p3[0] * w3, p0[1] * w0 + p1[1] * w1 + p2[1] * w2 + p3[1] * w3, p0[2] * w0 + p1[2] * w1 + p2[2] * w2 + p3[2] * w3); } }
  return set;
}
/** A disc into the picture: its fill, its line. */
function twBall(x, y, r, c, line) { for (let j = Math.max(0, Math.ceil(y - r)); j <= Math.min(FM_H - 1, y + r); j++) for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(FM_W - 1, x + r); i++) { const d = Math.hypot(i - x, j - y); if (d <= r) { const o = j * FM_W + i; if (d > r - 1.2 && r > 2) TW_G[o] = line; else if (c >= 0) TW_G[o] = c; } } }
/** Three waves of the bath's own foam come up over him, thrown drops in front. */
function twFoam(v, q) {
  if (q <= 0) return; const set = TW_BATH(), A = twCut(v.art('wave'), set), light = fmNear(set, 246, 249, 252), line = fmNear(set, 176, 172, 204);
  for (let n = 0; n < 3; n++) { const p = fmEase(fmC((q - n * 0.045) / 0.24)), top = Math.round(FM_H + 10 - p * (FM_H + 160 * (1 + n * 0.35))), x0 = 60 + n * 40; for (let y = Math.max(0, top); y < FM_H; y++) { let j = y - top; if (j >= A.h) j -= 300; for (let x = 0; x < FM_W; x++) { const c = A.ix[j * A.w + (n % 2 ? A.w - 1 - x0 - x : x0 + x)]; if (c >= 0) TW_G[y * FM_W + x] = c; } } }
  for (let i = 0; i < 70; i++) twBall(40 + twHash(i, 1) * 525 + (twHash(i, 2) - 0.5) * 450 * q, 345 - (450 + twHash(i, 3) * 550) * q + 225 * q * q, 1.2 + twHash(i, 4) ** 2 * 5.5, light, line);
}
function twUnder(w) {
  const set = fmSet('towel:under'); if (!set.pal.length) { const S = [[191, 224, 230], [95, 159, 176], [29, 61, 85]]; for (let i = 0; i < 9; i++) { const a = S[i >> 2], b = S[Math.min(2, (i >> 2) + 1)], f = (i % 4) / 4; set.pal.push(a.map((c, e) => Math.round(c + (b[e] - c) * f))); } set.pal.push([240, 252, 255], TW_WHITE); set.pal.forEach((p) => set.p32.push(fm32(p))); }
  const G = TW_G, t = w.t; for (let y = 0, i = 0; y < FM_H; y++) for (let x = 0; x < FM_W; x++, i++) G[i] = Math.min(8, (y / FM_H) * 8.4 + fmBay(x, y) / 64 | 0);
  for (let i = 0; i < 46; i++) { const cx = Math.round((i * 68.75) % FM_W + Math.sin(w.T * 4 + i) * 4.5), cy = Math.round((1 - ((t * (0.55 + (i % 7) * 0.11) + i * 0.073) % 1.15)) * FM_H), r = 2 + (i * 7 % 23) / 2; for (let y = Math.max(0, Math.ceil(cy - r)); y <= Math.min(FM_H - 1, cy + r); y++) for (let x = Math.max(0, Math.ceil(cx - r)); x <= Math.min(FM_W - 1, cx + r); x++) { const d = Math.hypot(x - cx, y - cy), o = y * FM_W + x; if (d <= r) G[o] = d > r - 1.3 ? 9 : G[o] > 8 ? G[o] : Math.max(0, G[o] - 1); } }
  return set;
}
/** The water on his eyes: first a sheet of it running down, then drops that show the picture small and upside down, sliding off. */
function twLens(w, set) {
  const G = TW_G, S = TW_S, k = w.wet, T = w.T; if (k <= 0) { TW_DROPS = null; return; }
  const drop = (y) => ({ x: twRnd() * FM_W, y, r: 3 + twRnd() ** 2 * 9.5, v: 0, w: twRnd() * 2.4, k: twRnd() }); if (!TW_DROPS || T < TW_AT) { TW_SEED = 7 + Math.round(T * 60); TW_DROPS = Array.from({ length: 26 }, () => drop(twRnd() * FM_H * 1.1 - FM_H * 0.25)); TW_AT = T; }
  const dt = Math.min(0.1, T - TW_AT); TW_AT = T;
  for (const d of TW_DROPS) { d.w -= dt; if (d.w < 0) { d.v = Math.min(d.v + dt * (45 + d.r * 14), 130 + d.r * 16); d.y += d.v * dt; d.x += Math.sin(d.y * 0.06 + d.k * 9) * 15 * dt; if (twRnd() < dt * 1.6) { d.w = 0.15 + twRnd() * 0.7; d.v *= 0.2; } } if (d.y > FM_H + 20 && k > 0.45) Object.assign(d, drop(-10)); }
  S.set(G); const s = fmC((k - 0.72) / 0.28);
  if (s > 0) { const M = twTint(set, 0.38 * s, [214, 236, 246]); for (let x = 0; x < FM_W; x++) { const d = (Math.sin(x * 0.062 + T * 5) + Math.sin(x * 0.026 - T * 3.1)) * 8 * s + 22 * s * s - 10 * s, f = FM_H / (FM_H + 20 * s); for (let y = 0; y < FM_H; y++) G[y * FM_W + x] = M[S[(fmC((y - d) * f, 0, FM_H - 1) | 0) * FM_W + x] * 64 + (y & 7) * 8 + (x & 7)]; } S.set(G); }
  const rim = twTint(set, 0.42, [60, 50, 84]), pale = twTint(set, 0.4, [235, 246, 252]), white = fmNear(set, 255, 255, 255), n = Math.ceil(TW_DROPS.length * fmC(k * 1.7));
  for (let q = 0; q < n; q++) {
    const d = TW_DROPS[q], r = d.r * fmC(k * 4), h = r * (1.1 + Math.min(1.2, d.v / 130)), X = Math.round(d.x), Y = Math.round(d.y); if (r < 1.6) continue;
    if (d.v > 30) { const tl = Math.min(75, d.v * 0.4), hw = Math.round(r * 0.42); for (let y = Math.max(0, Math.ceil(Y - tl)); y < Math.min(FM_H, Y); y++) for (let x = Math.max(0, X - hw); x <= Math.min(FM_W - 1, X + hw); x++) if (fmBay(x, y) < 52 * (1 - (Y - y) / tl)) { const o = y * FM_W + x; G[o] = pale[G[o] * 64 + (y & 7) * 8 + (x & 7)]; } }
    for (let j = Math.ceil(-h); j <= h; j++) { const y = Y + j; if (y < 0 || y >= FM_H) continue; for (let i = Math.ceil(-r); i <= r; i++) { const x = X + i; if (x < 0 || x >= FM_W) continue; const e = Math.sqrt((i / r) ** 2 + (j / h) ** 2); if (e > 1) continue; let c = S[fmC(Math.round(Y - j / 0.62), 0, FM_H - 1) * FM_W + fmC(Math.round(X - i / 0.62), 0, FM_W - 1)]; if (e > 1 - 1.1 / r) c = rim[c * 64 + (y & 7) * 8 + (x & 7)]; else if (((i + r * 0.35) / Math.max(1, r * 0.22)) ** 2 + ((j + h * 0.42) / Math.max(1, r * 0.28)) ** 2 <= 1) c = white; G[y * FM_W + x] = c; } }
  }
}
/** The camera over her on the rim. */
function twTilt(v) {
  const w = v.w, set = TW_RIM(), A = fmIx(v.art(w.end), set), C = v.tilt[w.end], p = fmEase(fmC((w.t - 0.55) / v.tiltSec)), a = w.t - 1.9, j = w.end === 'laugh' ? Math.round(Math.sin(w.T * 17) * 1.1 * fmC(1.2 - a * a)) : 0, x = Math.round(C.a[0] + (C.b[0] - C.a[0]) * p), y0 = Math.round(C.a[1] + (C.b[1] - C.a[1]) * p) + j;
  for (let y = 0; y < FM_H; y++) { const s = fmC(y0 + y, 0, A.h - 1) * A.w + x; TW_G.set(A.ix.subarray(s, s + FM_W), y * FM_W); } return set;
}
function twWhite(set, a) { if (a <= 0) return; const c = fmNear(set, ...TW_WHITE), f = fmC(a) * 64; for (let y = 0, i = 0; y < FM_H; y++) for (let x = 0; x < FM_W; x++, i++) if (fmBay(x, y) < f) TW_G[i] = c; }
function drawTowel(v) {
  bdInit(); if (!TW_G) { TW_G = new Uint8Array(FM_N); TW_S = new Uint8Array(FM_N); } fmIx(v.art('ask'), TW_BATH()); fmIx(v.art('rise'), TW_BATH()); fmIx(v.art('catch'), TW_BATH());   // the set whole before anything is matched to it
  const w = v.w, m = w.mode, t = w.t, X = TZ_ART.x, Y = TZ_ART.y, A = v.at, tease = m === 'ask' || m === 'rise'; let set, dark = v.fade || 0;
  if (tease || m === 'let') { const b = m === 'rise' ? Math.max(0, 1 - t / 0.28) : 0; set = twPut(v, w.from, Math.round(13 * b * b)); if (w.from !== 'catch') twTowel(v, w.gx, w.gy, w.sw); if (m === 'ask') dark = Math.max(dark, 1 - t / 0.6); }
  else if (m === 'caught') set = twPut(v, 'catch', 0, Math.round(Math.sin(w.T * 44) * 1.1 * w.pull / 30));
  else if (m === 'yank') { const p = fmC(t / 0.42), j = Math.sin(w.T * 70) * 3.5 * p; set = twNear(v, 'catch', 1 + 1.5 * p * p * p, 280, 260, j, -j * 0.6); twFoam(v, t - 0.2); }
  else if (m === 'under') { set = twUnder(w); twWhite(set, Math.max(1 - t / 0.3, (t - 0.8) / 0.25)); }
  else if (m === 'give') { set = twPut(v, w.from); const p = fmC(t / 0.5), q = Math.min(1, p * 2.2); twTowel(v, w.gx + (A.hand.x + 30 - w.gx) * q, w.gy + (A.hand.y - 30 - 120 * p * p - w.gy) * q, w.sw * (1 - p), 1 + 7 * p * p * p); twWhite(set, (t - 0.3) / 0.24); }
  else { set = twTilt(v); twLens(w, set); twWhite(set, 1 - t / 0.55); }
  const P = set.p32, f = fmC(dark) * 64, black = BD_16[C9.void]; BD_U.set(BD_FRAME);
  for (let y = 0, i = 0; y < FM_H; y++) { let o = (y + Y) * 640 + X; for (let x = 0; x < FM_W; x++, i++) BD_U[o++] = f > 0 && fmBay(x, y) < f ? black : P[TW_G[i]]; }
  setRes(640, 360); CLIP = null; const F = buf('towelui', 640, 360); F.I.fill(-1); bind(F);
  if (w.lt > 0 && w.line && !v.fade) { const s = m === 'tilt' ? A.sayRim : A.say; fmBubble(w.line, X + s[0], Y + s[1] - (w.ls < 0.06 ? 2 : 0), 210, false, v.typed ?? 999); }
  if (v.gold) fmGold(v.gold, X + A.gold[0], Y + A.gold[1]);
  if (!v.fade && (tease || m === 'caught')) { const x = X + Math.round(w.x), y = Y + Math.round(w.y), R = v.ring - (w.down ? 1.5 : 0); fmRing(x, y, R, 4, C9.void); fmRing(x, y, R, 2, C9.moon); }
  for (let i = 0; i < 640 * 360; i++) if (F.I[i] >= 0) BD_U[i] = BD_16[F.I[i]];
  BD_CV.getContext('2d').putImageData(BD_ID, 0, 0); return BD_CV;
}
