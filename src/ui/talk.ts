// The dialogue's typing blip (0.202.0): one soft "pip" for each letter a character's line types in, the way a 90s dating sim or a
// tactics RPG does. Every scene frame's talking uses it (the opener's girlfriend first): call `talkTick` once a frame with the
// line and how much of it is typed, and it plays the blips for the letters that appeared since the last call.
//   - spaces and punctuation are silent; a line that is finished at a press (the jump) is silent too;
//   - at most one blip a frame and `DIALOG_BLIP_GAP_SEC` apart, so a slow frame never stacks them;
//   - `voice` is a pitch multiplier: her 1; another character can sit higher or lower later.
import { T } from '../config/tuning';
import { play } from './audio';

let key = '', last = 0, lastAt = -1;
const LETTER = /[\p{L}\p{N}]/u;

export function talkTick(line: string, typed: number, voice = 1, nowSec = performance.now() / 1000, vol = 1) {   // vol: his thoughts' blip is softer (T7)
  if (line !== key || typed < last) { key = line; last = 0; }
  const n = Math.min(typed, line.length);
  if (n <= last) return;
  const fresh = line.slice(last, n), jump = fresh.length > T.DIALOG_BLIP_JUMP_CHARS;
  last = n;
  if (jump || !LETTER.test(fresh) || nowSec - lastAt < T.DIALOG_BLIP_GAP_SEC) return;
  lastAt = nowSec;
  play('dlg_blip', { bus: 'loud', rate: voice * (1 + (Math.random() * 2 - 1) * T.DIALOG_BLIP_DETUNE), ...(vol !== 1 ? { vol } : {}) });
}
/** A new scene: the next line starts typing from nothing, even if it is the same words. */
export const talkReset = () => { key = ''; last = 0; };
