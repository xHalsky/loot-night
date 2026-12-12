// Goblin Fuel's music (#409; claude/loot-night-fuel-music.md, Paweł 2026-12-12): Arena's loop from the break opening, a tier's 8-bit
// stinger when its Trick pour bonus is banked (ui/monsterScene.ts), the jingle when the thrown can comes to rest (the try-out's end
// card; in a night the window closes then and the jingle plays over the desk). The loop stops at the jingle's silent beat. Closing the
// break any other way (its box, Esc, her pulling you away), AGAIN and BACK cut it all. While it plays the RPG's and Excel's music hold
// silent (ui/music.ts). The tray speaker's music setting silences it. The sound side is ui/audio.ts (fuelMusic*).
import { S } from '../core/state';
import { musicOn } from './prefs';
import { fuelTryOn } from './fuelTry';
import { fuelMusicStart, fuelMusicJingle, fuelMusicCut, fuelMusicTick, fuelMusicNow } from './audio';

let was = false, ended = false;
/** The break is up: a can's break in a night, or the try-out's. */
const breakOpen = () => { const g = S.g, n = g.night; return !!n && n.game?.kind === 'monster' && (g.screen === 'night' || fuelTryOn()); };
/** Every frame. */
export function updateFuelMusic() {
  const open = breakOpen(), on = musicOn();
  if (open && !was) ended = false;
  if (open && on && !ended && !fuelMusicNow().on) fuelMusicStart();   // opened, or the speaker turned back on mid-break
  if (!open && was && !ended) fuelMusicCut();   // closed before the result
  was = open;
  fuelMusicTick(!!S.g.paused, on);
}
/** The thrown can came to rest: the result. */
export function fuelMusicResult() { ended = true; fuelMusicJingle(); }
/** AGAIN or BACK on the try-out's card (and Esc there, which is BACK). */
export function fuelMusicStop() { ended = true; fuelMusicCut(); }
