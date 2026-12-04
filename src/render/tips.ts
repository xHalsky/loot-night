// The tooltips the game's state fills in (#222; docs/design/ui.md, Tooltips). Written for a player who has never
// played an RPG: the name, then what clicking does, what it costs, and what that means. The game's own words stay
// (a run, banked, unbanked) and are explained where they are used: "45 g unbanked (lost if the party dies)", what the
// town portal banks. Lines split by '\n' (ui/tipText.ts).
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { tip } from '../ui/tipText';
import { unbanked } from '../systems/run';
import { placeOf } from '../data/floorNames';
import { BLESSINGS, type BlessingId } from '../data/blessings';
import { CITY, type CityDef } from '../data/city';
import type { ServiceSpot } from '../core/state';

const min = (m: number) => `${m} minutes of tonight`;
const items = (k: number) => `${k} item${k === 1 ? '' : 's'}`;
const and = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
/** What this run would bank, in words ("3 items and 45 gold"), or ''. */
function unbankedWords(): string {
  const u = unbanked(), parts: string[] = [];
  if (u.items) parts.push(items(u.items));
  if (u.gold) parts.push(`${u.gold} gold`);
  return and(parts);
}

/** The gold counter. */
export function goldTip(): string {
  const n = N(), g = S.g, run = n.location === 'dungeon' && n.run ? n.run.gold : 0;
  if (run > 0) return tip('Gold',
    `Banked: ${g.gold}. Unbanked: ${run} (lost if the party dies).`,
    'Unbanked gold is what you picked up this run. The town portal or Sleep banks it: then it is yours for good.',
    'Dawn, or her pulling the plug, loses it too.');
  return tip('Gold',
    'Enemies drop it (click the coins), every floor you clear pays some, and the Merchant in town buys loot.',
    'Spend it in town: buildings, identifying items, gambling at the Merchant, rerolls at the Forge.',
    n.location === 'dungeon' && 'Gold picked up this run is unbanked (lost if the party dies) until the town portal or Sleep banks it.');
}
/** The Souls counter. */
export const soulsTip = () => tip('Souls',
  'Earned on every floor, from bosses, and by melting loot at the Salvage Forge.',
  'Spend them in town on skills and buildings.',
  'Never at risk: you keep them even if the whole party dies.');
/** The record, at the footer's right. */
export const recordTip = () => tip('Record', `The deepest floor you have ever reached: ${Math.max(S.g.record, N().deepest)}.`);
/** Flow, in the battle area's corner and on the floor map. */
export const flowTip = () => tip('Flow',
  `The party's damage boost, from x${T.FLOW_MIN} to x${T.FLOW_MAX}.`,
  `It climbs while you watch the fight: at x${T.FLOW_MAX} the party hits ${T.FLOW_MAX} times as hard and attacks faster.`,
  'Look away (Excel, the phone, the door) and it drains twice as fast.');

/** The town portal, on the floor map: the only way out of a run (#258). */
export function portalTip(): string {
  const n = N(), c = unbankedWords(), bless = n.run?.blessings.length ?? 0;
  if (n.run?.oath) return tip('Town portal', "Closed: you swore the Pilgrim's oath. It opens again once the next boss is dead.");
  return tip('Town portal',
    `Go back to town. Takes ${min(T.COST_TRAVEL_MIN)}.`,
    c ? `Unbanked now (lost if the party dies): ${c}. The portal banks them: yours for good.` : 'Nothing to bank yet.',
    'Ends the run: the next one starts at floor 1, or the floor after a boss you have beaten.' + (bless ? " The run's blessings end." : ''),
    'It only opens here, between floors. Take a path and you are in for one more floor.');
}
/** The corner's stake line down in the dungeon (#258): what a wipe would lose. */
export function stakeTip(): string {
  const c = unbankedWords();
  return tip('Unbanked', `This run: ${c}. Lost if the party dies.`,
    'The town portal on the floor map banks it, between floors. So does Sleep.');
}
/** The town panel's way down. */
export const descendTip = (floor: number) => tip(`${placeOf(floor)}, floor ${floor}`,
  `Start a run. Getting there takes ${min(T.COST_TRAVEL_MIN)}; the night's clock only runs down there.`,
  'What you pick up is unbanked (lost if the party dies) until the town portal or Sleep banks it.');
/** The arrows by the starting floor. */
export const floorPickTip = () => tip('Starting floor',
  'Where your next run starts: floor 1, or the floor after any boss you have beaten.',
  'Deeper floors drop better loot, and hit harder.');

