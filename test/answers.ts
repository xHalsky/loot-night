// One rule for every answer to her (claude/loot-night-her-asides.md §2, docs/design/her-asides.md; 0.226.0 on): each answer is
// the table's, applied the moment it is given, in a chat visit, the lap sit (test/lapsit.ts) and the lean-in.
// Run: npx tsx test/answers.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { updateVisits, triggerVisitNow, chatAnswer } from '../src/systems/visits';
import { startLap, updateLap, answer as leanAnswer } from '../src/systems/lap';
import { SWEET, MEH, RUDE } from '../src/systems/answers';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const night = (day = 1, gw = 0) => {
  S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; S.g.goodwill = gw;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.apt.lastVisitEnd = 1e9; n.location = 'dungeon'; n.monitor = 'excel'; n.tease.left = 0; n.tease.bedAt = 1e9;
  n.mood = 30;
  return n;
};
const run = (sec: number) => { for (let i = 0; i < Math.round(sec * 60); i++) updateVisits(1 / 60); };
const toIn = () => { for (let i = 0; i < 60 * 15 && !(N().visit.stage === 'in' && N().visit.checked); i++) updateVisits(1 / 60); };
const chat = (day = 1) => { const n = night(day); triggerVisitNow('chat'); toIn(); return n; };

// --- each row in a chat ---
let n = chat(), m = n.mood;
ok(n.visit.result === 'chat' && !!n.visit.chat, 'a chat: she asks');
chatAnswer(SWEET); ok(n.mood === m + T.ANSWER_SWEET_MOOD, `sweet: Mood +${-T.ANSWER_SWEET_MOOD} at once`);
run(T.ANSWER_STAY_SEC - 0.2); ok(n.visit.chat!.asked === 1 && !!n.visit.chat!.react, `sweet: she stays a bit (${T.ANSWER_STAY_SEC} s) before the next question`);
run(0.3); ok(!n.visit.chat!.react, '...then the next question');
m = n.mood; chatAnswer(MEH); ok(n.mood === m + T.ANSWER_MEH_MOOD, `meh: Mood +${-T.ANSWER_MEH_MOOD}`);
run(T.ANSWER_NEXT_SEC + 0.05); ok(!n.visit.chat!.react && n.visit.chat!.asked === 2, `meh: the next question after ${T.ANSWER_NEXT_SEC} s`);
m = n.mood; run(T.CHAT_ASK_SEC + 0.05); ok(n.mood === m + T.ANSWER_SILENT_MOOD, `silence (her bar ran out): Mood -${T.ANSWER_SILENT_MOOD}, not meh`);
run(T.ANSWER_NEXT_SEC + 0.05); ok(n.visit.result === 'chatMeh', 'after the third she goes (1 sweet: no Goodwill)');

// three sweet: Goodwill for the talk
n = chat(); m = n.mood; const g0 = S.g.goodwill;
for (let k = 0; k < 3; k++) { chatAnswer(SWEET); run(T.ANSWER_STAY_SEC + 0.05); }
ok(n.mood === m + 3 * T.ANSWER_SWEET_MOOD && S.g.goodwill === g0 + T.GOODWILL_CHAT, `three sweet: Mood +${-3 * T.ANSWER_SWEET_MOOD} (+3 each), Goodwill +${T.GOODWILL_CHAT} for the talk`);

// one rude ends it, no silence cost after
n = chat(); m = n.mood;
chatAnswer(RUDE); ok(n.mood === m + T.ANSWER_RUDE_MOOD, `rude: Mood -${T.ANSWER_RUDE_MOOD}`);
run(T.ANSWER_NEXT_SEC + 0.05); ok(n.visit.result === 'chatBad' && !n.visit.chat, 'one rude answer ends the chat');
run(T.CHAT_ASK_SEC * 3); ok(n.mood === m + T.ANSWER_RUDE_MOOD, 'no more questions, so no silence cost');
ok(n.visit.stage === 'idle', 'she has gone');
ok(n.apt.lastVisitEnd >= n.threat - 1 / 60 + T.RUDE_DELAY_SEC - 0.5, `rude: her next visit comes ${T.RUDE_DELAY_SEC} s later (the gap counts from the end, pushed back)`);
// a meh-ended chat: no delay
n = chat(); for (let k = 0; k < 3; k++) { chatAnswer(MEH); run(T.ANSWER_NEXT_SEC + 0.05); } run(0.1);
ok(n.visit.stage === 'idle' && Math.abs(n.apt.lastVisitEnd - n.threat) < 0.5, 'a meh chat: her next visit on the usual gap');

// the headset: no instant end; muffled, each question left unanswered is silence
n = night(); n.headset = true; m = n.mood; triggerVisitNow('chat'); toIn();
ok(n.visit.result === 'chat' && !!n.visit.chat, 'the headset on: the chat goes on (no instant "Are you even listening?")');
run(3 * (T.CHAT_ASK_SEC + T.ANSWER_NEXT_SEC) + 0.5);
ok(n.mood === m + 3 * T.ANSWER_SILENT_MOOD, `three silences: Mood -${3 * T.ANSWER_SILENT_MOOD} (the worst case)`);

// switching to the game during her sweet stay is a catch: the stay costs screen time
n = chat(); chatAnswer(SWEET); n.monitor = 'rpg'; run(0.05);
ok(n.visit.result === 'caught' || n.visit.result === 'forgiven', 'the game on screen while she stays: caught (the night\'s first is forgiven, as any catch)');

// --- the lean-in (Paweł 2026-12-09: the table too) ---
const lean = () => { const n = night(1); n.monitor = 'rpg'; startLap(); for (let i = 0; i < 120 && n.lap!.stage !== 'ask'; i++) updateLap(1 / 60); return n; };
const leanRun = (sec: number) => { for (let i = 0; i < Math.round(sec * 60); i++) updateLap(1 / 60); };
n = lean(); m = n.mood;
leanAnswer(SWEET); ok(n.mood === m + T.ANSWER_SWEET_MOOD && n.lap!.t === T.ANSWER_STAY_SEC, 'lean-in, sweet: the table, she stays leaning a bit');
leanRun(T.ANSWER_STAY_SEC + 0.05); leanAnswer(SWEET); leanRun(T.ANSWER_STAY_SEC + 0.05); m = n.mood; const g1 = S.g.goodwill;
leanAnswer(MEH); ok(n.mood === m + T.ANSWER_MEH_MOOD, 'lean-in, meh: the table');
leanRun(T.ANSWER_NEXT_SEC + 0.05); leanRun(2);
ok(S.g.goodwill === g1 + T.GOODWILL_LAP && !n.lap, `two sweet: Goodwill +${T.GOODWILL_LAP}, and she goes`);
ok(Math.abs(n.apt.lastVisitEnd - (n.threat + T.LAP_CALM_SEC)) < 2, `...leaving you alone ${T.LAP_CALM_SEC} s`);
n = lean(); m = n.mood; leanAnswer(RUDE); leanRun(T.ANSWER_NEXT_SEC + 0.05); leanRun(2);
ok(n.mood === m + T.ANSWER_RUDE_MOOD && !n.lap, 'lean-in, one rude answer: she gets up');
ok(Math.abs(n.apt.lastVisitEnd - (n.threat + T.LAP_CALM_SEC + T.RUDE_DELAY_SEC)) < 2, `...and leaves you alone ${T.RUDE_DELAY_SEC} s longer`);
n = lean(); m = n.mood; leanRun(T.LAP_ASK_SEC + 0.05); ok(n.mood === m + T.ANSWER_SILENT_MOOD, 'lean-in, silence: the table');

console.log(fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
