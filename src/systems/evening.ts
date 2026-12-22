// Her evening before the night (J3, 0.233.0; docs/design/evenings.md §2, the lines in data/jessie.ts). Rules only: which scene
// tonight is, her callback, the send-off, and what the answer does at the launch. The scene plays in the opener's frame
// (systems/prologue.ts runs it, render/eveningView.ts draws it, main.ts starts it before startNight).
//   Slots: Tuesday, Thursday, Saturday her week's arc; Wednesday, Friday the pool; Sunday fixed; Monday none. A replayed night
//   (unplugged) gets a pool scene and the déjà-vu callback. Every scene plays once in a save; out of scenes, no evening.
//   Picks are a function of the save (its own dice, `evening.seed`, never the game's stream): a reload shows the same scene.
//   Nothing is used up until the launch (an answer); the tester's Skip intro uses nothing up.
import { T } from '../config/tuning';
import { S } from '../core/state';
import { dayName } from './week';
import { herWeek, noteRude } from './promises';
import { addGoodwill } from './goodwill';
import { addMood } from './meters';
import { startNight } from './night';
import { plog } from './plog';
import { EVE_ARC, EVE_POOL, EVE_SUNDAY, EVE_CALLBACK, EVE_CALLBACK_MIN, EVE_SENDOFFS, EVE_SENDOFF_TUE, ANS, Ans, EveScene, JLine } from '../data/jessie';
import type { ProScript, ProRow } from './prologue';
import type { ProLine } from '../data/prologue';

type Slot = 'tue' | 'thu' | 'sat' | 'sun' | 'pool';
export interface EvePlan { scene: EveScene; slot: Slot; callback: JLine; sendoff: JLine; replay: boolean }

