// ===========================================================================
// Q4, third pass (2026-11-29; spec: claude/loot-night-q4-juice.md). One Excel 97 sheet, laid out as tables in cells:
// left, the report and YOUR JOB (what to do, in order, and what each step pays); right, Q4 TONIGHT (the money, the
// last payment and why, the next title) and MACROS (all six, each in its own row). The toys sit on the toolbar with
// their names. Everything has its own space: nothing floats over anything, nothing scrolls or slides in.
// One pixel grid: Tiny5 8 px for all text, Silkscreen Bold 8 px for headers, Micro 5 for the stamps, and one numeral
// built at the grid's own pixel for the money. Mouse OR keys; Space presses whatever is gold.
// One deterministic run (q4rRun) turns a list of actions into the state at time T, so clips, Watch and Play it
// draw the same way. Dollars (decided 2026-11-27).
// ===========================================================================
const Q4R_C = { cell: 0.05, sum: 0.60, save: 1.20, internEvery: 2, hustle: 15, roll: 0.4, fillCd: 6, goldLife: 4, crunch: 8, x2: 5, sortPay: 10, pivotPay: 2 };   // *start* values
const Q4R_AT = [0, 75, 600, 3000, 12000, 50000, 200000];   // lifetime $ for each title (*start*; tuned so Junior Analyst comes ~30 s in)
const Q4R_ST = {
  none: { p: 0.70, x: 1, hit: 0.04 },
  CHECKED: { p: 0.20, x: 2, hit: 0.06, col: () => P.g5, cn: 'g5', tick: true },
  TIDY: { p: 0.07, x: 4, hit: 0.07, col: () => P.steel, cn: 'steel' },
  BALANCED: { p: 0.027, x: 10, hit: 0.09, col: () => P.arcane, cn: 'arcane', thick: true },
  'AUDIT-PROOF': { p: 0.003, x: 50, hit: 0.14, col: () => P.ember, cn: 'ember', thick: true, seal: true },
};
const Q4R_ORDER = ['none', 'CHECKED', 'TIDY', 'BALANCED', 'AUDIT-PROOF'];
const Q4R_REG = ['North', 'South', 'East', 'West', 'Online'], Q4R_MON = ['Oct', 'Nov', 'Dec'];
// the sheet: 12 rows of 12 px from y 64; columns as below (row headers 0 to 14). Gridlines are off: the tables carry borders.
const Q4R_SHEET = [['A', 14, 46], ['B', 60, 52], ['C', 112, 52], ['D', 164, 52], ['E', 216, 6], ['F', 222, 88], ['G', 310, 78], ['H', 388, 18], ['I', 406, 66]];
const q4rY = (r) => 64 + (r - 1) * 12;
const q4rCell = (i) => [60 + Math.floor(i / 5) * 52, q4rY(2 + (i % 5)), 52, 12];
const q4rTot = (c) => [60 + c * 52, q4rY(7), 52, 12];
const q4rRev = (c) => [60 + c * 52, q4rY(8), 52, 12];
const q4rStep = (k) => [14, q4rY(10 + k), 202, 12];
const q4rMacRow = (k) => [222, q4rY(7 + k), 250, 12];
const q4rBuy = (k) => [407, q4rY(7 + k) + 1, 64, 10];
const Q4R_TABLE = [14, q4rY(1), 202, 96], Q4R_JOB = [14, q4rY(9), 202, 48], Q4R_MONEY = [222, q4rY(1), 250, 60], Q4R_MACS = [222, q4rY(6), 250, 84];
const q4rMoney = (v) => '$' + (v >= 1000 ? Math.round(v).toLocaleString('en-US') : v.toFixed(2));
const q4rVal = (sheet, i) => 180 + Math.floor(hash(i + 1, sheet + 3, 77) * 2300);
const q4rHustle = (t, tin) => Math.max(1, 3 - (2 * Math.max(0, t - tin)) / Q4R_C.hustle);
const q4rEase = (k) => 1 - (1 - clamp(k)) ** 3;
const inR = (x, y, [rx, ry, rw, rh]) => x >= rx && x < rx + rw && y >= ry && y < ry + rh;
const q4rAddr = (i) => 'BCD'[Math.floor(i / 5)] + (2 + (i % 5));
function q4rRollStamp() { let r = Math.random(); for (const n of Q4R_ORDER) { r -= Q4R_ST[n].p; if (r < 0) return n; } return 'none'; }
function q4rRollGold() { const r = Math.random(); return r < 0.6 ? 'bonus' : r < 0.9 ? 'crunch' : 'copy'; }
// all six macros, each in its own row; base x 1.5 a level
const Q4R_MAC = [
  { id: 'intern', name: 'Intern', at: 0, base: 15, fx: 'Types a cell every 2 s' },
  { id: 'vlookup', name: 'VLOOKUP', at: 2, base: 300, fx: 'Cells pay +25%' },
  { id: 'autosum', name: 'AutoSum', at: 3, base: 1500, fx: 'Sums and saves' },
  { id: 'condfmt', name: 'Conditional Formatting', at: 3, base: 2000, fx: 'Better stamps' },
  { id: 'pivotm', name: 'Pivot macro', at: 3, base: 4000, fx: 'Spins the Pivot' },
  { id: 'pq', name: 'Power Query', at: 5, base: 20000, fx: 'Macros earn x2' },
];
// the toys, on the toolbar with their names: [id, x, w, label, title that unlocks it]
const Q4R_TOYS = [['sum', 104, 46, 'AutoSum', 0], ['sort', 151, 32, 'Sort', 1], ['fill', 184, 48, 'Fill Down', 1], ['pivot', 233, 52, 'PivotTable', 2]];
const Q4R_STD = [['new', 4], ['open', 19], ['save', 34], ['cut', 54], ['copy', 69], ['paste', 84]];
const Q4R_SHORT = ['Intern', 'Jr. Analyst', 'Analyst', 'Sr. Analyst', 'Team Lead', 'Manager', 'Director'];

