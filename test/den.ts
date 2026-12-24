// The den between the couch and the desk (claude/loot-night-intro.md §3b, #617) as rules: when it comes, its sounds' times, it waits, a press at any moment, Skip intro; the licences.
// npx tsx test/den.ts
import { readFileSync } from 'node:fs';
import { T } from '../src/config/tuning';
import { AI_PLACEHOLDERS, UNCONFIRMED_SOUNDS } from '../src/config/placeholders';
import { denOn, denT, denFade, denDid, denStart } from '../src/systems/den';
import { proStart, proOn, proUpdate, proAdvance, proChoosing, proChoose, proSkip } from '../src/systems/prologue';
let bad = 0; const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) bad++; };
const DT = 1 / 60; let cues: [number, string][] = [], left = 0, over = 0;
const run = (s: number) => { for (let t = 0; t < s; t += DT) { if (proUpdate(DT)) over++; const d = denDid(); for (const c of d.cues) cues.push([denT(), c]); if (d.left) left++; } };
const couch = (den: boolean) => { proStart(undefined, false, -1, den); denDid(); cues = []; left = over = 0; for (let i = 0; i < 40 && proOn() && !denOn(); i++) { run(2.5); if (denOn()) break; if (proChoosing()) proChoose(0); else proAdvance(); run(0.05); if (over) break; } };
couch(false); ok(!proOn() && over === 1 && !denOn(), 'without its picture (a release): the couch, then the desk');
couch(true); ok(denOn() && proOn() && over === 0, 'after the last line and the dark: the den'); const at = (c: string) => cues.find(q => q[1] === c)?.[0] ?? -1;
run(16); ok(at('den_fan') >= 0 && at('den_fan') < 0.05 && Math.abs(at('den_harp') - 0.6) < 0.03 && Math.abs(at('den_choir') - 0.75) < 0.03 && cues.length === 3, `the fan, the harp at 0.6 s, the choir at 0.75 s, once each (${cues.map(c => c[0].toFixed(2) + ' ' + c[1]).join(', ')})`);
run(120); ok(denOn() && denFade() === 0 && over === 0, 'two minutes later it still waits, dark'); proAdvance(); run(DT); ok(left === 1 && denFade() > 0, 'a press: his chair creaks, the dark'); run(T.DEN_OUT_SEC); ok(over === 1 && !proOn(), 'then the desk, once');
proStart(undefined, false, -1, true); denStart(); denDid(); cues = []; left = over = 0; run(0.2); proAdvance(); run(0.1); ok(left === 0 && denFade() === 0, `a press in the first ${T.DEN_GUARD_SEC} s does nothing`); run(0.15); proAdvance(); run(1); ok(left === 1 && over === 1 && !cues.some(c => c[1] !== 'den_fan'), 'right after it does, and no harp or choir starts later');
proStart(undefined, false, -1, true); denStart(); run(3); over = 0; proSkip(); run(0.1); ok(!denOn() && !proOn() && over === 1, 'Skip intro ends it'); proStart(undefined, false, -1, true); run(1); over = 0; proSkip(); run(0.2); ok(over === 1 && !denOn(), 'Skip intro on the couch skips the den too');
ok(['intro_den', 'intro_den_mask'].every(i => AI_PLACEHOLDERS.includes(i)), 'its picture is listed as an AI placeholder'); ok(['den_harp', 'den_choir'].every(c => UNCONFIRMED_SOUNDS.some(u => u.cue === c)), 'the harp and the choir are listed as unconfirmed');
const cfg = readFileSync('vite.config.ts', 'utf8'); ok(/UNCONFIRMED_SOUNDS\.filter/.test(cfg) && /UNCONFIRMED_SOUNDS\.some/.test(cfg), 'a release refuses them, and never carries them'); ok(/bretbernhoft/.test(readFileSync('tools/sfx/den/SOURCES.md', 'utf8')), "the fan's source is written down");
console.log(bad ? `${bad} FAILED` : 'PASS'); process.exit(bad ? 1 : 0);
