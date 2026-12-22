// Her voice on the desk (claude/loot-night-her-voice.md, 0.264.0): her questions type into her window and murmur; her reply bar waits for the
// last letter; her bubbles hold typing + 2.5 s + 0.06 s a character (at most 8 s). The blip and the murmur's sound are the browser's
// (test/sound.py); this is the rules and the view.
// Run: npx tsx test/herVoice.ts
import './lib/headless';   // first: herView pulls in a drawing module
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { updateVisits, triggerVisitNow } from '../src/systems/visits';
import { updateAsks, startAsk } from '../src/systems/asks';
import { herAskBegin, herTyping, herTyped, murmurLog, askLine } from '../src/systems/herType';
import { say, sayHold } from '../src/core/fx';
import { herView, sayTyped, herDialog } from '../src/render/herView';
/** #378: her window waits on you in the dialogue window now (herDialog), not in her panel's view */
const hvw = () => { herView(); return { win: herDialog() ?? undefined } as Record<string, unknown>; };
import { herReset } from '../src/ui/prefs';
import { waitCue, setWaitSound, waitLog } from '../src/render/waitCue';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const TT = T as unknown as Record<string, number>;
const night = (day = 2) => {
  S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.apt.lastVisitEnd = 1e9; n.location = 'dungeon'; n.monitor = 'excel'; n.tease.left = 0; n.tease.bedAt = 1e9; n.mood = 30;
  return n;
};
const run = (sec: number) => { for (let i = 0; i < Math.round(sec * 60); i++) { updateVisits(1 / 60); updateAsks(0); } };
const toIn = () => { for (let i = 0; i < 60 * 15 && !(N().visit.stage === 'in' && N().visit.checked); i++) updateVisits(1 / 60); };
const peek = () => { TT.QUIP_CHANCE = 1; const n = night(2); n.turn = null; herReset(3); triggerVisitNow('peek'); n.visit.lean = false; toIn(); return n; };
type W = { win?: { line?: string; pills?: unknown[]; bar?: number; ask?: boolean; blink?: boolean } };
const typeSec = (line: string) => line.length / T.HER_ASK_CPS;

// --- her bubbles: the hold ---
ok(T.HER_SAY_CPS === 30 && T.HER_SAY_HOLD_BASE_SEC === 2.5 && T.HER_SAY_HOLD_PER_CHAR_SEC === 0.06 && T.HER_SAY_HOLD_MAX_SEC === 8, 'the numbers: 30 letters a second, 2.5 s + 0.06 s a character, at most 8 s');
const mid = 'I forgot my towel.';   // 18 characters
ok(Math.abs(sayHold(mid) - (18 / 30 + 2.5 + 0.06 * 18)) < 1e-9, 'a bubble holds its typing + 2.5 s + 0.06 s a character');
ok(sayHold('x'.repeat(200)) === 8, '...at most 8 s');
let n = night();
say(mid); ok(Math.abs(N().say![0].max - sayHold(mid)) < 1e-9, 'say() uses it');
say('Own hold line.', 14); ok(N().say![1].max === 14, 'a line with its own hold (the turn\'s) keeps it');
n.say = []; say(mid); n.say![0].t = n.say![0].max - 0.5; ok(sayTyped() === 15, 'a bubble 0.5 s old: 15 letters in');
n.say![0].t = n.say![0].max - 5; ok(sayTyped() >= mid.length, '...and all of it later');

