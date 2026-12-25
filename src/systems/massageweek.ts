// When she asks for his hands, and what it pays (claude/loot-night-massage.md §4, #623). Tuesday: from 21:45 to 23:00, in a normal fight, she is in the bedroom and calls through the door.
// Saturday: near the start of her first bath she wants her wine, and his hands after it. She asks as for the towel (systems/asks.ts), with one answer; the scene is systems/massage.ts.
// Finished, it pays: her Mood, and an hour of the night's clock without a visit; after the bedroom she sleeps through it. Left, or never answered on Tuesday, it costs nothing. No dice.
// Not finished (ignored, left, the party down, or her moment never came), she asks again a night or two later and says why (#624), one of the two a night, until he has finished it once.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { RUB_AGAIN, type RubScene, type RubWhy } from '../data/massage';
import { rubStart, setRubPaid } from './massage';
import { teaseFits, teaseTonight } from './desktease';
import { startAsk } from './asks';
import { bedShift } from './bedNight';
import { towelBathNow, towelNotNow } from './towelweek';
import { addMood, moodTxt } from './meters';
import { isBossBattle } from './dungeon';
import { lootHolding } from './loot';
import { picksHold } from './picks';
import { tutCur } from './tutorial';
import { eclipseNow, eclipseNight } from './eclipse';
import { on } from './week';
import { toastAs } from '../core/fx';
const toast = toastAs('HER');

let ready: (s: RubScene) => boolean = () => true;
/** The browser: its pictures are in the build and nothing of the page's own is over the desk (main.ts). Without them Tuesday passes as before, and the wine is as it was. */
export const setRubReady = (f: typeof ready) => { ready = f; };

