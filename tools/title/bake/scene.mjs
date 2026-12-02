// Start screen room: one pinhole camera, ray-cast, Moonwell 32 + the can's acid slots, Bayer 8x8.
export const W = 640, H = 360;
const hx = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
export const R = {
  cool: ['#0a0814', '#1e1a3e', '#263160', '#2d4e80', '#39719d', '#5398b5', '#81c1c8', '#f2efdc'],
  warm: ['#0a0814', '#241c2e', '#452c3d', '#6a4240', '#8a614d', '#aa8667', '#c7b18c', '#fae299'],
  pink: ['#0a0814', '#241939', '#452750', '#6b3b62', '#925673', '#b87a83', '#d9a69c', '#f2efdc'],
  acid: ['#0a0814', '#0f2a22', '#1d4f26', '#3b8424', '#7cc21f', '#b8e637', '#e6f58c', '#e6f58c'],
  moss: ['#0a0814', '#092334', '#113c44', '#135a54', '#3f7960', '#749970', '#aebb89', '#f2efdc'],
  loot: ['#0a0814', '#452c3d', '#852e30', '#c16229', '#f1a934', '#fae299', '#f2efdc', '#f2efdc'],
};
export const RGB = (h) => hx(h);
const BM = [[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],
  [3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]];
export const bay = (x, y) => (BM[y & 7][x & 7] + 0.5) / 64;
const bay2 = (x, y) => (BM[(y + 3) & 7][(x + 5) & 7] + 0.5) / 64;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => mul(a, 1 / Math.hypot(...a));
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export const CAM = { pos: [128, 156, -30], target: [-8, 172, -300], f: 410 };
const fwd = norm(sub(CAM.target, CAM.pos)), rgt = norm(cross(fwd, [0, 1, 0])), up = cross(rgt, fwd);
export function project(p) {
  const d = sub(p, CAM.pos), z = dot(d, fwd);
  return { x: W / 2 + CAM.f * dot(d, rgt) / z, y: H / 2 - CAM.f * dot(d, up) / z, z };
}
const rayDir = (px, py) => norm(add(add(mul(fwd, CAM.f), mul(rgt, px + 0.5 - W / 2)), mul(up, H / 2 - py - 0.5)));

// ---------- primitives ----------
const P = [];
const box = (min, max, m, o = {}) => P.push({ t: 'box', min, max, m, ...o });
const ell = (c, r, m, o = {}) => P.push({ t: 'ell', c, r, m, ...o });
const cyl = (c, r, hl, axis, m, o = {}) => P.push({ t: 'cyl', c, r, hl, axis, m, ...o });
const capsule = (a, b, r, m, o = {}) => P.push({ t: 'cap', a, b, r, m, ...o });
const sdfP = (bmin, bmax, f, m, o = {}) => P.push({ t: 'sdf', min: bmin, max: bmax, f, m, ...o });
const quad = (p0, u, v, m, o = {}) => P.push({ t: 'quad', p0, u, v, n: norm(cross(u, v)), m, ...o });

