// Bosses whose fight is a fixed one, not the floor formula's (#255; docs/design/dungeon.md, Bosses). A boss that is not in
// this table fights as before: HP and attack from the floor, its big move every Nth action.
import { T } from '../config/tuning';

export interface BossFight {
  id: string;
  /** HP = GAOLER_REF_PARTY_DPS x this: the seconds a prepared party needs to kill him. */
  hpFromKillSec: number;
  smash: { firstSec: number; gapSec: number; pctOfRefHeroHp: number; chainFrom: number; chainStep: number };
}

export const BOSS_FIGHTS: Record<string, BossFight> = {
  bailiff: { id: 'bailiff', hpFromKillSec: T.GAOLER_KILL_SEC, smash: { firstSec: T.SMASH_FIRST_SEC, gapSec: T.SMASH_GAP_SEC, pctOfRefHeroHp: T.SMASH_PCT, chainFrom: T.CHAIN_FROM, chainStep: T.CHAIN_STEP } },
};
/** The fixed fight of an enemy id, read at the moment of use so a test's tuning change (TUNE) takes effect. */
export function bossFight(defId: string): BossFight | undefined {
  if (defId !== 'bailiff') return undefined;
  const f = BOSS_FIGHTS.bailiff;
  return { ...f, hpFromKillSec: T.GAOLER_KILL_SEC, smash: { firstSec: T.SMASH_FIRST_SEC, gapSec: T.SMASH_GAP_SEC, pctOfRefHeroHp: T.SMASH_PCT, chainFrom: T.CHAIN_FROM, chainStep: T.CHAIN_STEP } };
}
/** His Smash's damage multiplier at the nth Smash: 1, 1, 1.25, 1.5 ... (the chain, from chainFrom). */
export const chainMult = (f: BossFight, n: number) => 1 + f.smash.chainStep * Math.max(0, n - (f.smash.chainFrom - 1));

/** What a boss wipe teaches (#255, 4.4), picked by the fight and not by any score: the boss still above half his HP when the party
 *  fell, or at half and below, then the answer. They go on the run end card in town (after a Gaoler wipe) or the plain wipe card.
 *  Never a readiness number, a recommended power or a pulsing bag. All placeholders for Paweł; the Gaoler's are his.
 *  The Bellringer's and the Inquisitor's are mine, the same shape, so every boss wipe says something. */
export const BOSS_WIPE: Record<string, { long: string; close: string; always: string }> = {
  bailiff: { long: 'He lived too long. The chain got too heavy.', close: 'So close. Smash broke the party first.', always: 'Answer his Smash: Bash, Ward or Taunt.' },
  shark: { long: 'He lived too long. The choir kept coming.', close: 'So close. The last friend decided it.', always: 'Kill his friends fast.' },
  landlord: { long: 'He lived too long. Execute found someone.', close: 'So close. One Execute decided it.', always: 'Bash breaks his shield.' },
};
export function bossWipeLines(defId: string, bossHpFrac: number): string[] | null {
  const w = BOSS_WIPE[defId]; if (!w) return null;
  return [bossHpFrac > 0.5 ? w.long : w.close, w.always];
}
