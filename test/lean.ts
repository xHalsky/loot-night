// Lean in (fan-service steps 7 and 12, V12 #77): from Tuesday, hold the door past 0.6 s and you lean in (Eyes busy);
// her glances (the tell, then she looks) fill the red bar; spotted: "Enjoying the view?",
// never a catch; the door always at its full width (#585); the flat's scroll; her timers' stages; Tuesday's
// first yoga; the sheet mask before bed; the plan change's hearing (the bathroom far, the bedroom middle).
// Run: npx tsx test/lean.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { updateLean, leanPush, leanHer, leanView, leanStage, leanAct, leanSee, setLeanBedroom } from '../src/systems/lean';
import { LEAN_FLAT, LEAN_SPOT, leanRoomAt, leanX } from '../src/data/leanFlat';
import { abilitiesLocked } from '../src/systems/battle';
import { setTutLive, tutClose, tutDid, updateTutorial, tutCur, tutReset, tutFlag } from '../src/systems/tutorial';
setTutLive(true);   // the tutorial (#194): lean in's three Lessons
const cur = () => tutCur()?.id;
const closeCoach = () => { const c = tutCur(); if (c?.kind === 'do') tutDid(c.id); else tutClose(); };   // O2: a do step has no close: the test does it
const show = () => updateTutorial(0.01);
const settle = (sec: number) => updateTutorial(sec);   // A1 (0.247.0): the tutorial's clock on past its clear window (the night's start) or its 2 s gap
import { ROOM_DISTANCE } from '../src/data/apartment';
import { updateApartment, bedReads, herStageSet } from '../src/systems/apartment';
import { herLook } from '../src/systems/wardrobe';
import { bedroomPick, bedRoutine } from '../src/data/herSprites';
import { HER_REPLIES } from '../src/data/preemptive';
import { bedAt, voiceNote } from '../src/systems/week';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const night = (day = 1) => {
  S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; S.g.voice = null;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.apt.lastVisitEnd = 1e9; n.location = 'dungeon'; n.phase = 'battle'; n.enemies = [{ hp: 9 } as never]; n.tease.left = 0; n.tease.bedAt = 1e9;
  return n;
};
const run = (sec: number) => { for (let i = 0; i < sec * 60; i++) updateLean(1 / 60); };
const yoga = (t = 80) => { const a = N().apt; a.activity = 'yoga'; a.room = 'living'; a.t = t; a.dur = 90; a.moving = 0; a.asleep = false; };

// --- when ---
ok(ROOM_DISTANCE.bathroom === 'far' && ROOM_DISTANCE.bedroom === 'middle', 'the plan change: the bathroom at the far end, the bedroom in the middle');
let n = night(0); yoga(); n.peeking = true; run(T.LEAN_DELAY + 0.3); ok(!!n.lean, 'Monday: holding the door is the lean (O4: the quick glance is gone)'); n.peeking = false; run(0.1);
n = night(0);
ok(n.apt.activity === 'tv' && n.apt.calm > 0 && n.apt.calmHard, 'Monday opens with her on the couch, TV on, and no visit while it lasts');
ok(!voiceNote()!.chat.some(c => /lean in|door open/.test(c[1])), "the boys' chat doesn't teach it (#141): the tutorial does");
tutReset(); settle(T.TUT_AFTER_SCENE_SEC + 0.1); updateLean(0.01); show(); ok(!cur(), 'lean1 waits for her first visit to be dealt with (steps, clear)'); tutFlag('clear'); updateLean(0.01); settle(T.STEP_GAP_SEC); show(); ok(cur() === 'lean1', 'Lesson lean1: the door (she is on the couch)'); closeCoach();
n.peeking = true; run(T.LEAN_DELAY - 0.1); ok(!n.lean, 'holding the door: not yet...');
run(0.2); settle(T.STEP_GAP_SEC); show(); ok(!!n.lean && cur() === 'lean2', `...past ${T.LEAN_DELAY} s you lean in (Lesson lean2)`); closeCoach();
ok(abilitiesLocked() === 'Eyes busy', 'Eyes busy: no skills');
// the first lean is safe for 6 s
yoga(); n.lean!.lookT = 0.1; run(T.LEAN_FIRST_SAFE_SEC - 0.5); ok(n.lean!.look === 'busy' && n.lean!.bar === 0, `the first lean: no tell in its first ${T.LEAN_FIRST_SAFE_SEC} s`);
run(0.6); settle(T.STEP_GAP_SEC); show(); ok(n.lean!.look === 'tell' && cur() === 'lean3', 'then her tell (Lesson lean3, urgent, STEP_GAP_SEC after lean2 closed: the lean test runs its own clock, so the tutorial clock goes on here)');
run(3); ok(n.lean!.look === 'tell' && n.lean!.bar === 0, 'the first tell crawls till you let go: it never spots you');
n.peeking = false; run(0.05); show(); ok(!n.lean && !cur(), 'let go: back to the game');

