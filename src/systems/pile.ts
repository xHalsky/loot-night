// The Goblin Fuel misses as a mess on the floor (#401; the design chat's 2026-12-11 15:41 entry "the throw's misses as a mess, not a
// wall"). The throw flies in the 2D slice at the bin's depth (systems/fuelPhysics.ts); a miss leaves it the moment it lands (the floor,
// or the cabinet's top: it is the cabinet's front edge there, so it falls off) and rolls in 3D to its own spot in a band round the bin.
// Then it is floor dressing: kept in the save, drawn by the renderer as a real can (render/page/ebreak.js), never a body for a later
// throw. Every can rests in one of four ways and touches the floor, another can or the bin; none goes through another or the bin, at
// rest or in any frame of its roll (test/pile.ts).
//   side   on its side, any yaw
//   lid    standing on its lid      base  standing on its base
//   lean   foot on the floor, its top rim against the bin or a standing can
//   cross  foot on the floor, lying across a can that lies on its side
// World units are the toss room's cm (the renderer's: the floor y 0, the bin at x 55, z -118); a can's pose is its base's centre `o`
// and its axis `u` (base to lid), plus `s`, the label's turn round the axis. Everything here is plain math: no RNG of the game's.
import { T } from '../config/tuning';

export type V3 = [number, number, number];
export type PileKind = 'side' | 'lid' | 'base' | 'lean' | 'cross';
/** A can at rest. `on` names what it leans on (another can's id, or -1 for the bin). `st` a sticky stain's radius under it, cm. */
export interface PileCan { id: number; k: PileKind; o: V3; u: V3; s: number; on?: number; st?: number }
/** The can's frame at one moment of its roll. */
export interface CanFrame { o: V3; u: V3; s: number }

// the room, as the renderer builds it (ebreak.js TOSS, tossPrims, CAN)
export const CAN_R = 3.62, CAN_L = 16.8;
export const BIN3 = { x: 55, z: -118, r: 13, h: 32 };
const WALL_Z = -150, SIDE_X = 92;
/** The toss camera's eye (ebreak.js TOSS_CAM): a crowded landing may be taken nearer you along its line of sight. */
const EYE: V3 = [-30, 85, 110];
const CABINET = { x0: -111, x1: -49, z0: -152, z1: -116, top: 60 };
/** The throw's plane: the 2D slice's px to the room's cm (ebreak.js EB_MAP.toss: 74 px for 26 cm across, 76 for 32 up). */
export const PLANE_Z = -118;
export const planeX = (x: number) => BIN3.x + (x - 505) * (26 / 74);
export const planeY = (y: number) => (272 - y) * (32 / 76);
const SX = 26 / 74, SY = 32 / 76;

// ---------------------------------------------------------------- small vector math
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k: number) => { k = clamp(k); return k * k * (3 - 2 * k); };
const easeOut = (k: number) => { k = clamp(k); return 1 - (1 - k) * (1 - k); };
const yawDir = (yaw: number): V3 => [Math.cos(yaw), 0, Math.sin(yaw)];
/** A small seeded generator (mulberry32): the pile's own dice, never the game's. */
export function pileRng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const pileSeed = (...n: number[]) => n.reduce((h, v) => Math.imul(h ^ Math.round(v * 1000), 0x9e3779b1) >>> 0, 0x811c9dc5);

