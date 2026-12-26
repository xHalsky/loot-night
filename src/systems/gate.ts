import { T } from '../config/tuning';
import { N } from '../core/state';
import { travelToDungeon } from './dungeon';
import { sfx } from '../ui/audio';
import { tpFinish, tpLocked } from './townportal';

// The cathedral's doors (#210): a click on the cathedral (or Enter the dungeon) swings its great doors open with a
// heavy creak, the town fades to black, and the run starts; the first floor then fades in at the great door, the
// party walking in (dungeon.ts, #211). The town's part is game time (it holds with the night), not a rule: the bots
// call travelToDungeon straight away.

/** A click on the cathedral works now: not while the party has fallen (#234), nor while the town portal's arrival locks the town (#309). */
export const gateOpens = () => { const n = N(); return !!n && n.location === 'town' && n.gate == null && !n.fallen && !tpLocked(); };
/** Open the cathedral's doors: the run starts GATE_SEC later. A second click while they open does nothing. */
export function openCathedral() {
  const n = N();
  if (!gateOpens()) return;
  tpFinish();   // clicking the cathedral mid-walk puts the party at its spots (#309); then the doors as ever
  n.gate = 0; sfx.aoj('cathedral', true);
}
export function updateGate(dt: number) {
  const n = N();
  if (!n || n.gate == null) return;
  if (n.location !== 'town') { n.gate = null; return; }
  n.gate += dt;
  if (n.gate >= T.GATE_SEC) { n.gate = null; travelToDungeon(); }
}
/** Seconds since the doors began to open, or null. */
export const gateNow = (): number | null => N()?.gate ?? null;
/** How far the town has faded to black (0 to 1). */
export function gateFade(): number {
  const g = gateNow();
  return g == null ? 0 : Math.max(0, Math.min(1, (g - T.GATE_FADE_AT) / T.GATE_FADE_SEC));
}
