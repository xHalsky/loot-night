// ===========================================================================
// The night's end (#205; one question each since #643): the night's end and the morning as one pair in her PC-98 dating-sim look
// (her panel's 16 colours, its bevelled windows, Tiny5 and the head face). The night is a small plum window beside her, asleep (the couch, or the
// night sky); the morning (morning.js) is her beige paper over the bed CG. Both speak the same grammar: a pink name tab with
// a heart over the window, the head line, sections with a heart bullet in rose, the stars as medallions (gold on a
// rose disc when earned, a hollow outline when missed), status rows with dotted leaders, and her pink button.
// ===========================================================================

// ---------------------------------------------------------------- the pair's kit
/** A five-point star, centred, outer radius r (inner 0.42 r), pointing up: fill, a 1 px edge where it meets the
 *  outside, a shine at its top. fill -1: the outline only. */
function star9r(cx, cy, r, fill, edge, shine) {
  const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k & 1 ? r * 0.42 : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  const inside = (x, y) => { let c = false; for (let i = 0, j = 9; i < 10; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1), y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!inside(x + 0.5, y + 0.5)) continue;
    const e = !inside(x + 1.5, y + 0.5) || !inside(x - 0.5, y + 0.5) || !inside(x + 0.5, y + 1.5) || !inside(x + 0.5, y - 0.5);
    if (e) putI(x, y, edge); else if (fill >= 0) putI(x, y, fill);
  }
  if (shine != null && fill >= 0 && r >= 4) { putI(Math.round(cx), Math.round(cy - r * 0.55), shine); if (r >= 7) putI(Math.round(cx) - 1, Math.round(cy - r * 0.3), shine); }
}
/** A small star, hand-placed (7 x 6; a rasterised star under 8 px reads as a blob), centred on cx, cy. */
const STAR_SM9 = ['...x...', '..xxx..', 'xxxxxxx', '.xxxxx.', '.xx.xx.', 'x.....x'];
function starSm9(cx, cy, fill, edge) {
  const x0 = Math.round(cx) - 3, y0 = Math.round(cy) - 3;
  STAR_SM9.forEach((r, j) => [...r].forEach((c, i) => {
    if (c !== 'x') return;
    const e = j === 0 || i === 0 || i === 6 || r[i - 1] !== 'x' || r[i + 1] !== 'x' || (STAR_SM9[j + 1] && STAR_SM9[j + 1][i] !== 'x') || j === 5;
    if (e) putI(x0 + i, y0 + j, edge); else if (fill >= 0) putI(x0 + i, y0 + j, fill);
  }));
  if (fill >= 0) putI(x0 + 3, y0 + 2, C9.moon);
}
/** A disc (a filled circle) with a 1 px ring. */
function disc9(cx, cy, r, fill, ring) {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d > r) continue;
    putI(x, y, d > r - 1.2 ? ring : fill);
  }
}
/** A star's medallion: earned, a gold star on a rose disc with a gold ring (a pale lip on top); missed, the star's
 *  outline on a dark disc. r: the disc's radius. pop: 0..1 its landing (it swells to 1.3 and settles). night: on the
 *  plum window (darker rings), else on her beige paper. */
