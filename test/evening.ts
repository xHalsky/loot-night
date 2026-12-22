// Her evening (J3, 0.233.0; docs/design/evenings.md §2 and §5, the lines in src/data/jessie.ts): the slots and the deck, the
// callbacks against her memory, the trade at the launch, nothing used up before it, the script's shape, the answers' widths.
// Run: npx tsx test/evening.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { endNight } from '../src/systems/night';
import { eveningPlan, eveningLaunch, eveningScript, eveCallback, eveSub } from '../src/systems/evening';
import { herWeek, noteRude } from '../src/systems/promises';
import { proStart, proAdvance, proChoose, proChoosing, proLine, proOn, proUpdate, proPick, proStep } from '../src/systems/prologue';
import { EVE_ARC, EVE_POOL, EVE_SUNDAY, EVE_ALL, EVE_SENDOFFS, EVE_SENDOFF_TUE, EVE_CALLBACK, ANS, FACES } from '../src/data/jessie';
import { LAP_QS } from '../src/systems/lap';
import { layout } from '../src/text/atlas';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const fresh = (day: number, seed = 12345) => { S.g = initialState(); S.g.day = day; S.g.evening = { used: [], arc: {}, seed, n: 0 }; };
const pool = new Set(EVE_POOL.map(s => s.id));

// --- slots ---
fresh(0); ok(eveningPlan() === null, 'Monday: no evening');
fresh(1); ok(eveningPlan()!.scene === EVE_ARC.tue && eveningPlan()!.slot === 'tue', "Tuesday: the arc's news");
fresh(2); ok(pool.has(eveningPlan()!.scene.id), 'Wednesday: a pool scene');
fresh(3); ok(eveningPlan()!.scene === EVE_ARC.thu, "Thursday: the arc's nerves");
fresh(4); ok(pool.has(eveningPlan()!.scene.id), 'Friday: a pool scene');
fresh(5); ok(eveningPlan()!.scene === EVE_ARC.satMia, 'Saturday, no warm answer on Tuesday or Thursday: she told Mia first');
fresh(5); S.g.evening!.arc = { tue: 'rude', thu: 'warm' }; ok(eveningPlan()!.scene === EVE_ARC.satFirst, 'Saturday, warm on Thursday: told first');
fresh(5); S.g.evening!.arc = { tue: 'warm', thu: 'rude' }; ok(eveningPlan()!.scene === EVE_ARC.satFirst, 'Saturday, warm on Tuesday: told first');
fresh(6); ok(eveningPlan()!.scene === EVE_SUNDAY, 'Sunday: fixed');
fresh(7); ok(eveningPlan() === null, "week two's Monday: none");
fresh(8); S.g.evening!.used = [EVE_ARC.tue.id]; ok(pool.has(eveningPlan()!.scene.id), "an arc slot whose beat was shown: the pool");

// --- a function of the save until the launch ---
fresh(2); const a = eveningPlan()!, b = eveningPlan()!;
ok(a.scene.id === b.scene.id && a.sendoff.line === b.sendoff.line && a.callback.line === b.callback.line, 'the same plan twice before the launch (a reload shows the same scene)');
fresh(4); const st = Math.random; let calls = 0; Math.random = () => { calls++; return st(); };
eveningPlan(); Math.random = st; ok(calls === 0, "its own dice: the game's stream is never drawn");
const seen = new Set<string>(); for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) { fresh(2, seed); seen.add(eveningPlan()!.scene.id); }
ok(seen.size > 2, `the deal differs between saves (${seen.size} first scenes over 10 seeds)`);

