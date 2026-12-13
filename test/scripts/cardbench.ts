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
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { S, N, initialState } from '../../src/core/state';
import { T } from '../../src/config/tuning';
if (process.env.TOVR) Object.assign(T, JSON.parse(process.env.TOVR));
import { startNight } from '../../src/systems/night';
import { travelToDungeon, updateDungeon } from '../../src/systems/dungeon';
import { spawnBattle, queueAbility, abilityUnlocked } from '../../src/systems/battle';
import { updateMeters } from '../../src/systems/meters';
import { maxHp } from '../../src/systems/stats';
import { jackpotDrop } from '../../src/systems/loot';
import { PACE, BAND } from '../../src/systems/pacing';
import { CARDS } from '../../src/data/cards';
import { ULT_SLOT } from '../../src/data/heroes';

const RUNS = Number(process.argv[2] ?? 30), ONLY = (process.argv[3] ?? '').split(',').filter(Boolean);
const START = Number(process.env.START ?? 2), FLOORS = Number(process.env.FLOORS ?? 6), ELITE_EVERY = 6, DT = 1 / 30, CAP = 90;
const HP = Number(process.env.BHP ?? 0.4), ATK = Number(process.env.BATK ?? 0.7);
const TREE = (process.env.TREE ?? 'g1,g2,s2,ult').split(',');
const PLUS: Record<string, string[]> = {}; for (const kv of (process.env.TREE_PLUS ?? '').split(',').filter(Boolean)) { const [h, id] = kv.split(':'); (PLUS[h] ??= []).push(id); }   // partner rules (Shatterpoint: mage:r2b)
let seedA = 1;
const seed = (s: number) => { seedA = s >>> 0; Math.random = () => { seedA = (seedA + 0x6D2B79F5) >>> 0; let t = seedA; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

type M = { fights: number; sec: number; won: number; wipes: number; taken: number; healed: number; items: number; rare: number; sets: number; gold: number; runs: number };
function bench(card: string): M {
  const m: M = { fights: 0, sec: 0, won: 0, wipes: 0, taken: 0, healed: 0, items: 0, rare: 0, sets: 0, gold: 0, runs: RUNS };
  for (let run = 0; run < RUNS; run++) {
    seed(9001 + run * 131);
    S.g = initialState(); S.g.day = 2; S.g.realLifeOff = true;
    S.g.trees = Object.fromEntries(['knight', 'rogue', 'mage', 'healer'].map(h => [h, [...TREE, ...(PLUS[h] ?? [])]])) as any;
    S.g.relics = CARDS.filter(c => c.relic).map(c => c.id);
    startNight(); S.g.howto = false;
    travelToDungeon();
    const n = N(), r = n.run!.rp!;
    r.taken = card === 'none' ? [] : [card];
    Object.assign(BAND, { taken: 0, healed: 0, sets: 0, gold: 0 });
    const it0 = PACE.items, ra0 = PACE.rarePlus;
    if (card === 'jackpot') jackpotDrop();
    let goblins = 0, wiped = false;
    for (let fl = START; fl < START + FLOORS; fl++) {
      for (let b = 0; b < T.BATTLES_PER_FLOOR; b++) {
        seed(9001 + run * 131 + fl * 17 + b * 3);
        const boss = fl % T.CHECKPOINT_EVERY === 0 && b === T.BATTLES_PER_FLOOR - 1, elite = (fl + run) % ELITE_EVERY === 0 && !boss;
        if (b === 0) for (const h of S.g.heroes) { const share = fl === START ? 1 : h.hp / Math.max(1, maxHp(h)); h.level = fl + 2; if (fl === START) { h.cd = h.cd.map(() => 0); h.ult = 0; } h.hp = Math.round(maxHp(h) * share); if (h.downed) { h.downed = false; h.hp = Math.max(1, Math.round(maxHp(h) * T.DOWNED_REVIVE_PCT)); } }   // HP, cooldowns and ultimates carry; a floor's end gets the downed up (dungeon.ts floorEnd)
        for (const h of S.g.heroes) { h.shield = 0; h.atb = 0; h.strike = undefined; }
        n.location = 'dungeon'; n.floor = fl; n.battleIdx = b; n.floorMap = elite ? 'elite' : 'plain'; n.goblin = null; n.floorLoot = []; n.floorGold = [];
        n.taunt = n.ward = n.smoke = n.heist = n.lastStand = 0; n.sanctuary = 0; n.afterglow = null; n.frenzy = []; n.rallyBy = [];
        spawnBattle(fl, boss, elite); n.phase = 'battle';
        for (const e of n.enemies) { e.hp = e.maxHp = Math.round(e.maxHp * HP); e.atk = e.atk * ATK; }
        let t = 0, res: string | null = null;
        while (t < CAP && !res) {
          S.g.heroes.forEach((h, i) => { for (const s of [1, 2]) if (!h.downed && h.cd[s] <= 0 && abilityUnlocked(h, s)) queueAbility(i, s); if (!h.downed && h.ult >= 1 && abilityUnlocked(h, ULT_SLOT)) queueAbility(i, ULT_SLOT); });
          updateMeters(DT); updateDungeon(DT); t += DT;
          if (n.phase !== 'battle') res = 'victory'; else if (S.g.heroes.every(h => h.downed) || n.location !== 'dungeon') res = 'wipe';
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
const per = (m: M) => ({ clear: m.sec / Math.max(1, m.won), taken: m.taken / m.fights, healed: m.healed / m.fights, items: m.items / m.runs, rare: m.rare / m.runs, sets: m.sets / m.runs, gold: m.gold / m.runs, wipes: m.wipes });
const base = per(bench('none'));
const out: Record<string, unknown> = { base };
for (const c of CARDS.map(c => c.id).filter(id => !ONLY.length || ONLY.includes(id))) {
  const p = per(bench(c));
  out[c] = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, k === 'wipes' ? v : (base as any)[k] ? +((((v as number) - (base as any)[k]) / (base as any)[k]) * 100).toFixed(1) : 0]));
}
console.log(JSON.stringify(out));
