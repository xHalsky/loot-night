// Goblin Fuel's drink sounds (#404), headless: two scripted pours (test/pour.ts's careful bot, and Space held from the start until he
// coughs) through the rules' events, logging when each cue would start, as monsterScene starts them: his gulp (fuel_gulp, one per mouthful), the can's glug
// (fuel_glug, one per surge, higher as the can empties), the cough (fuel_cough), and the fizz's level (fuel_fizz, by the drops coming
// out). Checks: one glug per surge and higher each time; the gulps at most about 3 a second, at one tempo (#414: a mouthful at the swallow
// rate); the IN YOU bar moves only on a gulp; the fizz silent while nothing pours, louder when it pours fast.
// Run: npx tsx test/pourSound.ts
import { T } from '../src/config/tuning';
import { newPour, stepPour, canFor, MOUTH, inCan } from '../src/systems/fuelPhysics';

const fails: string[] = [];
const check = (ok: boolean, msg: string) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) fails.push(msg); };

function pour(careful: boolean) {
  const p = newPour(), dt = 1 / 60, out: number[] = [];
  const log = { gulp: [] as number[], glug: [] as [number, number][], cough: [] as number[], surge: [] as number[], bar: [] as [number, number][], fizz: [] as [number, number][] };
  let t = 0, surge = 0, outRate = 0, lastLeft = 0, shown = 0, gulpNow = false;
  while (t < 30 && !p.done) {
    const [tx, ty] = canFor(MOUTH.x, MOUTH.y - 20, Math.max(p.a, 1.2));
    const recent = out.filter(x => p.t - x < 0.5).length;
    const tilt = t > 0.6 && (careful ? recent < 4 : true);   // test/pour.ts's careful bot, or Space held
    const before = p.left;
    gulpNow = false;
    stepPour(p, dt, { held: t > 0.3, tx, ty, tilt }, {
      gulp: () => { log.gulp.push(p.t); gulpNow = true; },
      glug: left => log.glug.push([p.t, left]),
      cough: () => log.cough.push(p.t),
    });
    for (let i = before; i < p.left; i++) out.push(p.t);
    if (p.surge > surge) log.surge.push(p.t);
    surge = p.surge;
    if (p.shown !== shown) { log.bar.push([p.t, gulpNow ? 1 : 0]); shown = p.shown; }
    outRate += ((p.left - lastLeft) / dt - outRate) * Math.min(1, dt / T.FUEL_FIZZ_SMOOTH); lastLeft = p.left;
    log.fizz.push([p.t, p.held && !p.done ? T.FUEL_FIZZ_FULL * Math.sqrt(Math.max(0, outRate) / T.FUEL_FIZZ_RATE) : 0]);
    t += dt;
  }
  return { p, log };
}

const c = pour(true), { p, log } = pour(false);
const r2 = (x: number) => Math.round(x * 100) / 100;
for (const [name, x] of [['careful', c], ['Space held', { p, log }]] as const)
  console.log(name, JSON.stringify({ gulps: x.log.gulp.map(r2), glugs: x.log.glug.map(([t, l]) => `${r2(t)} (${Math.round(l * 100)}% left)`), coughs: x.log.cough.map(r2), drunk: x.p.drunk }));
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
for (const [name, x] of [['careful', c.log], ['held', log]] as const) {
  // one glug per surge, and the glug's pitch (the can's share left) only goes up
  check(x.glug.length > 0 && x.glug.length === x.surge.length && x.glug.every(([t], i) => Math.abs(t - x.surge[i]) < 1e-9), `${name}: one glug per surge: ${x.glug.length} glugs, ${x.surge.length} surges, each at the surge's start`);
  check(x.glug.every(([, l], i) => i === 0 || l <= x.glug[i - 1][1]), `${name}: each glug as high or higher than the one before (the can emptier)`);
  const gaps = x.gulp.slice(1).map((t, i) => t - x.gulp[i]);
  check(gaps.length >= 2 && Math.min(...gaps) >= 1 / 3.2, `${name}: ${x.gulp.length} gulps, at most about 3 a second (the shortest gap ${r2(Math.min(...gaps))} s)`);
  check(x.bar.every(([t, g]) => g === 1 || t >= (x.gulp[x.gulp.length - 1] ?? 0)), `${name}: the IN YOU bar moved ${x.bar.length} times, each on a gulp (or at the end)`);
  const first = x.fizz.findIndex(([, v]) => v > 0);
  check(first > 30 && x.fizz.slice(0, first).every(([, v]) => v === 0), `${name}: the fizz silent until the first drop comes out (${r2(x.fizz[first][0])} s)`);
}
// the careful pour: no cough, the bar at the end = what went down; held: he coughs, and the gulps come faster before it
check(c.log.cough.length === 0, 'careful: no cough');
check(c.p.shown === c.p.drunk && p.shown === p.drunk, 'at the end the bar shows everything that went down');
const c0 = log.cough[0] ?? -1;
check(c0 > 0, `held: he coughs (at ${r2(c0)} s)`);
const gapsIn = (g: number[], a: number, b: number) => g.slice(1).map((t, i) => [t, t - g[i]]).filter(([t]) => t > a && t <= b).map(([, d]) => d);
const calm = gapsIn(c.log.gulp, 0, 99), rush = gapsIn(log.gulp, c0 - 1.5, c0 + 0.05);
// #414: he swallows MONSTER_SWALLOW a second, so the gulps keep one tempo (a mouthful at that rate) whether he is choking or not; the level in
// his mouth is what fills before the cough now (#413), not the gulps' pace
const beat = T.MONSTER_GULP_MOUTHFUL / T.MONSTER_SWALLOW;
check(Math.abs(mean(calm) - beat) < 0.1 * beat + 0.05 && rush.every(d => d >= beat - 0.05), `the gulps keep their tempo: ${r2(mean(calm))} s apart poured carefully, ${rush.map(r2).join(', ')} s before the cough (a mouthful a ${r2(beat)} s)`);
const fz = (f: [number, number][], a: number, b: number) => mean(f.filter(([t]) => t > a && t <= b).map(([, v]) => v));
const calmF = fz(c.log.fizz, c.log.fizz.find(([, v]) => v > 0)![0], c.p.t), rushF = fz(log.fizz, c0 - 1, c0);
check(rushF > 1.25 * calmF, `the fizz louder poured fast (${r2(rushF)}) than carefully (${r2(calmF)})`);

if (fails.length) { console.log(`\n${fails.length} failed`); process.exit(1); }
console.log('\nall drink sound checks passed');
