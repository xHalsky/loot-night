// Monday's first scene (claude/loot-night-big-teases.md §4): she asks him to unzip her work dress, he drags the pull down, it catches at her waist, on the
// next pull her strap slips off and it runs on to the end; then the tee, and the couch. Rules only: the opener (prologue.ts) runs it before its own first line, render/prologueView.ts draws it, main.ts
// gives it the mouse and plays what it says it did. There is no timer: the zip waits for him.
import { T } from '../config/tuning';
import { ZIP_PULL, ZIP_WAIST, ZIP_LOW, ZIP_ASK, ZIP_CAREFUL, ZIP_FAR, TEE_LINE } from '../data/teases';
import type { ProLine } from '../data/prologue';

export type ZipStage = 'pull' | 'far' | 'tee';
/** What happened since the last look, for the sounds: the steps the pull went over (`at`: 0..1 of the way down; `sec`: how far into the frame), the catch, its
 *  letting go, her strap, the stop. The catch and the stop have their own sound, so their own steps are not in `steps`. */
export interface ZipDid { steps: { at: number; sec: number }[]; caught: boolean; free: boolean; slip: boolean; end: boolean }
const none = (): ZipDid => ({ steps: [], caught: false, free: false, slip: false, end: false });
const Z = { on: false, stage: 'pull' as ZipStage, y: ZIP_PULL.y, to: ZIP_PULL.y, held: false, off: 0, from: 0, moved: 0, heldT: 0, hand: 0, catchT: -1, slipT: -1, line: ZIP_ASK as ProLine, lineT: 0, t: 0, picT: 9, fade: -1, up: 9, wait: false, did: none() };

/** The row it ends on: past her waist, or there (T.ZIP_LAST 0). */
export const zipEndY = () => (T.ZIP_LAST ? ZIP_LOW : ZIP_WAIST);
/** The row the zip catches at. */
export const zipCatchY = () => ZIP_WAIST;
/** Her strap: -1 on, 0..1 slipping off, 1 off. */
export const zipSlip = () => (Z.slipT < 0 ? -1 : Math.min(1, Z.slipT / T.ZIP_SLIP_SEC));
export const zipOn = () => Z.on;
export const zipStage = () => Z.stage;
export const zipY = () => Math.round(Z.y);
export const zipHeld = () => Z.held;
export const zipLine = () => (zipCutting() ? ZIP_FAR : Z.line);
export const zipTyped = () => (zipCutting() ? 999 : Math.floor(Z.lineT * T.PROLOGUE_CPS));
export const zipLineDone = () => zipTyped() >= Z.line.line.length;
export const zipT = () => Z.t;
export const zipFade = () => Math.max(0, Z.fade, 1 - Math.abs(cut() - 0.5) * 2, 1 - Z.up / T.INTRO_FADE_SEC);
/** After the intro her line waits for a click, Space or Enter, or his hand on the pull; then the pull blinks (#615). */
export const zipWaits = () => Z.wait;
/** How far the open picture is in (0..1) once the zip is down. */
export const zipDissolve = () => (Z.stage === 'far' ? Math.min(1, Z.picT / T.PROLOGUE_DISSOLVE_SEC) : 1);
/** She changes in the dark: the zip's picture goes out, the tee comes up. */
const cut = () => (Z.stage === 'tee' ? Z.picT / T.ZIP_CUT_SEC : 9);
export const zipCutting = () => cut() < 0.5;
/** It is stuck right now. */
export const zipCaught = () => Z.catchT >= 0 && Z.catchT < T.ZIP_CATCH_SEC;
/** The pull blinks: she has asked, and his hand isn't on it (0 no, 1 gold). */
export const zipGlow = () => (Z.stage !== 'pull' || Z.held || Z.wait || !zipLineDone() || zipCaught() ? 0 : (Math.floor(Z.t * 2.4) & 1) ? 0 : 1);
export function zipDid(): ZipDid { const d = Z.did; Z.did = none(); return d; }

/** `after`: the intro came before it: the bedroom comes up out of the dark, and her line waits for him. */
export function zipStart(after = false) { Object.assign(Z, { up: after ? 0 : 9, wait: after, on: true, stage: 'pull', y: ZIP_PULL.y, to: ZIP_PULL.y, held: false, off: 0, from: 0, moved: 0, heldT: 0, hand: 0, catchT: -1, slipT: -1, line: ZIP_ASK, lineT: 0, t: 0, picT: 9, fade: -1, did: none() }); }
export function zipStop() { Z.on = false; Z.held = false; }
const say = (l: ProLine) => { Z.line = l; Z.lineT = 0; };
const clamp = (y: number) => Math.max(ZIP_PULL.y, Math.min(zipEndY(), y));

