import { T } from '../config/tuning';
import { S, type Night } from '../core/state';
import { fmtClock } from '../core/fx';
import { SINGLES, THREADS, NEEDS, WHO, fill, kindOf, type Who, type Kind, type SlotValues, type PartyThread } from '../data/party';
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
let sinkAway: PartySink | null = null;
/** The bubbles' sink (#249), or with `away` the phone's (#251): the away texts and the events go to the phone, not over the party. */
export function setPartySink(s: PartySink, away = false) { if (away) sinkAway = s; else sink = s; }
/** The away texts' own hooks (#251; systems/away.ts): is an absence on (so a text thread may go on), what the moment is
 *  while he is away (an event goes out as a text, a bubble's moment is dropped), and the absence's clock. */
export interface AwayHooks { on(): boolean; route(trigger: string, ctx: Ctx): { trigger: string; ctx: Ctx } | 'drop' | null; tick(dt: number): void }
let away: AwayHooks | null = null;
export function setAway(h: AwayHooks) { away = h; }

/** What the moment adds to the slots ({secs}, {gold}, {deaths}, {n}) and who it is about. */
export interface Ctx { slots?: SlotValues; who?: Who; only?: Who[]; thread?: boolean; clean?: boolean; rare?: boolean }   // thread: always a thread if one fits (the boys' three lines at a boss's door, #255); clean: nobody went down in the run just banked, rare: the drop left behind was a rare or better (#551)
const sinkOf = (kind: string): PartySink => (kind === 'away' && sinkAway ? sinkAway : sink);

type Pending = { th: PartyThread; i: number; at: number; ctx: Ctx; gave: number };
type Held = { trigger: string; ctx: Ctx; until: number };
type Run = { night: Night; last: number; textAt: number; busyUntil: number; byTrigger: Record<string, number>; pulls: number; revives: number; thread: Pending | null; held: Held | null; nextAmbient: number; retry: number };
let run: Run | null = null;
function R(): Run | null {
  const n = S.g.night;
  if (!n || S.g.screen !== 'night') return null;
  if (run?.night !== n) run = { night: n, last: -1e9, textAt: -1e9, busyUntil: 0, byTrigger: {}, pulls: 0, revives: 0, thread: null, held: null, nextAmbient: clockNow() + ambientGap(), retry: 0 };
  return run;
}
const clockNow = () => partyBank().clock;
const ambientGap = () => T.PARTY_AMBIENT_SEC[0] + rnd() * (T.PARTY_AMBIENT_SEC[1] - T.PARTY_AMBIENT_SEC[0]);

/** Count what the lines quote ("pull 12", "that's 3 revives"): a pack was pulled, a hero was brought back. */
/** When a boss last went down (performance.now ms): the party's cosmetic hop and cheer, which is drawn, not said. */
export const emote = { bossAt: -1e9 };
let wipeGold = 0;
/** The gold the last wipe cost (the unbanked run's), for the away texts' and the welcome back's {gold} (#251). */
export const partyWipeGold = () => wipeGold;
export function partyNote(what: 'pull' | 'revive' | 'boss' | 'wipe', n = 0) {
  if (what === 'boss') { emote.bossAt = performance.now(); return; }
  if (what === 'wipe') { wipeGold = n; return; }
  const r = R(); if (!r) return; if (what === 'pull') r.pulls++; else r.revives++;
}
/** He is back: an away text exchange still going stops (#251). */
export function partyEndAwayThread() { if (run?.thread && kindOf(run.thread.th.trigger) === 'away') run.thread = null; }
export const partyCounts = () => { const r = R(); return { pulls: r?.pulls ?? 0, revives: r?.revives ?? 0 }; };

// the party's own random: mulberry32 over the bank's state
export function partyRand(): number { return rnd(); }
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

/** What a line needs beyond its moment (its [tag] in the lines doc, #551): the party in the dungeon, in town, a clean run. */
function needOk(line: string, r: Run, ctx: Ctx): boolean {
  const need = NEEDS[line];
  return !need || (need === 'clean' ? !!ctx.clean : r.night.location === need);
}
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
  if (kind === 'away') return !!away?.on();   // a text goes on only while he is still away
  if (trigger === 'WALK' || trigger === 'AMBIENT') return n.location === 'dungeon' && n.phase !== 'battle';
  if (kind === 'fight') return n.location === 'dungeon' && (n.phase === 'battle' || (n.phase === 'walk' && !!n.pack));   // a pack in the corridor ahead is a pull too
  return true;
}

