// The lap sit lit by the monitor (0.256.0): which baked light level shows. Idle flips between L0 and L1, each held 0.15 to 0.4 s; a big
// battle moment (a cast, an ultimate, a crit, a big hit, Backstab, EXECUTE, a drop) shows L3 then L2 then idle; a new one restarts the
// flash, never stacks; what was there before she sat down does not flash; reduced motion holds L1; the game's Math.random is never used.
// Run: npx tsx test/lapLight.ts
import { T } from '../src/config/tuning';
import { lapLightLevel, lapLightOff, lapLightLog } from '../src/render/lapLight';
let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const real = Math.random; let used = 0; Math.random = () => { used++; return real(); };
const n = { juice: [] as any[], floorLoot: [] as any[] } as any;
const J = (kind: string, power = 1) => n.juice.push({ kind, power, t: 0 });
n.juice.push({ kind: 'cast', power: 1.5 }); n.floorLoot.push({ x: 0 });   // already there when she sits down
const DT = 1 / 60; let t = 100;
const run = (sec: number) => { const out: number[] = []; for (let i = 0; i < Math.round(sec / DT); i++) { out.push(lapLightLevel(n, t)); t += DT; } return out; };
// idle
let idle = run(6);
ok(idle.every(l => l === 0 || l === 1), 'idle: only L0 and L1 (the old cast and drop did not flash)');
const runs: number[] = []; let k = 1; for (let i = 1; i < idle.length; i++) { if (idle[i] === idle[i - 1]) k++; else { runs.push(k * DT); k = 1; } }
const inner = runs.slice(1);
ok(inner.length >= 12 && inner.every(r => r >= T.LAP_LIGHT_HOLD_SEC[0] - 2 * DT && r <= T.LAP_LIGHT_HOLD_SEC[1] + 2 * DT), `idle: each level held ${T.LAP_LIGHT_HOLD_SEC.join(' to ')} s (${inner.length} holds, ${Math.min(...inner).toFixed(2)} to ${Math.max(...inner).toFixed(2)} s)`);
// a flash
J('cast', 1.5); let f = run(0.5);
const n3 = f.findIndex(l => l !== 3), n2 = f.slice(n3).findIndex(l => l !== 2);
ok(f[0] === 3 && Math.abs(n3 * DT - 0.12) < 2 * DT && Math.abs(n2 * DT - 0.15) < 2 * DT && f.slice(n3 + n2).every(l => l <= 1), `a cast: L3 ${(n3 * DT).toFixed(2)} s, L2 ${(n2 * DT).toFixed(2)} s, then idle`);
for (const [kind, p, big] of [['ult', 3, true], ['crit', 2, true], ['stab', 2, true], ['exec', 3, true], ['hit', 1.6, true], ['hit', 1, false], ['hurt', 1, false], ['heal', 0, false]] as const) {
  run(0.5); J(kind, p); ok((run(DT)[0] === 3) === big, `${kind} (power ${p}): ${big ? 'flashes' : 'no flash'}`);
}
run(0.5); n.floorLoot.push({ x: 1 }); ok(run(DT)[0] === 3, 'an item dropping: flashes');
// a new moment during a flash restarts it
run(0.5); J('crit', 2); run(0.2); J('cast', 1.5); f = run(0.5);
ok(f[0] === 3 && f.findIndex(l => l !== 3) > 0.1 / DT, 'a new moment during the flash restarts it at L3 (no stacking)');
ok(lapLightLog().length > 5, `the flashes are logged with their reason (${lapLightLog().slice(-3).map(x => x.why).join(', ')})`);
// reduced motion
J('ult', 3); ok(lapLightLevel(n, t, true) === T.LAP_LIGHT_STILL && lapLightLevel(n, t + 0.3, true) === 1, 'reduced motion: held at L1, no flash');
// a new lap sit starts fresh
lapLightOff(); n.juice.push({ kind: 'cast', power: 1.5 }); ok(run(DT)[0] <= 1, 'she sat down again: what was already there does not flash');
ok(used === 0, `the game's Math.random was never called (${used})`);
Math.random = real;
if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
console.log('all ok');
