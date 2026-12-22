import { T } from '../config/tuning';
import { S } from '../core/state';
import { townBank, townKeep } from '../ui/prefs';
import { totalityNow } from './eclipse';
import { rules } from './week';
import {
  CATS, WEIGHTS, SINGLES, THREADS, NAMES, GATE_PERSONAS, GATE_HOP, RUNNER_PERSONAS, DANCER_PERSONA, ROLES, FLOORS, PRICES, RARITIES, NS,
  ECLIPSE_LINES, ECLIPSE_FIRST, ECLIPSE_LATE, TOTALITY_LINE, TEASE_EARLY, TEASE_FIVE, TEASE_MID, TEASE_THU, TEASE_FRI, TEASE_SAT, TEASE_CLOCK, TEASE_SUNDAY, type Cat, type Persona, type Where, type Name, type ThreadLine,
} from '../data/townchat';

// Ravenhold's chat (#252; docs/design/town-chat.md): who the players in town are, and what they say. This is the whole
// scheduler (which turn, who speaks, which line, when it ends); the renderer (render/page/isoframe.js) only says who is
// on screen and whether a bubble fits there. Text and pacing only: it never touches the game's Math.random (the seeded
// nights); its own generator, decks and cast live in the player's prefs (ui/prefs.ts, not the save) so no line repeats
// across visits, nights or a new game.
//   - the cast: twelve seats (four gate waiters, seven runners, a dancer) and the portal runner, a name for each from the
//     pool; rolled for a night, a third of the seats (T.TOWNCHAT_ROTATE) changing hands each night; a name is its persona for good
//   - a turn: the speaker (anyone in sight), then the category (from the persona's weights, the place, never the one just
//     said), then the next line of that category's deck; about one turn in four is a thread (two or three lines, the
//     nearest other player who may say the next one answers); one bubble at a time, never the same speaker twice in a row
//   - decks: each category's singles and threads are a shuffled deck, a line leaves it when said; a line is not said again
//     within T.TOWNCHAT_REPEAT_SEC of town time, counted across visits and nights

/** A player in the town: the renderer's `p` (name tag, figure) and the chat's persona. */
export interface Member { name: string; cls: Name['cls']; rar: Name['rar']; persona: Persona; role?: string; gate?: number; hop?: number; dance?: boolean }
export interface Cast { id: string; night: number; members: Member[] }
/** One player on screen, as the renderer sees him: where his head is, whether his body shows, whether he is on the portal's
 *  steps or in a door, how long before he leaves sight, and the place he stands (gate, square, street, door:<id>). */
export interface Head { p: Member; x: number; y: number; vis: boolean; steps?: boolean; until: number; place: string }
/** What is said now (or was): the bubble the renderer draws. `cat` and `tpl` (the template said) are for the tests. */
export interface Cur { p: Member; line: string; s: number; e: number; cut?: boolean; cat: Cat; tpl: string; turn: number; th?: number; idx?: number }
/** The open doors' building names by door id (the town's live data), for {building}. */
export interface Ctx { names: Record<string, string> }

// ---- the generator: mulberry32 over the bank's state
function rnd(): number {
  const b = townBank();
  b.rng = (b.rng + 0x6D2B79F5) >>> 0;
  let t = b.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = ([a, b]: number[]) => a + rnd() * (b - a);
function pick<X>(xs: X[]): X { return xs[Math.floor(rnd() * xs.length)]; }
function shuffle<X>(xs: X[]): X[] { for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; }
function sigOf(xs: string[]): number { let h = 2166136261; for (const s of xs) { for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ 124, 16777619); } return h >>> 0; }

// ---- the cast
export const SEATS: Persona[] = [...GATE_PERSONAS, ...RUNNER_PERSONAS, DANCER_PERSONA];
const PORTAL = NAMES.find(n => n.portal)!;
const pool = (p: Persona) => NAMES.filter(n => n.persona === p && !n.portal);
const validSeats = (xs: string[]) => xs.length === SEATS.length && new Set(xs).size === xs.length && xs.every((n, i) => NAMES.some(m => m.name === n && m.persona === SEATS[i] && !m.portal));

