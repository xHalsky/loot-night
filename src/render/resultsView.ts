// The night's end (#205; #643, claude/loot-night-night-end.md): how did he do? What the small plum window shows, from the night's results (systems/night.ts endNight). The drawing is render/page/nightend.js.
import { S } from '../core/state';
import { T } from '../config/tuning';
import { dayName } from '../systems/week';
import { fmtClock } from '../core/fx';

/** What stands behind the window: her asleep beside him, the couch when her Mood is red, else the night sky (dawn, out cold). Unplugged has no night's end. */
export type ResultsPic = 'bed' | 'couch' | 'sky';
export function resultsPic(r = S.g.results!): ResultsPic { return r.ending !== 'sleep' || r.out ? 'sky' : r.bed ? 'bed' : r.mood >= T.MOOD_RED ? 'couch' : 'sky'; }

/** "6 items, 214 gold": what a run held. */
export const runHeld = (q: { items: number; gold: number }) => [q.items ? `${q.items} item${q.items > 1 ? 's' : ''}` : '', q.gold ? `${q.gold} gold` : ''].filter(Boolean).join(', ');

export function resultsView() {
  const r = S.g.results!, g = r.goals, c = r.catches ?? 1, need = `, you needed ${g.target}`;
  const line = r.out ? 'Out cold' : r.ending === 'dawn' ? 'Dawn' : r.coming ? 'Coming, babe' : r.bedtime ? 'Bedtime' : 'Logged off';
  return {
    night: dayName(r.day ?? 0), clock: fmtClock(r.endClock), line,
    stars: [
      { name: 'Deep', got: g.deep, why: `floor ${r.depth}${need}` },
      { name: 'Unseen', got: g.unseen, why: g.unseen ? 'never caught' : c > 2 ? `caught ${c} times` : c === 2 ? 'caught twice' : 'caught once' },
      { name: 'Sweet', got: g.sweet, why: g.locked ? 'she saw you look up' : !g.sweet ? 'she went to bed upset' : r.mood < T.MOOD_GREEN ? 'she went to bed happy' : 'a bit grumpy, but fine' },
    ],
    depth: r.depth, newRecord: r.depth > r.prevRecord && r.depth > 0,
    run: r.run ? { label: r.run.banked ? (r.out ? 'Run banked' : 'Banked at bedtime') : 'Run lost', held: runHeld(r.run), lost: !r.run.banked } : null,
    next: 'Next morning', taps: { hard: r.hard ?? 0, next: r.again ?? '' },   // the playtest's two taps (#275)
  };
}
