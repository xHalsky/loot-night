// The RPG's music in play (#159; docs/design/screen.md, Audio): Ravenhold in town, the Crypt in the dungeon, Judgment
// while a boss (or the Abbot) stands, from the moment its pack waits in the corridor. Ravenhold starts as the town comes
// in at the launch's end, under the chat and the How-to cards (#166). Nothing during the launch (it has its own theme)
// or off the night. Paused, it holds its place silently. The tracks: tools/sfx/aoj_music.py.
// Excel in front (#164): Age of Judgment's sound is shut (it plays on silently) and Excel's mall wave (#168) plays
// quietly, picking up where it was left (tools/sfx/excel_music.py).
// The speaker in the PC's tray (#167) turns both off: the tracks hold their place silently, the effects play on.
import { S } from '../core/state';
import { music, deskMusic, setAojSound } from './audio';
import { launchHolds } from '../systems/launch';
import { musicOn } from './prefs';
import { T } from '../config/tuning';

/** The track that fits the night right now (null: none). */
export function musicFor(): string | null {
  const g = S.g, n = g.night;
  if (g.screen !== 'night' || !n || launchHolds()) return null;
  const f = n.fallen;   // the party has fallen (#234): the music fades out, Ravenhold comes back with the town
  if (f && (f.skip != null ? f.t < f.skip + T.FALLEN.skipSec / 2 : f.t < T.FALLEN.town)) return null;
  if (n.location === 'town') return 'mus_town';
  if (n.location !== 'dungeon') return null;
  return n.enemies.some(e => e.hp > 0 && (e.boss || e.defId === 'troll')) ? 'mus_boss' : 'mus_dungeon';
}

let muted = false;
/** For the tests: the music held silent (to measure the effects alone). */
export const muteMusic = (on: boolean) => { muted = on; };

/** Excel's track when Excel is all the way in front (null: none). */
export function deskMusicFor(): string | null {
  const g = S.g, n = g.night;
  if (g.screen !== 'night' || !n || launchHolds()) return null;
  return n.monitor === 'excel' && !n.switching ? 'mus_excel' : null;
}
/** Age of Judgment's window is not in front: Excel is, or the switch to it has begun (until the switch back ends). */
export function aojHidden(): boolean {
  const g = S.g, n = g.night;
  return g.screen === 'night' && !!n && (n.monitor === 'excel' || n.switching?.to === 'excel');
}

/** Every frame. */
export function updateMusic() {
  const g = S.g;
  const on = musicOn();
  const fight = g.night?.location === 'dungeon' && g.night.phase === 'battle' ? T.MUSIC_FIGHT_LEVEL : 1;   // #192: the blows read over it
  music(musicFor(), g.paused || muted || !on ? 0 : fight);
  deskMusic(deskMusicFor(), g.paused || !on ? 0 : 1);
  setAojSound(aojHidden() ? 0 : 1);
}
