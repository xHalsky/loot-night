// Her, leaning in his doorway: a code-drawn stand-in (Paweł draws the final art).
// Each part is a 2D shape inflated into a rounded form; lit like the room: the hallway behind her (warm rim),
// his monitor in front of her on the right (cool fill), her phone's pink glow on her face.
import { W, H, R, bay, project, HER, CAM } from './scene.mjs';

const cap = (a, b, r0, r1, n = 10) => { // tapered capsule a->b as a polygon
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, ang = Math.atan2(uy, ux), pts = [];
  for (let k = 0; k <= n; k++) { const t = ang + Math.PI / 2 + k / n * Math.PI; pts.push([a[0] + Math.cos(t) * r0, a[1] + Math.sin(t) * r0]); }
  for (let k = 0; k <= n; k++) { const t = ang - Math.PI / 2 + k / n * Math.PI; pts.push([b[0] + Math.cos(t) * r1, b[1] + Math.sin(t) * r1]); }
  return pts;
};
const ellP = (cx, cy, rx, ry, n = 30) => Array.from({ length: n }, (_, k) => { const t = k / n * Math.PI * 2; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });

// [material, polygon (cm, origin at her feet, x toward him, y up), inflation radius in cm]
const PARTS = [
  ['hair', [[-8.6, 158], [-11.2, 151], [-12.6, 140], [-13.4, 126], [-12.8, 113], [-10.6, 104], [-6.6, 100.6], [-3.4, 103], [-1.4, 112], [0.6, 124], [3.6, 134], [6, 148], [4, 158], [-2, 161.4]], 5],
  ['skin', [cap([-6, 73], [-5.2, 43], 6.4, 4.4), cap([-5.2, 43], [-6, 11], 4.3, 2.6)], 3.4],
  ['sock', [ellP(-6.2, 6.4, 4.3, 6.4), ellP(-2.6, 2.6, 6, 2.9)], 2.6],
  ['skin', [cap([5, 73], [6.4, 42], 6.6, 4.5), cap([6.4, 42], [-0.6, 13], 4.4, 2.7)], 3.4],
  ['sock', [ellP(-1.2, 8, 4.3, 6.6), ellP(1.2, 2.2, 4.4, 2.6)], 2.6],
  ['skin', cap([0, 133], [1, 144], 3.1, 3), 2.8],
  ['skin', [[1, 135.4], [2.6, 140.4], [9.6, 138.2], [15.4, 135.8], [18, 131.4], [16, 126], [10.4, 129.2], [5, 132.2]], 4],
  ['tee', [[-16.4, 135.6], [-6, 137.6], [0, 135.6], [6, 133.2], [12, 129.6], [16.6, 127], [18.6, 123.6], [19, 112], [17.6, 100], [18.6, 88], [20.4, 76], [17, 72.2], [10, 71], [2, 70.6], [-6, 71.2], [-14, 72.4], [-18.4, 74.6], [-17.2, 88], [-15.8, 100], [-16.8, 114], [-17.6, 126], [-17.4, 132.4]], 10],
  ['skin', [cap([-13.4, 130], [-12.6, 107], 3.5, 3), cap([-12.6, 107], [0.4, 120.4], 2.9, 2.3), ellP(1.8, 122.6, 2.8, 3.2)], 2.4],
  ['tee', cap([-13.6, 127], [-13.2, 116], 4.6, 4.4), 3],
  ['phone', [[1.6, 119.6], [6.8, 120.2], [6.4, 130.6], [1.2, 130]], 0],
  ['skin', [cap([15.4, 130], [19.4, 108], 3.5, 3), cap([19.4, 108], [14.6, 88], 2.9, 2.3), ellP(13.8, 85.6, 2.6, 3.2)], 2.4],
  ['tee', cap([15.6, 130.4], [17.4, 120], 4.6, 4.4), 3],
  ['skin', [ellP(1.6, 150.2, 7.8, 10.2), [[1.4, 141.6], [6.4, 143.4], [8.6, 147.4], [4, 145]]], 5],
  ['hair', [[-9.2, 150.6], [-9.4, 155.6], [-6.4, 159.8], [-0.4, 161.8], [5.2, 160.8], [8.8, 157.6], [10.2, 152.4], [9.2, 150.8], [7.6, 151.6], [6, 150.6], [3.8, 151.6], [1.6, 150.8], [-0.6, 151.6], [-2.8, 150.6], [-5, 151.6], [-7.2, 150.6]], 4],
  ['hair', [[-9.4, 152], [-6.6, 152], [-6.8, 134], [-8.4, 126.4], [-10.6, 128]], 2.4],
  ['hair', [[7.4, 152.8], [10.2, 152.2], [11.2, 140], [12, 128.4], [11, 119.6], [8.6, 119.2], [8.6, 128.6], [8, 139], [6.8, 145]], 2.8],
];
const ALB = { skin: 0.5, tee: 0.55, hair: 0.12, sock: 0.6, phone: 0.05 };
const FOLDS = [[[-5.8, 128], [-8.6, 96], [-9.6, 78]], [[4, 121], [8.6, 92], [9.4, 75]], [[13.4, 104], [15.6, 84]], [[-13, 84], [-10.4, 74]], [[-12, 130], [-14, 104]], [[1, 100], [2, 80]], [[16.4, 96], [11, 88]]];

