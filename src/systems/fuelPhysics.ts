// Goblin Fuel physics (#61): the drink (particles in a tilting can, his mouth swallows at a steady rate) and the
// throw (rigid capsules with friction, sleeping cans as walls until hit). No drawing here: ui/monsterScene.ts draws
// and feeds input; test/pour.ts and test/toss.ts run these headless. Scene units are px of the 600x300 canvas.
import { T } from '../config/tuning';

export type V = [number, number];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const GRAV = 1100;

// ---------- the drink (side view) ----------
export const DESK_TOP = 236;                       // off screen in the zoomed drink view, but spills still land on it
export const REST: V = [322, 168];                 // where the can floats when you let go of it
/** Where the held can may go (its middle, physics px; #398: up to the picture's top, so the jet can fall from high up). */
export const POUR_BOX = { x0: 120, x1: 480, y0: 4 };   // #398: x moved right with his mouth (was 160 to 410), y up to the top (was 60)
/** #398: him, one model for the picture and the physics. His profile is the renderer's (render/page/ebreak.js HEAD, TORSO: the
 *  same numbers, in cm about the head's pivot, +x back, +y down; test/gfdrink.py checks the two agree). On screen the pivot is
 *  DK_NECK and a cm is DK_S px; he leans back in the chair by T.MONSTER_LEAN about his hips (HIP), tips his head back by
 *  T.MONSTER_HEAD_TILT about the pivot, drops his lower jaw by T.MONSTER_JAW about its hinge (JAW_HINGE), and the whole of him is
 *  moved T.MONSTER_DRINK_SHIFT so his head stays in the picture. The physics' px are the scene's plus DRINK_OFF (it was the lips'
 *  offset at the old 0.3 rad tilt), so the can and the drops are drawn 1:1. */
