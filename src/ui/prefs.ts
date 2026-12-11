// The player's own settings (#167): kept apart from the progress save (lootnight.save.v3), so a new game keeps them.
// The music on or off (the speaker in the PC's tray), and the tutorial bank (#194): every callout shown or done, so a
// reload, a replay or a new game from Monday never repeats one. Visual and sound only: the sims never read it.
const KEY = 'lootnight.prefs';
/** The tutorial bank (#194): seen[id] is the revision banked; shows[id] how often it was closed without being done. */
export type TutBank = { seen: Record<string, number>; shows: Record<string, number>; off: boolean };
/** The party's lines (#248): which of each pool's lines are still unsaid (a deck is the pool's indices, shuffled, with a
 *  signature of the pool so an edited pool starts a fresh deck), when each was last said (party seconds), and the
 *  party's own random generator. Kept here, not in the save: a reload, a new night and a new game never repeat a line. */
export type PartyBank = { clock: number; rng: number; decks: Record<string, { sig: number; left: number[] }>; said: Record<string, number> };
/** Ravenhold's chat (#252): the players' lines (decks of what is still unsaid in each category, kept as the pool's indices with a
 *  signature of the pool, when each was last said in town seconds), the chat's own random generator, and the cast (the
 *  twelve names by seat, the night they were rolled for). Kept here, not in the save: a reload, a night and a new game never
 *  restart the shuffle. */
export type TownBank = { clock: number; rng: number; decks: Record<string, { sig: number; left: number[] }>; said: Record<string, number>; cast: { night: number; names: string[] } | null };
/** Her asides (0.227.0, her-asides §5): a deck per context (the pool's indices, with its signature) and the asides' own generator. */
export type HerBank = { rng: number; decks: Record<string, { sig: number; left: number[] }> };
type Prefs = { fuelBest?: number; music: boolean; launch?: number; pointer?: 'game' | 'system'; tutorial?: TutBank; party?: PartyBank; town?: TownBank; her?: HerBank };
let prefs: Prefs = { music: true };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* no storage: the defaults */ }
let frozen = false;
/** The dev panel's New player: the banks (tutorial, party lines, town chat) and the music switch go, as on a first visit; no more writes this page. */
export function wipePrefs() { frozen = true; try { localStorage.removeItem(KEY); } catch { /* no storage */ } }
const keep = () => { if (frozen) return; try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* play on unsaved */ } };

/** The music (Age of Judgment's and Excel's) is on; off, the game plays its sounds only. */
export const musicOn = () => prefs.music;
export function toggleMusic() { prefs.music = !prefs.music; keep(); }

/** The launch seen (0.220.0, rev 1): set when its clock first reaches the login; from then a click or Space skips everything before the login. */
export const launchSeenPref = () => (prefs.launch ?? 0) >= 1;
export function setLaunchSeen(rev = 1) { prefs.launch = rev; keep(); }   // (rev 0: the tests' new player)

/** The pointer (P1, Paweł's test): 'game' draws the game's own pointers everywhere in the frame (the default); 'system' is the
 *  pointers from before P1, exactly (the browser's, and the CSS cursors Excel, the energy break and the webcam had). */
export const pointerPref = (): 'game' | 'system' => (prefs.pointer === 'system' ? 'system' : 'game');
export function togglePointerPref() { prefs.pointer = pointerPref() === 'game' ? 'system' : 'game'; keep(); }

/** The tutorial bank. A first call with an old save's coach marks (`tipsSeen` 'coach:...') banks their callouts. */
export function tutBank(legacy: string[] = []): TutBank {
  if (!prefs.tutorial) {
    const seen: Record<string, number> = {};
    const OLD: Record<string, string> = { 'coach:steps': 'steps', 'coach:phone': 'ring', 'coach:loot': 'gear', 'coach:windup': 'windup', 'coach:headset': 'headset', 'coach:lean': 'lean1', 'coach:leanview': 'lean2', 'coach:tell': 'lean3', 'inspect:fuel': 'fuel', dogPetted: 'dog', 'lean:first': 'lean2' };
    for (const k of legacy) if (OLD[k]) seen[OLD[k]] = 1;
    prefs.tutorial = { seen, shows: {}, off: false };
    keep();
  }
  return prefs.tutorial;
}
export const tutKeep = () => keep();
/** #400: the Goblin Fuel try-out's best Trick pour score on this browser (kept here, apart from the save). */
export const fuelBest = () => prefs.fuelBest ?? 0;
export function setFuelBest(n: number) { if (n > fuelBest()) { prefs.fuelBest = Math.round(n); keep(); } }

/** The party's bank. The generator starts from the clock where storage works, from a fixed number where it does not
 *  (the tests, so a seeded night replays exactly; the party never touches the game's Math.random). */
const canStore = (() => { try { return typeof localStorage !== 'undefined' && localStorage.getItem(KEY) !== undefined; } catch { return false; } })();
export function partyBank(): PartyBank {
  return prefs.party ??= { clock: 0, rng: canStore ? (Date.now() ^ 0x9e3779b9) >>> 0 : 0x9e3779b9, decks: {}, said: {} };
}
export const partyKeep = () => keep();
/** For the tests: an empty bank with this seed. */
export function partyReset(seed = 0x9e3779b9) { prefs.party = { clock: 0, rng: seed >>> 0, decks: {}, said: {} }; return prefs.party; }

/** Ravenhold's chat bank (#252): the generator starts from the clock where storage works, from a fixed number where it does not (the tests). */
export function townBank(): TownBank {
  return prefs.town ??= { clock: 0, rng: canStore ? (Date.now() ^ 0x5bd1e995) >>> 0 : 0x5bd1e995, decks: {}, said: {}, cast: null };
}
export const townKeep = () => keep();
/** For the tests: an empty bank with this seed. */
export function townReset(seed = 0x5bd1e995) { prefs.town = { clock: 0, rng: seed >>> 0, decks: {}, said: {}, cast: null }; return prefs.town; }

/** Her asides' bank (0.227.0). In the browser its generator starts from the clock; headless (the sims and the tests) from a fixed
 *  number, so a seeded night replays exactly (which question she asks decides its promise). Never the game's Math.random. */
export function herBank(): HerBank {
  return prefs.her ??= { rng: typeof window !== 'undefined' && canStore ? (Date.now() ^ 0x27d4eb2f) >>> 0 : 0x27d4eb2f, decks: {} };
}
export const herKeep = () => keep();
/** For the tests: an empty bank with this seed. */
export function herReset(seed = 0x27d4eb2f) { prefs.her = { rng: seed >>> 0, decks: {} }; return prefs.her; }
