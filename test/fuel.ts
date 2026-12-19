// Goblin Fuel as a rush with a bill (the fuel rush F2, #484; claude/loot-night-fuel-rush.md §2): rooms tick only in the dungeon, when a
// room is left; a boss fight is one room; chained bills add; the multiplier counts the night's cans; a can in a crash ends it and its
// rooms join the bill; under 60% no rush but the can counts; Tiredness to 0 and capped at 100; the 4th can knocks him out before the pour.
// Run: npx tsx test/fuel.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { updateApartment } from '../src/systems/apartment';
import { openMonster, monsterDrawerOpen, monsterPlaced, monsterOpenCan, monsterCough, monsterClank } from '../src/systems/monster';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { fuel, fuelDrank, fuelRoomLeft, inRush, inCrash, fuelAttackMult, fuelCdRate, billMult, setRushOnBosses, setRushAttackMult } from '../src/systems/fuel';
import { roomDone } from '../src/systems/curios';
import { speedMult, updateTired } from '../src/systems/tired';
import { tickCooldowns } from '../src/systems/battle';
import { step } from '../src/core/loop';
import { travelToDungeon } from '../src/systems/dungeon';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const night = (day = 4) => { S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; return n; };

// the rush: a full pour, Tiredness to 0, the party's speed and the cooldowns
let n = night(); n.tired = 60;
ok(fuelDrank(0.9) === T.RUSH_ROOMS && n.tired === 0 && inRush(), `a full pour: ${T.RUSH_ROOMS} rooms of rush, Tiredness 0`);
ok(speedMult() === T.RUSH_ATTACK_MULT && Math.abs(fuelCdRate() - 1 / T.RUSH_CD_MULT) < 1e-9, `the party attacks x${T.RUSH_ATTACK_MULT}, cooldowns run 1 / ${T.RUSH_CD_MULT}`);
S.g.heroes[0].cd = [0, 6, 6, 0]; tickCooldowns(1); ok(Math.abs(S.g.heroes[0].cd[1] - (6 - 1 / T.RUSH_CD_MULT)) < 1e-9, 'a skill\'s cooldown: one second takes 1 / 0.6 s off');
// rooms: only when one is left (the dungeon's rooms); town and maps never call it
for (let i = 0; i < T.RUSH_ROOMS - 1; i++) fuelRoomLeft();
ok(fuel().rush === 1 && !inCrash(), 'four rooms left: one room of rush to go, no crash yet');
n.tired = 10; fuelRoomLeft();
ok(!inRush() && fuel().crash === T.CRASH_ROOMS && n.tired === 10 + T.CRASH_TIRED, `the rush's last room: the bill lands, ${T.CRASH_ROOMS} rooms of crash, Tiredness +${T.CRASH_TIRED}`);
ok(speedMult() === T.CRASH_MULT && fuelCdRate() === 1, `the crash: attack x${T.CRASH_MULT}, cooldowns as usual`);
fuelRoomLeft(); fuelRoomLeft(); ok(!inCrash() && speedMult() === 1, 'two rooms: the crash is over');
// a half pour, a can under 60% (no rush, it counts)
n = night(); ok(fuelDrank(0.7) === T.RUSH_ROOMS_HALF, `a half pour: ${T.RUSH_ROOMS_HALF} rooms`);
n = night(); n.tired = 40; ok(fuelDrank(0.4) === 0 && !inRush() && fuel().cans === 1 && n.tired === 40 && fuel().billTired === 0, 'under 60%: no rush, no bill, Tiredness as it was, the can still counts');
// the multiplier counts the night's cans, chained or not
n = night(); fuelDrank(0.9); for (let i = 0; i < T.RUSH_ROOMS; i++) fuelRoomLeft(); for (let i = 0; i < T.CRASH_ROOMS; i++) fuelRoomLeft();
n.tired = 0; fuelDrank(0.9); for (let i = 0; i < T.RUSH_ROOMS; i++) fuelRoomLeft();
ok(fuel().crash === T.CRASH_ROOMS * 2 && n.tired === T.CRASH_TIRED * 2, `the 2nd can tonight, hours later: its bill x2 (${T.CRASH_TIRED * 2} Tiredness, ${T.CRASH_ROOMS * 2} rooms)`);
ok(billMult(0) === 1 && billMult(1) === 2 && billMult(2) === 4, 'the multipliers: x1, x2, x4');
// chained: a can in a rush restarts it; the bills add and land together
n = night(); fuelDrank(0.9); fuelRoomLeft(); fuelRoomLeft(); fuelDrank(0.9);
ok(fuel().rush === T.RUSH_ROOMS && fuel().billTired === T.CRASH_TIRED * 3 && fuel().billCrash === T.CRASH_ROOMS * 3, 'chained in a rush: the rush back to full length (never stacked), the bills add (x1 + x2)');
n.tired = 0; for (let i = 0; i < T.RUSH_ROOMS; i++) fuelRoomLeft();
ok(fuel().crash === T.CRASH_ROOMS * 3 && n.tired === T.CRASH_TIRED * 3, 'and they land together when the last rush ends');
// a can in a crash ends it; the unpaid crash joins the bill
n = night(); fuelDrank(0.9); for (let i = 0; i < T.RUSH_ROOMS; i++) fuelRoomLeft(); fuelRoomLeft();
const left = fuel().crash; fuelDrank(0.9);
ok(!inCrash() && inRush() && fuel().billCrash === left + T.CRASH_ROOMS * 2, `a can in a crash: the crash ends, its ${left} unpaid room(s) join the new bill`);
// Tiredness capped at 100: the 3rd can's bill alone fills it
n = night(); fuelDrank(0.9); fuelDrank(0.9); fuelDrank(0.9); n.tired = 30; for (let i = 0; i < T.RUSH_ROOMS; i++) fuelRoomLeft();
ok(n.tired === 100, 'three chained cans: Tiredness capped at 100');
// rooms tick in the dungeon only: 60 s in town spend nothing; 60 s of fights in the dungeon spend rooms
n = night(); n.interrupts = []; S.g.realLifeOff = true; fuelDrank(0.9); n.location = 'town';
for (let i = 0; i < 60 * 60; i++) step(1 / 60);
ok(fuel().rush === T.RUSH_ROOMS, `60 s in town: the rush still ${fuel().rush} rooms`);
travelToDungeon(); S.g.heroes.forEach(h => { h.level = 20; }); for (let i = 0; i < 60 * 120; i++) step(1 / 60);
ok(fuel().rush < T.RUSH_ROOMS, `two minutes in the dungeon: the fights spent rooms (${fuel().rush} left)`);
// a boss fight is one room; a stop counts once, when left
n = night(); n.rooms = [{ t: 'pack' }, { t: 'curio', gap: 1 }, { t: 'boss' }]; fuelDrank(0.9);
roomDone('curio', 1); roomDone('curio', 1); ok(fuel().rush === T.RUSH_ROOMS - 1, 'a curio room left: one room, and only once');
// the 4th can: he faints before the pour, the night ends as Sleep with dawn's debt
n = night(); S.g.monsters = 5; S.g.sleepDebt = 0; fuelDrank(0.9); fuelDrank(0.9); fuelDrank(0.9);
const cans = S.g.monsters; openMonster();
ok(!S.g.night?.game && S.g.monsters === cans && S.g.screen !== 'night', `the 4th can: no pour (${S.g.monsters} cans still in the drawer), the night is over (${S.g.screen})`);
ok(S.g.sleepDebt === T.SLEEP_DEBT_MAX, `sleep debt as for dawn (${S.g.sleepDebt})`);

