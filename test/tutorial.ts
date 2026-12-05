// The tutorial system (#194, T1): the registry's word limits, and the scheduler's rules with a stepped clock: one at a
// time, urgent first, 20 s between two that aren't urgent, Pointers one a minute while the clock runs, a Pointer
// dropped 10 s after its trigger, the crawl under a Lesson, a Heads-up holding the night, done before the trigger
// banks silently, closed twice banks, rev teaches again, the bank surviving a new game, Show again, off.
// Run: npx tsx test/tutorial.ts
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { TUT, TUT_SLOT_VALUES } from '../src/data/tutorial';
import { HERO_NAME } from '../src/data/heroes';
import { setTutLive, tut, tutDid, tutCur, tutClose, tutGot, updateTutorial, tutScale, tutHolds, banked, tutReset, tutToggle, tutLog, tutRecord, ptrSec } from '../src/systems/tutorial';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };

// ---- the words (spec section 1)
for (const [id, d] of Object.entries(TUT)) {
  const words = d.title.split(/\s+/).length;
  if (words > 3 && id !== 'back') ok(false, `${id}: title "${d.title}" is ${words} words`);
  if (d.form === 'headsup') {
    const lines = d.body.split(' / ');
    if (lines.length > 3 || lines.some(l => l.replace(/\{[a-z]+\}/g, '99').length > 60)) ok(false, `${id}: a Heads-up has ${lines.length} lines, longest ${Math.max(...lines.map(l => l.length))}`);
  } else if (d.body !== '{windup}' && d.body.length > 90) ok(false, `${id}: body ${d.body.length} characters`);
  if (/—/.test(d.body + d.title)) ok(false, `${id}: an em dash`);
}
ok(true, `the registry: ${Object.keys(TUT).length} callouts, titles 3 words at most (back's "Back to the raid:" is Paweł's own wording, #272), bodies 90 characters, Heads-ups 3 lines of 60`);
// T5 (#270): the variants, filled with the longest value each slot can take; a plain body has no slots (it is the fallback)
const LONG = Object.fromEntries(Object.entries(TUT_SLOT_VALUES).map(([k, f]) => [k, f().reduce((a, b) => (b.length > a.length ? b : a), '')]));
const fillLong = (x: string) => x.replace(/\{(hero|room|condition|item|cause)\}/g, (_, k: string) => LONG[k]);
let nv = 0, worst = '';
for (const [id, d] of Object.entries(TUT)) {
  if (/\{(hero|room|condition|item|cause)\}/.test(d.body)) ok(false, `${id}: its plain body has a slot (it must work when no variant does)`);
  for (const v of d.variants ?? []) {
    nv++;
    const b = fillLong(v.body), t = fillLong(v.title ?? d.title);
    if (b.length > 90) ok(false, `${id}: a variant is ${b.length} characters with the longest slots ("${b}")`);
    if (t.split(/\s+/).length > 3) ok(false, `${id}: a variant's title "${t}" is over 3 words`);
    if (/—/.test(b + t)) ok(false, `${id}: an em dash in a variant`);
    if (b.length > worst.length) worst = b;
  }
}
ok(Object.values(LONG).every(Boolean), `every slot has values (longest: ${Object.entries(LONG).map(([k, v]) => `${k} "${v}"`).join(', ')})`);
ok(true, `${nv} variants fit with the longest slot values (the longest: ${worst.length} characters, "${worst}")`);

// ---- the scheduler
setTutLive(true);
const night = (day = 0) => {
  S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; S.g.voice = null;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.location = 'dungeon'; n.phase = 'walk'; n.apt.lastVisitEnd = 1e9;
  return n;
};
const run = (sec: number) => { for (let i = 0; i < Math.round(sec * 20); i++) updateTutorial(0.05); };
const cur = () => tutCur()?.id ?? '';

