// ===========================================================================
// The foot massage (claude/loot-night-massage.md, #621) and the wine (#622), in the zip's frame, 1:1 on the grid: the picture of all of her, the way in, and the close picture of her feet with her
// face in a box. Three sets of 48 colours a scene (her feet, her face, the big pictures: tools/art/massage_pass.py), so a cut never flickers; the skin's dent, a freed spot's blush and the glow are
// worked out in full colour and put back into her feet's own 48. Timing and shapes are the approved prototype's.
//   v = { r (the rules' state, systems/massage.ts), art: (key) => image, def (data/massage.ts), gold: her answer's words, boys: [who, what], opt: { words, x, y, w, h, on } | null, fade }
// ===========================================================================
const FM_W = 606, FM_H = 330, FM_PW = 668, FM_N = FM_W * FM_H, FM_FACE = { x: 394, y: 12, w: 195, h: 225 }, FM_R = 44;
const fmEase = (t) => t * t * (3 - 2 * t), fmC = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const FM_SETS = {}, FM_IX = new Map();
let FM_U = null, FM_16 = null;   // the picture and her 16 colours as whole pixels
const fm32 = (c) => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
let FM_CV = null, FM_FRAME = null, FM_ID = null, FM_G = null;
/** A set of pictures' own colours, and the nearest of them to any colour (6 bits a channel, worked out when first asked). */
function fmSet(key) { return (FM_SETS[key] ||= { key, pal: [], p32: [], at: new Map(), lut: new Int16Array(1 << 18).fill(-1), glow: new Map() }); }
/** The picture as numbers in its set. */
function fmIx(img, set) {
  let a = FM_IX.get(img); if (a) return a;
  const P = sfRGB(img), n = P.w * P.h, ix = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const p = i * 4, c = P.D[p] << 16 | P.D[p + 1] << 8 | P.D[p + 2]; let k = set.at.get(c); if (k === undefined) { k = set.pal.length; set.at.set(c, k); set.pal.push([P.D[p], P.D[p + 1], P.D[p + 2]]); set.p32.push(fm32(set.pal[k])); set.lut.fill(-1); set.glow.clear(); } ix[i] = k; }
  a = { w: P.w, h: P.h, ix }; FM_IX.set(img, a); return a;
}
function fmNear(set, r, g, b) {
  const R = r <= 0 ? 0 : r >= 255 ? 63 : r >> 2, G = g <= 0 ? 0 : g >= 255 ? 63 : g >> 2, U = b <= 0 ? 0 : b >= 255 ? 63 : b >> 2, k = R << 12 | G << 6 | U; let v = set.lut[k]; if (v >= 0) return v;
  let best = 1e9; const x = R * 4 + 2, y = G * 4 + 2, z = U * 4 + 2; set.pal.forEach((p, i) => { const e = 2 * (x - p[0]) ** 2 + 4 * (y - p[1]) ** 2 + 3 * (z - p[2]) ** 2; if (e < best) { best = e; v = i; } }); set.lut[k] = v; return v;
}
/** The nearest of the set's skin colours: a toe's highlight, darkened, would else land on the tiles' grey. */
function fmSkin(set, r, g, b) {
  const T = (set.skin && set.skin.n === set.pal.length ? set.skin : (set.skin = { n: set.pal.length, lut: new Int16Array(1 << 18).fill(-1) })).lut, R = fmC(r, 0, 255) >> 2, G = fmC(g, 0, 255) >> 2, U = fmC(b, 0, 255) >> 2, k = R << 12 | G << 6 | U; if (T[k] >= 0) return T[k];
  let v = 0, best = 1e9; const x = R * 4 + 2, y = G * 4 + 2, z = U * 4 + 2; set.pal.forEach((p, i) => { if (p[0] - p[2] < 24 || p[1] < p[2]) return; const e = 2 * (x - p[0]) ** 2 + 4 * (y - p[1]) ** 2 + 3 * (z - p[2]) ** 2; if (e < best) { best = e; v = i; } }); T[k] = v; return v;
}
/** Every colour of the set under the warm glow, `a` 0..1, per dither step, back in the set. */
function fmGlow(set, a) {
  const k = Math.round(a * 24); if (k <= 0) return null; let T = set.glow.get(k); if (T) return T; T = new Uint8Array(set.pal.length * 64); const f = k / 24 * 0.55, S = [1, 190 / 255, 150 / 255];
  set.pal.forEach((p, i) => { const q = p.map((c, e) => { const d = c / 255, s = S[e], D = d <= 0.25 ? ((16 * d - 12) * d + 4) * d : Math.sqrt(d), o = s <= 0.5 ? d - (1 - 2 * s) * d * (1 - d) : d + (2 * s - 1) * (D - d); return (d + (o - d) * f) * 255; });
    for (let b = 0; b < 64; b++) { const e = (SF_BAYER[b] / 64 - 0.5) * 7; T[i * 64 + b] = fmNear(set, q[0] + e, q[1] + e, q[2] + e); } });
  set.glow.set(k, T); return T;
}
/** What gives under his thumb: her soles, and the one toe he is on (#647). Each comes and goes over about 0.1 s, so nothing jumps from toe to toe, nor when a toe curls under him: it keeps its number. */
const FM_ON = { r: null, T: 0, sole: 0, toe: new Float32Array(11) };
function fmOn(v) {
  const r = v.r, O = FM_ON, at = ((r.y | 0) * FM_PW + (r.x | 0)) * 4, g = v.def.gives.indexOf(r.feet), k = v.def.toed.indexOf(r.feet), G = g >= 0 ? sfRGB(v.art('give')).D : null, Z = k >= 0 ? sfRGB(v.art('toes')).D : null, page = FM_PW * FM_H * 4;
  if (O.r !== r) { O.r = r; O.T = r.T; O.sole = 0; O.toe.fill(0); }
  const e = v.now ? 1 : Math.min(1, Math.max(0, r.T - O.T) * v.push.ease),   // now: the tests' own state, at once
     toe = Z ? Math.round(Z[k * page + at] / 20) : 0, sole = !!G && !toe && (G[g * page + at] || G[g * page + at + 1]); O.T = r.T;
  O.sole += ((sole ? 1 : 0) - O.sole) * e; for (let i = 1; i < 11; i++) O.toe[i] += ((i === toe ? 1 : 0) - O.toe[i]) * e;
  return { G, Z, g: g * page, z: k * page, sole: O.sole, toe: O.toe };
}
const fmBay = (x, y) => SF_BAYER[(y & 7) * 8 + (x & 7)];

