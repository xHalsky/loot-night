import { T } from '../config/tuning';
import { S, type Night } from '../core/state';
import { fmtClock } from '../core/fx';
import { SINGLES, THREADS, WHO, fill, kindOf, type Who, type Kind, type SlotValues, type PartyThread } from '../data/party';
import { partyBank, partyKeep } from '../ui/prefs';

// The party's voices (#248; docs/design/party-voices.md): Billy, Mike and Lance say a line when something happens in
// the night. This is the engine: which line, who says it, and when it may not be said. Where it is shown is a sink
// (the bubbles over the party, #249; until then the phone's Boys chat, systems/boys.ts). Text and pacing only: it
// never touches the game's Math.random (the seeded nights), its own generator and decks live in the player's prefs
// (ui/prefs.ts, not the save) so no line repeats across visits, nights or a new game.
//   - decks: each pool (a speaker's lines for a moment, a moment's threads) is a shuffled deck; a line leaves it when said
//   - a line is not said again within PARTY_REPEAT_SEC (15 min of night time, counted across nights)
//   - one voice at a time; PARTY_SAME_GAP_SEC between two lines for the same moment; the sink's gap between any two
//   - a thread's next turn is picked when the line before it ends (Valve's follow-up rule), and the thread just stops if
//     the moment has passed (a fight began, the floor changed)

/** One thing said: who, the words (slots filled), the moment it answers, and where in a thread it is. */
export interface Utter { who: Who; text: string; trigger: string; kind: Kind; thread?: string; turn?: number }
/** Where the lines are shown. gapSec: the least time between two triggered lines. show(): put it up for `sec` seconds.
 *  ready(): can this line be shown now (the bubbles wait over a cast bar, a curio's window, a boss's wind-up)? busy():
 *  is a line still up (one voice at a time). */
export interface PartySink { gapSec: number; show(u: Utter, sec: number): void; ready?(u: Utter): boolean; busy?(): boolean }
let sink: PartySink = { gapSec: 0, show() { /* nothing is listening */ } };
export function setPartySink(s: PartySink) { sink = s; }

/** What the moment adds to the slots ({secs}, {gold}, {deaths}, {n}) and who it is about. */
export interface Ctx { slots?: SlotValues; who?: Who; only?: Who[] }

type Pending = { th: PartyThread; i: number; at: number; ctx: Ctx; gave: number };
type Held = { trigger: string; ctx: Ctx; until: number };
type Run = { night: Night; last: number; busyUntil: number; byTrigger: Record<string, number>; pulls: number; revives: number; thread: Pending | null; held: Held | null; nextAmbient: number; retry: number };
let run: Run | null = null;
function R(): Run | null {
  const n = S.g.night;
  if (!n || S.g.screen !== 'night') return null;
  if (run?.night !== n) run = { night: n, last: -1e9, busyUntil: 0, byTrigger: {}, pulls: 0, revives: 0, thread: null, held: null, nextAmbient: clockNow() + ambientGap(), retry: 0 };
  return run;
}
const clockNow = () => partyBank().clock;
const ambientGap = () => T.PARTY_AMBIENT_SEC[0] + rnd() * (T.PARTY_AMBIENT_SEC[1] - T.PARTY_AMBIENT_SEC[0]);

/** Count what the lines quote ("pull 12", "that's 3 revives"): a pack was pulled, a hero was brought back. */
/** When a boss last went down (performance.now ms): the party's cosmetic hop and cheer, which is drawn, not said. */
export const emote = { bossAt: -1e9 };
export function partyNote(what: 'pull' | 'revive' | 'boss') {
  if (what === 'boss') { emote.bossAt = performance.now(); return; }
  const r = R(); if (!r) return; if (what === 'pull') r.pulls++; else r.revives++;
}
export const partyCounts = () => { const r = R(); return { pulls: r?.pulls ?? 0, revives: r?.revives ?? 0 }; };

// the party's own random: mulberry32 over the bank's state
function rnd(): number {
  const b = partyBank();
  b.rng = (b.rng + 0x6D2B79F5) >>> 0;
  let t = b.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function shuffle<T>(xs: T[]): T[] { for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; }
function sigOf(xs: string[]): number { let h = 2166136261; for (const s of xs) { for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ 124, 16777619); } return h >>> 0; }

