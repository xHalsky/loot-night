import { createCanvas } from '@napi-rs/canvas';
import fs from 'fs';
import { W, H, render, RGB, R, bay, project } from './scene.mjs';
import { drawHer } from './her.mjs';
import { drawLogo } from './logo4.mjs';
import { drawBadge } from './badge.mjs';
// the PC-98 title screen's 16 colours, all from Moonwell 32
export const P16 = ['#0a0814', '#1e1a3e', '#263160', '#39719d', '#81c1c8', '#f2efdc', '#452750', '#925673', '#d9a69c', '#452c3d', '#8a614d', '#c7b18c', '#f1a934', '#fae299', '#852e30', '#d23c5a'];
const P16RGB = P16.map(RGB), cache = {};
const near2 = (h) => { if (cache[h]) return cache[h]; const c = RGB(h), ds = P16RGB.map((p, k) => [Math.hypot((p[0] - c[0]) * 0.9, (p[1] - c[1]) * 1.2, (p[2] - c[2]) * 0.8), k]).sort((a, b) => a[0] - b[0]);
  const f = ds[0][0] < 6 ? 0 : ds[0][0] / (ds[0][0] + ds[1][0]); return (cache[h] = [P16[ds[0][1]], P16[ds[1][1]], f]); };
const to16 = (h, x, y) => { const [a, b, f] = near2(h); return f > 0 && bay(x * 5 + 3, y * 3 + 1) < f * 0.95 ? b : a; };
const DARK = { '#f2efdc': '#c7b18c', '#c7b18c': '#8a614d', '#8a614d': '#452c3d', '#452c3d': '#0a0814', '#81c1c8': '#39719d', '#39719d': '#263160', '#263160': '#1e1a3e', '#1e1a3e': '#0a0814',
  '#d9a69c': '#925673', '#925673': '#452750', '#452750': '#0a0814', '#f1a934': '#852e30', '#fae299': '#c7b18c', '#852e30': '#452c3d', '#d23c5a': '#852e30', '#0a0814': '#0a0814' };

const S = render(), col = S.col.slice(), reg = S.reg.slice(), U = S.U, V = S.V;
const her = drawHer(S);
for (const [x, y, c] of her.px) if (x >= 0 && y >= 0 && x < W && y < H) { col[y * W + x] = c; reg[y * W + x] = 0; }

// the hall mirror: the hallway's warm light, and her reflection (facing the wrong way)
let mEyes = [];
for (let i = 0; i < W * H; i++) if (reg[i] === 3) {
  const u = U[i], v = V[i], x = i % W, y = (i / W) | 0;
  const hu = (u - 0.62) / 0.11, hv = (v - 0.7) / 0.12, head = hu * hu + hv * hv < 1;
  const body = v < 0.6 && Math.abs(u - 0.62) < 0.17 + (0.6 - v) * 0.12, hairL = v < 0.72 && v > 0.42 && Math.abs(u - 0.62) < 0.14;
  if (u < 0.05 || u > 0.95 || v < 0.03 || v > 0.97) col[i] = '#8a614d';
  else if (head || body || hairL) col[i] = v > 0.55 && Math.abs(u - 0.62) > 0.075 && Math.abs(u - 0.62) < 0.12 && v < 0.76 ? '#452750' : '#241939';
  else { const f = (0.35 + v * 0.45) * 7; let k = Math.floor(f); if (f - k > bay(x, y)) k++; col[i] = R.warm[Math.min(7, k)]; if (u > 0.7 && u < 0.78 && v > 0.15 && bay(x, y) < 0.3) col[i] = '#c7b18c'; }
  if (Math.abs(v - 0.71) < 0.03 && (Math.abs(u - 0.585) < 0.025 || Math.abs(u - 0.655) < 0.025)) mEyes.push([x, y]);
  reg[i] = 0;
}
// the phone on the desk: her text banner glowing pink
for (let i = 0; i < W * H; i++) if (reg[i] === 4) {
  const u = U[i], v = V[i]; col[i] = v > 0.62 && v < 0.88 && u > 0.08 && u < 0.92 ? (u < 0.3 && v > 0.7 ? '#f2efdc' : '#d9a69c') : u < 0.06 || u > 0.94 ? '#263160' : '#1e1a3e'; reg[i] = 0;
}

