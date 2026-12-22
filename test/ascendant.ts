// The Ascendant tier (E1, #534): never rolled, each hero's own weapon at 1.5x the best legendary, kept for good, and its two rules at
// work: the ultimate ready at every fight's start; Bash the row, Backstab twice, Fire burning, Mend's Ward. npx tsx test/ascendant.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState, RARITIES, rarityIdx, type HeroId } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { travelToDungeon } from '../src/systems/dungeon';
import { genItem, genAscendant, statBase, itemEntry, toggleLock, isLocked } from '../src/systems/loot';
import { RARITY_MULT } from '../src/data/items';
import { ASCENDANTS, ASC_ORDER } from '../src/data/ascendant';
import { itemPower } from '../src/systems/stats';
import { canWear, ascOn } from '../src/systems/gear';
import { ensureParty, heroById } from '../src/systems/positions';
import { spawnBattle, spawnCurioFight, queueAbility, updateBattle } from '../src/systems/battle';
import { TROLL } from '../src/data/curios';
import { trashItem, discardItem } from '../src/systems/bag';
import { canReroll } from '../src/systems/sinks';
import { serviceApplies } from '../src/systems/town';
let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const H = (id: HeroId) => heroById(id)!, I = (id: HeroId) => S.g.heroes.indexOf(H(id));
function party() {
  S.g = initialState(); S.g.day = 6; S.g.realLifeOff = true; startNight(); S.g.howto = false; ensureParty(); for (const h of S.g.heroes) { h.level = 8; h.gear = {}; }
  S.g.trees = Object.fromEntries(S.g.heroes.map(h => [h.id, ['g1', 'g2', 's2', 'm1', 'm2', 'm3', 'ult']])); travelToDungeon(); N().monitor = 'rpg'; N().switching = null; N().action = 'none'; N().tired = 0;
}
const fight = (hp = 1e6) => { const n = N(); n.location = 'dungeon'; n.floor = 8; spawnBattle(8, false, false); n.phase = 'battle'; n.enemies.sort((a, b) => a.slot - b.slot); /* front to back: a caster rolled first stands behind but leads the list (#545) */ for (const e of n.enemies) { e.enter = 0; e.shield = false; e.per = undefined; e.maxHp = e.hp = hp; e.atk = 0; e.defId = 'skeleton'; } };
const wear = (id: HeroId, on = true) => { if (on) H(id).gear.weapon = genAscendant(id, 8); else delete H(id).gear.weapon; };

