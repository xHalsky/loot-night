// The RPG's item cards in the renderer (#206; grid doc 5c, 6b): the item tooltip in the bag and gear, the item window
// (a click on an item), Bag full, and the run end card over the town. Lines are [kind, text] for the renderer's
// tooltip card (live.js tipCard): 'h:<rarity|colour>' the head, 'n' a note (dim), 'b' a plain line, 'b:<colour>' a
// line in a colour (affixes moss or crimson, a real-life special her pink, a legend's rule copper, a set arcane),
// '+' and '-' bullets (moss, crimson), 'k:<colour>' a kicker in capitals.
import { GRACE_LINE } from '../data/gaoler';
import { S, N, type BagEntry, type Hero, type Item } from '../core/state';
import { T } from '../config/tuning';
import { STAT_LABEL, MAP_INFO, FEATHER } from '../data/items';
import { HERO_CLASS, HERO_NAME, heroLabel } from '../data/heroes';
import { ASCENDANTS, ascRules } from '../data/ascendant';
import { RARITY_MULT } from '../data/items';
import { LEGEND_BY_ID, SET_BY_ID } from '../data/legendaries';
import { legendOn, ascOn, setPieces, canWear } from '../systems/gear';
import { specialText } from '../systems/affixes';
import { itemPower, heroPower } from '../systems/stats';
import { entryName, cap } from '../systems/loot';
import { discardLookup } from '../systems/bag';
import { BLESSINGS, type BlessingId } from '../data/blessings';
import { foundHere } from '../systems/flee';

export type Line = [string, string];
const CLASS_IDX: Record<string, string> = { knight: 's5', rogue: 'copper', mage: 'arcane', healer: 'gold' };   // the class colours as palette names (kit.js CLASS_COL)
const kindOf = (it: Item) => `${cap(it.rarity)} ${it.cls ? HERO_CLASS[it.cls] + ' ' : ''}${cap(it.slot)}`;
const wrong = (h: Hero, it: Item) => `${HERO_CLASS[it.cls!]} only: ${heroLabel(h.id)} can't use it.`;

