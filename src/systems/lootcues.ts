import { N } from '../core/state';
import { isAway } from './autopilot';
import { pcSound } from '../ui/pcsound';

// A loot hold reaching you when the game isn't in front (#189, 2b): the PC's own sound (ui/pcsound.ts), not the game's.
// With the game in front the in-game bar and the pillar do the work: a quiet tick, no chime.

/** You are looking at Age of Judgment: its window in front, no switch, no phone or window in your hands, not away. */
export function lootWatching(): boolean {
  const n = N();
  return n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0 && !isAway() && !n.game && !n.pre && !n.lean;
}
export function holdCue(kind: 'start' | 'tick' | 'lost') {
  const see = lootWatching();
  if (kind === 'start') { if (!see) pcSound.want(); }
  else if (kind === 'tick') pcSound.tick(see);
  else if (!see) pcSound.drop();
}
