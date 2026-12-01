// Marching order (#52, 1.6) and Hixx (1.7) acceptance test: default orders and Hixx joining on night 2, home
// positions, the four auras, swaps (1 s without acting), Hook and Shove, EXECUTE by position, Smoke Bomb, Heist, Backstab, and
// when the line breakers come. npx tsx test/positions.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState, type Hero } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { travelToDungeon } from '../src/systems/dungeon';
import { updateBattle, spawnBattle, queueAbility } from '../src/systems/battle';
import { updateMeters } from '../src/systems/meters';
import { maxHp } from '../src/systems/stats';
import { swapHeroes, hookLine, shoveLine, outOfPosition, positionMult, auraTaken, auraCrit, auraCd, auraRegen, ensureParty, heroById } from '../src/systems/positions';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const order = () => S.g.heroes.map(h => h.id).join(',');
const H = (id: string) => heroById(id as any)!;
function night(n: number) { S.g = initialState(); S.g.day = n - 1; S.g.realLifeOff = true; S.g.trees = { knight: ['g1', 'g2', 's2'], rogue: ['g1', 'g2', 's2'], mage: ['g1', 'g2', 's2'], healer: ['g1', 'g2', 's2'] }; startNight(); S.g.howto = false; }
function fight(floor = 3) { travelToDungeon(); const n = N(); n.floor = floor; spawnBattle(floor, false, false); n.phase = 'battle'; }
function tick(sec: number, dt = 1 / 30) { for (let t = 0; t < sec; t += dt) { updateMeters(dt); updateBattle(dt); } }

// default order: Hixx from night 1 (#96); an old save without him gets him
night(1); ok(order() === 'knight,rogue,mage,healer', `night 1: ${order()}`);
ok(!N().log.some(l => l.text.startsWith('Hixx (Rogue) joined')), 'a new game: no "joined" line, he was always there');
S.g = initialState(); S.g.heroes = [S.g.heroes[0], S.g.heroes[3], S.g.heroes[2]]; S.g.heroes[0].level = 3; S.g.heroes[1].level = 2; S.g.heroes[2].level = 2; delete S.g.orderSet; startNight();   // an old save: knight, healer, mage
ok(order() === 'knight,rogue,mage,healer' && H('rogue').level === 2, `an old save gets Hixx at the lowest level and the default order: ${order()}, level ${H('rogue').level}`);
ok(N().log.some(l => l.text.startsWith('Hixx (Rogue) joined')), 'an old save: a feed line says Hixx joined');
swapHeroes(2, 3); ensureParty(); ok(order() === 'knight,rogue,healer,mage', `after that the order is the player's: ${order()}`);

// home positions and the 0.7
night(2);
ok(!S.g.heroes.some(outOfPosition), 'the default order is in position');
swapHeroes(0, 2);   // in town: free, no walk
ok(order() === 'mage,rogue,knight,healer' && !S.g.heroes.some(h => h.moving), `a swap in town is free: ${order()}`);
ok(outOfPosition(H('mage')) && positionMult(H('mage')) === T.OUT_OF_POSITION_MULT && outOfPosition(H('knight')), 'mage at position 1 and knight at position 3 are out of position (x0.7)');
swapHeroes(0, 2);

// auras
ok(auraTaken(H('rogue')) === 1 - T.AURA_KNIGHT_TAKEN && auraTaken(H('mage')) === 1, "the Knight's wall covers only the hero behind him");
ok(auraCrit(H('knight')) === T.AURA_ROGUE_CRIT && auraCrit(H('mage')) === 0, "Hixx's crit goes to the hero in front of him");
ok(auraCd(H('rogue')) === 1 - T.AURA_MAGE_CD && auraCd(H('knight')) === 1, "Hudzor's haste goes to the hero in front of him");
H('mage').hp = 10; H('knight').hp = 10; auraRegen(10, maxHp);
ok(H('mage').hp > 10 && H('knight').hp === 10, "Arkbishop's blessing: the mage in front regenerates, the knight two positions up does not");
H('rogue').downed = true; ok(auraCrit(H('knight')) === 0, 'a downed hero gives no aura'); H('rogue').downed = false;

// a swap in the dungeon: both walk for SWAP_SEC and don't act
night(2); for (const h of S.g.heroes) h.level = 5; fight();
const k = H('knight'), r = H('rogue');
swapHeroes(0, 1);
ok(k.moving === T.SWAP_SEC && r.moving === T.SWAP_SEC && !H('mage').moving, 'a swap: both heroes walk for SWAP_SEC, the others stay');
const atb0 = k.atb; queueAbility(S.g.heroes.indexOf(k), 1);
ok(N().taunt === 0, 'a hero walking to his position cannot cast'); tick(0.5); ok(k.atb === atb0, 'nor attack');
tick(0.6); ok(!k.moving && !r.moving, 'after SWAP_SEC they are in place');