/** What an item is and does: its head, kind, stats, special, legend rule or set. */
function itemBody(it: Item, name: string): Line[] {
  if (it.asc) {   // the Ascendant tier (E1, #534): its gap to the best legendary, its two rules, a line of its own
    const d = ASCENDANTS[it.asc], on = ascOn(it.asc), pw = itemPower(it);
    return [['h:ascendant', name], ['b:ascI', `Ascendant ${d.noun}`], [`p:${CLASS_IDX[it.asc]}`, `${HERO_NAME[it.asc]}, the ${HERO_CLASS[it.asc]}`],
      ['b:ascW', `Power ${pw}`], ['p:copper', `best legendary ${Math.round(pw * RARITY_MULT.legendary / RARITY_MULT.ascendant)}`],
      ...it.affixes.map((a, i) => [i === it.affixes.length - 1 ? 'p' : 'b', `+${a.amount} ${STAT_LABEL[a.stat]}`] as Line),
      ...ascRules(d).map(r => [on ? 'p:ascW' : 'p', r] as Line), ['p:u4', d.flavour.join(' ')]];
  }
  const L: Line[] = [['h:' + it.rarity, name], ['n', kindOf(it)], ['n', `From floor ${it.ilvl} · power ${it.identified ? itemPower(it) : '?'}`]];
  if (it.locked) L.push(['n', 'Locked: it cannot be sold, melted or dropped by mistake. L unlocks it.']);
  if (!it.identified) { L.push(['n', 'Unknown: nobody can wear it until the Appraiser in town identifies it, for gold.']); return L; }
  for (const a of it.affixes) L.push([a.amount >= 0 ? 'b:g6' : 'b:crimson', `${a.amount >= 0 ? '+' : ''}${a.amount} ${STAT_LABEL[a.stat]}`]);
  const sp = specialText(it);
  if (sp) L.push([sp.life ? 'b:d6' : sp.active ? 'b:s6' : 'n', `${sp.life ? 'Real life' : sp.active ? 'Active' : 'Inactive'}: ${sp.text}`]);
  if (it.legend) { const G = LEGEND_BY_ID[it.legend], on = legendOn(it.legend); L.push([on ? 'b:copper' : 'n', `${heroLabel(G.hero)}: ${G.rule}${on ? '' : ` Only on ${HERO_NAME[G.hero]}.`}`]); }
  if (it.set) {
    const St = SET_BY_ID[it.set], h = S.g.heroes.find(x => x.id === St.hero), k = h ? setPieces(h, it.set) : 0;
    L.push(['b:arcane', `${St.name} set: ${heroLabel(St.hero)} wears ${k}/3`], [k >= 2 ? '+' : 'n', `2 pieces: ${St.two}.`], [k >= 3 ? '+' : 'n', `3 pieces: ${St.three}.`]);
  }
  return L;
}
/** The selected hero against it: the power change, or why he can't wear it. */
function compare(h: Hero | undefined, it: Item): Line[] {
  if (!h) return [];
  if (!canWear(h, it)) return [['-', wrong(h, it)]];
  if (!it.identified) return [];
  const d = heroPower(h, { [it.slot]: it }) - heroPower(h);
  return [d > 0 ? ['+', `+${d} power for ${heroLabel(h.id)}`] : d < 0 ? ['-', `${d} power for ${heroLabel(h.id)}`] : ['n', `Same power for ${heroLabel(h.id)}`]];
}
/** A bag entry picked up this run (the dashed outline): unbanked (#222). */
const CARRIED: Line = ['n', 'Unbanked (the dashed outline): lost if the whole party dies. Worn by a hero, it is safe. The town portal or Sleep banks it.'];
function entryBody(e: BagEntry): Line[] {
  const run = e.run ? [CARRIED, ...(foundHere(e) ? [['n', 'Found on this floor. Left behind if you flee.'] as Line] : [])] : [];
  if (e.kind === 'map') return [['h:rare', entryName(e)], ['b', `${MAP_INFO[e.map].desc}.`], ['n', 'A map: when a floor ends, it adds this path to your choices. Used up when you take it.'], ...run];
  if (e.kind === 'shard') return [['h:rare', 'Halo Shard'], ['b', 'A piece of the broken halo. Crush it in the dungeon and the party comes home with everything. Not while a boss stands.'], ['n', N()?.location === 'dungeon' ? 'Right-click it: the Flee window, with the shard.' : 'In town it does nothing.'], ...run];
  if (e.kind === 'feather') return [['h:epic', FEATHER.name], ['b', `${FEATHER.desc}.`], ['n', 'Click it, then Use now.'], ...run];
  return [...itemBody(e.item, entryName(e)), ...run];
}

/** The tooltip over a bag or gear cell (hover keys 'bag:<id>', 'gear:<hero>:<slot>'), or null. */
export function itemTipLines(key: string): Line[] | null {
  const n = S.g.night, p = key.split(':');
  if (!n) return null;
  if (p[0] === 'bag') {
    const e = S.g.bag.find(x => x.id === p[1]);
    if (!e) return null;
    return e.kind === 'item' ? [...entryBody(e), ...compare(S.g.heroes[n.heroTab], e.item)] : entryBody(e);
  }
  if (p[0] === 'gear') { const it = S.g.heroes[Number(p[1])]?.gear[p[2] as Item['slot']]; return it ? itemBody(it, it.name) : null; }
  return null;
}

export type PopButton = { label: string; sub?: string; act: string; arg: string; kind: 'equip' | 'gold' | 'drop' | 'use' | 'plain'; cls?: string; delta?: number; tip?: string };
export type PopView = { full: boolean; cell: BagEntry | null; lines: Line[]; buttons: PopButton[]; close: boolean; timer?: number; note?: string };

