import { timeStands } from './standstill';
import { T } from '../config/tuning';
import { eco } from './plog';
import { S, N, newQ4Save, type Q4Night, type Q4Save, type Q4Cell, type Q4Sum, type Q4StampName, type Q4Fx } from '../core/state';
import { Q4_TITLES, MACROS, Q4_LADDER, Q4_MON, q4Y, q4CellBox, q4TotBox, q4RevBox, q4BuyBox, Q4_MAIL_BOX, q4Addr, q4Val, type MacroId } from '../data/q4';
import { q4Sound } from '../ui/q4sound';
import { toastAs, fmtClock } from '../core/fx';
import { dayName } from './week';
import { noiseAdd } from './noise';
const toast = toastAs('EXCEL');

// Q4, the Excel clicker (#182 to #186; claude/loot-night-q4-handoff.md, design-archive-0.158:design/q4; docs/design/desk.md, Excel and Q4).
// One sheet: type the sales, Sum each month (a stamp rolls), Save the report; each pays more than the last, in dollars
// into the wallet. Golden cells, toys on the toolbar, six macros that run all night, titles by lifetime dollars, each
// promotion a mail from HR. A port of the reference's run (design-archive-0.158:design/q4/page/q4r.js, q4rRun), stateful: every action
// happens at Q4's clock (n.q4.t) and leaves times on what it made (cells, stamps, payments, particles), which
// render/page/q4.js draws. Hustle, Noise and looking busy are the build's (handoff 2.9). Numbers in tuning.ts.

const PENTA = [0, 2, 4, 7, 9];
/** The cues Q4 played, newest last: [at, cue, rate, volume] (tests and the videos: test/scripts/q4video.py). */
export const q4Heard: [number, string, number, number][] = [];

export function newQ4Night(): Q4Night {
  return { t: 0, tonight: 0, charge: 1, hustle: 0, tin: -99, lastAct: -99, asked: false, lastIn: null, prev: null, clearT: -99, saveT: -99,
    pay: [], log: [], status: [], keys: [], press: [], fx: [], fxSeed: 7, gold: null, goldNext: Infinity,
    crunchFrom: -99, crunchUntil: -99, x2From: -99, x2Until: -99, sortT: -99, fillReady: -99, fillT: -99, pivotT: [], unlockT: -99,
    buyT: -99, buyK: -1, focus: false, focusK: 0, internNext: Infinity, internLast: -99, internCell: -1, autoAt: Infinity, pivotNext: Infinity,
    promo: null, cues: [], rng: 0x9e3779b9 ^ ((S.g?.nightsPlayed ?? 0) * 7919 + 1) };
}

/** A save from before the redesign ({ life, rank, macros }) becomes the new one: the title kept, the macros that
 *  still exist kept, an empty report. */
export function q4Migrate(old: unknown): Q4Save {
  const o = (old ?? {}) as Record<string, unknown>;
  if (Array.isArray(o.cells)) return o as unknown as Q4Save;
  const q = newQ4Save(), m = (o.macros ?? {}) as Record<string, number>;
  q.life = Number(o.life) || 0; q.title = q.mailed = Math.max(0, Math.min(6, Number(o.rank) || 0));
  for (const [from, to] of [['intern', 'intern'], ['vlookup', 'vlookup'], ['cond', 'condfmt'], ['pivotm', 'pivotm'], ['pq', 'pq']]) if (m[from]) q.own[to] = m[from];
  return q;
}

/** A new night: the sheet from the save, its times put in the past (Q4's clock starts at 0). */
export function q4NightStart() {
  const g = S.g; g.q4 = q4Migrate(g.q4);
  const q = g.q4;
  q.cells = q.cells.map(c => (c ? { ...c, t: -50 } : null));
  q.sums = q.sums.map(s => (s ? { ...s, t: -49, land: -48 } : null));
  const n = N().q4;
  if (own('intern')) n.internNext = T.Q4_INTERN_SEC / own('intern');
  if (own('pivotm')) n.pivotNext = 1 / (T.Q4_PIVOTM_TURNS * own('pivotm'));
}

