// The logo, PC-98 title-screen pass: "Baby, wait" as a big brush stroke behind (after the red brush kanji behind
// Twilight Busters' title) with three little hearts for its dots, "I'M TRYING TO" on an embroidered cloth banner,
// LOOT in carved gold with an oversized initial, stacks of coins at the foot of the T.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { bay } from './scene.mjs';
const F = 'node_modules/@fontsource/';
GlobalFonts.registerFromPath(F + 'grenze/files/grenze-latin-900-normal.woff', 'GR9');
GlobalFonts.registerFromPath(F + 'grenze/files/grenze-latin-700-normal.woff', 'GR7');
GlobalFonts.registerFromPath(F + 'kaushan-script/files/kaushan-script-latin-400-normal.woff', 'KS');

export const LW = 460, LH = 212;
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function maskOf(draw, thr = 120) { const c = createCanvas(LW, LH), x = c.getContext('2d'); x.fillStyle = '#fff'; draw(x);
  const d = x.getImageData(0, 0, LW, LH).data, m = new Uint8Array(LW * LH); for (let i = 0; i < LW * LH; i++) m[i] = d[i * 4 + 3] > thr ? 1 : 0; return m; }
const dilate = (m, r = 1) => { const o = new Uint8Array(LW * LH); for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { if (!m[y * LW + x]) continue;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < LW && Y < LH && Math.abs(dx) + Math.abs(dy) <= r + (r > 1 ? 1 : 0)) o[Y * LW + X] = 1; } } return o; };
const shift = (m, dx, dy) => { const o = new Uint8Array(LW * LH); for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) if (m[y * LW + x]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < LW && Y < LH) o[Y * LW + X] = 1; } return o; };
function dist(m) { const d = new Float32Array(LW * LH); for (let i = 0; i < d.length; i++) d[i] = m[i] ? 1e3 : 0;
  for (let y = 1; y < LH - 1; y++) for (let x = 1; x < LW - 1; x++) { const i = y * LW + x; if (!m[i]) continue; d[i] = Math.min(d[i], d[i - 1] + 1, d[i - LW] + 1, d[i - LW - 1] + 1.41, d[i - LW + 1] + 1.41); }
  for (let y = LH - 2; y > 0; y--) for (let x = LW - 2; x > 0; x--) { const i = y * LW + x; if (!m[i]) continue; d[i] = Math.min(d[i], d[i + 1] + 1, d[i + LW] + 1, d[i + LW + 1] + 1.41, d[i + LW - 1] + 1.41); }
  return d; }
const ramp = (r, v, x, y) => { v = Math.max(0, Math.min(1, v)); const f = v * (r.length - 1); let k = Math.floor(f); if (f - k > bay(x, y)) k++; return r[Math.min(r.length - 1, k)]; };