/** A cast from the last one: a fresh roll, or the same seats with T.TOWNCHAT_ROTATE of them given to a name that is not in the town. */
export function rollNames(prev: string[] | null): string[] {
  if (prev && validSeats(prev)) {
    const names = prev.slice();
    let done = 0;
    for (const i of shuffle(SEATS.map((_, k) => k))) {
      if (done >= T.TOWNCHAT_ROTATE) break;
      const alt = pool(SEATS[i]).filter(n => !names.includes(n.name));
      if (!alt.length) continue;
      names[i] = pick(alt).name; done++;
    }
    return names;
  }
  const names: string[] = [];
  for (const p of SEATS) names.push(pick(pool(p).filter(n => !names.includes(n.name))).name);
  return names;
}
function memberOf(n: Name, seat: number): Member {
  const m: Member = { name: n.name, cls: n.cls, rar: n.rar, persona: n.persona };
  if (n.role) m.role = n.role;
  if (seat >= 0 && seat < GATE_PERSONAS.length) { m.gate = seat; if (GATE_HOP[seat]) m.hop = GATE_HOP[seat]; }
  if (seat === SEATS.length - 1) m.dance = true;
  return m;
}
export function castOf(night: number, names: string[]): Cast {
  const members = names.map((nm, i) => memberOf(NAMES.find(n => n.name === nm)!, i));
  members.push(memberOf(PORTAL, -1));   // the one who walks up into the great door: in every cast
  return { id: names.join('|'), night, members };
}
let castCache: Cast | null = null;
/** The town's cast for this night (the first call of a night rolls it, the rest return it): the same objects until the night changes. */
export function townCast(night: number = S.g?.nightsPlayed ?? 0): Cast {
  if (castCache && castCache.night === night) return castCache;
  const b = townBank();
  let names: string[];
  if (b.cast && b.cast.night === night && validSeats(b.cast.names)) names = b.cast.names;
  else { names = rollNames(b.cast ? b.cast.names : null); b.cast = { night, names }; townKeep(); }
  return castCache = castOf(night, names);
}

// ---- the pool, by category
const SING: Record<Cat, number[]> = Object.fromEntries(CATS.map(c => [c, SINGLES.map((l, i) => (l.cat === c ? i : -1)).filter(i => i >= 0)])) as Record<Cat, number[]>;
const THR: Record<Cat, number[]> = Object.fromEntries(CATS.map(c => [c, THREADS.map((t, i) => (t.cat === c ? i : -1)).filter(i => i >= 0)])) as Record<Cat, number[]>;
const SIG_S = Object.fromEntries(CATS.map(c => [c, sigOf(SING[c].map(i => SINGLES[i].text))])) as Record<Cat, number>;
const SIG_T = Object.fromEntries(CATS.map(c => [c, sigOf(THR[c].map(i => THREADS[i].lines.map(l => l.text).join('/')))])) as Record<Cat, number>;
/** How many lines the pool holds (a thread's turns count), for the tests and the dev panel. */
export const POOL_SIZE = SINGLES.length + THREADS.reduce((n, t) => n + t.lines.length, 0);

const weight = (p: Persona, c: Cat) => WEIGHTS[p][c] ?? 0;
const whereOk = (w: Where[], place: string) => w.includes('any') || w.includes(place as Where) || (place.startsWith('door:') && (w.includes('door') || w.includes(place.slice(5) as Where)));
const keyS = (i: number) => 's|' + SINGLES[i].text;
const keyT = (i: number) => 't|' + THREADS[i].lines[0].text;
const clock = () => townBank().clock;
const recent = (key: string) => clock() - (townBank().said[key] ?? -1e9) < T.TOWNCHAT_REPEAT_SEC;
const mayLine = (l: ThreadLine, cat: Cat, persona: Persona) => (l.p ? l.p.includes(persona) : weight(persona, l.c ?? cat) > 0);

/** The next index of `items` from its deck that passes `ok` (a deck that has run out is shuffled again with the said ones behind the
 *  unsaid; the repeat floor in `ok` holds back the recent), or null when none passes now. Nothing leaves the deck until `take()`. */
