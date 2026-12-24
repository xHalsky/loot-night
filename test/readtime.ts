// Her lines get time to be read (V1, claude/loot-night-visit-length.md §2): readSec, a pass or caught visit stays until her opening line
// and her verdict can be read (VISIT_IN_SEC to VISIT_STAY_MAX_SEC, even while Excel's look hurries her), her reactions hold readSec.
// Run: npx tsx test/readtime.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { updateVisits, triggerVisitNow, chatAnswer } from '../src/systems/visits';
import { readSec } from '../src/core/fx';
import { answerHold, SWEET, MEH, RUDE, SILENT, REACTIONS } from '../src/systems/answers';
import { DOOR_FIRST } from '../src/data/doorLines';
import { PEEK_PASS } from '../src/data/content';
import { CAUGHT_LINES } from '../src/systems/caughtShot';
import { herTyping } from '../src/systems/herType';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const near = (a: number, b: number, e = 0.02) => Math.abs(a - b) <= e;

// ---- the formula (the spec's table)
ok(near(readSec('Mhm.'), 4 / 30 + 1.5 + 0.16) && near(readSec('"Mhm."'), readSec('Mhm.')), `readSec("Mhm.") ${readSec('Mhm.').toFixed(2)} s, quotes not counted`);
ok(near(readSec("Fine. I'll leave you alone."), 27 / 30 + 1.5 + 27 * 0.04), `readSec("Fine. I'll leave you alone.") ${readSec("Fine. I'll leave you alone.").toFixed(2)} s`);
ok(answerHold(SWEET, 'x'.repeat(80)) === T.ANSWER_STAY_SEC, 'sweet keeps ANSWER_STAY_SEC');
ok(answerHold(MEH) === T.ANSWER_NEXT_SEC, 'no line (the lap sit): the table\'s hold');
for (const k of [MEH, RUDE, SILENT]) {
  const lines = REACTIONS[(['sweet', 'meh', 'rude', 'silent'] as const)[k]] ?? [], long = lines.reduce((a, b) => (b.length > a.length ? b : a), '');
  if (long) ok(answerHold(k, long) >= readSec(long) - 1e-9, `${['', 'meh', 'rude', 'silent'][k]}: her longest reaction "${long}" holds ${answerHold(k, long).toFixed(2)} s`);
}

// ---- a peek at the door, Excel busy (look x1.5): each door line of every cause, a pass, then a catch
const night = () => {
  S.g = initialState(); S.g.day = 2; startNight(); S.g.howto = false;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.apt.lastVisitEnd = 1e9; n.location = 'dungeon'; n.monitor = 'excel';
  n.tease.left = 0; n.tease.bedAt = 1e9; n.turn = null; n.quips = T.QUIP_MAX_PER_NIGHT; n.mood = 30;
  return n;
};
const DT = 1 / 60;
/** One peek with its cause: from the door's opening to its end, in seconds; Excel kept busy so her look hurries her. */
function peek(cause: 'soon' | 'full' | 'own', rpg: boolean) {
  const n = N();
  triggerVisitNow('peek'); n.visit.cause = cause; n.visit.fake = false; n.visit.lean = false; n.visit.woke = false;
  let inSec = 0, heard = '', result = '', guard = 0;
  while (n.visit.stage !== 'in' && guard++ < 60 * 30) { n.monitor = 'excel'; n.q4.lastAct = n.threat; updateVisits(DT); }
  if (rpg) n.monitor = 'rpg';
  while (n.visit.stage === 'in' && guard++ < 60 * 60) { if (!rpg) n.q4.lastAct = n.threat; updateVisits(DT); inSec += DT; heard = n.visit.heard ?? heard; result = n.visit.result || result; }
  n.visit.safe = false;
  return { inSec, heard, result };
}
let n = night(), worst = { slack: 9, line: '' };
const want = (said: string) => Math.min(T.VISIT_STAY_MAX_SEC, Math.max(T.VISIT_IN_SEC, readSec(said)));
for (const cause of ['own', 'soon', 'full'] as const) {
  for (let i = 0; i < DOOR_FIRST[cause].length; i++) {
    n = night(); n.visit.safe = false;
    const r = peek(cause, false);
    if (r.result !== 'pass') { ok(false, `${cause} ${i}: a pass (${r.result})`); continue; }
    const slack = r.inSec - want(r.heard);
    if (slack < worst.slack) worst = { slack, line: r.heard };
    if (slack < -DT * 1.5) ok(false, `${cause}: "${r.heard}" stayed ${r.inSec.toFixed(2)} s, needs ${want(r.heard).toFixed(2)} s`);
  }
}
ok(worst.slack >= -DT * 1.5, `every door line and pass line stays long enough to read, Excel busy (the tightest: "${worst.line}", ${worst.slack.toFixed(2)} s spare)`);
const longDoor = Object.values(DOOR_FIRST).flat().reduce((a, b) => (b.length > a.length ? b : a), ''), longPass = PEEK_PASS.reduce((a, b) => (b.length > a.length ? b : a), '');
ok(want(longDoor + longPass) <= T.VISIT_STAY_MAX_SEC, `her longest door line and pass line: ${want(longDoor + longPass).toFixed(2)} s, capped at ${T.VISIT_STAY_MAX_SEC} s`);
{   // a catch on the first look: her opening at the door; the caught line is with her picture
  n = night(); n.visit.safe = false; S.g.goodwill = 0;
  const r = peek('own', true);
  ok(r.result === 'caught' && CAUGHT_LINES.own.some(l => l === n.shot?.line) && r.inSec >= want(r.heard) - DT * 1.5, `a catch (her line is on her picture, held until a click) stays ${r.inSec.toFixed(2)} s for "${r.heard}" (needs ${want(r.heard).toFixed(2)} s)`);
}
{   // a short pass: never under VISIT_IN_SEC
  n = night(); n.visit.safe = false;
  triggerVisitNow('peek'); n.visit.woke = true; n.visit.fake = false; n.visit.lean = false;
  let s = 0, g = 0;
  while (n.visit.stage !== 'in' && g++ < 3000) updateVisits(DT);
  while (n.visit.stage === 'in' && g++ < 6000) { n.q4.lastAct = n.threat; updateVisits(DT); s += DT; }
  ok(s >= T.VISIT_IN_SEC - DT * 1.5, `a woken peek (no opening line): at least VISIT_IN_SEC, for her pass line alone (${s.toFixed(2)} s)`);
}
// ---- a chat's reaction at the door: meh and rude hold their line's readSec
{
  n = night(); triggerVisitNow('chat');
  let g = 0; while (!(n.visit.stage === 'in' && n.visit.checked) && g++ < 3000) updateVisits(DT);
  for (let i = 0; i < 600 && herTyping(); i++) updateVisits(DT);
  chatAnswer(RUDE);
  const line = (n.visit.chat?.react?.line ?? '').replace(/"/g, ''), t0 = n.visit.chat?.react?.t ?? 0;
  ok(!!line && near(t0, Math.max(T.ANSWER_NEXT_SEC, readSec(line)), 1e-6), `a rude answer in a chat: "${line}" holds ${t0.toFixed(2)} s`);
}

if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
console.log('all reading time checks passed');