/** His hand on the pull, at the grid row `y` (main.ts asks only when the pointer is on it). */
export function zipGrab(y: number) { if (!Z.on || Z.stage !== 'pull' || Z.held) return; Z.held = true; Z.wait = false; Z.off = y - Z.y; Z.from = y; Z.moved = 0; Z.heldT = 0; Z.hand = y; Z.to = Z.y; }
export function zipMove(y: number) { if (!Z.held) return; Z.hand = y; Z.moved = Math.max(Z.moved, Math.abs(y - Z.from)); Z.to = clamp(y - Z.off); }
/** He lets go: it stays where it is. A press that never moved is a click, one notch. */
export function zipRelease() { if (!Z.held) return; Z.held = false; const click = Z.moved < T.ZIP_CLICK_PX && Z.heldT < T.ZIP_CLICK_SEC; Z.to = Z.y; if (click) zipNotch(); }
/** One notch down (a click on the pull, Space or Enter); a notch never jumps over the catch. */
export function zipNotch() {
  if (!Z.on || Z.stage !== 'pull' || Z.held || zipCaught()) return;
  const c = zipCatchY(), y = clamp(Math.max(Z.y, Z.to) + (zipEndY() - ZIP_PULL.y) * T.ZIP_NOTCH); Z.to = T.ZIP_LAST && Z.catchT < 0 && y > c - 3 ? c : zipEndY() - y < 3 ? zipEndY() : y;
}

/** One frame. True when the scene is over (the fade to the couch has ended). */
export function zipUpdate(dt: number): boolean {
  if (!Z.on) return false;
  Z.t += dt; Z.picT += dt; if (Z.held) Z.heldT += dt;
  if (Z.fade >= 0) { Z.fade += dt / T.PROLOGUE_FADE_SEC; if (Z.fade >= 1) { zipStop(); return true; } return false; }
  if (Z.up < T.INTRO_FADE_SEC) { Z.up += dt; return false; }
  if (!zipCutting()) Z.lineT += dt;
  if (Z.stage !== 'pull') return false;
  const c = zipCatchY();
  if (Z.slipT >= 0 && zipSlip() < 1 && Z.to <= Z.y) { Z.slipT += dt; return false; }   // once it slips it goes, whatever his hand does
  if (zipCaught()) { Z.catchT += dt; if (!zipCaught()) { Z.did.free = true; Z.to = Z.y; Z.off = Z.hand - Z.y; } return false; }   // the next pull starts from where his hand is now
  const was = Z.y; if (Z.to <= Z.y) return false;   // it only goes down
  if (Z.catchT >= 0 && zipSlip() < 1) { if (Z.slipT < 0) { Z.slipT = 0; Z.did.slip = true; } Z.slipT += dt; return false; }   // her strap goes first
  Z.y = Math.min(Z.to, Z.y + T.ZIP_PX_SEC * dt);
  if (T.ZIP_LAST && Z.catchT < 0 && Z.y >= c) { Z.y = c; Z.catchT = 0; Z.did.caught = true; say(ZIP_CAREFUL); }
  const way = zipEndY() - ZIP_PULL.y, n = T.ZIP_STEPS;
  for (let k = Math.floor((was - ZIP_PULL.y) / way * n + 1e-6) + 1; k < n && ZIP_PULL.y + way * k / n <= Z.y + 1e-6; k++) if (Math.abs(ZIP_PULL.y + way * k / n - c) > 1) Z.did.steps.push({ at: k / n, sec: (ZIP_PULL.y + way * k / n - was) / T.ZIP_PX_SEC });
  if (Z.y >= zipEndY()) { Z.y = zipEndY(); Z.held = false; Z.stage = 'far'; Z.picT = 0; Z.did.end = true; say(ZIP_FAR); }
  return false;
}
/** A click off the pull, Space or Enter: finishes her line; then a key pulls one notch, and after the zip a press goes on. */
export function zipAdvance(key = false) {
  if (!Z.on || Z.fade >= 0 || zipCutting()) return;
  const full = Z.line.line.length / T.PROLOGUE_CPS;
  if (!zipLineDone()) { Z.lineT = full + 0.001; return; }
  if (Z.wait) { if (Z.lineT - full >= T.PROLOGUE_GUARD_SEC) Z.wait = false; return; }
  if (Z.stage === 'pull') { if (key) zipNotch(); return; }
  if (Z.lineT - full < T.PROLOGUE_GUARD_SEC) return;
  if (Z.stage === 'far') { Z.stage = 'tee'; Z.picT = 0; say(TEE_LINE); } else Z.fade = 0;
}
