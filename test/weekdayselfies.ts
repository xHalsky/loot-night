// Her weekday selfies (0.368.0; claude/loot-night-weekday-selfies.md §1, §5): a seeded week of nights, Monday to Sunday twice, with her
// activity, the TV's stage, visits, boss wind-ups, boss fights and rare holds coming and going. Checks: none on Monday, at most one a
// night, never at a busy moment, each photo once a save, the photo fits what she is doing (the couch set by the TV's stage), it comes
// with its own line and never unsends (not after 60 s, not at the night's end), opening it gives Goodwill once, ignoring it nothing,
// and its dice are its own (the game's stream untouched, the life texts' lines the same with or without photos).
// Run: npx tsx test/weekdayselfies.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { updateLifeTexts, photoCalm } from '../src/systems/lifetexts';
import { updateTexts } from '../src/systems/texts';
import { updateSelfies, openPhoto, closePhoto } from '../src/systems/selfies';
import { herStage } from '../src/systems/apartment';
import { WEEKDAY_PHOTOS } from '../src/data/jessie';
import { SELFIE_ART } from '../src/data/sceneArt';
import { AI_PLACEHOLDERS, PLACEHOLDER_ART } from '../src/config/placeholders';
import { existsSync } from 'node:fs';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
let rs = 12345;   // the test's own dice for the busy moments (never the game's)
const rnd = () => { rs = (Math.imul(rs, 1103515245) + 12345) >>> 0; return rs / 4294967296; };
const ACTS = ['tv', 'yoga', 'tea', 'phone', 'bath', 'mask'] as const;

let rngCalls = 0;
interface Sent { day: number; key: string; act: string; stage: number; busy: string[]; line: string }
const sent: Sent[] = [];
const busyNow = () => {
  const n = N(), out: string[] = [];
  if (n.visit.stage !== 'idle') out.push('visit');
  if (n.enemies.some(e => (e.wind ?? 0) > 0)) out.push('windup');
  if (n.floorLoot.some(l => l.hold)) out.push('hold');
  if (n.location === 'dungeon' && n.phase === 'battle' && n.floor % T.CHECKPOINT_EVERY === 0) out.push('boss');
  return out;
};
/** One night: busy moments come and go; what she does changes every minute or so. Returns the photos sent. */
function playNight(day: number, keepSave = true) {
  const g = keepSave && S.g ? S.g : initialState();
  S.g = g; g.day = day; startNight(); g.howto = false;
  const n = N(); n.apt.asleep = false; n.visit.stage = 'idle';
  const fake = { uid: 999, wind: 0 } as unknown as (typeof n.enemies)[number];
  let act = 0, seen = (g.herThread ?? []).length;
  for (let i = 0; i < 9000; i++) {   // 900 s at 0.1 s
    n.threat += 0.1; n.clock += 0.1 * 60 / T.SEC_PER_GAME_HOUR;
    if (i % 600 === 0) { n.apt.activity = ACTS[Math.floor(rnd() * ACTS.length)] as typeof n.apt.activity; n.apt.t = 0; n.apt.dur = 60; }
    n.apt.t += 0.1;
    if (i % 50 === 0) {   // every 5 s: a visit, a wind-up, a hold or a boss fight, each now and then
      n.visit.stage = rnd() < 0.12 ? 'in' : 'idle';
      fake.wind = rnd() < 0.12 ? 2 : 0; n.enemies = fake.wind ? [fake] : [];
      n.floorLoot = rnd() < 0.12 ? [{ entry: { kind: 'item', id: 'x' } as never, x: 10, t: 0, hold: { left: 3, max: 3, tick: 0 } }] : [];
      const boss = rnd() < 0.1; n.location = boss ? 'dungeon' : n.location; n.phase = boss ? 'battle' : 'walk'; n.floor = boss ? T.CHECKPOINT_EVERY : 1;
      if (!n.visit.stage || n.visit.stage === 'idle') n.lastDemand = Math.min(n.lastDemand, n.threat - T.REAL_LIFE_GAP_SEC);   // nothing else asking: the gap is open
    }
    const before = busyNow(), stage = Math.min(3, herStage()), a = n.apt.activity;
    const st = Math.random; Math.random = () => { rngCalls++; return st(); };   // the life texts' and photos' updates only (the night's set-up draws its own)
    updateTexts(0.1); updateLifeTexts(); updateSelfies(0.1);
    Math.random = st;
    const th = g.herThread ?? [];
    for (; seen < th.length; seen++) if (th[seen].s === 'photo') sent.push({ day, key: th[seen].text, act: a, stage, busy: before, line: th[seen - 1]?.text ?? '' });
  }
  return n;
}

