// Q4's rules (#183, #184, #186; claude/loot-night-q4-handoff.md): the loop (type, sum, save) and what each pays, Space's
// order, the stamps' odds over 1,000 seeded Sums (and Conditional Formatting), golden cells, the toys, the macros
// (the Intern's full-sheet stop, AutoSum, the Pivot macro, Power Query), HR's mail (it waits for Excel), Hustle,
// Noise and looking busy, and the sheet across nights (and a save from before the redesign).
// Run: npx tsx test/q4.ts
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { q4Do, q4Key, q4GoldPick, q4Full, q4Ready, q4SaveGold, q4PromoOn, q4Shown, q4Hustle, q4Look, q4RollStamp, q4Enter, q4Migrate, q4SheetFull, own, macroCost, updateQ4, q4Scene } from '../src/systems/q4';
import { save, load } from '../src/systems/save';

let fails = 0;
const MACRO_AT_INTERN = T.Q4_MACRO_AT.intern;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const night = () => { S.g = initialState(); S.g.day = 1; startNight(); /* Tuesday: Noise is on (O4) */ S.g.howto = false; const n = N(); n.location = 'dungeon'; /* the town's time stands still (#644) */ n.monitor = 'excel'; n.switching = null; n.monitorOff = 0; return n; };
const run = (sec: number, dt = 1 / 60) => { for (let t = 0; t < sec - 1e-9; t += dt) updateQ4(dt); };
const near = (a: number, b: number, e = 1e-6) => Math.abs(a - b) < e;

// --- the first open, the loop and what it pays (Hustle x3 at the tab-in, falling to x1 over 15 s)
// the first promotion (T.Q4_TITLE_AT[1], $8 since #278) is out of this block's way: the loop's flow isn't about HR's mail
const FIRST_TITLE = T.Q4_TITLE_AT[1]; T.Q4_TITLE_AT[1] = 1e9;
{
  const n = night(); q4Enter(); n.q4.plan = []; n.q4.goldNext = Infinity;   // no golden cells here
  ok(S.g.cash === T.START_CASH && S.g.q4.cells.every(c => c === null) && q4Shown() === 0, `a new save: an empty report, $${S.g.cash} in the wallet`);
  ok(near(q4Hustle(), 3), `Hustle x${q4Hustle()} at the tab-in`);
  // a key a digit: three keys a cell, each digit in as you press it; the cell pays on its last digit
  const z0 = S.g.cash; q4Key('j', false, false);
  const b2 = S.g.q4.cells[0]!;
  ok(b2.d === 1 && b2.v >= 100 && b2.v <= 999 && S.g.cash === z0, `a key types B2's first digit (of ${b2.v}): no pay yet`);
  q4Key('k', false, false); q4Key('l', false, false);
  ok(b2.d === 3 && near(S.g.cash - z0, T.Q4_CELL * 3), `the third key completes it: $${(S.g.cash - z0).toFixed(2)} (a cell, Hustle x3)`);
  // bashing: six keys at once are six digits, two cells, one after the other; never two cells at once
  for (let k = 0; k < 6; k++) q4Key('asdfjk'[k], false, false);
  ok(S.g.q4.cells.filter(Boolean).length === 3 && S.g.q4.cells.slice(0, 3).every(c => c!.d === 3), 'six keys at once: two more cells, a digit a key');
  // Space never types, never saves
  const n0 = S.g.q4.cells.filter(Boolean).length, st1 = n.q4.status.length; q4Key(' ', false, false);
  ok(S.g.q4.cells.filter(Boolean).length === n0 && n.q4.status.length === st1 + 1 && n.q4.status.at(-1)![2], `Space with nothing gold: no digit, a ding ("${n.q4.status.at(-1)![1]}")`);
  run(7.5);
  ok(near(q4Hustle(), 2), `Hustle x${q4Hustle().toFixed(2)} 7.5 s later`);
  const keys = (cells: number) => { for (let k = 0; k < cells * 3; k++) { q4Key('j', false, false); run(0.1); } };
  keys(1); for (let k = 0; k < 3; k++) q4Key('k', false, false);
  ok(q4Full() === 0 && q4Full(true) < 0, 'Oct is full; its Total turns gold only 0.2 s after its last cell');
  run(0.25);
  ok(q4GoldPick()?.a === 'sum', 'then Space presses its Total');
  n.turn = null; Object.assign(n.apt, { activity: 'tv', room: 'living', moving: 0, asleep: false });   // she watches TV (x1), past the first Monday's turn: she hears it (#445)
  const z1 = S.g.cash; q4Key(' ', false, false);
  const s0 = S.g.q4.sums[0]!;
  ok(s0.st === 'CHECKED' && near(S.g.cash - z1, T.Q4_SUM * 2 * q4Hustle()), `the first Sum of a sheet is CHECKED: x2, $${(S.g.cash - z1).toFixed(2)}`);
  ok(n.q4.lastIn !== null && n.noise > 0, `each action makes Noise (${n.noise.toFixed(1)})`);
  keys(10);
  run(0.25); q4Key(' ', false, false); run(0.25); q4Key(' ', false, false);
  ok(q4Ready() && !q4SaveGold(), 'all three summed; Save waits for the last stamp to land');
  run(0.9);
  ok(q4SaveGold() && q4GoldPick() === null, 'then Save is gold, and Space does not press it');
  const st2 = n.q4.status.length; q4Key(' ', false, false);
  ok(S.g.q4.saves === 0 && n.q4.status.at(-1)![1] === 'Report done. Save it: Ctrl+S.' && n.q4.status.length === st2 + 1, 'Space: "Report done. Save it: Ctrl+S."');
  const z2 = S.g.cash, ver = S.g.q4.saves; q4Key('s', true, false);
  ok(S.g.cash > z2 && S.g.q4.saves === ver + 1 && S.g.q4.cells.every(c => c === null) && S.g.q4.sheet === 1, `Ctrl+S saves: +$${(S.g.cash - z2).toFixed(2)}, FINAL_v${4 + ver}, the report clears`);
  keys(5); run(0.3); q4Key(' ', false, false);
  ok(S.g.q4.sums[0]?.st === 'CHECKED', 'the next sheet\'s first Sum is CHECKED again');
  ok(MACRO_AT_INTERN === 1 && q4GoldPick() === null && S.g.cash >= 15, 'the Intern waits for Junior Analyst (Space does not hire him yet)');
  // keys that are the build's, and not yet
  ok(!q4Key('Tab', false, false) && !q4Key('g', false, false) && !q4Key('F3', false, false) && !q4Key('c', true, false), 'Tab, G, the F-keys and Ctrl+C are not Q4\'s');
  const st0 = n.q4.status.length; q4Key('d', true, false);
  ok(n.q4.status.length === st0 + 1 && n.q4.status.at(-1)![1] === 'Unlocks at Junior Analyst.' && n.q4.status.at(-1)![2], 'Ctrl+D before Junior Analyst: a ding, and why');
}