export const DK_NECK: V = [300, 150], DK_S = 5.18, HIP: V = [6, 40], JAW_HINGE: V = [1.6, -2.6];
export const DRINK_OFF: V = [-187, -3];
export const HEAD_SKIN: V[] = [[0, -18.2], [-6.8, -16.6], [-9.4, -12.4], [-10.2, -8.9], [-9.5, -7.6], [-10.3, -6.8], [-12.5, -3.6], [-10.5, -2.6], [-10.5, -1.5], [-10, -0.7], [-10.3, 0], [-9.7, 1], [-9.9, 2.4], [-8.4, 3.7], [-3.6, 3.1], [-2.6, 3.6], [1.4, 3.4], [5.4, 1.6], [7.4, -1.4], [8.9, -6], [8.2, -11], [4.6, -15.6]];
export const TORSO: V[] = [[-4.4, 10.4], [0.8, 7.6], [6.6, 6.2], [12, 9.6], [19, 12], [24, 18], [26, 40], [-14, 40], [-13, 24], [-9, 15]];
/** The open mouth: from the upper lip back to the hinge, then along the dropped jaw's top edge to its front (cm, before the jaw turns). */
export const MOUTH_CAV: { up: V[]; jaw: V[] } = { up: [[-10.5, -1.5], [-6, -2.2]], jaw: [[-3, -0.6], [-10, -0.7]] };
/** Which of the skin's points are the lower jaw's (they turn with it). */
export const onJaw = (p: V) => p[1] > -1.0 && p[0] < 2;
export interface Pose { th: number; lean: number; jaw: number; dx: number; dy: number }
export const drinkPose = (open = 1): Pose => ({ th: T.MONSTER_HEAD_TILT, lean: T.MONSTER_LEAN, jaw: T.MONSTER_JAW * open, dx: T.MONSTER_DRINK_SHIFT[0], dy: T.MONSTER_DRINK_SHIFT[1] });
const rot = (p: V, a: number, o: V): V => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
/** A body point (cm about the pivot, not turning with the head) on screen. */
export function bodyScene(p: V, P: Pose): V {
  const q: V = [DK_NECK[0] + p[0] * DK_S, DK_NECK[1] + p[1] * DK_S], h: V = [DK_NECK[0] + HIP[0] * DK_S, DK_NECK[1] + HIP[1] * DK_S];
  const r = rot(q, P.lean, h); return [r[0] + P.dx, r[1] + P.dy];
}
/** A head point on screen; jaw: it is on the lower jaw (turns about the hinge first). */
export function headScene(p: V, P: Pose, jaw = false): V {
  const j = jaw ? rot(p, -P.jaw, JAW_HINGE) : p;
  return bodyScene(rot(j, P.th, [0, 0]), P);
}
const toPhys = (q: V): V => [q[0] - DRINK_OFF[0], q[1] - DRINK_OFF[1]];
/** His outline in the physics' px: the open mouth (what is caught), his face with the jaw, his neck and his body (what spills). */
export function drinkGeom(open = 1) {
  const P = drinkPose(open), H = (p: V, j = false) => toPhys(headScene(p, P, j)), B = (p: V) => toPhys(bodyScene(p, P));
  const mouth = [...MOUTH_CAV.up.map(p => H(p)), H(JAW_HINGE), ...MOUTH_CAV.jaw.map(p => H(p, true))];
  const up: V[] = [], jaw: V[] = [H(JAW_HINGE)]; let put = false;
  for (const p of HEAD_SKIN) { if (onJaw(p)) { jaw.push(H(p, true)); if (!put) { up.push(H(JAW_HINGE)); put = true; } } else up.push(H(p)); }
  const neck = [H([-2.6, 3.6]), B([-4.4, 10.4]), B([6.6, 6.2]), H([5.4, 1.6])];
  const cx = mouth.reduce((a, q) => a + q[0], 0) / mouth.length, cy = mouth.reduce((a, q) => a + q[1], 0) / mouth.length;
  return { mouth, face: up, jaw, neck, body: TORSO.map(B), centre: [cx, cy] as V };
}
let GEOM_KEY = '', GEOM = drinkGeom();
const geom = (open: number) => { const k = `${T.MONSTER_HEAD_TILT},${T.MONSTER_LEAN},${T.MONSTER_JAW},${T.MONSTER_DRINK_SHIFT},${open > 0.4 ? 1 : 0}`; if (k !== GEOM_KEY) { GEOM_KEY = k; GEOM = drinkGeom(open > 0.4 ? 1 : 0); } return GEOM; };
/** Where to aim: the open mouth's middle (physics px). */
export const MOUTH = { x: GEOM.centre[0], y: GEOM.centre[1] };
/** #411: the can's right limit follows his mouth, as the left one does (monsterScene: 230 px left of it): 5 px past it (480 with him at -46). */
POUR_BOX.x1 = Math.round(MOUTH.x) + 5;
/** The can's inside in its own coords (y down, the top at -39), and the opening in the lid. */
export const IN = { l: -19, r: 19, t: -39, b: 40 }, HOLE = { l: 4, r: 19 };
export function inPoly(pts: V[], x: number, y: number) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const PD = 5.2;                                    // particle spacing

/** s: 0 in the can, 1 in the air, 2 swallowed, 3 spilled. */
export interface Drop { x: number; y: number; px: number; py: number; vx: number; vy: number; s: 0 | 1 | 2 | 3; t: number; over?: boolean; k?: number; lt?: number; ly?: number; sx?: number; sy?: number }
export interface Pour {
  x: number; y: number; a: number; held: boolean;
  drops: Drop[]; mouth: number; drunk: number; open: number; gulp: number;
  gulpAcc: number; overflow: number[]; coughCd: number; t: number; puddle: number[]; done: boolean;
  left: number; caughtAt: number[]; lastIn: number; gulps: number; gulpT: number; shown: number;   // #404 the last catch; his gulps; what the IN YOU bar shows (swallowed at the last gulp)
    // #398: drops out of the can so far (each its number); when each caught drop went in (the splash)
  // #403 the heavy can: where the hand is (the can trails it on a spring, then swings), its speed; the outflow allowed so far (drops);
  // the next glug (s), the surge left (s), glugs so far; the last drop out (s)
  bx: number; by: number; vx: number; vy: number; sw: number; budget: number; glugIn: number; surge: number; glugs: number; lastOut: number;
}
export interface PourInput { held: boolean; tx: number; ty: number; tilt: boolean }
export interface PourEvents { gulp?(k: number): void; splash?(): void; cough?(): void; caught?(d: Drop): void; glug?(fill: number): void }