// a seeded save: two weeks
S.g = initialState();
for (let d = 0; d < 14; d++) playNight(d);
const byDay = (d: number) => sent.filter(s => s.day === d);
ok(byDay(0).length === 0 && byDay(7).length === 0, 'Monday: no photo (both weeks)');
ok([...Array(14).keys()].every(d => byDay(d).length <= 1), `at most one a night (${[...Array(14).keys()].map(d => byDay(d).length).join('')})`);
ok(sent.length >= 3, `photos come (${sent.length} over the two weeks: ${sent.map(s => s.key).join(', ')})`);
ok(sent.every(s => !s.busy.length), `never at a busy moment (visit, wind-up, rare hold, boss fight): ${sent.filter(s => s.busy.length).map(s => s.key + ':' + s.busy).join(' ') || 'none'}`);
ok(new Set(sent.map(s => s.key)).size === sent.length, 'each photo once a save');
const P = (k: string) => WEEKDAY_PHOTOS.find(p => p.key === k)!;
ok(sent.every(s => P(s.key).act === s.act), 'each fits what she is doing');
ok(sent.filter(s => s.key.startsWith('couch')).every(s => P(s.key).tv === s.stage), `the couch set matches the TV's stage (${sent.filter(s => s.key.startsWith('couch')).map(s => s.key + '@' + s.stage).join(' ') || 'none sent'})`);
ok(sent.every(s => s.line === P(s.key).line), 'each comes with its own line');
ok(sent.every(s => P(s.key).pic), 'only photos with a picture are sent (couch_credits and pasta held back)');
const th = S.g.herThread ?? [];
ok(th.filter(l => l.s === 'photo').length === sent.length && th.every(l => l.text !== 'Jessie unsent a photo.'), 'none unsent: not after 60 s, not at the night\'s end');

// opening: Goodwill once; ignoring: nothing
{
  const g0 = S.g.goodwill, idx = th.findIndex(l => l.s === 'photo');
  if (idx >= 0) {
    playNight(15); openPhoto(idx); closePhoto(); const g1 = S.g.goodwill; openPhoto(idx); closePhoto();
    ok(g1 === g0 + T.SELFIE_GOODWILL && S.g.goodwill === g1, `opened: Goodwill +${T.SELFIE_GOODWILL} the first time, nothing after`);
  } else ok(false, 'a photo to open');
}
{
  S.g = initialState(); const before = JSON.stringify([S.g.goodwill, S.g.mood]); for (let d = 1; d < 7; d++) playNight(d);
  ok(JSON.stringify([S.g.goodwill, S.g.mood]) === before, 'ignored: nothing asked, nothing lost (Goodwill, Mood)');
  ok(S.g.goodwill === 0, `ignored: no Goodwill moves (${S.g.goodwill})`);
}

// their own dice
{
  S.g = initialState(); rngCalls = 0;
  for (let d = 1; d < 7; d++) playNight(d);
  ok(rngCalls === 0, `their own dice: the game's stream is never drawn by the texts and photos (${rngCalls})`);
}
// a calm moment, by hand
{
  S.g = initialState(); S.g.day = 2; startNight(); const n = N(); n.lastDemand = -1e9;
  ok(photoCalm(), 'calm: nothing asking for him');
  n.visit.stage = 'in'; ok(!photoCalm(), 'a visit: not calm'); n.visit.stage = 'idle';
  n.enemies = [{ wind: 2 } as never]; ok(!photoCalm(), 'a boss wind-up: not calm'); n.enemies = [];
  n.floorLoot = [{ entry: {} as never, x: 1, t: 0, hold: { left: 1, max: 1, tick: 0 } }]; ok(!photoCalm(), 'a rare hold: not calm'); n.floorLoot = [];
  n.lastDemand = n.threat - 1; ok(!photoCalm(), `within REAL_LIFE_GAP_SEC (${T.REAL_LIFE_GAP_SEC} s) of the last thing that asked: not calm`);
}

// the pictures: every photo with a picture has its art, its crop inside the 180 x 240, and is an AI placeholder with the fallback
for (const p of WEEKDAY_PHOTOS.filter(x => x.pic)) {
  const a = SELFIE_ART[p.key], pa = a && PLACEHOLDER_ART.find(x => x.id === a.id);
  ok(!!a && a.crop[0] >= 0 && a.crop[1] >= 0 && a.crop[0] + 74 <= 180 && a.crop[1] + 54 <= 240, `${p.key}: its picture and a 74 x 54 crop inside it`);
  ok(!!pa && AI_PLACEHOLDERS.includes(a.id) && !!pa.fallback && existsSync(pa.placeholder), `${p.key}: listed as an AI placeholder with the code-drawn fallback, its file in`);
}
ok(WEEKDAY_PHOTOS.every(p => !/—|–/.test(p.line)), 'no em dashes');

console.log(fails ? `\n${fails} FAILED` : '\nall weekday selfie checks passed');
process.exit(fails ? 1 : 0);
