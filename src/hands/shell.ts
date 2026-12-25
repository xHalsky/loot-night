// The scenes of his hands that wait for a night (claude/loot-night-lotion-photos-tights.md, #634 to #636): the photos, the tights, the lotion. What the three share: one scene at a time on the night, her lines, the cuts, the way out.
// Only the dev panel starts one: no night, no trigger, no pay, nothing saved. The raid runs on by itself, her side of the flat holds (systems/towel.ts, withHer). Everything under src/hands and src/render/hands is left out of a release
// build (vite.config.ts), with its pictures and sounds. Rules only here and in photo.ts, tights.ts, lotion.ts: view.ts and src/render/hands draw them. Seconds, and the picture's own pixels (606 x 330). Their dice are their own.
import { HANDS as H } from '../config/tuning';
import { S, N } from '../core/state';
import { plog } from '../systems/plog';

export type HandKind = 'photo' | 'tights' | 'lotion';
/** One scene. `t` seconds since the cut, `T` since it began; `x`, `y` his pointer; `lk` how many lines she has said, `lt` her line's time left, `ls` since it came; `said` what this part has done once, `ever` what the scene has; `face` the face over the picture's own
 *  for `ft` more seconds; `idle` seconds he has done nothing; `out` seconds into the dark on the way back, -1 before it. The scene's own things are in `d`. */
export interface Hand<D = unknown> {
  kind: HandKind; mode: string; t: number; T: number; x: number; y: number; down: boolean; line: string; lk: number; lt: number; ls: number; said: Record<string, true>; ever: Record<string, true>; face: string; ft: number; idle: number;
  out: number; how: '' | 'done' | 'left'; rng: number; snd: string[]; d: D;
}
export interface HandRules<D> { start(h: Hand<D>): D; update(h: Hand<D>, dt: number): void; move?(h: Hand<D>, ox: number, oy: number): void; down?(h: Hand<D>): void; up?(h: Hand<D>): void }
const RULES: Partial<Record<HandKind, HandRules<never>>> = {}, last: Record<string, string> = {};
export const addHand = <D>(k: HandKind, r: HandRules<D>) => { RULES[k] = r as unknown as HandRules<never>; };
const rules = (h: Hand) => RULES[h.kind] as unknown as HandRules<unknown>;
let plays = 0;

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const handNow = (): Hand | null => S.g.night?.hand ?? null;
export function dice(h: Hand): number { h.rng = (Math.imul(h.rng, 1103515245) + 12345) >>> 0; return (h.rng >>> 8) / 0x1000000; }
/** One of these, never the same twice running. */
export function say(h: Hand, line: string | readonly string[], sec: number) { const all = typeof line === 'string' ? [line] : line, k = all[0], pool = all.length > 1 ? all.filter(l => l !== last[k]) : all; h.line = last[k] = pool[Math.floor(dice(h) * pool.length)]; h.lt = sec; h.ls = 0; h.lk++; }
/** The next part. Her line stays up if there is time left on it: her talk never waits for a cut. */
export const go = (h: Hand, m: string) => { h.mode = m; h.t = 0; h.said = {}; h.idle = 0; };
/** Once, from `t` seconds into this part. */
export const at = (h: Hand, t: number, k: string, f: () => void) => { if (h.t >= t && !h.said[k]) { h.said[k] = true; f(); } };
/** Once in the scene. */
export const once = (h: Hand, k: string, f: () => void) => { if (!h.ever[k]) { h.ever[k] = true; f(); } };
export const look = (h: Hand, f: string, sec: number) => { h.face = f; h.ft = sec; };
export const snd = (h: Hand, ...k: string[]) => { h.snd.push(...k); };
/** Back to the raid. */
export const leave = (h: Hand, how: 'done' | 'left' = 'done') => { if (h.out < 0) { h.out = 0; h.how = how; h.down = false; } };
/** Her last word stays this long; then, or at a click, the raid. */
export const lastWord = (h: Hand) => { if (h.t > H.LAST_SEC) leave(h); };
export const lastClick = (h: Hand) => { if (h.t > H.LAST_GUARD_SEC) leave(h); };

export function handStart(kind: HandKind) {
  if (!RULES[kind]) return; const h: Hand = { kind, mode: 'in', t: 0, T: 0, x: 350, y: 150, down: false, line: '', lk: 0, lt: 0, ls: 0, said: {}, ever: {}, face: '', ft: 0, idle: 0, out: -1, how: '', rng: (0x3a91c5d7 ^ Math.imul(++plays, 0x9e3779b1)) >>> 0, snd: [], d: null };
  h.d = rules(h).start(h); N().hand = h; plog('hand', { s: kind, how: 'on' });
}
/** Every step of the night. */
export function handUpdate(dt: number) {
  const n = N(), h = n.hand; if (!h) return;
  if (h.out >= 0) { h.out += dt; if (h.out >= H.OUT_SEC) { n.hand = null; n.lastDemand = n.threat; plog('hand', { s: h.kind, how: h.how, sec: Math.round(h.T) }); } return; }
  h.t += dt; h.T += dt; h.lt -= dt; h.ls += dt; h.ft -= dt; if (h.ft <= 0) h.face = ''; rules(h).update(h, dt);
}
export function handMove(x: number, y: number) { const h = handNow(); if (!h || h.out >= 0) return; const ox = h.x, oy = h.y; h.x = clamp(x, 0, 605); h.y = clamp(y, 0, 329); rules(h).move?.(h, ox, oy); }
export function handDown() { const h = handNow(); if (!h || h.out >= 0) return; h.down = true; rules(h).down?.(h); }
export function handUp() { const h = handNow(); if (!h?.down) return; h.down = false; if (h.out < 0) rules(h).up?.(h); }
/** Esc, any time: back to the raid. */
export function handEsc() { const h = handNow(); if (h) leave(h, 'left'); }
/** What it made of sounds since the last look. */
export function handDid(): string[] { const h = handNow(); if (!h?.snd.length) return []; const d = h.snd; h.snd = []; return d; }
