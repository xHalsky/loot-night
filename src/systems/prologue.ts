// The opener (#271; claude/loot-night-prologue.md section 1): the first Monday's visual novel before the desk. Rules only:
// which line is up, how much of it is typed, the choice, the fade. The picture is render/prologueView.ts, the sound and the
// input are main.ts. Banked in `lootnight.prefs` as `prologue` (rev 1) when it ends; Show tutorials again brings it back.
import { T } from '../config/tuning';
import { PRO_HEY, PRO_GUESS, PRO_CHOICES, PRO_ANSWER, PRO_AFTER, ProLine, ProPic } from '../data/prologue';

/** Steps: 0 her hello, 1 her guess, 2 the choice, 3 her answer, 4 and 5 the rest, then the fade. */
interface Pro { on: boolean; step: number; t: number; lineT: number; pick: number; fade: number; done: boolean; sel: number; from: ProPic | null; picT: number }
const P: Pro = { on: false, step: 0, t: 0, lineT: 0, pick: -1, fade: -1, done: false, sel: 0, from: null, picT: 0 };

export const proOn = () => P.on;
export const proStart = () => { Object.assign(P, { on: true, step: 0, t: 0, lineT: 0, pick: -1, fade: -1, done: false, sel: 0, from: null, picT: 0 }); };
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
/** Which of the two pictures is up (the default for every line, the liar for line 4b only). */
export const proPic = (): ProPic => proLine().pic ?? 'default';
/** The picture being dissolved away, and how far the new one is in (0..1): the 8 x 8 Bayer dissolve between the two pictures. */
export const proPicFrom = (): ProPic | null => P.from;
export const proDissolve = () => (P.from ? Math.min(1, P.picT / T.PROLOGUE_DISSOLVE_SEC) : 1);
/** The menu's heart: the answer it is on (0 or 1). */
export const proSel = () => P.sel;
export const proFading = () => P.fade >= 0;
/** Seconds since the line finished typing (a press right after it does nothing). */
const sinceDone = () => P.lineT - proLine().line.length / T.PROLOGUE_CPS;

/** One frame. Returns true when the fade has ended: the opener is over. */
export function proUpdate(dt: number): boolean {
  if (!P.on) return false;
  P.t += dt;
  if (P.from) { P.picT += dt; if (P.picT >= T.PROLOGUE_DISSOLVE_SEC) P.from = null; }
  if (P.fade >= 0) { P.fade += dt / T.PROLOGUE_FADE_SEC; if (P.fade >= 1) { P.on = false; return true; } return false; }
  P.lineT += dt;
  return false;
}
function next() {
  if (P.step >= 5) { P.fade = 0; return; }
  const was = proPic(), line = proLine();
  P.step++;
  if (proLine() !== line) P.lineT = 0;   // her guess stays typed, whole, while the answers come up (0.202.0)
  if (proPic() !== was) { P.from = was; P.picT = 0; }   // the other picture dissolves in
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
/** The menu's heart moves (hover, or the arrow keys: d = -1 up, 1 down) or goes to a row (hover); it stops at the ends. */
export function proMoveSel(d: number) { if (!P.on || !proChoosing()) return; P.sel = Math.max(0, Math.min(PRO_CHOICES.length - 1, P.sel + d)); }
export function proSetSel(i: number) { if (!P.on || !proChoosing() || i < 0 || i >= PRO_CHOICES.length) return; P.sel = i; }
/** Enter or Space on the menu: the answer the heart is on. */
export function proConfirm() { proChoose(P.sel); }
/** Skip intro (the testers' button): straight to the end. */
export function proSkip() { if (P.on && P.fade < 0) P.fade = 1 - 1e-9; }