export function newPour(): Pour {
  const [rx, ry] = REST, drops: Drop[] = [], cols = 7;
  for (let i = 0; i < T.MONSTER_FLUID_N; i++) {
    const lx = -15.6 + (i % cols) * 5.2 + (Math.floor(i / cols) % 2) * 1.3, ly = IN.b - 2.6 - Math.floor(i / cols) * 4.6;
    drops.push({ x: rx + lx, y: ry + ly, px: rx + lx, py: ry + ly, vx: 0, vy: 0, s: 0, t: 0 });
  }
  return { x: rx, y: ry, a: 0, held: false, drops, mouth: 0, drunk: 0, open: 0, gulp: 0, gulpAcc: 0, overflow: [], coughCd: 0, t: 0, puddle: [], done: false, left: 0, caughtAt: [], lastIn: -9, gulps: 0, gulpT: -9, shown: 0,
    bx: rx, by: ry, vx: 0, vy: 0, sw: 0, budget: 0, glugIn: 0, surge: 0, glugs: 0, lastOut: -9 };
}
/** Where the opening is in the scene, for a can at (x, y) tilted by a (clockwise, toward him). */
export function holeAt(x: number, y: number, a: number): V { return [x + 12 * Math.cos(a) + 40 * Math.sin(a), y + 12 * Math.sin(a) - 40 * Math.cos(a)]; }
/** Where to hold the can so its opening sits on (hx, hy) at tilt a. */
export function canFor(hx: number, hy: number, a: number): V { return [hx - (12 * Math.cos(a) + 40 * Math.sin(a)), hy - (12 * Math.sin(a) - 40 * Math.cos(a))]; }
export const share = (p: Pour) => p.drunk / p.drops.length;
export const inCan = (p: Pour) => p.drops.reduce((k, d) => k + (d.s === 0 ? 1 : 0), 0);
export const inAir = (p: Pour) => p.drops.reduce((k, d) => k + (d.s === 1 ? 1 : 0), 0);

/** The speed a drop leaves the hole at, along the can: a fuller can a little faster, a glug's surge faster still (the arc jumps). */
export const pourSpeed = (p: Pour) => T.MONSTER_POUR_SPEED * (0.6 + 0.4 * inCan(p) / p.drops.length) * (p.surge > 0 ? T.MONSTER_GLUG_SPEED : 1);
/** A drop leaves the can (#398): out along the can's axis at the pour speed, then only gravity (#403: no sideways push, so every drop
 *  takes the path the one before it took and together they draw one rope). The fluid's slosh never throws it. */
function leave(p: Pour, d: Drop, dt: number) {
  d.s = 1; d.k = p.left++; d.lt = p.t; d.ly = d.y; p.lastOut = p.t;
  const v = pourSpeed(p), ax = Math.sin(p.a), ay = -Math.cos(p.a);
  d.px = d.x - ax * v * dt; d.py = d.y - ay * v * dt;   // velocities come from the step's move (x - px): set there
  // something of the can's own swing goes with it (a drop leaves with part of the hole's speed)
  d.px -= p.vx * 0.5 * dt; d.py -= p.vy * 0.5 * dt;
}
/** How hard it pours at this tilt, 0 to 1 (#403). */
export const flowK = (a: number) => { const k = clamp((a - T.MONSTER_FLOW_A0) / (T.MONSTER_FLOW_A1 - T.MONSTER_FLOW_A0), 0, 1); return k * k; };
function fluidStep(p: Pour, dt: number) {
  const cs = Math.cos(p.a), sn = Math.sin(p.a);
  const act = p.drops.filter(d => d.s < 2);
  for (const d of act) { d.vy += GRAV * dt; d.px = d.x; d.py = d.y; d.x += d.vx * dt; d.y += d.vy * dt; }
  const inside = act.filter(d => d.s === 0);   // #403: only the liquid in the can presses on itself; a drop in the air flies on its own path
  for (let it = 0; it < 2; it++) {
    for (let i = 0; i < inside.length; i++) {
      const a = inside[i];
      for (let j = i + 1; j < inside.length; j++) {
        const b = inside[j], dx = b.x - a.x, dy = b.y - a.y;
        if (dx > PD || dx < -PD || dy > PD || dy < -PD) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 >= PD * PD || d2 < 1e-6) continue;
        const d = Math.sqrt(d2), k = ((PD - d) / d) * 0.4;
        a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k;
      }
    }
    for (const d of act) if (d.s === 0) {
      const dx = d.x - p.x, dy = d.y - p.y;
      let lx = dx * cs + dy * sn, ly = -dx * sn + dy * cs;
      // at the hole it goes out if the flow allows one more drop now (#403: the hole lets so much a second through, by the tilt)
      if (ly < IN.t) { if (lx > HOLE.l && lx <= HOLE.r + 0.5 && p.budget >= 1) { p.budget -= 1; leave(p, d, dt); continue; } ly = IN.t; }
      ly = Math.min(ly, IN.b); lx = clamp(lx, IN.l, IN.r);
      d.x = p.x + lx * cs - ly * sn; d.y = p.y + lx * sn + ly * cs;
    }
  }
  for (const d of act) {
    const damp = d.s === 0 ? 0.985 : 0.998;        // the can's walls calm the slosh a little
    d.vx = ((d.x - d.px) / dt) * damp; d.vy = ((d.y - d.py) / dt) * damp;
    const sp = Math.hypot(d.vx, d.vy); if (sp > 700) { d.vx *= 700 / sp; d.vy *= 700 / sp; }
  }
}

