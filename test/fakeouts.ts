// The fakeouts (#527; claude/loot-night-fakeouts.md): A on the lean at the couch from Tuesday, B a weekday photo from Tuesday, D the
// first tease escalation of the save on the weekend. Checks: each once a save, never two on one night, none on Monday (D none before
// Saturday), none without its pictures (the sims' and a release's case), A spent at the lean's start, B when sent, D at the escalation;
// D's reveal when he looks ("Made you look." and the Goodwill as built), the pout as built when ignored; come-to-bed never D.
// Run: npx tsx test/fakeouts.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { setFakeArt, fakeOk, type Fake } from '../src/systems/fakeouts';
import { updateLean, stopLean } from '../src/systems/lean';
import { photosNow } from '../src/systems/lifetexts';
import { updateVisits, startVisit } from '../src/systems/visits';
import { herStage } from '../src/systems/apartment';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
let artOn: Fake[] = ['A', 'B', 'D'];
setFakeArt(f => artOn.includes(f));

function night(day: number, fresh = false) {
  if (fresh || !S.g) S.g = initialState();
  S.g.day = day; startNight(); S.g.howto = false;
  const n = N(); n.apt.activity = 'tv'; n.apt.room = 'living'; n.apt.moving = 0; n.visit.stage = 'idle';
  return n;
}
function lean() {   // he holds the door until the lean starts
  const n = N(); n.peeking = true; n.leanHold = 0;
  for (let i = 0; i < 20 && !n.lean; i++) updateLean(0.1);
  const leaned = !!n.lean; stopLean(); n.peeking = false; return leaned;
}
const bOffered = () => photosNow().some(p => p.key === 'fake_couch');
function tease(bed = false) {   // a tease arrives, nobody looks until it escalates
  const n = N(); startVisit(false, 'tease'); const v = n.visit;
  v.stage = 'in'; v.t = 0.01; v.bed = bed; v.checked = true; n.looking = false;
  updateVisits(0.05);
  return v;
}

// Monday: nothing
let n = night(0, true);
ok(lean() && !n.fake, 'Monday: the lean at the couch shows the built couch (no A)');
ok(!bOffered(), 'Monday: no B photo');
// Tuesday: the first couch lean starts A; then nothing else tonight
n = night(1);
ok(lean() && n.fake === 'A' && S.g.fakes!.join() === 'A', 'Tuesday: the first lean at the couch starts A, spent for the save');
ok(lean() && n.fake === 'A' && S.g.fakes!.length === 1, 'Tuesday: a second lean keeps A (the rest of the night), spent once');
ok(!bOffered(), 'Tuesday after A: B not offered the same night');
// Wednesday: A is spent; B is offered on the couch, any TV stage
n = night(2);
ok(lean() && !n.fake, 'Wednesday: A never twice in a save');
const stages: number[] = [];
for (const t of [55, 35, 15, 1]) { n.apt.t = t; n.apt.dur = 60; if (bOffered()) stages.push(herStage()); }
ok(stages.length === 4, `Wednesday: B is offered on the couch at every TV stage (${stages.join(',')})`);
n.apt.activity = 'yoga'; ok(!bOffered(), 'B: only while she is on the couch'); n.apt.activity = 'tv';
// D: none before Saturday
const v0 = tease();
ok(!v0.fakeout && v0.esc && !n.fake, 'Wednesday: a tease escalates as built (D only on the weekend)');
n.visit.stage = 'idle';
// Saturday: come to bed is never D; the first plain tease escalation is D1
n = night(5);
const vb = tease(true);
ok(vb.esc && !vb.fakeout, 'Saturday: come-to-bed escalates as built, never D');
n.visit.stage = 'idle';
const vd = tease();
ok(vd.fakeout === 'peek' && n.fake === 'D' && S.g.fakes!.includes('D'), 'Saturday: the first tease escalation is D1, spent for the save');
ok(!bOffered() && (lean(), n.fake === 'D'), 'Saturday after D: no B, no A that night');
// he looks: D2 and "Made you look."
n.monitor = 'game'; n.looking = true; n.switching = false; n.monitorOff = 0;
const gw0 = S.g.goodwill;
for (let i = 0; i < 400 && !vd.result; i++) updateVisits(0.05);
ok(vd.result === 'kissed' && vd.fakeout === 'jump' && S.g.goodwill > gw0, `looked at: D2, the Goodwill as built (+${(S.g.goodwill - gw0).toFixed(1)})`);
for (let k = 0; k < 80 && vd.stage !== 'idle'; k++) updateVisits(0.05);
startVisit(false, 'tease');
ok(vd.stage !== 'idle' && !vd.fakeout, 'her next tease that night opens on its own picture (#544)');
vd.stage = 'idle';
n.visit.stage = 'idle';
// Sunday: D spent; a tease escalates as built; ignored, the pout
n = night(6);
const vs = tease();
ok(vs.esc && !vs.fakeout, 'Sunday: D never twice in a save');
for (let i = 0; i < 400 && !vs.result; i++) updateVisits(0.05);
ok(vs.result === 'pout', 'ignored: the pout as built');
n.visit.stage = 'idle';
// B: spent once sent (a fresh save, Tuesday, no lean first)
n = night(1, true);
ok(bOffered(), 'a fresh save, Tuesday: B offered on the couch');
// none without the pictures (the sims, a release)
artOn = [];
n = night(1, true);
ok(lean() && !n.fake && !bOffered() && !fakeOk('A') && !fakeOk('B'), 'no pictures: no A, no B (the built moments)');
n = night(5); const vn = tease();
ok(!vn.fakeout && vn.esc, 'no pictures: no D (the built escalation)');
ok(T.TEASE_LOOK_SEC > 0, 'the tuning is read');
console.log(fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
