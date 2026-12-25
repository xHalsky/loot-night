// The clasp (claude/loot-night-clasp.md, #631) as rules: undone cleanly, with five slips, by her with nobody at the mouse: all three reach "Can I have that back?" and pay the same; letting go early never opens a hook and always snaps
// back; the first hook catches again once, always; the shorter way after three slips; her lines on the right pictures; Esc, the party down, a boss; Friday, once a save, after 21:00 on a quiet evening; its pictures' list. npx tsx test/clasp.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { step } from '../src/core/loop';
import { startNight } from '../src/systems/night';
import { enterDungeon } from '../src/systems/dungeon';
import { maxHp } from '../src/systems/stats';
import { floorFights } from '../src/systems/curios';
import { CLASP_IDS } from '../src/config/placeholders';
import { CLASP_LINES, CLASP_PICS } from '../src/data/clasp';
import { DESK_TEASES } from '../src/data/teases';
import { teaseBreak, teaseNow, teasePress, teaseStart, teaseTonight } from '../src/systems/desktease';
import { claspNow, claspMove, claspDown, claspUp, claspDid, type ClaspSound } from '../src/systems/clasp';
let bad = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const DT = 1 / 60; let heard: ClaspSound[] = [], lines: string[] = [], modes: string[] = [], sec = 0, wrong = 0, up0 = 0;
type K = keyof typeof CLASP_LINES; const has = (k: K, l: string) => (CLASP_LINES[k] as readonly string[]).includes(l);
const FIT: Record<string, K[]> = { sit: ['ask'], in: [], play: ['snap', 'closed', 'one', 'idle'], pop: ['self'], out: ['self', 'open'], throw: [], lace: [], slow: ['slow', 'back'] };
function tick() { for (const h of S.g.heroes) if (!h.downed) h.hp = maxHp(h); for (const e of N().enemies) { e.maxHp = 1e7; e.hp = 0.7e7; } step(DT); sec += DT; const c = claspNow(); if (!c) return; heard.push(...claspDid()); if (modes.at(-1) !== c.mode) modes.push(c.mode); if (c.lt > 0 && c.line) { if (lines.at(-1) !== c.line) lines.push(c.line); if (!FIT[c.mode].some(k => has(k, c.line))) { wrong++; console.log('     ', c.mode, c.line); } } }
const run = (s: number) => { for (let t = 0; t < s && claspNow(); t += DT) tick(); }, till = (f: () => boolean, s = 60) => { for (let t = 0; t < s && !f(); t += DT) tick(); return f(); };
function fight(day = 4, clock = 21.2 * 60, spent: object = {}) { S.g = initialState(); S.g.day = day; Object.assign(S.g, spent); startNight(); S.g.howto = false; S.g.voice = null; enterDungeon(1); const n = N(); for (let t = 0; t < 40 && !(n.phase === 'battle' && n.enemies.some(e => e.hp > 0)); t += DT) tick(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.lastDemand = -99; n.tease.left = 0; n.clock = clock; n.mood = 40; n.moodDrift = -999; return n; }
function begin() { heard = []; lines = []; modes = []; sec = 0; wrong = 0; N().deskTease = null; N().mood = 40; N().moodDrift = -999; teaseStart('clasp', true); }
/** One try with the mouse: hold it, push by `dx`, then lift by `dy`, let go. */
function tryIt(dx = 25, dy = 28) { claspMove(290, 165); claspDown(); for (let i = 1; i <= 8; i++) { claspMove(290 + dx * i / 8, 165); tick(); } for (let i = 1; i <= 8 && claspNow()?.grab; i++) { claspMove(290 + dx, 165 - dy * i / 8); tick(); } claspUp(); }
const rest = () => { till(() => claspNow()?.mode !== 'play' || claspNow()!.fake <= 0 && claspNow()!.face === 'smile', 5); };
const pullOff = () => { till(() => claspNow()?.mode === 'lace' && claspNow()!.t > 0.8, 12); claspMove(250, 120); claspDown(); for (let i = 1; i <= 20 && claspNow()?.mode === 'lace'; i++) { claspMove(250 + i * 8, 120 + i * 3); tick(); } claspUp(); };
const ends: string[] = [], finish = (what: string) => { till(() => !claspNow(), 60); const m = N().mood; ends.push(`${lines.at(-1)} ${Math.round(40 - m)}`); ok(lines.at(-1) === CLASP_LINES.back[0] && Math.abs(40 - m - T.TEASE_DESK_MOOD) < 1.5, `${what}: "${lines.at(-1)}", Mood ${(m - 40).toFixed(0)}, ${sec.toFixed(0)} s`); ok(wrong === 0, 'every line on its own picture'); };
fight();
// cleanly
begin(); till(() => claspNow()!.mode === 'play'); ok(lines.join('|') === CLASP_LINES.ask.join('|'), lines.join(' ')); run(1); tryIt(); ok(claspNow()!.hooks === 1 && claspNow()!.fake > 0, 'the first hook is out'); run(1); ok(claspNow()!.hooks === 2 && lines.at(-1) === CLASP_LINES.closed[0], `...and in again: "${lines.at(-1)}"`); rest(); tryIt(); run(1); ok(claspNow()!.hooks === 1 && lines.at(-1) === CLASP_LINES.one[0], `the second time it stays out: "${lines.at(-1)}"`); tryIt(); ok(claspNow()!.mode === 'pop', 'the second hook'); pullOff(); ok(claspNow()!.mode === 'slow', 'pulled off his face'); finish('undone cleanly'); ok(!heard.includes('ow'), 'no ow');
ok(modes.join() === 'sit,in,play,pop,out,throw,lace,slow', modes.join(' '));
// five slips
begin(); till(() => claspNow()!.mode === 'play'); run(1); for (let i = 0; i < 5; i++) { const h = claspNow()!.hooks, w = heard.filter(k => k === 'ow').length; tryIt(i % 2 ? 11 : 25, i % 2 ? 0 : 9); run(0.1); const c = claspNow()!; up0 += c.hooks === h && c.face === 'ow' && has('snap', c.line) && heard.filter(k => k === 'ow').length === w + 1 ? 1 : 0; run(1.3); } ok(up0 === 5, 'let go too early, five times: never a hook out, always the snap and her "ow"');
{ const c = claspNow()!; ok(c.fails === 5, 'five'); tryIt(14, 16); ok(c.hooks === 1, 'after three the shorter way is enough'); } rest(); run(0.6); rest(); tryIt(14, 16); run(0.5); tryIt(14, 16); till(() => claspNow()!.mode === 'slow', 20); finish('with five slips');
begin(); till(() => claspNow()!.mode === 'play'); run(1); tryIt(14, 16); ok(claspNow()!.hooks === 2, 'before it, it is not');
// nobody at the mouse, and other hands
begin(); till(() => claspNow()!.mode === 'slow', 90); ok(lines.includes('Need a tutorial?') && lines.includes('Watch and learn.'), 'left alone: "Need a tutorial?" "Watch and learn."'); finish('by her');
const other = (what: string, f: (t: number) => void) => { begin(); for (let t = 0; t < 90 && claspNow(); t += DT) { f(t); tick(); } claspUp(); ok(!claspNow() && lines.at(-1) === CLASP_LINES.back[0], `${what}: out in ${sec.toFixed(0)} s`); }, every = (t: number, s: number) => Math.floor(t / s) !== Math.floor((t - DT) / s);
other('only clicks on it', t => { claspMove(300, 165); if (every(t, 0.6)) { claspDown(); claspUp(); } }); other('holds it and never moves', t => { claspMove(300, 165); if (claspNow()?.mode === 'play' && !claspNow()!.grab && t > 7 || claspNow()?.mode === 'lace' && !claspNow()!.grab) claspDown(); }); other('only Enter', t => { if (every(t, 1)) teasePress(); });
ok(new Set(ends).size === 1, `all three end the same: ${ends[0]}`);
// what ends it early
begin(); till(() => claspNow()!.mode === 'play'); teaseBreak(); ok(!claspNow() && Math.abs(N().mood - 40) < 1.5, 'Esc: she lets him go, nothing lost');
const boss = (on: boolean) => { const n = N(); n.floor = on ? T.CHECKPOINT_EVERY : 1; n.battleIdx = on ? floorFights() - 1 : 0; };
for (const [what, f] of [['the party falls', () => { N().fallen = { kind: 'thrown', t: 0, floor: 1, items: 0, gold: 0, souls: 0, first: false, skip: null, town: false, fired: [], bag: [], gear: [{}, {}, {}, {}] } as never; }], ['a boss fight starts', () => boss(true)]] as const) { const n = fight(4, 20 * 60 + 20); till(() => !!claspNow(), 2); ok(teaseNow()?.id === 'clasp', 'Friday 20:20: she sits down'); till(() => claspNow()!.mode === 'play'); f(); tick(); ok(!claspNow() && Math.abs(n.mood - 40) < 1.5, `${what}: she lets him go`); boss(false); n.fallen = null; }
// when
ok(DESK_TEASES.clasp.day === 4 && S.g.teased?.includes('clasp') && teaseTonight() === null, 'once a save, spent when she comes'); S.g.day = 11; ok(teaseTonight() === null, 'not the next Friday either'); for (const d of [1, 2, 3]) { S.g.day = d; ok(teaseTonight() !== 'clasp', `not on day ${d}`); }
let n = fight(4, 20 * 60 + 30); n.bedQuiet = 'told'; till(() => !!claspNow(), 1); ok(!claspNow(), 'after a night in bed on time: not at 20:30'); n.clock = T.BED_QUIET_TO; till(() => !!claspNow(), 2); ok(!!claspNow(), '...at 21:00');
// the rest of Friday: come to bed still comes
n = fight(4, 20 * 60 + 20); till(() => !!claspNow(), 2); till(() => !claspNow(), 90); ok(lines.at(-1) === CLASP_LINES.back[0], 'Friday, left to her: the whole of it'); n.clock = Math.max(n.tease.bedAt, T.BEDTIME) - 1; Object.assign(n.apt, { asleep: true, activity: 'sleep', room: 'bedroom', t: 9e9, moving: 0, wake: 0 }); n.lastDemand = -99; for (let t = 0; t < 60 && !n.visit.bed; t += DT) tick(); ok(!!n.visit.bed && n.visit.kind === 'tease', 'come to bed, later that night');
ok(CLASP_PICS.join() === CLASP_IDS.map(q => q[0]).join(), 'its pictures are the listed placeholders');
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
