// The night waits for Let's go and the How-to cards after it (#173; docs/design/night.md). Until then nothing else
// answers (the portal, the town, the desk, the bag, the door): the party would walk into a dungeon that is not running
// yet. A click elsewhere points at Let's go instead, and the button asks for you the longer it waits.
// Visual only: the night's state is untouched, so the sims don't move.
import { T } from '../config/tuning';
import { S } from '../core/state';
import { launchHolds } from '../systems/launch';

/** The night is held: the boys' chat waits for Let's go, or a How-to card is up. */
export const nightHeld = () => S.g.screen === 'night' && !!S.g.night && (!!S.g.voice || !!S.g.howto);

let nudgeAt = -1e9, readyAt = -1;
/** A click the hold refused: Let's go shows itself. */
export function nudgeLetsGo() { nudgeAt = performance.now(); }
/** Seconds since the last refused click. */
export const nudgeAge = () => (performance.now() - nudgeAt) / 1000;
/** How long Let's go has been up and waiting, in seconds (-1: not up). */
export function letsGoWait(): number {
  const up = S.g.screen === 'night' && !!S.g.voice && !launchHolds();
  if (!up) { readyAt = -1; return -1; }
  if (readyAt < 0 || S.g.night?.photo) readyAt = performance.now();   // looking at the boys' screenshot (E6, #547): it waits again after it
  return (performance.now() - readyAt) / 1000;
}
/** A screenshot nobody has opened is in the chat: the ask's dim would put it out of reach, so it comes later (LETSGO_SHOT_SEC). */
const shotWaits = () => !!S.g.voice && !S.g.voice.opened && S.g.voice.chat.some(l => l[2]);
/** The hint: 0 none; 1 the button breathes; 2 it asks (a refused click just now, or it has waited LETSGO_HINT_SEC):
 *  the gold ring and the callout point at it. */
export function letsGoHint(): 0 | 1 | 2 {
  const w = letsGoWait();
  if (w < 0) return 0;
  return nudgeAge() < T.LETSGO_NUDGE_SEC || w > (shotWaits() ? T.LETSGO_SHOT_SEC : T.LETSGO_HINT_SEC) ? 2 : 1;
}
