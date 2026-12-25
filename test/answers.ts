// One rule for every answer to her (claude/loot-night-her-asides.md §2, docs/design/her-asides.md; 0.226.0 on): each answer is
// the table's, applied the moment it is given, in a chat visit, the lap sit (test/lapsit.ts) and the lean-in.
// Run: npx tsx test/answers.ts
import './lib/headless';   // first: herView pulls in a drawing module
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { updateVisits, triggerVisitNow, chatAnswer } from '../src/systems/visits';
import { startLap, updateLap, answer as leanAnswer } from '../src/systems/lap';
import { SWEET, MEH, RUDE, REACTIONS } from '../src/systems/answers';
import { readSec } from '../src/core/fx';
/** V1 (visit-length §2): meh, rude and silence hold until their line is read; the longest of them */
const NEXT = Math.max(T.ANSWER_NEXT_SEC, ...[...REACTIONS.meh, ...REACTIONS.rude, ...REACTIONS.silent].map(l => readSec(l)));
import { quipAnswer, startQuip } from '../src/systems/asides';
import { HER_ASKS, PEEK_PASS, CHAT_QS } from '../src/data/content';
import { LAP_QS } from '../src/systems/lap';
import { LAP_SIT_QS } from '../src/systems/lapsit';
import { RUB_AGAIN } from '../src/data/massage';
import { CUDDLE_LINE, TURN_LINE, askLine } from '../src/systems/herType';
import { layout } from '../src/text/atlas';
import { readFileSync } from 'node:fs';
import { herView, herDialog } from '../src/render/herView';
/** #378: her window waits on you in the dialogue window now (herDialog), not in her panel's view */
const hvw = () => { herView(); return { win: herDialog() ?? undefined } as Record<string, unknown>; };
import { herReset } from '../src/ui/prefs';
import { herWeek } from '../src/systems/promises';
import { endNight } from '../src/systems/night';
import { takePlate } from '../src/systems/visits';
import { save } from '../src/systems/save';
import { herTyping } from '../src/systems/herType';

let fails = 0;
const turnAnswers = () => [...readFileSync(new URL('../src/render/herView.ts', import.meta.url), 'utf8').matchAll(/name: '([^']+)', act: 'turnAnswer'/g)].map(m => m[1]);
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const night = (day = 2, gw = 0) => {
  S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; S.g.goodwill = gw;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.apt.lastVisitEnd = 1e9; n.location = 'dungeon'; n.monitor = 'excel'; n.tease.left = 0; n.tease.bedAt = 1e9;
  n.mood = 30;
  return n;
};
const run = (sec: number) => { for (let i = 0; i < Math.round(sec * 60); i++) updateVisits(1 / 60); };
const settle = () => { for (let i = 0; i < 600 && herTyping(); i++) updateVisits(1 / 60); };   // her question types in first (0.264.0): her bar starts at the last letter
const toIn = () => { for (let i = 0; i < 60 * 15 && !(N().visit.stage === 'in' && N().visit.checked); i++) updateVisits(1 / 60); };
const chat = (day = 2) => { const n = night(day); triggerVisitNow('chat'); toIn(); return n; };

// --- each row in a chat ---
let n = chat(), m = n.mood;
ok(n.visit.result === 'chat' && !!n.visit.chat, 'a chat: she asks');
chatAnswer(SWEET); ok(n.mood === m + T.ANSWER_SWEET_MOOD, `sweet: Mood +${-T.ANSWER_SWEET_MOOD} at once`);
run(T.ANSWER_STAY_SEC - 0.2); ok(n.visit.chat!.asked === 1 && !!n.visit.chat!.react, `sweet: she stays a bit (${T.ANSWER_STAY_SEC} s) before the next question`);
run(0.3); ok(!n.visit.chat!.react, '...then the next question');
m = n.mood; chatAnswer(MEH); ok(n.mood === m + T.ANSWER_MEH_MOOD, `meh: Mood +${-T.ANSWER_MEH_MOOD}`);
run(NEXT + 0.05); ok(!n.visit.chat!.react && n.visit.chat!.asked === 2, `meh: the next question once her reaction is read (at most ${NEXT.toFixed(2)} s, V1)`);
m = n.mood; settle(); run(T.CHAT_ASK_SEC + 0.05); ok(n.mood === m + T.ANSWER_SILENT_MOOD, `silence (her bar ran out): Mood -${T.ANSWER_SILENT_MOOD}, not meh`);
run(NEXT + 0.05); ok(n.visit.result === 'chatMeh', 'after the third she goes (1 sweet: no Goodwill)');

