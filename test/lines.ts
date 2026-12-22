// Lines the speaker can't know, or that are false when they play (#551; claude/loot-night-line-fixes-1222.md): every trigger that changed is
// forced in the wrong state (nothing) and in the right one (the line); no boys' line names her activities or a room of the flat; a seeded week
// never posts Billy's "dutch went dark" before Dutch is off the game. Run: npx tsx test/lines.ts
import './lib/headless';
import { execFileSync } from 'node:child_process';
import { S, initialState } from '../src/core/state';
import { T } from '../src/config/tuning';
import { startNight } from '../src/systems/night';
import { startVisit, updateVisits } from '../src/systems/visits';
import { updateApartment } from '../src/systems/apartment';
import { boysSay, updateBoys, boysNoteDown, boysRunBanked } from '../src/systems/boys';
import * as P from '../src/systems/party';
import { awayTexts } from '../src/systems/away';
import { moveFloorLoot, updateDrops, itemEntry, mapEntry, genItem } from '../src/systems/loot';
import { morningLine } from '../src/systems/morningline';
import { tutWords } from '../src/systems/tutorial';
import '../src/systems/tutwatch';
import { partyReset } from '../src/ui/prefs';
import { BOYS_LINES } from '../src/data/boys';
import { FIRST_CHAT, NIGHT_CHAT, WEEK_ONE_CHAT, replayChat } from '../src/data/voice';
import { FRIENDS_TALKS } from '../src/data/content';
import { PARTY_ROWS, PARTY_THREADS, NEEDS, kindOf, widest } from '../src/data/party';
import { layout } from '../src/text/atlas';
import { dayName } from '../src/systems/week';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const bubbles: P.Utter[] = [];
P.setPartySink({ gapSec: 0, show: u => { bubbles.push(u); } });
const FAR_CLOCK = 1e6;
function night(day = 2, location: 'dungeon' | 'town' = 'dungeon', phase: 'walk' | 'battle' = 'walk', seed = 1) {
  partyReset(seed); P.partyForgetNight(); bubbles.length = 0;
  S.g = initialState(); S.g.day = day; startNight(); S.g.screen = 'night'; S.g.paused = false; S.g.howto = false; (S.g as { voice: unknown }).voice = null;
  const n = S.g.night!; n.location = location; n.phase = phase; n.monitor = 'rpg'; n.dog.next = 1e9; n.interrupts = []; n.phoneDown = 0; n.turn = undefined as never; S.g.boysThread = []; n.threat = FAR_CLOCK;
  P.partyUpdate(0); awayTexts.length = 0;
  return n;
}
const thread = () => (S.g.boysThread ?? []).map(l => l.text);
const frames = (sec: number, f: (dt: number) => void) => { for (let i = 0; i < Math.round(sec * 30); i++) f(1 / 30); };

// ---- 1b. the boys' texts
const darkLine = 'Billy: ' + BOYS_LINES.herVisit![0][0][1], dark = () => thread().includes(darkLine);
const sets = (location: 'dungeon' | 'town' = 'dungeon') => { const n = night(2, location); n.visit.stage = 'far'; boysSay('herVisit'); return n; };
{ const n = sets(); ok(!dark(), 'herVisit: nothing at her first step'); frames(3, updateBoys); ok(!dark(), '...nor while he goes on playing');
  n.switching = { to: 'excel', t: 0.1, max: 0.2 }; frames(0.2, updateBoys); ok(!dark(), '...nor mid alt-tab, the game still going');
  n.switching = null; n.monitor = 'excel'; updateBoys(1 / 30); ok(dark(), '...and as Excel comes up: "' + darkLine + '"'); frames(2, updateBoys); ok(thread().filter(x => x === darkLine).length === 1, '...once'); }
{ const n = sets(); updateBoys(1 / 30); n.visit.stage = 'idle'; frames(0.2, updateBoys); n.monitor = 'excel'; frames(3, updateBoys); ok(!dark(), 'herVisit: he never switched while she was about: no line, later neither'); }
{ const n = sets('town'); updateBoys(1 / 30); n.monitor = 'excel'; frames(3, updateBoys); ok(!dark(), 'herVisit: he switches in town: no line'); }
{ const n = night(); n.monitor = 'excel'; n.visit.stage = 'far'; boysSay('herVisit'); frames(3, updateBoys); ok(!dark(), 'herVisit: in Excel already as she sets out: no line gives her away'); }
for (const [loc, want] of [['town', false], ['dungeon', true]] as const) { night(2, loc); boysSay('cleanTab'); ok(thread().length > 0 === want, `cleanTab in ${loc}: ${want ? 'said' : 'nothing'}`); }
for (let d = 1; d < 7; d++) { night(d); boysSay('raidUnlock'); ok(thread().length > 0 === d < 5, `the siege on ${dayName(d)}: ${d < 5 ? 'said' : 'nothing'}`); }
ok(BOYS_LINES.invite!.flat().every(([, s]) => !/\bat \d|lobby|20:15/.test(s)) && BOYS_LINES.invite!.length === 3, 'the first descent: three exchanges, none sets a time');

