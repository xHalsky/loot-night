// ===========================================================================
// The scene frame (0.200.0; claude/loot-night-scene-frame.md): the opener's look, made to be reused by every cutscene. A memory
// of a 90s dating sim, 640 x 360, her 16 PC-98 colours only: the picture in a framed window (420 x 252 with the frame, the art
// inside is 410 x 242, drawn 1:1), a side panel (when card, her card), a big dialogue window under it, and the answers as a
// menu over the picture. Nothing here knows the opener: the game gives a view model (render/sceneFrameView.ts, prologueView.ts)
// and every field of the cards can be left out (`hide`) so a cutscene shows only what fits.
//   v = { img, imgFrom, k (0..1 dissolve from imgFrom to img, the 8 x 8 Bayer), plate ('LIVING ROOM' or ''),
//         when: { week, day, time, today (0..6), stars: [0..3 x 7], hide: {...} } | null,
//         her:  { portrait: {img, sx, sy}, mood (key of MOOD9), activity, hearts (0..5), goodwill (0..1), gwMarks,
//                 where, hide: {...} } | null,
//         say:  { who, line, n (characters typed), done, t (seconds, the ▶ blinks), sub (a brown line under it) } | null,
//         menu: { title, rows: [text | {text, sub}], sel } | null   (a row's sub: a second line, as her asides' pills; J3),
//         fade (0..1 to void) }
// hide keys: when card: week, day, time, stars; her card: portrait, mood, activity, hearts, goodwill, where.
// Text is the baked atlas only, at 1x: head (Jersey 10, cap 10) for the line and the answers, headL (Jersey 15, cap 15) for the
// clock, tiny (Tiny5, cap 5) for the labels. The heart, the ▶, the moon and the pin are sprites below.
// ===========================================================================
const SF_PICS = new WeakMap(), SF_ART_PIX = 100, SF_FACE_PIX = 101;
/** An image's pixels as they are (RGBA). The pictures keep their own colours: nothing here recolours, re-dithers or matches them
 *  to the game's palette (the AI placeholders' 15 colours are not the game's PC-98 hexes; see the changelog, 0.200.0). */
function sfRGB(img) {
  if (!img) return null; let a = SF_PICS.get(img); if (a) return a;
  const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  a = { w, h, D: g.getImageData(0, 0, w, h).data }; SF_PICS.set(img, a); return a;
}
const SF_BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
const SF_ART = { x: 17, y: 15, w: 410, h: 242 };   // inside the picture window's 5 px frame (12, 10, 420 x 252)
const SF_WIN = { x: 12, y: 10, w: 420, h: 252 };
const SF_WHEN = { x: 440, y: 10, w: 188, h: 98 };
const SF_HER = { x: 440, y: 114, w: 188, h: 148 };
const SF_DLG = { x: 12, y: 270, w: 616, h: 80 };
const SF_MENU = { w: 300, h: 82 };
const SF_STAR = ['.x.', 'xxx', '.x.'];
const SF_HEART7 = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
const SF_MOON = ['..xxx.', '.xx...', 'xx....', 'xx....', 'xx....', '.xx...', '..xxx.'].map((r) => r + '.');
const SF_PIN = ['.xxx.', 'xxxxx', 'xxwxx', 'xxxxx', '.xxx.', '.xxx.', '..x..', '..x..'];
const SF_PLAY = ['x....', 'xx...', 'xxx..', 'xxxx.', 'xxxxx', 'xxxx.', 'xxx..', 'xx...', 'x....'];
let SF_CANVAS = null, SF_KEY = '', SF_HITS = [];
const SF_IDS = new WeakMap(); let SF_NEXT = 1;
/** A picture's id for the cache key (#361): which picture, not only whether there is one. */
const sfId = (img) => { if (!img) return 0; let n = SF_IDS.get(img); if (!n) SF_IDS.set(img, (n = SF_NEXT++)); return n; };

