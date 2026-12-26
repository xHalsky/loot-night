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
import { setTutLive, tut, tutDid, tutCur, tutClose, tutGot, updateTutorial, tutScale, tutHolds, banked, tutReset, tutToggle, tutLog, tutRecord, tutWrong, tutNudgeY, tutHelp, tutGhost, tutDeadLog, tutPage } from '../src/systems/tutorial';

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
      const named = [d.body, ...(d.variants ?? []).map(v => v.body)].some(t => chips(t).length) || (d.body === '{windup}') || (d.body === '{keys}');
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

// ---- the step engine (O2, #458; claude/loot-night-onboarding-route.md §2, §3, §9)
setTutLive(true);
const night = (day = 0) => {
  S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; S.g.voice = null;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.location = 'dungeon'; n.phase = 'walk'; n.apt.lastVisitEnd = 1e9; n.turn = null;
  run(T.TUT_AFTER_SCENE_SEC + 0.1);   // a night starts after a scene (the launch): the screen is clear this long first
  return n;
};
const run = (sec: number) => { for (let i = 0; i < Math.round(sec * 20); i++) updateTutorial(0.05); };
const cur = () => tutCur()?.id ?? '';
{
  const { setTutWatch, stepKind, REMOVED, queue } = await import('../src/systems/tutorial');
  await import('../src/systems/tutwatch'); setTutWatch(() => {});   // the moments come from the calls below only
  const fight = () => { n.location = 'dungeon'; n.phase = 'battle'; n.enemies = [{ uid: 1, defId: 'imp', hp: 50, maxHp: 50, wind: 0, marks: {} } as never]; };   // #651: a do step opens only while its key works
  let n = night(); tutReset(); fight();
  // kinds
  const kinds: Record<string, number> = {};
  for (const id of Object.keys(TUT)) { const k = stepKind(id) ?? 'gone'; kinds[k] = (kinds[k] ?? 0) + 1; }
  ok(stepKind('skills') === 'do' && stepKind('zone') === 'do' && stepKind('listen') === 'see' && stepKind('flow') === 'see' && stepKind('tonight') === 'story' && stepKind('peek') === null && stepKind('late') === null,
    `three kinds: ${JSON.stringify(kinds)} (Lessons and zone, shop, text, comebed: do; Pointers and listen, tired, sleep, witching, asleep: see; stopping thoughts: story; §9's list and passing thoughts: gone)`);
  for (const id of REMOVED) { tut(id); }
  run(0.2); ok(cur() === '' && !queue.length, `§9's callouts never open (${[...REMOVED].join(' ')})`);
  // a do step opens at once, pauses the game, and ends only when done
  tut('skills'); run(0.1);
  ok(cur() === 'skills' && tutScale() === 0 && !tutHolds(), 'a do step opens at its moment, no spacing; the game is paused under it (scale 0)');
  run(60); ok(cur() === 'skills', 'nothing closes it: up after 60 s');
  tutClose(); ok(cur() === 'skills', 'no close: the old X path does nothing to a do step');
  const y0 = tutNudgeY(); tutWrong('click off target'); run(0.05); ok(tutNudgeY() > 0 || y0 > 0 || tutDeadLog().length > 0, 'an off-target input nudges the keycap');
  tutDid('skills'); ok(cur() === '' && banked('skills'), 'done: it ends and is banked');
  // the footsteps step runs at STEP_SLOW; dog keeps running
  ok((tut('steps'), run(T.STEP_GAP_SEC - 0.5), cur() === ''), `P1: nothing opens within STEP_GAP_SEC (${T.STEP_GAP_SEC} s) of the last step ending (even an urgent one)`); tutReset(); tutDid('skills');
  n.visit.stage = 'far'; n.visit.t = 99; tut('steps'); run(0.3); ok(cur() === 'steps' && tutScale() === T.STEP_SLOW, `steps: her walk at STEP_SLOW ${T.STEP_SLOW} (${cur()} ${tutScale()} ${JSON.stringify(tutLog.slice(-2))} mon ${n.monitor})`); tutDid('steps'); n.visit.stage = 'idle';
  // a see step holds the night and ends on a click after the guard
  run(T.STEP_GAP_SEC + 0.3); tut('flow'); run(0.1); ok(cur() === 'flow' && tutHolds() && tutScale() === 1, 'a see step holds the night');
  tutGot(); ok(cur() === 'flow', 'a click within the guard does nothing');
  run(T.THOUGHT_GUARD_SEC); tutGot(); tutGot(); tutGot(); ok(cur() === '' && banked('flow'), 'after the guard a click ends it, banked');
  // a story page goes page by page
  run(T.STEP_GAP_SEC); tut('lie'); run(0.1); const pages = TUT.lie.body.split(' / ').length; run(T.THOUGHT_GUARD_SEC);
  let clicks = 0; while (cur() === 'lie' && clicks < 20) { tutGot(); clicks++; }
  ok(clicks >= pages && banked('lie'), `a story: ${pages} pages, ${clicks} clicks (type out, then next)`);
  // one at a time; the next opens as soon as the first ends (no spacing); urgent first
  n = night(); tutReset(); n.visit.stage = 'far'; n.visit.t = 99; n.visit.kind = 'peek';
  tut('flow'); tut('steps'); run(0.1); ok(cur() === 'steps', `two due at once: the urgent one first (${cur()})`);
  tutDid('steps'); n.visit.stage = 'idle'; run(T.STEP_GAP_SEC - 0.3); ok(cur() === '', 'the other waits STEP_GAP_SEC after the first ends'); run(0.6); ok(cur() === 'flow', 'then it opens');
  run(T.THOUGHT_GUARD_SEC + 0.1); for (let k = 0; k < 5 && cur() === 'flow'; k++) tutGot(); ok(cur() !== 'flow', `flow ends on its clicks (t ${tutCur()?.t})`);
  // a moment that can't open is held STEP_DUE_SEC, then let go unbanked
  n.monitor = 'excel'; tut('path'); run(T.STEP_DUE_SEC + 0.5); n.monitor = 'rpg'; run(0.2);
  ok(cur() !== 'path' && !banked('path'), `held ${T.STEP_DUE_SEC} s behind Excel, then let go, not banked`);
  // once per player: a new game and a replay don't bring them back; Show again does; off shows nothing
  tutDid('skills'); n = night(); fight(); tut('skills'); run(0.3); ok(cur() === '', `a new game: banked steps never come back (${cur()})`);
  tutReset(); tut('skills'); run(0.1); ok(cur() === 'skills', 'Show tutorials again: it comes back at its next moment'); tutDid('skills');
  tutToggle(); tut('loot'); run(0.1); ok(cur() === '', 'tutorials off: no box'); tutToggle();
  // the record, by night
  const rec = tutRecord(); ok(rec.map(r => r.name).join() === 'Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday,Any night' && rec[0].items.some(x => x.id === 'skills'), 'the record by night: Mon to Sun, then Any night');
  // every do step can end: a done test or a system's tutDid
  const fs = await import('node:fs');
  const all = ['src/systems', 'src/ui', 'src'].flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.ts')).map(f => fs.readFileSync(`${d}/${f}`, 'utf8'))).join('\n');
  const { tutTestsOf } = await import('../src/systems/tutorial');
  const stuck = Object.keys(TUT).filter(id => stepKind(id) === 'do' && !tutTestsOf(id)?.done && !all.includes(`tutDid('${id}')`) && id !== 'letsgo');
  ok(!stuck.length, `every do step has a done test or a tutDid (${stuck.join(' ') || 'all'})`);
}

