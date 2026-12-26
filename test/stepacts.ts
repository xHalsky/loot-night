// A do step is only up while its action works (#651; claude/loot-night-step-traps.md). (1) Over the whole registry: every do step has its check
// (systems/stepacts.ts); while the check says no it never opens and the game runs on; it opens when the check says yes; a check that turns to no
// closes it unbanked, and it comes back. (2) Each step for real: the state that refuses its action keeps it shut, the state that allows it opens it,
// and doing the thing ends and banks it. (3) The wind-up: what is castable, picked as it opens. Run: npx tsx test/stepacts.ts
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState, type Night } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { TUT } from '../src/data/tutorial';
import { setTutLive, setTutWatch, tut, tutCur, tutScale, tutWords, updateTutorial, tutReset, banked, stepKind, stepActOf, tutLog, tutDid, queue } from '../src/systems/tutorial';
import '../src/systems/tutwatch';
import { queueAbility, castRefusal } from '../src/systems/battle';
import { genItem, takeDrop } from '../src/systems/loot';
import { equipItemOn } from '../src/systems/bag';
import { altTab } from '../src/systems/excel';
import { openPhone, togglePhoneDown } from '../src/systems/interrupts';
import { startPre } from '../src/systems/preemptive';
import { openCathedral } from '../src/systems/gate';
import { choosePath } from '../src/systems/dungeon';
import { tpStart } from '../src/systems/townportal';
import { openPicks } from '../src/systems/picks';
import { swapHeroes } from '../src/systems/positions';
import { toggleHeadset } from '../src/systems/apartment';
import { hideCans, takePlate, cuddleAnswer, chatAnswer } from '../src/systems/visits';
import { takeAsk } from '../src/systems/asks';
import { setPeeking } from '../src/systems/peek';
import { q4Key, q4CanType } from '../src/systems/q4';

let fails = 0;
const ok = (c: boolean, msg: string) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + msg); };
const run = (sec: number) => { for (let i = 0; i < Math.round(sec * 20); i++) updateTutorial(0.05); };
const cur = () => tutCur()?.id ?? '';
setTutLive(true); setTutWatch(() => {});   // the moments come from the calls below only
const DO = Object.keys(TUT).filter(id => stepKind(id) === 'do' && !TUT[id].noBank);
/** A week-one Saturday with everything on: the raid on screen, the screen clear for long enough. */
function night(day = 5): Night {
  S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; S.g.voice = null; S.g.paused = false; tutReset();
  const n = N(); n.turn = undefined; n.note = null as never; n.location = 'dungeon'; n.phase = 'walk'; n.enemies = []; n.floorLoot = []; n.apt.lastVisitEnd = 1e9; n.monitor = 'rpg'; n.monitorOff = 0; n.headset = false; n.interrupts = []; n.pre = null; n.game = null; n.action = 'none'; n.phoneDown = 0;
  queue.length = 0; run(T.TUT_AFTER_SCENE_SEC + T.STEP_GAP_SEC + 0.2); return n;
}
const foe = (defId = 'imp') => ({ uid: 1 + Math.floor(Math.random() * 1e6), defId, hp: 500, maxHp: 500, wind: 0, marks: {}, dmg: 1 }) as any;
const fight = (n: Night) => { n.phase = 'battle'; n.enemies = [foe()]; };
const slam = (n: Night) => { n.phase = 'battle'; n.enemies = [Object.assign(foe('bailiff'), { wind: T.BOSS_WINDUP_SEC, windMax: T.BOSS_WINDUP_SEC })]; };
const at = (id: string) => S.g.heroes.findIndex(h => h.id === id);
const visit = (n: Night, o: object) => Object.assign(n.visit, { stage: 'in', result: '', t: 99, checked: true }, o);
const fullBag = () => { while (S.g.bag.length < S.g.bagSize) S.g.bag.push({ kind: 'feather', id: 'f' + S.g.bag.length } as any); };

