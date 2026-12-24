// Monday's bedtime and her goodnight (O4, #460; onboarding spec §6 chapter 4): she goes to bed at 00:00, and as she goes her text:
// "Your side's cold." and her photo, whatever her Mood (red: "Still mad. Your side's cold anyway.", #601). Once a night, on a replayed Monday
// too. The photo never unsends, not even with the night; opening it gives Goodwill the first time. Asleep means quiet: Noise is Tuesday's, so nothing wakes her.
// The phone on Monday: her chat only. Run: npx tsx test/goodnight.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { on, bedAt } from '../src/systems/week';
import { updateApartment } from '../src/systems/apartment';
import { updateSelfies, openPhoto, photoLeft } from '../src/systems/selfies';
import { GOODNIGHT_LINE, GOODNIGHT_LINE_RED } from '../src/data/teases';
import { noiseAdd } from '../src/systems/noise';
import { phoneView } from '../src/render/phoneView';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const night = (day = 0, mood = 60) => {
  S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.mood = mood; n.walkby = true;   // the hoodie goodnight is its own test (walkby.ts)
  return n;
};
const toBed = (n: ReturnType<typeof N>) => { n.clock = 24 * 60 + 1; n.apt.t = 0; n.apt.moving = 0; n.apt.lastVisitEnd = n.threat; updateApartment(1 / 60); };
const thread = () => S.g.herThread ?? [];

ok(on('goodnight') && !on('bed') && bedAt() === 24 * 60 || (night(0), bedAt() === 24 * 60 && on('goodnight') && !on('bed')), 'Monday: she goes to bed at 00:00, her goodnight is on, the waking meter is not');
let n = night(0, 10); toBed(n);
ok(n.apt.asleep, 'Monday: asleep at 00:00');
const both = (line: string) => thread().length === 2 && thread()[0].s === 'l' && thread()[0].text === line && thread()[1].s === 'photo' && thread()[1].text === 'goodnight';
ok(both(GOODNIGHT_LINE), `Mood green: "${GOODNIGHT_LINE}" and her photo`);
n.threat += T.SELFIE_SEC + 5; updateSelfies(1 / 60); ok(thread()[1].s === 'photo' && photoLeft(thread()[1]) === null, 'sixty seconds on: still there, and no clock on it');
n.apt.asleep = false; n.apt.activity = 'tv'; toBed(n); ok(thread().length === 2, 'once a night: she does not text again');
S.g.nightsPlayed++; updateSelfies(1 / 60); ok(thread()[1].s === 'photo', 'the night over, unopened: it stays');
const gw0 = S.g.goodwill; openPhoto(1); ok(S.g.goodwill === gw0 + T.SELFIE_GOODWILL, 'opening it: Goodwill, the first time');
n = night(0, T.MOOD_RED + 5); toBed(n); ok(both(GOODNIGHT_LINE_RED), `Mood red: "${GOODNIGHT_LINE_RED}" and the same photo`);
n = night(0, T.MOOD_GREEN + 1); toBed(n); ok(both(GOODNIGHT_LINE), 'Mood yellow: as green');
S.g.day = 0; startNight(); n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.walkby = true; toBed(n); ok(thread().filter(l => l.text === 'goodnight').length === 2, 'Monday played again: she sends it again');
for (const d of [0, 1, 2, 3, 4, 5, 6]) { night(d); console.log(`     ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][d]}: she goes to bed at ${bedAt() === Infinity ? 'no hour' : bedAt() / 60 - 24 + ' h past midnight'}`); }
n = night(4, 10); toBed(n); ok(thread()[0].text === 'night night' && thread()[1]?.text === 'duvet' && thread()[1].keep === true, 'another night she goes to bed: "night night" and the duvet selfie, as built');
n = night(4, T.MOOD_RED + 5); toBed(n); ok(thread().length === 1 && thread()[0].text === 'night', '...red: "night" alone, as built');
n = night(7, 10); toBed(n); ok(both(GOODNIGHT_LINE), "week two's Monday: hers again");
// asleep means quiet: Noise is Tuesday's
n = night(0, 60); toBed(n); const w0 = n.apt.wake; noiseAdd(80, 'yell'); ok(n.apt.wake === w0 && n.noise === 0, 'asleep on Monday: a yell wakes nothing (no Noise yet)');
n = night(1, 60); n.clock = 24 * 60 + 1; n.apt.asleep = true; n.apt.activity = 'sleep'; const w1 = n.apt.wake; noiseAdd(80, 'yell'); ok(n.apt.wake > w1, 'Tuesday: Noise is on (a yell fills her waking bar)');
// the phone
n = night(0, 60); n.phApp = 'home' as never; const home = phoneView() as { screen: string; shop: boolean };
ok(home.screen === 'home' && home.shop === false, 'Monday\'s phone: Messages only on the home screen (no Shop)');
n.phApp = 'messages' as never; const msgs = phoneView() as { rows: { id: string }[] };
ok(msgs.rows.length === 1 && msgs.rows[0].id === 'babe', 'Messages on Monday: her chat only');
n = night(2, 60); n.phApp = 'home' as never; ok((phoneView() as { shop: boolean }).shop === true, 'Wednesday: the Shop is on the phone');
n.phApp = 'messages' as never; ok((phoneView() as { rows: unknown[] }).rows.length === 2, 'Wednesday: and the boys\' chat');
console.log(fails ? `${fails} FAILED` : 'PASS');
process.exit(fails ? 1 : 0);
