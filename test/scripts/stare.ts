// How long he can watch her before she does something (rules only: he is on her from the first moment). Median, shortest and longest of many tries.
//   stare: holds on and never lets go. again: lets go at her tell and leans straight back in. away: looks off her at her tell, back when she turns round.
// Run: npx tsx test/scripts/stare.ts [tries]
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../../src/config/tuning';
import { S, N, initialState } from '../../src/core/state';
import { startNight } from '../../src/systems/night';
import { updateLean, leanSee } from '../../src/systems/lean';
import { setTutLive } from '../../src/systems/tutorial';
setTutLive(false);
const TRIES = Number(process.argv[2] ?? 300), DT = 1 / 60, MAX = 300, REACT = 0.35;
function night(first: boolean) {
  S.g = initialState(); S.g.day = 1; startNight(); S.g.howto = false; S.g.voice = null; const n = N();
  n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.apt.lastVisitEnd = 1e9; n.location = 'dungeon'; n.phase = 'battle'; n.enemies = [{ hp: 9 } as never];
  Object.assign(n.apt, { activity: 'yoga', room: 'living', t: 80, dur: 90, moving: 0, asleep: false }); if (!first) S.g.tipsSeen.push('lean:first'); return n;
}
function go(how: string) {
  const n = night(how === 'first'); let t = 0, seen = 0, tells = 0, was = 'busy', tellAt = 0, firstTell = 0; n.peeking = true;
  while (t < MAX) {
    updateLean(DT); t += DT; const l = n.lean; if (n.leanSpotted) return { t: seen, tells, firstTell, spotted: true };
    if (!l) { if (!n.peeking) n.peeking = true; continue; }
    if (l.look === 'tell' && was !== 'tell') { tells++; tellAt = t; firstTell ||= seen; } was = l.look;
    const dodge = l.look !== 'busy' && t - tellAt > REACT;
    if (how === 'again' && dodge) { n.peeking = false; updateLean(DT); was = 'busy'; continue; }
    leanSee(how === 'away' && dodge ? 0 : 999); if (l.seen) seen += DT;
  }
  return { t: seen, tells, firstTell, spotted: false };
}
const med = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1];
for (const how of ['stare', 'first', 'again', 'away']) {
  const r = Array.from({ length: TRIES }, () => go(how)), t = r.map(x => x.t), f = r.map(x => x.firstTell);
  console.log(`${how.padEnd(6)} her first tell after ${med(f).toFixed(1)} s (${Math.min(...f).toFixed(1)} to ${Math.max(...f).toFixed(1)}) of watching; spotted ${r.filter(x => x.spotted).length} of ${TRIES}, after ${med(t).toFixed(1)} s (${Math.min(...t).toFixed(1)} to ${Math.max(...t).toFixed(1)}); tells ${med(r.map(x => x.tells))}, a tell every ${med(r.map(x => x.t / Math.max(1, x.tells))).toFixed(1)} s`);
}
