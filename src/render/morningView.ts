// The morning (V10, #75; grid doc 7h): what the renderer's morning shows, from the night's results and the morning's
// rewards (systems/night.ts toMorning). The picture is picked by how the night ended; the numbers and lines are the
// game's (tuning.ts), so the page's sample text never stands in for them.
import { S } from '../core/state';
import { T } from '../config/tuning';
import { dayName } from '../systems/week';
import { morningLine } from '../systems/morningline';
import { bedPicsIn } from '../systems/bedNight';
import { BED_AT } from '../data/bedLadder';

export type MorningScene = 'chest' | 'green' | 'yellow' | 'red' | 'unplugged';
/** Green, yellow or red by her Mood at the end; unplugged when she pulled the plug. */
export function morningScene(): MorningScene {
  const r = S.g.results;
  if (!r) return 'green';
  if (r.ending === 'unplugged') return 'unplugged';
  if ((r.bed === 1 || r.bed === 2) && S.g.morning?.talk && bedPicsIn()) return 'chest';   // he came to bed (#626): asleep on his chest
  if (r.coming) return 'green';   // Coming, babe (#89): she fell asleep in your shirt, whatever her Mood
  return r.mood < T.MOOD_GREEN ? 'green' : r.mood < T.MOOD_RED ? 'yellow' : 'red';
}

export function morningView() {
  const g = S.g, m = g.morning!, goals = g.results?.goals, debt = g.sleepDebt;
  const replay = g.results?.ending === 'unplugged';
  const chest = m.chest ? `a chest: ${m.chest.identified ? m.chest.name : `??? (${m.chest.rarity})`}${m.chestWaits ? ', tonight' : ''}` : '';
  return {
    sold: m.listings, paid: m.paid, cash: Math.floor(g.cash), gold: g.gold, debt, best: g.bestStars, q4: g.results?.q4 ?? 0,
    stars: [
      { name: 'Deep', got: !!goals?.deep, reward: chest },
      { name: 'Unseen', got: !!goals?.unseen, reward: `Trust: Goodwill +${T.STAR_UNSEEN_GOODWILL} tonight` },
      { name: 'Sweet', got: !!goals?.sweet, reward: `Breakfast: sleep debt -${T.STAR_SWEET_DEBT}` },
    ],
    // the star polaroids (0.224.0): one per earned star, its caption stating the effect (left: what, right: what it did). Sweet's
    // right text is what the Breakfast took off the debt it found (results.debtAfter is before the reward): 0 when there was none.
    polas: [
      goals?.sweet && { star: 'sweet', l: 'Breakfast', r: `Sleep debt ${Math.min(T.STAR_SWEET_DEBT, g.results?.debtAfter ?? 0) > 0 ? '-' + Math.min(T.STAR_SWEET_DEBT, g.results?.debtAfter ?? 0) : 0}` },
      goals?.unseen && { star: 'unseen', l: 'Trust', r: `Goodwill +${T.STAR_UNSEEN_GOODWILL}` },
      goals?.deep && { star: 'deep', l: 'Chest', r: '1 item' },
    ].filter(Boolean),
    // the week (#56): unplugged, the same night again (the page's replay summary and "Tuesday, again"); otherwise the next
    replay, night: dayName(g.day), next: g.weekOne === 'due' ? 'Continue' : undefined,   // the first Sunday's morning: its button plays the cliffhanger (#312)
    note: replay ? undefined : (debt > 0 ? `Sleep debt ${debt}: tonight starts at Tiredness ${Math.min(100, T.TIRED_BASE + debt * T.TIRED_PER_DEBT)}.` : 'No sleep debt: tonight starts fresh.') + ' Party, gear, gold and city carry over.',
    when: `${dayName(g.day).slice(0, 3)} 07:40`,
    say: morningScene() === 'chest' ? { line: m.talk![1], at: BED_AT.say.morning } : undefined,   // her second line stays over the picture; the first came before the summary (systems/bedLadder.ts)
    her: { line: morningScene() === 'chest' ? '' : morningLine(g.results).line, n: 1e9 },   // her morning line (J6); main types it in (n: characters shown)   // the morning of the coming night's day (a replay: that day again)
  };
}
