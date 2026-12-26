// The foot massage (claude/loot-night-massage.md, #621) as rules. The first part plays the same hands the approved prototype was played with (test/data/massage_trace.json, 60 steps a second) and wants
// the same pose, face, line and reaction on the same step. Then: where the sore spots may be, the stretch once, no way for a mistake to end it, leaving, and what holds in the flat meanwhile.
// Run: npx tsx test/massage.ts
const store: Record<string, string> = {}; (globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } }; (globalThis as any).performance ??= { now: () => Date.now() };
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { skipLaunch, updateLaunch } from '../src/systems/launch';
import { chatDown } from '../src/systems/week';
import { step } from '../src/core/loop';
import { rubStart, rubNow, rubOn, rubMove, rubDown, rubUp, rubKey, rubLeave, rubWhere, rubDid, setRubFoot, updateRub } from '../src/systems/massage';
import { RUB, RUB_LINES, RUB_WINE, rubPics, type RubScene } from '../src/data/massage';
import { isAway } from '../src/systems/autopilot';
import { realLifeFree } from '../src/systems/reallife';
import { AI_PLACEHOLDERS, PLACEHOLDER_ART, RUB_IDS } from '../src/config/placeholders';
let fails = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
/** The blue of a truecolour PNG's first `rows` rows (tools/art/massage_pass.py: where a foot is). */
function blue(path: string, rows: number): Uint8Array {
  const b = readFileSync(path); let p = 8, w = 0; const id: Buffer[] = []; while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); if (d[8] !== 8 || d[9] !== 2) throw new Error('not RGB'); } if (t === 'IDAT') id.push(d); p += 12 + n; }
  const raw = inflateSync(Buffer.concat(id)), st = w * 3, out = new Uint8Array(w * rows); let was = new Uint8Array(st);
  for (let y = 0; y < rows; y++) { const f = raw[y * (st + 1)], r = Uint8Array.from(raw.subarray(y * (st + 1) + 1, (y + 1) * (st + 1))); for (let i = 0; i < st; i++) { const a = i > 2 ? r[i - 3] : 0, u = was[i], c = i > 2 ? was[i - 3] : 0, q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c); r[i] += f === 1 ? a : f === 2 ? u : f === 3 ? (a + u) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? u : c) : 0; } for (let x = 0; x < w; x++) out[y * w + x] = r[x * 3 + 2]; was = r; }
  return out;
}
const SCENES = Object.keys(RUB) as RubScene[], FEET = Object.fromEntries(SCENES.map(s => [s, blue(`src/assets/scenes/placeholder/rub_${s}_give.png`, 330)])) as Record<RubScene, Uint8Array>;
setRubFoot((s, x, y) => FEET[s][(y | 0) * 668 + (x | 0)] > 120);
const night = (day = 1) => { S.g = initialState(); S.g.day = day; startNight(); updateLaunch(1 / 60); skipLaunch(); if (S.g.voice) chatDown(); S.g.howto = false; };
const TR = JSON.parse(readFileSync('test/data/massage_trace.json', 'utf8').replace(/curl[ULB]/g, m => m.toLowerCase())) as Record<RubScene, { spots: any[]; runs: Record<string, { hand: [string, number, number, number, number, number, number][]; steps: number; shown: [number, string][] }> }>;

