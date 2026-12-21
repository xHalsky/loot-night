// One rule for every answer to her (claude/loot-night-her-asides.md §2, docs/design/her-asides.md): an aside, a chat visit,
// the lap sit and the lean-in all use this table, applied the moment the answer is given. Each answer is a trade between her
// Mood and your time at the screen; no answer is free.
//   sweet   Mood +3 (player)  she stays a bit: her reaction holds ANSWER_STAY_SEC (a promise: §4)
//   meh     Mood +1           she leaves now (in a run of questions: the next after ANSWER_NEXT_SEC)
//   rude    Mood -4           she leaves now and leaves you alone: her next visit RUDE_DELAY_SEC later; a run of questions ends
//   silence Mood -4           nothing gained: she waited her whole bar (in a run: the next question follows)
// Mood in the code is how upset she is (addMood(+x) makes her angrier); the player reads it the other way (moodTxt).
// Goodwill is not here: a whole conversation (2 or more sweet) pays it, in the system that holds the conversation.
import { T } from '../config/tuning';
import { N } from '../core/state';
import { addMood, moodTxt } from './meters';
import { toastAs, readSec } from '../core/fx';
import { sfx } from '../ui/audio';
import { noteRude } from './promises';
import { plog } from './plog';
const toast = toastAs('HER');

export const SWEET = 0, MEH = 1, RUDE = 2, SILENT = 3;
export type AnswerKind = 0 | 1 | 2 | 3;
/** Where the answer was given: the asides, a chat visit, the lap sit, the lean-in. */
export type AnswerWhere = 'aside' | 'chat' | 'lapsit' | 'lean';

/** Her reactions, picked per answer (§5). The promise lines go with a sweet answer that is a promise (§4). */
export const REACTIONS: Record<'sweet' | 'promise' | 'meh' | 'rude' | 'silent', string[]> = {
  sweet: ['Hehe. Okay.', "You're sweet.", 'Mm. Good answer.'],
  promise: ['Holding you to that.', "I'm counting."],
  meh: ['Mhm.', 'Okay.'],
  rude: ['Wow. Okay.', "Fine. I'll leave you alone."],
  silent: ['...Okay then.', 'Hello? Wow.'],
};
/** The table's Mood in the code's sign (+ is worse), by answer. */
export const answerMood = (k: AnswerKind) => [T.ANSWER_SWEET_MOOD, T.ANSWER_MEH_MOOD, T.ANSWER_RUDE_MOOD, T.ANSWER_SILENT_MOOD][k];
/** How long her reaction holds before she goes or asks the next thing. With her line (a chat at the door, an aside: V1), meh, rude and
 *  silence hold at least the time to read it (readSec); sweet keeps ANSWER_STAY_SEC. The lap sit passes no line and keeps the table's. */
export const answerHold = (k: AnswerKind, line?: string) => (k === SWEET ? T.ANSWER_STAY_SEC : Math.max(T.ANSWER_NEXT_SEC, line ? readSec(line) : 0));
/** The pill's second line (§2): what the answer costs you, never a Mood number. */
export const answerSub = (k: 0 | 1 | 2, promise = false) => (k === SWEET ? (promise ? 'a promise' : 'she stays a bit') : k === MEH ? 'she leaves' : 'leaves you alone');

/** The reaction line for an answer, by the asked count (so it is repeatable without dice). */
export function reaction(k: AnswerKind, n: number, promise = false): string {
  const pool = k === SWEET ? (promise ? REACTIONS.promise : REACTIONS.sweet) : k === MEH ? REACTIONS.meh : k === RUDE ? REACTIONS.rude : REACTIONS.silent;
  return pool[((n % pool.length) + pool.length) % pool.length];
}

/** Apply the table to one answer: her Mood, the feed, the sound; a rude answer marks the visit so her next one comes
 *  later (leaveAlone). Returns her reaction line. */
export function applyAnswer(k: AnswerKind, where: AnswerWhere, n: number, promise = false): string {
  const d = answerMood(k), line = reaction(k, n, promise);
  addMood(d, k === RUDE ? 'rude' : k === SILENT ? 'ignored' : undefined);
  if (k === SWEET) sfx.kiss(); else if (k === RUDE || k === SILENT) sfx.bad(); else sfx.click();
  toast(`"${line}" ${moodTxt(d)}.`, k === SWEET ? '#ff9ab8' : k === MEH ? '#ffb07a' : '#ff8a80');
  if (k === RUDE) { leaveAlone(); noteRude(); }   // she remembers it (§4b): the week's count
  const nt = N(), hot = nt.enemies.some(e => (e.wind ?? 0) > 0 && e.hp > 0) || nt.floorLoot.some(l => l.entry.kind === 'item' && l.entry.item.rarity === 'legendary');
  plog('answer', { where, k: ['sweet', 'meh', 'rude', 'silent'][k], hot });   // the playtests: is rude becoming the default in fights? (RUDE_DELAY_SEC is the knob)
  return line;
}

/** A rude answer: her next visit comes RUDE_DELAY_SEC later than it would have (counted from when this one ends). */
export function leaveAlone() { N().rudeDelay = T.RUDE_DELAY_SEC; }
/** Called where a visit ends (afterVisit): spends a pending rude delay on the gap before her next visit. */
export function spendRudeDelay(lastVisitEnd: number): number {
  const n = N(), d = n.rudeDelay ?? 0;
  n.rudeDelay = 0;
  return lastVisitEnd + d;
}