// ---- 1c. what a line needs. Every line of a pool that can be said in a state, by drawing its deck dry many times
function sayable(trigger: string, loc: 'dungeon' | 'town', phase: 'walk' | 'battle' = 'walk', ctx: P.Ctx = {}, rounds = 400): Set<string> {
  const got = new Set<string>();
  for (let s = 0; s < 12; s++) {
    const n = night(2, loc, phase, 100 + s); const away = trigger.startsWith('AWAY');
    if (away) { n.monitor = 'excel'; frames(T.AWAY_GRACE_SEC - 0.5, P.partyUpdate); awayTexts.length = 0; }
    for (let i = 0; i < rounds / 12; i++) {
      if (away) { const k = awayTexts.length; frames(0.6, P.partyUpdate); P.partyEndAwayThread(); awayTexts.length = k; P.partySay(trigger, { slots: { secs: 41, n: 3 }, ...ctx }); awayTexts.slice(k).forEach(x => got.add(x.text)); P.partyEndAwayThread(); }
      else { P.partyUpdate(20); const k = bubbles.length; P.partySay(trigger, ctx); bubbles.slice(k).forEach(x => got.add(x.text)); }
    }
  }
  return got;
}
const plain = (x: string) => x.replace('{secs}', '41');
for (const trig of ['AWAY_NOTICE', 'AWAY_NAG'] as const) {
  const lines = PARTY_ROWS.filter(r => r[1] === trig).flatMap(r => r[2]).filter(x => NEEDS[x]);
  const dun = sayable(trig, 'dungeon'), town = sayable(trig, 'town');
  for (const x of lines) { const here = NEEDS[x] === 'dungeon' ? dun : town, there = NEEDS[x] === 'dungeon' ? town : dun; ok(here.has(plain(x)) && !there.has(plain(x)), `${trig} "${x}": only in ${NEEDS[x] === 'dungeon' ? 'the dungeon' : 'town'}`); }
}
{ const fight = PARTY_ROWS.filter(r => r[1] === 'AWAY_FIGHT').flatMap(r => r[2]), hold = PARTY_ROWS.filter(r => r[1] === 'AWAY_HOLD').flatMap(r => r[2]);
  const tiers = [...PARTY_ROWS.filter(r => /^AWAY_(NOTICE|NAG|MUTINY|AGAIN|WALK)$/.test(r[1])).flatMap(r => r[2]), ...PARTY_THREADS.filter(t => /^AWAY_(NOTICE|NAG|MUTINY|AGAIN|WALK)$/.test(t.trigger)).flatMap(t => t.turns.map(x => x[1]))];
  ok(!tiers.some(x => /\brare\b|\bepic\b|\bmob\b|\bpack\b|dying|your drops$/.test(x.replace("i'll be here. dying.", '').replace('you do the dying', ''))), 'no tier talks about a mob, a wound or a rare: those lines wait for the fight or the hold');
  ok(['the mob is right there', 'the pack is RIGHT THERE', "dutch we're dying", "take your time, dutch. we're only dying."].every(x => fight.includes(x)), 'the four fight lines are the fight\'s');
  ok(["a rare doesn't wait for you", "dutch's rare is now my rare.", '{secs} seconds before that rare is legally mine'].every(x => hold.includes(x)) && PARTY_THREADS.find(t => t.id === 'AT03')!.trigger === 'AWAY_HOLD', "the rare's lines and AT03 are the hold's");
}
/** An absence of `sec` with these drops held on the floor: which triggers texted. */
function absence(sec: number, put: (n: ReturnType<typeof night>) => void, seed: number, phase: 'walk' | 'battle' = 'walk'): Set<string> {
  const n = night(2, 'dungeon', phase, seed); n.monitor = 'excel'; put(n); frames(sec, P.partyUpdate); return new Set(awayTexts.map(x => x.trigger));
}
const held = (e: ReturnType<typeof itemEntry>) => (n: ReturnType<typeof night>) => { n.floorLoot = [{ entry: e, x: T.LOOT_HOLD_X, t: 5, hold: { left: 900, max: 900, tick: 1 } }]; };
const rare = () => itemEntry(genItem(4, 0, 0, { rarity: 'rare' })), common = () => itemEntry(genItem(4, 0, 0, { rarity: 'common' }));
const runs = (put: (n: ReturnType<typeof night>) => void, phase: 'walk' | 'battle' = 'walk') => { const all = new Set<string>(); for (let s = 1; s <= 12; s++) absence(60, put, s, phase).forEach(x => all.add(x)); return all; };
ok(runs(held(rare())).has('AWAY_HOLD'), 'a rare held on the floor: the hold\'s lines');
ok(!runs(n => { n.floorLoot = []; }).has('AWAY_HOLD'), 'no rare on the floor: none of them');
ok(!runs(held(mapEntry('vault'))).has('AWAY_HOLD'), 'a map held on the floor is no rare: none of them');
ok(!runs(n => { n.floorLoot = []; }).has('AWAY_FIGHT') && runs(n => { n.floorLoot = []; }, 'battle').has('AWAY_FIGHT'), "the fight's lines: in a fight, not on the walk");

