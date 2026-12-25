// The morning (V10, #75; grid doc 7h): what the renderer's morning shows, from the night's results and the morning's
// rewards (systems/night.ts toMorning). The picture is picked by how the night ended; the numbers and lines are the
// game's (tuning.ts), so the page's sample text never stands in for them.
import { S } from '../core/state';
import { T } from '../config/tuning';
import { dayName } from '../systems/week';
import { morningLine } from '../systems/morningline';
import { bedPicsIn } from '../systems/bedNight';
import { BED_AT } from '../data/bedLadder';
import { fmtClock } from '../core/fx';
import { layout } from '../text/atlas';
import { runHeld } from './resultsView';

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
  const g = S.g, m = g.morning!, r = g.results, goals = r?.goals, debt = g.sleepDebt;
  const replay = r?.ending === 'unplugged', grew = !!r && r.debtAfter > r.debtBefore && r.endClock > T.BEDTIME;
  return {
    sold: m.listings, paid: m.paid, cash: Math.floor(g.cash), gold: g.gold, q4: r?.q4 ?? 0,
    // the star polaroids (0.224.0): one per earned star, its caption stating the effect (left: what, right: what it did). Sweet's
    // right text is what the Breakfast took off the debt it found (results.debtAfter is before the reward): 0 when there was none.
    polas: [
      goals?.sweet && { star: 'sweet', l: 'Breakfast', r: `Sleep debt ${Math.min(T.STAR_SWEET_DEBT, g.results?.debtAfter ?? 0) > 0 ? '-' + Math.min(T.STAR_SWEET_DEBT, g.results?.debtAfter ?? 0) : 0}` },
      goals?.unseen && { star: 'unseen', l: 'Trust', r: `Goodwill +${T.STAR_UNSEEN_GOODWILL}` },
      goals?.deep && { star: 'deep', l: 'Chest', r: m.chestWaits ? 'comes tonight' : m.chest?.identified && layout('tiny', 'Chest').w + layout('tiny', m.chest.name).w + 6 <= 100 ? m.chest.name : '1 item' },   // its name if the photo's strip has room for it; a full bag: it waits as tonight's first drop
    ].filter(Boolean),
    // the week (#56): unplugged, the same night again (the page's replay summary and "Tuesday, again"); otherwise the next
    replay, night: dayName(g.day), next: g.weekOne === 'due' ? 'Continue' : undefined,   // the first Sunday's morning: its button plays the cliffhanger (#312)
    note: (grew ? `You were up past ${fmtClock(T.BEDTIME)}. ` : '') + (debt > 0 ? `Sleep debt ${debt}: tonight starts at Tiredness ${Math.min(100, T.TIRED_BASE + debt * T.TIRED_PER_DEBT)}.` : 'No sleep debt: tonight starts fresh.'),
    // unplugged: no night's end (#643), so what the plug took and the playtest's two taps are here
    run: replay && r.run ? { label: 'Run lost', held: runHeld(r.run) } : undefined, taps: replay ? { hard: r.hard ?? 0, next: r.again ?? '' } : undefined,
    when: `${dayName(g.day).slice(0, 3)} 07:40`,
    say: morningScene() === 'chest' ? { line: m.talk![1], at: BED_AT.say.morning } : undefined,   // her second line stays over the picture; the first came before the summary (systems/bedLadder.ts)
    her: { line: morningScene() === 'chest' ? '' : morningLine(g.results).line, n: 1e9 },   // her morning line (J6); main types it in (n: characters shown)   // the morning of the coming night's day (a replay: that day again)
  };
}
