// Gold on the floor (#219): kills leave piles (elites and bosses always), bigger the tougher the enemy, in three looks;
// taken by a click, Space (the leftmost drop, gold or item) or Light Fingers; it flies into the counter and is the run's
// (unbanked) until the town portal; a pile left goes at the left edge; leaving the floor lands what is in the air.
// npx tsx --import ./test/seed.mjs test/gold.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState, type Enemy } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { travelToDungeon, returnToTown } from '../src/systems/dungeon';
import { dropGold, goldFor, pileOf, takeGold, updateGold, moveFloorGold, leaveFloorGold } from '../src/systems/gold';
import { takeDrop, genItem, itemEntry, lootToTake } from '../src/systems/loot';
import { unbanked } from '../src/systems/run';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
function setup(floor = 1) {
  S.g = initialState(); S.g.day = 2; S.g.realLifeOff = true; startNight(); S.g.howto = false;
  travelToDungeon();
  const n = N(); n.floor = floor; n.phase = 'walk'; n.floorGold = []; n.goldFlights = [];
  return n;
}
const foe = (defId: string, o: Partial<Enemy> = {}): Enemy => ({ uid: 1, defId, name: defId, hp: 0, maxHp: 100, atk: 1, armor: 0, speed: 1, atb: 0, aliveSec: 0, stunned: 0, boss: false, flash: 0, slot: 0, ...o });
const avg = (f: () => number, k = 400) => { let s = 0; for (let i = 0; i < k; i++) s += f(); return s / k; };

// how much and how often
let n = setup(3);
let piles = 0; for (let i = 0; i < 1000; i++) { n.floorGold = []; dropGold(foe('skeleton')); piles += n.floorGold.length; }
ok(Math.abs(piles / 1000 - T.GOLD_DROP_CHANCE) < 0.05, `a common kill leaves gold about ${T.GOLD_DROP_CHANCE * 100}% of the time (${(piles / 10).toFixed(1)}%)`);
n.floorGold = []; dropGold(foe('skeleton', { elite: true })); dropGold(foe('landlord', { boss: true }));
ok(n.floorGold.length === 2, 'an elite and a boss always leave gold');
const bat = avg(() => goldFor(foe('bat'), 3)), guard = avg(() => goldFor(foe('shelter'), 3)), elite = avg(() => goldFor(foe('skeleton', { elite: true }), 3)), boss = avg(() => goldFor(foe('landlord', { boss: true }), 5));
ok(bat < guard && guard < elite && elite < boss, `tougher leaves more: Ironwing ${bat.toFixed(1)} < Guardian ${guard.toFixed(1)} < an elite ${elite.toFixed(1)} < a boss ${boss.toFixed(1)}`);
ok(avg(() => goldFor(foe('skeleton'), 8)) > avg(() => goldFor(foe('skeleton'), 1)) * 2, 'deeper floors pay more');
ok(pileOf(1) === 0 && pileOf(T.GOLD_PILE_MID) === 1 && pileOf(T.GOLD_PILE_BIG) === 2, 'three looks by the amount');
ok(pileOf(Math.round(avg(() => goldFor(foe('skeleton'), 1)))) === 0 && pileOf(Math.round(boss)) === 2, 'a floor 1 Hollow leaves a few coins, a boss a hoard');

// taking it
n = setup(2);
const gold0 = S.g.gold;
n.floorGold = [{ id: 901, x: 220, amount: 12, t: 0 }, { id: 902, x: 150, amount: 5, t: 0 }];
const e = itemEntry(genItem(2, 0)); n.floorLoot = [{ entry: e, x: 180, t: 0 }];
ok(lootToTake(), 'the party stays while gold lies on the floor');
takeDrop(null);   // Space: the leftmost, here gold
ok(!n.floorGold.some(p => p.id === 902) && n.floorLoot.length === 1 && n.goldFlights.length === 1, 'Space takes the leftmost drop: the pile at 150 before the item at 180');
takeDrop(null);
ok(n.floorLoot.length === 0, 'then the item');
S.g.bag = Array.from({ length: S.g.bagSize }, () => itemEntry(genItem(1, 0)));   // a full bag
ok(takeGold(901), 'a click takes a pile even with the bag full (gold needs no slot)');
ok(S.g.gold === gold0 && unbanked().gold === 0, 'in the air: not counted yet');
updateGold(T.GOLD_LIFT_SEC + T.GOLD_FLIGHT_SEC + 0.01);
ok(unbanked().gold === 17 && S.g.gold === gold0 && n.goldBump > 0, `landed: the run's gold, unbanked (${unbanked().gold}), the counter swells`);
n.phase = 'mapChoice';   // the portal is on the floor map (#258)
returnToTown();
ok(S.g.gold === gold0 + 17, `the town portal banks it (+${S.g.gold - gold0})`);

// Light Fingers, the edge, leaving the floor
n = setup(2);
n.floorGold = [{ id: 903, x: 200, amount: 4, t: 0 }];
updateGold(1);
ok(n.floorGold.length === 1, 'no Light Fingers: it waits');
S.g.trees = { ...(S.g.trees ?? {}), rogue: ['lf1'] } as typeof S.g.trees;
updateGold(T.LOOT_LF_DELAY_SEC);
ok(n.floorGold.length === 0 && n.goldFlights.length === 1, 'Light Fingers I takes gold by himself');
n.floorGold = [{ id: 904, x: T.LOOT_EDGE_X + 5, amount: 9, t: 0 }];
moveFloorGold(10);
ok(n.floorGold.length === 0, 'a pile left goes at the left edge');
const run0 = unbanked().gold;
n.floorGold = [{ id: 905, x: 200, amount: 6, t: 0 }];
leaveFloorGold();
ok(unbanked().gold === run0 + 4 && n.floorGold.length === 0 && n.goldFlights.length === 0, `leaving the floor: what is in the air lands (+4), the pile stays behind (run ${unbanked().gold})`);

console.log(fail ? `${fail} failed` : 'all passed');
process.exit(fail ? 1 : 0);
