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
import { zoneOf } from '../src/systems/positions';
import { setTutLive, tut, tutDid, tutCur, tutClose, tutGot, updateTutorial, tutScale, tutHolds, banked, tutReset, tutToggle, tutLog, tutRecord, ptrSec, tutWrong, tutNudgeY, tutHelp, tutGhost, tutDeadLog, tutPage } from '../src/systems/tutorial';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };

// ---- the words (spec section 1)
for (const [id, d] of Object.entries(TUT)) {
  const words = d.title.split(/\s+/).length;
  if (words > 3 && id !== 'back') ok(false, `${id}: title "${d.title}" is ${words} words`);
  if (d.form === 'thought') {   // T7: pages, checked for fit below (thought.ts lints his voice)
    const pages = d.body.split(' / ');
    if (pages.length > (d.weight === 'stop' ? 3 : 1)) ok(false, `${id}: a ${d.weight} thought has ${pages.length} pages`);
    if (pages.some(p => p !== '{target}' && !/^\(.*\)$/.test(p))) ok(false, `${id}: every page sits in parentheses`);
  } else if (d.body !== '{windup}' && d.body.length > 90) ok(false, `${id}: body ${d.body.length} characters`);
  if (/—/.test(d.body + d.title)) ok(false, `${id}: an em dash`);
}
ok(true, `the registry: ${Object.keys(TUT).length} callouts, titles 3 words at most (back's "Back to the raid:" is Paweł's own wording, #272), bodies 90 characters, thoughts 3 pages (a passing one 1), each in parentheses`);
// T5 (#284) lint: one phrasing for keys. A Lesson's line names a key only if its entry has a `key` field (which draws the
// keycap, clickable); a key in the line is always "[Key]" (the chip), never plain text after "press"/"hit"/"push"; a
// Heads-up names none (its one control is Got it); the pause record's line keeps the chip.
{
  const chips = (x: string) => [...x.matchAll(/\[([^\]]+)\]/g)].map(m => m[1]);
  const plainKey = /\b(?:[Pp]ress|[Hh]it|[Pp]ush|[Tt]ap)\s+(?!\[|Let's go)(?:[A-Z0-9]\b|Tab\b|Space\b|Enter\b|Esc\b)/;
  let nk = 0, bad = 0;
  for (const [id, d] of Object.entries(TUT)) {
    const texts = [d.body, ...(d.variants ?? []).map(v => v.body), d.record ?? ''];
    for (const t of texts) {
      if (plainKey.test(t)) { ok(false, `${id}: a key in plain text ("${t}"): write it as [Key]`); bad++; }
      if (d.form === 'thought' && (chips(t).length || /\b(?:[Pp]ress|[Cc]lick|[Tt]ap)\b/.test(t))) { ok(false, `${id}: a thought names a key or a click (how is gold)`); bad++; }
    }
    if (d.form === 'lesson') {
      const named = [d.body, ...(d.variants ?? []).map(v => v.body)].some(t => chips(t).length) || (d.body === '{windup}');
      if (named && !d.key) { ok(false, `${id}: its line names a key but the entry has no \`key\` field (no keycap would be drawn)`); bad++; }
      if (d.key && !named) { ok(false, `${id}: has a \`key\` field but no line names one`); bad++; }
      if (d.key && d.key !== '*' && ![d.body, ...(d.variants ?? []).map(v => v.body)].some(t => chips(t)[0]?.toLowerCase() === d.key!.toLowerCase())) { ok(false, `${id}: \`key\` ${d.key} is not the first [key] of its words`); bad++; }
      if (d.key) nk++;
    } else if (d.key) { ok(false, `${id}: only a Lesson has a keycap (\`key\` on a ${d.form})`); bad++; }
  }
  ok(bad === 0, `T5 lint: ${nk} Lessons name a key, each with a \`key\` field and its [Key] chip; no key in plain text; no thought names a key or a click`);
}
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
  run(T.TUT_AFTER_SCENE_SEC + T.TUT_GAP_SEC);   // A1 (0.247.0): a night starts after a scene (the launch): the screen is clear this long first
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
tut('portal'); run(1); ok(cur() === '', `the next one that isn't urgent waits: ${T.TUT_SPACING_SEC} s apart`);
run(T.TUT_SPACING_SEC); ok(cur() === 'portal' && tutScale() === T.COACH_SLOW, 'then the Lesson: the game crawls');
tut('steps'); run(0.1); ok(cur() === 'portal', 'one at a time');
tutClose(); run(0.1); ok(cur() === '' || cur() === 'steps', 'closed');
ok(!banked('portal'), 'closed without doing it: not banked (one more showing)');
n.visit.stage = 'far'; tut('steps'); run(0.2); ok(cur() === 'steps', 'urgent: no spacing and no A1 gap (footsteps: danger now)');
n.monitor = 'excel'; run(0.1); ok(cur() === '' && banked('steps'), 'done (Tab): banked');
n.monitor = 'rpg'; n.visit.stage = 'idle';
run(T.TUT_SPACING_SEC + 1); tut('portal'); run(0.2); ok(cur() === 'portal', 'the closed Lesson shows once more at its next trigger');
tutClose(); run(0.1); ok(banked('portal'), `closed twice: banked (${T.TUT_SHOWS_MAX} showings at most)`);

// Pointers: one a minute while the clock runs; dropped 10 s after the trigger
run(T.TUT_SPACING_SEC + 1);
tut('bank'); run(0.2); ok(cur() === 'bank', 'a Pointer');
run(ptrSec('bank') + 0.1);
tut('mood'); run(T.TUT_SPACING_SEC + 1); ok(cur() === '' && !banked('mood'), `the next Pointer can't show within a minute, and after ${T.TUT_POINTER_WAIT_SEC} s it is dropped (not banked)`);
ok(tutLog.some(l => l.id === 'mood' && l.how === 'dropped'), 'the overlay logs it: dropped');
run(T.TUT_POINTER_GAP_SEC); tut('mood'); run(0.2); ok(cur() === 'mood', 'its next trigger, past the minute: shown');
run(ptrSec('mood') + 0.1);

// done before its trigger: banked silently
tutDid('town'); tut('town'); run(T.TUT_SPACING_SEC + 1); ok(cur() !== 'town' && banked('town'), 'done before its trigger: banked, never shown');

// never over a visit (except its own Lesson), Excel in front (unless about Excel)
run(T.TUT_SPACING_SEC + 1); n.visit.stage = 'hall'; tut('gear', 'x'); run(0.5); ok(cur() === '', 'never over a visit');
n.visit.stage = 'idle'; n.monitor = 'excel'; run(0.5); ok(cur() === '', 'never over Excel unless it is about Excel');
n.monitor = 'rpg';

// a stopping thought (T7) holds the night, page by page; one at 20:00 and one more during the night
n = night(1); run(0.1); tut('new_tue'); run(0.1);
ok(cur() === 'new_tue' && tutHolds(), 'a stopping thought holds the night');
tutGot(); ok(tutHolds() && tutPage()!.page === 0, `no press counts within ${T.THOUGHT_GUARD_SEC} s of it opening`);
run(T.THOUGHT_GUARD_SEC); tutGot(); ok(tutPage()!.page === 0 && tutPage()!.typed >= 90, 'a press while page 1 types: types it out');
tutGot(); ok(tutPage()!.page === 1, 'the next press: page 2'); run(5); tutGot(); ok(tutPage()!.page === 2, 'page 3');
run(5); tutGot(); run(0.1); ok(!tutHolds() && banked('new_tue'), 'the last page: closed and banked');
tutReset(); tut('new_tue'); run(0.2); ok(cur() === '', 'only one stopping thought at 20:00 a night');
tut('asleep'); run(T.TUT_GAP_SEC + 0.2); ok(cur() === 'asleep', 'and one more during the night');
tutGot(true); run(0.1); ok(!tutHolds() && banked('asleep'), 'Esc closes it at once, as its last page would');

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
  run(T.TUT_SPACING_SEC + 1); tut('path'); run(T.HINT_SEC.path + 0.3); ok(cur() === 'path' && banked('skulls'), 'path shown (after its hint, #302) with its skulls line: skulls banked silently');
  tutClose(); run(0.1);
  n.paths = [{}]; w = tutWords('skulls'); ok(w.variant === -1 && !/\{/.test(w.body), `no condition: the slot fails, the plain line ("${w.body}")`);
  w = tutWords('mood'); ok(w.variant === -1, 'mood with no cause: the plain line');
  addMood(3, 'plate'); w = tutWords('mood'); ok(w.body === "Ignoring her plate annoyed her. At 0 she's had enough and pulls the plug.", `mood with a cause: "${w.body}"`);
  n.threat += 20; w = tutWords('mood'); ok(w.variant === -1, 'a cause older than 15 s: the plain line');
  n.apt.heard = 'kitchen'; w = tutWords('listen'); ok(w.body === "(That's Jessie in the kitchen. I can tell where she is by the sounds.)", `listen names the room: "${w.body}"`);
  S.g.heroes[0].hp = 1; w = tutWords('bank'); ok(w.body.startsWith(`${HERO_NAME[S.g.heroes[0].id as 'knight']} is hurt.`), `bank names the hurt hero: "${w.body}"`);
  w = tutWords('zone', 'mage'); ok(w.body === `${HERO_NAME.mage} moved to the ${zoneOf(S.g.heroes.find(h => h.id === 'mage')!)}. His bonus changed. Hover him to read it.`, `zone names him and his zone: "${w.body}"`);
  const fl = tutWords('flow'); ok(fl.body.startsWith('Watching the fight built Flow.'), `flow names what built it: "${fl.body}"`);
  ok(tutLog.length > 0, 'the overlay log keeps each callout\'s variant and slots');
}

// ---- T5 (#284): the X closes for good; a per-frame trigger can't bring it straight back; wrong inputs answer; the guided step can't wait forever
{
  tutReset();
  let n = night(); run(T.TUT_SPACING_SEC + 1);
  // `back` is a state, not an edge: its trigger calls tut('back') every frame while Excel is up after the turn (the reported bug)
  n.monitor = 'excel'; n.switching = null; n.turn = null as any; S.g.night!.visit.stage = 'idle';
  const every = (sec: number) => { for (let i = 0; i < Math.round(sec * 20); i++) { tut('back'); updateTutorial(0.05); } };
  every(0.3); ok(cur() === 'back', 'T5: `back` shows (its trigger calls every frame)');
  tutClose(); every(0.1);
  ok(cur() !== 'back', 'T5: the X closes it, and the trigger still calling every frame does not bring it back at once (this was the dead X)');
  every(5); ok(cur() !== 'back' && !banked('back'), 'T5: it stays closed for as long as the trigger holds, and is not banked (closed once)');
  run(0.2); every(0); run(T.TUT_SPACING_SEC + 1); tut('back'); run(0.2); ok(cur() === 'back', 'T5: once the trigger has let go it comes once more at the next one');
  tutClose(); run(0.2); ok(banked('back'), 'T5: closed twice: banked');
  // a Lesson with a keycap: three wrong inputs inside 10 s swap line two
  tutReset(); n = night(); run(T.TUT_SPACING_SEC + 1); n.visit.stage = 'far'; tut('steps'); run(0.2);
  ok(cur() === 'steps' && !tutHelp(), 'T5: `steps` is up, no help line yet');
  tutWrong('body'); ok(tutNudgeY() === 2, 'T5: a wrong input moves the keycap 2 px down');
  run(T.TUT_NUDGE_SEC / 2 + 0.05); ok(tutNudgeY() === 1, 'T5: ...partway back');
  run(T.TUT_NUDGE_SEC); ok(tutNudgeY() === 0, `T5: ...and back over ${T.TUT_NUDGE_SEC} s`);
  tutWrong('body'); ok(tutNudgeY() === 0, 'T5: at most one nudge a second (the second wrong input inside it does not move it again)');
  ok(!tutHelp(), 'T5: two wrong inputs: still no help line');
  run(1.1); tutWrong('body'); ok(tutHelp(), 'T5: three in 10 s: line two becomes "Or click the key above."');
  ok(tutDeadLog().length === 3, `T5: the three wrong inputs are in the dead-input log (${tutDeadLog().join(', ')})`);
  // the guided step never waits forever: 12 s, then it closes unbanked and the visit runs
  run(T.TUT_STEPS_WAIT_SEC + 1); ok(cur() !== 'steps' && !banked('steps'), `T5: \`steps\` closes itself after ${T.TUT_STEPS_WAIT_SEC} s, unbanked (it shows once more on the next visit)`);
  ok(tutLog.some(l => l.id === 'steps' && l.how === 'passed' && l.dead?.length === 3), 'T5: its log line carries its dead inputs');
  // done by any route flashes the keycap once before the callout goes: a ghost for TUT_FLASH_SEC, and nothing else shows over it
  tutReset(); n = night(); run(T.TUT_SPACING_SEC + 1); n.visit.stage = 'far'; n.monitor = 'rpg'; tut('steps'); run(0.2); tut('portal');
  n.monitor = 'excel'; updateTutorial(0.05);
  ok(cur() === '' && tutGhost()?.id === 'steps', 'T5: done: the callout is gone and its keycap flashes (the ghost)');
  updateTutorial(T.TUT_FLASH_SEC + 0.05); ok(!tutGhost(), `T5: the flash is ${T.TUT_FLASH_SEC} s`);
}

// ---- #302: hint first, text second (the four first-run Lessons)
{
  const { tutHint, tutDid } = await import('../src/systems/tutorial');
  const n = night(); tutReset(); n.location = 'dungeon'; n.monitor = 'rpg';
  n.phase = 'battle'; tut('skills'); run(T.TUT_GAP_SEC + 0.2);   // A1: the gap after the last one closed
  ok(tutHint()?.id === 'skills' && cur() === '', 'skills: its hint first, no callout');
  run(3); tutDid('skills'); run(0.2);
  ok(!tutHint() && banked('skills') && cur() === '' && tutLog.some(l => l.id === 'skills' && l.form === 'hint' && l.how === 'at hint'), 'done during the hint: banked, no text, logged "at hint"');
  tutReset(); n.phase = 'battle'; tut('skills'); run(3.2); const t3 = tutHint()?.t ?? 0;
  n.phase = 'walk'; run(5); ok(tutHint()?.id === 'skills' && Math.abs((tutHint()?.t ?? 0) - t3) < 0.06, 'out of the fight: its clock stops (battle time only)');
  n.phase = 'battle'; tut('skills'); run(T.HINT_SEC.skills - t3 - 0.3); ok(cur() === '', '...back in a fight it runs on, no text yet');
  run(0.6); ok(cur() === 'skills', `at ${T.HINT_SEC.skills} s of battle time: its text, as built`);
  tutReset(); n.monitor = 'excel'; n.phase = 'mapChoice'; tut('path'); run(T.HINT_SEC.path + 1);
  ok(cur() === '' && (tutHint()?.t ?? 0) === 0, 'Excel in front: the hint is blocked and its clock stopped (rule 4)');
}

// ---- #306: taking gold does not bank loot (only the item does); Space takes the leftmost thing first
{
  const { takeGold } = await import('../src/systems/gold');
  const n = night(); tutReset(); n.location = 'dungeon'; n.monitor = 'rpg'; n.phase = 'walk';
  n.floorGold = [{ id: 901, x: 100, amount: 5 } as never];
  ok(takeGold(null) && !banked('loot'), '#306: taking a gold pile by hand leaves loot undone');
  tutDid('loot'); ok(banked('loot'), '#306: taking the item (tutDid from loot.ts) banks it');
}

console.log(fails ? `${fails} FAILED` : 'PASS');
process.exit(fails ? 1 : 0);
