// The towel on the screen (claude/loot-night-towel.md, #629): v for PK.towel. The rules are systems/towel.ts.
import { T } from '../config/tuning';
import { TOWEL_AT, TOWEL_GOLD, TOWEL_PICS, TOWEL_TILT } from '../data/towel';
import { towelNow, towelTeasing } from '../systems/towel';
import { allLoaded, stillImage } from './stillArt';
TOWEL_PICS.forEach(id => stillImage(id));
/** Every picture of it is in the build (a release without them keeps the towel as it was). */
export const towelPics = () => allLoaded(TOWEL_PICS);
export function towelView() {
  const w = towelNow(); if (!w) return null;
  return { w, art: (k: string) => stillImage('towel_' + k), at: TOWEL_AT, tilt: TOWEL_TILT, tiltSec: T.TOWEL_TILT_SEC, gold: towelTeasing(w) && !w.grab && w.t > 1.4 && w.out < 0 ? TOWEL_GOLD[w.mode as 'ask' | 'rise'] : '', typed: Math.floor(w.ls * T.PROLOGUE_CPS), fade: w.out >= 0 ? w.out / T.RUB_OUT_SEC : 0, ring: T.RUB_RING_PX };
}
