// One source of words (#430, docs/design/status-row.md §4): what Tired, Zone and the Witching Hour do, for the status row's
// tooltips (rpgView buffList) and the YOU card's (deskView deskTip). Every number from tuning.ts; every line checked against
// the rule it describes (tired.ts, battle.ts hitEnemy, meters.ts, interrupts.ts, apartment.ts, loot.ts).
import { inRush } from '../systems/fuel';
import { T } from '../config/tuning';
import { N } from '../core/state';
import { fmtClock } from '../core/fx';

const pc = (v: number) => `${Math.round(Math.abs(v) * 100)}%`;

/** What each Tired step does, from the lowest (tired.ts: yawns, microsleeps; battle.ts: the drowsy miss; meters.ts: Flow;
 *  interrupts.ts: a call's time to answer; apartment.ts: her door rolls). */
function tiredSteps(): [number, string, string][] {   // [from, what it does now, what it will do]
  const n = N(), wake = n.wired ? ' Not tonight: you are wired.' : inRush() ? ' Not while the Goblin Fuel lasts.' : '';
  return [
    [T.TIRED_YAWN, 'You yawn now and then.', 'you start to yawn.'],
    [T.TIRED_MICROSLEEP, `Your eyes start to close: click or press any key to snap awake.${wake}`, 'your eyes start to close.'],
    [T.TIRED_SLUGGISH, `Your party's hits miss 1 in ${Math.round(1 / T.ECHO_DROWSY_MISS)}. Flow builds ${pc(1 - T.SLUGGISH_FLOW_MULT)} slower. Calls give you ${pc(1 - T.SLUGGISH_TIMER_MULT)} less time to answer.`,
      `your party misses more, Flow builds slower and calls give you less time.`],
    [T.TIRED_WRECKED, 'Your eyes close more often.', 'your eyes close more often.'],   // F3 (#485): Tiredness never brings her to the door
  ];
}

/** Tired: its value, what applies now, the next step, how to bring it down, how long. */
export function tiredLines(): [string, ...string[]] {
  const n = N(), v = Math.round(n.tired), steps = tiredSteps();
  const now = steps.filter(([at]) => v >= at).map(([, line]) => line);
  const next = steps.find(([at]) => v < at);
  return [`Tired ${v}`,
    ...(now.length ? now : ['It rises as the night goes on.']),
    ...(next ? [`At ${next[0]}: ${next[2]}`] : []),
    'A Goblin Fuel sets it to 0. The crash brings some back.',
    'Until you sleep.'];
}

/** Zone (meters.ts: fills while the headset is on, empties when it comes off; full: Flow x ZONE_FLOW_MULT, loot luck +ZONE_LUCK). */
export function zoneLines(): [string, ...string[]] {
  const n = N(), full = n.zone >= 1, left = Math.ceil((1 - n.zone) * T.ZONE_FILL_SEC);
  const what = `Flow builds ${pc(T.ZONE_FLOW_MULT - 1)} faster and your drops get better.`;
  if (!n.headset) return ['Zone', `Put the headset on (H) and it fills in ${T.ZONE_FILL_SEC} s. Then: ${what}`, 'With the headset on you can barely hear her. Taking it off empties the Zone.'];
  if (full) return ['Zone, full', what, 'The catch: you can barely hear her. Take the headset off (H) and it empties.', 'Until you take the headset off.'];
  return ['Zone, filling', `Fills while you wear the headset. Full in ${left} s.`, `When full: ${what}`, 'The catch: you can barely hear her.', 'Until you take the headset off.'];
}

/** The Witching Hour (affixes.ts isWitching, loot.ts): from WITCHING_FROM until dawn, better drops. */
export function witchingLines(): [string, ...string[]] {
  return ['Witching Hour', `From ${fmtClock(T.WITCHING_FROM)} until dawn, ${pc(T.WITCHING_UPGRADE)} of drops come one rarity better.`, 'The price: you are up late, so you start tomorrow more tired.'];
}
