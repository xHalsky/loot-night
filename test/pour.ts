// Goblin Fuel drink (#61; the jaw and the jet, #398; the rope and the heavy can, #403; pour and pause, #414), headless: how much goes down for
// different ways of playing it, held close over his open mouth and from high up (the can near the picture's top). Pouring in bursts and
// letting him swallow gets most of it; a skilled hand pours it in one go in 12 to 16 s (#416); holding Space the whole time chokes him early. Run: npx tsx test/pour.ts
import { T } from '../src/config/tuning';
import { newPour, stepPour, canFor, share, MOUTH, inAir, inCan, flowK, type Pour } from '../src/systems/fuelPhysics';
import { newTrick, trickCatch, trickTick, trickLand, trickBail } from '../src/systems/trick';

type Ctl = (p: Pour, t: number) => boolean;
const OUT = new WeakMap<Pour, number[]>(), PAUSE = new WeakMap<Pour, boolean>();   // when drops came out (the careful bot watches the rope's pace)
const outs = (p: Pour) => (OUT.get(p) ?? []).filter(x => p.t - x < 0.5).length;
const CTL: Record<string, Ctl> = {
  // #403: the careful player keeps the rope gentle: tilts while fewer than 8 drops a second come out (the last half second), so it
  // pours at about that pace, tilting more as the can empties
  careful: p => outs(p) < 4,
  hold: () => true,                                                     // hold Space the whole time
  greedy: p => p.mouth < T.MONSTER_MOUTH_CAP - 2,                       // tilt until his mouth is nearly full
  steady: (_p, t) => (t % 0.5) < 0.33,                                  // feather Space: a slow, steady tilt
  // #416 the skilled hand: pours the whole can in one go, easing off only while his mouth is half full or more
  skilled: p => p.mouth < T.MONSTER_MOUTH_CAP / 2,
  // #414 pour and pause: tilt until his mouth is a third full, then let go and wait until it is nearly empty (what is still in the air lands)
  pause: p => { let on = PAUSE.get(p) ?? true; if (on && p.mouth >= T.MONSTER_MOUTH_CAP / 3) on = false; else if (!on && p.mouth < 0.5 && inAir(p) === 0) on = true; PAUSE.set(p, on); return on; },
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
const NOCOUGH: Record<string, boolean> = {}, out: Record<string, unknown> = {}, reach: Record<string, number> = {}, avg: Record<string, number> = {}, secs: Record<string, number> = {}, coughed: Record<string, boolean> = {};
for (const spot of Object.keys(SPOT) as (keyof typeof SPOT)[]) for (const n of Object.keys(CTL)) {
  const runs = [1, 2, 3].map(s => run(n, spot, s * 7919));
  out[`${spot} ${n}`] = runs.map(x => `${x.pct}% in ${x.t}s, ${x.coughs} cough${x.done ? '' : ', NOT DONE'}, trick ${x.score}, rope in ${x.reach}%`);
  reach[`${spot} ${n}`] = Math.min(...runs.map(x => x.reach));
  avg[`${spot} ${n}`] = runs.reduce((a, x) => a + x.pct, 0) / 3;
  secs[`${spot} ${n}`] = runs.reduce((a, x) => a + x.t, 0) / 3; coughed[`${spot} ${n}`] = runs.every(x => x.coughs > 0); NOCOUGH[`${spot} ${n}`] = runs.every(x => x.coughs === 0);
}
// #416 he swallows faster: a skilled hand (easing off while his mouth is half full) pours the whole can in one go, about 80 to 90% in 12 to 16 s
// (the bot: 78 to 81%),
// no cough; holding Space chokes him, under HALF; pouring in bursts still gets 75% or more; no bot that just tilts reaches FULL; from high
// up less goes down than close
const ok = avg['close hold'] < T.MONSTER_DRINK_HALF * 100 && coughed['close hold'] && avg['close skilled'] >= 78 && avg['close skilled'] <= 90
  && secs['close skilled'] >= 12 && secs['close skilled'] <= 16 && NOCOUGH['close skilled'] && reach['close skilled'] >= 85 && avg['close pause'] >= 75
  && ['close hold', 'close careful', 'close greedy', 'close steady'].every(k => avg[k] < T.MONSTER_DRINK_FULL * 100) && avg['high skilled'] < avg['close skilled'];
console.log(JSON.stringify({ full: T.MONSTER_DRINK_FULL, half: T.MONSTER_DRINK_HALF, swallow: T.MONSTER_SWALLOW, cap: T.MONSTER_MOUTH_CAP, speed: T.MONSTER_POUR_SPEED, flow: [T.MONSTER_FLOW_MIN, T.MONSTER_FLOW_MAX], ...out, avg, secs, pass: ok }, null, 1));
if (!ok) process.exit(1);
