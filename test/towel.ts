// The towel (claude/loot-night-towel.md, #629) as rules: given at once, after one tease, teased twice, each with its own lines; her old line never over a new face; left alone, only clicks, held still, only Space, Esc: everyone
// gets out; the party down; what holds under her; its pictures' list. npx tsx test/towel.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { step } from '../src/core/loop';
import { startNight } from '../src/systems/night';
import { TOWEL_IDS } from '../src/config/placeholders';
import { TOWEL_AT, TOWEL_LINES, TOWEL_PICS, TOWEL_TILT } from '../src/data/towel';
import { towelNow, towelStart, towelMove, towelDown, towelUp, towelKey, towelEsc, towelDid, setTowelPaid, type TowelSound } from '../src/systems/towel';
import { noiseAdd } from '../src/systems/noise';
import { demandActive } from '../src/systems/reallife';
let bad = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const DT = 1 / 60; let heard: TowelSound[] = [], lines: string[] = [], modes: string[] = [], sec = 0, how: string | null = null;
setTowelPaid(h => { how = h; });
const has = (k: keyof typeof TOWEL_LINES, l: string) => (TOWEL_LINES[k] as readonly string[]).includes(l);
/** Which lines belong on which picture. */
const FIT: Record<string, (keyof typeof TOWEL_LINES)[]> = { ask: ['ask', 'nag'], rise: ['rise', 'nag'], caught: ['caught'], tilt: ['given', 'hero', 'teased', 'laugh', 'both'], let: ['fell'], yank: [], under: [], give: [] };
let wrong = 0;
function tick() { step(DT); sec += DT; const w = towelNow(); heard.push(...towelDid()); if (!w) return; if (modes.at(-1) !== w.mode) modes.push(w.mode); if (w.lt > 0 && w.line) { if (lines.at(-1) !== w.line) lines.push(w.line); if (!FIT[w.mode].some(k => has(k, w.line))) wrong++; } }
const run = (s: number) => { for (let t = 0; t < s && towelNow(); t += DT) tick(); }, till = (f: () => boolean, s = 60) => { for (let t = 0; t < s && !f(); t += DT) tick(); return f(); };
function begin() { heard = []; lines = []; modes = []; sec = 0; how = null; wrong = 0; N().towel = null; towelStart(); }
/** His hand takes the towel and pulls it `dx` in `s` seconds. */
function drag(dx: number, s = 0.4) { const w = towelNow()!, x = w.gx - 15, y = w.gy + 70, m = w.mode; towelMove(x, y); towelDown(); for (let t = 0; t < s && towelNow()?.mode === m; t += DT) { towelMove(x + dx * t / s, y); tick(); } for (let t = 0; t < 1 && towelNow()?.mode === m && dx; t += DT) tick(); towelUp(); }
S.g = initialState(); S.g.day = 2; startNight(); S.g.howto = false; S.g.voice = null; const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9;
for (let i = 0; i < 4; i++) {   // a few of each: its dice pick other lines
  begin(); run(1); drag(-110); ok(towelNow()?.mode === 'give', 'given at once'); till(() => !towelNow()); ok(modes.join() === 'ask,give,tilt' && has('ask', lines[0]) && lines.slice(1).join('|') === 'Eyes up here.|My hero.' && how === 'given', `${modes.join(' ')}: ${lines.join(' / ')} (${sec.toFixed(1)} s)`);
  begin(); run(1); drag(100); ok(towelNow()?.mode === 'rise' && towelNow()!.lt <= 0, 'pulled away: she comes up for it, her old line gone'); run(1.2); drag(-110); till(() => !towelNow()); ok(modes.join() === 'ask,rise,give,tilt' && has('rise', lines[1]) && lines.slice(2).join('|') === "Eyes up here.|That's what I thought." && how === 'given', `${modes.join(' ')}: ${lines.join(' / ')} (${sec.toFixed(1)} s)`);
  begin(); run(1); drag(100); run(1); drag(100); ok(towelNow()?.mode === 'caught', 'twice: she has it'); till(() => !towelNow()); ok(modes.join() === 'ask,rise,caught,yank,under,tilt' && lines.slice(2).join('|') === 'Got you.|Nice try.|Now we both need a towel.' && how === 'wet', `${modes.join(' ')}: ${lines.join(' / ')} (${sec.toFixed(1)} s)`); ok(['rise', 'got', 'splash', 'up', 'laugh', 'drip'].every(k => heard.includes(k as TowelSound)), 'the water, her laugh, the drips'); ok(wrong === 0, 'no line on the wrong face');
}
begin(); run(1); drag(100); { const w = towelNow()!; ok(!w.grab, 'after the cut he has to take hold of it again'); towelMove(w.gx - 40, w.gy + 60); run(1); ok(Math.abs(w.gx - TOWEL_AT.home.x) < 3 && w.mode === 'rise', 'it swings back to its place'); }
begin(); run(1); drag(-50); run(1); ok(towelNow()?.mode === 'ask', 'a little toward her and let go: nothing yet'); { const w = towelNow()!; ok(Math.abs(w.gx - TOWEL_AT.home.x) < 3, '...and it hangs where it hung'); } drag(50); ok(towelNow()?.mode === 'ask', 'a little away: nothing yet');
begin(); towelMove(480, 90); towelDown(); towelMove(600, 90); run(0.5); ok(towelNow()?.mode === 'ask', 'nothing counts in the first moment'); towelUp();
// it lags and swings
begin(); run(1.5); { const w = towelNow()!; towelMove(w.gx, w.gy + 60); towelDown(); let far = 0; for (let t = 0; t < 1; t += DT) { towelMove(TOWEL_AT.home.x + 45 * Math.sin(t * 9), 90); tick(); far = Math.max(far, Math.abs(w.sw)); } towelUp(); ok(far > 8 && far <= T.TOWEL_SWING_PX, `its end lags behind his hand (${far.toFixed(0)} px)`); }
// nobody gets stuck
const outOf = (what: string, f: (t: number) => void, max: number) => { begin(); for (let t = 0; t < 90 && towelNow(); t += DT) { f(t); tick(); } ok(!towelNow() && sec <= max, `${what}: out in ${sec.toFixed(0)} s`); };
outOf('never touches the mouse', () => {}, 30); ok(lines.includes(TOWEL_LINES.nag[0]), "...and she says her arm's tired"); outOf('only clicks beside it', t => { towelMove(60, 60); if (Math.floor(t * 2) !== Math.floor((t - DT) * 2)) { towelDown(); towelUp(); } }, 14); outOf('only clicks on it', t => { towelMove(470, 120); if (Math.floor(t * 2) !== Math.floor((t - DT) * 2)) { towelDown(); towelUp(); } }, 14);
outOf('holds it and never moves', t => { if (t > 1 && t < 1 + DT * 1.5) { towelMove(470, 120); towelDown(); } }, 30); towelUp(); outOf('only Space', t => { if (Math.floor(t) !== Math.floor(t - DT)) towelKey(); }, 20); outOf('Esc twice', t => { if (Math.abs(t - 1) < DT / 2 || Math.abs(t - 2) < DT / 2) towelEsc(); }, 3); ok(modes.join() === 'ask,give,tilt' && how === 'given', 'the first Esc gives it to her');
begin(); run(1); drag(100); run(0.5); drag(100); till(() => towelNow()?.mode === 'under'); towelEsc(); till(() => !towelNow(), 2); ok(how === 'wet', 'Esc under water: back to the desk, it still counts');
// under her
begin(); const m0 = n.noise, th = n.threat; run(2); noiseAdd(40, 'kick' as any); ok(n.noise <= m0 + 0.01, 'no Noise'); ok(demandActive() && n.threat > th && n.visit.stage === 'idle', 'nothing else asks for him, the night runs on');
n.fallen = { kind: 'thrown', t: 0, floor: 1, items: 0, gold: 0, souls: 0, first: false, skip: null, town: false, fired: [], bag: [], gear: [{}, {}, {}, {}] } as any; till(() => !towelNow(), 6); ok(lines.at(-1) === 'Go. They need you.' && how === 'fell', 'the party falls: "Go. They need you."'); n.fallen = null;
ok(TOWEL_PICS.join() === TOWEL_IDS.map(q => q[0]).join(), 'its pictures are the listed placeholders'); ok(Object.values(TOWEL_TILT).every(c => c.a[0] + 606 <= 776 && c.a[1] + 330 <= 651 && c.b[1] >= 0), 'the camera never leaves what is baked of her');
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
