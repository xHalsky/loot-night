// SPONSORED BY THE GOBLIN FUEL: an e-sports sponsor bug, slanted, loud, in the can's own acid print colours
// (product-only slots, like the can), so it sticks out of the PC-98 screen on purpose.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { bay } from './scene.mjs';
const F = 'node_modules/@fontsource/';
GlobalFonts.registerFromPath(F + 'black-ops-one/files/black-ops-one-latin-400-normal.woff', 'BOO');
GlobalFonts.registerFromPath(F + 'silkscreen/files/silkscreen-latin-400-normal.woff', 'SS');
GlobalFonts.registerFromPath(F + 'silkscreen/files/silkscreen-latin-700-normal.woff', 'SSB');

export const BW = 164, BH = 56;
const ACID = ['#0f2a22', '#1d4f26', '#3b8424', '#7cc21f', '#b8e637', '#e6f58c'];
function maskOf(draw, thr = 110) { const c = createCanvas(BW, BH), x = c.getContext('2d'); x.fillStyle = '#fff'; draw(x);
  const d = x.getImageData(0, 0, BW, BH).data, m = new Uint8Array(BW * BH); for (let i = 0; i < BW * BH; i++) m[i] = d[i * 4 + 3] > thr ? 1 : 0; return m; }
const dilate = (m, r = 1) => { const o = new Uint8Array(BW * BH); for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { if (!m[y * BW + x]) continue;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < BW && Y < BH && Math.abs(dx) + Math.abs(dy) <= r + (r > 1 ? 1 : 0)) o[Y * BW + X] = 1; } } return o; };

