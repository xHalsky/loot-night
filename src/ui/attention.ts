// The game asks for you (#165; docs/design/screen.md, Monitor chrome). When Age of Judgment makes a choice for you
// while its window is not in front (the path it took, a curio done the loud way or walked past, a boss pulled), its
// taskbar button blinks a few times, as a Windows app does when it needs you: you know something happened, not what.
// Visual only: nothing here touches the night's state, so the sims don't move.
import { T } from '../config/tuning';
import { S } from '../core/state';

let since = -1e9;
const now = () => performance.now() / 1000;
/** Its window is in front (the RPG on the monitor, no switch under way). */
const front = () => { const n = S.g.night; return !n || (n.monitor === 'rpg' && !n.switching); };

/** The game chose for you: blink, if you are not looking at it. */
export function askAttention() { if (!front()) since = now(); }

/** A hero died (#235): one blink, whatever is in front (Excel too, the game itself too). */
let onceAt = -1e9;
export function blinkOnce() { onceAt = now(); }

/** Whether the button is lit this frame (it stops the moment the game is in front again; a death's one blink doesn't). */
export function blinkLit(): boolean {
  const o = now() - onceAt;
  if (o >= 0 && o < T.TASK_BLINK_ON_SEC) return true;
  const k = now() - since;
  if (front() || k < 0 || k >= (2 * T.TASK_BLINK_FLASHES - 1) * T.TASK_BLINK_ON_SEC) return false;
  return Math.floor(k / T.TASK_BLINK_ON_SEC) % 2 === 0;
}
/** For tests: seconds since the last blink began. */
export const blinkAge = () => now() - since;
/** For tests: seconds since a death's one blink (#235). */
export const blinkOnceAge = () => now() - onceAt;