// ---------------------------------------------------------------- reading the state
const sv = () => S.g.q4;
/** A cell is done once all its digits are in (yours go in a key at a time; the Intern's and Fill Down's at once). */
export const cellDone = (c: Q4Cell | null) => !!c && (c.d == null || c.d >= String(c.v).length);
/** The cells you typed on the sheet now (the tutorial's cover: three typed, #195). */
export const q4YouCells = () => sv().cells.filter(c => !!c && c.by === 'you' && cellDone(c)).length;
/** Where your next digit goes: the cell you are typing, else the next empty one (-1: none). */
function openCell(): number {
  const q = sv(), p = q.cells.findIndex(c => !!c && c.by === 'you' && !cellDone(c));
  return p >= 0 ? p : q.cells.indexOf(null);
}
export const q4CanType = () => openCell() >= 0;
const nq = () => N().q4;
export const own = (id: MacroId | string) => sv().own[id] ?? 0;
export const macroCost = (id: MacroId | string) => Math.round(T.Q4_MACRO_BASE[id] * T.Q4_MACRO_GROWTH ** own(id));
/** The title the player has been told about (HR's mail opened): what is unlocked on screen. */
export const q4Shown = () => sv().mailed;
export const q4Up = () => { const n = N(); return n.monitor === 'excel' && !n.switching && n.monitorOff <= 0; };
const crunchOn = (t: number) => t >= nq().crunchFrom && t < nq().crunchUntil;
const x2On = (t: number) => t >= nq().x2From && t < nq().x2Until;
/** Everything Q4 pays times: the title, Crunch time, Sort. */
export const q4Mult = (t = nq().t) => T.Q4_TITLE_MULT ** sv().title * (crunchOn(t) ? T.Q4_CRUNCH_MULT : 1) * (x2On(t) ? T.Q4_SORT_MULT : 1);
/** Hustle now: x1 to x3 on what you do. */
export const q4Hustle = (t = nq().t) => { const n = nq(), m = T.Q4_HUSTLE_MAX - 1; return Math.max(1, 1 + m * n.hustle - (m * Math.max(0, t - n.tin)) / T.HUSTLE_DECAY_SEC); };
const macroX = () => 1 + T.Q4_PQ * own('pq');
const cellPay = (t: number, by: 'you' | 'macro') => T.Q4_CELL * (1 + T.Q4_VLOOKUP * own('vlookup')) * q4Mult(t) * (by === 'you' ? q4Hustle(t) : macroX());
/** What the macros make a second right now (the Intern's cells and the Pivot macro's turns). */
export function q4Rate(t = nq().t): number {
  return (own('intern') / T.Q4_INTERN_SEC + own('pivotm') * T.Q4_PIVOTM_TURNS * T.Q4_PIVOT_PAY) * cellPay(t, 'macro');
}
/** The month that is full and not summed (-1 none); with gold: only once its last cell has had its moment. */
export function q4Full(gold = false): number {
  const q = sv(), t = nq().t;
  for (let c = 0; c < 3; c++) {
    if (q.sums[c] || ![0, 1, 2, 3, 4].every(r => cellDone(q.cells[c * 5 + r]))) continue;
    if (gold && Math.max(...[0, 1, 2, 3, 4].map(r => q.cells[c * 5 + r]!.t)) + T.Q4_FULL_SEC > t) return -1;
    return c;
  }
  return -1;
}
export const q4Ready = () => sv().sums.every(Boolean);
/** Save is gold once the last stamp has had its moment. */
export const q4SaveGold = () => q4Ready() && sv().sums.every(s => s && nq().t >= s.land + T.Q4_SAVE_GOLD_SEC);
export function q4GoldNow() { const g = nq().gold, t = nq().t; return g && !g.taken && t >= g.t && t < g.t + T.Q4_GOLD_LIFE_SEC ? g : null; }
export const q4PromoOn = () => { const p = nq().promo, t = nq().t; return !!p && t >= p.at && t < p.end; };
export const q4FillOk = () => q4Shown() >= T.Q4_TOY_AT.fill && nq().t >= nq().fillReady && !sv().cells.every(cellDone);
/** What Space presses: whatever is gold, in this order (never typing, never Save: Ctrl+S saves; Paweł, 0.122.0). */
export function q4GoldPick(): Q4Act | null {
  if (q4GoldNow()) return { a: 'gold' };
  if (q4Full(true) >= 0) return { a: 'sum' };
  if (q4Shown() >= T.Q4_TOY_AT.sort && sv().sortCharge >= 1) return { a: 'sort' };
  if (!own('intern') && q4Shown() >= T.Q4_MACRO_AT.intern && shownWallet() >= macroCost('intern')) return { a: 'buy', id: 'intern' };
  return null;
}
/** Tonight's Q4 earnings as the big number shows them: each payment counts in as its coin or bill lands (Paweł,
 *  2026-11-29: the big number is tonight's Q4, not the wallet). */
export function shownTonight(): number {
  const n = nq(), T0 = n.t;
  let pend = 0;
  for (const [t, v] of n.pay) if (t > T0) pend += t - 0.3 < T0 ? v * ((t - T0) / 0.3) : v;
  return n.tonight - pend;
}
/** The wallet as the money shows it: payments count in as their coin or bill lands (0.3 s). */
export function shownWallet(): number {
  const n = nq(), T0 = n.t;
  let pend = 0;
  for (const [t, v] of n.pay) if (t > T0) pend += t - 0.3 < T0 ? v * ((t - T0) / 0.3) : v;
  return S.g.cash - pend;
}
/** The full sheet stops the Intern until you collect (the taskbar's Excel button flashes; until AutoSum is owned). */
export const q4SheetFull = () => own('intern') > 0 && !own('autosum') && sv().cells.every(cellDone);

