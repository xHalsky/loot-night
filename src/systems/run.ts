import { partyFx } from './tree';
import { T } from '../config/tuning';
import { S, N, type RunState } from '../core/state';
import type { BlessingId } from '../data/blessings';
import { toastAs } from '../core/fx';
import { boysSay, boysRunBanked } from './boys';
import { plog, eco, ctx as logCtx } from './plog';
import { GRACE_LINE } from '../data/gaoler';
import { newRunPicks, picksRunEnd } from './picks';
const toast = toastAs('GAME');

// Runs (#52, 1.4; docs/design/dungeon.md): a run goes from the town portal until the town portal (banked) or a wipe
// (lost). Items and gold picked up on the way are "unbanked" (the bag's dashed mark) until then. Souls are kept either way.

/** Gold the RPG pays: unbanked while a run is on, straight to your purse otherwise. */
export function gainGold(amount: number) {
  const n = S.g.night;
  if (n?.cond === 'dark' && n.location === 'dungeon') amount = Math.round(amount * (1 + T.COND_DARK_GOLD));   // Pitch Dark
  if (n?.location === 'dungeon') amount = Math.round(amount * (1 + partyFx('gold')));   // Cutpurse (the rogue's tree)
  if (n?.run && n.location === 'dungeon') n.run.gold += amount; else S.g.gold += amount;
  eco('gold', amount, n?.run && n.location === 'dungeon' ? 'loot (unbanked)' : 'loot');
}
/** Souls the run earns go straight to the pool (one pool for the trees and the buildings); the run counts them. */
export function gainSouls(amount: number) {
  amount = Math.round(amount * blessPow('ritual', T.BLESS_RITUAL_SOULS) * (S.g.night?.cond === 'swarm' ? 1 + T.COND_SWARM_SOULS : 1));   // the chant; Swarming
  S.g.mats += amount;
  eco('souls', amount, 'fights');
  const n = S.g.night;
  if (n?.run) n.run.souls += amount;
}
/** How many of this run blessing the run carries (they stack). */
export function blessCount(id: BlessingId): number { const r = S.g.night?.run; return r ? r.blessings.filter(b => b === id).length : 0; }
/** (1 + k)^count for a stacking run blessing: the multiplier its rule applies. */
export function blessPow(id: BlessingId, k: number): number { return (1 + k) ** blessCount(id); }
export function addBlessing(id: BlessingId) { const r = S.g.night?.run; if (r) r.blessings.push(id); }

export function startRun(floor: number) {
  const n = N();
  n.run = { startFloor: floor, deepest: floor, gold: 0, items: 0, souls: 0, blessings: [], oath: false };
  n.run.rp = newRunPicks(floor);   // run picks: the bar and its cards (a checkpoint start: picks waiting)
  n.runCard = null;   // the last run's card goes with the next run (#225)
  logCtx.down = []; logCtx.lastMove = ''; logCtx.lastBy = '';
  plog('run', { start: floor });
  boysSay('invite');   // the boys' chat (#109): the night's first trip down
}
/** What the run would bank or lose now: items and maps in the bag and on the heroes picked up this run. */
export function unbanked(): { items: number; gold: number } {
  const n = S.g.night;
  if (!n?.run) return { items: 0, gold: 0 };
  const inBag = S.g.bag.filter(e => e.run).length;
  const worn = S.g.heroes.reduce((a, h) => a + Object.values(h.gear).filter(it => it?.run).length, 0);
  return { items: inBag + worn, gold: n.run.gold };
}
/** The town portal: everything picked up this run is yours. */
export function bankRun() {
  const n = N();
  if (!n.run) return;
  const u = unbanked();
  S.g.gold += n.run.gold;
  for (const e of S.g.bag) { delete e.run; if (e.kind === 'item') delete e.item.run; }
  for (const h of S.g.heroes) for (const it of Object.values(h.gear)) if (it) delete it.run;
  boysRunBanked();   // the boys' chat (#109): a clean run
  endRun(n.run, true, u.items);
}
/** The grace period (F3, #281; was the Gaoler's mercy, #256): until he has been killed on this save, a wipe loses nothing. (A save from
 *  before the flag existed that has his checkpoint, floor 6, has killed him.) */
export const gaolerMercy = () => !S.g.gaolerDown && !S.g.checkpoints.includes(6);

/** A wipe: the unbanked items and gold are lost (locked ones too); the Souls stay. keepAll (the grace period, F3 #281: until
 *  the Gaoler's first kill): nothing is lost, the run's items and gold are banked as on a portal, and the card says so. */
export function loseRun(o: { keepAll?: boolean } = {}) {
  const n = N();
  if (!n.run) return;
  if (o.keepAll) {
    S.g.gold += n.run.gold;
    for (const e of S.g.bag) { delete e.run; if (e.kind === 'item') delete e.item.run; }
    for (const h of S.g.heroes) for (const it of Object.values(h.gear)) if (it) delete it.run;
    endRun(n.run, false, 0, true);
    return;
  }
  const u = unbanked();
  S.g.bag = S.g.bag.filter(e => !e.run);
  for (const h of S.g.heroes) for (const [k, it] of Object.entries(h.gear)) {
    if (!it?.run) continue;
    delete h.gear[k as keyof typeof h.gear];
  }
  if (n.selected && !S.g.bag.some(e => e.id === n.selected)) n.selected = null;
  endRun(n.run, false, u.items);
}
function endRun(r: RunState, banked: boolean, items: number, thrown = false) {
  const n = N();
  const why = banked ? logCtx.runWhy || 'portal' : logCtx.runWhy || 'wipe';   // #444: a Sleep bank says sleep
  plog('run_end', { start: r.startFloor, end: r.deepest, res: banked ? 'banked' : 'wiped', why, items, gold: r.gold, souls: r.souls, kept: thrown, ...(thrown ? { grace: GRACE_LINE } : {}) });   // grace: the card's line, logged (F3, #281)
  logCtx.runWhy = '';
  picksRunEnd(banked ? 'banked' : 'wiped', why);   // run picks: the cards go with the run (RP14: each offer logged with how the run ended)
  n.runCard = { ...r, items, banked, thrown };   // stays over the town until clicked away (#225)
  toast(banked
    ? `Run banked: floor ${r.deepest}, ${items} items, ${r.gold} gold, ${r.souls} Souls.`
    : thrown ? `The party fell on floor ${n.floor}. The Gaoler threw them out. Nothing lost.` : `Party wipe on floor ${n.floor}. Back to town.`, banked ? '#f2b84b' : '#ff8a80');   // the numbers are on the run end card
  n.run = null;
}
