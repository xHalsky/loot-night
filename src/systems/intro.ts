// She comes home (claude/loot-night-intro.md, #615): the first thing a new game shows, before Monday's zip. A black beat that is only heard (her keys, the door, her bag, one heel),
// the hallway, the hallway again as she asks, then the bedroom, where the zip takes over. Rules only: the opener (prologue.ts) runs it, render/prologueView.ts draws it, main.ts plays
// what it says it did. The black beat runs by itself; from the hallway on every line waits for a click, Space or Enter.
import { T } from '../config/tuning';
import { INTRO_LINES } from '../data/teases';
import type { ProLine } from '../data/prologue';

export type IntroBeat = 'home' | 'shoes' | 'ask';
/** What starts now, for the sounds: the black beat, the second heel, her coat, her bare feet; `cut`: what is still playing of the black beat stops. */
export interface IntroDid { home: boolean; heel: boolean; coat: boolean; bare: boolean; cut: boolean }
const none = (): IntroDid => ({ home: false, heel: false, coat: false, bare: false, cut: false });
/** `t`: seconds into the beat; `out`: seconds into the dark after it, -1 while it is up; `held`: the black beat waits for its sound. */
const I = { on: false, beat: 'home' as IntroBeat, take: 0, t: 0, lineT: 0, out: -1, held: true, heldT: 0, did: none() };

export const introOn = () => I.on;
export const introBeat = () => I.beat;
export const introTake = () => I.take;
export const introT = () => I.t;
export const introLine = (): ProLine => INTRO_LINES[I.beat];
export const introTyped = () => Math.floor(I.lineT * T.PROLOGUE_CPS);
export const introLineDone = () => introTyped() >= introLine().line.length;
/** Her words are up: over the black after the door has shut, in the hallway once the picture is there. */
export const introSays = () => I.out < 0 && I.lineT > 0;
/** How long the dark after a beat lasts: a short dip between the two hallway pictures, a longer one on the way to the bedroom. */
const dark = () => (I.beat === 'shoes' ? T.INTRO_DIP_SEC : I.beat === 'ask' ? T.INTRO_WALK_SEC : 0);
/** 0 the picture, 1 the dark. */
export const introFade = () => (I.beat === 'home' ? 1 : I.out >= 0 ? Math.min(1, I.out / T.INTRO_FADE_SEC) : Math.max(0, 1 - I.t / T.INTRO_FADE_SEC));
export function introDid(): IntroDid { const d = I.did; I.did = none(); return d; }

export function introStart(take: number = T.INTRO_HOME) { Object.assign(I, { on: true, beat: 'home', take, t: 0, lineT: 0, out: -1, held: true, heldT: 0, did: none() }); }
export function introStop() { if (I.on) I.did.cut = true; I.on = false; }
const go = (b: IntroBeat) => { if (I.beat === 'home') I.did.cut = true; I.beat = b; I.t = 0; I.lineT = 0; I.out = -1; if (b === 'ask') I.did.coat = true; };

/** One frame. `ready`: the black beat's sound can start (it waits for it a moment, so the first key isn't cut off, and for the title's theme to be gone). True when the bedroom comes up. */
export function introUpdate(dt: number, ready = true): boolean {
  if (!I.on) return false;
  if (I.held) { I.heldT += dt; if (I.heldT < (ready ? T.INTRO_QUIET_SEC : T.INTRO_WAIT_SEC)) return false; I.held = false; I.did.home = true; return false; }
  if (I.out >= 0) {
    I.out += dt; if (I.out < dark()) return false;
    if (I.beat === 'shoes') { go('ask'); return false; }
    I.on = false; return true;
  }
  I.t += dt;
  if (I.t >= (I.beat === 'home' ? T.INTRO_LINE_AT[I.take] : T.INTRO_FADE_SEC)) I.lineT += dt;
  if (I.beat === 'home' && I.t >= T.INTRO_HOME_SEC[I.take]) go('shoes');
  return false;
}
/** A click, Space or Enter. On the black: the hallway. In the hallway: finishes her line, then goes on; in the dark, nothing (no picture is ever skipped). */
export function introAdvance() {
  if (!I.on || I.out >= 0) return;
  if (I.beat === 'home') { I.held = false; go('shoes'); return; }
  if (I.lineT <= 0) return;
  const full = introLine().line.length / T.PROLOGUE_CPS;
  if (!introLineDone()) { I.lineT = full + 0.001; return; }
  if (I.lineT - full < T.PROLOGUE_GUARD_SEC) return;
  I.out = 0; if (I.beat === 'shoes') I.did.heel = true; else I.did.bare = true;
}
