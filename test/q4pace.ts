// Q4's pace (#186, #188): a player who works in Excel nonstop at n keys a second (Space for what is gold, Ctrl+S for a
// gold Save, Ctrl+D when it is ready, Interns (four at most) and a VLOOKUP as soon as they can, else a key a digit),
// six seeds: when the first Intern is hired, Junior Analyst, Analyst. The reference's sim (design-archive-0.158:design/q4/tools/sim_q4r.py)
// on the build's rules. Run: npx tsx test/q4pace.ts [rates=3,4,6]
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { q4Do, q4Key, q4GoldPick, q4PromoOn, q4SaveGold, q4FillOk, q4Ready, q4Full, q4Shown, own, macroCost, updateQ4, q4Enter } from '../src/systems/q4';

const rates = (process.argv[2] ?? '3,4,6').split(',').map(Number);
const fmt = (t: number | null) => (t == null ? '-' : t >= 60 ? `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}` : `${Math.round(t)} s`);
for (const rate of rates) {
  const rows: string[] = [];
  for (let seed = 0; seed < 6; seed++) {
    S.g = initialState(); S.g.nightsPlayed = seed; startNight(); S.g.howto = false;
    const n = N(); n.monitor = 'excel'; n.switching = null; n.monitorOff = 0; q4Enter();
    let hire: number | null = null, jr: number | null = null, an: number | null = null;
    const dt = 1 / rate;
    for (let t = 0; t < 900; t += dt) {
      updateQ4(dt);
      if (hire == null && own('intern')) hire = n.q4.t;
      if (jr == null && q4Shown() >= 1) jr = n.q4.t;
      if (an == null && q4Shown() >= 2) { an = n.q4.t; break; }
      if (q4PromoOn()) { q4Key('Enter', false, false); continue; }
      if (q4GoldPick()) { q4Key(' ', false, false); continue; }
      if (q4SaveGold()) { q4Key('s', true, false); continue; }
      if (q4FillOk() && !q4Ready() && q4Full() < 0) { q4Key('d', true, false); continue; }
      const m = ['intern', 'vlookup'].find(id => q4Shown() >= T.Q4_MACRO_AT[id] && S.g.cash >= macroCost(id) && (id !== 'intern' || own('intern') < 4));
      if (m) { q4Do({ a: 'buy', id: m }); continue; }
      q4Key('j', false, false);
    }
    rows.push(`hire ${fmt(hire)}, Jr ${fmt(jr)}, Analyst ${fmt(an)}`);
  }
  console.log(`${rate} keys a second:\n  ` + rows.join('\n  '));
}
