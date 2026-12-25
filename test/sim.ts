import { relicPick, relicWaits } from '../src/systems/reliquary';
import { relicHold, beatClose } from '../src/systems/beat';
import { teaseNow, teaseBreak, teasePull, teaseHold, setTeaseReady } from '../src/systems/desktease';
import { rubNow, rubKey, rubMove, rubDown, rubUp, setRubFoot } from '../src/systems/massage';
import { setRubReady } from '../src/systems/massageweek';
setRubFoot(() => true); if (process.env.NORUB) setRubReady(() => false);   // #623: the massages off (the measure's before)
import { claspNow, claspMove, claspDown, claspUp } from '../src/systems/clasp';
let claspA = 0, claspN = 0;
import { setTowelReady } from '../src/systems/towelweek';
import { towelNow, towelMove, towelDown, towelUp } from '../src/systems/towel';
if (process.env.NOTOWEL) setTowelReady(() => false);   // #630: the towel scene off (the measure's before)
let awaySec = 0, towels = 0, towelClock = 0; const towelSeen = new Set<object>();   // seconds away from the raid, with her or on the way to her; TOWELBOT=give: he hands it over at once (default: he pulls it away twice, the longest)
// RUBSKIP=n: the bot lets each massage's first n asks run out (#624)
const rubSkips: Record<string, Set<object>> = { feet: new Set(), wineRub: new Set() }; const rubSkip = (k: string, ask: object) => { const st = rubSkips[k]; if (!st || !process.env.RUBSKIP) return false; if (st.size < Number(process.env.RUBSKIP)) st.add(ask); return st.has(ask); };
let rubSeek = 0, rubN = -1, rubA = 0, rubs = 0; const rubSeen = new Set<object>();
if (process.env.NOTEASE) setTeaseReady(() => false); else if (process.env.NOCLASP) setTeaseReady(id => id !== 'clasp');   // #631: Friday's off (the measure's before)
if (process.env.NOTEASE) void 0;   // #602: the desk teases off (the measure's before)
import { appendFileSync, writeFileSync } from 'node:fs';
import { plogText, LOG } from '../src/systems/plog';
import { queueAbility, abilityUnlocked, betweenFights, BATTLE_STATS } from '../src/systems/battle';
import { canWear } from '../src/systems/gear';
import { swapHeroes, zoneOf } from '../src/systems/positions';
import { buyNode, nodeState, owns } from '../src/systems/tree';
import { DEFAULT_ORDER } from '../src/data/heroes';
// the good bot puts the line back after a Hook or a Shove (#52, 1.6)
let lineFixes = 0, nodesBought = 0;
// the bot's skill trees (#53): in town, skill 2 first, then the way to the ultimate, the rules, the autocasts
// Hixx's Light Fingers (#189): I after his skill 2, II after the ultimate (NOLF=1: never; a player who likes clicking)
const TREE_PLAN = ['g1', 'g2', 's2', 'lf1', 'm1', 'm2', 'm3', 'p1', 'r1a', 'ult', 'lf2', 'p2', 'r2a', 'q1', 'a1', 'q2', 'a2'] as const;
const lfAt: Record<string, string> = {};   // the night and the night's clock each Light Fingers node was bought
let nightNo = 1;
// LF=first: a player who saves every Soul for Hixx's Nimble, then Light Fingers I, then II, before anything else;
// LF=one: the same for Light Fingers I only, then the plan as usual
const LF_FIRST = process.env.LF === 'first' ? ['g1', 'lf1', 'lf2'] : process.env.LF === 'one' ? ['g1', 'lf1'] : [];
function buyTrees() {
  for (const id of LF_FIRST) {
    if (!S.g.heroes.some(h => h.id === 'rogue') || owns('rogue', id as NodeId)) continue;
    if (nodeState('rogue', id as NodeId) !== 'buy') return;   // saving for it
    if (!buyNode('rogue', id as NodeId)) return; nodesBought++; if (id.startsWith('lf')) lfAt[id] = `${nightNo}@${S.g.night ? Math.round(N().clock) : 0}`;
  }
  for (let pass = 0; pass < 40; pass++) {
    let any = false;
    for (const h of S.g.heroes) {
      const next = TREE_PLAN.find(id => inTree(h.id, id) && !(process.env.NOLF && id.startsWith('lf')) && !owns(h.id, id) && nodeState(h.id, id) !== 'shut');
      if (next && nodeState(h.id, next) === 'buy' && buyNode(h.id, next)) { nodesBought++; any = true;   /* #490: refused before Tuesday */ if (next.startsWith('lf')) lfAt[next] = `${nightNo}@${S.g.night ? Math.round(N().clock) : 0}`; }
    }
    if (!any) break;
  }
}
// loot by hand (#189): the bot takes each drop 0.6 to 1.5 s after it sees it (its own RNG, so the game's stream stays
// the game's), while it watches the game; away or in Excel, nothing, and a fresh reaction when it looks back. A full
// bag: a rare+ worth more than the bag's least valuable unlocked item takes its place (that one goes in the bin); a
// common or uncommon is left to the edge.
let botR = ((Number(process.env.SEED) || 1) * 2654435761) >>> 0;
// the answer bot's own dice (0.226.0, her-asides §6): never Math.random, never the other bot dice
let ansR = ((Number(process.env.SEED) || 1) * 2246822519 + 7) >>> 0;
const ansRand = () => { ansR = (ansR + 0x6D2B79F5) >>> 0; let x = ansR; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const answersGiven = { sweet: 0, rude: 0 }; let ansKey = '', ansAt = Infinity;
/** The good bot answers her after 0.6 to 1.5 s: rude when a boss winds up or a legendary holds on the floor, sweet otherwise. */
function botAnswer(key: string, now: number, give: (k: number) => void) {
  if (key !== ansKey) { ansKey = key; ansAt = now + 0.6 + ansRand() * 0.9; return; }
  if (now < ansAt) return;
  const n = N(), hot = n.enemies.some(e => (e.wind ?? 0) > 0 && e.hp > 0) || n.floorLoot.some(l => l.entry.kind === 'item' && l.entry.item.rarity === 'legendary');
  answersGiven[hot ? 'rude' : 'sweet']++; ansAt = Infinity; give(hot ? 2 : 0);
}
const botRand = () => { botR = (botR + 0x6D2B79F5) >>> 0; let x = botR; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const seenAt = new Map<string, number>(); let trashedFor = 0;
let spiralFallen = false, spiralWorn = 0, spiralRun = 0, spiralWiped = false, spiralStart = 0;   // SPIRAL=1 (#442)
const STEPBACK = !!process.env.STEPBACK;   // #442 (a question, not a fix): after a wipe the next run starts a checkpoint below the wiped run's start
function pickBot(now: number) {
  const n = N();
  relicHold(n.relic?.on === 'floor' && n.relic.t > 1); beatClose();   // E4 (#537): the bots hold for the claim, never look
  if (n.location !== 'dungeon' || !lootWatching()) { seenAt.clear(); return; }
  const nv = (e: any) => (e.kind === 'item' ? e.item.value : 15);
  for (const l of [...n.floorLoot]) {
    const id = l.entry.id;
    if (!seenAt.has(id)) { seenAt.set(id, now + T.BOT_PICK_SEC[0] + botRand() * (T.BOT_PICK_SEC[1] - T.BOT_PICK_SEC[0])); continue; }
    if (now < seenAt.get(id)! || takeDrop(id, true) || !isHigh(l.entry)) continue;
    const worst = S.g.bag.filter((e: any) => !(e.kind === 'item' && e.item.locked)).sort((a, b) => nv(a) - nv(b))[0];
    if (worst && nv(worst) < nv(l.entry) && trashItem({ bag: worst.id }) && takeDrop(id, true)) trashedFor++;
  }
  for (const p of [...n.floorGold]) {   // gold (#219): taken the same way, after the same reaction
    const id = 'g' + p.id;
    if (!seenAt.has(id)) { seenAt.set(id, now + T.BOT_PICK_SEC[0] + botRand() * (T.BOT_PICK_SEC[1] - T.BOT_PICK_SEC[0])); continue; }
    if (now >= seenAt.get(id)!) takeGold(p.id, true);
  }
}
function fixLine() {
  const want = DEFAULT_ORDER[S.g.heroes.length >= 4 ? 1 : 0];
  // the bot puts the line back when a Hook or a Shove moved a hero into the other zone (#318: it was "out of home position")
  if (!S.g.heroes.some(h => zoneOf(h) !== (want.indexOf(h.id) < 2 ? 'front' : 'back')) || S.g.heroes.some(h => h.moving)) return;
  const i = S.g.heroes.findIndex((h, k) => h.id !== want[k]);
  if (i < 0) return;
  swapHeroes(i, S.g.heroes.findIndex(h => h.id === want[i])); lineFixes++;
}
// Headless night simulation with a simple bot player. Run: npx tsx test/sim.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { S, N, initialState } from '../src/core/state';
import { step } from '../src/core/loop';
import { PACE, BAND } from '../src/systems/pacing';
import { maxHp } from '../src/systems/stats';
import { dayName, on } from '../src/systems/week';
import { startNight } from '../src/systems/night';
import { eveningPlan, eveningLaunch } from '../src/systems/evening';
import { ANS, Ans } from '../src/data/jessie';
import { skipFallen } from '../src/systems/fallen';
import { travelToDungeon, choosePath, returnToTown } from '../src/systems/dungeon';
import { fleeOpen, fleeGo, fleeWhy, fleeLoss } from '../src/systems/flee';
import { shardCrush } from '../src/systems/shard';
import { openPicks, takeCard, updatePicks, relicCards, takeRelic } from '../src/systems/picks';
// run picks (RP5): the card bot. The good bot opens a waiting pick when the RPG is in front and she is not coming, reads the cards
// BOT_CARD_SEC, then takes the first of a fixed priority (never skips, never rerolls); it takes a boss's relic at the map the same
// way. The idle bot never opens the cards. NOCARDS=1: the good bot without them (R3's baseline).
const CARD_PRIORITY = ['toll', 'reliquary', 'raidCall', 'bloodFrenzy', 'jackpot',
  'quickening', 'rallyCry', 'shieldThrow', 'twoHands', 'chainFire', 'kindling', 'measuredBlows', 'coldBolt', 'sunder', 'deepCut', 'markedForDeath', 'cellKey', 'confession', 'gaolBell', 'greatBell', 'pyre', 'deepPockets', 'eliteBlood', 'gildedFloors', 'tally', 'setHunter', 'goblinsScent'];
const best = (ids: string[]) => { let bi = 0, bp = 1e9; ids.forEach((id, i) => { const p = CARD_PRIORITY.indexOf(id); if (p >= 0 && p < bp) { bp = p; bi = i; } }); return bi; };
let cardAt = -1; const cardsTaken: Record<string, number> = {}, cardsOffered: Record<string, number> = {};
// RP8's card band (test/scripts/cardband.py): FORCE_CARD=id gives every run from Tuesday that one card and no other (no offers opened,
// no relics taken); FORCE_CARD=none: no cards at all. Each night's line then carries `band` (pacing.ts BAND).
const FORCE = process.env.FORCE_CARD;
function cardBot(now: number) {
  const n = N();
  if (FORCE) { const r = n.run?.rp; if (n.location === 'dungeon' && r && on('picks') && FORCE !== 'none' && !r.taken.includes(FORCE)) { r.taken.push(FORCE); } return; }
  if (n.location !== 'dungeon' || process.env.NOCARDS) return;
  if (n.phase === 'mapChoice' && S.g.relicWait?.length && n.monitor === 'rpg' && !n.switching) { updatePicks(); if (n.relicUp) takeRelic(best(relicCards(n.relicUp))); }
  const r = n.run?.rp; if (!r) return;
  if (r.open) { if (now >= cardAt && r.offer) { r.offer.forEach(id => { cardsOffered[id] = (cardsOffered[id] ?? 0) + 1; }); const id = takeCard(best(r.offer)); if (id) cardsTaken[id] = (cardsTaken[id] ?? 0) + 1; cardAt = now + T.BOT_CARD_SEC; } return; }
  if (r.waiting > 0 && n.monitor === 'rpg' && !n.switching && n.visit.stage === 'idle' && !n.game && openPicks()) cardAt = now + T.BOT_CARD_SEC;
}
import { altTab } from '../src/systems/excel';
import { leanAct } from '../src/systems/lean';
import { inRush, inCrash, fuelFaintNext, fuel, setRushAttackMult } from '../src/systems/fuel';
import { turnAnswer } from '../src/systems/turn';
import { q4Do, q4GoldPick, q4PromoOn, q4Ready, q4Full, q4FillOk, q4Shown, q4CanType, own, macroCost, type Q4Act } from '../src/systems/q4';
import { openPhone, momReply, bossPick, answerSlide, setPhoneHold, textReply, talkPick } from '../src/systems/interrupts';
import { petStroke, plugIn } from '../src/systems/pets';
import { answer as lapAnswer } from '../src/systems/lap';
import { openMonster, monsterDrawerOpen, monsterPlaced, monsterOpenCan, monsterDrank, monsterTossed } from '../src/systems/monster';
import { wakeUp } from '../src/systems/tired';
import { hideCans, takePlate, chatAnswer, cuddleAnswer } from '../src/systems/visits';
import { cuddleDot, cuddlePointer } from '../src/systems/cuddle';
import { skipDrop, takeDrop, isHigh } from '../src/systems/loot';
import { takeGold } from '../src/systems/gold';
import { lootWatching } from '../src/systems/lootcues';
import { inTree, type NodeId } from '../src/data/trees';
import { chooseCurio, curioBlocked } from '../src/systems/curios';
import { startPre, preBlocked } from '../src/systems/preemptive';
import { battOn, battery, deviceBlocked, useDevice, orderTea, phoneDead } from '../src/systems/home';
import type { DeviceId } from '../src/data/home';
import type { Room } from '../src/core/state';
import { CURIO_BY_ID } from '../src/data/curios';
import { T } from '../src/config/tuning';
if (process.env.TOVR) Object.assign(T, JSON.parse(process.env.TOVR));   // try other numbers without editing tuning.ts (targets.py passes the env through)
import { lapSitAnswer } from '../src/systems/lapsit';
import { quipAnswer } from '../src/systems/asides';
import { takeAsk } from '../src/systems/asks';
import { endNight } from '../src/systems/night';
import { herBedtime } from '../src/systems/bedNight';
import { heroStats, heroBaseStats } from '../src/systems/stats';
import { equipOn, clickBagSlot, trashItem } from '../src/systems/bag';
import { salvage, vendor, buildCity, salvageYield } from '../src/systems/town';
import { CITY } from '../src/data/city';
import { STAT_BASE } from '../src/data/items';
const gearBot = process.argv[4] === 'gear';
// TUNE='{"ENEMY_HP_PER_FLOOR":0.35}' tries tuning values without editing tuning.ts (balance experiments, #49).
if (process.env.TUNE) Object.assign(T as any, JSON.parse(process.env.TUNE));
if (process.env.NOBED) (T as any).BED_PAYS = false;   // coming to bed pays nothing, as before 0.441.0 (#626)
if (process.env.TUNE_STAT) Object.assign(STAT_BASE as any, JSON.parse(process.env.TUNE_STAT));   // item stat curves: {"atk":[2,2]}
function score(st: any) { return st.atk * 3 + st.hp * 0.3 + st.armor * 2 + st.speed * 3 + st.crit; }
let equips = 0, skipped = 0, swapped = 0;
function tryEquip() {
  for (const e of [...S.g.bag]) {
    if (e.kind !== 'item' || !e.item.identified) continue;
    let best = -1, gain = 0;
    S.g.heroes.forEach((h, i) => { if (!canWear(h, e.item)) return; const d = score(heroStats(h, { [e.item.slot]: e.item })) - score(heroStats(h)); if (d > gain) { gain = d; best = i; } });   // class gear (#113): its own class only
    if (best >= 0) { N().selected = e.id; equipOn(best); N().selected = null; equips++; }   // #277: the selection used to stay set, and a bot with a selection never picked its path at the stairs (stalls of 100 to 300 s)
  }
}

const mode = process.argv[2] ?? 'good';   // good | idle
const BEDBOT = Number(process.env.BEDBOT ?? 0); let hour1 = 0;   // BEDBOT=1, 2, 3: he goes to bed at that rung every night (#626); hour1: visits before 21:00
const sleepAt = Number(process.argv[3] ?? T.BEDTIME);
// NIGHTS=n plays n nights in a row (the save carries over). Before each later night the bot does what a player does
// at 20:00 in the city: equip upgrades, salvage the cheapest items for the cheapest building's scraps, sell the rest,
// then build every building it can afford, cheapest first (docs/design/city.md, #2).
// The scoreboard's bots and probes (#276, test/targets.py): DISTRACT=0.3 is a player who tabs out to Excel about 30% of the time,
// in bouts of 8 to 20 s (DISTRACT_BOUT=6: fixed 6 s bouts, her visits' length: the Q4 handoff's model of a night); GREEDY=1 never banks by choice (C5); PROBES='alone:0,alone:3,alone:boss,dmg:M,dmg:N,dmg:A' plays one probe
// per night from night PROBE_FROM (default 4), life off, the party's state carried from the nights before: alone:k = no hands, the
// run starts k floors below the record (C10: seconds to the wipe; boss = at the boss floor); dmg:M|N|A = 60 s of combat of party damage with
// manual skills (M), nothing (N), autocasts only (A) (C9).
const SNAP = process.env.SNAP_GEAR, snapped = new Set<number>(), snaps: unknown[] = [];   // RP12: SNAP_GEAR=file writes the party (levels, gear) the first time it meets each boss floor
const DISTRACT = Number(process.env.DISTRACT ?? 0), BOUT = Number(process.env.DISTRACT_BOUT ?? 0), GREEDY = !!process.env.GREEDY;
const PROBES = (process.env.PROBES ?? '').split(',').filter(Boolean), PROBE_FROM = Number(process.env.PROBE_FROM ?? 4);
const NIGHTS = PROBES.length ? PROBE_FROM - 1 + PROBES.length : Number(process.env.NIGHTS ?? 1);
const nextTwo = () => CITY.filter(c => (S.g.furniture[c.id] ?? 0) < 3).map(c => c.gold[S.g.furniture[c.id] ?? 0]).sort((a, b) => a - b).slice(0, 2);
let distractUntil = 0, distractNext = 0, distractSec = 0, excelSec = 0;   // EXCELSEC=1: seconds with Excel up (V1's before and after)
function distracted(now: number, free: boolean) {   // a bout of Excel, then a gap, so the share of time away comes out near DISTRACT
  if (!DISTRACT) return false;
  if (!distractNext) distractNext = now + 10 + botRand() * 20;
  if (now < distractUntil) return true;
  if (free && now >= distractNext) { const bout = BOUT || 8 + botRand() * 12; distractUntil = now + bout; distractNext = distractUntil + bout * (1 - DISTRACT) / DISTRACT * (0.5 + botRand()); return true; }
  return false;
}
const cheapestNext = () => CITY.filter(c => (S.g.furniture[c.id] ?? 0) < 3).map(c => ({ c, lvl: S.g.furniture[c.id] ?? 0 }))
  .map(x => ({ ...x, gold: x.c.gold[x.lvl], mats: x.c.mats[x.lvl] })).sort((a, b) => a.gold - b.gold)[0];
const cheapestNextAt = (lvlOf: (id: string) => number) => CITY.filter(c => lvlOf(c.id) < 3).map(c => ({ c, lvl: lvlOf(c.id) }))
  .map(x => ({ ...x, gold: x.c.gold[x.lvl], mats: x.c.mats[x.lvl] })).sort((a, b) => a.gold - b.gold)[0];
let bagValue = 0;
// #471: what the bot's town routine sold and salvaged, by rarity (BANKLOG=1 prints it): `city` between nights, `bank` when it banks mid-night
type Sold = { sell: Record<string, number>; salvage: Record<string, number>; upgrades: number; gold: number; mats: number };
const newSold = (): Sold => ({ sell: {}, salvage: {}, upgrades: 0, gold: 0, mats: 0 });
let soldCity = newSold(), soldBank = newSold();
const bagMix = () => ({ items: S.g.bag.filter(e => e.kind === 'item').length, shards: S.g.bag.filter(e => e.kind === 'shard').length, maps: S.g.bag.filter(e => e.kind === 'map').length, feathers: S.g.bag.filter(e => e.kind === 'feather').length });
function dispose(e: any, how: 'sell' | 'salvage', row: Sold) {
  const rar = e.item.rarity as string, g0 = S.g.gold, m0 = S.g.mats;
  const upgrade = S.g.heroes.some(h => canWear(h, e.item) && score(heroStats(h, { [e.item.slot]: e.item })) - score(heroStats(h)) > 0);   // would it have been an upgrade (unidentified ones are not equipped)
  if (how === 'salvage') salvage(); else vendor();
  if (S.g.gold === g0 && S.g.mats === m0) return;
  (row[how] as Record<string, number>)[rar] = ((row[how] as Record<string, number>)[rar] ?? 0) + 1; if (upgrade) row.upgrades++; row.gold += S.g.gold - g0; row.mats += S.g.mats - m0;
}
// The town routine (docs/design/city.md, #2): equip upgrades, then, for the cheapest building still to build: build it when it is
// affordable, else salvage the cheapest item (short of scraps) or sell the best (short of gold), until the bag has no loose item.
// build=false (#471, a bank in the middle of the night): the same rules, but a build costs game time and stays between nights, so the
// builds are only counted (a virtual spend), so the bot sells and salvages exactly what it would have before building them.
function townRound(build: boolean): string[] {
  tryEquip();
  const sellOf = (e: any) => Math.round(e.item.value * (e.item.identified ? 1 : T.UNIDENTIFIED_VENDOR_MULT));
  const loose = () => S.g.bag.filter((e: any) => e.kind === 'item' && !e.item.locked);
  const row = build ? soldCity : soldBank;
  if (build) {
    bagValue = loose().reduce((a, e: any) => a + sellOf(e), 0);
    if (process.env.DBG_CITY) console.error('city: gold', S.g.gold, 'mats', S.g.mats, 'bag value', bagValue, 'items', loose().length);
  }
  const built: string[] = [];
  let vGold = 0, vMats = 0; const vLvl: Record<string, number> = {};
  const lvlOf = (id: string) => (S.g.furniture[id] ?? 0) + (vLvl[id] ?? 0);
  for (let k = 0; k < 40; k++) {
    const next = build ? cheapestNext() : cheapestNextAt(lvlOf);
    if (!next) break;
    if (S.g.gold - vGold >= next.gold && S.g.mats - vMats >= next.mats) {
      if (build) { buildCity(next.c.id); built.push(`${next.c.id}${next.lvl + 1}`); } else { vGold += next.gold; vMats += next.mats; vLvl[next.c.id] = (vLvl[next.c.id] ?? 0) + 1; }
      continue;
    }
    const items = loose().sort((a: any, b: any) => sellOf(a) - sellOf(b));
    if (!items.length) break;
    const short = S.g.mats - vMats < next.mats, pick: any = short ? items[0] : items[items.length - 1];
    N().selected = pick.id;   // short of scraps: salvage the cheapest; of gold: sell the best
    dispose(pick, short ? 'salvage' : 'sell', row);
  }
  return built;
}
const cityRound = () => townRound(true);
// SELLBAG (#471; default on, SELLBAG=0 is the old bot, a diagnostic): a bank in the middle of the night is a town visit, and the bot runs the
// city's sell and salvage rules before it goes back down (C3, #279: without it the bag stayed full and every floor ended in a bank; #463: a
// bag of feathers, shards and maps plus items made the bot portal from floor 1 for the rest of the week). Identify, build, list, gamble
// and reroll cost game time and stay between nights. Only for the bots that bank (good, distracted, q4bot, nocards, dawn): not greedy,
// not idle, not a probe; not after a wipe (a wipe's town visit sells nothing, as before).
const SELLBAG = process.env.SELLBAG !== '0', BANKLOG = !!process.env.BANKLOG, BANKON_ITEMS = process.env.BANKON !== 'all';
const banks: { f: number; bag: number; why: string; items: number; shards: number; maps: number; feathers: number }[] = [];
let wipedBack = false;
function sellBag() { townRound(false); N().selected = null; }
void salvageYield;
S.g = initialState();
if (process.env.HOME === '1') S.g.owned.push('vacuum', 'speaker', 'tv', 'seal');   // HOME=1 (#57): every device installed
S.g.day = Number(process.env.DAY ?? 0);   // the week (#56): DAY=n starts on that night (0 = Monday); the save's day carries over with NIGHTS
// The Knight tracker (#377's K1, K2 and K4, rebuilt for B1 #492; counting only: it reads the state, draws no dice). Per encounter: a boss
// fight or not, the floor, whether Taunt was up at any time, the first hero down, and whether the party still cleared it after that;
// the turn (the first Hanging on or fall) and the reading time (from the turn to the second hero down, R5); a flee.
const KTRACK = !!process.env.KTRACK;
type KHang = { hero: string; sec: number; end: 'down' | 'healed' | 'won' | 'wipe' };
const kenc: { boss: boolean; floor: number; taunt: boolean; first: string | null; cleared: boolean; fled?: boolean; others?: number; alive?: number; turn?: boolean; read?: number; hang?: KHang[] }[] = [];
let kCur: { key: string; boss: boolean; floor: number; taunt: boolean; first: string | null; down: Set<string>; downs: number; hangAt: Record<string, number>; lastT?: number; turnAt?: number; read?: number; others?: number; alive?: number; hang: KHang[] } | null = null;
/** The enemies' HP left, % of their max (the fight's progress when the first hero fell). */
const enemiesAliveFrac = (n: ReturnType<typeof N>) => { const m = n.enemies.reduce((a, e) => a + e.maxHp, 0); return m ? Math.round(n.enemies.reduce((a, e) => a + Math.max(0, e.hp), 0) / m * 100) + 100 * (n.reserve?.length ?? 0) : 0; };   // the on-screen enemies' HP left, % of their max, +100 for each waiting off screen
function kTrack() {
  const n = N(), inFight = n.location === 'dungeon' && n.phase === 'battle' && n.enemies.length > 0 && n.fleeing == null;
  if (inFight) {   // an encounter: one stretch of battle (adds summoned mid-fight stay in it)
    if (!kCur) kCur = { key: '', boss: n.enemies.some(e => !!ENEMY_DEF_BOSS(e.defId)), floor: n.floor, taunt: false, first: null, down: new Set(S.g.heroes.filter(h => h.downed).map(h => h.id)), downs: 0, hangAt: {}, hang: [] };
    kCur.lastT = n.threat;   // the fight's last tick (a wipe can end the night and reset the clock before the end is seen)
    for (const h of S.g.heroes) {   // K2 (#377): Hanging on, from entering it to being downed or healed out
      if (h.hang && kCur.hangAt[h.id] == null) { kCur.hangAt[h.id] = n.threat; if (kCur.turnAt == null) kCur.turnAt = n.threat; }
      else if (!h.hang && kCur.hangAt[h.id] != null) { kCur.hang.push({ hero: h.id, sec: n.threat - kCur.hangAt[h.id], end: h.downed ? 'down' : 'healed' }); delete kCur.hangAt[h.id]; }
    }
    if (n.taunt > 0) kCur.taunt = true;
    for (const h of S.g.heroes) if (h.downed && !kCur.down.has(h.id)) {
      kCur.down.add(h.id); kCur.downs++;
      if (kCur.turnAt == null) kCur.turnAt = n.threat;
      if (kCur.downs === 2 && kCur.read == null) kCur.read = n.threat - kCur.turnAt;   // R5: the reading time, the turn to the second fall
      if (!kCur.first) { kCur.first = h.id; const o = S.g.heroes.filter(x => x !== h && !x.downed); kCur.others = o.length ? Math.round(o.reduce((a, x) => a + x.hp / maxHp(x), 0) / o.length * 100) : 0; kCur.alive = enemiesAliveFrac(n); }
    }
  } else if (kCur) {
    const fled = n.fleeing != null, cleared = !fled && !n.fallen && !S.g.heroes.every(h => h.downed);
    for (const id in kCur.hangAt) kCur.hang.push({ hero: id, sec: (kCur.lastT ?? n.threat) - kCur.hangAt[id], end: cleared ? 'won' : 'wipe' });
    kenc.push({ boss: kCur.boss, floor: kCur.floor, taunt: kCur.taunt, first: kCur.first, cleared, ...(fled ? { fled } : {}), ...(kCur.others != null ? { others: kCur.others, alive: kCur.alive } : {}), ...(kCur.turnAt != null ? { turn: true, ...(kCur.read != null ? { read: Math.round(kCur.read * 10) / 10 } : {}) } : {}), ...(kCur.hang.length ? { hang: kCur.hang } : {}) });
    kCur = null;
  }
}
const ENEMY_DEF_BOSS = (id: string) => ENEMIES_ALL.find(d => d.id === id)?.boss;
import { ENEMIES as ENEMIES_ALL } from '../src/data/enemies';
for (let night = 1; night <= NIGHTS; night++) {
nightNo = night;
soldCity = newSold(); soldBank = newSold(); banks.length = 0; wipedBack = false;
let built: string[] = [];
// EVE=warm|quick|rude (J3): the bot plays her evening before each night with that answer (default: none, like the bots always did)
if (process.env.EVE) { const p = eveningPlan(); eveningLaunch(p, p ? ANS.indexOf(process.env.EVE as Ans) : -1); } else startNight();
if (FORCE) Object.assign(BAND, { taken: 0, healed: 0, sets: 0, gold: 0 });
S.g.howto = false; /* the bot reads the how-to card (#28) */
if (process.env.LIFE === 'off') S.g.realLifeOff = true;   // #52, 1.1: the RPG alone
if (night > 1) built = cityRound();
if (!process.env.NOTREE) buyTrees();   // #53: Souls into the trees before the night's first run
const goldAfterCity = S.g.gold;
const next = cheapestNext();
S.g.startFloor = Math.max(...S.g.checkpoints);   // runs start at the deepest checkpoint (#52, 1.4)
if (mode === 'good' && process.env.AUTOSALVAGE) S.g.autoSalvage = true;   // off by default since 0.60: with rares every 30 s the commons and uncommons are the early upgrades
const probeSpec = PROBES[night - PROBE_FROM] as string | undefined;
const [pKind, pArg] = probeSpec ? probeSpec.split(':') : ['', ''];
let probeFloor = 0, probeT0 = 0, probeOut: Record<string, unknown> | null = null;
if (probeSpec) {
  S.g.realLifeOff = true;
  const rec = Math.max(1, S.g.record);
  probeFloor = pKind === 'alone' && pArg === 'boss' ? Math.max(5, Math.floor(rec / 5) * 5) : Math.max(1, rec - (pKind === 'alone' ? Number(pArg) : 3));
  if (!S.g.checkpoints.includes(probeFloor)) S.g.checkpoints.push(probeFloor);
  S.g.startFloor = probeFloor;
  if (pKind === 'dmg') {
    process.env.NOSKILL = pArg === 'M' ? '' : '1';
    for (const h of S.g.heroes) {
      const own = (S.g.trees[h.id] ??= [] as any[]) as string[];   // every config has the second skill; only A has the autocasts
      for (const id of pArg === 'A' ? ['s2', 'a1', 'a2'] : ['s2']) if (!own.includes(id)) own.push(id);
      for (const sl of [1, 2]) (S.g.autocast ??= {})[`${h.id}:${sl}`] = pArg === 'A';
    }
    BATTLE_STATS.split = { manual: 0, autocast: 0, basic: 0 };
    for (const k of Object.keys(BATTLE_STATS.dmg)) BATTLE_STATS.dmg[k] = 0;
  }
}
travelToDungeon();
probeT0 = 0;
const dt = 1 / 60;
let phaseKey = '';
const hpAt: number[] = []; let hpLast = 1, wasBattle = false;   // C11: the party's HP (a fraction) when each floor's last fight ends
distractUntil = 0; distractNext = 0; distractSec = 0; excelSec = 0;
let q4Acc = 0, q4Acts = 0, lastTitle = S.g.q4.title; const promoAt: string[] = []; let firstKill = 0;
// Q4 (#186): a player who presses once a second (Q4RATE=n for n a second): what is gold first, Fill Down when it is
// ready, Interns (four at most, from Junior Analyst) and a VLOOKUP while the wallet keeps the Shop's Flowers, else a
// digit, or Ctrl+S once the report is done
const Q4_RATE = Number(process.env.Q4RATE ?? 1);
function q4Bot() {
  if (q4PromoOn()) { q4Do({ a: 'closePromo' }); return; }
  let e: Q4Act | null = q4GoldPick();
  if (!e && q4FillOk() && !q4Ready() && q4Full() < 0) e = { a: 'fill' };
  if (!e) { const id = ['intern', 'vlookup'].find(m => q4Shown() >= T.Q4_MACRO_AT[m] && S.g.cash - macroCost(m) >= T.SHOP_PRICE.flowers && (m !== 'intern' || own('intern') < 4)); if (id) e = { a: 'buy', id }; }
  if (!e) e = q4CanType() ? { a: 'type' } : q4Ready() ? { a: 'save' } : { a: 'type' };   // a key a digit; Ctrl+S once it's done
  q4Do(e); q4Acts++;
}
let runs = 1, banked = 0;
// each run's end (1.9 pacing): deepest floor, banked or wiped, real seconds; the first legendary's drop count
const runEnds: string[] = []; let runT0 = 0, firstLegend = 0, lastCard: unknown = null;
hour1 = 0; let t = 0, caught = 0, visits = 0, wipes = 0; awaySec = towels = towelClock = 0;
const FUELBOT = process.env.FUELBOT ?? 'tired'; let bossCanRun: unknown = null;   // F2: the bot's drink rule
if (process.env.RUSHMULT) setRushAttackMult(Number(process.env.RUSHMULT));   // F2: the rush's attack speed for the x1.5 runs
const LEANMODE = process.env.LEAN ?? '', LEANEVERY = Number(process.env.LEANEVERY ?? 40), LEANHOLD = Number(process.env.LEANHOLD ?? 6);   // H4: the lean bot
let leanNext = 30, leanUntil = 0, leanBouts = 0, leanSpots = 0, spotSeen = false;
let flees = 0, shardsUsed = 0, fleeLastPhase = ''; const fleeLeft = { items: 0, gold: 0 };   // Flee (#454), the Halo Shard (#455)
// K4 (#531, knight-cliff §R4): the good bot flees when a normal fight turns (the first Hanging on or fall) if the enemies still hold more than
// half their total HP; the greedy, no-skill and idle bots never. NOTURNFLEE=1: off (the measure's "before").
const TURNFLEE = !process.env.NOTURNFLEE; let turnSeen: number | undefined, turnFlees = 0, turnLeft = { items: 0, gold: 0 };
/** The pack's HP left over its total, the ones waiting off screen counted at full (their HP from the on-screen ones' scale). */
function packHpLeft(n: ReturnType<typeof N>): number {
  const def = (id: string) => ENEMIES_ALL.find(d => d.id === id);
  const k = n.enemies.map(e => e.maxHp / ((def(e.defId)?.hp ?? e.maxHp) * (e.elite ? T.ELITE_MULT : 1))).sort((a, b) => a - b)[Math.floor(n.enemies.length / 2)] ?? 1;
  const res = (n.reserve ?? []).reduce((a, r) => a + (def(r.defId)?.hp ?? 0) * k * (r.elite ? T.ELITE_MULT : 1), 0);
  const max = n.enemies.reduce((a, e) => a + e.maxHp, 0) + res;
  return max ? (n.enemies.reduce((a, e) => a + Math.max(0, e.hp), 0) + res) / max : 0;
}
const turnAt: Record<string, number> = {};   // the first Monday's turn (#272): the real second each stage was first seen
const kinds: Record<string, number> = {}; const outcomes: Record<string, number> = {};
const lvlAt: number[] = []; let lastFloor = 1;
const curioPicks: Record<string, number> = {};
const preUsed: Record<string, number> = {};
const homeUsed: Record<string, number> = {};   // HOME=1: the devices used, charges, whether it died
const calls: Record<string, number> = {};
const wipeAt: number[] = [];
let tired01 = 0, demands = 0, t01 = 0, teases = 0, lastTease = '';
const asks: Record<string, number> = {}; let baths = 0, lastAct = '', laps = 0, lapSeen = false;   // the week (#56): what real life asked of you before 01:00 (her visits, the phone, the dog) and when 01:00 came
const floorSecs: Record<number, number[]> = {}; let curF = 0, curF0 = 0, soulsIn = 0, soulsLast = S.g.mats;   // Souls earned tonight (#189: when Light Fingers can be afforded)
let epicFound = 0; let betweenCasts = 0; let monsters = 0; let lastTired = 0; let texts = 0, wakes = 0, maxWake = 0, noiseSum = 0, noiseN = 0, quietN = 0; const causes: Record<string, number> = {};   // #445: why she came, and of Silence's condition (Noise under 30)
while (S.g.screen === 'night' && t < 2000) {
  const n = N();
  if (n.turn?.stage === 'ask') turnAnswer(0);   // the first Monday's turn (#272): both answers are the lie; the bot gives the first
  if (mode === 'idle' && n.monitor === 'excel' && !n.switching && !n.visit.fake) altTab();   // the idle bot never stays in Excel, the turn's cover included
  { const r = rubNow();   // his hands (#623): the good bot looks for each sore spot RUB_SEEK s (10; a person has to read her face), then rubs it
    if (r && mode === 'good') {
      if (!rubSeen.has(r)) { rubSeen.add(r); rubs++; rubN = -1; }
      if (r.mode === 'wine' || r.mode === 'ask') { if (r.t > 2) rubKey(); }
      else if (r.mode === 'play') { const q = r.spots.find(s => !s.done); if (r.n !== rubN) { rubN = r.n; rubSeek = Number(process.env.RUB_SEEK ?? 10); } if (r.react || !q) rubUp(); else { rubSeek -= dt; rubA += 0.2; const [cx, cy] = rubSeek > 0 ? [20, 320] : [q.x, q.y]; rubMove(cx + 6 * Math.cos(rubA), cy + 6 * Math.sin(rubA)); if (!r.down) rubDown(); } } } }
  if (n.rub || n.towel || n.pre?.away || n.game?.kind === 'cuddle') awaySec += dt;
  { const w = towelNow();   // the towel (#630): a hand that takes hold a second after each picture and pulls
    if (w && mode === 'good') { if (!towelSeen.has(w)) { towelSeen.add(w); towels++; towelClock = n.clock; } if (w.mode === 'ask' || w.mode === 'rise') { if (w.t > 1.5) { if (!w.grab) { towelMove(w.gx - 15, w.gy + 70); towelDown(); } else towelMove(w.x + (process.env.TOWELBOT === 'give' ? -4 : 4), w.y); } } else towelUp(); } }
  { const c = claspNow();   // Friday's clasp (#631): the good bot is a little clumsy: every third try it lets go too early; the idle bot leaves her to it
    if (c && mode === 'good') { claspA += dt; if (c.mode === 'play' && c.fake <= 0) { if (!c.grab) { if (claspA > 0.8) { claspA = 0; claspN++; claspMove(290, 165); claspDown(); } } else if (claspN % 3 === 1 && claspA > 0.4) { claspA = 0; claspUp(); } else claspMove(Math.min(316, c.x + 1.5), c.armed ? c.y - 1.5 : 165); if (!claspNow()?.grab && c.down) claspUp(); }
      else if (c.mode === 'lace' && c.t > 1.5) { if (!c.grab) { claspMove(200, 120); claspDown(); } else claspMove(c.x + 4, c.y + 1); } else if (c.down) claspUp(); } }
  { const z = teaseNow();   // a desk tease (#602): the good bot plays it (a pull every 0.8 s, his hand still, his hand on her knee); the idle bot ignores her (on Wednesday it moves the mouse)
    if (z && z.s === 'do') { if (mode !== 'good') { if (z.id === 'kiss') teaseBreak(); } else if (z.id === 'mouse') { if (Math.floor(z.lineT / 0.8) > z.k) teasePull(); } else if (z.id === 'legs' && !z.held) teaseHold(true); } }
  if (mode === 'good' && !(probeSpec && pKind === 'alone')) {
    // Visits: go to Excel during the telegraph, back after she leaves.
    const v = n.visit.stage;
    const k = n.visit.kind;   // a perfect listener knows the visit type from the hallway cue
    const coming = v === 'far' || v === 'hall' || v === 'handle' || v === 'in';
    const a0 = n.apt;
    // HOME=1 (#57): before charging (15 s away) the bot puts Excel up, as before any time away
    const goCharge = process.env.HOME === '1' && battOn() && v === 'idle' && battery() <= 25 && !n.pre && !n.game && !preBlocked('charge');
    const away = distracted(t, v === 'idle' && !n.game && !n.pre && !n.switching && n.monitor === 'rpg');
    if (away && n.monitor === 'excel') distractSec += dt;
    if (n.monitor === 'excel') excelSec += dt;
    const wantExcel = (coming && (k === 'peek' || k === 'chat')) || goCharge || !!n.pre?.away || away;
    if (coming && k === 'snack' && !n.game) hideCans();
    if (v === 'in' && n.visit.result === 'offer') takePlate();
    const vc = n.visit.chat;
    if (v === 'in' && n.visit.result === 'chat' && vc && !vc.react && !n.headset) botAnswer(`${visits}:chat:${vc.asked}`, t, k => chatAnswer(k));
    if (v === 'in' && n.visit.result === 'lap') { if (!lapSeen) laps++; lapSeen = true; if (vc && !vc.react) botAnswer(`${visits}:lap:${vc.asked}:${vc.mouse ? 1 : 0}`, t, k => lapSitAnswer(k)); } else if (v !== 'in') lapSeen = false;   // on your lap (#86)
    if (v === 'in' && n.visit.result === 'ask') cuddleAnswer(true);
    if (n.herAsk && !n.game && !n.pre && !(rubSkip(n.herAsk.kind === 'feet' ? 'feet' : n.herAsk.rub ? 'wineRub' : '', n.herAsk))) { const rk = n.herAsk.kind === 'feet' ? 'feet' : n.herAsk.rub ? 'wineRub' : n.herAsk.scene ? 'towelScene' : ''; takeAsk(); const k0 = rk || (n.pre?.id ?? '?'); asks[k0] = (asks[k0] ?? 0) + 1; }   // her towel, her wine (#93, #88): a good player brings it
    n.looking = v === 'in' && k === 'tease' && !n.visit.beat;   // her tease (#85): a good player looks at her (Eyes busy) till she blows the kiss
    if (k === 'tease' && n.visit.result && n.visit.result !== lastTease) teases += n.visit.result === 'kissed' ? 1 : 0;
    lastTease = k === 'tease' ? n.visit.result ?? '' : '';
    if (n.game?.kind === 'cuddle') { const [x, y] = cuddleDot(1 - n.game.t / n.game.max); cuddlePointer(x, y); }
    if (n.monitor === 'excel' && !n.switching) { q4Acc += dt; if (q4Acc >= 1 / Q4_RATE) { q4Acc = 0; q4Bot(); } }   // Q4 (#186): looks busy, one action a second
    if (wantExcel && n.monitor === 'rpg' && !n.visit.fake) { teaseBreak(); altTab(); }
    if (!wantExcel && n.monitor === 'excel' && v !== 'in') altTab();
    if (!n.game && n.interrupts.length && (v === 'idle')) openPhone();
    // the Goblin Fuel (F2): FUELBOT=tired (default) drinks at Tired 50+ with no rush or crash running; boss also drinks as a boss floor's
    // fight comes up (once a floor); none never drinks. Never the can that would knock him out.
    const fuelOk = !n.game && v === 'idle' && S.g.monsters > 0 && !inRush() && !inCrash() && !fuelFaintNext();
    const bossNow = FUELBOT === 'boss' && n.location === 'dungeon' && n.floor % T.CHECKPOINT_EVERY === 0 && n.phase === 'walk' && !!n.run && bossCanRun !== n.run;
    if (FUELBOT !== 'none' && fuelOk && (n.tired >= 50 || bossNow)) { if (bossNow) bossCanRun = n.run; openMonster(); monsters++; }
    wakeUp();
    // LEAN=watch|careless (watching her H4, #481): the bot leans in to watch her every LEANEVERY s for LEANHOLD s, while she is
    // somewhere the lean shows; watch lets go at her tell, careless holds on. Off by default (the default sims never lean).
    if (LEANMODE) {
      const canLean = v === 'idle' && !n.game && !n.pre && !n.switching && n.monitor === 'rpg' && ['yoga', 'couch', 'kitchen', 'mask', 'bath'].includes(leanAct());
      if (!n.peeking && n.leanSpotted && !spotSeen) { spotSeen = true; leanSpots++; leanNext = t + LEANEVERY; } else if (!n.leanSpotted) spotSeen = false;   // spotted: the next look waits like any other
      if (!n.peeking && canLean && t >= leanNext) { n.peeking = true; leanUntil = t + LEANHOLD; leanBouts++; }
      else if (n.peeking && (t >= leanUntil || !canLean || (LEANMODE === 'watch' && n.lean?.look === 'tell'))) { n.peeking = false; leanNext = t + LEANEVERY; }
    }
    const g = n.game;
    if (g?.kind === 'phone') {
      if (g.stage === 'ringing') answerSlide(1);
      else if (g.stage === 'locked') setPhoneHold(true);
      else if (g.stage === 'call' && g.sweep > g.zone + 0.1) momReply(g.need);
      else if (g.stage === 'chat' && g.app === 'boss' && g.t < g.max - 1.5) { const r = g.rows[g.row]; bossPick(r.a + r.b); }
      else if (g.stage === 'chat' && g.app === 'text') textReply();
      else if (g.stage === 'talk' && g.t < g.max - 1.2) { calls[g.app] = (calls[g.app] ?? 0) + (g.beat === 0 ? 1 : 0); talkPick(g.need); }
    }
    if (n.dog.stage === 'up' && mode === 'good') petStroke(20, 200, false);
    if (n.unplugged) n.unplugged.sockets.forEach((k, slot) => plugIn(k, slot));
    const vq = n.visit.quip; if (v === 'in' && n.visit.result === 'quip' && vq && !vq.react && !n.headset) botAnswer(`${visits}:quip`, t, k => quipAnswer(k));   // her asides (0.228.0)
    if (n.lap?.stage === 'ask') botAnswer(`${visits}:lean:${n.lap.asked}`, t, k => lapAnswer(k));
    if (g?.kind === 'monster') {
      if (g.stage === 'drawer') monsterDrawerOpen();
      else if (g.stage === 'grab') monsterPlaced();
      else if (g.stage === 'open') monsterOpenCan();
      else if (g.stage === 'drink') monsterDrank(0.9);
      else if (g.stage === 'toss') monsterTossed([...n.bin, { x: 505, y: 260, a: Math.PI / 2 }], S.g.floorCans, true, 'swish');
    }
    cardBot(t);   // run picks (RP5)
    // Flee (#454; spec §3): the good bot flees after a fight when a hero is under 30%, the next room is an elite or a later "?", and it
    // holds 2 or fewer of this floor's finds; it crushes a Halo Shard instead when it has one (#455). Greedy and idle never.
    if (mode === 'good' && !GREEDY && !probeSpec && n.location === 'dungeon' && n.phase === 'walk' && fleeLastPhase === 'battle' && !fleeWhy()) {
      const low = S.g.heroes.some(h => !h.downed && h.hp < maxHp(h) * 0.3) || S.g.heroes.some(h => h.downed);
      const rest = (n.rooms ?? []).filter(r => !r.done), nextT = rest[0]?.t, risky = nextT === 'elite' || rest.length >= 2;
      if (low && risky && fleeLoss().items.length + fleeLoss().worn <= 2) {
        fleeOpen(); n.flee!.t = 1;
        if (S.g.bag.some(e => e.kind === 'shard')) { shardCrush(); shardsUsed++; } else { fleeGo(); flees++; fleeLeft.items += fleeLoss().items.length; fleeLeft.gold += fleeLoss().gold; }
      }
    }
    fleeLastPhase = n.phase;
    if (n.turned != null && n.turned !== turnSeen) {   // K4: the fight just turned
      turnSeen = n.turned;
      if (TURNFLEE && mode === 'good' && !GREEDY && !process.env.NOSKILL && !probeSpec && n.monitor === 'rpg' && n.location === 'dungeon' && n.phase === 'battle' && !n.ecl?.fight && !fleeWhy() && packHpLeft(n) > 0.5) {
        const L = fleeLoss(); fleeOpen(); n.flee!.t = 1; fleeGo(); turnFlees++; turnLeft.items += L.items.length; turnLeft.gold += L.gold;
      }
    }
    if (n.phase === 'mapChoice' && !n.selected) {
      // bank the run when the party is hurt or the bag is nearly full (a careful player), else go on
      const hp = S.g.heroes.reduce((a, h) => a + h.hp / maxHp(h), 0) / S.g.heroes.length;
      const bagFull = (BANKON_ITEMS ? S.g.bag.filter(e => e.kind === 'item').length : S.g.bag.length) >= S.g.bagSize - 2;   // #471: feathers, shards and maps do not count towards a full bag (the routine never sells them); BANKON=all counts every entry, as before 0.338.0
      if (mode === 'good' && !GREEDY && !probeSpec && (hp < 0.45 || bagFull)) {
        const f = n.floor, bag = S.g.bag.length, why = hp < 0.45 ? 'hp' : 'bag', mix = bagMix();
        returnToTown();
        if (N().location === 'town' || N().tp) banks.push({ f, bag, why, ...mix });   // #471: a refused portal is no bank
      }
      if (N().location === 'dungeon' && N().phase === 'mapChoice') { const k = n.paths?.findIndex(c => c.map) ?? -1; choosePath(k >= 0 ? k : 0); }   // #277: a refused portal (the Pilgrim's oath) used to leave the bot at the stairs for good   // a map card if it has one, else the first path
    }
    if (n.dropPopup) {
      // the gear bot keeps its bag useful: a full bag swaps its least valuable item for a better new drop
      const nv = (e: any) => e.kind === 'item' ? e.item.value : 15;
      const worst = gearBot ? S.g.bag.filter((e: any) => !(e.kind === 'item' && e.item.locked)).sort((a, b) => nv(a) - nv(b))[0] : undefined;
      if (worst && nv(n.dropPopup.entry) > nv(worst)) { clickBagSlot(worst.id); swapped++; } else { skipDrop(); skipped++; }
    }
    if (!process.env.NOPICK && !probeSpec) pickBot(t);   // NOPICK=1: a bot that never takes anything by hand
    if ((gearBot || mode === 'good') && !probeSpec && n.phase === 'walk' && Math.floor(t * 2) !== Math.floor((t - dt) * 2)) tryEquip();   // the good bot gears up on the walk (#49): twice a second
    // Abilities when ready.
    // PRE=1: a bot that texts her while she is busy, twice a night (an upper bound: it knows where she is)
    if (process.env.PRE && v === 'idle' && !n.pre && !n.switching && n.apt.calm <= 0) {
      if (!n.apt.asleep && n.apt.moving <= 0 && n.apt.activity !== 'shower' && (n.preUses.text ?? 0) < 2 && !preBlocked('text')) { startPre('text'); preUsed.text = (preUsed.text ?? 0) + 1; }
    }
    // HOME=1 (#57): every device installed; the bot uses them where they work (an upper bound: it knows where she is):
    // the TV cast at the credits, the vacuum in her room, the speakers when she is up, bubble tea, the seal while she
    // sleeps; it charges at 25% or under (Excel up first, above)
    if (process.env.HOME === '1' && battOn() && v === 'idle' && !n.pre && !n.switching && !n.game) {
      const a1 = n.apt, up = !a1.asleep && a1.activity !== 'shower' && a1.moving <= 0, use = (id: DeviceId, room?: Room) => { if (!deviceBlocked(id) && useDevice(id, room)) homeUsed[id] = (homeUsed[id] ?? 0) + 1; };
      if (goCharge && n.monitor === 'excel') { startPre('charge'); homeUsed.charge = (homeUsed.charge ?? 0) + 1; }
      else if (a1.activity === 'tv' && a1.cued && up && (n.home.uses.tv ?? 0) < T.TV_MAX) use('tv');
      else if (up && a1.calm <= 0 && battery() > 35) { if (!deviceBlocked('vacuum')) use('vacuum', a1.room); else if (!deviceBlocked('speaker')) use('speaker', 'kitchen'); else if (!deviceBlocked('tea') && !n.home.bells.length) { orderTea(); homeUsed.tea = (homeUsed.tea ?? 0) + 1; } }
      else if (a1.asleep !== n.seal && !deviceBlocked('seal')) use('seal');
      if (phoneDead()) homeUsed.dead = 1;
    }
    // curios: the first choice (usually the quiet one), else the second; a curio counts how often each was taken
    if (n.phase === 'curio' && n.curio?.stage === 'ask' && n.monitor === 'rpg' && !n.switching) {
      const ch = process.env.CURIO === 'loud' ? CURIO_BY_ID[n.curio.id].reckless : CURIO_BY_ID[n.curio.id].choices.map(c => c.id).find(c => !curioBlocked(c));
      if (ch) { curioPicks[ch] = (curioPicks[ch] ?? 0) + 1; chooseCurio(ch); }
    }
    if (mode === 'good' && n.action === 'none' && n.monitor === 'rpg' && !n.switching) fixLine();
    if (!process.env.NOSKILL) S.g.heroes.forEach((h, i) => { [1, 2, 3].forEach(s => { if (n.action === 'none' && n.monitor === 'rpg' && h.cd[s] <= 0 && abilityUnlocked(h, s) && (s !== 3 || h.ult >= 1) && n.phase === 'battle' && !h.downed && n.enemies.some(e => e.hp > 0)) queueAbility(i, s); }); });
    // a good player heals up between fights (#122): Miracle when someone is down, Mend when someone is under 70%
    if (mode === 'good' && !process.env.NOSKILL && n.action === 'none' && n.monitor === 'rpg' && !n.switching && betweenFights()) {   // NOSKILL=1: a bot that never presses a skill (#189, the early-night report)
      const pi = S.g.heroes.findIndex(h => h.id === 'healer'), p = S.g.heroes[pi];
      if (p && !p.downed && !p.moving) {
        if (S.g.heroes.some(h => h.downed) && p.ult >= 1 && abilityUnlocked(p, 3)) { queueAbility(pi, 3); betweenCasts++; }
        else if (S.g.heroes.some(h => !h.downed && h.hp < maxHp(h) * 0.7) && p.cd[1] <= 0 && abilityUnlocked(p, 1)) { queueAbility(pi, 1); betweenCasts++; }
      }
    }
    epicFound = n.unidentifiedFound;
    if (n.clock >= (BEDBOT ? [0, 20, 60, 180][BEDBOT] + (BEDBOT === 1 ? herBedtime() : 25 * 60) : sleepAt) && n.phase !== 'battle') { endNight('sleep'); break; }
  } else {
    if (n.phase === 'mapChoice') choosePath(N().safest);
    if (n.dropPopup) skipDrop();
    if (!process.env.NOPICK) pickBot(t);
  }
  if (n.apt.activity !== lastAct) { if (n.apt.activity === 'bath') baths++; lastAct = n.apt.activity; }
  const before = n.catches;
  const vs = n.visit.stage, ni = n.interrupts.length, dogWas = n.dog.stage, askWas = !!n.herAsk;
  const boysWere = S.g.boysThread?.at(-1);
  step(dt); t += dt;
  if (process.env.DARK && S.g.night && S.g.boysThread?.at(-1) !== boysWere && /went dark/.test(S.g.boysThread?.at(-1)?.text ?? '')) console.log('DARK ' + JSON.stringify({ night: nightNo, monitor: N().monitor, off: N().monitorOff, act: N().action !== 'none' || !!N().game || !!N().lap || !!N().rub, loc: N().location, visit: N().visit.stage }));   // DARK=1 (#551): each time Billy says Dutch went dark, where the game was
  if (KTRACK && S.g.night) kTrack();   // the Knight tracker (#377's K1, K2; B1 #492): counting only, no dice
  if (S.g.night && N().clock < T.BEDTIME) { const m = N(); demands += ((vs === 'handle' || (vs === 'far' && m.visit.kind === 'tease')) && m.visit.stage === 'in' ? 1 : 0) + (m.interrupts.length > ni ? 1 : 0) + (dogWas === 'away' && m.dog.stage === 'up' ? 1 : 0) + (!askWas && m.herAsk ? 1 : 0); t01 = t; tired01 = Math.round(m.tired); }   // as the week doc's model: visits she came in on, phone events, the dog
  if (S.g.night && N().catches > before) { caught++; if (process.env.DBG) console.error('CAUGHT', N().visit.kind, N().visit.from, 'monitor', N().monitor, 'sw', !!N().switching, 'stage', vs, 'clock', Math.round(N().clock)); }
  if (S.g.night?.turn && !(S.g.night.turn.stage in turnAt)) turnAt[S.g.night.turn.stage] = Math.round(t);
  if ((vs === 'handle' || (vs === 'far' && N().visit.kind === 'tease')) && S.g.night && N().visit.stage === 'in') { visits++; if (N().clock < 21 * 60) hour1++; kinds[N().visit.kind] = (kinds[N().visit.kind] ?? 0) + 1; const c = N().visit.cause ?? 'own'; causes[c] = (causes[c] ?? 0) + 1; }
  if (S.g.night && N().visit.stage === 'in' && N().visit.t < 0.02 && N().visit.result) outcomes[N().visit.result] = 1 + (outcomes[N().visit.result] ?? 0);
  if (S.g.night && N().runCard && N().runCard !== lastCard) { lastCard = N().runCard; runEnds.push(`${N().runCard!.deepest}${N().runCard!.banked ? 'b' : 'w'}${Math.round(t - runT0)}s`); runT0 = t; if (N().runCard!.banked) banked++; else { wipes++; wipeAt.push(lastFloor); } }
  if (!firstLegend && S.g.legendaryFound) firstLegend = S.g.drops;
  if (S.g.night) { const b = N().phase === 'battle'; if (wasBattle && !b) hpLast = +(S.g.heroes.reduce((x, h) => x + (h.downed ? 0 : h.hp / maxHp(h)), 0) / S.g.heroes.length).toFixed(2); wasBattle = b; }
  if (!firstKill && S.g.night && N().location === 'dungeon' && N().enemies.some(e => e.hp <= 0)) firstKill = +t.toFixed(1);   // A4: real seconds from Let's go to the first enemy down
  if (S.g.q4.title > lastTitle) { lastTitle = S.g.q4.title; promoAt.push(`${nightNo}:${q4Acts}`); }   // B8: the bot's Q4 actions (about a second each) when each title came
  if (probeSpec && S.g.night) {
    const el = t - probeT0, rc = N().runCard;
    const done = (more: Record<string, unknown>) => { probeOut = { kind: pKind, arg: pArg, floor: probeFloor, record: S.g.record, ...more }; endNight('sleep'); };
    if (pKind === 'alone' && rc && !rc.banked) { done({ secs: +el.toFixed(1), wiped: true, deepest: rc.deepest }); break; }
    if (pKind === 'alone' && el >= 180) { done({ secs: 180, wiped: false, deepest: N().floor }); break; }
    if (pKind === 'dmg' && (PACE.combat >= 60 || el >= 300)) { const d = Object.values(BATTLE_STATS.dmg).reduce((a, b) => a + b, 0); done({ combat: +PACE.combat.toFixed(1), dmg: Math.round(d), dps: +(d / Math.max(1, PACE.combat)).toFixed(2), split: { ...BATTLE_STATS.split }, wipes }); break; }
  }
  if ((process.env.SPIRAL || STEPBACK) && S.g.night) {   // #442: what a wipe takes from the party (worn gear before and after, how much of it was this run's)
    const worn = () => S.g.heroes.flatMap(h => Object.values(h.gear).filter(Boolean)) as any[];
    if (N().fallen && !spiralFallen) { spiralFallen = true; spiralWiped = true; if (process.env.SPIRAL) LOG.push({ e: 'spiral_wipe', floor: N().floor, before: spiralWorn, runBefore: spiralRun, after: worn().length, trashed: trashedFor } as any); }
    else if (!N().fallen) { spiralFallen = false; const w = worn(); spiralWorn = w.length; spiralRun = w.filter(it => it.run).length; }
  }
  if (S.g.night && N().fallen) { skipFallen(true); wipedBack = true; }   // the party has fallen (#234): the bot skips the death screen the moment it may
  // back in town after a wipe or a bank: the next run starts at the deepest checkpoint (#52, 1.4)
  if (S.g.night && N().location === 'town' && !N().fallen && S.g.screen === 'night' && !process.env.STAY) { if (relicWaits()) relicPick('knight'); if (SELLBAG && mode === 'good' && !GREEDY && !probeSpec && !wipedBack) sellBag(); wipedBack = false; if (!process.env.NOTREE) buyTrees(); S.g.startFloor = probeSpec ? probeFloor : Math.max(...S.g.checkpoints); if (STEPBACK && spiralWiped) { const lower = S.g.checkpoints.filter(c => c < spiralStart); if (lower.length) S.g.startFloor = Math.max(...lower); } spiralWiped = false; spiralStart = S.g.startFloor; if (process.env.SPIRAL) LOG.push({ e: 'spiral', night: nightNo, start: S.g.startFloor, cps: S.g.checkpoints, clock: N().clock, lvl: S.g.heroes.map(h => h.level), worn: S.g.heroes.map(h => Object.values(h.gear).filter(Boolean).length), ilvl: S.g.heroes.map(h => Object.values(h.gear).reduce((a, it: any) => a + (it?.ilvl ?? 0), 0)), atk: S.g.heroes.map(h => Math.round(heroStats(h).atk)), hp: S.g.heroes.map(h => Math.round(maxHp(h))), gold: S.g.gold, bag: S.g.bag.length } as any); travelToDungeon(); runs++; }   // SPIRAL=1: each run's start in the log (PLOG_OUT), for #442
  if (S.g.mats > soulsLast) soulsIn += S.g.mats - soulsLast; soulsLast = S.g.mats;
  if (S.g.night && S.g.heroes[0].level > lvlAt.length + 1) lvlAt.push(Math.round(t));
  if (SNAP && S.g.night && N().location === 'dungeon' && N().phase === 'battle' && N().enemies.some(e => e.boss && e.hp > 0) && !snapped.has(N().floor)) {   // RP12: the good bot's party at a boss, for the card bench
    snapped.add(N().floor); snaps.push({ floor: N().floor, day: S.g.day, heroes: S.g.heroes.map(h => ({ id: h.id, level: h.level, gear: h.gear })), trees: S.g.trees }); writeFileSync(SNAP, JSON.stringify(snaps));
  }
  if (process.env.PHASES && S.g.night) { const m = N(), key = m.location + ':' + m.phase + ':' + m.floor; if (key !== phaseKey) { console.error(t.toFixed(1), key); phaseKey = key; } }   // PHASES=1: every phase change with its time (C2: where a floor's seconds go, #279)
  if (S.g.night) { const m = N(), f = m.location === 'dungeon' ? m.floor : 0; if (f !== curF) { if (curF && f === curF + 1) { (floorSecs[curF] ??= []).push(Math.round(t - curF0)); hpAt.push(hpLast); } curF = f; curF0 = t; } }   // a floor's time, start to the next floor (#189)
  if (S.g.night) { lastTired = N().tired; lastFloor = N().floor; const a = N().apt; maxWake = Math.max(maxWake, a.wake); noiseSum += N().noise; noiseN++; if (N().noise < T.AFFIX_QUIET_NOISE) quietN++; for (const tt of N().toasts) { if (tt.t > 3.99 && (tt.text.startsWith('Text from') || tt.text.startsWith('Babe: "are you coming'))) texts++; if (tt.t > 3.99 && tt.text.startsWith('You woke')) wakes++; } }
}
const r = S.g.results!; const N0tired = lastTired;
const gear = S.g.heroes.map(h => { const st = heroStats(h), b = heroBaseStats(h); return { atk: (st.atk - b.atk) / st.atk, hp: (st.hp - b.hp) / st.hp, slots: Object.values(h.gear).filter(Boolean).length, ilvl: Object.values(h.gear).reduce((a, it: any) => a + (it?.ilvl ?? 0), 0) }; });
const gearStats = { equips, skipped, swapped, gearAtk: +(gear.reduce((a, x) => a + x.atk, 0) / gear.length).toFixed(2), gearHp: +(gear.reduce((a, x) => a + x.hp, 0) / gear.length).toFixed(2),
  slots: gear.reduce((a, x) => a + x.slots, 0), gearIlvl: +(gear.reduce((a, x) => a + x.ilvl, 0) / Math.max(1, gear.reduce((a, x) => a + x.slots, 0))).toFixed(1), wipeAt };
if (process.env.STATS) console.log('STATS ' + JSON.stringify(BATTLE_STATS));   // the balance check (#228)
console.log(JSON.stringify({ mode, night, ...(process.env.RUBLOG ? { rubs: S.g.rubs } : {}), ...(process.env.BEDLOG ? { bed: S.g.results?.bed ?? 0, end: S.g.results?.endClock, hour1 } : {}), ...(process.env.EXCELSEC ? { excelSec: Math.round(excelSec) } : {}), ...(KTRACK ? { kenc: kenc.splice(0), kturn: { flees: turnFlees, items: turnLeft.items, gold: turnLeft.gold }, kdeep: !!r.goals?.deep } : {}), ...(LEANMODE ? { leanBouts, leanSpots } : {}), flees, fleeLeft, shardsUsed, shards: S.g.bag.filter(e => e.kind === 'shard').length, causes, quiet: noiseN ? Math.round(quietN / noiseN * 100) / 100 : 0, ...(Object.keys(cardsTaken).length ? { cards: { taken: { ...cardsTaken }, offered: { ...cardsOffered } } } : {}), day: dayName(r.day), turn: turnAt, home: homeUsed, battEnd: battOn() ? battery() : null, demands, teases, ...(process.env.TOWELLOG ? { awaySec: Math.round(awaySec), towels, towelAt: towels ? Math.round(towelClock) : null, towelDone: !!S.g.towelDone, rubsDone: S.g.rubs } : {}), asks, baths, laps, ...(answersGiven.sweet + answersGiven.rude ? { answers: { ...answersGiven } } : {}), gwEnd: Math.round(S.g.goodwill), secApart: demands ? Math.round(t01 / demands) : null, q4: S.g.results?.q4 ?? 0, cash: Math.floor(S.g.cash), q4title: S.g.q4.title, q4own: { ...S.g.q4.own }, ...gearStats, built, bagValue, city: { ...S.g.furniture }, goldAfterCity, nextCost: next ? [next.gold, next.mats] : null, realSec: Math.round(t), ending: r.ending, stars: r.stars, depth: r.depth, endClock: r.endClock, mood: r.mood, visits, kinds, caught, wipes, texts, wakes, maxWake: Math.round(maxWake), monsters, tired: Math.round(N0tired), avgNoise: Math.round(noiseSum / noiseN), debt: r.debtAfter, gold: S.g.gold, mats: S.g.mats, sell: S.g.bag.map(e => e.kind === 'item' ? Math.round(e.item.value * (e.item.identified ? 1 : T.UNIDENTIFIED_VENDOR_MULT)) : 15), bagRar: S.g.bag.map(e => e.kind === 'item' ? ['common', 'uncommon', 'rare', 'epic', 'legendary'].indexOf(e.item.rarity) : -1), salvage: S.g.bag.reduce((a, e) => a + (e.kind === 'item' ? T.SALVAGE_YIELD[['common', 'uncommon', 'rare', 'epic', 'legendary'].indexOf(e.item.rarity)] : 0), 0), bag: S.g.bag.length, levels: S.g.heroes.map(h => h.level), party: S.g.heroes.map(h => h.id).join(','), lineFixes, nodesBought, trees: S.g.heroes.map(h => (S.g.trees?.[h.id] ?? []).length).join(','), runEnds, firstLegend, lvlAt, curioPicks, preUsed, calls, epicFound, betweenCasts, rarePlus: S.g.bag.filter(e => e.kind === 'item' && ['rare', 'epic', 'legendary'].includes(e.item.rarity)).length, witched: S.g.bag.filter(e => e.kind === 'item' && e.item.witched).length, near: r.nearMisses, runs, banked, loot: { lostLow: PACE.lostLow, lostHigh: PACE.lostHigh, holds: PACE.holds, heldSec: Math.round(PACE.heldSec), lostLeg: PACE.lostLeg, legs: PACE.legs, picked: PACE.picked, pickedHigh: PACE.pickedHigh, pickedRare: PACE.pickedRare, runs: PACE.runs, trashedFor }, lfAt, floorSecs, soulsIn, ckpt: Math.max(...S.g.checkpoints), hpAt, next2: nextTwo(), firstKill, distractSec: Math.round(distractSec), q4Acts, promoAt, probe: probeOut, ...(FORCE ? { band: { ...BAND } } : {}), split: { ...BATTLE_STATS.split }, pace: { ...PACE, combat: Math.round(PACE.combat), encounter: +(PACE.encounterSum / Math.max(1, PACE.encounters)).toFixed(1), floor: +(PACE.floorSum / Math.max(1, PACE.floors)).toFixed(1) } , fuelCans: fuel().cans, tired01}));
if (BANKLOG) console.log('BANKS ' + JSON.stringify({ night, mode, bagSize: S.g.bagSize, banks: [...banks], soldCity, soldBank, bagEnd: bagMix() }));   // #471: every mid-night bank (floor, bag, why, what the bag held), what the town routine sold, what is left
if (process.env.DEPTH) {   // DEPTH=1 (#310): one extra line a night for test/scripts/depth.py: how deep, and when each boss was first met and first killed (read from the playtest log's boss events)
  const bosses: Record<number, { met?: [number, number]; killed?: [number, number]; tries: number }> = {};
  for (const l of LOG) if ((l.e === 'boss' || l.e === 'boss_end') && l.n <= (S.g.day ?? 0)) { const b = (bosses[l.f as number] ??= { tries: 0 }); if (l.e === 'boss' && !b.met) b.met = [l.n + 1, l.try as number]; if (l.e === 'boss_end' && l.res === 'win' && !b.killed) b.killed = [l.n + 1, l.try as number]; if (l.e === 'boss') b.tries = Math.max(b.tries, l.try as number); }
  console.log('DEPTH ' + JSON.stringify({ night, day: dayName(r.day), mode, depth: r.depth, ckpt: Math.max(...S.g.checkpoints), ending: r.ending, bosses }));
}
}
if (process.env.PLOG_OUT) writeFileSync(process.env.PLOG_OUT, plogText());   // the playtest log (#275): the same events the game logs, one JSON line each
