// Flee (#454) and the Halo Shard (#455) (claude/loot-night-floor-rooms.md §3, §4): what Flee leaves behind (this floor's items,
// worn ones too, and this floor's gold), what comes home (earlier floors, banked), the grace period (nothing lost), not in a boss
// fight, not on the floor map; the window's guard, STAY and FLEE; the RPG holds under the window; the shard brings everything home
// (the portal's way, from mid-floor); shards drop from Thursday only (O3), at most SHARD_MAX held.
// Run: npx tsx test/flee.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState, type BagEntry } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { startRun } from '../src/systems/run';
import { genItem } from '../src/systems/loot';
import { fleeWhy, fleeLoss, fleeOpen, fleeStay, fleeGo, updateFlee, fleeHold, foundHere } from '../src/systems/flee';
import { shardEntry, shardCrush, rollShard } from '../src/systems/shard';
import { updateTownPortal } from '../src/systems/townportal';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const item = (fl: number): BagEntry => { const it = genItem(3); it.identified = true; it.run = true; it.fl = fl; return { kind: 'item', id: 'i' + fl + Math.random(), item: it, run: true, fl }; };
const setup = (gaolerDown = true) => {
  S.g = initialState(); S.g.day = 3; startNight(); S.g.realLifeOff = true; S.g.gaolerDown = gaolerDown; if (gaolerDown) S.g.checkpoints = [1, 6];
  const n = N(); n.location = 'dungeon'; startRun(2); n.floor = 3; n.phase = 'walk'; n.enemies = [];
  n.run!.gold = 100; n.floorGold0 = 70;   // 30 of it found on floor 3
  S.g.bag = [item(2), item(3), item(3)]; S.g.gold = 0;
  return n;
};
let n = setup();
const L = fleeLoss();
ok(L.items.length === 2 && L.gold === 30 && !L.grace && L.earlier.join() === '2', `this floor's finds: 2 items, 30 gold; floor 2 comes home (${L.earlier})`);
ok(foundHere(S.g.bag[1]) && !foundHere(S.g.bag[0]), "the bag's crimson ring: this floor's finds only");
ok(fleeWhy() === '' && fleeOpen() && !!n.flee && fleeHold(), 'the window opens; the RPG holds under it');
ok(!fleeStay() && !fleeGo() && !!n.flee, `nothing answers in its first ${T.FLEE_GUARD_SEC} s`);
updateFlee(T.FLEE_GUARD_SEC + 0.01); ok(fleeStay() && !n.flee, 'STAY: nothing happens');
fleeOpen(); updateFlee(T.FLEE_GUARD_SEC + 0.01); ok(fleeGo() && n.fleeing === 0 && n.location === 'dungeon', 'FLEE: the party runs (still in the dungeon)');
const clock = n.clock;
updateFlee(T.FLEE_RUN_SEC + 0.01);
ok(n.location === 'town' && !n.run && S.g.bag.length === 1 && S.g.bag[0].fl === 2 && !S.g.bag[0].run, 'at the dark: in town, floor 3\'s items gone, floor 2\'s banked');
ok(S.g.gold === 70, `this floor's gold left behind: ${S.g.gold} banked of 100`);
ok(n.clock - clock === T.COST_TRAVEL_MIN, `a portal trip's time (${T.COST_TRAVEL_MIN} game minutes)`);
ok(!!n.runCard && n.runCard.banked, 'the run end card as on a bank');
updateFlee(T.FLEE_FADE_IN_SEC + 0.1); ok(n.fleeing == null && !fleeHold(), 'the town fades in, done');
// the grace period
n = setup(false); S.g.checkpoints = [1];
ok(fleeLoss().grace && fleeLoss().items.length === 0 && fleeLoss().gold === 0, 'the grace period: nothing would be lost');
fleeOpen(); updateFlee(1); fleeGo(); updateFlee(T.FLEE_RUN_SEC + 0.1);
ok(S.g.bag.length === 3 && S.g.gold === 100, 'and nothing is: everything banked');
// when not
n = setup(); n.enemies = [{ boss: true, hp: 10 } as any]; ok(fleeWhy() === 'Not while the boss stands.' && !fleeOpen(), 'not while the boss stands');
n.enemies = []; n.phase = 'mapChoice'; ok(!!fleeWhy() && !fleeOpen(), 'not on the floor map (the portal does it)');
// the Halo Shard
n = setup(); S.g.bag.push(shardEntry());
fleeOpen(); updateFlee(T.FLEE_GUARD_SEC + 0.01); ok(shardCrush() && !!n.tp?.shard && !S.g.bag.some(e => e.kind === 'shard'), 'the shard: crushed, the portal opens from mid-floor');
for (let i = 0; i < 600 && n.tp; i++) updateTownPortal(0.05);
ok(n.location === 'town' && S.g.bag.length === 3 && S.g.bag.every(e => !e.run) && S.g.gold === 100, 'and everything comes home, this floor included');
// shard drops

n = setup(); S.g.day = 0; let got = 0; for (let i = 0; i < 2000; i++) { const out: BagEntry[] = []; rollShard(out, true); got += out.length; }
ok(got === 0, 'never on Monday');
S.g.day = 3; S.g.bag = [shardEntry(), shardEntry()]; got = 0; for (let i = 0; i < 2000; i++) { const out: BagEntry[] = []; rollShard(out, true); got += out.length; }
ok(got === 0, `never a third held (SHARD_MAX ${T.SHARD_MAX})`);
S.g.bag = []; got = 0; for (let i = 0; i < 4000; i++) { const out: BagEntry[] = []; rollShard(out, false); got += out.length; }
ok(Math.abs(got / 4000 - T.SHARD_DROP) < 0.015, `a won fight drops one ${(got / 40).toFixed(1)}% of the time (SHARD_DROP ${T.SHARD_DROP})`);
console.log(fails ? `${fails} FAILED` : 'PASS');
process.exit(fails ? 1 : 0);
