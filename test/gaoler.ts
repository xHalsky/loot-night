// The Gaoler's harness (#255, section 7 of the handoff): the first boss's fight, played by bots that differ in how much
// of what they found they put on (`equipRate`) and whether they answer his Smash (`answers`). Every cell is a real seeded
// run of floors 1 to 4 followed by the Gaoler, with the real systems (the RPG alone: the real-life half is off).
//   npx tsx test/gaoler.ts                 the whole table, 4 heroes, 200 runs a row
//   RUNS=40 PARTY=3 npx tsx test/gaoler.ts the same, quicker or with Hixx left out
//   ROWS=1:on,0.5:off npx tsx test/gaoler.ts   only these rows (equipRate:answers)
//   SOULS=n                                the save's Souls before the run, spent on the bot's tree plan (default 0: a fresh save)
//   LN_TEST=1 (npm test sets it)           a quick pass: 5 runs of the prepared row, no table check (the table check is STRICT=1, on in npm test once #255 is tuned)
//   TUNE='{"BOSS_SLAM_PCT":0.5}'           tuning values for an experiment, as in sim.ts
// `answers` is about the boss fight only: floors 1 to 4 are always played with their skills.
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { S, N, initialState } from '../src/core/state';
import { step } from '../src/core/loop';
import { startNight } from '../src/systems/night';
import { travelToDungeon, choosePath } from '../src/systems/dungeon';
import { skipFallen } from '../src/systems/fallen';
import { queueAbility, abilityUnlocked, betweenFights, moveOf } from '../src/systems/battle';
import { canWear } from '../src/systems/gear';
import { heroStats, maxHp } from '../src/systems/stats';
import { equipOn } from '../src/systems/bag';
import { skipDrop, takeDrop } from '../src/systems/loot';
import { takeGold } from '../src/systems/gold';
import { lootWatching } from '../src/systems/lootcues';
import { chooseCurio, curioBlocked } from '../src/systems/curios';
import { CURIO_BY_ID } from '../src/data/curios';
import { buyNode, nodeState, owns } from '../src/systems/tree';
import { inTree, type NodeId } from '../src/data/trees';
import { DEFAULT_ORDER } from '../src/data/heroes';
import { T } from '../src/config/tuning';
import { bossFight, chainMult, bossWipeLines, BOSS_WIPE } from '../src/data/bosses';
import { genItem, itemEntry, autoSalvages } from '../src/systems/loot';
import { isUpgradeForSomeone } from '../src/systems/boys';
if (process.env.TUNE) Object.assign(T as any, JSON.parse(process.env.TUNE));

const BOSS_FLOOR = T.CHECKPOINT_EVERY;   // the Gaoler stands at the first checkpoint
const mulberry = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const score = (st: any) => st.atk * 3 + st.hp * 0.3 + st.armor * 2 + st.speed * 3 + st.crit;   // the sim's own
const TREE_PLAN = ['g1', 'g2', 's2', 'm1', 'm2', 'm3', 'p1', 'r1a', 'ult', 'p2', 'r2a', 'q1', 'a1', 'q2', 'a2'] as const;
function buyTrees() {
  for (let pass = 0; pass < 40; pass++) {
    let any = false;
    for (const h of S.g.heroes) {
      const next = TREE_PLAN.find(id => inTree(h.id, id) && !owns(h.id, id) && nodeState(h.id, id) !== 'shut');
      if (next && nodeState(h.id, next) === 'buy') { buyNode(h.id, next); any = true; }
    }
    if (!any) break;
  }
}

export interface Opts { equipRate: number; answers: boolean; party: 3 | 4; souls?: number; retry?: boolean }   // retry (#256): wiped at him, run floors 1 to 4 again equipping everything (equipRate 1) and fight him again
export interface Run {
  seed: number; reached: boolean; win: boolean; preWipeFloor: number; killSec: number; slamsLanded: number; slamsStopped: number;
  downed: number; removed: number; potential: number; bossFracAtEnd: number; slots: number[]; found: number; equipped: number; elapsed: number;
  chain: number; line: string; casts: number[]; bossMax: number; dps: number; heroHp: Record<string, number>; firstSmashLethal: boolean;
  first?: { win: boolean; slots: number[] }; wornKept?: number;   // retry: the first attempt, and how many worn items it kept
}

