// The Knight's cliff (#377, K1 to K3; claude/loot-night-knight-cliff.md), through the real battle loop:
//   K1: during SPREAD_SEC after a fall (or someone starting to hang on) a normal melee hit picks among the living heroes with equal weight;
//       otherwise spot 1 70%, spot 2 30%; the Abbot's hits never spread; the window restarts, it doesn't stack.
//   K2: the first normal lethal hit in an encounter leaves him at HANG_HP with HANG_HITS pips; each normal hit breaks one and takes no HP; a hit
//       with none left downs him; 30% less damage while hanging on; healed to HANG_EXIT_FRAC he's out, the charge spent; the Abbot's hit downs
//       him outright and doesn't use the charge; a new encounter gives the charge back.
//   K3: a click on a kneeling hero: the nearest living hero by spot (a tie: the lower spot) lifts him in LIFT_SEC, no attacks meanwhile; he's
//       back at LIFT_HP_FRAC; once a fight; a downed helper or a revive another way stops it and the use isn't spent.
// Run: npx tsx test/kcliff.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState, type Hero } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { spawnBattle, updateBattle, startLift, liftHelper, liftable, reviveHero } from '../src/systems/battle';
import { heroStats, maxHp } from '../src/systems/stats';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
let st = 1;
const seed = (s: number) => { st = s >>> 0; Math.random = () => { st = (st + 0x6D2B79F5) >>> 0; let t = Math.imul(st ^ (st >>> 15), st | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function fight(day = 2) {
  S.g = initialState(); S.g.day = day; S.g.realLifeOff = true; startNight(); S.g.howto = false; S.g.voice = null;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.location = 'dungeon'; n.floor = 3; n.phase = 'battle'; n.floorLoot = []; n.floorGold = [];
  spawnBattle(3, false, false);
  n.enemies = n.enemies.slice(0, 1); n.reserve = [];
  const e = n.enemies[0]; Object.assign(e, { hp: 1e9, maxHp: 1e9, atk: 1, armor: 0, speed: 10, enter: 0, wind: 0, stunned: 0, aliveSec: 0, acts: 0 });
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
  for (const h of S.g.heroes) (h as Hero & { hpCap?: number }).hp = 1e6;
  const base = count(false), spread = count(true);
  ok(Math.abs(base[0] - 0.7) < 0.04 && Math.abs(base[1] - 0.3) < 0.04 && base[2] + base[3] === 0, `no spread: spot 1 ${(base[0] * 100).toFixed(0)}%, spot 2 ${(base[1] * 100).toFixed(0)}%, the back ${(base[2] * 100 + base[3] * 100).toFixed(0)}%`);
  ok(spread.every(x => Math.abs(x - 0.25) < 0.04), `in the window: ${spread.map(x => (x * 100).toFixed(0) + '%').join(', ')} (equal over the living)`);
  T.SPREAD_FIRST_TWO = true; const two = count(true); T.SPREAD_FIRST_TWO = false;
  ok(Math.abs(two[0] - 0.5) < 0.04 && Math.abs(two[1] - 0.5) < 0.04 && two[2] + two[3] === 0, `SPREAD_FIRST_TWO: ${two.map(x => (x * 100).toFixed(0) + '%').join(', ')}`);
  e.defId = 'troll'; const abbot = count(true); e.defId = 'skeleton';
  ok(Math.abs(abbot[0] - 0.7) < 0.04 && abbot[2] + abbot[3] === 0, `the Abbot never spreads (spot 1 ${(abbot[0] * 100).toFixed(0)}%)`);
  n.spread = 0; S.g.heroes[3].hp = 1; S.g.heroes[3].hangUsed = true; n.spread = 0;
  // a fall opens the window
  for (const h of S.g.heroes) h.hp = 1e6;
  S.g.heroes[0].hp = 1; S.g.heroes[0].hangUsed = true; e.atk = 50;
  let guard = 0; while (!S.g.heroes[0].downed && guard++ < 200) blow(e);
  ok(S.g.heroes[0].downed && Math.abs((n.spread ?? 0) - T.SPREAD_SEC) < 0.01, `a hero downed opens the window (${(n.spread ?? 0).toFixed(2)} s)`);
  updateBattle(1); ok(Math.abs((n.spread ?? 0) - (T.SPREAD_SEC - 1)) < 0.01, 'the window runs down in game time');
}

// ---- K2: Hanging on
seed(2);
{
  const { n, e } = fight();
  const d = S.g.heroes[0]; e.atk = 1e5;   // one blow kills anyone
  for (const h of S.g.heroes) h.hp = 1e7; d.hp = 30;
  n.spread = 0; let guard = 0; while (!d.hang && !d.downed && guard++ < 200) { for (const h of S.g.heroes.slice(1)) h.hp = 1e7; blow(e); }
  ok(!!d.hang && d.hp === T.HANG_HP && d.hang.pips === T.HANG_HITS && !!d.hangUsed && !d.downed, `a lethal normal hit: hanging on at ${d.hp} HP with ${d.hang?.pips} pips`);
  ok((n.spread ?? 0) > 0, 'hanging on opens the spread window');
  const atkOn = heroStats(d).atk; d.hang = null; const atkOff = heroStats(d).atk; d.hang = { pips: T.HANG_HITS, at: 0 };
  ok(Math.abs(atkOn / atkOff - T.HANG_OUT_MULT) < 0.02, `30% less damage while hanging on (${atkOn} against ${atkOff})`);
  const hits: number[] = [];
  guard = 0; while (!d.downed && guard++ < 400) { const p = d.hang?.pips ?? -1, hp = d.hp; for (const h of S.g.heroes.slice(1)) h.hp = 1e7; n.spread = 0; blow(e); if (d.hang && d.hang.pips < p) hits.push(hp - d.hp); }
  ok(hits.length === T.HANG_HITS && hits.every(x => x === 0), `${hits.length} hits broke the pips, no HP lost (${hits.join(',')})`);
  ok(d.downed, 'the next hit with no pips left downs him');
  // a new encounter: the charge back
  spawnBattle(3, false, false); n.enemies = n.enemies.slice(0, 1); Object.assign(n.enemies[0], { hp: 1e9, atk: 1e5, enter: 0, wind: 0, stunned: 0 });
  reviveHero(d, 0.1); ok(!d.hangUsed && !d.hang, 'a new encounter gives the charge back');
  // healed out: no pips back, the charge stays spent
  for (const h of S.g.heroes) h.hp = 1e7; d.hp = 30;
  guard = 0; while (!d.hang && guard++ < 200) { for (const h of S.g.heroes.slice(1)) h.hp = 1e7; n.spread = 0; blow(n.enemies[0]); }
  d.hp = Math.ceil(maxHp(d) * T.HANG_EXIT_FRAC); updateBattle(0.0001);
  ok(!d.hang && !!d.hangUsed && !d.downed, 'healed to 25%: out, the charge spent');
  guard = 0; while (!d.downed && guard++ < 200) { for (const h of S.g.heroes.slice(1)) h.hp = 1e7; n.spread = 0; blow(n.enemies[0]); }
  ok(d.downed && !d.hang, 'the next lethal hit downs him (no second Hanging on in the encounter)');
  // the Abbot: downs outright, the charge untouched
  spawnBattle(3, false, false); n.enemies = n.enemies.slice(0, 1); Object.assign(n.enemies[0], { defId: 'troll', hp: 1e9, atk: 1e5, enter: 0, wind: 0, stunned: 0 });
  reviveHero(d, 0.1); for (const h of S.g.heroes) h.hp = 1e7; d.hp = 30;
  guard = 0; while (!d.downed && guard++ < 200) { for (const h of S.g.heroes.slice(1)) h.hp = 1e7; blow(n.enemies[0]); }
  ok(d.downed && !d.hangUsed, "the Abbot's hit downs him outright and doesn't use the charge");
}

// ---- K3: help him up
seed(3);
{
  const { n, e } = fight();
  const [k, r, m, p] = S.g.heroes;
  r.downed = true; r.hp = 0;
  ok(liftHelper(r) === k, `the helper is the nearest by spot, a tie to the lower (${liftHelper(r)?.id})`);
  m.downed = true; m.hp = 0; ok(liftHelper(m) === p, `for spot 3 with spot 2 down: spot 4 (${liftHelper(m)?.id})`); m.downed = false; m.hp = maxHp(m);
  ok(liftable(r) && startLift(1), 'a click on him starts the lift');
  ok(!startLift(1), 'one lift at a time');
  const at0 = k.atb; k.atb = 99; updateBattle(0.5);
  ok(n.lift?.helper === 'knight' && k.atb === 99, 'the helper does nothing meanwhile (no attack, no autocast)');
  updateBattle(T.LIFT_SEC);
  ok(!r.downed && r.hp === Math.max(1, Math.round(maxHp(r) * T.LIFT_HP_FRAC)) && (n.liftsLeft ?? 0) === T.LIFT_USES - 1, `back at ${Math.round(T.LIFT_HP_FRAC * 100)}%, the use spent`);
  r.downed = true; r.hp = 0; ok(!liftable(r) && !startLift(1), 'once a fight');
  void at0;
  // interrupts: the helper downed, a revive another way: stopped, the use not spent
  const f2 = fight(); const [k2, r2] = S.g.heroes;
  r2.downed = true; r2.hp = 0; startLift(1); updateBattle(0.3); k2.downed = true; k2.hp = 0; updateBattle(0.01);
  ok(!f2.n.lift && (f2.n.liftsLeft ?? 0) === T.LIFT_USES && r2.downed, 'the helper downed: stopped, not spent');
  k2.downed = false; k2.hp = maxHp(k2); startLift(1); updateBattle(0.3); reviveHero(r2, 1); updateBattle(0.01);
  ok(!f2.n.lift && (f2.n.liftsLeft ?? 0) === T.LIFT_USES, 'revived another way: stopped, not spent');
  void e;
}
console.log(fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
