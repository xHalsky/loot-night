import type { MarkId } from '../core/state';
import { T } from '../config/tuning';

// Ability marks (docs/design/dungeon.md): one skill marks an enemy, another cashes the mark in.
// Numbers are in tuning.ts (MARK_*). Skill descriptions write a mark as [id]word[/]; markText() colours the word.
export const MARKS: Record<MarkId, { name: string; tag: string; color: string; by: string; payoff: string; says: string }> = {
  stagger: { name: 'Stagger', tag: 'STAGGERED', color: '#f2d24b', by: 'Bash', payoff: 'Fire hits it double', says: `Staggered: a mark Bash leaves on an enemy. Backstab hits it x${T.MARK_STAGGER_BACKSTAB}, Fire x${T.MARK_STAGGER_FIRE}.` },
  chill: { name: 'Chill', tag: 'CHILLED', color: '#8fd8ff', by: 'Frost', payoff: 'Bash shatters it', says: `Chilled: a mark Frost leaves. Bash shatters a Chilled enemy for x${T.MARK_CHILL_BASH} damage.` },
  judged: { name: 'Judge', tag: 'JUDGED', color: '#ffe9a0', by: 'Smite (healer auto)', payoff: 'every skill hit on it heals your most hurt hero', says: 'Judged: a mark the priest\'s Smite leaves. Every skill that hits it heals your most hurt hero.' },
  taunted: { name: 'Taunted', tag: 'TAUNTED', color: '#ff8a6a', by: 'Taunt', payoff: 'with Ward up, its hits bounce back', says: `Taunted: it attacks only the knight. With Ward up, ${Math.round(T.MARK_TAUNT_REFLECT * 100)}% of its hits bounce back at it.` },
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
