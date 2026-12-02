// The Vault, the boss floor's music (#246): which stems the party has earned, and the director's timing on a seeded boss
// floor (stems in on bar lines, the drop on a beat, Judgment 1.5 s after it, the Abbot, a portal, a load). No browser: the
// sound itself is test/vault.py. npx tsx --import ./test/seed.mjs test/vault.ts
(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { S, N, initialState } = await import('../src/core/state');
const { T } = await import('../src/config/tuning');
const { startNight } = await import('../src/systems/night');
const { travelToDungeon, updateDungeon, debugEndFloor, choosePath, returnToTown } = await import('../src/systems/dungeon');
const { updateDrops } = await import('../src/systems/loot');
const { vaultGains, vaultWant, VaultDirector } = await import('../src/systems/vaultmusic');
type Cmd = import('../src/systems/vaultmusic').VaultCmd;

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const near = (a: number, b: number, e = 1e-6) => Math.abs(a - b) <= e;
const DT = 1 / 60;
const onLine = (t: number, t0: number, unit: number) => { const k = (t - t0) / unit; return near(k, Math.round(k), 1e-6); };

function fresh(floor: number) {
  S.g = initialState(); S.g.realLifeOff = true; startNight(); S.g.howto = false; travelToDungeon();
  const n = N(); n.floor = floor; n.curioPlan = []; n.goblin = null; n.floorLoot = []; return n;
}

// ---- the grid and the policy
ok(T.VAULT_BEAT_SEC === 1 && T.VAULT_BAR_SEC === 4 && T.VAULT_LOOP_SEC === 64 && T.VAULT_LOOP_SEC / T.VAULT_BAR_SEC === 16, '60 BPM: a beat is 1 s, a bar 4 s, the loop 16 bars (64 s)');
ok(vaultGains() === null, 'no night: no Vault');
{ const n = fresh(9); debugEndFloor();
  ok(n.phase === 'mapChoice' && n.paths!.length === 1 && !!n.paths![0].boss, 'floor 9 cleared: one card, the boss');
  const w = vaultWant(); ok(w.kind === 'on' && w.gains[0] === T.VAULT_MAP_A && w.gains[1] === 0 && w.gains[2] === 0, `the map "boss waits below": A at ${T.VAULT_MAP_A} (-6 dB), B and C at 0`);
  ok(near(20 * Math.log10(T.VAULT_MAP_A), -6.02, 0.05), 'and 0.5 is -6 dB');
  choosePath(0); ok(n.phase === 'descend', 'the stairs');
  const d = vaultWant(); ok(d.kind === 'on' && d.gains[0] === 1 && d.gains[1] === 0, 'taking the stairs to the boss floor: A at full'); }
{ const n = fresh(5); debugEndFloor(); ok(vaultWant().kind === 'off', 'floor 5 cleared (floor 6 is no boss floor): the Crypt plays on, no Vault'); }
{ const n = fresh(10); n.phase = 'walk'; n.enemies = []; n.pack = null;
  const want = (i: number) => { n.battleIdx = i; return vaultWant().gains.join(','); };
  ok(want(0) === '1,0,0' && want(1) === '1,1,0' && want(2) === '1,1,1', 'the boss floor: A; A+B after the first fight; A+B+C after the second');
  n.battleIdx = 3; ok(vaultWant().kind === 'off', 'a Treasure Vault on a boss-numbered floor (no fights): no Vault music');
  n.battleIdx = 2; n.enemies = [{ hp: 100, boss: true, defId: 'bailiff' } as never]; ok(vaultWant().kind === 'boss', 'the boss stands: Judgment (the Vault steps aside)');
  n.enemies = [{ hp: 0, boss: true, defId: 'bailiff' } as never]; ok(vaultWant().kind === 'off', 'he is down: the Crypt');
  n.enemies = [{ hp: 100, boss: false, defId: 'troll' } as never]; ok(vaultWant().kind === 'troll', 'the Abbot stands: Judgment as now');
  n.enemies = []; n.location = 'town'; ok(vaultWant().kind === 'off', 'in town: no Vault'); }

// ---- a seeded boss floor, played by the real systems with a clock for the audio: floor 9 -> map -> stairs -> floor 10
function boss(opts: { kill?: boolean } = {}) {
  const n = fresh(9), dir = new VaultDirector(), cmds: { c: Cmd; phase: string; idx: number; pack: boolean; floor: number }[] = [];
  let clock = 100.3;   // an arbitrary audio time, so the bar math is not trivially aligned
  const tick = () => {
    if (n.phase === 'battle' && opts.kill !== false) { n.enemies.forEach(e => { e.hp = 0; }); n.reserve = []; }
    updateDungeon(DT); updateDrops(DT); clock += DT;
    for (const c of dir.update(clock, vaultWant())) cmds.push({ c, phase: n.phase, idx: n.battleIdx, pack: !!n.pack, floor: n.floor });
  };
  return { n, dir, cmds, tick, now: () => clock };
}
{
  const B = boss(); const { n, dir, cmds, tick } = B;
  debugEndFloor(); for (let i = 0; i < 20; i++) tick();   // the map
  const start = cmds.find(x => x.c.op === 'start');
  ok(!!start && start.phase === 'mapChoice' && start.c.op === 'start' && start.c.gains.join() === `${T.VAULT_MAP_A},0,0`, 'the map: all three stems start together, A at -6 dB, B and C at gain 0');
  ok(start!.c.op === 'start' && near(start!.c.sec, 2) && cmds.filter(x => x.c.op === 'start').length === 1, 'the Crypt fades out over 2 s: the Vault fades in over the same 2 s, started once');
  for (let i = 0; i < 400; i++) tick();   // 6+ s on the map: nothing changes
  ok(cmds.every(x => x.c.op === 'start'), 'on the map nothing else happens (A stays at -6 dB, the stems run)');
  choosePath(0); const t0 = dir.t0;
  for (let i = 0; i < 20; i++) tick();
  const a = cmds.find(x => x.c.op === 'stem' && x.c.i === 0);
  ok(!!a && a.phase === 'descend' && a.c.op === 'stem' && a.c.from === T.VAULT_MAP_A && a.c.to === 1 && near(a.c.sec, 4), 'the stairs: A rises from -6 dB to full over one bar (4 s)');
  ok(a!.c.op === 'stem' && onLine(a!.c.at, t0, 4) && a!.c.at > B.now() - 0.1, `...from the next bar line (loop position ${dir.pos((a!.c as { at: number }).at).toFixed(3)} s)`);
  let guard = 0; while (n.floor < 10 && guard++ < 3000) tick();
  ok(n.floor === 10 && n.battleIdx === 0, 'down on the boss floor');
  while (n.battleIdx < 1 && guard++ < 20000) tick();   // the first fight is cleared
  for (let i = 0; i < 10; i++) tick();
  const b = cmds.find(x => x.c.op === 'stem' && x.c.i === 1);
  ok(!!b && b.idx === 1 && b.c.op === 'stem' && b.c.from === 0 && b.c.to === 1 && near(b.c.sec, 4) && onLine(b.c.at, t0, 4), 'the first fight cleared: B fades in over one bar, from the next bar line');
  ok(!cmds.some(x => x.c.op === 'stem' && x.c.i === 2), '...and C is not in yet');
  while (n.battleIdx < 2 && guard++ < 40000) tick();   // the second
  for (let i = 0; i < 10; i++) tick();
  const c = cmds.find(x => x.c.op === 'stem' && x.c.i === 2);
  ok(!!c && c.idx === 2 && c.c.op === 'stem' && c.c.to === 1 && onLine(c.c.at, t0, 4), 'the second fight cleared: C fades in over one bar, from the next bar line');
  ok(cmds.filter(x => x.c.op === 'stem').length === 3 && cmds.filter(x => x.c.op === 'start').length === 1, 'three stem ramps in all, one start: the stems never restarted');
  ok(!cmds.some(x => x.c.op === 'cut'), 'no drop yet: no boss pack');
  while (!n.pack && n.phase !== 'battle' && guard++ < 60000) tick();   // the boss's pack waits in the corridor
  for (let i = 0; i < 90; i++) tick();
  const cut = cmds.find(x => x.c.op === 'cut'), drop = cmds.find(x => x.c.op === 'drop');
  ok(!!cut && !!drop && cut.idx === 2, 'the boss pack in the corridor: the stems are cut and the drop plays');
  if (cut && drop && cut.c.op === 'cut' && drop.c.op === 'drop') {
    ok(cut.pack || cut.phase === 'battle', `...while the pack waits (phase ${cut.phase}, pack ${cut.pack})`);
    ok(near(cut.c.at, drop.c.at) && onLine(drop.c.at, t0, T.VAULT_BEAT_SEC), `the cut and the drop land on the Vault's next beat (loop position ${dir.pos(drop.c.at).toFixed(3)} s)`);
    ok(near(cut.c.sec, 0.12), 'the stems fade out over 0.12 s');
    ok(near(dir.judgmentAt - drop.c.at, 1.5) && near(dir.judgmentAt - dir.dropAt, T.VAULT_JUDGMENT_AFTER_SEC), `Judgment starts ${(dir.judgmentAt - drop.c.at).toFixed(3)} s after the drop`);
    ok(drop.c.at - B.now() < T.VAULT_BEAT_SEC + 0.2 && drop.c.at >= dir.t0, 'the drop waits for the next beat, never more than one');
    ok(dir.judgment() === dir.judgmentAt && dir.phase === 'dropped', 'Judgment is announced while the drop rings');
  }
  ok(cmds.filter(x => x.c.op === 'drop').length === 1 && cmds.filter(x => x.c.op === 'cut').length === 1, 'one drop only, not one per frame');
  // the boss falls: the Crypt, the Vault is over
  while (n.battleIdx < 3 && guard++ < 80000) tick();
  for (let i = 0; i < 5; i++) tick();
  ok(dir.phase === 'off' && vaultWant().kind === 'off', 'the boss is down: the Vault is over, the Crypt plays');
  ok(!cmds.some((x, i) => i > 0 && x.c.op === 'start' && x.idx >= 2), 'and it never restarted in the boss\'s last frames');
  ok(guard < 80000, 'the floor played through');
}

// ---- a portal out from the "boss waits below" map: Ravenhold as now (the Vault fades out)
{
  const B = boss(); const { n, dir, cmds, tick } = B; debugEndFloor(); for (let i = 0; i < 30; i++) tick();
  n.phase = 'mapChoice'; returnToTown(); for (let i = 0; i < 5; i++) tick();
  const stop = cmds.find(x => x.c.op === 'stop');
  ok(!!stop && stop.c.op === 'stop' && near(stop.c.sec, T.MUSIC_FADE_SEC) && dir.phase === 'off', 'a portal out from that map: the Vault fades out (Ravenhold comes in)');
}

// ---- reaching the boss floor without the map (a load, a map item): the stems that floor has earned
for (const [idx, want] of [[0, '1,0,0'], [1, '1,1,0'], [2, '1,1,1']] as [number, string][]) {
  const n = fresh(10); n.phase = 'walk'; n.battleIdx = idx; n.enemies = []; n.pack = null;
  const dir = new VaultDirector(); const cmd = dir.update(50, vaultWant())[0];
  ok(cmd?.op === 'start' && cmd.gains.join() === want, `a load after ${idx} fights: starts at ${want}`);
}
{ const n = fresh(10); n.phase = 'walk'; n.battleIdx = 2; n.enemies = [{ hp: 9, boss: true, defId: 'bailiff' } as never]; n.pack = null;
  const dir = new VaultDirector(); ok(dir.update(50, vaultWant()).length === 0 && dir.phase === 'off', 'a load with the boss standing: no Vault, no drop (Judgment as now)'); }

// ---- the Abbot on a boss floor: Judgment as now, the Vault resumes at its current stems
{
  const n = fresh(10); n.phase = 'walk'; n.battleIdx = 1; n.enemies = []; n.pack = null;
  const dir = new VaultDirector(); let t = 10; dir.update(t, vaultWant()); const t0 = dir.t0;
  t += 7; n.enemies = [{ hp: 300, boss: false, defId: 'troll' } as never];
  const c1 = dir.update(t, vaultWant());
  ok(c1.length === 1 && c1[0].op === 'group' && c1[0].to === 0 && dir.silent && dir.phase === 'on', 'the Abbot stands: the Vault fades out under Judgment, running on silently');
  t += 5; ok(dir.update(t, vaultWant()).length === 0, '...and nothing else happens while he stands');
  n.battleIdx = 2; n.enemies = [];   // (the party also cleared a fight meanwhile: C is earned)
  t += 1; const c2 = dir.update(t, vaultWant());
  ok(c2.some(c => c.op === 'group' && c.to === 1) && !c2.some(c => c.op === 'start'), 'he is down: the Vault resumes (not restarted), at its current stems');
  const s = c2.find(c => c.op === 'stem');
  ok(!!s && s.op === 'stem' && s.i === 2 && onLine(s.at, t0, 4), '...and the stem earned meanwhile comes in on a bar line');
  ok(!c2.some(c => c.op === 'drop' || c.op === 'cut'), 'the Abbot gets no drop');
}

// ---- the grid math itself: a beat or a bar line is never in the past, never more than a unit away
{
  const dir = new VaultDirector(); dir.t0 = 3.37; let bad = 0;
  for (let t = 3.37; t < 3.37 + 200; t += 0.0137) for (const u of [1, 4]) { const x = dir.next(t, u); if (x < t - 1e-9 || x - t > u + 0.005 || !onLine(x, 3.37, u)) bad++; }
  ok(bad === 0, 'next beat / next bar: on the grid, never in the past, never more than a unit (and 4 ms) ahead');
  ok(near(dir.pos(3.37 + 64), 0, 1e-9) && near(dir.pos(3.37 + 65.5), 1.5, 1e-9), 'the loop position wraps every 64 s');
}

console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);
