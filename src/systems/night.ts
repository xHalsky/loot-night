import { plugScene } from './caughtShot';
import { settlePromises, noteNightEnd } from './promises';
import { noteStart } from './note';
import { easeNightEnded, easeNightStarted } from './ease';
import { ensureParty } from './positions';
import { chooseWear, giftFirstNote, wearing } from './wardrobe';
import { bankRun, loseRun, unbanked } from './run';
import { resetPacing } from './pacing';
import { plog, eco, plogNightStart, plogSecs, bagLog, townLog, ctx as logCtx } from './plog';
import { T } from '../config/tuning';
import { carryGoodwill, addGoodwill } from './goodwill';
import { S, N, type Night, type Results, type Item, type BagEntry } from '../core/state';
import { rand, randi } from '../core/rng';
import { maxHp } from './stats';
import { entryValue, removeEntry, leaveFloorLoot, genItem, itemEntry } from './loot';
import { leaveFloorGold } from './gold';
import { initVisits } from './visits';
import { newQ4Night, q4NightStart } from './q4';
import { newHomeNight } from './home';
import { startTired } from './tired';
import { planPhone } from './interrupts';
import { save, autosaveBaseline } from './save';
import { toastAs, fmtClock } from '../core/fx';
const toast = toastAs('GAME');   // feed tag (#49)
import { sfx, setHeadset, stopAmbience } from '../ui/audio';
import { cityOutlook } from './town';
import { rules, on, dayName, voiceNote, noteWeekStars } from './week';
import { tpFinish } from './townportal';
import { noiseNight } from './noise';
import { eclipseNow } from './eclipse';
import { rubNightEnd } from './massageweek';
import { bedEarned, bedSettle, bedDebt, bedTalk, bedLive } from './bedNight';
import { relicBank } from './reliquary';

export function newNight(): Night {
  return {
    turn: rules().week === 1 && rules().day % 7 === 0 ? { stage: 'allow', t: 0, max: T.TURN_ASK_SEC, excelOn: false, seenExcel: false, townT: 0, nudged: false } : undefined,   // the first week's Monday: the allowance (#272)
    clock: T.NIGHT_START, threat: 0, location: 'town', phase: 'walk', phaseT: 0,
    floor: 1, battleIdx: 0, floorMap: 'plain', checkpoint: Math.max(1, ...S.g.checkpoints), deepest: 0, deepTarget: Math.max(T.STAR_DEEP_MIN, S.g.record + T.STAR_DEEP_OFFSET),
    enemies: [], mood: T.MOOD_START, noise: 0, catches: 0, phoneScript: [], friendsLeft: 0, friendsFloor: 0, lastDemand: 0, flow: T.FLOW_MIN,
    monitor: 'rpg', action: 'none', dropQueue: [], floorLoot: [], lootFlights: [], floorGold: [], goldFlights: [], goldBump: 0, lootGone: [], lootSpace: null, bagNope: 0, bagNopeFly: null, linger: 0, fresh: [], reject: null, dropPopup: null, reserve: [], pack: null, door: null, run: null, runCard: null, paths: null, safest: 0, mapAway: 0, feature: null, cond: null,
    visit: { stage: 'idle', t: 0, nextAt: 0, fake: false, checked: false, result: '', kind: 'peek' },
    apt: { room: 'living', activity: 'tv', t: 0, moving: 0, soundT: 0, heard: null, heardWhat: '', heardAt: 0, showerUsed: false, lastVisitEnd: 0, forceDoor: false, asleep: false, wake: 0, textSent: false, cued: false, calm: 0, forceKind: null },
    headset: false, scare: 0, zone: 0, tired: 0, blink: { state: 'open', lid: 0, nextIn: 40 }, fuel: { rush: 0, crash: 0, cans: 0, billTired: 0, billCrash: 0 }, cans: 0, bin: [], log: [], peeking: false, peek: 0, peekSus: 0, phoneDown: 0, flipFx: 0, momCallback: 0, switching: null, dog: { stage: 'away', t: 0, next: rules().dog?.[0] ?? Infinity, ignores: 0, limit: 2, pet: 0, sweet: 0, flinch: 0 }, unplugged: null, lap: null, cansHidden: false,
    interrupts: [], game: null,
    q4: newQ4Night(), shopTonight: [],
    taunt: 0, ward: 0, lastStand: 0, smoke: 0, heist: 0, goodBoy: 0, excused: false, goodDog: 0, forgiven: false, witchingSaid: false, walkby: false,
    pre: null, preUses: {}, preMenu: null, herAsk: null, herThanks: null, lapMouse: 0, lapSay: null, wear: { top: null, feet: null }, photo: null, lean: null, leanHold: 0, leanSpotted: null, seal: false, home: newHomeNight(), looking: false, tease: { left: randi(...rules().teases), next: rand(...T.TEASE_FIRST_SEC), bedAt: rand(...T.BED_TEASE_AT), bedDone: false }, herReply: null,
    curio: null, curioPlan: [], curioFight: false, fallen: null, partyBuffs: [], sulk: 0, bankNotice: 0, bankItem: '', guilt: 0, monitorOff: 0, yawn: 0, nextYawn: T.YAWN_EVERY_SEC, grin: 0, say: [], goldStart: S.g.gold, 
    moodDrift: 0, selected: null, heroTab: 0, everCaught: false, unidentifiedFound: 0,
    goblin: null, fx: [], vfx: [], juice: [], beams: [], toasts: [], walkScroll: 0,
    market: Math.round(rand(...T.MARKET_RANGE) * 100) / 100, reveal: null,
  };
}

