// Monday's zip as rules (claude/loot-night-big-teases.md §4, #600): the hand, the catch, the stop, the click's notch, no timer, the tee, the couch.
// npx tsx test/zip.ts
import { T } from '../src/config/tuning';
import { ZIP_PULL, ZIP_WAIST, ZIP_LOW as ZIP_END, ZIP_ASK, ZIP_CAREFUL, ZIP_FAR, TEE_LINE, ZIP_TRACK, ZIP_LEFT, ZIP_RIGHT, ZIP_LOW_RIGHT, ZIP_LOW_LEFT, ZIP_ROW0 } from '../src/data/teases';
import { zipOn, zipStage, zipY, zipHeld, zipGrab, zipMove, zipRelease, zipDid, zipCatchY, zipCaught, zipGlow, zipLine, zipLineDone, zipFade, zipSlip } from '../src/systems/zip';
import { proStart, proOn, proUpdate, proAdvance, proLine, proStep, proSkip, proFade } from '../src/systems/prologue';
let bad = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) bad++; };
const DT = 1 / 60, run = (s: number) => { let over = false; for (let t = 0; t < s; t += DT) over = proUpdate(DT) || over; return over; };
const start = () => { proStart(undefined, true); zipDid(); };

start(); ok(proOn() && zipOn() && proLine() === ZIP_ASK, 'the opener starts on the zip: she asks');
ok(zipGlow() === 0, 'the pull is quiet while she talks'); run(2.5);
const NOTCH = Math.round((ZIP_END - ZIP_PULL.y) * T.ZIP_NOTCH), ALL = Math.ceil((ZIP_WAIST - ZIP_PULL.y) / NOTCH) + Math.ceil((ZIP_END - ZIP_WAIST) / NOTCH);   // a notch never skips the catch
let gold = 0; for (let i = 0; i < 60; i++) { run(DT); gold += zipGlow(); } ok(zipLineDone() && gold > 10 && gold < 50, 'then it blinks gold');
run(120); ok(zipStage() === 'pull' && zipY() === ZIP_PULL.y, 'two minutes later it still waits: no timer');
proAdvance(); proAdvance(); run(1); ok(zipY() === ZIP_PULL.y, 'a click somewhere else does nothing');
zipGrab(140); ok(zipHeld() && zipGlow() === 0, 'his hand on it: no blink'); zipMove(160); run(1); ok(zipY() === ZIP_PULL.y + 20, 'the pull goes as far as the hand did');
zipMove(110); run(0.5); ok(zipY() === ZIP_PULL.y + 20, 'it never goes back up');
zipMove(400); run(0.05); const v = zipY(); ok(v < ZIP_PULL.y + 20 + T.ZIP_PX_SEC * 0.08, `a jump of the mouse doesn't tear it open (${v})`);
run(1); ok(zipCaught() || zipY() > zipCatchY(), 'it reaches the catch');
start(); run(2.5); zipDid(); zipGrab(140); zipMove(500); let c = 0, at = -1, caught = 0, free = 0, slip = 0, end = 0, slipFrames = 0; const steps: { at: number; t: number }[] = [];
const watch = (s: number, f?: (i: number) => void) => { for (let i = 0; i < 60 * s; i++) { f?.(i); proUpdate(DT); tick++; const d = zipDid(); for (const k of d.steps) steps.push({ at: k.at, t: tick * DT + k.sec }); caught += +d.caught; free += +d.free; slip += +d.slip; end += +d.end; if (zipCaught()) { c++; at = zipY(); if (c === 5) ok(proLine() === ZIP_CAREFUL, '"Careful." while it is stuck'); } if (zipSlip() >= 0 && zipSlip() < 1) { slipFrames++; if (zipY() !== ZIP_WAIST) bad++; } } };
let tick = 0; watch(3);
ok(at === ZIP_WAIST && zipCatchY() === ZIP_WAIST && Math.abs(c * DT - T.ZIP_CATCH_SEC) < 0.05, `it catches once, at her waist, for ${(c * DT).toFixed(2)} s`);
ok(caught === 1 && free === 1 && slip === 0 && zipY() === ZIP_WAIST && zipSlip() === -1, 'his hand still down but not moving: it stays there, her straps on');
zipMove(505); watch(0.1); ok(slip === 1 && zipSlip() > 0 && zipSlip() < 1 && zipY() === ZIP_WAIST, 'the next pull: her strap slips first, the zip waits for it'); watch(0.4); ok(zipSlip() === 1 && zipY() === ZIP_WAIST + 5 && Math.abs(slipFrames * DT - T.ZIP_SLIP_SEC) < 0.05, 'then it follows his hand again');
zipMove(495); watch(0.3); ok(zipY() === ZIP_WAIST + 5, 'and still never goes back up'); zipMove(900); watch(1);
ok(caught === 1 && slip === 1 && end === 1, 'one catch, one slip, one stop');
ok(steps.length >= T.ZIP_STEPS - 3 && steps.length <= T.ZIP_STEPS - 1 && steps.every((k, i) => !i || k.at > steps[i - 1].at), `a click for every step, in order, but at the catch and the stop, which have their own sound (${steps.length} of ${T.ZIP_STEPS})`);
{ const g = steps.slice(1).map((k, i) => k.t - steps[i].t).filter(v => v < 0.045); ok(g.length > 10 && Math.max(...g) - Math.min(...g) < 0.002, `a fast pull clicks evenly, not in frames (${(Math.min(...g) * 1000).toFixed(1)} to ${(Math.max(...g) * 1000).toFixed(1)} ms apart)`); }
ok(zipStage() === 'far' && !zipHeld() && zipY() === ZIP_END && zipLine() === ZIP_FAR, "it stops at the end and it's she who stops it, his hand still down");
run(3); zipMove(600); run(1); ok(zipStage() === 'far', 'pulling on does nothing');
proAdvance(); run(0.1); ok(proLine() === ZIP_FAR && zipFade() > 0.1, 'a press goes on: out to the dark'); run(1); ok(zipStage() === 'tee' && proLine() === TEE_LINE && zipFade() === 0, 'the tee, "Stop staring. Couch."');
proAdvance(); ok(zipLineDone() && zipStage() === 'tee' && proFade() === 0, 'a press finishes the line first'); run(0.1); proAdvance(); ok(zipFade() === 0, 'a press right after it does nothing');
run(1); proAdvance(); run(T.PROLOGUE_FADE_SEC + 0.05); ok(!zipOn() && proOn() && proStep() === 0 && proFade() > 0.8, 'then the couch, up out of the dark');
run(T.PROLOGUE_FADE_SEC + 0.1); ok(proFade() === 0 && proLine().line === 'Hey, you. Long day?', "...and the opener as it was");
start(); run(2.5); let n = 0; while (zipStage() === 'pull' && n < 30) { zipGrab(140); run(0.05); zipRelease(); run(1.4); n++; if (n === 1) ok(Math.abs(zipDid().steps.length - T.ZIP_STEPS * T.ZIP_NOTCH) <= 1, 'a notch is about four clicks'), ok(Math.abs(zipY() - ZIP_PULL.y - (ZIP_END - ZIP_PULL.y) * T.ZIP_NOTCH) <= 1, 'a click on the pull: one notch'); }
ok(zipStage() === 'far' && n === ALL, `clicks alone finish it (${n})`);
start(); run(2.5); n = 0; while (zipStage() === 'pull' && n < 30) { proAdvance(true); run(1.4); n++; } ok(zipStage() === 'far' && n === ALL, `so does Space (${n})`);
start(); run(2.5); zipGrab(140); run(0.6); zipRelease(); run(1); ok(zipY() === ZIP_PULL.y, 'held and let go without moving: not a click');
start(); run(0.2); proSkip(); ok(run(0.1) && !proOn() && !zipOn(), 'Skip intro ends the whole opener from the zip');
proStart(); ok(!zipOn() && proLine().line === 'Hey, you. Long day?' && proFade() === 0, 'without its pictures (a release) the opener starts on the couch');
const N = 330 - ZIP_ROW0; ok([ZIP_TRACK, ZIP_LEFT, ZIP_RIGHT, ZIP_LOW_RIGHT, ZIP_LOW_LEFT].every(a => a.length === N) && ZIP_TRACK.every((x, i) => i < 14 || i > ZIP_WAIST - ZIP_ROW0 - 6 || (ZIP_LEFT[i] < x + 3 && ZIP_RIGHT[i] > x - 3)), "the track runs between the open back's edges");
{ T.ZIP_LAST = 0; start(); run(2.5); zipGrab(140); zipMove(500); run(2); ok(zipStage() === 'far' && zipY() === ZIP_WAIST && zipSlip() === -1 && zipLine() === ZIP_FAR, 'ZIP_LAST 0: her waist is the end, no catch, her straps on'); T.ZIP_LAST = 1; }
ok([ZIP_ASK, ZIP_CAREFUL, ZIP_FAR, TEE_LINE].every(l => !/[—–]/.test(l.line)), 'no dashes in her lines');
console.log(bad ? `${bad} FAILED` : 'PASS'); process.exit(bad ? 1 : 0);
