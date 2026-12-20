// Her life texts (J5, 0.235.0; docs/design/evenings.md §4, the lines doc §7): 1 or 2 a night, Tuesday to Sunday, only while she
// does what the line is about, never asleep or during a visit, LIFE_TEXT_GAP_MIN game minutes from any text of hers, into her
// chat and over the phone (its buzz is Noise), no answer, no timer, no cost; their own dice. Run: npx tsx test/lifetexts.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { updateLifeTexts, fits } from '../src/systems/lifetexts';
import { textIn, updateTexts } from '../src/systems/texts';
import { LIFE_TEXTS, WEEKDAY_PHOTOS } from '../src/data/jessie';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const night = (day: number, act = 'tv') => {
  S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false;
  const n = N(); n.apt.activity = act as typeof n.apt.activity; n.apt.asleep = false; n.visit.stage = 'idle';
  return n;
};
// run the night's seconds forward (the texts' clock is n.threat; the game clock moves 1 minute per 2.13 s in the dungeon)
const run = (sec: number, each?: () => void) => { const n = N(); for (let i = 0; i < sec * 10; i++) { n.threat += 0.1; n.clock += 0.1 * 60 / T.SEC_PER_GAME_HOUR; each?.(); updateTexts(0.1); updateLifeTexts(); } };
const thread = () => (S.g.herThread ?? []).filter(l => l.s === 'l').map(l => l.text);

let n = night(0); run(900); ok(!n.life && thread().length === 0, 'Monday: none');

// 1 or 2 a night, both counts happen, in her chat
const counts: number[] = [];
for (let d = 1; d <= 6; d++) for (let w = 0; w < 6; w++) { n = night(d + 7 * w); run(900); counts.push(thread().length); }
ok(counts.every(c => c === 1 || c === 2), `1 or 2 a night over 36 nights (${counts.join('')})`);
ok(counts.includes(1) && counts.includes(2), 'both one and two happen');
n = night(2); run(900); ok(thread().every(t => LIFE_TEXTS.some(x => x.line === t) || WEEKDAY_PHOTOS.some(x => x.line === t)), 'they are her lines (or a weekday selfie\'s, 0.368.0), in her chat history');
ok(!n.interrupts.some(i => i.kind === 'text') && n.mood === T.MOOD_START && S.g.goodwill === 0, 'no answer asked, no timer, no cost (Mood, Goodwill untouched)');

// only while she does what the line is about
const lines = (act: string) => { const n = night(4, act); run(900); return thread(); };
const by = (a: string) => LIFE_TEXTS.filter(x => x.act === a || x.act === 'any').map(x => x.line);
ok(lines('yoga').every(t => by('yoga').includes(t)), 'at yoga: the headstand or an any-line');
ok(lines('bath').every(t => by('bath').includes(t)), 'in the bath: the bath bomb or an any-line');
ok(lines('shower').length === 0, 'in the shower: nothing (no line is about it)');
n = night(4, 'phone'); ok(!fits(LIFE_TEXTS.find(x => x.act === 'bed')!), 'on her phone before 23:30: not the bed line');
n.clock = T.BED_CLOTHES_FROM; ok(fits(LIFE_TEXTS.find(x => x.act === 'bed')!), '...after: "Bed\'s cold"');
n = night(1); ok(!fits(LIFE_TEXTS.find(x => x.dog)!), 'Tuesday: no dog yet, no dog line');
n = night(3); ok(fits(LIFE_TEXTS.find(x => x.dog)!), 'Thursday on: the dog line');

// never asleep, never in a visit; held, then sent when free
n = night(2); n.apt.asleep = true; run(900); ok(thread().length === 0, 'asleep: none');
n = night(2); n.visit.stage = 'in'; run(400); ok(thread().length === 0, 'during a visit: none');
n.visit.stage = 'idle'; run(5); ok(thread().length === 1, '...the visit ends: the held one comes');

// spacing from her other texts
const gaps: number[] = [];
const lifeAt: number[] = []; n = night(2); let last = -1e9; const lt0 = new Set(LIFE_TEXTS.map(x => x.line));
run(900, () => { if (n.threat > 30 && Math.round(n.threat * 10) % 400 === 0) { textIn('Jessie', 'babe', 'hello??'); last = n.clock; } const t = thread(); if (t.length && lt0.has(t[t.length - 1]) && !lifeAt.includes(t.length)) { lifeAt.push(t.length); gaps.push(n.clock - last); } });
ok(gaps.length > 0 && gaps.every(g => g >= T.LIFE_TEXT_GAP_MIN), `never within ${T.LIFE_TEXT_GAP_MIN} game minutes of another text of hers (closest ${Math.min(...gaps).toFixed(1)})`);

// own dice: the same night twice, the same texts; the game's stream untouched
n = night(5); run(900); const a = thread().join('|'); n = night(5); run(900); ok(thread().join('|') === a, 'the same night sends the same texts (seeded by the night)');
n = night(5); const st = Math.random; let calls = 0; Math.random = () => { calls++; return st(); }; run(900); Math.random = st;
ok(calls === 0, "their own dice: the game's stream is never drawn");

// the buzz: face up it is Noise, as every text
n = night(2); n.noise = 0; n.phoneDown = 0; run(900); ok(n.noise > 0, `face up: the buzz is Noise (+${T.PHONE_BUZZ_NOISE} a burst, through the hearing model)`);
ok(LIFE_TEXTS.every(x => !/—|–/.test(x.line)), 'no em dashes');

console.log(fails ? `\n${fails} FAILED` : '\nall life text checks passed');
process.exit(fails ? 1 : 0);
