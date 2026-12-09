// ---- a still (#256; claude/loot-night-gaoler-gate.md 6.3, 6.6; data/stills.ts, systems/stills.ts): a hand-drawn picture over
// the battle area, drawn 1:1 (it is already the battle area's size, in the palette), and its card in the bottom band. One
// component for every still: the Gaoler's thrown-out one plays inside his scene (fallen.js thrownScreen), the others on their
// own clock (stillPlay). Until a picture has loaded a dark stand-in shows; the card still reads.

// a picture's pixels as palette indices, once per image (exact: it is in the palette; nearest if a pixel is not)
const STILL_IDX = new Map();
function stillIdx(img) {
  if (!img) return null;
  let idx = STILL_IDX.get(img);
  if (idx) return idx;
  const c = document.createElement('canvas'); c.width = BA_W; c.height = GS_H;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0);
  const D = g.getImageData(0, 0, BA_W, GS_H).data, near = new Map();
  idx = new Int16Array(BA_W * GS_H);
  for (let i = 0; i < idx.length; i++) {
    const key = (D[i * 4] << 16) | (D[i * 4 + 1] << 8) | D[i * 4 + 2];
    let p = near.get(key);
    if (p == null) { let best = 1e9; p = 0; PAL_RGB.forEach((c2, j) => { const d = (c2[0] - D[i * 4]) ** 2 + (c2[1] - D[i * 4 + 1]) ** 2 + (c2[2] - D[i * 4 + 2]) ** 2; if (d < best) { best = d; p = j; } }); near.set(key, p); }
    idx[i] = p;
  }
  STILL_IDX.set(img, idx);
  return idx;
}

// the card: three lines in the bottom band (the bottom 16%, the full width), leather with a bronze moulding on top; the title
// in the carved capitals, the line in moon, the last in crimson. k: it rises into the band (0 to 1).
function stillCard(card, k) {
  if (!card || k <= 0) return;
  const h = STILL_CARD_H_PAGE, rise = Math.round((1 - k * k * (3 - 2 * k)) * (h + 4)), y = H - h + rise;
  plateU(0, y, W, h, { mat: M_UMBER, top: 0.2, bot: 0.1, hi: 0.32, lo: 0.04, square: true });
  for (let i = 0; i < W; i++) { putI(i, y, P.u3); putI(i, y + 1, (i & 1) ? P.u5 : P.u4); putI(i, y + 2, P.u2); }   // the bronze moulding
  if (!card[0] && !card[2]) { text(card[1], W / 2, y + Math.round(h / 2) - 1, 'tiny', P.moon, { align: 'c', shadow: P.void }); return; }   // one line (the week-one map's): centred in the band
  const M = typeMask(card[0], '14px cz', { ls: 1 });
  flTitle(card[0], W / 2, y + 3 - M.pad, 1, 14);   // the cap height's top at the band's 4th row
  text(card[1], W / 2, y + 20, 'tiny', P.moon, { align: 'c', shadow: P.void });
  text(card[2], W / 2, y + 28, 'tiny', P.crimson, { align: 'c', shadow: P.void });
}
let STILL_CARD_H_PAGE = 37;   // the game sets it (T.STILL_CARD_H)
// A read panel's ▼ (#300, claude/loot-night-read-panels.md): the card waits for a click. 7 x 4, gold (what you can tap now),
// 4 px in from the card's bottom right; it blinks (rd.arrow: the game times it). rd.hint: the save's first card, a dim
// "click" to its left.
const READ_ARROW = ['xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
function readArrow(rd, right, bottom) {
  if (!rd) return;
  const x = right - 4 - 7, y = bottom - 4 - 4;
  if (rd.arrow) spr(x, y, READ_ARROW, { x: P.gold });
  if (rd.hint) text('click', x - 4, y - 2, 'tiny', P.s4, { align: 'r' });
}

/** The still over the whole battle area: the picture (or a dark stand-in), its card, black over both (veil 0 to 1).
 *  hits: what a click does (a skip, when it may). */
function stillScreen(ctx, id, img, card, veil, cardK, hits, rd = null) {
  setRes(BA_W, GS_H); CX = 167;
  const F = buf('still', BA_W, GS_H); clearFrame(F); bind(F); MAT = M_STONE; EMI = 0; TAG = 0; DXV = 0; CLIP = null;
  const idx = stillIdx(img);
  if (idx) F.I.set(idx); else for (let i = 0; i < W * H; i++) F.I[i] = ((i % W) + ((i / W) | 0)) % 9 ? P.void : P.s1;   // not loaded yet
  stillCard(card, cardK);
  if (cardK >= 1) readArrow(rd, W, H);   // the card is up and waits for a click
  if (veil > 0) for (let i = 0; i < W * H; i++) { const x = i % W, y = (i / W) | 0; if (veil * 1.02 > BAYER8[((y & 7) << 3) | (x & 7)]) F.I[i] = P.void; }
  composeInto(ctx, F, { lights: [], ambient: [1, 1, 1], tint: 0, vig: 0 }, 0);
  return hits;
}
/** A still on its own clock (systems/stills.ts): st { id, t, skip, B (T.STILL, out: when its card was read), img, card, canSkip, rd }. */
function stillPlay(ctx, st) {
  const B0 = st.B, ts = st.t;
  const k = clamp((ts - B0.black) / B0.in), card = clamp((ts - B0.card) / B0.cardSec);
  const veil = 1 - k + clamp((ts - B0.out) / B0.outSec);   // B0.out: when the card was read (the game sets it)
  return stillScreen(ctx, st.id, st.img, st.card, clamp(veil), card, st.canSkip ? [{ x: 0, y: 0, w: BA_W, h: GS_H, act: 'stillSkip', arg: '', tip: '' }]   /* #301: the battle area's own size, not W and H (the last frame drawn sets those: the panel's 140 x 232 left a hit that missed the right 194 px) */ : [], st.rd);
}