function hitBox(o, d, b) {
  let t0 = -1e9, t1 = 1e9, ax = -1;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) { if (o[i] < b.min[i] || o[i] > b.max[i]) return null; continue; }
    let ta = (b.min[i] - o[i]) / d[i], tb = (b.max[i] - o[i]) / d[i];
    if (ta > tb) [ta, tb] = [tb, ta];
    if (ta > t0) { t0 = ta; ax = i; } if (tb < t1) t1 = tb; if (t0 > t1) return null;
  }
  if (t1 < 1e-3) return null; const t = t0 > 1e-3 ? t0 : t1; if (t0 <= 1e-3) return null;
  const n = [0, 0, 0]; n[ax] = d[ax] > 0 ? -1 : 1; return { t, n };
}
function hitEll(o, d, e) {
  const oc = [(o[0] - e.c[0]) / e.r[0], (o[1] - e.c[1]) / e.r[1], (o[2] - e.c[2]) / e.r[2]];
  const dd = [d[0] / e.r[0], d[1] / e.r[1], d[2] / e.r[2]];
  const a = dot(dd, dd), b = dot(oc, dd), c = dot(oc, oc) - 1, disc = b * b - a * c; if (disc < 0) return null;
  const t = (-b - Math.sqrt(disc)) / a; if (t < 1e-3) return null;
  const p = add(o, mul(d, t)); return { t, n: norm([(p[0] - e.c[0]) / e.r[0] ** 2, (p[1] - e.c[1]) / e.r[1] ** 2, (p[2] - e.c[2]) / e.r[2] ** 2]) };
}
function hitCyl(o, d, c) {
  const K = { x: 0, y: 1, z: 2 }[c.axis], I = (K + 1) % 3, J = (K + 2) % 3;
  const ox = o[I] - c.c[I], oz = o[J] - c.c[J], a = d[I] ** 2 + d[J] ** 2; let best = null;
  if (a > 1e-12) {
    const b = ox * d[I] + oz * d[J], cc = ox * ox + oz * oz - c.r * c.r, disc = b * b - a * cc;
    if (disc >= 0) { const t = (-b - Math.sqrt(disc)) / a; if (t > 1e-3) { const y = o[K] + d[K] * t - c.c[K];
      if (Math.abs(y) <= c.hl) { const n = [0, 0, 0]; n[I] = (ox + d[I] * t) / c.r; n[J] = (oz + d[J] * t) / c.r; best = { t, n }; } } }
  }
  if (Math.abs(d[K]) > 1e-9) for (const s of [-1, 1]) { const t = (c.c[K] + s * c.hl - o[K]) / d[K];
    if (t > 1e-3 && (!best || t < best.t)) { const x = o[I] + d[I] * t - c.c[I], z = o[J] + d[J] * t - c.c[J];
      if (x * x + z * z <= c.r * c.r) { const n = [0, 0, 0]; n[K] = s; best = { t, n }; } } }
  return best;
}
function hitQuad(o, d, q) {
  const den = dot(d, q.n); if (Math.abs(den) < 1e-9) return null;
  const t = dot(sub(q.p0, o), q.n) / den; if (t < 1e-3) return null;
  const p = sub(add(o, mul(d, t)), q.p0), u = dot(p, q.u) / dot(q.u, q.u), v = dot(p, q.v) / dot(q.v, q.v);
  if (u < 0 || u > 1 || v < 0 || v > 1) return null; return { t, n: den < 0 ? q.n : mul(q.n, -1), u, v };
}
function hitCap(o, d, c) {
  const ba = sub(c.b, c.a), oa = sub(o, c.a), baba = dot(ba, ba), bard = dot(ba, d), baoa = dot(ba, oa), rdoa = dot(d, oa), oaoa = dot(oa, oa);
  const a = baba - bard * bard, b = baba * rdoa - baoa * bard, cc = baba * oaoa - baoa * baoa - c.r * c.r * baba, h = b * b - a * cc;
  if (h < 0) return null;
  const t = (-b - Math.sqrt(h)) / a, y = baoa + t * bard;
  if (y > 0 && y < baba) { if (t < 1e-3) return null; return { t, n: norm(sub(add(oa, mul(d, t)), mul(ba, y / baba))) }; }
  const oc = y <= 0 ? oa : sub(o, c.b), b2 = dot(d, oc), c2 = dot(oc, oc) - c.r * c.r, h2 = b2 * b2 - c2;
  if (h2 > 0) { const t2 = -b2 - Math.sqrt(h2); if (t2 > 1e-3) return { t: t2, n: norm(sub(add(o, mul(d, t2)), y <= 0 ? c.a : c.b)) }; }
  return null;
}
function hitSdf(o, d, s) {
  const bb = hitBoxT(o, d, s); if (!bb) return null;
  let t = Math.max(bb[0], 1e-3);
  for (let k = 0; k < 220 && t < bb[1]; k++) { const p = add(o, mul(d, t)), v = s.f(p);
    if (v < 0.02) { const e = 0.25, n = norm([s.f(add(p, [e, 0, 0])) - s.f(sub(p, [e, 0, 0])), s.f(add(p, [0, e, 0])) - s.f(sub(p, [0, e, 0])), s.f(add(p, [0, 0, e])) - s.f(sub(p, [0, 0, e]))]); return { t, n }; }
    t += Math.max(v * 0.6, 0.04); }
  return null;
}
function hitBoxT(o, d, b) { let t0 = -1e9, t1 = 1e9;
  for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (o[i] < b.min[i] || o[i] > b.max[i]) return null; continue; }
    let ta = (b.min[i] - o[i]) / d[i], tb = (b.max[i] - o[i]) / d[i]; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return null; }
  return t1 < 1e-3 ? null : [t0, t1]; }
