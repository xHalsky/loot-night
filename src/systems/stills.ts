// Stills (#256; claude/loot-night-gaoler-gate.md 6.6; data/stills.ts): a hand-drawn picture over the battle area with a
// three-line card, for a promise the game made, a point of no return or a reveal. One component plays them all:
//   - a dithered fade to black, the still fades in, its card rises into the bottom band from STILL.card, a dithered fade out
//   - skippable (a click or Space) from STILL.skipAt
//   - it only counts as seen if it played on screen: while the RPG is away (Excel, mid alt-tab, the monitor off) it is held
//     at its start and plays from the top when the RPG is back. Seen is saved (tipsSeen 'still:<id>'): 'once' never again.
// The Gaoler's thrown-out still plays inside his scene, on that scene's clock (systems/fallen.ts); it uses the drawing.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { toastAs } from '../core/fx';
import { STILLS } from '../data/stills';
import { GAOLER_DEAD_FEED, GAOLER_LAST_WORDS } from '../data/gaoler';
import { ENEMY_SLOTS, MID_SLOT } from '../core/arena';
import { sfx } from '../ui/audio';

const toast = toastAs('GAME');
const seenKey = (id: string) => 'still:' + id;
function front(): boolean { const n = S.g.night; return !!n && n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0; }

/** Asks for a still to play at the next moment it can (a 'once' still already seen is not asked again). */
export function queueStill(id: string) {
  const n = N(), def = STILLS[id];
  if (!def || (def.plays === 'once' && S.g.tipsSeen.includes(seenKey(id)))) return;
  n.stillQueue = [...(n.stillQueue ?? []).filter(q => q !== id), id];
}
/** Starts the queued still now (the caller says the moment has come: e.g. the floor's map is opening). */
export function startQueuedStill(): boolean {
  const n = N(), id = n.stillQueue?.[0];
  if (!id || n.still) return false;
  n.stillQueue = n.stillQueue!.slice(1);
  n.still = { id, t: 0, skip: null };
  return true;
}
/** A still is on (or held, waiting for the RPG): what is under it waits too (the floor map's away pick, its clicks). */
export const stillOn = () => !!S.g.night?.still;
/** No tutorial callout shows (or waits on screen) while a still plays, or while the cathedral's doors open onto the_fall. */
export const stillHolds = () => stillOn() || (S.g.night?.gate != null && fallDue());
/** the_fall (the stills handoff 3): due on a save that hasn't seen it, at a run that starts at floor 1. */
export const fallDue = () => !S.g.tipsSeen.includes(seenKey('the_fall')) && (S.g.startFloor ?? 1) === 1;
/** The cathedral's doors have opened and the town is dark (gate.ts): play the_fall if it is due. True while it holds the run. */
export function fallAtDoors(): boolean {
  if (!fallDue()) return false;
  const n = N(); if (!n.still) n.still = { id: 'the_fall', t: 0, skip: null };
  return true;
}

export function skipStill(): boolean {
  const s = S.g.night?.still;
  if (!s || s.skip != null || s.t < T.STILL.skipAt) return false;
  s.skip = s.t;
  return true;
}

export function updateStills(dt: number) {
  const n = S.g.night; if (!n) return;
  if (n.bossSay) { n.bossSay.t += dt; if (n.bossSay.t > T.BOSS_SAY_SEC) n.bossSay = null; }
  const s = n.still; if (!s) return;
  if (!front() && s.skip == null) { s.t = 0; return; }   // away: held at its start; it plays from the top when the RPG is back
  const was = s.t;
  s.t += dt;
  if (was < T.STILL.black && s.t >= T.STILL.black) stillSound(STILLS[s.id]?.sound);
  const end = s.skip != null ? s.skip + T.STILL.skipSec : T.STILL.end;
  if (s.t >= end) {
    if (!S.g.tipsSeen.includes(seenKey(s.id))) S.g.tipsSeen.push(seenKey(s.id));   // played on screen: seen (a skip counts: it was shown)
    if (STILLS[s.id]?.sound === 'rain') sfx.fallenRain(false);
    n.still = null;
  }
}

function stillSound(cue: string | undefined) {
  if (cue === 'rain') sfx.fallenRain(true);
  else if (cue === 'gaoler_keys') sfx.gaolerKeys(true);
  else if (cue === 'thunder_far') sfx.stillThunder();
}

/** The Gaoler dies for the first time (#256, 6.5): his last words, his mercy ends (saved with the town), the feed line once per
 *  save, and the first-kill still waits for the floor's end (after his loot, before the map). */
export function gaolerFirstKill() {
  const n = N();
  S.g.gaolerDown = true;
  const boss = n.enemies.find(e => e.defId === 'bailiff');
  n.bossSay = { text: GAOLER_LAST_WORDS, x: ENEMY_SLOTS[boss?.slot ?? MID_SLOT]?.x ?? ENEMY_SLOTS[MID_SLOT].x, t: 0 };
  if (!S.g.tipsSeen.includes('gaoler:dead')) { S.g.tipsSeen.push('gaoler:dead'); toast(GAOLER_DEAD_FEED, '#ff8a80'); }
  queueStill('gaoler_dead');
}
