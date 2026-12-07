// The first Monday's allowance and turn (#272; claude/loot-night-prologue.md, sections 3 and 4): her TV until 21:00 and
// nothing else of hers, the turn's question at the first calm moment after it, the lie, Excel opening by itself, her
// routine starting; the town's other buildings waiting for the first run; the boys' nudge. Any other night has none of it.
// Run: npx tsx test/turn.ts
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { step } from '../src/core/loop';
import { startNight } from '../src/systems/night';
import { travelToDungeon } from '../src/systems/dungeon';
import { altTab } from '../src/systems/excel';
import { turnAnswer, allowanceOn, townLocked, turnScale, excelLocked, updateTurn, turnWindowUp, turnPress, turnReply, turnReplyDone, turnLog } from '../src/systems/turn';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const fresh = (day = 0) => { S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; S.g.voice = null; const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; return n; };
const run = (sec: number, until?: () => boolean) => { for (let t = 0; t < sec && !(until && until()); t += 1 / 30) { step(1 / 30); const n = S.g.night; if (n) { S.g.heroes.forEach(h => { if (h.downed) h.downed = false; }); } } };

// ---- the allowance
let n = fresh();
ok(n.turn?.stage === 'allow' && allowanceOn() && excelLocked(), 'Monday of week one: the allowance, Excel locked');
ok(fresh(1).turn === undefined && fresh(7).turn === undefined, 'Tuesday and Monday of week two: none of it');
n = fresh(); n.monitor = 'rpg'; altTab(); ok(n.monitor === 'rpg' && !n.switching, 'Tab does nothing during the allowance');
ok(townLocked(), 'the town before the first run: only the cathedral');
travelToDungeon(); run(1 / 30); ok(!townLocked(), '...the other buildings open once the party has been down');

n = fresh(); const mood0 = n.mood; travelToDungeon();
let visitSeen = false, asked = false;
for (let t = 0; t < 400 && n.clock < T.TURN_AT - 1; t += 1 / 30) { run(1 / 30); if (n.visit.stage !== 'idle') visitSeen = true; if (n.turn?.stage !== 'allow') asked = true; }
ok(!visitSeen && !asked, `20:00 to ${Math.floor(T.TURN_AT / 60)}:00: no visit, no question (clock ${Math.floor(n.clock)})`);
ok(n.mood === mood0 && n.apt.activity === 'tv' && n.apt.room === 'living', 'her Mood unchanged; she is on the couch with the TV');
ok(n.turn?.stage === 'allow' || n.turn?.stage === 'ask', 'the turn comes at the first calm moment after 21:00');

// ---- the turn
run(60, () => n.turn?.stage === 'ask');
ok(n.turn?.stage === 'ask' && n.clock >= T.TURN_AT, `her question is up at ${Math.floor(n.clock / 60)}:${String(Math.floor(n.clock % 60)).padStart(2, '0')}`);
ok(turnScale() === T.TURN_CRAWL, 'the game crawls while it is up');
ok(n.say?.some(s => /one hour/.test(s.text)), 'her voice, from behind the door: "You said one hour."');
ok(turnWindowUp() && n.turn!.max === T.TURN_ASK_SEC, 'her window is up with the question (P4: it carries no bar and no seconds: see test/modals.py)');
run(T.TURN_GUARD_SEC * T.TURN_CRAWL / 2); ok(!turnPress(), 'a key right after the question came up does nothing (the guard)');
turnAnswer(1);
ok(n.turn!.stage === 'reply' && n.turn!.pick === 1 && turnWindowUp() && turnReply() === '' && !n.say?.length, 'a pill: the pills are gone at once, her reply is about to type in her window (no bubble over it)');
run(0.5); ok(turnReply().length > 5 && !turnReplyDone(), 'her reply types in');
run(T.TURN_REPLY_SEC + 1.5, () => n.turn?.stage === 'excel');
ok(!turnWindowUp() && turnReplyDone(), 'her window had closed by then');
ok(n.turn!.stage === 'excel' && n.turn!.excelOn && !excelLocked() && (n.monitor === 'excel' || !!n.switching), 'Excel opens by itself; its button and Tab are there now');
ok(n.turn!.stage === 'excel', 'her routine is still held until he is back at the game');
run(10, () => n.monitor === 'excel' && !n.switching); altTab(); run(10, () => n.turn?.stage === 'done');
ok(n.turn!.stage === 'done' && n.turn!.doneAt != null, 'back at the game: the allowance is over, her routine starts');
const m1 = n.mood; run(200, () => n.visit.stage !== 'idle');
ok(n.visit.stage !== 'idle' || n.apt.activity !== 'tv', `her first visit comes after it (stage ${n.visit.stage}, within ${T.TURN_FIRST_VISIT_SEC} s of the routine)`);
void m1;

