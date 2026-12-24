// ===========================================================================
// The big teases (claude/loot-night-big-teases.md): one picture of her, through his eyes, over the whole screen in the couch scene's frame (sceneframe.js: the
// dotted plum, the stitched border, the heart crest, the place's plate; no cards); her words in a small paper window on the picture.
// Monday's zip is two pictures and a pull: the open one shows inside the opening, the closed one outside it, and the opening's edges are the open picture's
// own (its teeth and the fold of the dress beside them, row by row), moved in towards the track. Nothing is scaled and no colour is mixed.
//   v = { img, imgFrom (606 x 330), k (0..1, the 8 x 8 Bayer from imgFrom to img), zip: { open, pull, y (the pull's row), row0, track, left, right,
//         at: {x, y}, end, glow (0 none, 1 gold) } | null, zipFrom (the same, on imgFrom), say: { who, line, n, done, t, more (a ▶ when done) } | null,
//         box: { x, y }, plate, fade }   (zip: in the picture's pixels; box: on the 640 x 360)
// ===========================================================================
let TZ_CV = null, TZ_KEY = '', TZ_BOX = null;
const TZ_W = 192, TZ_EDGE = 4, TZ_WIN = { x: 12, y: 10, w: 616, h: 340 }, TZ_ART = { x: 17, y: 15, w: 606, h: 330 };
/** The opening at the pull's row y: per grid row the first and last column of the open picture, and which of its rows gives the edge. */
function tzOpening(z) {
  const tip = z.y + 2, top = z.at.y + 2, full = z.end + 2, p = Math.max(0, Math.min(1, (tip - top) / (full - top))), out = [];
  if (p <= 0) return out;
  const g = p ** 0.55, at = (a, r) => a[Math.max(0, Math.min(a.length - 1, r - z.row0))], first = z.row0 + 14, last = z.end - 2;
  for (let y = z.row0; y < tip; y++) {
    let q = Math.round(Math.max(first, Math.min(last, top + (y - top) / p)));
    if (y < z.at.y + 5) q = first; else if ((q ^ y) & 1) q += q < last ? 1 : -1;   // above the track the neckline just parts; below it the teeth alternate row by row: keep a row's own beat
    const m = at(z.track, y), mq = at(z.track, q), wl = (mq - at(z.left, q)) * g, wr = (at(z.right, q) - mq) * g;
    out.push({ y, q, lo: Math.round(Math.max(m - wl, at(z.left, y))), hi: Math.round(Math.min(m + wr, at(z.right, y))), ql: Math.round(at(z.left, q)), qr: Math.round(at(z.right, q)) });
  }
  return out;
}
const tzPullX = (z) => Math.round(z.track[Math.max(0, Math.min(z.track.length - 1, z.y + 2 - z.row0))] - z.track[0]) + z.at.x;
function tzZip(D, z) {
  const O = sfRGB(z.open), P = sfRGB(z.pull), px = (S, sx, sy, x, y) => { const s = (sy * S.w + sx) * 4, d = (y * TZ_ART.w + x) * 4; if (S.D[s + 3] < 128) return; D[d] = S.D[s]; D[d + 1] = S.D[s + 1]; D[d + 2] = S.D[s + 2]; };
  const rows = tzOpening(z);
  rows.forEach((r, i) => {
    const a = rows[i + 1] || r;   // a slanted edge: a row's edge runs on to where the next one starts
    for (let x = r.lo; x <= r.hi; x++) px(O, x, r.y, x, r.y);
    if (r.y < z.at.y + 5) { for (const [sx, x] of [[r.ql - 1, r.lo - 1], [r.qr + 1, r.hi + 1]]) if (D[(r.y * TZ_ART.w + x) * 4 + 2] > D[(r.y * TZ_ART.w + x) * 4]) px(O, sx, r.q, x, r.y); return; }   // the neckline: the fold's dark line on the dress, no teeth
    for (let e = 1; e <= TZ_EDGE; e++) { px(O, r.ql - e, r.q, r.lo - e, r.y); px(O, r.qr + e, r.q, r.hi + e, r.y); }
    for (let x = r.lo; x < a.lo - 1; x++) px(O, r.ql - 1, r.q, x, r.y);
    for (let x = r.hi; x > a.hi + 1; x--) px(O, r.qr + 1, r.q, x, r.y);
  });
  const X = tzPullX(z), Y = z.y;
  for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) px(P, i, j, X + i, Y + j);
  if (z.glow) {   // it blinks gold: a line round it, one pixel off
    const on = (i, j) => i >= 0 && j >= 0 && i < P.w && j < P.h && P.D[(j * P.w + i) * 4 + 3] >= 128, q = PC98_RGB[C9.gold];
    for (let j = -2; j < P.h + 2; j++) for (let i = -2; i < P.w + 2; i++) {
      if (on(i, j)) continue; let n = false; for (let b = -2; b < 3 && !n; b++) for (let c = -2; c < 3; c++) if (Math.abs(b) + Math.abs(c) < 3 && on(i + c, j + b)) { n = true; break; }
      if (n) { const d = ((Y + j) * TZ_ART.w + X + i) * 4; D[d] = q[0]; D[d + 1] = q[1]; D[d + 2] = q[2]; }
    }
  }
}
/** Her words, in the opener's paper window, small enough to leave her clear. */
function tzSay(v) {
  const s = v.say, x = v.box.x, y = v.box.y, lines = sfWrap(s.line, TZ_W - 34), h = 31 + lines.length * 17;
  sfFrame(x, y, TZ_W, h, C9.beige);
  let left = s.n ?? 1e9;
  lines.forEach((l, i) => { const c = left >= l.length + 1 ? l : l.slice(0, Math.max(0, left)); left -= l.length + 1; if (c) text(c, x + 16, y + 17 + i * 17, 'head', C9.plum); });
  rectI(x + 14, y - 11, 84, 18, C9.rose); frameI(x + 14, y - 11, 84, 18, C9.void); rectI(x + 15, y - 10, 82, 1, C9.skin);
  sfHeart(x + 20, y - 5, C9.void, null); text(s.who, x + 32, y - 7, 'head', C9.plum);
  if (s.done && s.more && (Math.floor(s.t * 2) & 1) === 0) spr(x + TZ_W - 19, y + h - 17, SF_PLAY, { x: C9.rose });
  TZ_BOX = { x, y: y - 11, w: TZ_W, h: h + 11 };
}
function drawTease(v) {
  const z = v.zip, key = JSON.stringify([sfId(v.img), sfId(v.imgFrom), Math.round((v.k ?? 1) * 32), z && [sfId(z.open), z.y, z.glow], v.say && { ...v.say, t: 0, b: v.say.done ? Math.floor(v.say.t * 2) & 1 : 2 }, v.box, v.plate, Math.round((v.fade || 0) * 64)]);
  if (key === TZ_KEY && TZ_CV) return { canvas: TZ_CV, box: TZ_BOX };
  TZ_KEY = key; if (!TZ_CV) { TZ_CV = document.createElement('canvas'); TZ_CV.width = 640; TZ_CV.height = 360; }
  // the picture, put together in its own pixels
  const A = sfRGB(v.img), N = TZ_ART.w * TZ_ART.h, D = new Uint8ClampedArray(N * 4); if (A) D.set(A.D.subarray(0, N * 4));
  if (z && A) tzZip(D, z);
  let from = v.imgFrom && (v.k ?? 1) < 1 ? sfRGB(v.imgFrom) : null; const k = (v.k ?? 1) * 64;
  if (from && v.zipFrom) { const c = new Uint8ClampedArray(from.D); tzZip(c, v.zipFrom); from = { D: c }; }   // the zip as the hand left it, into the open picture whole
  if (from) for (let i = 0; i < N; i++) { const x = i % TZ_ART.w, y = (i / TZ_ART.w) | 0; if (SF_BAYER[(y & 7) * 8 + (x & 7)] >= k) { const p = i * 4; D[p] = from.D[p]; D[p + 1] = from.D[p + 1]; D[p + 2] = from.D[p + 2]; } }
  // the couch scene's frame round it, and her words on it
  setRes(640, 360); CLIP = null; const F = buf('tease', 640, 360); F.I.fill(0); bind(F); TZ_BOX = null;
  sfBackdrop(); sfFrame(TZ_WIN.x, TZ_WIN.y, TZ_WIN.w, TZ_WIN.h, C9.plum); sfCrest(TZ_WIN); rectI(TZ_ART.x, TZ_ART.y, TZ_ART.w, TZ_ART.h, SF_ART_PIX);
  if (v.plate) sfPlate(v.plate, TZ_ART);
  if (v.say) tzSay(v);
  const ctx = TZ_CV.getContext('2d'), img = ctx.createImageData(640, 360), S = img.data, f = (v.fade || 0) * 64;
  for (let i = 0; i < 640 * 360; i++) {
    const p = i * 4, x = i % 640, y = (i / 640) | 0; let c = F.I[i]; if (f && SF_BAYER[(y & 7) * 8 + (x & 7)] < f) c = C9.void;
    if (c === SF_ART_PIX) { const q = ((y - TZ_ART.y) * TZ_ART.w + x - TZ_ART.x) * 4; S[p] = D[q]; S[p + 1] = D[q + 1]; S[p + 2] = D[q + 2]; }
    else { const q = PC98_RGB[c < 0 ? 0 : c]; S[p] = q[0]; S[p + 1] = q[1]; S[p + 2] = q[2]; }
    S[p + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return { canvas: TZ_CV, box: TZ_BOX };
}
