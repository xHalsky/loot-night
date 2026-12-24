// She comes home, before Monday's zip (claude/loot-night-intro.md, #615), as rules: the black beat runs by itself, every line after it waits, nothing is skipped or said twice, the sounds.
// npx tsx test/intro.ts
import { readFileSync, existsSync } from 'node:fs';
import { T } from '../src/config/tuning';
import { INTRO_LINES, ZIP_ASK, INTRO_ART } from '../src/data/teases';
import { AI_PLACEHOLDERS } from '../src/config/placeholders';
import { introOn, introBeat, introFade, introSays, introDid, introLineDone, IntroDid } from '../src/systems/intro';
import { zipOn, zipStage, zipGlow, zipLine, zipLineDone, zipWaits, zipGrab, zipRelease, zipY, zipFade } from '../src/systems/zip';
import { proStart, proOn, proUpdate, proAdvance, proLine, proSkip, proStep } from '../src/systems/prologue';
let bad = 0; const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) bad++; };
const DT = 1 / 60; let did: string[] = [], said: string[] = [];
const look = () => { const d = introDid(); for (const k of ['cut', 'home', 'heel', 'coat', 'bare'] as (keyof IntroDid)[]) if (d[k]) did.push(k); const l = proOn() && (!introOn() || introSays()) ? proLine().line : ''; if (l && said.at(-1) !== l) said.push(l); };
const Q = T.INTRO_QUIET_SEC, run = (s: number, ready = true) => { for (let t = 0; t < s; t += DT) { proUpdate(DT, ready); look(); } };
const start = (k = 1) => { proStart(undefined, true, k); introDid(); did = []; said = []; look(); run(Q + 2 * DT); };
const click = () => { proAdvance(); look(); };

for (const k of [0, 1, 2]) {
  start(k); ok(introOn() && !zipOn() && introBeat() === 'home' && introFade() === 1 && !introSays(), `take ${k}: black, and nothing said yet`);
  run(T.INTRO_LINE_AT[k] + 0.2); ok(did.join() === 'home' && introSays(), 'her line types over the black once the door has shut'); run(1);
  ok(introBeat() === 'home' && introLineDone(), 'it is read while it is still black'); run(T.INTRO_HOME_SEC[k] - T.INTRO_LINE_AT[k] - 1.2 + 0.1); ok(introBeat() === 'shoes', `by itself: the hallway after ${T.INTRO_HOME_SEC[k]} s`);
}
start(); run(T.INTRO_HOME_SEC[1] + 0.1); did = []; ok(introFade() > 0.7 && !introSays(), 'the picture comes up out of the black, no words yet'); run(60);
ok(introBeat() === 'shoes' && introFade() === 0 && proLine() === INTRO_LINES.shoes && did.length === 0, 'a minute later it still waits');
click(); ok(did.join() === 'heel' && introBeat() === 'shoes', 'a click: the second heel drops as it goes dark'); run(T.INTRO_FADE_SEC + 0.05); ok(introFade() === 1, 'all dark'); click(); click(); run(T.INTRO_DIP_SEC - T.INTRO_FADE_SEC); ok(introBeat() === 'ask' && did.join() === 'heel,coat', 'clicks in the dark do nothing; then she asks, her coat sliding');
run(60); ok(introOn() && introBeat() === 'ask', 'it waits again'); click(); ok(did.join() === 'heel,coat,bare', 'a click: her bare steps'); run(T.INTRO_WALK_SEC - 0.1); ok(introOn() && introFade() === 1, 'dark while she walks'); run(0.2);
ok(!introOn() && zipOn() && zipStage() === 'pull' && zipFade() > 0.5, 'the bedroom comes up out of the dark'); run(4); ok(zipLine() === ZIP_ASK && zipLineDone() && zipWaits(), 'her line there waits for a click too');
let g = 0; for (let i = 0; i < 90; i++) { run(DT); g += zipGlow(); } ok(g === 0, 'the pull is quiet till then'); proAdvance(true); ok(!zipWaits() && zipY() === 107, 'Space goes on, and pulls nothing'); g = 0; for (let i = 0; i < 90; i++) { run(DT); g += zipGlow(); } ok(g > 20, 'then it blinks gold');
ok(said.join('|') === ["Babe? I'm home.", 'Never let me buy these again.', 'Help me out of this dress?', "I've been in this thing since eight."].join('|'), 'every line once, in order: ' + said.join(' / '));
start(); run(T.INTRO_HOME_SEC[1] + 3); click(); run(4); click(); run(4); ok(zipOn() && zipWaits(), 'back at the bedroom'); zipGrab(110); ok(!zipWaits(), 'his hand on the pull is as good as a click'); zipRelease();
start(); run(0.5); click(); ok(introBeat() === 'shoes' && did.join() === 'home,cut', 'a click on the black: its sound stops, the hallway');
proStart(undefined, true, 1); introDid(); did = []; run(Q - 0.1); ok(did.length === 0, 'the first key waits for the title to go quiet'); click(); ok(introBeat() === 'shoes' && did.join() === 'cut', 'a click before the first key: the hallway');
start(); const seen: string[] = []; for (let i = 0; i < 60 * 40 && !(zipOn() && !zipWaits()); i++) { click(); proUpdate(DT); look(); const b = introOn() && introFade() < 0.5 ? introBeat() : zipOn() && zipFade() < 0.5 ? 'bed' : ''; if (b && seen.at(-1) !== b) seen.push(b); }
ok(seen.join() === 'shoes,ask,bed' && said.length >= 3 && new Set(said).size === said.length, 'a click every frame: no picture skipped, no line twice (' + seen.join(', ') + ')');
proStart(undefined, true, 1); introDid(); did = []; run(T.INTRO_WAIT_SEC - 0.1, false); ok(did.length === 0 && introOn(), 'the black waits for its sound'); run(0.2, false); ok(did.join() === 'home', `...but not longer than ${T.INTRO_WAIT_SEC} s`);
start(); run(1); proSkip(); run(0.1); ok(!proOn() && !introOn() && !zipOn() && did.includes('cut'), 'Skip intro ends all of it, its sound too');
proStart(undefined, true); ok(zipOn() && !introOn() && !zipWaits(), 'the zip alone (the dev panel) is as it was built'); proStart(undefined, false, 1); ok(!introOn() && !zipOn() && proStep() === 0, 'no pictures (a release): the couch');
ok(Object.values(INTRO_ART).every(id => AI_PLACEHOLDERS.includes(id)), 'both pictures are listed as AI placeholders');
const src = readFileSync('tools/sfx/intro/SOURCES.md', 'utf8'), bake = readFileSync('tools/sfx/intro.py', 'utf8'), used = [...new Set([...bake.matchAll(/'(keys_\w+|lock_\w+|door_\w+|heels_\d|cloth|on_wood_\d|bare_steps|bag|belt)'/g)].map(m => m[1]))];
ok(used.length >= 12 && used.every(n => src.includes('`' + n + '`') && existsSync(`tools/sfx/intro/${n}.flac`)), `every recording has its source and licence (${used.length})`); ok(!/random|default_rng|np\.sin\(2/.test(bake), 'nothing synthesised');
ok(Object.values(INTRO_LINES).every(l => !/[—–]/.test(l.line)), 'no dashes in her lines');
console.log(bad ? `${bad} FAILED` : 'PASS'); process.exit(bad ? 1 : 0);
