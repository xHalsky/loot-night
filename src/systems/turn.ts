import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { say } from '../core/fx';
import { sfx } from '../ui/audio';
import { altTab } from './excel';
import { startRoutine } from './apartment';
import { boysSay } from './boys';
import { tut, banked, tutQuiet } from './tutorial';

// The first Monday's allowance and turn (#272; claude/loot-night-prologue.md, sections 3 and 4). Until 21:00 she lets him
// play: her TV, her routine paused, no visits, requests or Mood changes, and no Excel (its button isn't on the taskbar yet).
// At the first moment after 21:00 that the party is on a walk or the floor map, she asks through the door ("You said one
// hour") and he answers with the lie; Excel then opens by itself (it is now the cover) and her routine starts, her panel's
// readouts with it. Rules, not tutorial: the sims play it (the bot answers the first pill); the callouts around it are the
// tutorial's (systems/tutwatch.ts). Any other night: n.turn is undefined and none of this exists.

export const turnStage = () => N()?.turn?.stage;
/** 20:00 to 21:00 on the first Monday: her TV, nothing else of hers. */
export const allowanceOn = () => N()?.turn?.stage === 'allow';
/** Her routine, her visits and her Mood's drift are held (until the lie has opened Excel and its Tab back, or a while). */
export const turnHolds = () => { const t = N()?.turn; return !!t && t.stage !== 'done'; };
/** Her panel shows only the door and her TV; the readouts come in when her routine does. */
export const turnBare = turnHolds;
/** Excel isn't there yet (no taskbar button, Tab does nothing). */
export const excelLocked = () => { const t = N()?.turn; return !!t && !t.excelOn; };
/** The game crawls while her question is up. */
/** The town before the first run on the first Monday: only the cathedral is lit; the other eight buildings wait ("Later. The boys are waiting."). */
export const townLocked = () => { const t = N()?.turn; return !!t && !t.ran; };
export const turnScale = () => (N()?.turn?.stage === 'ask' ? T.TURN_CRAWL : 1);

/** The moment for her question: past 21:00, on a walk or at the floor map, nothing else on (never a fight, a hold, a still,
 *  a curio, a visit, a minigame, or the RPG out of view). */
function ready(): boolean {
  const n = N();
  return n.location === 'dungeon' && (n.phase === 'walk' || n.phase === 'mapChoice') && n.clock >= T.TURN_AT
    && !n.still && n.gate == null && !n.fallen && !n.curio && !n.descend && !n.door && !n.floorLoot.some(l => l.hold)
    && tutQuiet(T.TUT_GAP_SEC) && n.visit.stage === 'idle' && n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0 && !n.game && !n.pre && !n.lap && !n.lean && !n.peeking;
}

/** Her answer to the lie: the question has two pills, both the lie. 0 "Done!", 1 "Can't". */
export function turnAnswer(k: number) {
  const n = N(), t = n.turn;
  if (!t || t.stage !== 'ask') return;
  t.pick = k === 1 ? 1 : 0; t.stage = 'reply'; t.t = T.TURN_REPLY_SEC;
  n.say = []; say("Mhm. Don't stay up too late.");
  sfx.babe(1, 'hallway');
}

export function updateTurn(dt: number) {
  const n = N(), t = n.turn;
  if (!t || t.stage === 'done' || S.g.screen !== 'night') return;
  if (n.location === 'dungeon') t.ran = true;
  if (t.stage === 'allow') {
    // the town before the first run: the boys' nudge, once, Monday while the cathedral hasn't been clicked (tutorials banked: the replay)
    if (n.location === 'town' && n.gate == null && !t.nudged && !banked('portal')) {
      t.townT += dt;
      if (t.townT >= T.NUDGE_SEC) { t.nudged = true; boysSay('nudge'); }
    }
    if (ready()) {
      t.stage = 'ask'; t.t = t.max = T.TURN_ASK_SEC;
      n.say = []; say("Babe? It's nine. You said one hour.", T.TURN_ASK_SEC);
      sfx.babe(0, 'hallway');
    }
    return;
  }
  if (t.stage === 'ask') { t.t -= dt; if (t.t <= 0) turnAnswer(0); return; }   // unanswered it answers for him: it can't cost anything
  if (t.stage === 'reply') {
    t.t -= dt;
    if (t.t <= 0) {   // Excel opens by itself: he said he was working
      t.stage = 'excel'; t.t = 0; t.excelOn = true;
      if (n.monitor === 'rpg') altTab();
      tut('lie');
    }
    return;
  }
  // excel: her routine stays held until he is back at the game (after his time in Excel), or this long in it
  if (n.monitor === 'excel') { t.seenExcel = true; t.t += dt; }
  if ((t.seenExcel && n.monitor === 'rpg' && !n.switching) || t.t >= T.TURN_EXCEL_MAX_SEC) {
    t.stage = 'done'; t.doneAt = n.threat;
    startRoutine();
  }
}