const hitP = (o, d, p) => p.t === 'cap' ? hitCap(o, d, p) : p.t === 'sdf' ? hitSdf(o, d, p) : p.t === 'box' ? hitBox(o, d, p) : p.t === 'ell' ? hitEll(o, d, p) : p.t === 'cyl' ? hitCyl(o, d, p) : hitQuad(o, d, p);
function trace(o, d, shadow = false, maxT = 1e9) {
  let best = null;
  for (const p of P) { if (shadow ? p.noShadow : p.hidden) continue; const h = hitP(o, d, p);
    if (h && h.t < maxT && (!best || h.t < best.t)) { best = h; best.p = p; if (shadow) return best; } }
  return best;
}

// ---------- materials ----------
const M = (o) => o;
const wallRoom = M({ alb: (p) => ((Math.floor((p[0] + p[2]) / 9) & 1) ? 0.34 : 0.22) });
const wallHall = M({ alb: () => 0.62 });
const floorM = M({ alb: (p) => { const pl = Math.floor(p[0] / 15); const s = (((p[0] % 15) + 15) % 15) < 0.9 ? 0.45 : 1;
  const e = (((p[2] + pl * 61) % 120) + 120) % 120 < 0.9 ? 0.5 : 1; return (0.34 + hash(pl, 3) * 0.08) * s * e; } });
const ceilM = M({ alb: () => 0.34 });
const trim = M({ alb: () => 0.5 });
const leaf = M({ alb: (p, n, hp) => { const z = p[2], y = p[1]; const inset = (y > 110 && y < 190) || (y > 18 && y < 98);
  const edge = Math.abs(y - 110) < 1.2 || Math.abs(y - 190) < 1.2 || Math.abs(y - 18) < 1.2 || Math.abs(y - 98) < 1.2; return edge ? 0.22 : inset ? 0.4 : 0.46; } });
const wood = M({ alb: (p) => 0.42 + 0.06 * Math.sin(p[0] * 0.35 + Math.sin(p[2] * 0.2) * 2), fam: 'warm' });
const blackPlastic = M({ alb: () => 0.14, fam: 'cool' });
const chairM = M({ alb: (p) => 0.13, fam: 'cool' });
const piping = M({ alb: () => 0.95, fam: 'cool' });
const hair = M({ alb: () => 0.1, fam: 'cool' });
const skin = M({ alb: () => 0.5, fam: 'warm' });
const tee = M({ alb: () => 0.18, fam: 'pink' });
const acid = M({ alb: (p) => 0.75, fam: 'acid' });
const mug = M({ alb: () => 0.8 });
const metal = M({ alb: () => 0.3, fam: 'cool' });
const paper = M({ alb: (p, n, h) => { const u = h.u, v = h.v; // NOCNA ZMIANA stand-in: a black CRT with an eye
  const cx = (u - 0.5) / 0.32, cy = (v - 0.55) / 0.26; if (cx * cx + cy * cy < 1) { const ex = (u - 0.5) / 0.13, ey = (v - 0.56) / 0.06; return ex * ex + ey * ey < 1 ? 0.55 : 0.06; }
  if (v < 0.2 && v > 0.08 && u > 0.15 && u < 0.85) return 0.3; return 0.72; } });
const rugM = M({ alb: (p) => { const r = Math.hypot((p[0] - 40) / 1.6, p[2] + 215); return r % 18 < 2.5 ? 0.42 : 0.24; }, fam: 'pink' });
const sleeve = M({ alb: () => 0.22, fam: 'cool' });
const spines = ['moss', 'pink', 'cool', 'warm', 'loot', 'pink', 'moss', 'cool', 'warm', 'cool', 'loot', 'pink'];
const emit = (col) => ({ emit: col });

