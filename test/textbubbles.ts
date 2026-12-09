// Texts over the lying phone (#250): the first text of a burst buzzes once and adds PHONE_BUZZ_NOISE through the one Noise
// meter, face down / in hand / in a call: no buzz, no bubble; at most 3 up, shown 3.5 s + 0.06 s per character then a 0.3 s
// fade; a run from one sender shares a header; her texts waiting for an answer carry the timer chip; a click opens the
// phone at that chat; and every face-up text wakes the desk screen as the Banners state (2026-12-04): the screen is
// lit from the frame the text arrives, in the sender's tint, for as long as a bubble is up plus TEXTBUB_LIT_AFTER_SEC.
// Run: npx tsx test/textbubbles.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { textIn, textsView, updateTexts, textChat, phoneUp } from '../src/systems/texts';
import { deskView } from '../src/render/deskView';
import { spawnInterrupt, updateInterrupts, openPhone, togglePhoneDown } from '../src/systems/interrupts';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const fresh = () => {
  S.g = initialState(); S.g.day = 4; startNight(); S.g.howto = false; S.g.screen = 'night'; (S.g as { voice: unknown }).voice = null;
  const n = N(); n.noise = 0; n.dog.next = 1e9; n.threat = 100; n.interrupts = []; n.phoneDown = 0;
  updateTexts(0);   // the night is new: the module forgets the last one
  return n;
};
const run = (sec: number) => { for (let i = 0; i < Math.round(sec * 60); i++) updateTexts(1 / 60); };

// a buzz: once per burst, Noise through the one meter
let n = fresh();
ok(phoneUp(), 'the phone lies face up and shows');
textIn('Billy', 'boys', 'raid at 11?');
ok(n.noise === T.PHONE_BUZZ_NOISE, `the first text buzzes: Noise +${T.PHONE_BUZZ_NOISE}`);
run(1); textIn('Mike', 'boys', 'in'); run(1); textIn('Mike', 'boys', 'bring fuel');
ok(n.noise === T.PHONE_BUZZ_NOISE, 'the rest of the burst is silent: Noise unchanged');
run(T.PHONE_BURST_GAP_SEC + 0.5); textIn('Lance', 'boys', 'hello');
ok(n.noise === 2 * T.PHONE_BUZZ_NOISE, 'a new burst buzzes again');

// face down: nothing
n = fresh(); n.phoneDown = 5;
textIn('Billy', 'boys', 'hello'); ok(n.noise === 0 && textsView().length === 0, 'face down: no buzz, no Noise, no bubble');
n.phoneDown = 0; ok(textsView().length === 0, 'and it does not turn up when the phone is flipped back');
// in hand, in a call
n = fresh(); n.preMenu = 'phone'; textIn('Billy', 'boys', 'hello'); ok(n.noise === 0 && textsView().length === 0, 'in your hand: nothing');
n = fresh(); spawnInterrupt('mom', true); textIn('Billy', 'boys', 'hello'); ok(n.noise === 0 && textsView().length === 0, 'in a call: nothing');

// how many, how long, the fade
n = fresh();
for (let i = 0; i < 5; i++) { textIn('Billy', 'boys', 'x' + i); run(0.1); }
ok(textsView().length === T.TEXTBUB_MAX, `at most ${T.TEXTBUB_MAX} up (the oldest goes first)`);
n = fresh(); const msg = 'a'.repeat(20); textIn('Billy', 'boys', msg);
const sec = T.TEXTBUB_SEC + T.TEXTBUB_PER_CHAR * msg.length;
run(sec - 0.1); ok(textsView().length === 1 && textsView()[0].a === 1, `${sec.toFixed(1)} s for ${msg.length} characters: still solid just before`);
run(0.2); ok(textsView().length === 1 && textsView()[0].a < 1, 'then it fades');
run(T.TEXTBUB_FADE); ok(textsView().length === 0, `and is gone ${T.TEXTBUB_FADE} s later`);

// a run from one sender shares a header
n = fresh(); textIn('Mike', 'boys', 'one'); textIn('Mike', 'boys', 'two'); textIn('Billy', 'boys', 'three');
ok(textsView().map(b => b.head).join() === 'true,false,true', 'a run shares one header; a new sender starts another');

