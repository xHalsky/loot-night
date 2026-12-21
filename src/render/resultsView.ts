// The night's results (#205; render/page/nightend.js): what her plum window shows, from the night's results
// (systems/night.ts endNight). The words and numbers are the game's, never the page's sample.
import { S } from '../core/state';
import { T } from '../config/tuning';
import { dayName, rulesFor } from '../systems/week';
import { fmtClock } from '../core/fx';

export function resultsView() {
  const r = S.g.results!, night = dayName(r.day ?? 0), clock = fmtClock(r.endClock);
  const ending = r.ending === 'unplugged' ? 'unplugged' : r.ending === 'dawn' ? 'dawn' : r.coming ? 'coming' : r.bedtime ? 'bedtime' : 'sleep';
  const line = ending === 'unplugged' ? 'Unplugged.' : ending === 'dawn' ? 'Dawn. The sun is up, and so are you.' : ending === 'coming' ? `${clock}. Coming, babe.` : ending === 'bedtime' ? `${clock}. Bedtime, you log off.` : `Logged off at ${clock}.`;
  const sub = ending === 'unplugged' ? `She pulled the plug. Half the bag is gone. ${night}, again.` : `${r.stars} of 3 star${r.stars === 1 ? '' : 's'} tonight.`;
  const key = r.mood < T.MOOD_GREEN ? 'happy' : r.mood < T.MOOD_RED ? 'annoyed' : 'furious';
  const tired = rulesFor(r.day ?? 0).on.includes('tired');
  return {
    night, clock, ending, line, sub,
    stars: [
      { name: 'Deep', cond: `reach floor ${r.goals.target}`, pay: 'a chest', got: r.goals.deep },
      { name: 'Unseen', cond: 'never caught', pay: 'her trust', got: r.goals.unseen },
      { name: 'Sweet', cond: r.goals.locked ? 'she saw you look up' : 'she ends not furious', pay: 'breakfast', got: r.goals.sweet },
    ],
    depth: r.depth, record: r.prevRecord, newRecord: r.depth > r.prevRecord && r.depth > 0,
    mood: { key, word: key === 'happy' ? 'happy' : key === 'annoyed' ? 'a bit grumpy' : 'really upset' },
    debt: tired || r.debtBefore || r.debtAfter ? [r.debtBefore, r.debtAfter] : null,
    debtNote: tired && r.debtAfter > r.debtBefore ? `Each ${T.SLEEP_DEBT_STEP_MIN} min up past ${fmtClock(T.BEDTIME)} adds 1 sleep debt; every point starts the next night ${T.TIRED_PER_DEBT} Tiredness higher.` : '',
    near: r.nearMisses, unknown: r.unidentified, next: 'Next morning',
    taps: { hard: r.hard ?? 0, next: r.again ?? '' },   // the playtest's two taps (#275)
  };
}