/** A frame of the scene look: ink outer line, tan, cream, brown, ink inner line; a stitched pink rail (2 on, 2 off) along the
 *  top and bottom edges, a 6 x 6 pink stud in each corner. (x, y, w, h) is the whole window, frame included. */
function sfFrame(x, y, w, h, paper) {
  const L = [C9.void, C9.tan, C9.beige, C9.brown, C9.void];
  for (let k = 0; k < 5; k++) frameI(x + k, y + k, w - 2 * k, h - 2 * k, L[k]);
  rectI(x + 5, y + 5, w - 10, h - 10, paper);
  for (let i = 6; i < w - 6; i++) if (((i >> 1) & 1) === 0) { putI(x + i, y + 2, C9.rose); putI(x + i, y + h - 3, C9.rose); }
  for (const [cx, cy] of [[x, y], [x + w - 6, y], [x, y + h - 6], [x + w - 6, y + h - 6]]) {
    rectI(cx, cy, 6, 6, C9.rose); frameI(cx, cy, 6, 6, C9.void); rectI(cx + 2, cy + 2, 2, 2, C9.pink); putI(cx + 1, cy + 1, C9.moon);
  }
}
/** The heart crest on the middle of a picture window's top edge. */
function sfCrest(R) {
  const cx = R.x + R.w / 2;
  rectI(cx - 14, R.y - 5, 28, 10, C9.plum); frameI(cx - 14, R.y - 5, 28, 10, C9.void);   // 5 px above the edge to 4 px into the frame: it never covers the art
  for (const dx of [-11, -10, 8, 9]) putI(cx + dx, R.y - 1, C9.rose);
  sfHeart(cx - 3, R.y - 3, C9.rose, null);
}
/** The place's plate on a picture's top left: plum, a pink edge, cream caps. */
function sfPlate(str, A) {
  const w = measure(str.toUpperCase(), 'head') + 16;
  rectI(A.x + 6, A.y + 6, w, 17, C9.plum); frameI(A.x + 6, A.y + 6, w, 17, C9.void); rectI(A.x + 6, A.y + 6, 3, 17, C9.rose);
  text(str.toUpperCase(), A.x + 14, A.y + 9, 'head', C9.skin);
}
function sfBackdrop() {
  rectI(0, 0, 640, 360, C9.plum);
  for (let y = 0; y < 360; y += 8) for (let x = (y & 8) ? 8 : 0; x < 640; x += 16) putI(x, y, C9.purple);
}
// her card's big heart (B4, #354): 13 x 13, drawn by hand at this size and never scaled. o the outline, f the fill, h a shine
const SF_HEART13 = ['.oooo...oooo.', 'offffo.offffo', 'ofhhffffffffo', 'ofhfffffffffo', 'offfffffffffo', 'offfffffffffo', 'offfffffffffo', '.offfffffffo.', '..offfffffo..', '...offfffo...', '....offfo....', '.....ofo.....', '......o......'];
const sfHeart13 = (x, y, on) => SF_HEART13.forEach((r, j) => [...r].forEach((c, i) => {
  if (c === '.') return;
  putI(x + i, y + j, c === 'o' ? (on ? C9.plum : C9.lilac) : c === 'h' ? (on ? C9.pink : C9.purple) : on ? C9.rose : C9.purple);
}));
const sfHeart = (x, y, col, line = C9.void) => {
  SF_HEART7.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'x') putI(x + i, y + j, col); }));
  if (line != null) { SF_HEART7.forEach((r, j) => [...r].forEach((c, i) => { if (c !== 'x') return; const open = (dx, dy) => (SF_HEART7[j + dy] || '')[i + dx] !== 'x'; if (open(-1, 0) || open(1, 0) || open(0, -1) || open(0, 1)) putI(x + i, y + j, line); })); }
};