export function runOnce(seed: number, o: Opts): Run {
  Math.random = mulberry(seed);
  const bot = mulberry(seed * 2654435761 + 99);
  S.g = initialState(); S.g.day = 3;   // O3: the whole party's keys (Tuesday) and Flow (Thursday) are on
  startNight(); S.g.howto = false; S.g.realLifeOff = true;
  if (o.party === 3) { S.g.heroes = DEFAULT_ORDER[0].map(id => S.g.heroes.find(h => h.id === id)!); S.g.orderSet = true; }
  S.g.mats = o.souls ?? 0; if (S.g.mats) buyTrees();
  S.g.startFloor = 1;
  travelToDungeon();
  const dt = 1 / 60;
  const r: Run = { seed, reached: false, win: false, preWipeFloor: 0, killSec: 0, slamsLanded: 0, slamsStopped: 0, downed: 0, removed: 0, potential: 0, bossFracAtEnd: 1, slots: [], found: 0, equipped: 0, elapsed: 0, chain: 0, line: '', casts: [], bossMax: 0, dps: 0, heroHp: {}, firstSmashLethal: false };
  const decided = new Map<string, boolean>(); const seenAt = new Map<string, number>();
  let t = 0, bossT0 = 0, bossMax = 0, prevWind = false; let prevHp: number[] = []; let eq = o.equipRate, attempt = 1;
  const answerSlots = (h: { id: string }, s: number) => (h.id === 'knight' && (s === 1 || s === 2)) || (h.id === 'healer' && s === 2);   // Taunt, Bash, Ward
  while (S.g.screen === 'night' && t < 3000) {
    const n = N();
    const boss = n.enemies.find(e => e.boss);
    const inBoss = !!boss && boss.hp > 0;
    if (inBoss && !r.reached) { r.reached = true; bossT0 = t; bossMax = r.bossMax = boss!.maxHp; r.slots = S.g.heroes.map(h => Object.values(h.gear).filter(Boolean).length); for (const h of S.g.heroes) r.heroHp[h.id] = maxHp(h); prevHp = S.g.heroes.map(h => h.hp); }
    const skills = !inBoss || o.answers;
    if (n.phase === 'mapChoice' && !n.selected) { const k = n.paths?.findIndex(c => c.map) ?? -1; choosePath(k >= 0 ? k : 0); }
    if (n.phase === 'curio' && n.curio?.stage === 'ask') { const ch = CURIO_BY_ID[n.curio.id].choices.map(c => c.id).find(c => !curioBlocked(c)); if (ch) chooseCurio(ch); }
    if (n.dropPopup) skipDrop();
    if (n.location === 'dungeon' && lootWatching()) {   // loot by hand, 0.6 to 1.5 s after it lands (the sim's reaction)
      for (const l of [...n.floorLoot]) { const id = l.entry.id; if (!seenAt.has(id)) seenAt.set(id, t + T.BOT_PICK_SEC[0] + bot() * (T.BOT_PICK_SEC[1] - T.BOT_PICK_SEC[0])); else if (t >= seenAt.get(id)!) takeDrop(id, true); }
      for (const p of [...n.floorGold]) { const id = 'g' + p.id; if (!seenAt.has(id)) seenAt.set(id, t + T.BOT_PICK_SEC[0] + bot() * (T.BOT_PICK_SEC[1] - T.BOT_PICK_SEC[0])); else if (t >= seenAt.get(id)!) takeGold(p.id, true); }
    }
    if (!inBoss && n.phase === 'walk' && Math.floor(t * 2) !== Math.floor((t - dt) * 2)) {   // the bot gears up on the walk, a found upgrade only when its roll says so
      for (const e of [...S.g.bag]) {
        if (e.kind !== 'item' || !e.item.identified) continue;
        let best = -1, gain = 0;
        S.g.heroes.forEach((h, i) => { if (!canWear(h, e.item)) return; const d = score(heroStats(h, { [e.item.slot]: e.item })) - score(heroStats(h)); if (d > gain) { gain = d; best = i; } });
        if (best < 0) continue;
        if (!decided.has(e.id)) { decided.set(e.id, bot() < eq); r.found++; }
        if (decided.get(e.id)) { n.selected = e.id; equipOn(best); r.equipped++; }
      }
    }
    const answering = o.answers && inBoss;
    const slamming = inBoss && (boss!.wind ?? 0) > 0 && moveOf(boss!) === 'slam';
    const windAge = slamming ? boss!.windMax! - boss!.wind! : 0;
    if (skills && n.action === 'none' && n.phase === 'battle') {
      S.g.heroes.forEach((h, i) => [1, 2, 3].forEach(s => {
        if (h.cd[s] > 0 || !abilityUnlocked(h, s) || (s === 3 && h.ult < 1) || h.downed || !n.enemies.some(e => e.hp > 0)) return;
        if (answering && answerSlots(h, s)) { if (slamming && windAge >= 0.5 && !(h.id === 'knight' && s === 2 && boss!.braced)) queueAbility(i, s); return; }   // held for the Smash, cast half a second into the wind-up
        queueAbility(i, s);
      }));
    }
    if (skills && !inBoss && n.action === 'none' && betweenFights()) {   // heal up between fights: Miracle for a downed hero, Mend under 70%
      const pi = S.g.heroes.findIndex(h => h.id === 'healer'), p = S.g.heroes[pi];
      if (p && !p.downed && !p.moving) {
        if (S.g.heroes.some(h => h.downed) && p.ult >= 1 && abilityUnlocked(p, 3)) queueAbility(pi, 3);
        else if (S.g.heroes.some(h => !h.downed && h.hp < maxHp(h) * 0.7) && p.cd[1] <= 0 && abilityUnlocked(p, 1)) queueAbility(pi, 1);
      }
    }
    const hpBefore = S.g.heroes.map(h => h.hp);
    step(dt); t += dt;
    // Smash accounting: the wind-up ended this frame (it landed, or Bash stopped it)
    const b2 = N().enemies.find(e => e.boss);
    const windNow = !!b2 && (b2.wind ?? 0) > 0 && moveOf(b2) === 'slam';
    if (prevWind && !windNow && b2) {
      const f = bossFight(b2.defId), mult = f ? chainMult(f, b2.smashN ?? 1) : 1;
      const share = (i: number) => f ? (T.GAOLER_REF_HERO_HP[S.g.heroes[i].id] ?? maxHp(S.g.heroes[i])) * f.smash.pctOfRefHeroHp * mult : maxHp(S.g.heroes[i]) * T.BOSS_SLAM_PCT;
      // Smash #1 and #2 never kill a full-HP hero (2.4): the damage of the first two against every hero's max HP, checked on the first Smash of the fight
      if (f && (b2.smashN ?? 1) <= 2 && S.g.heroes.some((h, i) => share(i) >= maxHp(h))) r.firstSmashLethal = true;
      const potential = hpBefore.reduce((a, hp, i) => a + (hp > 0 ? share(i) : 0), 0);
      const lost = hpBefore.reduce((a, hp, i) => a + Math.max(0, hp - S.g.heroes[i].hp), 0);
      r.potential += potential;
      if (b2.braced) { r.slamsStopped++; r.removed += potential; } else { r.slamsLanded++; r.removed += Math.max(0, potential - lost); }
    }
    if (!prevWind && windNow && b2) r.casts.push(+b2.aliveSec.toFixed(2));   // his clock: the cast starts at 8, 17, 26 ...
    prevWind = windNow;
    const m = N(), bb = m.enemies.find(e => e.boss);
    if (bb && r.reached) { r.chain = bb.smashN ?? 0; r.dps = (bossMax - Math.max(0, bb.hp)) / Math.max(0.1, t - bossT0); }
    if (r.reached && bb && bb.hp <= 0) { r.win = true; r.killSec = t - bossT0; r.downed = S.g.heroes.filter(h => h.downed).length; r.bossFracAtEnd = 0; break; }
    if (m.phase === 'fallen' || m.fallen || S.g.heroes.every(h => h.downed)) {
      if (r.reached && o.retry && attempt === 1) {   // the retry (#256): his mercy keeps what they wear; back down, everything found worn this time
        r.first = { win: false, slots: r.slots };
        while (N().fallen && t < 3000) { skipFallen(true); step(dt); t += dt; }
        r.wornKept = S.g.heroes.reduce((a, h) => a + Object.values(h.gear).filter(Boolean).length, 0);
        attempt = 2; eq = 1; r.reached = false; prevWind = false; decided.clear(); seenAt.clear();
        S.g.startFloor = 1; travelToDungeon(); continue;
      }
      if (r.reached) { r.killSec = t - bossT0; r.downed = S.g.heroes.length; r.bossFracAtEnd = bb ? Math.max(0, bb.hp) / bb.maxHp : 1; r.line = m.runCard?.bossLines?.[0] ?? ''; } else r.preWipeFloor = m.floor;
      break;
    }
  }
  r.elapsed = t;
  return r;
}

