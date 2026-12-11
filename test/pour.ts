// Goblin Fuel drink (#61; the jaw and the jet, #398; the rope and the heavy can, #403), headless: how much goes down for different ways of playing it, held close over
// his open mouth and from high up (the can near the picture's top). A careful pour close reaches the full boost; holding Space the whole
// time never does; from high up the jet spreads wider than his mouth, so less goes down. Run: npx tsx test/pour.ts
import { T } from '../src/config/tuning';
import { newPour, stepPour, canFor, share, MOUTH, inAir, inCan, flowK, type Pour } from '../src/systems/fuelPhysics';
import { newTrick, trickCatch, trickTick, trickLand, trickBail } from '../src/systems/trick';

type Ctl = (p: Pour, t: number) => boolean;
const OUT = new WeakMap<Pour, number[]>();   // when drops came out (the careful bot watches the rope's pace)
const outs = (p: Pour) => (OUT.get(p) ?? []).filter(x => p.t - x < 0.5).length;
const CTL: Record<string, Ctl> = {
  // #403: the careful player keeps the rope gentle: tilts while fewer than 8 drops a second come out (the last half second), so it
  // pours at about that pace, tilting more as the can empties
  careful: p => outs(p) < 4,
  hold: () => true,                                                     // hold Space the whole time
  greedy: p => p.mouth < T.MONSTER_MOUTH_CAP - 2,                       // tilt until his mouth is nearly full
  steady: (_p, t) => (t % 0.5) < 0.33,                                  // feather Space: a slow, steady tilt
};
// where the hole is held: h px over his mouth's middle, dx to the side (from high up the jet lands right of where it leaves, so you lead it)
const SPOT = { close: { h: 20, dx: 0 }, high: { h: 165, dx: -50 } };
function run(name: string, spot: keyof typeof SPOT, seed: number, err = 4) {
  const p = newPour(), { h, dx } = SPOT[spot];
  let t = 0, coughs = 0, rnd = seed; const tr = newTrick(), caughtAt: number[] = [], outAt: number[] = [];   // the Trick pour scored as the game scores it (monsterScene)
  const r = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647 - 0.5; };
  while (t < 40 && !p.done) {
    const [tx, ty] = canFor(MOUTH.x + dx + r() * err, MOUTH.y - h + r() * err, Math.max(p.a, 1.2));
    const before = p.left;
    stepPour(p, 1 / 60, { held: t > 0.3, tx, ty, tilt: t > 0.6 && CTL[name](p, t) }, { cough: () => { coughs++; trickBail(tr); }, caught: d => { trickCatch(tr, d.y - (d.ly ?? d.y), p.t); caughtAt.push(p.t); } });
    if (p.left > before) outAt.push(p.t);
    trickTick(tr, p.t, p.held, inCan(p) === 0);
    if (p.left > before) { const o = OUT.get(p) ?? []; for (let i = before; i < p.left; i++) o.push(p.t); OUT.set(p, o); }
    t += 1 / 60;
  }
  trickLand(tr);
  // the rope reaches his jaw: of the quarter seconds it poured (a drop left the can), how many saw a drop go in within 0.6 s after
  const qs = [...new Set(outAt.map(x => Math.floor(x * 4)))], reached = qs.filter(q => caughtAt.some(c => c >= q / 4 && c < q / 4 + 0.85)).length;
  return { pct: Math.round(share(p) * 100), t: Math.round(t * 10) / 10, coughs, done: p.done, score: tr.score, reach: Math.round((100 * reached) / Math.max(1, qs.length)) };
}
const out: Record<string, unknown> = {}, reach: Record<string, number> = {}, avg: Record<string, number> = {}, secs: Record<string, number> = {}, coughed: Record<string, boolean> = {};
for (const spot of Object.keys(SPOT) as (keyof typeof SPOT)[]) for (const n of Object.keys(CTL)) {
  const runs = [1, 2, 3].map(s => run(n, spot, s * 7919));
  out[`${spot} ${n}`] = runs.map(x => `${x.pct}% in ${x.t}s, ${x.coughs} cough${x.done ? '' : ', NOT DONE'}, trick ${x.score}, rope in ${x.reach}%`);
  reach[`${spot} ${n}`] = Math.min(...runs.map(x => x.reach));
  avg[`${spot} ${n}`] = runs.reduce((a, x) => a + x.pct, 0) / 3;
  secs[`${spot} ${n}`] = runs.reduce((a, x) => a + x.t, 0) / 3; coughed[`${spot} ${n}`] = runs.every(x => x.coughs > 0);
}
// #403: a careful pour lasts 9 to 11 s and gets the full boost close; holding Space pours too fast: it coughs and misses the full boost;
// from high up less goes down than close, at least half
const ok = secs['close careful'] >= 9 && secs['close careful'] <= 11 && secs['high careful'] >= 9 && secs['high careful'] <= 12 && avg['close careful'] >= T.MONSTER_DRINK_FULL * 100
  && reach['close careful'] >= 90 && reach['high careful'] >= 90 && coughed['close hold'] && avg['close hold'] < T.MONSTER_DRINK_FULL * 100 && avg['high careful'] < avg['close careful'] && avg['high careful'] >= T.MONSTER_DRINK_HALF * 100;
console.log(JSON.stringify({ full: T.MONSTER_DRINK_FULL, half: T.MONSTER_DRINK_HALF, swallow: T.MONSTER_SWALLOW, cap: T.MONSTER_MOUTH_CAP, speed: T.MONSTER_POUR_SPEED, flow: [T.MONSTER_FLOW_MIN, T.MONSTER_FLOW_MAX], ...out, avg, secs, pass: ok }, null, 1));
if (!ok) process.exit(1);