/** Her feet into G: the pose, the short dissolve from the one before, the shake; then the skin under his thumb and the blushes, in full colour, back into the set. */
function fmFeet(v, G) {
  const r = v.r, set = fmSet(r.scene + ':feet'), A = fmIx(v.art(r.feet), set), cam = Math.round(r.cam * v.def.pan); let jx = 0, jy = 0;
  if (r.react === 'tickle' && r.rt < 1.1 && r.mode === 'play') jx = Math.sin(r.rt * 46) * 2.5 * (1 - r.rt / 1.1);
  if (r.mode === 'peak' && r.t > 0.27 && r.t < 2.5) { const t = r.t - 0.27; jx = 8 * Math.exp(-t * 4) * Math.cos(t * 10) + Math.sin(t * 60) * 0.65 * Math.max(0, 1 - t / 1.6) + 2.5 * Math.sin(t * 1.4); jy = jx * 0.6; }
  jx = Math.round(jx); jy = Math.round(jy);
  const put = (P, k) => { if (k >= 64 && !jx && !jy) { for (let y = 0; y < FM_H; y++) G.set(P.ix.subarray(y * FM_PW + cam, y * FM_PW + cam + FM_W), y * FM_W); return; } for (let y = 0; y < FM_H; y++) for (let x = 0, sy = Math.max(0, Math.min(FM_H - 1, y - jy)); x < FM_W; x++) if (k >= 64 || fmBay(x, y) < k) G[y * FM_W + x] = P.ix[sy * FM_PW + Math.max(0, Math.min(FM_PW - 1, x + cam - jx))]; };
  put(A, 64); if (r.fet < 0.07 && r.mode === 'play') put(fmIx(v.art(r.pfe), set), 64 * (1 - r.fet / 0.07));
  if (r.mode !== 'play') return set;
  const on = fmOn(v), dent = r.press > 0.03 && !!(on.G || on.Z), pal = set.pal, X0 = Math.round(r.x), Y0 = Math.round(r.y);
  if (dent) {
    const { G: M, Z } = on, U = v.push, ch = v.def.low(r.x, r.y) ? 1 : 0, P = r.press, src = A.ix; let dx = r.x - r.ax, dy = r.y - r.ay; const l = Math.hypot(dx, dy); if (l > 10) { dx *= 10 / l; dy *= 10 / l; }
    for (let y = Math.max(0, Y0 - FM_R); y < Math.min(FM_H, Y0 + FM_R); y++) for (let x = Math.max(0, X0 - FM_R); x < Math.min(FM_W, X0 + FM_R); x++) {
      const u = x - r.x, w0 = y - r.y, o = (y * FM_PW + x) * 4, t = Z ? Math.round(Z[on.z + o] / 20) : 0, e = t ? Z[on.z + o + 1] / 255 * on.toe[t] : M ? M[on.g + o + ch] / 255 * on.sole : 0; if (e <= 0.004) continue;
      const K = t ? U.toe : U.sole, q = Math.sqrt(u * u + w0 * w0) / (t ? U.toeR : U.soleR), pin = (0.15 + 0.2 * r.hard) * K; if (q >= 1) continue;   // softer than it was, the shading as it was: that is what reads as pressing
      const w = (1 - q * q) * (1 - q * q) * e, sh = 1 - (0.16 + 0.14 * r.hard) * P * w + 0.1 * e * P * Math.exp(-(((q - 0.62) / 0.13) ** 2)) * (u + w0 < 0 ? 1 : 0.15);
      let sx = fmC(x - dx * K * w * P + u * pin * w * P, 0, FM_PW - 1.01), sy = fmC(y - dy * K * w * P + w0 * pin * w * P, 0, FM_H - 1.01);
      if (t) for (let j = 0; j < 4; j++) { const m = on.z + (Math.round(sy) * FM_PW + Math.round(sx)) * 4; if (Z[m + 1] && Math.round(Z[m] / 20) === t) break; sx = j < 3 ? (sx + x) / 2 : x; sy = j < 3 ? (sy + y) / 2 : y; }   // a small toe: never its outline, or what is behind it, dragged in over its skin
      const a = sx | 0, b = sy | 0, fx = sx - a, fy = sy - b, i = b * FM_PW + a, p0 = pal[src[i]], p1 = pal[src[i + 1]], p2 = pal[src[i + FM_PW]], p3 = pal[src[i + FM_PW + 1]], k0 = (1 - fx) * (1 - fy), k1 = fx * (1 - fy), k2 = (1 - fx) * fy, k3 = fx * fy;
      G[y * FM_W + x] = (t ? fmSkin : fmNear)(set, (p0[0] * k0 + p1[0] * k1 + p2[0] * k2 + p3[0] * k3) * (1 - (1 - sh) * 0.45), (p0[1] * k0 + p1[1] * k1 + p2[1] * k2 + p3[1] * k3) * sh, (p0[2] * k0 + p1[2] * k1 + p2[2] * k2 + p3[2] * k3) * sh);
    }
  }
  for (const q of r.spots) {   // a spot he works on, and one he freed, stays warm; on a toe only while the toe is where it was
    const k = q.done ? 1 : q.p; if (k < 0.02 || q.toe && r.feet !== 'base' && (!v.def.two || r.feet !== (q.f ? 'curlu' : 'curll'))) continue;
    for (let y = Math.max(0, Math.round(q.y) - 31); y < Math.min(FM_H, q.y + 31); y++) for (let x = Math.max(0, Math.round(q.x) - 31); x < Math.min(FM_W, q.x + 31); x++) {
      const d = Math.hypot(x - q.x, y - q.y) / 31; if (d >= 1) continue; const a = k * (d < 0.45 ? 0.42 - d / 0.45 * 0.17 : 0.25 * (1 - (d - 0.45) / 0.55)), i = y * FM_W + x, p = pal[G[i]], e = (fmBay(x, y) / 64 - 0.5) * 6;
      G[i] = fmNear(set, p[0] + e, p[1] * (1 - a * 0.5) + e, p[2] * (1 - a * 0.5) + e);
    }
  }
  return set;
}
/** The way in: the big picture, nearer and nearer, each grid pixel the mean of what it covers; from half way on the close one comes through it from its middle out. */
function fmZoom(v, S) {
  const r = v.r, k = fmEase(fmC(r.t / 1.6)), E = v.def.end, w = 2576 * (E.w / 2576) ** k, u = (2576 - w) / (2576 - E.w), x0 = E.x * u, y0 = v.def.y0 + (E.y - v.def.y0) * u, set = fmSet(r.scene + ':wide'), fs = fmSet(r.scene + ':feet');
  const A = fmIx(v.art('wide'), set), q = 870 / 1449, B = k > 0.5 ? fmIx(v.art('base'), fs) : null, st = w / FM_W, n = Math.max(1, Math.round(st * q)), o = fmC((k - 0.5) / 0.4), whole = fmC((k - 0.9) / 0.1), z = E.w / FM_W, side = (t, a, b) => fmC(t / a) * fmC((1 - t) / b);
  for (let y = 0, i = 0; y < FM_H; y++) for (let x = 0; x < FM_W; x++, i++) {
    const fx = x0 + x * st, fy = y0 + y * st, p = ((y + TZ_ART.y) * 640 + x + TZ_ART.x) * 4;
    if (B) { const bx = (fx + st / 2 - E.x) / z, by = (fy + st / 2 - E.y) / z; if (bx >= 0 && by >= 0 && bx < FM_PW && by < FM_H) { const a = Math.max(whole, o * side(bx / 490, 0.07, 0.12) * side(by / FM_H, 0.09, 0.07)); if (fmBay(x, y) < a * 64) { const c = fs.pal[B.ix[(by | 0) * FM_PW + (bx | 0)]]; S[p] = c[0]; S[p + 1] = c[1]; S[p + 2] = c[2]; continue; } } }
    let R = 0, G = 0, U = 0; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const c = set.pal[A.ix[Math.min(A.h - 1, (fy + (b + 0.5) * st / n) * q | 0) * A.w + Math.min(A.w - 1, (fx + (a + 0.5) * st / n) * q | 0)]]; R += c[0]; G += c[1]; U += c[2]; }
    const c = n === 1 ? [R, G, U] : set.pal[fmNear(set, R / (n * n), G / (n * n), U / (n * n))]; S[p] = c[0]; S[p + 1] = c[1]; S[p + 2] = c[2];
  }
}
/** Her face in its box; she breathes by one pixel, and leans in for the stretch. */
function fmFace(v, S) {
  const r = v.r, set = fmSet(r.scene + ':face'), F = FM_FACE, m = fmC(r.ft / 0.18) * 64, shake = r.react === 'tickle' && r.rt < 1.2 ? Math.sin(r.rt * 38) : r.react === 'ow' && r.rt < 0.3 ? Math.sin(r.rt * 60) * 1.3 : 0, br = 1 + Math.round(Math.sin(r.T * (1.7 + r.warm * 1.8)) * 0.8), step = r.mode === 'peak' ? Math.round(3 * Math.sin(fmC(r.t / 2.8) * Math.PI)) : 0;
  const key = (f) => `f_${f}${step && (f === 'closed' || f === 'melt') ? '_' + step : ''}`, A = fmIx(v.art(key(r.face)), set), B = m < 64 ? fmIx(v.art(key(r.pf)), set) : null, sx = 1 + Math.round(fmC(shake, -1, 1));
  for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) { const P = B && fmBay(x, y) >= m ? B : A; FM_U[(y + F.y + TZ_ART.y) * 640 + x + F.x + TZ_ART.x] = set.p32[P.ix[Math.min(P.h - 1, y + br) * P.w + x + sx]]; }
}
// ---- what lies over the picture, in her 16 colours (frame pixels from here on)
/** A ring `w` thick; from the top, only `k` of it. */
function fmRing(x, y, rad, w, c, k = 1) { const R = Math.ceil(rad + w), t = k * Math.PI * 2; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d < rad - w / 2 || d >= rad + w / 2) continue; if (k < 1) { let a = Math.atan2(i, -j); if (a < 0) a += Math.PI * 2; if (a > t) continue; } fmDot(x + i, y + j, c); } }
const fmDot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= TZ_ART.x && y >= TZ_ART.y && x < TZ_ART.x + FM_W && y < TZ_ART.y + FM_H) putI(x, y, c); };
function fmBall(x, y, rad, c) { for (let j = Math.ceil(y - rad); j <= y + rad; j++) { const h = Math.sqrt(Math.max(0, rad * rad - (j - y) ** 2)); for (let i = Math.ceil(x - h); i <= x + h; i++) fmDot(i, j, c); } }
/** Her words: a white bubble, `tail` up to her face. */
function fmBubble(str, cx, y, maxW, tail, n = 999) {
  const L = sfWrap(str, maxW - 22), w = Math.max(...L.map((l) => measure(l, 'head'))) + 22, h = L.length * 16 + 13, x = Math.round(cx - w / 2), cut = [4, 2, 1, 1];
  for (let j = 0; j < h; j++) { const c = cut[Math.min(j, h - 1 - j)] ?? 0; rectI(x + c, y + j, w - 2 * c, 1, C9.void); }
  for (let j = 1; j < h - 1; j++) { const c = (cut[Math.min(j - 1, h - 2 - j)] ?? 0) + 1; rectI(x + c, y + j, w - 2 * c, 1, C9.moon); }
  if (tail) for (let j = 0; j < 11; j++) { const a = Math.round(cx + 6 - j * 0.8), b = Math.round(cx + 8 + j * 0.35); rectI(a - 1, y - 9 + j, b - a + 2, 1, j < 10 ? C9.void : C9.moon); if (j > 1) rectI(a, y - 9 + j, b - a, 1, C9.moon); }   // up to her
  let left = n; L.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length + 1; if (s) text(s, Math.round(cx - measure(l, 'head') / 2), y + 8 + i * 16, 'head', C9.void); });
}
function fmGold(str, cx, y) { const w = measure(str, 'head') + 20, x = Math.round(cx - w / 2); rectI(x, y, w, 23, C9.void); frameI(x + 1, y + 1, w - 2, 21, C9.gold); text(str, x + 10, y + 7, 'head', C9.gold); }
/** Her cushion, thrown: a shape in its own units, turned and sized, filled row by row. */
const FM_CUSH = (() => { const P = [], arc = (a, c, b) => { for (let i = 0; i < 12; i++) { const t = i / 12, u = 1 - t; P.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } }; arc([-120, -85], [0, -67], [120, -85]); arc([120, -85], [102, 0], [120, 85]); arc([120, 85], [0, 67], [-120, 85]); arc([-120, 85], [-102, 0], [-120, -85]); return P; })();
function fmCushion(t) {
  const a = fmC(t / 0.28), z = 0.15 + a * a * 2.1, sl = t > 0.75 ? ((t - 0.75) / 0.7) ** 2 * 450 : 0, ox = TZ_ART.x + 150 + a * 153, oy = TZ_ART.y + 60 + a * 100 + sl + (t > 0.28 ? Math.sin(t * 50) * 3 * Math.max(0, 0.6 - t) : 0), an = (1 - a) * 4 + 0.1, ca = Math.cos(an) * z, sa = Math.sin(an) * z, at = ([x, y]) => [ox + x * ca - y * sa, oy + x * sa + y * ca];
  const fill = (P, c) => { const Q = P.map(at), y0 = Math.max(TZ_ART.y, Math.floor(Math.min(...Q.map((p) => p[1])))), y1 = Math.min(TZ_ART.y + FM_H - 1, Math.ceil(Math.max(...Q.map((p) => p[1])))); for (let y = y0; y <= y1; y++) { const xs = []; Q.forEach((p, i) => { const o = Q[(i + 1) % Q.length]; if ((p[1] <= y) !== (o[1] <= y)) xs.push(p[0] + (y - p[1]) / (o[1] - p[1]) * (o[0] - p[0])); }); xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(TZ_ART.x, Math.round(xs[i])); x < Math.min(TZ_ART.x + FM_W, xs[i + 1]); x++) putI(x, y, c); } };
  const g = 1 + 2.6 / 100; fill(FM_CUSH.map(([x, y]) => [x * g, y * g]), 18); fill(FM_CUSH, 17);
  for (const [p, q, u, w] of [[-107, -75, -60, -35], [107, -75, 60, -35], [-107, 75, -60, 35], [107, 75, 60, 35], [-30, -10, 20, 5]]) for (let i = 0; i <= 90; i++) { const k = i / 90, e = 1 - k, [x, y] = at([e * e * p + 2 * e * k * ((p + u) / 2 + 7) + k * k * u, e * e * q + 2 * e * k * ((q + w) / 2 - 5) + k * k * w]); fmBall(x, y, 0.6 + z * 0.55, 16); }
}
/** Reads one more of the scene's pictures (a few ms each), so nothing hitches when it first shows. */
function fmWarm(v, keys) { for (const k of keys) { const im = v.art(k); if (im && !FM_IX.has(im)) { fmIx(im, fmSet(v.r.scene + (k.startsWith('f_') ? ':face' : ['wide', 'open', 'wine', 'hold'].includes(k) ? ':wide' : ':feet'))); return; } } }
/** Foam in his face: it lands, then slides down the picture. The prototype's own blobs. */
const FM_BLOBS = Array.from({ length: 15 }, (_, i) => { const h = (n) => { const v = Math.sin((i + 1) * n) * 43758.5; return v - Math.floor(v); }; return { x: 25 + h(12.9) * 330, y: 20 + h(78.2) * 240, r: 17 + h(37.7) * 26, d: h(9.1) * 0.12, v: 60 + h(5.3) * 165, b: [[0, 0, 0.7], ...Array.from({ length: 7 }, (_, j) => [Math.cos(j * 0.9 + h(3.3) * 6) * (0.45 + 0.4 * h(2 + j)), Math.sin(j * 0.9 + h(3.3) * 6) * (0.35 + 0.35 * h(7 + j)), 0.45 + 0.3 * h(11 + j)])] }; });
function fmFoam(t) {
  for (const b of FM_BLOBS) {
    const a = fmC((t - b.d) / 0.09); if (!a) continue; const sl = Math.max(0, t - 0.7), y = TZ_ART.y + b.y + b.v * sl * sl * 0.55, x = TZ_ART.x + b.x, R = b.r * (1.35 - 0.35 * a); if (y - R > TZ_ART.y + FM_H + 30) continue;
    for (const [u, w, q] of b.b) fmBall(x + u * R, y + w * R, q * R + 1.75, 16);
    for (const [u, w, q] of b.b) fmBall(x + u * R, y + w * R, q * R, 17);
    for (const [u, w, q] of b.b) fmBall(x + u * R - q * R * 0.14, y + w * R - q * R * 0.18, q * R * 0.78, 18);
  }
}
function drawMassage(v) {
  const r = v.r; if (v.warm) fmWarm(v, v.warm); if (!FM_CV) {
    FM_CV = document.createElement('canvas'); FM_CV.width = 640; FM_CV.height = 360; setRes(640, 360); CLIP = null; const F = buf('rub', 640, 360); F.I.fill(0); bind(F); sfBackdrop(); sfFrame(TZ_WIN.x, TZ_WIN.y, TZ_WIN.w, TZ_WIN.h, C9.plum); sfCrest(TZ_WIN);
    FM_FRAME = new Uint8ClampedArray(640 * 360 * 4); for (let i = 0; i < 640 * 360; i++) FM_FRAME.set([...PC98_RGB[F.I[i] < 0 ? 0 : F.I[i]], 255], i * 4); FM_ID = FM_CV.getContext('2d').createImageData(640, 360); FM_G = new Uint8Array(FM_N); FM_U = new Uint32Array(FM_ID.data.buffer); FM_FRAME = new Uint32Array(FM_FRAME.buffer); FM_16 = new Uint32Array(32); PC98_RGB.forEach((c, i) => { FM_16[i] = fm32(c); });
  }
  const S = FM_ID.data; FM_U.set(FM_FRAME); const near = !['ask', 'zoom', 'wine', 'given'].includes(r.mode) && !(r.mode === 'let' && !v.close), full = (k, a = 64, set = fmSet(r.scene + ':wide')) => { const A = fmIx(v.art(k), set); for (let y = 0, i = 0; y < FM_H; y++) for (let x = 0; x < FM_W; x++, i++) if (a >= 64 || fmBay(x, y) < a) { FM_U[(y + TZ_ART.y) * 640 + x + TZ_ART.x] = set.p32[A.ix[i]]; } };
  if (r.mode === 'wine' || r.mode === 'given') { full('wine'); if (r.mode === 'given') full('hold', fmC(r.t / 0.18) * 64); }
  else if (r.mode === 'zoom') fmZoom(v, S);
  else if (!near) { full('open'); if (v.def.first === 'wine' && r.mode === 'ask' && r.t < 0.3) full('hold', (1 - r.t / 0.3) * 64); }
  else {
    const set = fmFeet(v, FM_G), T = fmGlow(set, r.glow > 0.02 ? r.glow : 0);
    const Q = Uint32Array.from(set.p32); for (let y = 0, i = 0; y < FM_H; y++) { let o = (y + TZ_ART.y) * 640 + TZ_ART.x; if (T) for (let x = 0; x < FM_W; x++) FM_U[o++] = Q[T[FM_G[i++] * 64 + (y & 7) * 8 + (x & 7)]]; else for (let x = 0; x < FM_W; x++) FM_U[o++] = Q[FM_G[i++]]; }
    fmFace(v, S);
  }
  // over it, in her 16
  setRes(640, 360); CLIP = null; const F = buf('rubui', 640, 360); F.I.fill(-1); bind(F); const ax = TZ_ART.x, ay = TZ_ART.y, line = r.lt > 0 ? r.line : '', n = v.typed ?? 999;
  if (near) {
    const B = FM_FACE; frameI(ax + B.x - 5, ay + B.y - 5, B.w + 10, B.h + 10, C9.void); frameI(ax + B.x - 4, ay + B.y - 4, B.w + 8, B.h + 8, C9.void); for (let k = 1; k < 4; k++) frameI(ax + B.x - k, ay + B.y - k, B.w + 2 * k, B.h + 2 * k, C9.rose);
    if (r.mode === 'play') {   // his pointer: a ring. On a sore spot it fills up pink; it never says where the spot is
      const wob = r.hard > 0.5 ? Math.sin(r.T * 70) * (r.hard - 0.5) * 2.5 : 0, R = v.ring * (1 - 0.12 * r.press - 0.12 * r.hard), x = ax + Math.round(r.x + wob), y = ay + Math.round(r.y);
      if (r.ra > 0.35) { fmRing(x, y, R + 4.5, 6.5, C9.void); if (r.ring > 0) fmRing(x, y, R + 4.5, 4.2, C9.rose, fmC(r.ring)); }
      fmRing(x, y, R, 4, C9.void); fmRing(x, y, R, 2, C9.moon);
    }
    if (r.pop < 0.5) { const p = r.pop / 0.5; fmRing(ax + r.cx, ay + r.cy, 17 + fmEase(p) * 35, 4.5 * (1 - p) + 0.8, C9.rose); }
    if (line) { const sh = r.lk === 'ow' || r.lk === 'tickle' ? Math.round(Math.sin(r.T * 50) * Math.max(0, 1 - r.ls * 2)) : 0; fmBubble(line, ax + 491 + sh, ay + 251 - (r.ls < 0.06 ? 2 : 0), 204, true, n); }
    if (r.mode === 'play' && r.taught < 0.9 && !r.react && r.lt <= 0) fmGold(v.def.hint, ax + 170, ay + 298);
    // the cushion and the foam in the picture's own colours: numbers 16 to 18 of this layer
    if (r.cush >= 0 || r.splat >= 0) { const set = fmSet(r.scene + ':feet'); (v.def.two ? [[140, 119, 153], [183, 163, 196], [42, 21, 36]] : [[143, 139, 176], [220, 217, 238], [255, 253, 251]]).forEach((c, i) => { FM_16[16 + i] = set.p32[fmNear(set, ...c)]; }); }
    if (r.cush >= 0) fmCushion(r.cush);
    if (r.splat >= 0) fmFoam(r.splat);
    if (r.buzz) { const p = fmEase(fmC(r.mode === 'end' ? 1 : (r.t - 5.2) / 0.25)), y = ay + FM_H - Math.round(45 * p), x = ax + 15; if (p > 0) { CLIP = [ax, ay, ax + FM_W, ay + FM_H]; rectI(x, y, 150, 36, C9.void); frameI(x, y, 150, 36, C9.purple); text(v.boys[0], x + 10, y + 6, 'head', C9.lilac); text(v.boys[1], x + 10, y + 20, 'head', C9.moon); CLIP = null; } }
  } else if (r.mode !== 'zoom') {
    if (line) fmBubble(line, ax + (v.say ? v.say[0] : 415), ay + (v.say ? v.say[1] : 30), 230, false, n);
    if (r.mode === 'ask' && r.t > 0.8) fmGold(v.gold, ax + 303, ay + 295);
    if (v.opt && r.mode === 'wine') { const o = v.opt; rectI(ax + o.x, ay + o.y, o.w, o.h, o.on ? C9.gold : C9.void); frameI(ax + o.x + 1, ay + o.y + 1, o.w - 2, o.h - 2, C9.gold); text('> ' + o.words, ax + o.x + 12, ay + o.y + (o.h >> 1) - 4, 'head', o.on ? C9.void : C9.gold); }
  }
  const f = (v.fade || 0) * 64, I = F.I; for (let i = 0; i < 640 * 360; i++) if (I[i] >= 0) FM_U[i] = FM_16[I[i]];
  if (f) for (let i = 0; i < 640 * 360; i++) if (fmBay(i % 640, (i / 640) | 0) < f) FM_U[i] = FM_16[C9.void];
  FM_CV.getContext('2d').putImageData(FM_ID, 0, 0); return FM_CV;
}
