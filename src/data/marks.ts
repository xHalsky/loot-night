import type { MarkId } from '../core/state';
import { T } from '../config/tuning';

// Ability marks (docs/design/dungeon.md): one skill marks an enemy, another cashes the mark in.
// Numbers are in tuning.ts (MARK_*). Skill descriptions write a mark as [id]word[/]; markText() colours the word.
export const MARKS: Record<MarkId, { name: string; tag: string; color: string; by: string; payoff: string; says: string }> = {
  stagger: { name: 'Stagger', tag: 'STAGGERED', color: '#f2d24b', by: 'Bash', payoff: 'Fire hits it double', says: `Staggered enemy takes x${T.MARK_STAGGER_BACKSTAB} from Backstab, x${T.MARK_STAGGER_FIRE} from Fire.` },
  chill: { name: 'Chill', tag: 'CHILLED', color: '#8fd8ff', by: 'Frost', payoff: 'Bash shatters it', says: `Bash shatters a Chilled enemy for x${T.MARK_CHILL_BASH}.` },
  judged: { name: 'Judge', tag: 'JUDGED', color: '#ffe9a0', by: 'Smite (healer auto)', payoff: 'every skill hit on it heals your most hurt hero', says: 'Skill hits on a Judged enemy heal your most hurt hero.' },
  marked: { name: 'Marked', tag: 'MARKED', color: '#d23c5a', by: 'Backstab (Marked for Death)', payoff: 'every hit on it crits', says: 'Every hero\'s hits on a Marked enemy crit.' },
  taunted: { name: 'Taunted', tag: 'TAUNTED', color: '#ff8a6a', by: 'Taunt', payoff: 'with Ward up, its hits bounce back', says: 'Taunted enemy targets the caster.' },
};

/** Turns [id]word[/] tokens into coloured text (html) or plain words (for titles). */
export function markText(s: string, html = true): string {
  return s.replace(/\[(\w+)\](.*?)\[\/\]/g, (_, id: string, w: string) =>
    html && MARKS[id as MarkId] ? `<b style="color:${MARKS[id as MarkId].color}">${w}</b>` : w);
}
/** The marks a skill text names ([id]word[/]), each once, in order. */
export function marksIn(s: string): MarkId[] {
  const out: MarkId[] = [];
  for (const m of s.matchAll(/\[(\w+)\]/g)) if (MARKS[m[1] as MarkId] && !out.includes(m[1] as MarkId)) out.push(m[1] as MarkId);
  return out;
}
