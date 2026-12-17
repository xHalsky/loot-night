// Marching order (#52, 1.6) and Hixx (1.7) acceptance test: default orders and Hixx joining on night 2, front and back (#318:
// every pair at the front, the three-hero save, the tree node, Martyr), swaps (1 s without acting), Hook and Shove, EXECUTE by position, Smoke Bomb, Heist, Backstab, and
// when the line breakers come. npx tsx test/positions.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState, type Hero } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { travelToDungeon } from '../src/systems/dungeon';
import { updateBattle, spawnBattle, queueAbility } from '../src/systems/battle';
import { updateMeters } from '../src/systems/meters';
import { maxHp } from '../src/systems/stats';
import { swapHeroes, hookLine, shoveLine, zoneOf, zoneOn, zoneTaken, zoneDmg, zoneSkill, zoneCrit, zoneCd, zoneRegen, martyr, zoneMove, zoneLines, ensureParty, heroById } from '../src/systems/positions';
import { HERO_NAME } from '../src/data/heroes';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const order = () => S.g.heroes.map(h => h.id).join(',');
const H = (id: string) => heroById(id as any)!;
function night(n: number) { S.g = initialState(); S.g.day = Math.max(n - 1, 2); S.g.realLifeOff = true; S.g.trees = { knight: ['g1', 'g2', 's2'], rogue: ['g1', 'g2', 's2'], mage: ['g1', 'g2', 's2'], healer: ['g1', 'g2', 's2'] }; startNight(); S.g.howto = false; }
function fight(floor = 3) { travelToDungeon(); const n = N(); n.floor = floor; spawnBattle(floor, false, false); n.phase = 'battle'; }
function tick(sec: number, dt = 1 / 30) { for (let t = 0; t < sec; t += dt) { updateMeters(dt); updateBattle(dt); } }

// default order: Hixx from night 1 (#96); an old save without him gets him
night(1); ok(order() === 'knight,rogue,mage,healer', `night 1: ${order()}`);
ok(!N().log.some(l => l.text.startsWith('Hixx (Rogue) joined')), 'a new game: no "joined" line, he was always there');
S.g = initialState(); S.g.heroes = [S.g.heroes[0], S.g.heroes[3], S.g.heroes[2]]; S.g.heroes[0].level = 3; S.g.heroes[1].level = 2; S.g.heroes[2].level = 2; delete S.g.orderSet; startNight();   // an old save: knight, healer, mage
ok(order() === 'knight,rogue,mage,healer' && H('rogue').level === 2, `an old save gets Hixx at the lowest level and the default order: ${order()}, level ${H('rogue').level}`);
ok(N().log.some(l => l.text.startsWith('Hixx (Rogue) joined')), 'an old save: a feed line says Hixx joined');
swapHeroes(2, 3); ensureParty(); ok(order() === 'knight,rogue,healer,mage', `after that the order is the player's: ${order()}`);

