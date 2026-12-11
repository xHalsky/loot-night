// Goblin Fuel throw (#61; the flat stage and the longer throw, #397), headless: a sweep of slingshot pulls (where they land),
// the reach (a full pull gets past the bin), the styles (bank shots still happen); #401: a miss leaves the throw where it
// lands (the 3D pile takes it), and the bin's cans are still bodies. Run: npx tsx test/toss.ts
import { T } from '../src/config/tuning';
import { newToss, launch, stepToss, tossPoses, tossStyle, FLOOR, CR, BIN, CAB } from '../src/systems/fuelPhysics';

function throwOnce(poses: { x: number; y: number; a: number }[], px: number, py: number) {
  const s = newToss(poses); launch(s, px, py);
  let t = 0, clanks = 0, maxX = -1e9;
  while (!s.settled && t < 10) { stepToss(s, 1 / 60, { clank: () => clanks++ }); t += 1 / 60; maxX = Math.max(maxX, s.thrown!.x); }
  const b = s.thrown!;
  return { s, t: Math.round(t * 10) / 10, at: [Math.round(b.x), Math.round(b.y)], inBin: s.inBin, style: tossStyle(s), clanks, poses: tossPoses(s), maxX };
}
const P = T.MONSTER_TOSS_PULL;
// 1. the sweep: pull back-left and down (the slingshot), at strengths and angles
const grid: string[] = []; let hits = 0, total = 0, bad = 0;
const styles: Record<string, number> = {};
for (let ang = 0.2; ang <= 1.301; ang += 0.1) for (let k = 0.4; k <= 1.001; k += 0.1) {
  const L = P * k, r = throwOnce([], -Math.cos(ang) * L, Math.sin(ang) * L);
  total++; if (r.inBin) { hits++; styles[r.style] = (styles[r.style] ?? 0) + 1; }
  const b = r.s.thrown!;
  if (!r.inBin && (b.y > FLOOR - CR + 2 || !r.s.landing)) bad++;                  // sunk into the floor, or a miss that never left the throw
  grid.push(`${ang.toFixed(2)}/${k.toFixed(1)}: ${r.inBin ? 'IN ' + r.style : 'miss @' + r.at[0] + (r.at[0] > CAB.l && r.at[0] < CAB.r && r.at[1] < CAB.top ? ' (on the cabinet)' : '')}`);
}
console.log(grid.join('\n'));
// 2. the reach: a full pull at its best angle gets past the bin
let reach = 0;
for (let ang = 0.2; ang <= 1.4; ang += 0.02) reach = Math.max(reach, throwOnce([], -Math.cos(ang) * P, Math.sin(ang) * P).maxX);
// 3. a miss leaves the throw where it lands (#401): the floor's misses are the 3D pile's (systems/pile.ts, test/pile.ts), never a
// body here, so they never block a throw; only the bin's cans are bodies
const landed: Record<string, number> = {}; let noLanding = 0, leftBody = 0;
for (let ang = 0.2; ang <= 1.301; ang += 0.05) for (let k = 0.4; k <= 1.001; k += 0.1) {
  const r = throwOnce([], -Math.cos(ang) * P * k, Math.sin(ang) * P * k);
  if (r.inBin) continue;
  if (!r.s.landing) noLanding++; else landed[r.s.landing.on] = (landed[r.s.landing.on] ?? 0) + 1;
  if (r.s.bodies.includes(r.s.thrown!)) leftBody++;
}
// the bin's cans are still bodies: a throw into a bin that holds three lands on them
const binPoses = [{ x: 500, y: 263.5, a: 0 }, { x: 512, y: 246, a: 0.1 }, { x: 522, y: 250, a: 1.57 }];
let binHit = 0, binOver = 0;
for (let ang = 0.2; ang <= 1.301; ang += 0.02) { const r = throwOnce(binPoses, -Math.cos(ang) * P * 0.9, Math.sin(ang) * P * 0.9); if (r.inBin) { binHit++; if (r.poses.bin.length === 4) binOver++; } }
const out = { hits: `${hits}/${total}`, styles, reach: Math.round(reach), binRight: BIN.r, unsettled_or_sunk: bad, landed, noLanding, leftBody, binHit, binHitKept: binOver };
console.log(JSON.stringify(out));
if (hits === 0 || hits === total || bad > 0 || reach < BIN.r + 20 || !styles.bank || noLanding > 0 || leftBody > 0 || !landed.floor || (binHit > 0 && binOver !== binHit)) process.exit(1);