// --- an aside: types in, murmurs once, the bar waits for the last letter ---
n = peek();
const q = n.visit.quip!;
ok(n.visit.result === 'quip' && !!q, 'a believed peek, the roll hit: she asks');
const drawn = () => { const w = (hvw() as W).win as { line?: string; typed?: number }; return w.line!.slice(0, w.typed ?? 1e9); };   // #560: the window gets the whole line and how much of it is in
const line = drawn(), full = `"${(n.herTy?.line ?? '').slice(1, -1)}"`;
ok(herTyping() && n.herTy!.line === full && line.length < full.length, `she is typing it (${line.length} of ${full.length} letters in at the start)`);
ok(!(hvw() as W).win!.pills && (hvw() as W).win!.ask === true, 'no pills while she types; the window says it is a question');
ok(murmurLog.length >= 1, 'the murmur: she made one when it began');
const ml = murmurLog.length, t0 = q.t;
run(typeSec(full) / 2); ok(q.t === t0 && herTyping(), 'half typed: her bar has not moved');
run(typeSec(full) / 2 + 0.05); ok(!herTyping() && drawn() === full, 'typed: the whole line');
ok(!!(hvw() as W).win!.pills && (hvw() as W).win!.pills!.length === 3, '...and her three pills');
run(1); ok(q.t < t0 - 0.9 && q.t > t0 - 1.1, 'her bar drains only from the last letter');
herView(); herView(); ok(murmurLog.length === ml, 'drawn again and again: typed once, murmured once');
n.headset = true; herView(); n.headset = false; herView(); ok(murmurLog.length === ml && herTyped(full) === full.length, 'the headset off again: the line whole, no second murmur');

// --- the murmur: one of three, never the same twice in a row, all three heard ---
n = night(); murmurLog.length = 0;
for (let i = 0; i < 40; i++) herAskBegin('"Hm?"');
let twice = false; for (let i = 1; i < murmurLog.length; i++) if (murmurLog[i] === murmurLog[i - 1]) twice = true;
ok(murmurLog.length === 40 && !twice, 'forty questions in a row: never the same murmur twice in a row');
ok([0, 1, 2].every(k => murmurLog.includes(k)), '...and all three heard');
const before = Math.random; let drew = 0; Math.random = () => { drew++; return before(); };
herAskBegin('"Hm?"'); Math.random = before; ok(drew === 0, 'the murmur never draws from Math.random (the sims\' dice stay where they were)');

// --- the headset: muffled, silent, the time intact ---
n = night(); murmurLog.length = 0; n.headset = true; herAskBegin('"Mm-hm?"');
ok(murmurLog.length === 0 && !herTyping(), 'headset on: no murmur and nothing types');
n.headset = false; ok(herTyped('"Mm-hm?"') === '"Mm-hm?"'.length && murmurLog.length === 0, 'taken off: the line whole, no murmur');

// --- the chat: the first question types, then its bar runs ---
n = night(2); triggerVisitNow('chat'); toIn();
const c = n.visit.chat!; ok(n.visit.result === 'chat' && herTyping(), 'a chat: she types the first question');
run(typeSec(c.line) - 0.1); ok(c.t === T.CHAT_ASK_SEC, 'its bar is full while she types');
run(0.3); ok(c.t < T.CHAT_ASK_SEC, '...and drains after');

// --- the cuddle ask ---
n = night(2); triggerVisitNow('cuddle'); toIn();
ok(n.visit.result === 'ask' && herTyping(), 'the cuddle ask types');
const cv = n.visit.t; run(0.3); ok(n.visit.t === cv, '...her seconds wait'); run(typeSec(n.herTy!.line)); run(1); ok(n.visit.t < cv - 0.9, '...then run');

// --- the towel and the wine ---
n = night(5); startAsk('towel'); const k = n.herAsk!, tl = askLine('towel');
ok(herTyping() && drawn().length < tl.length && !(hvw() as W).win!.pills, 'the towel: it types, no pill yet');
for (let i = 0; i < 20; i++) updateVisits(1 / 60);
ok(k.t === T.ASK_SEC, '...her seconds wait'); run(typeSec(tl) + 1); ok(k.t < T.ASK_SEC && (hvw() as W).win!.line === tl && ((hvw() as W).win!.pills?.length ?? 0) === 1, '...then run, with the pill');

// --- a question that has gone is dropped (a catch, the visit over) ---
n = peek(); n.monitor = 'rpg'; run(0.1); ok(!herTyping(), 'a catch while she types: the typing is dropped, her time is not held');

// --- the A2 cue on a question: the blink, no blip ---
let blips = 0; setWaitSound(() => { blips++; }); waitLog.length = 0;
const lit = waitCue('her:test|a', 'her', 1000, true); waitCue('her:test2|a', 'her', 2000);
ok(lit && waitLog.length === 2 && blips === 1, 'a question\'s wait blinks without its blip; her other waits keep theirs');

console.log(fails ? `\n${fails} FAILED` : '\nPASS');
process.exit(fails ? 1 : 0);
