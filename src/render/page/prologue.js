// ===========================================================================
// The opener (#271; claude/loot-night-prologue.md section 1): a short visual novel before the desk, full frame 640 x 360.
// The living room, her on the couch (prologue_img.js: she smiles or raises an eyebrow, open-eyed or mid-blink, flat 2D in
// her 16 colours, tools/morning2d/prologue.py), her TV's light flickering on the left, and across the bottom her beige
// paper window (the morning's): her name on the pink tab, the caption in its top row, the line typed in, her pink
// answer pills, a pink ▶ that blinks when a line is done. The game gives the line and when to blink (render/prologueView.ts).
// ===========================================================================
const PROLOGUE_IDX = {};
const PROLOGUE_READY = typeof PROLOGUE_SRC === 'undefined' ? Promise.resolve() : Promise.all(Object.entries(PROLOGUE_SRC).map(([k, src]) => new Promise((res) => {
  const im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, 640, 360).data, a = new Uint8Array(640 * 360), key = new Map(PC98_RGB.map((q, i) => [(q[0] << 16) | (q[1] << 8) | q[2], i]));
    for (let i = 0; i < a.length; i++) a[i] = key.get((d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]) ?? 0;
    PROLOGUE_IDX[k] = a; res();
  };
  im.onerror = () => res(); im.src = src;
})));
// the TV's flicker: one step up the ramp, in a checker, over the left of the room (never on her skin, hair's sheen or the lamps)
const PRO_LIGHTER = { 0: 1, 1: 2, 2: 3, 4: 14 };
const PRO_BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
let PROLOGUE_CANVAS = null, PROLOGUE_KEY = '';
const PRO_WIN = { x: 10, y: 284, w: 620, h: 68 };
/** v: { pic: 'smile' | 'brow', blink, flick (0..2), caption, who, line (the whole line), n (characters typed), done, choices: [text] | null,
 *  hot (-1 or the choice under the pointer), t (seconds, for the ▶), fade (0..1 to void), testers (the Skip intro button's text or '') } */
function drawPrologueLive(v) {
  const key = JSON.stringify([v.pic, v.blink, v.flick, v.caption, v.who, v.line, v.n, v.done, v.choices, v.hot, v.done ? Math.floor(v.t * 2) & 1 : 0, Math.round((v.fade || 0) * 16)]);
  if (key === PROLOGUE_KEY && PROLOGUE_CANVAS) return { canvas: PROLOGUE_CANVAS, hits: PROLOGUE_HITS };
  PROLOGUE_KEY = key;
  if (!PROLOGUE_CANVAS) { PROLOGUE_CANVAS = document.createElement('canvas'); PROLOGUE_CANVAS.width = 640; PROLOGUE_CANVAS.height = 360; }
  setRes(640, 360); CLIP = null;
  const F = buf('prologue', 640, 360); F.I.fill(0); bind(F);
  const src = PROLOGUE_IDX['prologue_' + v.pic + (v.blink ? '_blink' : '')] || PROLOGUE_IDX.prologue_smile;
  if (src) F.I.set(src);
  if (v.flick && src) {   // the TV's light, a step up in a checker on the left side of the room
    for (let y = 0; y < 262; y++) for (let x = 0; x < 250 - y * 0.3; x++) {
      if (((x + y) & 1) === (v.flick & 1)) { const i = y * 640 + x, up = PRO_LIGHTER[F.I[i]]; if (up != null) F.I[i] = up; }
    }
  }
  const hits = [], { x, y, w, h } = PRO_WIN;
  win9(x, y, w, h);
  tab9(x + 10, y - 9, v.who || 'Babe');
  if (v.caption) text(v.caption, x + w - 10, y + 5, 'tiny', C9.brown, { align: 'r' });
  // the line, typed in (the whole line is laid out first so the words do not jump as it types)
  const lines = wrap9(v.line || '', w - 28);
  let left = v.n ?? 1e9;
  lines.slice(0, 3).forEach((l, k) => {
    const s = left >= l.length + 1 ? l : l.slice(0, Math.max(0, left)); left -= l.length + 1;
    if (s) text(s, x + 12, y + 18 + k * 11, 'tiny', C9.plum);
  });
  if (v.choices && v.done) {
    let px = x + 12; const py = y + h - 24;
    v.choices.forEach((c, i) => {
      const pw = measure(c, 'tiny') + 12;
      pill9(px, py, pw, 15, c, '', { hover: v.hot === i });
      hits.push({ x: px, y: py, w: pw, h: 15, act: 'prologueChoice', arg: String(i), tip: '' });
      px += pw + 8;
    });
  } else if (v.done) {   // the pink ▶: a line is done
    if ((Math.floor(v.t * 2) & 1) === 0) spr(x + w - 18, y + h - 16, ['x..', 'xx.', 'xxx', 'xx.', 'x..'], { x: C9.rose });
  }
  if (v.fade) { const f = v.fade * 64; for (let j = 0; j < 360; j++) for (let i = 0; i < 640; i++) if (PRO_BAYER[(j & 7) * 8 + (i & 7)] < f) F.I[j * 640 + i] = C9.void; }
  const ctx = PROLOGUE_CANVAS.getContext('2d'), img = ctx.createImageData(640, 360), D = img.data;
  for (let i = 0; i < 640 * 360; i++) { const q = PC98_RGB[F.I[i] < 0 ? 0 : F.I[i]], p = i * 4; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  PROLOGUE_HITS = hits;
  return { canvas: PROLOGUE_CANVAS, hits };
}
let PROLOGUE_HITS = [];
