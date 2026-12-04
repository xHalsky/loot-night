// The town portal banks a run for good (#243; handoff 1.4): gold, Souls and items banked at the portal survive a reload,
// and what a run has not banked does not. A reload is: serialize (the save), then load into a fresh state.
// Run: npx tsx test/portalsave.ts
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); },
};
const { S, N, initialState } = await import('../src/core/state');
const { startNight } = await import('../src/systems/night');
const { travelToDungeon, returnToTown } = await import('../src/systems/dungeon');
const { save, load } = await import('../src/systems/save');
const { gainGold, gainSouls } = await import('../src/systems/run');
const { genItem, itemEntry } = await import('../src/systems/loot');

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
/** What a reload does: the page starts again, Continue loads the save. */
const reload = () => { S.g = initialState(); return load(); };
const unbankedItem = () => { const e = itemEntry(genItem(3, 2)); e.run = true; if (e.kind === 'item') e.item.run = true; return e; };

S.g = initialState(); S.g.realLifeOff = true; startNight(); S.g.howto = false;
save();   // the morning's save: where this night starts from
const g0 = S.g.gold, m0 = S.g.mats, b0 = S.g.bag.length;

// a run: 150 gold, 30 Souls and an item, banked at the portal
travelToDungeon(); N().phase = 'mapChoice';   // the portal is on the floor map (#258)
S.g.bag.push(unbankedItem()); gainGold(150); gainSouls(30);
returnToTown();
ok(S.g.gold === g0 + 150 && S.g.mats === m0 + 30 && S.g.bag.length === b0 + 1, `banked in town: gold ${S.g.gold}, Souls ${S.g.mats}, bag ${S.g.bag.length}`);
const banked = { gold: S.g.gold, mats: S.g.mats, bag: S.g.bag.length, id: S.g.bag[S.g.bag.length - 1].id };
ok(reload(), 'a reload finds the save');
ok(S.g.gold === banked.gold, `banked gold survives the reload (${S.g.gold}, not ${g0})`);
ok(S.g.mats === banked.mats, `and the Souls (${S.g.mats})`);
ok(S.g.bag.length === banked.bag && S.g.bag.some(e => e.id === banked.id) && !S.g.bag.some(e => e.run), 'and the banked item, no longer marked as the run\'s');

// a second run that never banks: its gold and item are not in the save, even when something saves in the middle of it
S.g.realLifeOff = true; startNight(); S.g.howto = false;
travelToDungeon(); N().phase = 'walk';
S.g.bag.push(unbankedItem()); gainGold(60); gainSouls(10);
ok(N().run!.gold === 60 && S.g.gold === banked.gold, `unbanked gold is the run's, not the purse's (${N().run!.gold} in the run, ${S.g.gold} banked)`);
save();   // any save in the middle of the run
reload();
ok(S.g.gold === banked.gold, `unbanked gold is not restored after a reload mid-run (${S.g.gold}, not ${banked.gold + 60})`);
ok(S.g.mats === banked.mats + 10, `Souls are kept either way (${S.g.mats})`);

console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);