// ---- 1. the whole registry
const missing = DO.filter(id => !stepActOf(id));
ok(!missing.length, `every do step has its check: ${DO.length} steps (${missing.join(' ') || 'none missing'})`);
let shut = 0, open = 0, stops = 0, back = 0;
for (const id of DO) {
  const act = stepActOf(id); if (!act) continue;
  const n = night(), real = { ...act }; let can = false;
  act.can = () => can; act.pick = undefined;
  const { tutTestsOf } = await import('../src/systems/tutorial'), te = tutTestsOf(id), was = te ? { ...te } : null;
  if (te) { te.valid = () => true; te.done = () => false; }   // its moment is on and nothing is done yet
  if (TUT[id].game) n.game = null;
  tut(id, 'x'); run(3); if (cur() !== id && tutScale() === 1) shut++; else ok(false, `${id}: open (or the game paused) while its action would be refused`);
  can = true; run(0.2); if (cur() === id) open++; else ok(false, `${id}: does not open once its action works (${cur() || 'nothing up'})`);
  can = false; run(0.1); if (cur() !== id && !banked(id) && tutScale() === 1) stops++; else ok(false, `${id}: still up, or banked, after its action stopped working`);
  can = true; run(T.STEP_GAP_SEC + 0.3); if (cur() === id) back++; else ok(false, `${id}: does not come back while its moment lasts`);
  Object.assign(act, real); if (te && was) { te.valid = was.valid; te.done = was.done; }
}
ok(shut === DO.length && open === DO.length && stops === DO.length && back === DO.length, `each of the ${DO.length}: shut while refused (${shut}), opens when it works (${open}), closes unbanked when it stops (${stops}), comes back (${back})`);

