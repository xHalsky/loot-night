// The quiet easing (F2, #281): from the third attempt at the same night, at most two steps, gone once the night is passed;
// each step is logged. Enemy HP, her visit timer and her tell only; never enemy damage, the party, items or drops.
// Run: npx tsx test/ease.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight, endNight } from '../src/systems/night';
import { easeStep, easeEnemyHp, easeVisitTimer, easeTellSec } from '../src/systems/ease';
import { travelToDungeon } from '../src/systems/dungeon';
import { spawnBattle } from '../src/systems/battle';
import { ENEMIES } from '../src/data/enemies';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
S.g = initialState(); S.g.realLifeOff = true;
const hpOf = () => { startNight(); N().phoneScript = []; N().friendsLeft = 0; travelToDungeon(); N().floor = 3; spawnBattle(3, false, false); const e = N().enemies.find(x => !x.boss)!; return e.maxHp / ENEMIES.find(d => d.id === e.defId)!.hp / (e.per ? 1 : 1) / (N().enemies.length > 1 ? T.PACK_HP_MULT : 1); };

ok(easeStep() === 0 && easeEnemyHp() === 1 && easeVisitTimer() === 1 && easeTellSec() === 0, 'a new game: no easing');
const base = hpOf(); endNight('unplugged');
ok(easeStep() === 0, 'one failure: the second attempt is not eased');
const second = hpOf(); ok(Math.abs(second / base - 1) < 0.02, `the second attempt: enemy HP unchanged (${second.toFixed(2)} = ${base.toFixed(2)})`); endNight('unplugged');
ok(easeStep() === 1 && S.g.day === 0, 'two failures in a row: the third attempt is step 1, the same night');
const third = hpOf(); ok(Math.abs(third / base - (1 - T.EASE_ENEMY_HP)) < 0.01, `step 1: enemies' max HP x${(third / base).toFixed(2)}`);
ok(Math.abs(easeVisitTimer() - T.EASE_VISIT_TIMER) < 1e-9 && Math.abs(easeTellSec() - T.EASE_TELL_SEC) < 1e-9, 'step 1: her visits x1.1 apart, her tell +0.3 s');
endNight('unplugged');
ok(easeStep() === 2, 'the fourth attempt: step 2');
const fourth = hpOf(); ok(Math.abs(fourth / base - (1 - 2 * T.EASE_ENEMY_HP)) < 0.01, `step 2: enemies' max HP x${(fourth / base).toFixed(2)}`);
endNight('unplugged');
ok(easeStep() === 2, 'a fifth attempt: never more than two steps');
// the night is passed: gone for good, and it never carries to the next
startNight(); endNight('sleep', true);
ok(easeStep() === 0 && (S.g.failedNights ?? 0) === 0, 'the night is passed: the easing is gone');
ok(hpOf() >= base * 0.99, 'the next night: enemies at full HP');
ok(T.EASE_STEPS_MAX === 2, 'at most two steps');
console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