// a boss fight pauses the drink while RUSH_ON_BOSSES is off (Paweł 12-19, a switch for the playtest), and spends no room
n = night(); fuelDrank(0.9); n.location = 'dungeon'; n.phase = 'battle'; n.curioFight = false;
n.enemies = [{ boss: true, hp: 100, maxHp: 100 } as never];
ok(T.RUSH_ON_BOSSES === false && fuelAttackMult() === 1 && fuelCdRate() === 1 && inRush(), 'off by default: in a boss fight the rush gives nothing, and it is still there');
fuelRoomLeft(true); ok(fuel().rush === T.RUSH_ROOMS, 'the boss\'s room spends nothing');
n.enemies = [{ boss: false, hp: 100, maxHp: 100 } as never];
ok(fuelAttackMult() === T.RUSH_ATTACK_MULT, 'the next fight: the rush again');
setRushOnBosses(true); n.enemies = [{ boss: true, hp: 100, maxHp: 100 } as never];
ok(fuelAttackMult() === T.RUSH_ATTACK_MULT, 'the switch on: the rush works on the boss');
fuelRoomLeft(true); ok(fuel().rush === T.RUSH_ROOMS - 1, 'and his room counts');
setRushOnBosses(false);
// the swing fits the gap (only a rush gets there): x1 and x1.5 keep 0.42 s, x2 shortens it
{ const fits = (m: number) => { n = night(); S.g.realLifeOff = true; travelToDungeon(); setRushAttackMult(Math.max(1.25, m)); if (m > 1) fuelDrank(0.9);
    const lens: number[] = []; for (let i = 0; i < 60 * 30; i++) { step(1 / 60); for (const h of S.g.heroes) if (h.swing && h.swingLen && Math.abs(h.swing - h.swingLen) < 1e-9) lens.push(h.swingLen); }
    setRushAttackMult(T.RUSH_ATTACK_MULT); return lens; };
  const x1 = fits(1), x2 = fits(2);
  ok(x1.length > 0 && x1.every(l => l === T.SWING_SEC), `no rush: every swing ${T.SWING_SEC} s (${x1.length})`);
  ok(x2.some(l => l < T.SWING_SEC), `x2: some swings shorter (shortest ${Math.min(...x2).toFixed(2)} s)`); }