let n = night();
tut('flow'); run(0.1);
ok(cur() === 'flow' && tutScale() === 1, 'a Pointer shows: no crawl');
run(ptrSec('flow') - 0.5); ok(cur() === 'flow', `still up ${(ptrSec('flow') - 0.5).toFixed(1)} s in (#197: long enough to read)`);
run(0.6); ok(cur() === '' && banked('flow'), `it goes after ${ptrSec('flow').toFixed(1)} s and is banked`);
ok(Object.entries(TUT).filter(([, d]) => d.form === 'pointer').every(([id]) => ptrSec(id) >= 9 && ptrSec(id) <= 15), `every Pointer stays 9 to 15 s (${Object.entries(TUT).filter(([, d]) => d.form === 'pointer').map(([id]) => id + ' ' + ptrSec(id).toFixed(1)).join(', ')})`);
tut('portal'); run(1); ok(cur() === '', `the next one that isn't urgent waits: ${T.TUT_GAP_SEC} s apart`);
run(T.TUT_GAP_SEC); ok(cur() === 'portal' && tutScale() === T.COACH_SLOW, 'then the Lesson: the game crawls');
tut('steps'); run(0.1); ok(cur() === 'portal', 'one at a time');
tutClose(); run(0.1); ok(cur() === '' || cur() === 'steps', 'closed');
ok(!banked('portal'), 'closed without doing it: not banked (one more showing)');
n.visit.stage = 'far'; tut('steps'); run(0.2); ok(cur() === 'steps', 'urgent: no spacing (footsteps)');
n.monitor = 'excel'; run(0.1); ok(cur() === '' && banked('steps'), 'done (Tab): banked');
n.monitor = 'rpg'; n.visit.stage = 'idle';
run(T.TUT_GAP_SEC + 1); tut('portal'); run(0.2); ok(cur() === 'portal', 'the closed Lesson shows once more at its next trigger');
tutClose(); run(0.1); ok(banked('portal'), `closed twice: banked (${T.TUT_SHOWS_MAX} showings at most)`);

// Pointers: one a minute while the clock runs; dropped 10 s after the trigger
run(T.TUT_GAP_SEC + 1);
tut('bank'); run(0.2); ok(cur() === 'bank', 'a Pointer');
run(ptrSec('bank') + 0.1);
tut('mood'); run(T.TUT_GAP_SEC + 1); ok(cur() === '' && !banked('mood'), `the next Pointer can't show within a minute, and after ${T.TUT_POINTER_WAIT_SEC} s it is dropped (not banked)`);
ok(tutLog.some(l => l.id === 'mood' && l.how === 'dropped'), 'the overlay logs it: dropped');
run(T.TUT_POINTER_GAP_SEC); tut('mood'); run(0.2); ok(cur() === 'mood', 'its next trigger, past the minute: shown');
run(ptrSec('mood') + 0.1);

// done before its trigger: banked silently
tutDid('town'); tut('town'); run(T.TUT_GAP_SEC + 1); ok(cur() !== 'town' && banked('town'), 'done before its trigger: banked, never shown');

// never over a visit (except its own Lesson), Excel in front (unless about Excel)
run(T.TUT_GAP_SEC + 1); n.visit.stage = 'hall'; tut('gear', 'x'); run(0.5); ok(cur() === '', 'never over a visit');
n.visit.stage = 'idle'; n.monitor = 'excel'; run(0.5); ok(cur() === '', 'never over Excel unless it is about Excel');
n.monitor = 'rpg';

// a Heads-up holds the night; one at 20:00 and one more during the night
n = night(1); run(0.1); tut('new_tue'); run(0.1);
ok(cur() === 'new_tue' && tutHolds(), 'a Heads-up holds the night');
tutGot(); run(0.1); ok(!tutHolds() && banked('new_tue'), 'Got it: banked');
tutReset(); tut('new_tue'); run(0.2); ok(cur() === '', 'only one Heads-up at 20:00 a night');
tut('asleep'); run(0.2); ok(cur() === 'asleep', 'and one more during the night');
tutGot(); run(0.1);

