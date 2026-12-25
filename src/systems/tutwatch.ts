import { T } from '../config/tuning';
import { S, N, type Night } from '../core/state';
import { tut, tutDid, tutorialBlocked, tutPending, tutSetup, banked, tutTests, tutRan, setTutWatch, setTutResolve, tutCur, tutOn, tutNote, tutNow } from './tutorial';
import { rules, on } from './week';
import { canWear } from './gear';
import { bagFree } from './loot';
import { zoneMove, zoneOf, heroById } from './positions';
import { realLifeStatusOn } from './status';
import { CITY } from '../data/city';
import { nodeState } from './tree';
import { NODES } from '../data/trees';
import { q4YouCells } from './q4';
import { sendHerSoon } from './apartment';
import { moodZone } from './meters';
import { preBlocked } from './preemptive';
import { deviceBlocked, battOn } from './home';
import { cansInSight, bedPicUp } from './visits';
import { onLap } from './lapsit';
import { DEVICES } from '../data/home';
import { NEW_TONIGHT, TARGET_AFTER, MOOD_CAUSE, GOODWILL_CAUSE, FLOW_CAUSE } from '../data/tutorial';
import { HERO_NAME } from '../data/heroes';
import { ROOM_NAME, ROOM_DISTANCE } from '../data/apartment';
import { CONDITIONS, CONDITION_TEXT } from '../data/routes';
import { SHOP_ITEMS } from '../data/shop';
import { maxHp } from './stats';
import { abilityUnlocked } from './battle';
import { shoutShown } from './noise';
import type { HeroId } from '../core/state';
import type { Hero } from '../core/state';
import type { NodeId } from '../data/trees';

// The tutorial's triggers (#195, T2; #196, T3): what happened to this player, watched each frame (real time, from
// the tutorial's update), so the systems stay as they are and the sims never see it (tutorials are off there).
// Lessons are level-triggered (they wait in the queue while their moment lasts); Pointers fire on an edge (the moment
// it changes), so a dropped one waits for the next time its trigger happens (rule 3).

let night: Night | null = null;
let W = { shout: false, noise: 0, chatForce: false, snackForce: false, cansForce: false, cuddleForce: false, kind: '', first: true, withHer: false, visitEnd: -1e9, yawn: 0, goodwill: 0, batt: 100, asleep: false, raidOk: false, goodnight: false, monPhoto: false, photo: false, sawItem: false, dropId: '', dropAt: 0, bedAsk: false, phase: '', loc: '', clock: 0, hearts: 5, flowStep: 0, heardAt: 0, activity: '', bagFull: false, floor: 1, zoneSeq: zoneMove.seq, wallet: 0, visit: 'idle', battleAt: -1, dungeonSec: 0, guided: false, guideAt: -1e9, guideWait: 0, hold: false, souls: 0, clearAt: -1e9, rt: 0, thrown: false, rlStatus: false };
const hearts = (n: Night) => Math.ceil((100 - n.mood) / 20);

/** The cheapest Shop item on tonight's shelves (the Shop opens Monday: For you and For her). */
const cheapest = () => Math.min(T.SHOP_PRICE.flowers, T.SHOP_PRICE.fluffy, T.SHOP_PRICE.keys);
/** O6 (§7): Tuesday's `keys`: a hero who isn't Dutch with a skill to press (his first slot), the key it rings. */
export const keysHero = (): Hero | undefined => S.g.heroes.find(h => h.id !== 'knight' && !h.downed && abilityUnlocked(h, 1) && h.cd[1] <= 0);
/** A plot you can build now: its id. */
const plotNow = () => CITY.find(c => { const lv = S.g.furniture[c.id] ?? 0; return lv < 3 && S.g.gold >= c.gold[lv] && S.g.mats >= c.mats[lv]; })?.id ?? '';
/** A tree node you can buy now. */
const nodeNow = () => S.g.heroes.some(h => (Object.keys(NODES) as NodeId[]).some(id => nodeState(h.id as HeroId, id) === 'buy'));
/** Something a hero can wear, in the bag: an upgrade first. */
function wearable(): string {
  const items = S.g.bag.filter(e => e.kind === 'item' && e.item.identified && S.g.heroes.some(h => canWear(h, e.item)));
  const sel = S.g.heroes[N().heroTab];   // right-click wears it on the hero picked in the panel: his own first
  return (items.find(e => e.kind === 'item' && !!sel && canWear(sel, e.item)) ?? items[0])?.id ?? '';
}