// ---------------------------------------------------------------- the run: actions in, state at T out
function q4rRun(evs, T, sc = {}) {
  const I = sc.init || {};
  const S = { wallet0: I.wallet || 0, life0: I.life || 0, sheet: I.sheet || 0, cells: Array(15).fill(null), sums: [null, null, null], pay: [], spent: [], wallet: I.wallet || 0, life: I.life || 0, title: I.title || 0,
    firstSum: sc.firstSum !== false, saves: I.saves || 0, saveT: -99, clearT: -99, prev: null, own: { ...(I.own || {}) }, internNext: Infinity, internLast: -99, internCell: -1,
    lastIn: I.lastIn ?? null, promoT: null, promoEnd: null, promoTitle: 0, log: [], keys: [], press: [], buyT: -99, buyK: -1, tin: sc.tin ?? 0, status: [], focus: false, focusK: 0,
    gold: (sc.gold || []).map((g) => ({ ...g })), crunchFrom: -99, crunchUntil: -99, x2From: -99, x2Until: -99, sortCharge: I.sortCharge || 0, sortT: -99, fillReady: I.fillReady ?? -99, fillT: -99, pivotT: [], unlockT: -99 };
  (I.cells || []).forEach((v, i) => { if (v) S.cells[i] = { v, t: -50, by: 'you' }; });
  (I.sums || []).forEach((st, c) => { if (st) { const total = [0, 1, 2, 3, 4].reduce((a, r) => a + (S.cells[c * 5 + r] ? S.cells[c * 5 + r].v : 0), 0); S.sums[c] = { t: -49, total, st, land: -48, amt: 0, c }; } });
  if (I.lastIn != null || I.cells) S.lastIn = I.lastIn ?? -50;
  const own = (id) => S.own[id] || 0;
  if (own('intern')) S.internNext = I.internNext ?? 0.4;
  if (S.sums.some(Boolean)) S.firstSum = false;
  const mult = (t) => 1.25 ** S.title * (t >= S.crunchFrom && t < S.crunchUntil ? 5 : 1) * (t >= S.x2From && t < S.x2Until ? 2 : 1);
  const log = (t, s, amt, o = {}) => S.log.push({ t, s, amt, ...o });
  // particles are data in the run, so every clip draws them the same way. fly: coins or bills arc from what paid into
  // the money (or out of it, to a Buy); burst: sparks, ink, stars, paper or confetti thrown from a point or an area.
  S.fx = [];
  const fly = (t, x, y, n, item, dur = 0.45, stag = 0.05, to = null) => { S.fx.push({ k: 'fly', t, x, y, n, item, dur, stag, to, seed: S.fx.length + 7 }); return t + dur + stag * (n - 1); };
  const burst = (t, x, y, n, shape, cols, sp, life, g = 0, o = {}) => S.fx.push({ k: 'burst', t, x, y, n, shape, cols, sp, life, g, ...o, seed: S.fx.length + 7 });
  const earn = (t, amt, land) => {
    S.wallet += amt; S.life += amt; S.pay.push([land, amt]);
    if (!sc.noPromo && S.title < 6 && S.life >= Q4R_AT[S.title + 1] && (S.promoEnd == null || land > S.promoEnd)) { S.title++; S.promoT = land + 0.3; S.promoEnd = S.promoT + 6; S.promoTitle = S.title;
      // office-approved confetti: hole-punch chads, paper clips, sticky notes drifting down over the mail; stars by the subject; the APPROVED stamp's ink
      const pt = S.promoT, [mx, my, mw] = Q4R_MAIL;
      burst(pt + 0.25, mx + 4, my - 6, 34, 'chad', ['moon', 'pale', 'wsky', 'g6'], 22, 3.4, 34, { area: [mw - 8, 10], cone: [0.35, Math.PI - 0.35], top: true });
      burst(pt + 0.35, mx + 4, my - 8, 5, 'clip', ['u4'], 18, 3.4, 42, { area: [mw - 8, 10], cone: [0.4, Math.PI - 0.4], top: true });
      burst(pt + 0.3, mx + 4, my - 8, 4, 'sticky', ['pale'], 16, 3.6, 30, { area: [mw - 8, 10], cone: [0.4, Math.PI - 0.4], top: true });
      burst(pt + 0.35, mx + 150, my + 85, 6, 'star', ['gold', 'pale'], 45, 0.9, 0, { big: true, top: true });
      burst(pt + 0.75, mx + mw - 44, my + mw * 0 + 146, 12, 'dot', ['g5'], 55, 0.5, 120, { top: true }); }
  };
  const fullCol = () => { for (let c = 0; c < 3; c++) if (!S.sums[c] && [0, 1, 2, 3, 4].every((r) => S.cells[c * 5 + r])) return c; return -1; };
  const ready = () => S.sums.every(Boolean);
  const cost = (m) => Math.round(m.base * 1.5 ** own(m.id));
  const cellPay = (t, by) => Q4R_C.cell * (1 + 0.25 * own('vlookup')) * mult(t) * (by === 'you' ? q4rHustle(t, S.tin) : 1);
  const typeAt = (t, by, i0, quiet) => {
    const i = i0 ?? S.cells.indexOf(null); if (i < 0 || S.cells[i]) return false;
    S.cells[i] = { v: q4rVal(S.sheet, i), t, by };
    const amt = cellPay(t, by), [cx, cy, cw] = q4rCell(i);
    burst(t + 0.06, cx + cw - 8, cy + 5, by === 'you' ? 7 : 4, 'spark', by === 'you' ? ['gold', 'g5', 'copper'] : ['u5', 'u4'], 60, 0.38, 90, { cone: [-Math.PI * 1.1, 0.1] });
    earn(t, amt, fly(t + 0.1, cx + cw - 10, cy + 4, 1, 'coin', 0.42) + 0.15);
    if (!quiet) log(t + 0.12, by === 'you' ? q4rAddr(i) + ' typed' : 'The Intern typed ' + q4rAddr(i), amt);
    if (by === 'you' && S.title >= 1) S.sortCharge = Math.min(1, S.sortCharge + 0.1);
    if (by !== 'you') { S.internLast = t; S.internCell = i; }
    return true;
  };
  const tickIntern = (upTo) => { while (own('intern') && S.internNext <= upTo) { const t = S.internNext; typeAt(t, 'intern'); S.internNext += Q4R_C.internEvery / own('intern'); } };
  const resolveGold = (upTo) => { for (const g of S.gold) { if (g.res || g.t > upTo) continue; g.res = true;
    const filled = S.cells.map((c, i) => (c ? i : -1)).filter((i) => i >= 0); if (!filled.length) { g.skip = true; continue; }
    if (!S.cells[g.i]) g.i = filled.reduce((a, b) => (Math.abs(b - g.i) < Math.abs(a - g.i) ? b : a)); } };
  const activeGold = (t) => S.gold.find((g) => g.res && !g.skip && !g.taken && t >= g.t && t < g.t + Q4R_C.goldLife);
  const A = {
    type: (e) => { if (!typeAt(e.t, 'you')) S.status.push([e.t, ready() ? 'Report done. Save it: Ctrl+S.' : 'Month full. Sum it: Space.']); },
    sum: (e) => {
      const c = e.c != null && !S.sums[e.c] && [0, 1, 2, 3, 4].every((r) => S.cells[e.c * 5 + r]) ? e.c : fullCol(); if (c < 0) return;
      let st = e.stamp || 'none'; if (S.firstSum) st = 'CHECKED'; S.firstSum = false;
      const total = [0, 1, 2, 3, 4].reduce((a, r) => a + S.cells[c * 5 + r].v, 0), land = e.t + Q4R_C.roll + Q4R_ST[st].hit;
      const amt = Q4R_C.sum * Q4R_ST[st].x * mult(e.t) * q4rHustle(e.t, S.tin);
      S.sums[c] = { t: e.t, total, st, land, amt, c };
      const [tx, ty] = q4rTot(c), [rx, ry] = q4rRev(c), cn = Q4R_ST[st].cn || 'u4', rank = Q4R_ORDER.indexOf(st);
      burst(e.t, tx + 26, ty + 5, 12, 'spark', ['gold', 'copper', 'pale'], 70, 0.35, 40);                       // the press
      burst(land, rx + 26, ry + 5, [5, 14, 18, 26, 44][rank], 'dot', [cn], 80, 0.6, 150);                    // the stamp's ink
      if (rank >= 1) burst(land, rx + 26, ry + 5, [0, 2, 4, 6, 10][rank], 'star', [cn, 'gold'], 55, 0.7, 0, { cone: [-Math.PI, 0], big: rank >= 3 });
      if (rank >= 3) burst(land, rx + 26, ry + 5, rank === 4 ? 50 : 20, 'spark', rank === 4 ? ['ember', 'gold', 'copper'] : ['arcane', 'gold'], rank === 4 ? 140 : 90, 0.8, 70);
      earn(e.t, amt, fly(land + 0.05, tx + 20, ty + 2, [2, 3, 4, 6, 10][rank], 'bill', 0.5, 0.06) + 0.15); S.press.push([e.t, 'sum' + c]);
      log(land, Q4R_MON[c] + ' summed' + (st === 'none' ? '' : ', ' + st + ' x' + Q4R_ST[st].x), amt, { st });
    },
    save: (e) => {
      if (!ready()) return;
      const extra = S.sums.reduce((a, s) => a + Q4R_C.sum * (Q4R_ST[s.st].x - 1), 0), bonus = (Q4R_C.save + extra) * mult(e.t) * q4rHustle(e.t, S.tin);
      burst(e.t, 150, q4rY(12) + 5, 16, 'spark', ['gold', 'copper', 'pale'], 80, 0.4, 40);
      burst(e.t + 0.35, 60, q4rY(2), 26, 'paper', ['moon'], 40, 0.75, -40, { area: [156, 60], cone: [-Math.PI * 0.9, -Math.PI * 0.1] });   // the sheet clears
      earn(e.t, bonus, fly(e.t + 0.05, 190, q4rY(12) + 3, 6, 'bill', 0.55, 0.05) + 0.15); S.press.push([e.t, 'save']);
      log(e.t + 0.2, 'Saved FINAL_v' + (4 + S.saves) + (extra ? ', stamps paid again' : ''), bonus);
      S.prev = { cells: S.cells, sums: S.sums, sheet: S.sheet }; S.clearT = e.t + 0.35; S.saves++; S.saveT = e.t;
      S.cells = Array(15).fill(null); S.sums = [null, null, null]; S.sheet++;
    },
    buy: (e) => { const k = Q4R_MAC.findIndex((q) => q.id === (e.id || 'intern')), m = Q4R_MAC[k]; if (!m || S.title < m.at) return; const c = cost(m); if (S.wallet < c) return;
      S.wallet -= c; S.spent.push([e.t, c]); S.own[m.id] = own(m.id) + 1; if (m.id === 'intern') S.internNext = e.t + Q4R_C.internEvery / own('intern');
      S.buyT = e.t; S.buyK = k; { const [bx, by, bw] = q4rBuy(k); fly(e.t, 250, 88, 4, 'coin', 0.35, 0.04, [bx + bw / 2, by + 5]); burst(e.t + 0.4, bx + bw / 2, by + 5, 10, 'star', ['gold', 'pale'], 50, 0.55, 0, { big: true }); burst(e.t + 0.4, bx + bw / 2, by + 5, 12, 'spark', ['gold', 'copper'], 70, 0.4, 60); } log(e.t, (m.id === 'intern' ? 'Hired an Intern' : 'Bought ' + m.name) + (own(m.id) > 1 ? ' (x' + own(m.id) + ')' : ''), -c); },
    focus: (e) => { if (e.close) S.focus = false; else if (e.d) S.focusK = (S.focusK + e.d + 6) % 6; else { S.focus = !S.focus; S.focusK = 0; } },
    gold: (e) => { const g = activeGold(e.t); if (!g) return; g.taken = e.t; S.press.push([e.t, 'gold']);
      const [gx, gy, gw] = q4rCell(g.i); burst(e.t, gx + gw / 2, gy + 5, 16, 'star', ['gold', 'pale'], 80, 0.7, 40, { big: true });
      if (g.out === 'crunch') burst(e.t, gx + gw / 2, gy + 5, 40, 'spark', ['gold', 'copper', 'ember'], 150, 0.75, 60);
      if (g.out === 'bonus') { const amt = 20 * cellPay(e.t, 'you'); earn(e.t, amt, fly(e.t + 0.05, gx + gw / 2, gy + 3, 8, 'coin', 0.5, 0.04) + 0.15); log(e.t, 'Golden cell: Bonus, 20 cells\' pay', amt); }
      else if (g.out === 'crunch') { S.crunchFrom = e.t; S.crunchUntil = e.t + Q4R_C.crunch; log(e.t, 'Golden cell: Crunch time, x5 for 8 s', 0); }
      else { let k = 0, sum = 0; for (let i = 0; i < 15; i++) if (!S.cells[i]) { const w0 = S.wallet; typeAt(e.t + 0.05 + 0.04 * k++, 'you', i, true); sum += S.wallet - w0; } log(e.t, 'Golden cell: Copy-paste, ' + k + ' cells', sum); } },
    sort: (e) => { if (S.title < 1 || S.sortCharge < 1) return; S.sortCharge = 0; S.sortT = e.t; S.x2From = e.t + 0.6; S.x2Until = e.t + 0.6 + Q4R_C.x2; S.press.push([e.t, 'sort']);
      const amt = Q4R_C.sortPay * Q4R_C.cell * mult(e.t) * q4rHustle(e.t, S.tin);
      burst(e.t + 0.6, 60, q4rY(2), 14, 'dot', ['u4', 'u5'], 22, 0.4, 60, { area: [156, 60] }); burst(e.t + 0.6, 167, 31, 10, 'star', ['gold', 'pale'], 50, 0.55, 30, { big: true });
      earn(e.t, amt, fly(e.t + 0.6, 167, 33, 3, 'coin', 0.45, 0.05) + 0.15); log(e.t + 0.6, 'Sorted, x2 for 5 s', amt); },
    fill: (e) => { if (S.title < 1 || e.t < S.fillReady) return; const i0 = S.cells.indexOf(null); if (i0 < 0) return; const c = Math.floor(i0 / 5); let k = 0, sum = 0;
      for (let r = 0; r < 5; r++) if (!S.cells[c * 5 + r]) { const w0 = S.wallet; typeAt(e.t + 0.04 * k++, 'you', c * 5 + r, true); sum += S.wallet - w0; }
      burst(e.t, 208, 31, 10, 'spark', ['wnavy', 'gold', 'copper'], 60, 0.4, 60);
      S.fillReady = e.t + Q4R_C.fillCd; S.fillT = e.t; S.press.push([e.t, 'fill']); log(e.t + 0.2, 'Filled down ' + Q4R_MON[c] + ', ' + k + ' cells', sum); },
    pivot: (e) => { if (S.title < 2) return; const amt = Q4R_C.pivotPay * cellPay(e.t, 'you'); S.pivotT.push(e.t); burst(e.t, 239, 31, 12, 'spark', ['wsky', 'wnavy', 'gold'], 65, 0.45, 50); earn(e.t, amt, fly(e.t + 0.05, 239, 33, 1, 'coin', 0.4) + 0.15); S.press.push([e.t, 'pivot']); log(e.t + 0.1, 'Pivoted the report', amt); },
    busy: (e) => { const amt = cellPay(e.t, 'you'); if (e.x != null) burst(e.t, e.x, e.y, 3, 'spark', ['u4'], 30, 0.2); earn(e.t, amt, e.x != null ? fly(e.t, e.x, e.y, 1, 'coin', 0.42) + 0.15 : e.t + 0.1); log(e.t, e.tip, amt, { busy: true }); },
    ding: (e) => { S.status.push([e.t, e.tip, true]); },
    closePromo: (e) => { if (S.promoT != null && e.t >= S.promoT) S.promoEnd = Math.min(S.promoEnd, e.t); },
  };
  const list = [...evs].sort((a, b) => a.t - b.t);
  for (const e of list) {
    if (e.t > T) break;
    tickIntern(e.t); resolveGold(e.t);
    S.lastIn = e.t;
    if (e.k) S.keys.push({ t: e.t, k: e.k });
    (A[e.a] || (() => {}))(e);
  }
  tickIntern(T); resolveGold(T);
  if (S.promoT != null && T >= S.promoEnd && S.unlockT < S.promoEnd) S.unlockT = S.promoEnd;
  S.full = fullCol(); S.ready = ready(); S.mult = mult(T); S.costOf = cost; S.ownOf = own; S.cellNow = cellPay(T, 'you');
  if (S.full >= 0 && S.cells[S.full * 5 + 4].t + 0.2 > T) S.full = -1;   // gold once the month's last cell is in
  S.saveGold = S.ready && S.sums.every((s) => s && T >= s.land + 0.35);  // Save lights up once the last stamp has had its moment
  S.shownPay = S.pay.reduce((a, [t, v]) => a + (t <= T ? v : t - 0.3 < T ? v * (1 - (t - T) / 0.3) : 0), 0);   // counts up as it lands
  S.shownWallet = S.wallet0 + S.shownPay - S.spent.reduce((a, [t, v]) => a + (t <= T ? v : 0), 0);
  S.goldNow = activeGold(T);
  S.promoOn = S.promoT != null && T >= S.promoT && T < S.promoEnd;
  S.tShown = S.promoT != null && T < S.promoT ? S.title - 1 : S.title;
  S.fillOk = S.title >= 1 && T >= S.fillReady && S.cells.includes(null);
  return S;
}
// what Space presses: whatever is gold. Otherwise it types.
function q4rGold(S) {
  if (S.goldNow) return { a: 'gold' };
  if (S.full >= 0) return { a: 'sum' };
  if (S.saveGold) return { a: 'save' };
  if (S.tShown >= 1 && S.sortCharge >= 1) return { a: 'sort' };
  if (!S.ownOf('intern') && S.shownWallet >= S.costOf(Q4R_MAC[0])) return { a: 'buy', id: 'intern' };
  return null;
}
// the step YOUR JOB is on: 0 type, 1 sum, 2 save
const q4rStepNow = (S) => (S.full >= 0 ? 1 : S.ready ? 2 : S.cells.includes(null) ? 0 : 1);

// ---------------------------------------------------------------- scripted players (Watch and the clips)
const Q4R_DEMO = (() => {
  const E = [], at = (t, a, o = {}) => E.push({ t, a, ...o });
  for (const t of [0.7, 0.98, 1.26, 1.54, 1.82]) at(t, 'type', { x: 96, y: 104 });   // Oct with the mouse, clicking one spot
  at(2.4, 'sum', { x: 86, y: 142 });                                                  // its gold Total
  [3.6, 3.82, 4.04, 4.26, 4.48].forEach((t, k) => at(t, 'type', { k: 'JKLJK'[k] }));  // Nov and Dec with keys
  at(5.0, 'sum', { k: 'Space', stamp: 'none' });
  [5.5, 5.72, 5.94, 6.16, 6.38].forEach((t, k) => at(t, 'type', { k: 'LKJLK'[k] }));
  at(6.9, 'sum', { k: 'Space', stamp: 'TIDY' });
  at(7.85, 'save', { k: 'Ctrl+S' });
  at(8.6, 'type', { k: 'J' }); at(8.85, 'type', { k: 'K' });
  at(9.4, 'buy', { id: 'intern', x: 438, y: 142 });
  [10.0, 10.22, 10.44].forEach((t, k) => at(t, 'type', { k: 'LJK'[k] }));
  return E;
})();
const Q4R_FULLSHEET = (cols) => { const a = Array(15).fill(0); for (let i = 0; i < cols * 5; i++) a[i] = q4rVal(0, i); return a; };
const Q4R_CLIPS = {
  watch: { ev: () => Q4R_DEMO, from: 0, to: 12.4, hold: 1.2 },
  open: { ev: () => Q4R_DEMO, from: 0, to: 0.6, hold: 0.6 },
  typing: { ev: () => Q4R_DEMO, from: 0.55, to: 2.0, hold: 0.5 },
  full: { ev: () => Q4R_DEMO, from: 1.95, to: 2.3, hold: 1.4 },
  sum: { ev: () => Q4R_DEMO, from: 2.2, to: 3.4, hold: 0.8 },
  save: { ev: () => Q4R_DEMO, from: 6.7, to: 8.9, hold: 0.8 },
  macros: { ev: () => Q4R_DEMO, from: 8.4, to: 12.4, hold: 0.8 },
  golden: { ev: () => { const E = [{ t: 1.6, a: 'gold', x: 138, y: 82 }]; [2.3, 2.5, 2.7, 2.9, 3.1, 3.3, 3.5].forEach((t, k) => E.push({ t, a: 'type', k: 'JKLJKLJ'[k] })); return E; },
    sc: { init: { cells: [1204, 980, 1415, 760, 2210, 1532, 0, 0, 0, 0, 0, 0, 0, 0, 0], sums: ['CHECKED'], wallet: 14.2, life: 14.2, lastIn: -1, own: { intern: 0 } }, gold: [{ t: 0.2, i: 5, out: 'crunch' }], tin: -4 }, from: 0, to: 4.8, hold: 0.8 },
  promo: { ev: () => [{ t: 0.6, a: 'sum', stamp: 'TIDY', x: 190, y: 142 }, { t: 6.4, a: 'closePromo', x: 270, y: 79 }, { t: 7.3, a: 'save', k: 'Ctrl+S' }, { t: 8.1, a: 'type', k: 'J' }, { t: 8.35, a: 'type', k: 'K' }],
    sc: { init: { cells: Q4R_FULLSHEET(3), sums: ['CHECKED', 'none'], wallet: 41.6, life: 70.4, lastIn: -1, own: { intern: 1 }, saves: 1, sheet: 1 }, tin: -3, firstSum: false }, from: 0, to: 9.6, hold: 1 },
  later: { ev: () => [{ t: 0.5, a: 'type', k: 'J' }, { t: 0.75, a: 'type', k: 'K' }, { t: 1.4, a: 'fill', k: 'Ctrl+D' }, { t: 2.0, a: 'sum', k: 'Space', stamp: 'none' }, { t: 2.9, a: 'sort', x: 165, y: 31 }, { t: 3.5, a: 'pivot', x: 258, y: 31 }, { t: 3.8, a: 'pivot', x: 258, y: 31 }],
    sc: { init: { title: 2, own: { intern: 3, vlookup: 1 }, internNext: 3.2, cells: [1204, 980, 1415, 760, 2210, 610, 0, 0, 0, 0, 0, 0, 0, 0, 0], sums: ['TIDY'], wallet: 212.4, life: 688, lastIn: -1, saves: 14, sheet: 14, sortCharge: 0.8 }, tin: -2, noPromo: true, gold: [{ t: 4.2, i: 3, out: 'bonus' }], firstSum: false }, from: 0, to: 5.6, hold: 1 },
};
const Q4R_STAMPCLIP = (st) => ({ ev: () => [{ t: 0.6, a: 'sum', stamp: st, x: 190, y: 142 }], sc: { init: { cells: Q4R_FULLSHEET(3), sums: ['CHECKED', 'none'], wallet: 26, life: 31, own: { intern: 1 }, internNext: 99, lastIn: -1 }, tin: -6, noPromo: true, firstSum: false }, from: 0, to: st === 'AUDIT-PROOF' ? 3.4 : 2.9, hold: 0.6 });
const Q4R = { on: false, mode: 'clip', id: 'watch', t0: 0, now: 0, ev: [], sc: {}, clip: Q4R_CLIPS.watch, S: null, hover: null, sound: true, heard: new Set(), ac: null, ladderDone: false };