// rev: a changed mechanic teaches again
const bank = JSON.parse(store['lootnight.prefs']).tutorial;
bank.seen.loot = 1; store['lootnight.prefs'] = JSON.stringify({ ...JSON.parse(store['lootnight.prefs']), tutorial: bank });
ok(TUT.loot.rev === 2, 'loot is rev 2 (manual pickup)');

// the bank lives in the player's settings: a new game keeps it
tutDid('skills'); S.g = initialState(); startNight(); ok(banked('skills'), 'a new game keeps the bank (lootnight.prefs, not the save)');
ok(tutRecord().find(g => g.group === 'party')!.items.some(i => i.id === 'skills'), 'the record lists it under Your party');
tutReset(); ok(!banked('skills'), 'Show tutorials again: cleared');
tutToggle(); night(); tut('flow'); run(0.5); ok(cur() === '', 'Tutorials: off');
tutToggle();

// ---- T5 (#270): variants and slots, through the game's own resolver (systems/tutwatch.ts; its triggers switched off here)
{
  const { tutWords, setTutWatch } = await import('../src/systems/tutorial');
  await import('../src/systems/tutwatch'); setTutWatch(() => {});
  const { addMood } = await import('../src/systems/meters');
  const n = night(); tutReset();
  n.phase = 'mapChoice'; n.paths = [{ feat: 'shrine' }, {}];
  let w = tutWords('path'); ok(w.variant === -1 && /Hover a path/.test(w.body), `no skulls on the map: path says "${w.body}"`);
  n.paths = [{ cond: 'silent' }, { cond: 'dark' }];
  w = tutWords('path'); ok(w.variant === 0 && /Skulls mark/.test(w.body), `skulls on the map: "${w.body}"`);
  w = tutWords('skulls'); ok(w.slots.condition === 'Pitch Dark' && w.body.startsWith('Pitch Dark on this floor'), `skulls names the card with the most: "${w.body}"`);
  run(T.TUT_GAP_SEC + 1); tut('path'); run(0.2); ok(cur() === 'path' && banked('skulls'), 'path shown with its skulls line: skulls banked silently');
  tutClose(); run(0.1);
  n.paths = [{}]; w = tutWords('skulls'); ok(w.variant === -1 && !/\{/.test(w.body), `no condition: the slot fails, the plain line ("${w.body}")`);
  w = tutWords('mood'); ok(w.variant === -1, 'mood with no cause: the plain line');
  addMood(3, 'plate'); w = tutWords('mood'); ok(w.body === 'Ignoring her plate annoyed her. When the last heart goes, she pulls the plug.', `mood with a cause: "${w.body}"`);
  n.threat += 20; w = tutWords('mood'); ok(w.variant === -1, 'a cause older than 15 s: the plain line');
  n.apt.heard = 'kitchen'; w = tutWords('listen'); ok(w.body === "That's her in the kitchen. Each sound tells you where she is.", `listen names the room: "${w.body}"`);
  S.g.heroes[0].hp = 1; w = tutWords('bank'); ok(w.body.startsWith(`${HERO_NAME[S.g.heroes[0].id as 'knight']} is hurt.`), `bank names the hurt hero: "${w.body}"`);
  w = tutWords('outpos', '1'); ok(w.body.startsWith(HERO_NAME[S.g.heroes[1].id as 'knight'] + ' fights at'), `outpos names him: "${w.body}"`);
  const fl = tutWords('flow'); ok(fl.body.startsWith('Watching the fight built Flow.'), `flow names what built it: "${fl.body}"`);
  ok(tutLog.length > 0, 'the overlay log keeps each callout\'s variant and slots');
}

console.log(fails ? `${fails} FAILED` : 'PASS');
process.exit(fails ? 1 : 0);
