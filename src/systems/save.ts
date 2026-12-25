import { S, initialState, type GameState } from '../core/state';
import { applyCity } from './town';
import { HERO_NAME, HERO_CLASS } from '../data/heroes';
import { migratePile } from './pile';
import { itemName, nameIsCurrent } from './loot';
import { isClassSlot } from '../data/items';
import { LEGEND_BY_ID, SET_BY_ID } from '../data/legendaries';
import type { HeroId, Item } from '../core/state';
import { q4Migrate } from './q4';

// localStorage save of persistent progress only (not a night in progress).
// v2 (#52, 0.51): the RPG's data changed a lot. v3 (#58, 0.80, the playtest build): every tester starts fresh on
// Monday, also one who played a build from the redesign (before the week, Q4, the battery). Older keys are removed.
const KEY = 'lootnight.save.v3';
const OLD_KEYS = ['lootnight.save.v1', 'lootnight.save.v2'];
try { OLD_KEYS.forEach(k => localStorage.removeItem(k)); } catch { /* no storage: nothing to clear */ }
export const PERSIST: (keyof GameState)[] = ['failedNights', 'heroes', 'bag', 'bagSize', 'gold', 'mats', 'cash', 'furniture', 'sleepDebt', 'monsters', 'q4', 'owned', 'bestStars', 'record', 'nightsPlayed', 'day', 'mapPath', 'tipsSeen', 'pendingListings', 'pity', 'uid', 'autoSalvage', 'seen', 'curiosSeen', 'goodwill', 'floorCans', 'checkpoints', 'gaolerDown', 'bossTries', 'thrownLast', 'startFloor', 'drops', 'legendaryFound', 'orderSet', 'trees', 'autocast', 'carry', 'herThread', 'boysThread', 'herSeen', 'boysSeen', 'giftNew', 'giftWorn', 'weekOne', 'relic', 'herWeek', 'evening',
  'relics', 'relicWait', 'photosSent', 'teased', 'fakes', 'rubs', 'bedMem', 'bedEvening', 'towelDone', 'weekStars'];   // #628: forgotten until 0.441.0
/** What a save leaves out on purpose: the night in progress and the screens. test/savekeys.ts fails on a field that is in neither list. */
export const NOT_SAVED: (keyof GameState)[] = ['howto', 'voice', 'night', 'screen', 'paused', 'debug', 'timeScale', 'realLifeOff', 'results', 'morning', 'cliff'];

/** The dev panel's New player: no more writes this page (the reload's pagehide would otherwise put the save back). */
let frozen = false;
export function freezeSaves() { frozen = true; }
export const savesFrozen = () => frozen;   // the dev panel's New player is reloading: no leave warning (#499)

/** #400: while the Goblin Fuel try-out runs on its throwaway night, nothing is saved. */
let held = false;
export function holdSaves(on: boolean) { held = on; }
export function save() {
  if (frozen || held) return;
  try {
    const g = S.g as unknown as Record<string, unknown>;
    const data: Record<string, unknown> = { v: 1 };
    PERSIST.forEach(k => { data[k] = g[k]; });
    data.heroes = S.g.heroes.map(h => ({ ...h, dfx: undefined }));   // his group's death on the bar is the view's (#235)
    localStorage.setItem(KEY, JSON.stringify(data));
    onDisk = townSnap();
  } catch { /* storage unavailable: play on without saving */ }
}

/** One field into the save at once, the night in progress or not: what happens once a save is over for good (#630). */
export function bankNow(k: keyof GameState) {
  if (frozen || held) return;
  try { const raw = localStorage.getItem(KEY); if (!raw) { save(); return; } const d = JSON.parse(raw); d[k] = (S.g as unknown as Record<string, unknown>)[k]; localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* no storage */ }
}

// ---- the town's autosave (#244) ----
// What a visit to town changes (selling, identifying, the Forge, the Merchant, building, gear, the skill trees, the bag's
// switches) is saved as it happens, so a reload in town loses none of it. Only these fields: the night's own (Goodwill,
// sleep debt, Q4's pay, the shop) stay as the last full save left them, so a reload can't be used to keep a night's gains.
const TOWN_FIELDS: (keyof GameState)[] = ['gaolerDown', 'checkpoints', 'heroes', 'bag', 'bagSize', 'gold', 'mats', 'furniture', 'trees', 'autocast', 'pendingListings', 'pity', 'uid', 'autoSalvage', 'seen', 'tipsSeen'];
/** The town's fields as one string, for telling a change from none (a hero by his gear: his hp and cooldowns move all night). */
function townSnap(): string {
  const g = S.g as unknown as Record<string, unknown>;
  return JSON.stringify(TOWN_FIELDS.map(k => k === 'heroes' ? S.g.heroes.map(h => [h.id, h.gear]) : g[k]));
}
let onDisk: string | null = null;   // the town's fields as last saved or loaded; null: not known yet this game
let sinceAuto = 0;
/** A new game's night starts here: what the town holds now is the baseline (a load already set it). */
export function autosaveBaseline() { if (onDisk === null) onDisk = townSnap(); }
/** In town, between runs, with the night on: the only time the town's fields change by hand. */
function inTownNow(): boolean {
  const n = S.g.night;
  return S.g.screen === 'night' && !!n && n.location === 'town' && !n.run && n.phase !== 'fallen';
}
/** Write the town's fields into the save if they changed since it was written. Returns true when it wrote. */
export function autosave(): boolean {
  if (frozen || held || !inTownNow()) return false;
  try {
    const snap = townSnap();
    if (onDisk === null) { onDisk = snap; return false; }   // the night's first look: this is the baseline
    if (snap === onDisk) return false;
    const raw = localStorage.getItem(KEY);
    if (!raw) { save(); return true; }   // no save yet: a whole one
    const data = JSON.parse(raw), g = S.g as unknown as Record<string, unknown>;
    TOWN_FIELDS.forEach(k => { data[k] = k === 'heroes' ? S.g.heroes.map(h => ({ ...h, dfx: undefined })) : g[k]; });
    localStorage.setItem(KEY, JSON.stringify(data));
    onDisk = snap;
    return true;
  } catch { return false; }
}
/** Once a second of real time, from the game's frame; and straight away when the page is leaving (pagehide, hidden). */
export function updateAutosave(real: number) {
  sinceAuto += real;
  if (sinceAuto >= 1) { sinceAuto = 0; autosave(); }
}