// ---------- the room ----------
// floor, ceilings
box([-460, -6, -1150], [220, 0, 110], floorM);
box([-182, 260, -360], [222, 266, 110], ceilM);
box([-312, 250, -1150], [-170, 256, 20], ceilM);
// back wall (z -330) with the window hole x -20..110, y 96..196
box([-182, 0, -344], [-20, 260, -330], wallRoom); box([110, 0, -344], [222, 260, -330], wallRoom);
box([-20, 0, -344], [110, 96, -330], wallRoom); box([-20, 196, -344], [110, 260, -330], wallRoom);
box([-26, 92, -340], [116, 96, -324], trim); // sill
box([-22, 94, -338], [-18, 198, -330], trim); box([108, 94, -338], [112, 198, -330], trim); box([-22, 196, -338], [112, 200, -330], trim);
box([43, 96, -340], [47, 196, -336], trim); // mullion
for (let y = 152; y < 194; y += 3.2) box([-18, y, -333], [108, y + 1.4, -331], M({ alb: () => 0.55, fam: 'cool' }));
box([-18, 148, -334], [108, 151, -330], M({ alb: () => 0.5 })); // bottom rail of the raised blinds
quad([-20, 96, -360], [130, 0, 0], [0, 100, 0], emit('outside'), { region: 2, noShadow: true });
// right wall, left wall with the door opening z -300..-215, y 0..205
box([210, 0, -344], [222, 260, 110], wallRoom);
box([-182, 0, -344], [-170, 260, -300], wallRoom); box([-182, 0, -215], [-170, 260, 110], wallRoom); box([-182, 205, -300], [-170, 260, -215], wallRoom);
box([-171, 0, -305], [-166, 210, -300], trim); box([-171, 0, -215], [-166, 210, -210], trim); box([-171, 205, -305], [-166, 210, -210], trim);
box([-170, 0, -215], [-162, 10, -210], trim); // baseboards
box([-170, 0, -330], [210, 8, -328], trim); box([-170, 0, -330], [-168, 8, -305], trim); box([-170, 0, -210], [-168, 8, 100], trim);
// the door leaf, open into the room
box([-167, 1, -212], [-163, 203, -132], leaf);
cyl([-162, 102, -205], 1.6, 1, 'x', M({ alb: () => 0.6, fam: 'warm' }));
// hallway: far wall x -300 with the kitchen doorway z -720..-640
box([-312, 0, -1150], [-300, 250, -720], wallHall); box([-312, 0, -640], [-300, 250, 20], wallHall); box([-312, 210, -720], [-300, 250, -640], wallHall);
box([-182, 0, -1150], [-170, 250, -344], wallHall);
box([-312, 0, -1160], [-170, 250, -1148], M({ alb: (p) => (p[0] > -275 && p[0] < -205 && p[1] < 200 ? 0.35 : 0.6) }));
box([-470, 0, -760], [-458, 250, -600], wallHall); // the kitchen's far wall
box([-458, 85, -750], [-420, 90, -610], M({ alb: () => 0.55 })); box([-458, 0, -750], [-430, 85, -610], M({ alb: () => 0.3 }));
quad([-298.3, 94, -352], [0, 0, 40], [0, 78, 0], emit('mirror'), { region: 3, noShadow: true });
box([-301, 91, -355], [-298.6, 175, -309], M({ alb: () => 0.32, fam: 'warm' }));
quad([-299.5, 120, -560], [0, 0, 40], [0, 50, 0], M({ alb: (p, n, h) => (h.u < 0.08 || h.u > 0.92 || h.v < 0.1 || h.v > 0.9 ? 0.2 : 0.5 + 0.3 * Math.sin(h.u * 9)) }));
ell([-240, 247, -292], [7, 3, 7], emit('#fae299'), { noShadow: true });
ell([-240, 247, -800], [7, 3, 7], emit('#fae299'), { noShadow: true });
// shelf with game boxes, the poster
box([-165, 186, -330], [-70, 189, -306], wood);
for (let i = 0, x = -162; x < -84; i++) { const w = 2.2 + hash(i, 7) * 2.8, h = 17 + hash(i, 9) * 9; const fam = spines[i % spines.length];
  box([x, 189, -326], [x + w, 189 + h, -310], M({ alb: () => 0.5 + hash(i, 5) * 0.3, fam })); x += w + 0.4; }