export function drawLogo() {
  // the parts (#201: the title's intro animates each on its own): every write lands in px as before (the picture is the
  // same, byte for byte), and also in its part's own full layer (nothing of it hidden by what comes later)
  const layers = {}, order = []; let cur = null, redirect = null;
  const part = (name, re = null) => { cur = name; redirect = re; };
  const raw = new Array(LW * LH).fill(null);
  const px = new Proxy(raw, { set(t, k, v) { t[k] = v; const i = +k; if (cur && Number.isInteger(i)) { const name = redirect ? redirect(i) || cur : cur;
    if (!layers[name]) { layers[name] = new Array(LW * LH).fill(null); order.push(name); } layers[name][i] = v; } return true; } });
  const face = new Uint8Array(LW * LH);
  const put = (m, fn) => { for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) if (m[y * LW + x]) { const c = fn(x, y); if (c) px[y * LW + x] = c; } };

  // ---- where LOOT will be: measured first, so what goes behind and under it can be placed ----
  const LP0 = [], loot0 = maskOf((x) => { x.font = '140px GR9'; x.fillText('L', 84, 170); const wl = x.measureText('L').width; LP0.push([84, 84 + wl]); x.font = '100px GR9'; let cx = 84 + wl + 1;
    for (const [ch, lift] of [['O', -2], ['O', -2], ['T', 0]]) { x.fillText(ch, cx, 170 + lift); const w = x.measureText(ch).width; LP0.push([cx, cx + w]); cx += w + 1; } });
  let gx0 = LW, gx1 = 0, gy0 = LH, gy1 = 0; for (let i = 0; i < loot0.length; i++) if (loot0[i]) { const x = i % LW, y = (i / LW) | 0; gx0 = Math.min(gx0, x); gx1 = Math.max(gx1, x); gy0 = Math.min(gy0, y); gy1 = Math.max(gy1, y); }
  const gcx = (gx0 + gx1) / 2, gcy = (gy0 + gy1) / 2 + 6;
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < LW && y < LH) px[y * LW + x] = c; };

  // ---- a glow of loot behind it all: dithered rays from the word's heart ----
  part('glow');
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const dx = (x - gcx) / 205, dy = (y - gcy) / 112, r = Math.hypot(dx, dy); if (r > 1) continue;
    const a = Math.atan2(dy, dx), band = Math.floor((a + Math.PI) * 18 / Math.PI) & 1, k = Math.pow(1 - r, 1.4) * (band ? 1 : 0.45);
    const b = bay(x, y); set(x, y, k > 0.5 && b < (k - 0.5) * 1.4 ? '#c16229' : k > 0.3 && b < 0.75 ? '#852e30' : k > 0.15 && b < k * 2 ? '#452c3d' : k > 0.06 && b < k * 1.5 ? '#241c2e' : null); }

  // ---- the brush stroke behind: Baby, wait... ----
  const brushTxt = (t) => maskOf((x) => { x.save(); x.translate(40, 80); x.rotate(-0.07); x.font = '72px KS'; x.strokeStyle = '#fff'; x.lineWidth = 3.4; x.lineJoin = 'round'; x.strokeText(t, 0, 0); x.fillText(t, 0, 0); x.restore(); });
  let brush = brushTxt('Baby, wait');
  const withDots = brushTxt('Baby, wait...');
  // the dots are what the full line has and the short one doesn't: find each one's centre and size
  const dots = []; { const seen = new Uint8Array(LW * LH);
    for (let i = 0; i < LW * LH; i++) { if (!withDots[i] || brush[i] || seen[i]) continue; const q = [i], pts = []; seen[i] = 1;
      while (q.length) { const j = q.pop(); pts.push(j); for (const k of [j - 1, j + 1, j - LW, j + LW]) if (k >= 0 && k < LW * LH && withDots[k] && !brush[k] && !seen[k]) { seen[k] = 1; q.push(k); } }
      if (pts.length < 12) continue; let x0 = LW, x1 = 0, y0 = LH, y1 = 0; for (const j of pts) { const X = j % LW, Y = (j / LW) | 0; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      dots.push([(x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0) + 1, pts.length]); } }
  if (process.env.DBG) console.log(JSON.stringify(dots));
  const hearts = maskOf((x) => { for (const [cx, cy, sz] of dots) { const r = (sz - 2.5) / 3.76; x.save(); x.translate(cx, cy + sz * 0.05); x.rotate(-0.07); x.beginPath();
    x.arc(-r * 0.92, -r * 0.35, r, 0, Math.PI * 2); x.arc(r * 0.92, -r * 0.35, r, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.moveTo(-r * 1.88, -r * 0.05); x.lineTo(r * 1.88, -r * 0.05); x.lineTo(0, r * 1.75); x.closePath(); x.fill(); x.restore(); } }, 110);
  // dry-brush: bite the edges and drag streaks along the stroke
  const bd0 = dist(brush);
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const i = y * LW + x; if (!brush[i]) continue;
    const streak = hash(y + Math.round(x * 0.07), 7) < 0.1 && hash(x >> 4, y) < 0.6;
    if ((bd0[i] < 1.5 && hash(x, y) < 0.22) || (streak && bd0[i] < 3)) brush[i] = 0; }
  // splatters
  for (let k = 0; k < 14; k++) { const cx = 30 + hash(k, 1) * 340, cy = 20 + hash(k, 2) * 70, r = hash(k, 3) < 0.7 ? 0.8 : 1.6;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= r * r + 0.5) { const X = Math.round(cx + x), Y = Math.round(cy + y); if (X >= 0 && Y >= 0 && X < LW && Y < LH) brush[Y * LW + X] = 1; } }
  for (let i = 0; i < LW * LH; i++) if (hearts[i]) brush[i] = 1;
  let bt = LH, bb = 0; brush.forEach((v, i) => { if (v) { const y = (i / LW) | 0; bt = Math.min(bt, y); bb = Math.max(bb, y); } });
  { // the three hearts are parts of their own (they pop in after the stroke): each its pixels and its shadow's
    const hid = new Int8Array(LW * LH).fill(-1);
    dots.forEach(([cx, cy, sz], n) => { const r = sz / 2 + 2; for (let i = 0; i < LW * LH; i++) { if (!hearts[i]) continue; const x = i % LW, y = (i / LW) | 0;
      if (Math.abs(x - cx) > r || Math.abs(y - cy) > r) continue; hid[i] = n; const j = (y + 4) * LW + x + 3; if (j < LW * LH) hid[j] = n; } });
    part('brush', (i) => (hid[i] >= 0 && (hearts[i] || !brush[i]) ? 'heart' + hid[i] : null)); }
  put(shift(brush, 3, 4), () => '#0a0814');
  const bdd = dist(brush);
  put(brush, (x, y) => { const i = y * LW + x, t = (y - bt) / (bb - bt);
    if (bdd[i] <= 1.2 && !brush[i - LW]) return '#d9a69c';
    return t > 0.62 ? (bay(x, y) < (t - 0.62) * 2.2 ? '#852e30' : '#d23c5a') : t < 0.2 && bay(x, y) < 0.3 ? '#d9a69c' : '#d23c5a'; });

  // ---- I'M TRYING TO on an embroidered cloth banner: swallowtail ends folded behind, the band waving ----
  part('banner');
  const xa = 168, xb = 410, yc = 92, hh = 11;
  const mid = (x) => yc - 4 * Math.sin(Math.PI * (x - xa) / (xb - xa)) + 1.2 * Math.sin((x - xa) * 0.06);
  const band = new Uint8Array(LW * LH), tails = new Uint8Array(LW * LH), folds = new Uint8Array(LW * LH);
  for (let x = xa; x <= xb; x++) for (let y = Math.round(mid(x) - hh); y <= Math.round(mid(x) + hh); y++) band[y * LW + x] = 1;
  for (const side of [-1, 1]) { const ex = side < 0 ? xa : xb, my = mid(ex);
    // the fold turning back and down
    for (let k = 0; k <= 8; k++) { const x = ex + side * k, top = my - hh + 5 + k * 0.6, b2 = my + hh + 5 + k * 0.6; for (let y = Math.round(top); y <= Math.round(b2); y++) folds[y * LW + x] = 1; }
    // the tail behind it, with a swallowtail notch
    for (let k = 8; k <= 36; k++) { const x = ex + side * k, top = my - hh + 8, b2 = my + hh + 8, notch = Math.max(0, k - 25) * 1.0;
      for (let y = Math.round(top); y <= Math.round(b2); y++) if (Math.abs(y - (top + b2) / 2) >= notch) tails[y * LW + x] = 1; } }
  const all = new Uint8Array(LW * LH); for (let i = 0; i < all.length; i++) all[i] = band[i] | tails[i] | folds[i];
  put(shift(dilate(all, 1), 3, 4), () => '#0a0814');
  put(dilate(all, 1), () => '#0a0814');
  const CLOTH = ['#0a0814', '#1e1a3e', '#263160', '#39719d', '#81c1c8'];
  put(tails, (x, y) => { const t = (y - (mid(x < xa ? xa : xb) - hh + 8)) / (2 * hh), k = x < xa ? xa - x : x - xb; if (t < 0.07) return '#39719d'; if (Math.abs(t - 0.17) < 0.04 || Math.abs(t - 0.83) < 0.04) return (x & 1) ? '#c16229' : '#8a614d'; return ramp(CLOTH, 0.36 - t * 0.18 - Math.max(0, 14 - k) * 0.012, x, y); });
  put(folds, (x, y) => { const k = x < xa ? xa - x : x - xb; return k === 0 ? '#263160' : ramp(CLOTH, 0.1 + k * 0.012, x, y); });
  put(band, (x, y) => { const t = (y - (mid(x) - hh)) / (2 * hh), fold = 0.07 * Math.sin((x - xa) * 0.09) + 0.04 * Math.sin((x - xa) * 0.23);
    if (t < 0.05) return '#81c1c8';
    if (Math.abs(t - 0.15) < 0.04 || Math.abs(t - 0.85) < 0.04) return (x & 1) ? '#f1a934' : '#c7b18c';        // gold embroidery along both edges
    if (Math.abs(t - 0.22) < 0.03 || Math.abs(t - 0.78) < 0.03) return (x % 4 === 0) ? '#8a614d' : null;           // its stitches
    const e = Math.min(x - xa, xb - x), curl = e < 12 ? (12 - e) * 0.028 : 0;
    const weave = ((x + 2 * y) % 5 === 0) ? -0.05 : 0;
    return ramp(CLOTH, 0.58 - t * 0.32 + fold - curl + weave, x, y); });
  // embroidered lozenges flanking the words
  for (const lx of [xa + 17, xb - 17]) { const ly = Math.round(mid(lx));
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) { const m = Math.abs(dx) + Math.abs(dy); if (m > 5) continue;
      px[(ly + dy) * LW + lx + dx] = m === 5 ? '#0a0814' : m === 4 ? '#c7b18c' : m >= 2 ? '#f1a934' : m === 1 ? '#852e30' : '#d23c5a'; } }
  // the words, letter by letter along the wave
  const words = maskOf((x) => { x.font = '22px GR7'; const s2 = "I'M TRYING TO"; let w = 0; for (const ch of s2) w += x.measureText(ch).width + 2.2;
    let cx = (xa + xb) / 2 - w / 2; for (const ch of s2) { const cw = x.measureText(ch).width; x.fillText(ch, Math.round(cx), Math.round(mid(cx + cw / 2) + 7)); cx += cw + 2.2; } });
  put(shift(dilate(words, 1), 1, 2), () => '#0a0814');
  put(dilate(words, 1), () => '#0a0814');
  const wd = dist(words);
  put(words, (x, y) => { const i = y * LW + x; if (wd[i] <= 1.2 && !words[i - LW]) return '#f2efdc'; return y > mid(x) + 1 ? '#c7b18c' : '#f2efdc'; });

  // ---- LOOT, its initial oversized ----
  const LP = [];
  const lootPart = (i) => { const x = i % LW; return x < (LP[0][1] + LP[1][0]) / 2 ? 'L' : x < (LP[1][1] + LP[2][0]) / 2 ? 'O1' : x < (LP[2][1] + LP[3][0]) / 2 ? 'O2' : 'T'; };
  const loot = maskOf((x) => { x.font = '140px GR9'; x.fillText('L', 84, 170); const wl = x.measureText('L').width; LP.push([84, 84 + wl]); x.font = '100px GR9'; let cx = 84 + wl + 1;
    for (const [ch, lift] of [['O', -2], ['O', -2], ['T', 0]]) { x.fillText(ch, cx, 170 + lift); const w = x.measureText(ch).width; LP.push([cx, cx + w]); cx += w + 1; } });
  part('loot', lootPart);   // a letter each (they drop in one after another)
  const ext = []; for (let k = 1; k <= 7; k++) ext.push(shift(loot, Math.round(k * 0.45), k));
  const extAll = new Uint8Array(LW * LH); ext.forEach((e) => e.forEach((v, i) => { if (v) extAll[i] = 1; }));
  const body = new Uint8Array(LW * LH); for (let i = 0; i < body.length; i++) body[i] = loot[i] || extAll[i];
  put(dilate(body, 2), () => '#0a0814');
  put(dilate(body, 1), () => '#452c3d');
  for (let k = ext.length - 1; k >= 0; k--) put(ext[k], (x, y) => (k === ext.length - 1 && !ext[k][(y + 1) * LW + x] ? '#c16229' : k > 4 ? '#452c3d' : '#852e30'));
  const d = dist(loot);
  let top = LH, bot = 0; for (let i = 0; i < loot.length; i++) if (loot[i]) { const y = (i / LW) | 0; top = Math.min(top, y); bot = Math.max(bot, y); }
  const metal = ['#852e30', '#c16229', '#f1a934', '#fae299', '#f2efdc'];
  put(loot, (x, y) => { const i = y * LW + x, dd = d[i]; face[i] = 1;
    const gx = d[i + 1] - d[i - 1], gy = d[i + LW] - d[i - LW], gl = Math.hypot(gx, gy) || 1, lit = (-gx - gy) / gl / 1.414;
    if (dd <= 1.5) return lit > 0.25 ? '#f2efdc' : lit > -0.3 ? '#fae299' : '#c16229';
    if (dd <= 3.5) return lit > 0.3 ? '#fae299' : lit > -0.2 ? ramp(metal, 0.55, x, y) : lit > -0.6 ? '#c16229' : '#852e30';
    if (dd <= 4.6 && lit > 0.2) return '#852e30';
    const t = (y - top) / (bot - top); let v = t < 0.08 ? 0.95 : t < 0.38 ? 0.86 - (t - 0.08) * 0.9 : t < 0.47 ? 0.22 : t < 0.52 ? 0.42 : 0.66 - (t - 0.52) * 0.5; if (t > 0.9) v += 0.18;
    return ramp(metal, v, x, y); });
  // ---- the medieval dressing: an engraved inline, hammered gold, filigree, set rubies ----
  const thick = (i) => d[i] > 0;
  for (let y = 1; y < LH - 1; y++) for (let x = 1; x < LW - 1; x++) { const i = y * LW + x; if (!loot[i]) continue; const dd = d[i];
    const gx = d[i + 1] - d[i - 1], gy = d[i + LW] - d[i - LW], gl = Math.hypot(gx, gy) || 1, lit = (-gx - gy) / gl / 1.414;
    // the inline: a groove cut 7 px in, its far wall catching the light
    let inner = false; for (let k = -3; k <= 3 && !inner; k++) for (let m = -3; m <= 3 && !inner; m++) if (d[i + k + m * LW] >= 10) inner = true;
    if (inner && dd >= 6.4 && dd < 7.4) { px[i] = lit > 0 ? '#852e30' : '#c16229'; continue; }
    if (inner && dd >= 7.4 && dd < 8.4) { px[i] = lit > 0 ? '#fae299' : '#f1a934'; continue; }
    // hammered: little dents, each a dark pixel with its lit lip above-left
    if (dd > 8.4 && hash(x, y) < 0.035) { px[i] = '#c16229'; if (loot[i - LW - 1] && d[i - LW - 1] > 8.4) px[i - LW - 1] = '#fae299'; }
  }
  const gold = (x, y, c) => { if (x >= 0 && y >= 0 && x < LW && y < LH) px[y * LW + x] = c; };
  // filigree: a curling scroll off the foot of the L and off the arm of the T, gold wire with a dark edge
  const scroll = (x0, y0, dir, up, len) => { // a tapering gold flourish: out along the letter, then a spiral with a ball at its heart
    const pts = []; for (let k = 0; k <= len; k++) { const t = k / len; let x, y;
      if (t < 0.35) { const u = t / 0.35; x = x0 + dir * u * 16; y = y0 - up * u * u * 3; }
      else { const u = (t - 0.35) / 0.65, th = u * Math.PI * 1.75, r = 8 * (1 - u * 0.6); x = x0 + dir * (16 + Math.sin(th) * r); y = y0 - up * (3 + (1 - Math.cos(th)) * r); }
      pts.push([x, y, 2.2 - t * 1.2]); }
    const wire = new Uint8Array(LW * LH), sh = new Float32Array(LW * LH);
    for (const [cx, cy, w] of pts) for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { if (dx * dx + dy * dy > w * w) continue; const X = Math.round(cx + dx), Y = Math.round(cy + dy);
      if (X >= 0 && Y >= 0 && X < LW && Y < LH && !loot[Y * LW + X]) { wire[Y * LW + X] = 1; sh[Y * LW + X] = Math.max(sh[Y * LW + X], -(dx + dy) / (w + 0.01)); } }
    const end = pts[pts.length - 1]; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 7) { const X = Math.round(end[0]) + dx, Y = Math.round(end[1]) + dy; if (X >= 0 && Y >= 0 && X < LW && Y < LH && !loot[Y * LW + X]) { wire[Y * LW + X] = 1; sh[Y * LW + X] = -(dx + dy) / 3; } }
    put(shift(dilate(wire, 1), 2, 2), (x, y) => (loot[y * LW + x] ? null : '#0a0814'));
    put(dilate(wire, 1), (x, y) => (loot[y * LW + x] ? null : '#452c3d'));
    put(wire, (x, y) => { const v = sh[y * LW + x]; return v > 0.45 ? '#fae299' : v > -0.2 ? '#f1a934' : v > -0.6 ? '#c16229' : '#852e30'; }); };
  let lFootY = 0, lFootX = LW; for (let i = 0; i < loot.length; i++) if (loot[i] && (i % LW) < LP[0][1]) { const y = (i / LW) | 0; if (y > lFootY) lFootY = y; }
  for (let x = 0; x < LW; x++) if (loot[(lFootY - 3) * LW + x]) { lFootX = x; break; }
  const tL = Math.round(LP[3][0]), tR = Math.round(LP[3][1]); let tTop = LH; for (let i = 0; i < loot.length; i++) if (loot[i] && i % LW > tL + 2 && i % LW < tR) tTop = Math.min(tTop, (i / LW) | 0);
  let tArmX = 0; for (let x = LW - 1; x > 0; x--) if (loot[(tTop + 6) * LW + x]) { tArmX = x; break; }
  for (let y = 1; y < LH - 1; y++) for (let x = Math.round(LP[0][0]) - 4; x < LP[0][1]; x++) { const i = y * LW + x; if (!loot[i] || d[i] < 8.4) continue;
    px[i] = ((x + y) % 4 === 0) ? '#d23c5a' : (x - y) % 6 === 0 ? '#452c3d' : '#852e30'; }
  { let a0 = LW, a1 = 0; const yy = top + 40; for (let x = LP[0][0] - 4; x < LP[0][1]; x++) if (loot[yy * LW + x]) { a0 = Math.min(a0, x); a1 = Math.max(a1, x); }
    const sc = (a0 + a1) / 2;
    for (let y = top + 34; y < bot - 14; y++) { const vx = Math.round(sc + 2.2 * Math.sin(y * 0.32)), i = y * LW + vx; if (loot[i] && d[i] >= 8.4) { px[i] = '#f1a934'; if (loot[i - 1] && d[i - 1] >= 8.4) px[i - 1] = '#fae299'; }
      if (y % 9 === 0) { const side = (y / 9) & 1 ? 1 : -1; for (const [dx, dy, c] of [[side * 2, -1, '#f1a934'], [side * 3, -1, '#fae299'], [side * 3, 0, '#f1a934'], [side * 2, 0, '#c16229']]) { const j = (y + dy) * LW + vx + dx; if (loot[j] && d[j] >= 8.4) px[j] = c; } } }
    let fy0 = LH, fy1 = 0; for (let x = Math.round(a1 + 14); x < LP[0][1] + 4; x++) for (let y = top; y < bot; y++) if (loot[y * LW + x] && d[y * LW + x] >= 8.4) { fy0 = Math.min(fy0, y); fy1 = Math.max(fy1, y); }
    const fy = Math.round((fy0 + fy1) / 2); for (let x = Math.round(a1); x < LP[0][1] + 6; x += 4) { const i = fy * LW + x; if (loot[i] && d[i] >= 8.4) { px[i] = '#fae299'; px[i + 1] = '#f1a934'; } } }
  // rubies set in gold: one in the L's stem, one in the T's bar, a small one in each O's crown
  const ruby = (cx, cy, rx, ry) => { for (let y = -ry - 2; y <= ry + 2; y++) for (let x = -rx - 2; x <= rx + 2; x++) { const e = (x / rx) ** 2 + (y / ry) ** 2, eb = (x / (rx + 1.6)) ** 2 + (y / (ry + 1.6)) ** 2;
      const X = cx + x, Y = cy + y; if (eb > 1) { if ((x / (rx + 2.6)) ** 2 + (y / (ry + 2.6)) ** 2 <= 1) gold(X, Y, '#452c3d'); continue; }
      if (e > 1) { gold(X, Y, x + y < 0 ? '#fae299' : '#c16229'); continue; }
      const hl = (x + rx * 0.35) ** 2 + (y + ry * 0.4) ** 2 < 1.2; gold(X, Y, hl ? '#f2efdc' : x + y > rx * 0.5 ? '#852e30' : (x - y > rx * 0.6) ? '#d9a69c' : '#d23c5a'); }
    for (const [px_, py_] of [[0, -ry - 2], [0, ry + 2], [-rx - 2, 0], [rx + 2, 0]]) gold(cx + px_, cy + py_, '#f1a934'); };
  const stemX = (() => { const y = top + 30; let a0 = -1, a1 = -1; for (let x = LP[0][0] - 4; x < LP[0][1]; x++) if (loot[y * LW + x]) { if (a0 < 0) a0 = x; a1 = x; } return Math.round((a0 + a1) / 2); })();
  ruby(stemX, top + 26, 3, 4);
  ruby(Math.round((tL + tR) / 2), tTop + 9, 3, 3);
  for (const k of [1, 2]) { const ox = Math.round((LP[k][0] + LP[k][1]) / 2); let oy = LH; for (let i = 0; i < loot.length; i++) if (loot[i] && Math.abs((i % LW) - ox) < 1) oy = Math.min(oy, (i / LW) | 0); ruby(ox, oy + 6, 2, 2); }

  // ---- a heap of treasure along the foot of the word: coins, gems, a goblet ----
  part('heap');
  { let hx0 = LW, hx1 = 0; for (let i = 0; i < loot.length; i++) if (loot[i]) { hx0 = Math.min(hx0, i % LW); hx1 = Math.max(hx1, i % LW); }
    hx0 -= 10; hx1 += 4; const yB = bot + 14;
    const topY = (x) => { const u = (x - hx0) / (hx1 - hx0); if (u < 0 || u > 1) return LH; const env = Math.sin(Math.PI * u) ** 0.6;
      return yB - env * (9 + 3 * Math.sin(u * 11) + 2 * Math.sin(u * 27 + 1)); };
    const heapM = new Uint8Array(LW * LH); for (let x = Math.floor(hx0); x <= hx1; x++) for (let y = Math.round(topY(x)); y <= yB; y++) if (y >= 0 && y < LH) heapM[y * LW + x] = 1;
    put(shift(dilate(heapM, 1), 0, 2), () => '#0a0814'); put(dilate(heapM, 1), () => '#0a0814');
    put(heapM, (x, y) => { const depth = (y - topY(x)) / Math.max(1, yB - topY(x)); return bay(x, y) < depth * 0.9 ? '#452c3d' : '#852e30'; });
    // coins on its surface, row by row from the back
    for (let row = 0; row < 5; row++) for (let x = hx0 + (row & 1) * 3; x < hx1; x += 6) { const ty = topY(x), cy = Math.round(ty + 1.5 + row * 2.6 + hash(x, row) * 1.4); if (cy > yB - 1) continue;
      const cx = Math.round(x + hash(row, x) * 2), lit = row < 2;
      for (let dx = -3; dx <= 3; dx++) for (let dy = -1; dy <= 1; dy++) { if (Math.abs(dx) === 3 && dy !== 0) continue; if (!heapM[(cy + dy) * LW + cx + dx]) continue;
        set(cx + dx, cy + dy, dy === 1 ? '#c16229' : (dx < 0 && dy < 0 && lit) ? '#fae299' : row > 3 ? '#c16229' : '#f1a934'); } }
    // gems among the coins
    [[0.16, '#d23c5a', '#d9a69c'], [0.43, '#39719d', '#81c1c8'], [0.62, '#925673', '#d9a69c'], [0.8, '#d23c5a', '#d9a69c']].forEach(([u, c, hl]) => {
      const cx = Math.round(hx0 + u * (hx1 - hx0)), cy = Math.round(topY(cx) + 2);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) { const e = (dx / 3) ** 2 + (dy / 2) ** 2; if (e > 1.2) continue; set(cx + dx, cy + dy, e > 0.8 ? '#0a0814' : dx < 0 && dy < 0 ? hl : c); } });
    // a goblet tipped against the L's foot
    { const cx = Math.round(hx0 + 14), cy = Math.round(topY(hx0 + 14)) - 7;
      for (let dy = -6; dy <= 9; dy++) for (let dx = -6; dx <= 6; dx++) { let inC = false, part = '';
        if (dy <= 1) { const w = 5 - Math.max(0, dy) * 1.4; if (Math.abs(dx) <= w) { inC = true; part = 'cup'; } }
        else if (dy <= 6) { if (Math.abs(dx) <= 1) { inC = true; part = 'stem'; } }
        else if (Math.abs(dx) <= 4) { inC = true; part = 'foot'; }
        if (!inC) continue; const edge = dy === -6 ? 'rim' : '';
        set(cx + dx, cy + dy, edge ? '#fae299' : dx < -2 ? '#fae299' : dx > 2 ? '#852e30' : part === 'cup' && Math.abs(dx) <= 1 && dy === -2 ? '#d23c5a' : '#f1a934'); }
      for (let dy = -7; dy <= 10; dy++) for (let dx = -7; dx <= 7; dx++) { const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= LW || Y >= LH || px[Y * LW + X]) continue; }
    }
  }
  // ---- coins tossed up out of the heap: face on, turning, edge on; smaller ones farther back ----
  const flyCoin = (cx, cy, R, turn) => { // turn 1 = face on, 0 = edge on
    const rx = Math.max(1, Math.round(R * turn)), cm2 = new Uint8Array(LW * LH);
    for (let y = -R; y <= R; y++) for (let x = -rx - 2; x <= rx + 2; x++) { const e = (x / rx) ** 2 + (y / R) ** 2; if (e <= 1 || (x > rx - 1 && x <= rx + 2 && Math.abs(y) <= Math.sqrt(Math.max(0, 1 - (y / R) ** 2)) * R)) { const X = cx + x, Y = cy + y; if (X >= 0 && Y >= 0 && X < LW && Y < LH) cm2[Y * LW + X] = 1; } }
    put(dilate(cm2, 1), (x, y) => (cm2[y * LW + x] ? null : '#0a0814'));
    put(cm2, (x, y) => { const dx = x - cx, dy = y - cy, e = (dx / rx) ** 2 + (dy / R) ** 2;
      if (e > 1) return (dy & 1) ? '#852e30' : '#c16229';
      return e > 0.6 ? (dx + dy < 0 ? '#fae299' : '#c16229') : (dx < 0 && dy < 0) ? '#fae299' : dx + dy > R * 0.5 ? '#c16229' : '#f1a934'; }); };
  // ---- coins: a short stack and one stood on its edge against the T, big, round, minted ----
  let lx1 = 0; for (let i = 0; i < loot.length; i++) if (loot[i]) lx1 = Math.max(lx1, i % LW);
  const footY = bot + 12, cpx = new Map();
  const cput = (x, y, c) => { const k = y * LW + x; cpx.set(k, c); if (k >= 0 && k < LW * LH) { if (!layers[cur]) { layers[cur] = new Array(LW * LH).fill(null); order.push(cur); } layers[cur][k] = c; } };   // a coin's own layer as it is drawn
  const flatCoin = (cx, cy, R, isTop) => { // the top face at cy, the edge below it, 3 px thick
    const ry = R * 0.42;
    for (let x = -R; x <= R; x++) { const yb = Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) * ry, e = (x + R) / (2 * R);
      for (let y = Math.round(cy + yb); y <= Math.round(cy + yb) + 3; y++) cput(cx + x, y, y === Math.round(cy + yb) + 3 ? '#452c3d' : e < 0.18 ? '#fae299' : e > 0.8 ? '#852e30' : ((cx + x) & 1) ? '#c16229' : '#f1a934'); }
    if (!isTop) return;
    for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) for (let x = -R; x <= R; x++) { const e = (x / R) ** 2 + (y / ry) ** 2; if (e > 1) continue;
      cput(cx + x, Math.round(cy + y), e > 0.72 ? (x + y * 2 < 0 ? '#fae299' : '#c16229') : e > 0.5 ? '#c16229' : (x < -R * 0.2 && y < 0) ? '#fae299' : Math.abs(x) + Math.abs(y) * 2.2 < 2.6 ? '#c16229' : '#f1a934'); }
  };
  const standCoin = (cx, cy, R) => { // stood up and turned a little: its face, and the milled edge on its right
    const rx = Math.round(R * 0.78);
    for (let y = -R; y <= R; y++) for (let x = 0; x <= 3; x++) { const w = Math.sqrt(Math.max(0, 1 - (y / R) ** 2)) * rx; cput(Math.round(cx + w + x), cy + y, x === 3 ? '#452c3d' : (y & 1) ? '#852e30' : '#c16229'); }
    for (let y = -R; y <= R; y++) for (let x = -rx; x <= rx; x++) { const e = (x / rx) ** 2 + (y / R) ** 2; if (e > 1) continue;
      const ring = e > 0.7, bead = e > 0.55 && e <= 0.7 && ((Math.atan2(y, x) * 6 / Math.PI) | 0) % 2 === 0;
      const crown = (Math.abs(x) < rx * 0.42 && y > -R * 0.15 && y < R * 0.25) || (y <= -R * 0.15 && y > -R * 0.42 && (Math.abs(x) < 1 || Math.abs(Math.abs(x) - rx * 0.36) < 1));
      cput(cx + x, cy + y, ring ? (x + y < 0 ? '#fae299' : '#c16229') : bead ? '#fae299' : crown ? (y < 0 || x < 0 ? '#fae299' : '#c16229') : (x + y < -R * 0.4 ? '#fae299' : x + y > R * 0.6 ? '#c16229' : '#f1a934')); }
  };
  [0, 1, 2, 3].forEach((k) => { part('stack' + k); flatCoin(lx1 + 10 + [0, 1, -1, 1][k], footY - k * 4, 11, k === 3); });
  part('stand'); standCoin(lx1 + 32, footY - 6, 11);
  part('loose'); flatCoin(lx1 - 6, footY + 4, 9, true);
  part('fly0'); flyCoin(gx0 - 20, gy0 + 54, 7, 0.95); part('fly1'); flyCoin(gx0 - 32, gy0 + 24, 4, 0.45); part('fly2'); flyCoin(gx1 + 24, gy0 + 30, 6, 0.6); part('fly3'); flyCoin(gx1 + 38, gy0 + 62, 4, 1);
  part('coinbed');   // under the stack: its shadow line and the coins' dark outline
  const cm = new Uint8Array(LW * LH); for (const k of cpx.keys()) if (k >= 0 && k < LW * LH) cm[k] = 1;
  for (let x = lx1 - 22; x < lx1 + 50; x++) { const y = footY + 6; if (x >= 0 && x < LW && y < LH && !loot[y * LW + x]) px[y * LW + x] = '#0a0814'; }
  put(dilate(cm, 1), () => '#0a0814');
  part(null);   // the coins themselves: already in their own layers
  for (const [k, c] of cpx) if (k >= 0 && k < LW * LH) px[k] = c;

  // the stacking order is the picture's: the coins' bed (their outline and shadow line) lies under the coins, which
  // were written last over everything (cpx)
  order.splice(order.indexOf('coinbed'), 1); order.splice(order.indexOf('stack0'), 0, 'coinbed');
  return { px: raw, face, LW, LH, layers, order };
}
