import { T } from '../config/tuning';
import { on } from './week';
import { hasLife } from './affixes';
import { S, N } from '../core/state';
import { rand } from '../core/rng';
import { toastAs } from '../core/fx';
const toast = toastAs('YOU');
import { inRush, fuelAttackMult } from './fuel';   // feed tag (#49)
import { boysSay } from './boys';

// Tiredness: the live form of sleep debt (docs/design/night.md).
// 30+: yawns blur the desk. 50+: microsleeps (eyelids drift shut, any click or key snaps them open).
// 70+: phone timers 15% shorter, Flow builds 25% slower. 90+: she comes to check on you more often.

export const startTired = () => on('tired') ? Math.min(100, T.TIRED_BASE + S.g.sleepDebt * T.TIRED_PER_DEBT) : 0;   // Tiredness from Tuesday (#56)

export function updateTired(dt: number, clockDelta: number) {
  const n = N();
  if (!on('tired')) return;
  if (n.clock > T.TIRED_FROM && clockDelta > 0) n.tired = Math.min(100, n.tired + clockDelta * T.TIRED_PER_GAME_MIN * (hasLife('fiveMore') ? 1 - T.AFFIX_TIRED : 1) * (S.g.owned.includes('chair') ? T.SHOP_CHAIR_TIRED : 1));   // the ergo chair (Shop, #55)

  // Yawns.
  if (n.tired >= T.TIRED_YAWN) {
    n.nextYawn -= dt;
    if (n.nextYawn <= 0) { n.nextYawn = T.YAWN_EVERY_SEC * (1.3 - n.tired / 200); n.yawn = T.YAWN_SEC; boysSay('tired'); }
  }
  n.yawn = Math.max(0, n.yawn - dt);

  // Microsleeps.
  const b = n.blink;
  if (b.state === 'open') {
    if (n.tired >= T.TIRED_MICROSLEEP && !inRush() && !n.wired) {   // Wired (#399, the Trick pour's CHUG): none for the rest of the night
      b.nextIn -= dt * (n.tired >= T.TIRED_WRECKED ? T.WRECKED_MICRO_MULT : 1);   // F3 (#485): at 90+ they come twice as often
      if (b.nextIn <= 0) { b.state = 'closing'; b.lid = 0; }
    }
  } else if (b.state === 'closing') {
    b.lid += dt / T.MICROSLEEP_CLOSE_SEC;
    if (b.lid >= 1) { b.lid = 1; b.state = 'closed'; }
  }
}

/** Any click or key while the eyelids are drifting shut snaps them open. */
export function wakeUp(): boolean {
  const n = S.g.night;
  if (!n || n.blink.state === 'open') return false;
  const wasClosed = n.blink.state === 'closed';
  const scale = 1.4 - n.tired / 100;
  n.blink = { state: 'open', lid: 0, nextIn: rand(...T.MICROSLEEP_EVERY_SEC) * Math.max(0.5, scale) };
  if (wasClosed) toast('You jolt awake.', '#8fb3ff');
  return true;
}

export const speedMult = () => fuelAttackMult();   // the party's attack speed from the Goblin Fuel: the rush, the crash or nothing (F2)
