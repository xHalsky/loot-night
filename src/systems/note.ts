// Her sticky note (J4, 0.234.0; docs/design/evenings.md §3, the lines in data/jessie.ts EVE_NOTES). Rules only: one a night,
// Tuesday to Sunday, stuck on the monitor's bezel at the night's start; read (open), then gone for the night. Nothing pauses
// and nothing else changes: the night runs under the card. The picture and the clicks are main.ts and render/page/note.js.
import { S, N } from '../core/state';
import { herWeek } from './promises';
import { plog } from './plog';
import { EVE_NOTES } from '../data/jessie';

/** Tonight's note (lines doc §6, first match wins, else the day's), or null (Monday). */
export function pickNote(): string | null {
  const day = S.g.day ?? 0, d = day % 7, l = herWeek().last, arc = S.g.evening?.arc ?? {};
  if (d === 0) return null;
  if (day === 5) return EVE_NOTES.eclipseEve;   // week one's Saturday (E6, #547)
  if (l && l.caught > 0) return EVE_NOTES.caughtLast;
  if (l?.broken) return EVE_NOTES.brokePromise;
  if (d === 3) return EVE_NOTES.thursday;
  if (d === 5) return arc.tue === 'warm' || arc.thu === 'warm' ? EVE_NOTES.saturdayFirst : EVE_NOTES.saturdayMia;
  return EVE_NOTES.day[d];
}
/** The night starts: the note goes up. */
export function noteStart() {
  const text = pickNote();
  N().note = text ? { text, state: 'stuck' } : null;
  if (text) plog('note', { text });
}
export const noteUp = () => { const n = S.g.night; return !!n?.note && n.note.state !== 'gone'; };
export const noteOpen = () => S.g.night?.note?.state === 'open';
/** A click on the note: it zooms to a card. */
export function noteRead() {
  const n = N(), o = n.note; if (!o || o.state !== 'stuck') return false;
  o.state = 'open'; o.readAt = Math.round(n.clock);
  plog('note_read', { at: o.readAt });
  return true;
}
/** Another click anywhere, or Esc: the card closes, the note peels off for the night. */
export function noteClose() { const o = N().note; if (o && o.state === 'open') o.state = 'gone'; }
