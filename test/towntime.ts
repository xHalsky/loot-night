// Time stands still in town, for her too (#644; claude/loot-night-town-time.md): while he looks at the town the clock, her routine, her
// visits, her Mood, her Noise bar, the phone, the dog and Excel's macros wait; in Excel, at the door and in the dungeon they run;
// nothing new starts, anything started finishes; nothing hangs on screen; the words; the playtest log's two numbers.
// npx tsx test/towntime.ts            SEEDS=1,2 the evening of typing's seeds
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { step } from '../src/core/loop';
import { startNight } from '../src/systems/night';
import { altTab } from '../src/systems/excel';
import { travelToDungeon } from '../src/systems/dungeon';
import { startVisit } from '../src/systems/visits';
import { spawnInterrupt } from '../src/systems/interrupts';
import { startAsk } from '../src/systems/asks';
import { timeStands } from '../src/systems/standstill';
import { clockRate } from '../src/systems/meters';
import { noiseAdd, noiseEvents, shoutShown } from '../src/systems/noise';
import { q4Do, q4CanType, q4Ready, q4PromoOn } from '../src/systems/q4';
import { deskTip, deskView } from '../src/render/deskView';
import { townLog } from '../src/systems/plog';
import { setPeeking } from '../src/systems/peek';
import { descendTip } from '../src/render/tips';
import { TUT } from '../src/data/tutorial';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const seed = (k: number) => { let a = k >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const dt = 1 / 60, run = (sec: number, each?: () => void) => { for (let i = 0; i < sec * 60 && S.g.screen === 'night'; i++) { each?.(); step(dt); } };
const night = (day = 1, k = 1) => { seed(k); S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; return N(); };

// 1. ten minutes of looking at the town
for (const k of [1, 2, 3, 4, 5, 6]) {
  const n = night(1 + k % 6, k); n.noise = 40; n.mood = 30; const c = n.clock, a = { ...n.apt }; let came = 0;
  run(600, () => { if (n.visit.stage !== 'idle' || n.interrupts.length || n.dog.stage !== 'away' || n.herAsk) came++; });
  ok(S.g.screen === 'night' && n.clock === c && n.mood === 30 && n.noise === 40 && n.threat === 0 && came === 0 && n.apt.t === a.t && n.apt.heardAt === a.heardAt && Math.abs(n.stood! - 600) < 0.1, `seed ${k}, day ${1 + k % 6}: ten minutes in town: ${n.clock - c} min, Mood ${n.mood}, Noise ${n.noise}, nothing came`);
}

// 2. an evening of nothing but typing, from town (3 keys a second)
for (const k of (process.env.SEEDS ?? '1,2,3').split(',').map(Number)) {
  const n = night(1, k); let t = 0, acc = 0, visits = 0, was = 'idle', one = 0; altTab();
  while (S.g.screen === 'night' && t < 2400) {
    step(dt); t += dt; acc += dt;
    if (n.monitor === 'rpg' && !n.switching && n.visit.stage === 'idle') altTab();
    if (acc >= 1 / 3) { acc = 0; if (q4PromoOn()) q4Do({ a: 'closePromo' }); else q4Do(q4CanType() || !q4Ready() ? { a: 'type' } : { a: 'save' }); }
    if (n.visit.stage === 'in' && was !== 'in') visits++; was = n.visit.stage;
    if (!one && n.clock >= 25 * 60) one = t;
  }
  const end = S.g.results?.ending;
  ok(end === 'unplugged' || (one > 600 && one < 700 && t > 1230 && t < 1330), `seed ${k}: typing in Excel from town: 01:00 after ${(one / 60).toFixed(1)} min, the end (${end}) after ${(t / 60).toFixed(1)}`);
  ok(visits >= 5, `seed ${k}: her normal visits come: ${visits}`);
  ok(townLog.sec > t - 1 && townLog.xl > t * 0.9, `the log: ${Math.round(townLog.sec)} s in town, ${Math.round(townLog.xl)} of them in Excel`);
}

// 3. the macros
{ const n = night(); S.g.q4.own = { intern: 4, vlookup: 1, pivotm: 2, autosum: 1 }; n.q4.internNext = n.q4.pivotNext = 0; n.q4.charge = 0.2; const c = S.g.cash; run(120); ok(S.g.cash === c && n.q4.charge === 0.2 && timeStands(), 'macros owned, the town in front: $0, and Hustle waits too');
  altTab(); run(60); ok(S.g.cash > c, `...in Excel they earn: $${Math.round(S.g.cash - c)} a minute`); }

// 4. she sets out while he is in Excel, he switches to the town
{ let caught = 0; for (const k of [1, 2, 3, 4]) { const n = night(1, k); altTab(); run(3); startVisit(false, 'peek'); n.visit.fake = false; n.visit.lean = false; run(1); altTab(); const c = n.clock; run(40); if (n.catches || n.everCaught) caught++; ok(n.clock > c, `seed ${k}: her walk to the door runs on in town, and the clock with it`); } ok(caught === 4, `she arrives and catches him with the game up: ${caught} of 4`); }

// 5. what is under way, and what isn't
const is = (what: string, want: boolean, set: (n: ReturnType<typeof N>) => void, day = 5) => { const n = night(day); set(n); ok(timeStands() === want && (clockRate() === 0) === want, `${what}: ${want ? 'stands still' : 'runs'}`); };
is('the town in front', true, () => {});
is('the phone in his hand', true, n => { n.preMenu = 'phone'; });
is('a service open', true, n => { n.svc = 'forge'; });
is('Excel', false, n => { n.monitor = 'excel'; });
is('the switch to Excel', false, n => { altTab(); });
is('the switch back', false, n => { n.monitor = 'excel'; altTab(); });
is('at the door', false, () => { setPeeking(true); });
is('a call ringing', false, () => { spawnInterrupt('mom', true); });
is('her request', false, () => { startAsk('wine'); });
is('the dog up', false, n => { n.dog.stage = 'up'; n.dog.t = 9; });
is('her visit', false, () => { startVisit(false, 'chat'); });
is('her answer to a text on its way', false, n => { n.herReply = { msg: 'x', t: 2, wait: 1 }; });
is("the Eclipse's drop beat", false, n => { n.beat = { s: 'on', t: 0, look: 0 }; }, 6);
is('her question on the first Monday', false, n => { n.turn!.stage = 'ask'; }, 0);
is("Monday's first hour", true, () => {}, 0);
is('the dungeon', false, () => { travelToDungeon(); });
{ const n = night(5); spawnInterrupt('mom', true); const c = n.clock; let t = 0; while (n.interrupts.length && t < 90) { step(dt); t += dt; } run(3); ok(n.clock > c && timeStands(), `a ringing call runs out (${t.toFixed(0)} s), then the town stands still again`); }
{ const n = night(5); let bad = 0; for (let i = 0; i < 40; i++) { const c = n.clock, s = n.stood ?? 0; altTab(); for (let k = 0; k < 7; k++) step(dt); const up = n.monitor === 'excel' && !n.switching; if (up && n.clock === c) bad++; run(2); if ((n.stood ?? 0) > s && n.monitor === 'excel') bad++; } ok(bad === 0, 'Tab, Tab, Tab: never Excel up with the clock standing'); }

// the noise he made a moment ago: its chip and his shout go, the bar waits
{ const n = night(2); travelToDungeon(); run(2); n.location = 'town'; n.run = null; n.enemies = []; noiseAdd(9, 'level'); const v = n.noise; ok(noiseEvents.length > 0 && !!shoutShown(), 'a shout as he lands in town'); run(6); ok(!shoutShown() && n.noise === v && n.noise > 0, 'six seconds on: the shout is gone, the bar still holds what she heard'); }

// the words
{ night(5); ok(deskTip('clock').includes("It stands still while you're in town. It runs in the dungeon and in Excel. Town errands cost a few minutes each."), "the clock's tooltip"); ok(deskView().still === true, 'its digits go quieter'); altTab(); ok(!deskView().still, '...and dark again at once with the switch'); }
{ night(0); ok(deskTip('clock').includes("It runs in the dungeon. Town errands") && !deskTip('clock').includes('Excel'), "Monday's first hour: no word of Excel"); }
ok(descendTip(1).includes("min, and the night's clock starts to run.") || /and the night's clock starts to run\./.test(descendTip(1)), "the cathedral's tooltip");
ok(TUT.portal.record!.includes('stands still in town') && !/only runs/.test(JSON.stringify(TUT)), "the portal step's record");
console.log(fail ? `${fail} FAILED` : 'ALL PASS'); process.exit(fail ? 1 : 0);
