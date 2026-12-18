// Tuesday to Sunday's steps and set-ups (O6, #462; claude/loot-night-onboarding-route.md section 7), as rules: every night's ids are in the
// registry with the kind the spec gives them, the 20:00 stories are rewritten for the new nights, the set-ups (the Ghoul, the scripted first
// level, the scripted visits) exist only in the browser game (`tutSetup`: bots and sims never see them), the words fit.
// npx tsx test/route6.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { TUT } from '../src/data/tutorial';
import { stepKind, NIGHTS, tutSetup } from '../src/systems/tutorial';
import { spawnBattle, grantXp } from '../src/systems/battle';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };

// the spec's table: Tuesday to Sunday, do or see
const KIND: Record<string, 'do' | 'see' | 'story'> = {
  new_tue: 'story', target_tue: 'story', keys: 'do', heard: 'see', tired: 'see', sleep: 'see', forge: 'do', tree: 'do', appraiser: 'do',
  new_wed: 'story', chatTab: 'do', chat: 'do', snack: 'do', goodwill: 'see', shop: 'do', text: 'do', zone: 'do', auction: 'do',
  new_thu: 'story', target_thu: 'story', headset: 'do', flow: 'see', dog: 'do', picks: 'do', chatHs: 'do',
  new_fri: 'story', fuel: 'do', cans: 'do', asleep: 'see', witching: 'see', comebed: 'do',
  new_sat: 'story', tease: 'do', towel: 'do', cuddle: 'do', lap: 'do',
  target_sun: 'story',
};
for (const [id, kind] of Object.entries(KIND)) {
  ok(!!TUT[id], `${id}: in the registry`);
  ok(stepKind(id) === kind, `${id}: a ${kind} step (is ${stepKind(id)})`);
}
// every id the spec lists is on its night's list, and nothing on the lists is missing from the registry
const listed = new Set(NIGHTS.flatMap(([, , ids]) => ids));
for (const id of Object.keys(KIND)) ok(listed.has(id), `${id}: on a night's list (the record)`);
for (const [, name, ids] of NIGHTS) for (const id of ids) ok(!!TUT[id], `${name}: ${id} is in the registry`);

// the 20:00 thoughts: rewritten for the new nights (revision 3: a tester's old bank does not hide them), thought and plan
for (const id of ['new_tue', 'new_wed', 'new_thu', 'new_fri', 'new_sat']) ok((TUT[id].rev ?? 1) >= 3, `${id}: revision 3 or later`);

// the words: no em dash, no Q4, no "Babe" as her name, a do step has its thought and its gold line
for (const [id, d] of Object.entries(TUT)) {
  if (!(id in KIND)) continue;
  const all = [d.title, d.body, (d as { thought?: string }).thought, ...(d.variants ?? []).map(v => v.body)].filter(Boolean).join(' ');
  ok(!/\u2014|\u2013/.test(all), `${id}: no dash in the words`);
  ok(!/\bQ4\b/.test(all), `${id}: no "Q4" in the words`);
  if (stepKind(id) === 'do' && id !== 'comebed') ok(!!(d as { thought?: string }).thought && !!d.body, `${id}: his thought and the gold line`);   // comebed is a gold Pointer by Paweł's decision (#368)
}

// the set-ups are the browser game's: headless (bots, sims) never has them
ok(tutSetup('zone') === false && tutSetup('heard') === false && tutSetup('snack') === false, 'tutSetup is off in a headless game (sims stay as they were)');
{
  // Wednesday, a fight: no Ghoul added, nothing counted
  S.g = initialState(); S.g.day = 2; startNight(); S.g.howto = false; const n = N();
  n.location = 'dungeon'; n.floor = 1;
  spawnBattle();
  ok((n.zoned ?? 0) === 0, 'Wednesday headless: the zone set-up does not run (no Ghoul counted)');
  // Tuesday, the first kill: nobody levels by script
  S.g = initialState(); S.g.day = 1; startNight(); S.g.howto = false; const m = N(); m.location = 'dungeon'; m.floor = 1;
  const lv = S.g.heroes.map(h => h.lvl);
  grantXp(1);
  ok(!m.leveled && S.g.heroes.every((h, i) => h.lvl === lv[i]), 'Tuesday headless: no scripted first level');
}
ok(T.ZONE_SETUP_FIGHTS >= 1 && T.ZONE_SETUP_FIGHTS <= 5, `the Ghoul set-up is bounded (${T.ZONE_SETUP_FIGHTS} fights at most)`);
console.log(fail ? `\n${fail} FAILED` : '\nPASS');
process.exit(fail ? 1 : 0);
