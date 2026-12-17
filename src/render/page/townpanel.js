// ===========================================================================
// The town side panel with three tabs (handoff 2.1, #53): Town (the build list, the way down, and the
// services: a building clicked on the map opens here, no pop-up windows in town), Inventory (party, gear,
// bag) and Skill Tree (tree.js). Souls replace scraps.
// ===========================================================================
const SERVICE_AT = { salvage: 'forge', appraiser: 'appraiser', merchant: 'merchant' };
const TABS_ALL = [['town', 'Town', 42], ['inventory', 'Inventory', 48], ['tree', 'Skill Tree', 46]];
let TREE_OFF = false;   // O3 (#459): the Skill Tree tab is Tuesday's; before it the strip has two tabs
const tabsNow = () => (TREE_OFF ? TABS_ALL.filter((t) => t[0] !== 'tree') : TABS_ALL);

function tabStrip(active) {
  const X0 = 4;
  for (let i = X0; i < W; i++) { putU(i, 0, 0.06); putU(i, 1, 0.08); putU(i, 10, 0.52 + 0.05 * (GR(i, 10) - 0.5)); putU(i, 11, 0.05); }
  let x = X0;
  for (const [id, lab, w] of tabsNow()) {
    const on = id === active || (id === 'town' && SERVICE_AT[active]);
    const y0 = on ? 0 : 2, y1 = on ? 11 : 9;
    for (let j = y0; j <= y1; j++) for (let i = x; i < x + w; i++) {
      let v;
      if (i === x || i === x + w - 1) v = 0.03;
      else if (j === y0) v = on ? 0.86 : 0.34;
      else if (i === x + 1) v = on ? 0.6 : 0.2;
      else if (i === x + w - 2) v = on ? 0.14 : 0.06;
      else v = (on ? 0.24 : 0.1) + 0.05 * (GR(i, j) - 0.5);
      if (on && j >= 10 && i > x && i < x + w - 1) v = 0.17 + 0.04 * (GR(i, j) - 0.5);   // opens into the panel
      putU(i, j, v, M_UMBER);
    }
    text(lab, x + w / 2, on ? 3 : 4, 'tiny', on ? P.moon : P.u4, { align: 'c', shadow: P.void });
    x += w;
  }
}
// small bronze arrow button for the floor picker
function arrowBtn(x, y, dir, on) {
  shadowU(x, y, 9, 10, { k: 0.45, r: 2, dx: 1, dy: 1 });
  plateU(x, y, 9, 10, on ? { top: 0.5, bot: 0.26, hi: 0.82 } : { top: 0.24, bot: 0.14, hi: 0.36, lo: 0.06 });
  sprite(x + 3, y + 3, dir < 0 ? ['..u', '.uu', 'uuu', '.uu', '..u'] : ['u..', 'uu.', 'uuu', 'uu.', 'u..'], on ? null : { u: 'u3' });
}
function serviceHead(X0, PW, y, name, mark, line) {
  for (let j = 0; j < 10; j++) for (let i = X0; i < X0 + PW; i++) putU(i, y + j, j === 0 ? 0.56 : j === 9 ? 0 : lerp(0.3, 0.14, j / 8) + 0.05 * (GR(i, y + j) - 0.5));
  sprite(X0 + 3, y + 2, ['..u', '.uu', 'uuu', '.uu', '..u']);
  text(name, X0 + 9, y + 3, 'silkb', P.u6, { shadow: P.void });
  sprite(X0 + PW - 10, y + 1, MARK[mark]);
  zl9(line, X0 + 4, y + 13, 'tiny', P.u5, { shadow: P.void });
}
// the next action: a flat gold button, palette-exact, so its dark label never sits on a dither (grid doc 2)
function flatButton(x, y, w, label, ok, soul) {
  rectI(x, y, w, 15, P.void);
  rectI(x + 1, y + 1, w - 2, 13, ok ? P.gold : P.u2); rectI(x + 1, y + 1, w - 2, 1, ok ? P.pale : P.u3); rectI(x + 1, y + 13, w - 2, 1, ok ? P.copper : P.u1);
  const lw = measure(label, 'tiny') + (soul ? 7 : 0), lx = Math.round(x + w / 2 - lw / 2);
  zl9(label, lx, y + 5, 'tiny', ok ? P.void : P.u4);   // 'N zl' draws as $N (the auction, #105)
  if (soul) sprite(lx + lw - 5, y + 4, SOUL, ok ? { X: 'void', M: 'pale' } : { X: 'u3', M: 'u4' });
}
