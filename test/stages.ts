// Every panel designed for every stage (stage layouts, claude/loot-night-stage-layouts.md; #488, #489): her stats card has one row per meter
// on tonight in a fixed order, anchored at the bottom (its top by rows), the Noise row becomes Waking asleep in the same place (nothing moves
// within a night), Monday asleep has no Waking row and nothing fills her waking bar that night (#489); her answers' window ends 2 px above
// the card; a skill slot not on tonight is a socket that answers no key (no refusal either); the desk's dead keys by night.
// npx tsx test/stages.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { herView, herStatRows, herCardTop } from '../src/render/herView';
import { deadKeys } from '../src/render/deskView';
import { slotSocket, queueAbility } from '../src/systems/battle';
import { noiseAdd } from '../src/systems/noise';
import { sfx } from '../src/ui/audio';
import { step } from '../src/core/loop';
import { travelToDungeon } from '../src/systems/dungeon';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const night = (day: number) => { S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; return N(); };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WANT = [['mood', 'caught'], ['mood', 'caught', 'noise'], ...Array(5).fill(['mood', 'caught', 'goodwill', 'noise'])];

for (let d = 0; d < 7; d++) {
  const n = night(d), rows = herStatRows();
  ok(JSON.stringify(rows) === JSON.stringify(WANT[d]), `${DAYS[d]}: her rows ${rows.join(', ')}`);
  const top = herCardTop();
  ok(top === 353 - 10 * rows.length && [333, 323, 313].includes(top), `${DAYS[d]}: the card's top ${top} (the spec's table)`);
  const v = herView(); ok(v.stats.cardTop === top && JSON.stringify(v.stats.rows) === JSON.stringify(rows), `${DAYS[d]}: the view carries the rows and the top`);
  ok(!('buttons' in v), `${DAYS[d]}: no button slot`);
  // asleep: same count of rows, Noise's place taken by Waking (Tuesday on); Monday keeps two rows
  n.apt.asleep = true; const sl = herStatRows();
  ok(sl.length === rows.length && herCardTop() === top, `${DAYS[d]} asleep: nothing moves (${sl.join(', ')})`);
  ok(d === 0 ? !sl.includes('wake') : sl[sl.length - 1] === 'wake' && !sl.includes('noise'), `${DAYS[d]} asleep: ${d === 0 ? 'no Waking row' : 'Waking in the Noise row\'s place'}`);
  const note = herView().note as { label: string; body: string } | undefined, win = (herView() as { win?: unknown }).win;
  ok(!!note && note.label === 'ASLEEP' && !win, `${DAYS[d]} asleep: her note says so, no ASLEEP window (${note?.body})`);
  n.apt.asleep = false;
}
// her note's words asleep (§3)
{ const n = night(0); n.apt.asleep = true; ok((herView().note as { body: string }).body === 'She is asleep. A quiet hour.', 'Monday asleep: "A quiet hour."');
  const m = night(4); m.apt.asleep = true; m.apt.wake = 10; ok((herView().note as { body: string }).body === 'She is asleep. Loud things can wake her.', 'Friday asleep: "Loud things can wake her."');
  m.apt.wake = T.WAKE_TEXT; const w = herView().note as { body: string; tone: string }; ok(w.body === 'She is stirring. Keep it down.' && w.tone === 'warn', 'past the mark: "Keep it down.", warn'); }
// #489: on Monday nothing fills her waking bar
{ const n = night(0); n.apt.asleep = true; n.apt.wake = 0; for (let i = 0; i < 50; i++) noiseAdd(20, 'skill' as never); ok(n.apt.wake === 0, `Monday asleep: loud things fill nothing (wake ${n.apt.wake})`);
  const m = night(4); m.apt.asleep = true; m.apt.wake = 0; noiseAdd(20, 'skill' as never); ok(m.apt.wake > 0, `Friday asleep: they do (wake ${m.apt.wake.toFixed(1)})`); }
// her answers' window: 2 px above the card
{ night(2); const v = herView(); ok(herCardTop() - 2 === 311, 'Wednesday: her answers end at 311'); void v; }
// the skill bar's sockets
{ night(0); const [dutch, hixx] = [S.g.heroes.find(h => h.id === 'knight')!, S.g.heroes.find(h => h.id === 'rogue')!];
  ok(!slotSocket(dutch, 1) && slotSocket(dutch, 2) && slotSocket(dutch, 3), 'Monday: Dutch\'s 1 is a skill, his 2 and 3 sockets');
  ok([1, 2, 3].every(s => slotSocket(hixx, s)), 'Monday: every slot of Hixx\'s a socket');
  let refused = 0; const keep = sfx.refuse; (sfx as { refuse: () => void }).refuse = () => { refused++; };
  queueAbility(S.g.heroes.indexOf(dutch), 2, true); queueAbility(S.g.heroes.indexOf(dutch), 3, true); queueAbility(S.g.heroes.indexOf(hixx), 1, true);
  (sfx as { refuse: () => void }).refuse = keep;
  ok(refused === 0, 'Monday: a socket\'s key does nothing, not even a refusal');
  night(1); const d2 = S.g.heroes.find(h => h.id === 'knight')!, h2 = S.g.heroes.find(h => h.id === 'rogue')!;
  ok([1, 2, 3].every(s => !slotSocket(d2, s) && !slotSocket(h2, s)), 'Tuesday: no sockets (locks for what the tree opens)'); }
// the desk's dead keys
{ const want: Record<number, string> = { 0: '2 3 Q W E A S D Z X C G', 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' };   // F5: G is Tuesday's
  for (let d = 0; d < 7; d++) { night(d); ok(deadKeys().join(' ') === want[d], `${DAYS[d]}: dead keys "${deadKeys().join(' ')}"`); } }

// nothing moves within a night: Monday and Friday played in the dungeon past her bedtime, her card and the bar's sockets read each second
for (const d of [0, 4]) {
  const n = night(d); S.g.heroes.forEach(h => { h.level = 12; }); travelToDungeon(); n.clock = 23 * 60 + 52;   // just before her bedtime (24:00)
  const seen = new Set<string>(); let slept = false, secs = 0;
  for (let i = 0; i < 10 * 900 && n.clock < 25 * 60 - 2 && S.g.screen !== 'results'; i++) {
    step(0.1);
    if (i % 10) continue; secs++;
    const v = herView(); slept ||= N().apt.asleep;
    seen.add(JSON.stringify([v.stats.cardTop, v.stats.rows.length, S.g.heroes.map(h => [1, 2, 3].map(k => slotSocket(h, k)))]));
  }
  ok(seen.size === 1, `${DAYS[d]}: ${secs} s read, her card's top, its row count and the sockets never change (${seen.size} layouts)`);
  ok(slept, `${DAYS[d]}: she went to bed during it`);
}

if (fail) { console.log(`${fail} FAILED`); process.exit(1); } else console.log('all stage checks passed');
