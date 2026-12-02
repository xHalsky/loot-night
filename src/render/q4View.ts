// Q4 (#182 to #186; claude/loot-night-q4-handoff.md): what render/page/q4.js draws, shaped like the reference's run
// state (design-archive-0.158:design/q4/page/q4r.js, q4rRun's S) so its drawing ports as it is; and the mouse on it (the hover, a click's
// meaning from the page's q4rHit). The rules are systems/q4.ts.
import { S, N } from '../core/state';
import { T } from '../config/tuning';
import { Q4_TITLES, MACROS } from '../data/q4';
import { own, macroCost, q4Full, q4Ready, q4SaveGold, q4GoldNow, q4PromoOn, q4FillOk, q4GoldPick, shownWallet, shownTonight, q4CanType, q4Mult, q4Hustle, q4Rate, q4Shown, q4Do, type Q4Act } from '../systems/q4';
import { PK } from 'virtual:pagekit';

let hover: { x: number; y: number } | null = null;
export const q4Hover = (x: number | null, y = 0) => { hover = x == null ? null : { x: Math.round(x), y: Math.round(y) }; };

export function q4View() {
  const g = S.g, q = g.q4, n = N().q4, t = n.t, promo = n.promo, full = q4Full(true);
  return {
    T: t, hover,
    C: { cell: T.Q4_CELL, sum: T.Q4_SUM, save: T.Q4_SAVE, fillCd: T.Q4_FILL_REST_SEC, goldLife: T.Q4_GOLD_LIFE_SEC, roll: T.Q4_ROLL_SEC, digit: T.Q4_DIGIT_SEC },
    at: T.Q4_TITLE_AT, toyAt: T.Q4_TOY_AT, titles: Q4_TITLES,
    sheet: q.sheet, cells: q.cells, sums: q.sums, saves: q.saves, prev: n.prev, clearT: n.clearT, saveT: n.saveT,
    life: q.life, title: q.title, tShown: q4Shown(), wallet: g.zl, shownWallet: shownWallet(), shownTonight: shownTonight(), pay: n.pay,
    hustleTip: `Fresh at the desk: pay x${T.Q4_HUSTLE_MAX}, fading over ${T.HUSTLE_DECAY_SEC} s.`,   // its status-bar tip (#196)
    mult: q4Mult(t), hustleX: q4Hustle(), cellNow: T.Q4_CELL * (1 + T.Q4_VLOOKUP * own('vlookup')) * q4Mult(t) * q4Hustle(), rate: q4Rate(t),
    full, canType: q4CanType(), ready: q4Ready(), saveGold: q4SaveGold(), goldNow: q4GoldNow(), promoOn: q4PromoOn(), fillOk: q4FillOk(),
    gold: (q4GoldPick() || {}).a ?? null,
    promoT: promo ? promo.at : null, promoEnd: promo ? promo.end : null, promoTitle: promo ? promo.title : 0, promoSent: promo ? promo.sent : '',
    log: n.log, status: n.status, keys: n.keys.map(([t, k]) => ({ t, k })), press: n.press, fx: n.fx,
    crunchFrom: n.crunchFrom, crunchUntil: n.crunchUntil, x2From: n.x2From, x2Until: n.x2Until,
    sortCharge: q.sortCharge, sortT: n.sortT, fillReady: n.fillReady, fillT: n.fillT, pivotT: n.pivotT, unlockT: n.unlockT,
    buyT: n.buyT, buyK: n.buyK, focus: n.focus, focusK: n.focusK, lastIn: n.lastIn,
    internLast: n.internLast, internCell: n.internCell, intern: own('intern'),
    mac: MACROS.map(m => ({ id: m.id, name: m.name, fx: m.fx, at: T.Q4_MACRO_AT[m.id], cost: macroCost(m.id), own: own(m.id) })),
  };
}
export type Q4ViewT = ReturnType<typeof q4View>;

/** A click on Excel at (x, y) in the game screen's px: what it means (page/q4.js's q4rHit), done. */
export function q4Click(x: number, y: number) {
  const a = PK.q4Hit(x, y, q4View()) as Q4Act;
  if (!a) return;
  a.x = Math.round(x); a.y = Math.round(y);
  q4Do(a);
}
/** Excel's pointer: the fat white cross over the report, the arrow elsewhere. */
export function q4CursorKind(x: number, y: number): 'cell' | 'arrow' {
  return !q4PromoOn() && x >= 14 && x < 216 && y >= 64 && y < 160 ? 'cell' : 'arrow';
}
