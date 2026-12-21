// Run picks (docs/design/run-picks.md, RP1 to RP5): the run bar and the pick. Monday has no bar; Tuesday's fills with kills (a normal,
// an elite, the Abbot, a boss), each fill a pick waiting (never a pop-up); open, the RPG holds and real life doesn't; Esc keeps the
// pick and its three cards; take, skip (a quarter full), reroll (once); stacked picks one after another; RP_MAX; bank and wipe reset;
// a checkpoint start's picks; no card repeats a tree node or rule, a legendary, a set, a zone bonus or a blessing; the cards' effects;
// the offers never touch the game's Math.random. npx tsx test/picks.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
{ let t = 20261212; Math.random = () => { t = (t + 0x6d2b79f5) >>> 0; let x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }   // the game's dice seeded: the effects' checks never flake
import { T } from '../src/config/tuning';
import { ENEMY_SLOTS } from '../src/core/arena';
import { S, N, initialState, type Enemy } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { travelToDungeon } from '../src/systems/dungeon';
import { updateBattle, spawnBattle, queueAbility } from '../src/systems/battle';
import { updateMeters } from '../src/systems/meters';
import { updateDungeon } from '../src/systems/dungeon';
import { dropGold } from '../src/systems/gold';
import { step } from '../src/core/loop';
import { startRun, bankRun, loseRun } from '../src/systems/run';
import { rpKill, openPicks, closePicks, takeCard, skipPick, rerollPick, picksHold, cardOn, runBarView, cardsView, rpNeed, cardPool, runPair, updateLoudChecks, updatePicks, relicDue, takeRelic } from '../src/systems/picks';
import { CARDS } from '../src/data/cards';
import { NODES, TREES, LIGHT_FINGERS } from '../src/data/trees';
import { LEGENDS, SETS } from '../src/data/legendaries';
import { BLESSINGS } from '../src/data/blessings';
import { ZONE_BONUS } from '../src/data/heroes';
import { heroById } from '../src/systems/positions';
import { maxHp } from '../src/systems/stats';
import { genItem } from '../src/systems/loot';
import { LOG } from '../src/systems/plog';

let fail = 0;
const pcs = (v: number) => `${Math.round(v * 100)}%`;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
function night(day: number) { S.g = initialState(); S.g.day = day; S.g.realLifeOff = true; S.g.trees = { knight: ['g1', 'g2', 's2'], rogue: ['g1', 'g2', 's2'], mage: ['g1', 'g2', 's2'], healer: ['g1', 'g2', 's2'] }; startNight(); S.g.howto = false; }
const foe = (o: Partial<Enemy> = {}) => ({ uid: 1, defId: 'skel', name: 'x', hp: 0, maxHp: 10, atk: 1, armor: 0, speed: 1, atb: 0, aliveSec: 0, stunned: 0, boss: false, flash: 0, slot: 0, ...o }) as unknown as Enemy;
const rp = () => N().run!.rp!;
function fight(floor = 3) { const n = N(); n.floor = floor; spawnBattle(floor, false, false); n.phase = 'battle'; }

// ---- Monday: no bar
night(0); travelToDungeon();
for (let i = 0; i < 60; i++) rpKill(foe());
ok(!runBarView() && rp().waiting === 0 && !openPicks(), 'Monday: no bar, no picks, R does nothing');

// ---- Tuesday: the bar fills with kills, a pick waits, nothing opens by itself
night(3); travelToDungeon();
const r0 = rp();
ok(!!runBarView() && r0.waiting === 0 && r0.fill === 0, 'Thursday: the bar is on, empty (run picks are Thursday\'s, O4)');
for (let i = 0; i < 13; i++) rpKill(foe());
ok(r0.waiting === 0 && Math.abs(runBarView()!.fill - 13 / 14) < 1e-9, `13 normal kills: 13 of ${rpNeed(0)}`);
rpKill(foe());
ok(r0.waiting === 1 && !picksHold() && runBarView()!.fill === 1, 'the 14th: a pick waits; nothing pops up');
rpKill(foe({ elite: true })); rpKill(foe({ defId: 'troll' })); rpKill(foe({ boss: true }));
const over = T.RP_ELITE + T.RP_MINI + T.RP_BOSS - rpNeed(1) - rpNeed(2);
ok(Math.abs(r0.fill - over) < 1e-9 && r0.waiting === 3, `an elite ${T.RP_ELITE}, the Abbot ${T.RP_MINI}, a boss ${T.RP_BOSS}: two more picks (${rpNeed(1).toFixed(1)}, ${rpNeed(2).toFixed(1)}) wait, ${r0.fill.toFixed(2)} over`);

// ---- open: the RPG holds, real life doesn't
N().location = 'dungeon'; N().phase = 'walk'; N().monitor = 'rpg';
const before = Math.random; let rolls = 0; Math.random = () => { rolls++; return before(); };
ok(openPicks() && picksHold(), 'R or the plate: the cards come up');
Math.random = before;
ok(rolls === 0, 'the offer comes from its own dice: the game\'s Math.random untouched');
const offer = [...r0.offer!];
ok(offer.length === 3 && new Set(offer).size === 3, `three different cards: ${offer.join(', ')}`);
S.g.screen = 'night'; S.g.realLifeOff = false;
const clock0 = N().clock, walk0 = N().walkScroll, taunt0 = (N().taunt = 5);
for (let i = 0; i < 120; i++) step(1 / 60);
S.g.realLifeOff = true;
ok(N().clock > clock0 && N().walkScroll === walk0 && N().taunt === taunt0, `2 s with the cards up: the night clock ran (${(N().clock - clock0).toFixed(2)} min), the walk and Taunt held`);
closePicks();
ok(!picksHold() && r0.waiting === 3 && r0.offer!.join() === offer.join(), 'Esc: closed, the picks still wait, the same three cards');
// a fight's wind-up holds too
openPicks();
// take: a card for the run; the next three come straight up
const t1 = takeCard(0);
ok(t1 === offer[0] && cardOn(t1!) && r0.waiting === 2 && picksHold() && r0.offer!.length === 3 && !r0.offer!.includes(t1!), `take ${t1}: it lasts; the next three come straight up (stacked)`);
// reroll once
const o2 = [...r0.offer!]; rerollPick();
ok(r0.rerolls === 0 && r0.offer!.join() !== o2.join(), 'Reroll: three new cards');
const o3 = [...r0.offer!]; rerollPick();
ok(r0.offer!.join() === o3.join(), 'a second Reroll does nothing (1 a run)');
// skip: the bar restarts a quarter full
r0.fill = 0; skipPick();
ok(r0.waiting === 1 && picksHold() && Math.abs(r0.fill - rpNeed(r0.earned) * T.RP_SKIP_FILL) < 1e-9, 'Skip: no card, the next three come up, the bar a quarter full');
takeCard(1);
ok(r0.waiting === 0 && !picksHold(), 'the last one taken: the cards close');
ok(runBarView()!.marks.length === 2 && runBarView()!.level === 3, 'the bar: a mark per card taken, the level');
// the pool never runs dry and each card is once a run
ok(cardPool(r0).every(c => !r0.taken.includes(c.id)) && cardPool(r0).length > T.RP_MAX, `the pool: ${cardPool(r0).length} cards left, none taken twice`);

// ---- RP_MAX, bank and wipe reset, the Alt+Tab close
for (let i = 0; i < 2000; i++) rpKill(foe({ boss: true }));
ok(r0.earned === T.RP_MAX, `at most ${T.RP_MAX} picks a run (${r0.earned})`);
openPicks(); N().monitor = 'excel'; step(1 / 60);
ok(!picksHold() && r0.waiting > 0, 'Alt+Tab: the cards close, the picks still wait (the RPG never holds while you are away)');
N().monitor = 'rpg';
bankRun(); startRun(1);
ok(rp().taken.length === 0 && rp().waiting === 0 && !cardOn(t1!), 'banked: the cards go with the run');
for (let i = 0; i < 14; i++) rpKill(foe()); openPicks(); takeCard(0);
loseRun(); startRun(1);
ok(rp().taken.length === 0 && rp().waiting === 0, 'wiped: the same');
startRun(6); ok(rp().waiting === 2, 'a run from floor 6: 2 picks waiting');
startRun(11); ok(rp().waiting === 4, 'a run from floor 11: 4 picks waiting');
startRun(6); ok(rp().waiting === 0, 'a second run from floor 6 tonight: none (RP5: once a night a checkpoint, or banking and starting again farms them)');
night(0); travelToDungeon(); startRun(6); ok(rp().waiting === 0, 'Monday from floor 6: none (no bar on Monday)');

// ---- no card repeats an existing effect
const taken = new Set<string>([
  ...Object.keys(NODES), ...Object.values(LIGHT_FINGERS).map(l => l.name), ...LEGENDS.map(l => l.id), ...SETS.map(s => s.id), ...Object.keys(BLESSINGS),
  ...Object.values(ZONE_BONUS).flatMap(z => [z.front.name, z.back.name]),
  ...Object.values(TREES).flatMap(t => JSON.stringify(t).match(/"(rule|id)":"(\w+)"/g)?.map(m => m.split('"')[3]) ?? []),
  'holdTheLine', 'thorns', 'cleave', 'concussion', 'ambush', 'shiv', 'choking', 'vanish', 'wildfire', 'inferno', 'shatterpoint', 'lingering', 'greaterMend', 'sanctuary', 'retribution', 'aegis',
].map(s => s.toLowerCase().replace(/[^a-z]/g, '')));
const clash = CARDS.filter(c => taken.has(c.id.toLowerCase()) || taken.has(c.name.toLowerCase().replace(/[^a-z]/g, '')));
ok(!clash.length, `no card's id or name is a tree node or rule, a legendary, a set, a blessing or a zone bonus (${CARDS.length} cards)${clash.length ? ': ' + clash.map(c => c.id).join(', ') : ''}`);
ok(new Set(CARDS.map(c => c.id)).size === CARDS.length, 'every card its own id');
{ const fxClash = CARDS.filter(c => !c.fx || taken.has(c.fx.toLowerCase().replace(/[^a-z]/g, '')));
  ok(new Set(CARDS.map(c => c.fx)).size === CARDS.length && !fxClash.length, `every card its own effect id (fx), none a tree node or rule, a legendary, a set, a blessing or a zone bonus${fxClash.length ? ': ' + fxClash.map(c => c.id).join(', ') : ''}`);
  const cut = ['ironVow', 'longCon', 'afterglow', 'hardFreeze', 'brand', 'turnkeysChain', 'toTheLast', 'blindPanic', 'overflow', 'judgment', 'dawnbreak', 'hollowBones'];   // RP10, RP11, RP13
  ok(!CARDS.some(c => cut.includes(c.id)), 'RP10 and RP11: Iron Vow, Long Con, Afterglow and Hard Freeze are cut (Shield Throw back, #503)'); }

// ---- RP2: the cap and the offer's shape (many runs, each taking cards to the end)
{
  night(3); for (const h of Object.values(S.g.trees!)) h.push('ult'); travelToDungeon(); N().location = 'dungeon'; N().phase = 'walk'; N().monitor = 'rpg';   // every skill owned (RP6: what fits)
  let offers = 0, ranOut = 0, badShape = 0, badPair = 0, badDistinct = 0, dup = 0, again = 0, pairs = new Set<string>();
  for (let run = 0; run < 300; run++) {
    startRun(1); const r = rp(); r.dice = run * 7 + 1; r.waiting = r.earned = T.RP_MAX;
    for (let k = 0; k < T.RP_MAX; k++) {
      openPicks(); const o = r.offer!; offers++;
      const cs = o.map(id => CARDS.find(c => c.id === id)!), pair = runPair(r);
      const heroLeft = cardPool(r).filter(c => c.kind === 'hero' && pair.includes(c.hero!)).length;   // RP13: a pair whose hero cards are all taken gets loot first (Dutch and Arkbishop hold 2 each now)
      if (k < 6 && heroLeft === 0) ranOut++;
      if (k < 6 && (o.length < 3 || (heroLeft > 0 && cs[0].kind !== 'hero') || !(cs[1].kind === 'hero' || cs[1].kind === 'loot'))) badShape++;
      if (pair.length >= 2 && cs.some(c => c.kind === 'hero' && !pair.includes(c.hero!))) badPair++;
      if (pair.length < 2 && cs[1]?.kind === 'hero' && cs[1].hero === cs[0].hero) badDistinct++;
      if (new Set(o).size !== o.length || !o.length) dup++;
      if (o.some(id => r.taken.includes(id))) again++;
      takeCard((run % 3) % o.length);
    }
    pairs.add(runPair(r).slice().sort().join('+'));
  }
  ok(!badShape, `every offer: a hero card while the pair has one left, then a hero-or-loot card (${offers} offers; the first 6 picks of each run; ${ranOut} of them with the pair's hero cards all taken)`);
  ok(!badPair, 'with the pair set, hero cards only for those two');
  ok(!badDistinct, 'until the pair is set, the two hero slots are two different heroes');
  ok(!dup && !again, 'no card twice in an offer, none taken twice in a run');
  ok(pairs.size >= 5, `the pair is the player's: ${pairs.size} different pairs over 300 runs`);
}

// ---- RP6 (spec §5b): only cards that fit. Seeded offers over tree states: none (skill 1 only), skill 2 only, the ultimate only, all.
{
  const STATES: Record<string, string[]> = { none: ['g1'], s2: ['g1', 's2'], ult: ['g1', 'ult'], all: ['g1', 's2', 'ult'] };
  let bad = 0, offers = 0, seen = new Set<string>();
  for (const [name, nodes] of Object.entries(STATES)) {
    night(3); S.g.trees = { knight: [...nodes], rogue: [...nodes], mage: [...nodes], healer: [...nodes] };
    S.g.relics = CARDS.filter(c => c.relic).map(c => c.id);   // every relic won: the rule holds for them too
    travelToDungeon(); N().location = 'dungeon'; N().phase = 'walk'; N().monitor = 'rpg';
    for (let run = 0; run < 60; run++) {
      startRun(1); const r = rp(); r.dice = run * 13 + 5; r.waiting = r.earned = T.RP_MAX;
      for (let k = 0; k < T.RP_MAX; k++) {
        if (!openPicks()) break;
        if (k === 3 && r.rerolls > 0) rerollPick();   // a reroll draws from the same pool
        for (const id of r.offer!) { offers++; seen.add(`${name}:${id}`); const c = CARDS.find(x => x.id === id)!;
          const owned = c.kind !== 'hero' || (c.slot ?? 1) <= 1 || nodes.includes(c.slot === 2 ? 's2' : 'ult');
          if (!owned) { bad++; if (bad < 4) console.log('  unfit:', name, id); } }
        takeCard(k % r.offer!.length);
      }
    }
  }
  ok(!bad, `no offer holds a card whose skill its hero lacks (${offers} cards offered over none, s2 only, ult only, all)`);
  ok(seen.has('all:confession') && seen.has('s2:confession') && !seen.has('none:confession') && !seen.has('ult:confession'), "skill 2's card (Confession) comes exactly when owned");
  ok(!CARDS.some(c => c.slot === 3), 'RP13: no card left for an ultimate (To the Last, Dawnbreak and Hollow Bones cut)');
  // the boss's relic choice: only the relics that fit; one for a skill not bought waits
  night(0); S.g.trees = { knight: ['g1'], rogue: ['g1'], mage: ['g1'], healer: ['g1'] }; travelToDungeon(); S.g.relics = []; S.g.relicWait = [];
  relicDue('landlord'); const n = N(); n.location = 'dungeon'; n.phase = 'mapChoice'; n.monitor = 'rpg'; n.still = null; n.floor = 15; updatePicks();
  ok(n.relicUp === 'landlord' && cardsView()!.cards.length === 1, `the Inquisitor's relics with skill 2 not bought: only Pyre (${cardsView()?.cards.map((c: any) => c.id ?? c.name).join(', ')})`);
  takeRelic(0); relicDue('landlord'); updatePicks();
  ok(!n.relicUp && !S.g.relicWait!.length, 'his other one needs skill 2: no empty choice; it waits for a later kill');
}

// ---- RP3: loud cards: always one of the three; taking one starts a real check, never a fake-out, and adds no Noise
{
  night(3); travelToDungeon(); N().location = 'dungeon'; N().phase = 'walk'; N().monitor = 'rpg';
  let noLoud = 0, n0 = 0;
  for (let run = 0; run < 100; run++) { startRun(1); const r = rp(); r.dice = run + 11; r.waiting = r.earned = T.RP_MAX;
    for (let k = 0; k < T.RP_MAX; k++) { openPicks(); const o = r.offer!; n0++; if (!o.some(id => CARDS.find(c => c.id === id)?.kind === 'loud') && CARDS.filter(c => c.kind === 'loud' && !c.relic).some(c => !r.taken.includes(c.id))) noLoud++; takeCard(0); } }
  ok(!noLoud, `one of the three is always loud while a loud card is left (${n0} offers)`);
  startRun(1); ok(cardPool(rp()).length > T.RP_MAX && runPair(rp()).length === 0, `a run's pool (two heroes, loot, loud) holds more than ${T.RP_MAX}: ${CARDS.filter(c => !c.relic && (c.kind !== 'hero' || ['knight', 'mage'].includes(c.hero!))).length} for a pair`);
  const takeLoud = (id: string) => { const r = rp(); r.waiting = 1; r.earned = 1; openPicks(); r.offer = ['rallyCry', 'tally', id]; takeCard(2); };
  // a peek: the cards close first, then her footsteps; no Noise; never a fake
  N().rpChecks = [];   // the checks the loop above queued (its runs take loud cards too)
  S.g.realLifeOff = false; S.g.screen = 'night'; N().visit.stage = 'idle'; N().apt.activity = 'tv'; N().apt.asleep = false; N().noise = 0; N().turn = null as any;
  const vis = N().visit; takeLoud('raidCall');
  ok(vis.stage === 'idle' && !picksHold(), 'Raid Call taken (the last pick): the cards close');
  updateLoudChecks();
  ok(vis.stage !== 'idle' && vis.kind === 'peek' && !vis.fake && N().noise === 0, `she comes to check: a real peek (${vis.stage}, ${vis.kind}, fake ${vis.fake}), Noise ${N().noise}`);
  // already on her way: a second check after this one
  takeLoud('bloodFrenzy'); updateLoudChecks();
  ok(N().rpChecks!.length === 1, 'already on her way: the second check waits');
  vis.stage = 'idle'; updateLoudChecks(); ok(vis.stage !== 'idle' && N().rpChecks!.length === 0, 'right after this visit: the second check');
  // the shower: as soon as she's out; asleep: a woken peek; Jackpot: a chat and an epic at the feet
  vis.stage = 'idle'; N().apt.activity = 'shower'; takeLoud('reliquary'); updateLoudChecks();
  ok(vis.stage === 'idle' && N().rpChecks!.length === 1, 'in the shower: it waits');
  N().apt.activity = 'tv'; updateLoudChecks(); ok(vis.stage !== 'idle', '...and comes as soon as she is out');
  vis.stage = 'idle'; N().apt.activity = 'sleep'; N().apt.asleep = true; const fl0 = N().floorLoot.length; takeLoud('jackpot'); updateLoudChecks();
  ok(vis.stage !== 'idle' && vis.from === 'sleep' && vis.kind === 'chat', `asleep: it wakes her; Jackpot's check is a chat (${vis.from}, ${vis.kind})`);
  ok(N().floorLoot.length === fl0, 'Jackpot (RP10): nothing drops when it is taken (its epics come from elites)');
  ok(N().noise === 0, 'no Noise added by any loud card');
  S.g.realLifeOff = true;
}

// ---- RP9 (Paweł 2026-12-13 19:10): after a night's 3rd loud card, no loud card until morning; the slot takes a normal card
{
  night(3); travelToDungeon(); N().location = 'dungeon'; N().phase = 'walk'; N().monitor = 'rpg';
  const kind = (id: string) => CARDS.find(c => c.id === id)!.kind;
  let louds = 0, before = 0, beforeLoud = 0, after = 0, afterLoud = 0, short = 0, badPair = 0;
  for (let run = 0; run < 6; run++) {   // several runs in one night: the count is the night's, not the run's
    startRun(1); N().location = 'dungeon'; N().phase = 'walk'; N().monitor = 'rpg'; const r = rp(); r.dice = run * 5 + 3; r.waiting = r.earned = T.RP_MAX;
    for (let k = 0; k < T.RP_MAX; k++) {
      if (!r.open && !openPicks()) break; const o = r.offer!;   // after a pick the next offer is already up
      if (louds < T.RP_LOUD_CAP) { before++; if (o.some(id => kind(id) === 'loud')) beforeLoud++; }
      else { after++; if (o.some(id => kind(id) === 'loud')) afterLoud++;
        const pr = runPair(r), left = cardPool(r).filter(c => c.kind !== 'loud' && (c.kind !== 'hero' || pr.length < 2 || pr.includes(c.hero!))).length; if (o.length < Math.min(3, left)) short++;
        const pair = runPair(r); if (pair.length >= 2 && o.some(id => kind(id) === 'hero' && !pair.includes(CARDS.find(c => c.id === id)!.hero!))) badPair++; }
      const li = o.findIndex(id => kind(id) === 'loud');
      if (li >= 0) { takeCard(li); louds++; } else takeCard(0);
    }
    bankRun();
  }
  ok(louds === T.RP_LOUD_CAP && N().rpLoud === T.RP_LOUD_CAP, `a bot that takes every loud card gets ${T.RP_LOUD_CAP} in a night (${louds}; the night counts ${N().rpLoud})`);
  ok(beforeLoud === before && before > 0, `before the cap every offer holds a loud card (${beforeLoud} of ${before})`);
  ok(after > 20 && afterLoud === 0 && !short, `after it no offer holds one, and every offer has three cards while three are left (${after} offers, ${afterLoud} loud, ${short} short)`);
  ok(!badPair, 'the slot\'s normal card keeps the two-hero cap');
  // a reroll after the cap: no loud card either
  startRun(1); N().location = 'dungeon'; N().phase = 'walk'; { const r = rp(); r.waiting = r.earned = 2; openPicks(); rerollPick(); ok(!r.offer!.some(id => kind(id) === 'loud'), 'a reroll after the cap draws no loud card'); }
  // morning: the next night's offers have their loud card again
  night(4); travelToDungeon(); N().location = 'dungeon'; N().phase = 'walk'; N().monitor = 'rpg'; startRun(1);
  { const r = rp(); r.waiting = r.earned = 1; openPicks(); ok(!N().rpLoud && r.offer!.some(id => kind(id) === 'loud'), 'the next night starts at 0: the loud card is back'); }
}

// ---- RP4: the bosses' relics: one of the ones not won, on the floor map after his still; in the pool for good
{
  night(0); travelToDungeon(); const n = N(); S.g.relics = []; S.g.relicWait = [];
  relicDue('bailiff'); n.location = 'dungeon'; n.phase = 'mapChoice'; n.monitor = 'rpg'; n.still = null; n.floor = 5;
  updatePicks();
  ok(n.relicUp === 'bailiff' && picksHold() && cardsView()!.cards.length === 2 && !!cardsView()!.relic, 'Monday: the Gaoler down, his relic choice comes on the map (his 2 cards since RP13), the RPG held');
  closePicks(); updatePicks();
  ok(!n.relicUp && S.g.relicWait!.length === 1, 'Esc: put off, not on this map again');
  n.floor = 10; updatePicks(); ok(n.relicUp === 'bailiff', '...it comes at the next map');
  const got = takeRelic(1);
  ok(!!got && S.g.relics!.includes(got!) && !n.relicUp && !S.g.relicWait!.length && !picksHold(), `taken: ${got}, in the pool for good`);
  relicDue('bailiff'); updatePicks(); ok(cardsView()!.cards.length === 1, 'his second kill: the last'); takeRelic(0);
  relicDue('bailiff'); updatePicks(); ok(!n.relicUp, 'both won: no choice');
  night(3); travelToDungeon(); S.g.relics = ['cellKey']; startRun(1);
  ok(cardPool(rp()).some(c => c.id === 'cellKey') && !cardPool(rp()).some(c => c.id === 'gaolBell'), 'Tuesday: a won relic is in the pool, one not won is not');
}

// ---- the cards' effects
night(3); travelToDungeon(); fight(3);
const give = (id: string) => { rp().taken.push(id); };
const kn = heroById('knight')!, rg = heroById('rogue')!, mg = heroById('mage')!, pr = heroById('healer')!;
const alive = () => N().enemies.filter(e => e.hp > 0);
// Set Hunter: set pieces twice as often (epics, the party's)
{ night(3); travelToDungeon(); let a = 0, b = 0; for (let i = 0; i < 4000; i++) if (genItem(10, 3).set) a++; give('setHunter'); for (let i = 0; i < 4000; i++) if (genItem(10, 3).set) b++;
  ok(b > a * 1.6, `Set Hunter: set pieces ${a} -> ${b} in 4,000 epics`); }

// the loud cards' gains
{ night(3); travelToDungeon(); const give = (id: string) => { rp().taken.push(id); };
  give('raidCall'); S.g.trees!.knight.push('ult'); for (const h of S.g.heroes) h.ult = 0; fight(3);
  ok(heroById('knight')!.ult === 1, 'Raid Call: an ultimate starts the fight charged');
  give('bloodFrenzy'); const e = N().enemies.find(x => x.hp > 0)!; e.hp = 0; updateBattle(1 / 60);
  ok(N().frenzy?.length === 1, 'Blood Frenzy: a kill stacks the party\'s attack speed'); }
// the relics' effects
{ night(3); travelToDungeon(); const give = (id: string) => { rp().taken.push(id); }; fight(3);
  give('toll'); S.g.heroes.forEach(h => { h.cd = h.cd.map(() => 0); }); for (const e of N().enemies) { e.hp = e.maxHp = 99999; e.stunned = 0; } queueAbility(S.g.heroes.indexOf(heroById('mage')!), 1);
  ok(N().enemies.filter(e => e.hp > 0).every(e => e.stunned >= 1 - 1e-9), 'Toll: Fire stuns every enemy it hits');
  give('gaolBell'); fight(3); const fl0 = N().floorLoot.length; const e = N().enemies.find(x => x.hp > 0)!; e.hp = 0; const r0 = Math.random; Math.random = () => 0.99; updateBattle(1 / 60); Math.random = r0;
  ok(N().floorLoot.length > fl0, 'Gaol Bell: the first kill in a fight drops an item'); }
// ---- RP7: the ten new cards' effects
{
  night(3); travelToDungeon(); const give = (id: string) => { rp().taken.push(id); };
  const kn = heroById('knight')!, rg = heroById('rogue')!, mg = heroById('mage')!, pr = heroById('healer')!;
  const big = () => { fight(3); for (const e of N().enemies) { e.hp = e.maxHp = 99999; e.armor = 0; e.atb = -1e9; e.stunned = 0; e.enter = 0; e.marks = {}; } for (const h of S.g.heroes) { h.atb = -1e9; h.cd = h.cd.map(() => 99); h.strike = undefined; } N().tired = 0; };
  const swing = (h: typeof kn) => { h.atb = 100; updateBattle(1 / 600); h.atb = -1e9; };
  const front = () => N().enemies.find(e => e.hp > 0)!;
  // Measured Blows (RP10): Slash hits the two front enemies
  big(); swing(kn); const hit1 = N().enemies.filter(e => e.hp < e.maxHp).length; big(); give('measuredBlows'); swing(kn); const hit2 = N().enemies.filter(e => e.hp < e.maxHp).length;
  ok(hit1 === 1 && hit2 === 2, `Measured Blows: one Slash hits ${hit1} enemy without it, ${hit2} with it`);
  // Sunder: each Stab adds its share on its target, capped
  big(); give('sunder'); swing(rg); swing(rg);
  ok(Math.abs((front().sunder ?? 0) - 2 * T.RP_SUNDER_PER) < 1e-9, `Sunder: two Stabs, ${front().sunder} more damage taken`);
  for (let i = 0; i < 30; i++) swing(rg); ok(Math.abs(front().sunder! - T.RP_SUNDER_MAX) < 1e-9, 'Sunder: capped');
  // Cold Bolt (RP10): double on an enemy under half health
  { const rr = Math.random; Math.random = () => 0.5; const bolt = (low: boolean, card: boolean) => { big(); if (card) give('coldBolt'); const t = [...N().enemies].filter(e => e.hp > 0).sort((a, b) => a.hp - b.hp)[0]; t.hp = low ? Math.round(t.maxHp * 0.4) : t.maxHp - 1; const h0 = t.hp; swing(mg); return h0 - t.hp; };
    const plain = bolt(true, false); rp().taken = []; const lowHit = bolt(true, true), highHit = bolt(false, true); Math.random = rr;
    ok(Math.abs(lowHit - plain * T.RP_COLDBOLT_MULT) <= 2 && Math.abs(highHit - plain) <= 2, `Cold Bolt: under half health ${plain} -> ${lowHit}; above it ${highHit}`); }
  // Two Hands (RP10): once a fight, the first hero who would go down stays at 1 and Smite heals him
  big(); rp().taken = []; give('twoHands'); N().saved = false; kn.hp = 5; kn.downed = false;
  { const e = front(); e.atk = 9999; e.atb = 100; e.wind = 0; e.defId = 'skel'; N().taunt = 1; updateBattle(1 / 600); e.atb = -1e9;
    ok(!kn.downed && kn.hp > 1 && N().saved, `Two Hands: Dutch would have gone down: he stays up, healed to ${kn.hp}`);
    e.atb = 100; kn.hp = 5; kn.hangUsed = true; updateBattle(1 / 600); e.atb = -1e9; ok(kn.downed, '...once a fight: the next one downs him (his Hanging on spent, #377 K2)'); kn.hangUsed = false; N().taunt = 0; kn.downed = false; kn.hp = maxHp(kn); }
  // Kindling: Fire's targets take more for a while
  big(); give('kindling'); mg.cd[1] = 0; queueAbility(S.g.heroes.indexOf(mg), 1);
  ok(N().enemies.filter(e => e.hp > 0).every(e => e.kindle === T.RP_KINDLING_SEC), 'Kindling: every enemy Fire hit is kindled');
  // Quickening: Mend takes seconds off the others' cooldowns, never its own
  big(); give('quickening'); for (const h of S.g.heroes) h.cd = [0, 5, 5, 0]; pr.cd[1] = 0; queueAbility(S.g.heroes.indexOf(pr), 1);
  ok(kn.cd[1] === 5 - T.RP_QUICKEN_SEC && kn.cd[2] === 5 - T.RP_QUICKEN_SEC && pr.cd[2] === 5 - T.RP_QUICKEN_SEC && pr.cd[1] > 5, `Quickening: ${T.RP_QUICKEN_SEC} s off each healed hero's skills; Mend's own untouched (${pr.cd[1].toFixed(1)})`);
  // Deep Cut (RP10): a Backstab kill gives back the whole cooldown
  { const bs = (card: boolean) => { big(); rp().taken = card ? ['deepCut'] : []; for (const e of N().enemies) { e.hp = 1; e.maxHp = 99999; } rg.cd[1] = 0; queueAbility(S.g.heroes.indexOf(rg), 1); const c0 = rg.cd[1]; for (let i = 0; i < 120 && rg.strike; i++) updateBattle(1 / 60); return [c0, rg.cd[1]]; };
    const [p0, p1] = bs(false), [q0, q1] = bs(true);
    ok(p0 > 0 && p1 > 0 && q1 === 0, `Deep Cut: a Backstab kill leaves ${p1.toFixed(1)} s of ${p0.toFixed(1)} without it, 0 with it`); }
  // Shield Throw (#503): Bash also hits the last enemy in line, Staggered (and stunned) as its first target; the ones between untouched
  { const bash = (card: boolean) => { big(); rp().taken = card ? ['shieldThrow'] : []; kn.cd[1] = 0; queueAbility(S.g.heroes.indexOf(kn), 1); return N().enemies.filter(e => e.hp > 0); };
    const plain = bash(false).filter(e => e.hp < e.maxHp).length, a1 = bash(true);
    const hit = a1.filter(e => e.hp < e.maxHp), x = (e: Enemy) => (ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[0]).x, last = [...a1].sort((p, q) => x(q) - x(p))[0];
    ok(a1.length >= 3 && plain === 1 && hit.length === 2 && hit.includes(last), `Shield Throw: Bash hits ${plain} without it, ${hit.length} with it (of ${a1.length}), the last in line one of them`);
    ok(hit.every(e => !!e.marks?.stagger && e.stunned > 0), 'Shield Throw: both Staggered and stunned'); }
  // Rally Cry (RP10): Taunt ends, every enemy that hit Dutch during it is Staggered
  big(); give('rallyCry'); kn.cd[2] = 0; queueAbility(S.g.heroes.indexOf(kn), 2); /* B1 (#492): Taunt is skill 2 */ { const [a, b] = N().enemies.filter(e => e.hp > 0); N().rallyBy = [a.uid]; N().taunt = 0.001; updateMeters(0.01);
    ok(!!a.marks?.stagger && !b.marks?.stagger, 'Rally Cry: the enemy that hit Dutch during Taunt is Staggered when it ends, not the other'); }
  big(); N().taunt = 0; kn.cd[2] = 0; queueAbility(S.g.heroes.indexOf(kn), 2); const e0 = N().enemies.find(e => e.hp > 0)!; e0.atb = 100; e0.wind = 0; updateBattle(1 / 600);
  ok((N().rallyBy ?? []).includes(e0.uid), 'Rally Cry: an enemy hitting Dutch during Taunt counts');
  // Gilded Floors: gold piles twice as big (the same dice)
  { const rr = Math.random; let t = 7; const dice = () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
    Math.random = dice; N().floorGold = []; dropGold(foe({ elite: true, defId: 'skel', slot: 1 })); const g1 = N().floorGold[0].amount;
    t = 7; give('gildedFloors'); N().floorGold = []; dropGold(foe({ elite: true, defId: 'skel', slot: 1 })); const g2 = N().floorGold[0].amount; Math.random = rr;
    ok(Math.abs(g2 - g1 * T.RP_GILDED_MULT) <= 1, `Gilded Floors: a pile ${g1} -> ${g2}`); }
  // Deep Pockets: the floor's last pack leaves one more item
  { night(3); travelToDungeon(); const n = N(); n.location = 'dungeon'; n.floor = 2; n.battleIdx = T.BATTLES_PER_FLOOR - 1; n.phase = 'battle'; n.enemies = [foe({ hp: 0, maxHp: 0 }) as any]; n.reserve = [];
    const rr = Math.random; Math.random = () => 0.99; const l0 = n.floorLoot.length; updateDungeon(1 / 60); const without = n.floorLoot.length - l0;
    rp().taken.push('deepPockets'); n.floor = 2; n.battleIdx = T.BATTLES_PER_FLOOR - 1; n.phase = 'battle'; n.enemies = [foe({ hp: 0, maxHp: 0 }) as any]; n.floorLoot = []; updateDungeon(1 / 60); Math.random = rr;
    ok(n.floorLoot.length === without + T.RP_DEEP_POCKETS, `Deep Pockets: the floor's last pack leaves ${T.RP_DEEP_POCKETS} more (${without} -> ${n.floorLoot.length})`); }
}
// ---- RP10: the rewritten cards' effects (spec §5c)
{
  night(3); for (const h of Object.values(S.g.trees!)) h.push('ult'); travelToDungeon(); const give = (id: string) => { rp().taken.push(id); };
  const kn = heroById('knight')!, rg = heroById('rogue')!, mg = heroById('mage')!, pr = heroById('healer')!;
  const big = () => { fight(3); rp().taken = []; for (const e of N().enemies) { e.hp = e.maxHp = 99999; e.armor = 0; e.atb = -1e9; e.stunned = 0; e.enter = 0; e.marks = {}; e.boss = false; e.elite = false; e.wind = 0; } for (const h of S.g.heroes) { h.atb = -1e9; h.cd = h.cd.map(() => 99); h.strike = undefined; h.downed = false; h.hp = maxHp(h); } N().tired = 0; N().ward = 0; N().taunt = 0; N().smoke = 0; };
  const al = () => N().enemies.filter(e => e.hp > 0);
  // Marked for Death: Backstab marks the toughest (the elite)
  big(); give('markedForDeath'); const el = al()[2]; el.elite = true; rg.cd[1] = 0; queueAbility(S.g.heroes.indexOf(rg), 1);
  ok(el.marks?.marked! >= T.RP_MARKED_SEC - 1e-9 && al().filter(e => e.marks?.marked).length === 1, 'Marked for Death: Backstab marks the elite, and only it');
  // Chain Fire: each Fire hit splashes on the enemies beside it
  { const rr = Math.random; Math.random = () => 0.5; const fire = (card: boolean) => { big(); if (card) give('chainFire'); mg.cd[1] = 0; queueAbility(S.g.heroes.indexOf(mg), 1); return al().reduce((s, e) => s + (e.maxHp - e.hp), 0); };
    const a = fire(false), b = fire(true); Math.random = rr;
    ok(b > a * 1.3, `Chain Fire: Fire's whole damage ${a} -> ${b} (the splash on the neighbours, ${pcs(T.RP_CHAIN_FIRE)} of each hit)`); }
  // Jackpot, The Great Bell: elites drop an epic, and two more items
  { const elite = (cards: string[]) => { big(); rp().taken = cards; const rr = Math.random; Math.random = () => 0.99; const e = al()[0]; e.elite = true; const l0 = N().floorLoot.length; e.hp = 0; updateBattle(1 / 60); Math.random = rr; return N().floorLoot.slice(l0); };
    const a = elite([]), b = elite(['jackpot']), c = elite(['greatBell']);
    ok(b.length === a.length + T.RP_JACKPOT_EPICS && b.filter(l => ['epic', 'legendary'].includes((l.entry as any).item?.rarity)).length >= T.RP_JACKPOT_EPICS, `Jackpot: an elite drops ${a.length} -> ${b.length}, ${T.RP_JACKPOT_EPICS} epics or better among them`);
    ok(c.length === a.length + T.RP_GREAT_BELL, `The Great Bell: an elite drops ${a.length} -> ${c.length}`); }
  // Pyre: a kill sets the enemies beside it burning
  { big(); give('pyre'); const a = al()[0]; a.hp = 0; updateBattle(1 / 60); const b = al().filter(e => e.burn! > 0);
    ok(b.length >= 1 && b.every(e => Math.abs(e.burnDps! - e.maxHp * T.RP_PYRE_PCT / T.RP_PYRE_SEC) < 1e-6), `Pyre: the ${b.length} beside the kill burn ${b[0]?.burnDps?.toFixed(0)} a second`);
    big(); give('pyre'); const [k1, bs] = al(); bs.boss = true; k1.hp = 0; updateBattle(1 / 60);
    ok(!((bs.burn ?? 0) > 0 && (bs.burnDps ?? 0) > 0) || Math.abs(bs.burnDps! - bs.maxHp * T.RP_PYRE_PCT * T.RP_PYRE_BOSS / T.RP_PYRE_SEC) < 1e-6, `Pyre: a boss beside the kill takes ${pcs(T.RP_PYRE_BOSS)} of it (RP13)`);
    ok(CARDS.find(c => c.id === 'pyre')!.text.includes(T.RP_PYRE_BOSS ? 'boss' : "Bosses don't burn"), 'Pyre: the words say what a boss takes'); }
}
// ---- RP10: the Tuesday pool (skill 1 only): Dutch 2 (B1, #492: Rally Cry is Taunt's, bought later; #503: Shield Throw back), Hixx 3,
//      Hudzor 3, Arkbishop 2 (RP13); every pair fills RP_MAX with loot, after the loud cap too (#494's dead pick gone)
{
  night(3); S.g.trees = { knight: ['g1'], rogue: ['g1'], mage: ['g1'], healer: ['g1'] }; S.g.relics = []; travelToDungeon(); startRun(1);
  const pool = cardPool(rp()), by = (h: string) => pool.filter(c => c.hero === h).length, loot = pool.filter(c => c.kind === 'loot').length;
  ok(by('knight') === 2 && by('rogue') === 3 && by('mage') === 3 && by('healer') === 2, `the Tuesday pool (RP13: Arkbishop 3 -> 2, Overflow cut; B1: Dutch 2 -> 1; #503: back to 2): Dutch ${by('knight')}, Hixx ${by('rogue')}, Hudzor ${by('mage')}, Arkbishop ${by('healer')} (${loot} loot)`);
  const H = ['knight', 'rogue', 'mage', 'healer']; let short = 0, worst = 99, twoCard = 0;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    const k = by(H[i]) + by(H[j]) + loot; worst = Math.min(worst, k);
    N().location = 'dungeon'; N().phase = 'walk'; N().monitor = 'rpg'; N().rpLoud = T.RP_LOUD_CAP;   // the hardest case: no loud cards left to fill an offer
    startRun(1); N().location = 'dungeon'; N().phase = 'walk'; const r = rp(); r.waiting = r.earned = T.RP_MAX; r.dice = i * 7 + j;
    for (let p = 0; p < T.RP_MAX; p++) { if (!r.open && !openPicks()) { short++; console.log('  no open', H[i], H[j], p, r.waiting); break; } const o = r.offer!;
      const left = by(H[i]) + by(H[j]) + loot - r.taken.length; if (o.length < Math.min(3, left)) { short++; console.log('  short', H[i], H[j], p, o.join(',')); }
      if (o.length < 3) twoCard++; if (!o.length) { short++; console.log('  empty', H[i], H[j], p); }
      const pick = o.findIndex(id => { const c = CARDS.find(x => x.id === id)!; return c.hero === H[i] || c.hero === H[j]; }); takeCard(pick >= 0 ? pick : o.findIndex(id => CARDS.find(x => x.id === id)!.kind !== 'hero') >= 0 ? o.findIndex(id => CARDS.find(x => x.id === id)!.kind !== 'hero') : 0); }
  }
  ok(worst >= T.RP_MAX && !short, `every pair's pool (#494: none empty) holds ${T.RP_MAX} or more with the loot cards (the smallest ${worst}): ${T.RP_MAX} picks, none dead, even after the night's loud cap; every offer three cards while three are left (${twoCard} last offers of two)`);
}
// ---- RP14: the playtest log's pick log: per offer, its number, the cards, the pick (or skip, reroll, still open), how the run ended; the night is the line's n
{
  for (const [end, res] of [[bankRun, 'banked'], [loseRun, 'wiped']] as const) {
    night(3); travelToDungeon(); N().location = 'dungeon'; N().phase = 'walk'; N().monitor = 'rpg'; N().rpLoud = T.RP_LOUD_CAP;
    startRun(1); N().location = 'dungeon'; N().phase = 'walk'; const r = rp(); r.waiting = r.earned = 4; r.dice = 99;
    openPicks(); const o1 = r.offer!.join(','); const c1 = r.offer![1]; takeCard(1);
    if (!r.open) openPicks(); const o2 = r.offer!.join(','); rerollPick(); const o3 = r.offer!.join(','); skipPick();
    if (!r.open) openPicks(); const o4 = r.offer!.join(',');
    const l0 = LOG.length; end();
    const L = LOG.slice(l0).filter(l => l.e === 'rp_offer_end') as any[];
    const want = [[1, o1, 'pick', c1], [2, o2, 'reroll', ''], [3, o3, 'skip', ''], [4, o4, 'open', '']];
    ok(L.length === 4 && L.every((l, i) => l.offer === want[i][0] && l.cards === want[i][1] && l.out === want[i][2] && l.card === want[i][3] && l.run === res && l.n === S.g.day),
      `RP14: a ${res} run logs its 4 offers (take, reroll, skip, still open), each with its cards, its number, the night and how the run ended`);
  }
  ok(!LOG.some(l => l.e === 'rp_offer' && 'n' in l && l.n !== undefined && (l as any).offer === undefined), '#443: rp_offer carries its number as offer, the night stays n');
}
console.log(fail ? `\n${fail} FAILED` : '\nPASS');
process.exit(fail ? 1 : 0);
