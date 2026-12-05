// The opener (#271; claude/loot-night-prologue.md section 1): the first Monday's visual novel before the desk. Rules only:
// which line is up, how much of it is typed, the choice, the fade. The picture is render/prologueView.ts, the sound and the
// input are main.ts. Banked in `lootnight.prefs` as `prologue` (rev 1) when it ends; Show tutorials again brings it back.
import { T } from '../config/tuning';
import { PRO_HEY, PRO_GUESS, PRO_CHOICES, PRO_ANSWER, PRO_AFTER, ProLine } from '../data/prologue';

/** Steps: 0 her hello, 1 her guess, 2 the choice, 3 her answer, 4 and 5 the rest, then the fade. */
interface Pro { on: boolean; step: number; t: number; lineT: number; pick: number; fade: number; done: boolean }
const P: Pro = { on: false, step: 0, t: 0, lineT: 0, pick: -1, fade: -1, done: false };

export const proOn = () => P.on;
export const proStart = () => { Object.assign(P, { on: true, step: 0, t: 0, lineT: 0, pick: -1, fade: -1, done: false }); };
/** The line on the window now (the choice keeps her guess up). */
export function proLine(): ProLine {
  if (P.step === 0) return PRO_HEY;
  if (P.step <= 2) return PRO_GUESS;
  if (P.step === 3) return PRO_ANSWER[Math.max(0, P.pick)];
  return PRO_AFTER[P.step - 4];
}
const typed = () => Math.floor(P.lineT * T.PROLOGUE_CPS);
/** Characters of the line typed so far. */
export const proTyped = () => typed();
export const proLineDone = () => typed() >= proLine().line.length;
export const proChoosing = () => P.step === 2 && proLineDone();
export const proPick = () => P.pick;
export const proStep = () => P.step;
export const proChoices = () => (P.step === 2 ? PRO_CHOICES : null);
export const proFade = () => Math.max(0, P.fade);
export const proT = () => P.t;
export const proFading = () => P.fade >= 0;
/** Seconds since the line finished typing (a press right after it does nothing). */
const sinceDone = () => P.lineT - proLine().line.length / T.PROLOGUE_CPS;

/** One frame. Returns true when the fade has ended: the opener is over. */
export function proUpdate(dt: number): boolean {
  if (!P.on) return false;
  P.t += dt;
  if (P.fade >= 0) { P.fade += dt / T.PROLOGUE_FADE_SEC; if (P.fade >= 1) { P.on = false; return true; } return false; }
  P.lineT += dt;
  return false;
}
function next() {
  if (P.step >= 5) { P.fade = 0; return; }
  P.step++; P.lineT = 0;
}
/** A click, Space or Enter: finishes the line being typed; on a finished line goes on (the choice waits for a pill). */
export function proAdvance() {
  if (!P.on || P.fade >= 0) return;
  if (!proLineDone()) { P.lineT = proLine().line.length / T.PROLOGUE_CPS + 0.001; return; }
  if (sinceDone() < T.PROLOGUE_GUARD_SEC) return;
  if (P.step === 2) return;
  next();
}
/** A pill: 0 "Raid night", 1 "all yours". */
export function proChoose(i: number) {
  if (!P.on || !proChoosing() || i < 0 || i >= PRO_CHOICES.length) return;
  P.pick = i; next();
}
/** Skip intro (the testers' button): straight to the end. */
export function proSkip() { if (P.on && P.fade < 0) P.fade = 1 - 1e-9; }