/** The window over the side panel's top block (#49, #206): the item clicked, or a new drop when the bag is full. */
export function popView(): PopView | null {
  const n = S.g.night;
  if (!n) return null;
  if (n.dropPopup) {
    const p = n.dropPopup, e = p.entry;
    return { full: true, cell: e, lines: [['k:crimson', 'Bag full: new drop'], ...entryBody(e).slice(0, 6), ['b', 'Click a bag item below to swap it for this one.']], buttons: [{ label: `Leave it (${Math.ceil(p.t)} s)`, act: 'skipDrop', arg: '', kind: 'plain', tip: 'Leave it\nYour bag is full, so the new drop stays behind. When the timer runs out, it is left behind anyway.' }], close: false, timer: Math.max(0, Math.min(1, p.t / T.DROP_WAIT_SEC)) };
  }
  if (n.discardAsk) {   // an epic, a legendary or an unidentified item dragged to the fight or hit with T (#257): ask first
    const d = discardLookup(n.discardAsk);
    if (!d) n.discardAsk = null;
    else {
      const it = d.entry ? (d.entry.kind === 'item' ? d.entry.item : null) : null;
      const body: Line[] = d.entry ? entryBody(d.entry).slice(0, 4) : [['h:' + (it?.rarity ?? 'common'), d.name]];
      const lines: Line[] = [['k:crimson', 'Discard?'], ...body, ['b', `Discard ${d.name}? It is gone for good, for nothing.`]];
      return { full: true, cell: d.entry ?? null, lines, buttons: [
        { label: 'Discard', sub: 'T', act: 'discardYes', arg: '', kind: 'drop', tip: 'Discard\nGone for good, for nothing. T again does the same.' },
        { label: 'Keep', act: 'discardKeep', arg: '', kind: 'use', tip: 'Keep\nIt stays where it is. Esc does the same.' },
      ], close: true };
    }
  }
  if (!n.selected) return null;
  const e = S.g.bag.find(x => x.id === n.selected);
  if (!e) return null;
  const buttons: PopButton[] = [];
  let note = '';
  if (e.kind === 'item') {
    const it = e.item;
    if (it.identified) S.g.heroes.forEach((h, i) => {
      if (!canWear(h, it)) return;   // class gear (#113): only its class gets a button
      buttons.push({ label: h.name, act: 'equip', arg: String(i), kind: 'equip', cls: h.id, delta: heroPower(h, { [it.slot]: it }) - heroPower(h) });
    });
  } else if (e.kind === 'map') note = 'Pick it when a floor ends.';
  else buttons.push({ label: 'Use now', act: 'useSel', arg: '', kind: 'use', tip: `Use now\n${FEATHER.desc}.` });
  buttons.push({ label: 'Drop', act: 'dropSel', arg: '', kind: 'drop', tip: 'Drop\nGets rid of it for good, for nothing. In town the Merchant pays gold for it, the Salvage Forge Souls.' });
  return { full: false, cell: e, lines: entryBody(e), buttons, close: true, note };
}

/** The run end card over the town (#52 1.4, #206): what the run banked or lost; it stays until clicked away (#225). */
export function runCardView() {
  const n = S.g.night, c = n?.runCard;
  if (!n || !c || n.location !== 'town') return null;
  const lines: Line[] = [
    [c.banked ? 'h:g6' : 'h:crimson', c.banked ? 'Run banked' : c.thrown ? 'Thrown out' : 'Party wipe'],
    ['b', `Deepest floor ${c.deepest}`],
    ...(c.thrown ? [['+', GRACE_LINE]] as Line[] : [[c.banked ? '+' : '-', `${c.banked ? 'Banked' : 'Lost'} ${c.items} item${c.items === 1 ? '' : 's'} and ${c.gold} gold`]] as Line[]),   // the grace period: nothing lost (F3, #281)
    ['+', `${c.banked ? '' : 'Kept '}${c.souls} Souls`],
  ];
  if (!c.banked && c.bossLines?.length) for (const l of c.bossLines) lines.push(['n', l]);   // the lesson of a boss wipe (#255, 4.4)
  if (c.blessings.length) lines.push(['n', `Blessings: ${[...new Set(c.blessings)].map(id => BLESSINGS[id as BlessingId].name).join(', ')}`]);
  return { lines, banked: c.banked };
}
