import { T } from '../config/tuning';
import { herDressing } from './apartment';
import { S, N, type Enemy, type RunPicks } from '../core/state';
import { CARDS, CARD_BY_ID, RELICS, RELIC_BOSS_NAME, type CardDef, type RelicBoss } from '../data/cards';
import { HERO_NAME } from '../data/heroes';
import { on } from './week';
import { plog } from './plog';
import { tut, tutDid } from './tutorial';
import { startVisit } from './visits';
import { turnHolds } from './turn';
import { sfx } from '../ui/audio';
import { maxHp } from './stats';
import { skillOwned } from './tree';
import { BAND } from './pacing';
import { noVisits } from './bedNight';

// Run picks (docs/design/run-picks.md; Paweł 2026-12-11): kills fill the run bar; each fill is a pick of one card of three, kept until
// the run ends (banked or wiped). Picks never pop up: the gold PICK plate waits for R or a click. While the cards are up the RPG holds
// (core/loop.ts, systems/meters.ts) and real life runs on. Tuesday on (`picks` in the week's schedule). The offers have their own
// dice, so a player (or a bot) who never opens the cards leaves the game's own Math.random where it was.

const R = (): RunPicks | null => S.g.night?.run?.rp ?? null;
/** The bar's on: Tuesday on, in a run. */
export const picksOn = () => !!R() && on('picks');
/** The cards are up: the RPG holds. */
export const picksHold = () => !!S.g.night?.run?.rp?.open || !!S.g.night?.relicUp;   // the cards, or a boss's relic choice (RP4)
/** Kills this run (Tally counts from its taking). */
export const rpKills = () => S.g.night?.run?.rp?.kills ?? 0;
/** A card this run. */
export const cardOn = (id: string) => !!S.g.night?.run?.rp?.taken.includes(id);
/** Kill points the next fill needs (the bar's nth fill: RP_BASE x RP_GROW^(n-1)). */
export const rpNeed = (earned: number) => T.RP_BASE * T.RP_GROW ** earned;

