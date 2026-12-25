// The battle area's view model (V2, #67): the game's state, read once a frame and handed to the renderer
// (src/render/page/live.js). Rules never live here; this file only reads S.g / N() and lays things out on the grid.
import { waitCue } from './waitCue';
import { townLocked } from '../systems/turn';
import { fuel, billMult, fuelFaintNext, rushOnBosses } from '../systems/fuel';
import { tpView, tpFade, tpCardReady } from '../systems/townportal';
import { fallenNow, beatsOf, fallenSkippable, thrownSay, thrownWaits } from '../systems/fallen';
import { readView } from '../systems/readwait';
import { equipFxOf } from './equipFx';
import { tutHint, tutCur } from '../systems/tutorial';
import { stillImage } from './stillArt';
import { STILLS } from '../data/stills';
import { townChat } from '../systems/townchat';
import { T } from '../config/tuning';
import { ASCENDANTS } from '../data/ascendant';
import { eclipseView, relicView, reliquaryView, townMoon } from './eclipseView';
import { eclipseNight } from '../systems/eclipse';
import { relicWaits } from '../systems/reliquary';
import { S, N, rarityIdx, type Enemy, type Hero, type HeroId, type Item, type BagEntry, type Stat, type ServiceSpot, type Slot, type FallenState, type ThrownBeats } from '../core/state';
import { ENEMY_BY_ID, bossFor } from '../data/enemies';
import { MAP_INFO, CLASS_ICON, isClassSlot } from '../data/items';
import { canWear } from '../systems/gear';
import { classLooks } from './classDim';
import { bagUpgradeFor, isUpgradeForSomeone } from '../systems/boys';
import { MAP_CARD, FEATURE_TEXT, CONDITION_TEXT } from '../data/routes';
import { ULT_SLOT, ABILITIES, HERO_NAME, HERO_CLASS, heroLabel } from '../data/heroes';
import { zoneLines, zoneOf } from '../systems/positions';
import { on } from '../systems/week';
export { zoneLines };
import { boughtCount, autocastBought, autocastOn, nodeState, nodeCost } from '../systems/tree';
import { NODES, TREES, BUYABLE, LIGHT_FINGERS, inTree, type NodeId } from '../data/trees';
import { heroPower, xpNeeded, heroStats, heroBaseStats, itemPower } from '../systems/stats';
import { CITY } from '../data/city';
import { serviceApplies, serviceSum } from '../systems/town';
import { specialText } from '../systems/affixes';
import { SPECIAL_BY_ID } from '../data/affixes';
import { LEGEND_BY_ID, SET_BY_ID } from '../data/legendaries';
import { STAT_LABEL } from '../data/items';
import { maxHp } from '../systems/stats';
import { abilitiesLocked, abilityUnlocked, skillsOff, slotSocket, bodies, moveOf, betweenFights, partySkill, wardTaken } from '../systems/battle';
import { bossFight } from '../data/bosses';
import { curioDef, curioBlocked, curioText } from '../systems/curios';
import { exitPose, enterPose } from '../systems/dungeon';
import { gateNow, gateFade } from '../systems/gate';
import { CURIO_BY_ID } from '../data/curios';
import { goblinPos } from '../ui/monitor';
import { goblinMult } from '../systems/goblin';
import { POS_X, ENEMY_SLOTS, FLOOR_Y, MID_SLOT } from '../core/arena';
import { bubbleNow } from '../ui/partyBubbles';
import { emote } from '../systems/party';
import { floorName, tilesetOf, placeOf, actOf } from '../data/floorNames';
import { unbanked } from '../systems/run';
import { foundHere, fleeShown, fleeWhy, fleeLoss, fleeRun, fleeDark } from '../systems/flee';
import { isLocked, entryName, lootHolding, landed } from '../systems/loot';
import { pileOf } from '../systems/gold';
import { BLESSINGS, type BlessingId } from '../data/blessings';
import { popView, runCardView } from './itemCard';
import { gamblePrice, gambleBlocked, gambleFor, gambleLevel, rerollCost } from '../systems/sinks';
import { tip } from '../ui/tipText';
import { statusList, BAG_FULL_LINES } from './statusView';
import { DOWN_LOOK } from '../systems/downfx';
import { runBarView, cardsView, twisted } from '../systems/picks';
import { downPose } from '../systems/downpose';
import { goldTip, soulsTip, recordTip, flowTip, portalTip, stakeTip, descendTip, floorPickTip, buildTip, buildSays, serviceTip, blessingTip, blessChoiceTip } from './tips';

/** The live battle area replaces the old one whenever the party is in the dungeon (the floor map too), and in town
 *  while the Skill Tree tab is open (the tree covers the town, #53). */
/** The floor's rooms as the corner's pips (#453, claude/loot-night-floor-rooms.md §1): cleared, here (the fight or the stop you are
 *  at), next (its type shown), later ("?"), then the door. A boss floor shows all three from the start. */
/** Goblin Fuel's rooms on the pips (the fuel rush F1, #483): the rush's rooms from the room he's in, then the crash's; what runs past
 *  the floor's door carries ("+N"). `preview`: the Drink button is pointed at (the next can's rush and bill). View only. */
let drinkPointed = () => false;
export const setDrinkPointed = (f: () => boolean) => { drinkPointed = f; };
function fuelRooms(): { rush: number; crash: number; preview: boolean } {
  const n = N(), f = fuel(), live = f.rush, crash = live > 0 ? f.billCrash : f.crash;   // in a rush, the crash shown after it is the bill so far
  if ((drinkPointed() || tutCur()?.id === 'fuel') && n.location === 'dungeon' && S.g.monsters > 0 && !fuelFaintNext()) {   // the next can (the 4th faints: nothing to show); F5: lit while the Fuel's step is up (it names them)
    return { rush: T.RUSH_ROOMS, crash: T.CRASH_ROOMS * billMult(f.cans) + (live > 0 ? f.billCrash : f.crash), preview: true };
  }
  return { rush: live, crash, preview: false };
}
function roomPips(): { t: string; s: 'done' | 'here' | 'next' | 'later'; f?: 'rush' | 'crash'; pv?: boolean }[] {
  const n = N(), rooms = n.rooms;
  if (!rooms) return [];
  const boss = n.floor % T.CHECKPOINT_EVERY === 0;
  let fi = -1;
  const here = rooms.findIndex(r => {
    if (r.t === 'pack' || r.t === 'elite' || r.t === 'boss') { fi++; return n.phase === 'battle' && !n.curioFight && fi === n.battleIdx; }
    return (r.t === 'curio' || r.t === 'chest') && r.gap === n.battleIdx && !r.done && (n.phase === 'curio' || !!n.curio || (!!n.curioAt && !n.curioAt.passed && n.curioAt.x < 334));
  });
  let nextSet = false;
  const out = rooms.map((r, i) => {
    if (i === here) return { t: r.t, s: 'here' as const };
    if (r.done) return { t: r.t, s: 'done' as const };
    if (!nextSet && (here < 0 || i > here)) { nextSet = true; return { t: r.t, s: 'next' as const }; }
    return { t: boss ? r.t : '?', s: 'later' as const };
  });
  const fu = fuelRooms(); let left = fu.rush, cr = fu.crash;   // the rush covers the room he's in and the next ones; the crash after it
  const marked = out.map(p => {
    if (p.s === 'done' || (!left && !cr) || (p.t === 'boss' && !rushOnBosses())) return p;   // a boss shrugs it off: his room spends nothing (F2)
    if (left > 0) { left--; return { ...p, f: 'rush' as const, pv: fu.preview || undefined }; }
    cr--; return { ...p, f: 'crash' as const, pv: fu.preview || undefined };
  });
  fuelCarry = left || cr ? { rush: left, crash: cr, preview: fu.preview } : null;
  return [...marked, { t: 'door', s: rooms.every(r => r.done) ? 'next' as const : 'later' as const }];
}
let fuelCarry: { rush: number; crash: number; preview: boolean } | null = null;
export function liveActive(): boolean {
  const n = S.g.night;
  return !!n && S.g.screen === 'night';   // the dungeon, the floor map, the town and the skill tree
}
/** The side panel is drawn by the renderer (V2 with #53): the party in the dungeon, the three tabs in town. */
export function panelActive(): boolean {
  const n = S.g.night;
  return !!n && S.g.screen === 'night';
}

// ---- the skill tree (#53; grid doc §6c)
const treeHero = (): HeroId => { const n = N(); const id = n.treeHero && S.g.heroes.some(h => h.id === n.treeHero) ? n.treeHero : S.g.heroes[0].id; return id; };
/** A skill's line in plain words, from its tooltip (placeholders filled, markup dropped). */
function skillText(hero: HeroId, slot: number): string {
  const A = ABILITIES[hero][slot];
  return (A.tip ?? A.desc).replace(/^Ultimate: /, '').replace(/\[(\w+)\](.*?)\[\/\]/g, '$2').replace('{dmg}', `${A.power ?? 1}x attack`).replace('{heal}', 'a big heal')
    .replace(/\{dur\}/g, String(A.dur ?? 0)).replace('{stagger}', String(T.MARK_STAGGER_FIRE)).replace('{shatter}', String(T.MARK_CHILL_BASH))
    .replace('{reflect}', String(Math.round(T.MARK_TAUNT_REFLECT * 100))).replace('{taunt}', String(Math.round(T.TAUNT_DR * 100))).replace('{backstab}', String(T.MARK_STAGGER_BACKSTAB)).replace('{exec}', String(Math.round(T.BS_EXEC * 100)));
}
function nodeInfo(hero: HeroId, id: NodeId): { name: string; kind: string; fx: string } {
  const Tr = TREES[hero], n = NODES[id], sk = (s: number) => ABILITIES[hero][s].name;
  if (id === 'root') return { name: sk(0), kind: 'Auto attack', fx: ABILITIES[hero][0].desc };
  if (id === 's1') return { name: sk(1), kind: 'Skill 1 · from the start', fx: skillText(hero, 1) };
  if (id === 's2') return { name: sk(2), kind: 'Unlock · skill 2', fx: skillText(hero, 2) };
  if (id === 'ult') return { name: sk(3), kind: 'Ultimate', fx: skillText(hero, 3) + ' Never autocasts.' };
  if (n.kind === 'rule') { const R = Tr.rules[id as 'r1a']; return { name: R.name, kind: `Rule · ${sk(id[1] === '1' ? 1 : 2)}`, fx: R.fx }; }
  if (id === 'lf1' || id === 'lf2') return { ...LIGHT_FINGERS[id], kind: id === 'lf1' ? 'Autocast · loot' : 'Autocast · loot, rare and up' };   // #189
  if (n.kind === 'auto') { const s = sk(id === 'a1' ? 1 : 2); return { name: `Autocast ${s}`, kind: `Autocast · ${s}`, fx: `${s} casts itself the moment it's ready. Dumb on purpose: no marks, no combos. It keeps firing while you're away.` }; }
  const St = Tr.stats[id as 'g1'], to = n.to === 'ult' ? sk(3) : n.to === 's2' ? sk(2) : n.to === 'r1' ? `${sk(1)}'s rules` : n.to === 'r2' ? `${sk(2)}'s rules` : 'its autocast';
  return { name: St.name, kind: `Stat · on the way to ${to}`, fx: St.fx };
}
export function treeView(hov: string | null) {
  const hero = treeHero(), Tr = TREES[hero];
  const pair = (r: 'r1' | 'r2') => [[Tr.rules[`${r}a`].name, Tr.rules[`${r}a`].fx], [Tr.rules[`${r}b`].name, Tr.rules[`${r}b`].fx]];
  const st = Object.fromEntries(Object.entries(Tr.stats).map(([k, v]) => [k, [v.name, v.fx]]));
  return { hero, bought: [...(S.g.trees?.[hero] ?? [])], souls: S.g.mats, hov, texts: { r1: pair('r1'), r2: pair('r2'), st, lf: hero === 'rogue' ? [[LIGHT_FINGERS.lf1.name, LIGHT_FINGERS.lf1.fx], [LIGHT_FINGERS.lf2.name, LIGHT_FINGERS.lf2.fx]] : null }, costs: { lf1: T.TREE_COST_NODE.lf1, lf2: T.TREE_COST_NODE.lf2 } };
}
export function panelView(hov: string | null) {
  const n = N(), town = n.location === 'town', tab = town ? (n.townTab ?? 'town') : 'party';
  if (tab === 'tree') return { ...treePanelView(hov), tabs: true, noTree: !on('tree') };
  if (tab === 'town' && n.svc) return { ...servicePanelView(n.svc), tabs: true, noTree: !on('tree') };
  if (tab === 'town') return { ...townPanelView(), tabs: true, noTree: !on('tree'), pop: popPanel() };
  return { ...partyPanelView(), tabs: town, tab, pop: popPanel() };
}
/** The item window or Bag full over the panel's top block (#206), its item's cell as the bag draws it. */
function popPanel() {
  const p = popView();
  return p ? { ...p, cell: p.cell ? { ...cellOf(p.cell), sel: false, up: false, isNew: false } : null } : null;
}
// an item in a panel cell (hud.js itemCell): icon, rarity, power, lock, NEW, the unbanked dashes, the upgrade arrow
const SLOT_ICON: Record<string, string> = { weapon: 'sword', helm: 'helm', armor: 'armor', boots: 'boots', ring: 'ring', trinket: 'amulet' };
function itemIcon(it: Item): string {
  if (!it.identified) return 'unknown';
  if (it.asc) return ASCENDANTS[it.asc].icon;   // E1 (#534)
  if (it.cls && isClassSlot(it.slot)) return CLASS_ICON[it.cls][it.slot];   // class gear (#113): a staff looks like a staff
  return SLOT_ICON[it.slot];
}
/** The pointer over the side panel (#113, from main.ts): the bag item under it (its ring when the selected hero can't
 *  wear it), what is in your hand ('bag:id' or 'gear:slot': its square stays empty till it lands), and the bag item the
 *  button is held on (#114: once picked up, its slot in the selected hero's gear lights). trash: the item in hand is
 *  over the bag's trash can (#148); binAt: when the last item went in (performance.now ms, the lid's clap). */
const panelPtr: { hover: string | null; lift: string | null; hold: { id: string; at: number } | null; trash: boolean; binAt: number } = { hover: null, lift: null, hold: null, trash: false, binAt: -1e9 };
/** The gear slot a picked-up bag item goes in (#114): gold, or crimson when the selected hero can't wear it. */
function aimOf(h: Hero): { slot: string; bad: boolean } | null {
  const gh = gearHint();   // gear's hint (#302): his slot's gold ring shows before the pickup, when he is the hero picked
  if (gh && !panelPtr.hold && canWear(h, gh.item)) return { slot: gh.item.slot, bad: false };
  const hd = panelPtr.hold;
  if (!hd || (panelPtr.lift !== `bag:${hd.id}` && performance.now() - hd.at < T.PICKUP_HOLD_SEC * 1000)) return null;
  const e = S.g.bag.find(x => x.id === hd.id);
  return e && e.kind === 'item' ? { slot: e.item.slot, bad: !canWear(h, e.item) } : null;
}
/** The bag cell the pointer is over (its ring), for the tests (#475). */
export const panelHoverNow = () => panelPtr.hover;
export function setPanelPtr(p: Partial<typeof panelPtr>) { Object.assign(panelPtr, p); }
/** The fight as a discard zone (#257, from main.ts): zone while an item that may be discarded is in your hand and the battle
 *  area can take it (the crimson veil and its label), hot with the pointer over it. */