function medal9(cx, cy, r, got, o = {}) {
  const pop = o.pop == null ? 1 : o.pop, s = pop >= 1 ? 1 : pop < 0.6 ? 1.3 * (pop / 0.6) : 1.3 - 0.3 * ((pop - 0.6) / 0.4);
  if (s <= 0) return;
  const R = Math.max(2, r * s), night = !!o.night;
  if (got) {
    disc9(cx, cy, R + 1, -1, night ? C9.void : C9.plum);
    disc9(cx, cy, R, C9.rose, C9.gold);
    if (R >= 9) for (let x = Math.floor(cx - R * 0.6); x <= cx + R * 0.6; x++) putI(x, Math.round(cy - R + 1), C9.moon);
    if (R < 8) starSm9(cx, cy, C9.gold, C9.brown); else star9r(cx, cy + R * 0.06, R * 0.72, C9.gold, C9.brown, C9.moon);
  } else {
    disc9(cx, cy, R, night ? C9.plum : C9.beige, night ? C9.purple : C9.tan);
    if (R < 8) starSm9(cx, cy, -1, night ? C9.purple : C9.tan); else star9r(cx, cy + R * 0.06, R * 0.72, -1, night ? C9.purple : C9.tan);
  }
}
/** Four twinkles round an earned medallion, taking turns (t: seconds). */
function twinkle9(cx, cy, r, t, seed) {
  for (let k = 0; k < 4; k++) {
    const ph = t * 1.3 + k / 4 + seed * 0.37, n = Math.floor(ph), f = ph - n, a = (n * 2.39 + k * 1.57 + seed) % (Math.PI * 2), d = r + 3 + ((n * 7 + k) % 4);
    const x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d), sz = f < 0.25 ? 1 : f < 0.55 ? 2 : f < 0.8 ? 1 : 0;
    if (!sz) continue;
    putI(x, y, C9.moon);
    if (sz > 1) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) putI(x + dx, y + dy, C9.gold);
  }
}
/** Her pink name tab over a window's top edge, a heart and the label. Returns its width. */
function tab9(x, y, label) {
  const w = measure(label, 'tiny') + 24;
  win9(x, y, w, 13, { fill: C9.pink, hi: C9.skin, lo: C9.rose, edge: C9.plum });
  heart9(x + 4, y + 3, true);
  text(label, x + 14, y + 3, 'tiny', C9.plum);
  return w;
}
/** A section's label: a small heart bullet and the words in rose capitals. */
function sect9(x, y, label, col = C9.rose) {
  spr(x, y + 1, ['x.x', 'xxx', '.x.'], { x: col });
  text(label, x + 6, y, 'tiny', col);
}
/** A status row: the label, dotted leaders, the value at the right (dating-sim parameters). */
function row9(x, y, w, label, value, o = {}) {
  const lc = o.label ?? C9.brown, vc = o.value ?? C9.plum, dc = o.dots ?? C9.tan, f = o.font || 'tiny';
  const lw = text(label, x, y, 'tiny', lc), vw = measure(value, f);
  text(value, x + w, y + (f === 'tiny' ? 0 : -3), f, vc, { align: 'r' });
  for (let i = x + lw + 3; i < x + w - vw - 3; i += 2) putI(i, y + 4, dc);
}
/** A dotted rule. */
function rule9(x, y, w, a = C9.tan, b = C9.beige) { for (let i = x; i < x + w; i++) putI(i, y, (i & 1) ? a : b); }
/** Her pink button with the ▶; hover: rose. Returns its rectangle. */
function btn9(x, y, w, label, hover) {
  win9(x, y, w, 18, { fill: hover ? C9.rose : C9.pink, hi: C9.skin, lo: C9.rose, edge: C9.plum });
  text(label, x + w / 2 - 3, y + 6, 'tiny', C9.plum, { align: 'c' });
  spr(x + w - 12, y + 6, ['x..', 'xx.', 'xxx', 'xx.', 'x..'], { x: C9.plum });
  return [x, y, w, 18];
}

/** The playtest's two taps (#275; targets G1, G2), one tap each: on the night's plum window, or on the unplugged morning's beige paper (#643). Returns their rectangles; TAPS9_H tall. */
const TAPS9_H = 46;
function taps9(x, y, w, taps, night) {
  const hits = [], ink = night ? C9.lilac : C9.brown;
  const chip = (cx, cy, cw, label, on, act, arg) => {
    win9(cx, cy, cw, 13, night ? { fill: on ? C9.rose : C9.purple, hi: on ? C9.pink : C9.lilac, lo: on ? C9.plum : C9.void, edge: C9.void, shadow: false } : { fill: on ? C9.rose : C9.beige, hi: on ? C9.pink : C9.moon, lo: on ? C9.plum : C9.tan, edge: C9.plum, shadow: false });
    text(label, cx + cw / 2, cy + 3, 'tiny', night && !on ? C9.beige : C9.plum, { align: 'c' }); hits.push({ x: cx, y: cy, w: cw, h: 13, act, arg });
  };
  text('How hard was that?', x, y, 'tiny', ink); y += 10;
  const e = measure('easy', 'tiny') + 5;
  text('easy', x, y + 3, 'tiny', ink);
  for (let k = 1; k <= 5; k++) chip(x + e + (k - 1) * 17, y, 15, String(k), taps.hard === k, 'tapHard', String(k));
  text('hard', x + e + 5 * 17 + 3, y + 3, 'tiny', ink); y += 18;
  text('Play the next night?', x, y + 3, 'tiny', ink);
  chip(x + w - 58, y, 28, 'Yes', taps.next === 'yes', 'tapNext', 'yes'); chip(x + w - 28, y, 28, 'No', taps.next === 'no', 'tapNext', 'no');
  return hits;
}

