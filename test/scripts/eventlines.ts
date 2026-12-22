// How long the strangers' Eclipse lines last in town (#547 on), measured on the chat's own rules with a walking crowd: minutes of town until an
// event line comes a second time, and until every one has been said; twenty casts and dice each. npx tsx test/scripts/eventlines.ts [seeds]
import { S, N, initialState } from '../../src/core/state';
import { startNight } from '../../src/systems/night';
import { eventLines } from '../../src/systems/townchat';
import { walk } from './townwalk';
const seeds = Number(process.argv[2] ?? 20), MIN = 40, med = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1];
const WIN: [string, number, number][] = [['Monday', 0, 1230], ['Tuesday', 1, 1230], ['Wednesday', 2, 1230], ['Thursday', 3, 1230], ['Friday', 4, 1230], ['Saturday', 5, 1230], ['Sunday 20:00', 6, 1205], ['Sunday 20:30', 6, 1235], ['Sunday 21:00', 6, 1265], ['Sunday 21:30', 6, 1295], ['Sunday 00:00', 6, 1445]];
const f = (a: number[]) => a.length ? `${Math.min(...a).toFixed(1)} / ${med(a).toFixed(1)}` + (a.length < seeds ? ` (${a.length} of ${seeds})` : '') : 'never';
console.log(`${MIN} min each, ${seeds} casts\nwindow          lines  first repeat (min / median)  all said (min / median)  event share 0-5, 5-10, 10-15 min  turns a min  falls back to the usual chat (of all turns)`);
for (const [name, day, clock] of WIN) {
  let none = 0; const gap = (S.g = initialState(), S.g.day = day, startNight(), N().clock = clock, eventLines()!), last = new Map<string, number>();
  const rep: number[] = [], dry: number[] = [], ev = [0, 0, 0], all = [0, 0, 0]; let n = 0, turns = 0;
  for (let s = 0; s < seeds; s++) {
    S.g = initialState(); S.g.day = day; startNight(); S.g.voice = null; S.g.howto = false; S.g.screen = 'night'; N().clock = clock;
    const pool = new Set(eventLines()!.lines), seen = new Set<string>(); last.clear(); n = pool.size; let r = 0, d = 0;
    for (const { t, line } of walk(1000 + s * 7 + day, MIN * 60)) {
      const b = Math.floor(t / 300), e = pool.has(line); turns++; if (b < 3) { all[b]++; if (e) ev[b]++; }
      if (gap.lines.every(l => t - (last.get(l) ?? -1e9) < gap.every)) none++;   // nothing free: an event turn here goes to the usual chat
      if (!e) continue; last.set(line, t);
      if (seen.has(line)) { if (!r) r = t / 60; } else { seen.add(line); if (seen.size === n) d = t / 60; }
    }
    if (r) rep.push(r); if (d) dry.push(d);
  }
  console.log(name.padEnd(16) + String(n).padStart(5) + '  ' + f(rep).padEnd(29) + f(dry).padEnd(25) + ev.map((e, i) => Math.round(100 * e / all[i]) + '%').join(', ').padEnd(34) + (turns / seeds / MIN).toFixed(1).padEnd(13) + (100 * gap.p * none / turns).toFixed(1) + '%');
}
