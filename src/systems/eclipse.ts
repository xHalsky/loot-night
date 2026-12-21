import { T } from '../config/tuning';
import { S } from '../core/state';
import { rules } from './week';

// The Eclipse (#535 to #538; docs/design/eclipse.md; claude/loot-night-eclipse.md): the server event of week one's Sunday. From ECL_FROM to
// ECL_TO on the night's clock: rare drops x ECL_RARE, her visits cost time and never a catch, her Mood stops one short of the plug
// (never shown); totality at ECL_TOTAL.

/** Is tonight the Eclipse's night? */
export const eclipseNight = (): boolean => !!S.g.night && rules().eclipse;
/** The event is running now. */
export const eclipseNow = (): boolean => { const n = S.g.night; return !!n && rules().eclipse && n.clock >= T.ECL_FROM && n.clock < T.ECL_TO; };
/** From totality to the event's end. */
export const totalityNow = (): boolean => eclipseNow() && S.g.night!.clock >= T.ECL_TOTAL;
/** How much of the moon is eaten, 0 at the start to 1 at totality (and on to the end). */
export const eclipseShare = (): number => { const n = S.g.night; return n ? Math.max(0, Math.min(1, (n.clock - T.ECL_FROM) / (T.ECL_TOTAL - T.ECL_FROM))) : 0; };
