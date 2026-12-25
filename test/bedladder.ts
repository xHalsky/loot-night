// The bed ladder's scenes as rules (claude/loot-night-bed-ladder.md, #625): what his hand does, her lines, nobody gets stuck, a click and Esc, no line two nights running, the pictures' list. npx tsx test/bedladder.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, initialState } from '../src/core/state';
import { BED_AT, BED_LINES, BED_PICS } from '../src/data/bedLadder';
import { BED_IDS, AI_PLACEHOLDERS } from '../src/config/placeholders';
import { bedStart, bedNow, bedOn, bedTick, bedMove, bedDown, bedUp, bedKey, bedEnd, bedDid, bedHint, bedLampLit, type BedMem } from '../src/systems/bedLadder';
let bad = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
S.g = initialState(); const DT = 1 / 60, heard: string[] = [], seen: string[] = [], modes: string[] = [];
const tick = () => { bedTick(DT); heard.push(...bedDid()); const b = bedNow(); if (b) { if (b.lt > 0 && b.line && seen.at(-1) !== b.line) seen.push(b.line); if (modes.at(-1) !== b.mode) modes.push(b.mode); } };
const run = (s: number) => { for (let t = 0; t < s && bedOn(); t += DT) tick(); }, till = (f: () => boolean, s = 60) => { let t = 0; while (!f() && t < s) { tick(); t += DT; } return f() ? t : -1; };
const open = (sc: 1 | 2 | 3 | 'morning', o: Parameters<typeof bedStart>[1] = {}) => { heard.length = seen.length = modes.length = 0; bedStart(sc, o); return bedNow()!; };
const off = () => !bedOn();
// with her, played
let ended = 0; let b = open(1, { done: () => { ended++; } }); run(2); ok((BED_LINES.early as readonly string[]).includes(b.line) && bedHint() === 'hair', `with her: "${b.line}", the gold label`);
bedMove(200, 190); bedDown(); for (let i = 0; i < 12; i++) { bedMove(200 + i * 3, 190 - i * 5); tick(); } ok(b.p > 0.4 && b.p < 1 && b.mode === 'hair', `brushing up and away: ${b.p.toFixed(2)}`); const p = b.p; bedUp(); run(1); ok(b.p === p, 'letting go keeps what he did');
bedMove(300, 210); bedDown(); const p1 = b.p; for (let i = 0; i < 5; i++) { bedMove(300 - i * 4, 210); tick(); } ok(b.p > p1, 'any other way moves it too, slower'); bedUp(); bedMove(400, 300); bedDown(); const p2 = b.p; bedMove(420, 250); ok(b.p === p2, 'off her hair: nothing'); bedUp();
bedMove(150, 200); bedDown(); for (let i = 0; i < 60 && b.mode === 'hair'; i++) { bedMove(150 + i % 20 * 5, 200 - i % 20 * 6); tick(); } bedUp(); ok(b.mode === 'hi', 'her second eye: hi'); run(4.6); ok(seen.slice(-3).join('|') === 'Hi.|Your hands are freezing.|Lamp.' && bedLampLit(), 'Hi. Your hands are freezing. Lamp.');
bedMove(400, 200); bedDown(); bedUp(); ok(b.mode === 'hi', 'a click beside the lamp does nothing'); bedMove(BED_AT.lamp.x, BED_AT.lamp.y + 10); bedDown(); bedUp(); ok(b.mode === 'kiss', 'the lamp off'); till(off); ok(ended === 1 && modes.join() === 'hair,hi,kiss,sleep' && ['lamp', 'kiss', 'sleep'].every(k => heard.includes(k)), 'a kiss, asleep, done once');
// late, played
b = open(2); run(2); ok(bedHint() === 'duvet', `late: "${b.line}", the gold label`); bedMove(270, 280); bedDown(); bedMove(262, 292); run(0.3); ok(b.mode === 'duvet' && b.pull > 8, 'the corner follows'); bedMove(245, 318); till(() => b.mode === 'mine', 1); ok(b.mode === 'mine' && b.line === 'Mine!' && heard.includes('mine'), 'past 31 px: "Mine!"');
bedMove(225, 325); run(1); const h = b.hold; ok(h > 0.7 && heard.includes('strain'), 'she strains'); bedUp(); ok((BED_LINES.weak as readonly string[]).includes(b.line), `let go: "${b.line}"`); run(0.6); ok(Math.abs(b.pull) < 6 && b.hold < h && b.hold > h - 0.5, 'it snaps back, what he won drains slowly');
bedMove(270, 260); bedDown(); bedMove(230, 325); ok(till(() => b.mode === 'won', 5) > 0 && heard.includes('thump'), 'pulled 2.4 s in all: she comes with it'); till(off); ok(seen.at(-1) === '...fine. Ours.' && modes.join() === 'duvet,mine,won,sleep', '"...fine. Ours.", asleep');
b = open(2); run(1); for (let i = 0; i < 3; i++) { bedMove(270, 280); bedDown(); bedMove(230, 325); run(0.5); if (i < 2) ok(b.mode === 'mine', `let go ${i}`); bedUp(); run(0.3); } ok(b.mode === 'won' && !heard.includes('thump'), 'the third time he lets go, she gives up');
// very late, the morning
open(3); till(off); ok((BED_LINES.very as readonly string[]).includes(seen[0]) && seen.length === 1, `very late: "${seen[0]}"`); open('morning', { talk: ['a', 'b'] }); const tm = till(off); ok(seen.join() === 'a,b' && Math.abs(tm - T.BED_MORNING_SEC) < 0.1, 'the morning: two lines, then the summary');
// nobody gets stuck
for (const s of [1, 2, 3] as const) { open(s); const t = till(off, 60); ok(t > 0 && t < 45, `never touched, scene ${s}: over after ${t.toFixed(0)} s`); }
for (const s of [1, 2, 3] as const) { b = open(s); let t = 0; while (bedOn() && t < 60) { bedMove(100 + (t * 37) % 400, 60 + (t * 53) % 250); bedDown(); tick(); bedUp(); for (let i = 0; i < 30; i++) tick(); t += 0.5; } ok(t < 20, `only clicks, scene ${s}: ${t} s`); }
for (const s of [1, 2, 3] as const) { open(s); let t = 0; while (bedOn() && t < 60) { bedKey(); for (let i = 0; i < 30; i++) tick(); t += 0.5; } ok(t < 20, `only Space, scene ${s}: ${t} s`); }
for (const s of [1, 2, 3, 'morning'] as const) { ended = 0; open(s, { done: () => { ended++; } }); run(1); bedEnd(); run(T.BED_OUT_SEC + 0.1); ok(!bedOn() && ended === 1, `Esc ends it: ${s}`); }
b = open(1); run(3); bedMove(200, 190); bedDown(); run(13); ok(b.blown || b.mode !== 'hair', 'held without moving: she blows it away herself'); bedEnd(); run(1);
// her lines, night after night
const mem: BedMem = {}; const early: string[] = [], late: string[] = []; for (let i = 0; i < 40; i++) { open(1, { mem, late: i % 2 === 1 }); run(1); early.push(bedNow()!.line); bedEnd(); run(1); open(2, { mem, clock: 25 * 60 }); run(1); late.push(bedNow()!.line); bedEnd(); run(1); }
ok(early.every((l, i) => !i || l !== early[i - 1]) && late.every((l, i) => !i || l !== late[i - 1]), 'no line two nights running'); ok(early.every((l, i) => i % 2 === 0 || l !== "You're early.") && early.includes("You're early."), '"You\'re early." only before her bedtime'); ok(new Set(late).size === 3, 'every late line comes');
open(1, { mem }); run(2); ok(bedHint() === 'hair', 'never brushed: the label soon again'); mem.seen = { hair: true }; open(1, { mem }); run(2); ok(!bedHint(), 'later only after a while'); run(2.2); ok(bedHint() === 'hair', '...4 s of nothing'); bedEnd(); run(1);
ok(JSON.stringify(BED_IDS.map(q => q[0]).sort()) === JSON.stringify([...BED_PICS].sort()) && BED_PICS.every(i => AI_PLACEHOLDERS.includes(i)), 'every picture is in AI_PLACEHOLDERS');
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
