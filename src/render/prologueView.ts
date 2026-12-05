// The opener as the renderer's view model (#271): which of her four pictures, the line and how much of it is typed.
import { T } from '../config/tuning';
import { PRO_CAPTION } from '../data/prologue';
import { proLine, proTyped, proLineDone, proChoices, proFade, proT } from '../systems/prologue';

/** v for PK.prologue; hot: the pill under the pointer (-1 none). */
export function prologueView(hot: number) {
  const t = proT(), L = proLine(), blink = t % T.PROLOGUE_BLINK_EVERY > T.PROLOGUE_BLINK_EVERY - T.PROLOGUE_BLINK_SEC;
  const flick = Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1) > 0.55 ? 1 : 0;   // her TV's light, irregular
  return {
    pic: L.pic ?? 'smile', blink, flick, caption: PRO_CAPTION, who: L.who,
    line: L.line, n: proTyped(), done: proLineDone(), choices: proChoices(), hot, t, fade: proFade(),
  };
}
