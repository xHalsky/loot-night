// The scene frame's cards as data (0.200.0; claude/loot-night-scene-frame.md): the when card and her card, read from the live state
// where it exists, so a cutscene can show the same real numbers. Reading only, no rules. Every field can be hidden per scene
// (`hide`), and a scene can override what it knows better than the state (the opener's clock is 19:58, before the night's 20:00).
import { herStageSet } from '../systems/apartment';
import { S, N } from '../core/state';
import { T } from '../config/tuning';
import { dayName } from '../systems/week';
import { moodZone } from '../systems/meters';
import { ACT_BY_ID, ROOM_NAME } from '../data/apartment';

export type WhenField = 'week' | 'day' | 'time' | 'stars';
export type HerField = 'portrait' | 'mood' | 'activity' | 'hearts' | 'goodwill' | 'where';

/** The week strip's stars, a grade of 0 to 3 per night. The save keeps only the best grade so far (S.g.bestStars), not one per
 *  night, so every cell is empty until a per-night record exists (the frame already draws filled ones). */
const weekStars = (): number[] => [0, 0, 0, 0, 0, 0, 0];

export function whenCard(o: { time: string; hide?: Partial<Record<WhenField, boolean>> }) {
  const day = S.g.day ?? 0;
  return { week: `WEEK ${Math.floor(day / 7) + 1}`, day: dayName(day), time: o.time, today: day % 7, stars: weekStars(), hide: o.hide ?? {} };
}

/** Her card: the numbers her panel shows (herView.ts), or a night that has not started (full Mood, her show on the
 *  couch). `portrait` is the scene's picture of her; the rest can be overridden. */
export function herCard(o: { portrait: { img: HTMLImageElement | null; sx: number; sy: number }; activity?: string; where?: string; hide?: Partial<Record<HerField, boolean>>; mood?: number; goodwill?: number }) {
  const n = S.g.night ? N() : null, mood = o.mood ?? n?.mood ?? 0;   // mood, goodwill: a scene before the night shows the night's numbers (J3)
  const zone = moodZone(mood);
  const act = n ? (herStageSet() === 'read' ? 'reading in bed' : ACT_BY_ID[n.apt.activity]?.label.toLowerCase()) : undefined;
  const where = n?.apt.heard ? ROOM_NAME[n.apt.heard] : undefined;
  return {
    portrait: o.portrait, mood: o.mood == null && n?.apt.asleep ? 'asleep' : zone === 'green' ? 'happy' : zone === 'yellow' ? 'annoyed' : 'furious',
    activity: o.activity ?? act ?? 'her show', hearts: Math.ceil((100 - mood) / 20), goodwill: Math.min(1, (o.goodwill ?? S.g.goodwill) / 100),
    gwMarks: [T.GOODWILL_RAID / 100, T.GOODWILL_FORGIVE / 100], where: o.where ?? where ?? 'Her TV, living room', hide: o.hide ?? {},
  };
}