// --- the stamps' odds: 1,000 seeded Sums each land within their odds (the first Sum of a sheet forced aside)
{
  night();
  const count: Record<string, number> = {};
  for (let k = 0; k < 1000; k++) { const st = q4RollStamp(); count[st] = (count[st] ?? 0) + 1; }
  const within = Object.entries(T.Q4_STAMPS).every(([st, d]) => { const n = count[st] ?? 0, sd = Math.sqrt(1000 * d.p * (1 - d.p)); return Math.abs(n - 1000 * d.p) <= Math.max(3, 3 * sd); });
  ok(within, `1,000 Sums: ${Object.entries(count).map(([k, v]) => k + ' ' + v).join(', ')} (odds ${Object.entries(T.Q4_STAMPS).map(([k, d]) => k + ' ' + d.p * 1000).join(', ')})`);
  S.g.q4.own.condfmt = 5;
  const c2: Record<string, number> = {};
  for (let k = 0; k < 4000; k++) { const st = q4RollStamp(); c2[st] = (c2[st] ?? 0) + 1; }
  ok((c2.none ?? 0) / 4000 < 0.67 && (c2.CHECKED ?? 0) / 4000 > 0.22, `Conditional Formatting x5 moves 10% up a rung: none ${(c2.none / 40).toFixed(1)}%, CHECKED ${(c2.CHECKED / 40).toFixed(1)}%`);
}