const med = (a: number[]) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const pct = (x: number, n: number) => (100 * x / Math.max(1, n)).toFixed(0) + '%';
export function cell(o: Opts, runs: number) {
  const rs: Run[] = []; for (let i = 1; i <= runs; i++) rs.push(runOnce(i, o));
  const reached = rs.filter(r => r.reached), wins = rs.filter(r => r.win);
  return {
    ...o, runs, winRate: wins.length / runs, reachRate: reached.length / runs, winOfReached: wins.length / Math.max(1, reached.length),
    killSecMed: med(wins.map(r => r.killSec)), slamsLanded: med(reached.map(r => r.slamsLanded)), slamsStopped: med(reached.map(r => r.slamsStopped)),
    downedMed: med(wins.map(r => r.downed)), removedPct: reached.length ? reached.reduce((a, r) => a + (r.potential ? r.removed / r.potential : 0), 0) / reached.length : 0,
    bossFracOnWipe: med(reached.filter(r => !r.win).map(r => r.bossFracAtEnd)), chainMed: med(reached.map(r => r.chain)),
    slots5of6: reached.length ? reached.filter(r => r.slots.every(s => s >= 5)).length / reached.length : 0, slotsMean: reached.length ? reached.reduce((a, r) => a + r.slots.reduce((x, y) => x + y, 0) / r.slots.length, 0) / reached.length : 0,
    foundMed: med(rs.map(r => r.found)), preWipes: rs.filter(r => !r.reached).length, runs_: rs,
  };
}
export const ROWS: Array<[number, boolean]> = [[1, true], [0.75, true], [0.5, true], [0.25, true], [0, true], [1, false], [0.5, false]];
export const TARGET: Record<string, [number, number]> = { '1:on': [85, 92], '0.75:on': [60, 75], '0.5:on': [30, 45], '0.25:on': [8, 15], '0:on': [0, 3], '1:off': [40, 55], '0.5:off': [0, 10] };