const CLEAN = "nobody died. you're welcome.";
ok(!sayable('BANKED', 'dungeon', 'walk', { clean: false }).has(CLEAN) && sayable('BANKED', 'dungeon', 'walk', { clean: true }).has(CLEAN), `BANKED "${CLEAN}": only after a clean run`);
{ const heard = (down: boolean) => { let got = false; for (let s = 1; s <= 80; s++) { const n = night(2, 'dungeon', 'walk', s); n.run = { gold: 0 } as never; if (down) boysNoteDown(); P.partyUpdate(20); bubbles.length = 0; boysRunBanked(); got ||= bubbles.some(b => b.text === CLEAN); } return got; };
  ok(!heard(true), 'a hero went down, the run is banked: Lance does not say nobody died'); ok(heard(false), '...nobody went down: he does'); }

// a rare left behind while he was away, against one that only dropped
const backTo = (what: (n: ReturnType<typeof night>) => void) => { const n = night(); n.monitor = 'excel'; frames(13, P.partyUpdate); what(n); n.monitor = 'rpg'; frames(1.2, P.partyUpdate); return bubbles.find(b => b.kind === 'back')?.trigger; };
const sink = (e: ReturnType<typeof itemEntry>) => (n: ReturnType<typeof night>) => { n.floorLoot = [{ entry: e, x: T.LOOT_HOLD_X, t: 5, hold: { left: 0.01, max: 5, tick: 9 } }]; updateDrops(0.05); };
ok(backTo(() => { P.partySay('DROP_RARE'); }) === 'BACK', 'a rare dropped while he was away and nothing was lost: a plain welcome back');
ok(backTo(sink(rare())) === 'BACK_EPIC', 'a rare sank into the floor while he was away: "you missed a rare"');
ok(backTo(sink(mapEntry('vault'))) === 'BACK', 'a map sank: a plain welcome back');
ok(backTo(n => { n.floorLoot = [{ entry: common(), x: T.LOOT_EDGE_X + 1, t: 5 }]; moveFloorLoot(5); }) === 'BACK', 'a common was left behind: a plain welcome back');

ok(PARTY_ROWS.filter(r => r[1] === 'EV_RARE').flatMap(r => r[2]).every(x => !/rare/i.test(x)), "a drop held while he is away may be a map or a feather: its texts say drop or loot, never rare (#553)");
// over the lying phone a text has two lines of 88 px, then "..." (phone.js deskBubbleSize): every boys' text fits (#554)
{ const wrap = (s: string) => { const o: string[] = []; let c = ''; for (const w of s.split(' ')) { const n = c ? c + ' ' + w : w; if (layout('tiny', n).w > 88 && c) { o.push(c); c = w; } else c = n; } return c ? [...o, c] : o; };
  const away = [...Object.values(BOYS_LINES).flat(2).map(l => (l as string[])[1]), ...PARTY_ROWS.filter(r => kindOf(r[1]) === 'away').flatMap(r => r[2]), ...PARTY_THREADS.filter(t => kindOf(t.trigger) === 'away').flatMap(t => t.turns.map(x => x[1]))];
  const KNOWN = ['dutch stopped moving. good thing i kept everyone alive'];   // reported, not rewritten (#557)
  const cut = away.filter(x => wrap(widest(x)).length > 2 && !KNOWN.includes(x)); ok(!cut.length, `every text fits over the phone (${away.length}${cut.length ? '; cut: ' + cut.join(' / ') : ''})`); }

