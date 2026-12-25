import { NIGHT_CHAT, FIRST_CHAT, replayChat, type BoysLine } from '../data/voice';
import { T, type NightPlan } from '../config/tuning';
import { S } from '../core/state';
import { boysLog, type LogLine } from './messages';

// The week (#56; docs/design/night.md, the week). Nights are weekdays: Monday to Friday each bring something new,
// the weekend brings her (and more of her). The schedule is data (T.NIGHT_SCHEDULE); this turns it into tonight's
// rules. S.g.day counts the nights you got through: an unplugged night is played again ("Tuesday, again.").
// Systems ask on('dog') and the like; what is not on yet does not happen and is not shown.

export interface WeekRules {
  day: number;           // S.g.day this was made for (0 = the first Monday)
  name: string;          // Monday ... Sunday
  week: number;          // 1, 2, ...
  on: string[];          // everything on tonight
  isNew: string[];       // what came in tonight (week one; empty after it)
  hp: number;            // O7: enemies' hidden max HP x this tonight (week one only; the bars stay proportional, so it is never seen)
  visits: number; bed: number; end: number; dog: [number, number, number] | null; friends: number;
  first: string;         // week one: her first visit tonight is this type, early and safe ('' = none)
  teases: [number, number];   // her tease visits tonight (#85)
  eclipse: boolean;      // the Eclipse is tonight (E2, #535): week one's Sunday
}

const WEEK = () => T.NIGHT_SCHEDULE as NightPlan[];

/** The rules for a day. Week one adds a night's things one night at a time. After Sunday the week starts again with
 *  everything on, each weekday keeping its own pressure (visits, the dog, the boys), and she goes to bed every night
 *  (WEEK_TWO_BED on weeknights). Week two is TBD (Paweł); this is the placeholder. */
export function rulesFor(day: number): WeekRules {
  const plan = WEEK(), len = plan.length, d = Math.max(0, Math.floor(day)), i = d % len, week = Math.floor(d / len) + 1;
  const upTo = week === 1 ? i : len - 1;
  const on = [...plan.slice(0, upTo + 1).flatMap(p => p.adds), ...(week === 1 ? [] : T.WEEK_TWO_ADDS)];   // week two: everything, and its own first list (O4)
  const p = plan[i];
  return {
    day: d, name: p.day, week, on, isNew: week === 1 ? [...p.adds] : [],
    hp: week === 1 ? p.hp ?? 1 : 1,
    visits: p.visits, bed: week === 1 ? p.bed : p.bed || T.WEEK_TWO_BED, end: week === 1 ? p.end : 0, dog: p.dog, friends: week === 1 ? p.friends1 ?? p.friends : p.friends,
    first: week === 1 ? p.first ?? '' : '', teases: p.teases ?? [0, 0], eclipse: week === 1 && !!p.eclipse,
  };
}

let cache: WeekRules | null = null;
/** Tonight's rules (the day being played). */
export function rules(): WeekRules {
  const d = S.g.day ?? 0;
  if (!cache || cache.day !== d) cache = rulesFor(d);
  return cache;
}
/** Is this on tonight? */
export const on = (what: string) => rules().on.includes(what);
/** Did this come in tonight? */
export const isNewTonight = (what: string) => rules().isNew.includes(what);
/** The day's name: tonight's, or another day's. */
export const dayName = (day = S.g.day ?? 0) => WEEK()[((day % WEEK().length) + WEEK().length) % WEEK().length].day;
/** The scene frame's week strip (#539): the stars each night of this day's week got, Monday first; a night not passed yet has none. */
export const weekStars = (day = S.g.day ?? 0): number[] => { const w = S.g.weekStars; return Array.from({ length: 7 }, (_, i) => (w?.week === Math.floor(day / 7) ? w.stars[i] ?? 0 : 0)); };
/** A night passed (night.ts; an unplugged one writes nothing, its passed replay does). */
export function noteWeekStars(day: number, stars: number) { const s = weekStars(day); s[day % 7] = stars; S.g.weekStars = { week: Math.floor(day / 7), stars: s }; }
/** When she goes to bed tonight (Infinity: she stays up). */
export const bedAt = () => { const b = rules().bed; return b ? b - (S.g.night?.wear?.top === 'pjset' ? T.GIFT_PJ_BED_MIN : 0) : Infinity; };   // the pajama set (#91): 30 min earlier

/** The boys' 20:00 chat goes down: it stays in The Boys' chat until the next call (#102), and the night starts (the
 *  How-to cards are gone, #195: his 20:00 thought comes up in the night (T7)). Let's go does it, once the launch is
 *  over (#142). */
export function chatDown() {
  const v = S.g.voice; if (!v) return;
  if (v.chat.length) boysLog([['sys', v.date], ...v.chat.flatMap(([w, s, shot]): LogLine[] => shot ? [['l', `${w}: ${s}`, { stay: true }], ['photo', shot, { stay: true, seen: !!v.opened }]] : [['l', `${w}: ${s}`]])]);
  S.g.voice = null; S.g.howto = false;
}

/** The boys at 20:00 (grid doc 7m), always in their chat (#108): the first Monday they're stoked (#102); after that
 *  tonight's new thing, week one only; after the plug, the replay's. Age of Judgment launches with it (#127): the whole
 *  launch on the first Monday, from the login every night after (replays and week two included; week two has no news
 *  from the boys, so its phone shows no bubbles; Let's go comes up as the town comes in, #142). */
export function voiceNote(): { date: string; chat: BoysLine[]; launch?: 'full' | 'login' } | null {
  const r = rules(), res = S.g.results;
  if (res?.ending === 'unplugged' && res.day === r.day) return { date: `${r.name}, again`, chat: replayChat(r.name), launch: 'login' };
  if (r.week > 1) return { date: 'Today 20:00', chat: [], launch: 'login' };
  if (r.day === 0) return { date: 'Today 20:00', chat: FIRST_CHAT, launch: 'full' };
  return { date: 'Today 20:00', chat: NIGHT_CHAT[r.name] ?? [], launch: 'login' };
}
