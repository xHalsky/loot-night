// The status row's real-life group (#430, docs/design/status-row.md §2): whether any real-life state that changes the game is
// on. The row (render/rpgView statusList) draws each of them; the tutorial's Pointer reads this (its first showing). Rules only.
import { inRush, inCrash } from './fuel';
import { T } from '../config/tuning';
import { N } from '../core/state';
import { on } from './week';
import { isWitching } from './affixes';
import { bedQuiet } from './bedNight';

export function realLifeStatusOn(): boolean {
  const n = N();
  return inRush() || inCrash() || n.goodDog > 0 || n.guilt > 0 || n.headset || (on('tired') && n.tired >= T.TIRED_YAWN)
    || (n.sharpEars ?? 0) > 0 || isWitching() || bedQuiet() || !!n.rpChecks?.length || n.catches > 0;   // #498: she heard you, caught tonight
}