tutTests({
  keys: { valid: () => N().phase === 'battle' && !!keysHero() },   // O6 (§7): done by a non-Dutch cast (battle.ts)
  heard: { valid: () => true },
  forge: { done: () => N().svc === 'forge', valid: () => N().location === 'town' },
  tree: { done: () => N().townTab === 'tree', valid: () => N().location === 'town' },
  appraiser: { done: () => N().svc === 'appraiser', valid: () => N().location === 'town' },
  auction: { done: () => N().svc === 'auction', valid: () => N().location === 'town' },
  fuel: { valid: () => S.g.monsters > 0 && N().monitor === 'rpg' },   // done by [G] (main.ts drinkOrInspect)
  cuddle: { done: () => N().visit.result !== 'ask' || N().game?.kind === 'cuddle', valid: () => N().visit.kind === 'cuddle' && N().visit.stage === 'in' },
  portal: { done: () => N().location === 'dungeon' || N().gate != null },   // done at the click: the cathedral's doors then open at full speed (#210)
  skills: { valid: () => N().phase === 'battle' },
  loot: { done: c => S.g.bag.some(e => e.id === c.arg) || N().lootFlights.some(f => f.entry.id === c.arg), valid: c => N().floorLoot.some(l => l.entry.id === c.arg) || N().lootFlights.some(f => f.entry.id === c.arg) },
  hold: { done: c => !N().floorLoot.some(l => l.entry.id === c.arg) && (S.g.bag.some(e => e.id === c.arg) || N().lootFlights.some(f => f.entry.id === c.arg)), valid: c => (bagFree() > 0 && N().floorLoot.some(l => l.entry.id === c.arg && !!l.hold)) || N().lootFlights.some(f => f.entry.id === c.arg) },
  path: { done: () => N().phase !== 'mapChoice' },
  home: { done: () => !!N().tp || N().location === 'town', valid: () => N().phase === 'mapChoice' },   // O5: done at the click, the portal's scene starts
  merchant: { done: () => N().svc === 'merchant', valid: () => N().location === 'town' },
  phone: { done: () => N().preMenu === 'phone' || N().game?.kind === 'phone', valid: () => !N().game && N().preMenu !== 'phone' },   // picked up: the idle phone comes up into his hand (preMenu), a call or text opens a game
  cover: { mark: () => q4YouCells(), done: c => { const k = q4YouCells(); return k >= c.mark + 3 || k < c.mark; }, valid: () => N().monitor === 'excel' && !N().switching },   // #363: he left Excel (or is leaving): it goes unbanked and comes back on her visit
  // T5 (#284): done when the switch back STARTS, like `steps` and `chatTab` (not when it ends): the blackout runs in game time, and under the
  // Lesson's crawl it lasted four times as long (about 8 s with the callout still up and every input swallowed): the other cause of "only Tab works"
  clear: { done: () => (N().monitor === 'rpg' && !N().switching) || N().switching?.to === 'rpg', valid: () => true },
  back: { done: () => (N().monitor === 'rpg' && !N().switching) || N().switching?.to === 'rpg', valid: () => true },   // #272: the turn's way back, the same test as `clear`   // #272: the turn's way back, the same test as `clear`
  snack: { done: () => N().visit.result !== 'offer', valid: () => N().visit.stage === 'in' && N().visit.kind === 'snack' },
  // later nights (#196)
  chat: { done: () => (N().visit.chat?.asked ?? 0) > 0 && N().visit.result === 'chat', valid: () => N().visit.kind === 'chat' && N().visit.stage !== 'idle' && N().visit.result !== 'caught' },
  // T5 (3.3): the steps before her answers, each only while she's on her way (she checks the screen and the headset at the door)
  chatTab: { done: () => N().monitor === 'excel' || N().switching?.to === 'excel', valid: () => N().visit.kind === 'chat' && ['hall', 'handle'].includes(N().visit.stage) },
  chatHs: { done: () => !N().headset, valid: () => N().visit.kind === 'chat' && ['hall', 'handle'].includes(N().visit.stage) },
  skulls: { done: () => N().phase !== 'mapChoice' },
  text: { done: () => N().pre?.id === 'text' },
  raid: { done: () => N().pre?.id === 'raid' },
  dog: { done: () => N().dog.pet > 0.001, valid: () => N().dog.stage === 'up' },
  cans: { done: () => N().cansHidden, valid: () => ['hall', 'handle'].includes(N().visit.stage) && cansInSight() },
  call: { done: () => { const g = N().game; return !(g?.kind === 'phone' && g.app === 'friends') || (g.beat ?? 0) > 0; } },
  tease: { done: () => !!N().visit.result || bedPicUp(), valid: () => N().visit.kind === 'tease' && N().visit.stage === 'in' },
  // O2: were Pointers, done steps now
  zone: { mark: () => zoneMove.seq, done: c => zoneMove.seq > c.mark },
  shop: { done: () => (N().preMenu === 'phone' && N().phApp === 'shop') || (N().game?.kind === 'phone' && (N().game as { app?: string }).app === 'shop') },   // O6: the idle phone up on its Shop app (the ring covers the phone in hand, so the tap on the icon is on target)
  comebed: { done: () => !!N().visit.result || bedPicUp(),   // her big picture (#603) carries the answer itself
    valid: () => { const v = N().visit; return v.kind === 'tease' && !!v.bed && v.stage === 'in' && !v.result; } },
  lap: { done: () => (N().visit.chat?.asked ?? 0) > 0, valid: () => onLap() },
  towel: { done: () => N().pre?.id === 'towel' || !!N().towel, valid: () => N().herAsk?.kind === 'towel' || N().pre?.id === 'towel' },
});
/** T5 (3.2): a card on the floor map has skulls (a condition). */
const skullsOnMap = () => (N().paths ?? []).some(c => !!c.cond);
/** T5 (3.3): the hero most hurt, under 40% (bank's {hero}). */
const hurtHero = () => S.g.heroes.filter(h => h.hp < maxHp(h) * 0.4).sort((a, b) => a.hp / maxHp(a) - b.hp / maxHp(b))[0];
/** The hero an item goes on: the one picked in the panel if he can wear it, else the first who can. */
function wearer(itemId: string) {
  const e = S.g.bag.find(x => x.id === itemId);
  if (!e || e.kind !== 'item') return undefined;
  const sel = S.g.heroes[N().heroTab];
  return sel && canWear(sel, e.item) ? sel : S.g.heroes.find(h => canWear(h, e.item));
}
const CAUSE_SEC = 15;   // a cause older than this is not what just moved her (her mood also drifts up over the night)
// T5 (section 2): the variants' tests and the slots' values, from the live state when a callout shows
setTutResolve({
  when: (name, id, arg) => {
    if (name === 'skulls') return skullsOnMap();
    if (name === 'near' || name === 'far') { const h = N().apt.heard; return !!h && (ROOM_DISTANCE[h] === 'next') === (name === 'near'); }   // watching her §6: the room's reach
    if (name === 'yoga') return N().apt.activity === 'yoga';   // lean1's thought (#551)
    if (name === 'towelScene') return !!N().herAsk?.scene;   // no seconds: it lasts as long as he plays (#630)
    if (name === 'monPhoto') return arg === 'photo';   // the phone step on Monday's photo (weekday-selfies §6)
    if (name === 'selWears') { const e = S.g.bag.find(x => x.id === arg), sel = S.g.heroes[N().heroTab]; return !!sel && !!e && e.kind === 'item' && canWear(sel, e.item); }
    return false;
  },
  slot: (slot, id, arg) => {
    const n = N();
    if (slot === 'hero') {
      if (id === 'bank') { const h = hurtHero(); return h ? HERO_NAME[h.id as HeroId] : ''; }
      if (id === 'gear') { const h = wearer(arg); return h ? HERO_NAME[h.id as HeroId] : ''; }
      if (id === 'zone') { const h = heroById(arg as HeroId); return h ? HERO_NAME[h.id as HeroId] : ''; }
    }
    if (slot === 'zone' && id === 'zone') { const h = heroById(arg as HeroId); return h ? zoneOf(h) : ''; }   // #318: 'front' or 'back'
    if (slot === 'room' && id === 'listen' && n.apt.heard) return ROOM_NAME[n.apt.heard].toLowerCase();
    if (slot === 'condition' && id === 'skulls') {
      const c = [...(n.paths ?? [])].filter(x => x.cond).sort((a, b) => CONDITIONS[b.cond!].danger - CONDITIONS[a.cond!].danger)[0];
      return c?.cond ? CONDITION_TEXT[c.cond].name : '';
    }
    if (slot === 'item' && id === 'shop') {
      const it = SHOP_ITEMS.filter(i => ['flowers', 'fluffy', 'keys'].includes(i.id) && T.SHOP_PRICE[i.id as 'flowers'] <= S.g.cash).sort((a, b) => T.SHOP_PRICE[a.id as 'flowers'] - T.SHOP_PRICE[b.id as 'flowers'])[0];
      return it ? 'the ' + it.name.toLowerCase() : '';
    }
    if (slot === 'cause') {
      if (id === 'mood') return n.moodWhy && n.threat - (n.moodWhyAt ?? -1e9) <= CAUSE_SEC ? MOOD_CAUSE[n.moodWhy] ?? '' : '';
      if (id === 'goodwill') return n.gwWhy && n.threat - (n.gwWhyAt ?? -1e9) <= CAUSE_SEC ? GOODWILL_CAUSE[n.gwWhy] ?? '' : '';
      if (id === 'flow') return n.zone >= 1 ? FLOW_CAUSE.zone : n.phase === 'battle' && n.enemies.some(e => e.enraged && e.hp > 0) ? FLOW_CAUSE.boss : FLOW_CAUSE.watch;
    }
    return '';
  },
});

