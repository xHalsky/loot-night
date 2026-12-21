// The Knight's cliff (#377, K1 #528; claude/loot-night-knight-cliff.md §1), through the real battle loop:
//   K1: during SPREAD_SEC after a fall a normal melee hit picks among the living heroes with equal weight; otherwise spot 1 70%, spot 2 30%;
//       the Abbot's hits never spread; the window restarts, it doesn't stack.
// Run: npx tsx test/kcliff.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { spawnBattle, updateBattle } from '../src/systems/battle';
import { maxHp } from '../src/systems/stats';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
let st = 1;
const seed = (s: number) => { st = s >>> 0; Math.random = () => { st = (st + 0x6D2B79F5) >>> 0; let t = Math.imul(st ^ (st >>> 15), st | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function fight(day = 2) {
  S.g = initialState(); S.g.day = day; S.g.realLifeOff = true; startNight(); S.g.howto = false; S.g.voice = null;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.location = 'dungeon'; n.floor = 3; n.phase = 'battle'; n.floorLoot = []; n.floorGold = [];
  spawnBattle(3, false, false);
  n.enemies = n.enemies.slice(0, 1); n.reserve = [];
  const e = n.enemies[0]; Object.assign(e, { defId: 'skeleton', hp: 1e9, maxHp: 1e9, atk: 1, armor: 0, speed: 10, enter: 0, wind: 0, stunned: 0, aliveSec: 0, acts: 0 });   // a melee Hollow, whatever the seed spawned
  for (const h of S.g.heroes) { h.hp = maxHp(h); h.downed = false; h.atb = -1e12; h.cd = [99, 99, 99, 99]; }
  n.taunt = 0; n.ward = 0; n.smoke = 0;
  return { n, e };
}
/** One enemy blow through the loop: its bar full, a tiny step. Heroes never act. */
function blow(e: { atb: number }) { for (const h of S.g.heroes) h.atb = -1e12; e.atb = 100; updateBattle(0.0001); }
const hpOf = () => S.g.heroes.map(h => h.hp);

// ---- K1: the spread
seed(1);
{
  const { n, e } = fight();
  const count = (spread: boolean, k = 2000) => {
    const c = [0, 0, 0, 0];
    for (let i = 0; i < k; i++) {
      for (const h of S.g.heroes) h.hp = 1e6; n.spread = spread ? 99 : 0;
      const before = hpOf(); blow(e); const after = hpOf();
      const j = after.findIndex((v, x) => v < before[x]); if (j >= 0) c[j]++;
    }
    return c.map(x => x / k);
  };
  const base = count(false), spread = count(true);
  ok(Math.abs(base[0] - 0.7) < 0.04 && Math.abs(base[1] - 0.3) < 0.04 && base[2] + base[3] === 0, `no spread: spot 1 ${(base[0] * 100).toFixed(0)}%, spot 2 ${(base[1] * 100).toFixed(0)}%, the back ${(base[2] * 100 + base[3] * 100).toFixed(0)}%`);
  ok(spread.every(x => Math.abs(x - 0.25) < 0.04), `in the window: ${spread.map(x => (x * 100).toFixed(0) + '%').join(', ')} (equal over the living)`);
  T.SPREAD_FIRST_TWO = true; const two = count(true); T.SPREAD_FIRST_TWO = false;
  ok(Math.abs(two[0] - 0.5) < 0.04 && Math.abs(two[1] - 0.5) < 0.04 && two[2] + two[3] === 0, `SPREAD_FIRST_TWO: ${two.map(x => (x * 100).toFixed(0) + '%').join(', ')}`);
  e.defId = 'troll'; const abbot = count(true); e.defId = 'skeleton';
  ok(Math.abs(abbot[0] - 0.7) < 0.04 && abbot[2] + abbot[3] === 0, `the Abbot never spreads (spot 1 ${(abbot[0] * 100).toFixed(0)}%)`);
  n.spread = 0;
  // a fall opens the window
  for (const h of S.g.heroes) h.hp = 1e6;
  S.g.heroes[0].hp = 1; e.atk = 50;
  let guard = 0; while (!S.g.heroes[0].downed && guard++ < 200) blow(e);
  ok(S.g.heroes[0].downed && Math.abs((n.spread ?? 0) - T.SPREAD_SEC) < 0.01, `a hero downed opens the window (${(n.spread ?? 0).toFixed(2)} s)`);
  updateBattle(1); ok(Math.abs((n.spread ?? 0) - (T.SPREAD_SEC - 1)) < 0.01, 'the window runs down in game time');
}

console.log(fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