/** What a building does at a level, in words. */
const BUILD_SAYS: Record<CityDef['id'], (v: number) => string> = {
  training: (v) => `every hero hits ${v}% harder`,
  inn: (v) => `every hero has ${v}% more health`,
  library: (v) => `skills are ready again ${v}% sooner`,
  treasury: (v) => `${v} more bag slots`,
};
const num = (s: string) => Math.abs(parseFloat(s.replace(/[^\d.-]/g, '')));
/** What a building gives at a level (1 to 3), in words. */
export const buildSays = (c: CityDef, lv: number) => BUILD_SAYS[c.id](num(c.effect[lv - 1]));
/** A building's row and its button in the town panel. */
export function buildTip(c: CityDef): string {
  const g = S.g, lv = g.furniture[c.id] ?? 0;
  if (lv >= 3) return tip(c.name, `Fully built: ${buildSays(c, 3)}.`);
  const gold = c.gold[lv], souls = c.mats[lv], short = [gold > g.gold && `${gold - g.gold} more gold`, souls > g.mats && `${souls - g.mats} more Soul${souls - g.mats === 1 ? '' : 's'}`].filter(Boolean) as string[];
  return tip(`${c.name}, level ${lv + 1}`,
    `${lv ? 'Upgrade' : 'Build'} it: ${buildSays(c, lv + 1)}${lv ? ` (now ${num(c.effect[lv - 1])}${c.id === 'treasury' ? '' : '%'})` : ''}. For good.`,
    `Costs ${gold} gold and ${souls} Souls, and takes ${min(T.COST_FURNITURE_MIN)}.`,
    short.length ? `You need ${and(short)}.` : '');
}

/** A town service's button: what it does to the picked items. sum: their total. */
export function serviceTip(svc: ServiceSpot, k: number, sum: number): string {
  if (!k) return '';
  const them = k === 1 ? 'it' : 'them';
  switch (svc) {
    case 'forge': return tip('Salvage', `Melts the ${items(k)} you picked into ${sum} Souls. ${k === 1 ? 'It is' : 'They are'} gone for good.`);
    case 'merchant': return tip('Sell', `Sells the ${items(k)} you picked for ${sum} gold, paid right now.`);
    case 'auction': return tip('List', `Puts ${them} up for auction for about $${sum} of real money, paid tomorrow morning. Spend it in the Shop app on your phone.`, `Takes ${min(T.COST_LIST_MIN * k)}.`);
    case 'appraiser': return tip('Identify', `Reveals what ${them} ${k === 1 ? 'does' : 'do'}: stats and any special power. Costs ${sum} gold and ${min(T.COST_IDENTIFY_MIN)}.`);
  }
}

const pct = (v: number) => `${Math.round(v * 100)}%`;
/** Blessings in plain words for their tooltips (data/blessings.ts keeps the short forms for the floor map's notes). */
const BLESS_SAYS: Record<BlessingId, { got: string; cost: string }> = {
  shrine: { got: `the party deals ${pct(T.BLESS_SHRINE_DMG)} more damage`, cost: `the bell rings: Noise +${T.BLESS_SHRINE_NOISE}, and she might hear it` },
  pilgrim: { got: `skills are ready again ${pct(T.BLESS_PILGRIM_CD)} sooner`, cost: 'no town portal until the next boss is dead' },
  supply: { got: `${pct(T.BLESS_SUPPLY_DROPS)} more item drops`, cost: `every hero has ${pct(T.BLESS_SUPPLY_HP)} less health` },
  potion: { got: `heals are ${pct(T.BLESS_POTION_HEAL)} stronger`, cost: `the cart rattled: Noise +${T.CURIO_KICK_NOISE}` },
  altar: { got: `+${T.BLESS_ALTAR_CRIT}% chance of critical hits (double damage, but loud)`, cost: `heroes lose ${pct(T.BLESS_ALTAR_DRAIN)} of their health every second between fights` },
  moonwell: { got: `ultimates (each hero's big skill) charge ${pct(T.BLESS_MOON_ULT)} faster`, cost: `Flow drops back to x${T.FLOW_MIN}` },
  ritual: { got: `${pct(T.BLESS_RITUAL_SOULS)} more Souls`, cost: `enemies have ${pct(T.BLESS_RITUAL_HP)} more health` },
};
/** A blessing in the buffs row: what it gives, what it costs, for how long. */
export function blessingTip(id: BlessingId, count: number): string {
  const d = BLESSINGS[id], b = BLESS_SAYS[id];
  return tip(count > 1 ? `${d.name} x${count}` : d.name, `You get: ${b.got}${count > 1 ? `, ${count} times over` : ''}.`, `The price: ${b.cost}.`, 'Lasts until this run ends.');
}
/** A blessing's choice on a curio card, before you take it. */
export const blessChoiceTip = (id: BlessingId) => { const d = BLESSINGS[id], b = BLESS_SAYS[id]; return tip(d.name, `You get: ${b.got}.`, `The price: ${b.cost}.`, 'Lasts until this run ends.'); };

/** The bag's AUTO switch. */
export const autoSalvageTip = () => tip(`Auto-salvage: ${S.g.autoSalvage ? 'on' : 'off'}`,
  'When on, common (grey) and uncommon (green) items melt into Souls the moment you pick them up, so they never fill your bag.',
  `Click to turn it ${S.g.autoSalvage ? 'off' : 'on'}.`);

export { CITY };
