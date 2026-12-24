// When she asks for his hands, and what it pays (claude/loot-night-massage.md §4, #623). Tuesday, once a save: from 21:45 to 23:00, in a normal fight, she is in the bedroom and calls through the door.
// Saturday, once a save: near the start of her first bath she wants her wine, and his hands after it. She asks as for the towel (systems/asks.ts), with one answer; the scene is systems/massage.ts.
// Finished, it pays: her Mood, and an hour of the night's clock without a visit; after the bedroom she sleeps through it. Left, or never answered on Tuesday, it costs nothing. No dice.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import type { RubScene } from '../data/massage';
import { rubStart, setRubPaid } from './massage';
import { teaseFits, teaseTonight } from './desktease';
import { startAsk } from './asks';
import { addMood, moodTxt } from './meters';
import { isBossBattle } from './dungeon';
import { lootHolding } from './loot';
import { picksHold } from './picks';
import { tutCur } from './tutorial';
import { eclipseNow } from './eclipse';
import { toastAs } from '../core/fx';
const toast = toastAs('HER');

let ready: (s: RubScene) => boolean = () => true;
/** The browser: its pictures are in the build and nothing of the page's own is over the desk (main.ts). Without them Tuesday passes as before, and the wine is as it was. */
export const setRubReady = (f: typeof ready) => { ready = f; };

/** Tonight's, if it hasn't been spent this save. */
export function rubTonight(): RubScene | null {
  const d = (S.g.day ?? 0) % 7, s: RubScene | null = d === 1 ? 'bed' : d === 5 ? 'bath' : null; return s && !(S.g.rubbed ?? []).includes(s) && ready(s) ? s : null;
}
const spend = (s: RubScene) => { (S.g.rubbed ??= []).push(s); };
/** Nothing it must not break into: a boss, a rare drop held, a step, a visit, the phone, Excel, Goblin Fuel. */
export function rubFits(): boolean {
  const n = N(); return n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0 && !n.interrupts.length && !n.game && !n.pre && n.dog.stage === 'away' && n.visit.stage === 'idle' && !n.herAsk && !n.deskTease && !n.rub && !(n.phase === 'battle' && isBossBattle()) && !n.curioFight && !n.ecl?.fight && !lootHolding()
    && !n.unplugged && !n.peeking && !n.tp && !n.still && !n.fallen && !n.lap && !n.flee && !n.photo && !n.dropPopup && !n.discardAsk && !n.preMenu && !n.svc && !picksHold() && !tutCur() && !eclipseNow() && n.note?.state !== 'open' && !(n.beat && n.beat.s !== 'done');
}
/** Tuesday's hour. The stolen mouse comes first, and she leaves it 20 minutes. */
const bedHour = () => { const n = N(); return rubTonight() === 'bed' && n.clock >= T.RUB_BED_FROM && n.clock < T.RUB_BED_TO && !(n.clock < T.RUB_BED_TO - T.RUB_AFTER_MOUSE_MIN && teaseTonight()) && n.clock >= (n.teaseEnd ?? -1e9) + T.RUB_AFTER_MOUSE_MIN; };
/** What she does next is go to the bedroom (systems/apartment.ts asks as she picks). */
export const rubWantsBedroom = () => bedHour();
/** As she gets in: is this the bath with the wine and his hands. */
export const rubWantsWine = () => rubTonight() === 'bath';
/** Every step while the flat runs. */
export function updateRubWeek() {
  const n = N(), a = n.apt;
  if (bedHour() && a.room === 'bedroom' && a.moving <= 0 && !a.asleep && teaseFits()) { spend('bed'); startAsk('feet'); }
}
/** The wine is due (systems/apartment.ts): true when she has asked. */
export function rubWineDue(): boolean { if (!rubFits()) return false; spend('bath'); startAsk('wine', true); return true; }
/** He said yes: to her, now. */
export function rubGo(s: RubScene) { rubStart(s); }

/** The hour she leaves him alone after it. */
export const rubQuiet = () => { const q = S.g.night?.apt.quietTo; return q != null && N().clock < q; };
setRubPaid(s => {
  const n = N(), a = n.apt; addMood(-T.RUB_MOOD); n.rubEnd = n.clock; a.quietTo = n.clock + T.RUB_QUIET_MIN; a.forceDoor = false; a.forceKind = null; n.noise = 0;
  if (s === 'bed') { a.activity = 'sleep'; a.room = 'bedroom'; a.asleep = true; a.nap = true; a.wake = 0; a.textSent = true; a.t = 99999; a.moving = 0; a.soundT = 1; a.cued = false; }
  toast(`${s === 'bed' ? "She's asleep" : 'She sinks back into the foam'}. ${moodTxt(-T.RUB_MOOD)}. No visits for an hour.`, '#6fcf7f');
});
