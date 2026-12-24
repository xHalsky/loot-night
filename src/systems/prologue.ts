// The opener (#271; claude/loot-night-prologue.md section 1): the first Monday's visual novel before the desk. Rules only:
// which line is up, how much of it is typed, the choice, the fade. The picture is render/prologueView.ts, the sound and the
// input are main.ts. Banked in `lootnight.prefs` as `prologue` (rev 1) when it ends; Show tutorials again brings it back.
import { T } from '../config/tuning';
import { zipOn, zipStart, zipStop, zipUpdate, zipAdvance, zipLine, zipTyped } from './zip';
import { denOn, denStart, denStop, denUpdate, denAdvance } from './den';
import { introOn, introStart, introStop, introUpdate, introAdvance, introLine, introTyped } from './intro';
import { PRO_HEY, PRO_GUESS, PRO_CHOICES, PRO_ANSWER, PRO_AFTER, ProLine } from '../data/prologue';

/** A scene the frame plays (J3, 0.233.0: the opener's runner, reused by her evenings): her lines before the choice (the last
 *  one stays up under the menu), the answers (a row's second line, `sub`, as her asides), then her lines after each answer. */
export interface ProRow { text: string; sub?: string }
export interface ProScript { kind: 'opener' | 'evening'; pre: ProLine[]; choices: (string | ProRow)[]; post: ProLine[][] }
/** The opener: her hello, her guess, the choice, her answer, the rest (steps 0 to 5, as before 0.233.0). */
export const OPENER: ProScript = { kind: 'opener', pre: [PRO_HEY, PRO_GUESS], choices: PRO_CHOICES, post: PRO_ANSWER.map(a => [a, ...PRO_AFTER]) };

/** Steps: the script's lines before the choice, the choice (step = pre.length), then the answer's lines; then the fade. */
interface Pro { on: boolean; den: boolean; step: number; t: number; lineT: number; pick: number; fade: number; done: boolean; sel: number; from: string | null; picT: number; script: ProScript; fadeIn: number }
const P: Pro = { on: false, den: false, step: 0, t: 0, lineT: 0, pick: -1, fade: -1, done: false, sel: 0, from: null, picT: 0, script: OPENER, fadeIn: 0 };

export const proOn = () => P.on;
/** zip: Monday's zip plays before the couch (its pictures are in the build). home: she comes home first (the intro, #615), which of the three black beats; -1: straight to the zip. den: his room comes after the last line (#617). */
export const proStart = (script: ProScript = OPENER, zip = false, home = -1, den = false) => { zipStop(); introStop(); denStop(); if (zip && home >= 0) introStart(home); else if (zip) zipStart(); Object.assign(P, { on: true, den, step: 0, t: 0, lineT: 0, pick: -1, fade: -1, done: false, sel: 0, from: null, picT: 0, script, fadeIn: 0 }); };
/** Which scene is up: the opener or an evening. */
export const proKind = () => P.script.kind;
export const proScript = () => P.script;
const K = () => P.script.pre.length;
const after = () => P.script.post[Math.max(0, P.pick)];
/** The line on the window now (the choice keeps the last line before it up). */
export function proLine(): ProLine {
  if (introOn()) return introLine();
  if (zipOn()) return zipLine();
  if (P.step < K()) return P.script.pre[P.step];
  if (P.step === K()) return P.script.pre[K() - 1];
  return after()[P.step - K() - 1];
}
const typed = () => (introOn() ? introTyped() : zipOn() ? zipTyped() : Math.floor(P.lineT * T.PROLOGUE_CPS));
/** Characters of the line typed so far. */
export const proTyped = () => typed();
export const proLineDone = () => typed() >= proLine().line.length;
export const proChoosing = () => !introOn() && !denOn() && !zipOn() && P.step === K() && proLineDone();
export const proPick = () => P.pick;
export const proStep = () => P.step;
export const proChoices = () => (P.step === K() ? P.script.choices : null);
export const proFade = () => Math.max(0, P.fade, P.fadeIn);
export const proT = () => P.t;
/** Which picture is up: the opener's two (the default for every line, the liar for line 4b only), an evening's face. */
export const proPic = (): string => proLine().pic ?? 'default';
/** The picture being dissolved away, and how far the new one is in (0..1): the 8 x 8 Bayer dissolve between the two pictures. */
export const proPicFrom = (): string | null => P.from;
export const proDissolve = () => (P.from ? Math.min(1, P.picT / T.PROLOGUE_DISSOLVE_SEC) : 1);
/** The menu's heart: the answer it is on (0 or 1). */
export const proSel = () => P.sel;
export const proFading = () => P.fade >= 0;
/** Seconds since the line finished typing (a press right after it does nothing). */
const sinceDone = () => P.lineT - proLine().line.length / T.PROLOGUE_CPS;

