import { T } from '../config/tuning';
import { N } from '../core/state';
import { on } from './week';

// What a catch looks and sounds like (claude/loot-night-caught-visits.md). The price is visits.ts's ladder, the same whatever
// brought her; the reason picks her picture and her line. What she wears always wins: the towel and the tank top keep their
// picture on every rung, so she never changes between the door and the full screen.
export type CaughtPic = 'caught_letdown' | 'caught_smirk' | 'caught_worried' | 'caught_tank' | 'caught_towel' | 'caught_glare' | 'caught_click' | 'unplugged_cord';
export type CaughtWhy = 'missed' | 'lag' | 'back' | 'away';
export interface CaughtShot { pic: CaughtPic; line: string; cost: string; rung: number }

/** Her lines, by picture and what brought her. Two questions before one goes in (#551): can she know it, and is it true every time this case comes up?
 *  None says "again" on a first catch. The design chat's; Paweł rewrites them. */
export const CAUGHT_LINES = {
  own: ['Work, huh?', 'Interesting report.', 'You said you were working.'],
  chat: ['I came to talk to you.', 'I had a question. Never mind.'],
  spotted: ['Nice report, spy.', 'I saw you looking. And now this.'],
  lag: ['What did you just close?', 'Too slow, babe.'],
  noise: ['I thought it was a burglar.', 'I brought a slipper for this.'],
  yoga: ['So much for inner peace.'],
  mask: ['I was almost in bed.'],
  woke: ['You woke me up. For this.'],
  wet: ['I was gone ten minutes.', 'I leave you alone for one shower.'],
  bath: ['I was gone ten minutes.', 'I leave you alone for one bath.'],
  asked: ["So that's why you were busy.", 'I asked for one thing.'],
  second: ['Again?', 'Twice. In one night.'],
  back: ["I'm still standing here.", 'I can see you, you know.'],
  click: ['Click.'],
  plug: ['Oops.'],
} as const;
export type CaughtCase = keyof typeof CAUGHT_LINES;

/** The picture and the lines' pool for this catch. rung: 1, 2, 3 (3 is every later one too). */
export function caughtCase(v: { kind: string; from?: string; cause?: string; woke?: boolean; ask?: string }, why: CaughtWhy, rung: number): { pic: CaughtPic; pool: CaughtCase } {
  const wet = !!v.ask || v.from === 'shower' || v.from === 'bath', tank = !!v.woke || v.from === 'yoga' || v.from === 'mask' || v.from === 'sleep';
  const pic: CaughtPic | null = wet ? 'caught_towel' : tank ? 'caught_tank' : null;
  if (rung >= 3) return { pic: pic ?? 'caught_click', pool: 'click' };
  if (why === 'back') return { pic: pic ?? 'caught_glare', pool: 'back' };
  if (rung === 2) return { pic: pic ?? 'caught_glare', pool: 'second' };
  if (v.ask) return { pic: 'caught_towel', pool: 'asked' };
  if (wet) return { pic: 'caught_towel', pool: v.from === 'bath' ? 'bath' : 'wet' };
  if (v.woke || v.from === 'sleep') return { pic: 'caught_tank', pool: 'woke' };
  if (tank) return { pic: 'caught_tank', pool: v.from === 'yoga' ? 'yoga' : 'mask' };
  if (v.cause === 'soon' || v.cause === 'full') return { pic: 'caught_worried', pool: 'noise' };
  if (v.cause === 'spotted') return { pic: 'caught_smirk', pool: 'spotted' };
  if (why === 'lag') return { pic: 'caught_smirk', pool: 'lag' };
  return { pic: 'caught_letdown', pool: v.kind === 'chat' ? 'chat' : 'own' };
}
/** What this catch cost, under her line (Mood is on her panel, the count is the eye's). */
export function caughtCost(rung: number): string {
  const p: string[] = [];
  if (rung >= 3) p.push(`She turns your monitor off for ${T.MONITOR_OFF_SEC} s`);
  if (rung !== 2 && on('flow')) p.push('Flow reset');
  p.push(`Guilt: the party deals ${Math.round(T.GUILT_DMG * 100)}% less for ${T.GUILT_SEC} s`);
  return p.join(' · ');
}
/** A catch's shot: one draw of the dice (as the old pool's), so a seeded night's stream keeps its place. */
export function caughtShotFor(why: CaughtWhy, rung: number): CaughtShot {
  const { pic, pool } = caughtCase(N().visit, why, rung), lines = CAUGHT_LINES[pool];
  return { pic, line: lines[Math.floor(Math.random() * lines.length)], cost: caughtCost(rung), rung };
}

/** How a visit that looked at the screen ended when it was not a catch, for the eye (render/caughtView.ts takes it): she saw the game and let it go, or she believed him. */
export interface VisitVerdict { kind: 'letoff' | 'safe'; note: string }
export function visitVerdict(kind: VisitVerdict['kind'], note = '') { N().verdict = { kind, note }; }

// The view holds the night while her picture is up, and plays the plug before the night ends. Headless (the sims) there is no view: nothing holds.
let view: { hold: () => boolean; plug: () => boolean } | null = null;
export const setCaughtHooks = (h: typeof view) => { view = h; };
export const caughtHolds = () => !!view && view.hold();
/** Her Mood ran out. True: the plug's scene is (now) running, the night ends after it. */
export const plugScene = () => !!view && view.plug();
