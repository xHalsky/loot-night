// ===========================================================================
// Her sticky note (J4, 0.234.0; docs/design/evenings.md §3): a small square of her pink paper stuck on the monitor's top bezel,
// left of the webcam; a click zooms it to a card over the middle of the screen (stepped, no alpha), her line in the dialogue
// face, "J" in the corner. Her PC-98 16 only. Both tilt a little, drawn in pixels (a rotated rectangle rasterised, never a
// rotated bitmap); the words stay straight. Full frame, see-through elsewhere (main.ts lays it over the desk).
//   v = { state: 'stuck' | 'open', k (0..1, the zoom, stepped by the caller), text }
// ===========================================================================
let NOTE_CANVAS = null, NOTE_HITS = [];
const NOTE_AT = { x: 200, y: 2, w: 14, h: 14 };      // on the bezel's top edge (grid y 3 to 7), its lower half over the screen's top
const NOTE_CARD = { x: 240, y: 120, w: 160, h: 120 }; // the card: the middle of the 640 x 360 frame
const NOTE_TILT = { small: 0.16, card: -0.025 };     // radians: the small note leans right (a pixel step at its corners), the card left about 4 px across

// her paper: a w x h rectangle turned by a, its pixels where the turned rectangle covers their centres; the edge (a pixel
// inside with a 4-neighbour outside) a darker pink; an ink shadow 2 px down and right
function notePaper(x, y, w, h, a, o = {}) {
  const cx = x + w / 2, cy = y + h / 2, c = Math.cos(a), s = Math.sin(a), pad = Math.ceil(Math.abs(s) * Math.max(w, h) / 2) + 1;
  const inside = (px, py) => { const dx = px + 0.5 - cx, dy = py + 0.5 - cy, u = dx * c + dy * s, v = -dx * s + dy * c; return Math.abs(u) <= w / 2 && Math.abs(v) <= h / 2; };
  const x0 = Math.floor(x - pad), x1 = Math.ceil(x + w + pad), y0 = Math.floor(y - pad), y1 = Math.ceil(y + h + pad), sh = o.shadow ?? 2;
  if (sh) for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) if (inside(px, py)) putI(px + sh, py + sh, C9.void);
  for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
    if (!inside(px, py)) continue;
    const edge = !inside(px - 1, py) || !inside(px + 1, py) || !inside(px, py - 1) || !inside(px, py + 1);
    putI(px, py, edge ? C9.rose : C9.pink);
  }
}
function drawNote(v) {
  if (!NOTE_CANVAS) { NOTE_CANVAS = document.createElement('canvas'); NOTE_CANVAS.width = 640; NOTE_CANVAS.height = 360; }
  setRes(640, 360); CLIP = null;
  const F = buf('note', 640, 360); F.I.fill(-1); bind(F);
  NOTE_HITS = [];
  const A = NOTE_AT, B = NOTE_CARD;
  if (v.state === 'stuck') {
    notePaper(A.x, A.y, A.w, A.h, NOTE_TILT.small, { shadow: 1 });   // hover: the pointer says it (can click); the paper stays
    // a few unreadable scribbles
    [[3, 4, 8], [3, 7, 7], [3, 10, 5]].forEach(([dx, dy, l]) => { for (let i = 0; i < l; i++) if ((i * 7 + dy) % 5 !== 3) putI(A.x + dx + i, A.y + dy + (i > 4 ? 1 : 0), C9.rose); });
    NOTE_HITS.push({ x: A.x - 2, y: A.y - 2, w: A.w + 4, h: A.h + 4, act: 'noteOpen', arg: '', tip: '' });
  } else {
    const k = Math.max(0, Math.min(1, v.k ?? 1)), L = (p, q) => Math.round(p + (q - p) * k);
    const x = L(A.x, B.x), y = L(A.y, B.y), w = L(A.w, B.w), h = L(A.h, B.h);
    notePaper(x, y, w, h, NOTE_TILT.small + (NOTE_TILT.card - NOTE_TILT.small) * k);
    if (k >= 1) {
      rectI(B.x + B.w / 2 - 18, B.y - 4, 36, 9, C9.beige); frameI(B.x + B.w / 2 - 18, B.y - 4, 36, 9, C9.tan);   // a strip of tape
      const words = String(v.text || '').replace(/\s+J$/, ''), lines = sfWrap(words, B.w - 32).slice(0, 4);
      const top = B.y + Math.round((B.h - 14 * lines.length) / 2) - 4;
      lines.forEach((l, i) => text(l, B.x + 16, top + i * 14, 'head', C9.plum));
      text('J', B.x + B.w - 24, B.y + B.h - 26, 'headL', C9.rose);
    }
    NOTE_HITS.push({ x: 0, y: 0, w: 640, h: 360, act: 'noteClose', arg: '', tip: '' });   // another click anywhere closes it
  }
  const ctx = NOTE_CANVAS.getContext('2d'), img = ctx.createImageData(640, 360), D = img.data;
  for (let i = 0; i < 640 * 360; i++) { const c = F.I[i], p = i * 4; if (c < 0) { D[p + 3] = 0; continue; } const q = PC98_RGB[c]; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  return { canvas: NOTE_CANVAS, hits: NOTE_HITS, at: NOTE_AT, card: NOTE_CARD };
}