/** The next index of `items` from its deck that passes `ok`, or -1 when none does right now (a deck that has run out
 *  is shuffled again with the said ones behind the unsaid, and the 15 minute rule holds back the recent). */
function draw(key: string, items: string[], ok: (i: number) => boolean, _thread = false): number {
  const b = partyBank(), sig = sigOf(items);
  let d = b.decks[key];
  if (!d || d.sig !== sig) d = b.decks[key] = { sig, left: shuffle(items.map((_, i) => i)) };
  d.left = d.left.filter(i => i < items.length);
  let k = d.left.findIndex(ok);
  if (k < 0 && d.left.length < items.length) {
    const used = items.map((_, i) => i).filter(i => !d.left.includes(i));
    d.left = [...d.left, ...shuffle(used)];
    k = d.left.findIndex(ok);
  }
  return k < 0 ? -1 : d.left.splice(k, 1)[0];
}
const recent = (who: Who, text: string) => clockNow() - (partyBank().said[who + '|' + text] ?? -1e9) < T.PARTY_REPEAT_SEC;

function slotValues(r: Run, ctx: Ctx): SlotValues {
  const n = r.night;
  return { time: fmtClock(n.clock), floor: n.floor, pulls: r.pulls, revives: r.revives, ...ctx.slots };
}
/** How long a line is on show: its reading time. */
export const readSec = (text: string) => Math.min(T.PARTY_SHOW_MAX_SEC, T.PARTY_SHOW_BASE_SEC + T.PARTY_SHOW_PER_CHAR * text.length);

/** Is the moment a trigger belongs to still on? A thread stops when it is not (a fight began, he left the dungeon). */
export function momentOk(trigger: string, n: Night = S.g.night!): boolean {
  if (!n || S.g.screen !== 'night') return false;
  const kind = kindOf(trigger);
  if (kind === 'town') return n.location === 'town';
  if (trigger === 'WALK' || trigger === 'AMBIENT') return n.location === 'dungeon' && n.phase !== 'battle';
  if (kind === 'fight') return n.location === 'dungeon' && (n.phase === 'battle' || (n.phase === 'walk' && !!n.pack));   // a pack in the corridor ahead is a pull too
  return true;
}

function emit(r: Run, u: Utter, first: boolean) {
  const sec = readSec(u.text), now = clockNow();
  sink.show(u, sec);
  r.last = now; r.busyUntil = now + sec;
  if (first) r.byTrigger[u.trigger] = now;
  const said = partyBank().said;
  said[u.who + '|' + u.text] = now;
  for (const k of Object.keys(said)) if (now - said[k] > T.PARTY_REPEAT_SEC) delete said[k];   // only the last 15 min matter (the decks hold the rest)
  partyKeep();
}

/** A moment in the night: maybe a line (or the start of a thread). True if something was said. A moment that cannot be
 *  shown yet (the sink is not ready) is held for PARTY_HOLD_SEC and tried again each frame: it waits, it is not lost. */