/** One frame of the drink. The can follows the mouse once picked up; Space tilts it toward him wherever it is, letting go tilts it back. */
export function stepPour(p: Pour, dt: number, inp: PourInput, ev: PourEvents = {}) {
  p.t += dt;
  p.held = inp.held && !p.done;
  const [rx, ry] = REST;
  // #403 the heavy can: it trails the hand on a spring (a little behind, a little past), and swings, more the higher it is held
  const tx = p.held ? clamp(inp.tx, POUR_BOX.x0, POUR_BOX.x1) : rx, ty = p.held ? clamp(inp.ty, POUR_BOX.y0, ry) : ry;
  const w = T.MONSTER_CAN_SPRING, z = T.MONSTER_CAN_DAMP, sub = Math.max(1, Math.ceil(dt / 0.005));
  for (let i = 0; i < sub; i++) {
    const h = dt / sub;
    p.vx += (w * w * (tx - p.bx) - 2 * z * w * p.vx) * h; p.vy += (w * w * (ty - p.by) - 2 * z * w * p.vy) * h;
    p.bx += p.vx * h; p.by += p.vy * h;
  }
  const high = clamp((MOUTH.y - p.by) / T.MONSTER_SWAY_HIGH, 0, 1), amp = p.held ? T.MONSTER_SWAY_PX[0] + (T.MONSTER_SWAY_PX[1] - T.MONSTER_SWAY_PX[0]) * high : 0;
  p.sw += (amp - p.sw) * Math.min(1, dt * 4);
  p.x = p.bx + p.sw * Math.sin((p.t * 2 * Math.PI) / T.MONSTER_SWAY_SEC); p.y = p.by;
  if (inp.tilt && !p.done) p.a = Math.min(T.MONSTER_TILT_MAX, p.a + T.MONSTER_TILT_SPEED * dt);
  else p.a = Math.max(0, p.a - T.MONSTER_TILT_BACK * dt);
  // #403 the flow: the hole lets through so much a second by the tilt, more in a glug's surge; a glug comes round while it flows
  const fk = flowK(p.a), flowing = p.t - p.lastOut < 0.25;
  p.surge = Math.max(0, p.surge - dt);
  if (flowing && fk > 0) {
    p.glugIn -= dt;
    if (p.glugIn <= 0) { p.surge = T.MONSTER_GLUG_SEC; p.glugs++; p.glugIn = T.MONSTER_GLUG_SLOW + (T.MONSTER_GLUG_FAST - T.MONSTER_GLUG_SLOW) * Math.sqrt(fk); ev.glug?.(inCan(p) / p.drops.length); }
  } else p.glugIn = Math.min(p.glugIn, 0.2);   // the first glug comes soon after it starts to flow
  const rate = fk > 0 ? (T.MONSTER_FLOW_MIN + (T.MONSTER_FLOW_MAX - T.MONSTER_FLOW_MIN) * fk) * (p.surge > 0 ? T.MONSTER_GLUG_BOOST : 1) : 0;
  p.budget = Math.min(1.5, p.budget + rate * dt);
  for (let i = 0; i < 3; i++) fluidStep(p, dt / 3);
  // #398: his jaw is open while the can is up (it closes when you let go). Only drops that land in the open mouth count: no snap
  // at the lips any more (MONSTER_LIPS went); what hits his face, neck or body runs off and falls away (spilled)
  p.open += ((p.held ? 1 : 0) - p.open) * Math.min(1, dt * 10);
  const G = geom(p.open);
  for (const d of p.drops) {
    if (d.s === 1) {
      if (!d.over && p.open > 0.4 && inPoly(G.mouth, d.x, d.y)) {
        if (p.mouth < T.MONSTER_MOUTH_CAP) { d.s = 2; p.mouth++; p.drunk++; p.caughtAt.push(p.t); p.lastIn = p.t; ev.caught?.(d); }
        else { d.over = true; d.vx = 50; d.vy = 40; p.overflow.push(p.t); }        // too much at once: down his chin
      } else if (inPoly(G.face, d.x, d.y) || inPoly(G.jaw, d.x, d.y) || inPoly(G.neck, d.x, d.y) || inPoly(G.body, d.x, d.y)) { d.s = 3; d.t = 0; d.vx = 0; d.vy = 30; }
      else if (d.y > DESK_TOP - 2.6 && d.x < 404) { d.s = 3; d.t = 0; d.y = DESK_TOP; d.vy = 0; p.puddle.push(d.x); ev.splash?.(); }
      else if (d.y > 320 || d.x < -10 || d.x > 610) { d.s = 3; d.t = 9; }
    } else if (d.s === 3) { d.t += dt; d.y += d.vy * dt; d.vy = Math.max(0, d.vy - 40 * dt); }
  }
  // he swallows at a steady rate
  const sw = Math.min(p.mouth, T.MONSTER_SWALLOW * dt);
  p.mouth -= sw; p.gulpAcc += sw;
  // #404 a gulp per mouthful (its tempo is the fill rate), or what's left once nothing has come in for a moment; the bar shows each gulp
  if (p.gulpAcc >= T.MONSTER_GULP_MOUTHFUL - 1e-6 || (p.gulpAcc >= 1 && p.mouth < 1e-6 && p.t - p.lastIn >= T.MONSTER_GULP_FLUSH_SEC && p.t - p.gulpT >= 1 / 3)) {
    p.gulpAcc = Math.max(0, p.gulpAcc - T.MONSTER_GULP_MOUTHFUL); p.gulp = 1; p.gulps++; p.gulpT = p.t; p.shown = p.drunk - p.mouth; ev.gulp?.(p.gulps - 1);
  }
  p.gulp = Math.max(0, p.gulp - dt * 3);
  p.overflow = p.overflow.filter(x => p.t - x < 0.7); p.caughtAt = p.caughtAt.filter(x => p.t - x < 0.3);
  p.coughCd -= dt;
  if (p.overflow.length >= 5 && p.coughCd <= 0) {                                 // choked on it: what's at his lips sprays out
    p.coughCd = 2.5; p.overflow = [];
    for (const d of p.drops) if (d.s === 1 && Math.hypot(d.x - MOUTH.x, d.y - MOUTH.y) < 40) { d.vx = -160 - Math.random() * 120; d.vy = -60; d.over = true; }
    ev.cough?.();
  }
  if (!p.done && inCan(p) <= 2 && inAir(p) === 0 && p.mouth < 0.5) { p.done = true; p.held = false; p.shown = p.drunk; }
}