/** lateMin: a warm evening's answer (J3) starts the night's clock this many game minutes after 20:00. */
export function startNight(lateMin = 0) {
  resetPacing(); noiseNight();
  plogNightStart();
  easeNightStarted(S.g.day ?? 0);   // F2 (#281): a replayed night is logged with its easing step
  carryGoodwill();
  S.g.night = newNight();
  S.g.night.clock += lateMin;
  ensureParty();   // an old save gets the rogue and the marching order (#52, 1.6; #96)
  S.g.heroes.forEach(h => { h.moving = undefined; h.from = undefined; h.strike = undefined; });
  S.g.heroes.forEach(h => { h.downed = false; h.dfx = undefined; h.hp = maxHp(h); h.queued = null; h.cd = [0, 0, 0, 0]; h.ult = 0; h.atb = Math.random() * 50; });
  initVisits();
  chooseWear(); if (wearing('cathoodie')) S.g.night.tease.left += T.GIFT_CAT_TEASES;   // her gifts tonight (#91)
  giftFirstNote();
  if (S.g.bedEvening) S.g.night.bedQuiet = 'due';   // he came to bed in time last night (#626)
  noteStart();   // her sticky note on the bezel (J4)
  // last morning's rewards (#54, 3.1): Trust's Goodwill on top of what carried over; a chest that found the bag full
  if (S.g.carry) { addGoodwill(S.g.carry.goodwill, 'Trust: she never caught you last night'); S.g.night.dropQueue.push(...S.g.carry.drops); S.g.carry = undefined; }
  S.g.night.tired = startTired();
  if (on('fuel')) S.g.monsters = Math.max(S.g.monsters ?? 0, T.MONSTER_PER_NIGHT);   // the Goblin Fuel comes in on Thursday (#56)
  setHeadset(false); stopAmbience();
  planPhone();   // tonight's phone events (#54, 3.2)
  q4NightStart();   // Q4's sheet from the save, its times in the past (#183)
  S.g.screen = 'night';
  S.g.paused = false;
  plog('night', { gw: Math.round(S.g.goodwill), souls: S.g.mats, gold: S.g.gold, cash: S.g.cash, debt: S.g.sleepDebt, record: S.g.record, target: S.g.night.deepTarget });
  // before the night (#28, #56): the boys' chat on the phone, then How to hide on the first Monday and a night with a new tile
  S.g.voice = voiceNote();
  S.g.howto = !!S.g.voice;   // the boys' chat holds the night until Let's go (the cards are gone, #195)
  toast(`[Night] ${dayName()}, ${fmtClock(S.g.night.clock)}.`, '#8fb3ff');   // the night's name: the room's clock, not the realm's (#145)
  autosaveBaseline();   // #244: the town's autosave compares against this
}