// --- the red bar ---
const bar = () => {
  const n = night(1); yoga(); S.g.tipsSeen.push('lean:first', 'coach:tell', 'coach:leanview', 'coach:lean'); n.peeking = true; run(T.LEAN_DELAY + 0.05);
  n.lean!.lookT = 0.01; const m0 = n.mood, g0 = S.g.goodwill;
  run(T.SPOT_TELL_SEC + T.LEAN_LOOK_SEC + 0.05); return { lean: n.lean, m: n.mood - m0, g: S.g.goodwill - g0, sp: n.leanSpotted };
};
const wide = bar();
ok(!wide.lean && !!wide.sp && wide.m === 0 && wide.g === 0, 'one full look: spotted, "Enjoying the view?", the lean ends; no reward (H4)');
ok(N().visit.stage === 'hall' && N().visit.cause === 'spotted' && N().visit.kind === 'peek' && !N().visit.fake && !N().visit.lean && !!N().visit.near, 'H4 (A): she comes to check: a peek from the living room (near: the hallway first), never a fake-out');
ok(N().catches === 0, 'never a catch');
S.g = initialState();
// Goodwill 40+: flustered
n = night(1); yoga(); S.g.goodwill = 50; S.g.tipsSeen.push('lean:first', 'coach:tell'); n.peeking = true; run(T.LEAN_DELAY + 0.05); n.lean!.lookT = 0.01;
run(T.SPOT_TELL_SEC + T.LEAN_LOOK_SEC); ok(!!n.leanSpotted && S.g.goodwill === 50, 'Goodwill 50: spotted, no Goodwill either (H4)');
// H4 (A) from far: the mirror routine in the bathroom, a far walk
n = night(1); { const a = n.apt; a.activity = 'mask'; a.room = 'bathroom'; a.t = 60; a.dur = 70; a.moving = 0; }
S.g.tipsSeen.push('lean:first', 'coach:tell'); n.peeking = true; run(T.LEAN_DELAY + 0.05); n.lean!.lookT = 0.01; run(T.SPOT_TELL_SEC + T.LEAN_LOOK_SEC + 0.6);
ok(n.visit.stage === 'far' && n.visit.cause === 'spotted' && !n.visit.near, 'H4 (A): spotted at the sheet mask: she walks from the bathroom (far)');
// #587: she only "gets up" when she really comes. Monday's first hour no visit may come: her line, and she stays on the couch
for (const day of [1, 0]) {
  n = night(day); yoga(); S.g.tipsSeen.push('lean:first'); n.peeking = true; run(T.LEAN_DELAY + 0.05); n.lean!.lookT = 0.01; run(T.SPOT_TELL_SEC + T.LEAN_LOOK_SEC + 0.1);
  const said = n.say.some(x => /Enjoying the view/.test(x.text)), up = n.log.some(x => /She gets up/.test(x.text)), comes = n.visit.stage !== 'idle';
  ok(!!n.leanSpotted && said && up === comes && comes === (day === 1), `spotted, ${day ? 'Tuesday' : "Monday's first hour"}: "Enjoying the view?", ${comes ? 'the feed says she gets up, and she comes' : 'nothing about getting up, she stays'}`);
}
// H4 (B): the slit opening creaks into her Noise bar, from Tuesday; never on Monday; a glance let go in the turn: nothing
for (const [day, room, act] of [[1, 'living', 'yoga'], [1, 'bathroom', 'mask'], [0, 'living', 'yoga']] as const) {
  n = night(day); n.apt.activity = act; n.apt.room = room; n.apt.t = 60; n.apt.dur = 70; n.apt.moving = 0; n.apt.asleep = false; n.noise = 0; S.g.tipsSeen.push('lean:first');
  n.peeking = true; run(T.LEAN_DELAY - 0.2); const early = n.noise; n.peeking = false; run(0.1);
  n.peeking = true; run(T.LEAN_DELAY + 0.05); const want = day === 0 ? 0 : T.LEAN_OPEN_NOISE * T.HEAR_DISTANCE[ROOM_DISTANCE[room]] * (T.HEAR_MASK[act] ?? 1);
  ok(early === 0 && Math.abs(n.noise - want) < 1e-6, `H4 (B): ${day ? 'Tuesday' : 'Monday'}, ${act}: the turn let go early adds nothing; the slit opening adds ${want.toFixed(2)} (${n.noise.toFixed(2)})`);
  n.peeking = false; run(0.1);
}
// only while he sees her (leanSee: her pixels in the slit, from the view)
n = night(1); yoga(); S.g.tipsSeen.push('lean:first'); n.peeking = true; run(T.LEAN_DELAY + 0.05); n.lean!.lookT = 0.5;
leanSee(0); run(20); ok(n.lean!.look === 'busy' && n.lean!.bar === 0 && n.lean!.lookT > 0.4, 'her out of the slit for 20 s: her next glance waits, the bar stays empty');
leanSee(T.LEAN_SEE_PX); run(0.6); ok(n.lean!.look === 'tell', 'her in the slit again: her tell');
run(T.SPOT_TELL_SEC + 0.3); const b0 = n.lean!.bar; ok(n.lean!.look === 'sees' && b0 > 0.1, `she looks at him: the bar fills (${b0.toFixed(2)})`);
leanSee(T.LEAN_SEE_PX - 1); run(0.2); ok(n.lean!.look === 'sees' && n.lean!.bar < b0, 'he looks away while she looks: it drains'); n.peeking = false; run(0.1);
// where she can't see your door, no glances
n = night(1); const a = n.apt; a.activity = 'shower'; a.room = 'bathroom'; a.t = 80; a.moving = 0; S.g.tipsSeen.push('lean:first'); n.peeking = true; run(T.LEAN_DELAY + 0.05); n.lean!.lookT = 0.01;
run(5); ok(leanAct() === 'shut' && n.lean!.look === 'busy' && n.lean!.bar === 0, 'the shower: the door shut, she never looks');