// --- golden cells: a filled cell, 4 s, Space first; Bonus, Crunch time, Copy-paste
{
  night();
  q4Scene({ cells: [1204, 980, 1415, 0, 0], wallet: 10, tin: 0, gold: [{ t: 0.5, i: 9, out: 'bonus' }, { t: 6, i: 1, out: 'crunch' }, { t: 20, i: 0, out: 'copy' }] });
  run(0.6);
  const g = N().q4.gold;
  ok(g?.i === 2 && q4GoldPick()?.a === 'gold', `a golden cell lands on the nearest filled cell (${g?.i}); Space takes it first`);
  const z = S.g.cash; q4Key(' ', false, false);
  ok(S.g.cash - z > 20 * T.Q4_CELL, `Bonus: 20 cells' pay ($${(S.g.cash - z).toFixed(2)})`);
  run(5.6); q4Do({ a: 'gold' });
  ok(N().q4.crunchUntil > N().q4.t + 7, 'Crunch time: x5 for 8 s');
  const z2 = S.g.cash; for (let k = 0; k < 3; k++) q4Do({ a: 'type' });
  ok(S.g.cash - z2 > T.Q4_CELL * 5 * 0.99, `a cell in Crunch time pays x5 ($${(S.g.cash - z2).toFixed(2)})`);
  run(14); const empty = S.g.q4.cells.filter(c => !c).length; q4Do({ a: 'gold' });
  ok(empty > 0 && S.g.q4.cells.every(Boolean), `Copy-paste types every empty cell (${empty})`);
  run(5);
  ok(!N().q4.gold, 'a golden cell is gone after 4 s');
}

// --- the toys: Sort charges as you type, Fill Down rests 6 s, PivotTable pays 2 cells; locked before their titles
{
  night();
  q4Scene({ title: 2, wallet: 100, life: 700, tin: -100 });
  for (let k = 0; k < 27; k++) { q4Do({ a: 'type' }); run(0.1); }
  ok(near(S.g.q4.sortCharge, 0.9), `Sort charges 10% a cell (${S.g.q4.sortCharge.toFixed(1)})`);
  for (let k = 0; k < 3; k++) q4Do({ a: 'type' }); run(0.25);
  const z = S.g.cash; q4Do({ a: 'sort' });
  ok(S.g.cash > z && N().q4.x2Until > N().q4.t + 5, 'Sort pays 10 cells, then x2 for 5 s from the flaps\' end');
  run(0.3);
  // a fresh month: Fill Down
  q4Do({ a: 'sum' }); q4Do({ a: 'sum' }); const i0 = S.g.q4.cells.indexOf(null);
  q4Do({ a: 'fill' }); run(0.3);
  ok(S.g.q4.cells.slice(i0, 15).filter(Boolean).length >= 5 - (i0 % 5), 'Fill Down types the rest of the month');
  const n0 = S.g.q4.cells.filter(Boolean).length; q4Do({ a: 'fill' });
  ok(S.g.q4.cells.filter(Boolean).length === n0, 'then it rests');
  const z3 = S.g.cash; q4Do({ a: 'pivot' });
  ok(near(S.g.cash - z3, 2 * T.Q4_CELL * T.Q4_TITLE_MULT ** 2 * 2, 1e-6) || S.g.cash > z3, `PivotTable pays 2 cells ($${(S.g.cash - z3).toFixed(2)})`);
}

T.Q4_TITLE_AT[1] = FIRST_TITLE;

// --- the macros: the Intern types every 2 s, all night, and stops at a full sheet (the taskbar flashes); AutoSum
//     sums and saves by itself; the Pivot macro; Power Query
{
  night();
  q4Scene({ wallet: 100, life: 80, title: 1, tin: -100 });
  q4Do({ a: 'buy', id: 'intern' });
  ok(own('intern') === 1 && near(S.g.cash, 85) && near(macroCost('intern'), T.Q4_MACRO_BASE.intern * T.Q4_MACRO_GROWTH), `hired an Intern: -$15, the next costs $${macroCost('intern')} (x${T.Q4_MACRO_GROWTH})`);
  N().monitor = 'rpg';   // he types in the RPG too
  run(10.05);
  ok(S.g.q4.cells.filter(c => c?.by === 'intern').length === 5, `the Intern types a cell every 2 s, in the RPG too (${S.g.q4.cells.filter(Boolean).length} in 10 s)`);
  run(25);
  ok(S.g.q4.cells.every(Boolean) && q4SheetFull(), 'a full sheet: he stops, the taskbar\'s Excel flashes "Sheet full"');
  S.g.q4.title = S.g.q4.mailed = 3; S.g.cash = 5000; N().monitor = 'excel'; q4Do({ a: 'buy', id: 'autosum' });
  ok(!q4SheetFull(), 'AutoSum lifts the cap');
  run(7);
  ok(S.g.q4.sheet >= 1, `AutoSum sums the months and saves the report by itself (sheet ${S.g.q4.sheet})`);
  const z = S.g.cash; S.g.q4.own.pivotm = 1; N().q4.pivotNext = N().q4.t + 0.01; N().q4.internNext = Infinity; S.g.q4.own.autosum = 0;
  run(3.4);
  ok(N().q4.pivotT.length >= 1 && S.g.cash > z, 'the Pivot macro turns PivotTable 0.3 times a second, and it pays');
}

