// Monday's steps that teach hiding (#363): `cover` (the report), `back` and `clear`, whatever the player does after the lie. He may leave
// Excel before `cover` opens (STEP_GAP_SEC after `lie`, his thought says "I'll keep playing"): the lesson then waits for her guided first
// visit, when he hides, and `clear` follows it. The game's own loop, headless, the night's real rules; the boys' dungeon is held still.
// Run: npx tsx test/turnsteps.ts
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { step } from '../src/core/loop';
import { travelToDungeon } from '../src/systems/dungeon';
import { altTab } from '../src/systems/excel';
import { turnAnswer, turnScale } from '../src/systems/turn';
import { herTyping } from '../src/systems/herType';
import { q4Key } from '../src/systems/q4';
import { setTutLive, tutCur, tutGot, tutDid, tutScale, updateTutorial, tutReset, tutLog, banked, tutClose } from '../src/systems/tutorial';
import '../src/systems/tutwatch';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
setTutLive(true);
const DT = 1 / 30, cur = () => tutCur()?.id ?? '';
let acc = 0;
const frame = () => { updateTutorial(DT); acc += DT * Math.min(tutScale(), turnScale()); while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; } };

/** A Monday from just before 21:00 to `sec` after the lie. leave: seconds after `lie` closes that he leaves Excel on his own (null: he waits
 *  for the steps); -1: he leaves before `lie` has even opened. hides: he knows Tab and hides at her steps before the lesson can say so. */
function monday(leave: number | null, sec = 240) {
  S.g = initialState(); S.g.day = 0; startNight(); S.g.howto = false; S.g.voice = null;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; tutReset(); tutLog.length = 0; acc = 0;
  for (const id of ['tonight', 'portal', 'skills', 'loot', 'gear', 'path', 'home', 'merchant']) tutDid(id);
  travelToDungeon(); for (let t = 0; t < 10; t += DT) frame();
  n.clock = T.TURN_AT + 1;
  let lieEnd = -1, t = 0, left = false, stepAt = 0, last = '', excelAt = -1;
  const order: string[] = [];
  for (; t < sec; t += DT) {
    n.enemies = []; if (n.phase === 'battle') n.phase = 'walk'; n.floorLoot = []; n.fallen = null; for (const h of S.g.heroes) h.downed = false;   // the RPG held still: this is about real life
    frame();
    if (S.g.screen !== 'night') break;
    if (n.turn?.stage === 'ask' && !herTyping()) turnAnswer(0);
    const id = cur(); if (id !== last) { if (id) order.push(id); if (last === 'lie') lieEnd = t; last = id; stepAt = t; }
    if (excelAt < 0 && n.monitor === 'excel') excelAt = t;
    if (!left && leave != null && n.monitor === 'excel' && !n.switching && (leave < 0 ? excelAt >= 0 && t > excelAt + 0.1 && !id : lieEnd >= 0 && t >= lieEnd + leave && !id)) { left = true; altTab(); }
    if (id && t - stepAt > 1) {   // he does what the step asks, a second later
      if (tutCur()!.kind !== 'do') { if (id === 'lie' || t - stepAt > 1.2) { tutGot(true); tutClose(); } }
      else if (id === 'cover') q4Key('a', false, false);
      else if (['back', 'clear', 'steps'].includes(id)) altTab();
      else tutDid(id);
    } else if (!id && n.monitor === 'excel' && !n.switching && n.visit.stage === 'idle' && n.turn?.stage === 'done' && t - stepAt > 6) altTab();   // back to the game by himself
    if (banked('clear') && t - stepAt > 3) break;
  }
  return { order, caught: n.catches, end: n.turn?.stage };
}
const at = (o: string[], a: string, b: string) => o.includes(a) && o.includes(b) && o.indexOf(a) < o.indexOf(b);