// ---------------------------------------------------------------- the night's end: how did he do? (#643, claude/loot-night-night-end.md)
// data (render/resultsView.ts): { night ('Monday'), clock ('01:00'), line ('Logged off'), stars: [{ name, got, why }], depth, newRecord, run: { label, held, lost } | null, next, taps: { hard: 0 | 1..5, next: '' | 'yes' | 'no' } }.
// pic: { img, kind: 'bed' | 'couch' } or null, the night sky: her asleep beside him in the bed scene's own frame, or the couch of the red morning.
const RESULTS_DEMO = {
  night: 'Thursday', clock: '00:20', line: 'Logged off',
  stars: [{ name: 'Deep', got: true, why: 'floor 9, you needed 3' }, { name: 'Unseen', got: true, why: 'never caught' }, { name: 'Sweet', got: false, why: 'she went to bed upset' }],
  depth: 9, newRecord: true, run: { label: 'Banked at bedtime', held: '6 items, 214 gold', lost: false }, next: 'Next morning', taps: { hard: 0, next: '' },
};
const RESULTS_POP = [0.35, 0.3, 0.32];   // the first medallion lands at, between them, each landing
let RESULTS_CANVAS = null, RESULTS_BTN = null, RESULTS_STARS = [], RESULTS_TAPS = [], RESULTS_WIN = null, RESULTS_16 = null;
/** The night sky behind her window: void into plum toward the bottom (bands with checkers between), still stars,
 *  a few that twinkle, a crescent moon. */
