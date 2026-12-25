// The bed ladder on the screen (claude/loot-night-bed-ladder.md, #625): v for PK.bed. The rules are systems/bedLadder.ts.
import { T } from '../config/tuning';
import { BED_AT, BED_GOLD, BED_PICS } from '../data/bedLadder';
import { bedHint, bedLampLit, bedNow } from '../systems/bedLadder';
import { allLoaded, stillImage } from './stillArt';
BED_PICS.forEach(id => stillImage(id));
/** Every picture of it is in the build (a release without them shows no scene and the mornings as they were). */
export const bedReady = () => allLoaded(BED_PICS);
export function bedView() {
  const b = bedNow(); if (!b) return null; const h = bedHint(b);
  return { b, art: (k: string) => stillImage('night_' + k), at: BED_AT, gold: h ? BED_GOLD[h] : '', lamp: bedLampLit(b), typed: Math.floor(b.ls * T.PROLOGUE_CPS), fade: b.out >= 0 && b.out < T.BED_OUT_SEC ? b.out / T.BED_OUT_SEC : 0, tug: T.BED_TUG_PX, ring: T.RUB_RING_PX };
}