// ---------------------------------------------------------------- the can as a solid
/** The signed distance from p to a can (negative inside). */
export function sdfCan(p: V3, o: V3, u: V3, r = CAN_R, L = CAN_L) {
  const v = sub(p, o), t = dot(v, u), rad = Math.hypot(v[0] - t * u[0], v[1] - t * u[1], v[2] - t * u[2]);
  const dr = rad - r, da = Math.abs(t - L / 2) - L / 2;
  return Math.hypot(Math.max(dr, 0), Math.max(da, 0)) + Math.min(Math.max(dr, da), 0);
}
const sdfBin = (p: V3) => sdfCan(p, [BIN3.x, 0, BIN3.z], [0, 1, 0], BIN3.r, BIN3.h);
/** Points on a can's surface: rings along its side and on its caps. */
export function canSamples(o: V3, u: V3, ring = 24, rows = 9): V3[] {
  const a = Math.abs(u[1]) < 0.9 ? [0, 1, 0] as V3 : [1, 0, 0] as V3, e1 = norm(cross3(u, a)), e2 = cross3(u, e1), out: V3[] = [];
  for (let j = 0; j < rows; j++) { const t = (CAN_L * j) / (rows - 1); for (let i = 0; i < ring; i++) { const th = (i / ring) * Math.PI * 2; out.push(add(add(o, mul(u, t)), add(mul(e1, Math.cos(th) * CAN_R), mul(e2, Math.sin(th) * CAN_R)))); } }
  for (const t of [0, CAN_L]) for (const k of [0, 0.5]) for (let i = 0; i < (k ? 8 : 1); i++) { const th = (i / 8) * Math.PI * 2; out.push(add(add(o, mul(u, t)), add(mul(e1, Math.cos(th) * CAN_R * k), mul(e2, Math.sin(th) * CAN_R * k)))); }
  return out;
}
const centre = (f: { o: V3; u: V3 }) => add(f.o, mul(f.u, CAN_L / 2));
const TOL = 0.06;
// while it moves it keeps a little air to everything but what it comes to rest on (the frames are samples of a motion)
const MARGIN = 0.3;
/** Does a can at (o, u) go through anything: the floor, a wall, the cabinet, the bin, or a can of `pile` (but `skip`'s ids)? */
export function blocked(o: V3, u: V3, pile: readonly PileCan[], skip: number[] = [], floor = true, tol = TOL): boolean {
  return depth(o, u, pile, skip, floor, tol) > tol;
}
/** How deep a can at (o, u) goes into anything (cm; 0 or less when clear). `skip` -1 leaves out the bin. Stops at `stop`. */
/** Work counter: depth() calls since the last reset (planMiss keeps itself to a budget of them, so a crowded floor never stalls a frame). */
export const work = { n: 0 };
/** A miss's plan stops looking after this many (about 0.1 s on a slow machine) and takes the plainest end it has found. */
const PLAN_BUDGET = 2400;
export function depth(o: V3, u: V3, pile: readonly PileCan[], skip: number[] = [], floor = true, stop = 1e9): number {
  work.n++;
  const cx = o[0] + u[0] * CAN_L / 2, cy = o[1] + u[1] * CAN_L / 2, cz = o[2] + u[2] * CAN_L / 2, S = flatSamples(o, u, SBUF), n = S.length / 3;
  const bin = !skip.includes(-1);
  let d = -1e9;
  for (let i = 0; i < n; i++) {
    const x = S[i * 3], y = S[i * 3 + 1], z = S[i * 3 + 2];
    if (floor && -y > d) d = -y;
    if (WALL_Z - z > d) d = WALL_Z - z;
    if (x - SIDE_X > d) d = x - SIDE_X;
    if (x > CABINET.x0 && x < CABINET.x1 && z > CABINET.z0 && z < CABINET.z1 && y < CABINET.top) d = Math.max(d, Math.min(x - CABINET.x0, CABINET.x1 - x, CABINET.z1 - z, CABINET.top - y));
    if (bin) { const e = -sdfC(x, y, z, BIN3.x, 0, BIN3.z, 0, 1, 0, BIN3.r, BIN3.h); if (e > d) d = e; }
    if (d > stop) return d;
  }
  for (const q of pile) {
    if (skip.includes(q.id)) continue;
    const qx = q.o[0] + q.u[0] * CAN_L / 2, qy = q.o[1] + q.u[1] * CAN_L / 2, qz = q.o[2] + q.u[2] * CAN_L / 2;
    if ((cx - qx) ** 2 + (cy - qy) ** 2 + (cz - qz) ** 2 > (CAN_L + 2 * CAN_R + 1) ** 2) continue;
    for (let i = 0; i < n; i++) { const e = -sdfC(S[i * 3], S[i * 3 + 1], S[i * 3 + 2], q.o[0], q.o[1], q.o[2], q.u[0], q.u[1], q.u[2], CAN_R, CAN_L); if (e > d) d = e; }
    const Q = restSamples(q), m = Q.length / 3;   // both ways: a thin can's edge into another's side
    for (let i = 0; i < m; i++) { const e = -sdfC(Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2], o[0], o[1], o[2], u[0], u[1], u[2], CAN_R, CAN_L); if (e > d) d = e; }
    if (d > stop) return d;
  }
  return d;
}
/** The signed distance from (x, y, z) to a cylinder (base o, axis u, radius r, length L). */
function sdfC(x: number, y: number, z: number, ox: number, oy: number, oz: number, ux: number, uy: number, uz: number, r: number, L: number) {
  const vx = x - ox, vy = y - oy, vz = z - oz, t = vx * ux + vy * uy + vz * uz;
  const wx = vx - t * ux, wy = vy - t * uy, wz = vz - t * uz, dr = Math.sqrt(wx * wx + wy * wy + wz * wz) - r, da = Math.abs(t - L / 2) - L / 2;
  const ar = dr > 0 ? dr : 0, aa = da > 0 ? da : 0;
  return Math.sqrt(ar * ar + aa * aa) + Math.min(Math.max(dr, da), 0);
}
// a can's sample points as a flat list (x, y, z ...): the same rings as canSamples(16, 7)
const NS = 16 * 7 + 2 + 16, SBUF = new Float64Array(NS * 3);
const RING = Array.from({ length: 16 }, (_, i) => [Math.cos((i / 16) * Math.PI * 2), Math.sin((i / 16) * Math.PI * 2)]);
const CAPR = Array.from({ length: 8 }, (_, i) => [Math.cos((i / 8) * Math.PI * 2), Math.sin((i / 8) * Math.PI * 2)]);
function flatSamples(o: V3, u: V3, out: Float64Array) {   // canSamples(o, u, 16, 7), written straight into out
  const a: V3 = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], e1 = norm(cross3(u, a)), e2 = cross3(u, e1);
  let k = 0;
  const put = (t: number, c: number, s: number, rr: number) => { out[k++] = o[0] + u[0] * t + (e1[0] * c + e2[0] * s) * rr; out[k++] = o[1] + u[1] * t + (e1[1] * c + e2[1] * s) * rr; out[k++] = o[2] + u[2] * t + (e1[2] * c + e2[2] * s) * rr; };
  for (let j = 0; j < 7; j++) { const t = (CAN_L * j) / 6; for (const [c, s] of RING) put(t, c, s, CAN_R); }
  for (const t of [0, CAN_L]) { put(t, 1, 0, 0); for (const [c, s] of CAPR) put(t, c, s, CAN_R * 0.5); }
  return out;
}
const REST_S = new WeakMap<object, Float64Array>();
const restSamples = (q: PileCan) => { let a = REST_S.get(q); if (!a) { a = new Float64Array(NS * 3); a = flatSamples(q.o, q.u, a).slice(); REST_S.set(q, a); } return a; };
/** How far a can at rest is from what holds it up (the floor, the bin, a can), cm: 0 is touching (test/pile.ts). */
export function gap(c: PileCan, pile: readonly PileCan[]) {
  const S = canSamples(c.o, c.u, 64, 17);
  let floor = 1e9, other = 1e9;
  for (const p of S) floor = Math.min(floor, p[1]);
  if (c.on === -1) for (const p of S) other = Math.min(other, sdfBin(p));
  else if (c.on != null) { const q = pile.find(x => x.id === c.on); if (q) for (const p of S) other = Math.min(other, sdfCan(p, q.o, q.u)); }
  return { floor, other };
}