// ---------------------------------------------------------------- drawing pieces
// the money's numeral: built at the grid's own pixel (9 x 13, 2 px stems, 1 px shaping), used for the money only
const Q4R_BIG = {
  0: ['..XXXXX..', '.XXXXXXX.', 'XXX...XXX', 'XX.....XX', 'XX....XXX', 'XX...X.XX', 'XX..X..XX', 'XX.X...XX', 'XXX....XX', 'XX.....XX', 'XXX...XXX', '.XXXXXXX.', '..XXXXX..'],
  1: ['...XXX...', '..XXXX...', '.XX.XX...', '....XX...', '....XX...', '....XX...', '....XX...', '....XX...', '....XX...', '....XX...', '....XX...', '.XXXXXXX.', '.XXXXXXX.'],
  2: ['..XXXXX..', '.XXXXXXX.', 'XXX...XXX', '......XXX', '......XX.', '.....XXX.', '....XXX..', '...XXX...', '..XXX....', '.XXX.....', 'XXX......', 'XXXXXXXXX', 'XXXXXXXXX'],
  3: ['..XXXXX..', '.XXXXXXX.', 'XXX...XXX', '......XXX', '......XX.', '...XXXXX.', '...XXXXX.', '......XX.', '......XXX', '......XXX', 'XXX...XXX', '.XXXXXXX.', '..XXXXX..'],
  4: ['.....XXX.', '....XXXX.', '...XX.XX.', '..XX..XX.', '.XX...XX.', 'XX....XX.', 'XX....XX.', 'XXXXXXXXX', 'XXXXXXXXX', '......XX.', '......XX.', '......XX.', '......XX.'],
  5: ['XXXXXXXX.', 'XXXXXXXX.', 'XX.......', 'XX.......', 'XXXXXX...', 'XXXXXXXX.', '.....XXX.', '......XXX', '......XXX', '......XXX', 'XXX...XXX', '.XXXXXXX.', '..XXXXX..'],
  6: ['...XXXX..', '..XXXXX..', '.XXX.....', 'XXX......', 'XX.......', 'XX.XXXX..', 'XXXXXXXX.', 'XXX...XXX', 'XX.....XX', 'XX.....XX', 'XXX...XXX', '.XXXXXXX.', '..XXXXX..'],
  7: ['XXXXXXXXX', 'XXXXXXXXX', '......XXX', '......XX.', '.....XXX.', '.....XX..', '....XXX..', '....XX...', '...XXX...', '...XX....', '...XX....', '...XX....', '...XX....'],
  8: ['..XXXXX..', '.XXXXXXX.', 'XXX...XXX', 'XX.....XX', 'XXX...XXX', '.XXXXXXX.', '.XXXXXXX.', 'XXX...XXX', 'XX.....XX', 'XX.....XX', 'XXX...XXX', '.XXXXXXX.', '..XXXXX..'],
  9: ['..XXXXX..', '.XXXXXXX.', 'XXX...XXX', 'XX.....XX', 'XX.....XX', 'XXX...XXX', '.XXXXXXXX', '..XXXX.XX', '.......XX', '......XXX', '.....XXX.', '..XXXXX..', '..XXXX...'],
  $: ['....X....', '..XXXXX..', '.XXXXXXX.', 'XXX.X..XX', 'XX..X....', 'XXX.X....', '.XXXXXX..', '...XXXXX.', '....X.XXX', '....X..XX', 'XX..X.XXX', '.XXXXXXX.', '..XXXXX..'],
  '.': ['..', '..', '..', '..', '..', '..', '..', '..', '..', '..', '..', 'XX', 'XX'],
  ',': ['..', '..', '..', '..', '..', '..', '..', '..', '..', '..', 'XX', 'XX', '.X'],
};
function q4rBigText(s, x, y, idx, shade) {
  let cx = x;
  for (const ch of s) { const g = Q4R_BIG[ch]; if (!g) { cx += 4; continue; }
    g.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'X') putI(cx + i, y + j, shade != null && j >= 11 ? shade : idx); }));
    cx += g[0].length + 2; }
  return cx - x - 2;
}
const q4rBigW = (s) => [...s].reduce((a, ch) => a + (Q4R_BIG[ch] ? Q4R_BIG[ch][0].length + 2 : 4), 0) - 2;
function q4rTool(id, x, y, c, rot = 0) {
  const k = (n) => c(n);
  if (id === 'new') { rectI(x + 1, y, 6, 8, k(P.moon)); frameI(x + 1, y, 6, 8, k(P.u1)); }
  else if (id === 'open') { rectI(x, y + 2, 8, 6, k(P.gold)); frameI(x, y + 2, 8, 6, k(P.u1)); rectI(x, y + 1, 3, 1, k(P.u1)); }
  else if (id === 'save') { rectI(x, y, 8, 8, k(P.u1)); rectI(x + 2, y + 1, 4, 2, k(P.moon)); rectI(x + 1, y + 5, 6, 3, k(P.moon)); }
  else if (id === 'cut') { lineI(x + 1, y, x + 6, y + 7, k(P.u1)); lineI(x + 6, y, x + 1, y + 7, k(P.u1)); }
  else if (id === 'copy') { frameI(x, y, 5, 6, k(P.u1)); rectI(x + 3, y + 2, 5, 6, k(P.moon)); frameI(x + 3, y + 2, 5, 6, k(P.u1)); }
  else if (id === 'paste') { rectI(x + 1, y + 1, 6, 7, k(P.u5)); rectI(x + 2, y, 4, 2, k(P.u1)); rectI(x + 2, y + 3, 4, 4, k(P.moon)); }
  else if (id === 'sum') glyph('sigma', x + 1, y + 1, k(P.u1));
  else if (id === 'sort') { text('A', x, y + 1, 'tiny', k(P.u1)); lineI(x + 6, y, x + 6, y + 7, k(P.u1)); putI(x + 5, y + 6, k(P.u1)); putI(x + 7, y + 6, k(P.u1)); }
  else if (id === 'fill') { frameI(x, y, 8, 3, k(P.u1)); rectI(x + 1, y + 1, 6, 1, k(P.moon)); lineI(x + 4, y + 3, x + 4, y + 7, k(P.u1)); lineI(x + 2, y + 5, x + 4, y + 7, k(P.u1)); lineI(x + 6, y + 5, x + 4, y + 7, k(P.u1)); }
  else if (id === 'pivot') {   // a little table that turns a quarter at a time
    const R = (i, j) => { for (let n = 0; n < rot; n++) [i, j] = [7 - j, i]; return [i, j]; };
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const [a, b] = R(i, j); const edge = i === 0 || j === 0 || i === 7 || j === 7, head = j <= 2, side = i <= 2;
      putI(x + a, y + b, k(edge ? P.u1 : head && side ? P.u1 : head ? P.wnavy : side ? P.wsky : P.moon)); }
  }
}
function q4rGoldFace(x, y, w, h, pressed, pulse) {
  rectI(x, y, w, h, P.gold);
  if (pressed) { rectI(x, y, w, 1, P.u1); rectI(x, y, 1, h, P.u1); rectI(x + 1, y + 1, w - 2, 1, P.copper); rectI(x + 1, y + 1, 1, h - 2, P.copper); return; }
  rectI(x, y, w - 1, 1, P.pale); rectI(x, y, 1, h - 1, P.pale); rectI(x, y + h - 1, w, 1, P.u1); rectI(x + w - 1, y, 1, h, P.u1);
  if (pulse) { rectI(x + 1, y + 1, w - 3, 1, P.pale); }
}
function q4rEtched(s, x, y, o = {}) { text(s, x + 1, y + 1, 'tiny', P.moon, o); text(s, x, y, 'tiny', P.u5, o); }
// a stamp, sized to a 52 x 12 Review cell: Micro 5, a 1 px ring (2 px for BALANCED and AUDIT-PROOF), ink dropouts
function q4rStamp(st, cx, y, dt, seed) {
  const D = Q4R_ST[st]; if (!D || !D.col || dt < 0) return;
  const col = D.col(), b = D.thick ? 2 : 1, tw = measure(st, 'micro'), w = tw + (D.tick ? 6 : 0) + 2 * (b + 2), h = 11;
  const x = Math.round(cx - w / 2), yy = y - (dt < 0.05 ? 1 : 0) + (st === 'BALANCED' && dt < 0.18 ? Math.round(Math.sin(dt * 90)) : 0);
  const ink = (i, j) => { if (hash(i, j, seed) > 0.08) putI(i, j, col); };
  for (let n = 0; n < b; n++) { for (let i = x + n; i < x + w - n; i++) { ink(i, yy + n); ink(i, yy + h - 1 - n); } for (let j = yy + n; j < yy + h - n; j++) { ink(x + n, j); ink(x + w - 1 - n, j); } }
  if (D.seal) for (const [i, j] of [[x - 1, yy - 1], [x + w, yy - 1], [x - 1, yy + h], [x + w, yy + h]]) putI(i, j, col);
  let tx = x + b + 2; if (D.tick) { glyph('check', tx, yy + 4, col); tx += 6; }
  text(st, tx, yy + 3, 'micro', col);
}
// ---------------------------------------------------------------- particles, at the grid's own pixel
const Q4R_COIN = ['.CCC.', 'CPGGC', 'CGPGC', 'CGGGC', '.CCC.'];
const Q4R_CLIPV = ['.XX.', 'X..X', 'X.XX', 'X.XX', 'X.XX', 'X..X', '.XX.'];   // a paper clip, turned as it tumbles
const Q4R_BALL = ['..KKK..', '.KMMUK.', 'KMUMMMK', 'KMMMUMK', 'KUMMMMK', '.KMUMK.', '..KKK..'];   // the mail, crumpled
function q4rSprite(rows, x, y, map) { rows.forEach((r, j) => [...r].forEach((c, i) => { const m = map[c]; if (m != null) putI(x + i, y + j, m); })); }
function q4rCoin(x, y) { q4rSprite(Q4R_COIN, x - 2, y - 2, { G: P.gold, P: P.pale, C: P.copper }); }
const Q4R_BILL = ['DDDDDDDD', 'DGGGGGGD', 'DGLMMLGD', 'DGGGGGGD', 'DDDDDDDD'];
function q4rBill(x, y, flip) { q4rSprite(flip ? ['.DDDDDD.', 'DGGLMGGD', 'DDDDDDDD'] : Q4R_BILL, x - 4, y - (flip ? 1 : 2), { D: P.g4, G: P.g5, L: P.g6, M: P.moon }); }   // it flips as it flies
function q4rStar(x, y, s, col) {   // a twinkle: a dot, a 3 x 3 plus, a 5 x 5 plus, or a 7 x 7 one with its diagonals
  putI(x, y, s ? P.pale : col); if (s < 1) return;
  const arm = col === P.pale ? P.gold : col;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { putI(x + dx, y + dy, arm); if (s > 1) putI(x + 2 * dx, y + 2 * dy, arm); if (s > 2) putI(x + 3 * dx, y + 3 * dy, arm); }
  if (s > 2) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) putI(x + dx, y + dy, arm);
}
const q4rMoneyAt = (seed, j) => [234 + Math.floor(hash(seed, j, 9) * 40), 84 + Math.floor(hash(seed, j, 10) * 6)];
function q4rFx(S, T, top) {
  for (const f of S.fx) {
    if (T < f.t) continue;
    if (f.k === 'fly') {
      if (top) continue;
      if (T > f.t + f.dur + f.stag * f.n + 0.2) continue;
      for (let j = 0; j < f.n; j++) {
        const tj = f.t + j * f.stag, k = (T - tj) / f.dur; if (k < 0) continue;
        const [tx, ty] = f.to || q4rMoneyAt(f.seed, j);
        if (k >= 1) { const g = (k - 1) * f.dur; if (g < 0.18 && !f.to) q4rStar(tx, ty, g < 0.05 ? 1 : g < 0.12 ? (f.item === 'bill' ? 3 : 2) : 1, P.gold); continue; }   // the glint as it lands
        const e = k * k * (3 - 2 * k), x0 = f.x + (hash(f.seed, j, 3) - 0.5) * 8, y0 = f.y + (hash(f.seed, j, 4) - 0.5) * 4;
        const cx = (x0 + tx) / 2 + (hash(f.seed, j, 5) - 0.5) * 30, cy = Math.min(y0, ty) - 18 - hash(f.seed, j, 6) * 22;
        const x = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * cx + e * e * tx, y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * cy + e * e * ty;
        if (f.item === 'bill') q4rBill(Math.round(x), Math.round(y), Math.floor(k * 8 + j) % 3 === 0); else q4rCoin(Math.round(x), Math.round(y));
      }
      continue;
    }
    if (!!f.top !== !!top) continue;
    const age = T - f.t; if (age > f.life) continue;
    for (let j = 0; j < f.n; j++) {
      const life = f.life * (0.6 + 0.4 * hash(f.seed, j, 1)); if (age > life) continue;
      if (f.shape === 'confetti' && age > life - 0.3 && (Math.floor(age * 20 + j) & 1)) continue;   // it blinks out
      const [a0, a1] = f.cone || [0, Math.PI * 2], a = a0 + hash(f.seed, j, 2) * (a1 - a0), sp = f.sp * (0.35 + 0.65 * hash(f.seed, j, 3));
      const ox = f.area ? hash(f.seed, j, 4) * f.area[0] : 0, oy = f.area ? hash(f.seed, j, 5) * f.area[1] : 0;
      const drag = 1 - 0.35 * (age / f.life), px = f.x + ox + Math.cos(a) * sp * age * drag, py = f.y + oy + Math.sin(a) * sp * age * drag + 0.5 * f.g * age * age;
      const col = P[f.cols[j % f.cols.length]], x = Math.round(px), y = Math.round(py), fade = age / life;
      if (f.shape === 'dot') { putI(x, y, col); if (fade < 0.5) putI(x + 1, y, col); }
      else if (f.shape === 'spark') { putI(x, y, col); if (fade < 0.7) { putI(Math.round(px - Math.cos(a) * 1.5), Math.round(py - Math.sin(a) * 1.5), col === P.pale ? P.gold : col); putI(Math.round(px - Math.cos(a) * 3), Math.round(py - Math.sin(a) * 3), col === P.pale || col === P.gold ? P.copper : col); } }
      else if (f.shape === 'star') q4rStar(x, y, fade < 0.15 ? 1 : fade < 0.35 ? 2 : fade < 0.55 ? (f.big ? 3 : 2) : fade < 0.8 ? 1 : 0, col);
      else if (f.shape === 'paper') { rectI(x, y, 3, 2, P.moon); frameI(x - 1, y - 1, 5, 4, P.u5); }
      else if (f.shape === 'chad') { const sx = x + Math.round(Math.sin(age * 3 + j) * 3), edge = Math.floor(age * 7 + j) % 4 === 0; rectI(sx, y, 2, edge ? 1 : 2, col); putI(sx + 2, y + 1, P.u5); if (!edge) putI(sx + 1, y + 2, P.u5); }
      else if (f.shape === 'clip') { const sx = x + Math.round(Math.sin(age * 2 + j) * 4), rows = Q4R_CLIPV, flip = Math.floor(age * 4 + j) & 1; rows.forEach((r, a) => [...r].forEach((c, b) => { if (c === 'X') putI(flip ? sx + a : sx + b, flip ? y + b : y + a, col); })); }
      else if (f.shape === 'sticky') { const sx = x + Math.round(Math.sin(age * 2.5 + j) * 5), edge = Math.floor(age * 5 + j) % 3 === 0, h = edge ? 2 : 5; rectI(sx, y, 5, h, P.pale); rectI(sx, y, 5, 1, P.gold); rectI(sx + 5, y + 1, 1, h, P.u5); rectI(sx + 1, y + h, 5, 1, P.u5); }
      else if (f.shape === 'confetti') { const sx = x + Math.round(Math.sin(age * 7 + j) * 3), ph = Math.floor(age * 12 + j) % 3; rectI(sx, y, ph === 0 ? 3 : ph === 1 ? 2 : 1, ph === 0 ? 1 : 2, col); }
    }
  }
}
function q4rCheck(x, y, w, h, a, b) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) putI(i, j, (i + j) & 1 ? a : b); }
// a trophy (original clip art) for the promotion
function q4rTrophy(x, y) {
  const R = ['.GGGGGGGG.', 'GPGGGGGGCG', 'G.GPGGGC.G', 'G.GPGGGC.G', '.GGPGGGCG.', '..GGGGCG..', '...GGCG...', '....GC....', '....GC....', '...CCCC...', '..UUUUUU..', '..UUUUUU..'];
  R.forEach((r, j) => [...r].forEach((c, i) => { const m = { G: P.gold, P: P.pale, C: P.copper, U: P.u1 }[c]; if (m != null) putI(x + i, y + j, m); }));
}
const Q4R_UNLOCKS = ['', 'New on your toolbar: Sort and Fill Down (Ctrl+D).', 'New on your toolbar: PivotTable. New macro: VLOOKUP.', 'New macros: AutoSum, Conditional Formatting and the Pivot macro.', 'Your team is proud of you.', 'New macro: Power Query.', 'The corner office is yours.'];
const Q4R_MAIL = [102, 44, 270, 162];
function q4rMailIcon8(x, y) { rectI(x, y + 1, 8, 6, P.moon); frameI(x, y + 1, 8, 6, P.u1); lineI(x, y + 1, x + 3, y + 4, P.u1); lineI(x + 7, y + 1, x + 4, y + 4, P.u1); }
function q4rMailTool(id, x, y) {
  if (id === 'reply' || id === 'all') { lineI(x + 1, y + 3, x + 6, y + 3, P.wnavy); lineI(x + 1, y + 3, x + 3, y + 1, P.wnavy); lineI(x + 1, y + 3, x + 3, y + 5, P.wnavy); rectI(x + 6, y + 3, 1, 4, P.wnavy); if (id === 'all') { putI(x + 4, y + 1, P.wnavy); putI(x + 4, y + 5, P.wnavy); } }
  else if (id === 'fwd') { lineI(x, y + 3, x + 5, y + 3, P.wnavy); lineI(x + 5, y + 3, x + 3, y + 1, P.wnavy); lineI(x + 5, y + 3, x + 3, y + 5, P.wnavy); rectI(x, y + 3, 1, 4, P.wnavy); }
  else if (id === 'print') { rectI(x + 2, y, 4, 3, P.moon); frameI(x + 2, y, 4, 3, P.u4); rectI(x, y + 3, 8, 3, P.u5); frameI(x, y + 3, 8, 3, P.u1); rectI(x + 2, y + 6, 4, 2, P.moon); }
  else if (id === 'del') { lineI(x, y, x + 6, y + 6, P.u1); lineI(x + 1, y, x + 7, y + 6, P.u1); lineI(x + 6, y, x, y + 6, P.u1); lineI(x + 7, y, x + 1, y + 6, P.u1); }
  else if (id === 'up' || id === 'dn') { for (let j = 0; j < 4; j++) rectI(x + 3 - j, y + (id === 'up' ? 1 + j : 4 - j), 1 + 2 * j, 1, P.u1); }
}
const Q4R_MAILTOOLS = [['reply', 'Reply', 32], ['all', 'Reply All', 47], ['fwd', 'Forward', 41], null, ['print', '', 15], ['del', 'Delete', 35], null, ['up', '', 14], ['dn', '', 14]];
// the promotion arrives as mail from HR: a read note in the style of a 90s office mail client (original; no real product's logo)
const q4rZoom = (from, to, s) => from.map((v, i) => Math.round(lerp(v, to[i], s)));
function q4rDots(x, y, w, h) { for (let i = x; i < x + w; i += 2) { putI(i, y, P.u1); putI(i, y + h - 1, P.u1); } for (let j = y; j < y + h; j += 2) { putI(x, j, P.u1); putI(x + w - 1, j, P.u1); } }
function q4rPromo(k, title, hov) {
  const [x, y, w, h] = Q4R_MAIL;
  if (k < 0.2) {   // Windows' zoom: outlines grow from the tray's new-mail envelope to the window
    for (const d of [0, 0.07, 0.14]) { const s = clamp((k - d) / 0.2 * 1.2); if (s > 0) q4rDots(...q4rZoom([452, 224, 12, 6], Q4R_MAIL, s)); }
    return;
  }
  shadowFlat(x + 3, y + 3, w, h);
  const [cx, cy, cw, ch] = w98Window(x, y, w, h, 'Congratulations on your promotion! - Message', { icon: q4rMailIcon8 });
  let mx = cx + 4; for (const m of ['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Compose', 'Help']) { text(m, mx, cy + 2, 'tiny', P.u1); putI(mx, cy + 7, P.u1); mx += measure(m, 'tiny') + 8; }
  rectI(cx, cy + 10, cw, 1, P.u5); rectI(cx, cy + 11, cw, 1, P.moon);
  let tx = cx + 3; for (const t of Q4R_MAILTOOLS) {
    if (!t) { rectI(tx + 1, cy + 14, 1, 11, P.u5); rectI(tx + 2, cy + 14, 1, 11, P.moon); tx += 6; continue; }
    const [id, lab, bw] = t; if (id === 'del' && hov && inR(hov.x, hov.y, [tx, cy + 13, bw, 13])) w98Raised(tx, cy + 13, bw, 13);
    q4rMailTool(id, tx + 3, cy + 16); if (lab) text(lab, tx + 13, cy + 17, 'tiny', P.u1); tx += bw + 1;
  }
  rectI(cx, cy + 27, cw, 1, P.u5);
  rectI(cx + 2, cy + 29, cw - 4, 9, P.pale); frameI(cx + 2, cy + 29, cw - 4, 9, P.u4);   // the high-importance bar
  text('!', cx + 6, cy + 31, 'silkb', P.crimson); text('This message was sent with High importance.', cx + 13, cy + 31, 'tiny', P.u1);
  [['From:', 'Human Resources'], ['To:', 'you'], ['Sent:', 'Mon 20:06'], ['Subject:', 'Congratulations on your promotion!']].forEach(([a, b], r) => {
    text(a, cx + 40, cy + 42 + r * 8, 'tiny', P.u4, { align: 'r' }); text(b, cx + 45, cy + 42 + r * 8, 'tiny', P.u1); });
  const by = cy + 75, bh = ch - 77; w98Sunken(cx + 2, by, cw - 4, bh, P.moon);
  const lines = ['Hi,', ...wrapTiny('Congratulations! Effective immediately you are ' + (/^[AEIOU]/.test(TITLES[title]) ? 'an ' : 'a ') + TITLES[title] + '. Your Q4 pay is up 25%.', 196), ...wrapTiny(Q4R_UNLOCKS[title], 196), 'Keep up the great work!', 'HR'];
  lines.forEach((l, i) => text(l, cx + 7, by + 5 + i * 8, 'tiny', P.u1));
  q4rTrophy(cx + cw - 22, by + 5);   // clip art, pasted into the mail
  const sk = k - 0.75; if (sk >= 0) { const sx = cx + cw - 44, sy = by + bh - 16 - (sk < 0.05 ? 1 : 0), tw = measure('APPROVED', 'micro'), sw = tw + 8;   // HR's own APPROVED stamp thunks onto the letter
    for (let n = 0; n < 2; n++) { for (let i = sx - sw / 2 + n; i < sx + sw / 2 - n; i++) { if (hash(i, sy + n, 5) > 0.08) putI(Math.round(i), sy + n, P.g5); if (hash(i, sy + 10 - n, 5) > 0.08) putI(Math.round(i), sy + 10 - n, P.g5); } for (let j = sy + n; j < sy + 11 - n; j++) { putI(Math.round(sx - sw / 2 + n), j, P.g5); putI(Math.round(sx + sw / 2 - 1 - n), j, P.g5); } }
    text('APPROVED', Math.round(sx - tw / 2), sy + 3, 'micro', P.g5); }
}
function q4rPromoGone(k) {   // closed: the mail crumples (outlines shrink to a ball) and drops into the bin
  const [x, y, w, h] = Q4R_MAIL, c = [x + w / 2 - 3, y + h / 2 - 3, 7, 7];
  if (k < 0.2) { for (const d of [0, 0.06, 0.12]) { const s = clamp((k - d) / 0.2 * 1.2); if (s < 1) q4rDots(...q4rZoom(Q4R_MAIL, c, s)); } return; }
  const f = clamp((k - 0.2) / 0.26), yy = Math.round(c[1] + (240 - c[1]) * f * f);
  q4rSprite(Q4R_BALL, c[0], yy, { K: P.u4, M: P.moon, U: P.u5 });
}
function q4rPtr(evs, T) {   // the scripted pointer glides to each click 0.35 s ahead of it
  const ms = evs.filter((e) => e.x != null).sort((a, b) => a.t - b.t);
  if (!ms.length) return null;
  let p = [300, 150];
  for (const e of ms) {
    if (e.t <= T) { p = [e.x, e.y]; continue; }
    if (T >= e.t - 0.35) { const k = clamp((T - (e.t - 0.35)) / 0.3), s = k * k * (3 - 2 * k); p = [lerp(p[0], e.x, s), lerp(p[1], e.y, s)]; }
    break;
  }
  return { x: p[0], y: p[1], down: ms.some((e) => T >= e.t - 0.02 && T < e.t + 0.08) };
}