const fieldPtr = { zone: false, hot: false };
export function setFieldPtr(p: Partial<typeof fieldPtr>) { Object.assign(fieldPtr, p); }
/** Whose it is (#121): with the wrong hero selected, a class item picked up (held past PICKUP_HOLD_SEC or dragged) or
 *  just refused (right-click, let go on his slot) lights the portrait of the hero who can wear it. */
/** Gear's hint (#302) up and shown: the item it rings, and the hero who wears it (the one picked first, as the Lesson names). */
function gearHint(): { item: Item; who: Hero } | null {
  const hn = tutHint(); if (!hn || hn.id !== 'gear' || !hn.shown) return null;
  const e = S.g.bag.find(x => x.id === hn.arg); if (!e || e.kind !== 'item') return null;
  const sel = S.g.heroes[N().heroTab], who = sel && canWear(sel, e.item) ? sel : S.g.heroes.find(x => canWear(x, e.item));
  return who ? { item: e.item, who } : null;
}
function rightClassOf(h: Hero | undefined): HeroId | null {
  const gh = gearHint();   // gear's hint (#302): the hero picked can't wear it: the one who can glows, as for class gear (#121)
  if (gh && h && gh.who !== h && !panelPtr.hold) return gh.who.id as HeroId;
  const n = N(), hd = panelPtr.hold;
  let id: string | null = null;
  if (hd && (panelPtr.lift === `bag:${hd.id}` || performance.now() - hd.at >= T.PICKUP_HOLD_SEC * 1000)) id = hd.id;
  else if (panelPtr.lift?.startsWith('bag:')) id = panelPtr.lift.slice(4);
  else if (n.reject && (n.reject.glow ?? 0) > 0) id = n.reject.id;
  const e = id ? S.g.bag.find(x => x.id === id) : undefined;
  return h && e && e.kind === 'item' && e.item.cls && !canWear(h, e.item) ? e.item.cls : null;
}
/** A shake (#113; gentle since #114) at p (0..1 of WRONG_CLASS_SHAKE_SEC), in whole grid px: WRONG_CLASS_SHAKE_HOPS
 *  hops of WRONG_CLASS_SHAKE_PX, right, left, right, left, then still. The bag square and the item in hand share it. */
export function shakeDx(p: number): number {
  if (p < 0 || p >= 1) return 0;
  return (Math.floor(p * T.WRONG_CLASS_SHAKE_HOPS) % 2 ? -1 : 1) * T.WRONG_CLASS_SHAKE_PX;
}
/** The item's icon offset while it shakes in its square (a refused equip). */
function shakeOf(id: string): number {
  const r = N().reject;
  return r && r.id === id ? shakeDx(1 - r.t / T.WRONG_CLASS_SHAKE_SEC) : 0;
}
function cellOf(e: BagEntry | undefined, ring = false): Record<string, unknown> {
  if (!e) return { empty: true };
  const n = N(), fresh = n.fresh.some(f => f.id === e.id), sel = n.selected === e.id;
  if (panelPtr.lift === `bag:${e.id}`) return { id: e.id, lifted: true };
  if (e.kind === 'map') return { id: e.id, icon: 'map', r: 'rare', isNew: fresh, run: !!e.run, sel };
  if (e.kind === 'feather') return { id: e.id, icon: 'feather', r: 'epic', isNew: fresh, sel };
  if (e.kind === 'shard') return { id: e.id, icon: 'shard', r: 'rare', isNew: fresh, sel, run: !!e.run, here: foundHere(e) };   // the Halo Shard (#455): the rare frame
  const it = e.item, up = isUpgradeForSomeone(it);   // the same test as the "!" on a portrait (B3, #353)
  const { dim, bad } = classLooks(ring, S.g.heroes[n.heroTab], it, panelPtr.hover === e.id);   // one test, two looks (#435): dimmed always, the red ring on hover
  return { id: e.id, icon: itemIcon(it), r: it.rarity, pow: it.identified ? itemPower(it) : '?', lock: !!it.locked, isNew: fresh, run: !!e.run, here: foundHere(e), up, sel, bad, dim, shake: shakeOf(e.id) };
}
function gearCell(it: Item | undefined, slot: string) {
  if (!it) return null;
  if (panelPtr.lift === `gear:${slot}`) return { id: it.id, lifted: true };
  return { id: it.id, icon: itemIcon(it), r: it.rarity, pow: it.identified ? itemPower(it) : '?', lock: !!it.locked, run: false };   // #504: worn is kept, so never the unbanked mark
}
/** The bag's trash can (#148): open (its lid up) while an item is in your hand, hot (glowing) with the item over it,
 *  bad when that item is locked (the lid stays down), clap: 0..1 through the lid slamming after an item went in. */
function binView() {
  const lift = panelPtr.lift, held = !!lift, id = lift?.startsWith('bag:') ? lift.slice(4) : null;
  const bad = held && panelPtr.trash && (id ? isLocked(id) : !!heldGear()?.locked);
  const k = (performance.now() - panelPtr.binAt) / (T.TRASH_CLAP_SEC * 1000);
  return { open: held && !bad, hot: held && panelPtr.trash, bad, clap: k >= 0 && k < 1 ? k : -1 };
}
function heldGear() { const lift = panelPtr.lift; return lift?.startsWith('gear:') ? S.g.heroes[N().heroTab]?.gear[lift.slice(5) as Item['slot']] : undefined; }
/** ring: the party tab, where the selected hero is on show; hovering class gear he can't wear rings it red (#113). */
function bagView(ring = false) {
  const g = S.g, cells: Record<string, unknown>[] = [], fl = holdNow();
  if (fl) {   // the party has fallen (#234): the bag as it was, its unbanked items crumbling one after another
    let r = 0;
    for (let k = 0; k < T.BAG_SIZE + T.TREASURY_ROW; k++) {
      const e = fl.bag[k];
      if (k >= g.bagSize) { cells.push({ locked: true }); continue; }
      const c = cellOf(e, false);
      if (e?.run) { const q = crumbleAt(fl, r++); if (q >= 1) { cells.push({ empty: true }); continue; } c.crumble = q; }
      cells.push(c);
    }
    return { bag: cells, bagCount: fl.bag.length, bagSize: g.bagSize, autoSalvage: g.autoSalvage, trash: binView() };
  }
  for (let k = 0; k < T.BAG_SIZE + T.TREASURY_ROW; k++) cells.push(k >= g.bagSize ? { locked: true } : cellOf(g.bag[k], ring));
  return { bag: cells, bagCount: g.bag.length, bagSize: g.bagSize, autoSalvage: g.autoSalvage, trash: binView() };
}
/** The party has fallen and the view still holds on the fight (#234): what crumbles. */
function holdNow() { const f = fallenNow(); return f && !f.town ? f : null; }
/** An unbanked item's crumbling (0 to 1): the r-th from FALLEN.bag, FALLEN.bagGap apart, 0.3 s each. */
const crumbleAt = (f: { t: number; kind: 'plain' | 'thrown'; B?: FallenState['B']; lines?: FallenState['lines'] }, r: number) => { const B = beatsOf(f); return Math.max(0, Math.min(1, (f.t - B.bag - r * B.bagGap) / 0.3)); };
/** The footer's money (#219): in a run the gold counter counts the run's gold too (unbanked: marked, as the bag's
 *  items are), so a pile taken shows at once; it swells as one lands. */