// ---- 1d. his thought at the door, her morning, the fake-out
{ const n = night(0); const say = (a: 'tv' | 'yoga') => { n.apt.activity = a; return tutWords('lean1').thought; };
  ok(/couch/.test(say('tv')) && !/yoga/.test(say('tv')), `lean1 on the couch: "${say('tv')}"`); ok(/yoga video/.test(say('yoga')) && !/couch/.test(say('yoga')), `lean1 while she does yoga: "${say('yoga')}"`); }
{ const r = (cans?: number) => morningLine({ ending: 'dawn', mood: 20, catches: 0, cans } as never).line;
  ok(!/energy drink/.test(r()) && !/energy drink/.test(r(0)), `up to dawn, no can: "${r(0)}"`); ok(/energy drink/.test(r(1)), `up to dawn after a can: "${r(1)}"`); }
{ let good = 0, early = 0, bath = 0; const rooms = new Set<string>(), NAMES: Record<string, string> = { living: 'living room', kitchen: 'kitchen', bathroom: 'bathroom', bedroom: 'bedroom' };
  for (let i = 0; i < 40; i++) {
    const n = night(); n.headset = false; startVisit(); n.visit.fake = true; n.visit.stage = 'passing'; n.visit.t = 0.01;
    const line = () => n.log.find(l => /walked right past/.test(l.text))?.text; updateVisits(0.05);
    if (line()) early++; if (n.log.some(l => /False alarm|Steps go past/.test(l.text))) bath++;
    for (let k = 0; k < 600 && n.apt.moving > 0; k++) { if (line()) early++; updateApartment(1 / 30); }
    if (line()?.includes(`Now she's in the ${NAMES[n.apt.room]}.`)) good++; rooms.add(n.apt.room);
  }
  ok(good === 40 && !early && !bath, `a fake-out: the room she really went to, once she is there (${good} of 40; ${[...rooms].join(', ')})`); }

// ---- the boys never know what she is doing (Paweł, 2026-12-22)
const HER = /\byoga|headstand|shower|\bbath|\btv\b|\bkettle|\bcouch|\bkitchen|living room|bedroom|bathroom|hallway|sheet mask|\b(?:she|jessie|your girl)(?:'s| is) (?:\w+ing|home|asleep|in bed|awake|up)\b/i;
const boys: string[] = [...FIRST_CHAT, ...Object.values(NIGHT_CHAT).flat(), ...[0, 1, 2, 3, 4, 5, 6].flatMap(d => replayChat(dayName(d))), ...WEEK_ONE_CHAT, ...Object.values(BOYS_LINES).flat(2)].map(l => (l as string[])[1])
  .concat(FRIENDS_TALKS.flat().map(t => t.line), PARTY_ROWS.flatMap(r => r[2]), PARTY_THREADS.flatMap(t => t.turns.map(x => x[1])));
const EXCEPT = 'Lance: "your mic is on. we hear her tv."';   // the week-two call: Paweł's when the calls come back
const named = [...new Set(boys.filter(x => HER.test(x)))];
ok(named.length === 1 && named[0] === EXCEPT, `of ${boys.length} boys' lines only the listed one names what she does: ${named.map(x => `"${x}"`).join(', ')}`);
ok(['is she still doing the yoga thing in the living room?', "he's not afk. she's home.", "she's watching her show"].every(x => HER.test(x)), '...and the test would have caught the old ones');

// ---- a seeded week: the good bot, Billy's line and where the game was
const out = execFileSync('npx', ['tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], { env: { ...process.env, SEED: '1', NIGHTS: '7', DARK: '1' }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 });
const posts = out.split('\n').filter(l => l.startsWith('DARK ')).map(l => JSON.parse(l.slice(5)) as { night: number; monitor: string; off: number; loc: string; visit: string });
ok(posts.length > 0 && posts.every(p => (p.monitor === 'excel' || p.off > 0) && p.loc === 'dungeon' && p.visit !== 'idle'), `a seeded week: said ${posts.length} times, each with the game off the front, in the dungeon, while she is about`);

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
