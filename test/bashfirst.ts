// Bash first (B1, #492; spec claude/loot-night-bash-first.md): Bash is Dutch's skill 1 from Monday, Taunt the tree's unlock (s2,
// same place, same cost); Bash's rules need nothing, Taunt's need the unlock; the autocasts follow their skill; Taunt never on Monday;
// a save from 0.350.0 (test/fixtures/save-0.350.0.json, made by that version's code) loads with nothing moved but what s2 gives;
// Rally Cry only once Taunt is bought; the Gaoler's meet line and the wind-up's answer name only what the player owns.
// npx tsx test/bashfirst.ts
import { readFileSync } from 'node:fs';
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).performance ??= { now: () => Date.now() };
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { ensureParty, heroById } from '../src/systems/positions';
import { abilityUnlocked, smashAnswer, meetLine, spawnBattle, bashTarget, frostTarget } from '../src/systems/battle';
import { buyNode, nodeState, nodeCost, owns, autocastBought, autocastOn } from '../src/systems/tree';
import { load, save } from '../src/systems/save';
import { ABILITIES, HOTKEYS } from '../src/data/heroes';
import { TREES } from '../src/data/trees';
import { ENEMY_BY_ID } from '../src/data/enemies';
import { CARD_BY_ID } from '../src/data/cards';
import { cardPool } from '../src/systems/picks';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const K = () => heroById('knight')!;
const fresh = (day: number) => { S.g = initialState(); S.g.day = day; S.g.realLifeOff = true; startNight(); S.g.howto = false; ensureParty(); };