// ---------------------------------------------------------------- the frame
let Q4R_CANVAS = null, Q4R_TMP = null;
function drawQ4r(tc, v = DESK_VARIANT) {
  if (!Q4R_CANVAS) { Q4R_CANVAS = document.createElement('canvas'); Q4R_CANVAS.width = GS_W; Q4R_CANVAS.height = GS_H; Q4R_TMP = document.createElement('canvas'); Q4R_TMP.width = GS_W; Q4R_TMP.height = GS_H; }
  if (!Q4R.ladderDone) q4rLadderCard();
  let T;
  if (Q4R.mode === 'play') T = tc - Q4R.t0;
  else { const c = Q4R.clip, span = c.to - c.from + c.hold, k = ((tc - Q4R.t0) % span + span) % span, loop = Math.floor((tc - Q4R.t0) / span); T = Math.min(c.from + k, c.to); if (loop !== Q4R.loop) { Q4R.loop = loop; Q4R.heard = new Set(); } }
  Q4R.now = T;
  const S = q4rRun(Q4R.ev, T, Q4R.sc); Q4R.S = S;
  q4rSounds(S, T);
  setRes(GS_W, GS_H);
  const F = buf('q4r', GS_W, GS_H); clearFrame(F); bind(F); CLIP = null;
  rectI(0, 0, W, H, P.u6);
  const showPrev = S.prev && T < S.clearT, cells = showPrev ? S.prev.cells : S.cells, sums = showPrev ? S.prev.sums : S.sums;
  const pressed = (id) => S.press.some(([t, p]) => p === id && T >= t && T < t + 0.12), pulse = Math.floor(tc * 2.5) & 1, blink = Math.floor(tc * 2) & 1;
  const hov = Q4R.mode === 'play' ? Q4R.hover : null;
  const crunch = T >= S.crunchFrom && T < S.crunchUntil, x2 = T >= S.x2From && T < S.x2Until, sp = (q4rGold(S) || {}).a, step = showPrev ? 2 : q4rStepNow(S);
  const flipping = T >= S.sortT && T < S.sortT + 0.6;
  // ---- the window: the file's version climbs with each Save
  w98Title(1, 1, W - 2, 'Microsoft Excel - Q4_report_FINAL_v' + (3 + S.saves - (showPrev ? 1 : 0)) + '.xls', { icon: xlIcon8 });
  const menu = q4rMenu();
  for (const [m, mx, mw] of menu) { if (hov && hov.y >= 13 && hov.y < 22 && hov.x >= mx - 3 && hov.x < mx + mw + 3) w98Raised(mx - 3, 13, mw + 6, 10); text(m, mx, 15, 'tiny', P.u1); putI(mx, 20, P.u1); }
  rectI(0, 22, W, 1, P.u5); rectI(0, 23, W, 1, P.moon);
  // ---- the toolbar: the usual six, then the toys with their names, then the zoom
  for (const [id, tx] of Q4R_STD) {
    const gold = id === 'save' && S.saveGold;
    if (gold) q4rGoldFace(tx, 25, 14, 13, pressed('save'), pulse); else if (hov && inR(hov.x, hov.y, [tx, 25, 14, 13])) w98Raised(tx, 25, 14, 13);
    q4rTool(id, tx + 3, 27, (c) => c);
  }
  for (const sx of [49, 99, 289]) { rectI(sx + 1, 26, 1, 11, P.u5); rectI(sx + 2, 26, 1, 11, P.moon); }
  for (const [id, tx, tw, lab, at] of Q4R_TOYS) {
    const lock = S.tShown < at, isHov = hov && inR(hov.x, hov.y, [tx, 25, tw, 13]);
    const gold = !lock && ((id === 'sum' && S.full >= 0 && !showPrev) || (id === 'sort' && S.sortCharge >= 1));
    if (gold) q4rGoldFace(tx, 25, tw, 13, pressed(id), pulse);
    else if (pressed(id)) w98Down(tx, 25, tw, 13);
    else if (isHov && !lock) w98Raised(tx, 25, tw, 13);
    if (!lock && T - S.unlockT < 2.5 && at === S.tShown && at > 0 && blink) frameI(tx - 1, 24, tw + 2, 15, P.gold);   // just unlocked
    const rot = id === 'pivot' ? S.pivotT.filter((t) => t <= T).length % 4 : 0;
    if (lock) { q4rTool(id, tx + 4, 29, () => P.moon); q4rTool(id, tx + 3, 28, () => P.u5); q4rEtched(lab, tx + 13, 29); }
    else { q4rTool(id, tx + 3, 28, (c) => c, rot); text(lab, tx + 13, 29, 'tiny', P.u1); }
    if (id === 'sort' && !lock && S.sortCharge < 1) { const n = Math.round((tw - 4) * S.sortCharge); rectI(tx + 2, 36, tw - 4, 1, P.u5); rectI(tx + 2, 36, n, 1, P.wnavy); }   // Sort charges as you type
    if (id === 'fill' && !lock && T < S.fillReady) { const n = Math.round((tw - 4) * (1 - (S.fillReady - T) / Q4R_C.fillCd)); rectI(tx + 2, 36, tw - 4, 1, P.u5); rectI(tx + 2, 36, n, 1, P.wnavy); }
  }
  w98Sunken(294, 26, 30, 11, P.moon); text('100%', 297, 29, 'tiny', P.u1);
  // ---- the formula bar: the cell being typed (Excel's edit mode), or the sum
  rectI(0, 39, W, 1, P.u5);
  w98Sunken(2, 41, 40, 11); w98Sunken(56, 41, W - 58, 11); text('=', 46, 44, 'tiny', P.u5);
  const editing = cells.map((c, i) => c && T >= c.t && T - c.t < 0.03 * fmt(c.v).length + 0.06 ? i : -1).filter((i) => i >= 0).pop();
  const summing = sums.find((s) => s && T >= s.t && T < s.land + 0.3);
  const nextI = cells.indexOf(null);
  if (editing != null) { const c = cells[editing]; text(q4rAddr(editing), 6, 44, 'tiny', P.u1); text(fmt(c.v).slice(0, Math.floor((T - c.t) / 0.03) + 1), 60, 44, 'tiny', P.u1); }
  else if (summing) { const L = 'BCD'[summing.c]; text(L + '7', 6, 44, 'tiny', P.u1); text('=SUM(' + L + '2:' + L + '6)', 60, 44, 'tiny', P.u1); }
  else if (nextI >= 0 && !showPrev) text(q4rAddr(nextI), 6, 44, 'tiny', P.u1);
  // ---- the sheet: column letters, row numbers; gridlines off, the tables carry borders
  const top = 54, gy = 64, gh = 144;
  rectI(0, top, W, 10, P.u6); rectI(0, top + 9, W, 1, P.u5);
  for (const [c, x, w] of Q4R_SHEET) { rectI(x + w - 1, top, 1, 10, P.u5); text(c, x + w / 2, top + 2, 'tiny', P.u1, { align: 'c' }); }
  rectI(14, gy, W - 15, gh, P.moon);
  for (let r = 1; r <= 12; r++) { const y = q4rY(r); w98Raised(0, y, 14, 12); text(String(r), 7, y + 4, 'tiny', P.u1, { align: 'c' }); }
  const navy = (x, y, w, h, s, right, rcol = P.wsky) => { rectI(x, y, w, h, P.wnavy); text(s, x + 4, y + 4, 'silkb', P.moon); if (right) text(right, x + w - 4, y + 4, 'tiny', rcol, { align: 'r' }); };
  const box = (x, y, w, h) => frameI(x, y, w + 1, h + 1, P.u4);
  // ---- the report (A to D, rows 1 to 8)
  const inner = crunch ? P.gold : P.u6;
  navy(14, q4rY(1), 202, 12, 'Region'); Q4R_MON.forEach((m, c) => text(m, 60 + c * 52 + 48, q4rY(1) + 4, 'silkb', P.moon, { align: 'r' }));
  for (let r = 2; r <= 8; r++) rectI(14, q4rY(r) + 11, 202, 1, r === 6 ? P.u1 : inner);
  for (const x of [59, 111, 163]) rectI(x, q4rY(2), 1, 72, inner);
  Q4R_REG.forEach((n, r) => text(n, 18, q4rY(2 + r) + 4, 'tiny', P.u1));
  text('Total', 18, q4rY(7) + 4, 'silkb', P.u1); text('Review', 18, q4rY(8) + 4, 'tiny', P.u4);
  box(14, q4rY(1), 202, 96);
  // hovered cell (play): a faint gold outline invites
  if (hov && !S.promoOn && inR(hov.x, hov.y, [60, q4rY(2), 156, 72])) { const c = Math.floor((hov.x - 60) / 52), r = Math.floor((hov.y - q4rY(2)) / 12); if (r < 5) { const [x, y, w] = q4rCell(c * 5 + r); for (let i = x + 1; i < x + w - 1; i += 2) { putI(i, y, P.gold); putI(i, y + 10, P.gold); } } }
  // the cells: digits appear one by one, left-aligned with a caret (Excel's edit mode), then snap right; a paid cell flashes moss
  cells.forEach((c, i) => {
    if (!c || T < c.t) return;
    const s = fmt(c.v), n = Math.floor((T - c.t) / 0.03) + 1, [x, y, w] = q4rCell(i), ink = c.by === 'you' ? P.u1 : P.u4;
    if (T - c.t < 0.1) rectI(x, y, w - 1, 11, P.pale); else if (T - c.t < 0.25) rectI(x, y, w - 1, 11, P.g6);
    if (flipping) { rectI(x + 2, y + 1, w - 5, 9, P.u1); rectI(x + 2, y + 5, w - 5, 1, P.u4); const r2 = String(Math.floor(hash(i, Math.floor(tc * 24), 12) * 9000 + 1000)); text(r2, x + w - 5, y + 3, 'tiny', P.moon, { align: 'r' }); return; }
    if (n < s.length + 2) { const part = s.slice(0, n); text(part, x + 3, y + 4, 'tiny', ink); rectI(x + 4 + measure(part, 'tiny'), y + 2, 1, 8, P.u1); }
    else text(s, x + w - 5, y + 4, 'tiny', ink, { align: 'r' });
  });
  // the totals: gold when the month is full (click it, or Space); then they count up
  for (let c = 0; c < 3; c++) {
    const [x, y, w] = q4rTot(c), s = sums[c];
    if (s) {
      const k = clamp((T - s.t) / Q4R_C.roll), shown = k >= 1 ? s.total : Math.floor(s.total * q4rEase(k));
      if (pressed('sum' + c)) q4rGoldFace(x, y, w - 1, 11, true, false);
      text(fmt(shown), x + w - 5, y + 4, 'silkb', P.u1, { align: 'r' });
    } else if (S.full === c && !showPrev) {
      q4rGoldFace(x, y, w - 1, 11, false, pulse); glyph('sigma', x + 4, y + 3, P.u1); text(sp === 'sum' ? 'Space' : 'Sum', x + w - 5, y + 4, 'tiny', P.u1, { align: 'r' });
    }
  }
  // the Review row: each month's stamp lands in its own cell
  for (let c = 0; c < 3; c++) { const s = sums[c], [x, y, w] = q4rRev(c); if (!s) continue; if (T >= s.land && T < s.land + 0.1) rectI(x, y, w - 1, 11, P.pale);
    if (T >= s.land) { if (s.st === 'none') text('-', x + w / 2, y + 4, 'tiny', P.u5, { align: 'c' }); else q4rStamp(s.st, x + w / 2, y, T - s.land, 11 + c + 3 * (showPrev ? S.prev.sheet : S.sheet)); } }
  // the next empty cell marches gold, with a caret that asks to be typed into
  if (nextI >= 0 && S.full < 0 && !showPrev && editing == null && !flipping && !S.promoOn) {
    const [x, y, w] = q4rCell(nextI); smMarch(x, y, w - 1, 11, tc); if (blink) rectI(x + 3, y + 2, 1, 8, P.u1);
  }
  // the Intern's own cursor: a grey dotted frame where he is typing
  if (S.ownOf('intern') && T - S.internLast < 0.5 && S.internCell >= 0 && !showPrev) { const [x, y, w] = q4rCell(S.internCell); for (let i = x; i < x + w - 1; i += 2) { putI(i, y, P.u4); putI(i, y + 10, P.u4); } for (let j = y; j < y + 11; j += 2) { putI(x, j, P.u4); putI(x + w - 2, j, P.u4); } }
  // a golden cell: gold with its number, a bar along its foot that runs out in 4 s
  if (S.goldNow) { const g = S.goldNow, age = T - g.t, [x, y, w] = q4rCell(g.i), c = cells[g.i];
    rectI(x, y, w - 1, 11, P.gold); rectI(x, y, w - 1, 1, P.pale); text('$', x + 3, y + 4, 'tiny', P.u1); if (c) text(fmt(c.v), x + w - 5, y + 4, 'tiny', P.u1, { align: 'r' });
    rectI(x, y + 10, Math.round((w - 1) * (1 - age / Q4R_C.goldLife)), 1, P.copper);
    if (Math.floor(tc * 6) & 1) putI(x + 6 + Math.floor(hash(Math.floor(tc * 6), 1, 3) * (w - 12)), y + 2, P.moon); }
  // ---- YOUR JOB: the three steps in order, what each pays; the step you're on is gold
  navy(14, q4rY(9), 202, 12, 'Your job', S.tShown >= 1 ? 'Fill Down: Ctrl+D' : '');
  const hustle = q4rHustle(T, S.tin) * S.mult, done = cells.filter((c) => c && T >= c.t).length, nsum = sums.filter(Boolean).length;
  const steps = [
    ['1', 'Type the sales: any key', done + '/15', q4rMoney(Q4R_C.cell * hustle * (1 + 0.25 * S.ownOf('vlookup'))) + ' a cell'],
    ['2', 'Sum each month: Space', nsum + '/3', q4rMoney(Q4R_C.sum * hustle) + ' a month'],
    ['3', 'Save the report: Ctrl+S', S.ready ? '1/1' : '0/1', q4rMoney(Q4R_C.save * hustle) + ' + stamps'],
  ];
  steps.forEach(([n, s, cnt, pay], k) => {
    const [x, y, w] = q4rStep(k), cur = k === step && !S.promoOn, ok = k === 0 ? done === 15 : k === 1 ? nsum === 3 : showPrev;
    if (cur) q4rGoldFace(x + 1, y, w - 1, 11, k === 2 && pressed('save'), pulse);
    if (ok && !cur) glyph('check', x + 3, y + 3, P.g5); else text(n, x + 5, y + 4, 'silkb', cur ? P.u1 : P.u4);
    text(s, x + 14, y + 4, 'tiny', cur ? P.u1 : ok ? P.u4 : P.u1);
    text(cnt, x + 126, y + 4, 'tiny', cur ? P.u1 : P.u4, { align: 'r' });
    text(pay, x + w - 4, y + 4, 'tiny', cur ? P.u1 : P.g3, { align: 'r' });
    if (k < 2) rectI(x + 1, y + 11, w - 1, 1, P.u6);
  });
  box(14, q4rY(9), 202, 48);
  // ---- Q4 TONIGHT: the money, what the last thing paid and why, the next title
  { const [x, y, w] = Q4R_MONEY;
    navy(x, y, w, 12, 'Q4 tonight');
    let cx = x + w - 4;   // the multipliers, right to left, each in its own chip
    for (const [on, lab, col] of [[true, 'Hustle x' + q4rHustle(T, S.tin).toFixed(1), P.copper], [x2, 'Sort x2 ' + Math.ceil(S.x2Until - T) + 's', P.gold], [crunch, 'Crunch x5 ' + Math.ceil(S.crunchUntil - T) + 's', P.gold]]) {
      if (!on) continue; const cw = measure(lab, 'tiny') + 6; cx -= cw; rectI(cx, y + 2, cw, 8, col); text(lab, cx + 3, y + 4, 'tiny', P.u1); cx -= 3; }
    const bump = S.pay.some(([t]) => T - t >= 0 && T - t < 0.06) ? 1 : 0, money = q4rMoney(Math.max(0, S.shownWallet));
    q4rBigText(money, x + 6, y + 17 - bump, P.g3, P.g4);
    const rx = x + 166;
    text(S.ownOf('intern') ? 'Macros pay' : 'A cell pays', rx, y + 16, 'tiny', P.u4);
    const mps = S.ownOf('intern') * 0.5 * Q4R_C.cell * (1 + 0.25 * S.ownOf('vlookup')) * 1.25 ** S.title * (crunch ? 5 : 1) * (x2 ? 2 : 1);
    text(S.ownOf('intern') ? q4rMoney(mps) + ' a second' : q4rMoney(S.cellNow), rx, y + 25, 'tiny', P.g3);
    // the ledger: the last thing that paid (or cost), and what it was
    const L = S.log.filter((l) => l.t <= T).pop(), ly = q4rY(4);
    rectI(x + 1, ly, w - 1, 1, P.u6);
    if (L) { if (T - L.t < 0.15) rectI(x + 1, ly + 1, w - 1, 10, L.amt < 0 ? P.u6 : P.g6);
      const D = L.st && Q4R_ST[L.st]; text(L.s, x + 4, ly + 4, 'tiny', D && D.col ? D.col() : P.u1);
      if (L.amt) text((L.amt < 0 ? '-' : '+') + q4rMoney(Math.abs(L.amt)), x + w - 4, ly + 4, 'tiny', L.amt < 0 ? P.crimson : P.g3, { align: 'r' }); }
    else text('Typing pays. So does everything else.', x + 4, ly + 4, 'tiny', P.u4);
    // the next title
    const ty = q4rY(5), tS = S.tShown, need = Q4R_AT[Math.min(6, tS + 1)], from = Q4R_AT[tS], life = S.life0 + S.shownPay, k = clamp((life - from) / (need - from));
    rectI(x + 1, ty, w - 1, 1, P.u6);
    text(TITLES[tS], x + 4, ty + 4, 'tiny', P.u1);
    const bx = x + 64, bw = 92; rectI(bx, ty + 2, bw, 8, P.moon); frameI(bx, ty + 2, bw, 8, P.u5); rectI(bx + 1, ty + 3, Math.round((bw - 2) * k), 6, P.g6); rectI(bx + 1, ty + 3, Math.round((bw - 2) * k), 1, P.g5);
    text(Q4R_SHORT[Math.min(6, tS + 1)] + ' at ' + q4rMoney(need).replace('.00', ''), x + w - 4, ty + 4, 'tiny', P.u4, { align: 'r' });
    box(x, y, w - 1, 60);
  }
  // ---- MACROS: all six, each in its own row
  { const [x, y, w] = Q4R_MACS;
    navy(x, y, w, 12, 'Macros', S.focus ? 'Up, Down, Enter: buy   Esc' : 'They work while you play.  Alt+M');
    Q4R_MAC.forEach((m, k) => {
      const [rx, ry] = q4rMacRow(k), [bx, by, bw, bh] = q4rBuy(k), locked = S.tShown < m.at, c = S.costOf(m), owned = S.ownOf(m.id), ok = !locked && S.shownWallet >= c;
      if (k) rectI(x + 1, ry, w - 1, 1, P.u6);
      if (locked) { q4rEtched(m.name, rx + 4, ry + 4); q4rEtched(m.fx, rx + 92, ry + 4); q4rEtched('at ' + Q4R_SHORT[m.at], bx + bw / 2, ry + 4, { align: 'c' }); }
      else {
        text(m.name, rx + 4, ry + 4, 'tiny', P.u1); text(m.fx, rx + 92, ry + 4, 'tiny', P.u4);
        if (owned) text('x' + owned, 397, ry + 4, 'tiny', P.copper, { align: 'c' });
        if (ok) q4rGoldFace(bx, by, bw, bh, T - S.buyT < 0.12 && S.buyK === k, pulse && !owned);
        else { w98Raised(bx, by, bw, bh); const n = Math.round((bw - 4) * clamp(S.shownWallet / c)); rectI(bx + 2, by + 2, n, bh - 4, P.g6); }   // fills as you save up
        text((ok ? 'Buy ' : '') + q4rMoney(c), bx + bw / 2, by + 3, 'tiny', P.u1, { align: 'c' });
      }
      if (S.focus && S.focusK === k) for (let i = rx + 1; i < rx + w - 1; i += 2) { putI(i, ry + 1, P.u1); putI(i, ry + 10, P.u1); }
    });
    box(x, y, w - 1, 84);
  }
  // AUDIT-PROOF flashes the whole sheet copper for 0.15 s (so the room flashes too)
  const audit = sums.find((s) => s && s.st === 'AUDIT-PROOF' && T >= s.land && T < s.land + 0.15);
  if (audit) for (let j = gy; j < gy + gh; j++) for (let i = 14; i < W - 1; i++) if (((i + j) & 1) && B.I[j * W + i] === P.moon) B.I[j * W + i] = P.ember;
  // ---- the sheet tabs, the status bar (what to do now, or why that click didn't work; the last key)
  const sy2 = 209; rectI(0, sy2 - 1, W, 1, P.u5);
  [['Q4', true], ['Q3_old', false], ['Sheet3', false]].forEach(([n, on], k) => { const x = 30 + k * 44; rectI(x, sy2, 42, 10, on ? P.moon : P.u6); frameI(x, sy2 - (on ? 1 : 0), 42, on ? 11 : 10, P.u1); if (on) rectI(x + 1, sy2 - 1, 40, 1, P.moon); text(n, x + 21, sy2 + 3, 'tiny', P.u1, { align: 'c' }); });
  for (const k of [0, 1]) w98Raised(4 + k * 11, sy2, 10, 10);
  const stY = H - 11; rectI(0, stY - 1, W, 1, P.moon);
  const lastSt = S.status.filter(([t]) => T - t >= 0 && T - t < 1.6).pop();
  const status = lastSt ? lastSt[1] : S.promoOn ? 'New mail from HR. Enter, or click to close it.' : T - S.saveT < 1.3 ? 'Saved as Q4_report_FINAL_v' + (3 + S.saves) + '.xls.'
    : S.goldNow ? 'A golden cell! Click it, or Space.' : S.full >= 0 ? 'Month full. Click its Total, or Space.' : S.saveGold ? 'Report done. Save it: Ctrl+S, or Space.'
    : S.unlockT > 0 && T - S.unlockT < 4 ? 'New on the toolbar: ' + (S.title === 1 ? 'Sort and Fill Down.' : 'PivotTable.') : sp === 'buy' ? 'You can hire an Intern: Space, or click Buy.'
    : S.ownOf('intern') && cells.every(Boolean) ? 'Sheet full. The Intern waits for you.' : S.ownOf('intern') && T - S.internLast < 0.5 ? 'The Intern is typing.' : S.lastIn == null ? 'Type anything.' : editing != null ? 'Enter' : 'Ready';
  w98Sunken(2, stY, W - 46, 10, P.u6); text(status, 5, stY + 3, 'tiny', lastSt && lastSt[2] ? P.crimson : P.u1);
  w98Sunken(W - 42, stY, 40, 10, P.u6);
  { const kf = S.keys.filter((k) => T - k.t >= 0 && T - k.t < 0.3).pop(); if (kf) { const kw = measure(kf.k, 'tiny') + 6; w98Down(W - 22 - kw / 2, stY + 1, kw, 8); text(kf.k, W - 22, stY + 3, 'tiny', P.u1, { align: 'c' }); } else text('NUM', W - 6, stY + 3, 'tiny', P.u1, { align: 'r' }); }
  if (S.goldNow) { const [x, y, w] = q4rCell(S.goldNow.i);   // three twinkles take turns round a golden cell
    for (let k = 0; k < 3; k++) { const ph = T * 1.6 + k / 3, n = Math.floor(ph), f = ph - n, side = Math.floor(hash(n, k, 21) * 4), u = hash(n, k, 22);
      const [sx, sy] = side === 0 ? [x + u * w, y - 2] : side === 1 ? [x + u * w, y + 12] : side === 2 ? [x - 2, y + u * 11] : [x + w + 1, y + u * 11];
      q4rStar(Math.round(sx), Math.round(sy), f < 0.3 ? 1 : f < 0.6 ? 2 : f < 0.85 ? 1 : 0, P.gold); } }
  if (crunch) for (let k = Math.max(0, Math.floor((T - S.crunchFrom - 1.1) / 0.035)); S.crunchFrom + k * 0.035 <= T; k++) {   // Crunch time: embers rise off the report
    const ts = S.crunchFrom + k * 0.035, age = T - ts; if (age > 1.1 * (0.6 + 0.4 * hash(k, 3, 41)) || ts > S.crunchUntil) continue;
    const x = Math.round(62 + hash(k, 1, 41) * 152 + Math.sin(age * 7 + k) * 2), y = Math.round(q4rY(8) - 2 - age * 55 * (0.6 + 0.4 * hash(k, 2, 41)));
    putI(x, y, k % 3 === 0 ? P.pale : k & 1 ? P.gold : P.ember); putI(x, y + 1, P.copper); if (age < 0.5) putI(x, y + 2, P.copper); }
  q4rFx(S, T);
  if (S.promoOn) q4rPromo(T - S.promoT, S.promoTitle, hov);
  else if (S.promoT != null && T >= S.promoEnd && T < S.promoEnd + 0.5) q4rPromoGone(T - S.promoEnd);
  if (S.promoT != null && T < S.promoEnd + 4) q4rFx(S, T, true);
  // ---- the pointer: Excel's (the fat white cross over the report, the arrow elsewhere)
  const pa = Q4R.mode === 'play' ? hov : q4rPtr(Q4R.ev, T);
  if (pa) { const overCell = inR(pa.x, pa.y, [14, gy, 202, 96]) && !S.promoOn, d = pa.down ? 1 : 0; if (overCell) ptr(PTR_CELL, pa.x - 4 + d, pa.y - 4 + d); else ptr(PTR_ARROW, pa.x + d, pa.y + d); }
  usePal(deskSet(v));
  composeInto(Q4R_CANVAS.getContext('2d'), F, { lights: [], ambient: [1, 1, 1], tint: 0, vig: 0 }, 0);
  usePal(PAL_BASE);
  const shk = sums.find((q) => q && q.st === 'AUDIT-PROOF' && T >= q.land && T < q.land + 0.3);
  if (shk) {
    const dt = T - shk.land, a = 3 * (1 - dt / 0.3), dx = Math.round(Math.sin(dt * 70) * a), dy = Math.round(Math.cos(dt * 53) * a * 0.6), g = Q4R_TMP.getContext('2d'), c = Q4R_CANVAS.getContext('2d');
    g.clearRect(0, 0, GS_W, GS_H); g.drawImage(Q4R_CANVAS, 0, 0); c.fillStyle = '#0a0814'; c.fillRect(0, 0, GS_W, GS_H); c.drawImage(Q4R_TMP, dx, dy); }
  return Q4R_CANVAS;
}
let Q4R_MENU_C = null;
const q4rMenu = () => Q4R_MENU_C || (Q4R_MENU_C = (() => { let mx = 6; return ['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Data', 'Window', 'Help'].map((m) => { const r = [m, mx, measure(m, 'tiny')]; mx += r[2] + 9; return r; }); })());
const Q4R_JOKES = { File: 'File. Busy, busy.', Edit: 'Edited. Very busy.', View: 'Viewed. Nice view.', Insert: 'Inserted nothing.', Format: 'Formatted. Looks pro.', Tools: 'Tools. Very pro.', Data: 'So much data.', Window: 'One window is enough.', Help: 'No help is coming.',
  new: 'New sheet? Finish this one.', open: 'Q3_old.xls can wait.', cut: 'Cut. Nobody noticed.', copy: 'Copied. Nobody checks.', paste: 'Pasted. Looks busy.', zoom: '100%. Looks busy.', money: 'Counted the money again.', title: 'Read the job title again.' };