// ---------------------------------------------------------------- the rest poses
/** How high a can's centre sits when its lowest point is on the floor. */
const restY = (u: V3) => (CAN_L / 2) * Math.abs(u[1]) + CAN_R * Math.sqrt(Math.max(0, 1 - u[1] * u[1]));
const fromCentre = (c: V3, u: V3): V3 => sub(c, mul(u, CAN_L / 2));
const onFloor = (cx: number, cz: number, u: V3): V3 => fromCentre([cx, restY(u), cz], u);
/** Lying on its side, its centre at (x, z), its lid toward yaw. */
export const sidePose = (x: number, z: number, yaw: number) => { const u = yawDir(yaw); return { o: onFloor(x, z, u), u }; };
/** Standing: on its base (lid up) or on its lid. */
export const standPose = (x: number, z: number, lid: boolean) => { const u: V3 = [0, lid ? -1 : 1, 0]; return { o: onFloor(x, z, u), u }; };
/** Tipped toward d (horizontal, unit) by th from upright, pivoting on its foot: the base's rim point toward d, on the floor at f. */
export function tipPose(f: V3, d: V3, th: number) {
  const u: V3 = [Math.sin(th) * d[0], Math.cos(th), Math.sin(th) * d[2]];
  return { o: [f[0] - CAN_R * Math.cos(th) * d[0], CAN_R * Math.sin(th), f[2] - CAN_R * Math.cos(th) * d[2]] as V3, u };
}
/** Rising from lying (lid toward h) to upright, by al (0 lying, pi/2 upright), on the base's rim point k toward h. */
export function risePose(k: V3, h: V3, al: number) {
  const u: V3 = [Math.cos(al) * h[0], Math.sin(al), Math.cos(al) * h[2]];
  return { o: [k[0] - CAN_R * Math.sin(al) * h[0], CAN_R * Math.cos(al), k[2] - CAN_R * Math.sin(al) * h[2]] as V3, u };
}
/** Leaning on a round upright support (the bin, or a standing can) at azimuth az round its axis (x, z, radius R), tipped th. */
export function leanFoot(x: number, z: number, R: number, az: number, th: number) {
  const out: V3 = [Math.cos(az), 0, Math.sin(az)], d = mul(out, -1) as V3, Rf = R + CAN_L * Math.sin(th);
  return { f: [x + out[0] * Rf, 0, z + out[2] * Rf] as V3, d };
}
/** Lying across a can on its side (q): from its axis, sideways off its middle by `off` cm, on side `sg` (+1 or -1), up at phi. */
export function crossFoot(q: PileCan, off: number, sg: number, phi: number) {
  const a: V3 = norm([q.u[0], 0, q.u[2]]), n: V3 = mul([-a[2], 0, a[0]], sg) as V3, c = centre(q);
  const xf = CAN_R / Math.tan(phi / 2);
  return { f: [c[0] + a[0] * off + n[0] * xf, 0, c[2] + a[2] * off + n[2] * xf] as V3, d: mul(n, -1) as V3, th: Math.PI / 2 - phi };
}

// ---------------------------------------------------------------- the roll
/** One stretch of a roll: from the frame before to `to`, in `d` seconds. */
type Seg =
  | { m: 'move'; d: number; to: CanFrame; fall?: boolean; hop?: number }   // a slide, a fall, a hop or a roll: the centre, the axis, the label's turn
  | { m: 'rise'; d: number; k: V3; h: V3; s: number; lid: boolean } // lying to upright, on the rim point k
  | { m: 'tip'; d: number; f: V3; d3: V3; th: number; s: number }   // upright to leaning by th toward d3, on the rim point f
  | { m: 'rock'; d: number; kind: PileKind; amp: number; f?: V3; d3?: V3; th?: number; k?: V3; h?: V3; lid?: boolean };
export interface Roll { start: CanFrame; segs: Seg[]; T: number; rest: PileCan; landT: number[] }

