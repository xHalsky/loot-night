// The desk teases as rules (claude/loot-night-big-teases.md §6e, #602): when she comes and when never, each hand (three pulls, held still, held on her knee), all the way, broken off,
// left alone; what it costs (nothing) and gives (her Mood); the flat holds, the raid doesn't, drops wait; once a save. npx tsx test/desktease.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { step } from '../src/core/loop';
import { startNight } from '../src/systems/night';
import { enterDungeon } from '../src/systems/dungeon';
import { floorFights } from '../src/systems/curios';
import { noiseAdd } from '../src/systems/noise';
import { tutorialBlocked } from '../src/systems/tutorial';
import { realLifeFree } from '../src/systems/reallife';
import { updateDeskTease, teaseNow, teaseFits, teaseTonight, teaseStart, teaseMouse, teasePull, teaseHold, teaseBreak, teasePress, teaseText, setTeaseReady } from '../src/systems/desktease';
import { DESK_TEASES } from '../src/data/teases';
let bad = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const DT = 1 / 60, run = (s: number, f?: () => void) => { for (let t = 0; t < s; t += DT) { f?.(); step(DT); } };
/** A night in the dungeon, in the middle of a normal fight, enemies that don't die. */
function fight(day: number, keep = false) {
  const teased = keep ? S.g.teased : undefined; S.g = initialState(); S.g.teased = teased; S.g.day = day; startNight(); S.g.howto = false; S.g.voice = null; enterDungeon(1);
  const n = N(); for (let i = 0; i < 60 * 40 && !(n.phase === 'battle' && n.enemies.some(e => e.hp > 0)); i++) step(DT);
  n.phoneScript = []; n.friendsLeft = 0; n.apt.lastVisitEnd = 1e9; n.dog.next = 1e9; n.lastDemand = -99; for (const h of S.g.heroes) h.lunge = 0;
  freeze(); n.clock = T.TEASE_DESK_FROM - 1; return n;
}
const freeze = () => { for (const e of N().enemies) { e.maxHp = 1e7; e.hp = 0.7e7; } };
const said = (l: string) => (N().say ?? []).some(x => x.text.includes(l)) || N().log.some(x => x.text.includes(l));
const till = (f: () => boolean, s = 20) => { let t = 0; while (!f() && t < s) { step(DT); t += DT; } return t; };

let n = fight(1); ok(n.phase === 'battle' && teaseTonight() === 'mouse', 'Tuesday, a fight: tonight is the mouse'); run(0.3); ok(!teaseNow(), 'not before 20:20');
n.clock = T.TEASE_DESK_FROM; run(0.1); ok(teaseNow()?.id === 'mouse' && S.g.teased?.[0] === 'mouse', '20:20 in a normal fight: she is there, spent for the save');
// what stops her: one at a time, on a fight that fits
const never = (what: string, set: (m: typeof n) => void) => { const m = fight(1); m.clock = T.TEASE_DESK_FROM; const fits = teaseFits(); set(m); ok(fits && !teaseFits(), `never ${what}`); };
never('in town', m => { m.location = 'town'; }); never('between fights', m => { m.phase = 'walk'; }); never('in a boss fight', m => { m.floor = T.CHECKPOINT_EVERY; m.battleIdx = floorFights() - 1; });
never('in Excel', m => { m.monitor = 'excel'; }); never('in the switch', m => { m.switching = { to: 'excel', t: 1, max: 1 }; }); never('with the monitor off', m => { m.monitorOff = 5; }); never('in a visit', m => { m.visit.stage = 'hall'; });
never('on the phone', m => { m.interrupts.push({} as never); }); never('in Goblin Fuel', m => { m.game = { kind: 'monster' } as never; }); never('with a wind-up', m => { m.enemies[0].wind = 1; }); never('while a drop is held', m => { m.floorLoot.push({ hold: { left: 5, max: 5, tick: 1 }, entry: { kind: 'item' } } as never); });
never('while she sleeps', m => { m.apt.asleep = true; }); never('while he leans or holds the door', m => { m.peeking = true; }); never('over the Flee window', m => { m.flee = {} as never; }); never('at the end of a fight', m => { m.enemies.forEach(e => (e.hp = 1)); });
never('within seconds of the last demand', m => { m.lastDemand = m.threat; });
for (const [d, id] of [[0, null], [2, 'kiss'], [3, 'legs'], [4, 'clasp'], [5, null], [6, null], [8, 'mouse']] as const) { S.g.day = d; S.g.teased = []; ok(teaseTonight() === id, `day ${d}: ${id ?? 'none'}`); }
n = fight(1); S.g.teased = ['mouse']; n.clock = 1300; run(0.5); ok(!teaseNow(), 'a replayed Tuesday: not again');
setTeaseReady(() => false); n = fight(1); n.clock = 1300; run(0.5); ok(!teaseNow() && !(S.g.teased ?? []).length, 'without its pictures she never comes, nothing spent'); setTeaseReady(() => true);

