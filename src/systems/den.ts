// The den (claude/loot-night-intro.md §3b, #617): after the couch, before the desk. One picture of his room from the doorway, with the PC glowing; no words. Rules only: the opener
// (prologue.ts) runs it after its last line, render/page/den.js draws it at denT(), main.ts plays its sounds as the clock passes them. It waits, dark, until a click, Space or Enter.
import { T } from '../config/tuning';

/** The sounds, at these seconds of the scene (the approved mock's): the fan with the picture, the harp, the choir under it. */
export const DEN_CUES: [number, string][] = [[0, 'den_fan'], [0.6, 'den_harp'], [0.75, 'den_choir']];
const D = { on: false, t: 0, out: -1, due: [] as string[], left: false };

export const denOn = () => D.on;
export const denT = () => D.t;
/** 0 the picture, 1 the dark: on the way out to the desk. */
export const denFade = () => (D.out < 0 ? 0 : Math.min(1, D.out / T.DEN_OUT_SEC));
/** What starts now, and whether he has just left the doorway (the music fades, his chair creaks). */
export function denDid(): { cues: string[]; left: boolean } { const d = { cues: D.due, left: D.left }; D.due = []; D.left = false; return d; }
export function denStart() { Object.assign(D, { on: true, t: 0, out: -1, due: [DEN_CUES[0][1]], left: false }); }
export function denStop() { D.on = false; D.due = []; }
/** One frame. True when it is dark and the desk can come. */
export function denUpdate(dt: number): boolean {
  if (!D.on) return false;
  const was = D.t; D.t += dt;
  if (D.out >= 0) { D.out += dt; if (D.out >= T.DEN_OUT_SEC) { D.on = false; return true; } return false; }
  for (const [at, cue] of DEN_CUES) if (was < at && D.t >= at) D.due.push(cue);
  return false;
}
/** A click, Space or Enter: he sits down. */
export function denAdvance() { if (!D.on || D.out >= 0 || D.t < T.DEN_GUARD_SEC) return; D.out = 0; D.due = []; D.left = true; }