/** Where a roll is at t seconds. */
export function rollAt(R: Roll, t: number): CanFrame {
  let cur = R.start, t0 = 0;
  for (const g of R.segs) {
    const end = segEnd(g, cur);
    if (t < t0 + g.d) return segAt(g, cur, end, (t - t0) / g.d);
    cur = end; t0 += g.d;
  }
  return { o: R.rest.o, u: R.rest.u, s: R.rest.s };
}
function segEnd(g: Seg, prev: CanFrame): CanFrame {
  if (g.m === 'move') return g.to;
  if (g.m === 'rise') { const p = risePose(g.k, g.h, Math.PI / 2); return g.lid ? flip(p, g.s) : { ...p, s: g.s }; }
  if (g.m === 'tip') return { ...tipPose(g.f, g.d3, g.th), s: g.s };
  return prev;
}
/** The same can upside down (standing on its lid): the axis turned round, the base at the other end. */
const flip = (p: { o: V3; u: V3 }, s: number): CanFrame => ({ o: add(p.o, mul(p.u, CAN_L)), u: mul(p.u, -1) as V3, s });
function segAt(g: Seg, a: CanFrame, b: CanFrame, k: number): CanFrame {
  if (g.m === 'move') {
    const ca = centre(a), cb = centre(b);
    const kk = g.fall ? k : easeOut(k);
    const u = turnAxis(a.u, b.u, ease(k));
    const c = lerp3(ca, cb, kk);
    if (g.fall) c[1] = lerp(ca[1], cb[1], k * k);
    else c[1] = Math.max(restY(u), lerp(ca[1], cb[1], kk) + (g.hop ? g.hop * 4 * k * (1 - k) : 0));   // a hop: off the pile it hit
    return { o: fromCentre(c, u), u, s: lerp(a.s, b.s, kk) };
  }
  if (g.m === 'rise') { const p = risePose(g.k, g.h, (Math.PI / 2) * ease(k)); return g.lid ? flip(p, lerp(a.s, g.s, k)) : { ...p, s: lerp(a.s, g.s, k) }; }
  if (g.m === 'tip') { const p = tipPose(g.f, g.d3, g.th * k * k); return { ...p, s: g.s }; }
  // the rock: one swing back and forth, dying away
  const w = Math.sin(Math.PI * 2 * k) * (1 - k), aw = g.amp * w;
  if (g.kind === 'side') {   // rolled back and forth: the label turns, the can moves its own turn's width across
    const n: V3 = norm([-b.u[2], 0, b.u[0]]);
    return { o: add(b.o, mul(n, aw * CAN_R)), u: b.u, s: b.s + aw };
  }
  if (g.kind === 'lid' || g.kind === 'base') { const p = risePose(g.k!, g.h!, Math.PI / 2 - Math.abs(aw)); return g.lid ? flip(p, b.s) : { ...p, s: b.s }; }
  const p = tipPose(g.f!, g.d3!, g.th! - Math.abs(aw)); return { ...p, s: b.s };   // a lean bounces a little off what it leans on
}

/** The axis between two: lying ones turn by their yaw (the short way, up to half a turn, so a can may swing round as it rolls), the
 *  rest straight across. */
function turnAxis(a: V3, b: V3, k: number): V3 {
  if (k >= 1) return b;
  if (Math.abs(a[1]) < 0.3 && Math.abs(b[1]) < 0.3) {
    const ya = Math.atan2(a[2], a[0]); let dy = Math.atan2(b[2], b[0]) - ya; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    const y = ya + dy * k, h = lerp(a[1], b[1], k), c = Math.sqrt(1 - h * h); return [Math.cos(y) * c, h, Math.sin(y) * c];
  }
  return norm(lerp3(a, b, k));
}
/** The flying can on the throw's plane (the 2D throw's px and angle), as the renderer draws it, so the miss that lands is the same can. */
export const planeFrame = (x: number, y: number, a: number, spin = 0): CanFrame => { const u = norm([Math.cos(a) * SX, -Math.sin(a) * SY, 0]); return { o: fromCentre([planeX(x), planeY(y), PLANE_Z], u), u, s: spin }; };
/** How a miss arrives in 3D: where the 2D can is (its px and its angle) and its speed (px/s), and what it touched. */
export interface Landing { x: number; y: number; a: number; vx: number; vy: number; on: 'floor' | 'cabinet' | 'rest' }
const rawStart = (L: Landing): CanFrame => { const u = norm([Math.cos(L.a) * SX, -Math.sin(L.a) * SY, 0]); return { o: fromCentre([planeX(L.x), Math.max(planeY(L.y), restY(u)), PLANE_Z], u), u, s: 0 }; };
/** Where it is as it leaves the slice: on the throw's plane, or (the 2D bin is a slanted section of the round one, and the pile may
 *  lie on the throw's line) the first clear spot from `dz` cm in front of it. Null if there is none. */
