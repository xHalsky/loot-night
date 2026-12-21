// The Knight's cliff (#377, K1, K2 and K4; claude/loot-night-knight-cliff.md), through the real battle loop:
//   K1: during SPREAD_SEC after a fall (or someone starting to hang on) a normal melee hit picks among the living heroes with equal weight;
//       otherwise spot 1 70%, spot 2 30%; the Abbot's hits never spread; the window restarts, it doesn't stack.
//   K2: the first normal lethal hit in an encounter leaves him at HANG_HP with HANG_HITS pips; each normal hit breaks one and takes no HP; a hit
//       with none left downs him; 30% less damage while hanging on; healed to HANG_EXIT_FRAC he's out, the charge spent; the Abbot's hit downs
//       him outright and doesn't use the charge; a new encounter gives the charge back.
//   R2: one save a hero a fight (Two Hands and Hanging on: the first to fire spends both); a fresh charge only at HANG_EXIT_FRAC or more
//       at a fight's start, else not till a heal takes him there.
//   K4: the first Hanging on or fall in a normal fight turns it (n.turned, FLEE lit); never a boss fight; a new encounter resets it.
// Run: npx tsx test/kcliff.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState, type Hero, type Enemy } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { spawnBattle, updateBattle, reviveHero } from '../src/systems/battle';
import { heroStats, maxHp } from '../src/systems/stats';
import { startRun } from '../src/systems/run';
import { travelToDungeon, updateDungeon } from '../src/systems/dungeon';
import { fleeOpen, fleeGo, fleeWhy } from '../src/systems/flee';
import { step } from '../src/core/loop';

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
  reviveHero(d, 1); updateBattle(0.0001); ok(!d.hangUsed && !d.hang && !d.hangLow, 'a new encounter gives the charge back (he is up at 25% or more)');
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

// ---- K2's two rules (§R2)
seed(4);
{
  const lethal = (who: Hero, e: Enemy) => { let g = 0; const others = S.g.heroes.filter(h => h !== who), hp0 = who.hp; while (!who.downed && !who.hang && who.hp >= hp0 && g++ < 300) { for (const h of others) h.hp = 1e7; N().spread = 0; blow(e); } };
  const healer = () => S.g.heroes.find(h => h.id === 'healer')!;
  // one save a hero a fight: Two Hands first spends his Hanging on
  let { n, e } = fight(); e.atk = 1e5; startRun(3); n.run!.rp!.taken.push('twoHands'); n.run!.rp!.waiting = 0; n.saved = false;
  const d = S.g.heroes[0]; d.hp = 30; healer().hp = 1e7;
  lethal(d, e);
  ok(!!n.saved && !d.downed && !d.hang && !!d.hangUsed, `Two Hands saved him first (HP ${Math.round(d.hp)}): his Hanging on is spent with it`);
  d.hp = 30; lethal(d, e);
  ok(d.downed && !d.hang, 'the next lethal hit downs him: no Hanging on after Two Hands');
  // Hanging on first (the Priest was down, so Two Hands couldn't), then the Priest is back: Two Hands never saves him after it
  ({ n, e } = fight()); e.atk = 1e5; startRun(3); n.run!.rp!.taken.push('twoHands'); n.run!.rp!.waiting = 0; n.saved = false;
  const d2 = S.g.heroes[0], pr = healer(); pr.downed = true; pr.hp = 0; d2.hp = 30;
  lethal(d2, e);
  ok(!!d2.hang && !n.saved, 'the Priest down: Hanging on fired first (Two Hands unspent)');
  reviveHero(pr, 1);
  let g = 0; while (!d2.downed && g++ < 400) { for (const h of S.g.heroes.slice(1)) h.hp = 1e7; N().spread = 0; blow(e); }
  ok(d2.downed && !n.saved, 'the Priest up, his pips gone: the lethal hit downs him; Two Hands does not save the same hero twice');
  // the charge back only at 25%
  ({ n, e } = fight()); e.atk = 1e5;
  const lo = S.g.heroes[0]; lo.hp = Math.floor(maxHp(lo) * T.HANG_EXIT_FRAC) - 1;
  spawnBattle(3, false, false); n.enemies = n.enemies.slice(0, 1); n.reserve = []; Object.assign(n.enemies[0], { defId: 'skeleton', hp: 1e9, maxHp: 1e9, atk: 1e5, enter: 0, wind: 0, stunned: 0, speed: 10, armor: 0 });
  ok(!!lo.hangLow && !lo.hangUsed, `a fight starts with him under ${T.HANG_EXIT_FRAC * 100}%: no fresh charge`);
  lethal(lo, n.enemies[0]);
  ok(lo.downed && !lo.hang, 'so the lethal hit downs him');
  reviveHero(lo, 0.1); spawnBattle(3, false, false); n.enemies = n.enemies.slice(0, 1); n.reserve = []; Object.assign(n.enemies[0], { defId: 'skeleton', hp: 1e9, maxHp: 1e9, atk: 1e5, enter: 0, wind: 0, stunned: 0, speed: 10, armor: 0 });
  ok(!!lo.hangLow, 'revived at 10%: still no charge');
  lo.hp = Math.ceil(maxHp(lo) * T.HANG_EXIT_FRAC); updateBattle(0.0001);
  ok(!lo.hangLow, 'healed to 25% mid-fight: the charge is back');
  lethal(lo, n.enemies[0]);
  ok(!!lo.hang && !lo.downed, 'and the lethal hit leaves him hanging on');
  const hi = S.g.heroes[1]; hi.hp = Math.ceil(maxHp(hi) * T.HANG_EXIT_FRAC);
  spawnBattle(3, false, false);
  ok(!hi.hangLow && !hi.hangUsed, 'a fight starts with him at 25%: a fresh charge');
}

