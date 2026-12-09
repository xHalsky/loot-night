// Front and back (#318): a controlled fight bench, to compare the default order before and after the change without the
// bots' depth getting in the way. The same fights (seeded per fight) at fixed floors and levels, the default order, skills cast
// whenever ready (no ultimates), no gear, real life off. Prints per floor: mean clear time, wipes, the party's lowest HP share.
// Runs in this tree or an older one (it uses only APIs both have): npx tsx test/scripts/zonebench.ts [fights per floor]
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { S, N, initialState } from '../../src/core/state';
import { T } from '../../src/config/tuning';
if (process.env.TOVR) Object.assign(T, JSON.parse(process.env.TOVR));   // try other numbers without editing tuning.ts
import { startNight } from '../../src/systems/night';
import { travelToDungeon, updateDungeon } from '../../src/systems/dungeon';
import { spawnBattle, queueAbility, abilityUnlocked } from '../../src/systems/battle';
import { updateMeters } from '../../src/systems/meters';
import { maxHp } from '../../src/systems/stats';

const FIGHTS = Number(process.argv[2] ?? 40), DT = 1 / 30, CAP = 90, HP = Number(process.env.BHP ?? 0.4), ATK = Number(process.env.BATK ?? 0.7);
const FLOORS: [number, number, boolean][] = [[1, 2, false], [2, 3, false], [3, 4, false], [4, 5, false], [6, 7, false], [8, 9, false], [5, 6, true]];   // floor, level, boss
let seedA = 1;
const seed = (s: number) => { seedA = s >>> 0; Math.random = () => { seedA = (seedA + 0x6D2B79F5) >>> 0; let t = seedA; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const out: Record<string, unknown> = {};
let allT = 0, allN = 0, allW = 0, allLow = 0;
for (const [floor, level, boss] of FLOORS) {
  let tSum = 0, won = 0, wipes = 0, low = 0;
  for (let f = 0; f < FIGHTS; f++) {
    seed(1000 * floor + f + (boss ? 77 : 0));
    S.g = initialState(); S.g.day = 2; S.g.realLifeOff = true;
    S.g.trees = { knight: ['g1', 'g2', 's2'], rogue: ['g1', 'g2', 's2'], mage: ['g1', 'g2', 's2'], healer: ['g1', 'g2', 's2'] };
    startNight(); S.g.howto = false;
    for (const h of S.g.heroes) { h.level = level; h.hp = maxHp(h); }
    travelToDungeon(); const n = N(); n.floor = floor; spawnBattle(floor, boss, false); n.phase = 'battle';
    for (const e of n.enemies) { e.hp = e.maxHp = Math.round(e.maxHp * HP); e.atk = e.atk * ATK; }   // no gear here: enemies scaled to a geared party's fight length
    let t = 0, minShare = 1, res: string | null = null;
    while (t < CAP && !res) {
      S.g.heroes.forEach((h, i) => { for (const s of [1, 2]) if (!h.downed && h.cd[s] <= 0 && abilityUnlocked(h, s)) queueAbility(i, s); });
      updateMeters(DT); updateDungeon(DT); t += DT;   // the dungeon's own step: the battle, and the regeneration between (Sanctuary, the old blessing)
      if (!n.enemies.some(e => e.hp > 0)) res = 'victory'; else if (S.g.heroes.every(h => h.downed) || n.location !== 'dungeon') res = 'wipe';
      const share = S.g.heroes.reduce((a, h) => a + Math.max(0, h.hp), 0) / S.g.heroes.reduce((a, h) => a + maxHp(h), 0);
      minShare = Math.min(minShare, share);
    }
    if (res === 'victory') { won++; tSum += t; } else if (res === 'wipe') wipes++;
    low += minShare;
  }
  const key = `floor ${floor}${boss ? ' boss' : ''} L${level}`;
  out[key] = { clear: +(tSum / Math.max(1, won)).toFixed(2), won, wipes, lowHp: +(low / FIGHTS).toFixed(3) };
  allT += tSum; allN += won; allW += wipes; allLow += low;
}
out.all = { clear: +(allT / Math.max(1, allN)).toFixed(2), wins: allN, wipes: allW, lowHp: +(allLow / (FIGHTS * FLOORS.length)).toFixed(3) };
console.log(JSON.stringify(out, null, 1));