/** The rules the table does not show (#255): clocked Smash, the chain, fairness, the gear supply, the wipe lines. Exits nonzero on a FAIL. */
export function rules() {
  let bad = 0; const ok = (c: boolean, m: string) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) bad++; };
  const f = bossFight('bailiff')!;
  { const want = [1, 2, 3, 4, 5, 6, 7].map(n => +(1 + T.CHAIN_STEP * Math.max(0, n - (T.CHAIN_FROM - 1))).toFixed(4)); const got = [1, 2, 3, 4, 5, 6, 7].map(n => +chainMult(f, n).toFixed(4));
    ok(got[0] === 1 && got[1] === 1 && got.join(' ') === want.join(' ') && got[2] > 1, `the chain: Smash 1 to 7 hit x${got.join(', x')} (CHAIN_STEP ${T.CHAIN_STEP} from the third; the first two never grow)`); }
  let r = runOnce(1, { equipRate: 1, answers: true, party: 4 });
  for (let sd = 2; !r.reached && sd <= 10; sd++) r = runOnce(sd, { equipRate: 1, answers: true, party: 4 });   // the first seed that reaches him (#318: seed 1 can wipe on floors 1 to 4, about 1 run in 8)
  const want = [0, 1, 2, 3].map(i => T.SMASH_FIRST_SEC + i * T.SMASH_GAP_SEC);
  ok(r.reached && want.every((w, i) => r.casts[i] == null || Math.abs(r.casts[i] - w) < 0.1), `his clock: Smash casts start at ${want.join(', ')} s of the fight (saw ${r.casts.join(', ')})`);
  const bare = (id: string) => ({ knight: 130, rogue: 85, mage: 75, healer: 90 } as Record<string, number>)[id];
  const worst = ['knight', 'rogue', 'mage', 'healer'].map(id => ({ id, dmg: (T.GAOLER_REF_HERO_HP[id]) * T.SMASH_PCT * chainMult(f, 2), hp: bare(id) }));
  ok(worst.every(w => w.dmg < w.hp), `Smash #1 and #2 never kill a full-HP hero, however bare (${worst.map(w => `${w.id} ${w.dmg.toFixed(0)} of ${w.hp}`).join(', ')})`);
  ok([0, 1, 2, 3].some(k => r.bossMax === Math.round(T.GAOLER_REF_PARTY_DPS * T.GAOLER_KILL_SEC * (1 + T.BLESS_RITUAL_HP) ** k)), `his HP is REF_PARTY_DPS x KILL_SEC = ${r.bossMax} (times the Ritual's chant if the run took one), not the floor formula's`);
  // the wipe lines are picked by the fight's state
  const a = bossWipeLines('bailiff', 0.7)!, b = bossWipeLines('bailiff', 0.5)!, c = bossWipeLines('bailiff', 0.1)!;
  ok(a[0] === BOSS_WIPE.bailiff.long && b[0] === BOSS_WIPE.bailiff.close && c[0] === BOSS_WIPE.bailiff.close && a[1] === BOSS_WIPE.bailiff.always, 'boss wipe lines: above half HP the long-fight line, at half or below the close one, the answer always');
  ok(Object.values(BOSS_WIPE).every(w => Object.values(w).every(l => !/\u2014|\d+ ?%|power|ilvl/i.test(l))), 'no wipe line holds an em dash, a percentage or a power number');
  // gear supply: auto-salvage never eats an upgrade; an empty slot is likelier on floors 1 to 4
  Math.random = mulberry(7); S.g = initialState(); S.g.day = 3; startNight(); S.g.howto = false; S.g.realLifeOff = true; S.g.autoSalvage = true;
  const knight = S.g.heroes.find(h => h.id === 'knight')!;
  const up = genItem(4, 0, 0, { rarity: 'common', slot: 'boots' }), down = { ...genItem(1, 0, 0, { rarity: 'common', slot: 'boots' }), id: 'dn' };   // item power grows with the item level
  for (const h of S.g.heroes) h.gear.boots = { ...down, id: 'w' + h.id } as any;
  ok(isUpgradeForSomeone(up) && autoSalvages(itemEntry(up)) === false, 'auto-salvage keeps a common that is an upgrade for someone in the party');
  ok(autoSalvages(itemEntry({ ...down, id: 'dn2' })) === true && !isUpgradeForSomeone(down), 'auto-salvage still takes a common that is no upgrade for anyone');
  for (const h of S.g.heroes) for (const sl of ['weapon', 'helm', 'armor', 'boots', 'ring', 'trinket'] as const) if (!(h.id === 'knight' && sl === 'helm')) (h.gear as any)[sl] = { ...down, id: `f${h.id}${sl}`, slot: sl };
  delete (knight.gear as any).helm;
  let hit = 0; const N0 = 400; for (let i = 0; i < N0; i++) { const it = genItem(2, 0); if (it.slot === 'helm' && it.cls === 'knight') hit++; }
  ok(hit / N0 > 0.5, `floors 1 to 4: with one empty slot in the party (the Knight's helm) ${(100 * hit / N0).toFixed(0)}% of plain drops fill it (EMPTY_SLOT_BIAS ${T.EMPTY_SLOT_BIAS}; 1/${6 * 4 - 0} without it)`);
  let late = 0; for (let i = 0; i < N0; i++) { const it = genItem(T.EMPTY_SLOT_BIAS_UNTIL + 1, 0); if (it.slot === 'helm' && it.cls === 'knight') late++; }
  ok(late / N0 < 0.15, `from floor ${T.EMPTY_SLOT_BIAS_UNTIL + 1} the bias is off (${(100 * late / N0).toFixed(0)}%)`);
  return bad;
}

