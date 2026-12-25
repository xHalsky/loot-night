import { S } from '../core/state';
import { awayNow } from './front';
import { demandActive } from './reallife';

// Time stands still in town, for her too (#644; docs/design/night.md, "The night's clock"). It stands only while he looks at the
// town: the party in town, the game in front, nothing of hers or the phone's or the dog's under way. Then the night's clock, her
// routine, her visits, her Mood's drift, her Noise bar's drain, new requests, calls, texts, the dog and Excel's macros all wait,
// and `threat`, the seconds every one of them counts by, with them. In Excel (from anywhere), at the door and in the dungeon it runs.
// Nothing new starts while it stands; whatever has started finishes with time running, so he can't duck into town to dodge her.

export function timeStands(): boolean {
  const n = S.g.night;
  if (!n || n.location !== 'town' || awayNow(n)) return false;   // Excel, the switch to it and back, his hands elsewhere, the lean, her
  if (n.peeking || n.peek > 0) return false;                     // at the door
  if (demandActive() || (n.herReply?.wait ?? 0) > 0) return false;   // she is on her way or in, she asked for something, a call or a text waits, the dog is up, a minigame, a text being sent and her answer to it
  if (n.beat && n.beat.s !== 'done') return false;               // the Eclipse's drop beat
  return n.turn?.stage !== 'ask' && n.turn?.stage !== 'reply';   // the first Monday: "You said one hour."
}
/** Seconds for what is only drawn (a Noise chip, his shout, his blink): the night's seconds plus the ones it stood still, so nothing hangs on screen. */
export const viewSec = () => { const n = S.g.night; return n ? n.threat + (n.stood ?? 0) : 0; };