// ---------------------------------------------------------------- randomness, particles, sounds
function rnd(): number {   // mulberry32 on Q4's own seed
  const n = nq(); let a = (n.rng = (n.rng + 0x6d2b79f5) | 0);
  a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
}
/** A stamp for a Sum: the odds, with Conditional Formatting moving a share of them a rung up. */
export function q4RollStamp(r = rnd(), up = rnd()): Q4StampName {
  let k = 0;
  for (const st of Q4_LADDER) { r -= T.Q4_STAMPS[st].p; if (r < 0) break; k++; }
  k = Math.min(k, Q4_LADDER.length - 1);
  if (k < Q4_LADDER.length - 1 && up < Math.min(T.Q4_COND_MAX, T.Q4_COND * own('condfmt'))) k++;
  return Q4_LADDER[k];
}
function rollGold(): 'bonus' | 'crunch' | 'copy' { const r = rnd(), [b, c] = T.Q4_GOLD_ODDS; return r < b ? 'bonus' : r < b + c ? 'crunch' : 'copy'; }
const fly = (t: number, x: number, y: number, n: number, item: 'coin' | 'bill', dur = 0.45, stag = 0.05, to: [number, number] | null = null) => {
  const q = nq(); q.fx.push({ k: 'fly', t, x, y, n, item, dur, stag, to, seed: q.fxSeed++ }); return t + dur + stag * (n - 1);
};
const burst = (t: number, x: number, y: number, n: number, shape: string, cols: string[], sp: number, life: number, g = 0, o: Partial<Q4Fx> = {}) => {
  const q = nq(); q.fx.push({ k: 'burst', t, x, y, n, shape, cols, sp, life, g, ...o, seed: q.fxSeed++ });
};
const cue = (t: number, name: string, rate = 1, vol = 1) => nq().cues.push([t, name, rate, vol]);
const log = (t: number, s: string, amt: number, o: { st?: string; busy?: boolean } = {}) => { const L = nq().log; L.push({ t, s, amt, ...o }); if (L.length > 12) L.shift(); };
const status = (t: number, s: string, ding = false) => { const L = nq().status; L.push([t, s, ding]); if (L.length > 8) L.shift(); };
const semi = (t: number) => (crunchOn(t) ? 7 : 0);   // Crunch time: the notes up a fifth

// ---------------------------------------------------------------- paying, and the promotions
function earn(t: number, amt: number, land: number) {
  const n = nq(), q = sv();
  S.g.cash += amt; eco('cash', amt, 'q4'); q.life += amt; n.tonight += amt; n.pay.push([land, amt]);
  checkPromo(land);
}
/** A title earned: one at a time (the next waits for this one's mail to close). Its mail opens 0.3 s after the
 *  payment lands, with Excel in front; earned in the RPG, it waits for the next tab-in. */
function checkPromo(land: number) {
  const q = sv(), n = nq();
  if (n.noPromo || q.title >= 6 || q.mailed < q.title || (n.promo && !n.promo.gone) || q.life < T.Q4_TITLE_AT[q.title + 1]) return;
  q.title++;
  if (q4Up()) openMail(land + T.Q4_PROMO_DELAY_SEC);
}
function openMail(at: number) {
  const n = nq(), title = sv().title, [mx, my, mw] = Q4_MAIL_BOX;
  n.promo = { title, at, end: at + T.Q4_PROMO_SEC, sent: dayName().slice(0, 3) + ' ' + fmtClock(N().clock) };
  // office-approved confetti: hole-punch chads, paper clips, sticky notes drifting down over the mail; stars by the subject; HR's stamp's ink
  burst(at + 0.25, mx + 4, my - 6, 34, 'chad', ['moon', 'pale', 'wsky', 'g6'], 22, 3.4, 34, { area: [mw - 8, 10], cone: [0.35, Math.PI - 0.35], top: true });
  burst(at + 0.35, mx + 4, my - 8, 5, 'clip', ['u4'], 18, 3.4, 42, { area: [mw - 8, 10], cone: [0.4, Math.PI - 0.4], top: true });
  burst(at + 0.3, mx + 4, my - 8, 4, 'sticky', ['pale'], 16, 3.6, 30, { area: [mw - 8, 10], cone: [0.4, Math.PI - 0.4], top: true });
  burst(at + 0.35, mx + 150, my + 85, 6, 'star', ['gold', 'pale'], 45, 0.9, 0, { big: true, top: true });
  burst(at + 0.75, mx + mw - 44, my + 146, 12, 'dot', ['g5'], 55, 0.5, 120, { top: true });
  cue(at, 'q4_mail'); cue(at + 0.75, 'q4_stamp_checked', 1, 0.9);
}

