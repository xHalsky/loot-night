// The bed ladder (claude/loot-night-bed-ladder.md, #625): the night ends in bed with her, and the earlier he comes, the more awake she is. With her: he brushes the hair off her face, she says hi, the lamp, a kiss. Late: she has the
// whole duvet; he pulls, she pulls back with her whole body, and he gets her with it. Very late: she mumbles in her sleep. The morning after: asleep on his chest, two lines of hers. Nobody gets stuck: left alone, she goes on by herself;
// a click moves her on, Esc ends it. Rules only, on real seconds (main.ts ticks it): render/bedLadderView.ts draws it. Its dice are its own, and nothing here pays or costs.
import { T } from '../config/tuning';
import { S } from '../core/state';
import { BED_AT, BED_LINES, BED_TALK, type BedLine, type BedScene } from '../data/bedLadder';

export type BedMode = 'hair' | 'hi' | 'kiss' | 'duvet' | 'mine' | 'won' | 'sleep' | 'sleepIn' | 'morning';
export type BedSound = 'hm' | 'mm' | 'ha' | 'mine' | 'strain' | 'rustle' | 'hair' | 'lamp' | 'kiss' | 'thump' | 'blow' | 'sleep' | 'mumble';
/** What she remembers between nights (saved): the last line of each kind, which gold labels he has seen, the morning pairs used up. */
export interface BedMem { said?: Partial<Record<BedLine, string>>; seen?: Partial<Record<'hair' | 'duvet' | 'mine', true>>; talk?: number[]; last?: number }
/** One scene. Seconds and the picture's pixels. `p` 0..1 how far her lock is brushed back; `pull` how far the cloth follows him; `hold` seconds of pulling all in; `lets` how often he let go; `idle` seconds since his hand did anything;
 *  `out` seconds into the dark at its end, -1 before it. */
export interface Bed {
  scene: BedScene; mode: BedMode; t: number; T: number; x: number; y: number; down: boolean; p: number; blown: boolean; moved: number; line: string; lt: number; ls: number; said: Record<string, true>; pull: number; vel: number; hold: number;
  sx: number; sy: number; grab: boolean; lets: number; idle: number; out: number; clock: number; talk: readonly [string, string]; snd: BedSound[]; dev: boolean; rng: number; mem: BedMem; shy: boolean;
}
let B: Bed | null = null, done: (() => void) | null = null, plays = 0;
export const bedNow = () => B;
export const bedOn = () => !!B;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const memNow = (b: Bed): BedMem => b.mem;
function dice(b: Bed) { b.rng = (Math.imul(b.rng, 1103515245) + 12345) >>> 0; return (b.rng >>> 8) / 0x1000000; }
function pick(b: Bed, k: BedLine): string {
  const m = (memNow(b).said ??= {}), all = BED_LINES[k] as readonly string[], fit = all.filter((_, i) => !(k === 'early' && i === 0 && b.shy) && !(k === 'late' && i === 2 && b.clock < 24 * 60)), pool = fit.length > 1 ? fit.filter(l => l !== m[k]) : fit;
  return (m[k] = pool[Math.floor(dice(b) * pool.length)]);
}
/** `clock`: the night's clock as he comes; `late`: past her bedtime; `mem` null: the dev panel, nothing remembered. */
export function bedStart(scene: BedScene, o: { clock?: number; late?: boolean; talk?: readonly [string, string]; mem?: BedMem | null; dev?: boolean; done?: () => void } = {}) {
  B = { scene, mode: scene === 1 ? 'hair' : scene === 2 ? 'duvet' : scene === 3 ? 'sleepIn' : 'morning', t: 0, T: 0, x: 350, y: 150, down: false, p: 0, blown: false, moved: 0, line: '', lt: 0, ls: 0, said: {}, pull: 0, vel: 0, hold: 0, sx: 0, sy: 0, grab: false, lets: 0, idle: 0,
    out: -1, clock: o.clock ?? 24 * 60, talk: o.talk ?? BED_TALK[0], snd: [], dev: !!o.dev, rng: (0x2f6e2b1 ^ Math.imul(++plays, 0x9e3779b1) ^ Math.imul((S.g?.day ?? 0) + 1, 0x85ebca6b)) >>> 0, mem: o.mem ?? {}, shy: !!o.late };
  done = o.done ?? null;
}
const snd = (b: Bed, k: BedSound) => { b.snd.push(k); };
export function bedDid(): BedSound[] { if (!B?.snd.length) return []; const d = B.snd; B.snd = []; return d; }
const go = (b: Bed, m: BedMode) => { b.mode = m; b.t = 0; b.said = {}; b.idle = 0; };
const say = (b: Bed, l: string, sec: number) => { b.line = l; b.lt = sec; b.ls = 0; };
const at = (b: Bed, t: number, k: string, f: () => void) => { if (b.t >= t && !b.said[k]) { b.said[k] = true; f(); } };
/** Which gold label is up: the first time in a save soon, later only after a while of doing nothing. */
export function bedHint(b = B): 'hair' | 'duvet' | 'mine' | null {
  if (!b || b.out >= 0 || b.down) return null; const k = b.mode === 'hair' && b.p < 0.15 && !b.blown ? 'hair' : b.mode === 'duvet' ? 'duvet' : b.mode === 'mine' ? 'mine' : null; if (!k) return null;
  return b.idle >= (memNow(b).seen?.[k] ? T.BED_HINT_AGAIN_SEC : k === 'mine' ? 0.5 : T.BED_HINT_SEC) ? k : null;
}
const learned = (b: Bed, k: 'hair' | 'duvet' | 'mine') => { (memNow(b).seen ??= {})[k] = true; };
export const bedLampLit = (b = B) => !!b && b.mode === 'hi' && !!b.said.c;
/** She gives up the fight by herself. */
const giveUp = (b: Bed) => { b.grab = b.down = false; go(b, 'won'); b.said.soft = true; snd(b, 'rustle'); };
function lampOff(b: Bed) { b.lt = 0; snd(b, 'lamp'); go(b, 'kiss'); }