function startFrame(L: Landing, pile: readonly PileCan[], dz0 = 0): CanFrame | null {
  const c: V3 = [planeX(L.x), planeY(L.y), PLANE_Z];
  const u = norm([Math.cos(L.a) * SX, -Math.sin(L.a) * SY, 0]);
  if (L.on === 'floor') c[1] = Math.max(c[1], restY(u));
  if (L.on === 'cabinet') c[1] = Math.max(c[1], CABINET.top + restY(u) + MARGIN + 0.1);   // a hair over the top it is about to leave
  // nearest first: in front of the line, behind it (on the floor only), and in from the side wall
  for (let k = 0; k < 44; k++) for (const [sx, sz] of dz0 || L.on !== 'floor' ? [[0, 1], [1, 1], [-1, 1]] : [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const o = fromCentre([c[0] + sx * k * 0.7, c[1], c[2] + dz0 + sz * k * 0.5], u); if (depth(o, u, pile, [], false, -MARGIN) <= -MARGIN) return { o, u, s: 0 };
  }
  return null;
}
/** A roll's frames over its whole length: none goes through anything (the floor is kept by construction). */
function clear(R: Roll, pile: readonly PileCan[], from = 0) {
  const n = Math.max(24, Math.round((R.T - from) * 100)), sup = R.rest.on == null ? [] : [R.rest.on];
  for (let i = 1; i <= n; i++) {
    const f = rollAt(R, from + ((R.T - from) * i) / n);
    if (depth(f.o, f.u, pile, sup, false, -MARGIN) > -MARGIN) return false;
    if (sup.length && blocked(f.o, f.u, pile, [], false)) return false;
    if (Math.min(...canSamples(f.o, f.u, 12, 3).map(p => p[1])) < -0.25) return false;
  }
  return true;
}
const segsT = (segs: Seg[]) => segs.reduce((k, g) => k + g.d, 0);
/** Coming down from where it landed to lying on the floor at (x, z) with that yaw: a short slide on the floor, or (off the cabinet's
 *  edge, or the bin's rim) forward clear of it and a fall. */
function settleTo(st: CanFrame, L: Landing, x: number, z: number, yaw: number, air = false): { segs: Seg[]; at: CanFrame } {
  const c = centre(st), u1 = yawDir(yaw), at: CanFrame = { o: onFloor(x, z, u1), u: u1, s: 0 };
  const far = Math.hypot(x - c[0], z - c[2]);
  if (air) { at.s = 0.6; return { segs: [{ m: 'move', d: clamp(far / 160, Math.sqrt((2 * Math.max(1, c[1])) / 981), 0.6), to: at, fall: true }], at }; }   // down from where it is
  if (L.on !== 'floor') {
    const off: V3 = [c[0], c[1], Math.max(c[2], CABINET.z1) + CAN_R + 3.5];
    const edge: CanFrame = { o: fromCentre(off, u1), u: u1, s: 0 };
    at.s = 0.8; const tf = Math.sqrt((2 * Math.max(1, off[1])) / 981);
    return { segs: [{ m: 'move', d: 0.12, to: edge }, { m: 'move', d: clamp(far / 160, tf, 0.6), to: at, fall: true }], at };
  }
  at.s = far / CAN_R * 0.3;
  // further than a slide, it bounced: a hop over what lies between (as high as the way is long, within reason)
  return { segs: [{ m: 'move', d: clamp(0.14 + far / 180, 0.14, 0.6), to: at, hop: far > 8 ? clamp(far * 0.4, 6, 32) : 0 }], at };
}
/** A roll along the floor from a lying frame to a lying one (the label turning with the distance), in d seconds. */
function rollTo(a: CanFrame, b: { o: V3; u: V3 }, d: number): { seg: Seg; at: CanFrame; dist: number } {
  const dist = Math.hypot(centre(b)[0] - centre(a)[0], centre(b)[2] - centre(a)[2]), at: CanFrame = { o: b.o, u: b.u, s: a.s + dist / CAN_R };
  return { seg: { m: 'move', d, to: at }, at, dist };
}

/** Where the land of the band is: round the bin, more toward you; never in a wall or the cabinet. */
const inBand = (x: number, z: number) => z > BIN3.z + T.PILE_BAND[0] && z < BIN3.z + T.PILE_BAND[1] && x > -112 && x < SIDE_X - CAN_L / 2 && !(x < CABINET.x1 + CAN_L / 2 && z < CABINET.z1 + CAN_R + 1);

/** The miss's roll and where it comes to rest, given the pile it lands among. The whole of it, from landing to still (its rock
 *  included), takes PILE_ROLL_SEC. */
export function planMiss(pile: readonly PileCan[], L: Landing, id: number): Roll {
  const rnd = pileRng(pileSeed(L.x, L.y, L.vx, L.vy, pile.length, id)), w0 = work.n, spent = () => work.n - w0 > PLAN_BUDGET;
  const [T0, T1] = T.PILE_ROLL_SEC;
  // 1 where it comes down: where it landed, the throw's own slide on, lying along its line; if the pile is there, the nearest free
  // spot round it (it bounced off them), nearer first, then further and at other yaws
  // where the 3D can takes over: on the throw's line, or as near it as the pile leaves room; and where it comes down from there
  const starts: (CanFrame & { air?: boolean })[] = [];
  for (const dz of L.on === 'floor' ? [0, 8, 16, 26, 38, 52] : [0]) { const f = startFrame(L, pile, dz); if (f && !starts.some(q => Math.hypot(q.o[0] - f.o[0], q.o[2] - f.o[2]) < 2)) starts.push(f); }
  // on a crowded floor: the same spot on screen, nearer you along the eye's line (the 2D can was drawn there all along), coming down
  if (L.on === 'floor') { const r = rawStart(L), c = centre(r); for (const t of [0.94, 0.88, 0.82, 0.76, 0.7]) { const q: V3 = [EYE[0] + (c[0] - EYE[0]) * t, EYE[1] + (c[1] - EYE[1]) * t, EYE[2] + (c[2] - EYE[2]) * t], o = fromCentre(q, r.u); if (depth(o, r.u, pile, [], false, -MARGIN) <= -MARGIN) starts.push({ o, u: r.u, s: 0, air: true }); } }
  let st: CanFrame = starts[0] ?? startFrame(L, []) ?? rawStart(L);
  let first: { segs: Seg[]; at: CanFrame } | null = null;
  // near spots first, from every start; a spot a can's centre already sits on is skipped before anything is cast
  const roomAt = (x: number, z: number) => pile.every(q => { const c = centre(q); return Math.hypot(c[0] - x, c[2] - z) > CAN_R * 1.6; });
  const S0 = starts.length ? starts : [st];
  outer: for (let ring = 0; ring <= 110; ring += 5) {
    for (const s0 of S0) {
      const c = centre(s0), slide = clamp(L.vx * SX * 0.04, -12, 12), yaw0 = s0.u[0] >= 0 ? 0 : Math.PI, air = !!(s0 as { air?: boolean }).air;
      const x0 = c[0] + slide, z0 = L.on === 'floor' ? c[2] : Math.max(c[2], CABINET.z1) + CAN_R + 8;
      const n = ring ? Math.max(6, Math.round(ring / 3)) : 1;
      for (let k = 0; k < n; k++) {
        // round where it came down (the band keeps it off the cabinet's floor); off the cabinet's edge, only in front of it
        const a = (k / n) * Math.PI * 2 + rnd() * 0.3, x = x0 + Math.cos(a) * ring, z = z0 + (L.on === 'floor' ? Math.sin(a) : Math.abs(Math.sin(a))) * ring;
        if (ring && !inBand(x, z)) continue;
        if (!roomAt(x, z)) continue;
        if (spent()) break outer;
        for (const tn of ring ? [0, 0.6, -0.6, Math.PI / 2] : [0, Math.PI / 2]) {
          const f = settleTo(s0, L, x, z, yaw0 + tn, air);
          if (blocked(f.at.o, f.at.u, pile)) continue;
          if (!clear({ start: s0, segs: f.segs, T: segsT(f.segs), rest: { id, k: 'side', ...f.at }, landT: [] }, pile)) continue;
          first = f; st = s0; break outer;
        }
      }
    }
  }
  if (!first) {   // a floor so full no way down is clear (a full pile, its misses all in one corner): it is put down in the nearest free spot
    const c = centre(st);
    for (let ring = 0; ring <= 240 && !first; ring += 4) for (let k = 0; k < Math.max(1, ring) && !first; k++) {
      const a = (k / Math.max(1, ring)) * Math.PI * 2, x = c[0] + Math.cos(a) * ring, z = c[2] + Math.sin(a) * ring;
      if (!inBand(x, z)) continue;
      for (let y = 0; y < 6 && !first; y++) { const p = sidePose(x, z, y * 0.52); if (depth(p.o, p.u, pile, [], false) <= -MARGIN) first = { segs: [], at: { ...p, s: 0 } }; }
    }
    if (first) return { start: first.at, segs: [], T: 0, rest: { id, k: 'side', o: first.at.o, u: first.at.u, s: 0 }, landT: [] };
    first = settleTo(st, L, c[0], Math.max(c[2], CABINET.z1 + CAN_R + 8), st.u[0] >= 0 ? 0 : Math.PI);
  }   // a floor so full nothing is free (never seen in tests)
  const F0 = first, at0 = F0.at, c0 = centre(at0), tSettle = segsT(F0.segs);
  const stain = rnd() < T.PILE_STAIN_CHANCE ? Math.round(lerp(T.PILE_STAIN_CM[0], T.PILE_STAIN_CM[1], rnd()) * 10) / 10 : 0;
  const tryRoll = (rest: PileCan, segs: Seg[]): Roll | null => {
    const all = [...F0.segs, ...segs], R: Roll = { start: st, segs: all, T: segsT(all), rest, landT: [0] };
    if (stain) rest.st = stain;
    if (blocked(rest.o, rest.u, pile)) return null;
    return clear(R, pile, tSettle) ? R : null;
  };
  const rock = (kind: PileKind, extra: Partial<Extract<Seg, { m: 'rock' }>> = {}): Seg => ({ m: 'rock', d: T.PILE_ROCK_SEC, kind, amp: kind === 'side' ? 0.35 : kind === 'lean' || kind === 'cross' ? 0.05 : 0.07, ...extra });
  const round = (f: { o: V3; u: V3 }) => ({ o: f.o.map(v => Math.round(v * 100) / 100) as V3, u: norm(f.u).map(v => Math.round(v * 10000) / 10000) as V3 });
  const r3 = (v: number) => Math.round(v * 1000) / 1000;
  // the time left for the roll itself, and how far that goes
  const budget = (after: number) => Math.max(0.12, T1 - tSettle - after - T.PILE_ROCK_SEC);
  const rollD = (dist: number, after: number) => clamp(Math.max(T0 - tSettle - after - T.PILE_ROCK_SEC, dist / T.PILE_ROLL_CM_PER_SEC), 0.12, budget(after));
  const dirX = L.vx >= 0 ? 1 : -1;
  const spot = (minD: number, maxD: number) => {
    const ang = Math.atan2(0.6 + rnd() * 0.8, dirX * (0.4 + rnd() * 0.9)) + (rnd() - 0.5) * 1.6, D = lerp(minD, maxD, rnd());
    return [c0[0] + Math.cos(ang) * D, c0[2] + Math.sin(ang) * D] as [number, number];
  };
  const kinds: string[] = [];
  const order = rnd();
  for (const [k, p] of [['leanBin', T.PILE_ODDS.leanBin], ['cross', T.PILE_ODDS.cross], ['leanCan', T.PILE_ODDS.leanCan], ['stand', T.PILE_ODDS.stand]] as [string, number][]) if (rnd() < p) kinds.push(k);
  if (order < 0.5) kinds.reverse();
  kinds.push('side');
  const upT = T.PILE_RISE_SEC, tipT = T.PILE_TIP_SEC, reach = (after: number) => budget(after) * T.PILE_ROLL_CM_PER_SEC * 1.6;
  for (let tries = 0; tries < 64 && !spent(); tries++) {
    const kind = kinds[Math.min(kinds.length - 1, Math.floor(tries / 8))];
    if (kind === 'side') {
      // a can rolls on into open floor: of a handful of spots in reach, the ones with the most room round them first (and off the
      // throw's line, where the next miss comes down)
      const cand: { x: number; z: number; yaw: number; room: number }[] = [];
      for (let j = 0; j < 10; j++) {
        const [x, z] = spot(Math.min(T.PILE_ROLL_CM[0], reach(0)), Math.min(T.PILE_ROLL_CM[1], reach(0))); if (!inBand(x, z)) continue;
        // it rolls across its own line: its yaw ends square to the way it went, give or take; the end that led keeps leading
        const go = Math.atan2(z - c0[2], x - c0[0]); let yaw = go + Math.PI / 2 + (rnd() - 0.5) * 0.7;
        if (dot(yawDir(yaw), at0.u) < 0) yaw += Math.PI;
        const room = pile.reduce((m, q) => Math.min(m, Math.hypot(centre(q)[0] - x, centre(q)[2] - z)), 40) + 0.25 * Math.min(30, Math.abs(z - PLANE_Z)) - 0.25 * Math.hypot(x - c0[0], z - c0[2]);
        cand.push({ x, z, yaw, room });
      }
      cand.sort((a, b) => b.room - a.room);
      for (const { x, z, yaw } of cand.slice(0, 4)) {
        const pose = round(sidePose(x, z, yaw)), d0 = Math.hypot(x - c0[0], z - c0[2]);
        const r1 = rollTo(at0, pose, rollD(d0, 0)), rest: PileCan = { id, k: 'side', ...pose, s: r3(r1.at.s) };
        const R = tryRoll(rest, [r1.seg, rock('side')]); if (R) return R;
      }
      tries += 3;
      continue;
    }
    // the others end upright first: lying with the lid toward h, it rises on the rim point k
    let f: V3, d: V3, th = 0, on: number | undefined, k: PileKind;
    if (kind === 'stand') {
      const [x, z] = spot(4, Math.min(22, reach(upT))); if (!inBand(x, z)) continue;
      const lid = rnd() < 0.4; k = lid ? 'lid' : 'base';
      const h = yawDir(rnd() * Math.PI * 2), kk: V3 = [x, 0, z];
      const lyingA = risePose(kk, h, 0), lying = lid ? flip(lyingA, 0) : { ...lyingA, s: 0 };
      if (blocked(lying.o, lying.u, pile)) continue;
      const r1 = rollTo(at0, lying, rollD(Math.hypot(x - c0[0], z - c0[2]), upT)), s1 = r3(r1.at.s), up = segEnd({ m: 'rise', d: 0, k: kk, h, s: s1, lid }, r1.at);
      const rest: PileCan = { id, k, ...round(up), s: s1 };
      const R = tryRoll(rest, [r1.seg, { m: 'rise', d: upT, k: kk, h, s: s1, lid }, rock(k, { k: kk, h, lid })]); if (R) return R;
      continue;
    }
    if (kind === 'leanBin') {
      const az0 = Math.atan2(c0[2] - BIN3.z, c0[0] - BIN3.x), az = az0 + (rnd() - 0.5) * 1.4; th = lerp(0.2, 0.5, rnd());
      ({ f, d } = leanFoot(BIN3.x, BIN3.z, BIN3.r, az, th)); on = -1; k = 'lean';
    } else if (kind === 'leanCan') {
      const ups = pile.filter(q => q.k === 'base' || q.k === 'lid');
      if (!ups.length) continue;
      const q = ups[Math.floor(rnd() * ups.length)], qc = centre(q);
      const az = Math.atan2(c0[2] - qc[2], c0[0] - qc[0]) + (rnd() - 0.5) * 1.6; th = lerp(0.2, 0.42, rnd());
      ({ f, d } = leanFoot(qc[0], qc[2], CAN_R, az, th)); on = q.id; k = 'lean';
    } else {   // cross
      const lying = pile.filter(q => q.k === 'side');
      if (!lying.length) continue;
      const q = lying[Math.floor(rnd() * lying.length)];
      const phi = lerp(0.5, 0.8, rnd()), off = (rnd() - 0.5) * (CAN_L - 2 * CAN_R - 2), sg = rnd() < 0.5 ? 1 : -1;
      const cf = crossFoot(q, off, sg, phi); f = cf.f; d = cf.d; th = cf.th; on = q.id; k = 'cross';
    }
    if (Math.hypot(f[0] - c0[0], f[2] - c0[2]) > reach(upT + tipT) || !inBand(f[0], f[2])) continue;
    // lying first, its lid away from what it leans on, its rim point 2r back from the foot; it rises, then tips on the foot
    const h = mul(d, -1) as V3, kk: V3 = [f[0] - 2 * CAN_R * d[0], 0, f[2] - 2 * CAN_R * d[2]];
    const lying = { ...risePose(kk, h, 0), s: 0 };
    if (blocked(lying.o, lying.u, pile)) continue;
    const r1 = rollTo(at0, lying, rollD(Math.hypot(kk[0] - c0[0], kk[2] - c0[2]), upT + tipT)), s1 = r3(r1.at.s);
    const rest: PileCan = { id, k, ...round(tipPose(f, d, th)), s: s1, on };
    const R = tryRoll(rest, [r1.seg, { m: 'rise', d: upT, k: kk, h, s: s1, lid: false }, { m: 'tip', d: tipT, f, d3: d, th, s: s1 }, rock(k, { f, d3: d, th })]);
    if (R) return R;
  }
  // nothing further fits: it stays where it came down, and rocks there
  const rest: PileCan = { id, k: 'side', ...round(at0), s: r3(at0.s) };
  if (stain) rest.st = stain;
  const still: Seg = { m: 'move', d: Math.max(0.05, T0 - tSettle - T.PILE_ROCK_SEC), to: { ...rest } };
  const withRock: Roll = { start: st, segs: [...F0.segs, still, rock('side')], T: 0, rest, landT: [0] }; withRock.T = segsT(withRock.segs);
  if (clear(withRock, pile, tSettle)) return withRock;
  const segs = [...F0.segs, { ...still, d: Math.max(0.05, T0 - tSettle) } as Seg];   // packed in tight: no room to rock
  return { start: st, segs, T: segsT(segs), rest, landT: [0] };
}

/** A can put down by your chair when you close the break with the empty in your hand (no roll: it is set down). Null if the floor
 *  has no free spot (it goes in the bin then: the floor keeps its newest). */
export function placeDropped(pile: readonly PileCan[], id: number): PileCan | null {
  const rnd = pileRng(pileSeed(pile.length, id, 7));
  for (let k = 0; k < 600; k++) {   // by the chair: in front, near the middle; further out the fuller it is
    const x = -14 + (rnd() - 0.5) * (10 + k * 0.5), z = BIN3.z + T.PILE_BAND[1] - 3 - rnd() * Math.min(T.PILE_BAND[1] - T.PILE_BAND[0], 25 + k / 4), yaw = rnd() * Math.PI;
    if (!inBand(x, z)) continue;
    const p = sidePose(x, z, yaw); if (!blocked(p.o, p.u, pile)) return { id, k: 'side', o: p.o.map(v => Math.round(v * 100) / 100) as V3, u: p.u.map(v => Math.round(v * 10000) / 10000) as V3, s: Math.round(rnd() * 600) / 100 };
  }
  return null;
}

/** The pile kept: the newest `max` cans; a can whose support went with the old ones goes too (it would float). */
export function trimPile(pile: PileCan[], max = T.MONSTER_FLOOR_CANS_MAX): PileCan[] {
  let out = pile.slice(-max);
  for (let changed = true; changed;) {
    changed = false;
    const ids = new Set(out.map(c => c.id));
    const keep = out.filter(c => c.on == null || c.on === -1 || ids.has(c.on));
    if (keep.length !== out.length) { out = keep; changed = true; }
  }
  return out;
}
export const nextPileId = (pile: readonly PileCan[]) => pile.reduce((m, c) => Math.max(m, c.id), -1) + 1;
const isPile = (c: unknown): c is PileCan => !!c && typeof c === 'object' && 'k' in (c as object) && 'o' in (c as object);
/** An older save's floor (the 2D poses of 0.280.0 and before): each can laid on its side at its place along the floor, spread over
 *  the band's depth on the pile's own dice; nothing goes through anything. */
export function migratePile(raw: unknown): PileCan[] {
  if (!Array.isArray(raw)) return [];
  const out: PileCan[] = [];
  for (const c of raw) {
    if (isPile(c)) { out.push(c); continue; }
    const p = c as { x?: number; y?: number; a?: number }; if (typeof p.x !== 'number') continue;
    const id = nextPileId(out), rnd = pileRng(pileSeed(p.x, p.y ?? 0, p.a ?? 0, id));
    let put: PileCan | null = null;
    for (let k = 0; k < 120 && !put; k++) {
      const x = clamp(planeX(p.x) + (rnd() - 0.5) * k * 0.6, -100, SIDE_X - 10), z = BIN3.z + lerp(T.PILE_BAND[0], T.PILE_BAND[1], rnd()), yaw = rnd() * Math.PI;
      if (!inBand(x, z)) continue;
      const q = sidePose(x, z, yaw); if (!blocked(q.o, q.u, out)) put = { id, k: 'side', o: q.o, u: q.u, s: Math.round(rnd() * 600) / 100 };
    }
    if (put) out.push(put);
  }
  return out;
}