const foot = () => {
  const n = N(), fl = holdNow(), run = fl ? Math.round(fl.gold * (1 - Math.max(0, Math.min(1, (fl.t - beatsOf(fl).bag) / beatsOf(fl).goldSec)))) : n.location === 'dungeon' && n.run ? n.run.gold : 0;   // fallen (#234): the run's gold counts down
  return { gold: S.g.gold + run, goldRun: run, goldBump: n.goldBump > 0 ? n.goldBump / T.GOLD_BUMP_SEC : 0, souls: S.g.mats, record: Math.max(S.g.record, n.deepest), goldTip: goldTip(), soulsTip: soulsTip(), recordTip: recordTip() };
};
/** Gold flying into the counter (#219): both canvases draw it; the page finds the counter from its text. */
export function goldFlightsView() {
  const n = N();
  if (n.location !== 'dungeon') return [];
  const f0 = foot(), text = `${f0.gold} g`;
  return n.goldFlights.map((f, k) => ({ x0: f.x0, y0: FLOOR_Y, k: Math.min(1, f.t / f.dur), lift: T.GOLD_LIFT_SEC / f.dur, tier: pileOf(f.amount), amount: f.amount, seed: k * 17 + Math.round(f.x0), gold: text }));
}
function partyCards(glowFor: HeroId | null = null) {
  const powers = S.g.heroes.map(h => heroPower(h)), lifted = panelPtr.lift?.startsWith('bag:') ? panelPtr.lift.slice(4) : null;
  return S.g.heroes.map((h, i) => ({ hero: h.id, id: PAGE_ID[h.id], short: HERO_NAME[h.id], lv: h.level, pow: powers[i], xp: h.xp / xpNeeded(h), down: h.downed, tomb: DOWN_LOOK.tomb, alert: bagUpgradeFor(h, lifted),   // B3 (#353): the bag holds an upgrade for him, the arrow's own test; a downed hero has none (#235)
    glow: h.id === glowFor,   // the hero this wrong-class item is for (#121)
    ...payoffCard(i, powers[i]) }));
}
/** The equip payoff on a card (#303): the ◆ counting up with its ▲, the portrait's gold frame in town, the first "+N" in town. */
function payoffCard(i: number, pow: number) {
  const f = equipFxOf(i); if (!f) return {};
  const town = N().location !== 'dungeon';
  return { pow: f.pow ?? pow, powUp: f.up, flash: town && f.card, plus: town ? f.plus : null };
}
function partyPanelView() {
  const n = N(), h = S.g.heroes[n.heroTab] ?? S.g.heroes[0], st = heroStats(h), base = heroBaseStats(h);
  const r1 = (v: number) => String(Math.round(v * 10) / 10), r0 = (v: number) => String(Math.round(v));
  const row = (k: Stat, label: string, f: (v: number) => string) => { const d = st[k] - base[k]; return [label, f(st[k]), Math.abs(d) >= 0.05 ? `${d > 0 ? '+' : ''}${f(d)}` : ''] as const; };
  const gear: Record<string, unknown> = {};
  const fl = holdNow(), worn = fl ? fl.gear[S.g.heroes.indexOf(h)] ?? h.gear : h.gear;   // fallen (#234): his gear as it was
  for (const sl of ['weapon', 'helm', 'armor', 'boots', 'ring', 'trinket'] as const) {
    const c = gearCell(worn[sl], sl) as Record<string, unknown> | null;
    gear[sl] = c;   // #504: worn gear is kept on a wipe: nothing on him crumbles
  }
  return { party: partyCards(rightClassOf(h)), sel: S.g.heroes.indexOf(h), hero: { name: h.name, cls: HERO_CLASS[h.id], pow: equipFxOf(S.g.heroes.indexOf(h))?.pow ?? heroPower(h), powUp: !!equipFxOf(S.g.heroes.indexOf(h))?.up }, gear, ghosts: CLASS_ICON[h.id], aim: aimOf(h),
    stats: [row('hp', 'HP', r0), row('atk', 'ATK', r1), row('armor', 'ARM', r1), row('speed', 'SPD', r1), row('crit', 'CRIT', r1), row('luck', 'LUCK', r1)], ...bagView(true), ...foot(),
    flights: lootFlightsView(), goldFlights: goldFlightsView(), nope: n.bagNope > 0 ? n.bagNope / T.LOOT_NOPE_SEC : 0 };
}
// ---- loot by hand (#189): what flies from the floor into the bag (both canvases draw it, in the game screen's px)
const rarOf = (e: BagEntry) => (e.kind === 'item' ? e.item.rarity : 'map');
const flightR = (e: BagEntry) => (e.kind === 'item' ? e.item.rarity : e.kind === 'feather' ? 'epic' : 'rare');   // a shard: rare   // as its bag cell
export function lootFlightsView() {
  const n = N(), g = S.g;
  if (n.location !== 'dungeon') return [];
  // to: the bag slot's middle in game px (live.js liveBag: the party panel's bag at y 126, cells 22 apart); the Souls
  // counter (footerMoney, after the gold) is worked out by the page from the gold text
  return n.lootFlights.map((f, k) => ({ x0: f.x0, y0: FLOOR_Y, k: Math.min(1, f.t / f.dur), lift: T.LOOT_LIFT_SEC / f.dur, r: flightR(f.entry), seed: k * 13 + Math.round(f.x0),
    icon: f.entry.kind === 'item' ? itemIcon(f.entry.item) : f.entry.kind, gold: `${g.gold} g`,
    to: f.slot < 0 ? null : [334 + 6 + (f.slot % 6) * 22 + 10, 126 + Math.floor(f.slot / 6) * 22 + 10] }));
}
function townPanelView() {
  const g = S.g, cps = [...g.checkpoints].sort((a, b) => a - b), f = cps.includes(g.startFloor) ? g.startFloor : 1;
  const builds = CITY.map(c => { const lv = g.furniture[c.id] ?? 0; return { id: c.id, name: c.name, lv, fx: lv >= 3 ? c.effect[2] : `Next: ${c.effect[lv]}`, gold: c.gold[lv], souls: c.mats[lv], ok: lv < 3 && g.gold >= c.gold[lv] && g.mats >= c.mats[lv], tip: buildTip(c), hot: N().plotHot === c.id }; });   // the plot clicked on the map lights its row
  return { tab: 'town', builds, floor: f, floorTip: floorPickTip(), descendTip: descendTip(f), canDown: cps[0] !== f, canUp: cps[cps.length - 1] !== f, ...bagView(), ...foot() };
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** The Town portal plate's second line: what it banks, or the way back's time when the run holds nothing yet. */
/** The corner's third line in the dungeon (#258): what the run holds, or '' while it holds nothing. */
const runParts = (u = unbanked()) => [u.items && `${u.items} item${u.items === 1 ? '' : 's'}`, u.gold && `${u.gold} g`].filter(Boolean).join(' · ');
const stakeLabel = (u = unbanked()) => { const p = runParts(u); return p ? `unbanked ${p}` : ''; };
const bankLabel = (u = unbanked()) => { const p = runParts(u); return p ? `bank ${p}` : '15 min'; };
const SVC: Record<ServiceSpot, { name: string; mark: string; line: string }> = {
  forge: { name: 'SALVAGE FORGE', mark: 'anvil', line: 'Melt gear into Souls.' },
  merchant: { name: 'MERCHANT', mark: 'scales', line: 'Buys loot for gold.' },
  appraiser: { name: 'APPRAISER', mark: 'eye', line: `Epics ${T.IDENTIFY_COST.epic} g, legendaries ${T.IDENTIFY_COST.legendary} g.` },
  auction: { name: 'AUCTION HOUSE', mark: 'gavel', line: 'Sells loot for real money, in dollars.' },
};
function servicePanelView(svc: ServiceSpot) {
  const n = N(), g = S.g, picked = (n.svcPick ?? []).filter(id => g.bag.some(e => e.id === id));
  const cells = [];
  for (let k = 0; k < g.bagSize; k++) {
    const e = g.bag[k], c = cellOf(e);
    if (e) {
      const ok = serviceApplies(svc, e), v = ok ? serviceSum(svc, [e.id]) : 0;
      const rr = svc === 'forge' && n.svcMode === 'reroll';   // the reroll (#221): each item's price
      Object.assign(c, { applies: ok, picked: picked.includes(e.id), sel: false, badge: !ok ? '' : rr && e.kind === 'item' ? `${rerollCost(e.item)}g` : svc === 'forge' ? `+${v}` : svc === 'auction' ? `$${v}` : `${v}g`, badgeCol: svc === 'forge' && !rr ? 'u6' : 'gold' });
    }
    cells.push(c);
  }
  const sum = serviceSum(svc, picked), k = picked.length;
  const S0 = { ...SVC[svc], cells, soul: svc === 'forge', summary: '', why: 'Locked, unknown and maps: no.', button: '', ok: k > 0, note: '', cost: '', tip: serviceTip(svc, k, sum), reveal: null as unknown };
  if (svc === 'forge') { S0.summary = `${k} picked: +${sum}`; S0.button = `Salvage ${k} · +${sum}`; S0.note = "The bag's AUTO melts commons and uncommons as they drop."; }
  if (svc === 'merchant') {
    S0.summary = `${k} picked: +${sum} g`; S0.button = `Sell ${k} · +${sum} g`;
    const rare = picked.map(id => g.bag.find(e => e.id === id)).find(e => e?.kind === 'item' && rarityIdx(e.item.rarity) >= 2);
    if (rare && rare.kind === 'item') S0.note = `${rare.item.name} is ${rare.item.rarity}: the Auction House may pay more for it.`;
  }
  if (svc === 'auction') { S0.summary = `${k} picked: ~$${sum}`; S0.button = `List ${k} · ~$${sum}`; S0.note = `Pays tomorrow morning. ${T.COST_LIST_MIN} min each.`; }
  if (svc === 'appraiser') {
    S0.why = 'Only the unknown ones: epics and legendaries.';
    S0.summary = k ? `Identify: ${sum} g (${T.COST_IDENTIFY_MIN} min)` : 'Pick an unknown item.'; S0.button = `Identify · ${sum} g`; S0.ok = k > 0 && g.gold >= sum;
    const a = n.appraised;
    if (a && a.t < 6) S0.reveal = revealOf(a.id, a.t, 'IDENTIFIED');
  }
  if (svc === 'merchant' || svc === 'forge') {   // two pages each (#221): Sell or Gamble, Salvage or Reroll
    const mode = n.svcMode ?? (svc === 'forge' ? 'salvage' : 'sell'), pages = svc === 'forge' ? ['salvage', 'reroll'] as const : ['sell', 'gamble'] as const;
    Object.assign(S0, { mode, modes: pages.map(id => ({ id, label: cap(id), on: id === mode, tip: MODE_TIP[id] })) });
    if (mode === 'gamble') Object.assign(S0, { gamble: gambleView() });
    if (mode === 'reroll') Object.assign(S0, rerollView(picked[0]));
  }
  return { tab: 'town', svc: S0, ...foot() };
}
const MODE_TIP: Record<'sell' | 'gamble' | 'salvage' | 'reroll', string> = {
  sell: 'Sell\nPick items from your bag; the Merchant pays gold for them at once.',
  gamble: 'Gamble\nPay gold for an item of the slot you pick. You see how good it is only once it is yours.',
  salvage: 'Salvage\nPick items from your bag; the Forge melts them into Souls.',
  reroll: 'Reroll\nPick an item, then one of its stats (say, its +5 Armor). Pay gold to roll that stat again, then keep the old one or take one of two new rolls. The other stats stay.',
};
/** The reveal card (the Appraiser's, a gamble's): the item's cell, name, kind, whose it is, its lines. */
function revealOf(id: string, t: number, title: string) {
  const e = S.g.bag.find(x => x.id === id);
  if (!e || e.kind !== 'item') return null;
  const it = e.item, sp = it.identified && it.special ? specialText(it) : null, who = it.legend ? LEGEND_BY_ID[it.legend].hero : it.set ? SET_BY_ID[it.set].hero : it.cls ?? null;
  const lines: [string, string, string][] = it.identified ? it.affixes.map(x => [`${x.amount >= 0 ? '+' : ''}${x.amount} ${STAT_LABEL[x.stat]}`, x.amount >= 0 ? 'g6' : 'crimson', '']) : [['Unidentified: the Appraiser reveals it.', 'u5', '']];
  if (sp) lines.push([SPECIAL_BY_ID[it.special!].suffix, sp.life ? 'real life' : 'cross', sp.text]);
  if (it.legend && it.identified) lines.push([LEGEND_BY_ID[it.legend].name, 'rule', LEGEND_BY_ID[it.legend].rule]);
  return { t, title, cell: cellOf(e), name: entryName(e), sub: `${cap(it.rarity)} ${it.slot}`, who: who ? `For ${heroLabel(who)}` : '', lines };
}
const GAMBLE_SLOTS: Slot[] = ['weapon', 'helm', 'armor', 'boots', 'ring', 'trinket'];
/** The Merchant's Gamble page: whose class gear, six slots, the price, the odds; the last gamble's reveal. */
function gambleView() {
  const n = N(), price = gamblePrice(), why = gambleBlocked(), who = gambleFor();
  const pc = (k: number) => Math.round(T.GAMBLE_ODDS[k] * 100);
  const g = n.gambled && n.gambled.t < 6 ? revealOf(n.gambled.id, n.gambled.t, 'GAMBLED') : null;
  return {
    price, ok: !why, why, level: gambleLevel(),
    heroes: S.g.heroes.map(h => ({ id: h.id, label: HERO_CLASS[h.id], on: h.id === who, tip: `${HERO_CLASS[h.id]}\nA weapon, helm or armor gambled now is ${heroLabel(h.id)}'s class gear. Boots, rings and trinkets fit anyone.` })),
    slots: GAMBLE_SLOTS.map(sl => ({ slot: sl, label: cap(sl), icon: isClassSlot(sl) ? CLASS_ICON[who][sl] : sl === 'trinket' ? 'amulet' : sl, cls: isClassSlot(sl) ? who : null,
      tip: tip(`Gamble: ${isClassSlot(sl) ? `${HERO_CLASS[who]}'s ${sl}` : sl}`, `Pay ${price} gold for a random ${sl} from floor ${gambleLevel()} (your record). Takes ${T.GAMBLE_MIN} minutes of tonight.`,
        `It could be: uncommon ${pc(1)}%, rare ${pc(2)}%, epic ${pc(3)}%, legendary ${pc(4)}%. Epic and legendary come unidentified.`, why && `Not now: ${why}`) })),
    min: T.GAMBLE_MIN, odds: `Rare or better ${pc(2) + pc(3) + pc(4)}%, epic or better ${pc(3) + pc(4)}%.`,
    reveal: g,
  };
}
/** The Forge's Reroll page: the bag (identified items with lines), the picked item's lines with the price, or the
 *  three lines to choose from once one is paid for. */
function rerollView(id: string | undefined) {
  const n = N(), e = id ? S.g.bag.find(x => x.id === id) : undefined;
  const line = (x: { stat: Stat; amount: number }) => `${x.amount >= 0 ? '+' : ''}${x.amount} ${STAT_LABEL[x.stat]}`;
  if (!e || e.kind !== 'item') return { why: 'Pick an item, then the stat you want to change. Commons have no stats to reroll.', summary: '', reroll: null };
  const it = e.item, cost = rerollCost(it), ok = S.g.gold >= cost, r = n.reroll && n.reroll.id === it.id ? n.reroll : null;
  return {
    why: '', summary: '',
    reroll: {
      name: it.name, rarity: it.rarity, cost, min: T.REROLL_MIN, ok, times: it.rerolls ?? 0,
      lines: it.affixes.map((x, k) => ({ text: line(x), bad: x.amount < 0, tip: tip(`Reroll ${line(x)}`, `Pay ${cost} gold to roll this stat again. Then you pick: keep it, or take one of two new rolls. The item's other stats stay. Takes ${T.REROLL_MIN} minutes of tonight.`,
        k === 0 ? 'Its main stat: the kind stays, only the number changes.' : x.amount < 0 ? 'A minus stays a minus: maybe another stat, another size.' : 'It may turn into a stat the item doesn\'t have yet.',
        `Each reroll of this item costs ${Math.round((T.REROLL_STEP - 1) * 100)}% more than the last.`, !ok && `Not now: needs ${cost} gold.`) })),
      options: r ? r.options.map((x, k) => ({ text: line(x), bad: x.amount < 0, old: k === 0, tip: k === 0 ? tip('Keep the old stat', `${line(x)} stays. The gold is spent either way.`) : tip('Take this one', `${line(r.options[0])} becomes ${line(x)}.`) })) : null,
      line: r ? r.line : -1,
    },
  };
}
function treePanelView(hov: string | null) {
  const n = N(), g = S.g, hero = treeHero(), bought = [...(g.trees?.[hero] ?? [])] as NodeId[];
  const want = (hov ?? n.treeSel) as NodeId | null, id = ((want && NODES[want] && inTree(hero, want) ? want : null) ?? BUYABLE.find(x => nodeState(hero, x) === 'buy') ?? 's2') as NodeId;   // Light Fingers is Hixx's alone
  const info = nodeInfo(hero, id), state = id === 'root' || id === 's1' ? 'owned' : nodeState(hero, id), N0 = NODES[id];
  const notes: [string, string][] = [];
  if (state === 'owned') notes.push(['+', id === 'root' || id === 's1' ? 'He starts with it.' : 'Bought.']);
  if (N0.pair) notes.push(['-', state === 'shut' ? `Shut: you took ${nodeInfo(hero, N0.pair).name}. Respec to swap.` : `Locks ${nodeInfo(hero, N0.pair).name}.`]);
  if (state === 'locked' && N0.kind === 'ult') notes.push(['-', `Needs ${T.TREE_ULT_NEEDS} nodes in his tree: ${bought.length} of ${T.TREE_ULT_NEEDS}.`]);
  else if (state === 'locked' && N0.req) notes.push(['-', `Needs ${nodeInfo(hero, N0.req).name}.`]);
  if (N0.kind === 'auto' && !N0.only) notes.push(['+', 'A loop mark on its well. Right-click the well to switch it off.']);
  if (N0.only) notes.push(['+', 'Always on. A full bag leaves the drop on the floor for you.']);
  const party = partyCards();
  const tv = treeView(hov);
  return { tab: 'tree', hero, short: HERO_NAME[hero], cls: HERO_CLASS[hero], souls: g.mats, gold: g.gold, record: Math.max(g.record, n.deepest), party, bought, ultName: ABILITIES[hero][3].name,
    node: { id, ...info, state, cost: nodeCost(hero, id), isUlt: N0.kind === 'ult', notes }, texts: tv.texts };
}

const PAGE_ID: Record<HeroId, string> = { knight: 'knight', rogue: 'rogue', mage: 'mage', healer: 'priest' };
const PH: Record<string, number> = { knight: 2.6, rogue: 3.4, mage: 1.3, priest: 0 };
const KEYS: Record<HeroId, string[]> = { knight: ['1', '2', '3'], rogue: ['Q', 'W', 'E'], mage: ['A', 'S', 'D'], healer: ['Z', 'X', 'C'] };   // data/heroes.ts HOTKEYS (#218)
const PAGE_SLOT: Record<string, number> = { knight: 0, rogue: 1, mage: 2, priest: 3 };   // hud.js HEROES order
// where everyone stands: core/arena.ts (grid doc §4b, §4c); the systems place numbers and drops there too
const RIG: Record<string, { rig: string; o?: Record<string, unknown> }> = {
  skeleton: { rig: 'skel' }, collector: { rig: 'zomb', o: { sword: true } }, auditor: { rig: 'necro' }, ghoul: { rig: 'zomb' },
  shelter: { rig: 'skel', o: { helm: true, shield: true } },
};
// The v2 roster (#130, aoj-world §4): every enemy by id as its Age of Judgment figure (render/page/foes.js drawFoe).
// The ids stay (saves key on them); each bat is the Ironwing or the Vigil, rolled from its uid when it spawns, kept for
// its life (systems/battle.ts batLook).
const LOOK: Record<string, string> = { eclipsed: 'eclipsed',
  skeleton: 'hollow', shelter: 'guardian', collector: 'revenant', ghoul: 'penitent', auditor: 'confessor', junk: 'cherub',
  brute: 'gravedigger', bailiff: 'gaoler', shark: 'bellringer', landlord: 'inquisitor', troll: 'abbot',
};
/** Where a figure's HP bar sits (its marks and the cast above it): clear of its head, its wings or its rotor. */
const LOOK_BAR: Record<string, number> = { gravedigger: 128, gaoler: 64, bellringer: 76, inquisitor: 90, abbot: 104, eclipsed: 82 };
/** The bosses stand where the page staged them (the boss slot is x 300): the Gaoler's ball, the Inquisitor's wings and the
 *  Abbot's banner stay inside the battle area. */
const LOOK_DX: Record<string, number> = { gaoler: -6, inquisitor: -8, abbot: -10, eclipsed: -24 };
/** A flyer's height over the lane's floor (the page flew them 72 to 88 px up, at head height); the cherubs lower. */
const FLY: Record<string, Record<string, number>> = { ironwing: { front: 86, back: 72, mid: 80 }, vigil: { front: 88, back: 74, mid: 80 }, cherub: { front: 50, back: 54, mid: 52 } };
// the attack timelines (aoj-world §2; foes.js strikeTimeline): wind-up under the cast bar, the hit as the cast resolves,
// the follow-through held, recovery. The view remembers when a cast resolved and when a hit landed (real time).
/** #375: the last wind-up drawn per enemy, and a Bash that broke one (the bar breaks and empties). Drawn only. */
const lastWind = new Map<number, { f: number; label: string }>(), brokeWind = new Map<number, { at: number; f: number; label: string }>();
const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;   // the browser's setting (the game has none): no shake, no hit-stop
const castEnd = new Map<number, { at: number; max: number; hit: boolean }>(), lastHit = new Map<number, number>(), prevWind = new Map<number, number>(), prevLunge = new Map<number, number>();
function timeline(u: number, wind: number, hold = 0.25, strike = 0.15, after = 0.5, recover = 0.7): Record<string, number> {
  if (u < 0) return {};
  if (u < wind) return { wind: u / wind };
  u -= wind; if (u < hold) return { wind: 1 };
  u -= hold; if (u < strike) return { strike: Math.max(0.001, u / strike) };
  u -= strike; if (u < after) return { strike: 1, after: u / after };
  u -= after; if (u < recover) return { recover: u / recover };
  return {};
}
/** Seconds since this enemy's big cast began (its wind-up, then on through the hit and recovery), or -1. */
function castU(e: Enemy, nowMs: number): number {
  const w = e.wind ?? 0, pw = prevWind.get(e.uid) ?? 0;
  prevWind.set(e.uid, w);
  if (w > 0 && e.windMax) { castEnd.delete(e.uid); return e.windMax - w; }
  if (pw > 0 && e.windMax) castEnd.set(e.uid, { at: nowMs, max: e.windMax, hit: !(e.stunned > 0) });   // resolved now (a Bash stops it: no hit)
  const c = castEnd.get(e.uid);
  if (!c || !c.hit) return -1;
  const u = c.max + (nowMs - c.at) / 1000;
  if (u > c.max + 2) { castEnd.delete(e.uid); return -1; }
  return u;
}
/** The Abbot (the troll's fight) swings at every hit: the raise from 1.7 s before it lands, the cut as it lands. */
function abbotU(e: Enemy, nowMs: number): number {
  const l = e.lunge ?? 0, pl = prevLunge.get(e.uid) ?? 0;
  prevLunge.set(e.uid, l);
  if (l > 0 && pl <= 0) lastHit.set(e.uid, nowMs);
  const rate = (100 * e.speed) / (T.BASE_ATTACK_SEC * 10), next = e.stunned > 0 || (e.enter ?? 0) > 0 ? 99 : (100 - e.atb) / rate;
  if (next <= 1.7) return 1.7 - next;
  const h = lastHit.get(e.uid);
  if (h != null && nowMs - h < 1200) return 1.7 + (nowMs - h) / 1000;
  return -1;
}
function foePose(e: Enemy, nowMs: number, deep = false) {   // deep: the Iron Saint's floors (act 3): the Hollows are bare frames
  const look = e.defId === 'bat' ? (e.look ?? 'ironwing') : LOOK[e.defId];
  if (!look) return null;
  const mv = moveOf(e), winding = (e.wind ?? 0) > 0;
  const o: Record<string, unknown> = { look };
  if (look === 'gaoler') { const u = castU(e, nowMs); if (u >= 0) o.pose = timeline(u, T.BOSS_WINDUP_SEC - 0.3, 0, 0.3, 0.5, 0.8); }   // Smash: whirled, then over and down in the last 0.3 s
  else if (look === 'eclipsed') { const u = castU(e, nowMs); if (u >= 0) o.pose = timeline(u, T.BOSS_WINDUP_SEC - 0.3); }   // his SMASH: the blade up, then down
  else if (look === 'inquisitor') { const u = castU(e, nowMs); if (u >= 0) o.pose = timeline(u, T.EVICT_WINDUP_SEC - 0.4); }   // Execute: the raise, a hold, the 0.15 s cut
  else if (look === 'abbot') { const u = abbotU(e, nowMs); if (u >= 0) o.pose = timeline(u, 1.3); }
  else if (look === 'bellringer') o.toll = winding ? 1 : 0;   // Summon / Empower: he hauls the rope
  else if (look === 'gravedigger') o.swing = (winding && mv === 'shove' && (e.wind ?? 0) < 0.5) || (e.lunge ?? 0) > 0;   // Shove: the spade driven at you
  else o.swing = (e.lunge ?? 0) > 0;
  o.shield = !!e.shield;
  if (deep && (look === 'hollow' || look === 'guardian' || look === 'revenant')) o.bare = true;   // the iron frame, no armour (#314); stats and moves untouched
  return o;
}
const MOVE_LABEL: Record<string, string> = { slam: 'Smash', loan: 'Summon', evict: 'Execute', hook: 'Hook', shove: 'Shove' };
const MARK_TAG: Record<string, [string, string]> = { stagger: ['STAGGERED', 'bone'], chill: ['CHILLED', 'stone'], judged: ['JUDGED', 'pale'], taunted: ['TAUNTED', 'dusk'] };
const RARITY_IDX: Record<string, string> = { common: 'moon', uncommon: 'moss', rare: 'stone', epic: 'arcane', legendary: 'gold', ascendant: 'ascW' };
const colorIdx = (c: string) => /f2b84b|ffd/.test(c) ? 'gold' : /ff8a80|ff5a5a|e0524a/.test(c) ? 'crimson' : /6fcf7f|9fe08a/.test(c) ? 'heal' : /8fd8ff|8fb3ff|6aa8ff/.test(c) ? 'stone' : 'moon';

let flowStep = 0, flowGlowUntil = 0;

/** The floor map's view (#52, 1.5): the run so far, the path cards, the hovered one, the away hourglass. */
/** #477: a full bag, on the floor map (under the Flow line) and in town (the Merchant's gold dot): the words are the status row's. */
const bagFullView = () => (S.g.bag.length >= S.g.bagSize ? { bagFull: true, bagTip: tip(...BAG_FULL_LINES) } : {});
function pathsView(hov: number, hovT: number) {
  const n = N(), next = n.floor + 1, start = n.run?.startFloor ?? 1;
  const hist: number[] = []; for (let f = Math.max(start, n.floor - 3); f <= n.floor; f++) hist.push(f);
  const mapInfo: Record<string, { name: string; r: string; pays: string; cost: string }> = {};
  const bossId = next % T.CHECKPOINT_EVERY === 0 ? bossFor(next, T.CHECKPOINT_EVERY).id : '';
  const cards = (n.paths ?? []).map((c, k) => {   // each with its name from the world's lore (#147)
    if (c.map && c.mapKind) { mapInfo[c.mapKind] = { name: MAP_INFO[c.mapKind].name, r: 'rare', ...MAP_CARD[c.mapKind] }; return { map: c.mapKind, ...floorName(next, { map: c.mapKind }, k) }; }
    return { ...(c.feat ? { feat: c.feat } : {}), ...(c.cond ? { cond: c.cond } : {}), ...(c.boss ? { boss: true } : {}),
      ...floorName(next, { feat: c.feat, cond: c.cond, boss: c.boss ? bossId : undefined }, k) };
  });
  const portalOk = !n.run?.oath;
  return { title: placeOf(next), sub: `Floor ${n.floor} cleared · ${next % T.CHECKPOINT_EVERY === 0 ? 'the boss waits below' : 'choose the way down'}`, floor: next, hist, cards, mapInfo,
    safest: n.safest, away: n.mapAway, hov, hovT, noFlow: !on('flow'), flow: n.flow.toFixed(1), flowBar: (n.flow - T.FLOW_MIN) / (T.FLOW_MAX - T.FLOW_MIN),
    bossName: next % T.CHECKPOINT_EVERY === 0 ? bossFor(next, T.CHECKPOINT_EVERY).name : '',
    portalOk, portalLabel: portalOk ? bankLabel() : 'oath', portalTip: portalTip(), flowTip: flowTip(), ...bagFullView(), texts: { feat: FEATURE_TEXT, cond: CONDITION_TEXT } };
}

/** The pointer's business with the party (marching order, #52 1.6): a hero being dragged, the one under the pointer. */
export interface PartyPointer { drag: { from: number; x: number; y: number; over: number } | null; hover: number }
/** Where a hero stands now: his position's x, or on the way there after a swap, a Hook or a Shove. */
/** Backstab under way (#228), for the renderer: where he is and what he does. mode: 'tell' (still in the line, sinking,
 *  his eyes flaring), 'away' (gone: the streak toward the target, u 0..1), 'behind' (behind the target, facing back
 *  at it; pose 'thrust' or 'slash' with its progress q), 'back' (the streak home, u 0..1). t: seconds from the cast;
 *  home: his place in the line (his current position: a Hook or Shove moves it); spot: where he stands behind the
 *  target (inside the battle area); tell: the first target's spot for the bracket mark, until he appears. */
const BS_POSE_SEC = 0.16;
function strikeView(h: Hero, position: number) {
  const s = h.strike!, n = N(), at = performance.now();
  const spotOf = (slot: number): [number, number] => { const sl = ENEMY_SLOTS[slot] ?? ENEMY_SLOTS[0]; return [Math.min(334 - 12, sl.x + 17), sl.y]; };
  const target = n.enemies.find(e => e.uid === s.uid);
  const home: [number, number] = [heroX(position), FLOOR_Y], spot = spotOf(target && s.stab < 0 ? target.slot : s.slot);
  const tellE = n.enemies.find(e => e.uid === s.tell), tell = s.seg === 0 && s.stab < 0 && tellE && tellE.hp > 0 ? { x: (ENEMY_SLOTS[tellE.slot] ?? ENEMY_SLOTS[0]).x, y: (ENEMY_SLOTS[tellE.slot] ?? ENEMY_SLOTS[0]).y, boss: tellE.boss } : null;
  const base = { t: s.t, home, spot, tell, vanish: T.BS_VANISH, exec: s.exec != null ? s.t - s.exec : null, at };
  if (s.t < T.BS_VANISH) return { ...base, mode: 'tell' as const };
  if (s.leave != null && s.t >= s.leave) return { ...base, mode: 'back' as const, u: Math.min(1, (s.t - s.leave) / T.BS_BACK) };
  if (s.stab < 0) {
    const from = s.seg ? spotOf(s.trail ?? s.slot) : home, d = s.seg ? T.BS_STEP : s.appear - T.BS_VANISH;
    return { ...base, mode: 'away' as const, from, u: Math.min(1, Math.max(0, 1 - (s.appear - s.t) / d)) };
  }
  const q1 = (s.t - (s.appear + T.BS_STAB1 - BS_POSE_SEC / 2)) / BS_POSE_SEC, q2 = (s.t - (s.appear + T.BS_STAB2 - BS_POSE_SEC / 2)) / BS_POSE_SEC;
  const pose = q2 >= 0 ? 'slash' : 'thrust', q = Math.max(0, Math.min(1, pose === 'slash' ? q2 : q1));
  return { ...base, mode: 'behind' as const, pose, q, since: s.t - s.appear };
}
/** An enemy Backstab has just executed: drawn two frames longer, as a void silhouette on a crimson flash (#228). */
function execNow(uid: number): boolean {
  return S.g.heroes.some(h => h.strike && h.strike.uid === uid && h.strike.exec != null && h.strike.t - h.strike.exec < 0.07);
}
export function heroX(i: number): number {
  if (N().phase === 'exit') return Math.round(exitPose(i).x);   // marching out through the floor's door (#178)
  if (N().phase === 'enter') return Math.round(enterPose(i).x);   // coming in by the door on the left (#210, #211)
  const h = S.g.heroes[i];
  if (!h?.moving || h.from == null) return POS_X[i];
  const k = 1 - h.moving / T.SWAP_SEC, e = k * k * (3 - 2 * k);
  return Math.round(POS_X[h.from] + (POS_X[i] - POS_X[h.from]) * e);
}

// ---- the town (V2, #53; grid doc §6): Ravenhold, the hovered building's halo and card; a service holds its halo
/** The three on the cathedral's steps (#249): what one of them says now, in the town's bubble, or nothing. */
function townParty() {
  const pb = bubbleNow();
  return { say: pb ? { hero: pb.hero, name: pb.name, line: pb.lines.join(' '), age: pb.age } : null };
}
function townView(hov: string | null) {
  const g = S.g, n = N(), build: Record<string, { fx: string[]; says: string[]; cost: number[][] }> = {}, levels: Record<string, number> = {};
  for (const c of CITY) { build[c.id] = { fx: ['', ...c.effect], says: ['', 1, 2, 3].map(l => (l ? buildSays(c, l as number) : '')), cost: c.gold.map((gg, k) => [gg, c.mats[k]]) }; levels[c.id] = g.furniture[c.id] ?? 0; }
  const dark = (['forge', 'appraiser', 'auction'] as const).filter(id => !on(id));   // O3 (#459): a service stands dark until its night
  return { moon: townMoon(), ecl: eclipseNight() ? { altar: relicWaits() } : undefined, locked: townLocked() || undefined, dark: dark.length ? dark : undefined, build, levels, mins: { build: T.COST_FURNITURE_MIN, travel: T.COST_TRAVEL_MIN }, gold: g.gold, souls: g.mats, hover: hov ?? n.svc ?? n.plotHot ?? null, noTip: !hov, runCard: tpCardReady() ? runCardView() : null, bagFull: S.g.bag.length >= S.g.bagSize || undefined };   // (the run card waits for the portal to close, #309)
}

/** The battle area's view, with a still over it when one plays (#256, 6.6): the facade draws the still instead. */
export function buildBattleView(nowMs: number, hov = -1, hovT = 0, pp: PartyPointer = { drag: null, hover: -1 }, treeHov: string | null = null, townHov: string | null = null) {
  const vm = battleView(nowMs, hov, hovT, pp, treeHov, townHov) as Record<string, unknown>, st = N().still;
  // a still (#256), its card waiting to be read (#300): rd is the ▼ (blinking) and the first card's hint; canSkip: a press does something
  if (st) vm.still = { id: st.id, t: st.t, skip: st.skip, B: { ...T.STILL, out: st.skip ?? 1e9 },   // out: the card read (the fade out from there)
    img: stillImage(st.id), card: STILLS[st.id]?.card, canSkip: st.skip == null && st.t >= T.STILL.skipAt, cardH: T.STILL_CARD_H,
    rd: readView(st.rd, st.t, T.STILL.card + T.STILL.cardSec, st.skip != null) };
  if (vm.bar && !st && !vm.fallen) { vm.runBar = runBarView(); vm.cards = cardsView(); }   // run picks: the run bar over the skill bar, the three cards
  return vm;
}
/** The Gaoler's beats as the page draws them (#300): the fade out, the town and the end move to when his card was read
 *  (not read yet: never). */
const readBeats = (B: ThrownBeats, go: number | null) => go == null ? { ...B, out: 1e9, town: 1e9, end: 1e9 } : { ...B, out: go, town: go + (B.town - B.out), end: go + (B.end - B.out) };
/** The Gaoler on the floor (his slot's x), when he stands there. */
const gaolerX = () => { const e = N().enemies.find(q => q.defId === 'bailiff' && q.hp > 0); return e ? (ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[MID_SLOT]).x : null; };
function battleView(nowMs: number, hov = -1, hovT = 0, pp: PartyPointer = { drag: null, hover: -1 }, treeHov: string | null = null, townHov: string | null = null) {
  const g = S.g, n = N();
  const fl = fallenNow(), fB = fl ? beatsOf(fl) : null, fallen = fl ? { kind: fl.kind, t: fl.t, B: fl.kind === 'thrown' ? readBeats(fB as ThrownBeats, fl.go ?? null) : fB, first: fl.first, skip: fl.skip, town: fl.town, floor: fl.floor, items: fl.items, gold: fl.gold, souls: fl.souls, canSkip: fallenSkippable() || thrownWaits() || (fl.kind === 'thrown' && fl.go == null && fl.skip == null && fl.t >= (fB as ThrownBeats).card),   // a wipe (#234, #256); his card, rising or waiting (#300)
    ...(fl.kind === 'thrown' ? { say: thrownSay(fl), boss: fl.boss ? gaolerX() : null, still: stillImage('gaoler_thrown_out'), card: STILLS.gaoler_thrown_out.card, go: fl.go ?? null,
      rd: readView(fl.rd, fl.t, (fB as ThrownBeats).card + (fB as ThrownBeats).cardSec, fl.go != null || fl.skip != null) } : {}) } : null;
  if (n.location === 'town' && n.townTab === 'tree' && !fl) return { tree: treeView(treeHov ?? n.treeSel ?? null) };
  if (n.location === 'town') return { town: { ...townView(townHov), gate: gateNow(), gateOpen: T.GATE_OPEN_SEC, ...(fl ? { runCard: null, noTip: true, hover: null } : {}), glint: null, party: townParty(), chat: townChat, relic: reliquaryView(), tp: tpView() }, fade: Math.max(gateFade(), tpFade(), fleeDark()), fallen };   // Flee (#454): the town fading in after the run-off   // the cathedral's doors opening, the town fading to black (#210)
  // a path taken (#181): the map stays, the taken card lit, and fades to black while the party goes down the stair
  if (n.phase === 'descend' && n.paths) return { paths: pathsView(n.descend?.k ?? -1, 0), fade: Math.min(1, n.phaseT / T.DESCEND_FADE_SEC) };
  if (n.phase === 'mapChoice' && n.paths) return { paths: { ...pathsView(hov, hovT), lit: waitSeen() && !n.tp && waitCue(`map:${n.floor}`, 'aoj'), relic: n.relicUp ? cardsView() : null }, fade: tpFade() };   // RP4: a boss's relic choice over the map   // A2 (0.248.0): the party waits at the stair: the cards' frames blink gold twice   // the town portal (#309): the map fades out on the teleport
  // the party in marching order, front first (#52, 1.6): position 1 is S.g.heroes[0]
  const order = g.heroes.map((h, i) => ({ h, i }));
  const holding = n.phase === 'walk' && (lootHolding() || n.linger > 0);   // the party stays after a fight, or for a rare+ in front of it (#189, #190)
  const dragDx = fl?.kind === 'thrown' && fl.t >= (fB as ThrownBeats).grab ? Math.round(T.THROWN.dragPx * Math.min(1, (fl.t - (fB as ThrownBeats).grab) / T.THROWN.dragSec)) : 0;
  bashTrack(nowMs);
  const bd = bashDutch(nowMs);   // B2 (#493): Dutch's shield slam
  const party = order.map(({ h }, position) => {
    const id = PAGE_ID[h.id];
    // the march out (#178): each hero walks on the stopped floor; at the door he steps up onto its sill and into the dark
    const ex = n.phase === 'exit' ? exitPose(position) : null;
    const en = n.phase === 'enter' ? enterPose(position) : null;   // the way in (#211): out of the doorway's dark, down off its sill
    const sv = h.strike ? strikeView(h, position) : null;   // Backstab (#228): out of the line
    const dpose = downPose(h.id, h.downed, h.dfx?.fell ?? (h.downed ? 99 : null), h.dfx?.rise ?? null, n.fallen ? n.fallen.t : null, position);
    const ip = idlePose(h.id, position, n.phase === 'walk' && !holding, holding || n.phase === 'loot', !!(n.corpses && n.corpses.length), h.downed || !!h.strike || !!ex || !!en);
    const pf = equipFxOf(g.heroes.indexOf(h));   // the equip payoff (#303): a gold flash, the save's first "+N" over him
    const hangPips = h.hang && !h.downed ? h.hang.pips : undefined;   // K2 (#377): the crimson edge while he hangs on
    return { id, hang: hangPips, x: heroX(position) - fleeRun(), walk: fleeRun() > 0 || undefined, ...(pf ? { eqFlash: pf.flash, plus: pf.plus } : {}), ph: PH[id], hp: h.downed ? 0 : h.hp / maxHp(h), down: h.downed, lunge: (h.lunge ?? 0) > 0 && !h.moving ? 3 : 0, swing: (h.swing ?? 0) > 0 && !h.downed ? 1 - h.swing! / (h.swingLen || T.SWING_SEC) : null,
      ...(ip ? ip : {}),
      ...(dpose ? { pose: dpose } : {}),   // a downed hero kneels, a wiped party lies down (D1): where he is in it, or getting up
      ...(dragDx ? { dx: ((ip as { dx?: number } | null)?.dx ?? 0) - dragDx } : {}),   // the Gaoler's turnkeys drag the fallen off (#256)
      ...(sv ? { strike: sv, hide: sv.mode !== 'tell', dy: sv.mode === 'tell' ? 1 : 0 } : {}),
      ...(ex ? { walk: ex.k < 1, fade: ex.k, dy: -Math.round(ex.k * 5), hide: ex.k >= 1 } : {}),
      ...(en ? { walk: en.walking, fade: en.k, dy: -Math.round(en.k * 5), hide: en.k >= 1 } : {}),
      ...(bd && h.id === 'knight' && !h.downed ? { lunge: bd.dx, ...(bd.dy ? { dy: bd.dy } : {}), lean: bd.lean, swing: undefined, shield: bd.shield } : {}) };
  });
  // the enemies: six positions, fodder in two lanes, the boss or the lieutenant behind them. The next pack stands in
  // the corridor ahead, as far right as the party still has to walk (#118); a newcomer runs in from off the right edge
  const pack = n.phase === 'walk' ? n.pack ?? null : null;
  const alert = pack && pack.spot >= 0 && pack.spot < T.PACK_ALERT_SEC ? pack.spot / T.PACK_ALERT_SEC : null;   // the "!": 0 to 1, then gone (#120)
  const wordsAt: Words[] = [];   // what hangs over each one, for the numbers (#559)
  const enemies = (n.phase === 'walk' && !pack ? [] : n.enemies).map((e: Enemy) => {
    const d = ENEMY_BY_ID[e.defId], sl = ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[0];
    const boss = e.boss, lane = sl.lane; let x = sl.x + Math.round(pack?.at ?? 0) + Math.round((e.enter ?? 0) / T.STEP_IN_SEC * Math.max(50, T.PACK_ENTER_X - sl.x));
    if (fl?.kind === 'thrown' && e.defId !== 'bailiff') { const B = fB as ThrownBeats, q = Math.max(0, Math.min(1, (fl.t - B.retreat) / B.retreatSec)); x += Math.round(B.retreatPx * q * q * (3 - 2 * q)); }   // the Gaoler's scene (#256): they step back for the turnkeys
    const fp = foePose(e, nowMs, actOf(n.floor) >= 3), look = fp?.look as string | undefined;
    const rig = !boss && !look ? RIG[e.defId] : undefined;
    const s = boss ? 4 : 3;
    let barY = sl.bar;
    const fly = look && FLY[look] ? FLY[look][lane] ?? 80 : 0;
    if (look && LOOK_DX[look] && e.slot === MID_SLOT) x += LOOK_DX[look];
    if (look) barY = LOOK_BAR[look] ?? (fly ? sl.y - fly - (look === 'cherub' ? 16 : 27) : sl.bar);
    else if (!rig && d) { const h = Math.max(...d.sprite.map(r => r[1] + r[3])) * s; barY = Math.max(66, sl.y - h - (e.defId === 'bat' ? 26 : 8)); }
    const tags: [string, string][] = [];
    if (chainOn(e)) tags.push([`CHAIN ${e.smashN}`, 'crimson']);   // the Gaoler's chain (#255): the number of his Smash, from the third on, first of the two tags
    if (e.shield) tags.push(['SHIELD', 'stone']);
    if (e.enraged) tags.push(['ENRAGED', 'crimson']);
    for (const k of Object.keys(e.marks ?? {})) if ((e.marks as Record<string, number>)[k] > 0 && MARK_TAG[k]) tags.push(MARK_TAG[k]);
    if (e.stunned > 0) tags.push(['STUNNED', 'moon']);
    if (e.hp > 0) wordsAt.push({ x: sl.x, num: sl.bar - (e.boss ? 30 : 12), bar: barY, tags: tags.slice(0, 2).map(([l]) => l), wind: (e.wind ?? 0) > 0 });
    const bb = bashOn(e.uid), bc = bb ? bashClock(bb, nowMs) : null, BF = T.BASH_FX;
    let wind: { label: string; f: number; broke?: number } | null = (e.wind ?? 0) > 0 && e.windMax ? { label: windLabel(e), f: 1 - (e.wind ?? 0) / e.windMax } : null;
    if (wind) lastWind.set(e.uid, { f: wind.f, label: wind.label });
    else {   // #375: a Bash ended it (he braces): the bar breaks and empties
      const lw = lastWind.get(e.uid); if (lw) { lastWind.delete(e.uid); if (e.braced) brokeWind.set(e.uid, { at: nowMs, ...lw }); }
      const b = brokeWind.get(e.uid), k = b ? (nowMs - b.at) / 1000 / 0.45 : 1;
      if (b && k < 1) wind = { label: b.label, f: b.f, broke: k }; else if (b) brokeWind.delete(e.uid);
    }
    let hpShown = Math.max(0, e.hp / (e.maxHp || 1)), drain: number | undefined, bflash = false, lean = 0, knock = 0, eflash = e.flash, tagsShown = tags.slice(0, 2);
    if (bb && bc) {   // B2 (#493): Bash lands at the contact, not at the press
      eflash = 0;
      if (bc.pre) { hpShown = bb.hp0; tagsShown = tagsShown.filter(([l]) => l !== 'STAGGERED' && l !== 'STUNNED'); }
      else {
        bflash = bc.frozen && bc.s < BF.contactSec + BF.flashSec; lean = bashFoeLean(bb, nowMs); knock = bashKnock(bb, nowMs);
        drain = bc.tb < BF.drainHoldSec ? bb.hp0 : hpShown + (bb.hp0 - hpShown) * Math.max(0, 1 - (bc.tb - BF.drainHoldSec) / BF.drainSec);
        if (bc.frozen || bc.tb < 0.02) tagsShown = tagsShown.filter(([l]) => l !== 'STAGGERED' && l !== 'STUNNED');
      }
      if (bb.brk) {
        if (bc.pre) wind = { label: bb.brk.label, f: bb.brk.f };
        else if (bc.frozen) wind = { label: bb.brk.label, f: bb.brk.f, broke: -1 };   // the frozen frame: a crack at the fill line, the name in moon
        else wind = bc.tb < BF.breakSec ? { label: bb.brk.label, f: bb.brk.f, broke: bc.tb / BF.breakSec } : null;
        if (fp && look === 'gaoler') {   // his Smash goes on whirling to the contact; then the ball drops
          const ws = T.BOSS_WINDUP_SEC - 0.3, uc = Math.min(ws - 0.001, bb.brk.u + Math.min(bc.s, BF.contactSec));
          if (bc.pre || bc.frozen) fp.pose = timeline(uc, ws, 0, 0.3, 0.5, 0.8);
          else if (bc.tb < BF.dropSec) fp.pose = { drop: bc.tb, dropW: uc / ws, dropEnd: BF.dropSec };
        }
      }
    }
    const ob = !bb ? bashes.find(q => q.also.some(o => o.uid === e.uid)) : undefined, oc = ob ? bashClock(ob, nowMs) : null;
    if (ob && oc) {   // struck by the same Bash behind the first (#558): his HP, his tags and his flash wait for the contact too
      if (oc.pre) { eflash = 0; hpShown = ob.also.find(o => o.uid === e.uid)!.hp0; tagsShown = tagsShown.filter(([l]) => l !== 'STAGGERED' && l !== 'STUNNED'); }
      else if (oc.s < BF.contactSec + 0.15) eflash = Math.max(eflash ?? 0, BF.contactSec + 0.15 - oc.s);
    }
    lastHpView.set(e.uid, Math.max(0, e.hp / (e.maxHp || 1)));
    return {
      dead: e.hp <= 0 && !execNow(e.uid), exec: execNow(e.uid), boss, lane, x: x + knock + Math.round((boss ? 2 : 4) * Math.max(0, eflash ?? 0) / 0.15), barY, back: lane === 'back', hp: hpShown, drain, bflash, lean, flash: eflash, lunge: (e.lunge ?? 0) > 0 ? 3 : 0, ph: (e.uid % 7) * 0.9,   // #192: knocked back while it flashes
      rig: rig?.rig, o: rig?.o, px: rig || look ? null : d?.sprite, s, bodies: e.per ? bodies(e) : 1, fly: look ? fly : e.defId === 'bat', tags: tagsShown, wind,
      ...(fp ?? {}), n: e.uid % 4,
      ahead: !!pack, alert,   // coming up: no HP bar; as it sees the party, a red "!" pops over its head for a moment
    };
  });
  // the fallen (#154): crumbling (k 0 to 1 over DEATH_SEC), then their pile, fading after CORPSE_SEC (fade 0 to 1)
  const corpses = (n.corpses ?? []).map(c => {
    const ct = Math.max(0, c.t - corpseHold(c, nowMs));   // killed by a Bash: it stands to the contact (#558)
    const look = c.defId === 'bat' ? (c.look ?? 'ironwing') : LOOK[c.defId], sl = ENEMY_SLOTS[c.slot] ?? ENEMY_SLOTS[0];
    let x = sl.x + (look && LOOK_DX[look] && c.slot === MID_SLOT ? LOOK_DX[look] : 0) - Math.round(c.dx), fly = look && FLY[look] ? FLY[look][sl.lane] ?? 60 : 0;
    if (c.body != null) { x += (c.body % 2) * 16 - 8 + (c.body >> 1) * 6; fly += (c.body % 2) * 14 - (c.body >> 1) * 10; }   // its place in the swarm (foes.js cherubAt)
    return { look: actOf(n.floor) >= 3 && (look === 'hollow' || look === 'guardian') ? 'revenant' : look ?? 'hollow', x, lane: sl.lane, back: sl.lane === 'back', boss: c.boss, fly, n: c.uid % 4, seed: c.uid,
      k: Math.min(1, ct / T.DEATH_SEC), fade: Math.max(0, Math.min(1, (c.t - T.CORPSE_SEC) / T.CORPSE_FADE_SEC)), age: ct };
  }).filter(c => c.x > -80 && c.x < 420);
  // floating numbers and effects: the systems place them on the grid (core/arena.ts)
  const fxAge = (f: { t: number }) => (1 - f.t) / 1.2;   // a floater runs down from 1 at 1.2 a second (meters.ts)
  const bpre = bashes.filter(b => bashClock(b, nowMs).pre);   // B2 (#493): a Bash's numbers wait for its contact
  const floaters = n.fx.filter(f => !bpre.some(b => [b, ...b.also].some(q => Math.abs(f.x - q.x) < 40) && fxAge(f) <= bashClock(b, nowMs).s + 0.05)).filter(f => !saidByTag(f, wordsAt)).map(f => ({ text: f.text, x: f.x, y: f.y + numberShift(f, wordsAt), idx: colorIdx(f.color), big: f.text.endsWith('!') || /^-\d/.test(f.text) && bashes.some(b => Math.abs(f.x - b.x) < 12 && Math.abs(fxAge(f) - (nowMs - b.at) / 1000) < 0.08) }));
  const vfx = n.vfx.filter(v => !(v.kind === 'bash' && bashes.length)).map(v => ({ kind: v.kind, x: v.kind === 'chain' ? heroX(0) + 6 : v.x, y: v.kind === 'ward' ? 196 : v.y, x2: v.x2, y2: v.y2, k: v.t / v.dur, age: v.t, dur: v.dur, sd: Math.floor(v.seed * 100000), fy: ENEMY_SLOTS.find(sl => sl.x === v.x)?.y ?? FLOOR_Y }));   // #193: its age, seed and floor for the skills' own   // the Hook's chain follows the hooked hero
  const dim = fl ? Math.min(1, fl.t / 1.2) : 0;   // fallen (#234): the pillars fade, the crypt keeps them
  const loot = n.floorLoot.map(l => ({ id: l.entry.id, x: l.x, y: FLOOR_Y, r: rarOf(l.entry), name: l.entry.kind === 'item' && l.entry.item.asc ? '' : entryName(l.entry), age: l.t, idx: RARITY_IDX[rarOf(l.entry)] ?? 'stone', dim,
    hold: l.hold ? { k: l.hold.left / l.hold.max, left: l.hold.left, brk: T.LOOT_HOLD_BREAK_SEC, lit: waitSeen() && waitCue(`loot:${l.entry.id}`, 'aoj') } : null,   // A2 (0.248.0): it holds the walk: its bar's frame blinks gold twice
    air: landed(l) ? null : { k: (l.t - (l.spill ?? 0)) / T.GOBLIN_SPILL_FLY } }));   // #189: take it by hand; #245: still in the air out of a goblin's sack (k < 0: still in it)
  const goldPiles = n.floorGold.map(p => ({ id: p.id, x: p.x, y: FLOOR_Y, tier: pileOf(p.amount), name: `${p.amount} gold`, t: p.t }));   // #219: gold on the floor
  // #477: the refused drop's "Bag full", flying up over its name (it follows the drop as the floor moves)
  const bf = n.bagNopeFly, bagFly = bf ? { x: n.floorLoot.find(l => l.entry.id === bf.id)?.x ?? bf.x, k: Math.min(1, bf.t / T.LOOT_NOPE_FLY_SEC), id: bf.id } : null;
  const gone = n.lootGone.map(g => ({ x: g.x, y: FLOOR_Y, r: g.r, kind: g.kind, k: g.t / (g.kind === 'gutter' ? T.LOOT_GUTTER_SEC : T.LOOT_SINK_SEC) }));
  const flies: { text: string; x: number; y: number; idx: string }[] = [];   // the old names flying up from the looter's feet (#49): gone with #189, the item itself flies
  // the corner
  const step = Math.floor((n.flow + 1e-6) / T.FLOW_GLOW_STEP);
  if (step > flowStep && n.flow > T.FLOW_MIN + 0.01) flowGlowUntil = nowMs + T.FLOW_GLOW_SEC * 1000;
  flowStep = step;
  const map = n.floorMap === 'plain' ? '' : ` · ${MAP_INFO[n.floorMap].name.toLowerCase()}`;
  const boss = n.floor % T.CHECKPOINT_EVERY === 0 ? ' · boss floor' : '';
  const corner = {
    where: `${placeOf(n.floor)} · floor ${n.floor}${boss}`, rooms: roomPips(), fuelCarry, mapName: map,   // #453: the rooms as pips (the map's name went: no room on the line)
    flow: n.flow.toFixed(1), flowBar: (n.flow - T.FLOW_MIN) / (T.FLOW_MAX - T.FLOW_MIN), flowGlow: nowMs < flowGlowUntil, flowTip: flowTip(), noFlow: !on('flow'),
    stake: fl ? '' : stakeLabel(), stakeTip: fl ? '' : stakeTip(),   // #258: the portal plate is gone from the floor; what a wipe would lose stays in sight
  };
  const bar = barView(order.map(o => o.h));
  (bar as Record<string, unknown>).twist = g.heroes.flatMap((h, hi) => [1, 2, 3].filter(sl => twisted(h.id, sl)).map(sl => `${hi},${sl}`));   // run picks: a twisted skill's moss dot
  // a drag: the portrait lifts under the pointer, rings under both heroes, the target's portrait gets the gold frame
  const drag = pp.drag ? { id: PAGE_ID[g.heroes[pp.drag.from]?.id ?? 'knight'], x: pp.drag.x, y: pp.drag.y, rings: [heroX(pp.drag.from), ...(pp.drag.over >= 0 && pp.drag.over !== pp.drag.from ? [heroX(pp.drag.over)] : [])] } : null;
  if (pp.drag && pp.drag.over >= 0 && pp.drag.over !== pp.drag.from) (bar as { dropOn: number }).dropOn = pp.drag.over;
  // the floor's door (#178): in the corridor once the last fight is done; it swings open as the scroll stops
  // (k: how far it has come, 0 to 1; still: how far it has to go, so the page knows where the floor will stop)
  const door = n.door ? { x: Math.round(n.door.x), open: n.phase === 'exit' ? Math.min(1, n.phaseT / T.DOOR_OPEN_SEC) : 0,
    k: n.door.x0 > T.DOOR_X ? (n.door.x0 - n.door.x) / (n.door.x0 - T.DOOR_X) : 1, still: n.door.x - T.DOOR_X } : null;
  let markLine = heavyMarks(party as Record<string, unknown>[]);   // #375: before the hit, who it will hit (drawn from the wind-up's own state)
  for (const b of bashes) if (b.brk) {   // B2 (#493): a broken Smash: its rings stay to the contact, then collapse
    const c = bashClock(b, nowMs), k = c.pre || c.frozen ? 0 : c.tb / T.BASH_FX.ringsSec; if (k >= 1) continue;
    const up = party.filter((_, i) => !g.heroes[i].downed && !g.heroes[i].strike && (!(n.taunt > 0) || g.heroes[i].id === 'knight')) as Record<string, unknown>[];
    for (const p of up) p.mark = { f: b.brk.f, b: 1, ward: false, shrink: k };
    markLine = k === 0 && up.length > 1 ? { x0: Math.min(...up.map(p => p.x as number)), x1: Math.max(...up.map(p => p.x as number)), b: 1 } : null;
  }
  const juice = juiceView();
  juice.heavies.forEach(hv => {   // #375: on the hit: his flash held, a recoil, the lost chunk of his bar pale, then draining
    const m = party[S.g.heroes.findIndex(h => h.id === hv.hid)] as Record<string, unknown> | undefined, H = T.HEAVY;
    if (!m) return;
    m.heavy = { age: hv.age, answered: hv.answered, nodmg: hv.nodmg };
    if (hv.nodmg) return;
    m.hurt = hv.age < H.flashSec ? 1 : Math.max(Number(m.hurt ?? 0), 1 - (hv.age - H.flashSec) / 0.1);
    if (hv.age < H.recoilSec) m.x = (m.x as number) - Math.round((hv.answered ? H.answeredPx : H.recoilPx) * Math.sin(Math.PI * hv.age / H.recoilSec));   // away from the enemy
    const cur = Number(m.hp); m.drain = hv.age < H.drainHoldSec ? hv.hp0 : cur + (hv.hp0 - cur) * Math.max(0, 1 - (hv.age - H.drainHoldSec) / H.drainSec);
  });
  juice.casts.forEach(c => { const m = party[c.hero] as Record<string, unknown> | undefined; if (m && c.age < 0.26) { m.cast = 1 - c.age / 0.26; m.castIdx = c.idx; } });   // his flare
  juice.heals.forEach(c => { const m = party[c.hero] as Record<string, unknown> | undefined; if (m) m.heal = Math.max(Number(m.heal ?? 0), 1 - c.k); });   // healed: he flashes (#193)
  for (const j of N().juice ?? []) if (j.kind === 'pip' && !j.enter && j.t < 0.1) { const m = party[j.hero ?? 0] as Record<string, unknown> | undefined; if (m) m.x = (m.x as number) - 1; }   // K2 (#377): a pip breaks, a 1 px stagger
  juice.hurts.forEach(c => { const m = party[c.hero] as Record<string, unknown> | undefined; if (m && c.k < 0.4) { m.hurt = 1 - c.k / 0.4; m.x = (m.x as number) - Math.round(3 * (1 - c.k / 0.4)); } });   // red, knocked back
  (bar as Record<string, unknown>).press = juice.casts.filter(c => c.slot != null && c.age < 0.34).map(c => ({ hero: c.hero, slot: c.slot, k: c.age / 0.34, ult: c.ult }));
  // the door they came in by (#210, #211): opening as the floor fades in (the great door is open already, from town),
  // shutting once the walk begins, then going away with the corridor
  const e = n.entry, entry = e ? { x: Math.round(e.x), big: e.big, cam0: e.cam0 * 0.7, x0: e.x0, gone: T.ENTRY_GONE_X,
    open: e.shut >= 0 ? Math.max(0, 1 - e.shut / (e.big ? T.ENTRY_SHUT_SEC : T.ENTRY_SHUT_SMALL_SEC)) : e.big ? 1 : Math.min(1, n.phase === 'enter' ? n.phaseT / T.ENTRY_OPEN_SEC : 1) } : null;
  // the front layer goes see-through (#214): in a fight, and while the party stands for loot or a curio
  const see = n.phase === 'battle' || n.phase === 'loot' || n.phase === 'curio' || holding;
  const pb = bubbleNow();   // what the party says (#249): over the speaker, one at a time
  const bubble = pb ? { x: heroX(pb.index), name: pb.name, idx: HERO_IDX[pb.hero] ?? 'moon', lines: pb.lines, age: pb.age, left: pb.sec - pb.age, down: pb.down } : null;
  // the name tags (#249): over every hero while the party walks or stops, not in a fight, not over the one speaking; Dutch's too since #374
  // (Paweł, 2026-12-20: its absence read as a bug; reverses party-voices §6)
  const tags = n.phase === 'walk' || n.phase === 'loot' ? order.map(({ h }, position) => ({ h, position })).filter(({ h, position }) => !h.strike && !(pb && pb.hero === h.id) && !(n.phase === 'walk' && n.pack && n.pack.spot >= 0 && n.pack.spot < T.PACK_ALERT_SEC) && position >= 0)
    .map(({ h, position }) => ({ x: heroX(position), name: HERO_NAME[h.id], idx: HERO_IDX[h.id] ?? 'moon', down: h.downed })) : [];
  const dpos = (n.floor - 1) % T.CHECKPOINT_EVERY;   // #456: the floor's place in its act (the boss floor last); the next act starts light
  const dark = { k: T.DARK_STEPS[dpos] ?? 0, vig: T.DARK_VIGNETTE[dpos] ?? 0 };
  // Flee (#454): the plate under the corner, its window, the run-off's dark
  const fw = fleeWhy();
  const lit = n.turned != null && !fw && n.phase === 'battle' && n.enemies.some(e => e.hp > 0) ? Math.max(0, n.threat - n.turned) : undefined;   // K4 (#531): the fight turned, FLEE lights gold till it ends (its age: the blink)
  const fleePlate = fleeShown() ? { off: !!fw, lit, blink: T.FLEE_LIT_BLINK, tip: fw && fw !== 'Not now.' ? `Flee\n${fw}` : 'Flee\nRun home now. What you found on this floor stays behind.' } : null;
  const fleeWin = n.flee ? (() => {
    const L = fleeLoss(), cells = L.items.map(e => cellOf(e));
    const earlier = L.earlier.length ? `Floor${L.earlier.length > 1 ? 's' : ''} ${L.earlier.length > 1 ? L.earlier.slice(0, -1).join(', ') + ' and ' + L.earlier[L.earlier.length - 1] : L.earlier[0]} come${L.earlier.length > 1 ? '' : 's'} home with you.` : 'Nothing else is in this run yet.';
    return { t: n.flee.t, grace: L.grace, cells, gold: L.gold, earlier, shards: S.g.bag.filter(e => e.kind === 'shard').length };
  })() : null;
  return { ecl: eclipseView(), relic: relicView(), dark, bashFx: bashFxView(nowMs), fleePlate, fleeWin, fleeK: fleeDark(), markLine, fallen, bubble, bossSay: n.bossSay ? { x: n.bossSay.x, text: n.bossSay.text, age: n.bossSay.t } : null, tags, mode: n.phase, cam: n.walkScroll * 0.7, walking: n.phase === 'walk' && !holding, tileset: tilesetOf(n.floor), see, door, entry, gone, lootFlights: lootFlightsView(), goldPiles, goldFlights: goldFlightsView(), grab: T.LOOT_GRAB_HALF, juice, fade: n.fadeIn ? n.fadeIn / T.FLOOR_FADE_SEC : 0, party, enemies, corpses, floaters, vfx, loot, bagFly, flies, corner, buffs: buffList(), curio: curioView(), goblin: goblinView(), bar,
    drag, heroCard: !pp.drag && pp.hover >= 0 ? heroCard(pp.hover) : null, discard: fieldPtr.zone && panelPtr.lift ? { hot: fieldPtr.hot } : null };   // no veil over the fight (Paweł: the tutorial teaches it); the field only goes quiet
}

// ---- the hit feel (#192): the moments the rules logged (systems/battle.ts juice()), for the page; the shake and the
// hit-stop for the renderer
/** The party's idling (#249), drawn only: Hudzor hops at a stop and now and then runs a step ahead and back, Hixx crouches
 *  over the fallen while the party stands, Arkbishop sits at a stop longer than two seconds, and when a boss goes down they
 *  all hop. Nothing here moves the formation or touches the rules: an offset on the picture, from the clock. */
function idlePose(id: string, position: number, walking: boolean, stopped: boolean, corpses: boolean, off: boolean): { dx?: number; dy?: number; b?: number } | null {
  if (off || (S.g.night?.phase !== 'walk' && S.g.night?.phase !== 'loot')) return null;
  const now = performance.now() / 1000, hop = (k: number) => k >= 0 && k <= 1 ? -Math.round(Math.sin(k * Math.PI) * 3) : 0;
  const bk = now - emote.bossAt / 1000;
  if (bk >= 0 && bk < 1.6) return { dy: hop((bk + position * 0.12) % 0.8 / 0.5) };   // boss down: all three hop
  const ph = position * 3.7;
  if (id === 'mage') {
    if (walking) { const k = ((now + ph) % 23) / 2.4; return k <= 1 ? { dx: Math.round(Math.sin(k * Math.PI) * 9) } : null; }   // runs a step ahead and back
    const q = (now + ph) % 11; return { dy: hop(q / 0.5) + hop((q - 0.6) / 0.5) };   // two hops at a stop
  }
  if (id === 'rogue' && stopped && corpses && ((now + ph) % 14) < 6) return { b: 3 };   // crouched over the fallen
  if (id === 'healer' && stopped && ((now + ph) % 30) > 2 && ((now + ph) % 30) < 14) return { b: 5 };   // sits once the stop is a while
  return null;
}
// ---- Bash's feel (#493, #558; spec claude/loot-night-bash-juice.md): drawn only, from the juice the rules log at the
// press (the cast, the 'bash' blow). The rules hit at once; the picture plays the wind-up and the charge first and lands at contactSec:
// until then the target shows its HP, its wind-up and no flash, then the freeze, the flash, the star, the sparks, the shake, the
// knock-back, and a broken wind-up's shards. Never touches a rule or the dice.
interface BashFx { at: number; uid: number; boss: boolean; hp0: number; x: number; brk: { f: number; label: string; u: number } | null; seed: number; lift: number; also: { uid: number; x: number; hp0: number }[] }
const bashSeen = new WeakSet<object>(), bashHeld = new WeakMap<object, number>(), lastHpView = new Map<number, number>();
let bashes: BashFx[] = [], bashN = 0;
function bashClock(b: BashFx, nowMs: number) {
  const B = T.BASH_FX, s = (nowMs - b.at) / 1000, hs = reducedMotion() ? 0 : b.boss ? B.stopBossSec : B.stopSec;
  return { s, pre: s < B.contactSec, frozen: s >= B.contactSec && s < B.contactSec + hs, tb: s - B.contactSec - hs, hs };
}
const easeQ = (k: number) => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), easeO = (k: number) => k <= 0 ? 0 : k >= 1 ? 1 : 1 - (1 - k) * (1 - k);
/** New Bash casts in the rules' juice: who it hit, his HP before it, whether it broke his wind-up (he braced, his bar just ended). */
function bashTrack(nowMs: number) {
  const n = N(), ki = S.g.heroes.findIndex(h => h.id === 'knight'), all = n.juice ?? [];
  for (const j of all) {
    if (bashSeen.has(j)) continue; bashSeen.add(j);
    if (j.kind !== 'cast' || j.hero !== ki || j.slot !== 1) continue;
    const hit = all.find(q => (q.kind === 'hit' || q.kind === 'crit') && q.fx === 'bash' && Math.abs(q.t - j.t) < 0.05);
    const e = hit ? n.enemies.find(q => slotX(q) === hit.x) : undefined;
    const boss = !!e?.boss || !!hit && (n.corpses ?? []).some(q => q.boss && slotX(q) === hit.x && Math.abs(q.t - j.t) < 0.05);   // a killing blow: he is off the enemies already
    const lw = e ? lastWind.get(e.uid) : undefined, broke = !!e && !!lw && e.braced && !((e.wind ?? 0) > 0);
    bashes.push({ at: nowMs - j.t * 1000, uid: e?.uid ?? -1, boss, hp0: e ? lastHpView.get(e.uid) ?? e.hp / (e.maxHp || 1) : 1, x: hit?.x ?? heroX(0) + 50,
      brk: broke && e ? { f: lw!.f, label: lw!.label, u: (e.windMax ?? 0) - (prevWind.get(e.uid) ?? 0) } : null, seed: (bashN++ * 0.6180339887) % 1, lift: hit ? bashLift(hit.x) : 0,
      also: all.filter(q => q !== hit && (q.kind === 'hit' || q.kind === 'crit') && q.fx === 'bash' && Math.abs(q.t - j.t) < 0.05).map(q => { const o = n.enemies.find(w => slotX(w) === q.x); return { uid: o?.uid ?? -1, x: q.x, hp0: o ? lastHpView.get(o.uid) ?? 1 : 1 }; }) });   // Cleaving Bash, Shield Throw, Halo-Breaker
    if (broke && e) brokeWind.delete(e.uid);
  }
  bashes = bashes.filter(b => (nowMs - b.at) / 1000 < T.BASH_FX.endSec);
}
// The words over an enemy (#559, #564, Paweł 2026-12-22): a mark (STAGGERED, CHILLED, JUDGED, TAUNTED) is said once, by the tag that stays (the
// floating word only when two other tags keep it out), and what flies up over an enemy, the damage number first, flies clear of its tags: above them, or, on a boss whose bar hangs
// high, under his bar. Settled the first time the number is drawn, so it never jumps. Drawn only.
type Words = { x: number; num: number; bar: number; tags: string[]; wind: boolean };
const shifts = new WeakMap<object, number>(), FLOAT_RISE = 25, FLOAT_H = 9, FLOAT_TOP = 62;   // num: where battle.ts starts his numbers (enemyNumY); px one rises in its life, its height, the highest it may start
const over = (f: { x: number }, w: Words[]) => w.find(q => Math.abs(f.x - q.x) <= 7);
const MARK_WORDS = new Set(Object.values(MARK_TAG).map(([l]) => l)), tagSaid = new WeakMap<object, boolean>();
function saidByTag(f: { x: number; text: string }, w: Words[]): boolean {   // settled the first time it would be drawn: a mark spent a moment later never brings its word back
  if (!MARK_WORDS.has(f.text)) return false;
  let d = tagSaid.get(f); if (d == null) tagSaid.set(f, d = !!over(f, w)?.tags.includes(f.text)); return d;
}
function numberShift(f: { x: number }, w: Words[]): number {   // everything over one enemy moves together, so SHIELD BROKEN! stays 10 px over the number
  let d = shifts.get(f); if (d != null) return d;
  const q = over(f, w); d = 0;
  if (q?.tags.length) {
    const top = q.bar - 10 * q.tags.length - (q.wind ? 13 : 0), up = top - FLOAT_H;
    if (q.num + FLOAT_H > top && q.num - 10 - FLOAT_RISE < q.bar + 6) d = up >= FLOAT_TOP ? up - q.num : Math.max(0, q.bar + 16 + FLOAT_RISE - q.num);
  }
  shifts.set(f, d); return d;
}
const slotX = (q: { slot: number }) => (ENEMY_SLOTS[q.slot] ?? ENEMY_SLOTS[0]).x;
/** #558: a killing Bash: the body (a swarm's lost one too) stands until the shield has hit it and the freeze is over. Seconds, settled
 *  the first time the corpse is drawn. */