box([-90, 189, -326], [-74, 196, -308], M({ alb: () => 0.6, fam: 'loot' })); // a little chest
quad([-158, 92, -329.5], [52, 0, 0], [0, 72, 0], paper);
// the LED strip under the shelf, the Zone light on the bezel
box([-164, 185.4, -320], [-72, 186, -318], emit('#8b5ad6'), { noShadow: true });
// desk
box([-62, 71, -330], [142, 76, -256], wood);
for (const [x, z] of [[-58, -326], [134, -326], [-58, -262], [134, -262]]) box([x, 0, z], [x + 5, 71, z + 5], metal);
box([-60, 30, -328], [-20, 70, -262], M({ alb: () => 0.3, fam: 'warm' })); // drawer unit
box([-58, 52, -263], [-22, 53, -262], M({ alb: () => 0.6 }));
// monitor
box([-2, 91, -314], [68, 132, -308], blackPlastic);
box([-2.6, 131.6, -311.5], [68.6, 132.4, -310.5], emit('#81c1c8'), { noShadow: true }); box([-2.6, 90.6, -311.5], [-1.8, 132.4, -310.5], emit('#81c1c8'), { noShadow: true }); box([67.8, 90.6, -311.5], [68.6, 132.4, -310.5], emit('#81c1c8'), { noShadow: true });
quad([0, 93, -307.8], [66, 0, 0], [0, 37, 0], emit('screen'), { region: 1, noShadow: true });
box([29, 76, -322], [37, 92, -314], blackPlastic); box([18, 76, -330], [48, 77.2, -306], blackPlastic);
// speakers
box([-30, 76, -322], [-16, 100, -308], blackPlastic); box([82, 76, -322], [96, 100, -308], blackPlastic);
ell([-23, 90, -307.8], [4, 4, 0.6], metal); ell([89, 90, -307.8], [4, 4, 0.6], metal);
// keyboard, mat, mouse
box([-6, 76, -300], [130, 76.4, -262], M({ alb: () => 0.12, fam: 'cool' }));
box([2, 76.4, -292], [58, 78, -276], M({ alb: (p) => { const kx = Math.floor((p[0] - 2) / 3.6), kz = Math.floor((p[2] + 292) / 3.6);
  const ex = ((p[0] - 2) % 3.6) < 0.5 || ((p[2] + 292) % 3.6) < 0.5; return ex ? 0.05 : 0.2; }, fam: 'cool', keys: true }));
ell([76, 77.5, -282], [3.2, 1.8, 5], blackPlastic);
// cans, mug, phone with her text
cyl([112, 84, -305], 3.3, 8, 'y', acid); cyl([124, 84, -292], 3.3, 8, 'y', acid); cyl([-8, 79.3, -268], 3.3, 6, 'x', acid);
cyl([-40, 81, -300], 4.6, 5, 'y', mug);
box([96, 76, -282], [107, 76.8, -260], blackPlastic);
quad([96.6, 76.85, -260.6], [9.8, 0, 0], [0, 0, -20.8], emit('phone'), { region: 4, noShadow: true });
// the Tonight note on the bezel
quad([53, 92.4, -307.7], [11, 0, 0], [0, 9, 0], M({ note: 1, alb: (p, n, h) => [(Math.round(h.v * 9) % 3 === 1 && h.u > 0.12 && h.u < 0.8 + 0.1 * Math.sin(h.v * 20)) ? 0.35 : 0.95, 'loot'] }), { noShadow: true });
// the PC tower beside the desk: a glass side with three fans
box([146, 0, -324], [168, 50, -276], blackPlastic);
quad([145.8, 4, -322], [0, 0, 44], [0, 42, 0], M({ alb: (p, n, h) => { const u = h.u, v = h.v;
  for (const fv of [0.22, 0.52, 0.82]) { const r = Math.hypot((u - 0.32) * 1.05, v - fv); if (r < 0.14 && r > 0.1) return [0.95, 'pink']; if (r < 0.1) return [((Math.atan2(v - fv, u - 0.32) * 7 / Math.PI) | 0) & 1 ? 0.25 : 0.08, 'pink']; }
  return u > 0.62 && u < 0.92 && v > 0.08 && v < 0.5 ? [0.32, 'cool'] : [0.06, 'cool']; } }), { noShadow: true, glow: true });
