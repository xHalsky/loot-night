// The towel (claude/loot-night-towel.md, #629): she asks for it from the bath with an open hand. He gives it to her, or pulls it away: she comes up out of the foam for it; again: she has it in one fist and he goes in head
// first. Then the camera goes from her legs to her face, dry or through the water. Nobody gets stuck: left alone she reaches it herself, a click counts as some of that wait, Esc gives it to her. The raid runs on by itself.
// Rules only: render/towelView.ts draws it, main.ts gives it the mouse and plays what it says it did. Ported from the approved page, its numbers in T.TOWEL_*. Its dice are its own.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { TOWEL_AT, TOWEL_LINES, type TowelLine } from '../data/towel';
import { plog } from './plog';

export type TowelMode = 'ask' | 'rise' | 'caught' | 'yank' | 'under' | 'give' | 'tilt' | 'let';
export type TowelSound = 'hm' | 'mm' | 'what' | 'got' | 'laugh' | 'cloth' | 'clothUp' | 'rise' | 'splash' | 'up' | 'drip';
/** One towel. Seconds and the picture's pixels. `gx`, `gy` its pinched corner, `sw` how far its end swings; `ox`, `oy` where on it he holds it; `idle` seconds since he moved it; `hold` seconds in her fist, `pull` how hard he
 *  pulls there; `teased` how often he pulled it away; `end` the picture the camera tilts over; `wet` 1..0 the water on his eyes; `from` the picture he leaves from; `out` seconds into the dark on the way back, -1 before it. */
export interface Towel {
  mode: TowelMode; t: number; T: number; x: number; y: number; down: boolean; grab: boolean; ox: number; oy: number; gx: number; gy: number; vx: number; sw: number; sv: number; hold: number; pull: number; teased: number; idle: number;
  line: string; lt: number; ls: number; said: Record<string, true>; end: 'smile' | 'laugh'; wet: number; from: 'ask' | 'rise' | 'catch'; out: number; how: '' | 'given' | 'wet' | 'fell'; rng: number; snd: TowelSound[]; dev: boolean;
}
export const towelNow = (): Towel | null => S.g.night?.towel ?? null;
export const towelOn = () => !!towelNow();
/** He is with her: her feet or her towel. Her side of the flat holds, the raid fights alone. */
export const withHer = () => !!S.g.night?.rub || !!S.g.night?.hand || towelOn();
let paid: (how: 'given' | 'wet' | 'fell') => void = () => {};
/** What it pays (systems/towelweek.ts). */
export const setTowelPaid = (f: typeof paid) => { paid = f; };
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), H = TOWEL_AT.home, last: Partial<Record<TowelLine, string>> = {};
let plays = 0;
function dice(w: Towel) { w.rng = (Math.imul(w.rng, 1103515245) + 12345) >>> 0; return (w.rng >>> 8) / 0x1000000; }
const snd = (w: Towel, k: TowelSound) => { w.snd.push(k); };
/** What it made of sounds since the last look. */
export function towelDid(): TowelSound[] { const w = towelNow(); if (!w?.snd.length) return []; const d = w.snd; w.snd = []; return d; }
const say = (w: Towel, k: TowelLine, sec: number) => { const all = TOWEL_LINES[k] as readonly string[], pool = all.length > 1 ? all.filter(l => l !== last[k]) : all; w.line = last[k] = pool[Math.floor(dice(w) * pool.length)]; w.lt = sec; w.ls = 0; };
/** A cut: her old line never stays on a new face. */
const go = (w: Towel, m: TowelMode) => { w.mode = m; w.t = 0; w.said = {}; w.idle = 0; w.lt = 0; };
const at = (w: Towel, t: number, k: string, f: () => void) => { if (w.t >= t && !w.said[k]) { w.said[k] = true; f(); } };
export const towelTeasing = (w = towelNow()) => !!w && (w.mode === 'ask' || w.mode === 'rise');