/** Checks the three ways a night ends (docs/design/night.md). */
export function checkNightEnd() {
  const n = N();
  if (eclipseNow()) n.mood = Math.min(n.mood, T.MOOD_MAX - 1);   // the Eclipse (E2, #535): nobody pulls the plug during it; one short, never shown
  warnRun();
  if (n.mood >= T.MOOD_MAX) { if (plugScene()) return; endNight('unplugged'); }   // her picture and the blackout first (caughtView.ts); headless at once
  else if (rules().end && n.clock >= rules().end) endNight('sleep', true);   // Monday: bedtime ends the night, as a Sleep (#56)
  else if (n.clock >= T.DAWN) endNight('dawn');
}

/** A forced end (dawn, unplugged) loses the run, so the feed warns once of each while a run is going. */
function warnRun() {
  const n = N(), w = (n.runWarned ??= {});
  const end = rules().end;
  if (end && !w.bed && n.clock >= end - T.BEDTIME_WARN_MIN) { w.bed = true; toast(`[Night] Bedtime at ${String(Math.floor(end / 60) % 24).padStart(2, '0')}:00 tonight: the night ends then, your run banked.`, '#8fb3ff'); }
  if (!n.run) return;
  if (!w.dawn && n.clock >= T.DAWN - T.RUN_WARN_DAWN_MIN) { w.dawn = true; toast(`[Night] Dawn in ${T.RUN_WARN_DAWN_MIN} minutes. This run isn't banked.`, '#ff8a80'); }
  if (!w.plug && n.mood >= T.MOOD_RED) { w.plug = true; toast("[Her] She's close to pulling the plug. This run isn't banked.", '#ff8a80'); }
}

export function canSleep() { const n = N(); return n.clock >= T.EARLIEST_SLEEP && (n.location === 'town' || n.phase !== 'battle'); }