// --- the deck: every pool scene once, then none ---
fresh(2); const order: string[] = [];
for (let i = 0; i < EVE_POOL.length + 1; i++) { S.g.day = 2; const p = eveningPlan(); if (!p) break; order.push(p.scene.id); eveningLaunch(p, 1); S.g.night = null; }
ok(order.length === EVE_POOL.length && new Set(order).size === EVE_POOL.length, `the pool deals each of its ${EVE_POOL.length} scenes once, no repeats in a save`);
S.g.day = 2; ok(eveningPlan() === null, 'out of scenes: no evening');
const sends: string[] = []; fresh(2); for (let i = 0; i < 5; i++) { const p = eveningPlan()!; sends.push(p.sendoff.line); eveningLaunch(p, 1); S.g.night = null; S.g.day = 2; }
ok(new Set(sends).size === EVE_SENDOFFS.length, 'the send-offs are a deck: five evenings, five different send-offs');
ok([1, 2, 3, 4, 5, 6, 7, 8].every(seed => { fresh(1, seed); return eveningPlan()!.sendoff === EVE_SENDOFF_TUE; }) && EVE_SENDOFF_TUE.line === 'Go. Save the spreadsheets.', "Tuesday's send-off is always what he told her (#552)");
{ const d = new Set([1, 2, 3, 4, 5, 6, 7, 8].map(seed => { fresh(2, seed); return eveningPlan()!.sendoff.line; })); ok(d.size > 2, `the other nights' are dealt (${d.size} over 8 seeds)`); }
// she was told he is working: nobody at home says tonight is a raid, or tells him to go and play (#552)
{ const all = [...EVE_ALL.flatMap(s => [...s.lines.map(l => l.line), ...ANS.flatMap(a => [s.answers[a].say, s.answers[a].react.line])]), ...EVE_SENDOFFS.map(l => l.line)], bad = all.filter(x => /\braid|go play|they're waiting|elf\b/i.test(x)); ok(!bad.length, `no evening line says tonight is a raid (${all.length} lines${bad.length ? ': ' + bad.join(' / ') : ''})`); }
{ const all = [...LAP_QS.flatMap(q => [q.q, ...q.a])], bad = all.filter(x => /\braid|playing|\belf|loot|boss|healer|mid-fight|\bfloor/i.test(x)); ok(!bad.length && all.every(x => x.length <= 42), `the lean-in talks about the report (${all.length} lines${bad.length ? ': ' + bad.join(' / ') : ''})`); }

// --- the trade, at the launch ---
fresh(1); S.g.goodwill = 40; let p = eveningPlan()!;
ok(S.g.evening!.used.length === 0, 'nothing used up before the launch');
eveningLaunch(p, 0);
ok(N().clock === T.NIGHT_START + T.EVENING_WARM_DELAY_MIN, `warm: the night starts ${T.EVENING_WARM_DELAY_MIN} game minutes late`);
ok(S.g.goodwill === Math.floor(40 * T.GOODWILL_CARRY) + T.EVENING_WARM_GOODWILL, `warm: Goodwill +${T.EVENING_WARM_GOODWILL} on top of the carry`);
ok(N().mood === T.MOOD_START, 'warm: Mood untouched');
ok(S.g.evening!.used.includes(EVE_ARC.tue.id) && S.g.evening!.arc.tue === 'warm', "launched: the scene is used up, the arc keeps Tuesday's answer");
fresh(1); S.g.goodwill = 40; p = eveningPlan()!; eveningLaunch(p, 1);
ok(N().clock === T.NIGHT_START && S.g.goodwill === Math.floor(40 * T.GOODWILL_CARRY) && N().mood === T.MOOD_START, 'quick: nothing, on time');
fresh(1); p = eveningPlan()!; const r0 = herWeek().rude; eveningLaunch(p, 2);
ok(N().clock === T.NIGHT_START && N().mood === T.MOOD_START + T.ANSWER_RUDE_MOOD, `rude: on time, Mood as a rude aside (code +${T.ANSWER_RUDE_MOOD})`);
ok(herWeek().rude === r0 + 1, 'rude: she remembers it (a rude answer this week)');
fresh(1); p = eveningPlan()!; eveningLaunch(p, -1);
ok(N().clock === T.NIGHT_START && S.g.evening!.used.length === 0, 'skipped (Skip intro): no effect, nothing used up');

// --- her memory (§5) and the callbacks (lines doc §2) ---
const endAs = (day: number, ending: 'sleep' | 'dawn' | 'unplugged', o: { catches?: number; bed?: 'kept' | 'broken' } = {}) => {
  S.g.day = day; eveningLaunch(null, -1);
  const n = N(); n.catches = o.catches ?? 0; n.clock = 23 * 60 + 30; n.location = 'town';
  if (o.bed) n.bedPromise = { at: n.clock + 10, done: o.bed === 'broken', kept: o.bed === 'broken' ? false : undefined };
  endNight(ending);
};
fresh(0); endAs(0, 'sleep');
let w = herWeek(); ok(w.work === 1 && w.last?.end === 'sleep' && w.last?.day === 0, 'a night ends: one night of work, last night remembered');
ok(EVE_CALLBACK.otherwise.some(x => x.line === eveCallback().line), 'nothing to say: one of her plain hellos');
fresh(0); endAs(0, 'sleep', { catches: 1 }); ok(eveCallback().line === EVE_CALLBACK.caughtLast.line, 'caught last night: dragons');
fresh(0); endAs(0, 'sleep', { bed: 'kept' }); ok(eveCallback().line === EVE_CALLBACK.keptPromise.line, 'kept the ten minutes last night');
fresh(0); endAs(0, 'sleep', { bed: 'broken' }); ok(eveCallback().line === EVE_CALLBACK.brokePromise.line, 'broke the ten minutes last night (first match: it beats the rest)');
fresh(0); endAs(0, 'unplugged'); ok(S.g.day === 0 && eveningPlan() === null, '"Monday, again": no evening');
fresh(1); endAs(1, 'unplugged'); p = eveningPlan()!;
ok(p.replay && pool.has(p.scene.id) && p.callback.line === "Didn't we do Tuesday already? Weird. Anyway.", "a replayed Tuesday: a pool scene and the déjà-vu callback, its day filled in");
fresh(0); endAs(0, 'sleep'); endAs(1, 'dawn'); endAs(2, 'dawn'); ok(eveCallback().line === EVE_CALLBACK.dawnTwice.line, 'to dawn two nights running: the vampire');
fresh(0); endAs(0, 'sleep'); endAs(1, 'dawn'); endAs(2, 'sleep'); ok(eveCallback().line === EVE_CALLBACK.work.line.replace('{n}', '4'), 'three nights of work behind her: "Night 4 of spreadsheets" (true)');
fresh(0); endAs(0, 'sleep', { catches: 2 }); endAs(1, 'sleep', { catches: 1 }); endAs(2, 'sleep');
ok(eveCallback().line === '3 catches this week. I\'m keeping score too.', 'three catches this week: the true count');
fresh(0); endAs(0, 'sleep'); noteRude(); noteRude(); noteRude(); ok(eveCallback().line === '3 rude answers this week. I\'m counting those too.', 'three rude answers this week: the true count, before the catches');
fresh(6); endAs(6, 'dawn'); S.g.day = 8; ok(herWeek().work === 0 && herWeek().dawnRun === 1, 'a new week: the counts start again; dawns in a row carry over');

// --- the script in the frame ---
fresh(3); p = eveningPlan()!; proStart(eveningScript(p));
ok(proLine().line === p.callback.line, 'the evening opens on her callback');
const adv = () => { proAdvance(); proUpdate(0.6); proAdvance(); };
for (let i = 0; i < 1 + p.scene.lines.length && !proChoosing(); i++) adv();
ok(proChoosing() && proLine().line === p.scene.lines[p.scene.lines.length - 1].line, 'the choice comes after her lines, the last one up');
proChoose(0); ok(proPick() === 0 && proLine().line === p.scene.answers.warm.react.line, 'warm: her reaction');
adv(); ok(proLine().line === p.sendoff.line, 'then her send-off');
adv(); for (let i = 0; i < 200 && proOn(); i++) proUpdate(0.05); ok(!proOn() && proStep() >= 5, 'then the fade, and the scene is over');

// --- the words ---
const all = EVE_ALL.flatMap(s => [...s.lines, ...ANS.map(a => s.answers[a].react)]).concat(Object.values(EVE_CALLBACK).flat(), EVE_SENDOFFS);
ok(all.every(l => FACES.includes(l.face)), 'every line has one of the 8 faces');
ok(!all.some(l => /—|–/.test(l.line)) && !EVE_ALL.some(s => ANS.some(a => /—|–/.test(s.answers[a].say))), 'no em dashes');
const ROW = 254, worst = EVE_ALL.flatMap(s => ANS.map(a => [s.answers[a].say, layout('head', s.answers[a].say).w] as [string, number])).sort((x, y) => y[1] - x[1])[0];
ok(worst[1] <= ROW, `every answer fits its menu row (${ROW} px; the widest "${worst[0]}" ${worst[1]} px)`);
ok(ANS.every(a => layout('tiny', eveSub(a)).w <= ROW), `every second line fits (${Math.max(...ANS.map(a => layout('tiny', eveSub(a)).w))} px)`);

console.log(fails ? `\n${fails} FAILED` : '\nall evening checks passed');
process.exit(fails ? 1 : 0);