// Hook and Shove
night(2); fight();
hookLine(); ok(order() === 'healer,knight,rogue,mage' && S.g.heroes.every(h => h.moving), `Hook: the last to the front, the others back one: ${order()}`);
night(2); fight();
shoveLine(); ok(order() === 'rogue,knight,mage,healer', `Shove: position 1 and 2 trade places: ${order()}`);

// EXECUTE names a position: whoever stands there takes it
night(2); for (const h of S.g.heroes) h.level = 8; travelToDungeon(); N().floor = 15; spawnBattle(15, true, false); N().phase = 'battle';
const bk = N().enemies.find(e => e.boss)!;
H('healer').hp = 20;   // the most hurt
bk.acts = T.EVICT_EVERY - 1; bk.atb = 99.9; tick(0.1);
ok(bk.evict === 3 && (bk.wind ?? 0) > 0, `EXECUTE targets position ${(bk.evict ?? -1) + 1} (Arkbishop's)`);
swapHeroes(3, 2);   // Arkbishop out, Hudzor in
const mageHp = H('mage').hp; tick(T.EVICT_WINDUP_SEC + 0.1);
ok(H('mage').hp < mageHp - maxHp(H('mage')) * 0.2, 'swapped in, Hudzor takes the EXECUTE');

// Smoke Bomb: about half the hits miss
night(2); for (const h of S.g.heroes) h.level = 5; fight(8);
N().enemies.forEach(e => { e.hp = e.maxHp = 1e9; e.atk = 1; }); N().smoke = 999; N().fx = [];
let misses = 0, hits = 0; const hp0 = new Map(S.g.heroes.map(h => [h, h.hp]));
for (let t = 0; t < 30; t += 1 / 30) { updateBattle(1 / 30); for (const f of N().fx) { if (f.t === 1 && f.text === 'miss') misses++; if (f.t === 1 && /^-\d/.test(f.text) && f.x < 150) hits++; f.t = 0.99; } }
ok(misses > 0 && Math.abs(misses / (misses + hits) - T.SMOKE_MISS) < 0.15, `Smoke Bomb: ${misses} misses, ${hits} hits`);
void hp0;

// Heist: every kill drops
night(2); fight(4); N().heist = 99; N().floorLoot = [];
const kills = N().enemies.length; N().enemies.forEach(e => { e.hp = 0; }); updateBattle(0.01);
ok(N().floorLoot.length >= kills, `Heist: ${kills} kills, ${N().floorLoot.length} drops`);

// Backstab: x2 on a Staggered enemy (and spends the mark)
night(2); for (const h of S.g.heroes) h.level = 5; fight(2);
const e0 = N().enemies[0]; e0.hp = e0.maxHp = 1e9; e0.armor = 0; e0.atk = 0; N().tired = 0;
N().enemies.slice(1).forEach(e => { e.hp = 0; e.maxHp = 0; }); N().reserve = [];   // Backstab goes for the most hurt (#228): leave him one
S.g.heroes.forEach(h => { if (h.id !== 'rogue') h.downed = true; });   // nobody else hits it
const strike = () => { const r0 = H('rogue'); r0.cd[1] = 0; r0.atb = 0; queueAbility(S.g.heroes.indexOf(r0), 1); for (let k = 0; k < 90 && r0.strike; k++) { r0.atb = 0; updateBattle(1 / 60); } };
let plain = 0, stag = 0;
for (let i = 0; i < 40; i++) { const b = e0.hp; strike(); plain += b - e0.hp; }
for (let i = 0; i < 40; i++) { e0.marks = { stagger: 5 }; const b = e0.hp; strike(); stag += b - e0.hp; }
S.g.heroes.forEach(h => { h.downed = false; });
ok(Math.abs(stag / plain - T.MARK_STAGGER_BACKSTAB) < 0.25 && !e0.marks?.stagger, `Backstab on Staggered: x${(stag / plain).toFixed(2)}, the mark is spent`);

// line breakers: none before LINE_BREAK_FROM, none with the boss, about LINE_BREAK_CHANCE after
night(2); travelToDungeon();
let early = 0, late = 0, boss = 0;
for (let i = 0; i < 300; i++) {
  spawnBattle(T.LINE_BREAK_FROM - 1, false, false); early += +[...N().enemies, ...N().reserve].some((e: any) => e.defId === 'ghoul' || e.defId === 'brute');
  spawnBattle(T.LINE_BREAK_FROM + 2, false, false); late += +[...N().enemies, ...N().reserve].some((e: any) => e.defId === 'ghoul' || e.defId === 'brute');
  spawnBattle(10, true, false); boss += +[...N().enemies, ...N().reserve].some((e: any) => e.defId === 'ghoul' || e.defId === 'brute');
}
ok(early === 0 && boss === 0 && Math.abs(late / 300 - T.LINE_BREAK_CHANCE) < 0.08, `line breakers: floor ${T.LINE_BREAK_FROM - 1} ${early}/300, floor ${T.LINE_BREAK_FROM + 2} ${late}/300, boss ${boss}/300`);

console.log(fail ? `${fail} failed` : 'all passed');
process.exit(fail ? 1 : 0);