// ---------------------------------------------------------------- typing, the Intern, golden cells
/** A whole cell at once (the Intern, Fill Down, Copy-paste; your half-typed cell too): its digits roll in. */
function typeAt(t: number, by: 'you' | 'intern', i0?: number, quiet = false): boolean {
  const q = sv(), i = i0 ?? q.cells.indexOf(null);
  if (i < 0 || cellDone(q.cells[i])) return false;
  q.cells[i] = { v: q4Val(q.sheet, i), t, by } as Q4Cell;
  cellPaid(t, i, by, quiet);
  return true;
}
/** Your key: the next digit of the cell you are typing (a key a digit, Paweł, 0.122.0); the last one completes it. */
function typeDigit(t: number): boolean {
  const q = sv(), i = openCell(); if (i < 0) return false;
  const c = q.cells[i] ?? (q.cells[i] = { v: q4Val(q.sheet, i), t, by: 'you', d: 0 } as Q4Cell);
  c.d = (c.d ?? 0) + 1; c.t = t;
  const note = 2 ** (cellSemi(t, i) / 12);
  if (cellDone(c)) cellPaid(t, i, 'you', false);
  else cue(t, 'q4_digit', note * [0.5, 0.75][c.d - 1], 1);   // the cell's figure climbs to its note: an octave under, a fourth under, the note
  return true;
}
const cellSemi = (t: number, i: number) => PENTA[i % 5] + Math.floor(i / 5) * 2 + semi(t);
/** A cell is in: it pays, sparks, flies its coin, says so in the ledger and plays its note. */
function cellPaid(t: number, i: number, by: 'you' | 'intern', quiet: boolean) {
  const q = sv(), n = nq();
  const amt = cellPay(t, by === 'you' ? 'you' : 'macro'), [cx, cy, cw] = q4CellBox(i);
  burst(t + 0.06, cx + cw - 8, cy + 5, by === 'you' ? 7 : 4, 'spark', by === 'you' ? ['gold', 'g5', 'copper'] : ['u5', 'u4'], 60, 0.38, 90, { cone: [-Math.PI * 1.1, 0.1] });
  earn(t, amt, fly(t + 0.1, cx + cw - 10, cy + 4, 1, 'coin', 0.42) + 0.15);
  if (!quiet) log(t + 0.12, by === 'you' ? q4Addr(i) + ' typed' : 'The Intern typed ' + q4Addr(i), amt);
  if (by === 'you' && q4Shown() >= T.Q4_TOY_AT.sort) q.sortCharge = Math.min(1, Math.round((q.sortCharge + T.Q4_SORT_CHARGE) * 1e6) / 1e6);   // (ten tenths make 1, not 0.9999...)
  if (by !== 'you') { n.internLast = t; n.internCell = i; }
  cue(t, 'q4_cell', 2 ** (cellSemi(t, i) / 12), by === 'you' ? 1 : 0.45);
}
function spawnGold(t: number) {
  const n = nq(), q = sv(), herIn = N().visit?.stage === 'in';
  const p = n.plan?.length ? n.plan.shift()! : { t, i: Math.floor(rnd() * 15), out: rollGold() };
  n.goldNext = n.plan ? (n.plan[0]?.t ?? Infinity) : t + (T.Q4_GOLD_GAP_SEC[0] + rnd() * (T.Q4_GOLD_GAP_SEC[1] - T.Q4_GOLD_GAP_SEC[0])) / (herIn ? T.Q4_GOLD_HER : 1);
  const filled = q.cells.map((c, i) => (cellDone(c) ? i : -1)).filter(i => i >= 0);
  if (!filled.length) return;   // nothing typed yet: it skips
  const i = cellDone(q.cells[p.i]) ? p.i : filled.reduce((a, b) => (Math.abs(b - p.i) < Math.abs(a - p.i) ? b : a));
  n.gold = { t: p.t, i, out: p.out };
  cue(p.t, 'q4_goldup');
}

// ---------------------------------------------------------------- the actions
export type Q4Act = { a: string; c?: number; id?: string; tip?: string; d?: number; close?: boolean; stamp?: Q4StampName; x?: number; y?: number; k?: string };