// ---------------------------------------------------------------- the stamp card (images drawn with the same code)
function q4rLadderCard() {
  const box = document.getElementById('q4ladder-imgs'); if (!box || typeof TC === 'undefined' || !TC) return;
  Q4R.ladderDone = true;
  box.innerHTML = ['CHECKED', 'TIDY', 'BALANCED', 'AUDIT-PROOF'].map((st) => {
    const D = Q4R_ST[st], c = smLayer(84, 30, () => {
      rectI(0, 0, 84, 30, P.moon); frameI(0, 0, 84, 30, P.u4); rectI(1, 14, 82, 1, P.u6); rectI(32, 1, 1, 28, P.u6);
      text('Total', 3, 6, 'silkb', P.u1); text('8,506', 80, 6, 'silkb', P.u1, { align: 'r' });
      text('Review', 3, 19, 'tiny', P.u4); q4rStamp(st, 58, 16, 1, 7);
    }, deskSet(DESK_VARIANT).PAL_RGB);
    return '<div class="q4l"><img alt="' + st + ' stamp" src="' + c.toDataURL() + '" width="252" height="90"><span><b>' + st + '</b> x' + D.x + ' · ' + +(D.p * 100).toFixed(1) + '% of Sums</span></div>';
  }).join('');
}

// ---------------------------------------------------------------- sound (Play it only): stand-in blips
function q4rAudio() { if (!Q4R.ac) { try { Q4R.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { Q4R.ac = null; } } if (Q4R.ac && Q4R.ac.state === 'suspended') Q4R.ac.resume(); return Q4R.ac; }
function q4rBlip(f, dur, o = {}) {
  const ac = Q4R.ac; if (!ac || !Q4R.sound) return;
  const t = ac.currentTime + (o.at || 0), g = ac.createGain(), vol = o.vol ?? 0.045;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); g.connect(ac.destination);
  if (o.noise) { const n = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp || 900; s.buffer = n; s.connect(fl); fl.connect(g); s.start(t); return; }
  const os = ac.createOscillator(); os.type = o.type || 'square'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur); os.connect(g); os.start(t); os.stop(t + dur + 0.02);
}
const Q4R_PENTA = [0, 2, 4, 7, 9];
// two cues made sample by sample (seeded), so the page plays them and the handoff exports the same thing as WAV
function q4rRng(seed) { let v = seed >>> 0 || 1; return () => (v = (Math.imul(v, 1664525) + 1013904223) >>> 0) / 4294967296; }
function q4rSynMail(sr) {   // a new-mail chime (two bell tones down), then the twist: a confetti pop, a party horn's toot bending up, a sparkle
  const n = Math.ceil(sr * 1.4), d = new Float32Array(n), rnd = q4rRng(7), TAU = Math.PI * 2;
  const bell = (t0, f, amp, dec) => { const i0 = Math.floor(t0 * sr); for (let i = i0; i < n; i++) { const t = (i - i0) / sr, e = Math.exp(-t * dec) * Math.min(1, t / 0.002); if (t > 0.05 && e < 1e-4) break;
    d[i] += amp * e * (Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 8) + 0.18 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t * 16)); } };
  bell(0, 1318.5, 0.5, 5); bell(0.17, 1046.5, 0.5, 4.5);
  { const i0 = Math.floor(0.4 * sr); let prev = 0; for (let i = 0; i < 0.05 * sr; i++) { const x = rnd() * 2 - 1; d[i0 + i] += 0.3 * (x - prev) * Math.exp(-i / sr * 60); prev = x; } }
  { const i0 = Math.floor(0.42 * sr), dur = 0.32; let ph = 0, lp = 0; for (let i = 0; i < dur * sr; i++) { const t = i / sr, f = 480 + 360 * Math.min(1, t / 0.09) + 14 * Math.sin(TAU * 11 * t); ph += f / sr;
    lp += 0.25 * (2 * (ph % 1) - 1 - lp); d[i0 + i] += 0.22 * Math.min(1, t / 0.012) * (t > dur - 0.08 ? (dur - t) / 0.08 : 1) * lp; } }
  [2093, 2637, 3136, 4186].forEach((f, k) => bell(0.5 + k * 0.055, f, 0.14, 14));
  return d;
}
function q4rSynCrunch(sr) {   // emptying the bin: paper crumpling (crackles that swell and thin), a crunchy squeeze, the ball's soft thump, the plastic bin's rattle
  const n = Math.ceil(sr * 0.8), d = new Float32Array(n), rnd = q4rRng(11), TAU = Math.PI * 2;
  const reso = (i0, len, f, r, amp, burst) => { const w = TAU * f / sr, a1 = 2 * r * Math.cos(w), a2 = -r * r; let y1 = 0, y2 = 0;
    for (let i = 0; i < len && i0 + i < n; i++) { const x = i < burst ? rnd() * 2 - 1 : (i < burst * 2 ? (rnd() * 2 - 1) * 0.2 : 0), y = x * (1 - r) + a1 * y1 + a2 * y2; y2 = y1; y1 = y; d[i0 + i] += amp * y; } };
  for (let c = 0; c < 85; c++) { const t0 = 0.38 * rnd(), a = rnd(), amp = (0.15 + 0.85 * a * a) * Math.pow(Math.sin(Math.PI * t0 / 0.38), 0.6);   // crisp crackles, a few big
    reso(Math.floor(t0 * sr), Math.floor(0.015 * sr), 900 + rnd() * 6000, 0.9, amp * 3, Math.floor((0.001 + rnd() * 0.005) * sr)); }
  for (let c = 0; c < 9; c++) { const t0 = 0.04 + c * 0.037 + rnd() * 0.012, amp = 0.7 + 0.3 * rnd();   // the crunches: the ball folding in on itself, body and bite
    reso(Math.floor(t0 * sr), Math.floor(0.03 * sr), 450 + rnd() * 700, 0.95, amp * 2.2, Math.floor(0.004 * sr)); reso(Math.floor(t0 * sr), Math.floor(0.02 * sr), 2500 + rnd() * 2500, 0.9, amp * 2.6, Math.floor(0.003 * sr)); }
  { const i0 = Math.floor(0.3 * sr); for (let i = 0; i < 0.06 * sr; i++) d[i0 + i] += 0.35 * (rnd() * 2 - 1) * Math.exp(-i / sr * 30) * (rnd() < 0.35 ? 1 : 0.2); }
  { const i0 = Math.floor(0.46 * sr); let ph = 0, lp = 0; for (let i = 0; i < 0.22 * sr && i0 + i < n; i++) { const t = i / sr; ph += (130 * Math.exp(-t * 14) + 55) / sr; lp += 0.06 * (rnd() * 2 - 1 - lp);
    d[i0 + i] += 0.55 * Math.sin(TAU * ph) * Math.exp(-t * 22) + 0.5 * lp * Math.exp(-t * 30); } }
  [0.5, 0.535, 0.575].forEach((t0, k) => reso(Math.floor(t0 * sr), Math.floor(0.03 * sr), 900 - k * 120, 0.96, (0.35 - k * 0.08) * 4, 30));
  for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * 1.4);   // a little saturation: crunchier
  return d;
}
const Q4R_SYN = {}, Q4R_VOL = { mail: 0.32, crunch: 0.09 };   // the crunch sits about 8 dB under the chime, 13 dB down from the first (Paweł: way too loud)
function q4rSynth(kind, sr = 44100) {
  const key = kind + sr; if (Q4R_SYN[key]) return Q4R_SYN[key];
  const d = kind === 'mail' ? q4rSynMail(sr) : q4rSynCrunch(sr); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] *= 0.85 / pk;
  return (Q4R_SYN[key] = d);
}
function q4rPlayBuf(kind, vol) {
  const ac = Q4R.ac; if (!ac || !Q4R.sound) return;
  const d = q4rSynth(kind, ac.sampleRate), b = ac.createBuffer(1, d.length, ac.sampleRate); b.copyToChannel(d, 0);
  const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = vol; s.buffer = b; s.connect(g); g.connect(ac.destination); s.start();
}
function q4rWav(kind) {   // 16-bit mono WAV of a cue, base64 (for the handoff)
  const sr = 44100, g = Q4R_VOL[kind] / Q4R_VOL.mail, d = q4rSynth(kind, sr).map((x) => x * g), buf = new ArrayBuffer(44 + d.length * 2), v = new DataView(buf), str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, d.length * 2, true);
  d.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
  let bin = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(bin);
}
function q4rSounds(S, T) {
  const once = (key, t, fn) => { if (Q4R.heard.has(key) || T < t) return; Q4R.heard.add(key); if (T - t < 0.25) fn(); };
  const up = (t) => (t >= S.crunchFrom && t < S.crunchUntil ? 7 : 0);
  const sheets = [[S.sheet, S.cells, S.sums]]; if (S.prev) sheets.push([S.prev.sheet, S.prev.cells, S.prev.sums]);
  for (const [sh, cells, sums] of sheets) {
    cells.forEach((c, i) => { if (!c) return; const semi = Q4R_PENTA[i % 5] + Math.floor(i / 5) * 2 + up(c.t); once('c' + sh + ':' + i, c.t, () => q4rBlip(523.25 * 2 ** (semi / 12), 0.09, { vol: c.by === 'you' ? 0.04 : 0.018 })); });
    sums.forEach((s) => { if (!s) return; const base = 523.25 * 2 ** ((s.c * 2 + up(s.t)) / 12);
      once('s' + sh + ':' + s.c, s.t, () => [1, 1.26, 1.5, 2].forEach((m, k) => q4rBlip(base * m, 0.12, { at: k * 0.05, vol: 0.03 })));
      once('l' + sh + ':' + s.c, s.land, () => { if (s.st === 'none') { q4rBlip(0, 0.05, { noise: true, lp: 1400, vol: 0.05 }); return; }
        q4rBlip(0, 0.08, { noise: true, lp: 700, vol: 0.09 }); q4rBlip(110, 0.09, { vol: 0.05, to: 70 });
        if (s.st === 'TIDY') q4rBlip(988, 0.18, { type: 'triangle', vol: 0.04, at: 0.03 });
        if (s.st === 'BALANCED') [1318, 1568].forEach((f, k) => q4rBlip(f, 0.3, { type: 'triangle', vol: 0.04, at: 0.03 + k * 0.06 }));
        if (s.st === 'AUDIT-PROOF') { q4rBlip(55, 0.4, { vol: 0.07, to: 40 }); [1046, 1318, 1568, 2093].forEach((f, k) => q4rBlip(f, 0.45, { type: 'triangle', vol: 0.045, at: 0.05 + k * 0.07 })); } }); });
  }
  if (S.saves) once('save' + S.saves, S.saveT, () => [784, 1046, 1318, 1568].forEach((f, k) => q4rBlip(f, 0.1, { at: k * 0.07, vol: 0.035 })));
  if (S.buyT > 0) once('buy' + S.buyT, S.buyT, () => { q4rBlip(1568, 0.06, { vol: 0.035 }); q4rBlip(2093, 0.16, { at: 0.06, vol: 0.035 }); });
  if (S.promoT != null) { once('promo' + S.promoTitle, S.promoT, () => q4rPlayBuf('mail', Q4R_VOL.mail));
    once('appr' + S.promoTitle, S.promoT + 0.75, () => { q4rBlip(0, 0.08, { noise: true, lp: 700, vol: 0.08 }); q4rBlip(110, 0.09, { vol: 0.045, to: 70 }); });
    once('gone' + S.promoTitle, S.promoEnd, () => q4rPlayBuf('crunch', Q4R_VOL.crunch)); }
  S.gold.forEach((g, k) => { if (!g.res || g.skip) return; once('gs' + k, g.t, () => [2093, 2637, 3136].forEach((f, n) => q4rBlip(f, 0.08, { type: 'triangle', at: n * 0.05, vol: 0.03 }))); if (g.taken) once('gt' + k, g.taken, () => [1046, 1318, 1568, 2093, 2637].forEach((f, n) => q4rBlip(f, 0.1, { at: n * 0.04, vol: 0.035 }))); });
  if (S.sortT > 0) once('sort' + S.sortT, S.sortT, () => { for (let n = 0; n < 10; n++) q4rBlip(0, 0.03, { noise: true, lp: 3000, vol: 0.04, at: n * 0.055 }); q4rBlip(784, 0.25, { at: 0.6, vol: 0.035, to: 1568 }); });
  S.fx.forEach((f) => { if (f.k === 'fly' && f.item === 'bill') once('kc' + f.t, f.t + f.dur, () => [2637, 3136].forEach((hz, n) => q4rBlip(hz, 0.09, { type: 'triangle', at: n * 0.06, vol: 0.03 }))); });
  if (S.fillT > 0) once('fill' + S.fillT, S.fillT, () => q4rBlip(659, 0.2, { vol: 0.03, to: 1318 }));
  S.pivotT.forEach((t) => once('pv' + t, t, () => { q4rBlip(0, 0.04, { noise: true, lp: 2200, vol: 0.05 }); q4rBlip(392, 0.08, { vol: 0.03, at: 0.03 }); }));
  S.log.forEach((l) => { if (l.busy) once('bz' + l.t, l.t, () => q4rBlip(0, 0.03, { noise: true, lp: 2500, vol: 0.04 })); });
  S.status.forEach(([t, , ding]) => { if (ding) once('ding' + t, t, () => { q4rBlip(880, 0.08, { type: 'sine', vol: 0.05 }); q4rBlip(660, 0.14, { type: 'sine', vol: 0.05, at: 0.08 }); }); });
}