const on = (day: number) => { const m = fight(day); m.clock = T.TEASE_DESK_FROM; m.mood = 40; m.moodDrift = -999; run(0.05); return m; };
// Tuesday
n = on(1); ok(teaseText() === 'Looking for this?', 'she asks'); teasePull(); ok(teaseNow()!.k === 0, 'his hand does nothing before her second line'); till(() => teaseNow()!.s === 'do'); ok(teaseText() === 'Come and get it.', '"Come and get it.": it counts');
const pull = (px = T.TEASE_PULL_PX + 5) => { for (let i = 0; i < 6; i++) { teaseMouse(0, px / 6); step(DT); } };
pull(); ok(teaseNow()!.k === 1 && teaseNow()!.step === 1, 'one pull: closer'); for (let i = 0; i < 20; i++) { teaseMouse(0, 8); step(DT); } ok(teaseNow()!.k === 1, 'the same stroke going on is not another pull');
run(T.TEASE_PULL_REST_SEC + 0.02); pull(); ok(teaseNow()!.k === 2 && teaseNow()!.step === 2, 'after a rest: the second'); teaseMouse(0, -20); pull(); ok(teaseNow()?.s === 'won' && teaseText() === DESK_TEASES.mouse.won, 'back up and down: the third, her last word');
ok(n.mood === 40 - T.TEASE_DESK_MOOD, `her Mood is ${T.TEASE_DESK_MOOD} better`); const w = till(() => !teaseNow()); ok(w > T.TEASE_WON_SEC && w < 4, `and the raid again on its own (${w.toFixed(1)} s)`);
n = on(1); till(() => teaseNow()!.s === 'do'); const idle = till(() => !teaseNow()); ok(Math.abs(idle - T.TEASE_LEAVE_SEC) < 0.1 && n.mood === 40 && said(DESK_TEASES.mouse.lost), `no pull for ${idle.toFixed(1)} s: she puts it back, no Mood lost`);
// Wednesday
n = on(2); teaseMouse(200, 0); ok(!!teaseNow(), 'moving while she says "Hold still." is fine'); till(() => teaseNow()!.s === 'do'); teaseMouse(6, 3); run(2); ok(teaseNow()?.step === 1, 'a nudge is still; she comes closer'); teaseMouse(6, 3); run(1.7); ok(teaseNow()?.step === 2, 'and closer');
till(() => teaseNow()?.s === 'won'); ok(n.mood < 31 && teaseText() === DESK_TEASES.kiss.won, 'held still for 5 s: the kiss'); teasePress(); teasePress(); run(0.5); teasePress(); ok(!teaseNow(), 'a press after her last word: the raid');
n = on(2); till(() => teaseNow()!.s === 'do'); teaseMouse(30, 0); ok(!teaseNow() && n.mood >= 40, 'moving the mouse: the raid at once, nothing lost');
// Thursday
n = on(3); teaseHold(true); ok(!teaseNow()!.held, 'not before she has asked'); till(() => teaseNow()!.s === 'do'); teaseHold(true); run(4.9); ok(teaseNow()?.s === 'do', '4.9 s on her knee: not yet'); run(0.2); ok(teaseNow()?.s === 'won' && n.mood < 31, '5 s: her last word'); teaseHold(false); ok(teaseNow()?.s === 'won', 'letting go after it breaks nothing');
n = on(3); till(() => teaseNow()!.s === 'do'); teaseHold(true); run(2); teaseHold(false); ok(!teaseNow() && n.mood >= 40, 'letting go early: the raid at once, nothing lost');
n = on(3); teaseBreak(); ok(!teaseNow(), 'Esc works from the first word');
// what holds and what doesn't
n = on(3); till(() => teaseNow()!.s === 'do'); teaseHold(true); const clock = n.clock, noise = n.noise, hp = n.enemies.reduce((a, e) => a + e.hp, 0), ev = n.apt.lastVisitEnd, cat = n.catches; n.floorLoot.push({ x: 1, t: 9, entry: { id: 'z', kind: 'item', item: { rarity: 'common' } } } as never); const lt = n.floorLoot[0].t;
run(3); ok(n.clock > clock && n.enemies.reduce((a, e) => a + e.hp, 0) < hp, 'the clock and the raid run on under her'); noiseAdd(30); ok(n.noise <= noise && n.catches === cat && n.visit.stage === 'idle' && n.apt.lastVisitEnd === ev, 'no Noise, no visit, no catch'); ok(n.floorLoot[0].t === lt, 'a drop waits on the floor');
ok(!realLifeFree() && !!tutorialBlocked(), 'nothing else asks for him, no step over her'); n.fallen = { kind: 'wipe' } as never; updateDeskTease(DT); ok(!teaseNow(), 'the party falls: she lets him go');
n = on(1); S.g.realLifeOff = true; n.deskTease = null; S.g.teased = []; run(0.3); ok(!teaseNow(), 'real life off (dev): nobody comes');
ok(Object.values(DESK_TEASES).every(d => [...d.ask, d.won, d.lost, d.after].every(l => !/[—–]/.test(l))), 'no dashes in her lines');
console.log(bad ? `${bad} FAILED` : 'PASS'); process.exit(bad ? 1 : 0);