/** `from`: the dev panel's, straight to one ending. */
export function towelStart(dev = false, from?: 'give' | 'caught') {
  const w: Towel = { mode: 'ask', t: 0, T: 0, x: 350, y: 150, down: false, grab: false, ox: 0, oy: 0, gx: H.x + 210, gy: H.y - 15, vx: 0, sw: 0, sv: 0, hold: 0, pull: 0, teased: 0, idle: 0, line: '', lt: 0, ls: 0, said: {}, end: 'smile', wet: 0, from: 'ask',
    out: -1, how: '', rng: (0x70e1c3b ^ Math.imul(++plays, 0x9e3779b1) ^ Math.imul((S.g.day ?? 0) + 1, 0x85ebca6b)) >>> 0, snd: [], dev };
  N().towel = w; plog('towel', { how: 'on' }); if (from) { w.gx = H.x; w.gy = H.y; if (from === 'caught') { w.teased = 2; caught(w); } else give(w); }
}
function give(w: Towel) { w.end = 'smile'; w.how = 'given'; w.grab = false; go(w, 'give'); snd(w, 'clothUp'); }
function caught(w: Towel) { w.end = 'laugh'; w.how = 'wet'; w.from = 'catch'; w.grab = false; w.hold = w.pull = 0; go(w, 'caught'); snd(w, 'clothUp'); snd(w, 'got'); }
const leave = (w: Towel) => { w.out = 0; w.down = w.grab = false; };
/** One second into the tilt's end her first word, then her last, then the desk. */
const LAST = T.TOWEL_TILT_SEC + 2.95;

