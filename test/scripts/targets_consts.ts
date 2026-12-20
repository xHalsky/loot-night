// The constants and totals the scoreboard (test/targets.py, #276) needs from the game: prints one JSON line.
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { S, initialState } from '../../src/core/state';
import { startNight } from '../../src/systems/night';
import { buyNode, nodeState } from '../../src/systems/tree';
import { inTree, NODES } from '../../src/data/trees';
import { T } from '../../src/config/tuning';
import { VERSION } from '../../src/config/version';
S.g = initialState(); S.g.day = 1; startNight();   // Tuesday: the tree is off on Monday (#490)
S.g.mats = 1e9;
let spent = 0, bought = 0; const ults: number[] = [];
for (let pass = 0; pass < 200; pass++) {
  let any = false;
  for (const h of S.g.heroes) for (const id of Object.keys(NODES) as any[]) {
    if (!inTree(h.id, id) || nodeState(h.id, id) !== 'buy') continue;
    const before = S.g.mats; if (buyNode(h.id, id)) { spent += before - S.g.mats; bought++; any = true; if (id === 'ult') ults.push(before - S.g.mats); }
  }
  if (!any) break;
}
console.log(JSON.stringify({
  version: VERSION, treeTotal: Math.round(spent), treeNodes: bought, treeStep: T.TREE_COST_STEP, ults,
  macroGrowth: T.Q4_MACRO_GROWTH, macroBase: T.Q4_MACRO_BASE, titleAt: T.Q4_TITLE_AT, shop: T.SHOP_PRICE,
  gwForgive: T.GOODWILL_FORGIVE, gwRaid: T.GOODWILL_RAID, secPerHour: T.SEC_PER_GAME_HOUR, schedule: T.NIGHT_SCHEDULE.map(d => ({ day: d.day, visits: d.visits })),
}));