// --- she notices him (#586): sooner, and staring always ends in being spotted, however he dodges ---
{
  const open = () => { const n = night(1); yoga(); S.g.tipsSeen.push('lean:first'); n.peeking = true; run(T.LEAN_DELAY + 0.05); leanSee(999); return n; };
  let worst = 0; for (let i = 0; i < 60; i++) { const n = open(); let t = 0; while (!n.leanSpotted && t < 30) { run(1 / 60); t += 1 / 60; } worst = Math.max(worst, t); }
  ok(worst < T.LEAN_LOOK_GAP[1] + T.SPOT_TELL_SEC + T.LEAN_LOOK_SEC, `he stares and never lets go: spotted every time, ${worst.toFixed(1)} s at most (60 tries)`);
  let n = open(); n.lean!.lookT = 0.01; run(0.05); ok(n.lean!.look === 'tell' && Math.abs(n.lean!.bar - T.LEAN_TELL_BAR) < 0.01, `her glance leaves ${T.LEAN_TELL_BAR} on the bar`);
  n.peeking = false; run(0.3); ok(!n.lean && !!n.leanMem, 'he lets go: she remembers'); n.peeking = true; run(T.LEAN_DELAY + 0.05);
  ok(n.lean!.bar > T.LEAN_TELL_BAR * 0.7 && n.lean!.looks === 1 && n.lean!.lookT <= T.LEAN_LOOK_AGAIN[1], `straight back in: the bar is still at ${n.lean!.bar.toFixed(2)}, her next glance within ${T.LEAN_LOOK_AGAIN[1]} s`);
  n.peeking = false; run(0.1); run(T.LEAN_MEMORY_SEC + 1); ok(!n.leanMem, 'left alone, she forgets it');
  n = open(); n.lean!.lookT = 3; n.peeking = false; run(0.1); n.peeking = true; run(T.LEAN_DELAY + 0.05); ok(n.lean!.lookT <= 3, 'letting go before any glance does not start her wait again');
  n = open(); n.lean!.bar = 0.5; n.lean!.lookT = 99; run(3); ok(n.lean!.bar === 0.5, 'while he watches her the bar never drains'); leanSee(0); run(2); ok(n.lean!.bar < 0.5, '...off her it does, slowly');
  for (const how of ['again', 'away']) { const n = open(); let t = 0, tellAt = -1; while (!n.leanSpotted && t < 60) {
    const l = n.lean; if (!l) { n.peeking = true; tellAt = -1; } else { if (l.look !== 'busy') { if (tellAt < 0) tellAt = t; } else tellAt = -1; const dodge = tellAt >= 0 && t - tellAt > 0.35; if (how === 'again') { leanSee(999); if (dodge) n.peeking = false; } else leanSee(dodge ? 0 : 999); }
    run(1 / 60); t += 1 / 60; } ok(!!n.leanSpotted && t < 40, how === 'again' ? `lets go at every glance and leans straight back in: spotted after ${t.toFixed(0)} s` : `looks off her at every glance: spotted after ${t.toFixed(0)} s`); }
}