/** Every step of the night. */
export function updateTowel(dt: number) {
  const n = N(), w = n.towel; if (!w) return;
  if (w.out >= 0) { w.out += dt; if (w.out >= T.RUB_OUT_SEC) { n.towel = null; n.lastDemand = n.threat; plog('towel', { how: w.how, sec: Math.round(w.T), n: w.teased }); if (!w.dev) paid(w.how || 'given'); } return; }
  w.t += dt; w.T += dt; w.lt -= dt; w.ls += dt; const m = w.mode;
  if (n.fallen && !w.dev && (towelTeasing(w) || m === 'caught')) { w.how = 'fell'; w.grab = false; go(w, 'let'); say(w, 'fell', 9); snd(w, 'mm'); return; }   // the party is down: she lets him go
  if (m === 'let') { if (w.t > T.RUB_LET_SEC) leave(w); return; }
  if (m === 'ask' || m === 'rise') {
    const G = TOWEL_AT.box, tx = w.grab ? clamp(w.x - w.ox, G[0], G[1]) : H.x, ty = w.grab ? clamp(w.y - w.oy, G[2], G[3]) : H.y + Math.sin(w.T * 1.3) * 1.5, k = Math.min(1, dt * (w.grab ? 16 : 7)), px = w.gx;
    w.idle += dt; w.gx += (tx - w.gx) * k; w.gy += (ty - w.gy) * k; const v = (w.gx - px) / dt; w.sv += (-w.sw * 38 - w.sv * 3) * dt - (v - w.vx) * 0.9; w.vx = v; w.sw = clamp(w.sw + w.sv * dt, -T.TOWEL_SWING_PX, T.TOWEL_SWING_PX);
    if (w.t > T.TOWEL_GUARD_SEC && w.grab) {
      if (w.gx > H.x + T.TOWEL_AWAY_PX) { w.teased++; w.grab = false; if (m === 'ask') { w.from = 'rise'; go(w, 'rise'); snd(w, 'cloth'); snd(w, 'rise'); } else caught(w); return; }
      if (w.gx < H.x - T.TOWEL_GIVE_PX) { give(w); return; }
    }
    if (m === 'ask') at(w, 0.6, 'a', () => { say(w, 'ask', 2.8); snd(w, 'hm'); }); else at(w, 0.25, 'a', () => { say(w, 'rise', 2); snd(w, 'what'); });
    if (w.idle > T.TOWEL_NAG_SEC) at(w, 0, 'n', () => { say(w, 'nag', 2.4); snd(w, 'hm'); }); if (w.idle > T.TOWEL_IDLE_SEC) give(w);   // she reaches it herself
  } else if (m === 'caught') {
    at(w, 0.12, 'a', () => say(w, 'caught', 1.7)); const p = w.grab ? clamp(Math.hypot(Math.max(0, w.x - w.ox), Math.max(0, w.y - w.oy)), 0, 30) : 0;
    w.pull += (p - w.pull) * Math.min(1, dt * 10); w.hold += dt * (w.grab ? 1.25 : 0.8); if (w.hold > T.TOWEL_FIST_SEC) { go(w, 'yank'); snd(w, 'what'); snd(w, 'clothUp'); }
  } else if (m === 'yank') { at(w, 0.2, 's', () => snd(w, 'splash')); if (w.t > 0.56) go(w, 'under'); }
  else if (m === 'under') { if (w.t > T.TOWEL_UNDER_SEC) { go(w, 'tilt'); w.wet = 1; snd(w, 'up'); } }
  else if (m === 'give') { if (w.t > 0.62) go(w, 'tilt'); }
  else {
    const L = T.TOWEL_TILT_SEC;
    if (w.end === 'laugh') {
      w.wet = Math.max(0, w.wet - dt / T.TOWEL_WET_SEC); at(w, 0.35, 'l', () => snd(w, 'laugh')); at(w, 1.9, 'l2', () => snd(w, 'laugh')); at(w, L + 0.45, 'a', () => say(w, 'laugh', 2.1)); at(w, LAST, 'b', () => { say(w, 'both', 99); snd(w, 'laugh'); });
      if (dice(w) < dt * 2.2 * w.wet) snd(w, 'drip');
    } else { at(w, L + 0.45, 'a', () => { say(w, 'given', 2.1); snd(w, 'hm'); }); at(w, LAST, 'b', () => { say(w, w.teased ? 'teased' : 'hero', 99); snd(w, 'mm'); }); }
    if (w.t > LAST + T.TOWEL_LAST_SEC) leave(w);
  }
}
/** His pointer, in the picture's pixels. Moving the towel is what keeps her waiting. */
export function towelMove(x: number, y: number) { const w = towelNow(); if (!w) return; const ox = w.x; w.x = clamp(x, 0, 605); w.y = clamp(y, 0, 329); if (w.grab && towelTeasing(w) && Math.abs(w.x - ox) > 0) w.idle = Math.max(0, w.idle - Math.abs(w.x - ox) * 0.2); }
/** Is his pointer on the towel (or right beside it). */
export const towelOnIt = (w = towelNow()) => !!w && towelTeasing(w) && w.x > w.gx - 95 && w.x < w.gx + 65 && w.y < w.gy + TOWEL_AT.size.h;
export function towelDown() {
  const w = towelNow(); if (!w || w.out >= 0) return; w.down = true;
  if (towelTeasing(w)) { if (w.t > T.TOWEL_GRAB_SEC) { w.idle += T.TOWEL_CLICK_SEC; if (towelOnIt(w)) { w.grab = true; w.ox = w.x - w.gx; w.oy = w.y - w.gy; snd(w, 'cloth'); } } }   // a player who only clicks gets there too
  else if (w.mode === 'caught') { w.grab = true; w.ox = w.x; w.oy = w.y; snd(w, 'cloth'); }
  else skip(w);
}
/** A click where there is nothing to do moves her on, once the camera is on her face. */
function skip(w: Towel) { if (w.mode !== 'tilt' || w.t < T.TOWEL_TILT_SEC + 0.6) return; if (!w.said.b) { if (w.ls > 0.5) w.t = Math.max(w.t, LAST); } else if (w.ls > 0.5) leave(w); }
export function towelUp() { const w = towelNow(); if (w) w.down = w.grab = false; }
/** Space and Enter: a click where there is nothing. */
export function towelKey() { const w = towelNow(); if (!w || w.out >= 0) return; if (towelTeasing(w)) w.idle += T.TOWEL_CLICK_SEC; else skip(w); }
/** Esc gives her the towel; once she has it, back to the raid. */
export function towelEsc() { const w = towelNow(); if (!w || w.out >= 0) return; if (towelTeasing(w)) give(w); else leave(w); }
