// The player's own settings (#167): kept apart from the progress save (lootnight.save.v3), so a new game keeps them.
// The music on or off (the speaker in the PC's tray), and the tutorial bank (#194): every callout shown or done, so a
// reload, a replay or a new game from Monday never repeats one. Visual and sound only: the sims never read it.
const KEY = 'lootnight.prefs';
/** The tutorial bank (#194): seen[id] is the revision banked; shows[id] how often it was closed without being done. */
export type TutBank = { seen: Record<string, number>; shows: Record<string, number>; off: boolean };
type Prefs = { music: boolean; tutorial?: TutBank };
let prefs: Prefs = { music: true };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* no storage: the defaults */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* play on unsaved */ } };

/** The music (Age of Judgment's and Excel's) is on; off, the game plays its sounds only. */
export const musicOn = () => prefs.music;
export function toggleMusic() { prefs.music = !prefs.music; keep(); }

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
