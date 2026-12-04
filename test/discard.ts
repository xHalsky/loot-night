// Discard by dragging onto the fight, and the T key (#257): the rules (the drag and the key are test/discard.py's).
// Run: npx tsx test/discard.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { S, N, initialState, type Item } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { genItem, itemEntry, takeDrop } from '../src/systems/loot';
import { discardItem, discardYes, discardKeep, closeSelection, trashItem } from '../src/systems/bag';
import { popView } from '../src/render/itemCard';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const fresh = () => { S.g = initialState(); startNight(); const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.log.length = 0; return n; };
const add = (r: Item['rarity'], over: Partial<Item> = {}) => { const it: Item = { ...genItem(4, 0), rarity: r, identified: true, locked: false, ...over }; S.g.bag.push({ kind: 'item', id: it.id, item: it }); return it; };
const lines = () => N().log.filter(l => /^Discarded/.test(l.text));

let n = fresh();
// common, uncommon, rare: destroyed at once, one feed line, nothing on the floor
for (const r of ['common', 'uncommon', 'rare'] as const) {
  n = fresh(); const it = add(r), before = S.g.bag.length;
  ok(discardItem(it.id) === 'gone' && S.g.bag.length === before - 1, `${r}: destroyed at once`);
  ok(lines().length === 1 && lines()[0].text === `Discarded: ${it.name}.` && /^#[0-9a-f]{6}$/i.test(lines()[0].color), `${r}: one feed line in its colour`);
  ok(n.floorLoot.length === 0 && n.dropQueue.length === 0 && n.dropPopup === null, `${r}: never a floor drop, no hold`);
  ok(!/Destroyed/.test(n.log.map(l => l.text).join('|')), `${r}: not the trash can's line`);
}
// epic, legendary and unidentified ask first and stay
for (const [r, idn] of [['epic', true], ['legendary', true], ['common', false]] as const) {
  n = fresh(); const it = add(r, { identified: idn }), before = S.g.bag.length;
  ok(discardItem(it.id) === 'ask' && n.discardAsk === it.id && S.g.bag.length === before, `${r}${idn ? '' : ' unidentified'}: asks, the item stays`);
  const pv = popView();
  ok(!!pv && pv.lines.some(l => l[1] === 'Discard?') && pv.buttons.some(b => b.act === 'discardYes') && pv.buttons.some(b => b.act === 'discardKeep'), `${r}: the card has Discard and Keep`);
  discardKeep(); ok(n.discardAsk == null && S.g.bag.length === before && popView() === null, `${r}: Keep keeps it`);
  discardItem(it.id); closeSelection(); ok(n.discardAsk == null && S.g.bag.length === before, `${r}: the grey cross is Keep`);
  discardItem(it.id); discardYes(); ok(S.g.bag.length === before - 1 && lines().length === 1 && n.discardAsk == null, `${r}: Discard destroys it, one feed line`);
}
// locked: refused, even common
n = fresh(); { const it = add('common', { locked: true }), before = S.g.bag.length;
  ok(discardItem(it.id) === 'locked' && S.g.bag.length === before && n.discardAsk == null && lines().length === 0, 'locked: refused, nothing changes, no card'); }
// locked while the card was open
n = fresh(); { const it = add('epic'); discardItem(it.id); it.locked = true; discardYes(); ok(S.g.bag.some(e => e.id === it.id), 'locked while the card was open: Discard refuses'); }
// a map and a feather have no rarity here: at once
n = fresh(); S.g.bag.push({ kind: 'map', id: 'm1', map: 'vault' as never }, { kind: 'feather', id: 'f1' } as never);
ok(discardItem('m1') === 'gone' && discardItem('f1') === 'gone' && n.discardAsk == null && lines().length === 2, 'maps and feathers go at once');
// worn gear: by rarity, the hero keeps his share of HP
n = fresh(); { const h = S.g.heroes[0], it = genItem(4, 0); it.rarity = 'common'; it.identified = true; it.locked = false; it.slot = 'ring'; h.gear.ring = it; h.hp = Math.max(1, Math.floor(h.hp * 0.5));
  ok(discardItem(it.id) === 'gone' && !h.gear.ring && h.hp >= 1, 'worn common ring: destroyed'); }
n = fresh(); { const h = S.g.heroes[0], it = genItem(4, 0); it.rarity = 'epic'; it.identified = true; it.locked = false; it.slot = 'ring'; h.gear.ring = it;
  ok(discardItem(it.id) === 'ask' && !!h.gear.ring, 'worn epic ring: asks, stays on'); }
// the item is gone while the card is open: the card closes by itself
n = fresh(); { const it = add('epic'); discardItem(it.id); S.g.bag = S.g.bag.filter(e => e.id !== it.id); ok(popView() === null && n.discardAsk == null, 'the item left: the card closes'); }
// the trash can is as it was: its own line, no confirm for an epic
n = fresh(); { const it = add('epic'); ok(trashItem({ bag: it.id }) && /^Destroyed /.test(n.log[n.log.length - 1].text) && n.discardAsk == null, 'the trash can: its own line, no question'); }
// bag full with a floor drop waiting: discarding frees a slot, the floor item is taken as usual, its hold keeps running
n = fresh(); n.location = 'dungeon'; n.phase = 'walk';
{ while (S.g.bag.length < S.g.bagSize) add('common'); const victim = S.g.bag[0].id, floor = itemEntry(genItem(4, 2));
  n.floorLoot.push({ entry: floor, x: 200, t: 5, hold: { left: 3, max: 5 } } as never);
  ok(!takeDrop(floor.id), 'the full bag refuses the floor item');
  ok(discardItem(victim) === 'gone' && n.floorLoot.length === 1 && n.floorLoot[0].hold?.left === 3, 'discarding frees a slot and leaves the floor item and its hold timer alone');
  ok(takeDrop(floor.id) && n.floorLoot.length === 0, 'then the floor item is taken as usual'); }
console.log(fails ? `FAIL ${fails}` : 'PASS'); process.exit(fails ? 1 : 0);
