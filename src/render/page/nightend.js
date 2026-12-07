// ===========================================================================
// The night's end (#205): the night's results and the morning's summary as one pair in her PC-98 dating-sim look
// (her panel's 16 colours, its bevelled windows, Tiny5 and the head face). The night is her plum window over a night
// sky; the morning (morning.js) is her beige paper over the bed CG. Both speak the same grammar: a pink name tab with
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

// ---------------------------------------------------------------- the night's results
// data (render/resultsView.ts): { night ('Monday'), clock ('01:00'), ending ('bedtime' | 'sleep' | 'coming' | 'dawn' |
// 'unplugged'), line, sub, stars: [{ name, cond, pay, got }], depth, record, newRecord, mood: { word, key }, debt:
// [before, after] | null, debtNote, near: [lines], unknown, next, taps?: { hard: 0 | 1..5, next: '' | 'yes' | 'no' } (#275) }
const RESULTS_DEMO = {
  night: 'Monday', clock: '01:00', ending: 'bedtime', line: '01:00. Bedtime, you log off.', sub: 'Monday night: 2 of 3 stars.',
  stars: [{ name: 'Deep', cond: 'reach floor 3', pay: 'a chest', got: false }, { name: 'Unseen', cond: 'never caught', pay: 'her trust', got: true }, { name: 'Sweet', cond: 'she ends happy', pay: 'breakfast', got: true }],
  depth: 1, record: 0, newRecord: true, mood: { word: 'happy', key: 'happy' }, debt: null,
  near: ['Deep: 2 floors short of tonight\'s target (floor 3).', 'Training Grounds: 180 gold and 6 Souls short, even selling your bag.'], unknown: 2, next: 'Next morning',
};
const RESULTS_POP = [0.35, 0.3, 0.32];   // the first medallion lands at, between them, each landing
let RESULTS_CANVAS = null, RESULTS_BTN = null, RESULTS_STARS = [], RESULTS_TAPS = [];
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
  setRes(640, 360); CLIP = null;
  const F = buf('results', 640, 360); F.I.fill(-1); bind(F);
  nightSky9(F, T);
  const ww = 404, wx = 118, pad = 14, iw = ww - pad * 2;
  const unplugged = data.ending === 'unplugged';
  const near = data.near.flatMap((l) => wrap9(l, iw - 6)).slice(0, 5);
  const debtLines = data.debtNote ? wrap9(data.debtNote, iw).length : 0;
  const wh = 12 + 16 + 14 + 72 + 8 + 26 + (near.length ? 12 + near.length * 9 + 4 : 0) + (data.unknown ? 24 : 0) + (debtLines ? debtLines * 9 + 4 : 0) + 6 + 18 + 12 + (data.taps ? 38 : 0);
  const wy = Math.max(22, Math.round((360 - wh) / 2) + 6);
  win9(wx, wy, ww, wh, { fill: C9.plum, hi: C9.purple, lo: C9.void, edge: C9.lilac });
  tab9(wx + 10, wy - 9, data.night + ' night');
  let y = wy + 12;
  // how the night ended, and the night's count
  text(data.line, wx + pad, y, 'head', unplugged ? C9.crimson : C9.beige, { shadow: C9.void });
  y += 16;
  wrap9(data.sub, iw).slice(0, 1).forEach((l) => text(l, wx + pad, y, 'tiny', C9.lilac));
  y += 14;
  // the three stars, a card each: the medallion lands, its name, what it asked, what it pays in the morning
  const cw = Math.floor((iw - 12) / 3);
  RESULTS_STARS = [];
  data.stars.forEach((s, k) => {
    const cx = wx + pad + k * (cw + 6), mid = cx + Math.floor(cw / 2), at = RESULTS_POP[0] + k * RESULTS_POP[1], pop = Math.max(0, Math.min(1, (T - at) / RESULTS_POP[2]));
    win9(cx, y, cw, 70, { fill: C9.plum, hi: C9.void, lo: C9.purple, edge: s.got && pop >= 1 ? C9.rose : C9.purple, shadow: false });
    if (pop > 0) medal9(mid, y + 18, 11, s.got, { pop: s.got ? pop : 1, night: true });
    if (s.got && pop >= 1) twinkle9(mid, y + 18, 11, T, k);
    if (pop > 0) RESULTS_STARS.push(k);
    text(s.name, mid, y + 33, 'head', s.got ? C9.pink : C9.purple, { align: 'c', shadow: s.got ? C9.void : undefined });
    text(s.cond, mid, y + 48, 'tiny', s.got ? C9.lilac : C9.purple, { align: 'c' });
    text(s.got ? s.pay : 'missed', mid, y + 58, 'tiny', s.got ? C9.gold : C9.purple, { align: 'c' });
  });
  y += 80;
  // the night in numbers, two columns
  const colW = Math.floor((iw - 16) / 2), x2 = wx + pad + colW + 16, dark = { label: C9.lilac, value: C9.beige, dots: C9.purple };
  row9(wx + pad, y, colW, 'Deepest floor', String(data.depth), { ...dark, value: data.newRecord ? C9.gold : C9.beige });
  row9(wx + pad, y + 11, colW, 'Record', data.newRecord ? data.depth + ', new!' : String(data.record), { ...dark, value: data.newRecord ? C9.gold : C9.beige });
  { const MC = { happy: C9.moss, annoyed: C9.gold, furious: C9.crimson }; row9(x2, y, colW, 'She ended', data.mood.word, { ...dark, value: MC[data.mood.key] ?? C9.beige }); }
  if (data.debt) row9(x2, y + 11, colW, 'Sleep debt', data.debt[0] + ' > ' + data.debt[1], { ...dark, value: data.debt[1] > data.debt[0] ? C9.crimson : C9.beige });
  y += 26;
  if (near.length) {
    rule9(wx + pad, y - 3, iw, C9.purple, C9.plum);
    sect9(wx + pad, y + 2, 'SO CLOSE'); y += 12;
    near.forEach((l) => { text(l, wx + pad + 6, y, 'tiny', C9.beige); y += 9; });
    y += 4;
  }
  if (data.unknown) {
    sect9(wx + pad, y, 'AT THE APPRAISER', C9.lilac);
    const lab = data.unknown + ' unknown item' + (data.unknown > 1 ? 's' : '') + ' in your bag', lw = measure(lab, 'tiny');
    text(lab, wx + pad + 6, y + 10, 'tiny', C9.beige);
    for (let k = 0; k < Math.min(6, data.unknown); k++) { const bx = wx + pad + 12 + lw + k * 14; win9(bx, y + 7, 12, 12, { fill: C9.purple, hi: C9.lilac, lo: C9.plum, edge: C9.void, shadow: false }); text('?', bx + 6, y + 10, 'tiny', C9.moon, { align: 'c' }); }
    y += 24;
  }
  if (debtLines) { wrap9(data.debtNote, iw).forEach((l) => { text(l, wx + pad, y, 'tiny', C9.lilac); y += 9; }); y += 4; }
  // the playtest's two taps (#275; targets G1, G2): one tap each, in this window's own look
  RESULTS_TAPS = [];
  if (data.taps) {
    rule9(wx + pad, y - 1, iw, C9.purple, C9.plum); y += 4;
    const chip = (x, yy, w, label, on, act, arg) => { win9(x, yy, w, 13, { fill: on ? C9.rose : C9.purple, hi: on ? C9.pink : C9.lilac, lo: on ? C9.plum : C9.void, edge: C9.void, shadow: false }); text(label, x + w / 2, yy + 3, 'tiny', on ? C9.plum : C9.beige, { align: 'c' }); RESULTS_TAPS.push({ x, y: yy, w, h: 13, act, arg }); };
    text('How hard was that?', wx + pad, y + 3, 'tiny', C9.lilac);
    text('easy', wx + pad + 104, y + 3, 'tiny', C9.purple);
    for (let k = 1; k <= 5; k++) chip(wx + pad + 130 + (k - 1) * 17, y, 15, String(k), data.taps.hard === k, 'tapHard', String(k));
    text('hard', wx + pad + 130 + 5 * 17 + 2, y + 3, 'tiny', C9.purple);
    y += 17;
    text('Play the next night?', wx + pad, y + 3, 'tiny', C9.lilac);
    chip(wx + pad + 130, y, 32, 'Yes', data.taps.next === 'yes', 'tapNext', 'yes');
    chip(wx + pad + 130 + 36, y, 32, 'No', data.taps.next === 'no', 'tapNext', 'no');
    y += 17;
  }
  // the next morning: her pink button; the key under the pointer's reach
  y += 6;
  RESULTS_BTN = btn9(wx + ww - pad - 132, y, 132, data.next || 'Next morning', !!o.hover);
  text('Enter', wx + pad, y + 6, 'tiny', C9.purple);
  const ctx = RESULTS_CANVAS.getContext('2d'), img = ctx.createImageData(640, 360), D = img.data;
  for (let i = 0; i < 640 * 360; i++) { const q = PC98_RGB[F.I[i] < 0 ? 0 : F.I[i]], p = i * 4; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  return RESULTS_CANVAS;
}
/** The live screen: drawn ten times a second (the sky twinkles, the medallions land), or on hover. lands: which
 *  medallions have landed so far (the game sounds each earned one as it lands). */
let RESULTS_KEY = '';
function drawResultsLive(data, T, hover) {
  const key = JSON.stringify(data) + '|' + Math.floor(T * 10) + '|' + (hover ? 1 : 0);
  if (key !== RESULTS_KEY || !RESULTS_CANVAS) { RESULTS_KEY = key; drawResults(data, T, { hover }); }
  const [x, y, w, h] = RESULTS_BTN;
  const lands = data.stars.map((s, k) => T >= RESULTS_POP[0] + k * RESULTS_POP[1] + RESULTS_POP[2] * 0.6);
  return { canvas: RESULTS_CANVAS, hits: [{ x, y, w, h, act: 'morning', arg: '', tip: '' }, ...RESULTS_TAPS.map((q) => ({ ...q, tip: '' }))], lands };
}