function corpseHold(c: { slot: number; t: number }, nowMs: number): number {
  let d = bashHeld.get(c);
  if (d == null) { const b = bashes.find(q => (q.x === slotX(c) || q.also.some(o => o.x === slotX(c))) && Math.abs(c.t - (nowMs - q.at) / 1000) < 0.06); bashHeld.set(c, d = b ? T.BASH_FX.contactSec + bashClock(b, nowMs).hs : 0); }
  return d;
}
/** A flyer hangs over his head: he leaps at it, this far off the floor, so the shield still meets it (#558). */
function bashLift(x: number): number {
  const n = N(), e = n.enemies.find(q => slotX(q) === x) ?? (n.corpses ?? []).find(q => slotX(q) === x && q.t < 0.06); if (!e) return 0;
  const look = e.defId === 'bat' ? (e as { look?: string }).look ?? 'ironwing' : LOOK[e.defId], sl = ENEMY_SLOTS[e.slot] ?? ENEMY_SLOTS[0], fly = look && FLY[look] ? FLY[look][sl.lane] ?? 60 : 0;
  return fly ? Math.max(0, FLOOR_Y - T.BASH_FX.shieldUpPx - (sl.y - fly)) : 0;
}
const bashOn = (uid: number) => bashes.filter(b => b.uid === uid).pop();
const dutchHome = () => heroX(Math.max(0, S.g.heroes.findIndex(h => h.id === 'knight')));   // after a swap he may stand further back
/** How far Dutch charges: the shield's face ends bitePx inside the target's near edge, whoever he hits and wherever he stands. */
const bashReach = (b: BashFx) => { const B = T.BASH_FX; return Math.max(8, Math.round(b.x - (b.boss ? B.edgeBossPx : B.edgePx) + B.bitePx - (dutchHome() + B.reachPx + B.shieldAheadPx + Math.round(B.chargeLean / 2)))); };
/** Dutch in a Bash: pulled back and coiled, the charge to the target, held against it through the freeze, eased back. lean: px at his head. */
function bashDutch(nowMs: number): { dx: number; dy: number; lean: number; shield: { dx: number; dy: number } } | null {
  const b = bashes[bashes.length - 1]; if (!b) return null;
  const B = T.BASH_FX, c = bashClock(b, nowMs), L = bashReach(b), A = B.shieldAheadPx;
  if (c.s < B.windSec) return { dx: -B.pullPx, dy: 0, lean: B.pullLean, shield: { dx: -2, dy: -3 } };
  if (c.pre) { const k = (c.s - B.windSec) / (B.contactSec - B.windSec); return { dx: Math.round(-B.pullPx + (L + B.pullPx) * k), dy: -Math.round(b.lift * k), lean: B.chargeLean, shield: { dx: A, dy: 0 } }; }
  if (c.frozen || c.tb < B.holdSec) return { dx: L, dy: -b.lift, lean: B.chargeLean, shield: { dx: A, dy: 0 } };
  const k = easeQ((c.tb - B.holdSec) / B.backSec);
  const fall = Math.min(1, (c.tb - B.holdSec) / B.landSec);   // a leap comes down faster than he backs off
  return k >= 1 ? null : { dx: Math.round(L * (1 - k)), dy: -Math.round(b.lift * (1 - fall * fall)), lean: B.chargeLean * (1 - k) * (1 - k), shield: { dx: Math.round(A * (1 - k)), dy: 0 } };
}
/** The target's knock-back (a stumble when Bash broke a boss's wind-up), in px away from the party. */
function bashKnock(b: BashFx, nowMs: number): number {
  const B = T.BASH_FX, c = bashClock(b, nowMs); if (c.pre || c.frozen) return 0;
  const st = !!b.brk || b.boss, P = st ? B.stumblePx : B.knockPx, out = st ? B.stumbleSec : B.knockSec, hold = st ? B.stumbleHoldSec : B.knockHoldSec, back = st ? B.stumbleBackSec : B.knockBackSec;
  if (c.tb < out) return Math.round(P * easeO(c.tb / out));
  if (c.tb < hold) return P;
  return Math.round(P * (1 - easeQ((c.tb - hold) / back)));
}
/** The target thrown back from its feet: bent hard through the freeze, then swaying while it is Staggered. Px at 60 px up. */
function bashFoeLean(b: BashFx, nowMs: number): number {
  const B = T.BASH_FX, c = bashClock(b, nowMs), P = b.boss ? B.foeLeanBoss : B.foeLean; if (c.pre) return 0;
  if (c.frozen) return P * 0.7;
  const up = easeQ(c.tb / 0.4), sway = c.tb < B.knockHoldSec ? Math.sin(c.tb * 9) * B.foeSway * (1 - c.tb / B.knockHoldSec) : 0;
  return P * (1 - up) + sway * up;
}
/** The impact's pieces for the page, from the press on (pre: the charge's streaks). */
function bashFxView(nowMs: number) {
  return bashes.map(b => { const c = bashClock(b, nowMs), B = T.BASH_FX; return { x: b.x, edge: b.boss ? B.edgeBossPx : B.edgePx, home: dutchHome(), fy: ENEMY_SLOTS.find(sl => sl.x === b.x)?.y ?? FLOOR_Y, boss: b.boss, pre: c.pre, lift: b.lift, dash: c.pre && c.s >= B.windSec, tb: Math.max(0, c.tb), frozen: c.frozen, seed: b.seed, brk: !!b.brk, dim: c.frozen && !reducedMotion() ? B.dimBg : 1,
    knock: bashKnock(b, nowMs), starSec: B.starSec, starPx: b.boss ? B.starBossPx : B.starPx, ringSec: B.ringSec, sparks: b.boss ? B.sparksBoss : B.sparks, chips: b.boss ? B.chipsBoss : B.chips, dust: b.boss ? B.dustBoss : B.dust }; });
}
const HERO_IDX: Record<string, string> = { knight: 's6', rogue: 'copper', mage: 'arcane', healer: 'g6' };
function juiceView() {
  const n = N(), all = n.juice ?? [];
  const impacts = all.filter(j => j.kind === 'hit' || j.kind === 'crit' || j.kind === 'hurt').filter(j => !(j.fx === 'bash' && bashes.length)).map(j => ({ kind: j.kind, fx: j.fx ?? 'slash', x: j.x, y: j.y, k: j.t / j.dur, age: j.t, power: j.power, seed: j.seed }));
  const casts = all.filter(j => j.kind === 'cast' || j.kind === 'ult').map(j => {
    const h = S.g.heroes[j.hero ?? 0];
    return { hero: j.hero ?? 0, id: h?.id ?? 'knight', slot: j.slot, ult: j.kind === 'ult', x: j.noIcon ? j.x : heroX(j.hero ?? 0), k: j.t / j.dur, age: j.t, label: j.label ?? '', idx: HERO_IDX[h?.id ?? 'knight'] ?? 'moon', power: j.power, seed: j.seed };
  });
  const hurts = all.filter(j => j.kind === 'hurt').map(j => ({ hero: j.hero ?? 0, k: j.t / j.dur }));
  const heals = all.filter(j => j.kind === 'heal').map(j => ({ hero: j.hero ?? 0, k: j.t / j.dur }));   // #193: the healed flash
  const heavies = all.filter(j => j.kind === 'heavy').map(j => ({ hid: j.hid ?? '', age: j.t, hp0: j.hp0 ?? 0, wide: !!j.wide, answered: j.answered ?? null, nodmg: !!j.nodmg }));   // #375
  let shake = 0, stop = 0;
  const H = T.HEAVY, still = reducedMotion(), ki = S.g.heroes.findIndex(h => h.id === 'knight'), nowMs = performance.now();
  for (const b of bashes) {   // B2 (#493): the freeze at the contact and the shake after it, in whole px; none with reduced motion
    if (still) break;
    const c = bashClock(b, nowMs), B = T.BASH_FX, amp = b.boss ? B.shakeBossPx : B.shakePx, sec = b.boss ? B.shakeBossSec : B.shakeSec;
    if (c.frozen) { stop = Math.max(stop, c.hs - (c.s - B.contactSec)); shake = Math.max(shake, amp); }
    else if (!c.pre && c.tb < sec) shake = Math.max(shake, amp * (1 - c.tb / sec) ** 2);
  }
  for (const j of all) {
    if (j.kind === 'cast' && j.hero === ki && j.slot === 1) continue;   // Bash's press: no hit-stop of its own (its freeze is at the contact)
    if (j.kind === 'heavy') {   // #375: whole grid px, decaying; an answered hit 1 px at most; Hook and Shove shake like a one-hero hit, no hit-stop
      if (still) continue;
      const a = j.answered ? H.answeredPx : j.wide ? H.shakeWide : H.shakeOne;
      if (j.t < H.shakeSec) shake = Math.max(shake, a * (1 - j.t / H.shakeSec));
      if (!j.nodmg && !j.answered && j.t < H.stopSec) stop = Math.max(stop, H.stopSec - j.t);
      continue;
    }
    const a = T.SHAKE_PX[j.kind] ?? 0; if (a && j.t < T.SHAKE_SEC) shake = Math.max(shake, a * (1 - j.t / T.SHAKE_SEC));
    const s = T.HITSTOP_SEC[j.kind] ?? 0; if (s && j.t < s) stop = Math.max(stop, s - j.t);
  }
  return { impacts, casts, hurts, heals, heavies, shake, stop };
}
/** The card over a hovered hero (grid doc §5d; #318): his name and class, his two bonuses, his spot. */
function heroCard(i: number) {
  const h = S.g.heroes[i];
  if (!h) return null;
  return { x: heroX(i), lines: [['h', HERO_NAME[h.id]], ['c', HERO_CLASS[h.id]], ...zoneLines(h)] as [string, string][] };   // name, then the class in its colour (cast of 2026-11-27)
}

