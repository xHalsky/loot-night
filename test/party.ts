// The party's voices, the data and the engine (#248): the line pool passes its check and the check catches a bad line,
// the decks never repeat a line, a line is not repeated within 15 min, the gaps hold, one voice at a time, a thread
// follows up and stops when its moment has passed, and the party never draws from the game's random.
// Run: npx tsx test/party.ts
import { S, initialState } from '../src/core/state';
import { T } from '../src/config/tuning';
import { startNight } from '../src/systems/night';
import * as P from '../src/systems/party';
import { type Utter } from '../src/systems/party';
import { partyReset, partyBank } from '../src/ui/prefs';
import { SINGLES, THREADS, TRIGGERS, kindOf, fill, WHO } from '../src/data/party';
import { checkParty, lineFails, type Line } from '../tools/party-lines-check/check';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };

// 1. the pool and its check
const res = checkParty();
ok(res.fails.length === 0, `the pool passes its check: 0 failures (${res.fails.length}${res.fails[0] ? ', ' + res.fails[0] : ''})`);
const L = (who: Line['who'], trigger: string, text: string): Line => ({ who, trigger, text, where: 'test' });
ok(lineFails(L('B', 'PULL', 'x'.repeat(29))).length > 0, 'a fight line over 28 characters fails');
ok(lineFails(L('B', 'PULL', 'x'.repeat(28))).length === 0, '...28 is fine');
ok(lineFails(L('B', 'WALK', 'x'.repeat(57))).length > 0 && lineFails(L('B', 'WALK', 'x'.repeat(56))).length === 0, 'a bubble line: 56');
ok(lineFails(L('B', 'AWAY_NAG', 'x'.repeat(61))).length > 0 && lineFails(L('B', 'AWAY_NAG', 'x'.repeat(60))).length === 0, 'an away text: 60');
ok(lineFails(L('B', 'TOWN', 'x'.repeat(27))).length > 0 && lineFails(L('B', 'TOWN', 'x'.repeat(26))).length === 0, 'a Ravenhold line: 26');
ok(lineFails(L('B', 'PULL', 'wait — go')).length > 0, 'an em dash fails');
ok(lineFails(L('B', 'WALK', 'git gud')).length > 0 && lineFails(L('B', 'WALK', 'like the terminator')).length > 0 && lineFails(L('M', 'WALK', 'ask pawel')).length > 0, 'a meme, a film and a real name fail');
ok(lineFails(L('L', 'WALK', 'Fine.')).length > 0 && lineFails(L('L', 'WALK', 'fine!')).length > 0 && lineFails(L('L', 'WALK', 'fine.')).length === 0, 'Lance: no capital, no "!"');
ok(lineFails(L('B', 'FIGHT', '{pulls} {nope}')).length > 0, 'an unknown slot fails');
ok(lineFails(L('B', 'PULL', '{gold} {gold} {gold} {gold} {gold} {gold}')).length > 0, 'a slot is counted at its largest (six 9999s are over 28)');
ok(TRIGGERS.every(t => SINGLES[t] || THREADS[t]), 'every trigger has a line or a thread');
ok(Object.values(SINGLES).every(o => Object.keys(o).every(k => 'BML'.includes(k))), 'only Billy, Mike and Lance speak');
ok(fill('pull {pulls}', {}) === null && fill('pull {pulls}', { pulls: 4 }) === 'pull 4', 'a slot without a value is not said');

// 2. the engine
const rngBefore = Math.random;
let draws = 0, inParty = false; Math.random = () => { if (inParty) draws++; return rngBefore(); };
const wrap = <A extends unknown[], R>(f: (...a: A) => R) => (...a: A): R => { inParty = true; try { return f(...a); } finally { inParty = false; } };
const partySay = wrap(P.partySay), partyUpdate = wrap(P.partyUpdate);
const { partyForgetNight, partyNote, partyCounts, setPartySink } = P;
const shown: { u: Utter; at: number; sec: number }[] = [];
setPartySink({ gapSec: 0, show: (u, sec) => shown.push({ u, at: partyBank().clock, sec }) });
function night(phase: 'battle' | 'walk', loc: 'dungeon' | 'town' = 'dungeon') {
  partyReset(1234); partyForgetNight(); shown.length = 0;
  S.g = initialState(); S.g.day = 2; startNight(); S.g.screen = 'night'; S.g.paused = false;
  const n = S.g.night!; n.location = loc; n.phase = phase; return n;
}
const tick = (sec: number) => { for (let i = 0; i < Math.round(sec * 30); i++) partyUpdate(1 / 30); };

let n = night('battle');
ok(partySay('PULL') && shown.length === 1, 'a moment: a line');
const first = shown[0];
ok(first.u.text.length > 0 && first.u.kind === 'fight', 'a fight line (one line)');
ok(!partySay('FIGHT'), 'one voice at a time: nothing while a line is up');
tick(first.sec + 0.1);
ok(!partySay('PULL'), `the same moment waits ${T.PARTY_SAME_GAP_SEC} s`);
tick(T.PARTY_SAME_GAP_SEC);
let again = partySay('PULL'); for (let i = 0; i < 40 && !again; i++) { tick(0.5); again = partySay('PULL'); }   // (the ambient line may be up, or a thread running)
ok(again, '...then speaks again');
n = night('walk');
ok(!partySay('PULL') && !partySay('CRIT'), 'a fight line never in a walk');
n.phase = 'battle';
ok(!partySay('AMBIENT'), 'the ambient line never in a fight');
ok(!partySay('NOT_A_TRIGGER'), 'an unknown trigger says nothing');
n = night('battle', 'town'); ok(!partySay('PULL') && !partySay('AMBIENT'), 'nothing in the dungeon moments while in town');
S.g.screen = 'town'; ok(!partySay('TOWN'), 'nothing off the night screen'); S.g.screen = 'night';