// bin and the misses on the floor
cyl([118, 16, -300], 11, 16, 'y', M({ alb: (p) => (Math.floor(Math.atan2(p[2] + 250, p[0] - 150) * 8) & 1 ? 0.3 : 0.12), fam: 'cool' }));
cyl([104, 3.3, -268], 3.3, 8, 'x', acid); cyl([136, 3.3, -276], 3.3, 8, 'z', acid); cyl([90, 3.3, -296], 3.3, 8, 'z', acid); cyl([128, 7, -258], 3.3, 7, 'y', acid);
box([-40, 0, -295], [130, 0.6, -135], rugM);
// the gaming chair and him
const ACT0 = P.length;
cyl([30, 26, -222], 3, 22, 'y', metal);
for (let a = 0; a < 5; a++) { const an = a * 1.2566 + 0.3; box([30 + Math.cos(an) * 14 - 3, 3, -222 + Math.sin(an) * 14 - 3], [30 + Math.cos(an) * 14 + 3, 6, -222 + Math.sin(an) * 14 + 3], metal); }
ell([30, 52, -228], [27, 7, 25], chairM);
// the back, in its own frame: y up the back from the seat, x across, z out of its rear (toward us); reclined 10 degrees
const CB = { o: [30, 56, -196], a: 10 * Math.PI / 180 };
const chairLocal = (p) => { const q = sub(p, CB.o), ca = Math.cos(CB.a), sa = Math.sin(CB.a); return [q[0], q[1] * ca + q[2] * sa, -q[1] * sa + q[2] * ca]; };
export const chairHW = (y) => { // half width: a waist at the lumbar, wings at the shoulders, a broad arched top
  if (y < 14) return 25.5 - y * 0.14;
  if (y < 38) return 23.5 + (y - 14) / 24 * 3.5;
  if (y < 56) return 27 - (y - 38) / 18 * 4.5;
  return 22.5 * Math.sqrt(Math.max(0, 1 - ((y - 56) / 16) ** 2));
};
const chairSdf = (p) => { const [x, y, z] = chairLocal(p), hw = chairHW(Math.max(0, Math.min(72, y))) - 1.6;
  const q = Math.min(1, Math.abs(x) / Math.max(1, hw + 1.6)), zb = 4 + 3 * (1 - q * q), wing = y > 26 && y < 54 ? 4 * Math.max(0, (Math.abs(x) - 14) / 12) : 0;
  const dx = Math.abs(x) - hw, dz = Math.max(-6 - wing - z, z - zb + 1.6), dy = Math.max(-y, y - 70.4);
  const o = Math.max(dx, dz, dy); return (o > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dz, 0), Math.max(dy, 0)) : o) - 1.6; };
const chairBack = M({ spec: 1.2, shine: 12, bounce: true, alb: (p, n) => { const [x, y, z] = chairLocal(p), ax = Math.abs(x), hw = chairHW(Math.max(0, Math.min(72, y)));
  if (z < 2) return 0.16;
  const e = hw - ax;
  if (e > 2.2 && e < 3.1 && y > 2 && y < 69) return [0.62, 'cool'];                 // the grey piping round the rear
  const sx = 8.5 + Math.max(0, 40 - y) * 0.035;                                      // two seams from the top corners, down and in
  if (Math.abs(ax - sx) < 0.5 && y > 5 && y < 58) return 0.04;
  if (Math.abs(ax - sx - 0.9) < 0.35 && y > 5 && y < 58) return [0.5, 'cool'];
  if (Math.abs(y - 56) < 0.45 && ax < hw - 3) return 0.04;                          // the seam under the head panel
  if (ax < sx && y > 8 && y < 26 && Math.abs(((y - 8) % 4.5) - 2.2) < 0.35) return 0.05; // the quilted lumbar
  return ax < sx ? 0.15 : 0.42; } });
