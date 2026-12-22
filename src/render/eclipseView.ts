import { S, N, type HeroId } from '../core/state';
import { FLOOR_Y } from '../core/arena';
import { ASCENDANTS, ASC_ORDER } from '../data/ascendant';
import { HERO_NAME } from '../data/heroes';
import { RARITY_MULT } from '../data/items';
import { eclipsedDue, relicWaits } from '../systems/reliquary';
import { T } from '../config/tuning';
import { rules } from '../systems/week';
import { fmtClock } from '../core/fx';
import { ascendantItem } from '../systems/loot';
import { itemBody } from './itemCard';
import { eclipseNow, eclipseShare, totalityNow } from '../systems/eclipse';

// The Eclipse for the renderer (E2, #535): the band above the battle. Null when the event isn't running.
export function eclipseView() {
  if (!eclipseNow()) return null;
  const n = N(), total = totalityNow(), rare = `x${T.ECL_RARE}`, held = !!n.relic, him = !held && (!!n.ecl?.fight || eclipsedDue());   // the Reliquary is here; he is on this floor or coming
  return {
    share: eclipseShare(), total, clock: fmtClock(N().clock),
    name: total ? 'TOTALITY' : 'THE ECLIPSE',
    line: held ? 'Bank it. A wipe takes it.' : him ? 'The Eclipsed walks on your floor.' : `Rare drops ${rare} until ${fmtClock(T.ECL_TO)}`,
    at: `totality ${fmtClock(T.ECL_TOTAL)}`,
    tip: `The Eclipse\nA server event, tonight only. Rare drops come ${T.ECL_RARE} times as often until ${fmtClock(T.ECL_TO)}. Something comes down at totality, ${fmtClock(T.ECL_TOTAL)}.`,
  };
}

/** How much of the town's moon is eaten tonight (E6, #547): week one, Monday to Saturday; null the moon as ever (Sunday's is the eclipse's own). */
export function townMoon(): number | null { const r = rules(); return r.week === 1 && r.day % 7 < 6 ? T.ECL_MOON[r.day % 7] : null; }
/** The login's news (E5, #538; its stages E6, #547): the nights to week one's Sunday (0: tonight, the sky itself), null outside week one.
 *  Monday no plate; Tuesday a moon and a number; Wednesday and Thursday the name too; Friday and Saturday all of it. */
export function launchEvent(): { left: number; stage: 'none' | 'count' | 'name' | 'full'; moon: number; when: string; tonight: string; lines: string[]; tip: string } | null {
  const r = rules(); if (r.week !== 1) return null;
  const left = 6 - r.day % 7, hours = `${fmtClock(T.ECL_FROM)} to ${fmtClock(T.ECL_TO)}`;
  return { left, stage: left === 6 || !left ? 'none' : left === 5 ? 'count' : left > 2 ? 'name' : 'full', moon: townMoon() ?? 1, when: `Sunday, ${hours}`, tonight: `TONIGHT ${hours.toUpperCase()}`, lines: ['One Ascendant weapon.', left === 1 ? '1 night' : `${left} nights`], tip: 'Tip: the Ascendant drops once. Bank it before a wipe takes it.' };
}
/** The Reliquary on the dungeon's floor (E3, #536). */
export function relicView() {
  const r = N().relic; if (r?.on !== 'floor') return null;
  const due = N().beat?.s === 'due';   // a breath before the rings
  return { x: r.x, y: FLOOR_Y, age: r.t, ring: due ? null : { hold: Math.min(1, (r.hold ?? 0) / T.BEAT_HOLD_SEC), held: !!r.held, ask: true },
    tip: 'The Ascendant Reliquary\nOne Ascendant weapon is sealed in it. Hold Space to take it, then bank it: it opens in town.' };
}
/** THE RELIQUARY OPENS: the four weapons, over the town (n.relicOpen) or the morning. */
export function reliquaryView(morning = false) {
  if (!relicWaits() || !(morning || N().relicOpen)) return null;
  return {
    ...RELIC_WORDS, close: !morning,
    cols: ASC_ORDER.filter(id => S.g.heroes.some(h => h.id === id)).map(id => relicCol(id, S.g.relic!.fl, relicHot === id)),
  };
}
const RELIC_WORDS = { title: 'THE RELIQUARY OPENS', sub: 'Choose one. The other three go dark.', take: 'Take it' };
const relicCol = (id: HeroId, fl: number, hot: boolean) => ({ id, who: HERO_NAME[id], cls: id === 'healer' ? 'priest' : id, name: ASCENDANTS[id].name, rule: ASCENDANTS[id].skill.replace(/ for \d+ s\.$/, '.'), ult: `${ASCENDANTS[id].ult} at every fight's start.`, icon: ASCENDANTS[id].icon,
      pow: Math.round(T.POWER_PER_ILVL * fl * RARITY_MULT.ascendant), hot });
/** What the boys' screenshots show that the game's rules hold (E6, #547): Halo-Breaker's own tooltip, the Reliquary's window with nothing pointed at. */
export const shotData = () => ({
  sword: itemBody(ascendantItem('knight', T.ECL_SHOT_FLOOR, 'shot'), ASCENDANTS.knight.name), pow: relicCol('knight', T.ECL_SHOT_FLOOR, false).pow, moon: T.ECL_MOON[4],
  four: { ...RELIC_WORDS, close: false, cols: ASC_ORDER.map(id => relicCol(id, T.ECL_SHOT_FLOOR, false)) },
});
let relicHot: HeroId | null = null;
export const setRelicHot = (id: HeroId | null) => { relicHot = id; };
