// Tooltip text (#222; docs/design/ui.md, Tooltips): one string, lines split by '\n'. A first line without a full stop
// is the tooltip's title (what you are pointing at); the lines under it say what clicking does, what it costs and
// what that means, in plain words. Every tooltip style (the RPG's card, the desk's glass, Windows' yellow, her paper)
// reads it the same way, so a tooltip is written once wherever it is shown.

export interface TipParts { title?: string; lines: string[] }

/** Splits a tooltip string into its title (optional) and its lines. */
export function tipParts(s: string): TipParts {
  const p = s.split('\n').map(x => x.trim()).filter(Boolean);
  if (p.length > 1 && p[0].length <= 30 && !/[.!?]$/.test(p[0])) return { title: p[0], lines: p.slice(1) };
  return { lines: p };
}

/** A title and its lines as one tooltip string. */
export const tip = (title: string, ...lines: (string | false | null | undefined)[]) => [title, ...lines.filter(Boolean)].join('\n');