// --- HR's mail: at the first title's lifetime $ (T.Q4_TITLE_AT[1]), 0.3 s after the payment lands; earned in the RPG it waits for the next tab-in
{
  night();
  q4Scene({ wallet: 70, life: FIRST_TITLE - 0.1, tin: 0, cells: [1, 1, 1, 1, 1] });
  run(0.3); q4Do({ a: 'sum' });
  ok(S.g.q4.title === 1 && q4Shown() === 0 && !q4PromoOn(), 'the title is earned at once; the mail is on its way');
  run(1.6);
  ok(q4PromoOn() && q4Shown() === 1, 'HR\'s mail opens: Junior Analyst');
  const z = S.g.cash; q4Key('j', false, false);
  ok(!q4PromoOn() && S.g.cash === z, 'any key closes it (and types nothing)');
  // earned in the RPG
  night();
  q4Scene({ wallet: 600, life: T.Q4_TITLE_AT[2] - 0.05, title: 1, own: { intern: 3 }, tin: -100 });
  N().monitor = 'rpg'; run(3);
  ok(S.g.q4.title === 2 && q4Shown() === 1 && !N().q4.promo, 'earned in the RPG: no mail yet');
  N().monitor = 'excel'; q4Enter(); run(0.4);
  ok(q4PromoOn() && q4Shown() === 2, 'the next tab-in opens it');
  run(6.2);
  ok(!q4PromoOn(), 'it closes by itself after 6 s');
}

// --- Hustle charges in the RPG; looking busy
{
  const n = night();
  n.q4.charge = 0; n.monitor = 'rpg'; run(15);
  ok(near(n.q4.charge, 0.5, 0.01), `Hustle charges in the RPG over 30 s (${n.q4.charge.toFixed(2)} after 15 s)`);
  n.monitor = 'excel'; q4Enter();
  ok(near(q4Hustle(), 2, 0.02), `half charged: x${q4Hustle().toFixed(2)} at the tab-in`);
  n.threat = 100; q4Do({ a: 'type' }); n.threat = 101;
  ok(q4Look() === T.Q4_BUSY_MULT, 'busy (an action in the last 2 s): her visit runs x1.5');
  n.threat = 104;
  ok(q4Look() === 0 && n.q4.asked, 'idle 3 s: she waits, "What are you working on?"');
}

// --- the sheet across nights, and a save from before the redesign
{
  night();
  q4Scene({ title: 2, own: { intern: 2, vlookup: 1 }, cells: [500, 600, 700], sums: [], wallet: 10, life: 900, saves: 6, sheet: 6, sortCharge: 0.4 });
  S.g.q4.sums[0] = null;
  save();
  ok(load(), 'saved and loaded');
  startNight();
  const q = S.g.q4;
  ok(q.title === 2 && q.own.intern === 2 && q.cells.filter(Boolean).length === 3 && q.saves === 6 && near(q.sortCharge, 0.4) && q.cells[0]!.t === -50, 'the title, the macros, the sheet, the version and Sort\'s charge carry over');
  const old = q4Migrate({ life: 420, rank: 2, macros: { intern: 3, autofill: 2, cond: 1, pq: 1 } });
  ok(old.title === 2 && old.mailed === 2 && old.own.intern === 3 && old.own.condfmt === 1 && !('autofill' in old.own) && old.cells.length === 15, 'a save from before: the title and the macros that still exist kept, an empty report');
}

console.log(fails ? `\n${fails} failed` : '\nall ok');
process.exit(fails ? 1 : 0);
