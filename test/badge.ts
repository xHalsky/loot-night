// The "!" on a hero's portrait (B3, #353): it shows only when the bag holds an upgrade for that hero, by the exact test as the bag's
// green arrow (`upgradesHero`), so the two always agree. A seeded run of gear churn: random drops into the bag (some unidentified,
// maps and feathers among them), random equips, a hero down now and then. After every change, for every hero:
//   badge(hero) = the bag has an item that raises HIS power (recomputed here, apart from the rule), never for a downed hero;
//   the arrow on any bag cell = an upgrade for someone, and some portrait has a "!" exactly when a cell shows an arrow
//   (a downed hero's own upgrades aside: his arrow stays, his "!" does not, #235).
// Run: SEED=1 npx tsx --import ./test/seed.mjs test/badge.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { S, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { genItem, itemEntry, mapEntry, featherEntry } from '../src/systems/loot';
import { ensureParty } from '../src/systems/positions';
import { canWear } from '../src/systems/gear';
import { heroPower } from '../src/systems/stats';
import { equipItemOn, trashItem } from '../src/systems/bag';
import { bagUpgradeFor, isUpgradeForSomeone } from '../src/systems/boys';

let quiet = 0, fail = 0, checks = 0, badges = 0, arrows = 0, disagreeOld = 0;
const ok = (c: boolean, what: string) => { checks++; if (!c) { fail++; if (fail < 12) console.log('FAIL ' + what); } };
S.g = initialState(); S.g.day = 3; S.g.realLifeOff = true; startNight(); S.g.howto = false; ensureParty();
for (const h of S.g.heroes) h.level = 6;
const rnd = () => Math.random();

const own = (it: any, h: any) => it.identified && canWear(h, it) && heroPower(h, { [it.slot]: it }) > heroPower(h);   // the rule, written out again
function agree(tag: string) {
  const g = S.g, cells = g.bag.filter(e => e.kind === 'item');
  let anyArrow = false, anyBadge = false;
  for (const e of cells) if (isUpgradeForSomeone((e as any).item)) anyArrow = true;
  for (const h of g.heroes) {
    const want = !h.downed && cells.some(e => own((e as any).item, h)), got = bagUpgradeFor(h);
    ok(got === want, `${tag}: ${h.id} badge ${got}, bag says ${want}`);
    if (got) { anyBadge = true; badges++; }
    // the old rule, to count where it disagreed: a hero under 85% of the party's best
    const powers = g.heroes.map(x => heroPower(x)), best = Math.max(...powers);
    if ((!h.downed && best > 0 && heroPower(h) < best * 0.85) !== got) disagreeOld++;
  }
  if (anyArrow) arrows++;
  const downedOnly = g.heroes.every(h => !h.downed || !cells.some(e => own((e as any).item, h)));   // no arrow rests on a downed hero alone
  if (downedOnly) ok(anyArrow === anyBadge, `${tag}: some arrow on a cell = some "!" on a portrait (${anyArrow}, ${anyBadge})`);
  // a held bag entry: its cell shows no arrow, so it does not count
  const first = cells[0] as any;
  if (first) { const held = bagUpgradeFor(g.heroes[0], first.id); ok(!held || cells.some(e => e.id !== first.id && own((e as any).item, g.heroes[0])), `${tag}: the lifted item does not count`); }
}

for (let step = 0; step < 400; step++) {
  const g = S.g, r = rnd();
  if (r < 0.5 && g.bag.length < g.bagSize) { const it = genItem(1 + Math.floor(rnd() * 9), 0, rnd() < 0.2 ? 1 : 0); if (rnd() < 0.15) it.identified = false; g.bag.push(itemEntry(it)); }
  else if (r < 0.55 && g.bag.length < g.bagSize) g.bag.push(rnd() < 0.5 ? mapEntry(2) : featherEntry());
  else if (r < 0.8 && g.bag.length) { const e = g.bag[Math.floor(rnd() * g.bag.length)]; if (e.kind === 'item') equipItemOn(e.id, Math.floor(rnd() * g.heroes.length)); }   // an equip: his power moves, the bag swaps
  else if (r < 0.9 && g.bag.length) trashItem({ bag: g.bag[Math.floor(rnd() * g.bag.length)].id }, false);
  else if (r < 0.95) {   // tidy up: everyone puts on what raises him, what helps no one goes in the bin; the badges must go out
    for (let k = 0; k < 40; k++) { let did = false; for (let i = 0; i < g.heroes.length; i++) { const e = g.bag.find(b => b.kind === 'item' && own(b.item, g.heroes[i])); if (e) { equipItemOn(e.id, i); did = true; } } if (!did) break; }
    for (const e of [...g.bag]) if (e.kind === 'item' && !isUpgradeForSomeone(e.item)) trashItem({ bag: e.id }, false);
    if (!g.bag.some(e => e.kind === 'item' && g.heroes.some(h => own(e.item, h)))) { quiet++; ok(g.heroes.every(h => !bagUpgradeFor(h)), 'tidied: no "!" anywhere'); }
  }
  else { const h = g.heroes[Math.floor(rnd() * g.heroes.length)]; h.downed = !h.downed; }   // a hero goes down or is revived
  agree('step ' + step);
}
for (const h of S.g.heroes) h.downed = false;
agree('end');
console.log(`${checks} checks over 400 steps; "!" shown ${badges} times, an arrow somewhere on ${arrows} steps; the old rule (85% of the best) disagreed ${disagreeOld} times`);
ok(badges > 20 && arrows > 20 && quiet > 5, `the run showed both, and a bag with no upgrade ${quiet} times`);
console.log(fail ? `${fail} FAILED` : 'badge.ts: all ok');
process.exit(fail ? 1 : 0);
