// A read panel in Age of Judgment (#300, claude/loot-night-read-panels.md): a story or lore card (a still's, the Gaoler's
// Thrown out) waits for the player once it has risen, shown by a blinking gold ▼ in its lower right, as old console RPGs did.
//   - Press 1 finishes, press 2 goes on (the opener's rule): a press while the card rises completes it; once the ▼ shows
//     (READ_ARROW_DELAY_SEC after the card is up), the next press proceeds. READ_GUARD_SEC between presses.
//   - Nobody presses: READ_WAIT_SEC after the ▼, counted only while the RPG is on screen, it proceeds as if clicked.
//   - The save's first waiting card: a dim "click" left of the ▼ after READ_HINT_SEC with no press. Once per save.
//   - Bots (the sims) proceed at the moment the old timer ended, so the seeded sims don't move (setReadBot).
// The scenes keep their own clocks; this is only the card's wait. Seen = proceeded on screen (the scene saves it).
import { T } from '../config/tuning';
import { S } from '../core/state';

export interface ReadWait { w: number; press: number; hintable: boolean; hint: boolean }   // w: seconds on screen since the ▼; press: the scene time of the last press
export const newReadWait = (): ReadWait => ({ w: 0, press: -9, hintable: false, hint: false });
const HINT = 'read:hint';   // tipsSeen: the save's first waiting card came up (the hint is spent on it)

// Headless (the sims, the balance scripts, every rule test under Node) plays the bot's way unless a test turns it off: the
// card proceeds where its old timer ended, so nothing that ran before moves. The game in the browser never does.
let BOT = typeof window === 'undefined';
/** The sims and rule tests that play the old way: a waiting card proceeds where its old timer ended. */
export function setReadBot(on: boolean) { BOT = on; }
export const readBot = () => BOT;

/** The ▼'s scene time: the card fully up, plus the delay. */
export const readArrowAt = (cardUp: number) => cardUp + T.READ_ARROW_DELAY_SEC;

/** One step while the card waits (not proceeded, the scene at t). onScreen: the RPG is in front. True: time's up, go on. */
export function readTick(r: ReadWait, t: number, cardUp: number, dt: number, onScreen: boolean): boolean {
  if (t < readArrowAt(cardUp)) return false;
  if (!r.hintable && r.w === 0 && !S.g.tipsSeen.includes(HINT)) { S.g.tipsSeen.push(HINT); r.hintable = true; }   // the save's first ▼
  if (!onScreen) return false;
  r.w += dt;
  if (r.hintable && !r.hint && r.w >= T.READ_HINT_SEC) r.hint = true;
  return r.w >= T.READ_WAIT_SEC;
}

/** A press (click, Space, Enter) on a card that rises from cardAt to cardUp, the scene at t. 'complete': jump the scene to
 *  cardUp; 'proceed': go on; 'none': too early, or within the guard. 'before': the card hasn't started (the scene's own rule). */
export function readPress(r: ReadWait, t: number, cardAt: number, cardUp: number): 'before' | 'complete' | 'proceed' | 'none' {
  if (t < cardAt) return 'before';
  if (t - r.press < T.READ_GUARD_SEC) return 'none';
  if (t < cardUp) { r.press = cardUp; return 'complete'; }
  if (t < readArrowAt(cardUp)) return 'none';
  r.press = t; return 'proceed';
}

/** What the card draws now: the ▼ (blinking), the hint. */
export function readView(r: ReadWait | undefined, t: number, cardUp: number, done: boolean): { arrow: boolean; hint: boolean } | null {
  if (done) return null;   // no wait yet (a dev hook's still before its first step): the ▼ all the same, no hint
  const a = t - readArrowAt(cardUp); if (a < 0) return null;
  return { arrow: Math.floor(a / T.READ_BLINK_SEC) % 2 === 0, hint: !!r?.hint };
}