let zoneDue = '';
/** O6 (§7): her next visit is scripted where the night's step needs it (safe: a catch on it is let go). Tutorials off do not stop it (§3). */
function scriptNext(n: Night) {
  const a = n.apt, r = rules();
  if (r.week !== 1 || a.forceKind) return;
  const day = r.day % 7, set = (k: 'chat' | 'snack' | 'cuddle') => { a.forceKind = k; n.firstSafe = k; };
  if (n.visit.result === 'caught') return;
  if (day === 2 && n.visit.kind === 'chat' && on('snack') && tutSetup('snack')) set('snack');   // Wednesday: her first visit is a chat visit (the schedule's), her second a snack run
  else if (day === 3 && on('headset') && tutSetup('chatHs') && n.headset && !W.chatForce) { W.chatForce = true; set('chat'); }   // Thursday: with the headset on, a chat visit (`chatHs`)
  else if (day === 2 && on('fuel') && n.visit.kind !== 'chat' && tutSetup('cans') && cansInSight() && !W.cansForce) { W.cansForce = true; set('snack'); }   // Wednesday (F5: Fuel is Tuesday's, snack runs Wednesday's): after he has drunk, a snack run with the cans on the desk (`cans`)
  else if (day === 5 && on('cuddle') && tutSetup('cuddle') && n.visit.kind === 'tease' && moodZone(n.mood) === 'green' && !W.cuddleForce) { W.cuddleForce = true; set('cuddle'); }   // Saturday: after her first tease, a cuddle (`cuddle`)
}
/** Each frame (real seconds): the triggers. */
export function tutWatch(dt: number) {
  const n = N(), g = S.g, r = rules();
  if (night !== n) {   // a new night: fresh edges
    night = n;
    W = { shout: false, noise: n.noise, chatForce: false, snackForce: false, cansForce: false, cuddleForce: false, kind: '', thrown: false, first: true, withHer: false, visitEnd: -1e9, yawn: n.yawn, goodwill: g.goodwill, batt: n.home?.batt ?? 100, asleep: n.apt.asleep, raidOk: false, goodnight: false, monPhoto: !!n.monPhoto, photo: false, sawItem: false, dropId: '', dropAt: 0, bedAsk: false, phase: n.phase, loc: n.location, clock: n.clock, hearts: hearts(n), flowStep: Math.floor(n.flow / T.FLOW_GLOW_STEP), heardAt: n.apt.heardAt, activity: n.apt.activity, bagFull: bagFree() <= 0, floor: n.floor, zoneSeq: zoneMove.seq, wallet: g.cash, visit: n.visit.stage, battleAt: -1, dungeonSec: 0, guided: false, guideAt: -1e9, guideWait: 0, hold: false, souls: g.mats, clearAt: -1e9, rt: 0, rlStatus: false };
  }
  if (g.voice || g.howto) return;   // the night hasn't started: Let's go first
  W.rt += dt;
  const started = W.first; W.first = false;   // the night's first frame after Let's go

  // ---- 20:00: his stopping thought (T7; Monday: tonight; later nights: what is new, tonight's goal)
  if (started && r.week === 1 && r.day % 7 === 0) tut('tonight');   // Monday (#272): the portal Lesson follows once the boys have spoken; `lie`, `cover`, `back` come with the turn
  if (started && r.week === 1 && NEW_TONIGHT[r.day % 7]) tut(NEW_TONIGHT[r.day % 7]);   // New tonight (#196): his 20:00 thought (T7), tonight's goal on its last page
  if (started && r.week === 1 && TARGET_AFTER[r.day % 7]) tut(TARGET_AFTER[r.day % 7]);   // T7: tonight's goal follows a three-page thought (Tuesday, Thursday)
  if (n.location === 'town' && n.turn && !banked('portal') && W.rt >= T.PORTAL_AFTER_SEC && n.gate == null) tut('portal');   // #272: the first Monday, PORTAL_AFTER_SEC after Let's go (the boys' last bubble, "we're at the cathedral", came with the launch)
  if (n.turn?.stage === 'excel' && n.monitor === 'excel' && !n.switching) {   // the turn (#272): the lie opened Excel: the job, then the way back
    if (banked('lie')) tut('cover');   // after `lie` (A1, 0.247.0: with the clear window both come due together; the order was the 20 s spacing's luck)
    if (banked('cover') || n.turn.t >= 25) tut('back');
  }
  if (n.turn?.stage === 'done' && n.turn.seenExcel && n.monitor === 'rpg' && !banked('back')) tutDid('back');   // #363: he went back to the game by himself: he knows; `clear` names Tab

  // ---- the party
  if (n.location === 'dungeon') W.dungeonSec += dt;
  if (n.phase === 'battle' && W.phase !== 'battle') W.battleAt = W.rt;
  if (n.phase === 'battle' && W.battleAt >= 0 && W.rt - W.battleAt >= 0.5) tut('skills');   // O5 (§6): the first fight, the moment the first enemy is in reach
  if (on('partyKeys') && n.phase === 'battle' && W.battleAt >= 0 && W.rt - W.battleAt >= 1 && (banked('skills') || tutRan('skills')) && keysHero()) tut('keys');   // O6 (§7): Tuesday's first fight, any hero but Dutch
  // O6 (§7): the town's steps, one at a time, each at the first arrival with its condition (the Merchant is Monday's)
  if (n.location === 'town' && n.gate == null && !n.tp && W.dungeonSec > 0 && g.screen === 'night') {
    const items = g.bag.filter(e => e.kind === 'item') as { kind: 'item'; item: { identified: boolean } }[];
    if (on('forge') && !banked('forge') && items.some(e => e.item.identified)) tut('forge');
    else if (on('tree') && !banked('tree') && nodeNow()) tut('tree');
    else if (on('appraiser') && !banked('appraiser') && items.some(e => !e.item.identified)) tut('appraiser');
    else if (on('auction') && !banked('auction') && items.some(e => e.item.identified)) tut('auction');
  }
  // O6 (§7): Tuesday's Noise: his first shout, or the bar's first time past its mark
  const sh = !!shoutShown();
  if ((sh && !W.shout) || (n.noise >= T.NOISE_SOON && W.noise < T.NOISE_SOON)) tut('heard');
  W.shout = sh; W.noise = n.noise;
  // O6 (§7): the headset at the start of Thursday's first run (and then, with it on, her first visit is a chat visit: chatHs)
  if (on('headset') && n.location === 'dungeon' && W.dungeonSec >= 2 && n.visit.stage === 'idle' && !n.headset) tut('headset');
  const drop = n.floorLoot.find(l => l.entry.kind === 'item');
  if (drop) {   // P1 (#525): `loot` opens FIRST_DROP_BEAT_SEC after the drop lands (and, in the engine, not within STEP_GAP_SEC of the last step): the kill and the pillar are seen first
    if (W.dropId !== drop.entry.id) { W.dropId = drop.entry.id; W.dropAt = W.rt; tutNote('loot', tutNow(), undefined, true); }
    W.sawItem = true;
    if (W.rt - W.dropAt >= T.FIRST_DROP_BEAT_SEC) tut('loot', drop.entry.id); else tutNote('loot', tutNow(), 'beat');
  }
  const held = n.floorLoot.find(l => l.hold);
  if (held && !W.hold) tut('hold', held.entry.id);
  W.hold = !!held;
  if (n.phase === 'mapChoice') tut('path');
  // T5 (3.2): the first map with skulls, once path has shown (if path named them, skulls is banked with it)
  if (n.phase === 'mapChoice' && W.phase !== 'mapChoice' && (banked('path') || tutRan('path')) && skullsOnMap()) tut('skulls');
  // T5 (3.3): the town portal is only on the floor map (#258): the pointer comes with the map, when a hero came out of the
  // fights under 40% and this run's loot is in the bag (floor 2 cleared alone is no longer a reason: nothing was at risk)
  if (n.phase === 'mapChoice' && W.phase !== 'mapChoice' && (banked('path') || tutRan('path')) && W.sawItem) tut('home');   // O5 (§6): the first map after a floor that dropped loot
  const merch = n.location === 'town' && n.gate == null && !n.tp && W.dungeonSec > 0 && g.bag.some(e => e.kind === 'item');
  if (merch) tut('merchant');   // O5 (§6): town, a sellable item in the bag
  // Monday's photo (weekday-selfies §6): it waits for the `merchant` moment to pass: the step done, or its moment met with the step banked or off
  if (!n.monMerchant && ((merch && (!tutOn() || banked('merchant'))) || (tutRan('merchant') && tutCur()?.id !== 'merchant'))) n.monMerchant = true;
  const fs = Math.floor(n.flow / T.FLOW_GLOW_STEP);
  if (fs > W.flowStep && n.flow > T.FLOW_MIN + 0.01) tut('flow');
  if (n.visit.result === 'quip' && n.visit.quip && !n.visit.quip.react && !n.headset) tut('quip');   // her first aside's pills (0.228.0)
  if (zoneMove.seq !== W.zoneSeq) { W.zoneSeq = zoneMove.seq; const h = zoneMove.id ? heroById(zoneMove.id) : undefined; if (h && n.location === 'dungeon') zoneDue = h.id; }
  if (zoneDue && !g.heroes.some(h => (h.moving ?? 0) > 0)) { tut('zone', zoneDue); zoneDue = ''; }   // O2: once the swapped heroes stand still (a swap is refused while they walk, and the step pauses the game)   // #318: the first time a hero changes zone, at his mark
  // #430: the first time a real-life icon shows in the status row (the RPG on screen, in the dungeon): an edge, like every Pointer
  const rl = n.location === 'dungeon' && n.monitor === 'rpg' && realLifeStatusOn();
  if (rl && !W.rlStatus) tut('status');
  W.rlStatus = rl;
  const full = bagFree() <= 0;
  if (full && !W.bagFull) tut('bagfull');
  W.bagFull = full;

  // ---- her: the guided first visit (steps, cover, clear): scripted within 2 minutes, it can't catch him
  if (tutPending('steps') && on('her')) {
    const a = n.apt, tn = n.turn, idle = n.visit.stage === 'idle';
    if (idle && W.guided && W.visit !== 'idle') {   // #363: her visit ended and `steps` never showed (a wipe's scene owned the screen, a phone was up)
      if (n.monitor === 'excel') tutDid('steps');   // ...but he hid by himself: he knows
      else { W.guided = false; W.guideAt = n.threat; W.guideWait = 0; }   // she comes again, as safe as the first time
    }
    // the first Monday (#272): she comes TURN_FIRST_VISIT_SEC after the turn is done; otherwise once the party has been down a while
    const ready = (tn ? tn.stage === 'done' && n.threat - (tn.doneAt ?? n.threat) >= T.TURN_FIRST_VISIT_SEC : n.location === 'dungeon' && W.dungeonSec >= T.TUT_GUIDED_AFTER_SEC) && n.threat - W.guideAt >= T.TURN_FIRST_VISIT_SEC;
    if (idle && !W.guided) {
      if (!ready && (tn || W.guideAt > -1e8 || W.rt < T.TUT_GUIDED_MAX_SEC)) a.lastVisitEnd = n.threat;   // she waits: the party is just getting going
      else { W.guided = true; a.forceKind = 'peek'; n.firstSafe = 'peek'; sendHerSoon(); }
    } else if (idle && !a.asleep && n.firstSafe === 'peek' && W.guideWait < T.TUT_GUIDED_HOLD_SEC) {   // #363: she sets out only when the lesson can show: no scene, no step, the game in front of him
      const free = !tutorialBlocked() && !tutCur() && n.monitor === 'rpg' && !n.switching && !n.game && !n.lean;
      a.forceDoor = free; if (!free) { W.guideWait += dt; a.t = Math.max(a.t, 0.5); }
    }
  }
  const inVisit = ['hall', 'handle', 'in'].includes(n.visit.stage);
  if (inVisit && n.monitor === 'excel' && !n.switching && (!n.turn || n.turn.stage === 'done')) tut('cover');   // #363: the first Monday too, if he left Excel before the turn's own `cover`
  if (n.visit.stage === 'idle' && W.visit === 'in' && n.monitor === 'excel' && (banked('cover') || tutRan('cover') || banked('steps'))) { tut('clear'); W.clearAt = W.rt; }
  if (n.apt.heardAt !== W.heardAt && banked('clear') && W.rt - W.clearAt >= 2) tut('listen');   // O5 (§6): her next sound once the screen is back
  if (n.visit.kind === 'snack' && n.visit.stage === 'in' && n.visit.result === 'offer') tut('snack');
  if (hearts(n) < W.hearts) tut('mood');
  if (n.runCard?.thrown && !W.thrown) tut('grace');   // T7: a wipe before the Gaoler's first kill (thrown out, nothing lost): his passing thought after the scene
  W.thrown = !!n.runCard?.thrown;
  if (g.cash >= cheapest() && g.cash > W.wallet && n.visit.stage === 'idle' && on('shop') && (banked('snack') || tutRan('snack') || !on('snack'))) tut('shop');   // Excel just paid, and it covers something

  // ---- her, later nights (#196): each at its first use; the Lessons wait while their moment lasts
  // talking to her (T5, 3.3): only the steps this player needs right now, back to back
  if (n.visit.kind === 'chat' && on('chat') && ['hall', 'handle'].includes(n.visit.stage)) {
    if (n.monitor !== 'excel' && n.switching?.to !== 'excel' && !banked('chatTab')) tut('chatTab');
    else if (n.headset) tut('chatHs');   // O6: Thursday's, once Wednesday's chatTab is banked (the tab is no longer the news; with the headset on she cannot talk)
  }
  if (n.visit.kind === 'chat' && n.visit.result === 'chat' && !!n.visit.chat && on('chat')) tut('chat');
  if (n.visit.kind === 'snack' && ['hall', 'handle'].includes(n.visit.stage) && cansInSight()) tut('cans');
  if (n.visit.kind === 'tease' && n.visit.stage === 'in' && !n.visit.result) { tut('tease'); if (n.visit.bed && !W.bedAsk) tut('comebed'); }
  W.bedAsk = n.visit.kind === 'tease' && !!n.visit.bed && n.visit.stage === 'in' && !n.visit.result;
  if (n.visit.kind === 'cuddle' && n.visit.stage === 'in' && n.visit.result === 'ask') tut('cuddle');   // O6 (§7)
  if (onLap()) tut('lap');
  if (n.herAsk?.kind === 'towel') tut('towel');
  if (n.dog.stage === 'up' && n.dog.pet <= 0.001 && T.DOG_WAIT_SEC - n.dog.t >= T.TUT_DOG_SEC && on('dog')) tut('dog');   // once he's up (his jump)
  if (g.goodwill > W.goodwill + 0.01 && W.rt > 0.5 && on('goodwill')) tut('goodwill');   // its first gain (a carried-over bank isn't one)
  const monday = r.week === 1 && r.day % 7 === 0;
  if (n.apt.asleep && !W.asleep && monday && on('goodnight')) tut('bed');   // O5 (§6 chapter 4): midnight, she has gone to bed (a story)
  if (n.monPhoto && !W.monPhoto && monday) tut('phone', 'photo');   // Monday's photo (weekday-selfies §6): the phone is taught on it, before 21:00
  if (!!n.goodnight && !W.goodnight && monday) tut('phone');   // her goodnight text: click the phone (banked if the photo taught it)
  if (!!n.photo?.first && !W.photo && ['goodnight', 'pillow', 'duvet'].includes(n.photo.key)) tut('selfie');   // her goodnight photo opened for the first time (#522: never a weekday photo's)
  if (n.apt.asleep && !W.asleep && on('bed')) tut('asleep');   // she went to bed: his stopping thought (the night's one more)
  // ---- the phone
  const withHer = ['hall', 'handle', 'in'].includes(n.visit.stage) || !!n.lap;   // at your door, or leaning into your face after it
  if (W.withHer && !withHer) { W.visitEnd = W.rt; scriptNext(n); }   // she has gone: the night's next scripted visit (O6, §7)
  W.withHer = withHer;
  const aftersnack = banked('snack') || tutRan('snack') || !on('snack');   // O6 (§7): the Shop and the text come at the first calm moment after her chat and her snack run
  if (W.rt - W.visitEnd < 3 && on('messages') && !preBlocked('text') && aftersnack) { tut('text'); W.visitEnd = -1e9; }   // her visit just ended: a text buys time now
  const raidOk = on('messages') && !preBlocked('raid');
  if (raidOk && !W.raidOk) tut('raid');
  W.raidOk = raidOk;
  const batt = battOn() ? n.home.batt : 100;
  if (batt < 100 && W.batt >= 100) tut('battery');   // its first spend
  if (n.game?.kind === 'phone' && n.game.app === 'friends' && n.game.stage === 'talk') tut('call');

  // ---- you
  if (n.clock >= T.EARLIEST_SLEEP && W.clock < T.EARLIEST_SLEEP && on('tired')) tut('sleep');   // Tuesday on (the Monday thought went, §6)
  if (n.yawn > 0 && W.yawn <= 0 && on('tired')) { tut('tired'); if (on('fuel') && g.monsters > 0) tut('fuel'); }   // the first yawn (the Fuel's fallback if it hasn't come yet)
  if (on('fuel') && g.monsters > 0 && n.location === 'dungeon' && n.phase === 'battle' && (banked('keys') || tutRan('keys')) && (!n.note || n.note.state === 'gone') && n.clock < T.TIRED_FROM) tut('fuel');   // her sticky note sits over the corner's pips: after it's read   // F5 (#487, spec §6): early Tuesday, after the party's keys and before Tiredness rises, so it's learned as the rush
  if (n.clock >= T.BEDTIME && W.clock < T.BEDTIME && on('tired') && !rules().end) tut('late');   // 01:00, bedtime: the night goes on
  if (n.clock >= T.WITCHING_FROM && W.clock < T.WITCHING_FROM && on('witching')) tut('witching');

  W.yawn = n.yawn; W.goodwill = g.goodwill; W.batt = batt; W.asleep = n.apt.asleep; W.phase = n.phase; W.loc = n.location; W.clock = n.clock; W.hearts = hearts(n); W.flowStep = fs; W.heardAt = n.apt.heardAt; W.goodnight = !!n.goodnight; W.monPhoto = !!n.monPhoto; W.photo = !!n.photo?.first; W.activity = n.apt.activity; W.floor = n.floor; W.wallet = g.cash; W.visit = n.visit.stage; W.souls = g.mats;
}
setTutWatch(tutWatch);