// ---- K4: the fight turns (§R4)
seed(5);
{
  let { n, e } = fight(); e.atk = 1e5;
  ok(n.turned == null, 'a fight starts unturned');
  const d = S.g.heroes[0]; d.hp = 30; let g = 0;
  while (!d.hang && g++ < 300) { for (const h of S.g.heroes.slice(1)) h.hp = 1e7; n.spread = 0; blow(e); }
  ok(n.turned != null && Math.abs(n.turned - n.threat) < 1e-6, 'the first Hanging on turns it (FLEE lights)');
  const at = n.turned; n.threat += 2; d.hang = null; d.hp = 1; d.hangUsed = true; g = 0;
  while (!d.downed && g++ < 300) { for (const h of S.g.heroes.slice(1)) h.hp = 1e7; n.spread = 0; blow(e); }
  ok(d.downed && n.turned === at, 'a fall later keeps the first moment (one blink)');
  spawnBattle(3, false, false);
  ok(n.turned == null, 'the next encounter starts unturned');
  ({ n, e } = fight()); e.atk = 1e5; const f = S.g.heroes[0]; f.hp = 30; f.hangUsed = true; g = 0;
  while (!f.downed && g++ < 300) { for (const h of S.g.heroes.slice(1)) h.hp = 1e7; n.spread = 0; blow(e); }
  ok(f.downed && n.turned != null, 'a fall turns it too');
  ({ n, e } = fight()); e.atk = 1e5; e.boss = true; const b = S.g.heroes[0]; b.hp = 30; g = 0;
  while (!b.hang && !b.downed && g++ < 300) { for (const h of S.g.heroes.slice(1)) h.hp = 1e7; n.spread = 0; blow(e); }
  ok((b.hang || b.downed) && n.turned == null, 'a boss fight never turns');
}

// ---- Flee in the middle of a fight (Step 0 on #531): the window holds the RPG, FLEE runs home, the run is banked
{
  S.g = initialState(); S.g.day = 2; S.g.realLifeOff = true; startNight(); S.g.howto = false; S.g.voice = null;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0;
  travelToDungeon(1);
  let t = 0; while (t < 120 && !(n.phase === 'battle' && n.enemies.some(e => e.hp > 0 && !(e.enter! > 0)))) { updateDungeon(0.05); t += 0.05; }
  ok(n.phase === 'battle' && !fleeWhy(), `mid-fight (${n.enemies.filter(e => e.hp > 0).length} enemies up): Flee can be pressed`);
  const hp0 = n.enemies.map(e => e.hp).join(','); fleeOpen(); n.flee!.t = 1; for (let i = 0; i < 30; i++) step(1 / 60);
  ok(n.enemies.map(e => e.hp).join(',') === hp0, 'the window holds the fight');
  ok(fleeGo(), 'FLEE');
  t = 0; while (t < 5 && n.location === 'dungeon') { step(1 / 60); t += 1 / 60; }
  ok(n.location === 'town' && !n.run && Math.abs(t - T.FLEE_RUN_SEC) < 0.05, `in town ${t.toFixed(2)} s later, the run banked`);
}

console.log(fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