function mem() {
  const g = S.g;
  if (!g.evening) {
    let seed = 1;
    try { seed = crypto.getRandomValues(new Uint32Array(1))[0] || 1; } catch { seed = (Date.now() >>> 0) || 1; }
    g.evening = { used: [], arc: {}, seed, n: 0 };
  }
  return g.evening;
}
/** The save's own dice: a number in [0, 1) for a salt (mulberry32 of the seed and the salt). */
function dice(salt: number): number {
  let t = (mem().seed ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0;
  t = (t + 0x6d2b79f5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/** 0..n-1 shuffled by the save's dice (salt picks the deal). */
function deal(n: number, salt: number): number[] {
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(dice(salt * 31 + i) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Is tonight a replay (the last night was unplugged on this same day)? */
export const isReplay = () => { const l = herWeek().last; return !!l && l.end === 'unplugged' && l.day === (S.g.day ?? 0); };

/** Her callback (lines doc §2; first match wins), its {n} and {day} filled in. */
export function eveCallback(replay = isReplay()): JLine {
  const w = herWeek(), l = w.last, C = EVE_CALLBACK, M = EVE_CALLBACK_MIN, fill = (x: JLine, n = 0) => ({ face: x.face, line: x.line.replace('{n}', String(n)).replace('{day}', dayName()) });
  if (replay) return fill(C.replay);
  if (l?.broken) return C.brokePromise;
  if (l?.kept) return C.keptPromise;
  if (l?.end === 'unplugged') return C.unplugged;   // every unplugged night is replayed, and the replay row comes first: unreachable as the rows stand
  if (w.rude >= M.rude) return fill(C.rude, w.rude);
  if (w.catches >= M.caughtWeek) return fill(C.caughtWeek, w.catches);
  if (l && l.caught > 0) return C.caughtLast;
  if (w.dawnRun >= M.dawnRun) return C.dawnTwice;
  if (w.work >= M.work) return fill(C.work, w.work + 1);   // tonight is night n: the nights behind her count plus this one
  return C.otherwise[Math.floor(dice(1000 + S.g.nightsPlayed) * C.otherwise.length)];
}

/** Tonight's evening, or null (Monday, out of scenes). A function of the save: the same until the launch. */
export function eveningPlan(): EvePlan | null {
  const day = S.g.day ?? 0, d = day % 7, m = mem(), replay = isReplay();
  if (d === 0) return null;   // Monday has the opener (and "Monday, again" nothing)
  const fresh = (id: string) => !m.used.includes(id);
  let scene: EveScene | null = null, slot: Slot = 'pool';
  if (!replay) {
    if (d === 1 && fresh(EVE_ARC.tue.id)) { scene = EVE_ARC.tue; slot = 'tue'; }
    else if (d === 3 && fresh(EVE_ARC.thu.id)) { scene = EVE_ARC.thu; slot = 'thu'; }
    else if (d === 5 && fresh(EVE_ARC.satFirst.id)) { scene = m.arc.tue === 'warm' || m.arc.thu === 'warm' ? EVE_ARC.satFirst : EVE_ARC.satMia; slot = 'sat'; }
    else if (d === 6 && fresh(EVE_SUNDAY.id)) { scene = EVE_SUNDAY; slot = 'sun'; }
  }
  if (!scene) { const next = deal(EVE_POOL.length, 7).map(i => EVE_POOL[i]).find(s => fresh(s.id)); if (!next) return null; scene = next; }
  const order = deal(EVE_SENDOFFS.length, 100 + Math.floor(m.n / EVE_SENDOFFS.length));
  return { scene, slot, replay, callback: eveCallback(replay), sendoff: d === 1 ? EVE_SENDOFF_TUE : EVE_SENDOFFS[order[m.n % EVE_SENDOFFS.length]] };   // Tuesday's is fixed (#552)
}

/** The answers' second lines (the trade, shown as her asides show theirs). */
export const eveSub = (a: Ans) => a === 'warm' ? `she's happier · starts ${T.EVENING_WARM_DELAY_MIN} min late` : a === 'quick' ? 'on time' : "on time · she's hurt";

/** The plan as the frame's script: callback, her lines, the choice, her reaction, the send-off. */
export function eveningScript(p: EvePlan): ProScript {
  const say = (x: JLine): ProLine => ({ who: 'Jessie', line: x.line, pic: x.face });
  const rows: ProRow[] = ANS.map(a => ({ text: p.scene.answers[a].say, sub: eveSub(a) }));
  return { kind: 'evening', pre: [say(p.callback), ...p.scene.lines.map(say)], choices: rows, post: ANS.map(a => [say(p.scene.answers[a].react), say(p.sendoff)]) };
}

/** The launch: the night starts, the answer's effect lands, the scene is used up. pick: 0 warm, 1 quick, 2 rude, -1 skipped
 *  (Skip intro: nothing used up, no effect). */
export function eveningLaunch(p: EvePlan | null, pick: number) {
  const a = pick >= 0 ? ANS[pick] : null;
  startNight(a === 'warm' ? T.EVENING_WARM_DELAY_MIN : 0);
  if (!p || !a) return;
  const m = mem();
  m.used.push(p.scene.id); m.n++;
  if (p.slot === 'tue' || p.slot === 'thu' || p.slot === 'sat') m.arc[p.slot] = a;
  if (a === 'warm') addGoodwill(T.EVENING_WARM_GOODWILL, 'the evening');
  if (a === 'rude') { addMood(T.ANSWER_RUDE_MOOD, 'rude'); noteRude(); }
  plog('evening', { id: p.scene.id, a, replay: p.replay });
}

/** What her card shows during the scene: the night's starting numbers, then the answer's effect (the effect is shown, not
 *  told). Goodwill as it carries into the night. */
export function eveCard(pick: number) {
  const a = pick >= 0 ? ANS[pick] : null;
  const gw = Math.min(T.GOODWILL_MAX, Math.floor(S.g.goodwill * T.GOODWILL_CARRY) + (a === 'warm' ? T.EVENING_WARM_GOODWILL : 0));
  return { mood: T.MOOD_START + (a === 'rude' ? T.ANSWER_RUDE_MOOD : 0), goodwill: gw };
}
