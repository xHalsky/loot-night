// ===========================================================================
// The clasp (claude/loot-night-clasp.md, #631), in the zip's frame, 1:1 on the grid: her at his desk, the camera in on her back, the band's two ends that slide and lean by the pixel, two hooks, her face in the massage's box, the lace
// over his eyes, and her in his T-shirt. Everything is drawn in numbers of the pictures' own 48 colours (three sets: her back, her face, the whole picture). The ends are read from their own pictures at twice the grid, every grid
// pixel asking where on the band it is, so nothing tears and nothing falls between two pixels. Shapes and timing are the approved page's (tools/art/clasp_pass.py bakes the pictures).
//   v = { c (systems/clasp.ts), art: (key) => image, band: CLASP_BAND, at: CLASP_AT, push, lift (T.CLASP_*), gold: the label's words or '', hint, typed, fadeIn 0..1, ring }
// ===========================================================================
const CP_BACK = () => fmSet('clasp:back'), CP_FACE = () => fmSet('clasp:face'), CP_WIDE = () => fmSet('clasp:wide');
let CP_FIX = null;
/** One end of the band into the picture: slid by `dx` and leaned by `lean`, more the nearer it is to the clasp. */
function cpEnd(v, k, dx, lean, J) {
  const B = v.band[k], set = CP_BACK(), A = twCut(v.art(k), set), D = B.free - B.fixed, X0 = B.at[0], Y0 = B.at[1], G = TW_G, x0 = Math.max(0, (X0 >> 1) - 50), x1 = Math.min(FM_W, ((X0 + A.w) >> 1) + 50), y0 = Y0 >> 1, y1 = (Y0 + A.h) >> 1;
  for (let y = y0; y <= y1; y++) { const s = dx - lean / 54 * (y + 0.5 - v.band.y), r = 1 + s / D; for (let x = x0; x < x1; x++) {
    let u = x + 0.5 - J, q = ((u + B.fixed * s / D) / r - B.fixed) / D; if (q > 0) u = q > 1.12 ? u - 1.12 * s : B.fixed + q * D;
    const a = Math.round(u * 2 - X0 - 1), b = y * 2 - Y0; let n = 0, R = 0, g = 0, U = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const sx = a + i, sy = b + j; if (sx < 0 || sy < 0 || sx >= A.w || sy >= A.h) continue; const c = A.ix[sy * A.w + sx]; if (c < 0) continue; const p = set.pal[c]; n++; R += p[0]; g += p[1]; U += p[2]; }
    if (n > 1) G[y * FM_W + x] = fmNear(set, R / n, g / n, U / n);
  } }
}
function cpBand(v) {
  const c = v.c, set = CP_BACK(), A = fmIx(v.art('close'), set).ix, J = Math.round(c.shake * Math.sin(c.T * 70) * 2.5); if (!J) TW_G.set(A); else for (let y = 0; y < FM_H; y++) for (let x = 0; x < FM_W; x++) TW_G[y * FM_W + x] = A[y * FM_W + fmC(x - J, 0, FM_W - 1)];
  cpEnd(v, 'r', c.p[1], c.p[3], J); cpEnd(v, 'l', c.p[0], c.p[2], J); return set;
}
/** The camera on its way between the whole picture (0) and the close one (1); `into` the close picture, which comes through at the end. */
function cpCam(v, k, p, into) {
  const set = CP_WIDE(), G = TW_G; if (p <= 0.001) { G.set(fmIx(v.art(k), set).ix); return null; }
  const A = fmIx(v.art(k + '_2x'), set), Z = v.at.close, w = 1212 + (Z.w - 1212) * p, st = w / FM_W, ox = Z.x * p, oy = 11 + (Z.y - 11) * p, pal = set.pal, n = st > 1.01 ? 2 : 1; let mask = null;
  if (into) { const o = fmC((p - 0.45) / 0.45), whole = fmC((p - 0.9) / 0.1), side = (t) => fmC(t / 0.22) * fmC((1 - t) / 0.22); if (o > 0) { mask = CP_FIX ||= new Uint8Array(FM_N); mask.fill(0); const z = Z.w / FM_W; for (let y = 0, i = 0; y < FM_H; y++) for (let x = 0; x < FM_W; x++, i++) { const bx = (ox + (x + 0.5) * st - Z.x) / z, by = (oy + (y + 0.5) * st - Z.y) / z; if (bx >= 0 && by >= 0 && bx < FM_W && by < FM_H && fmBay(x, y) < 64 * Math.max(whole, o * side(bx / FM_W) * side(by / FM_H))) { mask[i] = 1; TW_S[i] = into[(by | 0) * FM_W + (bx | 0)]; } } } }
  for (let y = 0, i = 0; y < FM_H; y++) for (let x = 0; x < FM_W; x++, i++) {
    if (n === 2) { const a = Math.min(1211, ox + (x + 0.25) * st) | 0, e = Math.min(1211, ox + (x + 0.75) * st) | 0, b = (Math.min(681, oy + (y + 0.25) * st) | 0) * 1212, d = (Math.min(681, oy + (y + 0.75) * st) | 0) * 1212, q = A.ix[b + a], r = A.ix[b + e], s = A.ix[d + a], t = A.ix[d + e]; if (q === r && q === s && q === t) { G[i] = q; continue; } const P = pal[q], Q = pal[r], S = pal[s], U = pal[t]; G[i] = fmNear(set, (P[0] + Q[0] + S[0] + U[0]) / 4, (P[1] + Q[1] + S[1] + U[1]) / 4, (P[2] + Q[2] + S[2] + U[2]) / 4); }
    else { const X = fmC(ox + (x + 0.5) * st - 0.5, 0, 1210.9), Y = fmC(oy + (y + 0.5) * st - 0.5, 0, 680.9), a = X | 0, b = Y | 0, fx = X - a, fy = Y - b, s = b * 1212 + a, q = A.ix[s], r = A.ix[s + 1], t = A.ix[s + 1212], u = A.ix[s + 1213]; if (q === r && q === t && q === u) { G[i] = q; continue; } const w3 = fx * fy, w1 = fx - w3, w2 = fy - w3, w0 = 1 - fx - w2, P = pal[q], Q = pal[r], S = pal[t], U = pal[u]; G[i] = fmNear(set, P[0] * w0 + Q[0] * w1 + S[0] * w2 + U[0] * w3, P[1] * w0 + Q[1] * w1 + S[1] * w2 + U[1] * w3, P[2] * w0 + Q[2] * w1 + S[2] * w2 + U[2] * w3); }
  }
  return mask;
}
/** The lace over the picture, its middle at (x, y) off the frame's; `z` its size, `a` its turn. On his face it is 1:1 and only whole rows of it move, so its net stands still. */
function cpLace(v, x, y, z, a) {
  const c = v.c, A = twCut(v.art('lace'), CP_WIDE()), G = TW_G, W = A.w, H = A.h, pull = fmC((Math.abs(x) + Math.abs(y)) / 150, 0, 1.4), off = (q) => Math.sin(q * 5 + c.T * 1.7) * 3 - x * 0.14 * q * pull;
  if (z === 1 && !a) { const X = Math.round(303 + x - W / 2), Y = Math.round(165 + y - H / 2); for (let j = 0; j < H; j++) { const q = j / H, d = Y + j; if (d < 0 || d >= FM_H) continue; const o = X + Math.round(off(q)), s = j * W; for (let i = Math.max(0, -o); i < W && o + i < FM_W; i++) { const k = A.ix[s + i]; if (k >= 0) G[d * FM_W + o + i] = k; } } return; }
  const cs = Math.cos(a) / z, sn = Math.sin(a) / z; for (let d = 0; d < FM_H; d++) { const V = d + 0.5 - 165 - y; for (let e = 0; e < FM_W; e++) { const u = e + 0.5 - 303 - x, Y = -u * sn + V * cs + H / 2; if (Y < 0 || Y >= H) continue; const X = u * cs + V * sn + W / 2 - off(Y / H); if (X < 0 || X >= W) continue; const k = A.ix[(Y | 0) * W + (X | 0)]; if (k >= 0) G[d * FM_W + e] = k; } }
}
function drawClasp(v) {
  bdInit(); if (!TW_G) { TW_G = new Uint8Array(FM_N); TW_S = new Uint8Array(FM_N); } for (const k of ['wide', 'open', 'slow', 'blur']) fmIx(v.art(k), CP_WIDE());   // the sets whole before anything is matched to them
  fmIx(v.art('close'), CP_BACK()); if (!CP_BACK().whole) { CP_BACK().whole = true; for (const k of ['l', 'r']) { const P = sfRGB(v.art(k)), S = CP_BACK(); for (let i = 0; i < P.w * P.h; i++) if (P.D[i * 4 + 3] > 127) { const c = P.D[i * 4] << 16 | P.D[i * 4 + 1] << 8 | P.D[i * 4 + 2]; if (!S.at.has(c)) { S.at.set(c, S.pal.length); S.pal.push([P.D[i * 4], P.D[i * 4 + 1], P.D[i * 4 + 2]]); S.p32.push(fm32(S.pal[S.pal.length - 1])); S.lut.fill(-1); } } } }
  const c = v.c, m = c.mode, t = c.t, X = TZ_ART.x, Y = TZ_ART.y, A = v.at, back = m === 'play' || m === 'pop'; let set = CP_WIDE(), mask = null, dark = v.fadeIn || 0;
  if (back) set = cpBand(v);
  else if (m === 'sit') { cpCam(v, 'wide', 0); dark = Math.max(dark, 1 - t / 0.5); }
  else if (m === 'in') { cpBand(v); const into = v.into ||= TW_G.slice(); mask = cpCam(v, 'wide', fmEase(fmC(t / 0.7)), into); }
  else if (m === 'out') cpCam(v, 'open', 1 - fmEase(fmC(t / 0.6)));
  else if (m === 'throw') { cpCam(v, 'open', 0); const p = fmC(t / 0.36); cpLace(v, -95 * (1 - p), 60 * (1 - p), 0.08 + p * p, 1.3 * (1 - p)); }
  else if (m === 'lace') { cpCam(v, 'blur', 0); cpLace(v, c.lx, c.ly, 1, 0); }
  else { cpCam(v, 'slow', 0); if (t < 1.6) cpLace(v, c.lx, c.ly, 1.08, c.la); }
  const P = set.p32, Q = CP_BACK().p32, f = fmC(dark) * 64, black = BD_16[C9.void]; BD_U.set(BD_FRAME);
  for (let y = 0, i = 0; y < FM_H; y++) { let o = (y + Y) * 640 + X; for (let x = 0; x < FM_W; x++, i++) BD_U[o++] = f > 0 && fmBay(x, y) < f ? black : mask && mask[i] ? Q[TW_S[i]] : P[TW_G[i]]; }
  setRes(640, 360); CLIP = null; const F = buf('claspui', 640, 360); F.I.fill(-1); bind(F);
  if (back) {   // her face, in the massage's box
    const S = CP_FACE(), I = fmIx(v.art(c.face), S), bx = X + A.face.x, by = Y + A.face.y, w = 190, h = 210, d = c.face === 'laugh' ? Math.round(Math.sin(c.T * 22) * 1.2) : c.face === 'ow' ? Math.round(Math.sin(c.T * 50) * 2.5 * c.shake) : 0, g = m === 'play' ? fmC(t / 0.25) * 64 : 64;
    if (g >= 64) { frameI(bx - 5, by - 5, w + 10, h + 10, C9.void); frameI(bx - 4, by - 4, w + 8, h + 8, C9.void); for (let k = 1; k < 4; k++) frameI(bx - k, by - k, w + 2 * k, h + 2 * k, C9.rose); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (fmBay(x, y) < g) BD_U[(y + by) * 640 + x + bx] = S.p32[I.ix[(y + 3 - d) * I.w + x + 3]];
  }
  if (c.lt > 0 && c.line && !['in', 'pop', 'throw', 'lace'].includes(m)) { const s = back ? A.say : A.sayWide, j = c.shake > 0.4 && back ? Math.round(Math.sin(c.T * 60) * 1.5) : 0; fmBubble(c.line, X + s[0] + j, Y + s[1] - (c.ls < 0.06 ? 2 : 0), back ? 204 : 190, back, v.typed ?? 999); }
  if (v.hint) {   // a ghost of the move: push it in, then lift
    const p = (c.T * 0.55) % 1, x = X + Math.round(v.band.l.free + c.p[0] - 13 + fmEase(fmC(p / 0.4)) * 26), y = Y + Math.round(v.band.y - fmEase(fmC((p - 0.46) / 0.3)) * 31); if (p > 0.06 && p < 0.92) { fmRing(x, y, 8.5, 4, C9.void); fmRing(x, y, 8.5, 2, C9.gold); }
  }
  if (v.gold) { const g = m === 'lace' ? A.goldLace : A.gold; fmGold(v.gold, X + g[0], Y + g[1]); }
  if (m === 'play' || m === 'lace') { const x = X + Math.round(c.x), y = Y + Math.round(c.y), R = v.ring - (c.down ? 1.5 : 0); fmRing(x, y, R, 4, C9.void); fmRing(x, y, R, 2, C9.moon); }
  for (let i = 0; i < 640 * 360; i++) if (F.I[i] >= 0) BD_U[i] = BD_16[F.I[i]];
  BD_CV.getContext('2d').putImageData(BD_ID, 0, 0); return BD_CV;
}