// front and back (#318): spots 1 and 2 the front, 3 and 4 the back; each hero's bonus for his zone, none while he is down
night(2);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** What each hero's bonuses do right now, read through the rule functions (not through zoneOn alone). */
function effects() {
  const k = H('knight'), r = H('rogue'), m = H('mage'), back = S.g.heroes.find(h => zoneOf(h) === 'back' && h.id !== 'knight')!;
  return {
    holdTheLine: zoneOn('knight', 'front') && near(zoneTaken(k), 1 - T.ZONE_KNIGHT_FRONT_TAKEN),
    rearguard: near(zoneTaken(back), 1 - T.ZONE_KNIGHT_BACK_TAKEN),
    cutthroat: near(zoneDmg(r), 1 + T.ZONE_ROGUE_FRONT_DMG),
    lookout: S.g.heroes.every(h => zoneCrit(h) === T.ZONE_ROGUE_BACK_CRIT),
    pointBlank: near(zoneSkill(m), 1 + T.ZONE_MAGE_FRONT_SKILL) && zoneTaken(m) > 1,
    focus: S.g.heroes.every(h => near(zoneCd(h), 1 - T.ZONE_MAGE_BACK_CD)),
    martyr: zoneOn('healer', 'front'), sanctuary: zoneOn('healer', 'back'),
  };
}
const FRONT: Record<string, string> = { knight: 'holdTheLine', rogue: 'cutthroat', mage: 'pointBlank', healer: 'martyr' };
const BACK: Record<string, string> = { knight: 'rearguard', rogue: 'lookout', mage: 'focus', healer: 'sanctuary' };
const ids = ['knight', 'rogue', 'mage', 'healer'];
for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
  const fr = [ids[i], ids[j]], bk = ids.filter(x => !fr.includes(x));
  S.g.heroes = [...fr, ...bk].map(id => H(id));
  const e = effects() as Record<string, boolean>;
  const want = new Set([...fr.map(x => FRONT[x]), ...bk.map(x => BACK[x])]);
  const right = Object.keys(e).every(key => e[key] === want.has(key));
  ok(right, `front ${fr.join(' + ')}: ${[...want].join(', ')} on, the rest off` + (right ? '' : ' ' + JSON.stringify(e)));
}
S.g.heroes = ['knight', 'rogue', 'mage', 'healer'].map(id => H(id));
ok(S.g.heroes.map(zoneOf).join(',') === 'front,front,back,back', 'the default order: knight and rogue at the front, mage and priest at the back');
// the three-hero save: front spots 1 and 2, back spot 3
{ const keep = S.g.heroes; S.g.heroes = [H('knight'), H('healer'), H('mage')];
  ok(zoneOf(H('mage')) === 'back' && zoneOf(H('healer')) === 'front' && zoneOn('mage', 'back') && zoneOn('healer', 'front') && !zoneOn('rogue', 'back') && zoneCrit(H('knight')) === 0, 'three heroes: spots 1 and 2 the front, spot 3 the back; the missing rogue gives nothing');
  S.g.heroes = keep; }
// a downed hero gives nothing
H('rogue').downed = true; ok(!zoneOn('rogue', 'front') && near(zoneDmg(H('rogue')), 1), 'a downed rogue: no Cutthroat'); H('rogue').downed = false;
S.g.heroes = [H('knight'), H('healer'), H('mage'), H('rogue')];
H('rogue').downed = true; ok(S.g.heroes.every(h => zoneCrit(h) === 0), 'a downed rogue at the back: no Lookout for anyone'); H('rogue').downed = false;
H('mage').downed = true; ok(S.g.heroes.every(h => zoneCd(h) === 1), 'a downed mage: no Focus'); H('mage').downed = false;
// Sanctuary: every living hero regenerates, the downed do not
S.g.heroes = ['knight', 'rogue', 'mage', 'healer'].map(id => H(id));
for (const h of S.g.heroes) h.hp = 10; H('rogue').downed = true; H('rogue').hp = 0;
zoneRegen(1, maxHp);
ok(near(H('knight').hp, 10 + maxHp(H('knight')) * T.ZONE_PRIEST_BACK_REGEN) && near(H('healer').hp, 10 + maxHp(H('healer')) * T.ZONE_PRIEST_BACK_REGEN) && H('rogue').hp === 0, 'Sanctuary: every living hero regenerates, the downed one does not');
H('rogue').downed = false;
// Martyr: the others share 30% of his hit; never him, never the downed
S.g.heroes = [H('healer'), H('knight'), H('rogue'), H('mage')];
for (const h of S.g.heroes) h.hp = 10; H('mage').downed = true; H('mage').hp = 0;
martyr(H('healer'), 100, maxHp);
ok(near(H('knight').hp, 10 + 15) && near(H('rogue').hp, 10 + 15) && H('healer').hp === 10 && H('mage').hp === 0 && H('mage').downed, `Martyr: 30 HP split between the two living others (15 each), not him, not the downed (${H('knight').hp}, ${H('rogue').hp}, ${H('healer').hp}, ${H('mage').hp})`);
martyr(H('knight'), 100, maxHp); ok(near(H('rogue').hp, 25), "Martyr: only his own hits count");
H('mage').downed = false;
S.g.heroes = ['knight', 'rogue', 'mage', 'healer'].map(id => H(id));
for (const h of S.g.heroes) h.hp = maxHp(h);
// the cards: two lines, the active one with the +, never another hero's name
{ const L = zoneLines(H('knight'));
  ok(L[0][0] === '+' && L[0][1] === 'At the front: he takes 25% less damage.' && L[1][0] !== '+' && L[1][1] === 'At the back: heroes in spots 3 and 4 take 20% less damage.' && L[2][1] === 'Spot 1 of 4. Drag him onto another hero to swap them.', `the knight's card: ${JSON.stringify(L)}`);
  const all = S.g.heroes.flatMap(h => zoneLines(h).map(l => l[1])).join(' | ');
  ok(!Object.values(HERO_NAME).some(nm => all.includes(nm)), 'no card line names a hero');
  ok(!/—/.test(all) && !/rank|position number/i.test(all), 'no em dash, no "rank"');
  H('rogue').downed = true; const D = zoneLines(H('rogue')); ok(D.every(l => l[0] !== '+') && D.some(l => l[1] === "Down: no bonus until he's back up."), 'downed: no line active, "Down: no bonus until he\'s back up."'); H('rogue').downed = false; }
