// Goblin Fuel drink (#61; the jaw and the jet, #398), headless: how much goes down for different ways of playing it, held close over
// his open mouth and from high up (the can near the picture's top). A careful pour close reaches the full boost; holding Space the whole
// time never does; from high up the jet spreads wider than his mouth, so less goes down. Run: npx tsx test/pour.ts
import { T } from '../src/config/tuning';
import { newPour, stepPour, canFor, share, MOUTH, inAir, type Pour } from '../src/systems/fuelPhysics';

type Ctl = (p: Pour, t: number) => boolean;
const CTL: Record<string, Ctl> = {
  hold: () => true,                                                     // hold Space the whole time
  greedy: p => p.mouth < T.MONSTER_MOUTH_CAP - 2,                       // tilt until his mouth is nearly full
  steady: (_p, t) => (t % 0.5) < 0.33,                                  // feather Space: a slow, steady tilt
};
// where the hole is held: h px over his mouth's middle, dx to the side (from high up the jet lands right of where it leaves, so you lead it)
const SPOT = { close: { h: 20, dx: 0 }, high: { h: 165, dx: -50 } };
function run(name: string, spot: keyof typeof SPOT, seed: number, err = 4) {
  const p = newPour(), { h, dx } = SPOT[spot];
  let t = 0, coughs = 0, rnd = seed;
  const r = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647 - 0.5; };
  while (t < 40 && !p.done) {
    const [tx, ty] = canFor(MOUTH.x + dx + r() * err, MOUTH.y - h + r() * err, Math.max(p.a, 1.2));
    stepPour(p, 1 / 60, { held: t > 0.3, tx, ty, tilt: t > 0.6 && CTL[name](p, t) }, { cough: () => coughs++ });
    t += 1 / 60;
  }
  return { pct: Math.round(share(p) * 100), t: Math.round(t * 10) / 10, coughs, done: p.done };
}
const out: Record<string, unknown> = {}, avg: Record<string, number> = {};
for (const spot of Object.keys(SPOT) as (keyof typeof SPOT)[]) for (const n of Object.keys(CTL)) {
  const runs = [1, 2, 3].map(s => run(n, spot, s * 7919));
  out[`${spot} ${n}`] = runs.map(x => `${x.pct}% in ${x.t}s, ${x.coughs} cough${x.done ? '' : ', NOT DONE'}`);
  avg[`${spot} ${n}`] = runs.reduce((a, x) => a + x.pct, 0) / 3;
}
const ok = avg['close steady'] >= T.MONSTER_DRINK_FULL * 100 && avg['close hold'] < T.MONSTER_DRINK_FULL * 100 && avg['high steady'] < avg['close steady'] && avg['high steady'] >= T.MONSTER_DRINK_HALF * 100;
console.log(JSON.stringify({ full: T.MONSTER_DRINK_FULL, half: T.MONSTER_DRINK_HALF, swallow: T.MONSTER_SWALLOW, cap: T.MONSTER_MOUTH_CAP, spread: T.MONSTER_JET_SPREAD, speed: T.MONSTER_POUR_SPEED, ...out, avg, pass: ok }, null, 1));
if (!ok) process.exit(1);
