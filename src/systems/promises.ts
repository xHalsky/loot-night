// Promises and her memory of the week (claude/loot-night-her-asides.md §4 and §4b; 0.229.0). Some sweet answers are a promise, a
// debt she comes back to collect: `bed` (she checks PROMISE_BED_MIN game minutes later), `later` (her next visit is a chat),
// `tea` (her next visit is a tea run). The save counts, for the week, rude answers and bed promises kept and broken: her evening
// lines and notes read them (the next batch). No numbers change with the counts.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { rulesFor } from './week';
import { addMood, moodTxt } from './meters';
import { toastAs } from '../core/fx';
const toast = toastAs('HER');

/** This week's counts (a new week starts them again). */
export function herWeek() {
  const g = S.g, week = rulesFor(g.day).week;
  if (!g.herWeek || g.herWeek.week !== week) g.herWeek = { week, rude: 0, bedKept: 0, bedBroken: 0 };
  return g.herWeek;
}
/** A rude answer (asides, chat visits, the lap sit, the lean-in; silence is not one): she remembers it. */
export function noteRude() { herWeek().rude++; }

/** A sweet answer that is a promise. bed: one a night. later, tea: one waiting at a time, a new one replaces it. */
export function makePromise(tag: 'bed' | 'later' | 'tea') {
  const n = N();
  if (tag === 'bed') { if (!n.bedPromise) n.bedPromise = { at: n.clock + T.PROMISE_BED_MIN, done: false }; return; }
  n.apt.promise = tag;
  n.apt.forceKind = tag === 'later' ? 'chat' : 'snack';
}
/** Every frame: the bed promise comes due while you're still up. */
export function updatePromises() {
  const n = N(), b = n.bedPromise;
  if (!b || b.done || n.clock < b.at) return;
  b.done = true; herWeek().bedBroken++;
  addMood(T.PROMISE_BROKEN_MOOD, 'promise');
  toast(`"Ten minutes, you said." ${moodTxt(T.PROMISE_BROKEN_MOOD)}.`, '#ff8a80');
}
/** The night ends: a bed promise still open is kept by Sleep; any other ending (dawn, the plug) breaks it, with no Mood (the
 *  night is over). */
export function settlePromises(ending: string) {
  const b = N().bedPromise;
  if (!b || b.done) return;
  b.done = true;
  if (ending === 'sleep') herWeek().bedKept++; else herWeek().bedBroken++;
}