const FIRST: Record<RubScene, number> = { bed: 1, bath: 5 };   // Tuesday, Saturday
/** Is she still waiting for this one: not finished, from its first night on, and far enough from the last time he failed her. */
const owed = (s: RubScene) => { const d = S.g.day ?? 0, r = S.g.rubs?.[s]; return ready(s) && d >= FIRST[s] && !r?.done && (!r?.why || d >= r.day + (s === 'bath' ? T.RUB_AGAIN_BATH : (r.n ?? 1) > 1 ? T.RUB_AGAIN_LATER : T.RUB_AGAIN[r.why])); };
/** Tonight's: one a night, and on a night with a bath the bath comes first. */
export function rubTonight(): RubScene | null { return S.g.night?.rubAsked ? null : on('bath') && owed('bath') ? 'bath' : owed('bed') ? 'bed' : null; }
/** He didn't finish it: she asks again another night, and her first line says why (#624). */
export function rubFailed(s: RubScene, why: RubWhy) { const r = S.g.rubs?.[s]; if (!r?.done) (S.g.rubs ??= {})[s] = { day: S.g.day ?? 0, why, n: (r?.n ?? 0) + 1 }; }
/** The night passed and her moment never came. A night he already owes her for keeps its reason. Unplugged, he plays the same night again: nothing passed. */
export function rubNightEnd() { const s = rubTonight(); if (s && !S.g.rubs?.[s]?.why) rubFailed(s, 'missed'); }
const again = (s: RubScene) => { const w = S.g.rubs?.[s]?.why; return w ? RUB_AGAIN[s][w] : null; };
const askNow = (s: RubScene) => { N().rubAsked = true; const l = again(s)?.ask; startAsk(s === 'bed' ? 'feet' : 'wine', s === 'bath', l && `"${l}"`); };
/** The Eclipse's Sunday: she asks before it, or not that night. */
export const eclHour = (more = 0) => { const c = N().clock; return c >= T.RUB_ECL_FROM && c < T.RUB_ECL_TO + more; };
/** Nothing it must not break into: a boss, a rare drop held, a step, a visit, the phone, Excel, Goblin Fuel. */
export function rubFits(): boolean {
  const n = N(); return n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0 && !n.interrupts.length && !n.game && !n.pre && n.dog.stage === 'away' && n.visit.stage === 'idle' && !n.herAsk && !n.deskTease && !n.rub && !n.towel && !n.hand && !(n.phase === 'battle' && isBossBattle()) && !n.curioFight && !n.ecl?.fight && !lootHolding()
    && !n.unplugged && !n.peeking && !n.tp && !n.still && !n.fallen && !n.lap && !n.flee && !n.photo && !n.dropPopup && !n.discardAsk && !n.preMenu && !n.svc && !picksHold() && !tutCur() && !eclipseNow() && n.note?.state !== 'open' && !(n.beat && n.beat.s !== 'done');
}
/** The bedroom's hour. A desk tease of that night comes first, and she leaves it 20 minutes. */
const bedHour = () => { const n = N(); return rubTonight() === 'bed' && (eclipseNight() ? eclHour() : n.clock >= T.RUB_BED_FROM && n.clock < (S.g.rubs?.bed?.why ? T.RUB_BED_LATE : T.RUB_BED_TO + bedShift()) && !(n.clock < T.RUB_BED_TO + bedShift() - T.RUB_AFTER_MOUSE_MIN && teaseTonight()) && n.clock >= (n.teaseEnd ?? -1e9) + T.RUB_AFTER_MOUSE_MIN); };
/** What she does next is go to the bedroom (systems/apartment.ts asks as she picks). */
export const rubWantsBedroom = () => bedHour() && !towelBathNow();   // the towel first (#630)
/** Is a bath now the one with the wine and his hands; `held`: she is in it, waiting for him. */
export const rubWantsWine = (held = false) => rubTonight() === 'bath' && (!eclipseNight() || eclHour(held ? T.RUB_ECL_HOLD_MIN : 0));
/** She goes and has that bath now, whatever the dice: late on her night, or before the Eclipse. */
export const rubBathNow = () => rubWantsWine() && (eclipseNight() || N().clock >= T.RUB_BATH_SURE);
/** Every step while the flat runs. */
export function updateRubWeek() {
  const n = N(), a = n.apt;
  if (eclipseNight() && (bedHour() && a.room !== 'bedroom' && !(a.activity === 'bath' && a.towelScene) || rubBathNow() && !a.showerUsed) && a.moving <= 0 && !a.asleep) a.t = Math.min(a.t, T.RUB_ECL_WRAP_SEC);   // little time before the event: she wraps up
  if (bedHour() && a.room === 'bedroom' && a.moving <= 0 && !a.asleep && !towelBathNow() && teaseFits()) askNow('bed');
}
/** The wine is due (systems/apartment.ts): true when she has asked. */
export function rubWineDue(): boolean { if (!rubFits()) return false; askNow('bath'); return true; }
/** He said yes: to her, now. */
export function rubGo(s: RubScene) { rubStart(s, false, again(s)?.there); }

/** The hour she leaves him alone after it. */
export const rubQuiet = () => { const q = S.g.night?.apt.quietTo; return q != null && N().clock < q; };
setRubPaid((s, how) => {
  if (how !== 'won') { rubFailed(s, how); return; }
  const n = N(), a = n.apt; (S.g.rubs ??= {})[s] = { done: true, day: S.g.day ?? 0 }; addMood(-T.RUB_MOOD); n.rubEnd = n.clock; a.quietTo = n.clock + T.RUB_QUIET_MIN; a.forceDoor = false; a.forceKind = null; n.noise = 0;
  if (s === 'bed') { a.activity = 'sleep'; a.room = 'bedroom'; a.asleep = true; a.nap = true; a.wake = 0; a.textSent = true; a.t = 99999; a.moving = 0; a.soundT = 1; a.cued = false; }
  if (s === 'bath') towelNotNow();   // #630
  toast(`${s === 'bed' ? "She's asleep" : 'She sinks back into the foam'}. ${moodTxt(-T.RUB_MOOD)}. No visits for an hour.`, '#6fcf7f');
});