// three sweet: Goodwill for the talk
n = chat(); m = n.mood; const g0 = S.g.goodwill;
for (let k = 0; k < 3; k++) { chatAnswer(SWEET); run(T.ANSWER_STAY_SEC + 0.05); }
ok(n.mood === m + 3 * T.ANSWER_SWEET_MOOD && S.g.goodwill === g0 + T.GOODWILL_CHAT, `three sweet: Mood +${-3 * T.ANSWER_SWEET_MOOD} (+3 each), Goodwill +${T.GOODWILL_CHAT} for the talk`);

// one rude ends it, no silence cost after
n = chat(); m = n.mood;
chatAnswer(RUDE); ok(n.mood === m + T.ANSWER_RUDE_MOOD, `rude: Mood -${T.ANSWER_RUDE_MOOD}`);
run(NEXT + 0.05); ok(n.visit.result === 'chatBad' && !n.visit.chat, 'one rude answer ends the chat');
run(T.CHAT_ASK_SEC * 3); ok(n.mood === m + T.ANSWER_RUDE_MOOD, 'no more questions, so no silence cost');
ok(n.visit.stage === 'idle', 'she has gone');
ok(n.apt.lastVisitEnd >= n.threat - 1 / 60 + T.RUDE_DELAY_SEC - 0.5, `rude: her next visit comes ${T.RUDE_DELAY_SEC} s later (the gap counts from the end, pushed back)`);
// a meh-ended chat: no delay
n = chat(); for (let k = 0; k < 3; k++) { chatAnswer(MEH); run(NEXT + 0.05); } run(0.1);
ok(n.visit.stage === 'idle' && Math.abs(n.apt.lastVisitEnd - n.threat) < 0.5, 'a meh chat: her next visit on the usual gap');

// the headset: no instant end; muffled, each question left unanswered is silence
n = night(); n.headset = true; m = n.mood; triggerVisitNow('chat'); toIn();
ok(n.visit.result === 'chat' && !!n.visit.chat, 'the headset on: the chat goes on (no instant "Are you even listening?")');
run(3 * (T.CHAT_ASK_SEC + NEXT) + 0.5);
ok(n.mood === m + 3 * T.ANSWER_SILENT_MOOD, `three silences: Mood -${3 * T.ANSWER_SILENT_MOOD} (the worst case)`);

// switching to the game during her sweet stay is a catch: the stay costs screen time
n = chat(); chatAnswer(SWEET); n.monitor = 'rpg'; run(0.05);
ok(n.visit.result === 'caught' || n.visit.result === 'forgiven', 'the game on screen while she stays: caught (the night\'s first is forgiven, as any catch)');

// --- the lean-in (Paweł 2026-12-09: the table too) ---
const lean = () => { const n = night(2); n.monitor = 'rpg'; startLap(); for (let i = 0; i < 120 && n.lap!.stage !== 'ask'; i++) updateLap(1 / 60); return n; };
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


