// The Goblin Fuel try-out (#400; the design chat's 2026-12-11 entry "a Goblin Fuel try-out from the title"): the energy break on its
// own, for people who will not test the main game. A can on the title (playtest builds only) or ?fuel in the URL opens it: all five
// steps and the Trick pour, endless cans, nothing kept but a best score in the prefs.
// It runs the night's own break (ui/monsterScene.ts, systems/monster.ts) on a throwaway night: S.g.night, S.g.monsters and
// S.g.floorCans are swapped for the try-out's and put back as they were when it closes, and nothing saves meanwhile (save() asks
// fuelTryOn()). The screen stays the title, so no system of the night runs (core/loop.ts steps only the night's screen). The tier
// bonuses are only named in their line (monsterScene's tryout flag). The floor's pile builds through the visit and goes with it.
import { S, type Night } from '../core/state';
import type { PileCan } from '../systems/pile';
import { newNight } from '../systems/night';
import { RELEASE } from '../config/build';
import { T } from '../config/tuning';
import { setTryout, breakReport } from './monsterScene';
import { fuelBest, setFuelBest } from './prefs';
import { plog } from '../systems/plog';
import { holdSaves } from '../systems/save';

type Report = ReturnType<typeof breakReport> & { best: number; newBest: boolean };
let on = false, link = false, phase: 'play' | 'end' = 'play', tries = 0, report: Report | null = null;
let kept: { night: Night | null; monsters: number; floorCans: PileCan[] } | null = null, pile: PileCan[] = [];

export const fuelTryOn = () => on;
/** Opened from ?fuel (no title behind it: AGAIN only). */
export const fuelTryLink = () => link;
export const fuelTryPhase = () => phase;
export const fuelTryReport = () => report;

function deal() {
  const n = newNight();
  n.game = { kind: 'monster', stage: 'drawer', opened: false, feedback: '', drunk: 0, result: null };
  n.action = 'miniGame';
  S.g.night = n; S.g.monsters = T.FUEL_TRY_CANS; S.g.floorCans = pile;
  phase = 'play'; report = null;
}
/** Open the try-out (from the title's can, or the link). Never in a release build. */
export function openFuelTry(fromLink = false) {
  if (RELEASE || on) return false;
  kept = { night: S.g.night, monsters: S.g.monsters, floorCans: S.g.floorCans };
  on = true; link = fromLink; tries = 0; pile = [];
  setTryout(true); holdSaves(true); deal();
  plog('fuelOpen', { link: fromLink });
  return true;
}
/** Another can (the pile stays). */
export function fuelAgain() { if (on && phase === 'end') deal(); }
/** Back to the title: everything as it was. */
export function fuelBack() {
  if (!on || link) return;
  on = false; setTryout(false); holdSaves(false);
  if (kept) { S.g.night = kept.night; S.g.monsters = kept.monsters; S.g.floorCans = kept.floorCans; }
  kept = null; pile = []; report = null;
}
/** Each frame while it is on: when the break is over (thrown, or closed), the end card and the log's line. */
export function fuelTick() {
  if (!on || phase !== 'play' || S.g.night?.game) return;
  pile = S.g.floorCans;
  const r = breakReport(), best0 = fuelBest();
  setFuelBest(r.trick.score);
  report = { ...r, best: fuelBest(), newBest: r.trick.score > best0 };
  phase = 'end'; tries++;
  const st = (k: string) => Math.round((r.steps[k] ?? 0) * 10) / 10;
  plog('fuelTry', { n: tries, link, drawer: st('drawer'), grab: st('grab'), open: st('open'), drink: st('drink'), toss: st('toss'),
    drunk: Math.round(r.drunk * 100), trick: r.trick.score, tier: r.trick.tier, thrown: !!r.toss, inBin: !!r.toss?.inBin, style: r.toss?.style ?? '' });
}