function emit(r: Run, u: Utter, first: boolean) {
  const sec = readSec(u.text), now = clockNow();
  sinkOf(u.kind).show(u, sec);
  if (u.kind === 'away') r.textAt = now;   // a text is no voice over the party: it does not hold the bubbles' one-at-a-time or their gap
  else { r.last = now; r.busyUntil = now + sec; }
  if (first) r.byTrigger[u.trigger] = now;
  const said = partyBank().said;
  said[u.who + '|' + u.text] = now;
  for (const k of Object.keys(said)) if (now - said[k] > T.PARTY_REPEAT_SEC) delete said[k];   // only the last 15 min matter (the decks hold the rest)
  partyKeep();
}

/** A moment in the night: maybe a line (or the start of a thread). True if something was said. A moment that cannot be
 *  shown yet (the sink is not ready) is held for PARTY_HOLD_SEC and tried again each frame: it waits, it is not lost. */
export function partySay(trigger: string, ctx: Ctx = {}): boolean {
  if (away) { const rt = away.route(trigger, ctx); if (rt === 'drop') return false; if (rt) { trigger = rt.trigger; ctx = rt.ctx; } }   // away: an event goes out as a text, a bubble's moment is dropped (#251)
  const r = R(), kind = kindOf(trigger);
  if (!r || !kind || !momentOk(trigger, r.night)) return false;
  const now = clockNow(), sink = sinkOf(kind);
  if (r.thread || sink.busy?.()) return false;   // one voice at a time
  if (kind !== 'away' && now < r.busyUntil) return false;   // (a text is not a voice over the party)
  if (kind !== 'away' && now - r.last < sink.gapSec) return false;
  if (!OWN_PACE(trigger) && now - (r.byTrigger[trigger] ?? -1e9) < T.PARTY_SAME_GAP_SEC) return false;   // (the ambient lines and the away texts keep their own pace)
  const v = slotValues(r, ctx);
  let shownNot = false;
  const ths = THREADS[trigger];
  if (ths?.length && (ctx.thread || rnd() * T.PARTY_THREAD_ONE_IN < 1)) {
    const i = draw('T|' + trigger, ths.map(t => t.id), k => ths[k].turns.every(([w, x]) => { const f = fill(x, v); return f !== null && !recent(w, f) && needOk(x, r, ctx); }), true);
    if (i >= 0) {
      const th = ths[i], [who, text] = th.turns[0], u: Utter = { who, text: fill(text, v)!, trigger, kind, thread: th.id, turn: 0 };
      if (sink.ready && !sink.ready(u)) shownNot = true;
      else { emit(r, u, true); r.thread = { th, i: 1, at: kind === 'away' ? now + T.AWAY_THREAD_TURN_SEC : r.busyUntil + T.PARTY_FOLLOW_SEC, ctx, gave: 0 }; r.held = null; return true; }
    }
  }
  const pool = SINGLES[trigger];
  if (!pool && !shownNot) return false;
  const speakers = (['B', 'M', 'L'] as Who[]).filter(w => pool?.[w]?.length && (!ctx.only || ctx.only.includes(w)) && (!ctx.who || ctx.who === w));
  for (const who of shuffle(speakers)) {
    const lines = pool![who]!;
    const i = draw(`S|${who}|${trigger}`, lines, k => { const f = fill(lines[k], v); return f !== null && !recent(who, f) && needOk(lines[k], r, ctx) && (!sink.ready || sink.ready({ who, text: f, trigger, kind })); }, false);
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
/** The triggers with a pace of their own: the ambient ones, the away texts (their own clock) and the welcome back (once a return). */
const OWN_PACE = (t: string) => AMBIENT_TRIGGERS.includes(t) || t.startsWith('AWAY_') || t.startsWith('BACK');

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
  away?.tick(dt);   // the absence's clock: the away texts and the welcome back (#251)
  const r = R(); if (!r) return;
  const now = clockNow();
  if (r.thread) {
    if (now < r.thread.at) return;
    const p = r.thread, th = p.th, trig = th.trigger, kind = kindOf(trig)!;
    if (!momentOk(trig, r.night) || now > p.at + T.PARTY_HOLD_SEC) { r.thread = null; return; }   // the moment has passed: the exchange just stops
    const sink = sinkOf(kind);
    if (sink.busy?.()) return;
    const [who, text] = th.turns[p.i], line = fill(text, slotValues(r, p.ctx));
    if (line === null || recent(who, line) || !needOk(text, r, p.ctx)) { r.thread = null; return; }
    const u: Utter = { who, text: line, trigger: trig, kind, thread: th.id, turn: p.i };
    if (sink.ready && !sink.ready(u)) return;   // over a cast bar or a curio's window: it waits
    emit(r, u, false);
    if (++p.i >= th.turns.length) r.thread = null; else p.at = kind === 'away' ? now + T.AWAY_THREAD_TURN_SEC : r.busyUntil + T.PARTY_FOLLOW_SEC;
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