// ---------- the throw (side view) ----------
export const FLOOR = 272, BIN = { l: 468, r: 542, top: 196, bl: 477, br: 533 };
export const CR = 8.5, CHL = 13;                  // a can: a capsule of radius CR around a segment of half-length CHL
const INERTIA = 95;
/** #397: the low cabinet between you and the bin, now a body the can hits (it was only in the picture): the room's cabinet
 *  (X -111 to -49 cm, its top at 60 cm) in the throw's px (the scene's toss mapping: 74 px for 26 cm across, 76 for 32 up). */
export const CAB = { l: 32.5, r: 209, top: 129.5 };
/** His throwing hand (#397): just left of the cabinet, a little above its top, about 1.7 m from the bin (it was 272, 146 by the
 *  bin). The slingshot's reach and strength are T.MONSTER_TOSS_PULL and T.MONSTER_TOSS_LAUNCH. */
export const HAND: V = [20, 112];
export const LEFT = -150, CEIL = -110;            // the room's left side and its top: out of the picture (#397; they were 0 and 0)
const SW = 600;
const STATICS: [number, number, number, number][] = [
  [LEFT - 40, FLOOR, SW + 40, FLOOR], [LEFT, CEIL - 60, LEFT, FLOOR], [SW, CEIL - 60, SW, FLOOR], [LEFT, CEIL, SW, CEIL],
  [CAB.l, CAB.top, CAB.l, FLOOR], [CAB.l, CAB.top, CAB.r, CAB.top], [CAB.r, CAB.top, CAB.r, FLOOR],
  [BIN.l, BIN.top, BIN.bl, FLOOR], [BIN.r, BIN.top, BIN.br, FLOOR],
];