export function bedTick(dt: number) {
  const b = B; if (!b) return;
  if (b.out >= 0) { b.out += dt; if (b.out >= T.BED_OUT_SEC) { B = null; const f = done; done = null; f?.(); } return; }
  b.t += dt; b.T += dt; b.lt -= dt; b.ls += dt; b.idle += dt; const m = b.mode;
  if (m === 'hair') {
    at(b, 0.7, 'a', () => { say(b, pick(b, 'early'), 2.4); snd(b, 'hm'); });
    if (!b.blown && b.idle >= T.BED_IDLE_SEC) { b.blown = true; snd(b, 'blow'); }   // she blows it away herself
    if (b.blown) b.p = Math.min(1, b.p + dt / T.BED_BLOW_SEC);
    if (b.p >= 1) { b.down = false; go(b, 'hi'); }
  } else if (m === 'hi') {
    at(b, 0.15, 'a', () => { say(b, pick(b, 'hi'), 1.3); snd(b, 'mm'); }); at(b, 1.7, 'b', () => { say(b, pick(b, 'cold'), 2.2); snd(b, 'ha'); }); at(b, 4.1, 'c', () => { say(b, pick(b, 'lamp'), 99); snd(b, 'hm'); b.idle = 0; });
    if (b.said.c && b.idle >= T.BED_IDLE_SEC) lampOff(b);   // she reaches over herself
  } else if (m === 'kiss') { at(b, 1.3, 'a', () => snd(b, 'kiss')); if (b.t > 2.7) go(b, 'sleep'); }
  else if (m === 'duvet') {
    at(b, 0.7, 'a', () => { say(b, pick(b, 'late'), 2.6); snd(b, 'hm'); });
    if (b.grab) {
      b.pull += (clamp(Math.hypot(Math.max(0, b.sx - b.x), Math.max(0, b.y - b.sy)), 0, 45) - b.pull) * Math.min(1, dt * 14); if (b.pull > 8) b.idle = 0;
      if (b.pull > T.BED_CORNER_PX) { learned(b, 'duvet'); go(b, 'mine'); snd(b, 'mine'); snd(b, 'rustle'); say(b, pick(b, 'mine'), 1.6); b.vel = 0; }
    } else { b.vel += (-b.pull * 190 - b.vel * 13) * dt; b.pull += b.vel * dt; }
    if (b.mode === 'duvet' && b.idle >= T.BED_IDLE_SEC) giveUp(b);
  } else if (m === 'mine') {
    if (b.grab) {
      const F = T.BED_TUG_PX, w = clamp(Math.max(0, b.y - b.sy) + Math.max(0, b.sx - b.x) * 0.5 + T.BED_CORNER_PX * 0.5, 0, F); b.pull += (w * (0.86 + 0.14 * Math.sin(b.T * 3.1)) - b.pull) * Math.min(1, dt * 9);
      if (b.pull > F * 0.42) { b.idle = 0; if (b.hold % 1 < dt) snd(b, 'strain'); if (b.hold % 0.33 < dt) snd(b, 'rustle'); b.hold += dt; }
      if (b.hold > T.BED_TUG_SEC) { learned(b, 'mine'); b.grab = b.down = false; go(b, 'won'); snd(b, 'rustle'); snd(b, 'thump'); }
    } else { b.vel += (-b.pull * 210 - b.vel * 11) * dt; b.pull += b.vel * dt; b.hold = Math.max(0, b.hold - dt * 0.5); }
    if (b.mode === 'mine' && b.idle >= T.BED_IDLE_SEC) giveUp(b);
  } else if (m === 'won') { at(b, 0.95, 'a', () => { say(b, pick(b, 'ours'), 2.4); snd(b, 'mm'); }); if (b.t > 3.9) go(b, 'sleep'); }
  else if (m === 'sleep') { at(b, 0.9, 'a', () => snd(b, 'sleep')); if (b.t > T.BED_SLEEP_SEC) b.out = T.BED_OUT_SEC; }   // it fades by itself in the dev panel; for real it stays up (#643)
  else if (m === 'sleepIn') { at(b, 0.6, 'z', () => snd(b, 'sleep')); at(b, 1.7, 'a', () => { say(b, pick(b, 'very'), 2.6); snd(b, 'mumble'); }); if (b.t > 5.2) b.out = b.dev ? 0 : T.BED_OUT_SEC; }   // the picture stays: the night's end comes in beside her (#643)
  else { at(b, 1.4, 'a', () => { say(b, b.talk[0], 2.5); snd(b, 'mm'); }); at(b, 4, 'b', () => { say(b, b.talk[1], 99); snd(b, 'hm'); }); if (b.t > T.BED_MORNING_SEC && !b.dev) b.out = T.BED_OUT_SEC; }   // the summary comes in over it
}
const inBox = (b: Bed, q: readonly number[]) => b.x > q[0] && b.x < q[2] && b.y > q[1] && b.y < q[3];
export const bedOnLamp = (b = B) => bedLampLit(b) && Math.hypot(b!.x - BED_AT.lamp.x, b!.y - BED_AT.lamp.y) < BED_AT.lamp.r + 7;
export function bedMove(x: number, y: number) {
  const b = B; if (!b) return; const ox = b.x, oy = b.y; b.x = clamp(x, 0, 605); b.y = clamp(y, 0, 329);
  if (b.mode === 'hair' && b.down && !b.blown && inBox(b, BED_AT.hair)) {   // up and away from her face faster, any way at all
    const dx = b.x - ox, dy = b.y - oy, any = Math.hypot(dx, dy), was = b.p; b.p = clamp(b.p + (Math.max(0, dx * 0.5 - dy * 0.87) + any * 0.25) / T.BED_BRUSH_PX, 0, 1); if (b.p > was) { b.idle = 0; if (b.p > 0.3) learned(b, 'hair'); }
    if ((b.moved += any) > 45) { b.moved = 0; snd(b, 'hair'); }
  }
}
export function bedDown() {
  const b = B; if (!b || b.out >= 0) return; b.down = true; const m = b.mode;
  if (m === 'hi') { if (bedOnLamp(b)) lampOff(b); else if (!b.said.c) b.t = Math.max(b.t, b.said.b ? 4.1 : 1.7); else b.idle += T.BED_CLICK_SEC; }
  else if (m === 'duvet' && b.t > 0.6 && inBox(b, BED_AT.grab) || m === 'mine') { b.grab = true; b.sx = b.x; b.sy = b.y; snd(b, 'rustle'); b.idle += T.BED_CLICK_SEC; }
  else if (m === 'hair' || m === 'duvet') b.idle += T.BED_CLICK_SEC;   // a player who only clicks gets there too
  else skip(b);
}
/** A click where there is nothing to do moves her on. */
function skip(b: Bed) {
  if (b.mode === 'won') b.t = Math.max(b.t, b.said.a ? 3.9 : 0.95); else if (b.mode === 'sleep') b.t = Math.max(b.t, T.BED_SLEEP_SEC - 1); else if (b.mode === 'sleepIn') b.t = Math.max(b.t, b.said.a ? 5.2 : 1.7);
  else if (b.mode === 'morning') { if (b.dev && b.said.b) b.out = 0; else b.t = Math.max(b.t, b.said.b ? T.BED_MORNING_SEC : b.said.a ? 4 : 1.4); }
}
export function bedUp() {
  const b = B; if (!b) return; const was = b.grab; b.down = b.grab = false; if (!was) return;
  if (b.mode === 'mine' && b.pull > 10 || b.mode === 'duvet' && b.pull > 8) {
    if (++b.lets >= T.BED_LETS) { giveUp(b); return; }   // the third time she takes pity on him
    if (b.mode === 'mine') { say(b, pick(b, 'weak'), 1.4); snd(b, 'ha'); snd(b, 'rustle'); }
  }
}
/** Space and Enter: the lamp, else a click where there is nothing. */
export function bedKey() { const b = B; if (!b || b.out >= 0) return; if (bedLampLit(b)) lampOff(b); else if (b.mode === 'hi') b.t = Math.max(b.t, b.said.b ? 4.1 : 1.7); else if (['hair', 'duvet', 'mine'].includes(b.mode)) b.idle += T.BED_CLICK_SEC; else skip(b); }
/** Esc: the end of the scene, at once. For real the night lands on her asleep, wherever it was (#643). */
export function bedEnd() { const b = B; if (!b || b.out >= 0) return; if (b.dev) { b.out = 0; return; } if (b.mode !== 'morning') { go(b, 'sleep'); b.t = T.BED_SLEEP_SEC; b.lt = 0; b.down = b.grab = false; } b.out = T.BED_OUT_SEC; }