function fillPoly(mask, pts, id, bb) {
  const y0 = Math.max(0, Math.floor(Math.min(...pts.map((p) => p[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...pts.map((p) => p[1]))));
  for (let y = y0; y <= y1; y++) { const yc = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.round(xs[k])); x < Math.min(W, Math.round(xs[k + 1])); x++) { mask[y * W + x] = id; bb.push(x, y); } }
}
function inflate(mask, id, r) { // per-pixel height of a part from its distance to its own edge
  const d = new Float32Array(W * H), hgt = new Float32Array(W * H); let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < W * H; i++) if (mask[i] === id) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); d[i] = 1e3; }
  for (let p = 0; p < 2; p++) for (let y = (p ? y1 : y0); p ? y >= y0 : y <= y1; y += p ? -1 : 1) for (let x = (p ? x1 : x0); p ? x >= x0 : x <= x1; x += p ? -1 : 1) {
    const i = y * W + x; if (mask[i] !== id) continue; const s = p ? 1 : -1;
    const n1 = mask[i + s] === id ? d[i + s] + 1 : 1, n2 = mask[i + s * W] === id ? d[i + s * W] + 1 : 1, n3 = mask[i + s * W + s] === id ? d[i + s * W + s] + 1.41 : 1.41, n4 = mask[i + s * W - s] === id ? d[i + s * W - s] + 1.41 : 1.41;
    d[i] = Math.min(d[i], n1, n2, n3, n4); }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x; if (mask[i] !== id) continue; const q = Math.min(d[i] - 0.5, r) / r; hgt[i] = r * Math.sqrt(Math.max(0, 1 - (1 - q) ** 2)); }
  return hgt;
}