export function endNight(ending: Results['ending'], bedtime = false, coming = false) {
  if (!(ending === 'sleep' && !bedtime && !canSleep())) settlePromises(ending);   // a bed promise still open: Sleep keeps it (0.229.0)
  stopAmbience();
  tpFinish();   // the town portal mid-sequence (#309): banked, portal shut, never replayed
  const n = N();
  if (ending === 'sleep' && !bedtime && !canSleep()) { toast(n.clock < T.EARLIEST_SLEEP ? '[You] Too early to sleep. Play until at least 23:00.' : '[You] Finish the battle first.', '#a999bd'); return; }
  // A run still going: Sleep (your choice) banks it; a forced end (dawn, unplugged) loses it like a wipe, Souls
  // kept (#52, 1.4; decided 2026-11-24: going deeper always carries a risk). What lies on the floor goes with it.
  const bank = ending === 'sleep';
  logCtx.runWhy = ending;   // the log: why the run ended (the playtest log, #275)
  // What lies on the floor stays behind (#189: only a click or Light Fingers takes it); what was in the air lands.
  leaveFloorLoot('Left on the floor'); leaveFloorGold();   // #219: gold in the air lands (the run's), the piles stay
  n.dropQueue.push(...n.lootFlights.filter(f => f.slot >= 0).map(f => f.entry)); n.lootFlights = [];
  if (n.run && !bank) n.dropQueue = n.dropQueue.filter(e => !e.run);   // a forced end loses the run, its loot with it
  // Pending drops land in the bag where possible.
  n.dropQueue.forEach(e => { if (S.g.bag.length < S.g.bagSize) S.g.bag.push(e); });
  if (n.dropPopup && S.g.bag.length < S.g.bagSize) S.g.bag.push(n.dropPopup.entry);
  if (ending !== 'unplugged') relicBank(ending);   // the Reliquary, claimed or not, outlives the night (E3, #536): it opens on the morning
  const run = n.run ? { ...unbanked(), deepest: n.run.deepest } : null;
  if (n.run) { if (bank) bankRun(); else loseRun(); }
  logCtx.runWhy = '';   // #444: no run to end: the reason must not reach the next night's first run
  if (ending === 'unplugged') {   // on top of the run: the cheaper half of the bag (handoff 3.1, unchanged)
    const sorted = [...S.g.bag].sort((a, b) => entryValue(b) - entryValue(a));
    sorted.slice(Math.ceil(sorted.length / 2)).forEach(e => removeEntry(e.id));
  }
  const bed = bedEarned(ending, coming);   // #626
  const debtBefore = S.g.sleepDebt;
  const endClock = ending === 'dawn' ? T.DAWN : Math.floor(n.clock);
  if (ending === 'dawn' || n.fainted) S.g.sleepDebt = Math.min(T.SLEEP_DEBT_MAX, S.g.sleepDebt + T.SLEEP_DEBT_MAX);   // fainted at the desk (F2): as staying up to dawn
  else if (endClock > T.BEDTIME) S.g.sleepDebt = Math.min(T.SLEEP_DEBT_MAX, S.g.sleepDebt + bedDebt(Math.ceil((endClock - T.BEDTIME) / T.SLEEP_DEBT_STEP_MIN), bed));
  else S.g.sleepDebt = Math.max(0, S.g.sleepDebt - Math.floor((T.BEDTIME - endClock) / T.SLEEP_DEBT_STEP_MIN));

  // Three goals, each a star (#54, 3.1): Deep (any run reached tonight's floor), Unseen (never caught; a forgiven
  // catch or an excuse she bought doesn't count), Sweet (her Mood ends under red). Unplugged: none.
  const survived = ending !== 'unplugged';
  const depth = n.deepest, target = n.deepTarget;
  const goals = { deep: survived && depth >= target, unseen: survived && !n.everCaught, sweet: survived && (!!n.sweetLock || n.mood < T.MOOD_RED), target, ...(n.sweetLock ? { locked: true } : {}) };
  const stars = +goals.deep + +goals.unseen + +goals.sweet;

  const prevRecord = S.g.record;
  const near: string[] = [];
  if (run && (run.items || run.gold)) near.push(bank ? `Run banked on the way to bed: ${run.items} items, ${run.gold} gold.`
    : `${ending === 'dawn' ? 'Dawn' : 'The plug'} ended the run on floor ${run.deepest}: ${run.items} items and ${run.gold} gold lost.`);
  if (survived && !goals.deep) near.push(`Deep: ${target - depth} floor${target - depth > 1 ? 's' : ''} short of tonight's target (floor ${target}).`);
  if (depth > prevRecord && prevRecord > 0) near.push(`New depth record: floor ${depth}!`);
  if (survived && !goals.sweet) near.push(`Sweet: her Mood ended ${Math.ceil(n.mood - T.MOOD_RED + 1)} too low.`);
  if (survived && n.everCaught) near.push(`Unseen: caught ${n.catches}x tonight.`);
  const city = cityOutlook();   // counts what your bag sells and salvages for, like you would in the city
  if (city.next) {
    const what = `${city.next.name} ${city.next.upgrade ? 'upgrade' : ''}`.trim();
    if (city.now) near.push(`You can afford the ${what} in the city (${city.next.gold} gold, ${city.next.mats} Souls).`);
    else if (city.withBag) near.push(`Sell and salvage your bag in the city: it pays for the ${what}.`);
    else if (city.short) near.push(`${what}: ${city.short.gold ? city.short.gold + ' gold' : ''}${city.short.gold && city.short.mats ? ' and ' : ''}${city.short.mats ? city.short.mats + ' Souls' : ''} short, even selling your bag.`);
  }
  const unidentified = S.g.bag.filter(e => e.kind === 'item' && !e.item.identified).length;

  S.g.record = Math.max(S.g.record, depth);
  S.g.bestStars = Math.max(S.g.bestStars, stars);
  if (ending !== 'unplugged') rubNightEnd();   // her massage never came tonight (#624)
  bedSettle(bed, ending);
  noteNightEnd(ending);   // her memory (J3, evenings.md §5), before the day moves on
  S.g.nightsPlayed++;
  const day = S.g.day ?? 0;
  easeNightEnded(ending, day);   // F2 (#281): failures in a row on this night, for the quiet easing
  if (ending !== 'unplugged') noteWeekStars(day, stars);
  if (ending !== 'unplugged') S.g.day = day + 1;   // the week (#56): unplugged, you play the same night again
  if (ending !== 'unplugged' && day % 7 === 6 && !S.g.weekOne) S.g.weekOne = 'due';   // the first Sunday passed, whatever the stars or the floor (#312): the cliffhanger waits behind this morning; an unplugged Sunday does not count, its passed replay does
  S.g.results = { ...(bed ? { bed } : {}), ...(n.fainted ? { out: true as const } : {}), ...(run && (run.items || run.gold) ? { run: { items: run.items, gold: run.gold, banked: bank } } : {}), ending, bedtime: bedtime || undefined, coming: coming || undefined, day, endClock, stars, depth, prevRecord, debtBefore, debtAfter: S.g.sleepDebt, mood: Math.round(n.mood), caught: n.everCaught, catches: n.catches, cans: n.fuel?.cans || undefined, unidentified, nearMisses: near, goals, q4: Math.round(n.q4.tonight) };
  plog('bal', { n: day, souls: Math.round(S.g.mats), gold: Math.round(S.g.gold), cash: Math.round(S.g.cash), gw: Math.round(S.g.goodwill) });
  plog('night_end', { n: day, secs: Math.round(plogSecs()), ending, stars, depth, deep: goals.deep, unseen: goals.unseen, sweet: goals.sweet, mood: Math.round(n.mood), catches: n.catches, debt: S.g.sleepDebt, fullSec: Math.round(bagLog.sec), leftFull: bagLog.left, refused: bagLog.refused, townSec: Math.round(townLog.sec), townXl: Math.round(townLog.xl) });
  if (ending === 'unplugged') plog('unplug', { n: day, mood: Math.round(n.mood) });
  S.g.screen = 'results';
  if (ending !== 'unplugged' && (!bed || !bedLive())) sfx.level();   // the night's end's own sound: in bed with her first (#626), main.ts plays it after; unplugged has no night's end (#643)
  save();
}