/** One frame. Returns true when the fade has ended: the opener is over. `ready`: the intro's sound can start. */
export function proUpdate(dt: number, ready = true): boolean {
  if (!P.on) return false;
  if (denOn()) { if (P.fade >= 0) denStop(); else { if (denUpdate(dt)) { P.on = false; return true; } return false; } }
  if (introOn()) { if (P.fade >= 0) introStop(); else { if (introUpdate(dt, ready)) zipStart(true); return false; } }
  if (zipOn()) { if (P.fade >= 0) zipStop(); else { if (zipUpdate(dt)) P.fadeIn = 1; return false; } }
  P.t += dt;
  if (P.fadeIn > 0 && P.fade < 0) { P.fadeIn = Math.max(0, P.fadeIn - dt / T.PROLOGUE_FADE_SEC); return false; }   // the couch comes up out of the dark, then she talks
  if (P.from) { P.picT += dt; if (P.picT >= T.PROLOGUE_DISSOLVE_SEC) P.from = null; }
  if (P.fade >= 0) { P.fade += dt / T.PROLOGUE_FADE_SEC; if (P.fade >= 1) { if (P.den) { P.den = false; P.fade = -1; denStart(); return false; } P.on = false; return true; } return false; }
  P.lineT += dt;
  return false;
}
function next() {
  if (P.step >= K() + after().length) { P.fade = 0; return; }
  const was = proPic(), line = proLine();
  P.step++;
  if (proLine() !== line) P.lineT = 0;   // her guess stays typed, whole, while the answers come up (0.202.0)
  if (proPic() !== was) { P.from = was; P.picT = 0; }   // the other picture dissolves in
}
/** A click, Space or Enter: finishes the line being typed; on a finished line goes on (the choice waits for a pill). key: from the keyboard. */
export function proAdvance(key = false) {
  if (!P.on || P.fade >= 0) return;
  if (denOn()) { denAdvance(); return; }
  if (introOn()) { introAdvance(); return; }
  if (zipOn()) { zipAdvance(key); return; }
  if (!proLineDone()) { P.lineT = proLine().line.length / T.PROLOGUE_CPS + 0.001; return; }
  if (sinceDone() < T.PROLOGUE_GUARD_SEC) return;
  if (P.step === K()) return;
  next();
}
/** A row of the menu (the opener: 0 "Raid night", 1 "all yours"; an evening: 0 warm, 1 quick, 2 rude). */
export function proChoose(i: number) {
  if (!P.on || !proChoosing() || i < 0 || i >= P.script.choices.length) return;
  P.pick = i; next();
}
/** The menu's heart moves (hover, or the arrow keys: d = -1 up, 1 down) or goes to a row (hover); it stops at the ends. */
export function proMoveSel(d: number) { if (!P.on || !proChoosing()) return; P.sel = Math.max(0, Math.min(P.script.choices.length - 1, P.sel + d)); }
export function proSetSel(i: number) { if (!P.on || !proChoosing() || i < 0 || i >= P.script.choices.length) return; P.sel = i; }
/** Enter or Space on the menu: the answer the heart is on. */
export function proConfirm() { proChoose(P.sel); }
/** Skip intro (the testers' button): straight to the end. */
export function proSkip() { if (P.on) { P.den = false; P.fade = Math.max(P.fade, 1 - 1e-9); } }
