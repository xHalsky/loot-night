// The night's end and the morning, one question each (#643, claude/loot-night-night-end.md) as rules: what stands behind the window by the ending, the head line, why each star came or not, the run's row, the sleep debt's line, unplugged; the longest words fit.
// npx tsx test/nightend.ts
(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { S, N, initialState } from '../src/core/state';
import { T } from '../src/config/tuning';
import { startNight, endNight, checkNightEnd, toMorning } from '../src/systems/night';
import { travelToDungeon } from '../src/systems/dungeon';
import { openMonster } from '../src/systems/monster';
import { genItem, itemEntry } from '../src/systems/loot';
import { resultsPic, resultsView } from '../src/render/resultsView';
import { morningView } from '../src/render/morningView';
import { layout, hasGlyph } from '../src/text/atlas';
let bad = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
type Set = { day?: number; clock?: number; mood?: number; deep?: number; caught?: number; run?: [number, number]; lock?: boolean; debt?: number };
function night(o: Set, end: () => void) {
  S.g = initialState(); S.g.day = o.day ?? 3; S.g.realLifeOff = true; S.g.sleepDebt = o.debt ?? 0; startNight(); S.g.howto = false; const items = o.run;
  if (items) { travelToDungeon(); N().run!.gold = items[1]; for (let i = 0; i < items[0]; i++) { const e = itemEntry(genItem(3, 1)); e.run = true; S.g.bag.push(e); } }
  const n = N(); n.phase = 'walk'; n.clock = o.clock ?? 24 * 60; n.mood = o.mood ?? 10; n.deepest = o.deep ?? 9; if (o.caught) { n.everCaught = true; n.catches = o.caught; } if (o.lock) n.sweetLock = true; end(); return resultsView();
}
const sleep = () => endNight('sleep'), why = (v: ReturnType<typeof resultsView>) => v.stars.map(s => s.why).join(' | ');
const seen: ReturnType<typeof resultsView>[] = [];
const is = (what: string, v: ReturnType<typeof resultsView>, pic: string, line: string, run: string | null, stars?: string) => { seen.push(v); ok(resultsPic() === pic && v.line === line && (v.run ? `${v.run.label}: ${v.run.held}` : null) === run && (!stars || why(v) === stars), `${what}: ${resultsPic()}, "${v.line}"${v.run ? `, ${v.run.label}: ${v.run.held}` : ''} (${why(v)})`); };
is('to bed on time', night({ run: [6, 214] }, sleep), 'bed', 'Logged off', 'Banked at bedtime: 6 items, 214 gold', 'floor 9, you needed 3 | never caught | she went to bed happy');
is('late, grumpy, caught once', night({ clock: 26 * 60, mood: 50, deep: 2, caught: 1 }, sleep), 'bed', 'Logged off', null, 'floor 2, you needed 3 | caught once | a bit grumpy, but fine');
is('very late, one item', night({ clock: 28 * 60, caught: 2, run: [1, 0] }, sleep), 'bed', 'Logged off', 'Banked at bedtime: 1 item'); ok(why(seen.at(-1)!).includes('caught twice'), 'caught twice');
is('a run that holds nothing', night({ run: [0, 0] }, sleep), 'bed', 'Logged off', null);
is("Monday's own end", night({ day: 0, clock: 25 * 60 }, checkNightEnd), 'bed', 'Bedtime', null);
is('Coming, babe, her Mood red', night({ clock: 25 * 60, mood: 80 }, () => endNight('sleep', true, true)), 'bed', 'Coming, babe', null);
is('her Mood red', night({ mood: 80 }, sleep), 'couch', 'Logged off', null, 'floor 9, you needed 3 | never caught | she went to bed upset');
is("Sunday's locked star, her Mood red", night({ day: 6, clock: 25 * 60 + 20, mood: 80, lock: true }, sleep), 'couch', 'Logged off', null); ok(S.g.results!.goals.sweet && why(seen.at(-1)!).includes('she saw you look up'), 'the locked star: she saw you look up');
is('out cold', night({ day: 4, clock: 23 * 60, run: [2, 30] }, () => { S.g.monsters = 1; N().fuel!.cans = 3; openMonster(); }), 'sky', 'Out cold', 'Run banked: 2 items, 30 gold');
toMorning(); ok(!morningView().note.includes('You were up') && morningView().note.startsWith('Sleep debt'), 'out cold at 23:00: he was not up past 01:00: ' + morningView().note);
is('dawn', night({ clock: T.DAWN, caught: 3, run: [6, 214] }, checkNightEnd), 'sky', 'Dawn', 'Run lost: 6 items, 214 gold'); ok(why(seen.at(-1)!).includes('caught 3 times'), 'caught 3 times');
toMorning(); { const m = morningView(); ok(m.note.startsWith('You were up past 01:00. Sleep debt') && !m.run && !m.taps, m.note); ok(!('stars' in m) && !('best' in m) && !JSON.stringify(m).includes('carry over'), 'the morning: no star list, no best stars, nothing about what carries over'); }
night({ debt: 0 }, sleep); toMorning(); ok(morningView().note === 'No sleep debt: tonight starts fresh.', morningView().note);
night({ debt: 15 }, sleep); toMorning(); ok(/^Sleep debt \d+: tonight starts at Tiredness \d+\.$/.test(morningView().note), morningView().note);
night({ mood: T.MOOD_MAX, run: [6, 214] }, checkNightEnd); ok(resultsPic() === 'sky' && S.g.results!.ending === 'unplugged', 'unplugged'); toMorning(); { const m = morningView(); ok(m.replay && m.run?.label === 'Run lost' && m.run.held === '6 items, 214 gold' && !!m.taps, "its morning: what the plug took, and the playtest's two questions"); S.g.results!.hard = 4; S.g.results!.again = 'yes'; ok(morningView().taps?.hard === 4 && morningView().taps?.next === 'yes', 'a tap shows there'); }
night({ mood: T.MOOD_MAX }, checkNightEnd); toMorning(); ok(!morningView().run, 'unplugged in town: no run, no row');
// the longest words fit the window: 176 px inside, a star's reason 144
const w = (f: 'tiny' | 'head', t: string) => layout(f, t).w, all = seen.flatMap(v => v.stars.map(s => s.why)).concat('floor 15, you needed 11');
ok(all.every(t => w('tiny', t) <= 144), `every reason fits (${Math.max(...all.map(t => w('tiny', t)))} of 144 px)`); ok(seen.every(v => w('head', v.line) + w('tiny', v.clock) + 8 <= 176), 'every head line beside its clock');
ok(w('tiny', '99 items, 9999999 gold') <= 176 && w('tiny', 'Deepest floor') + w('tiny', '15, new record!') + 10 <= 176, 'a rich run and a deep record fit'); ok(all.every(t => [...t].every(c => c === ' ' || hasGlyph('tiny', c))), 'every character is in the face');
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
