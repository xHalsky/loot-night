// RP8, the cards' balance band (docs/design/run-picks.md §5b): a paired run bench. The bots' nights (test/scripts/cardband.py) drift
// apart the moment a card changes anything (a gold pile, a drop, a floor deeper), so their clear time and damage swing 10 to 25% with
// no card at all (Gilded Floors, which touches no fight, read +11% clear time there). Here every card plays the same runs as no card:
// the same floors, packs and seeds per fight, the party reset to full before each fight, so the only difference is the card.
//
// A run: floors START to START+FLOORS-1 (HP, cooldowns and ultimates carry from fight to fight; the downed get up at a floor's end; a wipe ends it), BATTLES_PER_FLOOR fights a floor, the boss's floor's last fight its boss, one floor in
// ELITE_EVERY an elite floor; a level a floor (the bots' Tuesday to Thursday levels); every skill owned (s2 and the ultimate bought, as
// the good bot has them by Wednesday), skills and ultimates cast when ready; no gear, so enemies are scaled to a geared party's fight
// length (zonebench's HP and attack shares). Real life off. A goblin that shows up is caught (his GOBLIN_DROPS items).
// Measures per card against none (the same runs): clear (s a fight), taken (HP lost a fight, after shields), healed (HP back a fight),
// items, rare (rare or better), sets (set pieces), gold (gold dropped), per run.
// npx tsx test/scripts/cardbench.ts [runs] [card,card...]   (TOVR='{"RP_SUNDER_PER":0.04}' to try numbers without editing tuning.ts)
// RP11 (spec §5c), MODE=fair (the above), MODE=frontier: the same runs with every enemy's health and attack grown FRONT floors
// (ENEMY_HP_GROWTH and ENEMY_ATK_GROWTH to the FRONT; the floors, packs and levels as fair): wipes per run (a run ends at its wipe). MODE=boss: each run fights the
// three bosses (floors 5, 10, 15) from full health at their floor's level: the boss fight's length (won fights) and its wipes.
// RP12: boss mode's measure is the damage the party takes in the fight (bossTaken; band 8 to 20%, loud 15 to 40%), its length for the
// 25% ceiling. A boss at floor 10 or deeper meets the good bot's own party: SNAPS=file,file (test/sim.ts SNAP_GEAR=file writes the seeded
// good bot's levels, gear and tree the first time it meets each boss floor), enemies at full size; per boss: won share, length, taken
// (by). Frontier runs 600 by default.
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { S, N, initialState } from '../../src/core/state';
import { T } from '../../src/config/tuning';
if (process.env.TOVR) Object.assign(T, JSON.parse(process.env.TOVR));
if (process.env.MODE === 'frontier') { const f = Number(process.env.FRONT ?? 3); (T as any).ENEMY_HP_MULT *= T.ENEMY_HP_GROWTH ** f; (T as any).ENEMY_ATK_MULT *= T.ENEMY_ATK_GROWTH ** f; }   // RP11: every enemy (the pack's reserve too) grown FRONT floors
import { startNight } from '../../src/systems/night';
import { travelToDungeon, updateDungeon } from '../../src/systems/dungeon';
import { spawnBattle, queueAbility, abilityUnlocked } from '../../src/systems/battle';
import { updateMeters } from '../../src/systems/meters';
import { maxHp } from '../../src/systems/stats';
import { PACE, BAND } from '../../src/systems/pacing';
import { CARDS } from '../../src/data/cards';
import { ULT_SLOT } from '../../src/data/heroes';
import { readFileSync } from 'fs';
import { setRushAttackMult, setRushOnBosses } from '../../src/systems/fuel';