function doSum(t: number, c0: number | undefined, by: 'you' | 'macro', forced?: Q4StampName) {
  const q = sv(), n = nq();
  const c = c0 != null && !q.sums[c0] && [0, 1, 2, 3, 4].every(r => q.cells[c0 * 5 + r]) ? c0 : q4Full(); if (c < 0) return;
  let st = forced ?? q4RollStamp(); if (q.firstSum) st = 'CHECKED'; q.firstSum = false;
  const D = T.Q4_STAMPS[st], total = [0, 1, 2, 3, 4].reduce((a, r) => a + q.cells[c * 5 + r]!.v, 0), land = t + T.Q4_ROLL_SEC + D.hit;
  const amt = T.Q4_SUM * D.x * q4Mult(t) * (by === 'you' ? q4Hustle(t) : macroX());
  q.sums[c] = { t, total, st, land, amt, c } as Q4Sum;
  const [tx, ty] = q4TotBox(c), [rx, ry] = q4RevBox(c), cn = ({ CHECKED: 'g5', TIDY: 'steel', BALANCED: 'arcane', 'AUDIT-PROOF': 'ember' } as Record<string, string>)[st] || 'u4', rank = Q4_LADDER.indexOf(st);
  burst(t, tx + 26, ty + 5, 12, 'spark', ['gold', 'copper', 'pale'], 70, 0.35, 40);                       // the press
  burst(land, rx + 26, ry + 5, [5, 14, 18, 26, 44][rank], 'dot', [cn], 80, 0.6, 150);                    // the stamp's ink
  if (rank >= 1) burst(land, rx + 26, ry + 5, [0, 2, 4, 6, 10][rank], 'star', [cn, 'gold'], 55, 0.7, 0, { cone: [-Math.PI, 0], big: rank >= 3 });
  if (rank >= 3) burst(land, rx + 26, ry + 5, rank === 4 ? 50 : 20, 'spark', rank === 4 ? ['ember', 'gold', 'copper'] : ['arcane', 'gold'], rank === 4 ? 140 : 90, 0.8, 70);
  const billsAt = land + 0.05;
  earn(t, amt, fly(billsAt, tx + 20, ty + 2, [2, 3, 4, 6, 10][rank], 'bill', 0.5, 0.06) + 0.15); n.press.push([t, 'sum' + c]);
  log(land, Q4_MON[c] + ' summed' + (st === 'none' ? '' : ', ' + st + ' x' + D.x), amt, { st });
  cue(t, 'q4_sum', 2 ** ((c * 2 + semi(t)) / 12)); cue(land, 'q4_stamp_' + ['none', 'checked', 'tidy', 'balanced', 'audit'][rank]); cue(billsAt + 0.5, 'q4_kaching');
}
function doSave(t: number, by: 'you' | 'macro') {
  const q = sv(), n = nq();
  if (!q4Ready()) return;
  const extra = q.sums.reduce((a, s) => a + T.Q4_SUM * (T.Q4_STAMPS[s!.st].x - 1), 0), bonus = (T.Q4_SAVE + extra) * q4Mult(t) * (by === 'you' ? q4Hustle(t) : macroX());
  burst(t, 150, q4Y(12) + 5, 16, 'spark', ['gold', 'copper', 'pale'], 80, 0.4, 40);
  burst(t + T.Q4_CLEAR_SEC, 60, q4Y(2), 26, 'paper', ['moon'], 40, 0.75, -40, { area: [156, 60], cone: [-Math.PI * 0.9, -Math.PI * 0.1] });   // the sheet clears
  earn(t, bonus, fly(t + 0.05, 190, q4Y(12) + 3, 6, 'bill', 0.55, 0.05) + 0.15); n.press.push([t, 'save']);
  log(t + 0.2, 'Saved FINAL_v' + (4 + q.saves) + (extra ? ', stamps paid again' : ''), bonus);
  n.prev = { cells: q.cells, sums: q.sums, sheet: q.sheet }; n.clearT = t + T.Q4_CLEAR_SEC; q.saves++; n.saveT = t;
  q.cells = Array(15).fill(null); q.sums = [null, null, null]; q.sheet++; q.firstSum = true;
  cue(t, 'q4_save'); cue(t + 0.6, 'q4_kaching');
}
function doBuy(t: number, id: string) {
  const q = sv(), n = nq(), k = MACROS.findIndex(m => m.id === id), m = MACROS[k];
  if (!m || q4Shown() < T.Q4_MACRO_AT[id]) return;
  const c = macroCost(id); if (S.g.cash < c) return;
  S.g.cash -= c; eco('cash', -c, 'q4:' + id); q.own[id] = own(id) + 1;
  if (id === 'intern') n.internNext = t + T.Q4_INTERN_SEC / own('intern');
  if (id === 'pivotm') n.pivotNext = t + 1 / (T.Q4_PIVOTM_TURNS * own('pivotm'));
  if (id === 'autosum') n.autoAt = Infinity;
  n.buyT = t; n.buyK = k;
  const [bx, by, bw] = q4BuyBox(k);
  fly(t, 250, 88, 4, 'coin', 0.35, 0.04, [bx + bw / 2, by + 5]);
  burst(t + 0.4, bx + bw / 2, by + 5, 10, 'star', ['gold', 'pale'], 50, 0.55, 0, { big: true }); burst(t + 0.4, bx + bw / 2, by + 5, 12, 'spark', ['gold', 'copper'], 70, 0.4, 60);
  log(t, (id === 'intern' ? 'Hired an Intern' : 'Bought ' + m.name) + (own(id) > 1 ? ' (x' + own(id) + ')' : ''), -c);
  cue(t, 'q4_buy');
}

