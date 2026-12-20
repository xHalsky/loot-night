// A wipe keeps the worn gear, loses the bag (#504, Paweł 2026-12-20: keep a share). After the Gaoler's first kill (the grace
// period has its own test, thrown.ts):
//   - a wipe keeps every piece the heroes wear (found this run too, banked now) and loses this run's finds in the bag and its gold
//   - unbanked() (the stake, the portal plate, the tooltips) counts the bag only; the bank's card still counts the worn finds
//   - a piece taken off a hero, or swapped out by another, goes back to the bag with its run mark (#509): taking it off can't bank it
//   - a night that ends the run (dawn) keeps the worn the same way; Flee leaves this floor's bag finds, the worn come home
//   - the hold crumbles the bag's finds only, the panel never shows the unbanked mark on worn gear
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
const { T } = await import('../src/config/tuning');
const { S, N, initialState } = await import('../src/core/state');
const { startNight, endNight } = await import('../src/systems/night');
const { genItem } = await import('../src/systems/loot');
const { travelToDungeon, updateDungeon } = await import('../src/systems/dungeon');
const { spawnBattle } = await import('../src/systems/battle');
const { unbanked, bankRun, startRun } = await import('../src/systems/run');
const { unequip, equipItemOn } = await import('../src/systems/bag');
const { fleeLoss, fleeOpen, fleeGo, updateFlee } = await import('../src/systems/flee');

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const fresh = () => { S.g = initialState(); S.g.day = 3; S.g.realLifeOff = true; startNight(); S.g.howto = false; S.g.gaolerDown = true; S.g.checkpoints = [1, 6];
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; return n; };
const runItem = (slot: string, name: string, fl = 3) => { const it = genItem(3, 2); (it as any).slot = slot; (it as any).cls = undefined; it.name = name; it.identified = true; it.run = true; it.fl = fl; return it; };
const toBag = (slot: string, name: string, fl = 3) => { const it = runItem(slot, name, fl); S.g.bag.push({ kind: 'item', id: it.id, item: it, run: true, fl }); return it; };
const dutch = () => S.g.heroes[0];

// ---- a wipe after the Gaoler
{
  const n = fresh(); travelToDungeon(); n.floor = 8; spawnBattle(8, false, false); n.phase = 'battle';
  dutch().gear.ring = runItem('ring', 'Worn Ring');
  toBag('trinket', 'Bag A'); toBag('trinket', 'Bag B');
  n.run!.gold = 150; const gold0 = S.g.gold;
  ok(unbanked().items === 2 && unbanked().gold === 150, `the stake counts the bag only: ${unbanked().items} items, ${unbanked().gold} g`);
  S.g.heroes.forEach(h => { h.hp = 0; h.downed = true; });
  updateDungeon(1 / 60);
  const r = dutch().gear.ring;
  ok(n.fallen?.kind === 'plain', 'a plain wipe');
  ok(!!r && r.name === 'Worn Ring' && !r.run, 'the worn ring found this run is kept, and banked');
  ok(!S.g.bag.some(e => e.run) && !S.g.bag.some(e => e.kind === 'item' && e.item.name.startsWith('Bag')), "the bag's run finds are gone");
  ok(S.g.gold === gold0, "the run's gold is gone");
  ok(n.runCard?.items === 2 && n.fallen?.items === 2, `the card and the hold count what was lost: ${n.runCard?.items}`);
  ok(n.fallen!.bag.filter(e => e.run).length === 2, 'the hold crumbles the two bag finds');
}

// ---- off a hero: the run mark comes back (#509)
{
  const n = fresh(); travelToDungeon(); n.floor = 8; n.phase = 'walk'; n.enemies = [];
  dutch().gear.ring = runItem('ring', 'Taken Off', 7);
  ok(unbanked().items === 0, 'worn: not at stake');
  ok(unequip(0, 'ring'), 'taken off into the bag');
  const e = S.g.bag.find(x => x.kind === 'item' && x.item.name === 'Taken Off');
  ok(!!e?.run && e.fl === 7 && unbanked().items === 1, 'in the bag it is unbanked again, with the floor it was found on');
  const banked = genItem(3, 2); (banked as any).slot = 'ring'; (banked as any).cls = undefined; banked.identified = true; banked.name = 'Old Ring';
  dutch().gear.ring = banked;
  const swap = runItem('ring', 'Swap In'); S.g.bag.push({ kind: 'item', id: swap.id, item: swap, run: true, fl: 3 });
  ok(equipItemOn(swap.id, 0), 'a run ring put on over a banked one');
  const old = S.g.bag.find(x => x.kind === 'item' && x.item.name === 'Old Ring');
  ok(!!old && !old.run, 'the banked one comes off banked');
  const swap2 = runItem('ring', 'Swap Two'); S.g.bag.push({ kind: 'item', id: swap2.id, item: swap2, run: true, fl: 4 });
  ok(equipItemOn(swap2.id, 0), 'another run ring over the first');
  const back = S.g.bag.find(x => x.kind === 'item' && x.item.name === 'Swap In');
  ok(!!back?.run && back.fl === 3, 'the run ring swapped out comes off unbanked');
  bankRun();
  ok(n.runCard?.items === 3 && !S.g.bag.some(x => x.run) && !dutch().gear.ring?.run, `the bank's card counts the worn find too (${n.runCard?.items}), all banked`);
}

// ---- a night's end that loses the run (dawn): the worn stay
{
  const n = fresh(); n.location = 'dungeon'; startRun(6); n.floor = 7;
  dutch().gear.ring = runItem('ring', 'Dawn Ring'); toBag('trinket', 'Dawn Bag');
  endNight('dawn');
  ok(!!dutch().gear.ring && !dutch().gear.ring.run, 'dawn: the worn ring is kept, banked');
  ok(!S.g.bag.some(e => e.kind === 'item' && e.item.name === 'Dawn Bag'), "dawn: the bag's run find is gone");
}

// ---- Flee: this floor's bag finds stay behind, the worn come home
{
  const n = fresh(); n.location = 'dungeon'; startRun(6); n.floor = 8; n.phase = 'walk'; n.enemies = []; n.run!.gold = 0; n.floorGold0 = 0;
  dutch().gear.ring = runItem('ring', 'Flee Ring', 8); toBag('trinket', 'Flee Bag', 8);
  const L = fleeLoss();
  ok(L.items.length === 1 && !('worn' in L), 'the window lists the bag find only');
  fleeOpen(); updateFlee(T.FLEE_GUARD_SEC + 0.01); fleeGo(); updateFlee(T.FLEE_RUN_SEC + 0.01);
  ok(n.location === 'town' && !!dutch().gear.ring && !dutch().gear.ring.run, 'home: the worn ring came with them, banked');
  ok(!S.g.bag.some(e => e.kind === 'item' && e.item.name === 'Flee Bag'), "the bag's find from this floor stayed behind");
}

console.log(fails ? `${fails} FAILED` : 'all ok');
process.exit(fails ? 1 : 0);
