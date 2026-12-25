// The clasp (claude/loot-night-clasp.md, #631), Friday's desk tease: "Unhook me?" Two hooks: he holds the clasp, pushes it in until it goes slack, then lifts. Letting go early snaps it back, and the first hook always catches again,
// once. The second goes, it lands on his face, he pulls it off, and she is in his T-shirt. Nobody gets stuck: after three slips the way is shorter (never shown), after a while of nothing she does it herself, and the lace falls off by
// itself. When she comes, what ends it and what it pays are the desk teases' (systems/desktease.ts), which ticks this. Ported from the approved page, its numbers in T.CLASP_*. Its dice are its own.
import { T } from '../config/tuning';
import { S } from '../core/state';
import { CLASP_AT, CLASP_LINES, CLASP_POSE, type ClaspLine } from '../data/clasp';

export type ClaspMode = 'sit' | 'in' | 'play' | 'pop' | 'out' | 'throw' | 'lace' | 'slow';
export type ClaspFace = 'smile' | 'ow' | 'laugh';
export type ClaspSound = 'hm' | 'ow' | 'ooh' | 'what' | 'laugh' | 'cloth' | 'slack' | 'snap' | 'pop' | 'twang' | 'whoosh' | 'pat' | 'pull';
/** Seconds and the picture's pixels. `push`, `lift` how far he has it; `armed` it is slack: lifting counts; `hooks` still in; `fake` the first one has let go and is about to catch again; `p`, `v` the band's ends (slid, slid, lean,
 *  lean) and their speed; `lx`, `ly`, `lv`, `la` the lace on his face, its speed, its turn as it flies; `paid` he has reached the end. */
export interface Clasp {
  mode: ClaspMode; t: number; T: number; x: number; y: number; down: boolean; grab: boolean; ox: number; oy: number; push: number; lift: number; armed: boolean; hooks: number; caught: boolean; fake: number; fails: number; idle: number; self: boolean;
  face: ClaspFace; ft: number; p: number[]; v: number[]; shake: number; lx: number; ly: number; lv: [number, number]; la: number; line: string; lt: number; ls: number; said: Record<string, true>; paid: boolean; snd: ClaspSound[]; rng: number;
}
export const claspNow = (): Clasp | null => S.g.night?.deskTease?.clasp ?? null;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), ease = (t: number) => t * t * (3 - 2 * t), mix = (a: number, b: number, p: number) => a + (b - a) * p, last: Partial<Record<ClaspLine, string>> = {};
let plays = 0;
function dice(c: Clasp) { c.rng = (Math.imul(c.rng, 1103515245) + 12345) >>> 0; return (c.rng >>> 8) / 0x1000000; }
const snd = (c: Clasp, ...k: ClaspSound[]) => { c.snd.push(...k); };
/** What it made of sounds since the last look. */
export function claspDid(): ClaspSound[] { const c = claspNow(); if (!c?.snd.length) return []; const d = c.snd; c.snd = []; return d; }
const line = (c: Clasp, l: string, sec: number) => { c.line = l; c.lt = sec; c.ls = 0; };
const say = (c: Clasp, k: ClaspLine, sec: number) => { const all = CLASP_LINES[k] as readonly string[], pool = all.length > 1 ? all.filter(l => l !== last[k]) : all; line(c, last[k] = pool[Math.floor(dice(c) * pool.length)], sec); };
const face = (c: Clasp, f: ClaspFace, sec: number) => { c.face = f; c.ft = sec; };
/** A cut: her old line never stays on a new picture. */
const go = (c: Clasp, m: ClaspMode) => { c.mode = m; c.t = 0; c.said = {}; c.idle = 0; c.grab = false; c.lt = 0; };
const at = (c: Clasp, t: number, k: string, f: () => void) => { if (c.t >= t && !c.said[k]) { c.said[k] = true; f(); } };
export function claspNew(): Clasp {
  return { mode: 'sit', t: 0, T: 0, x: 350, y: 150, down: false, grab: false, ox: 0, oy: 0, push: 0, lift: 0, armed: false, hooks: 2, caught: false, fake: 0, fails: 0, idle: 0, self: false, face: 'smile', ft: 0, p: [...CLASP_POSE.closed], v: [0, 0, 0, 0], shake: 0,
    lx: 0, ly: 0, lv: [0, 0], la: 0, line: '', lt: 0, ls: 0, said: {}, paid: false, snd: [], rng: (0x3c1a5b7 ^ Math.imul(++plays, 0x9e3779b1) ^ Math.imul((S.g.day ?? 0) + 1, 0x85ebca6b)) >>> 0 };
}
/** After three slips the way is about half as long. Never shown. */
const need = (c: Clasp) => (c.fails >= T.CLASP_HELP_AFTER ? T.CLASP_HELP : 1);
/** He let go too early: it snaps back. */
function snap(c: Clasp) { c.fails++; snd(c, 'snap', 'ow'); face(c, 'ow', 1.1); c.shake = 1; say(c, 'snap', 2.3); c.v[0] -= 130; c.v[1] += 110; }
function popped(c: Clasp) {
  c.grab = c.armed = false; c.push = c.lift = 0; c.idle = 0;
  if (c.hooks === 2) { c.hooks = 1; snd(c, 'pop'); if (!c.caught) { c.caught = true; c.fake = T.CLASP_FAKE_SEC; } else { snd(c, 'ooh'); say(c, 'one', 1.7); } return; }
  undone(c);
}
function undone(c: Clasp) { c.hooks = 0; c.fake = 0; snd(c, 'twang'); const own = c.self; go(c, 'pop'); if (own) say(c, 'self', 1.6); face(c, 'laugh', 3); }
/** The lace leaves his face the way he pulled. */
function off(c: Clasp) { const n = Math.hypot(...c.lv) || 1, k = clamp(n, 650, 1300) / n, v: [number, number] = n < 15 ? [600, 100] : [c.lv[0] * k, c.lv[1] * k]; go(c, 'slow'); c.lv = v; snd(c, 'pull', 'whoosh'); }