/** One of your actions (a key or a click), the reference's q4rRun branch for it. */
export function q4Do(e: Q4Act) {
  if (!q4Up()) return;
  const n = nq(), q = sv(), t = n.t;
  // you look busy, and it makes a little Noise (the Silent keys halve it)
  noiseAdd(T.Q4_NOISE * (S.g.owned?.includes('keys') ? 0.5 : 1));
  n.lastAct = N().threat; n.asked = false; n.lastIn = t;
  if (e.k) { n.keys.push([t, e.k]); if (n.keys.length > 4) n.keys.shift(); }
  const pressed = (id: string) => n.press.push([t, id]);
  switch (e.a) {
    case 'type': if (!typeDigit(t)) status(t, q4Ready() ? 'Report done. Save it: Ctrl+S.' : 'Month full. Sum it: Space.'); break;
    case 'sum': doSum(t, e.c, 'you', e.stamp); break;
    case 'save': doSave(t, 'you'); break;
    case 'buy': doBuy(t, e.id || 'intern'); break;
    case 'focus': if (e.close) n.focus = false; else if (e.d) n.focusK = (n.focusK + e.d + 6) % 6; else { n.focus = !n.focus; n.focusK = 0; } break;
    case 'gold': {
      const g = q4GoldNow(); if (!g) break; g.taken = t; pressed('gold');
      const [gx, gy, gw] = q4CellBox(g.i); burst(t, gx + gw / 2, gy + 5, 16, 'star', ['gold', 'pale'], 80, 0.7, 40, { big: true });
      if (g.out === 'crunch') burst(t, gx + gw / 2, gy + 5, 40, 'spark', ['gold', 'copper', 'ember'], 150, 0.75, 60);
      cue(t, 'q4_goldgrab');
      if (g.out === 'bonus') { const amt = Math.max(T.Q4_BONUS_PAY * cellPay(t, 'you'), T.Q4_BONUS_MACRO_SEC * q4Rate(t)); earn(t, amt, fly(t + 0.05, gx + gw / 2, gy + 3, 8, 'coin', 0.5, 0.04) + 0.15); log(t, 'Golden cell: Bonus, 20 cells\' pay', amt); }
      else if (g.out === 'crunch') { n.crunchFrom = t; n.crunchUntil = t + T.Q4_CRUNCH_SEC; log(t, 'Golden cell: Crunch time, x5 for 8 s', 0); }
      else { let k = 0; const w0 = S.g.cash; for (let i = 0; i < 15; i++) if (!cellDone(q.cells[i])) typeAt(t + 0.05 + T.Q4_FILL_TICK_SEC * k++, 'you', i, true); log(t, 'Golden cell: Copy-paste, ' + k + ' cells', S.g.cash - w0); }
      break;
    }
    case 'sort': {
      if (q4Shown() < T.Q4_TOY_AT.sort || q.sortCharge < 1) break;
      q.sortCharge = 0; n.sortT = t; n.x2From = t + T.Q4_SORT_FLAP_SEC; n.x2Until = t + T.Q4_SORT_FLAP_SEC + T.Q4_SORT_SEC; pressed('sort');
      const amt = T.Q4_SORT_PAY * T.Q4_CELL * q4Mult(t) * q4Hustle(t), f = t + T.Q4_SORT_FLAP_SEC;
      burst(f, 60, q4Y(2), 14, 'dot', ['u4', 'u5'], 22, 0.4, 60, { area: [156, 60] }); burst(f, 167, 31, 10, 'star', ['gold', 'pale'], 50, 0.55, 30, { big: true });
      earn(t, amt, fly(f, 167, 33, 3, 'coin', 0.45, 0.05) + 0.15); log(f, 'Sorted, x2 for 5 s', amt);
      cue(t, 'q4_sort');
      break;
    }
    case 'fill': {
      if (q4Shown() < T.Q4_TOY_AT.fill || t < n.fillReady) break;
      const i0 = q.cells.findIndex(c => !cellDone(c)); if (i0 < 0) break;
      const c = Math.floor(i0 / 5); let k = 0; const w0 = S.g.cash;
      for (let r = 0; r < 5; r++) if (!cellDone(q.cells[c * 5 + r])) typeAt(t + T.Q4_FILL_TICK_SEC * k++, 'you', c * 5 + r, true);
      burst(t, 208, 31, 10, 'spark', ['wnavy', 'gold', 'copper'], 60, 0.4, 60);
      n.fillReady = t + T.Q4_FILL_REST_SEC; n.fillT = t; pressed('fill'); log(t + 0.2, 'Filled down ' + Q4_MON[c] + ', ' + k + ' cells', S.g.cash - w0);
      cue(t, 'q4_fill');
      break;
    }
    case 'pivot': {
      if (q4Shown() < T.Q4_TOY_AT.pivot) break;
      const amt = T.Q4_PIVOT_PAY * cellPay(t, 'you'); n.pivotT.push(t); if (n.pivotT.length > 8) n.pivotT.splice(0, 4);   // (a multiple of four: the icon keeps its turn)
      burst(t, 239, 31, 12, 'spark', ['wsky', 'wnavy', 'gold'], 65, 0.45, 50); earn(t, amt, fly(t + 0.05, 239, 33, 1, 'coin', 0.4) + 0.15); pressed('pivot'); log(t + 0.1, 'Pivoted the report', amt);
      cue(t, 'q4_pivot');
      break;
    }
    case 'busy': {
      const amt = cellPay(t, 'you');
      if (e.x != null) burst(t, e.x, e.y!, 3, 'spark', ['u4'], 30, 0.2);
      earn(t, amt, e.x != null ? fly(t, e.x, e.y!, 1, 'coin', 0.42) + 0.15 : t + 0.1); log(t, e.tip || 'Looks busy.', amt, { busy: true });
      cue(t, 'q4_busy');
      break;
    }
    case 'ding': status(t, e.tip || '', true); cue(t, 'q4_ding'); break;
    case 'closePromo': { const p = n.promo; if (p && t >= p.at) p.end = Math.min(p.end, t); break; }
  }
}

