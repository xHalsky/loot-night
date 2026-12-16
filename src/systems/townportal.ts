// The town portal's teleport home (#309; docs/design/town-portal.md). Rules and the clock only; the picture is the page's
// (render/page/isoframe.js, from the view below) and the sounds are ui/audio.ts's.
//
// The click on the floor map starts it (tpStart). From there, seconds in game time (so the sound cues, fired as the clock
// passes them, stay in step with the picture at any frame rate and after a tab switch): the map fades out, a dark beat in
// which the run is BANKED (the same returnToTown as ever, so a reload or the night's end from here on never loses it),
// Ravenhold fades in with the portal opening, the party steps out one by one (rank 1 first), the portal closes, the run
// card shows, and after a wait the party walks home to the cathedral's steps. The walk is never saved; clicking the
// cathedral, the night's end or leaving for the dungeon snaps it to its end (tpFinish).
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { sfx } from '../ui/audio';
import { returnToTown, canLeaveDungeon } from './dungeon';
import { autosave } from './save';

/** Who comes out and walks home: the three friends, in marching order (Dutch is the player and has no figure in town),
 *  then any of them not in the party, so the arrival is always the picture of the cathedral's steps. */
const FRIENDS = ['mage', 'rogue', 'healer'] as const;
export const tpRoster = (): string[] => {
  const inParty = S.g.heroes.map(h => h.id as string).filter(id => (FRIENDS as readonly string[]).includes(id));
  return [...inParty, ...FRIENDS.filter(id => !inParty.includes(id))];
};

/** The timeline (seconds from the click) for a roster of k. */
export function tpTimes(k = tpRoster().length) {
  const fadeOut0 = T.TP_FADE_DELAY, dark = fadeOut0 + T.TP_FADE_OUT, fadeIn0 = dark + T.TP_DARK, fadeIn1 = fadeIn0 + T.TP_FADE_IN;
  const out0 = fadeIn0 + T.TP_OUT_AT, lastOut = out0 + (k - 1) * T.TP_OUT_GAP + T.TP_OUT;
  const close0 = lastOut + T.TP_CLOSE_AFTER, close1 = close0 + T.TP_CLOSE, card = close1 + T.TP_CARD_AFTER;
  const walk0 = lastOut + T.TP_WAIT, end = walk0 + (k - 1) * T.TP_WALK_GAP + T.TP_WALK_SEC;
  return { fadeOut0, dark, fadeIn0, fadeIn1, out0, lastOut, close0, close1, card, walk0, end };
}

export const tpOn = () => !!N()?.tp;
/** The battle area and the side panel answer nothing until the town has faded in (Tab, the phone and her panel always do). */
export const tpLocked = () => { const tp = N()?.tp; return !!tp && tp.t < tpTimes().fadeIn1; };

/** The Town portal button. A refused portal (mid-floor, the Pilgrim's oath) says why, as it always did. */
export function tpStart(shard = false) {
  const n = N();
  if (n.tp || (!shard && !canLeaveDungeon())) { if (!n.tp) returnToTown(); return; }   // (returnToTown refuses with its toast)
  n.tp = { t: 0, banked: false, said: {}, shard: shard || undefined };   // the Halo Shard (#455): from anywhere in the dungeon
  sfx.tp('teleport'); n.tp.said.teleport = 1;
}

/** Snap to the end: banked, portal shut, party at its spots (the cathedral's click, the night's end, a run starting). */
export function tpFinish() {
  const n = N(); if (!n?.tp) return;
  if (!n.tp.banked) { n.tp.banked = true; returnToTown(!!n.tp.shard); }
  n.tp = null;
}

export function updateTownPortal(dt: number) {
  const n = N(), tp = n?.tp; if (!tp) return;
  tp.t += dt;
  const X = tpTimes(), k = tpRoster().length, say = tp.said;
  if (tp.t >= X.dark && !tp.banked) { tp.banked = true; returnToTown(!!tp.shard); autosave(); sfx.tp('dark'); }   // saved at once: a reload from the dark beat on keeps the run
  if (tp.t >= X.fadeIn0 && !say.open) { say.open = 1; sfx.tp('open'); }
  for (let i = 0; i < k; i++) { const at = X.out0 + i * T.TP_OUT_GAP + T.TP_OUT * 0.5; if (tp.t >= at && !say['out' + i]) { say['out' + i] = 1; sfx.tp('out', i); } }
  if (tp.t >= X.close0 && !say.close) { say.close = 1; sfx.tp('close'); }
  if (tp.t >= X.walk0) for (let i = 0; i < k; i++) {   // their footsteps, quiet, under the rain: one each half second while they walk
    const w = tp.t - X.walk0 - i * T.TP_WALK_GAP; if (w < 0 || w > T.TP_WALK_SEC) continue;
    const s = Math.floor(w / 0.55); if ((say['s' + i] ?? -1) < s) { say['s' + i] = s; sfx.tp('step', i); }
  }
  if (tp.t >= X.end) n.tp = null;
}

/** What the page draws (render/rpgView.ts): the clock, the roster and the numbers, or null. */
export function tpView() {
  const tp = N()?.tp; if (!tp) return null;
  return { t: tp.t, roster: tpRoster(), X: tpTimes(), N: { gap: T.TP_OUT_GAP, inDur: T.TP_OUT_IN, outDur: T.TP_OUT, open: T.TP_OPEN, close: T.TP_CLOSE, walkSec: T.TP_WALK_SEC, walkGap: T.TP_WALK_GAP } };
}
/** 0..1 of black over the battle area now: the map out, the dark, the town in. */
export function tpFade(): number {
  const tp = N()?.tp; if (!tp) return 0;
  const X = tpTimes();
  if (tp.t < X.fadeOut0) return 0;
  if (tp.t < X.dark) return (tp.t - X.fadeOut0) / T.TP_FADE_OUT;
  if (tp.t < X.fadeIn0) return 1;
  return Math.max(0, 1 - (tp.t - X.fadeIn0) / T.TP_FADE_IN);
}
/** The run card waits for the portal to close. */
export const tpCardReady = () => { const tp = N()?.tp; return !tp || tp.t >= tpTimes().card; };