// F3 (#485): her door rolls have no Tiredness term: the same dice give the same doors at Tired 0 and 100
{ const doors = (tired: number) => { let seed = 7; const keep = Math.random; Math.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const m = night(2); m.tired = tired; const out: number[] = [];
    for (let i = 0; i < 20000; i++) { m.tired = tired; m.threat += 0.1; const r = updateApartment(0.1); if (r === 'door') { out.push(i); m.apt.room = 'living'; m.apt.t = 30; } }
    Math.random = keep; return out; };
  const a = doors(0), b = doors(100); ok(a.length > 3 && JSON.stringify(a) === JSON.stringify(b), `her door rolls ignore Tiredness (${a.length} doors at 0, ${b.length} at 100, the same steps)`); }
// F3: at Tired 90+ microsleeps come twice as often (the countdown runs at x2)
{ const m = night(2); m.tired = 95; m.blink = { state: 'open', lid: 0, nextIn: 10 }; updateTired(1, 0); const w = 10 - m.blink.nextIn;
  const k = night(2); k.tired = 60; k.blink = { state: 'open', lid: 0, nextIn: 10 }; updateTired(1, 0); const s = 10 - k.blink.nextIn;
  ok(Math.abs(w - 2 * s) < 1e-6 && s > 0, `Tired 95: the microsleep countdown runs ${w.toFixed(2)} a second, Tired 60: ${s.toFixed(2)}`); }
// F3: the break makes no Noise (opening, a cough, a clank), awake or asleep
{ const m = night(2); S.g.monsters = 3; openMonster(); monsterDrawerOpen(); monsterPlaced(); const n0 = m.noise;
  monsterOpenCan(); monsterCough(); monsterClank(1); monsterClank(0.9);
  ok(m.noise === n0 && n0 === 0, `the break adds no Noise (${m.noise})`);
  const z = night(4); z.apt.asleep = true; S.g.monsters = 3; openMonster(); monsterDrawerOpen(); monsterPlaced(); monsterOpenCan(); monsterCough(); monsterClank(1);
  ok(z.apt.wake === 0, `asleep, it wakes nothing (${z.apt.wake})`); }

if (fails) { console.log(`${fails} FAILED`); process.exit(1); } else console.log('PASS');
