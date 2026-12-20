// Skill trees (#53): costs and their +15% step, pairs, the ultimate's 6 nodes, respec, skills only from the tree,
// autocast (fires while you're away, stops while changing places), and a sample of rules and stat nodes at work.
// npx tsx test/tree.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState, type HeroId } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { travelToDungeon } from '../src/systems/dungeon';
import { spawnBattle, queueAbility, updateBattle, abilityUnlocked, wardTaken } from '../src/systems/battle';
import { heroStats, maxHp } from '../src/systems/stats';
import { ensureParty, heroById, swapHeroes, zoneTaken, zoneCrit, zoneCd, zoneDmg, zoneSkill, zoneRegen, martyr } from '../src/systems/positions';
import { buyNode, nodeState, nodeCost, respec, owns, autocastOn, toggleAutocast } from '../src/systems/tree';
import type { NodeId } from '../src/data/trees';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const H = (id: HeroId) => heroById(id)!;
function party(souls = 5000) { S.g = initialState(); S.g.day = 2; S.g.realLifeOff = true; startNight(); S.g.howto = false; ensureParty(); S.g.mats = souls; for (const h of S.g.heroes) h.level = 6; }
const buy = (h: HeroId, ...ids: NodeId[]) => ids.forEach(id => buyNode(h, id));
function fight(floor = 3) { travelToDungeon(); const n = N(); n.floor = floor; spawnBattle(floor, false, false); n.phase = 'battle'; n.enemies.forEach(e => { e.hp = e.maxHp = 1e9; e.atk = 0; e.armor = 0; }); n.tired = 0; return n; }

// buying
party(200);
ok(!abilityUnlocked(H('knight'), 2) && !abilityUnlocked(H('knight'), 3) && abilityUnlocked(H('knight'), 1), 'a new hero has skill 1 only');
ok(nodeState('knight', 's2') === 'locked' && nodeState('knight', 'g1') === 'buy', 'skill 2 waits behind its two stats');
const c0 = nodeCost('knight', 'g1'); buy('knight', 'g1'); const c1 = nodeCost('knight', 'g2');
ok(c0 === T.TREE_COST.stat && c1 === Math.round(T.TREE_COST.stat * (1 + T.TREE_COST_STEP)) && S.g.mats === 200 - c0, `costs: ${c0}, then ${c1} (+15% a node)`);
buy('knight', 'g2', 's2'); ok(abilityUnlocked(H('knight'), 2), 'buying the unlock gives skill 2 (Taunt, B1)');
party();
buy('knight', 'g1', 'g2', 's2', 'p2', 'r2a'); ok(nodeState('knight', 'r2b') === 'shut', 'a rule pair: Hold the Line shuts Thorns');   // B1 (#492): Taunt's rules on the unlock's branch
ok(nodeState('knight', 'ult') === 'locked', 'the ultimate needs 6 nodes (5 bought)'); buy('knight', 'm1'); ok(nodeState('knight', 'ult') === 'buy', '...and opens at 6');
buy('knight', 'ult'); ok(abilityUnlocked(H('knight'), 3), 'Last Stand bought');
const before = S.g.mats; respec('knight'); ok(!owns('knight', 's2') && S.g.mats > before && nodeState('knight', 'r2b') !== 'shut', `respec refunds (${S.g.mats - before} Souls) and frees the pair`);
travelToDungeon(); ok(!buyNode('knight', 'g1'), 'no buying in the dungeon');

// autocast
party(); buy('healer', 'q1', 'a1'); ok(autocastOn('healer', 1), 'an autocast starts on');
let n = fight(); n.monitor = 'excel'; for (const h of S.g.heroes) h.hp = 20;
updateBattle(0.05); ok(H('healer').cd[1] > 0, 'autocast Mend fires with Excel up');
toggleAutocast('healer', 1); H('healer').cd[1] = 0; updateBattle(0.05); ok(H('healer').cd[1] === 0, 'switched off, it waits');
toggleAutocast('healer', 1); swapHeroes(S.g.heroes.indexOf(H('healer')), S.g.heroes.indexOf(H('mage'))); updateBattle(0.05); ok(H('healer').cd[1] === 0, 'changing places stops it');