// --- the door's width ---
n = night(1); yoga(); S.g.tipsSeen.push('lean:first'); n.peeking = true; run(T.LEAN_DELAY + 0.05); ok(leanView(0).slit === T.LEAN_SLIT && T.LEAN_SLIT === 160, 'the door opens to its full width, 160 px, every time (#585)');

// --- the flat (claude/loot-night-lean-rooms.md): the start, the push, the search ---
const open = (act: string, room: string) => { const n = night(1); S.g.tipsSeen.push('lean:first'); Object.assign(n.apt, { activity: act, room, t: 60, dur: 70, moving: 0, asleep: false, ajar: true }); n.peeking = true; run(T.LEAN_DELAY + 0.05); n.lean!.lookT = 99; leanSee(0); return n; };
const search = (act: string, room: string, dir: number) => { const n = open(act, room); leanPush(dir * 999); let t = 0; while (Math.abs(leanX(n.lean!.u) - leanHer()!.x) > 60 && t < 30) { run(1 / 60); t += 1 / 60; } return t; };
n = open('tv', 'living'); ok(Math.abs(leanX(n.lean!.u) - LEAN_FLAT.start) < 1, 'every lean opens on the wall in the middle of the flat');
{ const u = n.lean!.u; run(3); ok(n.lean!.u === u, '...and stays there until he pushes the mouse'); leanPush(T.LEAN_PUSH_DEAD - 1); run(1); ok(n.lean!.u === u, 'a nudge inside the dead zone: still'); }
const times = { yoga: search('yoga', 'living', -1), couch: search('tv', 'living', -1), kitchen: search('tea', 'kitchen', -1), mask: search('mask', 'bathroom', 1), bath: search('bath', 'bathroom', 1) };
ok(times.yoga > 2 && times.couch > 3.5 && times.mask > 2 && times.bath > 2.5 && times.kitchen > 0.7, `the search the right way at full push, s: ${Object.entries(times).map(([k, v]) => k + ' ' + v.toFixed(1)).join(', ')}`);
n = open('tv', 'living'); leanPush(-5000); run(0.5); const v1 = n.lean!.v; leanPush(T.LEAN_STOP_PX - 2); run(0.3); ok(v1 < 0 && n.lean!.v < 0, 'a tremble back: it goes on'); leanPush(2); run(0.6); ok(n.lean!.v === 0, `however far he pushed, ${T.LEAN_STOP_PX} px back stop it`);
leanPush(T.LEAN_REST_PX - 5); run(0.5); ok(n.lean!.v === 0, '...and his hand coming to rest leaves it still'); leanPush(100); run(0.5); ok(n.lean!.v > 0, '...past that he pushes the other way');
leanPush(5000); run(20); ok(n.lean!.u === 1, 'the far end: it stops');
for (const a of ['yoga', 'tv', 'tea', 'mask', 'bath']) { open(a, 'living'); ok(!!leanHer() && leanRoomAt(leanHer()!.x).id === LEAN_SPOT[a === 'tv' ? 'couch' : a === 'tea' ? 'kitchen' : a].room, `${a}: she is in her room`); }
open('shower', 'bathroom'); ok(leanHer() === null && leanView(0).shut === 'bathroom', 'the shower: the bathroom door is shut'); open('phone', 'bedroom'); ok(leanHer() === null && leanView(0).shut === 'bedroom', 'the bedroom without its pictures (a release, the sims): its door is shut');
// the bedroom (#581): the call or reading, by the night; asleep
{ const G = globalThis as { __lnBedroom?: string }; setLeanBedroom(() => true); n = open('phone', 'bedroom');
  G.__lnBedroom = 'call'; ok(leanAct() === 'call' && leanView(0).shut === null && leanRoomAt(leanHer()!.x).id === 'bedroom', 'with them: the call, she is on her bed');
  const pics = [66, 60, 50, 20, 2].map(t => { n.apt.t = t; return leanStage(); }); ok(pics.join() === '0,0,0,1,1', `the call: her first picture to the murmur, laughing from the laugh to the goodbye (${pics})`);
  leanSee(T.LEAN_SEE_PX); n.apt.t = 60; n.lean!.lookT = 0.01; run(0.05); ok(n.lean!.look === 'tell', 'she can glance at the door from the bedroom, her tell first');
  G.__lnBedroom = 'read'; ok(leanAct() === 'read' && herStageSet() === 'read' && bedReads() && herLook('phone').item === 'none', 'a reading night: she reads, no phone in her hand at the door');
  n.apt.t = T.END_CUE_SEC + 0.01; n.apt.cued = false; n.apt.calm = 99; n.apt.calmHard = true; const before = n.apt.heardWhat; for (let i = 0; i < 6; i++) updateApartment(1 / 60); ok(n.apt.heardWhat !== before && /BOOK/.test(String(n.apt.heardWhat)), `the end cue in her panel: ${n.apt.heardWhat}`);
  Object.assign(n.apt, { activity: 'sleep', asleep: true, room: 'bedroom', t: 99999 }); n.lean!.look = 'busy'; n.lean!.lookT = 0.01; n.lean!.bar = 0; leanSee(9999); run(3); ok(leanAct() === 'asleep' && leanHer() !== null && n.lean?.look === 'busy' && n.lean?.bar === 0, 'asleep: she is there, she never looks, no red bar');
  G.__lnBedroom = undefined; setLeanBedroom(() => false); n.peeking = false; run(0.1);
  const p = Array.from({ length: 200 }, (_, d) => bedroomPick(d)), r = p.filter(x => x === 'read').length; ok(r > 70 && r < 130 && p.some((x, d) => (x === 'read') !== (bedRoutine(d) === 'mirror')), `the pick over 200 nights: both come up (reading ${r}), not tied to the mirror's`);
  for (const [k, no] of [['phone', /reading/], ['read', /scroll|phone/]] as const) ok(HER_REPLIES[k].every(l => !no.test(l)), `her reply to a text, ${k}: nothing the picture denies`); }
n = night(0); Object.assign(n.apt, { activity: 'tv', room: 'living', moving: 0 }); n.peeking = true; run(T.LEAN_DELAY + 0.05); ok(Math.abs(leanX(n.lean!.u) - leanHer()!.x - T.LEAN_FIRST_AWAY) < 1, `the first lean ever opens ${T.LEAN_FIRST_AWAY} px from her`);

// --- her timers' stages ---
yoga(85); ok(leanStage() === 0, 'yoga, just started: standing'); yoga(40); ok(leanStage() === 1, 'halfway: on the floor'); yoga(10); ok(leanStage() === 2, 'the last stretch: lying flat');

// --- the sheet mask before bed (Friday) ---
n = night(4); n.clock = bedAt() - T.MASK_BEFORE_BED_MIN + 1; n.apt.t = 0; n.apt.moving = 0; n.apt.calm = 5; n.apt.forceDoor = false; n.apt.showerUsed = true; updateApartment(1 / 60);
ok(n.apt.activity === 'mask', 'Friday, before bed: her sheet mask (once)');
console.log(fails ? `${fails} FAILED` : 'PASS');