/** #375: the floor marks of a heavy move's wind-up, truthful: who the rule will hit when the bar ends. Taunt slides them onto Dutch
 *  only if it will still be up then; a Ward's colour only if it will still be up then. Hook and Shove ignore both. The pulse's phase
 *  is the integral of a rate rising from RING_HZ[0] to [1] over the bar, so it speeds up smoothly. Returns Smash's floor line. */
function heavyMarks(party: Record<string, unknown>[]): { x0: number; x1: number; b: number } | null {
  const n = N(), hs = S.g.heroes, knight = hs.find(h => h.id === 'knight'), xs: number[] = [], [h0, h1] = T.HEAVY.ringHz;
  let lb = 1;
  for (const e of n.enemies) {
    if (e.hp <= 0 || !((e.wind ?? 0) > 0) || !e.windMax) continue;
    const mv = moveOf(e) ?? '';
    if (!['slam', 'evict', 'hook', 'shove'].includes(mv)) continue;
    const w = e.wind!, f = 1 - w / e.windMax, hit = mv === 'slam' || mv === 'evict';
    const taunt = hit && !!knight && !knight.downed && n.taunt >= w, ward = hit && n.ward >= w;
    const up = hs.filter(h => !h.downed && !h.strike);
    let tg: Hero[] = [];
    if (mv === 'slam') tg = taunt ? [knight!] : up;
    else if (mv === 'evict') { let v = hs[e.evict ?? 0]; if (!v || v.downed || v.strike) v = [...up].sort((a, b) => a.hp / maxHp(a) - b.hp / maxHp(b))[0]; tg = taunt ? [knight!] : v ? [v] : []; }
    else if (hs.length > 1) tg = [mv === 'hook' ? hs[hs.length - 1] : hs[0]];
    const cyc = e.windMax * (h0 * f + (h1 - h0) * f * f / 2), b = 0.5 + 0.5 * Math.cos(2 * Math.PI * cyc);
    for (const h of tg) { const p = party[hs.indexOf(h)]; if (!p) continue; p.mark = { f, b, ward }; if (mv === 'slam' && tg.length > 1) { xs.push(p.x as number); lb = b; } }
  }
  return xs.length > 1 ? { x0: Math.min(...xs), x1: Math.max(...xs), b: lb } : null;
}
/** The Gaoler's chain shows from his CHAIN_FROM-th Smash (#255). */
const chainOn = (e: Enemy) => { const f = bossFight(e.defId); return !!f && (e.smashN ?? 0) >= f.smash.chainFrom; };
function windLabel(e: Enemy): string {
  const m = moveOf(e) ?? '';
  const base = MOVE_LABEL[m] ?? 'Wind-up';
  if (m === 'slam' && chainOn(e)) return `${base} x${e.smashN}`;   // "Smash x3" (#255)
  if (m === 'evict' && e.evict != null) return `${base} · position ${e.evict + 1}`;   // EXECUTE names a position (#52, 1.6)
  if (m === 'hook') return `${base} · position ${S.g.heroes.length}`;
  if (m === 'shove') return `${base} · position 1`;
  return base;
}

