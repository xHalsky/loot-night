import { S, type ChatLine } from '../core/state';

// The phone's chats (V8, #73; grid doc 7f, decided 2026-11-20): her thread is kept for good across the nights; The
// Boys' chat shows the last call's exchange until the next one. A grey separator (the day, or the time after a gap)
// goes between sittings when the chat is drawn (render/phoneView.ts).
const HER_MAX = 40;

const now = (): { night: number; day: number; clock: number } => ({ night: S.g.nightsPlayed, day: S.g.day ?? S.g.nightsPlayed, clock: Math.floor(S.g.night?.clock ?? 0) });

/** She texts you (l), you text her (r), or a grey note (sys). */
export function herSay(s: ChatLine['s'], text: string) {
  const t = (S.g.herThread ??= []);
  t.push({ s, text, ...now() });
  if (t.length > HER_MAX) { const cut = t.length - HER_MAX; t.splice(0, cut); S.g.herSeen = Math.max(0, (S.g.herSeen ?? 0) - cut); }
}
/** The Boys' chat becomes this exchange, under the screenshots they sent earlier (E6, #547): those stay, each with the line it came with. */
export type LogLine = [ChatLine['s'], string, Partial<ChatLine>?];
export function boysLog(lines: LogLine[]) {
  const was = S.g.boysThread ?? [], again = new Set(lines.filter(l => l[0] === 'photo').map(l => l[1])), kept: ChatLine[] = [], seen = new Set<string>();
  was.forEach((l, i) => {
    if (l.s !== 'photo') return;
    if (l.seen) seen.add(l.text);
    if (again.has(l.text)) return;   // a replayed night sends its night's again
    const said = was[i - 1]; if (said?.stay && said.s === 'l') kept.push(said);
    kept.push(l);
  });
  const th = S.g.boysThread = [...kept, ...lines.map(([s, text, o]) => ({ s, text, ...now(), ...o, ...(s === 'photo' && seen.has(text) ? { seen: true } : {}) }))];
  const wait = th.findIndex((l, i) => i >= kept.length && l.s === 'photo' && !l.seen);
  S.g.boysSeen = wait < 0 ? th.length : wait;   // an exchange you played through (a call, the 20:00 chat): read, but for a screenshot you haven't opened
}
/** A text from the boys lands in their chat, unread (the phone's dot, #388). The thread keeps its last `max` lines. */
export function boysPush(text: string, max: number, at: { night: number; day: number; clock: number } = now()) {
  const th = (S.g.boysThread ??= []);
  S.g.boysSeen ??= th.length;   // a save from before the dot: what is there was read
  th.push({ s: 'l', text, ...at });
  for (let i = 0; i < th.length && th.length > max;) {   // the oldest go, the screenshots and their lines stay
    if (th[i].stay) { i++; continue; }
    th.splice(i, 1); if (i < S.g.boysSeen) S.g.boysSeen--;
  }
}
/** Their texts you haven't seen in The Boys' chat. */
export function boysUnread(): number {
  const t = S.g.boysThread ?? [], seen = S.g.boysSeen;
  return seen === undefined ? 0 : t.slice(seen).filter(l => l.s === 'l' || l.s === 'photo').length;
}
export function boysRead() { S.g.boysSeen = (S.g.boysThread ?? []).length; }
/** Her messages you haven't seen in her chat. */
export function herUnread(): number {
  const t = S.g.herThread ?? [];
  return t.slice(S.g.herSeen ?? 0).filter(l => l.s === 'l' || l.s === 'photo').length;
}
export function herRead() { S.g.herSeen = (S.g.herThread ?? []).length; }