// counts quote true numbers
n = night('battle'); partyNote('pull'); partyNote('pull'); partyNote('pull'); partyNote('revive');
ok(partyCounts().pulls === 3 && partyCounts().revives === 1, 'the counts are the night\'s own');
let seen = '';
for (let i = 0; i < 60 && !/\d/.test(seen); i++) { shown.length = 0; partyForgetNight(); n = night('battle'); partyNote('pull'); partyNote('pull'); partyNote('pull'); partySay('PULL'); seen = shown[0]?.u.text ?? ''; partyBank().rng += i * 7919; }
ok(shown.length === 0 || !/\{\w+\}/.test(seen), 'no slot is ever left unfilled in a line said');

// the 20 min soak: every moment, at its own pace; no line twice in 15 min, one at a time, thread order, speakers
n = night('battle');
const moments: [string, 'battle' | 'walk'][] = [['PULL', 'battle'], ['FIGHT', 'battle'], ['CRIT', 'battle'], ['LOW', 'battle'], ['DOWN', 'battle'], ['REVIVE', 'battle'], ['BOSS_START', 'battle'],
  ['WALK', 'walk'], ['AMBIENT', 'walk'], ['WIPE', 'walk'], ['BOSS_DOWN', 'walk'], ['DROP_RARE', 'walk'], ['GOLD', 'walk'], ['CURIO', 'walk'], ['FLOOR_START', 'walk'], ['DOOR', 'walk'], ['LOOT_LEFT', 'walk'], ['BANKED', 'walk']];
for (let s = 0; s < 20 * 60 * 30; s++) {
  partyUpdate(1 / 30);
  if (s % 30 === 0) { const [t, ph] = moments[(s / 30 | 0) % moments.length]; n.phase = ph; partySay(t); }
}
ok(shown.length > 40, `the soak said ${shown.length} lines in 20 min`);
const last: Record<string, number> = {}; let twice = 0;
for (const { u, at } of shown) { const k = u.who + '|' + u.text; if (k in last && at - last[k] < T.PARTY_REPEAT_SEC) twice++; last[k] = at; }
if (twice) { const seen2: Record<string, number> = {}; for (const { u, at } of shown) { const k = u.who + '|' + u.text; if (k in seen2 && at - seen2[k] < T.PARTY_REPEAT_SEC) console.log('DUP', k, u.trigger, u.thread, (at - seen2[k]).toFixed(1)); seen2[k] = at; } }
ok(twice === 0, `no line twice in 15 min (${twice})`);
let overlap = 0; for (let i = 1; i < shown.length; i++) if (shown[i].at < shown[i - 1].at + shown[i - 1].sec - 1e-6) overlap++;
ok(overlap === 0, `one voice at a time (${overlap} overlaps)`);
const threads = shown.filter(s => s.u.thread);
ok(threads.length > 0, `threads happen (${threads.length} turns)`);
ok(threads.every(s => { const th = Object.values(THREADS).flat().find(t => t.id === s.u.thread)!; return WHO[th.turns[s.u.turn!][0]].name === WHO[s.u.who].name; }), 'a thread turn is said by the speaker the thread names');
let bad = 0;
for (let i = 0; i < shown.length; i++) { const u = shown[i].u; if (u.thread && u.turn! > 0 && !(shown[i - 1]?.u.thread === u.thread && shown[i - 1].u.turn === u.turn! - 1)) bad++; }
ok(bad === 0, 'a thread goes in order, turn after turn');
ok(shown.filter(s => s.u.kind === 'fight').every(s => s.u.text.length <= 28), 'fight lines are one short line');
ok(Math.max(...shown.map(s => s.u.text.length)) <= 56, 'no line over 56 characters in the soak');

// a thread stops when its moment has passed
let stopped = false;
for (let seed = 1; seed < 200 && !stopped; seed++) {
  n = night('battle'); partyBank().rng = seed * 40503;
  const ths = Object.keys(THREADS).filter(t => kindOf(t) === 'fight' || t === 'WALK');
  for (const t of ths) { if (partySay(t) && shown.at(-1)!.u.thread) { const k = shown.length; n.phase = kindOf(t) === 'fight' ? 'walk' : 'battle'; tick(10); stopped = shown.length === k; break; } }
}
ok(stopped, 'a thread stops when its moment has passed (a fight began, or ended)');

// decks: a pool of lines is gone through before any repeats, and the bank is the player's (prefs), not the save
n = night('battle');
const pool = SINGLES.PULL.M!.filter(l => !/\{/.test(l)), seenM = new Set<string>();
for (let i = 0; i < pool.length; i++) { shown.length = 0; partyForgetNight(); n = S.g.night!; partyBank().clock += T.PARTY_SAME_GAP_SEC + 1; partySay('PULL', { only: ['M'] }); if (shown[0]) seenM.add(shown[0].u.text); }
ok(seenM.size >= Math.min(pool.length, 3), `a deck gives different lines (${seenM.size} of ${pool.length} Mike PULL lines in ${pool.length} says)`);
ok(Object.keys(partyBank().decks).length > 0 && !('party' in (S.g as object)), 'the decks are in the prefs bank, not the save');

// the party never touched the game's random
Math.random = rngBefore;
ok(draws === 0, `the party does not draw from the game's random (${draws})`);

console.log(fails ? `${fails} FAILED` : 'all passed');
if (fails) process.exit(1);