if (process.argv[1]?.endsWith('gaoler.ts')) {
  if (process.env.LN_TEST || process.env.RULES) { const bad = rules(); if (bad) { console.log(`FAIL ${bad} rule check(s)`); process.exit(1); } if (process.env.RULES) process.exit(0); }
  const quick = !!process.env.LN_TEST && !process.env.RUNS, runs = Number(process.env.RUNS ?? (quick ? 5 : 200)), party = (Number(process.env.PARTY ?? 4) === 3 ? 3 : 4) as 3 | 4, souls = Number(process.env.SOULS ?? 0);
  if (process.env.MEASURE) {   // the prepared bot's sustained damage on him and its heroes' max HP at his door: the constants in tuning.ts
    const rs: Run[] = []; for (let i = 1; i <= runs; i++) rs.push(runOnce(i, { equipRate: 1, answers: true, party, souls }));
    const reached = rs.filter(r => r.reached);
    console.log(`MEASURE ${party} heroes, ${runs} runs, ${reached.length} reached him`);
    console.log(`  GAOLER_REF_PARTY_DPS ${med(reached.map(r => r.dps)).toFixed(1)}  (median kill ${med(reached.filter(r => r.win).map(r => r.killSec)).toFixed(1)} s)`);
    console.log(`  GAOLER_REF_HERO_HP ${JSON.stringify(Object.fromEntries(['knight', 'rogue', 'mage', 'healer'].filter(id => reached.some(r => id in r.heroHp)).map(id => [id, Math.round(med(reached.map(r => r.heroHp[id]).filter(x => x != null)))])))}`);
    process.exit(0);
  }
  if (process.env.RETRY) {   // the retry check (#256, section 7): the 0.5 bot that wipes at him keeps its worn gear, runs 1 to 4 again at equipRate 1, fights him again
    const rs: Run[] = []; for (let i = 1; i <= runs; i++) rs.push(runOnce(i, { equipRate: 0.5, answers: true, party, souls, retry: true }));
    const again = rs.filter(r => r.first), won = again.filter(r => r.win), firstWins = rs.filter(r => !r.first && r.win);
    const prep = cell({ equipRate: 1, answers: true, party, souls }, runs);
    console.log(`RETRY ${party} heroes, ${runs} runs of the 0.5 bot: ${firstWins.length} won the first time, ${again.length} wiped at him and came back`);
    console.log(`  second attempt: ${pct(won.length, again.length)} won (the prepared bot's first attempt: ${(100 * prep.winRate).toFixed(0)}%), worn items kept ${med(again.map(r => r.wornKept ?? 0))} (median of ${S.g.heroes.length * 6} slots), slots at the second fight ${med(again.filter(r => r.reached).map(r => r.slots.reduce((a, b) => a + b, 0)))}`);
    process.exit(0);
  }
  const want = process.env.ROWS?.split(',') ?? (quick ? ['1:on'] : undefined);
  const rows = ROWS.filter(([e, a]) => !want || want.includes(`${e}:${a ? 'on' : 'off'}`));
  console.log(`Gaoler harness: ${party} heroes, ${souls} Souls, ${runs} runs a row, floors 1 to ${BOSS_FLOOR - 1} then the boss`);
  console.log('row            win%  (target)  reach%  kill s  smash hit/stopped  downed  removed%  boss HP left on wipe  5of6 slots  found');
  const out: unknown[] = []; let bad = 0;
  for (const [e, a] of rows) {
    const c = cell({ equipRate: e, answers: a, party, souls }, runs);
    const key = `${e}:${a ? 'on' : 'off'}`, tg = TARGET[key], w = 100 * c.winRate, inT = w >= tg[0] - 0.5 && w <= tg[1] + 0.5;
    out.push({ ...c, runs_: undefined });
    console.log(`${key.padEnd(12)} ${w.toFixed(0).padStart(5)}%  ${(tg[0] + '-' + tg[1]).padStart(7)}  ${pct(c.reachRate, 1).padStart(6)}  ${c.killSecMed.toFixed(0).padStart(6)}  ${String(c.slamsLanded).padStart(5)}/${String(c.slamsStopped).padEnd(7)}  ${String(c.downedMed).padStart(6)}  ${(100 * c.removedPct).toFixed(0).padStart(7)}%  ${(100 * c.bossFracOnWipe).toFixed(0).padStart(18)}%  ${pct(c.slots5of6, 1).padStart(9)}  ${String(c.foundMed).padStart(5)}${inT ? '' : '   OUT'}`);
    if (!inT) bad++;
  }
  if (process.env.JSON) console.log(JSON.stringify(out));
  if (process.env.STRICT && bad) { console.log(`FAIL ${bad} rows outside the target`); process.exit(1); }
}
