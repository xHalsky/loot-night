// A wait is shown (A2, 0.248.0; claude/loot-night-ui-fixes-1210.md §1, Issue #349). When the game waits on the player, the
// thing that waits says so at once: its frame blinks gold twice (gold = what you can tap now; her pills keep their pink, only
// her window's frame blinks), with one short existing cue (her soft dialogue blip for her windows, the RPG's select tick for
// its own). View only, real time: nothing here touches a rule, so the seeded sims never see it.
//
// The views call waitCue(key) every frame the waiting thing is on screen; a key not seen for WAIT_FORGET_SEC is a new wait
// the next time (her next question, the map after you were away from the game, a new rare on the floor).
import { T } from '../config/tuning';
import { turnStage } from '../systems/turn';

export type WaitKind = 'her' | 'aoj';
const seen = new Map<string, { at: number; last: number }>();
let sound: (kind: WaitKind) => void = () => {};
/** main.ts: the cue's sound (the systems and views stay free of audio). */
export const setWaitSound = (f: (kind: WaitKind) => void) => { sound = f; };
/** The tests: each wait as it started (its key, kind, real second). */
export const waitLog: { key: string; kind: WaitKind; at: number }[] = [];

/** The waiting thing named `key` is on screen this frame. Returns whether its frame is lit now: on, off, on, off, then off. */
export function waitCue(key: string, kind: WaitKind, now = performance.now() / 1000, silent = false): boolean {   // silent: the blink without its cue (her questions: the murmur was theirs, 0.264.0)
  let w = seen.get(key);
  if (!w || now - w.last > T.WAIT_FORGET_SEC) {
    w = { at: now, last: now }; seen.set(key, w); if (!silent) sound(kind);
    waitLog.push({ key, kind, at: now }); if (waitLog.length > 40) waitLog.shift();
    if (seen.size > 64) for (const [k, v] of seen) if (now - v.last > T.WAIT_FORGET_SEC) seen.delete(k);
  }
  if (now - w.last > T.WAIT_BLINK_SEC) w.at += now - w.last - 1 / 60;   // a stalled frame (the map's first draw takes a while) doesn't eat a blink: its clock waits for the frames
  w.last = now;
  const k = Math.floor((now - w.at) / T.WAIT_BLINK_SEC);
  return k < 2 * T.WAIT_BLINKS && k % 2 === 0;
}

/** A frozen layer reads as paused, not lagging: a 50% void checker over it while the wait lasts. In week one only her question
 *  on the first Monday freezes a layer you can see (the whole game crawls at TURN_CRAWL while it waits; the RPG is what you
 *  watch). Rows 6 to 8 of #349 stop the walk, but that layer still moves and holds the waiting thing. */
export const rpgFrozen = () => turnStage() === 'ask';