// ---------------------------------------------------------------- input (Play it): the mouse OR the keys
const q4rLockedTip = (at) => 'Unlocks at ' + TITLES[at] + '.';
function q4rHit(x, y, S) {
  if (S.promoOn) return { a: 'closePromo' };
  const gi = S.goldNow ? S.goldNow.i : -1;
  if (gi >= 0 && inR(x, y, q4rCell(gi))) return { a: 'gold' };
  // the toolbar
  if (y >= 25 && y < 38) {
    const toy = Q4R_TOYS.find(([, tx, tw]) => x >= tx && x < tx + tw);
    if (toy) { const [id, , , , at] = toy; if (S.tShown < at) return { a: 'ding', tip: q4rLockedTip(at) };
      if (id === 'sum') return S.full >= 0 ? { a: 'sum' } : { a: 'ding', tip: 'Fill a month first.' };
      if (id === 'sort') return S.sortCharge >= 1 ? { a: 'sort' } : { a: 'ding', tip: 'Sort charges as you type.' };
      if (id === 'fill') return S.fillOk ? { a: 'fill' } : { a: 'ding', tip: S.cells.includes(null) ? 'Fill Down is resting.' : 'Nothing to fill.' };
      return { a: 'pivot' }; }
    const t = Q4R_STD.find(([, tx]) => x >= tx && x < tx + 14);
    if (t) { if (t[0] === 'save') return S.ready ? { a: 'save' } : { a: 'ding', tip: 'Sum all three months first.' }; return { a: 'busy', tip: Q4R_JOKES[t[0]] }; }
    if (x >= 294 && x < 324) return { a: 'busy', tip: Q4R_JOKES.zoom };
    return { a: 'busy', tip: 'Toolbar. Looks busy.' };
  }
  if (y >= 13 && y < 22) { const m = q4rMenu().find(([, mx, mw]) => x >= mx - 3 && x < mx + mw + 3); if (m) return { a: 'busy', tip: Q4R_JOKES[m[0]] }; }
  if (y < 13) return x >= 440 ? { a: 'ding', tip: 'Tab goes back to the game.' } : { a: 'busy', tip: 'Looks busy.' };
  // the report: Totals sum, everything else types
  for (let c = 0; c < 3; c++) if (inR(x, y, q4rTot(c))) { if (S.full === c) return { a: 'sum', c }; return S.sums[c] ? { a: 'ding', tip: Q4R_MON[c] + ' is summed.' } : { a: 'ding', tip: 'Fill ' + Q4R_MON[c] + ' first.' }; }
  const typeOr = () => (S.cells.includes(null) ? { a: 'type' } : S.full >= 0 ? { a: 'sum' } : S.ready ? { a: 'save' } : { a: 'ding', tip: 'Month full. Sum it.' });   // a click on the report always does the next step
  if (inR(x, y, Q4R_TABLE)) return typeOr();
  // YOUR JOB: each step is a button for itself
  for (let k = 0; k < 3; k++) if (inR(x, y, q4rStep(k))) {
    if (k === 0) return typeOr();
    if (k === 1) return S.full >= 0 ? { a: 'sum' } : { a: 'ding', tip: 'Fill a month first.' };
    return S.ready ? { a: 'save' } : { a: 'ding', tip: 'Sum all three months first.' };
  }
  if (inR(x, y, Q4R_JOB)) return { a: 'busy', tip: 'Read the job again.' };
  // MACROS: each row's Buy
  for (let k = 0; k < 6; k++) if (inR(x, y, q4rMacRow(k))) { const m = Q4R_MAC[k];
    if (S.tShown < m.at) return { a: 'ding', tip: q4rLockedTip(m.at) };
    if (!inR(x, y, q4rBuy(k))) return { a: 'busy', tip: 'Read about ' + m.name + '.' };
    return S.wallet >= S.costOf(m) ? { a: 'buy', id: m.id } : { a: 'ding', tip: 'Not enough money yet: ' + q4rMoney(S.costOf(m)) + '.' }; }
  if (inR(x, y, Q4R_MACS)) return { a: 'busy', tip: 'Macros. Very pro.' };
  if (inR(x, y, Q4R_MONEY)) return { a: 'busy', tip: y >= q4rY(5) ? Q4R_JOKES.title : Q4R_JOKES.money };
  if (y >= 209 && y < 219) { const k = Math.floor((x - 30) / 44); if (x >= 30 && k >= 0 && k < 3) return { a: 'busy', tip: ['This one.', 'Last quarter. Don\'t look.', 'Empty, like Sheet2.'][k] }; }
  return { a: 'busy', tip: 'Clicked a cell. Looks busy.' };
}
function q4rPush(e, x, y) { e.t = Q4R.now; if (x != null && e.x == null) { e.x = x; e.y = y; } if (e.a === 'sum') e.stamp = q4rRollStamp(); if (e.a === 'busy') e.busy = true; Q4R.ev.push(e); }
function q4rPlaySchedule() {   // golden cells while you play: the first about 10 s in, then every 15 to 25 s, at random
  const G = []; let t = 9 + Math.random() * 4; while (t < 3600) { G.push({ t, i: Math.floor(Math.random() * 15), out: q4rRollGold() }); t += 15 + Math.random() * 10; } return G;
}
const q4rOrigin = () => (view === 'full' ? [157, 8] : view === 'desk' ? [9, 8] : [0, 0]);
function q4rLocal(e) { const r = cv.getBoundingClientRect(), fx = ((e.clientX - r.left) / r.width) * cv.width, fy = ((e.clientY - r.top) / r.height) * cv.height, [ox, oy] = q4rOrigin(); return [fx - ox, fy - oy]; }
const q4rLive = () => Q4R.on && Q4R.mode === 'play' && scene === 'excel';
cv.addEventListener('pointermove', (e) => {
  if (!q4rLive()) return;
  const [x, y] = q4rLocal(e), inside = x >= 0 && y >= 0 && x < 474 && y < 232;
  Q4R.hover = inside ? { x: Math.round(x), y: Math.round(y) } : null; cv.style.cursor = inside ? 'none' : '';
});
cv.addEventListener('pointerleave', () => { if (Q4R.on) Q4R.hover = null; });
cv.addEventListener('pointerdown', (e) => {
  if (!q4rLive() || e.button !== 0) return;
  const [x, y] = q4rLocal(e); if (x < 0 || y < 0 || x >= 474 || y >= 232) return;
  q4rAudio(); e.preventDefault(); cv.focus({ preventScroll: true });
  q4rPush(q4rHit(x, y, q4rRun(Q4R.ev, Q4R.now, Q4R.sc)), Math.round(x), Math.round(y));
});
addEventListener('keydown', (e) => {
  if (!q4rLive()) return;
  if (e.repeat) { if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); return; }
  if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  const k = e.key;
  if (['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'g', 'G', 'h', 'H'].includes(k) || /^F\d+$/.test(k)) return;
  const ctl = e.ctrlKey || e.metaKey;
  if (ctl && !/^[sSdD]$/.test(k)) return;
  if (e.altKey && !/^[mM]$/.test(k)) return;
  q4rAudio();
  const S = q4rRun(Q4R.ev, Q4R.now, Q4R.sc), lab = k === ' ' ? 'Space' : ctl ? 'Ctrl+' + k.toUpperCase() : e.altKey ? 'Alt+M' : k.length === 1 ? k.toUpperCase() : k.replace('Arrow', '');
  const typeOr = () => (S.cells.includes(null) ? { a: 'type' } : { a: 'ding', tip: S.ready ? 'Report done. Save it: Ctrl+S.' : 'Month full. Sum it: Space.' });
  let ev = null;
  if (S.promoOn) ev = { a: 'closePromo' };
  else if (ctl && /[sS]/.test(k)) ev = S.ready ? { a: 'save' } : { a: 'ding', tip: 'Sum all three months first.' };
  else if (ctl) ev = S.tShown < 1 ? { a: 'ding', tip: q4rLockedTip(1) } : S.fillOk ? { a: 'fill' } : { a: 'ding', tip: 'Fill Down is resting.' };
  else if (e.altKey) ev = { a: 'focus' };
  else if (S.focus && k === 'Escape') ev = { a: 'focus', close: true };
  else if (S.focus && (k === 'ArrowUp' || k === 'ArrowDown')) ev = { a: 'focus', d: k === 'ArrowUp' ? -1 : 1 };
  else if (S.focus && k === 'Enter') { const m = Q4R_MAC[S.focusK]; ev = S.tShown < m.at ? { a: 'ding', tip: q4rLockedTip(m.at) } : S.wallet >= S.costOf(m) ? { a: 'buy', id: m.id } : { a: 'ding', tip: 'Not enough money yet: ' + q4rMoney(S.costOf(m)) + '.' }; }
  else if (k === 'Escape') ev = null;
  else if (k === ' ') ev = q4rGold(S) || typeOr();
  else ev = typeOr();
  e.preventDefault();
  if (!ev) return;
  ev.k = lab;
  q4rPush(ev);
});

// ---------------------------------------------------------------- the page: the rows, the notes, the desk
const Q4R_NOTES = {
  base: 'Q4, third pass (claude/loot-night-q4-juice.md). One Excel sheet laid out as tables in cells, each in its own space; nothing sits over anything and nothing scrolls or slides in. Only particles cross it, for a moment, all at the grid\'s own pixel: coins and bills arc from what paid into the money (and out of it to a Buy), sparks fly off a typed cell, ink and stars off a stamp, paper off a saved sheet, embers off the report in Crunch time, twinkles round a golden cell, confetti over a promotion. Left: the report (regions down, Oct, Nov, Dec across, Total, and a Review row where the stamps land) and YOUR JOB (the three steps in order, how to do each, and what each pays; the step you are on is gold). Right: Q4 TONIGHT (the money, what the last thing paid and why, the next job title) and MACROS (all six, each in its own row; locked ones say when they unlock). The toys sit on the toolbar with their names. Text is Tiny5 8 px, headers Silkscreen Bold 8 px, stamps Micro 5; the money is one numeral built at the grid\'s own pixel. Money is in dollars; the rest of the page still says zł.',
  open: ' The first open on Monday: the report is empty, B2 marches gold with a caret, step 1 of YOUR JOB is gold (Type the sales: any key, $0.15 a cell with Hustle), the money reads $0.00, and the Intern\'s Buy waits at $15.',
  typing: ' Typing: any key, or a click anywhere on the report, types the next empty cell (the pointer clicks the same spot five times). The digits appear one by one with a caret, then snap right; the cell flashes moss as it pays; the ledger under the money says what paid (B4 typed, +$0.15) and the money counts up.',
  full: ' A month is full: its Total turns gold (Σ, and Space), and YOUR JOB moves to step 2. Click the Total, the step, AutoSum on the toolbar, or press Space.',
  sum: ' Sum: the Total counts up, a beat\'s freeze, then the stamp lands in that month\'s Review cell (the first Sum of a save is always CHECKED); the ledger says Oct summed, CHECKED x2 in moss.',
  save: ' Nov and Dec go in with keys (each key shows in the status bar\'s right well) and Space; Dec rolls TIDY. Then step 3 is gold (and the toolbar\'s floppy): Ctrl+S. Saving pays a bonus and each stamp again, the report clears, the file name goes up a version, and YOUR JOB starts over.',
  macros: ' The first hire: the Intern\'s Buy has been filling as you earned; gold, it says Buy $15.00 and the status bar says Space. Bought, he types a cell every 2 s by himself (grey digits, his own dotted frame), also while you are in the RPG, and stops when the sheet is full.',
  watch: ' The first ten seconds, start to end. Play it to try it with your own mouse or keys.',
  golden: ' A golden cell: a filled cell turns gold with a $ and a bar along its foot that runs out in 4 s. Click it or Space for a Bonus (20 cells\' pay), Crunch time (everything x5 for 8 s: the report\'s lines turn gold, a Crunch chip on Q4 TONIGHT, the notes up a fifth) or Copy-paste (the sheet fills itself). Here: Crunch time, then typing at x5.',
  promo: ' A promotion: it arrives as mail from HR, a 90s office mail client\'s read note with High importance, clip art and HR\'s APPROVED stamp; a new-mail chime with a party horn; hole-punch chads, paper clips and sticky notes drift down over it. Any click or Enter closes it (or 6 s): it crumples into a ball and drops into the bin with a crunchy empty-the-bin sound. Junior Analyst unlocks Sort (its toolbar button charges as you type; full, it goes gold: Space or click, and everything pays x2 for 5 s) and Fill Down (Ctrl+D, or its button: the month fills itself; it rests 6 s). The new buttons blink gold once the dialog closes.',
  later: ' Later, an Analyst: three Interns and a VLOOKUP; AutoSum, Conditional Formatting, the Pivot macro and Power Query wait for their titles. Fill Down finishes Nov, Sum, Sort goes off (Sort x2 on Q4 TONIGHT), PivotTable turns the report a quarter and pays, and a golden cell comes up.',
  play: ' Play it: your mouse or your keys, either one is enough. Click anywhere on the report or press any key to type (holding a key types once). Space presses whatever is gold: a golden cell, a full month\'s Total, Save, Sort, the first hire. Ctrl+S saves, Ctrl+D fills (from Junior Analyst), Alt+M picks the macros (Up, Down, Enter buys, Esc). Every other click answers in the ledger (busywork pays like a cell and says a joke) or in the status bar (why it can\'t yet). Golden cells start about 10 s in. Junior Analyst at $75 earned, Analyst at $600 (about 30 s and 2 min of nonstop play at 4 actions a second). The sounds are stand-ins. Click Play it again to start over.',
  stamps: ' The stamp ladder, played straight: office stamps in the RPG\'s rarity colours, no loot words, each landing in its month\'s Review cell. 70% land none; CHECKED moss x2 (20%), TIDY stone x4 (7%), BALANCED arcane x10 (2.7%, a 2 px ring and a shake), AUDIT-PROOF copper x50 (0.3%).',
  'AUDIT-PROOF': ' AUDIT-PROOF: the whole window shakes and the sheet flashes copper, so in the full frame the room flashes with it.',
};
function q4rSet(id) {
  Q4R.on = true; Q4R.id = id; Q4R.t0 = clock.excel; Q4R.heard = new Set(); Q4R.hover = null;
  if (id === 'play') { Q4R.mode = 'play'; Q4R.ev = []; Q4R.sc = { gold: q4rPlaySchedule() }; q4rAudio(); }
  else { const c = Q4R_ST[id] ? Q4R_STAMPCLIP(id) : Q4R_CLIPS[id]; Q4R.mode = 'clip'; Q4R.ev = c.ev(); Q4R.sc = c.sc || {}; Q4R.clip = c; Q4R.loop = 0; q4rAudio(); }
  NOTES.excel = Q4R_NOTES.base + (Q4R_ST[id] ? Q4R_NOTES.stamps + (Q4R_NOTES[id] || '') : Q4R_NOTES[id]);
  for (const b of document.querySelectorAll('[id^="q4r-"],[id^="q4s-"]')) if (b.id !== 'q4r-sound') b.setAttribute('aria-pressed', b.dataset.k === id);
  for (const n of Object.keys(Q4NOTES)) $('q4-' + n).setAttribute('aria-pressed', false);
  setScene('excel');
  if (id === 'play') { if (document.activeElement) document.activeElement.blur(); cv.tabIndex = 0; cv.focus({ preventScroll: true }); }
}
const Q4R_OLDSET = setQ4;
setQ4 = function (k) { Q4R.on = false; for (const b of document.querySelectorAll('[id^="q4r-"],[id^="q4s-"]')) if (b.id !== 'q4r-sound') b.setAttribute('aria-pressed', false); cv.style.cursor = ''; Q4R_OLDSET(k); };
const Q4R_OLDDRAW = drawQ4;
drawQ4 = function (t, v = DESK_VARIANT) { return Q4R.on ? drawQ4r(t, v) : Q4R_OLDDRAW(t, v); };
function q4rDeskSt() {
  const S = Q4R.S; if (!S) return null;
  const feed = [];
  if (S.title >= 1) feed.push(['20:06', 'EXCEL', 'Mail from HR: you are a ' + TITLES[S.title] + '.']);
  if (S.ownOf('intern')) feed.push(['20:06', 'EXCEL', 'Hired an Intern. He types for you.']);
  if (S.saves) feed.push(['20:06', 'EXCEL', 'Saved Q4_report_FINAL_v' + (3 + S.saves) + '.xls.']);
  feed.push(['20:05', 'HER', 'Babe? What are you working on?'], ['20:04', 'GAME', 'Floor 1. The crypt.'], ['20:02', 'LOOT', 'Grave Ring', 's6'], ['20:00', 'NIGHT', 'Monday. She is home.']);
  return { clock: '20:05', zl: q4rMoney(Math.max(0, S.shownWallet)), usd: true, feed: feed.slice(0, 6) };
}
document.querySelectorAll('[id^="q4r-"],[id^="q4s-"]').forEach((b) => { if (b.id === 'q4r-sound') b.onclick = () => { Q4R.sound = !Q4R.sound; b.setAttribute('aria-pressed', Q4R.sound); b.textContent = Q4R.sound ? 'Sound on' : 'Sound off'; }; else b.onclick = () => q4rSet(b.dataset.k); });
{ let n = 0; const iv = setInterval(() => { if (Q4R.ladderDone || ++n > 100) { clearInterval(iv); return; } if (typeof TC !== 'undefined' && TC) q4rLadderCard(); }, 200); }
