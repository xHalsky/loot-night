// The RPG's music in play (#159; docs/design/screen.md, Audio): Ravenhold in town, the Crypt in the dungeon, Judgment
// while a boss (or the Abbot) stands, from the moment its pack waits in the corridor; on a boss floor the Vault (#246) plays
// before him, three stems that come in as the fights are cleared, then a drop, then Judgment. Ravenhold starts as the town comes
// in at the launch's end, under the chat and the How-to cards (#166). Nothing during the launch (it has its own theme)
// or off the night. Paused, it holds its place silently. The tracks: tools/sfx/aoj_music.py.
// Excel in front (#164): Age of Judgment's sound is shut (it plays on silently) and Excel's mall wave (#168) plays
// quietly, picking up where it was left (tools/sfx/excel_music.py).
// The speaker in the PC's tray (#167) turns both off: the tracks hold their place silently, the effects play on.
import { S } from '../core/state';
import { music, deskMusic, setAojSound, setPcSound } from './audio';
import { plugDark } from '../render/caughtView';
import { launchHolds } from '../systems/launch';
import { musicOn } from './prefs';
import { T } from '../config/tuning';
import { tpTimes } from '../systems/townportal';
import { vaultWant } from '../systems/vaultmusic';
import { updateVault, vaultAdjust } from './vault';
import { beatMusic } from './beatMusic';
import { beatBusy, beatPicture } from '../systems/beat';
import { teaseOn } from '../systems/desktease';
import { withHer } from '../systems/towel';
import { bedOn } from '../systems/bedLadder';
import { eyesBusy } from '../systems/eyes';
import { fuelMusicHolds } from './audio';

/** The track that fits the night right now (null: none). */
export function musicFor(): string | null {
  const g = S.g, n = g.night;
  if (g.screen !== 'night' || !n || launchHolds()) return null;
  const f = n.fallen;   // the party has fallen (#234): the music fades out, Ravenhold comes back with the town
  if (f && (f.skip != null ? f.t < f.skip + T.FALLEN.skipSec / 2 : f.t < T.FALLEN.town)) return null;
  if (n.tp && (n.location === 'dungeon' || n.tp.t < tpTimes().fadeIn0)) return null;   // the town portal (#309): the Crypt fades out under the teleport, Ravenhold comes in with the town
  if (n.location === 'town') return 'mus_town';
  if (n.location !== 'dungeon') return null;
  if (n.enemies.some(e => e.hp > 0 && (e.boss || e.defId === 'troll'))) return 'mus_boss';
  return vaultWant().kind === 'on' ? 'aoj_vault' : 'mus_dungeon';   // the boss floor's Vault (#246): the map before it, the stairs, the floor up to the boss's pack
}

let muted = false;
/** For the tests: the music held silent (to measure the effects alone). */
export const muteMusic = (on: boolean) => { muted = on; };

/** Excel's track when Excel is all the way in front (null: none). */
export function deskMusicFor(): string | null {
  const g = S.g, n = g.night;
  if (g.screen !== 'night' || !n || launchHolds()) return null;
  return n.monitor === 'excel' && !n.switching && !plugDark() && !(n.monitorOff > 0 && !n.unplugged) ? 'mus_excel' : null;
}
/** Age of Judgment's window is not in front: Excel is, or the switch to it has begun (until the switch back ends). */
export function aojHidden(): boolean {
  const g = S.g, n = g.night;
  return g.screen === 'night' && !!n && (n.monitor === 'excel' || n.switching?.to === 'excel' || (n.monitorOff > 0 && !n.unplugged) || plugDark());   // the monitor off (her 3rd catch) or the PC (the plug): its sound with it
}

/** He is out of the room (#648, Paweł): his hands on her feet, her wine, the towel, the waiting scenes, bringing her something, the cuddle on the couch (#650). Charging the phone is in the room. Back in it with the desk's picture. */
export const outOfRoom = () => S.g.screen === 'night' && !!S.g.night && (withHer() || !!S.g.night.pre?.withHer || S.g.night.game?.kind === 'cuddle');

/** Every frame. */
export function updateMusic() {
  const g = S.g;
  const on = musicOn();
  const fight = g.night?.location === 'dungeon' && g.night.phase === 'battle' ? T.MUSIC_FIGHT_LEVEL : 1;   // #192: the blows read over it
  const beat = g.screen === 'night' && !!g.night && beatBusy() && g.night.beat!.s !== 'due';   // the Eclipse's drop beat (E4, #537): its own two stems, the RPG's music silent under them
  beatMusic(beat ? (beatPicture() ? 'both' : eyesBusy() || g.night!.visit.beat === 'warm' ? 'her' : 'game') : null, g.paused || !on ? 0 : 1);
  const level = g.paused || muted || !on || beat || fuelMusicHolds() ? 0 : fight;   // #409: silent (holding its place) under Goblin Fuel's music
  // the Vault (#246): its own player, three stems on one clock; the Crypt fades out under it, and Judgment follows the drop
  const w = vaultAdjust(vaultWant()), judgment = updateVault(w, level);
  let cue = musicFor();
  if (cue === 'aoj_vault' && w.kind !== 'on') cue = 'mus_dungeon';   // not playing yet (a single file waits for the stairs; the stems are still decoding)
  if (cue === 'aoj_vault') music(null, level, { fadeOut: T.VAULT_IN_SEC });
  else if (cue === 'mus_boss' && judgment >= 0) music(cue, level, { when: judgment, fadeIn: T.VAULT_JUDGMENT_FADE_SEC });   // 1.5 s after the drop
  else if (cue === null && g.night?.tp) music(null, level, { fadeOut: T.TP_MUSIC_OUT_SEC });   // out by about a second (#309)
  else music(cue, level);
  deskMusic(deskMusicFor(), g.paused || !on || fuelMusicHolds() ? 0 : 1);
  setPcSound(!outOfRoom());
  setAojSound(aojHidden() || bedOn() ? 0 : teaseOn() ? T.TEASE_AOJ_VOL : 1);   // under a desk tease the raid is lower (#602)
}
