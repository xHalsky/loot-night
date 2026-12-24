// ===========================================================================
// The big teases (claude/loot-night-big-teases.md): one picture of her, through his eyes, over the whole screen in the couch scene's frame (sceneframe.js: the
// dotted plum, the stitched border, the heart crest, the place's plate; no cards); her words in a small paper window on the picture.
// Monday's zip is two pictures, a pull and an edge: the open one shows inside the opening, the closed one outside it, and along the opening run the open
// picture's own teeth and fold (a strip, 5 px out from her back, mirrored on the left). Nothing is scaled and no colour is mixed.
//   v = { img, imgFrom (606 x 330), k (0..1, the 8 x 8 Bayer from imgFrom to img), zip: { open, pull, teeth, y (the pull's row), row0, track, left, right,
//         at: {x, y}, end, glow (0 none, 1 gold) } | null, zipFrom (the same, on imgFrom), say: { who, line, n, done, t, more (a ▶ when done) } | null,
//         box: { x, y }, plate, fade, dark (0..1: the picture alone goes dark, her words stay), spot: { x, y, rx, ry, k (0..1 held), on, glow } | null }
//   (zip, spot: in the picture's pixels; box: on the 640 x 360)
// ===========================================================================
const TZ_LINE = 2, TZ_HANG = 8;   // the strip's dark line; the pull hangs from this row of it (main.ts zipHitAt knows it too)
let TZ_CV = null, TZ_KEY = '', TZ_BOX = null;
const TZ_W = 192, TZ_WIN = { x: 12, y: 10, w: 616, h: 340 }, TZ_ART = { x: 17, y: 15, w: 606, h: 330 };
/** The opening at the pull's row y: per grid row its first and last column. A V that fills out as the pull goes down, never past the open picture's back. */
function tzOpening(z) {
  const tip = z.y + 2, top = z.at.y + 2, p = Math.max(0, Math.min(1, (tip - top) / (z.end + 2 - top))), out = [];
  if (p <= 0) return out;
  const at = (a, r) => a[Math.max(0, Math.min(a.length - 1, r - z.row0))], g = p ** 0.6, e = 1.15 + p * 1.1, L = (at(z.track, top) - at(z.left, top)) * g, R = (at(z.right, top) - at(z.track, top)) * g;
  for (let y = z.row0; y < tip; y++) { const m = at(z.track, y), w = 1 - Math.max(0, (y - top) / (tip - top)) ** e; out.push({ y, lo: Math.round(Math.max(m - L * w, at(z.left, y))), hi: Math.round(Math.min(m + R * w, at(z.right, y))) }); }
  return out;
}
const tzPullX = (z) => Math.round(z.track[Math.max(0, Math.min(z.track.length - 1, z.y + TZ_HANG - z.row0))] - z.track[0]) + z.at.x;
function tzZip(D, z) {
  const O = sfRGB(z.open), P = sfRGB(z.pull), E = sfRGB(z.teeth), px = (S, sx, sy, x, y) => { const s = (sy * S.w + sx) * 4, d = (y * TZ_ART.w + x) * 4; if (S.D[s + 3] < 128) return; D[d] = S.D[s]; D[d + 1] = S.D[s + 1]; D[d + 2] = S.D[s + 2]; };
  const rows = tzOpening(z);
  rows.forEach((r, i) => {
    const a = rows[i + 1] || r, e = r.y % E.h, navy = (x) => D[(r.y * TZ_ART.w + x) * 4 + 2] > D[(r.y * TZ_ART.w + x) * 4];   // a slanted edge: a row's edge runs on to where the next one starts
    for (let x = r.lo; x <= r.hi; x++) px(O, x, r.y, x, r.y);
    if (r.y < z.at.y + 5) { for (const x of [r.lo - 1, r.hi + 1]) if (navy(x)) px(E, TZ_LINE, e, x, r.y); return; }   // the neckline: the fold's dark line on the dress, no teeth
    for (let k = 0; k < E.w; k++) { px(E, k, e, r.lo - 1 - k, r.y); px(E, k, e, r.hi + 1 + k, r.y); }
    for (let x = r.lo; x < a.lo - 1; x++) px(E, 0, e, x, r.y);
    for (let x = r.hi; x > a.hi + 1; x--) px(E, 0, e, x, r.y);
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
  const z = v.zip, key = JSON.stringify([sfId(v.img), sfId(v.imgFrom), Math.round((v.k ?? 1) * 32), z && [sfId(z.open), z.y, z.glow], v.say && { ...v.say, t: 0, b: v.say.done ? Math.floor(v.say.t * 2) & 1 : 2 }, v.box, v.plate, Math.round((v.fade || 0) * 64), Math.round((v.dark || 0) * 64), v.spot && [v.spot.on, v.spot.glow, Math.floor(v.spot.k * 96)]]);
  if (key === TZ_KEY && TZ_CV) return { canvas: TZ_CV, box: TZ_BOX };
  TZ_KEY = key; if (!TZ_CV) { TZ_CV = document.createElement('canvas'); TZ_CV.width = 640; TZ_CV.height = 360; }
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
