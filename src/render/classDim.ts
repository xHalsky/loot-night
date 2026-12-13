// The bag's class dim (#435, docs/design/class-dim.md): with a hero selected, a bag item he can't wear is dimmed, and under the
// pointer it gets the red ring (#113). One test, two looks: both come from here, so they never disagree. View only.
import { T } from '../config/tuning';
import { misfit } from '../systems/gear';
import type { HeroId, Item } from '../core/state';

/** A bag cell's two class looks. ring: the panel shows the selected hero (the dungeon's bag, the town's Inventory tab); off on the
 *  Town tab, the service pages and the item window. hovered: the pointer is on this cell. */
export function classLooks(ring: boolean, h: { id: HeroId } | undefined, it: Item, hovered: boolean): { dim: string[] | null; bad: boolean } {
  const mis = ring && misfit(h, it);
  return { dim: mis ? T.CLASS_DIM_PATTERN : null, bad: mis && hovered };
}