// rules and stats
party(); const k0 = heroStats(H('knight')); buy('knight', 'm1', 'm2'); const k1 = heroStats(H('knight'));
ok(Math.round(k1.armor * 10) === Math.round(k0.armor * 1.15 * 10) && maxHp(H('knight')) > k0.hp, 'Stalwart and Tower Shield: HP and armor');
// #318: the aura node on the way to each ultimate makes both of that hero's zone bonuses 50% stronger (x1.5)
{ const near = (a: number, b: number) => Math.abs(a - b) < 1e-9, line = (ids: string[]) => { S.g.heroes = ids.map(id => H(id)); };
  party(); buy('knight', 'm1', 'm2', 'm3'); line(['knight', 'rogue', 'mage', 'healer']); const f = zoneTaken(H('knight'));
  line(['rogue', 'mage', 'knight', 'healer']); ok(near(f, 1 - T.ZONE_KNIGHT_FRONT_TAKEN * 1.5) && near(zoneTaken(H('healer')), 1 - T.ZONE_KNIGHT_BACK_TAKEN * 1.5), `Shield Brother: Hold the line and Rearguard x1.5 (${f}, ${zoneTaken(H('healer'))})`);
  party(); buy('rogue', 'm1', 'm2', 'm3'); line(['rogue', 'knight', 'mage', 'healer']); const d = zoneDmg(H('rogue'));
  line(['knight', 'mage', 'rogue', 'healer']); ok(near(d, 1 + T.ZONE_ROGUE_FRONT_DMG * 1.5) && near(zoneCrit(H('knight')), T.ZONE_ROGUE_BACK_CRIT * 1.5), 'Sly: Cutthroat and Lookout x1.5');
  party(); buy('mage', 'm1', 'm2', 'm3'); line(['mage', 'knight', 'rogue', 'healer']); const s = zoneSkill(H('mage')), t = zoneTaken(H('mage'));
  line(['knight', 'rogue', 'mage', 'healer']); ok(near(s, 1 + T.ZONE_MAGE_FRONT_SKILL * 1.5) && near(t, 1 + T.ZONE_MAGE_FRONT_TAKEN) && near(zoneCd(H('knight')), 1 - T.ZONE_MAGE_BACK_CD * 1.5), "Mentor: Point blank's damage and Focus x1.5 (the extra damage he takes stays)");
  party(); buy('healer', 'm1', 'm2', 'm3'); line(['healer', 'knight', 'rogue', 'mage']); for (const h of S.g.heroes) h.hp = 10;
  martyr(H('healer'), 90, maxHp); ok(near(H('knight').hp, 10 + 90 * T.ZONE_PRIEST_FRONT_HEAL * 1.5 / 3), 'Halo: Martyr x1.5');
  line(['knight', 'rogue', 'mage', 'healer']); for (const h of S.g.heroes) h.hp = 10; zoneRegen(1, maxHp);
  ok(near(H('knight').hp, 10 + maxHp(H('knight')) * T.ZONE_PRIEST_BACK_REGEN * 1.5), 'Halo: Sanctuary x1.5'); }
party(); buy('rogue', 'p1'); ok(heroStats(H('rogue')).crit === heroStats(H('rogue'), {}).crit && heroStats(H('rogue')).crit >= 22, 'Keen Eye: +10 crit');
party(); buy('healer', 'g1', 'g2', 's2', 'p2'); ok(Math.abs(wardTaken() - (1 - 0.4 * 1.2)) < 1e-9, 'Bastion: Ward soaks 20% more');
party(); buy('knight', 'p1', 'r1b'); n = fight(); H('knight').cd[1] = 0; queueAbility(S.g.heroes.indexOf(H('knight')), 1);   // B1: Bash's rules need nothing
ok(n.enemies.some(e => Math.abs(e.stunned - T.BASH_STUN_SEC * T.RULE_CONCUSSION) < 0.01), 'Concussion: Bash stuns twice as long');
party(); buy('knight', 'p1', 'r1a'); n = fight(); queueAbility(S.g.heroes.indexOf(H('knight')), 1);
ok(n.enemies.filter(e => e.marks?.stagger! > 0).length === 2, 'Cleaving Bash: the two front enemies');
party(); buy('mage', 'p1', 'r1a'); n = fight(); queueAbility(S.g.heroes.indexOf(H('mage')), 1);
ok(n.enemies.every(e => (e.burn ?? 0) > 0), 'Wildfire: every enemy Fire hits burns');
party(); buy('rogue', 'g1', 'g2', 's2', 'p2', 'r2b'); n = fight(); n.enemies.forEach(e => { e.atk = 5; }); queueAbility(S.g.heroes.indexOf(H('rogue')), 2);
const rhp = H('rogue').hp; for (let i = 0; i < 120; i++) updateBattle(1 / 30); ok(H('rogue').hp === rhp, 'Vanish: nobody hits Hixx during Smoke Bomb');
party(); buy('healer', 'p1', 'r1a'); n = fight(); queueAbility(S.g.heroes.indexOf(H('healer')), 1); ok((n.sanctuary ?? 0) > 0, 'Sanctuary: Mend raises the party\'s armor');

// Light Fingers (#189): Hixx's alone, after Nimble, its own costs, no skill well's autocast flag, refunded on respec
party(1500);   // #508: enough for II at 600 (780 with the step)
ok(nodeState('knight', 'lf1') === 'locked' && nodeState('mage', 'lf2') === 'locked', 'Light Fingers is not in the other trees');
ok(nodeState('rogue', 'lf1') === 'locked' && nodeState('rogue', 'lf2') === 'locked', 'Light Fingers I needs Nimble, II needs I');
buy('rogue', 'g1'); const lfc = nodeCost('rogue', 'lf1');
ok(nodeState('rogue', 'lf1') === 'buy' && lfc === Math.round(T.TREE_COST_NODE.lf1 * (1 + T.TREE_COST_STEP)), `Light Fingers I after Nimble: ${lfc} Souls`);
const ac0 = JSON.stringify(S.g.autocast ?? {}); buy('rogue', 'lf1');
ok(owns('rogue', 'lf1') && JSON.stringify(S.g.autocast ?? {}) === ac0, 'bought; no skill well gets an autocast mark');
const lf2c = nodeCost('rogue', 'lf2'); buy('rogue', 'lf2');
ok(owns('rogue', 'lf2') && lf2c === Math.round(T.TREE_COST_NODE.lf2 * (1 + 2 * T.TREE_COST_STEP)), `Light Fingers II: ${lf2c} Souls`);
const m0 = S.g.mats; respec('rogue'); ok(S.g.mats === 1500 && m0 < 1500 && !owns('rogue', 'lf1'), 'respec gives every Soul back');

console.log(fail ? `${fail} failed` : 'all passed');
process.exit(fail ? 1 : 0);