// buffs, right to left from the top-right corner (grid doc §5)
const buffList = statusList;   // the status row's entries (#430): render/statusView.ts

// the curio's parchment card in the band, its two choices (the page's layout: 85 x 20 buttons)
// The curio's look (#131, the v2 redesign: each drawn in code, render/page/curios.js): which one, its stage (picking,
// sneaking), what was chosen and how it went, and the seconds since (the choice's moment is animated briefly).
let curioDoneOf: unknown = null, curioDoneAt = 0;
function curioLook(at: { id: string; done?: string; out?: string } | null | undefined, stage: string | null, k: number) {
  if (!at) return {};
  const key = at.done ? at : null, now = performance.now();
  if (key !== curioDoneOf) { curioDoneOf = key; curioDoneAt = now; }
  return { id: at.id, done: at.done ?? null, out: at.out ?? null, stage, k, since: at.done ? (now - curioDoneAt) / 1000 : 0 };
}
/** The RPG is in front (A2): a wait in it is shown only where the player can see it; back from Excel it is a new one. */
const waitSeen = () => { const n = N(); return n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0; };
function curioView() {
  const n = N(), at = n.curioAt;
  if (n.phase !== 'curio' || !n.curio) { const d = at && CURIO_BY_ID[at.id]; return d ? { x: Math.round(at.x), px: d.sprite, card: null, passed: at.passed, ...curioLook(at, null, 0) } : null; }   // coming up, or going by behind (#99)
  const c = n.curio, d = curioDef(c);
  if (!d) return null;
  const choices = c.stage === 'ask'
    ? d.choices.map(ch => {
      const why = curioBlocked(ch.id);
      return { label: [[curioText(ch.label), why ? 'u4' : 'u6']], cost: [[fit(why || curioText(ch.cost), 19), why ? 'u4' : 'u5']], act: why ? '' : 'curio', arg: ch.id, tip: why || (ch.tip ? curioText(ch.tip) : ch.id in BLESSINGS ? blessChoiceTip(ch.id as BlessingId) : curioText(ch.cost)) };
    })
    : [{ label: [[c.stage === 'pick' ? 'Picking the lock' : 'Sneaking', 'u6']], cost: [[fit(`Eyes on it: ${Math.ceil(c.t)} s`, 19), 'u5']], act: '', arg: '', tip: '' }];
  return { x: Math.round(at?.x ?? T.CURIO_STOP_X), px: d.sprite, ...curioLook(at, c.stage, c.stage === 'ask' ? 0 : 1 - Math.max(0, c.t / c.max)), card: { title: d.name, line: d.line, timer: c.stage === 'ask' ? Math.max(0, c.t / c.max) : 1 - Math.max(0, c.t / c.max), choices, lit: c.stage === 'ask' && waitSeen() && waitCue(`curio:${n.floor}:${d.name}`, 'aoj') } };   // A2 (0.248.0): the party waits at it: its frame blinks gold twice
}
const fit = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 3).trimEnd() + '...');