export interface Body { x: number; y: number; vx: number; vy: number; a: number; w: number; sleep: number; asleep: boolean }
/** #401: where a miss leaves the 2D throw: the moment it lands on the floor outside the bin or on the cabinet's top (or comes to rest
 *  without either, on the bin's rim), with its speed. systems/pile.ts takes it from there. */
export interface TossLanding { x: number; y: number; a: number; vx: number; vy: number; on: 'floor' | 'cabinet' | 'rest' }
export interface Toss { bodies: Body[]; thrown: Body | null; t: number; touched: { rim: boolean; wall: boolean }; entered: boolean; settled: boolean; inBin: boolean; hitDown?: 'floor' | 'cabinet'; landing?: TossLanding }
export interface TossEvents { clank?(power: number): void; binDrop?(): void }
export const inBinAt = (x: number, y: number) => x > BIN.bl - 2 && x < BIN.br + 2 && y > BIN.top;

export function newToss(poses: { x: number; y: number; a: number }[]): Toss {
  return { bodies: poses.map(p => ({ x: p.x, y: p.y, vx: 0, vy: 0, a: p.a, w: 0, sleep: 1, asleep: true })), thrown: null, t: 0, touched: { rim: false, wall: false }, entered: false, settled: false, inBin: false };
}
/** The slingshot: the can starts where it was pulled to (hand + pull) and flies the other way. A pull is only ever back
 *  (left): pulled forward it would start inside the cabinet, so the hand stops at its own x (#397). */
export function launch(s: Toss, pullX: number, pullY: number) {
  pullX = Math.min(0, pullX);
  const L = T.MONSTER_TOSS_LAUNCH;
  const b: Body = { x: HAND[0] + pullX, y: HAND[1] + pullY, vx: -pullX * L, vy: -pullY * L, a: -Math.PI / 2, w: clamp(-pullX * 0.06, -6, 6) + 2, sleep: 0, asleep: false };
  s.thrown = b; s.bodies.push(b);
}