let recorded = false;
for (const sc of SCENES) for (const [name, run] of Object.entries(TR[sc].runs)) {
  night(); rubStart(sc, true); const r = rubNow()!; r.spots = TR[sc].spots.map(q => ({ ...q, x: q.x / 2, y: q.y / 2, toe: !!q.toe, ...(q.cx ? { cx: q.cx / 2, cy: q.cy / 2 } : {}), p: 0, done: false })); r.mode = 'play'; r.t = 0; r.lt = 0;
  const got: [number, string][] = []; let i = 0, a = 0, last = '', was = false;
  for (const [, n, x, y, rad, w, d] of run.hand) for (let j = 0; j < n && i < run.steps; j++) {
    a += w; rubMove((x + rad * Math.cos(a)) / 2, (y + rad * Math.sin(a)) / 2); if (r.mode === 'play') { if (d && !was) rubDown(); if (!d || r.mode !== 'play') rubUp(); else r.down = true; } was = !!d; updateRub(1 / 60);
    const now = [r.mode, r.feet, r.face, r.lt > 0 ? r.lk : '', r.react || '', r.n].join(' '); if (now !== last) { got.push([i, now]); last = now; } i++;
  }
  if (process.env.RECORD === name) { run.shown = got; recorded = true; }   // RECORD=ow: this hand anew (#646), after a rule that is meant to change it
  const k = run.shown.findIndex((q, e) => !got[e] || q[1] !== got[e][1] || Math.abs(q[0] - got[e][0]) > 10), same = k < 0 && got.length === run.shown.length;
  ok(same, `${sc}, ${name}: the prototype's ${run.shown.length} changes, each within 10 steps (0.17 s)${same ? '' : `; differs at ${k}: ${JSON.stringify(run.shown.slice(Math.max(0, k - 1), k + 2))} against ${JSON.stringify(got.slice(Math.max(0, k - 1), k + 2))}`}`);
}
if (recorded) writeFileSync('test/data/massage_trace.json', JSON.stringify(TR));
// holding still (#646): in one place, however it wiggles, it hurts in under a second and frees nothing; getting somewhere, however slow, never hurts and frees it as it did
const circ = (rad: number, v: number) => (t: number) => [rad * Math.cos(v / rad * t), rad * Math.sin(v / rad * t), 1];
const HANDS: [string, (t: number) => number[], number | null][] = [   // the third: the seconds it took before the rule, null = never
  ['dead still', () => [0, 0, 1], null], ['a 1 px jitter, 4 a second', t => [Math.floor(t * 4) % 2, 0, 1], null], ['a drift in a 2 px circle, 8 px/s', circ(2, 8), null], ['a drift in a 2 px circle, 20 px/s', circ(2, 20), null], ['taps without moving', t => [0, 0, +((t * 5) % 1 < 0.6)], null],
  ['circles of 3 px at 30 px/s', circ(3, 30), 3.13], ['circles of 8 px at 16 px/s', circ(8, 16), 3.17], ['rubbing 1 s, resting 0.7 s', t => { const c = t % 1.7, a = (Math.floor(t / 1.7) + Math.min(1, c)) * 8; return [6 * Math.cos(a), 6 * Math.sin(a), 1]; }, 4.15],
];
for (const sc of SCENES) for (const [name, f, was] of HANDS) {
  night(); rubStart(sc, true); const r = rubNow()!; r.mode = 'play'; r.t = 0; const q = r.spots.find(s => !s.toe)!; let ow = -1, free = -1;
  for (let i = 0; i < 12 * 60 && free < 0; i++) { const [x, y, d] = f(i / 60); rubMove(q.x + x, q.y + y); if (d && !r.down) rubDown(); if (!d) rubUp(); updateRub(1 / 60); if (r.react === 'ow' && ow < 0) ow = i / 60; if (q.done) free = i / 60; }
  ok(was == null ? free < 0 && (name.startsWith('taps') ? ow < 0 : ow > 0.7 && ow < 0.9) : ow < 0 && Math.abs(free - was) < 0.2, `${sc}, ${name}: ${ow < 0 ? 'no Ow' : `"Ow!" at ${ow.toFixed(2)} s`}, ${free < 0 ? 'never freed' : `freed in ${free.toFixed(2)} s`}`);
}
for (const sc of SCENES) {
  const d = RUB[sc]!; night(); let bad = 0; const seen = new Set<string>();
  for (let i = 0; i < 1500; i++) { N().rub = null; rubStart(sc, true); const q = rubNow()!.spots; if (q.length !== 3 || q.filter(s => s.toe).length !== 1 || d.two && new Set(q.map(s => s.f)).size < 2 || q.some((s, k) => q.some((o, j) => k < j && Math.hypot(s.x - o.x, s.y - o.y) < d.gap)) || q.some(s => !['sole', 'toes'].includes(rubWhere(rubNow()!, s.x, s.y)))) bad++; seen.add(q.map(s => s.x + ',' + s.y).sort().join(' ')); }
  ok(bad === 0 && seen.size > 8, `${sc}: 1500 times three spots, one on her toes, apart${d.two ? ', never all on one foot' : ''}, all on her skin (${seen.size} sets)`);
  ok([...d.spots, ...d.toes].every(s => (d.low(s.x, s.y) ? 1 : 0) === s.f), `${sc}: every spot is on the foot it says`);
}
// a whole one, played through its own presses
const play = (sc: RubScene, dev = true) => { night(); rubStart(sc, dev); return rubNow()!; }, run = (sec: number, f?: () => void) => { for (let i = 0; i < sec * 60; i++) { f?.(); updateRub(1 / 60); } };
let peaks = 0, sounds: string[] = []; const rubSpots = (sec: number) => { let a = 0, was = rubNow()?.mode; run(sec, () => { const r = rubNow(); if (!r) return; if (r.mode === 'peak' && was !== 'peak') peaks++; was = r.mode; sounds.push(...rubDid()); const q = r.spots.find(s => !s.done); a += 0.2; if (r.mode === 'play' && q && !r.react) { rubMove(q.x + 6 * Math.cos(a), q.y + 6 * Math.sin(a)); if (!r.down) rubDown(); } else rubUp(); }); };
let r = play('bed'); ok(r.mode === 'ask' && r.line === RUB.bed!.ask, 'she asks'); rubDown(); ok(r.mode === 'ask', 'a press at once does nothing'); run(0.5); rubKey(); ok(r.mode === 'zoom', 'then a click, Space or Enter goes to her'); run(1.8); ok(r.mode === 'play', 'the close picture');
rubSpots(16); ok(peaks === 1 && r.n === 3, `three freed, the long stretch once (${peaks})`); rubSpots(14); ok(!rubOn(), 'and it ends by itself, back at the desk'); ok(['mm', 'ahh', 'peak', 'sleep', 'buzz'].every(k => sounds.includes(k)), 'her murmur, the sighs, the stretch, her sleep, the phone: ' + [...new Set(sounds)].join(', '));
// nothing he does ends it
r = play('bed'); r.mode = 'play'; run(70, () => { rubMove(200 + 60 * Math.random(), 80 + 120 * Math.random()); if (!r.down) rubDown(); r.spots.forEach(s => { s.p = 0; }); }); ok(rubOn() && r.mode === 'play' && r.n === 0, 'a minute of scrubbing: tickled, hurt, a cushion, and she still wants it');
// leaving
r = play('bed'); run(1); rubLeave(); run(0.6); ok(!rubOn(), 'Esc: back at once'); r = play('bed'); run(T.RUB_IDLE_SEC + 0.2); ok(r.mode === 'let' && r.line === RUB_LINES.bored, 'left alone 12 s: "Fine. Go play."'); run(3); ok(!rubOn(), '...and he is back');
r = play('bed'); r.mode = 'play'; run(8, () => { rubMove(300, 300); if (!r.down) rubDown(); }); rubUp(); run(T.RUB_IDLE_SEC - 1); ok(r.mode === 'play', 'the 12 s start again with every touch');
r = play('bed', false); r.mode = 'play'; N().fallen = { t: 0 } as any; run(0.1); ok(r.line === RUB_LINES.fell, 'the party falls: "Go. They need you."'); run(3); ok(!rubOn(), '...and he is back');
// the wine (#622): one answer, and no way round it
r = play('bath'); ok(r.mode === 'wine' && r.line === RUB_WINE.ask, 'the bath starts with her wine'); run(1); rubMove(100, 100); rubDown(); ok(r.mode === 'wine', 'a press beside the answer does nothing'); run(T.RUB_IDLE_SEC + 3); ok(r.mode === 'wine', 'she waits, however long');
rubMove(480, 294); rubDown(); ok(r.mode === 'given' && r.line === RUB_WINE.thanks, '"Here you go.": she has the glass'); rubLeave(); run(0.5); ok(rubOn(), 'Esc does nothing while she thanks him'); run(3); ok(r.mode === 'ask' && r.line === RUB.bath!.ask, 'then her foot'); rubLeave(); run(0.6); ok(!rubOn(), 'and from there Esc leaves');
r = play('bath'); run(1); rubLeave(); ok(r.mode === 'given', 'Esc at the wine gives it to her: there is no other answer'); r = play('bath'); run(1); rubKey(); ok(r.mode === 'given', 'Space or Enter too');
peaks = 0; sounds = []; r = play('bath'); run(1); rubKey(); run(4); rubKey(); run(2); rubSpots(18); ok(peaks === 1 && r.n === 3, 'the bath: three freed, the stretch once'); rubSpots(14); ok(!rubOn() && sounds.includes('splash') && !sounds.includes('sleep'), 'foam in his face, she is wide awake, and back');
// the flat holds, the raid doesn't
night(); const n = N(); n.location = 'dungeon'; rubStart('bed', true); ok(isAway(), 'the raid runs on by itself, as when he is away'); ok(!realLifeFree(), 'nothing else is asked of him'); const v = n.visit.stage, mood = n.mood, th = n.threat; for (let i = 0; i < 60 * 8; i++) step(1 / 60); ok(n.visit.stage === v && n.threat > th && n.mood === mood, 'no visit, no Mood lost, the night goes on');
// a release
ok(SCENES.every(s => JSON.stringify([...rubPics(s)].sort()) === JSON.stringify([...(RUB_IDS as Record<string, string[]>)[s]].sort())), 'the placeholder list is the scenes\' own'); ok(Object.values(RUB_IDS).flat().every(i => AI_PLACEHOLDERS.includes(i) && PLACEHOLDER_ART.find(p => p.id === i)?.fallback), 'every picture is listed as AI, with a fallback: a release refuses it and plays without');
const words = [...Object.values(RUB_LINES).flat(), ...SCENES.flatMap(s => { const d = RUB[s]!; return [d.ask, d.hint, d.knee, d.last, ...d.calf]; })]; ok(words.every(w => !/[\u2014\u2013]/.test(w)), 'no dash in any line');
console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