function find(key: string, items: number[], sig: number, ok: (i: number) => boolean): { i: number; take(): void } | null {
  const b = townBank();
  let d = b.decks[key];
  if (!d || d.sig !== sig) d = b.decks[key] = { sig, left: shuffle(items.slice()) };
  d.left = d.left.filter(i => items.includes(i));
  let k = d.left.findIndex(ok);
  if (k < 0 && d.left.length < items.length) {
    d.left = [...d.left, ...shuffle(items.filter(i => !d.left.includes(i)))];
    k = d.left.findIndex(ok);
  }
  if (k < 0) return null;
  const i = d.left[k], deck = d;
  return { i, take: () => { const at = deck.left.indexOf(i); if (at >= 0) deck.left.splice(at, 1); } };
}

// ---- slots
type Dict = Record<string, string>;
const needs = (text: string, k: string) => text.includes('{' + k + '}');
function fill(text: string, d: Dict, h: Head, others: string[], ctx: Ctx): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => {
    switch (k) {
      case 'role': return h.p.role ?? (d.role ??= pick(ROLES));
      case 'floor': return d.floor ??= String(pick(FLOORS));
      case 'n': return d.n ??= String(pick(NS));
      case 'price': return d.price ??= pick(PRICES);
      case 'rarity': return d.rarity ??= pick(RARITIES);
      case 'name': return d.name ??= pick(others);
      case 'building': return h.place.startsWith('door:') && ctx.names[h.place.slice(5)] ? ctx.names[h.place.slice(5)] : (d.building ??= pick(Object.values(ctx.names)));
      default: return k;
    }
  });
}
/** Every value a slot may take (the tests expand each template with each). */
export const SLOTS: Record<string, string[]> = { role: ROLES, floor: [...new Set(FLOORS)].map(String), n: NS.map(String), price: PRICES, rarity: RARITIES };

// ---- the chat
export const state: { cur: Cur | null; log: Cur[] } = { cur: null, log: [] };
let next = T.TOWNCHAT_FIRST_SEC, lastName: string | null = null, lastCat: Cat | null = null, lastT: number | null = null, turn = 0;
let pend: { th: number; idx: number; dict: Dict; deadline: number; lines: number } | null = null;
/** For the tests: back to the start of a page (the bank stays). */
export function townChatReset() { state.cur = null; state.log = []; next = T.TOWNCHAT_FIRST_SEC; lastName = null; lastCat = null; lastT = null; pend = null; castCache = null; }   // (the turn counter runs on: it only numbers the turns)

const showSec = (text: string) => Math.max(T.TOWNCHAT_SHOW_SEC[0], Math.min(T.TOWNCHAT_SHOW_SEC[1], T.TOWNCHAT_SHOW_BASE_SEC + T.TOWNCHAT_SHOW_PER_CHAR * text.length));
const gap = () => between(T.TOWNCHAT_GAP_SEC);
const dist = (a: Head, b: Head) => Math.hypot(a.x - b.x, a.y - b.y);
/** A place pulls its own talk: at a door, the chores and the trading. */
const pull = (place: string, c: Cat) => (place.startsWith('door:') && (c === 'chore' ? 2.5 : c === 'trade' ? 1.5 : 1)) || 1;

/** What the strangers may say about the Eclipse now: the lines, their share of the turns, and how long before one comes again. Null outside
 *  week one. Before it the pool's own no-repeat holds; during it TOWNCHAT_ECL_REPEAT_SEC. */
export function eventLines(): { lines: string[]; p: number; every: number } | null {
  const n = S.g.night, r = rules(), d = r.day % 7;
  if (!n || r.week !== 1) return null;
  if (d === 6 && n.clock >= T.ECL_FROM) return { lines: [...ECLIPSE_LINES, ...(totalityNow() ? [TOTALITY_LINE] : []), ...(n.clock >= T.ECL_TOTAL ? ECLIPSE_LATE : ECLIPSE_FIRST)], p: T.TOWNCHAT_ECL_P, every: T.TOWNCHAT_ECL_REPEAT_SEC };
  const lines = d === 6 ? [...TEASE_CLOCK.filter(([from, to]) => n.clock >= from && n.clock < to).map(c => c[2]), ...TEASE_SUNDAY] : d < 2 ? [...TEASE_EARLY, ...(d === 1 ? TEASE_FIVE : [])] : [...TEASE_MID, ...(d >= 3 ? TEASE_THU : []), ...(d >= 4 ? TEASE_FRI : []), ...(d === 5 ? TEASE_SAT : [])];
  return { lines, p: T.TOWNCHAT_TEASE_P[d], every: T.TOWNCHAT_REPEAT_SEC };
}

