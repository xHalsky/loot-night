import { T } from '../config/tuning';
import type { HeroId } from '../core/state';

// The Ascendant tier (E1, #534; claude/loot-night-eclipse.md §3): above legendary, weapons only, one per hero, one per Eclipse. Never
// rolled: the Reliquary's choice (E3) makes it. Two rules each, for its own hero: his ultimate is ready at the start of every fight,
// and one skill rule. The names are placeholders (Paweł's call).
export interface AscDef { hero: HeroId; name: string; noun: string; icon: string; ult: string; skill: string; flavour: [string, string] }
export const ASCENDANTS: Record<HeroId, AscDef> = {
  knight: { hero: 'knight', name: 'Halo-Breaker', noun: 'sword', icon: 'asc_sword', ult: 'Last Stand', skill: 'Bash hits every enemy in the row.', flavour: ['It fell with the angel.', 'It remembers the sky.'] },
  rogue: { hero: 'rogue', name: 'Last Feather', noun: 'daggers', icon: 'asc_dagger', ult: 'Heist', skill: 'Backstab strikes twice.', flavour: ['Cut from the wing', 'that never landed.'] },
  mage: { hero: 'mage', name: 'Corona', noun: 'staff', icon: 'asc_staff', ult: 'Cataclysm', skill: `Fire leaves every enemy burning for ${T.ASC_BURN_SEC} s.`, flavour: ['The sun went out.', 'This is what was left.'] },
  healer: { hero: 'healer', name: 'The Choir', noun: 'mace', icon: 'asc_mace', ult: 'Miracle', skill: `Mend also raises Ward for ${T.ASC_CHOIR_WARD_SEC} s.`, flavour: ['It still sings.', 'Nobody taught it to.'] },
};
export const ASC_ORDER: HeroId[] = ['knight', 'rogue', 'mage', 'healer'];
/** Both rules in the player's words. */
export const ascRules = (d: AscDef): string[] => [d.skill, `${d.ult} is ready at the start of every fight.`];