export function toMorning() {
  const paid = S.g.pendingListings.reduce((s, l) => s + l.cash, 0);
  const listings = S.g.pendingListings.length;
  S.g.cash += paid;
  eco('cash', paid, 'auction house');
  S.g.pendingListings = [];
  // A reward per star (#54, 3.1). Loot only comes from the game, so only Deep pays in loot: a chest with one item
  // from the normal drop table at tonight's deepest floor. Unseen: Trust, Goodwill for the next night. Sweet:
  // Breakfast, sleep debt down.
  const goals = S.g.results?.goals, depth = S.g.results?.depth ?? 1;
  let chest: Item | null = null, chestWaits = false;
  const carry = { goodwill: 0, drops: [] as BagEntry[] };
  if (goals?.deep) {
    chest = genItem(Math.max(1, depth), 0, 0, { noLegend: S.g.results?.day === 0 });   // night 1's chest never holds a legendary (D3)
    if (S.g.bag.length < S.g.bagSize) S.g.bag.push(itemEntry(chest)); else { carry.drops.push(itemEntry(chest)); chestWaits = true; }   // a full bag: it waits as tonight's first drop
  }
  if (goals?.unseen) carry.goodwill = T.STAR_UNSEEN_GOODWILL;
  if (goals?.sweet) S.g.sleepDebt = Math.max(0, S.g.sleepDebt - T.STAR_SWEET_DEBT);
  if (carry.goodwill || carry.drops.length) S.g.carry = carry;
  S.g.morning = { paid, listings, chest, chestWaits, trust: !!goals?.unseen, breakfast: !!goals?.sweet, ...(S.g.results?.bed === 1 || S.g.results?.bed === 2 ? { talk: bedTalk(S.g.results.bed) } : {}) };
  S.g.screen = 'morning';
  save();
}