const axis = (b: Body): [number, number, number, number] => { const ux = Math.cos(b.a) * CHL, uy = Math.sin(b.a) * CHL; return [b.x - ux, b.y - uy, b.x + ux, b.y + uy]; };
function closestSegSeg(p1x: number, p1y: number, q1x: number, q1y: number, p2x: number, p2y: number, q2x: number, q2y: number): [number, number, number, number] {
  const d1x = q1x - p1x, d1y = q1y - p1y, d2x = q2x - p2x, d2y = q2y - p2y, rx = p1x - p2x, ry = p1y - p2y;
  const a = d1x * d1x + d1y * d1y, e = d2x * d2x + d2y * d2y, f = d2x * rx + d2y * ry;
  let s = 0, t = 0;
  if (a <= 1e-9 && e <= 1e-9) { s = 0; t = 0; }
  else if (a <= 1e-9) { t = clamp(f / e, 0, 1); }
  else {
    const cc = d1x * rx + d1y * ry;
    if (e <= 1e-9) { s = clamp(-cc / a, 0, 1); }
    else {
      const b = d1x * d2x + d1y * d2y, den = a * e - b * b;
      s = den > 1e-9 ? clamp((b * f - cc * e) / den, 0, 1) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp(-cc / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - cc) / a, 0, 1); }
    }
  }
  return [p1x + d1x * s, p1y + d1y * s, p2x + d2x * t, p2y + d2y * t];
}
function closestPtSeg(px: number, py: number, x1: number, y1: number, x2: number, y2: number): V {
  const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy, k = l ? clamp(((px - x1) * dx + (py - y1) * dy) / l, 0, 1) : 0;
  return [x1 + dx * k, y1 + dy * k];
}
/** One contact, A against B (null = a wall). n points from B to A. Returns the closing speed. */
function resolve(A: Body, B: Body | null, cx: number, cy: number, nx: number, ny: number, pen: number): number {
  const invB = B ? 1 : 0, invIB = invB / INERTIA;
  const corr = (Math.max(0, pen - 0.2) * 0.7) / (1 + invB);
  A.x += nx * corr; A.y += ny * corr; if (B) { B.x -= nx * corr; B.y -= ny * corr; }
  const rax = cx - A.x, ray = cy - A.y, rbx = B ? cx - B.x : 0, rby = B ? cy - B.y : 0;
  const vax = A.vx - A.w * ray, vay = A.vy + A.w * rax, vbx = B ? B.vx - B.w * rby : 0, vby = B ? B.vy + B.w * rbx : 0;
  const vn = (vax - vbx) * nx + (vay - vby) * ny;
  if (vn >= 0) return 0;
  const ran = rax * ny - ray * nx, rbn = rbx * ny - rby * nx;
  const kn = 1 + invB + (ran * ran) / INERTIA + rbn * rbn * invIB;
  const e = -vn > 70 ? 0.3 : 0;
  const j = (-(1 + e) * vn) / kn;
  A.vx += j * nx; A.vy += j * ny; A.w += (ran * j) / INERTIA;
  if (B) { B.vx -= j * nx; B.vy -= j * ny; B.w -= rbn * j * invIB; }
  const tx = -ny, ty = nx;                         // friction
  const vax2 = A.vx - A.w * ray, vay2 = A.vy + A.w * rax, vbx2 = B ? B.vx - B.w * rby : 0, vby2 = B ? B.vy + B.w * rbx : 0;
  const vt = (vax2 - vbx2) * tx + (vay2 - vby2) * ty;
  const rat = rax * ty - ray * tx, rbt = rbx * ty - rby * tx;
  const kt = 1 + invB + (rat * rat) / INERTIA + rbt * rbt * invIB;
  const jt = clamp(-vt / kt, -0.45 * j, 0.45 * j);
  A.vx += jt * tx; A.vy += jt * ty; A.w += (rat * jt) / INERTIA;
  if (B) { B.vx -= jt * tx; B.vy -= jt * ty; B.w -= rbt * jt * invIB; }
  return -vn;
}
function bodiesStep(s: Toss, dt: number): number {
  let hit = 0;
  const { bodies, thrown } = s;
  for (const b of bodies) if (!b.asleep) { b.vy += GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; b.w *= 0.997; }
  for (let it = 0; it < 4; it++) {
    for (const A of bodies) {
      if (A.asleep) continue;
      const [ax1, ay1, ax2, ay2] = axis(A);
      for (const [sx1, sy1, sx2, sy2] of STATICS) {
        const cands: [number, number, number, number][] = [];
        for (const [px, py] of [[ax1, ay1], [ax2, ay2]] as V[]) { const [qx, qy] = closestPtSeg(px, py, sx1, sy1, sx2, sy2); cands.push([px, py, qx, qy]); }
        cands.push(closestSegSeg(ax1, ay1, ax2, ay2, sx1, sy1, sx2, sy2));
        for (const [px, py, qx, qy] of cands) {
          let nx = px - qx, ny = py - qy; const d = Math.hypot(nx, ny), pen = CR + 1 - d;
          if (pen <= 0) continue;
          if (d < 1e-6) { nx = 0; ny = -1; } else { nx /= d; ny /= d; }
          const vyIn = A.vy, v = resolve(A, null, px - nx * CR, py - ny * CR, nx, ny, pen);
          hit = Math.max(hit, v);
          // #401: it lands: on the floor, or coming down onto the cabinet's top (a launch that grazes its corner flies on)
          if (A === thrown && !s.hitDown && (sy1 === FLOOR && sy2 === FLOOR || sy1 === CAB.top && sy2 === CAB.top && vyIn > 60)) s.hitDown = sy1 === FLOOR ? 'floor' : 'cabinet';
          if (A === thrown && v > 30) {
            if ((sx1 === BIN.l || sx1 === BIN.r) && qy < BIN.top + 16) s.touched.rim = true;
            if (sx1 === SW || (sy1 === CEIL && sy2 === CEIL)) s.touched.wall = true;
          }
        }
      }
    }
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const A = bodies[i], B = bodies[j];
      if (A.asleep && B.asleep) continue;
      if (Math.abs(A.x - B.x) > 2 * (CHL + CR) + 2 || Math.abs(A.y - B.y) > 2 * (CHL + CR) + 2) continue;
      const [a1, a2, a3, a4] = axis(A), [b1, b2, b3, b4] = axis(B);
      const [px, py, qx, qy] = closestSegSeg(a1, a2, a3, a4, b1, b2, b3, b4);
      let nx = px - qx, ny = py - qy; const d = Math.hypot(nx, ny), pen = 2 * CR - d;
      if (pen <= 0) continue;
      if (d < 1e-6) { nx = 0; ny = -1; } else { nx /= d; ny /= d; }
      const mover = A.asleep ? B : A, other = mover === A ? B : A, sg = mover === A ? 1 : -1;
      // a sleeping can is a wall until it is hit hard enough to wake
      const v = resolve(mover, other.asleep ? null : other, (px + qx) / 2, (py + qy) / 2, nx * sg, ny * sg, pen);
      if (other.asleep && v > 25) { other.asleep = false; other.sleep = 0; }
      hit = Math.max(hit, v);
    }
  }
  for (const b of bodies) if (!b.asleep) {
    if (Math.hypot(b.vx, b.vy) < 7 && Math.abs(b.w) < 0.5) { b.sleep += dt; if (b.sleep > 0.45) { b.asleep = true; b.vx = b.vy = b.w = 0; } } else b.sleep = 0;
  }
  return hit;
}
/** One frame of the throw. Settles once the thrown can sleeps (or after 7 s). */
export function stepToss(s: Toss, dt: number, ev: TossEvents = {}) {
  let hit = 0;
  for (let i = 0; i < 6; i++) hit = Math.max(hit, bodiesStep(s, dt / 6));
  if (hit > 90) ev.clank?.(clamp(hit / 700, 0, 1));
  const b = s.thrown;
  if (!b || s.settled) return;
  s.t += dt;
  const inside = b.x > BIN.bl && b.x < BIN.br && b.y > BIN.top + 4;
  if (inside && !s.entered) { s.entered = true; ev.binDrop?.(); }
  if (s.hitDown === 'floor' && inside) s.hitDown = undefined;   // the bin's own bottom is the floor too: that is in
  // #401: a miss leaves the slice where it first lands (or where it stops without landing): from here it rolls in 3D (systems/pile.ts)
  const land = s.hitDown ? s.hitDown : (b.asleep || s.t > 7) && !inside ? 'rest' : null;
  if (land && !inside) {
    s.landing = { x: b.x, y: b.y, a: b.a, vx: b.vx, vy: b.vy, on: land };
    s.bodies = s.bodies.filter(q => q !== b); s.settled = true; s.inBin = false; return;
  }
  if (b.asleep || s.t > 7) { s.settled = true; s.inBin = inside; }
}
export function tossStyle(s: Toss): 'swish' | 'bank' | 'rim' { return s.touched.wall ? 'bank' : s.touched.rim ? 'rim' : 'swish'; }
/** Every can's resting place, split into the bin and the floor. */
export function tossPoses(s: Toss) {
  const bin: { x: number; y: number; a: number }[] = [];   // #401: every body is in the bin (a miss left the slice as it landed)
  for (const b of s.bodies) bin.push({ x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, a: Math.round(b.a * 100) / 100 });
  return { bin };
}
