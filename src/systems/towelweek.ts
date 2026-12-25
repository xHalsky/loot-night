// When she asks for the towel scene, and what it pays (claude/loot-night-towel.md §3, #630). It takes the place of the save's first towel request: at the end of the first weekend bath in which he hasn't finished the massage. A bath
// with a finished massage has no towel request at all. On the Eclipse's Sunday she has that bath before it. She asks through the door as built (systems/asks.ts); his answer starts the scene (systems/towel.ts). It pays what the towel
// pays, given or teased. Ignored it costs what it always did, and she asks again at the next such bath; so she does if the party fell before she had it. Once a save. No dice.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { towelStart, setTowelPaid } from './towel';
import { rubFits, rubWantsWine, eclHour } from './massageweek';
import { startAsk } from './asks';
import { addGoodwill } from './goodwill';
import { eclipseNight, eclipseNow } from './eclipse';
import { bedAt, on } from './week';
import { bankNow } from './save';

let live: () => boolean = () => true, free: () => boolean = () => true;
/** The browser: its pictures are in the build (a release has none: the towel stays as it was), and nothing of the page's own is over the desk (main.ts). */
export const setTowelReady = (f: typeof live, g: typeof free = () => true) => { live = f; free = g; };
/** She hasn't had that towel yet, and could ask from now on. */
export const towelOwed = () => live() && on('towelReq') && !S.g.towelDone;
/** The night's part it may come in: before the Eclipse on its Sunday (`held`: she is waiting in the bath), else till her bedtime. */
const towelTime = (held = false) => (eclipseNight() ? eclHour(held ? T.RUB_ECL_HOLD_MIN : 0) : N().clock < bedAt());
/** She picks what to do next: the bath, whatever the dice? Before the Eclipse, and late on another night. */
export const towelBathNow = () => { const n = N(); return on('bath') && towelOwed() && !n.apt.showerUsed && towelTime() && (eclipseNight() || n.clock >= T.RUB_BATH_SURE); };
/** She goes into the water: does it end with the scene? While it is owed, no other towel request comes. */
export function towelPlan(id: string) { const a = N().apt; a.towelScene = false; if (towelOwed()) a.towelScene = a.towelAsk = id === 'bath' && on('bath') && towelTime(); if (a.towelScene && eclipseNight()) a.readyDue = true; }
/** The Eclipse is on and she had that short bath before it (#633): her next thing is the mirror, for as long as a bath in the Eclipse used to keep her. */
export const readyNow = () => !!N().apt.readyDue && eclipseNow() && N().clock < bedAt();
/** Something took her out of that bath (his ignoring the wine, too much Noise): after it she gets back in, and asks at its end. */
export const towelBack = () => { const a = N().apt; return !!a.towelScene && !!a.towelAsk && towelOwed() && towelTime(); };
/** The bath is at its end and she wants the towel. 'asked', 'wait' (it doesn't fit now: she stays in), or 'no' (too late tonight). */
export function towelDue(): 'asked' | 'wait' | 'no' { const a = N().apt; if (!towelOwed() || !towelTime(true)) { a.towelScene = false; return 'no'; } if (!rubFits() || !free()) return 'wait'; a.towelScene = false; startAsk('towel', false, undefined, true); return 'asked'; }
/** The massage in this bath is done: no towel request in it. */
export function towelNotNow() { const a = N().apt; a.towelAsk = a.towelScene = false; }
/** Every step while the flat runs: little time before the Eclipse, so she wraps up what she is doing, and the bath is short. */
export function updateTowelWeek() {
  const a = N().apt; if (!eclipseNight() || a.moving > 0 || a.asleep) return;
  if (towelBathNow() && !rubWantsWine()) a.t = Math.min(a.t, T.RUB_ECL_WRAP_SEC); if (a.activity === 'bath' && a.towelScene && !a.rubWine) a.t = Math.min(a.t, T.TOWEL_BATH_SEC);
}
/** He said yes: to her, now. */
export const towelGo = () => towelStart();
setTowelPaid(how => {
  if (how === 'fell') return; const n = N(); addGoodwill(T.ASK_GOODWILL, 'her towel'); S.g.towelDone = true; bankNow('towelDone'); if (how === 'wet') n.wetTo = n.threat + T.TOWEL_DRIP_SEC;
});