type Chosen = { cat: Cat; thread: boolean; i: number; take(): void; text: string; dict: Dict };
/** The line this speaker says now, or null (nothing he may say, or nothing that fits). Nothing is spent until it is shown. */
function choose(h: Head, heads: Head[], ctx: Ctx, skip: Set<string>, fits: (h: Head, line: string) => boolean): Chosen | null {
  const persona = h.p.persona, others = heads.filter(o => o.p !== h.p && o.vis && !o.steps).map(o => o.p.name);
  const hasSlots = (text: string) => (!needs(text, 'name') || others.length > 0) && (!needs(text, 'building') || Object.keys(ctx.names).length > 0);
  const okS = (i: number) => { const l = SINGLES[i]; return !skip.has(keyS(i)) && (l.persona ? l.persona === persona : weight(persona, l.cat) > 0) && whereOk(l.where, h.place) && !recent(keyS(i)) && hasSlots(l.text); };
  const replier = (i: number) => {   // somebody near him who may say the next turn
    const th = THREADS[i], nx = th.lines[1];
    return heads.some(o => o.p !== h.p && o.vis && !o.steps && o.until >= T.TOWNCHAT_SHOW_SEC[0] && dist(o, h) <= T.TOWNCHAT_REPLY_PX && mayLine(nx, th.cat, o.p.persona) && hasSlots(nx.text));
  };
  const okT = (i: number) => { const th = THREADS[i], l = th.lines[0]; return !skip.has(keyT(i)) && mayLine(l, th.cat, persona) && whereOk(th.where, h.place) && !recent(keyT(i)) && hasSlots(l.text) && replier(i); };
  const all = CATS.filter(c => c !== lastCat && weight(persona, c) > 0).map(c => ({ c, s: SING[c].some(okS), t: THR[c].some(okT) })).filter(o => o.s || o.t);
  if (!all.length) return null;
  const ev = eventLines();   // the Eclipse: week one's teasers (E6, #547) and Sunday's own (E5, #538)
  if (ev && rnd() < ev.p) {
    const free = ev.lines.filter(l => !skip.has('e|' + l) && clock() - (townBank().said['e|' + l] ?? -1e9) >= ev.every && fits(h, l));
    if (free.length) { const text = pick(free); return { cat: 'party', thread: false, i: -1, take() {}, text, dict: {} }; }
  }
  const wantThread = rnd() < T.TOWNCHAT_THREAD_P;   // about one turn in four, whichever category it falls in
  let opts = all.filter(o => (wantThread ? o.t : o.s));
  const thread = opts.length > 0 ? wantThread : !wantThread;
  if (!opts.length) opts = all.filter(o => (wantThread ? o.s : o.t));
  const total = opts.reduce((n, o) => n + weight(persona, o.c) * pull(h.place, o.c), 0);
  let r = rnd() * total, o = opts[0];
  for (const q of opts) { r -= weight(persona, q.c) * pull(h.place, q.c); if (r < 0) { o = q; break; } }
  const f = thread ? find('t:' + o.c, THR[o.c], SIG_T[o.c], okT) : find('s:' + o.c, SING[o.c], SIG_S[o.c], okS);
  if (!f) return null;
  const dict: Dict = {}, tpl = thread ? THREADS[f.i].lines[0].text : SINGLES[f.i].text;
  return { cat: o.c, thread, i: f.i, take: f.take, text: fill(tpl, dict, h, others, ctx), dict };
}

