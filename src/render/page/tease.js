// ===========================================================================
// The big teases (claude/loot-night-big-teases.md): one picture of her, through his eyes, over the whole screen in the couch scene's frame (sceneframe.js: the
// dotted plum, the stitched border, the heart crest, the place's plate; no cards); her words in a small paper window on the picture.
// Monday's zip is three pictures and a pull. To her waist: the closed one, and inside the opening the waist one, whose own teeth and fold run along the
// opening (row by row, moved in towards the track). From the waist on her strap has slipped: the last picture as it is, its two
// rows of teeth drawn together so that they meet at the pull, the closed dress outside them. No colour is mixed and nothing is scaled.
//   v = { img, imgFrom (606 x 330), k (0..1, the 8 x 8 Bayer from imgFrom to img), zip: { slip (past the waist), closed, waist, low, pull, y (the pull's row), row0, track, left, right, lowLeft, lowRight,
//         at: {x, y}, end (at her waist), last (all the way), glow (0 none, 1 gold) } | null, zipFrom (the same, on imgFrom), say: { who, line, n, done, t, more (a ▶ when done) } | null,
//         box: { x, y }, plate, fade, dark (0..1: the picture alone goes dark, her words stay), spot: { x, y, rx, ry, k (0..1 held), on, glow } | null,
//         black: a caption: nothing but it and her words, on black (the intro's first beat) | null }
//   (zip, spot: in the picture's pixels; box: on the 640 x 360)
// ===========================================================================
const TZ_EDGE = 3, TZ_HANG = 5, TZ_FROM = 34;    // the teeth's width; the pull hangs from this row of it (main.ts zipHitAt knows it too); the last teeth start to close from this far over the waist
let TZ_CV = null, TZ_KEY = '', TZ_BOX = null;
const TZ_W = 192, TZ_WIN = { x: 12, y: 10, w: 616, h: 340 }, TZ_ART = { x: 17, y: 15, w: 606, h: 330 };
const tzAt = (z, a, r) => a[Math.max(0, Math.min(a.length - 1, r - z.row0))];
/** The opening at the pull's row y, down to her waist: per grid row the first and last column of the waist picture, and which of its rows gives the edge. */
function tzOpening(z) {
  const tip = z.y + 2, top = z.at.y + 2, full = z.end + 2, p = Math.max(0, Math.min(1, (tip - top) / (full - top))), out = [];
  if (p <= 0) return out;
  const wide = (a, k) => { let w = 0; for (let r = top; r < full; r++) w = Math.max(w, (tzAt(z, a, r) - tzAt(z, z.track, r)) * k); return w; };
  const g = p ** 0.6, e = 1.15 + p * 1.6, L = wide(z.left, -1) * g, R = wide(z.right, 1) * g, first = z.row0 + 14, last = z.end - 2;
  for (let y = z.row0 - 4; y < tip; y++) {   // a V that fills out as the pull goes down, never past the waist picture's own
    const q = y < z.at.y + 5 ? first : Math.round(Math.max(first, Math.min(last, top + (y - top) / p))), m = tzAt(z, z.track, y), w = 1 - Math.max(0, (y - top) / (tip - top)) ** e;   // q: the row its teeth come from
    out.push({ y, q, lo: Math.round(Math.max(m - L * w, tzAt(z, z.left, y))), hi: Math.round(Math.min(m + R * w, tzAt(z, z.right, y))), ql: Math.round(tzAt(z, z.left, q)), qr: Math.round(tzAt(z, z.right, q)) });
  }
  return out;
}
const tzPullX = (z) => Math.round(z.track[Math.max(0, Math.min(z.track.length - 1, z.y + TZ_HANG - z.row0))] - z.track[0]) + z.at.x;
function tzZip(D, z) {
  let own = false; const P = sfRGB(z.pull), px = (S, sx, sy, x, y) => { const s = (sy * S.w + sx) * 4, d = (y * TZ_ART.w + x) * 4; if (S.D[s + 3] < 128) return; D[d] = S.D[s]; D[d + 1] = S.D[s + 1]; D[d + 2] = S.D[s + 2]; };
  if (z.slip) {   // the last picture is under it, its strap off: her back is its own, 1:1; only the two rows of teeth stand closer, so that they meet at the pull, with the closed dress outside them
    const C = sfRGB(z.closed), O = sfRGB(z.low), top = z.end - TZ_FROM, tip = z.y + 1, k = (z.last + 1 - top) / (tip - top), foot = z.last + z.pull.height + 3, L = (r) => tzAt(z, z.lowLeft, r), R = (r) => tzAt(z, z.lowRight, r);
    if (z.y >= z.last) own = true; else {
      const at = (y) => { const q = Math.min(z.last - 1, Math.round(top + (y - top) * k)), d = tzAt(z, z.track, y) - tzAt(z, z.track, q); return { q, l: Math.round(Math.max(L(y), L(q) + d)), r: Math.round(Math.min(R(y), R(q) + d)) }; };
      for (let y = top; y < foot; y++) {
        const e = y < tip ? at(y) : null, x0 = Math.round(L(y)) - (y < z.last - 2 ? 4 : 7), x1 = Math.round(R(y)) + (y < z.last - 2 ? 4 : 7);
        for (let x = x0; x <= x1; x++) if (!e || x < e.l || x > e.r) px(C, x, y, x, y);
        if (!e) continue;
        const n = y + 1 < tip ? at(y + 1) : e, ql = Math.round(L(e.q)), qr = Math.round(R(e.q));
        for (let i = -2; i <= 1; i++) { px(O, ql + i, e.q, e.l + i, y); px(O, qr - i, e.q, e.r - i, y); }
        for (let x = e.l; x < n.l - 1; x++) px(O, ql, e.q, x, y);   // a slanted edge: a row's teeth run on to where the next one's start
        for (let x = e.r; x > n.r + 1; x--) px(O, qr, e.q, x, y);
      }
    }
  } else if (z.y >= z.end) { D.set(sfRGB(z.waist).D.subarray(0, D.length)); own = true; }   // at her waist: the waist picture, whole, with its own pull
  else {
    const O = sfRGB(z.waist), rows = tzOpening(z);
    rows.forEach((r, i) => {
      const a = rows[i + 1] || r;   // a slanted edge: a row's edge runs on to where the next one starts
      const navy = (x) => D[(r.y * TZ_ART.w + x) * 4 + 2] > D[(r.y * TZ_ART.w + x) * 4];
      for (let x = r.lo; x <= r.hi; x++) if (r.y >= z.at.y + 5 || navy(x) || x > r.lo && x < r.hi) px(O, x, r.y, x, r.y);
      if (r.y < z.at.y + 5) { for (const [sx, x] of [[r.ql - 1, r.lo - 1], [r.qr + 1, r.hi + 1]]) if (navy(x)) px(O, sx, r.q, x, r.y); return; }   // the neckline: the fold's dark line on the dress, no teeth
      for (let e = 1; e <= TZ_EDGE; e++) { px(O, r.ql - e, r.q, r.lo - e, r.y); px(O, r.qr + e, r.q, r.hi + e, r.y); }
      for (let x = r.lo; x < a.lo - 1; x++) px(O, r.ql - 1, r.q, x, r.y);
      for (let x = r.hi; x > a.hi + 1; x--) px(O, r.qr + 1, r.q, x, r.y);
    });
  }
  const X = tzPullX(z), Y = z.y;
  if (!own) for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) px(P, i, j, X + i, Y + j);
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
/** Where his hand goes (her knee): a ring of short strokes, blinking gold; held, it fills pink from the top. */
function tzSpot(D, s) {
  if (!s.glow && !s.on) return;
  const n = 96, gold = PC98_RGB[C9.gold], rose = PC98_RGB[C9.rose], seen = new Set(), put = (x, y, q) => { const i = (y * TZ_ART.w + x) * 4; D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; };
  for (let i = 0; i < n; i++) {
    const full = i / n < s.k; if (!full && (i >> 1) % 3 === 2) continue;
    const a = i / n * Math.PI * 2 - Math.PI / 2, x = Math.round(s.x + Math.cos(a) * s.rx), y = Math.round(s.y + Math.sin(a) * s.ry), q = s.on && full ? rose : gold;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const c = (y + dy) * 1000 + x + dx; if (seen.has(c)) continue; seen.add(c); put(x + dx, y + dy, q); }
  }
}
function drawTease(v) {
  const z = v.zip, key = JSON.stringify([sfId(v.img), sfId(v.imgFrom), Math.round((v.k ?? 1) * 32), z && [sfId(z.waist), z.slip, z.y, z.glow], v.say && { ...v.say, t: 0, b: v.say.done ? Math.floor(v.say.t * 2) & 1 : 2 }, v.box, v.plate, Math.round((v.fade || 0) * 64), v.black || '', Math.round((v.dark || 0) * 64), v.spot && [v.spot.on, v.spot.glow, Math.floor(v.spot.k * 96)]]);
  if (key === TZ_KEY && TZ_CV) return { canvas: TZ_CV, box: TZ_BOX };
  TZ_KEY = key; if (!TZ_CV) { TZ_CV = document.createElement('canvas'); TZ_CV.width = 640; TZ_CV.height = 360; }
  if (v.black) {   // before there is anything to see: the caption, and her voice
    setRes(640, 360); CLIP = null; const F = buf('tease', 640, 360); F.I.fill(C9.void); bind(F); TZ_BOX = null; text(v.black, 320, 176, 'head', C9.beige, { align: 'c' }); if (v.say) tzSay(v);
    const ctx = TZ_CV.getContext('2d'), img = ctx.createImageData(640, 360); for (let i = 0; i < 640 * 360; i++) { const q = PC98_RGB[F.I[i] < 0 ? 0 : F.I[i]]; img.data.set([q[0], q[1], q[2], 255], i * 4); }
    ctx.putImageData(img, 0, 0); return { canvas: TZ_CV, box: TZ_BOX };
  }
  // the picture, put together in its own pixels
  const A = sfRGB(v.img), N = TZ_ART.w * TZ_ART.h, D = new Uint8ClampedArray(N * 4); if (A) D.set(A.D.subarray(0, N * 4));
  if (z && A) tzZip(D, z);
  let from = v.imgFrom && (v.k ?? 1) < 1 ? sfRGB(v.imgFrom) : null; const k = (v.k ?? 1) * 64;
  if (from && v.zipFrom) { const c = new Uint8ClampedArray(from.D); tzZip(c, v.zipFrom); from = { D: c }; }   // the zip as the hand left it, into the open picture whole
  if (from) for (let i = 0; i < N; i++) { const x = i % TZ_ART.w, y = (i / TZ_ART.w) | 0; if (SF_BAYER[(y & 7) * 8 + (x & 7)] >= k) { const p = i * 4; D[p] = from.D[p]; D[p + 1] = from.D[p + 1]; D[p + 2] = from.D[p + 2]; } }
  if (v.spot) tzSpot(D, v.spot);
  if (v.dark) { const f = v.dark * 64, q = PC98_RGB[C9.void]; for (let i = 0; i < N; i++) if (SF_BAYER[(((i / TZ_ART.w) | 0) & 7) * 8 + ((i % TZ_ART.w) & 7)] < f) { D[i * 4] = q[0]; D[i * 4 + 1] = q[1]; D[i * 4 + 2] = q[2]; } }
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
