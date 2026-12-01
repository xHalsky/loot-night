// Gold sinks (#221): the Merchant gambles (a slot you pick, whose class gear, at your record depth, the gamble's own
// odds, epics and legendaries unidentified, the price, a full bag or too little gold refused) and the Salvage Forge
// rerolls one line (the price by rarity and level, climbing per item; the old line and two new ones; the first line keeps
// its stat, a minus stays a minus, no stat twice). Also: the sink's size against what a gamble sells back for.
// npx tsx --import ./test/seed.mjs test/sinks.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, RARITIES, initialState, type Item } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { genItem, itemEntry } from '../src/systems/loot';
import { gamble, gamblePrice, gambleLevel, gambleBlocked, setGambleFor, rerollCost, rerollLine, rerollKeep, canReroll } from '../src/systems/sinks';
import { openService, setServiceMode, servicePick, serviceApplies } from '../src/systems/town';
import { vendorValue } from '../src/systems/town';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
function setup() { S.g = initialState(); S.g.day = 2; S.g.realLifeOff = true; startNight(); S.g.howto = false; S.g.bag = []; return N(); }

// ---- gambling
let n = setup();
S.g.record = 10;
ok(gambleLevel() === 10, 'a gamble rolls at your record depth');
ok(gamblePrice() === T.GAMBLE_PRICE_BASE + T.GAMBLE_PRICE_PER_ILVL * 10, `its price: ${gamblePrice()} g at floor 10`);
S.g.gold = 10; ok(!!gambleBlocked() && gamble('ring') === null && S.g.bag.length === 0, 'too little gold: refused, nothing taken');
S.g.gold = 1e6; const c0 = n.clock;
setGambleFor('mage');
const w = gamble('weapon')!;
ok(!!w && w.slot === 'weapon' && w.cls === 'mage' && w.ilvl === 10, `a weapon for the mage, floor 10 (${w.name})`);
ok(S.g.gold === 1e6 - gamblePrice() && n.clock === c0 + T.GAMBLE_MIN && S.g.bag.length === 1 && !S.g.bag[0].run, 'paid, the time taken, in the bag and banked');
const r = gamble('ring')!; ok(r.slot === 'ring' && !r.cls, 'a ring fits anyone (no class)');
// odds over many gambles; every slot honoured; epics and legendaries unidentified; legendaries only where one fits
S.g.bagSize = 1e6; const tally = [0, 0, 0, 0, 0]; let slotsOk = true, idOk = true, sold = 0, k = 2000;
for (let i = 0; i < k; i++) {
  const sl = (['weapon', 'helm', 'armor', 'boots', 'ring', 'trinket'] as const)[i % 6], it = gamble(sl)!;
  tally[RARITIES.indexOf(it.rarity)]++;
  if (it.slot !== sl) slotsOk = false;
  if (it.identified !== (RARITIES.indexOf(it.rarity) < 3)) idOk = false;
  sold += vendorValue(it.id);
}
ok(slotsOk, 'every gamble is the slot asked for');
ok(idOk, 'epics and legendaries come unidentified, the rest identified');
ok(tally[0] === 0, 'never a common');
const epicUp = (tally[3] + tally[4]) / k, want = T.GAMBLE_ODDS[3] + T.GAMBLE_ODDS[4];
ok(Math.abs(epicUp - want) < 0.04, `epic or better ${(epicUp * 100).toFixed(1)}% (odds ${(want * 100).toFixed(0)}%; a helm or boots can't be legendary, so those roll epic)`);
const back = sold / k / gamblePrice();
ok(back > 0.25 && back < 0.6, `a gamble sells back for ${Math.round(back * 100)}% of its price on average: a sink`);
S.g.bag = []; S.g.bagSize = 1; S.g.bag.push(itemEntry(genItem(5))); ok(gambleBlocked() === 'Your bag is full.' && gamble('ring') === null, 'a full bag: refused');

// ---- the Forge's reroll
n = setup(); S.g.gold = 1e6;
const it: Item = genItem(10, 2); it.identified = true; S.g.bag.push(itemEntry(it));
const plain: Item = { ...genItem(10), rarity: 'common', affixes: [], identified: true }; S.g.bag.push(itemEntry(plain));
openService('forge'); ok(n.svcMode === 'salvage', 'the Forge opens on Salvage');
setServiceMode('reroll'); ok(n.svcMode === 'reroll', '...Reroll is its second page');
ok(serviceApplies('forge', S.g.bag[0]) && !serviceApplies('forge', S.g.bag[1]) && !canReroll(plain), 'an item with lines can be rerolled; one without (a common) cannot');
it.locked = true; ok(serviceApplies('forge', S.g.bag[0]), '...locked too: nothing is lost'); it.locked = false;
servicePick(it.id); ok(n.svcPick?.[0] === it.id, 'one item picked');
const cost0 = rerollCost(it);
ok(cost0 === Math.round(T.REROLL_BASE[RARITIES.indexOf(it.rarity)] * (1 + T.REROLL_PER_ILVL * 10)), `a ${it.rarity} at floor 10: ${cost0} g`);
const before = { ...it.affixes[1] }, g0 = S.g.gold;
rerollLine(it.id, 1);
ok(S.g.gold === g0 - cost0 && it.rerolls === 1 && !!n.reroll && n.reroll.options.length === 3, 'paid: the old line and two new ones to pick from');
ok(n.reroll!.options[0].stat === before.stat && n.reroll!.options[0].amount === before.amount, '...the first is the old line');
ok(JSON.stringify(n.reroll!.options[1]) !== JSON.stringify(n.reroll!.options[2]), '...the two new rolls differ');
ok(rerollCost(it) === Math.round(cost0 * T.REROLL_STEP), `the next reroll of this item costs ${rerollCost(it)} g (x${T.REROLL_STEP})`);
rerollLine(it.id, 0); ok(S.g.gold === g0 - cost0, 'no second reroll while one waits for its pick');
const pickNew = { ...n.reroll!.options[1] }; rerollKeep(1);
ok(it.affixes[1].stat === pickNew.stat && it.affixes[1].amount === pickNew.amount && !n.reroll, 'a new line taken');
rerollLine(it.id, 1); const old = { ...it.affixes[1] }; rerollKeep(0); ok(it.affixes[1].amount === old.amount, 'the old line kept: the gold is spent anyway');
// rules of a new line, over many rolls
let mainOk = true, minusOk = true, dupOk = true;
for (let i = 0; i < 300; i++) {
  const x = genItem(8, 2); x.identified = true; S.g.bag = [itemEntry(x)]; x.rerolls = 0;
  const main = x.affixes[0].stat, minus = x.affixes.findIndex(a => a.amount < 0);
  rerollLine(x.id, 0); if (n.reroll!.options.some(o => o.stat !== main)) mainOk = false; rerollKeep(1);
  if (minus > 0) { rerollLine(x.id, minus); if (n.reroll!.options.some(o => o.amount >= 0)) minusOk = false; rerollKeep(2); }
  if (x.affixes.length > 1) { rerollLine(x.id, 1); rerollKeep(1); }
  if (new Set(x.affixes.map(a => a.stat)).size !== x.affixes.length) dupOk = false;
}
ok(mainOk, 'the first line keeps its stat');
ok(minusOk, 'a minus line stays a minus');
ok(dupOk, 'no stat twice on an item');
console.log(fail ? `${fail} FAILED` : 'all passed');
process.exit(fail ? 1 : 0);