/** Every step while she is there (systems/desktease.ts). True once she is done with him. */
export function claspTick(c: Clasp, dt: number): boolean {
  c.t += dt; c.T += dt; c.lt -= dt; c.ls += dt; c.ft -= dt; c.shake = Math.max(0, c.shake - dt * 3.2); if (c.ft <= 0) c.face = 'smile'; const m = c.mode, P = T.CLASP_PUSH_PX, U = T.CLASP_LIFT_PX;
  if (m === 'sit') { at(c, 0.6, 'a', () => { line(c, CLASP_LINES.ask[0], 2.7); snd(c, 'hm'); }); at(c, T.CLASP_ASK_SEC, 'b', () => { line(c, CLASP_LINES.ask[1], 2.6); snd(c, 'what'); }); if (c.t > T.CLASP_ASK_SEC + 2.5) go(c, 'in'); }
  else if (m === 'in') { if (c.t > 0.8) go(c, 'play'); }
  else if (m === 'play') {
    if (c.fake > 0 && (c.fake -= dt) <= 0) { c.fake = 0; c.hooks = 2; snd(c, 'snap', 'laugh'); face(c, 'laugh', 2.3); say(c, 'closed', 2.6); c.v[0] += 80; }
    if (c.grab) {
      const n = need(c), dx = c.x - c.ox, dy = c.oy - c.y; c.push = clamp(dx, -13, P * 1.35); if (!c.armed && dx > P * n) { c.armed = true; c.oy = c.y; snd(c, 'slack'); }
      c.lift = c.armed ? clamp(c.oy - c.y, 0, U * 1.2) : clamp(dy, 0, 5); if (c.armed && c.lift > U * n) popped(c);
    } else { const k = Math.min(1, dt * 18); c.push -= c.push * k; c.lift -= c.lift * k; }
    if (c.fake <= 0) c.idle += dt;
    if (c.idle > T.CLASP_IDLE_SEC) at(c, 0, 'idle', () => { say(c, 'idle', 2.4); snd(c, 'hm'); });
    if (c.idle > T.CLASP_SELF_SEC && c.mode === 'play') { c.self = true; undone(c); return false; }
    if (c.mode !== 'play') return false;
    const q = c.hooks === 1 ? CLASP_POSE.half : CLASP_POSE.closed, u = c.push / P, l = c.lift / U, to = [q[0] + u * 10, q[1] - Math.max(0, u) * 3.5, q[2] - l * (c.hooks === 2 ? 20 : -6), q[3] + l * (c.hooks === 2 ? 14 : 0)];
    for (let i = 0; i < 4; i++) { c.v[i] += ((to[i] - c.p[i]) * 900 - c.v[i] * 32) * dt; c.p[i] += c.v[i] * dt; }
  } else if (m === 'pop') { const e = ease(clamp(c.t / 0.2, 0, 1)); c.p = CLASP_POSE.half.map((a, i) => mix(a, CLASP_POSE.open[i], e)); if (c.t > 0.3) { const own = c.self; go(c, 'out'); if (own) say(c, 'self', 1.5); } }
  else if (m === 'out') { at(c, c.self ? 1.7 : 0.75, 'a', () => { say(c, 'open', 2.2); snd(c, 'hm'); }); if (c.t > (c.self ? 4.1 : 3.2)) go(c, 'throw'); }
  else if (m === 'throw') { at(c, 0, 'w', () => snd(c, 'whoosh')); at(c, 0.34, 'p', () => snd(c, 'pat')); if (c.t > 0.42) go(c, 'lace'); }
  else if (m === 'lace') {
    at(c, 0.5, 'l', () => snd(c, 'laugh')); at(c, 1.5, 'c', () => snd(c, 'cloth')); c.idle += dt;
    if (c.grab) { const x = c.x - c.ox, y = c.y - c.oy; c.lv = [mix(c.lv[0], (x - c.lx) / dt, 0.4), mix(c.lv[1], (y - c.ly) / dt, 0.4)]; c.lx = x; c.ly = y; if (Math.hypot(x, y) > T.CLASP_PULL_PX) { off(c); return false; } }
    else { const k = Math.min(1, dt * 5); c.lx -= c.lx * k; c.ly -= c.ly * k; }
    if (c.idle > T.CLASP_LACE_SEC) { c.lv = [0, 200]; off(c); }
  } else {
    c.lx += c.lv[0] * dt; c.ly += c.lv[1] * dt; c.lv[1] += 1300 * dt; c.la += dt * (c.lv[0] > 0 ? 1 : -1) * 0.9; at(c, 0.75, 'a', () => { say(c, 'slow', 2); snd(c, 'hm'); }); at(c, 3.1, 'b', () => { say(c, 'back', 99); snd(c, 'what'); c.paid = true; });
    if (c.t > 3.1 + T.CLASP_LAST_SEC) return true;
  }
  return false;
}
/** His pointer, in the picture's pixels. Moving it with the clasp or the lace in his hand is what keeps her waiting. */
export function claspMove(x: number, y: number) { const c = claspNow(); if (!c) return; const d = Math.hypot(x - c.x, y - c.y); c.x = clamp(x, 0, 605); c.y = clamp(y, 0, 329); if (c.grab) c.idle = Math.max(0, c.idle - d * 0.2); }
export const claspOnIt = (c = claspNow()) => { const g = CLASP_AT.grab; return !!c && c.mode === 'play' && c.fake <= 0 && c.x > g[0] && c.x < g[2] && c.y > g[1] && c.y < g[3]; };
export function claspDown() {
  const c = claspNow(); if (!c) return; c.down = true;
  if (c.mode === 'play') { c.idle += T.CLASP_CLICK_SEC; if (claspOnIt(c)) { c.grab = true; c.armed = false; c.ox = c.x; c.oy = c.y; snd(c, 'cloth'); } }   // a player who only clicks gets there too
  else if (c.mode === 'lace') { c.idle += T.CLASP_CLICK_SEC; c.grab = true; c.ox = c.x - c.lx; c.oy = c.y - c.ly; snd(c, 'cloth'); }
  else claspSkip(c);
}
/** A click, or Enter, where there is nothing to do moves her on. */
function claspSkip(c: Clasp) {
  if (c.mode === 'sit') { if (c.t > 0.5) { if (c.t < T.CLASP_ASK_SEC) c.t = T.CLASP_ASK_SEC; else if (c.ls > 0.5) go(c, 'in'); } } else if (c.mode === 'out') { if (c.said.a && c.ls > 0.5) go(c, 'throw'); } else if (c.mode === 'slow') { if (c.said.b ? c.ls > 0.6 : c.said.a && c.ls > 0.5) c.t = c.said.b ? 99 : 3.1; }
}
export const claspKey = () => { const c = claspNow(); if (c) claspSkip(c); };
export function claspUp() { const c = claspNow(); if (!c) return; if (c.mode === 'play' && c.grab && c.push > T.CLASP_SLIP_PX) snap(c); c.down = c.grab = c.armed = false; }
