// The tights (#635): the hem that travels from her hips to her toes, the cloth stretched from each foot to his fist, the crumpled cloth in his face, his stars, her free toes. Lengths marked P are the page's (twice the grid's): the hem
// and the fist are worked out in them, per grid pixel.
const TI_TOES = [[[117.5, 105], [113.5, 93.5], [114.5, 85], [122, 79], [131.5, 82], [143.5, 88.5], [153.5, 97.5], [161, 107]], [[81, 159], [76, 150], [78.5, 138.5], [86, 126], [94, 121], [103.5, 115], [111, 121], [117, 134]]];   // the outline of each foot's toes
const TI_LEN = Math.hypot(560, 395), TI_U = [-560 / TI_LEN, -395 / TI_LEN], TI_BAND = [[24, 15, [16, 10, 12], 0.5], [6, 6.5, [23, 16, 15], 1], [30, 1.5, [150, 120, 110], 0.35], [46, 1.25, [16, 10, 12], 0.6], [60, 1.05, [16, 10, 12], 0.45]];   // P from the hem: the roll's shade, its edge, the light on it, two folds
let TI_ON = null, TI_MASK = null, TI_SX = 0, TI_SY = 0, TI_FIST = null, TI_SHADE = new Map();
const tiMix = (p, c, a) => [p[0] + (c[0] - p[0]) * a, p[1] + (c[1] - p[1]) * a, p[2] + (c[2] - p[2]) * a];
/** The tights past the hem, `p` of the way down. */
function tiPeel(v, set, p, sx, sy) {
  const on = fmIx(v.art('on'), set).ix, off = fmIx(v.art('off'), set).ix; TI_SX = sx; TI_SY = sy; if (!TI_ON) { const M = sfRGB(v.art('mask')).D, L = []; for (let i = 0; i < FM_N; i++) if (M[i * 4] > 127 || on[i] !== off[i]) L.push(i * 2 + (M[i * 4] > 127 ? 1 : 0)); TI_ON = Int32Array.from(L); const at = (i) => M[i * 4] >> 7; TI_MASK = Uint8Array.from({ length: FM_N }, (_, i) => at(i)); }
  const L = -90 + (TI_LEN + 160) * p, [ux, uy] = TI_U, G = TW_G;
  for (const q of TI_ON) {
    const i = q >> 1, x = i % FM_W, y = (i / FM_W) | 0, X = x + sx, Y = y + sy; if (X < 0 || Y < 0 || X >= FM_W || Y >= FM_H) continue; const dx = x * 2 + 1 - 765, dy = y * 2 + 1 - 600, b = dy * ux - dx * uy, e = dx * ux + dy * uy - L - Math.sin(b * 0.045 + p * 9) * 5 + Math.cos(b * 0.012) * 16;
    if (e < 0) continue; let c = on[i]; if (q & 1 && p > 0.002 && e < 62) { let s = 0; TI_BAND.forEach((B, k) => { if (Math.abs(e - B[0]) <= B[1]) s |= 1 << k; }); if (s) { const key = c << 5 | s; let r = TI_SHADE.get(key); if (r === undefined) { let P = set.pal[c]; TI_BAND.forEach((B, k) => { if (s >> k & 1) P = tiMix(P, B[2], B[3]); }); r = fmNear(set, ...P); TI_SHADE.set(key, r); } c = r; } } G[Y * FM_W + X] = c;
  }
}
/** A triangle of the stretched cloth, its end faded into the tights on her toes, never into the room behind them or her skin past the hem: corners [x, y, u, v] (u along it, v across it, 0..1), `n` how many threads fall on one pixel. */
function tiTri(set, C, a, b, c, n) {
  const D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(D) < 1e-6) return; const G = TW_G, e = -0.002, x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(FM_W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y1 = Math.min(FM_H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5 - a[0], Y = y + 0.5 - a[1], w1 = (X * (c[1] - a[1]) - Y * (c[0] - a[0])) / D, w2 = (Y * (b[0] - a[0]) - X * (b[1] - a[1])) / D, w0 = 1 - w1 - w2; if (w0 < e || w1 < e || w2 < e) continue;
    const u = Math.min(C.w - 1, Math.max(0, (a[2] * w0 + b[2] * w1 + c[2] * w2) * C.w) | 0), t = (a[3] * w0 + b[3] * w1 + c[3] * w2) * C.h; let R = 0, g = 0, B = 0, A = 0; for (let k = 0; k < n; k++) { const s = (fmC(t + k - (n - 1) / 2, 0, C.h - 1) * 1 | 0) * C.w + u, al = C.D[s * 4 + 3]; R += C.D[s * 4] * al; g += C.D[s * 4 + 1] * al; B += C.D[s * 4 + 2] * al; A += al; }
    if (!A) continue; const al = A / n / 255, U = a[2] * w0 + b[2] * w1 + c[2] * w2, under = set.pal[G[y * FM_W + x]], on = under[0] + under[1] + under[2] < 270 && TI_MASK[fmC(y - TI_SY, 0, FM_H - 1) * FM_W + fmC(x - TI_SX, 0, FM_W - 1)]; if (fmBay(x, y) < 64 * (on ? al : U > 0.02 ? 1 : 0)) G[y * FM_W + x] = fmNear(set, R / A, g / A, B / A);
  }
}
/** The cloth between her toes and his hand: it hugs the toes of each foot, then draws in towards his fist; the harder he pulls, the straighter its sides. */
function tiCloth(v, set, sx, sy) {
  const h = v.h, d = h.d, T = v.tights.at.toe, C = sfRGB(v.art('cloth')), dark = fmNear(set, 13, 9, 9), f = fmC(d.d / Math.max(1, Math.hypot(h.x - T[0], h.y - T[1]))), hx = T[0] + (h.x - T[0]) * f, hy = T[1] + (h.y - T[1]) * f, k = fmC(d.d / 215), shake = d.d > v.tights.hard ? Math.sin(h.T * 60) * 1.1 : 0, G = TW_G;
  TI_TOES.forEach((F, ti) => {
    const Q = F.map((q) => [q[0] + sx, q[1] + sy]), mx = Q.reduce((a, q) => a + q[0], 0) / Q.length, my = Q.reduce((a, q) => a + q[1], 0) / Q.length, dx = hx - mx, dy = hy - my, n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
    const O = Q.map((q) => [q, (q[0] - mx) * nx + (q[1] - my) * ny]).sort((a, b) => a[1] - b[1]), a = O[0][0], b = O[O.length - 1][0], e = (13 - 4 * k) / 2, off = ti ? -2.5 : 2.5, A2 = [hx + nx * (off - e), hy + ny * (off - e)], B2 = [hx + nx * (off + e), hy + ny * (off + e)], sag = 0.34 - 0.22 * k;
    const side = (p, q, g) => (u) => { const w = Math.sin(Math.PI * u ** 0.62) * sag * Math.min(30, n * 0.3) + Math.sin(u * 9 + h.T * 45) * shake * u * (1 - u) * 2; return [p[0] + (q[0] - p[0]) * u - nx * g * w, p[1] + (q[1] - p[1]) * u - ny * g * w]; }, L = side(a, A2, -1), R = side(b, B2, 1), N = Math.max(12, Math.min(48, Math.round(n / 4)));
    for (let i = 0; i < N; i++) { const u = i / N, w = (i + 1) / N, l = L(u), r = R(u), l1 = L(w), r1 = R(w), m = Math.max(1, Math.min(9, Math.round(C.h / Math.max(4, Math.hypot(r[0] - l[0], r[1] - l[1])) * 0.8))), p = [...l, u, 0], q = [...r, u, 1], p1 = [...l1, w, 0], q1 = [...r1, w, 1]; tiTri(set, C, p, q, p1, m); tiTri(set, C, q, q1, p1, m); }
    for (const [F2, g] of [[L, 1], [R, -1]]) { const S = Math.ceil(n * 1.2); for (let i = 0; i <= S; i++) { const u = i / S, w = fmC(u * 5.7) * 1.8 + 0.2; if (w < 0.7) continue; const q = F2(u), put = (x, y) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < FM_W && y < FM_H) G[y * FM_W + x] = dark; }; put(q[0], q[1]); if (w > 1.4) put(q[0] + nx * g, q[1] + ny * g); } }
  });
  tiFist(set, hx, hy, Math.atan2(hy - T[1], hx - T[0]), fmC(d.d / 35));
}
/** What bunches past his fist: folds that fan out (P, its own axis along the pull). */
function tiFist(set, cx, cy, an, c) {
  if (c <= 0.05) return; if (!TI_FIST) {
    const bez = (P, a, b, d, e) => { for (let i = 1; i <= 10; i++) { const t = i / 10, u = 1 - t; P.push([0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * d[k] + t * t * t * e[k])); } }, E = [[-10, -17]];
    for (const [b, d, e] of [[[6, -14], [16, -30], [34, -31]], [[44, -22], [38, -14], [46, -7]], [[54, 2], [42, 8], [45, 17]], [[40, 32], [24, 22], [14, 20]], [[6, 16], [0, 18], [-10, 17]]]) bez(E, E[E.length - 1], b, d, e);
    const q = (a, b, e) => Array.from({ length: 9 }, (_, i) => { const t = i / 8, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * e[0], u * u * a[1] + 2 * u * t * b[1] + t * t * e[1]]; }), F = [[-9, 30, -19], [-3, 38, -6], [3, 37, 7], [9, 28, 16]]; TI_FIST = { E: [...E, E[0]], dark: F.map(([y, x, e]) => q([-6, y * 0.6], [12, y * 0.7], [x, e])), light: F.map(([y, x, e]) => q([2, y * 0.6 + 2.5], [14, y * 0.7 + 2.5], [x - 4, e + 3])) };
  }
  const near = (P, x, y) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], t = fmC(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)); m = Math.min(m, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)); } return m; }, S = 2 / c, cs = Math.cos(an) * S, sn = Math.sin(an) * S, B = TI_FIST, line = fmNear(set, 13, 9, 9);
  for (let j = -29; j <= 29; j++) for (let i = -29; i <= 29; i++) {
    const X = Math.round(cx) + i, Y = Math.round(cy) + j; if (X < 0 || Y < 0 || X >= FM_W || Y >= FM_H) continue; const x = i * cs + j * sn, y = -i * sn + j * cs; let on = false; for (let k = 1; k < B.E.length; k++) { const a = B.E[k - 1], b = B.E[k]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) on = !on; }
    const edge = near(B.E, x, y); if (!on && edge > 1) continue; const g = fmC((y + 28) / 56), b = g < 0.45 ? tiMix([92, 71, 63], [58, 44, 40], g / 0.45) : tiMix([58, 44, 40], [28, 20, 19], (g - 0.45) / 0.55);
    TW_G[Y * FM_W + X] = edge < 1.7 || B.dark.some((P) => near(P, x, y) < 1) ? line : fmNear(set, ...(B.light.some((P) => near(P, x, y) < 1) ? tiMix(b, [140, 112, 100], 0.55) : b));
  }
}
/** What lands on his face: a ball of cloth, nothing you can name. Its middle, its width, its turn, how long it has run. */
function tiBall(v, set, x, y, w, an, sy) {
  const A = twCut(v.art('ball'), set), pal = set.pal, z = A.w / w, cs = Math.cos(an) * z, sn = Math.sin(an) * z, G = TW_G;
  for (let j = 0; j < FM_H; j++) for (let i = 0; i < FM_W; i++) {
    const dx = i + 0.5 - x, dy = j + 0.5 - y, X = dx * cs + dy * sn + A.w / 2, Y = (-dx * sn + dy * cs) / sy + A.h / 2; if (X < 0 || Y < 0 || X >= A.w - 1 || Y >= A.h - 1) continue; const a = X | 0, b = Y | 0, k = A.ix[b * A.w + a]; if (k < 0) continue;
    if (z > 0.95) { G[j * FM_W + i] = k; continue; } const fx = X - a, fy = Y - b, q = (u, t) => pal[Math.max(0, A.ix[(b + t) * A.w + a + u] < 0 ? k : A.ix[(b + t) * A.w + a + u])], P = tiMix(q(0, 0), q(1, 0), fx), Q = tiMix(q(0, 1), q(1, 1), fx); G[j * FM_W + i] = fmNear(set, ...tiMix(P, Q, fy));
  }
}
function tiStar(x, y, r, a, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const R = Math.hypot(i, j), S = Math.PI / 5; let t = (Math.atan2(j, i) + a) % (2 * S); if (t < 0) t += 2 * S; t = Math.abs(t - S); const p = r * 0.42, k = (r * p * Math.sin(S)) / (r * Math.sin(S - (S - t)) + p * Math.sin(S - t)); if (R <= k) fmDot(x + i, y + j, c); } }
HN.tights = {
  draw(v) {
    const h = v.h, d = h.d, m = h.mode, set = HN_SET('tights'), off = fmIx(v.art('off'), set); for (const k of ['on', 'f_on', 'f_laugh', 'f_free', 'toes']) fmIx(v.art(k), set); let dark = 0; const G = TW_G;
    const patch = (k, X, Y, w, x0 = 0) => { const P = fmIx(v.art(k), set); for (let y = 0; y < P.h; y++) for (let x = 0; x < w; x++) { const a = X + x, b = Y + y; if (a >= 0 && b >= 0 && a < FM_W && b < FM_H) G[b * FM_W + a] = P.ix[y * P.w + x0 + x]; } };
    if (m === 'floor' || m === 'end') {
      const k = m === 'end' ? 1 : fmEase(fmC((h.t - 0.9) / 0.7)), dy = Math.round((1 - k) * 280); G.set(off.ix); if (d.free >= 0) { patch('f_free', 367, 46, 76); if (d.toes) patch('toes', 57, 64, 123, (d.toes - 1) * 123); }
      if (dy) { G.copyWithin(0, dy * FM_W); G.fill(fmNear(set, 8, 5, 12), (FM_H - dy) * FM_W); } dark = m === 'end' ? 0 : 1.15 - (h.t - 0.55) / 0.7; return { set, dark };
    }
    const sx = -Math.round(3 * d.sl), sy = Math.round(2 * d.sl); if (!sx && !sy) G.set(off.ix); else for (let y = 0; y < FM_H; y++) for (let x = 0, s = fmC(y - sy, 0, FM_H - 1) * FM_W; x < FM_W; x++) G[y * FM_W + x] = off.ix[s + fmC(x - sx, 0, FM_W - 1)];
    if (m !== 'fly') { patch('f_' + (h.face || 'on'), 367 + sx, 46 + sy, 76); tiPeel(v, set, d.p, sx, sy); if (d.d > 7) tiCloth(v, set, sx, sy); }
    else { const p = fmC(h.t / 0.3), q = p * p; tiBall(v, set, h.x + (303 - h.x) * q, h.y + (165 - h.y) * q, 75 + 1075 * q, -1.2 + 1.35 * p, 1); dark = (p - 0.7) * 4; }
    if (d.hit > 0) { const p = 1 - d.hit, q = fmC(p / 0.12), s = Math.sin(fmC((p - 0.12) / 0.2) * Math.PI) * 0.12, n = fmC((p - 0.36) / 0.64); tiBall(v, set, d.hx + (313 - d.hx) * q, d.hy + (160 - d.hy) * q + n * n * 575 + fmC((p - 0.12) / 0.24) * 11, 85 + 580 * q, 1.4 - 1.34 * q + n * 0.12, 1 - s + n * 0.25); }
    if (m === 'in') dark = 1 - h.t / 0.5; return { set, dark };
  },
  say(v) { const m = v.h.mode; return m === 'floor' || m === 'end' ? [215, 20] : [514, 215, 170]; },
  over(v, X, Y) {
    const h = v.h, d = h.d, m = h.mode; if (m === 'floor' && h.t < 1.5) { const r = Math.round(8 * (1 - fmC((h.t - 1) / 0.5))); if (r > 1) for (let i = 0; i < 5; i++) { const q = h.T * 3 + i * 1.256; tiStar(X + 303 + Math.round(Math.cos(q) * 65), Y + 165 + Math.round(Math.sin(q) * 18), r, q, C9.gold); } }
    if (m !== 'pull') return; const [x, y] = v.tights.at.ring; if (!d.grab && d.hit <= 0.1 && Math.sin(h.T * 5) > -0.2) { fmRing(X + x, Y + y, 37, 4, C9.void); fmRing(X + x, Y + y, 37, 2, C9.gold); }
    const s = d.grab && d.d > v.tights.hard ? Math.round(Math.sin(h.T * 60) * 1.5) : 0, a = X + Math.round(h.x) + s, b = Y + Math.round(h.y), R = v.ring - (h.down ? 1.5 : 0); fmRing(a, b, R, 4, C9.void); fmRing(a, b, R, 2, C9.moon);
  },
};