/** A new run's picks (systems/run.ts startRun): a checkpoint start begins with picks waiting. */
export function newRunPicks(floor: number): RunPicks {
  // RP5 (my call): a checkpoint's picks come with the night's first run from it only; given to every run, banking and starting again
  // farmed them (the sims: 6 to 7 short runs a night from floor 6, about 20 picks and 5 to 6 of her checks a night)
  const n = S.g.night, used = n ? (n.rpCkpt ??= []) : [];
  const w = on('picks') && !used.includes(floor) ? T.RP_CHECKPOINT_PICKS[floor] ?? 0 : 0;
  if (w) used.push(floor);
  return { fill: 0, earned: w, waiting: w, taken: [], rerolls: T.RP_REROLLS, offer: null, open: false, dice: ((S.g.day ?? 0) * 7919 + floor * 104729 + (S.g.mats | 0) * 31 + 1) >>> 0, kills: 0, skips: 0, offers: 0 };
}
/** The offers' own generator (mulberry32 on the run's state). */
function roll(r: RunPicks): number {
  let t = (r.dice = (r.dice + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** A kill's points (systems/battle.ts): normal, elite, the Abbot, a boss. A fill makes a pick wait, with its cue. */
export function rpKill(e: Enemy) {
  const r = R(); if (!r || !on('picks')) return;
  r.kills++;
  if (r.earned >= T.RP_MAX) return;
  r.fill += e.boss ? T.RP_BOSS : e.defId === 'troll' ? T.RP_MINI : e.elite ? T.RP_ELITE : T.RP_KILL;
  let got = 0;
  while (r.earned < T.RP_MAX && r.fill >= rpNeed(r.earned)) { r.fill -= rpNeed(r.earned); r.earned++; r.waiting++; got++; }
  if (r.earned >= T.RP_MAX) r.fill = 0;
  if (got) { sfx.pickReady(); plog('rp_ready', { waiting: r.waiting, earned: r.earned, floor: N().floor }); tut('picks'); }
}

/** RP6 (spec §5b, Paweł 2026-12-13): a card fits when its hero owns its skill right now: an auto attack card (slot 0) and skill 1
 *  always, skill 2 and the ultimate once bought in the tree. Loot and loud cards always fit. The tree is bought in town only, so what
 *  fits can't change inside a run. */
export const cardFits = (c: CardDef) => c.kind !== 'hero' || !c.hero || skillOwned(c.hero, c.slot ?? 1);
/** What an offer may hold now: every card not taken this run (a relic once won) that fits. Loud cards come in their own slot (LOUD_ON). */
export function cardPool(r: RunPicks): CardDef[] {
  const won = S.g.relics ?? [];
  return CARDS.filter(c => !r.taken.includes(c.id) && (!c.relic || won.includes(c.id)) && (LOUD_ON || c.kind !== 'loud') && cardFits(c));
}
/** The loud slot is on (RP3). */
const LOUD_ON = true;
/** RP9 (Paweł 2026-12-13): the loud slot holds a loud card until the night's RP_LOUD_CAP-th is taken; then a normal card until morning. */
export const loudOpen = () => LOUD_ON && (S.g.night?.rpLoud ?? 0) < T.RP_LOUD_CAP;
/** The run's pair (RP2): the heroes of the hero cards taken, in order; set once there are two. */
export function runPair(r: RunPicks): string[] {
  const out: string[] = [];
  for (const id of r.taken) { const h = CARD_BY_ID[id].hero; if (h && !out.includes(h)) out.push(h); }
  return out.slice(0, 2);
}
/** Three cards (RP2, spec §4): one hero card, one hero-or-loot card, one loud card. With the pair set, hero cards only for those two;
 *  until then the two hero slots are two different heroes. No card twice; a slot with nothing left takes any card left (no pick is
 *  ever dead). */
function makeOffer(r: RunPicks): string[] {
  const pool = cardPool(r), pair = runPair(r), set = pair.length >= 2, out: string[] = [];
  const draw = (f: (c: CardDef) => boolean) => {
    const xs = pool.filter(c => !out.includes(c.id) && f(c));
    const any = xs.length ? xs : pool.filter(c => !out.includes(c.id) && (LOUD_ON ? c.kind !== 'loud' : true) && (c.kind !== 'hero' || !set || pair.includes(c.hero!)));   // the slot's kind gone: any card left, the pair still holds
    if (any.length) out.push(any[Math.floor(roll(r) * any.length)].id);
  };
  const heroOk = (c: CardDef) => c.kind === 'hero' && (!set || pair.includes(c.hero!));
  draw(heroOk);
  const h0 = CARD_BY_ID[out[0]]?.hero;
  draw(c => (heroOk(c) && (set || c.hero !== h0)) || c.kind === 'loot');
  if (loudOpen()) draw(c => c.kind === 'loud'); else draw(c => (heroOk(c) && (set || !out.some(id => CARD_BY_ID[id].hero === c.hero))) || c.kind === 'loot');   // RP9: after the night's cap, a normal card
  r.offers++;
  plog('rp_offer', { cards: out.join(','), offer: r.offers });   // #443: was n, the log's own night field
  (r.olog ??= []).push({ k: r.offers, cards: out.join(','), out: 'open' });   // RP14: the run's offers, logged with how the run ended
  return out;
}

/** R or a click on the plate: the cards come up (the same three until one is taken or skipped). */
/** The PICK plate (or R) opens the cards now. */
export const picksReady = () => { const r = R(); return !!r && on('picks') && r.waiting > 0 && !r.open && canOpen(); };
export function openPicks(): boolean {
  const r = R(); if (!r || !picksReady()) return false;
  if (!r.offer) r.offer = makeOffer(r);
  r.open = true; sfx.uiTab(); tutDid('picks');
  return true;
}
/** Where the cards may be up: the battle area showing the run (not the floor map, a fall, a still, Excel, a minigame). */
function canOpen(): boolean {
  const n = N();
  return n.location === 'dungeon' && n.monitor === 'rpg' && !n.switching && !n.game && !n.fallen && !n.still && n.monitorOff <= 0
    && n.phase !== 'mapChoice' && n.phase !== 'descend' && n.phase !== 'fallen';
}
/** Every step: the cards close when the battle area goes (Alt+Tab, a minigame, a fall): the RPG never holds while you are away. */
export function updatePicks() {
  const r = R(), n = N(); if (r?.open && !canOpen()) r.open = false;
  // RP4: a boss's relic choice comes on the floor map once his still is done (Monday too: the relic waits in the pool for Tuesday)
  const mapUp = n.location === 'dungeon' && n.phase === 'mapChoice' && !n.still && !n.fallen && n.monitor === 'rpg' && !n.switching && !n.game && n.monitorOff <= 0;
  if (n.relicUp && !mapUp) n.relicUp = null;
  if (S.g.relicWait?.some(b => !relicCards(b).length)) S.g.relicWait = S.g.relicWait.filter(b => relicCards(b).length);   // RP6: nothing left that fits: no empty choice
  else if (!n.relicUp && mapUp && S.g.relicWait?.length && n.relicLater !== n.floor) { n.relicUp = S.g.relicWait[0]; sfx.pickReady(2); plog('rp_relic_offer', { boss: n.relicUp, cards: relicCards(n.relicUp).join(',') }); }
}
/** A boss down (systems/dungeon.ts): his relic choice waits, while he has relics not won. */
export function relicDue(boss: string) {
  const wait = (S.g.relicWait ??= []);
  if (!(boss in RELICS) || wait.includes(boss) || !relicCards(boss).length) return;
  wait.push(boss);
}
/** A boss's relics not won yet that fit (3, then 2, then the last). */
export const relicCards = (boss: string) => (RELICS[boss as RelicBoss] ?? []).filter(id => !(S.g.relics ?? []).includes(id) && cardFits(CARD_BY_ID[id]));   // RP6: only relics that fit (one for a skill not bought waits for a later kill)
/** One relic taken: in the pool for good. */
export function takeRelic(i: number): string | null {
  const n = N(), boss = n.relicUp; if (!boss) return null;
  const id = relicCards(boss)[i]; if (!id) return null;
  (S.g.relics ??= []).push(id); S.g.relicWait = (S.g.relicWait ?? []).filter(b => b !== boss); n.relicUp = null;
  plog('rp_relic', { boss, card: id }); sfx.uiSelect();
  return id;
}
/** RP3: a loud card's check comes once the cards are closed and she can: not while she is already on her way or at your door
 *  (then right after), not in the shower or the bath (as soon as she's out); asleep, it wakes her. A real visit (startVisit with
 *  its kind is never a fake-out); her footsteps are the usual warning. Never Noise. */
export function updateLoudChecks() {
  const n = N(), q = n.rpChecks;
  if (!q?.length || picksHold() || n.lap || turnHolds() || noVisits()) return;
  if (n.visit.stage !== 'idle') return;
  if (n.apt.activity === 'shower' || n.apt.activity === 'bath' || herDressing()) return;
  const kind = q.shift()!;
  const asleep = !!n.apt.asleep;
  startVisit(asleep, kind);
  plog('rp_check', { kind, woken: asleep });
}
/** Esc or the close box: the pick still waits. */
export function closePicks() { const r = R(), n = N(); if (r?.open) { r.open = false; sfx.uiClose(); } if (n.relicUp) { n.relicUp = null; n.relicLater = n.floor; sfx.uiClose(); } }   // a relic put off: it comes at the next map
/** After a pick, a skip: the next waiting pick's three cards come straight up, the cue a step higher; or the cards close. */
function next(r: RunPicks) {
  r.offer = null;
  if (r.waiting > 0) { r.offer = makeOffer(r); sfx.pickReady(r.earned - r.waiting); } else r.open = false;
}
/** One of the three is taken: it lasts until the run ends. */
export function takeCard(i: number): string | null {
  const r = R(); if (!r?.open || !r.offer?.[i]) return null;
  const id = r.offer[i];
  r.taken.push(id); r.waiting--;
  if (id === 'tally') r.kills = 0;
  const c = CARD_BY_ID[id];
  if (c.kind === 'loud') {   // RP3: he whoops at the screen; she heard it and comes to check (a real visit once the cards close; never Noise)
    N().rpLoud = (N().rpLoud ?? 0) + 1;   // RP9: the night's count
    (N().rpChecks ??= []).push(id === 'jackpot' ? 'chat' : 'peek');
    tut('rpLoud');
  }
  plog('rp_pick', { card: id, taken: r.taken.length, offer: r.offer.join(',') });   // #443: was n
  olast(r, 'pick', id);
  sfx.uiSelect();
  next(r);
  return id;
}
/** Skip: no card; the bar starts again a quarter full. */
export function skipPick() {
  const r = R(); if (!r?.open) return;
  r.waiting--; r.skips++;
  if (r.earned < T.RP_MAX) r.fill = Math.max(r.fill, rpNeed(r.earned) * T.RP_SKIP_FILL);
  plog('rp_skip', { offer: r.offer?.join(',') ?? '' }); olast(r, 'skip');
  sfx.uiClose();
  next(r);
}
/** Reroll: three new cards, once a run. */
export function rerollPick() {
  const r = R(); if (!r?.open || r.rerolls <= 0) return;
  r.rerolls--; plog('rp_reroll', { offer: r.offer?.join(',') ?? '' }); olast(r, 'reroll');
  r.offer = makeOffer(r); sfx.uiSelect();
}
/** RP14: how the run's newest offer went (pick, skip, reroll). */
function olast(r: RunPicks, out: 'pick' | 'skip' | 'reroll', card = '') { const o = r.olog?.[r.olog.length - 1]; if (o) { o.out = out; o.card = card; } }
/** The run ended with picks still waiting (systems/run.ts): the playtest log keeps the count. RP14: and one line per offer of the
 *  run (its number, the cards shown, the pick or skip or reroll, or still open), with how the run ended; the night is the line's n. */
export function picksRunEnd(res: 'banked' | 'wiped' = 'wiped', why = '') {
  const r = R(); if (!r || !on('picks')) return;
  for (const o of r.olog ?? []) plog('rp_offer_end', { offer: o.k, cards: o.cards, out: o.out, card: o.card ?? '', run: res, why });
  plog('rp_end', { taken: r.taken.join(','), earned: r.earned, waiting: r.waiting, skips: r.skips, rerolls: T.RP_REROLLS - r.rerolls });
}

/** The bar's view (render/rpgView.ts): level, fill, the cards taken, picks waiting. */
export function runBarView() {
  const r = R(); if (!r || !on('picks') || N().location !== 'dungeon') return null;
  const max = r.earned >= T.RP_MAX;
  return {
    level: r.taken.length + 1, fill: max ? 1 : r.waiting > 0 ? 1 : Math.min(1, r.fill / rpNeed(r.earned)), waiting: r.waiting, max,
    marks: r.taken.map(id => { const c = CARD_BY_ID[id]; return c.kind === 'loud' ? 'loud' : c.hero ?? 'loot'; }),
    tip: ['Run level ' + (r.taken.length + 1), ...(r.taken.length ? r.taken.map(id => `${CARD_BY_ID[id].name}: ${CARD_BY_ID[id].text}`) : ['No cards yet. Kills fill the bar.']), 'Cards last until this run ends.'],
  };
}
/** The open cards' view. */
export function cardsView() {
  const n = N();
  if (n.relicUp) return { cards: relicCards(n.relicUp).map(cardView), rerolls: 0, waiting: 0, relic: { title: RELIC_BOSS_NAME[n.relicUp as RelicBoss].toUpperCase() + "'S RELIC", sub: 'Take one. It joins your cards for good.' } };
  const r = R(); if (!r?.open || !r.offer) return null;
  return { cards: r.offer.map(cardView), rerolls: r.rerolls, waiting: r.waiting, relic: null as null | { title: string; sub: string } };
}
/** One card as the page draws it. */
export function cardView(id: string) {
  const c = CARD_BY_ID[id];
  return { id, name: c.name, text: c.text, kind: c.kind, hero: c.hero ?? null, who: c.hero ? HERO_NAME[c.hero] : '', relic: !!c.relic, cost: id === 'jackpot' ? 'She comes to chat.' : 'She comes to check.' };
}
/** The skills a card twists this run (the slot's moss dot). */
export function twisted(hero: string, slot: number): boolean {
  const r = R(); return !!r && r.taken.some(id => CARD_BY_ID[id].hero === hero && CARD_BY_ID[id].slot === slot);
}

// ---- effects that live here (the rest sit where their skill or rule is: systems/battle.ts, loot.ts, dungeon.ts)
