// The status row's entries (#430, docs/design/status-row.md): every §2 entry shows while its state is on and goes when it
// ends; the order is fixed by kind (AOJ first, then real life), never by when a state started; more than 12 fold into "+N",
// which names each hidden entry (nothing dropped silently); every tooltip names it, says what it does, ends with how long,
// has no em dash, and reads its numbers from tuning.ts at draw time; the YOU card's Tired, Zone and Witching tooltips are the
// same words; the quiet easing never shows.
// Run: npx tsx test/status.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { readFileSync } from 'node:fs';
import { S, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { ensureParty } from '../src/systems/positions';
import { T } from '../src/config/tuning';
import { statusList, capStatus, STATUS_CAP, type StatusEntry } from '../src/render/statusView';
import { realLifeStatusOn } from '../src/systems/status';

let fail = 0, checks = 0;
const ok = (c: boolean, what: string) => { checks++; if (!c) { fail++; console.log('FAIL ' + what); } else console.log('ok   ' + what); };
S.g = initialState(); S.g.day = 4; S.g.realLifeOff = true; startNight(); S.g.howto = false; ensureParty();
const n = S.g.night!;
const T_ = T as any;

function clear() {
  Object.assign(n, { fuel: { rush: 0, crash: 0, cans: 0, billTired: 0, billCrash: 0 }, lastStand: 0, taunt: 0, ward: 0, smoke: 0, heist: 0, sanctuary: 0, frenzy: [], goodDog: 0,
    guilt: 0, sulk: 0, headset: false, zone: 0, tired: 0, sharpEars: 0, partyBuffs: [], clock: 20 * 60, bedQuiet: undefined, rpChecks: [], catches: 0 });
  if (n.run) n.run.blessings = [];
}
const titles = () => statusList().map(e => e.tip.split('\n')[0]);
const lastLine = (e: StatusEntry) => { const l = e.tip.split('\n'); return l[l.length - 1]; };
const HOW_LONG = /^(\d+ s left\.|\d+ rooms? left\.|Until .+\.|All night\.|The last fades in \d+ s\.)$/;   // F2: the drink in rooms

// every entry: on, then off. [title prefix, group, set it on]
const ENTRIES: [string, 'aoj' | 'rl', () => void][] = [
  ['Last Stand', 'aoj', () => { n.lastStand = 4; }],
  ['Taunt', 'aoj', () => { n.taunt = 3; }],
  ['Ward', 'aoj', () => { n.ward = 3; }],
  ['Smoke Bomb', 'aoj', () => { n.smoke = 2; }],
  ['Heist', 'aoj', () => { n.heist = 5; }],
  ['Sanctuary', 'aoj', () => { n.sanctuary = 3; }],
  ['Blood Frenzy', 'aoj', () => { n.frenzy = [1.5, 2.5]; }],
  [' sulks', 'aoj', () => { n.sulk = 10; }],
  ['Goblin Fuel', 'rl', () => { n.fuel = { rush: 3, crash: 0, cans: 1, billTired: 0, billCrash: 0 }; }],
  ['Sugar crash', 'rl', () => { n.fuel = { ...n.fuel!, crash: 2 }; }],   // both on only in the cap's all-on test
  ['She heard you', 'rl', () => { n.rpChecks = ['peek']; }],   // #498
  ['Caught', 'rl', () => { n.catches = 1; }],   // #498
  ['Good Boy', 'rl', () => { n.goodDog = 30; }],
  ['Guilt', 'rl', () => { n.guilt = 10; }],
  ['Zone', 'rl', () => { n.headset = true; n.zone = 0.3; }],
  ['Tired', 'rl', () => { n.tired = 72; }],
  ['Sharp ears', 'rl', () => { n.sharpEars = 100; }],
  ['Quiet evening', 'rl', () => { n.bedQuiet = 'told'; }],   // #626
  ['Witching Hour', 'rl', () => { n.clock = T.WITCHING_FROM + 10; }],
];
for (const [name, group, set] of ENTRIES) {
  clear(); ok(!titles().some(t => t.includes(name)), `${name}: not there while off`);
  set(); const list = statusList(), e = list.find(x => x.tip.split('\n')[0].includes(name));
  ok(!!e, `${name}: shows while on`);
  if (!e) continue;
  ok(e.group === group, `${name}: in the ${group === 'aoj' ? 'AOJ' : 'real-life'} group`);
  ok(e.tip.split('\n').length >= 3, `${name}: names it, says what it does, says how long (${e.tip.split('\n').length} lines)`);
  ok(HOW_LONG.test(lastLine(e)), `${name}: ends with how long ("${lastLine(e)}")`);
  ok(!/[—–]/.test(e.tip), `${name}: no em or en dash`);
  ok(!!e.icon || !!e.picon, `${name}: has an icon`);
  ok(group === 'rl' ? realLifeStatusOn() : !realLifeStatusOn(), `${name}: the Pointer's trigger agrees (real life ${group === 'rl'})`);
  clear(); ok(!titles().some(t => t.includes(name)), `${name}: goes when it ends`);
}
// #498: the catches' next cost as the rules have it (visits.ts caught())
clear(); n.catches = 1; { const t = statusList().find(e => e.tip.startsWith('Caught'))!;
  ok(t.label === '1x' && t.bad === true && t.tip.includes(`The next catch: Mood -${T.CATCH_MOOD[1]}.`) && t.tip.includes(`for ${T.GUILT_SEC} s`), `Caught 1x: crimson, the next catch costs Mood -${T.CATCH_MOOD[1]} and Guilt`); }
clear(); for (const k of [2, 5]) { n.catches = k; const t = statusList().find(e => e.tip.startsWith('Caught'))!;
  ok(t.tip.startsWith(`Caught ${k}x`) && t.tip.includes('she turns the monitor off.') && t.tip.includes(`Mood -${T.CATCH_MOOD[2]}`), `Caught ${k}x: the next catch turns the monitor off (the third rung's)`); }
clear(); n.rpChecks = ['chat']; ok(statusList().find(e => e.tip.startsWith('She heard you'))!.bad === true, 'She heard you: crimson');
// Tired below 30 shows nothing; Monday (no tiredness) never
clear(); n.tired = T.TIRED_YAWN - 1; ok(!titles().some(t => t.startsWith('Tired')), 'Tired under 30: no icon');
clear(); n.tired = 95; ok(statusList().find(e => e.tip.startsWith('Tired'))!.bad === true, 'Tired: crimson at every stage');
ok(statusList().find(e => e.tip.startsWith('Tired'))!.tip.includes('Your eyes close more often.') && !statusList().find(e => e.tip.startsWith('Tired'))!.tip.includes('door'), 'Tired 90+: your eyes close more often, nothing about her door (F3)');
clear(); n.tired = 55; { const t = statusList().find(e => e.tip.startsWith('Tired'))!.tip; ok(t.includes(`At ${T.TIRED_SLUGGISH}:`) && !t.includes('door more often.\n'), 'Tired 55: what applies now, then the next step at 70'); }

// the order is fixed by kind: AOJ first, then real life, whatever started first
clear(); n.fuel = { rush: 3, crash: 0, cans: 1, billTired: 0, billCrash: 0 }; n.tired = 80; n.taunt = 3; n.smoke = 2; n.ward = 3;
const a = titles();
clear(); n.ward = 3; n.smoke = 2; n.taunt = 3; n.tired = 80; n.fuel = { rush: 3, crash: 0, cans: 1, billTired: 0, billCrash: 0 };
ok(JSON.stringify(a) === JSON.stringify(titles()), `the order does not depend on what started first (${a.join(', ')})`);
const groups = statusList().map(e => e.group).join('');
ok(/^a*(r)*$/.test(groups.replace(/aoj/g, 'a').replace(/rl/g, 'r')), 'AOJ entries come before real life');

// numbers at draw time
clear(); n.smoke = 2; const keep = T_.SMOKE_MISS; T_.SMOKE_MISS = 0.4;
ok(statusList()[0].tip.includes('40%'), 'Smoke Bomb reads SMOKE_MISS at draw time (40% when set to 0.4)'); T_.SMOKE_MISS = keep;

// the cap: everything on at once folds into "+N", naming each hidden entry
clear(); for (const [, , set] of ENTRIES) set();
const ALL = ENTRIES.filter(([name]) => name !== 'Quiet evening');   // it ends at 21:00, the Witching Hour starts after it
const all = ALL.length, list = statusList();   // every entry on (RP10: Afterglow went with its card)
ok(list.length === STATUS_CAP, `with ${all} on: ${STATUS_CAP} slots`);
const more = list[list.length - 1];
ok(more.more === all - (STATUS_CAP - 1), `the 12th is "+${all - (STATUS_CAP - 1)}"`);
const hidden = ALL.slice(STATUS_CAP - 1).map(([name]) => name);
ok(hidden.every(name => more.tip.includes(name)), `"+N" names every hidden entry (${hidden.join(', ')})`);
ok(more.tip.split('\n').slice(1).every(l => l.includes(': ')), '"+N": each hidden entry with its one line');
ok(capStatus(list.slice(0, 5)).length === 5, 'under the cap nothing folds');

// never the quiet easing
clear(); const before = titles().length; (S.g as any).failedNights = 3; ok(titles().length === before, 'the quiet easing (failedNights) never shows'); (S.g as any).failedNights = 0;

// one source of words: the YOU card's tooltips
const desk = readFileSync(new URL('../src/render/deskView.ts', import.meta.url), 'utf8');
ok(desk.includes("case 'tired': return tip(...tiredLines());") && desk.includes("case 'zone': return tip(...zoneLines());") && desk.includes("case 'witching': return tip(...witchingLines());"),
  "the YOU card's Tired, Zone and Witching tooltips are the row's words (render/statusWords.ts)");

// the floor's condition (#451): its plaque pinned first, the path card's lines, gone off the floor; never folded
{
  const { CONDITION_TEXT } = await import('../src/data/routes');
  clear(); const keep = { location: n.location, cond: n.cond, phase: n.phase };
  Object.assign(n, { location: 'dungeon', cond: null, phase: 'battle' });
  ok(!statusList().some(e => e.cond), 'a plain floor: no plaque');
  for (const c of Object.keys(CONDITION_TEXT) as (keyof typeof CONDITION_TEXT)[]) {
    n.cond = c; const L = statusList(), e = L[0], C = CONDITION_TEXT[c], lines = e?.tip.split('\n') ?? [];
    ok(!!e?.cond && e.picon === c && e.label === 'floor' && e.group === 'aoj' && lines[0] === C.name && lines[1] === `+ ${C.pays}.` && lines[2] === `- ${C.cost}.` && lastLine(e) === 'Until the next floor.',
      `${C.name}: the plaque first, the path card's lines, "Until the next floor."`);
  }
  n.phase = 'mapChoice'; ok(!statusList().some(e => e.cond), 'on the floor map: no plaque');
  n.phase = 'descend'; ok(!statusList().some(e => e.cond), 'on the stair: no plaque');
  n.phase = 'battle'; n.location = 'town'; ok(!statusList().some(e => e.cond), 'in town: no plaque'); n.location = 'dungeon';
  n.lastStand = 5; n.taunt = 3; n.ward = 3; n.smoke = 3; n.heist = 3; n.sanctuary = 3; n.goodDog = 5; n.guilt = 5; n.fuel = { rush: 3, crash: 0, cans: 1, billTired: 0, billCrash: 0 }; n.headset = true;
  n.partyBuffs = [{ name: 'A', dmg: 0.1, t: 5, max: 9 }, { name: 'B', dmg: 0.1, t: 5, max: 9 }, { name: 'C', dmg: 0.1, t: 5, max: 9 }] as any;
  const L = statusList();
  ok(L.length === STATUS_CAP && L[0].cond === true && !!L[L.length - 1].more, `12 and more: the plaque stays first, "+N" folds the others (${L[L.length - 1].more})`);
  const hud = readFileSync('src/render/page/hud.js', 'utf8');
  ok(hud.includes('if (list[0] && list[0].cond) k = Math.max(k, 2);'), "the renderer's fold never takes the plaque");
  Object.assign(n, keep); clear();
}

console.log(fail ? `${fail} FAILED of ${checks}` : `all ${checks} checks passed`);
process.exit(fail ? 1 : 0);
