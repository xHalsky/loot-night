// A pile made by real throws (the 2D throw and systems/pile.ts), for the stills: npx tsx test/scripts/pile_gen.ts [n] [seed] > pile.json
import { T } from '../../src/config/tuning';
import { newToss, launch, stepToss } from '../../src/systems/fuelPhysics';
import { planMiss, trimPile, nextPileId, pileRng, type PileCan } from '../../src/systems/pile';
const N = Number(process.argv[2] ?? 12), rnd = pileRng(Number(process.argv[3] ?? 7)), P = T.MONSTER_TOSS_PULL;
let pile: PileCan[] = [], tries = 0;
const landings: unknown[] = [];
while (pile.length < N && tries++ < 4000) {
  const ang = 0.2 + rnd() * 1.0, k = 0.55 + rnd() * 0.45;   // a player pulls mostly hard
  const s = newToss([]); launch(s, -Math.cos(ang) * P * k, Math.sin(ang) * P * k);
  let t = 0; while (!s.settled && t < 10) { stepToss(s, 1 / 60); t += 1 / 60; }
  if (!s.landing) continue;
  pile = trimPile(pile, T.MONSTER_FLOOR_CANS_MAX - 1);
  const R = planMiss(pile, s.landing, nextPileId(pile)); landings.push(s.landing);
  pile = trimPile([...pile, R.rest]);
}
console.log(JSON.stringify({ pile, last: landings[landings.length - 1] }));