export function drawHer(S) {
  const a = project(HER.feet), s = CAM.f / a.z, ax = a.x, ay = a.y;
  const toS = (x, y) => [ax + (x - 5 + y * 0.085 - 3 * Math.exp(-(((y - 84) / 24) ** 2)) + Math.max(0, y - 138) * 0.22) * s - y * s * 0.05, ay - y * s];
  const own = new Int16Array(W * H).fill(-1), hg = new Float32Array(W * H), mat = new Array(W * H);
  PARTS.forEach(([m, poly, rcm], id) => {
    const mask = new Int16Array(W * H).fill(-1), bb = []; const polys = Array.isArray(poly[0][0]) ? poly : [poly]; for (const pg of polys) fillPoly(mask, pg.map(([x, y]) => toS(x, y)), id, bb);
    const hgt = rcm ? inflate(mask, id, rcm * s) : null;
    for (let k = 0; k < bb.length; k += 2) { const i = bb[k + 1] * W + bb[k]; own[i] = id; mat[i] = m; hg[i] = hgt ? hgt[i] : 0; }
  });
  const herZ = a.z - 6, phone = toS(4, 126), out = [];
  const Lh = [-0.66, 0.5, -0.56], Lm = [0.97, 0.1, 0.16];
  const nl = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
  const fold = new Uint8Array(W * H);
  for (const f of FOLDS) for (let k = 0; k + 1 < f.length; k++) { const [x0, y0] = toS(...f[k]), [x1, y1] = toS(...f[k + 1]), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let t = 0; t <= n; t++) { const x = Math.round(x0 + (x1 - x0) * t / n), y = Math.round(y0 + (y1 - y0) * t / n); fold[y * W + x] = 1; } }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, id = own[i]; if (id < 0 || S.depth[i] < herZ) continue;
    const m = mat[i];
    if (m === 'phone') { const e = own[i - 1] !== id || own[i + 1] !== id || own[i - W] !== id || own[i + W] !== id; const e2 = own[i + 1] !== id || own[i - W] !== id; out.push([x, y, e2 ? '#b87a83' : e ? '#263160' : '#1e1a3e']); continue; }
    const h = (j) => (own[j] === id ? hg[j] : 0);
    const n = nl([-(h(i + 1) - h(i - 1)) / 2, (h(i - W) - h(i + W)) / 2, 1]);
    const outer = own[i - 1] < 0 || own[i + 1] < 0 || own[i - W] < 0 || own[i + W] < 0;
    const near = (dx, dy) => { const j = i + dx + dy * W; return own[j] < 0 && S.depth[j] > herZ; };
    let rim = Math.max(0, n[0] * Lh[0] + n[1] * Lh[1] + n[2] * Lh[2]) * 1.6 + (near(-1, 0) || near(0, -1) ? 0.9 : near(-2, 0) || near(0, -2) ? 0.45 : 0);
    const mon = Math.max(0, n[0] * Lm[0] + n[1] * Lm[1] + n[2] * Lm[2]) * 0.1;
    const pd = Math.hypot(x - phone[0], y - phone[1]) / s, toP = nl([phone[0] - x, y - phone[1], 4 * s]);
    const ph = (y < phone[1] + 3 * s ? 1 : 0.2) * Math.max(0, n[0] * toP[0] + n[1] * toP[1] + n[2] * toP[2]) * (m === 'skin' && y < phone[1] ? 1.1 : 0.35) / (1 + (pd / 6) ** 2);
    let alb = ALB[m];
    if (m === 'tee' && fold[i]) alb *= 0.55;
    if (m === 'sock' && bay(x * 3, y * 5) < 0.18) alb *= 0.75;
    const bounce = 0.01; rim += bounce;
    const tot = rim + mon + ph + 0.03, v = 1 - Math.exp(-alb * tot * 1.5);
    const r2 = bay((x + 3) * 7, (y + 5) * 3) * tot, fam = r2 < rim ? 'warm' : r2 < rim + mon ? 'cool' : 'pink';
    // a dark line where a nearer part overlaps a farther one (the farther side keeps it)
    const behind = [i - 1, i + 1, i - W, i + W].some((j) => own[j] > id && mat[j] !== 'phone' && !(mat[j] === m && m !== 'hair'));
    let ramp = R[m === 'skin' && fam === 'cool' ? 'pink' : fam];
    let f = v * 7, k = Math.floor(f); if (f - k > bay(x, y)) k++; k = Math.min(7, k);
    if (behind) k = Math.max(0, Math.min(k, 2) - 1);
    out.push([x, y, ramp[k]]);
  }
  // the face: the near eye catches her phone's light, lashes, the far eye, blush, mouth; the flower clip
  const px = (x, y, c) => { const [sx, sy] = toS(x, y); out.push([Math.round(sx), Math.round(sy), c]); };
  [[3.4, 148.8], [4.4, 149.2], [5.4, 149.2], [6.4, 148.8]].forEach(([x, y]) => px(x, y, '#0a0814'));
  px(4.4, 148.2, '#241939'); px(5.4, 148.2, '#135a54'); px(4.6, 147.6, '#f2efdc');
  px(-1.6, 148.8, '#0a0814'); px(-0.6, 149, '#0a0814');
  px(6.6, 145.6, '#d9a69c'); px(7.6, 145.6, '#b87a83');
  px(5.6, 143, '#6b3b62'); px(6.6, 143.2, '#925673');
  const cl = toS(9.6, 155.4); [[0, 0, '#f2efdc'], [-1, 0, '#d9a69c'], [1, 0, '#d9a69c'], [0, -1, '#d9a69c'], [0, 1, '#b87a83'], [-1, 1, '#925673'], [1, 1, '#b87a83'], [-1, -1, '#b87a83'], [1, -1, '#d9a69c']]
    .forEach(([dx, dy, c]) => out.push([Math.round(cl[0]) + dx, Math.round(cl[1]) + dy, c]));
  const eye = toS(4.9, 148.8), eye2 = toS(-1.1, 148.9);
  return { px: out, eye: [Math.round(eye[0]), Math.round(eye[1])], eye2: [Math.round(eye2[0]), Math.round(eye2[1])], s };
}