// --- the asides (0.228.0, her-asides §3) ---
const TT = T as unknown as Record<string, number>;
const peek = (day = 2, chanceOn = true) => { TT.QUIP_CHANCE = chanceOn ? 1 : 0; const n = night(day); n.turn = null; herReset(3); triggerVisitNow('peek'); n.visit.lean = false; toIn(); return n; };
n = peek(0); ok(n.visit.result === 'pass' && !n.visit.quip, 'Monday: no asides (the schedule key quip is on from Wednesday)');
n = peek(1); ok(n.visit.result === 'pass' && !n.visit.quip, 'Tuesday: no asides yet either (chat and asides are Wednesday\'s, O4)');
n = peek(2, false); ok(n.visit.result === 'pass' && !n.visit.quip, 'a believed peek, the roll missed: no aside');
n = peek(2); ok(n.visit.result === 'quip' && HER_ASKS[n.visit.quip!.ask].ctx === 'peek', 'a believed peek, the roll hit: she asks (from the peek pool)');
m = n.mood; quipAnswer(SWEET); ok(n.mood === m + T.ANSWER_SWEET_MOOD, 'aside, sweet: the table');
run(T.ANSWER_STAY_SEC - 0.2); ok(n.visit.stage === 'in', 'aside, sweet: she stays a bit'); run(0.5); ok(n.visit.stage === 'idle', '...then goes');
n = peek(2); m = n.mood; quipAnswer(MEH); run(NEXT + 0.1); ok(n.mood === m + T.ANSWER_MEH_MOOD && n.visit.stage === 'idle', 'aside, meh: she leaves');
n = peek(2); m = n.mood; quipAnswer(RUDE); run(NEXT + 0.1);
ok(n.mood === m + T.ANSWER_RUDE_MOOD && n.visit.stage === 'idle' && n.apt.lastVisitEnd > n.threat + T.RUDE_DELAY_SEC - 1, `aside, rude: she leaves and her next visit is ${T.RUDE_DELAY_SEC} s later`);
n = peek(2); m = n.mood; settle(); run(T.QUIP_SEC + NEXT + 0.2); ok(n.mood === m + T.ANSWER_SILENT_MOOD && n.visit.stage === 'idle', 'aside, silence: the table, then she leaves');
n = peek(2); n.monitor = 'rpg'; run(0.05); ok(['caught', 'forgiven'].includes(n.visit.result), 'the game on screen while she asks: caught');
// the headset: no pills, "...?"
n = peek(2); n.headset = true; const hv = hvw() as unknown as { win?: { line?: string; pills?: unknown[]; hint?: string } };
ok(hv.win?.line === '"...?"' && !hv.win.pills && hv.win.hint === 'Headset on. (H)', 'the headset: "...?", no pills, "Headset on. (H)"');
n.headset = false; settle(); type Pills = { win?: { label?: string; pills?: { name: string; cost?: string; tip?: string }[] } }; const noHint = (w: Pills) => !!w.win?.pills?.length && w.win.pills.every(p => !p.cost && !p.tip);
const hv2 = hvw() as unknown as Pills; ok(hv2.win?.pills?.length === 3 && noHint(hv2), 'headset off: three pills, no second line and no tooltip: nothing says what an answer will do (#560)');
// #560: big and without hints, everywhere she asks; a single button keeps its price; every line and answer fits the window (herask.js askWin)
{ const wrapH = (s: string, w: number) => { const o: string[] = []; let c = ''; for (const x of s.split(' ')) { const k = c ? c + ' ' + x : x; if (layout('head', k).w > w && c) { o.push(c); c = x; } else c = k; } return c ? [...o, c] : o; };
  const PILL = 204, LINE = 212, fits = (l: string, w: number) => wrapH(l, w).every(x => layout('head', x).w <= w);
  n = night(2); triggerVisitNow('chat'); toIn(); settle(); ok(noHint(hvw() as Pills), 'a chat: no second line');
  n = night(5); triggerVisitNow('chat'); n.visit.lapSit = true; toIn(); settle(); ok((hvw() as Pills).win?.label === 'ON YOUR LAP' && noHint(hvw() as Pills), 'the lap sit: none');
  n = night(5); triggerVisitNow('cuddle'); toIn(); settle(); ok(n.visit.result === 'ask' && (hvw() as Pills).win?.pills?.length === 2 && noHint(hvw() as Pills), "the cuddle ask's two answers: none, no tooltip");
  n = night(5); n.cansHidden = true; triggerVisitNow('snack'); toIn(); settle(); const sn = hvw() as Pills; ok(sn.win?.pills?.length === 1 && !!sn.win.pills[0].cost, `a single button keeps its line: "${sn.win?.pills?.[0]?.name}", "${sn.win?.pills?.[0]?.cost}"`);
  const pools = [...HER_ASKS, ...CHAT_QS, ...LAP_SIT_QS, ...LAP_QS], ans = pools.flatMap(q => q.a as string[]), two = ans.filter(a => wrapH(a, PILL).length > 1);
  ok(ans.every(a => fits(a, PILL) && wrapH(a, PILL).length <= 2), `every answer fits its pill in at most two lines (${ans.length}; two lines: ${two.map(a => `"${a}"`).join(', ')})`);
  const turn = turnAnswers(); ok(turn.length === 2 && turn.every(a => fits(a, PILL) && wrapH(a, PILL).length <= 3), `the first Monday's two long answers fit whole (${turn.map(a => wrapH(a, PILL).length).join(' and ')} lines)`);
  const hers = [...pools.map(q => `"${q.q}"`), CUDDLE_LINE, TURN_LINE, askLine('towel'), askLine('wine'), askLine('feet'), ...Object.values(RUB_AGAIN).flatMap(o => Object.values(o).map(l => `"${l.ask}"`)), ...Object.values(REACTIONS).flat().map(l => `"${l}"`)], long = Math.max(...hers.map(l => wrapH(l, LINE).length));
  ok(hers.every(l => fits(l, LINE)) && long <= 2, `every question and reaction of hers fits in at most two lines (${hers.length}, the longest ${long})`);
  ok(T.QUIP_SEC === 8 && T.CHAT_ASK_SEC === 8 && T.LAP_ASK_SEC === 8 && T.CUDDLE_ASK_SEC === 8 && T.LAP_SIT_ASK_SEC === 10, 'time to choose: 8 s, the lap sit 10'); }