sdfP([0, 50, -212], [60, 132, -181], chairSdf, chairBack);
// armrests on posts, the recline lever
for (const x of [1, 59]) { box([x - 3.5, 67, -252], [x + 3.5, 71, -210], M({ alb: () => 0.12, fam: 'cool' })); box([x - 1.6, 56, -234], [x + 1.6, 67, -228], metal); }
cyl([59, 50, -236], 1, 6, 'x', metal);
ell([30, 118, -212], [23, 9, 13], sleeve);
// his arms in a dark hoodie: shoulder, elbow down and out, forearm to the keyboard and to the mouse
capsule([12, 114, -214], [6, 92, -236], 5, sleeve); capsule([6, 92, -236], [18, 81, -270], 4.2, sleeve); capsule([18, 81, -270], [21.4, 80, -276], 2.8, skin);
capsule([48, 114, -214], [57, 92, -235], 5, sleeve); capsule([57, 92, -235], [71, 81, -272], 4.2, sleeve); capsule([71, 81, -272], [74.6, 80.4, -279], 2.8, skin);
ell([22, 79.6, -278], [3.2, 1.7, 4], skin); ell([75.6, 80.2, -282], [3.2, 1.8, 4.2], skin);
cyl([30, 127, -212], 5.2, 6, 'y', skin);
ell([30, 140, -213], [9.4, 11.2, 10.4], hair);
ell([20.6, 139, -212], [1.3, 2.8, 2.2], skin); ell([39.4, 139, -212], [1.3, 2.8, 2.2], skin);
for (let a = 0.18; a < Math.PI - 0.17; a += 0.09) ell([30 + Math.cos(a) * 11.6, 140 + Math.sin(a) * 13.4, -213], [1.5, 1.5, 1.7], metal);
ell([18.6, 138, -212], [2.6, 5.5, 4.8], metal); ell([41.4, 138, -212], [2.6, 5.5, 4.8], metal);
ell([44.2, 138, -212], [0.6, 2.2, 2.2], emit('#81c1c8'), { noShadow: true }); ell([15.8, 138, -212], [0.6, 2.2, 2.2], emit('#81c1c8'), { noShadow: true });
for (let k = ACT0; k < P.length; k++) P[k].actor = true;
// her shadow caster in the doorway (drawn as a sprite)
export const HER = { feet: [-186, 0, -281] };
ell([-183, 86, -283], [11, 84, 9], {}, { hidden: true });
ell([-176, 150, -287], [8, 11, 8], {}, { hidden: true });

// ---------- lights ----------
const L = [
  { p: [33, 111, -300], col: 0, I: 24000, j: 20, front: [0, 0, 1] },
  { p: [-240, 243, -292], col: 1, I: 46000, j: 4 },
  { p: [-240, 243, -800], col: 1, I: 30000, j: 4 },
  { p: [-400, 170, -680], col: 1, I: 26000, j: 6 },
  { p: [45, 320, -720], col: 0, I: 30000, j: 40 },
  { p: [33, 112, -323], col: 0, I: 7000, j: 14, front: [0, 0, -1] },
  { p: [170, 220, 40], col: 0, I: 1800, j: 30 },
  { p: [-140, 183, -316], col: 2, I: 2600, j: 10 },
  { p: [140, 25, -300], col: 2, I: 1400, j: 8 },
  { p: [-112, 222, -296], col: 2, I: 1500, j: 12 },
  { p: [10, 250, -120], col: 2, I: 2600, j: 30, only: 'bounce' },
  { p: [-92, 183, -316], col: 2, I: 2600, j: 10 },
  { p: [101, 82, -271], col: 2, I: 300, j: 1 },
];

