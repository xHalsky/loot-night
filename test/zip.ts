// Monday's zip as rules (claude/loot-night-big-teases.md §4, #600): the hand, the catch, the stop, the click's notch, no timer, the tee, the couch.
// npx tsx test/zip.ts
import { T } from '../src/config/tuning';
import { ZIP_PULL, ZIP_END, ZIP_ASK, ZIP_CAREFUL, ZIP_FAR, TEE_LINE, ZIP_TRACK, ZIP_LEFT, ZIP_RIGHT, ZIP_ROW0 } from '../src/data/teases';
import { zipOn, zipStage, zipY, zipHeld, zipGrab, zipMove, zipRelease, zipDid, zipCatchY, zipCaught, zipGlow, zipLine, zipLineDone, zipFade } from '../src/systems/zip';
import { proStart, proOn, proUpdate, proAdvance, proLine, proStep, proSkip, proFade } from '../src/systems/prologue';
let bad = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) bad++; };
const DT = 1 / 60, run = (s: number) => { let over = false; for (let t = 0; t < s; t += DT) over = proUpdate(DT) || over; return over; };
const start = () => { proStart(undefined, true); zipDid(); };

start(); ok(proOn() && zipOn() && proLine() === ZIP_ASK, 'the opener starts on the zip: she asks');
ok(zipGlow() === 0, 'the pull is quiet while she talks'); run(2.5);
let gold = 0; for (let i = 0; i < 60; i++) { run(DT); gold += zipGlow(); } ok(zipLineDone() && gold > 10 && gold < 50, 'then it blinks gold');
run(120); ok(zipStage() === 'pull' && zipY() === ZIP_PULL.y, 'two minutes later it still waits: no timer');
proAdvance(); proAdvance(); run(1); ok(zipY() === ZIP_PULL.y, 'a click somewhere else does nothing');
zipGrab(180); ok(zipHeld() && zipGlow() === 0, 'his hand on it: no blink'); zipMove(200); run(1); ok(zipY() === ZIP_PULL.y + 20, 'the pull goes as far as the hand did');
zipMove(150); run(0.5); ok(zipY() === ZIP_PULL.y + 20, 'it never goes back up');
zipMove(400); run(0.05); const v = zipY(); ok(v < ZIP_PULL.y + 20 + T.ZIP_PX_SEC * 0.08, `a jump of the mouse doesn't tear it open (${v})`);
run(1); ok(zipCaught() || zipY() > zipCatchY(), 'it reaches the catch');
start(); run(2.5); zipDid(); zipGrab(180); zipMove(500); let c = 0, at = -1; const steps: { at: number; t: number }[] = []; let caught = 0, free = 0, end = 0;
for (let i = 0; i < 60 * 4; i++) { proUpdate(DT); const d = zipDid(); for (const k of d.steps) steps.push({ at: k.at, t: i * DT + k.sec }); caught += +d.caught; free += +d.free; end += +d.end; if (zipCaught()) { c++; at = zipY(); if (c === 5) ok(proLine() === ZIP_CAREFUL, '"Careful." while it is stuck'); } }
ok(at === zipCatchY() && Math.abs(c * DT - T.ZIP_CATCH_SEC) < 0.05 && Math.abs((at - ZIP_PULL.y) / (ZIP_END - ZIP_PULL.y) - 0.5) < 0.02, `it catches once, halfway, for ${(c * DT).toFixed(2)} s`);
ok(caught === 1 && free === 1 && end === 1, 'one catch, one letting go, one stop');
ok(steps.length === T.ZIP_STEPS - 2 && steps.every((k, i) => !i || k.at > steps[i - 1].at), `a clack for every step, in order, but the catch's and the stop's, which have their own sound (${steps.length})`);
{ const g = steps.slice(1).map((k, i) => k.t - steps[i].t).filter(v => v < 0.2); ok(Math.max(...g) - Math.min(...g) < 0.002, `a fast pull clacks evenly, not in frames (${(Math.min(...g) * 1000).toFixed(1)} to ${(Math.max(...g) * 1000).toFixed(1)} ms apart)`); }
ok(zipStage() === 'far' && !zipHeld() && zipY() === ZIP_END && zipLine() === ZIP_FAR, "it stops at the small of her back and it's she who stops it, his hand still down");
run(3); zipMove(600); run(1); ok(zipStage() === 'far', 'pulling on does nothing');
proAdvance(); run(0.1); ok(proLine() === ZIP_FAR && zipFade() > 0.1, 'a press goes on: out to the dark'); run(1); ok(zipStage() === 'tee' && proLine() === TEE_LINE && zipFade() === 0, 'the tee, "Stop staring. Couch."');
proAdvance(); ok(zipLineDone() && zipStage() === 'tee' && proFade() === 0, 'a press finishes the line first'); run(0.1); proAdvance(); ok(zipFade() === 0, 'a press right after it does nothing');
run(1); proAdvance(); run(T.PROLOGUE_FADE_SEC + 0.05); ok(!zipOn() && proOn() && proStep() === 0 && proFade() > 0.8, 'then the couch, up out of the dark');
run(T.PROLOGUE_FADE_SEC + 0.1); ok(proFade() === 0 && proLine().line === 'Hey, you. Long day?', "...and the opener as it was");
start(); run(2.5); let n = 0; while (zipStage() === 'pull' && n < 30) { zipGrab(180); run(0.05); zipRelease(); run(1.2); n++; if (n === 1) ok(zipDid().steps.length === T.ZIP_STEPS * T.ZIP_NOTCH, 'a notch is four clacks'), ok(Math.abs(zipY() - ZIP_PULL.y - (ZIP_END - ZIP_PULL.y) * T.ZIP_NOTCH) <= 1, 'a click on the pull: one notch'); }
ok(zipStage() === 'far' && n === Math.round(1 / T.ZIP_NOTCH), `clicks alone finish it (${n})`);
start(); run(2.5); n = 0; while (zipStage() === 'pull' && n < 30) { proAdvance(true); run(1.2); n++; } ok(zipStage() === 'far' && n === Math.round(1 / T.ZIP_NOTCH), `so does Space (${n})`);
start(); run(2.5); zipGrab(180); run(0.6); zipRelease(); run(1); ok(zipY() === ZIP_PULL.y, 'held and let go without moving: not a click');
start(); run(0.2); proSkip(); ok(run(0.1) && !proOn() && !zipOn(), 'Skip intro ends the whole opener from the zip');
proStart(); ok(!zipOn() && proLine().line === 'Hey, you. Long day?' && proFade() === 0, 'without its pictures (a release) the opener starts on the couch');
const N = 330 - ZIP_ROW0; ok([ZIP_TRACK, ZIP_LEFT, ZIP_RIGHT].every(a => a.length === N) && ZIP_TRACK.every((x, i) => i < 14 || i > ZIP_END - ZIP_ROW0 - 6 || (ZIP_LEFT[i] < x + 4 && ZIP_RIGHT[i] > x - 4)), "the track runs between the open back's edges");
ok([ZIP_ASK, ZIP_CAREFUL, ZIP_FAR, TEE_LINE].every(l => !/[—–]/.test(l.line)), 'no dashes in her lines');
console.log(bad ? `${bad} FAILED` : 'PASS'); process.exit(bad ? 1 : 0);