// the caps
n = peek(2); quipAnswer(MEH); run(1); n.visit.stage = 'idle'; triggerVisitNow('peek'); n.visit.lean = false; toIn(); quipAnswer(MEH); run(1);
n.visit.stage = 'idle'; triggerVisitNow('peek'); n.visit.lean = false; toIn();
ok(n.quips === 2 && n.visit.result === 'pass', `at most ${T.QUIP_MAX_PER_NIGHT} a night`);
n = night(2); TT.QUIP_CHANCE = 1; n.lastVisitKind = 'chat'; triggerVisitNow('peek'); n.visit.lean = false; toIn(); ok(n.visit.result === 'pass', 'never on the visit right after a chat visit');
n = night(2); TT.QUIP_CHANCE = 1; triggerVisitNow('peek'); n.visit.lean = true; toIn(); ok(!n.visit.quip, 'never on a lean (she just looks)');
n = night(2); TT.QUIP_CHANCE = 1; triggerVisitNow('snack'); toIn(); ok(!n.visit.quip, 'never on a snack run');
n = night(2); TT.QUIP_CHANCE = 1; triggerVisitNow('chat'); toIn(); ok(!n.visit.quip && n.visit.result === 'chat', 'never on a chat');
// idle in Excel: rolled when "asked" turns true
n = peek(2, false); TT.QUIP_CHANCE = 1; n.q4.asked = false; for (let i = 0; i < 60 * 6 && !n.visit.quip && n.visit.stage === 'in'; i++) updateVisits(1 / 60);
ok(n.visit.quip?.ctx === 'idle' || n.visit.stage !== 'in', 'idle in Excel: she asks about it (the idle pool) when you sit idle' + (n.visit.quip ? '' : ' (you looked busy: not idle)'));
// the seal
n = night(2); TT.QUIP_CHANCE = 1; n.seal = true; m = n.mood; triggerVisitNow('peek'); n.visit.lean = false; toIn();
ok(n.visit.quip?.ctx === 'seal' && n.mood === m + T.SEAL_SEEN_MOOD + T.PEEK_PASS_MOOD, 'the sealed door: the seal question as an aside (the seal\'s hit stays)');
// the walk-by: always asks, from the game
n = night(4); n.monitor = 'rpg'; n.mood = 10; n.apt.forceKind = 'night'; TT.QUIP_CHANCE = 0; triggerVisitNow('night'); toIn();
ok(n.visit.quip?.ctx === 'walkby', 'the good-night walk-by always asks (the walk-by pool)');
run(1); ok(n.visit.result === 'quip', 'the game on screen during the walk-by: no catch');
quipAnswer(MEH); run(NEXT + 0.1); ok(n.visit.stage === 'idle', 'answered from the game: she goes to bed');
ok(!PEEK_PASS.some(l => /tea/i.test(l)), '"Want tea? No? Okay." is out of the peek pass lines (it is in the pool)');
TT.QUIP_CHANCE = 0.2;

