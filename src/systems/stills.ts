// Stills (#256; claude/loot-night-gaoler-gate.md 6.6; data/stills.ts): a hand-drawn picture over the battle area with a
// three-line card, for a promise the game made, a point of no return or a reveal. One component plays them all:
//   - a dithered fade to black, the still fades in, its card rises into the bottom band from STILL.card, and waits (#300,
//     systems/readwait.ts: the blinking ▼; press 1 finishes the rise, press 2 goes on; READ_WAIT_SEC on screen goes on by
//     itself); then a dithered fade out
//   - presses before STILL.skipAt (the card's time) do nothing
//   - it only counts as seen if it was read on screen: while the RPG is away (Excel, mid alt-tab, the monitor off) it is held
//     at its start (once its card waits, it is held there, the wait's clock stopped) and plays on when the RPG is back. Seen
//     is saved (tipsSeen 'still:<id>') when the card is read: 'once' never again.
// The Gaoler's thrown-out still plays inside his scene, on that scene's clock (systems/fallen.ts); it uses the drawing.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { toastAs } from '../core/fx';
import { STILLS } from '../data/stills';
import { GAOLER_DEAD_FEED, GAOLER_LAST_WORDS } from '../data/gaoler';
import { ENEMY_SLOTS, MID_SLOT } from '../core/arena';
import { sfx } from '../ui/audio';
import { newReadWait, readBot, readPress, readTick } from './readwait';

import { tpFinish } from './townportal';
const toast = toastAs('GAME');
const seenKey = (id: string) => 'still:' + id;
function front(): boolean { const n = S.g.night; return !!n && n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0; }

/** Asks for a still to play at the next moment it can (a 'once' still already seen is not asked again). */
export function queueStill(id: string) {
  const n = N(), def = STILLS[id];
  if (!def || (def.plays === 'once' && S.g.tipsSeen.includes(seenKey(id)))) return;
  if (def.botSkips && readBot()) return;   // the sims' baseline has no such still: a bot never plays it
  n.stillQueue = [...(n.stillQueue ?? []).filter(q => q !== id), id];
}
/** Starts the queued still now (the caller says the moment has come: e.g. the floor's map is opening). */
export function startQueuedStill(): boolean {
  const n = N(), id = n.stillQueue?.[0];
  if (!id || n.still) return false;
  n.stillQueue = n.stillQueue!.slice(1);
  tpFinish();   // a still over the town portal's sequence (#309): it snaps to its end first
  n.still = { id, t: 0, skip: null, rd: newReadWait() };
  return true;
}
/** A still is on (or held, waiting for the RPG): what is under it waits too (the floor map's away pick, its clicks). */
export const stillOn = () => !!S.g.night?.still;
/** No tutorial callout shows (or waits on screen) while a still plays. */
export const stillHolds = () => stillOn();

const cardUp = () => T.STILL.card + T.STILL.cardSec;
/** The card is read: the fade out starts now; seen (it is on screen: a press or the on-screen wait). */
function proceedStill(s: NonNullable<typeof S.g.night>['still'] & object, at: number) {
  s.skip = at;
  if (!S.g.tipsSeen.includes(seenKey(s.id))) S.g.tipsSeen.push(seenKey(s.id));
}
/** A click, Space or Enter on a still (#300): nothing before its card; while the card rises, it finishes rising; once the ▼
 *  shows, it goes on. True if it did something. */
export function skipStill(): boolean {
  const s = S.g.night?.still;
  if (!s || s.skip != null || s.t < T.STILL.skipAt) return false;
  s.rd ??= newReadWait();
  const r = readPress(s.rd, s.t, T.STILL.card, cardUp());
  if (r === 'complete') { s.t = cardUp(); return true; }
  if (r === 'proceed') { proceedStill(s, s.t); return true; }
  return false;
}
/** A still's card is waiting for a press (the ▼ may show): what the pointer and the layer stack read. */
export const stillWaits = () => { const s = S.g.night?.still; return !!s && s.skip == null && s.t >= cardUp(); };

export function updateStills(dt: number) {
  const n = S.g.night; if (!n) return;
  if (n.bossSay) { n.bossSay.t += dt; if (n.bossSay.t > T.BOSS_SAY_SEC) n.bossSay = null; }
  const s = n.still; if (!s) return;
  const bot = readBot(), waiting = s.skip == null && s.t >= cardUp();
  if (!front() && s.skip == null) {
    if (bot || !waiting) { s.t = 0; return; }   // away: held at its start; it plays from the top when the RPG is back (a bot: as it always was)
    readTick(s.rd ??= newReadWait(), s.t, cardUp(), dt, false); return;   // away with the card up: held there, its wait stopped
  }
  const was = s.t;
  s.t += dt;
  if (was < T.STILL.black && s.t >= T.STILL.black) stillSound(STILLS[s.id]?.sound);
  if (s.skip == null) {
    if (bot) { if (s.t >= T.STILL.out) s.skip = T.STILL.out; }   // a bot reads it where the old timer ended (the sims don't move)
    else if (s.t >= cardUp() && readTick(s.rd ??= newReadWait(), s.t, cardUp(), dt, true)) proceedStill(s, s.t);   // nobody pressed: on by itself
  }
  const end = s.skip != null ? s.skip + T.STILL.outSec : Infinity;
  if (s.t >= end) {
    if (!S.g.tipsSeen.includes(seenKey(s.id))) S.g.tipsSeen.push(seenKey(s.id));   // read on screen: seen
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

/** W7, the Judgment (#313; claude/loot-night-judgment-still-issue.md): the first time a save's party goes down to floor 6 or deeper, in the
 *  dark beat between the path pick and the floor fading in (the caller holds the descent), or at the start of a run that begins there
 *  (the caller holds the party at the door). Once per save. True while it holds: the still plays, or waits for the RPG to be back. */
export function fallAtStair(): boolean {
  const n = N();
  if (n.still) return n.still.id === 'the_fall';
  const def = STILLS.the_fall;
  if (S.g.tipsSeen.includes(seenKey('the_fall')) || (def.botSkips && readBot())) return false;
  tpFinish();
  n.still = { id: 'the_fall', t: 0, skip: null, rd: newReadWait() };
  return true;
}
/** The Bellringer's first kill (#313) and the Inquisitor's (#314): the still waits for the floor's end (after the loot, before the map). */
export const bossFirstKill = (id: 'bellringer_dead' | 'inquisitor_dead') => queueStill(id);