// ---- 2. each for real: [step, what refuses it, the state it works in, doing it]
type Case = { id: string; day?: number; set: (n: Night) => string | void; no: Record<string, (n: Night) => void>; act: (n: Night, arg: string) => void };
const item = () => { const it = genItem(1, 3); it.identified = true; it.slot = 'weapon'; it.cls = S.g.heroes[0].id as never; return it; };
const PRE = (n: Night) => { n.pre = { id: 'text', stage: 'doing', t: 2, max: 2, away: false, withHer: false, mult: 1, outcome: 'ok' } as never; n.action = 'pre'; };
const SWITCH = (n: Night) => { n.switching = { to: 'excel', t: 1, max: 1.5 } as never; };
const CASES: Case[] = [
  { id: 'portal', set: n => { n.location = 'town'; n.gate = null; }, no: { 'the walk home': n => { n.fallen = {} as never; } }, act: () => openCathedral() },
  { id: 'skills', set: fight, no: { cooldown: () => { S.g.heroes[at('knight')].cd[1] = 3; }, 'changing places': () => { S.g.heroes[at('knight')].moving = 1; }, 'hands busy': PRE, 'monitor off': n => { n.monitorOff = 3; }, 'no enemy': n => { n.enemies[0].hp = 0; } }, act: () => queueAbility(at('knight'), 1) },
  { id: 'keys', set: fight, no: { 'all changing places': () => S.g.heroes.forEach(h => { h.moving = 1; }), 'monitor off': n => { n.monitorOff = 3; }, 'hands busy': PRE }, act: (n, a) => queueAbility(at(a.split(',')[0]), 1) },
  { id: 'loot', set: n => { n.floorLoot = [{ entry: { kind: 'item', id: 'a', item: item() }, x: 100, t: 5 } as never]; return 'a'; }, no: { 'a full bag': fullBag }, act: () => { takeDrop('a'); } },
  { id: 'hold', set: n => { n.floorLoot = [{ entry: { kind: 'item', id: 'a', item: item() }, x: 100, t: 5, hold: { left: 9, max: 9, tick: 1 } } as never]; return 'a'; }, no: { 'a full bag': fullBag }, act: () => { takeDrop('a'); } },
  { id: 'gear', set: n => { const it = item(), old = item(); S.g.heroes[0].gear.weapon = old; n.heroTab = 0; S.g.bag.push({ kind: 'item', id: it.id, item: it }); return it.id; }, no: { unidentified: () => { const e = S.g.bag.at(-1) as any; e.item.identified = false; } }, act: (n, a) => { equipItemOn(a, 0); } },   // over a worn piece
  { id: 'path', set: n => { n.phase = 'mapChoice'; n.paths = [{}, {}] as never; }, no: { 'the portal is under way': n => { n.phase = 'walk'; } }, act: () => choosePath(0) },
  { id: 'home', set: n => { n.phase = 'mapChoice'; n.paths = [{}, {}] as never; n.run = { ...(n.run ?? {}), oath: false } as never; }, no: { "the Pilgrim's oath": n => { n.run = { ...(n.run ?? {}), oath: true } as never; } }, act: () => tpStart() },
  { id: 'picks', set: n => { n.run = { ...(n.run ?? {}), rp: { waiting: 1, earned: 1, open: false, taken: [], kills: 0, offer: ['a', 'b', 'c'] } } as never; }, no: { 'the floor map': n => { n.phase = 'mapChoice'; }, 'monitor off': n => { n.monitorOff = 3; } }, act: () => { openPicks(); } },
  { id: 'zone', set: () => 'rogue', no: { 'still changing places': () => { S.g.heroes[at('rogue')].moving = 1; } }, act: () => swapHeroes(at('rogue'), at('mage')) },
  { id: 'steps', set: n => { visit(n, { stage: 'far', kind: 'peek' }); }, no: { 'mid switch': n => { n.monitor = 'excel'; n.switching = { to: 'rpg', t: 1, max: 1.5 } as never; }, 'hands busy': PRE }, act: () => altTab() },
  { id: 'chatTab', set: n => { visit(n, { stage: 'hall', kind: 'chat' }); }, no: { 'hands busy': PRE }, act: () => altTab() },
  { id: 'back', set: n => { n.monitor = 'excel'; }, no: { 'hands busy': PRE }, act: () => altTab() },
  { id: 'clear', set: n => { n.monitor = 'excel'; }, no: { 'hands busy': PRE }, act: () => altTab() },
  { id: 'cover', set: n => { n.monitor = 'excel'; }, no: { 'mid switch': n => { n.switching = { to: 'rpg', t: 1, max: 1.5 } as never; }, 'the month full': () => { for (let i = 0; i < 400 && q4CanType(); i++) q4Key('5', false, false); } }, act: () => { for (let i = 0; i < 60 && !banked('cover'); i++) { q4Key('5', false, false); run(0.05); } } },
  { id: 'headset', set: () => {}, no: { 'hands busy': PRE, 'mid switch': SWITCH }, act: () => toggleHeadset() },
  { id: 'chatHs', set: n => { n.headset = true; n.monitor = 'excel'; visit(n, { stage: 'hall', kind: 'chat' }); }, no: { 'mid switch': SWITCH, 'hands busy': PRE }, act: () => toggleHeadset() },
  { id: 'chat', set: n => { n.monitor = 'excel'; visit(n, { kind: 'chat', result: 'chat', chat: { asked: 0, good: 0, bad: 0, q: 0, t: 9 } }); }, no: { 'her reaction': n => { (n.visit.chat as any).react = { t: 1 }; } }, act: () => chatAnswer(0) },
  { id: 'snack', set: n => { visit(n, { kind: 'snack', result: 'offer' }); }, no: {}, act: () => takePlate() },
  { id: 'cans', set: n => { S.g.monsters = 3; n.cansHidden = false; visit(n, { stage: 'hall', kind: 'snack' }); }, no: { 'mid switch': SWITCH, 'hands busy': PRE }, act: () => { hideCans(); } },
  { id: 'cuddle', set: n => { visit(n, { kind: 'cuddle', result: 'ask' }); }, no: {}, act: () => cuddleAnswer(true) },
  { id: 'towel', set: n => { n.herAsk = { kind: 'towel', t: 9, max: 9 } as never; }, no: { 'mid switch': SWITCH, 'hands busy': PRE }, act: () => takeAsk() },
  { id: 'phone', set: () => {}, no: { 'face down': () => togglePhoneDown() }, act: () => openPhone() },
  { id: 'shop', set: () => {}, no: { 'face down': () => togglePhoneDown(), 'a call waiting': n => { n.interrupts = [{ kind: 'mom', t: 9, max: 9 }] as never; } }, act: n => { openPhone(); n.phApp = 'shop' as never; } },
  { id: 'text', set: () => {}, no: { 'she is coming': n => { visit(n, { stage: 'far', kind: 'peek' }); }, 'face down': () => togglePhoneDown(), 'a call waiting': n => { n.interrupts = [{ kind: 'mom', t: 9, max: 9 }] as never; } }, act: () => startPre('text') },
  { id: 'fuel', set: n => { fight(n); S.g.monsters = 3; }, no: { 'hands busy': PRE }, act: () => tutDid('fuel') },
  { id: 'lean1', set: n => { n.apt.activity = 'tv'; }, no: {}, act: () => setPeeking(true) },
];
for (const c of CASES) {
  for (const [why, block] of Object.entries(c.no)) {
    const n = night(c.day), arg = c.set(n) || ''; block(n); tut(c.id, arg); run(1.5);
    ok(cur() !== c.id && tutScale() === 1 && !banked(c.id), `${c.id}, ${why}: no step, the game runs on, not banked`);
  }
  const n = night(c.day), arg = c.set(n) || ''; tut(c.id, arg); run(0.3);
  if (cur() !== c.id) { ok(false, `${c.id}: did not open (${JSON.stringify(tutLog.slice(-1))}, due ${queue.map(q => q.id)}, can ${stepActOf(c.id)!.can(arg)})`); continue; }
  c.act(n, tutCur()!.arg); run(0.2);
  ok(cur() !== c.id && banked(c.id), `${c.id}: opens, and doing it ends and banks it`);
}

