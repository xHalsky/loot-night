// The town's autosave (#244): what a visit to town changes is saved as it happens (a reload loses none of it), and only
// that: the night's own gains are not, and nothing is saved in the dungeon. Run: npx tsx test/autosave.ts
const store = new Map<string, string>();
let writes = 0;
(globalThis as unknown as { localStorage: unknown }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { writes++; store.set(k, v); }, removeItem: (k: string) => { store.delete(k); },
};
const { S, N, initialState } = await import('../src/core/state');
const { startNight } = await import('../src/systems/night');
const { travelToDungeon } = await import('../src/systems/dungeon');
const { save, load, autosave, updateAutosave, wipeSave } = await import('../src/systems/save');
const { vendor, identify } = await import('../src/systems/town');
const { gainSouls } = await import('../src/systems/run');
const { genItem, itemEntry } = await import('../src/systems/loot');

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const reload = () => { S.g = initialState(); return load(); };
const KEY = 'lootnight.save.v3';
const raw = () => JSON.parse(store.get(KEY)!);

// a night in town, the morning's save on disk
wipeSave(); S.g = initialState(); S.g.realLifeOff = true; startNight(); S.g.howto = false;
S.g.bag.push(itemEntry(genItem(3, 1)), itemEntry(genItem(3, 1)));
S.g.gold = 100;
save();
const keep = { goodwill: S.g.goodwill, debt: S.g.sleepDebt, cash: S.g.cash };
ok(N().location === 'town' && !N().run, 'tonight starts in town');

// nothing changed: nothing written
let w = writes;
ok(!autosave() && writes === w, 'no change, no write');

// a sale: gold and the bag
const sold = S.g.bag[0];
N().selected = sold.id; vendor();
const afterSale = { gold: S.g.gold, ids: S.g.bag.map(e => e.id).join() };
ok(afterSale.gold > 100 && S.g.bag.length === 1, `sold an item (gold ${S.g.gold})`);
ok(autosave(), 'the sale is written');
ok(!autosave(), 'and only once');

// the night's own gains change too, and are not written with it
S.g.goodwill += 15; S.g.sleepDebt += 2; S.g.cash += 40;
S.g.autoSalvage = !S.g.autoSalvage;   // a bag switch: the town's
ok(autosave(), 'a bag switch is written');
reload();
ok(S.g.gold === afterSale.gold && S.g.bag.map(e => e.id).join() === afterSale.ids, `a reload keeps the sale (gold ${S.g.gold}, ${S.g.bag.length} item)`);
ok(S.g.autoSalvage === true, 'and the switch');
ok(S.g.goodwill === keep.goodwill && S.g.sleepDebt === keep.debt && S.g.cash === keep.cash, `but not the night's own gains (goodwill ${S.g.goodwill}, debt ${S.g.sleepDebt}, cash ${S.g.cash})`);

// the frame's tick: a second of real time
S.g.realLifeOff = true; startNight(); S.g.howto = false;
S.g.gold += 25;
updateAutosave(0.4); ok(raw().gold === afterSale.gold, 'before the second is up, not yet');
updateAutosave(0.7); ok(raw().gold === afterSale.gold + 25, 'after a second, written');

// a hero's gear is the town's too (equipping)
const it = genItem(3, 2); S.g.heroes[0].gear.weapon = it;
ok(autosave() && !!raw().heroes[0].gear.weapon, 'equipping is written');

// in the dungeon nothing is written: a run's Souls and loot are the run's until the portal banks them
travelToDungeon(); N().phase = 'walk';
w = writes; gainSouls(30); S.g.gold += 77;
ok(!autosave() && writes === w, 'in the dungeon, no write');
reload();
ok(S.g.gold === afterSale.gold + 25 && S.g.mats === 0, `a reload mid-run keeps only what the town wrote (gold ${S.g.gold}, Souls ${S.g.mats})`);

// no save at all (a new game): the autosave doesn't make one out of nothing at the night's start
wipeSave(); S.g = initialState(); S.g.realLifeOff = true; startNight(); S.g.howto = false; w = writes;
ok(!autosave() && !store.has(KEY) && writes === w, 'a new game with no change writes nothing');
S.g.gold += 5;
ok(autosave() && store.has(KEY), 'its first change writes a whole save');
ok(reload() && S.g.gold === initialState().gold + 5, 'and a reload continues from it');

console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);
