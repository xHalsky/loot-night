import { T } from '../config/tuning';
import { N } from '../core/state';
import { spottedInHall } from './visits';
import { toastAs } from '../core/fx';
const toast = toastAs('HER');   // feed tag (#49)
import { sfx, setDoorOpen } from '../ui/audio';

// Holding your door (docs/design/her.md). O4 (#460): holding the door is always the lean (systems/lean.ts, from Monday); the quick
// glance is gone as a thing of its own. What stays is the door itself: it opens to a narrow crack, then creeps wider;
// the crack shows the hallway and her tells in the doorways (door.ts). If she is somewhere she can see your door
// (hallway, living room), she may notice and come to check (visits.ts spottedInHall): her visit is all it costs (#593). Wider = easier to notice.

/** Holding the door opens it now: not while she stands in the room. */
export const doorHolds = () => N().visit.stage !== 'in';
export function setPeeking(on: boolean) {
  const n = N();
  if (on && !n.peeking && doorHolds()) { sfx.creak(); }
  n.peeking = on && doorHolds();
}

function seenRate(): number {
  const n = N();
  const v = n.visit.stage;
  if (v !== 'idle' && (n.visit.cause === 'spotted' || n.visit.kind === 'tease')) return 0;   // she has seen you already: once a visit (#593); her tease calls you, she isn't in the hallway
  if (v === 'hall' || v === 'handle') return 50;
  if (v === 'far' || v === 'passing') return T.PEEK_SEEN.hallway;
  if (v === 'in') return 0;
  const a = n.apt;
  if (a.asleep) return 0;
  if (a.moving > 0 || a.room === 'hallway') return T.PEEK_SEEN.hallway;
  if (n.lean) return 0;   // leaning in (#77): where she sits, the red bar decides (systems/lean.ts)
  if (a.room === 'living') return a.activity === 'tv' ? T.PEEK_SEEN.tv : T.PEEK_SEEN.living;
  return 0;
}

export function updatePeek(dt: number) {
  const n = N();
  const narrow = T.PEEK_CRACK_MIN / T.PEEK_CRACK_MAX;
  if (!n.peeking) n.peek = Math.max(0, n.peek - dt / T.PEEK_OPEN_SEC);                      // let go: it closes
  else if (n.peek < narrow) n.peek = Math.min(narrow, n.peek + dt * narrow / T.PEEK_OPEN_SEC);   // quickly to a crack
  else n.peek = Math.min(1, n.peek + dt * (1 - narrow) / T.PEEK_CREEP_SEC);                 // then it creeps wider
  // what you hear of her (#158): through the shut door, low and dull; the first crack opens it up, so a quick peek
  // tells you what she is doing; leaning in and her in the doorway too
  setDoorOpen(n.visit.stage === 'in' || n.lean ? 1 : Math.min(1, n.peek / narrow));
  if (n.peek > 0.1) n.peekSus += seenRate() * dt * n.peek;
  else n.peekSus = Math.max(0, n.peekSus - dt * 0.4);
  if (n.peekSus >= 1) spotted();
}

function spotted() {
  const n = N();
  n.peekSus = 0; n.peeking = false;
  const coming = spottedInHall();
  n.peekCaught = coming;   // the flag is view only (her hallway sprite, 0.241.0)
  toast(`She saw you peeking. "What are you doing?!"${coming ? ' She is coming.' : ''}`, '#ff8a80');
  sfx.sting();
}
