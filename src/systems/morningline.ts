// Her morning line (J6, 0.236.0; docs/design/evenings.md §6, the lines in data/jessie.ts MORNING_LINES): one line of hers on the
// morning screen, picked by how the night ended (first match wins). Her evening callback reads her week's memory instead, so the
// two never say the same thing.
import { T } from '../config/tuning';
import type { Results } from '../core/state';
import { MORNING_LINES, MorningCase, JLine } from '../data/jessie';

export function morningCase(r: Results | null | undefined): MorningCase {
  if (!r) return 'otherwise';
  const caught = r.catches ?? (r.caught ? 1 : 0);
  if (r.ending === 'unplugged') return 'unplugged';
  if (caught >= 3) return 'caught3';
  if (r.mood >= T.MOOD_RED) return 'red';
  if (r.ending === 'dawn') return (r.cans ?? 0) > 0 ? 'dawnCan' : 'dawn';
  if (r.coming) return 'bed';
  if (caught >= 1) return 'caught';
  if (r.goals?.sweet) return 'sweet';
  return 'otherwise';
}
export const morningLine = (r: Results | null | undefined): JLine => MORNING_LINES[morningCase(r)];
