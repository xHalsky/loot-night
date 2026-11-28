// The player's own settings (#167): kept apart from the progress save (lootnight.save.v3), so a new game keeps them.
// Today one: the music on or off (the speaker in the PC's tray). Visual and sound only: the sims never read it.
const KEY = 'lootnight.prefs';
type Prefs = { music: boolean };
let prefs: Prefs = { music: true };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* no storage: the defaults */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* play on unsaved */ } };

/** The music (Age of Judgment's and Excel's) is on; off, the game plays its sounds only. */
export const musicOn = () => prefs.music;
export function toggleMusic() { prefs.music = !prefs.music; keep(); }