for (const s of [-1, 0.1, 0.5, 1, 1.9]) {
  const r = monday(s), when = s < 0 ? 'before `lie` opens' : `${s} s after \`lie\``;
  ok(at(r.order, 'steps', 'cover'), `he leaves Excel ${when}: \`cover\` comes on her first visit (${r.order.join(' ')})`);
  ok(at(r.order, 'cover', 'clear'), `...and \`clear\` once she has gone`);
  ok(!r.order.includes('back') && banked('back'), '...`back` is not shown: he did it himself, it is banked');
  ok(r.caught === 0, '...and that visit can\'t catch him');
  ok(['cover', 'steps', 'clear', 'lie'].every(id => r.order.filter(x => x === id).length === 1), '...each once');
}
{ // Tab while `cover` is up: the switch finishes (the step paused it for good) and the lesson comes back on her visit
  S.g = initialState(); S.g.day = 0; startNight(); S.g.howto = false; S.g.voice = null; const n = N(); tutReset(); acc = 0; travelToDungeon();
  n.turn!.stage = 'done'; n.turn!.excelOn = true; n.monitor = 'excel'; tutDid('steps'); n.visit.stage = 'in'; n.visit.result = 'pass'; n.visit.t = 99;
  for (let t = 0; t < 6 && cur() !== 'cover'; t += DT) frame();
  ok(cur() === 'cover' && tutScale() === 0, '`cover` is up, the game paused under it');
  altTab(); for (let t = 0; t < T.ALT_TAB_LAG_SEC + 0.3; t += DT) frame();
  ok(n.monitor === 'rpg' && !n.switching && cur() !== 'cover' && !banked('cover'), 'Tab under it: he is back at the game, the step goes unbanked');
}
// a wipe's scene around her first visit: she waits it out; if it takes the visit anyway (it starts as she sets out), she comes again, safe
for (const when of ['before', 'during'] as const) {
  S.g = initialState(); S.g.day = 0; startNight(); S.g.howto = false; S.g.voice = null; const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; tutReset(); acc = 0;
  for (const id of ['tonight', 'portal', 'skills', 'loot', 'gear', 'path', 'home', 'merchant', 'lie', 'cover', 'back']) tutDid(id);
  travelToDungeon(); for (let t = 0; t < 5; t += DT) frame();
  Object.assign(n.turn!, { stage: 'done', excelOn: true, seenExcel: true, ran: true, lie: true, doneAt: n.threat }); n.apt.t = 5;
  let visits = 0, was = 'idle', sceneLeft = when === 'before' ? 70 : 0, used = false, inScene = 0, caught = 0;
  for (let t = 0; t < 400 && cur() !== 'steps'; t += DT) {
    n.enemies = []; if (n.phase === 'battle') n.phase = 'walk'; n.floorLoot = []; for (const h of S.g.heroes) h.downed = false;
    if (when === 'during' && !used && n.visit.stage !== 'idle') { used = true; sceneLeft = 25; }
    if (sceneLeft > 0) { sceneLeft -= DT; (n as any).still = { id: 'gaoler_dead', t: 0, skip: null, rd: { up: false, t: 0 } }; } else n.still = null as any;
    if (when === 'during' && used && visits === 0) { visits = 1; }
    const vis0 = n.visit.stage; frame(); if (tutCur() && cur() !== 'steps') { tutCur()!.kind === 'do' ? tutDid(cur()) : (tutGot(true), tutClose()); }
    if (was === 'idle' && n.visit.stage !== 'idle' && sceneLeft > 0 && when === 'before') inScene++;
    was = n.visit.stage; caught = n.catches; void vis0;
  }
  ok(cur() === 'steps' && !!n.visit.safe, when === 'before' ? 'a scene on when she is due: she sets out after it, `steps` shows, the visit is safe' : 'a scene took her first visit: she comes again, `steps` shows, the visit is safe');
  ok(caught === 0 && inScene === 0, `...no catch, ${when === 'before' ? 'and she never set out under the scene' : 'the lost visit cost nothing'}`);
}
// last: what has run once counts for the page's life (tutRan), so the cases above start without it
{ const r = monday(null); ok(at(r.order, 'lie', 'cover') && at(r.order, 'cover', 'back') && at(r.order, 'back', 'steps') && at(r.order, 'steps', 'clear'), `he waits: lie, cover, back, then steps, clear (${r.order.join(' ')})`); }
console.log(fails ? `${fails} FAILED` : 'PASS');
process.exit(fails ? 1 : 0);