// the slots
ok(ABILITIES.knight[1].name === 'Bash' && ABILITIES.knight[2].name === 'Taunt' && HOTKEYS.knight[1] === '1' && HOTKEYS.knight[2] === '2', 'Bash is skill 1 (key 1), Taunt skill 2 (key 2)');
ok(ABILITIES.knight[1].cd === 8 && ABILITIES.knight[2].cd === 10 && ABILITIES.knight[2].dur === 5, 'their own numbers are unchanged (Bash cd 8, Taunt cd 10 for 5 s)');
// Monday: Dutch has Bash and never Taunt
for (const day of [0, 1]) {
  fresh(day); S.g.mats = 0;
  ok(abilityUnlocked(K(), 1) && !abilityUnlocked(K(), 2), `day ${day}: Dutch starts with Bash, Taunt not his`);
}
// the tree: s2 is Taunt's unlock, in the same place at the same cost; the rules follow their skill
fresh(2); S.g.mats = 5000;
const cS2 = (() => { buyNode('knight', 'g1'); buyNode('knight', 'g2'); return nodeCost('knight', 's2'); })();
ok(nodeState('knight', 'r2a') === 'locked' && nodeState('knight', 'r2b') === 'locked', 'Hold the Line and Thorns wait for Taunt');
ok(TREES.knight.rules.r2a.name === 'Hold the Line' && TREES.knight.rules.r2b.name === 'Thorns' && TREES.knight.rules.r1a.name === 'Cleaving Bash' && TREES.knight.rules.r1b.name === 'Concussion', 'the rule pairs: Bash\'s on the skill-1 branch, Taunt\'s on the unlock\'s');
buyNode('knight', 's2'); ok(abilityUnlocked(K(), 2), `the unlock (s2, ${cS2} Souls) gives Taunt`);
fresh(2); S.g.mats = 5000;
ok(buyNode('knight', 'p1') && buyNode('knight', 'r1a') && !owns('knight', 's2'), 'Cleaving Bash needs nothing but its stat (no unlock)');
ok(!autocastBought('knight', 1) && !autocastOn('knight', 1), 'no Autocast Bash before its node');
ok(buyNode('knight', 'q1') && buyNode('knight', 'a1') && autocastOn('knight', 1) && !autocastBought('knight', 2), 'a1 is Autocast Bash');
// run picks: Rally Cry (a Taunt card) only once Taunt is bought
fresh(3); S.g.relics = [];
const rp = { taken: [] as string[] } as any;
ok(CARD_BY_ID.rallyCry.slot === 2 && !cardPool(rp).some(c => c.id === 'rallyCry'), 'Rally Cry is Taunt\'s: not offered without it');
S.g.trees = { ...S.g.trees, knight: ['g1', 'g2', 's2'] };
ok(cardPool(rp).some(c => c.id === 'rallyCry'), 'Rally Cry offered once Taunt is bought');
// the Gaoler's meet line and the wind-up's answer: only what the player owns
fresh(1);
const gaoler = ENEMY_BY_ID.bailiff;
ok(meetLine(gaoler) === 'Boss: The Gaoler. SMASH hits everyone. Bash breaks it.', `Monday's meet line: "${meetLine(gaoler)}"`);
ok(String(smashAnswer({ braced: false } as any)) === `${S.g.heroes.indexOf(K())},1`, 'a wind-up on Monday: Bash on key 1');
ok(smashAnswer({ braced: true } as any) === null || smashAnswer({ braced: true } as any)![0] !== S.g.heroes.indexOf(K()) || smashAnswer({ braced: true } as any)![1] !== 1, 'a braced boss: never Bash');
fresh(2); S.g.trees = { ...S.g.trees, knight: ['g1', 'g2', 's2'], healer: ['g1', 'g2', 's2'] };
console.log('     with Ward and Taunt: ' + meetLine(gaoler));
ok(meetLine(gaoler).includes('Bash breaks it') && meetLine(gaoler).includes('Ward') && meetLine(gaoler).includes('Taunt'), 'Ward and Taunt are added once owned');
ok(String(smashAnswer({ braced: true } as any)) === `${S.g.heroes.indexOf(K())},2`, 'a braced boss with Taunt bought: Taunt on key 2');
// a save from 0.350.0: the Bash unlock (s2) is now the Taunt unlock; nothing else in the save moves
const raw = readFileSync(new URL('./fixtures/save-0.350.0.json', import.meta.url), 'utf8'), old = JSON.parse(raw);
store['lootnight.save.v3'] = JSON.stringify(old);
ok(load(), 'the 0.350.0 save loads');
ok(JSON.stringify(S.g.trees) === JSON.stringify(old.trees) && JSON.stringify(S.g.autocast) === JSON.stringify(old.autocast), `its trees and autocast switches are byte for byte the same (${old.trees.knight.join(' ')})`);
ok(abilityUnlocked(K(), 1) && abilityUnlocked(K(), 2) && ABILITIES.knight[2].name === 'Taunt', 'its bought unlock now gives Taunt; Bash is skill 1');
ok(autocastOn('knight', 2) && !autocastBought('knight', 1), 'its Autocast node a2 (bought for Bash) now autocasts Taunt, its switch kept');
console.log(`     what its bought rules read now: ${['r1a', 'r1b', 'r2a', 'r2b'].filter(id => old.trees.knight.includes(id)).map(id => `${id} ${(TREES.knight.rules as any)[id].name}`).join(', ')}`);
save(); const again = JSON.parse(store['lootnight.save.v3']);
const keep = Object.keys(old).filter(k => k !== 'heroes');
ok(keep.every(k => JSON.stringify(again[k]) === JSON.stringify(old[k])), `every other field saves back the same (${keep.length} fields)`);
ok(again.heroes.length === old.heroes.length && again.heroes.every((h: any, i: number) => JSON.stringify(h.gear) === JSON.stringify(old.heroes[i].gear) && h.level === old.heroes[i].level && h.xp === old.heroes[i].xp), 'the heroes\' gear, levels and XP the same');

// #545: the front enemy is the one standing nearest, whatever the order the pack was rolled in (an Auditor rolled first leads the list from the back)
{ S.g = initialState(); S.g.day = 6; startNight(); ensureParty(); let led = 0, wrong = 0, frost = 0;
  for (let i = 0; i < 3000; i++) { const fl = 2 + i % 7; N().floor = fl; spawnBattle(fl, false, false); const n = N(), shield = n.enemies.some(e => e.shield); if (n.enemies[0].slot !== 5) continue; led++;
    if (!shield && bashTarget()!.slot !== 0) wrong++; if (ENEMY_BY_ID[frostTarget()!.defId].role === 'healer') frost++;
    const front = n.enemies.find(e => e.slot === 0)!; front.hp = 0; if (!shield && bashTarget()!.slot !== 1) wrong++; }
  ok(led > 100 && wrong === 0, `Bash hits the front enemy, then the next in the front row (${led} packs led by an Auditor, ${wrong} wrong)`);
  ok(frost === led, 'Frost still goes for the healer first'); }

console.log(fail ? `${fail} failed` : 'PASS');
process.exit(fail ? 1 : 0);
