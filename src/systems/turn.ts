import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { say, fmtClock } from '../core/fx';
import { on } from './week';
import { sfx } from '../ui/audio';
import { altTab } from './excel';
import { startRoutine } from './apartment';
import { boysSay } from './boys';
import { tut, banked, tutQuiet } from './tutorial';
import { herAskBegin, herTyping, TURN_LINE } from './herType';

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
/** P4 (#283): the overlay's log of the turn, each step with the clock (dev panel). */
export const turnLog: { clock: string; step: string }[] = [];
const logStep = (step: string) => { turnLog.push({ clock: fmtClock(N().clock), step }); if (turnLog.length > 30) turnLog.shift(); };
const REPLY_LINE = "Mhm. Don't stay up too late.";
/** Her reply as far as it is typed (the window shows it; the typing is T.TURN_TYPE_CPS). */
export const turnReply = () => REPLY_LINE.slice(0, Math.floor((N()?.turn?.re ?? 0) * T.TURN_TYPE_CPS));
export const turnReplyDone = () => turnReply().length >= REPLY_LINE.length;
const typeEnd = () => REPLY_LINE.length / T.TURN_TYPE_CPS;
/** Her window is up: the question (no bar, no seconds: it can't cost anything), then her reply until it has typed and held. */
export const turnWindowUp = () => { const t = N()?.turn; return !!t && (t.stage === 'ask' || (t.stage === 'reply' && (t.re ?? 0) < (t.shut ?? 0))); };
/** Seconds the question (or the reply) has been up: a press right after it came up does nothing. */
let askedFor = 0;
/** A click, Enter or Space on her window: at the question, the first answer (both are the lie); on her reply, hurry it (finish
 *  the typing; on a finished line close the window). Not within TURN_GUARD_SEC of it coming up. */
export function turnPress() {
  const n = N(), t = n?.turn;
  if (!t || !turnWindowUp() || askedFor < T.TURN_GUARD_SEC) return false;
  if (t.stage === 'ask') { if (herTyping()) return false; turnAnswer(0); return true; }   // (her question is still typing: no pill yet)
  const re = t.re ?? 0;
  if (re < typeEnd()) { t.re = typeEnd() + 1e-6; askedFor = 0; return true; }
  t.shut = re; t.t = Math.min(t.t, T.TURN_SHUT_SEC); logStep('hurried');
  return true;
}
/** Excel isn't there yet (no taskbar button, Tab does nothing). */
export const excelLocked = () => { const t = N()?.turn; return !!t && !t.excelOn; };
/** The game crawls while her question is up. */
/** The town before the first run on the first Monday: only the cathedral is lit; the other eight buildings wait ("Later. The boys are waiting."). */
export const townLocked = () => { const t = N()?.turn; return !!t && !t.ran; };
/** A click on this town building works now: the first Monday before the first run none does (#272); the Forge, the Appraiser and the
 *  Auction House are dark until their night (O3, #459). */
export const spotOpens = (a: string) => !townLocked() && (!['forge', 'appraiser', 'auction'].includes(a) || on(a as 'forge'));
export const turnScale = () => (N()?.turn?.stage === 'ask' ? T.TURN_CRAWL : 1);

/** The moment for her question: past 21:00, on a walk or at the floor map, nothing else on (never a fight, a hold, a still,
 *  a curio, a visit, a minigame, or the RPG out of view). */
function ready(): boolean {
  const n = N();
  return n.location === 'dungeon' && (n.phase === 'walk' || n.phase === 'mapChoice') && n.clock >= T.TURN_AT && !n.tp
    && !n.still && n.gate == null && !n.fallen && !n.curio && !n.descend && !n.door && !n.floorLoot.some(l => l.hold)
    && tutQuiet(T.TUT_SPACING_SEC) && n.visit.stage === 'idle' && n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0 && !n.game && !n.pre && !n.lap && !n.lean && !n.peeking;
}

/** Her answer to the lie: the question has two pills, both the lie. 0 "Done!", 1 "Can't". */
export function turnAnswer(k: number) {
  const n = N(), t = n.turn;
  if (!t || t.stage !== 'ask') return;
  t.pick = k === 1 ? 1 : 0; t.stage = 'reply'; t.t = T.TURN_REPLY_SEC; t.re = 0; t.shut = typeEnd() + T.TURN_REPLY_HOLD; askedFor = 0;
  n.say = [];   // her question's bubble goes; her reply types in her window (P4), no bubble over it
  sfx.babe(1, 'hallway'); logStep(`answer ${t.pick}: pills gone`);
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
      t.stage = 'ask'; t.t = t.max = T.TURN_ASK_SEC; askedFor = 0; turnLog.length = 0;
      n.say = []; say("Babe? It's nine. You said one hour.", T.TURN_ASK_SEC);
      sfx.babe(0, 'hallway'); logStep('question up'); herAskBegin(TURN_LINE);
    }
    return;
  }
  if (t.stage === 'ask') { askedFor += dt / T.TURN_CRAWL; if (herTyping()) return; t.t -= dt;   // (the guard is in real seconds: the game crawls here)
    if (t.t <= 0) turnAnswer(0); return; }   // unanswered it answers for him: it can't cost anything
  if (t.stage === 'reply') {
    askedFor += dt; t.t -= dt;
    const was = t.re ?? 0; t.re = was + dt;
    if (was < typeEnd() && t.re >= typeEnd()) logStep('reply typed');
    if (was < (t.shut ?? 0) && t.re >= (t.shut ?? 0)) logStep('window closed');
    if (t.t <= 0) {   // Excel opens by itself: he said he was working
      if ((t.re ?? 0) < (t.shut ?? 0)) { t.shut = t.re; logStep('window closed'); }   // (a reply cut short by the clock: it has closed)
      t.stage = 'excel'; t.t = 0; t.excelOn = true; logStep('excel opening');
      if (n.preMenu === 'phone') n.preMenu = null;   // #363: the phone goes down: no thought opens over it, so `lie` was dropped, and `cover` and `back` with it
      if (n.monitor === 'rpg') altTab();
    }
    return;
  }
  // `lie` (his stopping thought, T7) comes only once Excel is up and nothing else is modal: it holds the night, and a switch
  // started under one never finished (the alt-tab blackout swallowed the click: #283)
  if (!t.lie && n.monitor === 'excel' && !n.switching) { t.lie = true; logStep('excel up'); tut('lie'); logStep('lie asked'); }
  else if (n.monitor === 'excel' && !n.switching && !banked('lie')) tut('lie');   // #363: let go once (her photo open over it): asked again while he is here
  // excel: her routine stays held until he is back at the game (after his time in Excel), or this long in it
  if (n.monitor === 'excel') { t.seenExcel = true; t.t += dt; }
  if ((t.seenExcel && n.monitor === 'rpg' && !n.switching) || t.t >= T.TURN_EXCEL_MAX_SEC) {
    t.stage = 'done'; t.doneAt = n.threat;
    startRoutine();
  }
}