/** The whole picture, one frame. Returns { canvas, hits }. */
function drawSceneFrame(v) {
  const key = JSON.stringify([sfId(v.img), sfId(v.imgFrom), Math.round((v.k ?? 1) * 32), v.plate, v.when, v.her && { ...v.her, portrait: v.her.portrait && sfId(v.her.portrait.img) }, v.say && { ...v.say, t: 0, blink: v.say.done ? Math.floor(v.say.t * 2) & 1 : 0 }, v.menu, Math.round((v.fade || 0) * 16)]);
  if (key === SF_KEY && SF_CANVAS) return { canvas: SF_CANVAS, hits: SF_HITS };
  SF_KEY = key;
  if (!SF_CANVAS) { SF_CANVAS = document.createElement('canvas'); SF_CANVAS.width = 640; SF_CANVAS.height = 360; }
  setRes(640, 360); CLIP = null;
  const F = buf('sceneframe', 640, 360); F.I.fill(0); bind(F);
  const hits = []; let portrait = null;
  sfBackdrop();

  // ---- the picture window
  sfFrame(SF_WIN.x, SF_WIN.y, SF_WIN.w, SF_WIN.h, C9.plum);
  const A = sfRGB(v.img), B = v.imgFrom ? sfRGB(v.imgFrom) : null, k = v.k ?? 1;
  for (let j = 0; j < SF_ART.h; j++) for (let i = 0; i < SF_ART.w; i++) F.I[(SF_ART.y + j) * 640 + SF_ART.x + i] = A ? SF_ART_PIX : C9.void;   // the picture's own pixels go in at the end, under the menu
  sfCrest(SF_WIN);
  if (v.plate) sfPlate(v.plate, SF_ART);

  // ---- the when card
  if (v.when) {
    const W = v.when, hd = W.hide || {}, R = SF_WHEN;
    sfFrame(R.x, R.y, R.w, R.h, C9.plum);
    if (!hd.week) text(W.week, R.x + 12, R.y + 10, 'tiny', C9.lilac);
    spr(R.x + R.w - 17, R.y + 9, SF_MOON, { x: C9.moon });
    const cx = R.x + R.w / 2;
    if (!hd.day) text(W.day.toUpperCase(), cx, R.y + 12, 'head', C9.skin, { align: 'c' });
    if (!hd.time) text(W.time, cx, R.y + 26, 'headL', C9.rose, { align: 'c' });
    if (!hd.stars) {
      const cw = 21, gap = 2, x0 = R.x + Math.round((R.w - (7 * cw + 6 * gap)) / 2), y0 = R.y + 58;
      'MTWTFSS'.split('').forEach((d, i) => {
        const x = x0 + i * (cw + gap), today = i === W.today, n = (W.stars || [])[i] | 0;
        rectI(x, y0, cw, 28, today ? C9.rose : C9.purple); frameI(x, y0, cw, 28, today ? C9.pink : C9.plum);
        text(d, x + cw / 2 + 1, y0 + 5, 'tiny', today ? C9.plum : C9.lilac, { align: 'c' });
        for (let s = 0; s < 3; s++) spr(x + 3 + s * 6, y0 + 17, SF_STAR, { x: s < n ? C9.gold : today ? C9.pink : C9.plum });
      });
    }
  }

  // ---- her card
  if (v.her) {
    const H = v.her, hd = H.hide || {}, R = SF_HER;
    sfFrame(R.x, R.y, R.w, R.h, C9.beige);
    rectI(R.x + 5, R.y + 5, R.w - 10, 28, C9.rose); rectI(R.x + 5, R.y + 32, R.w - 10, 1, C9.pink);
    const [mc, mw] = MOOD9[H.mood] || MOOD9.happy;
    let nx = R.x + 12;
    if (!hd.portrait) {
      const px = R.x + 10, py = R.y + 8;
      rectI(px - 1, py - 1, 42, 42, C9.void); frameI(px - 2, py - 2, 44, 44, C9.moon);
      portrait = H.portrait && sfRGB(H.portrait.img) ? { x: px, y: py, sx: H.portrait.sx, sy: H.portrait.sy } : null;
      if (portrait) for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) putI(px + i, py + j, SF_FACE_PIX);
      nx = R.x + 59;
    }
    const bw = text('JESSIE', nx, R.y + 9, 'head', C9.plum); sfHeart(nx + bw + 7, R.y + 12, C9.rose);
    if (!hd.mood) {
      const pw = measure(mw, 'tiny') + 14, px = R.x + R.w - 9 - pw;
      rectI(px, R.y + 9, pw, 16, C9.plum); frameI(px, R.y + 9, pw, 16, C9.void); text(mw, px + pw / 2 + 1, R.y + 14, 'tiny', mc, { align: 'c' });
    }
    let y = R.y + 40;
    if (!hd.activity) { text('Activity', nx, y + 1, 'tiny', C9.brown); text(H.activity, nx, y + 11, 'head', C9.plum); }
    y = R.y + 61; rule9(R.x + 9, y, R.w - 18, C9.tan, C9.beige);
    // two rows (Mood, Goodwill) centred between this rule and the footer's (B4, #354: labels in the dialogue's face, hand-pixelled 13 x 13
    // hearts on a 24 px pitch, a 9 px bar the hearts' width; the 57 px between the rules are 62 to 118 below the card's top)
    const rowH = [hd.hearts ? 0 : 13, hd.goodwill ? 0 : 11].filter(Boolean), GAP = 12, total = rowH.reduce((a, b) => a + b, 0) + (rowH.length - 1) * GAP;
    y = R.y + 62 + Math.round((57 - total) / 2); const lx = R.x + 10, bx = R.x + 68, HP = 24, bww = 4 * HP + 13;
    if (!hd.hearts) {
      text('Mood', lx, y + 2, 'head', C9.brown);
      for (let i = 0; i < 5; i++) sfHeart13(bx + i * HP, y, i < H.hearts);
      y += 13 + GAP;
    }
    if (!hd.goodwill) { text('Goodwill', lx, y + 1, 'head', C9.brown); bar9(bx, y + 1, bww, H.goodwill, C9.gold, H.gwMarks || [], 9); y += 11 + GAP; }
    y = R.y + R.h - 29; rule9(R.x + 9, y, R.w - 18, C9.tan, C9.beige);
    if (!hd.where) {
      spr(R.x + 11, y + 9, SF_PIN, { x: C9.crimson, w: C9.moon });
      text(H.where, R.x + 24, y + 8, 'head', C9.plum);
    }
  }

  // ---- the dialogue window
  if (v.say) {
    const S0 = v.say, R = SF_DLG;
    sfFrame(R.x, R.y, R.w, R.h, C9.beige);
    const lines = sfWrap(S0.line || '', R.w - 40), done = S0.done;
    let left = S0.n ?? 1e9;
    lines.slice(0, 2).forEach((l, i) => {
      const s = left >= l.length + 1 ? l : l.slice(0, Math.max(0, left)); left -= l.length + 1;
      if (s) text(s, R.x + 18, R.y + 17 + i * 21, 'head', C9.plum);
    });
    for (let i = 0; i < 2; i++) rule9(R.x + 12, R.y + 34 + i * 21, R.w - 24, C9.tan, C9.beige);   // the lined paper: two dotted rules, a line to a rule
    if (S0.sub) text(S0.sub, R.x + 18, R.y + 17 + 21, 'head', C9.brown);
    // her name on the pink tab, overlapping the window's top left
    rectI(30, 258, 92, 18, C9.rose); frameI(30, 258, 92, 18, C9.void); rectI(31, 259, 90, 1, C9.skin);
    sfHeart(36, 264, C9.void, null); text(S0.who || 'Jessie', 48, 262, 'head', C9.plum);
    if (done && !S0.sub && (Math.floor(S0.t * 2) & 1) === 0) spr(R.x + R.w - 28, R.y + R.h - 22, SF_PLAY, { x: C9.rose });
  }

  // ---- the answers, a menu over the picture
  if (v.menu) {
    const M = v.menu, mh = 18 + M.rows.length * 32, mx = SF_ART.x + Math.round((SF_ART.w - SF_MENU.w) / 2), my = SF_ART.y + SF_ART.h - 24 - mh;   // two rows: SF_MENU.h
    rectI(mx + 4, my + 4, SF_MENU.w, mh, C9.void);   // the hard ink drop shadow
    sfFrame(mx, my, SF_MENU.w, mh, C9.beige);
    rectI(mx + 12, my - 14, 54, 15, C9.plum); frameI(mx + 12, my - 14, 54, 15, C9.void); rectI(mx + 13, my, 52, 1, C9.plum);
    text(M.title || 'YOU', mx + 39, my - 11, 'head', C9.skin, { align: 'c' });
    M.rows.forEach((r, i) => {
      const x = mx + 8, y = my + 11 + i * 32, sel = i === M.sel;
      rectI(x, y, 284, 28, sel ? C9.rose : C9.moon); frameI(x, y, 284, 28, sel ? C9.void : C9.tan);
      if (sel) sfHeart(x + 9, y + 11, C9.void, null); else text(String(i + 1), x + 10, y + 9, 'head', C9.brown);
      if (typeof r === 'string') text(r, x + 30, y + 9, 'head', C9.plum);
      else { text(r.text, x + 30, y + 5, 'head', C9.plum); if (r.sub) text(r.sub, x + 30, y + 19, 'tiny', C9.purple); }   // the answer and its trade (J3)
      hits.push({ x, y, w: 284, h: 28, act: 'prologueChoice', arg: String(i), tip: '' });
    });
  }

  if (v.fade) { const f = v.fade * 64; for (let j = 0; j < 360; j++) for (let i = 0; i < 640; i++) if (SF_BAYER[(j & 7) * 8 + (i & 7)] < f) F.I[j * 640 + i] = C9.void; }
  const ctx = SF_CANVAS.getContext('2d'), img = ctx.createImageData(640, 360), D = img.data, PA = sfRGB(v.img), PB = v.imgFrom ? sfRGB(v.imgFrom) : null, PF = portrait && sfRGB(v.her.portrait.img);
  for (let i = 0; i < 640 * 360; i++) {
    const c = F.I[i], p = i * 4, x = i % 640, y = (i / 640) | 0;
    if (c === SF_ART_PIX) {   // the picture, 1:1; during the swap the 8 x 8 Bayer decides, pixel by pixel, which of the two shows
      const ax = x - SF_ART.x, ay = y - SF_ART.y, src = !PB || k >= 1 || SF_BAYER[(ay & 7) * 8 + (ax & 7)] < k * 64 ? PA : PB, q = (ay * src.w + ax) * 4;
      D[p] = src.D[q]; D[p + 1] = src.D[q + 1]; D[p + 2] = src.D[q + 2]; D[p + 3] = 255; continue;
    }
    if (c === SF_FACE_PIX) { const q = ((portrait.sy + y - portrait.y) * PF.w + portrait.sx + x - portrait.x) * 4; D[p] = PF.D[q]; D[p + 1] = PF.D[q + 1]; D[p + 2] = PF.D[q + 2]; D[p + 3] = 255; continue; }
    const q = PC98_RGB[c < 0 ? 0 : c]; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  SF_HITS = hits;
  return { canvas: SF_CANVAS, hits };
}
// a line broken at word ends to fit a width, in the dialogue face
function sfWrap(str, maxW) {
  const words = str.split(' '), lines = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (measure(n, 'head') > maxW && cur) { lines.push(cur); cur = w; } else cur = n; }
  if (cur) lines.push(cur); return lines;
}