// ---- 3. the wind-up
{
  let n = night(); slam(n); tut('windup'); run(0.2);
  ok(cur() === 'windup' && tutCur()!.arg === 'knight,1' && tutScale() === 0, 'a SMASH, Bash ready: the step, on Bash');
  queueAbility(at('knight'), 1); run(0.2); ok(banked('windup') && cur() === '', 'Bash ends and banks it');
  n = night(); slam(n); const K = () => S.g.heroes[at('knight')]; K().cd[1] = 2; tut('windup'); run(1); ok(cur() === '' && tutScale() === 1, 'Bash on cooldown: no step, the game runs on');
  K().cd[1] = 0; n.enemies[0].wind = 1; run(0.1); ok(cur() === 'windup' && castRefusal(K(), 1) === null, '...ready before the bar fills: it opens then, and 1 works');
  queueAbility(at('knight'), 1); run(0.2); ok(banked('windup'), '...and Bash banks it');
  n = night(); slam(n); n.enemies[0].braced = true; tut('windup'); run(1); ok(cur() === '' && !banked('windup'), 'a braced boss with only Bash owned: no step');
  for (const [id, slot] of [['knight', 2], ['healer', 2]] as const) {
    n = night(); S.g.trees = { ...S.g.trees, [id]: ['g1', 'g2', 's2'] }; slam(n); n.enemies[0].braced = true; tut('windup'); run(0.2);
    ok(cur() === 'windup' && tutCur()!.arg === `${id},${slot}`, `a braced boss, ${id === 'knight' ? 'Taunt' : 'Ward'} owned: the step asks for it (${tutCur()?.arg})`);
    queueAbility(at(id), slot); run(0.2); ok(banked('windup') && cur() === '', '...the cast ends and banks it');
  }
  n = night(); S.g.trees = { ...S.g.trees, knight: ['g1', 'g2', 's2'] }; slam(n); K().cd[1] = 5; tut('windup'); run(0.2); ok(tutCur()?.arg === 'knight,2', 'Bash on cooldown, Taunt ready: Taunt');
  n = night(); slam(n); K().moving = 1; tut('windup'); run(0.5); ok(cur() === '', 'Dutch changing places: no step');
  n = night(); fight(n); n.enemies = [Object.assign(foe('bailiff'), { wind: 0 })]; tut('windup'); run(0.3); ok(cur() === '' && !queue.some(q => q.id === 'windup'), 'the bar has gone: its moment is over');
  n = night(); fullBag(); n.floorLoot = [{ entry: { kind: 'item', id: 'a', item: item() }, x: 100, t: 5, hold: { left: 20, max: 20, tick: 1 } } as never]; tut('hold', 'a'); run(9);
  ok(cur() === '' && tutScale() === 1, 'a rare drop on a full bag: no step for 9 s'); S.g.bag.pop(); run(0.2); ok(cur() === 'hold', '...he makes room while it still holds: the step comes'); ok(takeDrop('a') && (run(0.2), banked('hold')), '...the click takes it');
  void tutWords;
}
console.log(fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
