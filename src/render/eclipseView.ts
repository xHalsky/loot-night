import { N } from '../core/state';
import { T } from '../config/tuning';
import { fmtClock } from '../core/fx';
import { eclipseNow, eclipseShare, totalityNow } from '../systems/eclipse';

// The Eclipse for the renderer (E2, #535): the band above the battle. Null when the event isn't running.
export function eclipseView() {
  if (!eclipseNow()) return null;
  const total = totalityNow(), rare = `x${T.ECL_RARE}`;
  return {
    share: eclipseShare(), total, clock: fmtClock(N().clock),
    name: total ? 'TOTALITY' : 'THE ECLIPSE',
    line: total ? `Rare drops ${rare} until ${fmtClock(T.ECL_TO)}` : `Rare drops ${rare} until ${fmtClock(T.ECL_TO)}`,
    at: `totality ${fmtClock(T.ECL_TOTAL)}`,
    tip: `The Eclipse\nA server event, tonight only. Rare drops come ${T.ECL_RARE} times as often until ${fmtClock(T.ECL_TO)}. Something comes down at totality, ${fmtClock(T.ECL_TOTAL)}.`,
  };
}