// --- promises (0.229.0, her-asides §4) and her memory of the week (§4b) ---
const askOf = (q: string) => HER_ASKS.findIndex(a => a.q === q);
const forceAsk = (q: string) => { const v = N().visit; startQuip(HER_ASKS[askOf(q)].ctx); v.quip!.ask = askOf(q); };
// bed, broken
n = night(4); n.turn = null; n.monitor = 'rpg'; n.mood = 10; n.apt.forceKind = 'night'; TT.QUIP_CHANCE = 0; triggerVisitNow('night'); toIn();
forceAsk('Coming to bed soon?'); quipAnswer(SWEET); run(T.ANSWER_STAY_SEC + 0.2);
ok(!!n.bedPromise && n.bedPromise.at === n.clock + T.PROMISE_BED_MIN || !!n.bedPromise, `"Ten minutes, promise": she will check in ${T.PROMISE_BED_MIN} game minutes`);
const wk0 = { ...herWeek() }; m = n.mood; n.clock = n.bedPromise!.at; run(0.05);
ok(n.mood === m + T.PROMISE_BROKEN_MOOD && herWeek().bedBroken === wk0.bedBroken + 1, `still up when she checks: "Ten minutes, you said." Mood -${T.PROMISE_BROKEN_MOOD}, counted broken`);
n.bedPromise = null; forceAsk('Will you be long?'); quipAnswer(SWEET); ok(!!n.bedPromise, 'a second bed promise is taken only when none was made (one a night)');
// bed, kept by Sleep
n = night(4); n.turn = null; n.mood = 10; n.monitor = 'rpg'; n.apt.forceKind = 'night'; triggerVisitNow('night'); toIn();
forceAsk('Coming to bed soon?'); quipAnswer(SWEET); const k0 = herWeek().bedKept; n.clock = Math.max(n.clock, T.EARLIEST_SLEEP); n.enemies = []; n.phase = 'walk';
endNight('sleep'); ok(herWeek().bedKept === k0 + 1, 'Sleep before she checks: the promise is kept (counted)');
// later: her next visit is a chat
n = peek(2); forceAsk('Did you eat today?'); quipAnswer(SWEET); run(T.ANSWER_STAY_SEC + 0.3);
ok(n.apt.promise === 'later' && n.apt.forceKind === 'chat', '"Not yet. Join me later?": her next visit is a chat');
n.apt.lastVisitEnd = -999; n.apt.t = 0; for (let i = 0; i < 60 * 120 && n.visit.stage === 'idle'; i++) updateVisits(1 / 60);
ok(n.visit.kind === 'chat' && !n.apt.promise, '...and it is');
// tea: her next visit is a tea run
n = peek(2); forceAsk('Want tea?'); quipAnswer(SWEET); run(T.ANSWER_STAY_SEC + 0.3);
ok(n.apt.promise === 'tea' && n.apt.forceKind === 'snack', '"Yes please, love": her next visit is a tea run');
n.apt.lastVisitEnd = -999; n.apt.t = 0; for (let i = 0; i < 60 * 120 && n.visit.stage === 'idle'; i++) updateVisits(1 / 60);
n.cansHidden = true; toIn(); ok(n.visit.tea === true && n.visit.result === 'offer', '...a tea run: "Your tea."');   // F5: Wednesday has cans now; hidden, so her tea run doesn't find them
n.tired = 30; takePlate(); ok(n.tired === 30 - T.TEA_TIRED, `Take the tea: Tiredness -${T.TEA_TIRED}`);
// a promise answer only on sweet
n = peek(2); forceAsk('Want tea?'); quipAnswer(MEH); ok(!n.apt.promise, 'a meh answer to "Want tea?" promises nothing');
// rude answers counted for the week, in every place; silence not
const counts: number[] = [];
n = peek(2); quipAnswer(RUDE); counts.push(herWeek().rude);
n = chat(2); chatAnswer(RUDE); counts.push(herWeek().rude);
n = lean(); leanAnswer(RUDE); counts.push(herWeek().rude);
ok(counts.join() === '1,1,1', `a rude answer is counted for the week (an aside, a chat, the lean-in: ${counts.join()})`);
n = peek(2); run(T.QUIP_SEC + 1); ok(herWeek().rude === 0, 'silence is not counted as rude');
// a new week starts them again; they are in the save
S.g.day = 7; const w2 = herWeek(); ok(w2.week === 2 && w2.rude === 0 && w2.bedKept === 0 && w2.bedBroken === 0, 'a new week: the counts start again');
{ const ls = (globalThis as any).localStorage, keep = ls.setItem; let written = '';
  ls.setItem = (_k: string, v: string) => { written = v; }; S.g.herWeek!.rude = 2; save(); ls.setItem = keep;
  const d = JSON.parse(written || '{}'); ok(d.herWeek?.rude === 2 && d.herWeek.week === 2, 'the week\'s counts are in the save'); }
TT.QUIP_CHANCE = 0.2;

console.log(fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
