// ===========================================================================
// The den (claude/loot-night-intro.md §3b, #617): his room from the doorway, the PC glowing like a promised land. Everything that shines is drawn here, over a plate with no light in it: two fans of beams turning
// against each other, the screen's glow, a halo over the chair, dust, sparkles climbing with the harp, one feather that lands on the seat and blows away. The numbers are the approved mock's
// (tools/art/den_src/den_light_reference.py). Fixed 64 colours, a 4 x 4 ordered dither; the light steps at 15 frames a second, what flies at the screen's own.
//   v = { t (s), img (606 x 330), mask (tools/art/den_pass.py), pal, dust, sparks, fade (0..1 to black) }
// ===========================================================================
const DN_W = 606, DN_H = 330, DN_N = DN_W * DN_H, DN_CX = 1287 * 606 / 2576, DN_CY = 530 * 606 / 2576;
const DN_DROP = 4, DN_LAND = 11.4, DN_BLOW = 11.75, DN_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 13);
const dnSm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** 0..1, how holy it is at t. */
const dnLight = (t) => dnSm(0.7, 2.6, t) * (1 - dnSm(9, 13, t));
let DN = null, DN_CV = null;
function dnInit(v) {
  const C = sfRGB(v.img).D, M = sfRGB(v.mask).D, f = () => new Float32Array(DN_N), q = { img: v.img, clean: new Float32Array(DN_N * 3), dark: new Float32Array(DN_N * 3), base: new Float32Array(DN_N * 3), beam: f(), fall: f(), halo: f(), c7: f(), s7: f(), c11: f(), s11: f(), cs: f(), ss: f(), m: new Uint8Array(DN_N), ix: new Uint8Array(DN_N), out: new Uint8Array(DN_N), ov: new Float32Array(DN_N * 3), st: new Int32Array(DN_N), n: 0, step: -1, still: false, rest: null };
  for (let i = 0; i < DN_N; i++) {
    const x = i % DN_W, y = (i / DN_W) | 0, dx = x - DN_CX, dy = y - DN_CY, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx), d = Math.hypot(Math.max(Math.abs(dx) - 61, 0), Math.max(Math.abs(dy) - 33, 0)), g = Math.exp(-r / 130), m = q.m[i] = Math.round(M[i * 4] / 32);
    q.fall[i] = Math.exp(-d / 95) * (1 - Math.exp(-d / 5)); q.halo[i] = (m & 2 ? 0.22 : m & 1 ? 0 : 1) * Math.exp(-d / 26);
    q.c7[i] = Math.cos(th * 7); q.s7[i] = Math.sin(th * 7); q.c11[i] = Math.cos(th * 11); q.s11[i] = Math.sin(th * 11); q.ss[i] = Math.sin(r * 0.09 + th * 2); q.cs[i] = Math.cos(r * 0.09 + th * 2);
    for (let k = 0; k < 3; k++) { const c = C[i * 4 + k]; q.clean[i * 3 + k] = c; q.dark[i * 3 + k] = m & 4 ? [170, 190, 205][k] : c * ([0.44, 0.52, 0.72][k] + g * [0.28, 0.30, 0.30][k]); }
  }
  q.pal = v.pal.map((h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16))); q.lut = new Uint8Array(32768);
  for (let i = 0; i < 32768; i++) { const r = (i >> 10) * 8 + 4, g = ((i >> 5) & 31) * 8 + 4, b = (i & 31) * 8 + 4; let best = 1e9; q.pal.forEach((p, k) => { const e = (r - p[0]) ** 2 + (g - p[1]) ** 2 + (b - p[2]) ** 2; if (e < best) { best = e; q.lut[i] = k; } }); }
  return q;
}
const dn5 = (v) => (v <= 0 ? 0 : v >= 255 ? 31 : v >> 3);
/** The room and its light at t, in 15ths of a second. */
function dnRoom(q, t) {
  const L = dnLight(t), K = 1 - L, br = 1 + 0.07 * Math.sin(t * 2.1) + 0.03 * Math.sin(t * 5.3), a = t * 0.42, b = 1.3 - t * 0.31, c = t * 3.2, ca = Math.cos(a) / 2, sa = Math.sin(a) / 2, cb = Math.cos(b) / 2, sb = Math.sin(b) / 2, cc = Math.cos(c) * 0.15, sc = Math.sin(c) * 0.15;
  const lift = 1 + 0.05 * Math.sin(t * 2.1) * L, h1 = 0.55 * L * br + 0.10 * K, B = q.base, E = q.clean, D = q.dark, e1 = L * 1.04;
  for (let i = 0, j = 0; i < DN_N; i++, j += 3) {
    const m = q.m[i]; let w = 0;
    if (L > 0 && !(m & 1)) { const f1 = q.c7[i] * ca - q.s7[i] * sa + 0.5, f2 = q.c11[i] * cb - q.s11[i] * sb + 0.5, s2 = f2 * f2; w = (f1 * f1 * f1 * 0.85 + s2 * s2 * f2 * 0.6) * (0.85 + q.ss[i] * cc - q.cs[i] * sc) * q.fall[i] * br * L; }
    q.beam[i] = w; const g = q.halo[i] * h1; let R = (D[j] * K + E[j] * e1 + w * 165 + g * 215) * lift, G = (D[j + 1] * K + E[j + 1] * e1 + w * 135 + g * 185) * lift, U = (D[j + 2] * K + E[j + 2] * e1 + w * 70 + g * 120) * lift;
    if (m & 4) { R = R * K + 255 * L; G = G * K + 253 * L; U = U * K + 250 * L; }
    B[j] = R; B[j + 1] = G; B[j + 2] = U;
  }
  const h = dnSm(3.6, 4.6, t) * (1 - dnSm(8.6, 10.2, t));   // the halo over the chair
  if (h > 0) { const ey = 102 + Math.round(Math.sin(t * 2)); for (let y = ey - 16; y <= ey + 16; y++) for (let x = 216; x <= 336; x++) { const e = Math.hypot((x - 276) / 20, (y - ey) / 5.5), r = Math.max(0, Math.min(1, 1.35 - Math.abs(e - 1) / 0.16)) * h, s = Math.exp(-(((e - 1) / 0.5) ** 2)) * (1 - r) * h * 0.4, j = (y * DN_W + x) * 3; B[j] = B[j] * (1 - r) + 240 * r - 20 * s; B[j + 1] = B[j + 1] * (1 - r) + 150 * r - 70 * s; B[j + 2] = B[j + 2] * (1 - r) + 20 * r - 190 * s; } }
}
/** A colour over the picture, never over the door or his hand; the chair may have it. */
function dnPut(q, x, y, c, f) {
  if (x < 0 || y < 0 || x >= DN_W || y >= DN_H || f <= 0) return; const i = y * DN_W + x; if ((q.m[i] & 3) === 1) return; const j = i * 3, O = q.ov;
  if (q.st[i] !== q.n) { q.st[i] = q.n; q.list.push(i); O[j] = q.base[j]; O[j + 1] = q.base[j + 1]; O[j + 2] = q.base[j + 2]; }
  O[j] = O[j] * (1 - f) + c[0] * f; O[j + 1] = O[j + 1] * (1 - f) + c[1] * f; O[j + 2] = O[j + 2] * (1 - f) + c[2] * f;
}
/** The feather `u` of the way down (0..1): its pixels [x, y, colour], drawn four times as big and boxed down, so it turns smoothly on the grid. */
function dnFeather(u) {
  const S = 4, N = 40 * S, yf = 20 + u * 217, amp = Math.sin(u * 15) * 26 * (1 - u), ang = Math.cos(u * 15) * 0.55 * (1 - u), ca = Math.cos(ang), sa = Math.sin(ang), X = Math.round(304 + 22 * u * u + amp) - 20, Y = Math.round(yf) - 20;
  const M = new Uint8Array(N * N), Q = new Uint8Array(N * N), quill = (v) => -2.6 * (1 - v * v), R = (x, y) => [Math.trunc((20 + x * ca - y * sa) * S), Math.trunc((20 + x * sa + y * ca) * S)], lin = (a, b, n) => Array.from({ length: n }, (_, k) => a + (b - a) * k / (n - 1));
  const vane = (v, s) => { const w = Math.max(0, 1 - Math.abs(v) ** 3) * (0.55 + 0.45 * (v + 1) / 2); return R(v * 11, quill(v) + s * w); };
  const poly = (P, A, val) => { let y0 = N, y1 = 0; for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let y = Math.max(0, y0); y <= Math.min(N - 1, y1); y++) { const xs = []; P.forEach((p, k) => { const o = P[(k + 1) % P.length]; if ((p[1] <= y) !== (o[1] <= y)) xs.push(p[0] + (y - p[1]) * (o[0] - p[0]) / (o[1] - p[1])); }); xs.sort((g, h) => g - h); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.floor(xs[k]); x <= Math.ceil(xs[k + 1]); x++) if (x >= 0 && x < N) A[y * N + x] = val; } };
  const line = (P, A, val) => { for (let k = 0; k + 1 < P.length; k++) { const [ax, ay] = P[k], [bx, by] = P[k + 1], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1; for (let y = Math.min(ay, by) - 2; y <= Math.max(ay, by) + 2; y++) for (let x = Math.min(ax, bx) - 2; x <= Math.max(ax, bx) + 2; x++) { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)); if (x >= 0 && y >= 0 && x < N && y < N && (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 <= 5) A[y * N + x] = val; } } };
  const up = lin(-0.8, 1, 16).map((v) => vane(v, -3.4)), lo = lin(1, -0.8, 16).map((v) => vane(v, 2.6));
  poly([...up, ...lo], M, 1); poly([...lin(-0.8, 1, 16).map((v) => R(v * 11, quill(v))), ...lo], Q, 1);
  for (const [v, s] of [[-0.25, 1], [0.35, -1], [0.1, 1]]) line([R(v * 11 + 1.6, quill(v) + s * 4), R(v * 11, quill(v) + s)], M, 0);
  line(lin(-1.35, 0.9, 14).map((v) => R(v * 11, quill(v))), Q, 2); line(lin(-1.35, -0.7, 6).map((v) => R(v * 11, quill(v))), M, 1);
  const out = [], col = [[255, 250, 240], [200, 205, 205], [170, 150, 120]];
  for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) { let n = 0; const c = [0, 0, 0]; for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) { const k = (j * S + b) * N + i * S + a; n += M[k]; for (let e = 0; e < 3; e++) c[e] += col[Q[k]][e] / 16; } if (n * 255 / 16 > 95) out.push([X + i, Y + j, c]); }
  return out;
}
/** What flies: the dust, the sparkles, the feather. */
function dnFly(q, v) {
  const t = v.t, L = dnLight(t), gold = [250, 225, 170], star = [255, 240, 200], dim = (c, k) => c.map((e) => e * k);
  for (const [mx, my, mv, mp, mf, two] of v.dust) {
    const y = (((my - mv * t) % DN_H) + DN_H) % DN_H, x = mx + Math.sin(t * mf + mp) * 7, X = Math.trunc(x), Y = Math.trunc(y);
    const w = Math.min(1, 1.2 * (Math.exp(-Math.hypot(x - DN_CX, y - DN_CY) / 150) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2 * mf + mp * 3))) * (0.25 + 0.75 * L) + q.beam[Y * DN_W + X] * 0.8)); dnPut(q, X, Y, gold, w); if (two && !(q.m[Y * DN_W + X + 1] & 1)) dnPut(q, X + 1, Y, gold, w * 0.6);
  }
  for (const [s0, x, y, l, n] of v.sparks) {
    const u = (t - s0) / l; if (u <= 0 || u >= 1) continue; const k = Math.sin(u * Math.PI), m = Math.max(1, Math.round(n * k)), a = Math.min(1, k * 1.15) * (s0 > 2.5 ? L : 1), X = Math.round(x), Y = Math.round(y - u * 5);
    for (let e = -m; e <= m; e++) { const f = a * (1 - Math.abs(e) / (m + 1)); dnPut(q, X + e, Y, star, f); dnPut(q, X, Y + e, star, f); }
  }
  if (t < DN_DROP) return;
  if (t < DN_LAND) { const br = Math.max(0.8, 0.55 + 0.45 * L); for (const [x, y, c] of dnFeather((t - DN_DROP) / (DN_LAND - DN_DROP))) dnPut(q, x, y, dim(c, br), 1); return; }
  if (!q.rest) {   // it lies there; then its own pixels blow away, from its left end on
    const P = dnFeather(1), lo = Math.min(...P.map((p) => p[0])), hi = Math.max(...P.map((p) => p[0])); let s = 11; const r = (a, b) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; }; for (let k = 0; k < 9; k++) r(0, 1);
    q.rest = P.map(([x, y, c]) => ({ x, y, c: dim(c, 0.8), at: DN_BLOW + 0.75 * (x - lo) / (hi - lo) + r(0, 0.35), vx: r(38, 74), vy: r(6, 24), ph: r(0, 6.28), life: r(1.5, 2.9), seed: r(0, 1) < 0.16 }));
  }
  for (const p of q.rest) {
    const a = t - p.at; if (a <= 0) { dnPut(q, p.x, p.y, p.c, 1); continue; } if (a > p.life) continue;
    const e = a * a / (a + 0.55), X = Math.round(p.x + p.vx * e + 3 * Math.sin(a * 2.3 + p.ph) * Math.min(a, 1)), Y = Math.round(p.y - p.vy * e + 2.6 * Math.sin(a * 3.1 + p.ph) * Math.min(a, 1)), f = 1 - Math.max(0, (a - p.life * 0.45) / (p.life * 0.55)) ** 1.5;
    for (const [i, j, w] of p.seed && a > 0.12 ? [[0, 0, 0.75], [0, 1, 0.5], [-1, -1, 0.8], [1, -1, 0.8], [0, -2, 0.7]] : [[0, 0, 1]]) dnPut(q, X + i, Y + j, p.c, w * f);   // a seed has its tuft
  }
}
function drawDen(v) {
  if (!v.img || !v.mask) return null;
  if (!DN || DN.img !== v.img) DN = dnInit(v);
  const q = DN, up = dnSm(0.15, 0.75, v.t), step = Math.floor(v.t * 15), idle = dnLight(step / 15) <= 0 && up >= 1;   // once the light is gone the room stands still
  if (step !== q.step || up < 1) {
    if (!(idle && q.still && step > q.step)) { dnRoom(q, step / 15); const B = q.base; for (let i = 0, j = 0; i < DN_N; i++, j += 3) { const d = DN_BAYER[((i / DN_W | 0) & 3) * 4 + ((i % DN_W) & 3)]; q.ix[i] = q.lut[dn5(B[j] * up + d) << 10 | dn5(B[j + 1] * up + d) << 5 | dn5(B[j + 2] * up + d)]; } }
    q.still = idle; q.step = step;
  }
  q.n++; q.list = []; q.out.set(q.ix); dnFly(q, v);
  for (const i of q.list) { const j = i * 3, O = q.ov, d = DN_BAYER[((i / DN_W | 0) & 3) * 4 + ((i % DN_W) & 3)]; q.out[i] = q.lut[dn5(O[j] * up + d) << 10 | dn5(O[j + 1] * up + d) << 5 | dn5(O[j + 2] * up + d)]; }
  if (!DN_CV) {   // the zip's frame round it, once
    DN_CV = document.createElement('canvas'); DN_CV.width = 640; DN_CV.height = 360; setRes(640, 360); CLIP = null; const F = buf('den', 640, 360); F.I.fill(0); bind(F); sfBackdrop(); sfFrame(TZ_WIN.x, TZ_WIN.y, TZ_WIN.w, TZ_WIN.h, C9.plum); sfCrest(TZ_WIN);
    q.frame = new Uint8ClampedArray(640 * 360 * 4); for (let i = 0; i < 640 * 360; i++) q.frame.set([...PC98_RGB[F.I[i] < 0 ? 0 : F.I[i]], 255], i * 4); q.id = DN_CV.getContext('2d').createImageData(640, 360);
  }
  const S = q.id.data, k = (v.fade || 0) * 64, z = PC98_RGB[C9.void]; S.set(q.frame);
  for (let i = 0; i < DN_N; i++) { const p = ((((i / DN_W) | 0) + TZ_ART.y) * 640 + (i % DN_W) + TZ_ART.x) * 4, c = q.pal[q.out[i]]; S[p] = c[0]; S[p + 1] = c[1]; S[p + 2] = c[2]; }
  if (k) for (let i = 0; i < 640 * 360; i++) if (SF_BAYER[(((i / 640) | 0) & 7) * 8 + ((i % 640) & 7)] < k) { S[i * 4] = z[0]; S[i * 4 + 1] = z[1]; S[i * 4 + 2] = z[2]; }
  DN_CV.getContext('2d').putImageData(q.id, 0, 0); return DN_CV;
}