party();
const got = new Set<string>(); for (let i = 0; i < 20000; i++) got.add(genItem(30, i % 5).rarity);
ok(!got.has('ascendant') && !RARITIES.includes('ascendant') && rarityIdx('ascendant') === 5, 'never rolled: 20000 drops at floor 30, none');
for (const id of ASC_ORDER) {
  const it = genAscendant(id, 8), best = statBase('atk', 8) * RARITY_MULT.legendary * 1.15;
  ok(it.name === ASCENDANTS[id].name && it.slot === 'weapon' && canWear(H(id), it) && ASC_ORDER.filter(o => o !== id).every(o => !canWear(H(o), it)), `${it.name}: a weapon, ${id}'s only`);
  ok(Math.abs(it.affixes[0].amount / best - 1.5) < 0.02 && Math.abs(itemPower(it) / (T.POWER_PER_ILVL * 8 * RARITY_MULT.legendary) - 1.5) < 0.01 && it.affixes.every(a => a.amount > 0), `${it.name}: 1.5x the best legendary's attack and power (${itemPower(it)}), no downside`);
}
// kept for good
S.g.bag = [itemEntry(genAscendant('knight', 8))]; const id0 = S.g.bag[0].id;
toggleLock(id0); ok(isLocked(id0), 'the lock key never unlocks it');
trashItem({ bag: id0 }); discardItem(id0); ok(S.g.bag.length === 1, 'the trash can and a discard refuse it');
ok(!serviceApplies('merchant', S.g.bag[0]) && !serviceApplies('forge', S.g.bag[0]) && !serviceApplies('auction', S.g.bag[0]) && S.g.bag[0].kind === 'item' && !canReroll(S.g.bag[0].item), 'the Merchant, the Forge (melt and reroll) and the auction never take it');
// rule one: the ultimate
for (const id of ASC_ORDER) {
  party(); wear(id); for (const h of S.g.heroes) h.ult = 0.2; fight();
  ok(H(id).ult === 1 && S.g.heroes.filter(h => h.id !== id).every(h => h.ult === 0.2), `${ASCENDANTS[id].name}: ${ASCENDANTS[id].ult} ready at a fight's start, nobody else's`);
}
party(); wear('knight'); H('knight').ult = 0; spawnCurioFight(TROLL); ok(H('knight').ult === 1, "a curio's fight too");
party(); H('mage').gear.weapon = genAscendant('knight', 8); H('mage').ult = 0; fight(); ok(!ascOn('mage') && H('mage').ult === 0, "another hero's weapon does nothing for him");
party(); wear('knight'); H('knight').downed = true; H('knight').ult = 0; fight(); ok(H('knight').ult === 0, 'a downed hero gets no charge');
// rule two
const hurt = () => N().enemies.filter(e => e.hp < e.maxHp).length;
for (const on of [false, true]) {
  party(); wear('knight', on); fight(); const row = N().enemies.filter(e => e.slot <= 2).length; H('knight').cd = [0, 0, 0, 0];
  queueAbility(I('knight'), 1); ok(row >= 2 && hurt() === (on ? row : 1), `Bash ${on ? 'with' : 'without'} Halo-Breaker hits ${hurt()} (the front row holds ${row})`);
}
for (const on of [false, true]) {
  party(); wear('rogue', on); fight(); for (const h of S.g.heroes) h.atb = -1e9; H('rogue').cd = [0, 0, 0, 0]; let fx = 0; const seen = new Set<object>();
  queueAbility(I('rogue'), 1); for (let k = 0; k < 400 && H('rogue').strike; k++) { updateBattle(0.016); for (const j of N().juice) if (j.kind === 'stab' && !seen.has(j)) { seen.add(j); fx++; } }
  ok(fx === (on ? 4 : 2) && !H('rogue').strike, `Backstab ${on ? 'with' : 'without'} Last Feather: ${fx} stabs, then he is back`);
}
party(); wear('rogue'); fight(1); N().enemies.splice(1); N().reserve = []; for (const h of S.g.heroes) h.atb = -1e9; queueAbility(I('rogue'), 1); for (let k = 0; k < 400 && H('rogue').strike; k++) updateBattle(0.016);
ok(!H('rogue').strike, 'nobody left for the second strike: he comes back');
for (const on of [false, true]) {
  party(); wear('mage', on); fight(); H('mage').cd = [0, 0, 0, 0]; queueAbility(I('mage'), 1);
  ok(N().enemies.every(e => (e.burn ?? 0) > 0) === on, `Fire ${on ? 'with Corona leaves every enemy burning' : 'alone leaves nobody burning'}`);
  if (on) { const e = N().enemies[0], hit = e.maxHp - e.hp; ok(Math.abs(e.burn! * e.burnDps! / hit - T.ASC_BURN) < 0.02, `the burn is ${T.ASC_BURN} of the hit over ${T.ASC_BURN_SEC} s`); }
}
for (const on of [false, true]) { party(); wear('healer', on); fight(); N().ward = 0; H('healer').cd = [0, 0, 0, 0]; queueAbility(I('healer'), 1); ok((N().ward > 0) === on, `Mend ${on ? 'with The Choir raises Ward' : 'alone raises no Ward'}`); }
console.log(fail ? `${fail} FAILED` : 'PASS'); process.exit(fail ? 1 : 0);