function goblinView() {
  const gp = goblinPos(), g = N().goblin;
  if (!gp || !g) return null;
  const speed = goblinMult(N().floor);
  // drawn in code by the page (lootGoblin, #176): his speed, how long he has run, and the catch's clock (null while he runs)
  return { x: gp.x, speed, walk: g.t, caught: g.caught, catchSec: T.GOBLIN_CATCH_SEC, flee: T.GOBLIN_FLEE_MULT, pxs: T.GOBLIN_SPEED * speed, floor: N().floor };
}

// the skill bar (grid doc §5): groups in marching order, two skills and the ultimate's gilded well
function barView(heroes: Hero[]) {
  const n = N();
  const hp = [1, 1, 1, 1], cooldown: Record<string, { f: number; s: number | string }> = {}, ult: Record<string, string | { need: number | string }> = {}, autocast: Record<string, boolean> = {}, sockets: Record<string, boolean[]> = {};
  const hang: Record<string, { pips: number; max: number; broke: number | null; tip: string }> = {};   // K2 (#377)
  const off: Record<string, 'locked' | 'idle'> = {}, between = betweenFights();   // grey and dim (#123): not bought, or between fights a skill that needs an enemy (#122)
  let answer: string | null = null, combo: { key: string; label: string } | null = null;
  const wind = n.enemies.find(e => e.hp > 0 && (e.wind ?? 0) > 0);
  heroes.forEach(h => {
    const pid = PAGE_ID[h.id];
    hp[PAGE_SLOT[pid]] = h.downed ? 0 : h.hp / maxHp(h);
    if (h.hang && !h.downed) { const hi = S.g.heroes.indexOf(h), j = (n.juice ?? []).filter(x => x.kind === 'pip' && x.hero === hi && !x.enter).pop(); hang[pid] = { pips: h.hang.pips, max: T.HANG_HITS, broke: j ? j.t : null, tip: hangTip(h.hang.pips) }; }   // K2 (#377): the pips on his portrait
    sockets[pid] = [1, 2, 3].map(si => slotSocket(h, si));   // stage layouts §4: a slot not on tonight is an empty socket (O3 hid it)
    if (skillsOff(h)) return;
    KEYS[h.id].forEach((key, k) => {
      const si = k + 1, A = ABILITIES[h.id][si];
      if (sockets[pid][k]) return;
      if (between && !partySkill(h.id, si)) off[key] = 'idle';
      if (si === ULT_SLOT && !abilityUnlocked(h, si)) { const need = T.TREE_ULT_NEEDS - boughtCount(h.id); ult[key] = { need: need > 0 ? need : '+' }; return; }   // the tree: nodes still missing
      if (!abilityUnlocked(h, si)) { off[key] = 'locked'; return; }   // skill 2: unlocked in the skill tree (#53)
      if (autocastBought(h.id, si)) autocast[key] = autocastOn(h.id, si);
      if (si === ULT_SLOT) {
        if (h.ult < 1) cooldown[key] = { f: 1 - h.ult, s: Math.ceil((1 - h.ult) * T.ULT_CHARGE_SEC) };
        ult[key] = 'ready';
        return;
      }
      if (h.cd[si] > 0) cooldown[key] = { f: h.cd[si] / (A.cd || 1), s: Math.ceil(h.cd[si]) };
      else if (wind && !h.downed && answers(wind, h.id, si)) answer = key;
      else if (!combo && !h.downed) { const c = comboLabel(h.id, si); if (c) combo = { key, label: c }; }
    });
  });
  // a hero down (#235): his group dies with him and overrides every other state (render/page/downed.js); his death
  // (fell: seconds into it), a dead skill pressed (deny), a revive lighting it again (rise)
  const down: Record<string, { fell: number; deny: number | null }> = {}, rise: Record<string, number> = {};
  let downTip: { n: number; lines: [string, string][] } | null = null;
  if (!n.fallen) heroes.forEach((h, gi) => {
    const pid = PAGE_ID[h.id], d = h.dfx;
    if (h.downed && (!d || d.fell == null || d.fell >= 0)) down[pid] = { fell: d?.fell ?? T.DOWN_FX.fall, deny: d?.deny ?? null };
    else if (!h.downed && d?.rise != null) rise[pid] = d.rise;
    if (h.downed && d?.deny != null && d.key && d.deny < T.DOWN_FX.tip) downTip = { n: gi, lines: downLines(h) };
  });
  if (n.fallen) { for (const h of heroes) for (const key of KEYS[h.id]) { off[key] = 'idle'; delete cooldown[key]; delete ult[key]; } answer = null; combo = null; }   // fallen (#234): the HUD goes out
  return { hang, order: heroes.map(h => PAGE_ID[h.id]), heroIdx: heroes.map((_, i) => i), selected: n.heroTab, hp, cooldown, ult, answer, combo, queued: null, autocast, off, sockets, blocked: abilitiesLocked() && n.location === 'dungeon' ? abilitiesLocked() : null,
    down, rise, downTip, tomb: DOWN_LOOK.tomb, fx: T.DOWN_FX,
    zones: on('zones') ? Object.fromEntries(heroes.map(h => [PAGE_ID[h.id], zoneOf(h)])) : {}, zdown: heroes.filter(h => h.downed).map(h => PAGE_ID[h.id]), zflash: heroes.filter(h => h.zflash).map(h => PAGE_ID[h.id]),   // the zone marks (#318)
    stopped: heroes.filter(h => h.moving).map(h => PAGE_ID[h.id]), dropOn: -1 };
}
/** A dead hero's card (#235): over his group when a key of his is pressed, and as his skills' tooltip. */
export const downLines = (h: Hero): [string, string][] => [['h', `${HERO_NAME[h.id]} · down`], ['b', 'Skills return on revive.']];
/** A mark on the field that this skill cashes in (docs/design/dungeon.md, ability marks): the well glows gold. */
function comboLabel(id: HeroId, si: number): string {
  const alive = N().enemies.filter(e => e.hp > 0);
  const has = (e: Enemy | undefined, m: string) => !!e && ((e.marks as Record<string, number> | undefined)?.[m] ?? 0) > 0;
  if (id === 'mage' && si === 1 && alive.some(e => has(e, 'stagger'))) return `x${T.MARK_STAGGER_FIRE}`;
  if (id === 'knight' && si === 1 && has(alive.find(e => (e.wind ?? 0) > 0) ?? alive.find(e => e.shield) ?? alive[0], 'chill')) return `x${T.MARK_CHILL_BASH}`;
  if (id === 'healer' && si === 2 && alive.some(e => has(e, 'taunted'))) return 'back';
  return '';
}
/** Skills that answer a boss's wind-up (as the old skill bar's red pulse). */
function answers(e: Enemy, id: HeroId, si: number): boolean {
  const move = ENEMY_BY_ID[e.defId]?.move;
  if (move === 'slam') return (id === 'knight' && (si === 2 || (si === 1 && !e.braced))) || (id === 'healer' && si === 2);   // B1 (#492): Bash 1, Taunt 2
  if (move === 'evict') return (id === 'knight' && si === 2) || (id === 'healer' && si === 2);
  if (move === 'loan') return id === 'mage' && si === 1;
  return false;
}

/** K2 (#377): Hanging on's tooltip on his portrait (knight-cliff §2's words). */
export function hangTip(pips: number): string {
  return ['Hanging on', pips > 0 ? `He can take ${pips} more hit${pips === 1 ? '' : 's'}.` : 'The next hit downs him.',
    `He deals and heals ${Math.round((1 - T.HANG_OUT_MULT) * 100)}% less until he's healed.`, 'A hit that would down him leaves him hanging on. Once a fight.'].join('\n');
}