swapHeroes(0, 2);   // in town: free, no walk
ok(order() === 'mage,rogue,knight,healer' && !S.g.heroes.some(h => h.moving), `a swap in town is free: ${order()}`);
ok(zoneOn('mage', 'front') && zoneOn('knight', 'back') && H('mage').zflash === T.ZONE_FLASH_SEC && H('knight').zflash === T.ZONE_FLASH_SEC && !H('rogue').zflash, 'a swap across zones: both bonuses flip and both marks flash; the others do not');
swapHeroes(0, 2);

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
{ const seq = zoneMove.seq;
hookLine(); ok(order() === 'healer,knight,rogue,mage' && S.g.heroes.every(h => h.moving), `Hook: the last to the front, the others back one: ${order()}`);
ok(zoneOn('healer', 'front') && !zoneOn('healer', 'back') && zoneOn('rogue', 'back') && !zoneOn('rogue', 'front') && zoneOn('mage', 'back') && zoneOn('knight', 'front') && zoneMove.seq === seq + 2, 'Hook: in the same frame the priest has Martyr and the rogue Lookout (two heroes changed zone)'); }
night(2); fight();
{ const seq = zoneMove.seq;
shoveLine(); ok(order() === 'rogue,knight,mage,healer', `Shove: position 1 and 2 trade places: ${order()}`);
ok(zoneOn('rogue', 'front') && zoneOn('knight', 'front') && zoneMove.seq === seq, 'Shove: spots 1 and 2 are both the front, no zone changes'); }
night(2); fight(); swapHeroes(0, 2); swapHeroes(1, 3); for (const h of S.g.heroes) h.moving = undefined;   // mage, healer, knight, rogue
{ const seq = zoneMove.seq; shoveLine(); ok(order() === 'healer,mage,knight,rogue' && zoneMove.seq === seq && zoneOn('healer', 'front'), 'Shove inside the front: the bonuses stay'); }
night(2); fight(); S.g.heroes = [H('knight'), H('rogue'), H('mage')];   // a three-hero line (no priest), Hook: the mage to the front
{ hookLine(); ok(order() === 'mage,knight,rogue' && zoneOn('mage', 'front') && zoneOn('rogue', 'back') && near(zoneSkill(H('mage')), 1 + T.ZONE_MAGE_FRONT_SKILL) && S.g.heroes.every(h => zoneCrit(h) === T.ZONE_ROGUE_BACK_CRIT), 'Hook in a three-hero line: Point blank and Lookout at once'); }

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