export function probe(px,py){const d=rayDir(px,py),h=trace(CAM.pos,d);return h?{i:P.indexOf(h.p),t:h.p.t,c:h.p.c||h.p.min,t2:h.t}:null}
export function render() {
  const N = W * H, act = new Uint8Array(N), famIx = new Int8Array(N).fill(-1), col = new Array(N), depth = new Float32Array(N).fill(1e9), reg = new Uint8Array(N), U = new Float32Array(N), V = new Float32Array(N), lum = new Float32Array(N), warmR = new Float32Array(N);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const i = py * W + px, d = rayDir(px, py), h = trace(CAM.pos, d);
    if (!h) { col[i] = '#0a0814'; continue; }
    const p = add(CAM.pos, mul(d, h.t)), m = h.p.m; depth[i] = dot(mul(d, h.t), fwd); if (h.p.actor) act[i] = 1;
    if (h.p.region) { reg[i] = h.p.region; U[i] = h.u; V[i] = h.v; }
    if (m.emit) { col[i] = m.emit[0] === '#' ? m.emit : m.emit === 'screen' ? '#39719d' : m.emit === 'phone' ? '#d9a69c' : m.emit === 'mirror' ? '#6a4240' : '#1e1a3e'; continue; }
    const n = h.n, lc = [0, 0, 0];
    for (const l of L) {
      if (l.only && !m[l.only]) continue;
      const jx = (bay(px, py) - 0.5) * 2 * l.j, jy = (bay2(px, py) - 0.5) * 2 * l.j;
      const lp = [l.p[0] + jx, l.p[1] + jy, l.p[2] + (l.front ? 0 : jx * 0.5)];
      const tl = sub(lp, p), dist = Math.hypot(...tl), ld = mul(tl, 1 / dist); let c = dot(n, ld); if (c <= 0) continue;
      if (l.front) { const f = dot(mul(ld, -1), l.front); if (f <= 0) continue; c *= 0.25 + 0.75 * f; }
      if (trace(add(p, mul(n, 0.05)), ld, true, dist - 0.5)) continue;
      lc[l.col] += l.I * c / (dist * dist);
      if (m.spec) { const hv = norm(sub(ld, d)); lc[l.col] += l.I / (dist * dist) * m.spec * Math.pow(Math.max(0, dot(n, hv)), m.shine) / Math.max(0.2, m.alb ? 0.15 : 1); }
    }
    let alb = m.alb ? m.alb(p, n, h) : 0.5, famO = null; if (Array.isArray(alb)) { famO = alb[1]; alb = alb[0]; }
    if (m.keys) { const kx = Math.floor((p[0] - 2) / 3.6), kz = Math.floor((p[2] + 292) / 3.6);
      const glow = kz === 0 && kx >= 1 && kx <= 3 ? '#5398b5' : kz === 1 && kx >= 1 && kx <= 3 ? '#8b5ad6' : kz === 2 && kx >= 1 && kx <= 3 ? '#f1a934' : kz === 3 && kx >= 1 && kx <= 3 ? '#c16229' : kz === 2 && kx === 6 ? '#749970' : null;
      if (glow && alb > 0.1 && bay(px, py) < 0.6) { col[i] = glow; continue; } }
    if (h.p.glow) lc[2] += 1.2;
    const tot = lc[0] + lc[1] + lc[2], v = Math.pow(1 - Math.exp(-alb * (tot + 0.006) * 2.4), 1.35);
    lum[i] = v; warmR[i] = lc[1] / (tot + 1e-6);
    let fam = famO || m.fam;
    if (!fam) { const q = lc.map((c) => c * c), qt = q[0] + q[1] + q[2], r = bay2(px, py) * qt; if (qt < 1e-9) fam = 'cool'; else fam = r < q[0] ? 'cool' : r < q[0] + q[1] ? 'warm' : 'pink'; }
    else if (fam === 'cool' && lc[1] > lc[0] * 1.3 && bay2(px, py) < lc[1] / (tot + 1e-6)) fam = 'warm';
    const ramp = R[fam], f = v * 7; let k = Math.floor(f); if (f - k > bay(px, py)) k++;
    col[i] = ramp[Math.min(7, k)]; famIx[i] = Math.min(7, k);
  }
  // actor separation: a rim where him or his chair stands against something farther and lit
  const col2 = col.slice();
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const i = y * W + x; if (!act[i]) continue;
    let best = -1, bc = null;
    for (const [dx, dy, w] of [[1, 0, 1], [0, -1, 1], [-1, 0, 0.6], [2, 0, 0.5], [0, -2, 0.5]]) { const j = i + dx + dy * W;
      if (act[j] || depth[j] < depth[i] + 25) continue; const v = lum[j] * w + (col[j] === '#39719d' || col[j] === '#5398b5' || col[j] === '#81c1c8' ? 0.3 : 0); if (v > best) { best = v; bc = j; } }
    if (bc === null) continue;
    if (best < 0.08) { if (col[i] === '#0a0814' && bay(x, y) < 0.7) col2[i] = '#1e1a3e'; continue; }
    const warm = warmR[bc] > 0.5, ramp = R[warm ? 'warm' : 'cool'];
    col2[i] = ramp[Math.max(2, Math.min(6, Math.round(best * 9) + 2))];
  }
  return { col: col2, depth, reg, U, V, lum, warmR };
}
