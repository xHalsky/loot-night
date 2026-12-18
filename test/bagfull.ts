// A full bag the player can see (#477; view and words only, no rule or number changes): the rules' side.
// - the status row's "Bag full" entry shows while the bag is full in the dungeon and goes the moment one slot frees (sell, salvage,
//   trash, equip: every way out shortens the bag), with the words the tooltip must say, in crimson ("bad"), "full" under it;
// - a refused take (click or Space) leaves the drop on the floor as it was and starts the fly-up over that drop; it ends;
// - a take that fits starts no fly-up; every entry kind counts toward full (items, maps, feathers, Halo Shards);
// - the playtest log's counters: seconds with a full bag (dungeon only), drops left while it was, takes refused, in night_end;
// - the floor map's and the town's flag (the Merchant's dot) follow the bag, nowhere else.
// Run: npx tsx test/bagfull.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { S, N, initialState, type Item } from '../src/core/state';
import { T } from '../src/config/tuning';
import { startNight } from '../src/systems/night';
import { genItem, itemEntry, takeDrop, bagFree, leaveFloorLoot, updateDrops, featherEntry } from '../src/systems/loot';
import { statusList, BAG_FULL_LINES } from '../src/render/statusView';
import { bagLog, plogNightStart } from '../src/systems/plog';
import { updateLogWatch } from '../src/systems/plogwatch';
import { trashItem } from '../src/systems/bag';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const fresh = () => { S.g = initialState(); startNight(); const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.log.length = 0; n.location = 'dungeon'; n.phase = 'walk'; plogNightStart(); return n; };
const add = (r: Item['rarity'] = 'common') => { const it: Item = { ...genItem(4, 0), rarity: r, identified: true, locked: false }; S.g.bag.push({ kind: 'item', id: it.id, item: it }); return it; };
const fill = () => { while (S.g.bag.length < S.g.bagSize) add(); };
const entry = () => statusList().find(e => e.icon === 'bag');
const drop = (n: ReturnType<typeof N>, x = 200) => { const e = itemEntry(genItem(4, 1)); n.floorLoot.push({ entry: e, x, t: 5 } as never); return e; };

let n = fresh();
ok(!entry(), 'a bag with room: no entry');
fill(); n.floorLoot = [];
const e = entry();
ok(!!e && e.group === 'aoj' && e.bad === true && e.label === 'full', 'a full bag: an AOJ entry, crimson frame ("bad"), "full" under it');
ok(!!e && e.tip === BAG_FULL_LINES.join('\n') && BAG_FULL_LINES.join('|') === 'Bag full|New loot stays on the floor.|Go home through the portal and sell what nobody wears.', 'its tooltip: the three lines of the spec');
ok(!/[\u2014\u2013]/.test(e!.tip), 'no em dash');
ok(statusList().filter(x => x.icon === 'bag').length === 1 && statusList().at(-1)!.icon === 'bag', 'once, last of the AOJ group (nothing else moves when it comes and goes)');
// the moment one slot frees: every way out
S.g.bag.pop(); ok(!entry(), 'one slot free (a sale, a salvage, an equip): gone');
fill(); ok(!!entry(), 'full again: back');
{ const id = S.g.bag[0].id; trashItem({ bag: id }); ok(!entry() && bagFree() === 1, 'the trash can frees a slot: gone'); }
// every entry kind counts
n = fresh(); while (S.g.bag.length < S.g.bagSize - 3) add();
S.g.bag.push({ kind: 'map', id: 'm1', map: 'vault' as never } as never, featherEntry(), { kind: 'shard', id: 's1' } as never);
ok(S.g.bag.length === S.g.bagSize && !!entry(), 'a map, a feather and a Halo Shard count toward full');
// not in town, not off the dungeon
n.location = 'town'; ok(!entry(), 'in town: no status entry'); n.location = 'dungeon';

// a refused take: the drop stays, the fly-up starts over it, then ends
n = fresh(); fill(); n.floorLoot = [];
const d = drop(n, 180);
ok(!takeDrop(d.id) && n.floorLoot.length === 1 && n.floorLoot[0].entry.id === d.id && n.floorLoot[0].x === 180, 'a full bag refuses the click: the drop stays as it was');
ok(n.bagNopeFly?.id === d.id && n.bagNopeFly.x === 180 && n.bagNopeFly.t === 0, 'and "Bag full" flies up over that drop');
ok(n.bagNope === T.LOOT_NOPE_SEC && bagLog.refused === 1, 'the bag still shakes (as before); the log counts the refusal');
updateDrops(T.LOOT_NOPE_FLY_SEC / 2); ok(!!n.bagNopeFly && n.bagNopeFly.t > 0, 'it flies for a while');
updateDrops(T.LOOT_NOPE_FLY_SEC); ok(n.bagNopeFly === null, 'and ends');
const d2 = drop(n, 90); n.floorLoot.sort((a, b) => a.x - b.x);
ok(!takeDrop(null) && n.bagNopeFly?.id === d2.id, 'Space (no id) refuses the oldest, the leftmost: the fly-up is over that one');
n.bagNopeFly = null; const before = bagLog.refused; takeDrop(d2.id, true); ok(n.bagNopeFly === null && bagLog.refused === before, 'a Light Fingers take (auto) is not a click: no fly-up, not counted');
// room for it: no fly-up
n = fresh(); const d3 = drop(n); ok(takeDrop(d3.id) && n.bagNopeFly == null, 'a take that fits: no fly-up');

// the log
n = fresh(); fill(); n.floorLoot = []; drop(n, 100); drop(n, 120);
leaveFloorLoot(); ok(bagLog.left === 2, 'two drops left on the floor while the bag was full: counted (2)');
n = fresh(); drop(n); leaveFloorLoot(); ok(bagLog.left === 0, 'left with room in the bag: not counted');
n = fresh(); fill(); const secs0 = bagLog.sec;
for (let i = 0; i < 20; i++) updateLogWatch(0.5);
ok(Math.abs(bagLog.sec - secs0 - 10) < 1e-6, 'ten seconds with a full bag in the dungeon: 10');
S.g.bag.pop(); for (let i = 0; i < 10; i++) updateLogWatch(0.5); ok(Math.abs(bagLog.sec - 10) < 1e-6, 'room again: it stops counting');
n.location = 'town'; fill(); for (let i = 0; i < 10; i++) updateLogWatch(0.5); ok(Math.abs(bagLog.sec - 10) < 1e-6, 'a full bag in town: not counted');
plogNightStart(); ok(bagLog.sec === 0 && bagLog.left === 0 && bagLog.refused === 0, 'a new night resets the counters');
console.log(fails ? `FAIL ${fails}` : 'PASS'); process.exit(fails ? 1 : 0);