/** A key on Excel (the reference's keydown handler). Returns false for the build's own keys (Tab, G, H, the F-keys). */
export function q4Key(k: string, ctl: boolean, alt: boolean): boolean {
  if (['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'g', 'G', 'h', 'H'].includes(k) || /^F\d+$/.test(k)) return false;
  if (ctl && !/^[sSdD]$/.test(k)) return false;
  if (alt && !/^[mM]$/.test(k)) return false;
  const n = nq(), lab = k === ' ' ? 'Space' : ctl ? 'Ctrl+' + k.toUpperCase() : alt ? 'Alt+M' : k.length === 1 ? k.toUpperCase() : k.replace('Arrow', '');
  const typeOr = (): Q4Act => (q4CanType() ? { a: 'type' } : { a: 'ding', tip: q4Ready() ? 'Report done. Save it: Ctrl+S.' : 'Month full. Sum it: Space.' });
  const locked = (at: number) => ({ a: 'ding', tip: 'Unlocks at ' + Q4_TITLES[at] + '.' });
  let ev: Q4Act | null = null;
  if (q4PromoOn()) ev = { a: 'closePromo' };
  else if (ctl && /[sS]/.test(k)) ev = q4Ready() ? { a: 'save' } : { a: 'ding', tip: 'Sum all three months first.' };
  else if (ctl) ev = q4Shown() < T.Q4_TOY_AT.fill ? locked(T.Q4_TOY_AT.fill) : q4FillOk() ? { a: 'fill' } : { a: 'ding', tip: 'Fill Down is resting.' };
  else if (alt) ev = { a: 'focus' };
  else if (n.focus && k === 'Escape') ev = { a: 'focus', close: true };
  else if (n.focus && (k === 'ArrowUp' || k === 'ArrowDown')) ev = { a: 'focus', d: k === 'ArrowUp' ? -1 : 1 };
  else if (n.focus && k === 'Enter') { const m = MACROS[n.focusK], at = T.Q4_MACRO_AT[m.id]; ev = q4Shown() < at ? locked(at) : S.g.cash >= macroCost(m.id) ? { a: 'buy', id: m.id } : { a: 'ding', tip: 'Not enough money yet: ' + money(macroCost(m.id)) + '.' }; }
  else if (k === 'Escape') return false;   // nothing picked: the build's Esc (pause)
  else if (k === ' ') ev = q4GoldPick() || { a: 'ding', tip: q4Ready() ? 'Report done. Save it: Ctrl+S.' : 'Space presses what is gold. Type with the other keys.' };
  else ev = typeOr();
  ev.k = lab;
  q4Do(ev);
  return true;
}
export const money = (v: number) => '$' + (v >= 1000 ? Math.round(v).toLocaleString('en-US') : v.toFixed(2));

/** The switch to Excel just finished: Hustle is what the RPG charged; the first golden cell in 9 to 13 s; a mail
 *  that waited opens. */
export function q4Enter() {
  const n = nq(), t = n.t; n.hustle = n.charge; n.charge = 0; n.tin = t;
  if (!n.plan) n.goldNext = t + T.Q4_GOLD_FIRST_SEC[0] + rnd() * (T.Q4_GOLD_FIRST_SEC[1] - T.Q4_GOLD_FIRST_SEC[0]);
  if ((!n.promo || n.promo.gone) && sv().mailed < sv().title) openMail(t + T.Q4_PROMO_DELAY_SEC);
}

/** Looking busy (handoff 4.5): while she is in and Excel is up, how fast her visit runs. Busy (an action in the last
 *  2 s): x1.5, she leaves sooner. Idle 3 s: it waits ("What are you working on?") until you act. Never a catch. */
export function q4Look(): number {
  const n = N(), idle = n.threat - n.q4.lastAct;
  n.q4.asked = idle >= T.Q4_IDLE_SEC;
  return idle < T.Q4_BUSY_SEC ? T.Q4_BUSY_MULT : n.q4.asked ? 0 : 1;
}

export function updateQ4(dt: number) {
  if (timeStands()) return;   // he looks at the town (#644): the macros and Hustle wait with the rest of the night
  const N0 = N(), n = N0.q4, q = sv(), up = q4Up();
  n.t += dt; const t = n.t;
  if (!up && N0.monitor === 'rpg' && !N0.switching) n.charge = Math.min(1, n.charge + dt / T.HUSTLE_RECHARGE_SEC);   // Hustle charges in the RPG
  // the macros: all night, in the RPG and the town too (not while paused, not between nights)
  while (own('intern') && n.internNext <= t) { typeAt(n.internNext, 'intern'); n.internNext += T.Q4_INTERN_SEC / own('intern'); }
  while (own('pivotm') && n.pivotNext <= t) {
    const tp = n.pivotNext; n.pivotNext += 1 / (T.Q4_PIVOTM_TURNS * own('pivotm'));
    n.pivotT.push(tp); if (n.pivotT.length > 8) n.pivotT.splice(0, 4);
    const amt = T.Q4_PIVOT_PAY * cellPay(tp, 'macro'); earn(tp, amt, fly(tp + 0.05, 239, 33, 1, 'coin', 0.4) + 0.15); cue(tp, 'q4_pivot', 1, 0.5);
  }
  if (own('autosum')) {   // AutoSum presses a gold Total, then a gold Save, a moment after it lights up
    const wait = T.Q4_AUTOSUM_SEC / own('autosum'), full = q4Full(true), save = q4SaveGold();
    if (full < 0 && !save) n.autoAt = Infinity;
    else if (n.autoAt === Infinity) n.autoAt = t + wait;
    else if (t >= n.autoAt) { n.autoAt = Infinity; if (full >= 0) doSum(t, full, 'macro'); else doSave(t, 'macro'); }
  }
  // golden cells, only while Excel is in front
  if (up && t >= n.goldNext && !q4GoldNow()) spawnGold(t);
  if (n.gold && t >= n.gold.t + T.Q4_GOLD_LIFE_SEC) n.gold = null;
  // HR's mail: the title shows once it opens; closed, it crumples into the bin and the new toys blink
  const p = n.promo;
  if (p) {
    if (!p.mailed && t >= p.at) { p.mailed = true; q.mailed = p.title; toast('Mail from HR: you are ' + (/^[AEIOU]/.test(Q4_TITLES[p.title]) ? 'an ' : 'a ') + Q4_TITLES[p.title] + '.', '#9fe08a'); }
    if (!p.gone && t >= p.end) { p.gone = true; n.unlockT = p.end; cue(p.end, 'q4_bin'); }
    if (p.gone && n.promo === p) checkPromo(t);   // the next title, if it is earned already
    if (n.promo === p && t >= p.end + 4) n.promo = null;
  }
  // the sounds that are due: Excel's own, heard only with Excel in front
  if (n.cues.length) {
    const due = n.cues.filter(c => c[0] <= t); n.cues = n.cues.filter(c => c[0] > t);
    if (up) for (const [at, name, rate, vol] of due) if (t - at < 0.25) { q4Sound(name, rate, vol); q4Heard.push([at, name, rate, vol]); if (q4Heard.length > 400) q4Heard.shift(); }
  }
  // forget what has finished
  if (n.fx.length > 40 || (n.fx.length && Math.floor(t * 2) !== Math.floor((t - dt) * 2))) n.fx = n.fx.filter(f => t < f.t + (f.k === 'fly' ? (f.dur ?? 0) + (f.stag ?? 0) * f.n + 0.3 : (f.life ?? 0)) || (f.top && !!p));
  if (n.pay.length > 8) n.pay = n.pay.filter(([lt]) => lt > t - 0.2);   // landed a moment ago: the money's bump
  if (n.prev && t > n.clearT + 1) n.prev = null;
  if (n.press.length > 8) n.press = n.press.filter(([pt]) => t - pt < 0.2);
}

/** Tests and stills: a scene of the reference's clips (its init, golden cells on a script, Hustle tab-in so long ago). */
export function q4Scene(o: { cells?: number[]; sums?: (Q4StampName | null)[]; wallet?: number; life?: number; title?: number; own?: Record<string, number>; saves?: number; sheet?: number; sortCharge?: number; internNext?: number; lastIn?: number; tin?: number; gold?: { t: number; i: number; out: 'bonus' | 'crunch' | 'copy' }[]; firstSum?: boolean; noPromo?: boolean }) {
  const q = newQ4Save();
  q.sheet = o.sheet ?? 0; q.saves = o.saves ?? 0; q.title = q.mailed = o.title ?? 0; q.own = { ...(o.own ?? {}) }; q.life = o.life ?? 0; q.sortCharge = o.sortCharge ?? 0;
  (o.cells ?? []).forEach((v, i) => { if (v) q.cells[i] = { v, t: -50, by: 'you' }; });
  (o.sums ?? []).forEach((st, c) => { if (st) { const total = [0, 1, 2, 3, 4].reduce((a, r) => a + (q.cells[c * 5 + r]?.v ?? 0), 0); q.sums[c] = { t: -49, total, st, land: -48, amt: 0, c }; } });
  q.firstSum = o.firstSum ?? !q.sums.some(Boolean);
  S.g.q4 = q; S.g.cash = o.wallet ?? 0;
  const n = N().q4 = newQ4Night(); n.tonight = o.wallet ?? 0;   // the reference's money: what came in tonight before the scene
  n.hustle = 1; n.tin = o.tin ?? 0; n.charge = 0;
  n.lastIn = o.lastIn ?? (o.cells ? -50 : null);
  if (own('intern')) n.internNext = o.internNext ?? 0.4;
  if (own('pivotm')) n.pivotNext = 1 / (T.Q4_PIVOTM_TURNS * own('pivotm'));
  n.plan = (o.gold ?? []).map(g => ({ ...g })); n.noPromo = !!o.noPromo; n.goldNext = n.plan[0]?.t ?? Infinity;
}
export { MACROS };