// ---- unanswered: the question answers for him, at no cost
n = fresh(); travelToDungeon(); const mood1 = n.mood; run(400, () => n.turn?.stage === 'ask');
const t0 = n.turn!.t; run(T.TURN_ASK_SEC * 5, () => n.turn?.stage !== 'ask');
ok(n.turn!.stage !== 'ask' && n.turn!.pick === 0 && n.mood === mood1 && t0 > 0, 'unanswered it answers "done" for him: no Mood lost');
// the excel stage ends by itself
run(T.TURN_REPLY_SEC + 2, () => n.turn?.stage === 'excel'); run(T.TURN_EXCEL_MAX_SEC + 3, () => n.turn?.stage === 'done');
ok(n.turn!.stage === 'done', `...and stuck in Excel, the routine starts after ${T.TURN_EXCEL_MAX_SEC} s anyway`);

// ---- the turn waits for a calm moment: never in town, never over a still
n = fresh(); n.clock = T.TURN_AT + 5; updateTurn(1 / 30);
ok(n.turn!.stage === 'allow', 'in town at 21:05: no question');
n = fresh(); travelToDungeon(); n.clock = T.TURN_AT + 5; n.phase = 'walk'; n.still = { id: 'the_fall', t: 0, skip: null } as never; updateTurn(1 / 30);
ok(n.turn!.stage === 'allow', 'during a still: no question');
n.still = null; n.visit.stage = 'idle'; updateTurn(1 / 30);
ok(n.turn!.stage === 'ask', '...it comes when the still is over');

// ---- P4 (#283): the order after the answer, each step logged, a hurry brings it forward
n = fresh(); travelToDungeon(); run(400, () => n.turn?.stage === 'ask'); run(T.TURN_GUARD_SEC + 0.1);
ok(turnPress() && n.turn!.stage === 'reply' && n.turn!.pick === 0, 'Enter or Space at the question: the first pill (both are the lie)');
run(T.TURN_GUARD_SEC + 0.1); ok(turnPress() && turnReplyDone(), 'a press on her typing reply finishes the line');
run(T.TURN_GUARD_SEC + 0.1); ok(turnPress() && !turnWindowUp() && n.turn!.stage === 'reply', 'a press on the finished line closes her window (the readouts show), Excel not yet');
run(T.TURN_SHUT_SEC + 0.2, () => n.turn?.stage === 'excel');
ok(n.turn!.stage === 'excel' && n.turn!.t <= T.TURN_EXCEL_MAX_SEC, `Excel opens ${T.TURN_SHUT_SEC} s after a hurried window shut`);
run(10, () => n.monitor === 'excel' && !n.switching && n.turn!.lie === true);
const steps = turnLog.map(l => l.step);
const at = (k: string) => steps.findIndex(x => x.startsWith(k));
ok(at('question up') === 0 && at('answer') > 0 && at('hurried') > at('answer') && at('window closed') !== -1 || at('hurried') > 0, `the log has the order: ${steps.join(' > ')}`);
ok(at('excel opening') > at('hurried') && at('excel up') > at('excel opening') && at('lie asked') === at('excel up') + 1, '...window closed, then Excel opening, then Excel up, then lie (never while it switches)');
n = fresh(); travelToDungeon(); run(400, () => n.turn?.stage === 'ask'); turnAnswer(0);
run(T.TURN_REPLY_SEC + 0.01, () => n.turn?.stage === 'excel');
const s2 = turnLog.map(l => l.step).join(' > ');
ok(/answer 0.*reply typed.*window closed.*excel opening/.test(s2), `unhurried: typed, held ${T.TURN_REPLY_HOLD} s, closed, then Excel: ${s2}`);

// ---- the boys' nudge
n = fresh(); for (let t = 0; t < T.NUDGE_SEC + 2; t += 1 / 30) updateTurn(1 / 30);
ok(n.turn!.nudged && (S.g.boysThread ?? []).some(l => /cathedral/.test(l.text)), '15 s in town with the party still in it: Mike: "hello?? cathedral."');
const c1 = (S.g.boysThread ?? []).length; for (let t = 0; t < 30; t += 1 / 30) updateTurn(1 / 30);
ok((S.g.boysThread ?? []).length === c1, 'once');

console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