export function partySay(trigger: string, ctx: Ctx = {}): boolean {
  const r = R(), kind = kindOf(trigger);
  if (!r || !kind || !momentOk(trigger, r.night)) return false;
  const now = clockNow();
  if (now < r.busyUntil || r.thread || sink.busy?.()) return false;   // one voice at a time
  if (now - r.last < sink.gapSec) return false;
  if (!AMBIENT_TRIGGERS.includes(trigger) && now - (r.byTrigger[trigger] ?? -1e9) < T.PARTY_SAME_GAP_SEC) return false;   // (the ambient lines keep their own pace)
  const v = slotValues(r, ctx);
  let shownNot = false;
  const ths = THREADS[trigger];
  if (ths?.length && rnd() * T.PARTY_THREAD_ONE_IN < 1) {
    const i = draw('T|' + trigger, ths.map(t => t.id), k => ths[k].turns.every(([w, x]) => { const f = fill(x, v); return f !== null && !recent(w, f); }), true);
    if (i >= 0) {
      const th = ths[i], [who, text] = th.turns[0], u: Utter = { who, text: fill(text, v)!, trigger, kind, thread: th.id, turn: 0 };
      if (sink.ready && !sink.ready(u)) shownNot = true;
      else { emit(r, u, true); r.thread = { th, i: 1, at: r.busyUntil + T.PARTY_FOLLOW_SEC, ctx, gave: 0 }; r.held = null; return true; }
    }
  }
  const pool = SINGLES[trigger];
  if (!pool && !shownNot) return false;
  const speakers = (['B', 'M', 'L'] as Who[]).filter(w => pool?.[w]?.length && (!ctx.only || ctx.only.includes(w)) && (!ctx.who || ctx.who === w));
  for (const who of shuffle(speakers)) {
    const lines = pool![who]!;
    const i = draw(`S|${who}|${trigger}`, lines, k => { const f = fill(lines[k], v); return f !== null && !recent(who, f) && (!sink.ready || sink.ready({ who, text: f, trigger, kind })); }, false);
    if (i < 0) continue;
    emit(r, { who, text: fill(lines[i], v)!, trigger, kind }, true);
    r.held = null;
    return true;
  }
  // nothing could be shown right now: wait for it (a boss's wind-up ends, a curio's window closes)
  if (!r.held && sink.ready) r.held = { trigger, ctx, until: now + T.PARTY_HOLD_SEC };
  return false;
}

/** The moments with no event of their own: the ambient scheduler's, paced by PARTY_AMBIENT_SEC and not by the same-moment gap. */
const AMBIENT_TRIGGERS = ['FIGHT', 'WALK', 'AMBIENT', 'TOWN'];

/** The moment the dungeon is in, for the ambient line: a fight's one-liner, the walk's, or a stop's. */
function ambientTrigger(n: Night): string {
  if (n.location === 'town') return 'TOWN';   // on the cathedral's steps in Ravenhold
  if (n.phase === 'battle') return 'FIGHT';
  if (n.phase === 'walk') return rnd() < 0.5 ? 'WALK' : 'AMBIENT';
  return 'AMBIENT';
}

/** Each night frame: the party's clock runs; a thread's next turn comes when the line before it has ended; a held moment
 *  is tried again; and now and then, in the dungeon, a line with no moment of its own. */
export function partyUpdate(dt: number) {
  const g = S.g;
  if (g.screen !== 'night' || g.paused) return;
  partyBank().clock += dt;
  const r = R(); if (!r) return;
  const now = clockNow();
  if (r.thread) {
    if (now < r.thread.at) return;
    const p = r.thread, th = p.th, trig = th.trigger, kind = kindOf(trig)!;
    if (!momentOk(trig, r.night) || now > p.at + T.PARTY_HOLD_SEC) { r.thread = null; return; }   // the moment has passed: the exchange just stops
    if (sink.busy?.()) return;
    const [who, text] = th.turns[p.i], line = fill(text, slotValues(r, p.ctx));
    if (line === null || recent(who, line)) { r.thread = null; return; }
    const u: Utter = { who, text: line, trigger: trig, kind, thread: th.id, turn: p.i };
    if (sink.ready && !sink.ready(u)) return;   // over a cast bar or a curio's window: it waits
    emit(r, u, false);
    if (++p.i >= th.turns.length) r.thread = null; else p.at = r.busyUntil + T.PARTY_FOLLOW_SEC;
    return;
  }
  if (r.held) {
    if (now > r.held.until) r.held = null;
    else if (now >= r.retry) { r.retry = now + 0.25; const h = r.held; r.held = null; if (!partySay(h.trigger, h.ctx)) r.held = h; }
  }
  if ((r.night.location === 'dungeon' || r.night.location === 'town') && now >= r.nextAmbient && now >= r.retry) {
    r.retry = now + 0.5;
    if (partySay(ambientTrigger(r.night))) r.nextAmbient = now + ambientGap();
  }
}
/** For the tests: forget the night's state (not the bank). */
export function partyForgetNight() { run = null; }