for (let i = 0; i < W * H; i++) { const x = i % W, y = (i / W) | 0; let c = to16(col[i], x, y);
  const r = Math.hypot((x - 320) / 360, (y - 200) / 230), v = Math.max(0, Math.min(1, (r - 0.5) / 0.4));
  if (bay(x, y) < v * 0.95) c = DARK[c]; if (bay(x + 4, y + 4) < v * 0.45) c = DARK[c]; col[i] = c; }
const BG = col.slice();   // the picture without the logo and the badge: the intro's background (#201)
// the logo with its drop shadow
const L = drawLogo(), LX = 90, LY = 0;
for (let y = 0; y < L.LH; y++) for (let x = 0; x < L.LW; x++) {
  if (!L.px[y * L.LW + x]) continue; const X = LX + x + 3, Y = LY + y + 4; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
  if (((X + Y) & 1) === 0 || bay(X, Y) < 0.5) col[Y * W + X] = '#0a0814';
}
for (let y = 0; y < L.LH; y++) for (let x = 0; x < L.LW; x++) {
  const c = L.px[y * L.LW + x]; if (!c) continue; const X = LX + x, Y = LY + y; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
  col[Y * W + X] = to16(c, X, Y); reg[Y * W + X] = L.face[y * L.LW + x] ? 5 : 0;
}

// the sponsor bug, bottom right over the desk, in its own acid print colours (not mapped to the 16: it is meant to clash)
const Bd = drawBadge(), BX = W - Bd.BW - 6, BY = 268;
for (let y = 0; y < Bd.BH; y++) for (let x = 0; x < Bd.BW; x++) { const c = Bd.px[y * Bd.BW + x]; if (!c) continue; const X = BX + x, Y = BY + y; if (X < W && Y < H) { col[Y * W + X] = c; reg[Y * W + X] = 0; } }
// ---- the intro's parts (#201): the background alone, and each part of the logo and the badge as a layer of its own,
// in the picture's own colours at its own place (so it can move and land exactly where it belongs), each with its drop
// shadow as a layer too. Stacked in order (the background, every shadow, the parts, the badge) they make base.png
// again, pixel for pixel (checked here).
const LAY = {}, NAMES = [];
const addLayer = (name, pts) => { LAY[name] = pts; NAMES.push(name); };   // pts: [x, y, colour]
for (const name of L.order) {
  const lay = L.layers[name], pts = [], sh = [];
  for (let y = 0; y < L.LH; y++) for (let x = 0; x < L.LW; x++) { const c = lay[y * L.LW + x]; if (!c) continue; const X = LX + x, Y = LY + y;
    if (X >= 0 && Y >= 0 && X < W && Y < H) pts.push([X, Y, to16(c, X, Y)]);
    const SX = X + 3, SY = Y + 4; if (SX >= 0 && SY >= 0 && SX < W && SY < H && (((SX + SY) & 1) === 0 || bay(SX, SY) < 0.5)) sh.push([SX, SY, '#0a0814']); }
  if (pts.length) addLayer(name, pts); if (sh.length) addLayer(name + '~', sh);
}
{ const pts = []; for (let y = 0; y < Bd.BH; y++) for (let x = 0; x < Bd.BW; x++) { const c = Bd.px[y * Bd.BW + x]; if (!c) continue; const X = BX + x, Y = BY + y; if (X < W && Y < H) pts.push([X, Y, c]); } addLayer('badge', pts); }
{ // the check: they stack back into the picture
  const re = BG.slice(); for (const n of NAMES) if (n.endsWith('~')) for (const [x, y, c] of LAY[n]) re[y * W + x] = c;
  for (const n of NAMES) if (!n.endsWith('~')) for (const [x, y, c] of LAY[n]) re[y * W + x] = c;
  let bad = 0; for (let i = 0; i < W * H; i++) if (re[i] !== col[i]) bad++;
  if (bad) throw new Error('the parts do not stack back into the picture: ' + bad + ' px differ');
}
{ // an atlas: each layer cropped to its box, one under another
  const boxes = {}; let ay = 0, aw = 0;
  for (const n of NAMES) { const P = LAY[n]; let x0 = W, y0 = H, x1 = 0, y1 = 0; for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    boxes[n] = [x0, y0, x1 - x0 + 1, y1 - y0 + 1, ay]; ay += y1 - y0 + 1; aw = Math.max(aw, x1 - x0 + 1); }
  const c = createCanvas(aw, ay), x = c.getContext('2d'), img = x.createImageData(aw, ay);
  for (const n of NAMES) { const [x0, y0, , , oy] = boxes[n]; for (const [X, Y, col2] of LAY[n]) { const i = ((Y - y0 + oy) * aw + (X - x0)) * 4; img.data.set([...RGB(col2), 255], i); } }
  x.putImageData(img, 0, 0); fs.writeFileSync('parts.png', c.toBuffer('image/png'));
  fs.writeFileSync('parts.json', JSON.stringify({ order: NAMES, boxes }));
  const b = createCanvas(W, H), bx = b.getContext('2d'), bi = bx.createImageData(W, H);
  for (let i = 0; i < W * H; i++) bi.data.set([...RGB(BG[i]), 255], i * 4);
  bx.putImageData(bi, 0, 0); fs.writeFileSync('bg.png', b.toBuffer('image/png'));
}
// outputs: the base picture and a map (R,G = u,v; B = region) for what moves
const out = (name, fn) => { const c = createCanvas(W, H), x = c.getContext('2d'), img = x.createImageData(W, H);
  for (let i = 0; i < W * H; i++) img.data.set(fn(i), i * 4); x.putImageData(img, 0, 0); fs.writeFileSync(name, c.toBuffer('image/png')); return c; };