function speak(t: number, h: Head, c: { cat: Cat; text: string; tpl: string; th?: number; idx?: number }) {
  const cur: Cur = { p: h.p, line: c.text, s: t, e: t + showSec(c.text), cat: c.cat, tpl: c.tpl, turn, th: c.th, idx: c.idx };
  state.cur = cur; lastName = h.p.name; lastCat = c.cat;
  state.log.push(cur); if (state.log.length > 400) state.log.shift();
}
function endTurn(t: number, lines: number) { pend = null; next = t + gap() + T.TOWNCHAT_THREAD_REST_SEC * Math.max(0, lines - 1); }

/** One frame of the chat. `heads`: the players in sight; `fits(h, line)`: the bubble has room over this head; `hold`: the party
 *  on the cathedral's steps is speaking (the crowd waits); `t`: real seconds (the town's night clock is stopped). */
export function tick(t: number, heads: Head[], fits: (h: Head, line: string) => boolean, hold: boolean, ctx: Ctx) {
  const dt = lastT == null || t < lastT ? 0 : Math.min(0.25, t - lastT); lastT = t;
  townBank().clock += dt;
  const cur = state.cur;
  if (cur && t >= cur.e) {   // his bubble is done: a thread's answer follows soon, else the gap
    state.cur = null;
    if (pend && !cur.cut) { next = t + between(T.TOWNCHAT_REPLY_SEC); pend.deadline = next + T.TOWNCHAT_THREAD_WAIT_SEC; }
    else endTurn(t, pend ? pend.lines : (cur.idx ?? 0) + 1);
  }
  if (state.cur || t < next || hold) return;
  if (pend) return answer(t, heads, fits, ctx);
  const skip = new Set<string>();
  const can = shuffle(heads.filter(h => h.vis && !h.steps && h.until >= T.TOWNCHAT_SHOW_SEC[0] && h.p.name !== lastName && h.p.persona));
  for (const h of can) {
    for (let tries = 0; tries < 2; tries++) {
      const c = choose(h, heads, ctx, skip, fits);
      if (!c) break;
      const key = c.i < 0 ? 'e|' + c.text : c.thread ? keyT(c.i) : keyS(c.i);
      if (h.until < showSec(c.text) || !fits(h, c.text)) { skip.add(key); continue; }   // nobody has spent anything: try another line
      c.take(); townBank().said[key] = clock(); turn++;
      speak(t, h, { cat: c.cat, text: c.text, tpl: c.i < 0 ? c.text : c.thread ? THREADS[c.i].lines[0].text : SINGLES[c.i].text, th: c.thread ? c.i : undefined, idx: c.thread ? 0 : undefined });
      pend = c.thread ? { th: c.i, idx: 1, dict: c.dict, deadline: 0, lines: 1 } : null;
      townKeep();
      return;
    }
  }
}
/** A thread's next turn: the nearest other player in sight who may say it, within reach of the one who just spoke. */
function answer(t: number, heads: Head[], fits: (h: Head, line: string) => boolean, ctx: Ctx) {
  const p = pend!, th = THREADS[p.th], ln = th.lines[p.idx];
  const prev = heads.find(h => h.p.name === lastName);
  if (!prev || t > p.deadline) return endTurn(t, p.lines);   // he left, or nobody can answer now: the thread just stops
  const near = heads.filter(h => h.p !== prev.p && h.vis && !h.steps && h.until >= T.TOWNCHAT_SHOW_SEC[0] && dist(h, prev) <= T.TOWNCHAT_REPLY_PX && mayLine(ln, th.cat, h.p.persona))
    .sort((a, b) => dist(a, prev) - dist(b, prev));
  const others = heads.filter(o => o.vis && !o.steps).map(o => o.p.name);
  for (const h of near) {
    const text = fill(ln.text, p.dict, h, others, ctx);
    if (h.until < showSec(text) || !fits(h, text)) continue;
    speak(t, h, { cat: ln.c ?? th.cat, text, tpl: ln.text, th: p.th, idx: p.idx });
    p.lines++; p.idx++;
    if (p.idx >= th.lines.length) pend = null;   // (the last line: the gap after it is `endTurn`'s, with the thread's rest)
    return;
  }
}
export const townChat = { cast: townCast, tick, state, size: POOL_SIZE };
export type TownChat = typeof townChat;