// ---- T5 (#270): variants and slots, through the game's own resolver (systems/tutwatch.ts; its triggers switched off here)
{
  const { tutWords, setTutWatch } = await import('../src/systems/tutorial');
  await import('../src/systems/tutwatch'); setTutWatch(() => {});
  const { addMood } = await import('../src/systems/meters');
  const n = night(); tutReset();
  n.phase = 'mapChoice'; n.paths = [{ feat: 'shrine' }, {}];
  let w = tutWords('path'); ok(w.variant === -1 && /Hover a card/.test(w.body), `path: one wording, skulls or not (the skulls step is gone): "${w.body}"`);
  n.paths = [{ cond: 'silent' }, { cond: 'dark' }];
  w = tutWords('path'); ok(w.variant === -1 && /Hover a card/.test(w.body), `path with skulls on the map says the same: "${w.body}"`);
  n.apt.heard = 'kitchen'; w = tutWords('listen'); ok(w.body === "(Sounds like Jessie's in the kitchen. Good to know. I'll keep an ear out.)", `listen names the room, near (watching her §6): "${w.body}"`);
  n.apt.heard = 'bathroom'; w = tutWords('listen'); ok(w.body === "(Jessie's all the way in the bathroom. I'll hear her coming long before she gets here.)", `listen names the room, far: "${w.body}"`);
  w = tutWords('zone', 'mage'); ok(w.body === `${HERO_NAME.mage} moved to the ${zoneOf(S.g.heroes.find(h => h.id === 'mage')!)}. His bonus changed. Drag him back.`, `zone names him and his zone: "${w.body}"`);
  const fl = tutWords('flow'); ok(fl.body.startsWith('(Watching the fight built Flow.'), `flow names what built it: "${fl.body}"`);
  ok(tutLog.length > 0, 'the overlay log keeps each callout\'s variant and slots');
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