/** The saved day (the week, #56) without loading the save: what the title's Continue says. */
export function savedDay(): number {
  try { const d = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return d.day ?? d.nightsPlayed ?? 0; } catch { return 0; }
}

/** The saved week-one flag without loading the save (#312): the title stops on 'ended' in a playtest build. */
export function savedWeekOne(): string | undefined {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}').weekOne; } catch { return undefined; }
}

export function hasSave(): boolean {
  try { return !!localStorage.getItem(KEY); } catch { return false; }
}

export function load(): boolean {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (data.v !== 1) return false;
    const fresh = initialState() as unknown as Record<string, unknown>;
    PERSIST.forEach(k => { if (k in data) fresh[k] = data[k]; });
    if (!('day' in data)) fresh.day = data.nightsPlayed ?? 0;   // a save from before the week (#56): one night a day
    // the money was `zl` until 0.161 (#238): an older save's wallet, and its listings waiting to pay, load as cash
    if (!('cash' in data) && typeof data.zl === 'number') fresh.cash = data.zl;
    if (Array.isArray(fresh.pendingListings)) for (const l of fresh.pendingListings as { cash?: number; zl?: number }[]) if (l.cash == null && typeof l.zl === 'number') { l.cash = l.zl; delete l.zl; }
    S.g = fresh as unknown as GameState;
    S.g.floorCans = migratePile(S.g.floorCans);   // #401: an older save's misses (2D poses) laid out in the room
    S.g.q4 = q4Migrate(S.g.q4);   // a Q4 from before the redesign (#183): the title and the macros kept, an empty report
    S.g.heroes.forEach(h => { h.downed = false; h.queued = null; h.strike = undefined; h.dfx = undefined; h.cd = [0, 0, 0, 0]; h.ult = 0; h.name = HERO_NAME[h.id] ?? h.name; h.role = HERO_CLASS[h.id] ?? h.role; });   // old saves get the current names and classes (#44)
    classGear();
    // Items named before the RPG content pass (#44) get a name from the current lists, once.
    const items = [...S.g.bag.flatMap(e => e.kind === 'item' ? [e.item] : []), ...S.g.heroes.flatMap(h => Object.values(h.gear))];
    items.forEach(it => { if (it && !nameIsCurrent(it)) it.name = itemName(it.slot, it.rarity, it.special, it.cls); });
    applyCity();
    onDisk = townSnap();
    return true;
  } catch { return false; }
}

/** Weapons, helms and armor from before class gear (#113) get a class, once: what a hero wears is his (renamed to
 *  his class's words when it isn't one of them); a legendary or a set piece is its own hero's (worn by someone else, it
 *  goes back to the bag if there is room); a bag item goes by its word (an old Spear or Hammer to the knight). */
const OLD_WORD: Record<string, HeroId> = {
  Sword: 'knight', Axe: 'knight', Spear: 'knight', Hammer: 'knight', Helm: 'knight', Breastplate: 'knight', Chainmail: 'knight', Plate: 'knight',
  Dagger: 'rogue', Hood: 'rogue', Tunic: 'rogue', Leathers: 'rogue', Staff: 'mage', Circlet: 'mage', Robe: 'mage', Mace: 'healer', Crown: 'healer', Vestments: 'healer',
};
export function classGear() {
  const own = (it: Item) => it.legend ? LEGEND_BY_ID[it.legend].hero : it.set ? SET_BY_ID[it.set].hero : undefined;
  for (const h of S.g.heroes) for (const it of Object.values(h.gear)) {
    if (!it || !isClassSlot(it.slot) || it.cls) continue;
    it.cls = own(it) ?? h.id;
    if (it.cls !== h.id && S.g.bag.length < S.g.bagSize) { delete h.gear[it.slot]; S.g.bag.push({ kind: 'item', id: it.id, item: it }); }
  }
  const ids = S.g.heroes.map(h => h.id);
  for (const e of S.g.bag) {
    if (e.kind !== 'item' || !isClassSlot(e.item.slot) || e.item.cls) continue;
    const it = e.item, word = it.name.split(' ').find(w => OLD_WORD[w]);
    it.cls = own(it) ?? (word ? OLD_WORD[word] : ids[[...it.id].reduce((a, c) => a + c.charCodeAt(0), 0) % ids.length]);
  }
}

export function wipeSave() { onDisk = null; try { localStorage.removeItem(KEY); } catch { /* ignore */ } }
