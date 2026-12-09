// The town portal's teleport home (#309; docs/design/town-portal.md): the timeline, the bank at the dark beat, the lock,
// the snaps (tpFinish), the night's end mid-sequence. The picture is test/townportal.py's. npx tsx test/townportal.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight, endNight } from '../src/systems/night';
import { travelToDungeon } from '../src/systems/dungeon';
import { tpStart, tpFinish, tpLocked, tpTimes, tpFade, tpCardReady, updateTownPortal, tpView } from '../src/systems/townportal';
import { genItem, itemEntry } from '../src/systems/loot';
import { openCathedral } from '../src/systems/gate';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
function setup() {
  S.g = initialState(); S.g.day = 2; S.g.realLifeOff = true; startNight(); S.g.howto = false;
  travelToDungeon(); const n = N(); n.phase = 'mapChoice'; n.enemies = []; n.reserve = [];
  const e = itemEntry(genItem(3, 2)); e.run = true; if (e.kind === 'item') e.item.run = true; S.g.bag.push(e);
  n.run!.gold = 50; return n;
}
const run = (sec: number) => { for (let i = 0; i < Math.round(sec * 60); i++) updateTownPortal(1 / 60); };
const unbanked = () => S.g.bag.filter(e => e.run).length;

let n = setup(); const X = tpTimes();
tpStart();
ok(!!n.tp && n.location === 'dungeon' && unbanked() === 1, 'the click starts it: still on the map, the run not banked yet');
ok(tpLocked() && tpFade() === 0, 'locked from the click, no black yet');
run(X.dark - 0.1); ok(n.location === 'dungeon' && unbanked() === 1, `before the dark beat (${X.dark} s) nothing is banked`);
run(0.2); ok(n.location === 'town' && unbanked() === 0 && !!n.tp, 'the dark beat banks the run, the sequence goes on');
ok(tpFade() === 1, 'full black at the dark beat');
run(X.fadeIn1 - X.dark - 0.1 - 0.05); ok(tpLocked(), 'still locked just before the town has faded in');
run(0.1); ok(!tpLocked(), `unlocked at ${X.fadeIn1.toFixed(2)} s (the spec: 1.9)`);
ok(!tpCardReady(), 'the run card waits while the portal is open');
run(X.card - X.fadeIn1 + 0.05); ok(tpCardReady(), 'the run card shows after the portal closes');
ok(!!tpView() && tpView()!.roster.length === 3, 'the view lists three friends');
run(X.end - X.card + 1); ok(!n.tp, 'the walk ends by itself');

n = setup(); tpStart(); run(0.3); tpFinish();
ok(!n.tp && n.location === 'town' && unbanked() === 0, 'tpFinish before the dark beat banks and shuts it (a run starting or the night ending)');
n = setup(); tpStart(); run(X.card + 0.2); openCathedral();
ok(!n.tp, 'the cathedral click mid-walk ends the walk (party to the steps)');
n = setup(); tpStart(); run(0.9); const gold0 = S.g.gold; endNight('sleep');
ok(!N()?.tp && unbanked() === 0, 'the night ending mid-sequence leaves the run banked, the portal shut');
n = setup(); n.run!.oath = true; tpStart(); ok(!n.tp && n.location === 'dungeon', "the Pilgrim's oath refuses, as before");
n = setup(); n.phase = 'battle'; tpStart(); ok(!n.tp, 'mid-floor refuses, as before');
n = setup(); tpStart(); const t0 = n.tp!.t; tpStart(); ok(n.tp!.t === t0, 'a second click does nothing');
console.log(fail ? `${fail} FAILED` : 'all ok'); process.exit(fail ? 1 : 0);
