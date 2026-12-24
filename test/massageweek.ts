// When she asks for his hands, and what it pays (claude/loot-night-massage.md §4, #623), through the game's own steps: Tuesday's hour, never on the stolen mouse, never in what it must not break into, once a save, ignored for
// nothing; Saturday's wine near the start of her first bath, the bath waiting for him, the towel after it; the hour without a visit, the nap, Mood once. npx tsx test/massageweek.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { step } from '../src/core/loop';
import { startNight } from '../src/systems/night';
import { enterDungeon } from '../src/systems/dungeon';
import { rubNow, rubKey, rubLeave, setRubFoot } from '../src/systems/massage';
import { setRubReady, rubTonight, rubQuiet, rubFits } from '../src/systems/massageweek';
import { setTeaseReady, teaseNow } from '../src/systems/desktease';
import { takeAsk, startAsk } from '../src/systems/asks';
import { noiseAdd } from '../src/systems/noise';
import { maxHp } from '../src/systems/stats';
import { floorFights } from '../src/systems/curios';
import { RUB } from '../src/data/massage';
let bad = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const up = () => { for (const h of S.g.heroes) if (!h.downed) h.hp = maxHp(h); };   // the party stays on its feet
const DT = 1 / 60, run = (s: number, f?: () => void) => { for (let t = 0; t < s && S.g.night; t += DT) { up(); f?.(); step(DT); } }, till = (f: () => boolean, s = 60) => { let t = 0; while (!f() && t < s) { up(); step(DT); t += DT; } return f(); };
setRubFoot(() => true); setTeaseReady(() => true);
const freeze = () => { for (const h of S.g.heroes) h.hp = maxHp(h); for (const e of N().enemies) { e.maxHp = 1e7; e.hp = 0.7e7; } };
/** A night in the middle of a normal fight, enemies that don't die, the phone and the dog quiet. */
function fight(day: number, clock: number, spent: { teased?: any[]; rubbed?: any[] } = {}) {
  S.g = initialState(); S.g.day = day; Object.assign(S.g, spent); startNight(); S.g.howto = false; S.g.voice = null; enterDungeon(1); const n = N(); till(() => n.phase === 'battle' && n.enemies.some(e => e.hp > 0), 40);
  n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.lastDemand = -99; n.tease.left = 0; freeze(); n.clock = clock; return n;
}
const boss = (on: boolean) => { const n = N(); n.floor = on ? T.CHECKPOINT_EVERY : 1; n.battleIdx = on ? floorFights() - 1 : 0; };
const bed = () => { const a = N().apt; Object.assign(a, { activity: 'phone', room: 'bedroom', moving: 0, asleep: false, t: 60, dur: 60, cued: false }); a.lastVisitEnd = 1e9; };
const Q = T.RUB_BED_FROM;
let n = fight(1, Q - 3, { teased: ['mouse'] }); bed(); run(1); ok(!n.herAsk, 'not before 21:45'); n.clock = Q; bed(); run(0.1); ok(n.herAsk?.kind === 'feet' && S.g.rubbed?.[0] === 'bed', '21:45, in a fight, she is in the bedroom: "Babe? My feet are dying."');
run(3); takeAsk(); ok(rubNow()?.scene === 'bed' && !n.pre, '"Coming.": he is with her at once'); const mood = (n.mood = 40); rubLeave(); run(1); ok(!rubNow() && n.mood >= mood - 1 && !rubQuiet(), 'he leaves: nothing gained, nothing lost'); n.clock = Q + 20; bed(); run(1); ok(!n.herAsk && rubTonight() === null, 'once a save');
n = fight(1, Q, { teased: ['mouse'] }); bed(); run(0.1); const m0 = n.mood; run(T.ASK_SEC + 4); ok(!n.herAsk && !n.rub && n.visit.stage === 'idle' && n.mood <= m0 + 1, 'ignored: "Never mind.", no visit, no Mood');
n = fight(1, Q, { teased: ['mouse'] }); Object.assign(n.apt, { activity: 'kitchen', room: 'kitchen', moving: 0, t: 0.1, cued: true, lastVisitEnd: n.threat, calm: 5 }); freeze(); till(() => !!n.herAsk, 20); ok(n.apt.room === 'bedroom' && n.herAsk?.kind === 'feet', 'elsewhere: next she goes to the bedroom, then calls');
// never on the stolen mouse
n = fight(1, T.TEASE_DESK_FROM); run(0.2); ok(teaseNow()?.id === 'mouse', 'Tuesday 20:20: the mouse'); n.deskTease = null; n.teaseEnd = Q - 5; n.clock = Q; bed(); n.lastDemand = -99; run(1); ok(!n.herAsk, 'the mouse ended at 21:40: not at 21:45'); n.clock = Q + 16; bed(); run(0.2); ok(n.herAsk?.kind === 'feet', '...but 20 minutes after it');
setTeaseReady(() => false); n = fight(1, Q); bed(); run(1); ok(!n.herAsk, 'the mouse has not come yet: she waits for it'); n.clock = T.RUB_BED_TO - 19; bed(); run(0.2); ok(n.herAsk?.kind === 'feet', '...till 22:40'); n = fight(1, T.RUB_BED_TO, { teased: ['mouse'] }); bed(); run(1); ok(!n.herAsk, 'not after 23:00'); setTeaseReady(() => true);
for (const [d, s] of [[0, null], [1, 'bed'], [2, null], [5, 'bath'], [6, null]] as const) { S.g.day = d; S.g.rubbed = []; ok(rubTonight() === s, `day ${d}: ${s}`); } setRubReady(() => false); S.g.day = 1; ok(rubTonight() === null, 'without its pictures: never'); setRubReady(() => true);
// what stops her
const stops: [string, () => void][] = [['Excel', () => { N().monitor = 'excel'; }], ['a visit', () => { N().visit.stage = 'hall'; }], ['the phone', () => { N().interrupts.push({ kind: 'mom' } as any); }], ['Goblin Fuel', () => { N().game = { kind: 'monster' } as any; }], ['a wipe', () => { N().fallen = { t: 0 } as any; }], ['a boss fight', () => boss(true)]];
for (const [what, f] of stops) { n = fight(5, 22 * 60); ok(rubFits(), 'Saturday, a fight: it fits'); f(); ok(!rubFits(), `not in ${what}`); }
// Saturday
const bath = () => { const a = N().apt; Object.assign(a, { activity: 'bath', room: 'bathroom', moving: 0, asleep: false, t: 70, dur: 70, cued: false, ajar: false, towelAsk: true, rubWine: true, wineAt: 62 }); };
n = fight(5, 22 * 60); bath(); run(5); ok(!n.herAsk, 'she gets in'); run(5); ok(n.herAsk?.kind === 'wine' && !!n.herAsk.rub, 'near the start of the bath: the wine');
n = fight(5, 22 * 60); bath(); boss(true); run(100, () => { freeze(); }); ok(!n.herAsk && n.apt.activity === 'bath' && n.apt.t >= T.RUB_BATH_HOLD_SEC - 1, 'a boss: she waits in the bath'); boss(false); run(0.2); ok(n.herAsk?.kind === 'wine', '...and asks when he is free');
run(3); const gw = S.g.goodwill; takeAsk(); ok(rubNow()?.mode === 'wine', 'he brings it: she has her hand out'); run(1); rubKey(); ok(S.g.goodwill === Math.min(100, gw + T.ASK_GOODWILL), 'the glass: the wine\'s Goodwill as built'); const at = n.apt.t; n.mood = 40;
till(() => rubNow()?.mode === 'ask', 6); run(0.6); rubKey(); till(() => rubNow()?.mode === 'play', 5); { const r = rubNow()!; r.spots.forEach(q => { q.p = 1; q.done = true; }); r.n = 3; r.react = 'release'; r.rt = 1.4; } let visits = 0; till(() => !rubNow(), 30); ok(Math.abs(n.apt.t - at) < 0.1, 'her bath stood still while he was with her'); ok(n.mood <= 40 - T.RUB_MOOD + 1 && n.mood >= 40 - T.RUB_MOOD - 1, `Mood better by ${T.RUB_MOOD}`); ok(rubQuiet(), 'an hour of quiet');
n.lastDemand = -99; till(() => n.herAsk?.kind === 'towel', 90); ok(n.herAsk?.kind === 'towel', 'and at the end of that bath: "Babe, towel!"'); run(3); takeAsk(); till(() => !n.pre, 20);
const end = n.apt.quietTo!; n.tease.left = 2; n.tease.next = 0; while (N().clock < end - 1) { freeze(); n.apt.forceDoor = true; noiseAdd(3, 'kick' as any); step(DT); if (N().visit.stage !== 'idle') { visits++; break; } } ok(visits === 0, 'loud, forced, teased: nobody comes for that hour');
n.apt.forceDoor = true; n.apt.t = 0; till(() => n.visit.stage !== 'idle', 200); ok(n.visit.stage !== 'idle', 'after it she comes again');
// Tuesday's nap
n = fight(1, Q, { teased: ['mouse'] }); bed(); run(0.1); run(3); takeAsk(); n.mood = 40; run(0.6); rubKey(); till(() => rubNow()?.mode === 'play', 5); { const r = rubNow()!; r.spots.forEach(q => { q.p = 1; q.done = true; }); r.n = 3; r.react = 'release'; r.rt = 1.4; } till(() => !rubNow(), 30); ok(n.apt.asleep && !!n.apt.nap && n.apt.room === 'bedroom', 'the bedroom: she is asleep'); noiseAdd(200, 'kick' as any); run(2); ok(n.apt.asleep && n.apt.wake === 0, 'nothing wakes her'); n.clock = n.apt.quietTo!; run(0.1); ok(!n.apt.asleep && n.apt.room === 'bedroom' && !n.apt.nap, 'an hour later she is up again');
ok(!!RUB.bath && !!RUB.bed, 'both scenes'); void startAsk; console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