export function drawBadge() {
  const px = new Array(BW * BH).fill(null);
  const put = (m, fn) => { for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (m[y * BW + x]) { const c = fn(x, y); if (c) px[y * BW + x] = c; } };
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < BW && y < BH) px[y * BW + x] = c; };
  const SK = 0.32; // the slant

  // ---- the panel: a slanted black plate with a hard acid edge, a notch cut from its corner, chevrons ----
  const px0 = 22, px1 = 160, py0 = 14, py1 = 52;
  const panel = maskOf((x) => { x.beginPath(); x.moveTo(px0 + (py1 - py0) * SK, py0); x.lineTo(px1, py0); x.lineTo(px1 - 6, py0 + 6); x.lineTo(px1 - (py1 - py0) * SK + 2, py1); x.lineTo(px0, py1); x.closePath(); x.fill(); });
  put(dilate(panel, 2), () => '#0a0814');
  put(dilate(panel, 1), () => '#e6f58c');
  put(panel, (x, y) => { const t = (y - py0) / (py1 - py0); if (y === py0 + 1) return '#3b8424';
    if (((x + y * 0.7) | 0) % 9 === 0 && t > 0.15) return '#0f2a22';           // carbon-fibre-ish weave
    return t < 0.5 ? '#0f2a22' : bay(x, y) < (t - 0.5) * 1.2 ? '#0a0814' : '#0f2a22'; });
  // a thin acid rule under the name, a hazard tick at its end
  for (let x = px0 + 10; x < px1 - 14; x++) { const y = py1 - 13, X = Math.round(x - (y - py0) * SK); if (panel[y * BW + X]) set(X, y, '#3b8424'); }
  // ---- the words ----
  const small = maskOf((x) => { x.save(); x.translate(46, 23); x.transform(1, 0, -SK, 1, 0, 0); x.font = '8px SS'; x.fillText('SPONSORED BY THE', 0, 0); x.restore(); }, 90);
  put(small, () => '#f2efdc');
  const big = maskOf((x) => { x.save(); x.translate(36, 39); x.transform(1, 0, -SK, 1, 0, 0); x.font = '16px BOO'; x.fillText('GOBLIN FUEL', 0, 0); x.restore(); });
  let by0 = BH, by1 = 0; big.forEach((v, i) => { if (v) { const y = (i / BW) | 0; by0 = Math.min(by0, y); by1 = Math.max(by1, y); } });
  put(dilate(big, 2), (x, y) => (panel[y * BW + x] ? '#0a0814' : null));
  put(dilate(big, 1), () => '#1d4f26');
  put(big, (x, y) => { const t = (y - by0) / Math.max(1, by1 - by0); if (!big[(y - 1) * BW + x]) return '#f2efdc'; return t < 0.35 ? '#e6f58c' : t < 0.6 ? '#b8e637' : t < 0.8 ? '#7cc21f' : '#3b8424'; });
  // the trademark, because of course
  for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [4, 0], [4, 1], [4, 2], [5, 1], [6, 0], [6, 1], [6, 2]]) set(150 + dx, 26 + dy, '#f2efdc');
  const tag = maskOf((x) => { x.save(); x.translate(38, 49); x.transform(1, 0, -SK, 1, 0, 0); x.font = '8px SS'; x.fillText('OFFICIAL ENERGY PARTNER', 0, 0); x.restore(); }, 90);
  put(tag, () => '#b8e637');

  // ---- the can, bursting out of the plate's left end, tilted, a lightning bolt behind it ----
  const bolt = [[18, 0], [30, 0], [24, 13], [33, 13], [12, 40], [19, 21], [10, 21]];
  const bm = maskOf((x) => { x.beginPath(); bolt.forEach(([X, Y], k) => (k ? x.lineTo(X, Y + 6) : x.moveTo(X, Y + 6))); x.closePath(); x.fill(); });
  put(dilate(bm, 1), () => '#0a0814');
  put(bm, (x, y) => (y < 22 ? '#e6f58c' : '#b8e637'));
  // the can: 16 x 34, tilted 14 degrees, drawn texel by texel
  const ca = -0.24, cw = 16, chh = 34, ccx = 15, ccy = 27;
  const can = new Map();
  for (let v = 0; v < chh; v++) for (let u = 0; u < cw; u++) {
    const lu = u - cw / 2 + 0.5, lv = v - chh / 2 + 0.5, X = Math.round(ccx + lu * Math.cos(ca) - lv * Math.sin(ca)), Y = Math.round(ccy + lu * Math.sin(ca) + lv * Math.cos(ca));
    const e = Math.abs(lu) / (cw / 2), shade = 1 - e * e;          // round: lit down its left third
    let c;
    if (v < 2) c = u > 2 && u < cw - 3 ? (u < cw / 2 ? '#f2efdc' : '#81c1c8') : '#39719d';             // the lid and its pull tab
    else if (v < 4) c = u < 2 || u > cw - 3 ? '#263160' : '#81c1c8';                                  // the necked shoulder
    else if (v < 9) c = (v === 6 && u > 3 && u < cw - 3 && (u & 1)) ? '#f1a934' : '#452750';            // the plum band, 100% GREED in gold dots
    else if (v < 25) { // the acid field and the goblin: green head, yellow eyes, a grin with one gold tooth
      const gx = u - cw / 2, gy = v - 16;
      if (gx * gx / 20 + gy * gy / 16 < 1) c = (gy === -1 && (gx === -2 || gx === 1)) ? '#f1a934' : (gy === 2 && Math.abs(gx) < 3) ? (gx === 1 ? '#f1a934' : '#f2efdc') : (Math.abs(gx) === 4 && gy < -1) ? '#3b8424' : '#749970';
      else if ((Math.abs(gx) === 5 || Math.abs(gx) === 6) && gy < -2 && gy > -6) c = '#749970';      // the ears
      else c = shade > 0.75 && lu < 0 ? '#e6f58c' : shade > 0.4 ? '#b8e637' : '#7cc21f'; }
    else if (v < 31) c = (v > 26 && v < 30 && u > 2 && u < cw - 3) ? (v === 27 ? '#fae299' : '#f1a934') : '#452750';  // FUEL in gold bands
    else c = '#263160';
    if (lu < -cw / 2 + 2 && v > 3 && v < 31 && c !== '#f1a934') c = c === '#452750' ? '#6b3b62' : c;   // the spec stripe on the plum
    if (lu > cw / 2 - 2 && v > 3) c = v < 9 || v > 24 ? '#241939' : '#3b8424';                          // its shadow side
    can.set(Y * BW + X, c);
    can.set(Y * BW + X + 1, can.get(Y * BW + X + 1) || c);                                               // fill the rotation's gaps
  }
  const cm = new Uint8Array(BW * BH); for (const k of can.keys()) if (k >= 0 && k < BW * BH) cm[k] = 1;
  put(dilate(cm, 1), () => '#0a0814');
  for (const [k, c] of can) if (k >= 0 && k < BW * BH) px[k] = c;
  // speed lines off the can
  for (const [x0, y0, l] of [[2, 30, 6], [1, 36, 8], [3, 42, 5]]) for (let k = 0; k < l; k++) set(x0 + k, y0 - k * 0.25, k < l / 2 ? '#3b8424' : '#b8e637');
  return { px, BW, BH };
}
