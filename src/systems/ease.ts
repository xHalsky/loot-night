// The quiet easing (F2, #281; docs/design/balance-targets.md F2). A night unplugged twice in a row is replayed a little easier:
// from the third attempt, one step per attempt, at most T.EASE_STEPS_MAX, gone when the night is passed. The player is never told;
// each step is logged (`ease`). Levers (all unseen): enemies' max HP, her visit timer, her tell. Never his party, items, prices,
// drops, the stars, or enemy damage (it shows as a number on every hit).
import { T } from '../config/tuning';
import { S } from '../core/state';
import { plog } from './plog';

/** The current step, 0 when the night is not being replayed after failures. */
export const easeStep = (): number => Math.max(0, Math.min(T.EASE_STEPS_MAX, (S.g.failedNights ?? 0) - T.EASE_FROM_FAILED + 1));
/** A night ended: unplugged counts a failure, any other ending passes it. */
export function easeNightEnded(ending: string, day: number) {
  S.g.failedNights = ending === 'unplugged' ? (S.g.failedNights ?? 0) + 1 : 0;
  void day;
}
/** A night starts: when it is eased, the step is logged (once a night). */
export function easeNightStarted(day: number) { const k = easeStep(); if (k > 0) plog('ease', { n: day, step: k }); }
export const easeEnemyHp = () => 1 - T.EASE_ENEMY_HP * easeStep();
export const easeVisitTimer = () => T.EASE_VISIT_TIMER ** easeStep();
export const easeTellSec = () => T.EASE_TELL_SEC * easeStep();
