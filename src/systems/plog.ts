// The playtest log (#275; docs/design/balance-targets.md section 3). Local only, no server: one line per event, with the
// night (0 = Monday), the clock (game minutes), the floor and the seconds into the night, then the event's own fields.
// The sims write the same events with the same names (test/sim.ts, PLOG_OUT=file), so the scoreboard (test/targets.py)
// and the playtest logs read alike. The events and their fields are listed in docs/design/balance-targets.md section 3
// and in the table at the bottom of this file. The player never sees any of it, except the Export log button in pause.
import { S } from '../core/state';

export type LogVal = string | number | boolean | null;
export interface LogLine { n: number; c: number; f: number; s: number; e: string; [k: string]: LogVal }

const KEY = 'lootnight.log', MAX_LINES = 20000;
export const LOG: LogLine[] = [];
let nightSecs = 0;   // game seconds into the night (the watcher, plogwatch.ts, advances it)
let dirty = false, flushIn = 0;
/** What the systems tell the log between events: the last blow on a hero, the heroes down in this run's order, why a run ended. */
export const ctx = { lastMove: '', lastBy: '', down: [] as string[], runWhy: '' };

/** Advance the night's own second counter (one fixed step of the night). */
export function plogAdvance(dt: number) { nightSecs += dt; }
/** #477: a full bag, this night: the seconds it was full in the dungeon, the drops left behind on the floor while it was, and the clicks it refused. */
export const bagLog = { sec: 0, left: 0, refused: 0 };
/** Seconds of the night with the party in town, and of those the ones with Excel in front (#644): what the playtest has to answer about its clock. */
export const townLog = { sec: 0, xl: 0 };
export function plogNightStart() { nightSecs = 0; bagLog.sec = 0; bagLog.left = 0; bagLog.refused = 0; townLog.sec = 0; townLog.xl = 0; }
export const plogSecs = () => nightSecs;

const store = (): Storage | null => { try { return typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function' ? localStorage : null; } catch { return null; } };

/** Load what an earlier session logged (the playtester's log lives across sessions until he exports it). */
export function plogLoad() {
  const st = store(); if (!st) return;
  try {
    const raw = st.getItem(KEY); if (!raw) return;
    for (const l of raw.split('\n')) if (l) LOG.push(JSON.parse(l));
  } catch { /* a damaged log is dropped, never the game */ }
}

/** One event. Fields are flat numbers, strings, booleans (so a line is a JSON object on one line). */
export function plog(e: string, f: Record<string, LogVal> = {}) {
  const g = S.g, n = g.night;
  const line: LogLine = { n: g.day ?? 0, c: n ? Math.round(n.clock) : -1, f: n && n.location === 'dungeon' ? n.floor : 0, s: Math.round(nightSecs * 10) / 10, e, ...f };
  LOG.push(line);
  if (LOG.length > MAX_LINES) LOG.splice(0, LOG.length - MAX_LINES + 1000);
  dirty = true;
  return line;
}

/** An earn or a spend of Souls ('souls'), gold, dollars ('cash') or Goodwill: what, how much (section 3, Economy). */
export function eco(cur: 'souls' | 'gold' | 'cash' | 'goodwill', amt: number, what: string, f: Record<string, LogVal> = {}) {
  if (!amt) return;
  plog(amt > 0 ? 'earn' : 'spend', { cur, amt: Math.abs(Math.round(amt * 10) / 10), what, ...f });
}

/** Save to localStorage, at most every few real seconds (called from the frame loop). */
export function plogTick(real: number) {
  if (!dirty) return;
  flushIn -= real; if (flushIn > 0) return;
  plogFlush();
}
export function plogFlush() {
  flushIn = 4; if (!dirty) return;
  dirty = false;
  const st = store(); if (!st) return;
  try { st.setItem(KEY, LOG.map(l => JSON.stringify(l)).join('\n')); }
  catch { LOG.splice(0, Math.floor(LOG.length / 2)); try { st.setItem(KEY, LOG.map(l => JSON.stringify(l)).join('\n')); } catch { /* full: the log stops being kept, the game goes on */ } }
}

/** The whole log as JSON lines (the Export log button, the sims). */
export const plogText = () => LOG.map(l => JSON.stringify(l)).join('\n') + '\n';

/** The Export log button (pause): the log as a file the playtester sends back. */
export function plogExport() {
  plogFlush();
  const blob = new Blob([plogText()], { type: 'text/plain' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `loot-night-log-${new Date().toISOString().slice(0, 10)}.jsonl`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/*
 * The events (n night, c clock, f floor, s seconds into the night are on every line):
 *   newgame; night {tries}; screen {name}
 *   run {start}; run_end {start, end, res: banked|wiped, why, items, gold, souls, kept}
 *   run picks (RP5): rp_ready {waiting, earned, floor}; rp_offer {cards, n}; rp_pick {card, n, offer}; rp_skip {offer}; rp_reroll {offer};
 *     rp_end {taken, earned, waiting, skips, rerolls}; rp_check {kind, woken}; rp_relic_offer {boss, cards}; rp_relic {boss, card}
 *   down {hero, k (the order in this run)}; wipe {cause, move, down, away, awaySec, kept}
 *   boss {id, floor, try}; boss_end {id, floor, try, res: win|wipe, sec}
 *   away {where: excel|phone|door|pc|game, sec, missed (skill casts ready and left, while away)}
 *   earn / spend {cur: souls|gold|cash|goodwill, amt, what}; bal {souls, gold, cash, gw} (the night's end)
 *   drop {rar, up (an upgrade for a hero), ilvl, why}; equip {slot, rar, up, ilvl}; legend {why, drops}; set {set, pieces}
 *   visit {kind, cue (s from the first footstep to the door), hid (Excel was up)}; visit_end {kind, out: hidden|answered|caught|forgiven|...}
 *   catch {kind, warn (s from the first cue), hid, tell}; unplug {mood}
 *   answer {where: aside|chat|lapsit|lean, k: sweet|meh|rude|silent, hot (a boss winding up or a legendary on the floor)} (0.230.0: how often testers pick rude)
 *   ease {step, what}; grace {kept_items, kept_gold}
 *   night_end {ending, stars, depth, deep, unseen, sweet, secs, wipes, catches, fullSec, leftFull, refused} (#477: seconds with a full bag in the dungeon, drops left behind while it was full, takes it refused); tap {q: hard|next, v}
 *   cliff {step: shown|end} (the week-one cliffhanger, #312: n 6, c the Sunday's end clock)
 */
