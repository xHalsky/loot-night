// Take my picture (#634): the room dimmed round the phone's screen, the thumbnails of what he has, her hand coming for the phone, the polaroids. The last one is him, as the webcam shows him, his mouth open.
let PH_HIM = null, PH_POLA = new Map(), PH_RAW = null, PH_DIM = null;
/** What the camera saw at (x, y), brought down to w x h: each pixel the mean of what it covers, in the set. */
function phShot(v, s, w, h, H) {
  const set = HN_SET('photo'), A = fmIx(v.art(s.pose), set).ix, pal = set.pal, k = v.photo.frame[2] / w, l = H / h, o = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let R = 0, G = 0, B = 0, n = 0; for (let b = Math.floor(s.y + j * l); b < s.y + (j + 1) * l; b++) for (let a = Math.floor(s.x + i * k); a < s.x + (i + 1) * k; a++) { const c = pal[A[fmC(b, 0, FM_H - 1) * FM_W + fmC(a, 0, FM_W - 1)]]; R += c[0]; G += c[1]; B += c[2]; n++; } o[j * w + i] = fmNear(set, R / n, G / n, B / n); } return o;
}
/** Him, dithered as the webcam is (her.js), and the silly open mouth. */
function phHim(cv) {
  if (PH_HIM) return PH_HIM; herLuts(); const S = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, 144, 186).data, L = HL.lin12, sr = HL.srgb, o = new Uint32Array(72 * 93);
  for (let y = 0; y < 93; y++) for (let x = 0; x < 72; x++) { const p = (y * 2 * 144 + x * 2) * 4, q = p + 576, m = (e) => fmC(sr[(L[S[p + e]] + L[S[p + 4 + e]] + L[S[q + e]] + L[S[q + 4 + e]]) >> 2] + HL.dRoom[(y & 7) << 3 | (x & 7)], 0, 255); o[y * 72 + x] = fm32(HL.room.rgb[herNear(HL.room, m(0), m(1), m(2))]); }
  const put = (rows, x0, y0, K) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (K[c]) o[(y0 + j) * 72 + x0 + i] = fm32(K[c]); })), side = (h) => HL.side.rgb[herNear(HL.side, ...hexRGB(h))];
  put(['.ttttttt.', 'mtttttttm', 'mmmmmmmmm', 'mmmmmmmmm', 'mmmpppmmm', '.mmpppmm.'], 32, 56, { t: PC98_RGB[C9.moon], m: side('#5a1424'), p: PC98_RGB[C9.rose] }); return (PH_HIM = o);
}
/** One polaroid, 88 x 119, as whole pixels. */
function phPola(v, s) {
  const key = s ? `${s.pose},${s.x},${s.y},${s.cap}` : 'him'; let o = PH_POLA.get(key); if (o) return o; if (PH_POLA.size > 40) PH_POLA.clear(); o = new Uint32Array(88 * 119).fill(BD_16[C9.moon]);
  const p = s ? phShot(v, s, 72, 93, v.photo.frame[3] * 0.866) : phHim(v.photo.him()), pal = HN_SET('photo').p32; for (let y = 0; y < 93; y++) for (let x = 0; x < 72; x++) o[(y + 6) * 88 + x + 8] = s ? pal[p[y * 72 + x]] : p[y * 72 + x];
  setRes(88, 119); CLIP = null; const F = buf('polacap', 88, 119); F.I.fill(-1); bind(F); text(s ? s.cap : v.photo.himCap, 44, 104, 'head', C9.plum, { align: 'c' }); for (let i = 0; i < o.length; i++) if (F.I[i] >= 0) o[i] = BD_16[F.I[i]];
  PH_POLA.set(key, o); return o;
}
/** ...laid down turned a little: whole pixels moved, none mixed. */
function phLay(R, P, cx, cy, r, a) {
  const f = a * 64, k = 6, at = (x, y) => { const Y = y - Math.round(r * (x - 44)), X = x + Math.round(r * (Y - 59)); return X >= 0 && Y >= 0 && X < 88 && Y < 119 ? P[Y * 88 + X] : 0; }, shade = BD_16[C9.void];
  for (const s of [1, 0]) for (let y = -k; y < 119 + k; y++) for (let x = -k; x < 88 + k; x++) { const c = at(x, y); if (!c) continue; const X = Math.round(cx) - 44 + x + s * 3, Y = Math.round(cy) - 59 + y + s * 4; if (X < 0 || Y < 0 || X >= FM_W || Y >= FM_H || fmBay(X, Y) >= f || s && (X + Y) & 1) continue; R[Y * FM_W + X] = s ? shade : c; }
}
HN.photo = {
  draw(v) {
    const h = v.h, d = h.d, m = h.mode, set = HN_SET('photo'), Q = v.photo; for (const k of [1, 2, 3, 'grab']) fmIx(v.art(k), set);
    let dark = 0, raw = null;
    if (m === 'in' || m === 'shoot') {
      TW_G.set(fmIx(v.art(d.pose), set).ix); const [x, y, w, H] = Q.frame, P = set.p32, D = (PH_DIM ||= set.pal.map((c) => fm32(c.map((q, i) => Math.round(q + ([14, 8, 18][i] - q) * 0.34)))));
      for (const k of [1, 2]) { hnTint(set, 0.34, [255, 255, 255], x + Math.round(w * k / 3), y, 1, H); hnTint(set, 0.34, [255, 255, 255], x, y + Math.round(H * k / 3), w, 1); }
      const paper = fmNear(set, 255, 246, 244); d.shots.slice(-5).forEach((s, i) => { const T = s.small ||= phShot(v, s, 27, 40, H), X = 565, Y = 28 + i * 47; for (let j = -2; j < 42; j++) TW_G.fill(paper, (Y + j) * FM_W + X - 2, (Y + j) * FM_W + X + 29); for (let j = 0; j < 40; j++) TW_G.set(T.subarray(j * 27, j * 27 + 27), (Y + j) * FM_W + X); });
      if (m === 'in') dark = 1 - h.t / 0.5; hnWhite(set, d.flash * d.flash); raw = PH_RAW ||= new Uint32Array(FM_N);   // the room outside the screen: its own 48 colours, each as much darker
      for (let j = 0, i = 0; j < FM_H; j++) for (let k = 0; k < FM_W; k++, i++) raw[i] = k >= x && j >= y && k < x + w && j < y + H || k >= 563 && k < 594 && (j - 26) % 47 < 44 && (j - 26) / 47 >= 0 && ((j - 26) / 47 | 0) < Math.min(5, d.shots.length) ? P[TW_G[i]] : D[TW_G[i]];
    } else if (m === 'grab') {
      const k = fmC((h.t - 0.85) / 0.6);
      if (k > 0) { const z = 1 + k * k * 3.4; hnCam(v.art('grab'), set, [2 / z, 0, 330 - 330 / z, 0, 2 / z, 330 - 330 / z]); dark = k * k * 0.8; }
      else { const p = fmEase(fmC(h.t / 0.22)), z = 1.6 - 0.42 * p, j = h.t < 0.6 ? Math.sin(h.T * 60) * 9 * (1 - h.t / 0.6) : 0, a = -0.07 * p, c = Math.cos(a) / z, s = Math.sin(a) / z, ox = 606 + j, oy = 330 - j; hnCam(v.art('grab'), set, [2 * c, 2 * s, 606 - ox * c - oy * s, -2 * s, 2 * c, 330 + ox * s - oy * c]); }
    } else {
      raw = PH_RAW ||= new Uint32Array(FM_N); raw.fill(BD_16[C9.plum]); const L = Q.album, n = L.length, w = Math.min(95, 550 / n);
      L.forEach((s, i) => { const p = m === 'end' ? 1 : fmEase(fmC((h.t - 0.2 - i * Q.polaSec) / 0.22)); if (p > 0) phLay(raw, phPola(v, s), 303 + (i - (n - 1) / 2) * w, (s ? 178 : 170) - 30 * (1 - p), s ? s.r : 0.03, p); });
      const f = d.flash * d.flash * 64, c = fm32(HN_WHITE); if (f > 0) for (let i = 0; i < FM_N; i++) if (fmBay(i % FM_W, i / FM_W | 0) < f) raw[i] = c;
    }
    if (!raw) hnWhite(set, d.flash * d.flash); return { set, dark, raw };
  },
  ui(v, X, Y) {
    const h = v.h; if (h.mode !== 'in' && h.mode !== 'shoot') return; const [x0, y0, w, H] = v.photo.frame, x = x0 + X, y = y0 + Y;
    hnRound(x - 7, y - 14, w + 14, H + 34, 13, C9.purple, [x, y, w, H]); hnRound(x - 6, y - 13, w + 12, H + 32, 12, C9.void, [x, y, w, H]); fmBall(x + w / 2, y + H + 9, 5, C9.moon); fmRing(x + w / 2, y + H + 9, 7.5, 1.2, C9.moon);
  },
  say(v) { const m = v.h.mode; return m === 'grab' ? [450, 280] : m === 'album' || m === 'end' ? [303, 17] : [v.h.d.vx > 380 ? 186 : 462, 15, 200]; },
};