function nightSky9(F, t) {
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < 360; y++) {
    const k = Math.max(0, Math.min(1, (y / 360 - 0.42) / 0.5)) * 0.85;   // the town's glow low on the sky
    for (let x = 0; x < 640; x++) F.I[y * 640 + x] = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < k ? C9.plum : C9.void;
  }
  for (let k = 0; k < 90; k++) {
    const h = (a) => { let q = (k * 374761393 + a * 668265263) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
    const x = Math.floor(h(1) * 640), y = Math.floor(h(2) * 250), tw = h(3) < 0.22, on = !tw || Math.sin(t * (2 + h(4) * 3) + k) > -0.2;
    if (!on) continue;
    putI(x, y, h(5) < 0.3 ? C9.moon : h(5) < 0.7 ? C9.lilac : C9.purple);
    if (tw && Math.sin(t * (2 + h(4) * 3) + k) > 0.75) { putI(x + 1, y, C9.lilac); putI(x - 1, y, C9.lilac); putI(x, y + 1, C9.lilac); putI(x, y - 1, C9.lilac); }
  }
  // the crescent: a beige disc with a plum bite
  const mx = 584, my = 44, r = 13;
  for (let y = my - r; y <= my + r; y++) for (let x = mx - r; x <= mx + r; x++) {
    const d = Math.hypot(x + 0.5 - mx, y + 0.5 - my), b = Math.hypot(x + 0.5 - mx - 6, y + 0.5 - my + 3);
    if (d <= r && b > r - 1) putI(x, y, d > r - 1 || b < r ? C9.tan : (y < my - 3 ? C9.moon : C9.beige));
  }
}
function drawResults(data = RESULTS_DEMO, T = 9, o = {}) {
  if (!RESULTS_CANVAS) { RESULTS_CANVAS = document.createElement('canvas'); RESULTS_CANVAS.width = 640; RESULTS_CANVAS.height = 360; }
  const kind = o.pic && o.pic.img ? o.pic.kind : 'sky', pic = kind === 'bed' ? bedPlate(o.pic.img, 'asleep') : kind === 'couch' ? sfRGB(o.pic.img) : null;   // the picture is drawn 1:1 in its own colours (sentinel 100, replaced at the compose)
  setRes(640, 360); CLIP = null;
  const F = buf('results', 640, 360); F.I.fill(pic ? 100 : -1); bind(F);
  if (!pic) nightSky9(F, T);
  // the window: the same place and width as the morning's (its left on the couch: her face is on the right); over the sky it stands in the middle
  const ww = 192, pad = 8, iw = ww - pad * 2, dark = { label: C9.lilac, value: C9.beige, dots: C9.purple };
  const split = data.run && measure(data.run.label, 'tiny') + measure(data.run.held, 'tiny') + 10 > iw;   // a rich run: what it held on its own line
  const wh = 8 + 18 + 6 + data.stars.length * 28 + 2 + 11 + 11 + (data.run ? (split ? 20 : 11) : 0) + 5 + (data.taps ? 5 + TAPS9_H : 0) + 18 + 9;
  const wx = kind === 'bed' && pic ? 440 : pic ? 8 : (640 - ww) / 2, wy = pic ? 22 : Math.round((360 - wh) / 2) + 4, x = wx + pad;
  win9(wx, wy, ww, wh, { fill: C9.plum, hi: C9.purple, lo: C9.void, edge: C9.lilac });
  tab9(wx + 8, wy - 9, data.night + ' night');
  let y = wy + 8;
  text(data.line, x, y, 'head', C9.beige, { shadow: C9.void }); text(data.clock, wx + ww - pad, y + 3, 'tiny', C9.lilac, { align: 'r' });
  y += 18; rule9(wx + 6, y, ww - 12, C9.purple, C9.plum); y += 6;
  // the three stars, one under the other: the medallion lands, the name, why
  RESULTS_STARS = [];
  data.stars.forEach((s, k) => {
    const at = RESULTS_POP[0] + k * RESULTS_POP[1], pop = Math.max(0, Math.min(1, (T - at) / RESULTS_POP[2])), mx = x + 13, my = y + 13;
    if (pop > 0) { medal9(mx, my, 11, s.got, { pop: s.got ? pop : 1, night: true }); RESULTS_STARS.push(k); }
    if (s.got && pop >= 1) twinkle9(mx, my, 11, T, k);
    text(s.name, x + 32, y + 1, 'head', s.got ? C9.pink : C9.lilac, { shadow: s.got ? C9.void : undefined });
    text(s.why, x + 32, y + 15, 'tiny', C9.lilac);
    y += 28;
  });
  y += 2; sect9(x, y, 'TONIGHT'); y += 11;
  row9(x, y, iw, 'Deepest floor', data.depth + (data.newRecord ? ', new record!' : ''), { ...dark, value: data.newRecord ? C9.gold : C9.beige }); y += 11;
  if (data.run) {
    const c = data.run.lost ? C9.crimson : C9.beige;
    if (split) { text(data.run.label, x, y, 'tiny', data.run.lost ? c : C9.lilac); text(data.run.held, x + iw, y + 9, 'tiny', c, { align: 'r' }); y += 20; }
    else { row9(x, y, iw, data.run.label, data.run.held, { ...dark, label: data.run.lost ? c : C9.lilac, value: c }); y += 11; }
  }
  y += 5;
  RESULTS_TAPS = [];
  if (data.taps) { rule9(wx + 6, y - 2, ww - 12, C9.purple, C9.plum); y += 5; RESULTS_TAPS = taps9(x, y, iw, data.taps, true); y += TAPS9_H; }
  RESULTS_BTN = btn9(x, y, iw, data.next || 'Next morning', !!o.hover);
  RESULTS_WIN = [wx, wy, ww, wh];
  const ctx = RESULTS_CANVAS.getContext('2d'), img = ctx.createImageData(640, 360), U = new Uint32Array(img.data.buffer), P = pic && new Uint32Array(pic.D.buffer, pic.D.byteOffset, 640 * 360);
  RESULTS_16 ||= new Uint32Array(new Uint8ClampedArray(PC98_RGB.flatMap((q) => [q[0], q[1], q[2], 255])).buffer);
  for (let i = 0; i < 640 * 360; i++) { const c = F.I[i]; U[i] = c === 100 ? P[i] : RESULTS_16[c < 0 ? 0 : c]; }
  ctx.putImageData(img, 0, 0);
  return RESULTS_CANVAS;
}
/** The live screen: drawn ten times a second (the sky and the stars twinkle, the medallions land), or on hover. lands: which
 *  medallions have landed so far (the game sounds each earned one as it lands). */
let RESULTS_KEY = '';
function drawResultsLive(data, T, hover, pic) {
  const key = JSON.stringify(data) + '|' + Math.floor(T * 10) + '|' + (hover ? 1 : 0) + '|' + (pic && pic.img ? pic.kind : '');
  if (key !== RESULTS_KEY || !RESULTS_CANVAS) { RESULTS_KEY = key; drawResults(data, T, { hover, pic }); }
  const [x, y, w, h] = RESULTS_BTN;
  const lands = data.stars.map((s, k) => T >= RESULTS_POP[0] + k * RESULTS_POP[1] + RESULTS_POP[2] * 0.6);
  return { canvas: RESULTS_CANVAS, hits: [{ x, y, w, h, act: 'morning', arg: '', tip: '' }, ...RESULTS_TAPS.map((q) => ({ ...q, tip: '' }))], lands, win: RESULTS_WIN };
}
