// Coming to bed (claude/loot-night-bed-ladder.md §2 to §4, #626): which scene by the hour, and what it pays. By her bedtime and a little after: the next night nobody comes to his door before 21:00. Late: half the sleep debt of this night.
// Very late: a scene and nothing more. It pays for coming to bed, not for how he plays the scene. Her Mood red: she is on the couch, no scene and no pay (but "Coming, babe" is always good). The scenes are systems/bedLadder.ts.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { BED_TALK, BED_TALK_DUVET, BED_TEXT, type BedRung } from '../data/bedLadder';
import { herSay } from './messages';
import { textIn } from './texts';
import { tutCur } from './tutorial';
import { rubQuiet } from './massageweek';

let live: () => boolean = () => false, pics: () => boolean = () => false;
/** The browser: the scenes' pictures are in and the scene will play (main.ts), so the night's last sound waits for its end. */
export const setBedLive = (f: () => boolean, p: () => boolean) => { live = f; pics = p; };
/** The pictures are in the build (a release has none: no scene, the mornings as they were; the pay stays). */
export const bedPicsIn = () => pics();
export const bedLive = () => live();

const weekend = (day: number) => day % 7 >= 5;
/** Her bedtime that night, as he knows it: midnight, on Saturday and Sunday one o'clock. */
export const herBedtime = (day = S.g.day ?? 0) => (weekend(day) ? T.BED_HOURS.weekend : T.BED_HOURS.week);
/** The night just ended with him in bed: how late? */
export function bedRung(clock: number, day = S.g.day ?? 0): BedRung { return clock <= herBedtime(day) + T.BED_WITH_HER_MIN ? 1 : clock <= T.BED_HOURS.late ? 2 : 3; }
/** As the night ends (systems/night.ts): the scene it earns, or none. */
export function bedEarned(ending: string, coming: boolean): BedRung | undefined {
  const n = N(); if (ending !== 'sleep' || n.fainted || n.mood >= T.MOOD_RED && !coming || !T.BED_PAYS) return undefined; return bedRung(n.clock);
}
/** The night is settled: the next one starts quiet, or not. A night unplugged is played again, and keeps what it had. */
export function bedSettle(rung: BedRung | undefined, ending: string) { if (ending !== 'unplugged') S.g.bedEvening = rung === 1 || undefined; }
/** The sleep debt this night leaves: late, half of it. */
export const bedDebt = (d: number, rung?: BedRung) => (rung === 2 ? Math.ceil(d * T.BED_LATE_DEBT) : d);
/** The morning's two lines (saved with it): the first pair first, the duvet's only after the duvet, each once before any comes again. */
export function bedTalk(rung: BedRung): [string, string] {
  const m = (S.g.bedMem ??= {}), used = (m.talk ??= []), fit = BED_TALK.map((_, i) => i).filter(i => i !== BED_TALK_DUVET || rung === 2); let pool = fit.filter(i => !used.includes(i));
  if (!pool.length) { m.talk = []; pool = fit.filter(i => i !== m.last); }
  let x = Math.imul((S.g.day ?? 0) + 1, 0x9e3779b1) ^ Math.imul(S.g.nightsPlayed + 1, 0x85ebca6b); x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); const i = m.last == null ? 0 : pool[((x ^ (x >>> 13)) >>> 0) % pool.length];
  m.talk.push(i); m.last = i; return [BED_TALK[i][0], BED_TALK[i][1]];
}

/** The first hour after he came to bed in time: she won't come to his door. */
export const bedQuiet = () => { const n = S.g.night; return !!n?.bedQuiet && n.clock < T.BED_QUIET_TO; };
/** Nobody comes: that hour, or the one after his hands. */
export const noVisits = () => rubQuiet() || bedQuiet();
/** How much later tonight's big tease may come, and with it the massage behind it. */
export const bedShift = () => (S.g.night?.bedQuiet ? T.BED_QUIET_TO - T.TEASE_DESK_FROM : 0);
/** Every step: her text as the night starts. */
export function updateBedNight() {
  const n = N(); if (n.bedQuiet !== 'due') return; if (n.clock >= T.BED_QUIET_TO) { n.bedQuiet = 'told'; return; }
  if (n.threat < 1 || S.g.howto || tutCur()) return; n.bedQuiet = 'told'; herSay('l', BED_TEXT); textIn('Jessie', 'babe', BED_TEXT);
}