const base = out('base.png', (i) => [...RGB(col[i]), 255]);
out('map.png', (i) => [Math.round(U[i] * 255), Math.round(V[i] * 255), reg[i], 255]);
function homog(src, dst) { // screen (x,y) -> (u,v)
  const A = [], b = [];
  for (let k = 0; k < 4; k++) { const [x, y] = src[k], [u, v] = dst[k];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
  for (let i = 0; i < 8; i++) { let p = i; for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = 0; r < 8; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c < 8; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } }
  return b.map((v, i) => +(v / A[i][i]).toPrecision(9));
}
const quadH = (p0, u, v) => { const c = [p0, [p0[0] + u[0], p0[1] + u[1], p0[2] + u[2]], [p0[0] + u[0] + v[0], p0[1] + u[1] + v[1], p0[2] + u[2] + v[2]], [p0[0] + v[0], p0[1] + v[1], p0[2] + v[2]]];
  return homog(c.map((p) => { const q = project(p); return [q.x - 0.5, q.y - 0.5]; }), [[0, 0], [1, 0], [1, 1], [0, 1]]); };
const rle = (id) => { const runs = []; for (let y = 0; y < H; y++) { let x = 0; while (x < W) { if (reg[y * W + x] === id) { const x0 = x; while (x < W && reg[y * W + x] === id) x++; runs.push(y, x0, x - 1); } else x++; } } return runs; };
const lid = (e) => col[(e[1] - 1) * W + e[0]];
const meta = { herEye: her.eye, herEye2: her.eye2, lid: lid(her.eye), lid2: lid(her.eye2), p16: P16, mirrorEyes: (() => { if (!mEyes.length) return []; const y0 = Math.min(...mEyes.map((p) => p[1])) + 1, row = mEyes.filter((p) => p[1] === y0); const l = Math.min(...row.map((p) => p[0])); return [[l, y0], [Math.max(l + 2, ...row.map((p) => p[0])), y0]]; })(), logo: [LX, LY, L.LW, L.LH],
  hScreen: quadH([0, 93, -307.8], [66, 0, 0], [0, 37, 0]), hWindow: quadH([-20, 96, -360], [130, 0, 0], [0, 100, 0]),
  mScreen: rle(1), mWindow: rle(2), mFace: rle(5), faceBox: (() => { let a = [W, H, 0, 0]; for (let i = 0; i < W * H; i++) if (reg[i] === 5) { const x = i % W, y = (i / W) | 0; a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)]; } return a; })() };
fs.writeFileSync('meta.json', JSON.stringify(meta));
const b = createCanvas(W * 2, H * 2), bx = b.getContext('2d'); bx.imageSmoothingEnabled = false; bx.drawImage(base, 0, 0, W * 2, H * 2);
fs.writeFileSync('base2x.png', b.toBuffer('image/png'));
console.log(JSON.stringify(meta).slice(0, 300));