// her text waiting for an answer carries the timer chip
n = fresh(); n.interrupts = []; spawnInterrupt('text', true);
updateInterrupts(1); updateInterrupts(1);
const v = textsView(); ok(v.length > 0 && v.every(b => b.who === 'Jessie') && v[v.length - 1].chip > 0 && v.slice(0, -1).every(b => b.chip === 0), `her text carries the timer chip, on the newest bubble (${v[v.length - 1]?.chip} s)`);
ok(textChat() === 'babe', 'a click opens her chat');
n = fresh(); textIn('Billy', 'boys', 'hello'); ok(textChat() === 'boys', 'the boys chat opens The Boys');
openPhone(); ok(n.phApp === 'boys' && n.preMenu === 'phone', 'a click: the phone comes up at that chat'); ok(textsView().length === 0, 'and what floated over it is read');
n = fresh(); openPhone(); ok(n.phApp === 'home', 'no text up: the home screen, as before');
n = fresh(); textIn('Billy', 'boys', 'hello'); openPhone('babe'); ok(n.phApp === 'babe', 'a click on a bubble names its chat');

// the face-down flip hides what is up
n = fresh(); textIn('Billy', 'boys', 'hello'); togglePhoneDown(); ok(n.phoneDown > 0 && textsView().length === 0, 'flipped face down: the bubbles go');


// the Banners state: a face-up text lights the desk screen, from the very frame it arrives, whoever it is from
const screen = () => deskView() as { phone: string; tint?: string; banners?: { who: string; what: string; app: string }[] };
for (const [who, chat, tint, bw] of [['Billy', 'boys', 'boys', 'The Boys'], ['Jessie', 'babe', 'babe', 'Jessie'], ['Boss', 'work', 'work', 'Boss']] as const) {
  n = fresh(); ok(screen().phone === 'off', `${chat}: before the text, the screen is off`);
  textIn(who, chat, 'raid at 11?');
  const d = screen(); ok(d.phone === 'lock' && d.tint === tint && d.banners?.[0]?.who === bw, `${chat}: face up, the screen is Banners the same frame, in ${tint}'s colour (${d.phone}, ${d.tint}, ${d.banners?.[0]?.who})`);
}
n = fresh(); textIn('Billy', 'boys', 'hello');
const sec2 = T.TEXTBUB_SEC + T.TEXTBUB_PER_CHAR * 5 + T.TEXTBUB_FADE;
run(sec2 - 0.1); ok(textsView().length === 1 && screen().phone === 'lock', 'lit while a bubble is up');
run(0.3); ok(textsView().length === 0 && screen().phone === 'lock', `the bubble gone: still lit (${T.TEXTBUB_LIT_AFTER_SEC} s more)`);
run(T.TEXTBUB_LIT_AFTER_SEC - 0.4); ok(screen().phone === 'lock', 'lit just before the end of the hold');
run(0.5); ok(screen().phone === 'off', 'then back to off');
n = fresh(); textIn('Billy', 'boys', 'one'); run(1); textIn('Mike', 'boys', 'two'); run(1); textIn('Lance', 'boys', 'three');
ok(screen().banners?.map(b => b.what).join('|') === 'Lance: three|Mike: two|Billy: one', 'the lock screen lists the recent texts, newest first, each with its sender');
// the other states keep their own screens
n = fresh(); n.phoneDown = 5; textIn('Billy', 'boys', 'x'); ok(screen().phone === 'down', 'face down: the back, no wake');
n = fresh(); textIn('Billy', 'boys', 'x'); togglePhoneDown(); ok(screen().phone === 'down', 'flipped face down while lit: face down wins');
n = fresh(); n.preMenu = 'phone'; textIn('Billy', 'boys', 'x'); ok(screen().phone === 'hand', 'in your hand: the hand state');
n = fresh(); spawnInterrupt('mom', true); textIn('Billy', 'boys', 'x'); ok(screen().phone === 'call', 'in a call: the call screen');
n = fresh(); textIn('Billy', 'boys', 'x'); openPhone(); n.preMenu = null; ok(screen().phone === 'off', 'read (picked up, put back): the screen does not light again');
// her waiting text (an interrupt) holds the screen as before, and the bubble path adds to it
n = fresh(); spawnInterrupt('text', true); updateInterrupts(1); updateInterrupts(1);
ok(screen().phone === 'lock' && screen().tint === 'babe', 'her waiting text: the lock screen in her colour');

if (fails) { console.log(`\n${fails} FAILED`); process.exit(1); } else console.log('\nall passed');
