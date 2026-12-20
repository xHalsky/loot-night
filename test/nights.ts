// Off until its night (O3, #459; claude/loot-night-onboarding-route.md section 4): a system that belongs to a later night does not run unseen and
// is not drawn. Each id of the schedule's O3 list is off the night before its own and on from it; what it switches off is checked in the rules
// (the numbers, the roll, the plan), not only the picture.
// npx tsx test/nights.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { on } from '../src/systems/week';
import { abilityUnlocked, skillsOff, queueAbility } from '../src/systems/battle';
import { zoneOn, zoneLines } from '../src/systems/positions';
import { updateMeters } from '../src/systems/meters';
import { tryForgive, addGoodwill } from '../src/systems/goodwill';
import { rollShard } from '../src/systems/shard';
import { planCurios } from '../src/systems/curios';
import { genItem } from '../src/systems/loot';
import { buyNode, owns } from '../src/systems/tree';
import type { BagEntry } from '../src/core/state';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const night = (day: number) => { S.g = initialState(); S.g.day = day; S.g.realLifeOff = true; S.g.curiosSeen = ['shrine']; startNight(); S.g.howto = false; return N(); };

// the schedule: the night each id comes in
const FIRST: Record<string, number> = { partyKeys: 1, curios: 2, forge: 1, appraiser: 1, tree: 1, goodwill: 2, zones: 2, auction: 2, flow: 3, shard: 3 };
for (const [id, d] of Object.entries(FIRST)) {
  const days = T.NIGHT_SCHEDULE.map((p, i) => T.NIGHT_SCHEDULE.slice(0, i + 1).some(q => q.adds.includes(id)));
  ok(days.findIndex(x => x) === d, `${id}: first on ${T.NIGHT_SCHEDULE[d].day}`);
  for (const day of [d - 1, d]) if (day >= 0) { night(day); ok(on(id) === (day >= d), `${id}: ${on(id) ? 'on' : 'off'} on ${T.NIGHT_SCHEDULE[day].day}`); }
}
night(7); ok(Object.keys(FIRST).every(id => on(id)), 'week two: everything is on');

// the party's keys: Dutch alone on Monday; the others attack and have no slots
night(0);
const hero = (id: string) => S.g.heroes.find(h => h.id === id)!;
ok(!skillsOff(hero('knight')) && skillsOff(hero('rogue')) && skillsOff(hero('mage')) && skillsOff(hero('healer')), 'Monday: only Dutch has skill slots');
ok(abilityUnlocked(hero('knight'), 1), 'Monday: Dutch has his first skill');
ok(!abilityUnlocked(hero('rogue'), 1) && !abilityUnlocked(hero('healer'), 1), 'Monday: Hixx and Arkbishop have none');
{ const h = hero('rogue'); const cd = h.cd[1]; queueAbility(S.g.heroes.indexOf(h), 1, true); ok(h.cd[1] === cd && !h.queued, 'Monday: Hixx\'s key does nothing'); }
night(1); ok(S.g.heroes.every(h => !skillsOff(h)) && abilityUnlocked(hero('rogue'), 1), 'Tuesday: every hero has his first skill');

// the tree: its rule refuses a buy on Monday, not only its picture (#490)
for (const day of [0, 1]) { night(day).location = 'town'; S.g.mats = 1000; const got = buyNode('knight', 'g1'); const name = T.NIGHT_SCHEDULE[day].day;
  ok(got === (day >= 1) && owns('knight', 'g1') === (day >= 1) && (S.g.mats === 1000) === (day < 1), `${name}: a tree buy ${got ? 'goes through' : 'is refused, no Souls spent'}`); }

// front and back: no bonus and no bonus line before Wednesday
night(1);
ok(!S.g.heroes.some(h => ['front', 'back'].some(z => zoneOn(h.id, z as 'front'))), 'Tuesday: no front or back bonus is on');
ok(zoneLines(S.g.heroes[0]).every(l => !String(l[1]).startsWith('At the')), 'Tuesday: the hero card has no bonus lines');
night(2);
ok(S.g.heroes.some(h => zoneOn(h.id, 'front')) && zoneLines(S.g.heroes[0]).some(l => String(l[1]).startsWith('At the front')), 'Wednesday: the bonuses and their lines are on');

// Flow: nothing builds before Thursday
for (const day of [2, 3]) {
  const n = night(day); n.location = 'dungeon'; n.monitor = 'rpg'; n.action = 'none'; n.monitorOff = 0; n.flow = T.FLOW_MIN; n.switching = undefined as any;
  for (let i = 0; i < 600; i++) updateMeters(1 / 10);
  ok(day === 2 ? n.flow === T.FLOW_MIN : n.flow > T.FLOW_MIN + 0.5, `${T.NIGHT_SCHEDULE[day].day}: Flow after 60 s in the dungeon x${n.flow.toFixed(2)}`);
}
{ const n = night(2); n.flow = 2.5; updateMeters(0.1); ok(n.flow === T.FLOW_MIN, 'Wednesday: a Flow set from outside (a Monster swish) is put back'); }

// Goodwill: the bank fills in the dark; Forgiveness is Wednesday's
{ const n = night(1); S.g.goodwill = 100; ok(!tryForgive() && !n.forgiven, 'Tuesday: a full Goodwill bank forgives nothing'); addGoodwill(10, 'test'); ok(S.g.goodwill === 100, 'Tuesday: the bank still fills (capped at 100)'); }
{ const n = night(2); S.g.goodwill = 100; ok(tryForgive() && n.forgiven, 'Wednesday: a full bank forgives one catch'); }

// the Halo Shard: Thursday's
for (const day of [2, 3]) {
  night(day); let got = 0; for (let i = 0; i < 3000; i++) { const out: BagEntry[] = []; rollShard(out, true); got += out.length; S.g.bag = []; }
  ok(day === 2 ? got === 0 : got > 0, `${T.NIGHT_SCHEDULE[day].day}: ${got} shards in 3000 big fights`);
}

// curios and chest rooms: Wednesday's since F5 (#487; the save's first floor keeps its locked chest)
for (const day of [0, 1, 2]) {
  const n = night(day); let withCurio = 0;
  for (let i = 0; i < 400; i++) { n.floor = 2 + (i % 12); n.feature = null; planCurios(); if ((n.rooms ?? []).some(r => r.t === 'curio' || r.t === 'chest')) withCurio++; }
  ok(day <= 1 ? withCurio === 0 : withCurio > 40, `${T.NIGHT_SCHEDULE[day].day}: ${withCurio} of 400 floors have a curio or a chest`);
}
{ const n = night(0); S.g.curiosSeen = []; n.floor = 1; planCurios(); ok(n.curioPlan.length === 1 && (n.rooms ?? []).some(r => r.t === 'chest'), 'Monday: the first floor keeps its locked chest'); }

// the Appraiser: before it, nothing drops unidentified
for (const day of [0, 1]) {
  night(day); let unid = 0;
  for (let i = 0; i < 300; i++) { for (const r of ['epic', 'legendary'] as const) if (!genItem(12, 0, 0, { rarity: r }).identified) unid++; }
  ok(day === 0 ? unid === 0 : unid > 100, `${T.NIGHT_SCHEDULE[day].day}: ${unid} unidentified of 600 epics and legendaries`);
}
console.log(fail ? `${fail} FAILED` : 'PASS');
process.exit(fail ? 1 : 0);