const MODE = process.env.MODE ?? 'fair', FRONT = MODE === 'frontier' ? Number(process.env.FRONT ?? 3) : 0;
const RUNS = Number(process.argv[2] ?? (MODE === 'frontier' ? 600 : 30)), ONLY = (process.argv[3] ?? '').split(',').filter(Boolean);
const BOSS_CAP = 180, BOSS_FLOORS = (process.env.BOSS_FLOORS ?? '5').split(',').map(Number), BOSS_LV = Number(process.env.BOSS_LV ?? 0), REACT = Number(process.env.REACT ?? 0), START = Number(process.env.START ?? 2), FLOORS = Number(process.env.FLOORS ?? 6), ELITE_EVERY = 6, DT = 1 / 30, CAP = 90;
const HP = Number(process.env.BHP ?? 0.4), ATK = Number(process.env.BATK ?? 0.7);
const TREE = (process.env.TREE ?? 'g1,g2,s2,ult').split(',');
const PLUS: Record<string, string[]> = {}; for (const kv of (process.env.TREE_PLUS ?? '').split(',').filter(Boolean)) { const [h, id] = kv.split(':'); (PLUS[h] ??= []).push(id); }   // partner rules (Shatterpoint: mage:r2b)
// RP12: SNAPS=file,file (test/sim.ts SNAP_GEAR=file, the seeded good bots' party the first time it meets each boss floor)
const SNAPS: Record<number, any[]> = {}; for (const f of (process.env.SNAPS ?? '').split(',').filter(Boolean)) for (const s of JSON.parse(readFileSync(f, 'utf8'))) (SNAPS[s.floor] ??= []).push(s);
let seedA = 1;
const seed = (s: number) => { seedA = s >>> 0; Math.random = () => { seedA = (seedA + 0x6D2B79F5) >>> 0; let t = seedA; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

type M = { fights: number; sec: number; won: number; wipes: number; bossFights: number; bossSec: number; bossWon: number; bossWipes: number; bossTaken: number; byBoss: Record<number, { n: number; won: number; sec: number; taken: number }>; taken: number; healed: number; items: number; rare: number; sets: number; gold: number; runs: number };
function bench(card: string): M {
  const m: M = { fights: 0, sec: 0, won: 0, wipes: 0, bossFights: 0, bossSec: 0, bossWon: 0, bossWipes: 0, bossTaken: 0, byBoss: {}, taken: 0, healed: 0, items: 0, rare: 0, sets: 0, gold: 0, runs: RUNS };
  for (let run = 0; run < RUNS; run++) {
    seed(9001 + run * 131);
    S.g = initialState(); S.g.day = 2; S.g.realLifeOff = true;
    S.g.trees = Object.fromEntries(['knight', 'rogue', 'mage', 'healer'].map(h => [h, [...TREE, ...(PLUS[h] ?? [])]])) as any;
    S.g.relics = CARDS.filter(c => c.relic).map(c => c.id);
    startNight(); S.g.howto = false;
    travelToDungeon();
    const n = N(), r = n.run!.rp!;
    const rush = card.startsWith('rush') ? Number(card.slice(4) || 2) : 0;   // F2 (#484): 'rush' / 'rush1.5': a Goblin Fuel drunk before each boss fight, its rush the whole fight, at that attack speed
    r.taken = card === 'none' || rush ? [] : [card];
    Object.assign(BAND, { taken: 0, healed: 0, sets: 0, gold: 0 });
    const it0 = PACE.items, ra0 = PACE.rarePlus;
    let goblins = 0, wiped = false;
    if (MODE === 'boss') {   // RP11: the three bosses, each from full health at his floor's level
      for (const bf of BOSS_FLOORS) {
        seed(9001 + run * 131 + bf * 17);
        const snap = (bf >= 10 || process.env.SNAP5) && SNAPS[bf]?.length ? SNAPS[bf][run % SNAPS[bf].length] : undefined;   // F2: SNAP5=1 uses the bot's party at floor 5 too   // RP12: a later boss meets the good bot's own party at his floor (levels, gear, trees), enemies at full size
        S.g.trees = Object.fromEntries(['knight', 'rogue', 'mage', 'healer'].map(h => [h, [...new Set([...TREE, ...(PLUS[h] ?? []), ...(snap?.trees?.[h] ?? [])])]])) as any;   // every skill owned, as fair, plus the bot's own nodes
        if (snap) { snap.heroes.forEach((sh: any) => { const h = S.g.heroes.find(x => x.id === sh.id)!; h.level = sh.level + BOSS_LV; h.gear = structuredClone(sh.gear); }); }
        for (const h of S.g.heroes) { if (!snap) h.level = bf + 2 + BOSS_LV; h.downed = false; h.hp = maxHp(h); h.cd = h.cd.map(() => 0); h.ult = 0; h.shield = 0; h.atb = 0; h.strike = undefined; }
        n.location = 'dungeon'; n.floor = bf; n.battleIdx = T.BATTLES_PER_FLOOR - 1; n.floorMap = 'plain'; n.goblin = null; n.floorLoot = []; n.floorGold = [];
        n.taunt = n.ward = n.smoke = n.heist = n.lastStand = 0; n.sanctuary = 0; n.frenzy = []; n.rallyBy = [];
        spawnBattle(bf, true, false); n.phase = 'battle';
        if (rush) { setRushAttackMult(rush); setRushOnBosses(process.env.RUSHBOSS !== '0');   // F2: the bench measures the rush ON a boss (RUSHBOSS=0: paused, as RUSH_ON_BOSSES false)
          (n as any).fuel = { rush: 999, crash: 0, cans: 1, billTired: 0, billCrash: 0 }; } else (n as any).fuel = { rush: 0, crash: 0, cans: 0, billTired: 0, billCrash: 0 };
        if (!snap) for (const e of n.enemies) { e.hp = e.maxHp = Math.round(e.maxHp * HP); e.atk = e.atk * ATK; }
        let t = 0, res: string | null = null;
        let next = 0; const tk0 = BAND.taken;
        while (t < BOSS_CAP && !res) {
          if (t >= next) { next = t + REACT; S.g.heroes.forEach((h, i) => { for (const s of [1, 2]) if (!h.downed && h.cd[s] <= 0 && abilityUnlocked(h, s)) queueAbility(i, s); if (!h.downed && h.ult >= 1 && abilityUnlocked(h, ULT_SLOT)) queueAbility(i, ULT_SLOT); }); }   // REACT: a hand that looks at the skill bar every so many seconds
          updateMeters(DT); updateDungeon(DT); t += DT;
          if (n.phase === 'fallen' || !n.run || S.g.heroes.every(h => h.downed) || n.location !== 'dungeon') res = 'wipe'; else if (n.phase !== 'battle') res = 'victory';   // RP11: a wipe sets the phase to 'fallen' (fallen.ts): before, that read as a victory
        }
        m.bossTaken += BAND.taken - tk0;
        m.bossFights++; if (res === 'victory') { m.bossWon++; m.bossSec += t; } else m.bossWipes++;
        const bb = (m.byBoss[bf] ??= { n: 0, won: 0, sec: 0, taken: 0 }); bb.n++; bb.taken += BAND.taken - tk0; if (res === 'victory') { bb.won++; bb.sec += t; }
      }
      continue;
    }
    for (let fl = START; fl < START + FLOORS; fl++) {
      for (let b = 0; b < T.BATTLES_PER_FLOOR; b++) {
        seed(9001 + run * 131 + fl * 17 + b * 3);
        const ef = fl, boss = ef % T.CHECKPOINT_EVERY === 0 && b === T.BATTLES_PER_FLOOR - 1, elite = (fl + run) % ELITE_EVERY === 0 && !boss;
        if (b === 0) for (const h of S.g.heroes) { const share = fl === START ? 1 : h.hp / Math.max(1, maxHp(h)); h.level = fl + 2; if (fl === START) { h.cd = h.cd.map(() => 0); h.ult = 0; } h.hp = Math.round(maxHp(h) * share); if (h.downed) { h.downed = false; h.hp = Math.max(1, Math.round(maxHp(h) * T.DOWNED_REVIVE_PCT)); } }   // HP, cooldowns and ultimates carry; a floor's end gets the downed up (dungeon.ts floorEnd)
        for (const h of S.g.heroes) { h.shield = 0; h.atb = 0; h.strike = undefined; }
        n.location = 'dungeon'; n.floor = ef; n.battleIdx = b; n.floorMap = elite ? 'elite' : 'plain'; n.goblin = null; n.floorLoot = []; n.floorGold = [];
        n.taunt = n.ward = n.smoke = n.heist = n.lastStand = 0; n.sanctuary = 0; n.frenzy = []; n.rallyBy = [];
        spawnBattle(ef, boss, elite); n.phase = 'battle';
        for (const e of n.enemies) { e.hp = e.maxHp = Math.round(e.maxHp * HP); e.atk = e.atk * ATK; }
        let t = 0, res: string | null = null;
        while (t < CAP && !res) {
          S.g.heroes.forEach((h, i) => { for (const s of [1, 2]) if (!h.downed && h.cd[s] <= 0 && abilityUnlocked(h, s)) queueAbility(i, s); if (!h.downed && h.ult >= 1 && abilityUnlocked(h, ULT_SLOT)) queueAbility(i, ULT_SLOT); });
          updateMeters(DT); updateDungeon(DT); t += DT;
          if (n.phase === 'fallen' || !n.run || S.g.heroes.every(h => h.downed) || n.location !== 'dungeon') res = 'wipe'; else if (n.phase !== 'battle') res = 'victory';   // RP11: a wipe sets the phase to 'fallen' (fallen.ts): before, that read as a victory
        }
        m.fights++;
        if (res === 'victory') { m.won++; m.sec += t; if (n.goblin) goblins++; } else if (res === 'wipe') m.wipes++;
        if (res !== 'victory') { wiped = true; break; }   // a wipe (or a stall) ends the run: the rest of its loot is never seen
      }
      if (wiped) break;
    }
    m.taken += BAND.taken; m.healed += BAND.healed; m.sets += BAND.sets; m.gold += BAND.gold;
    m.items += PACE.items - it0 + goblins * T.GOBLIN_DROPS; m.rare += PACE.rarePlus - ra0;
  }
  return m;
}
const per = (m: M) => MODE === 'boss' ? ({ bossClear: m.bossSec / Math.max(1, m.bossWon), bossWipes: m.bossWipes / Math.max(1, m.bossFights), bossTaken: m.bossTaken / Math.max(1, m.bossFights), bossWon: m.bossWon, n: m.bossFights, by: Object.fromEntries(Object.entries(m.byBoss).map(([f, b]) => [f, { won: b.won / b.n, sec: +(b.sec / Math.max(1, b.won)).toFixed(1), taken: Math.round(b.taken / b.n) }])) })
  : MODE === 'frontier' ? ({ wipeRate: m.wipes / m.runs, clear: m.sec / Math.max(1, m.won), fights: m.fights / m.runs, wipes: m.wipes })
  : ({ clear: m.sec / Math.max(1, m.won), taken: m.taken / m.fights, healed: m.healed / m.fights, items: m.items / m.runs, rare: m.rare / m.runs, sets: m.sets / m.runs, gold: m.gold / m.runs, wipes: m.wipes });
const base = per(bench('none'));
const out: Record<string, unknown> = { base };
for (const c of [...CARDS.map(c => c.id), 'rush', 'rush1.5'].filter(id => ONLY.length ? ONLY.includes(id) : !id.startsWith('rush'))) {
  const p = per(bench(c));
  out[c] = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, k === 'wipes' || k === 'n' || k === 'bossWon' || k === 'by' ? v : (base as any)[k] ? +((((v as number) - (base as any)[k]) / (base as any)[k]) * 100).toFixed(1) : 0]));
  if (MODE !== 'fair') (out[c] as any).raw = p;
}
console.log(JSON.stringify(out));
