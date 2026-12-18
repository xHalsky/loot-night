// The status row's entries (#430, docs/design/status-row.md): what the row in the battle area shows, in its order, with each
// tooltip. View only: it reads the night and the rules' helpers; the renderer (page/hud.js buffs) lays the row out.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { tip } from '../ui/tipText';
import { ABILITIES, heroLabel } from '../data/heroes';
import { BLESSINGS, type BlessingId } from '../data/blessings';
import { wardTaken } from '../systems/battle';
import { cardOn } from '../systems/picks';
import { rule } from '../systems/tree';
import { legendOn, setOn } from '../systems/gear';
import { on } from '../systems/week';
import { isWitching } from '../systems/affixes';
import { fuel, rushOnBosses } from '../systems/fuel';
import { blessingTip } from './tips';
import { CONDITION_TEXT } from '../data/routes';
import { tiredLines, zoneLines as zoneWords, witchingLines } from './statusWords';

/** The status row (#430, docs/design/status-row.md): every state that changes the game, as a square icon with a tooltip that
 *  names it, says what it does and how long is left. Two groups, AOJ (the party and the run) then real life (the desk); the
 *  order inside each is fixed by kind (never by when it started). At most STATUS_CAP: past that the last slot is "+N", whose
 *  tooltip names each hidden entry and its line. Every line is checked against its rule (battle.ts, loot.ts, tired.ts, ...). */
export type StatusEntry = { icon?: string; picon?: string; run?: boolean; cond?: boolean; label: string; bad?: boolean; sweep?: number; tip: string; group: 'aoj' | 'rl'; more?: number };
export const STATUS_CAP = 12;
/** The full bag's words (#477): the status icon's tooltip and the floor map's. */
export const BAG_FULL_LINES = ['Bag full', 'New loot stays on the floor.', 'Go home through the portal and sell what nobody wears.'] as const;
const pc = (v: number) => `${Math.round(Math.abs(v) * 100)}%`;
/** The time under an icon: seconds, minutes past 99 s (it must fit the 13 px well). */
const secLabel = (left: number) => (left >= 99.5 ? `${Math.ceil(left / 60)}m` : `${Math.ceil(left)}s`);
const sLeft = (left: number) => `${Math.ceil(left)} s left.`;
export function statusList(): StatusEntry[] {
  const n = N(), aoj: StatusEntry[] = [], rl: StatusEntry[] = [];
  const timed = (to: StatusEntry[], icon: string, left: number, max: number, lines: (string | false | null | undefined)[], bad = false) =>
    to.push({ icon, label: secLabel(left), bad, sweep: max ? Math.min(1, Math.max(0, 1 - left / max)) : undefined, tip: tip(...(lines as [string, ...string[]]), sLeft(left)), group: to === aoj ? 'aoj' : 'rl' });
  const K = heroLabel('knight'), R = heroLabel('rogue');
  // ---- AOJ: the party and the run
  // the floor's condition (#451, claude/loot-night-floor-condition-icon.md): its map icon on an iron plaque, pinned to the corner
  // slot, never folded; the path card's own lines (one source, CONDITION_TEXT). Not on the floor map or the stair.
  if (n.location === 'dungeon' && n.cond && n.phase !== 'mapChoice' && n.phase !== 'descend') {
    const c = CONDITION_TEXT[n.cond];
    aoj.push({ picon: n.cond, cond: true, label: 'floor', group: 'aoj', tip: tip(c.name, `+ ${c.pays}.`, `- ${c.cost}.`, 'Until the next floor.') });
  }
  const counts = new Map<string, number>();
  for (const b of n.run?.blessings ?? []) counts.set(b, (counts.get(b) ?? 0) + 1);
  for (const [id, k] of counts) { const d = BLESSINGS[id as BlessingId]; aoj.push({ picon: d.icon, run: true, label: k > 1 ? `x${k}` : 'run', tip: `${blessingTip(id as BlessingId, k)}\nUntil this run ends.`, group: 'aoj' }); }
  if (n.lastStand > 0) timed(aoj, 'shield', n.lastStand, T.LAST_STAND_SEC, ['Last Stand', 'No hero can drop below 1 health.']);
  if (n.taunt > 0) timed(aoj, 'taunt', n.taunt, ABILITIES.knight[1].dur ?? 5, ['Taunt', `Every enemy attacks ${K}. He takes ${pc(T.TAUNT_DR)} less from normal hits.`,
    rule('knight', 'holdTheLine') && `He has ${pc(T.RULE_HOLD_ARMOR)} more armor.`, rule('knight', 'thorns') && `Enemies take ${pc(T.RULE_THORNS)} of their hits on him back.`,
    cardOn('rallyCry') && 'When it ends, every enemy that hit him is Staggered.']);
  if (n.ward > 0) timed(aoj, 'ward', n.ward, ABILITIES.healer[2].dur ?? 6, ['Ward', `The party takes ${pc(1 - wardTaken())} less damage from normal hits, ${pc(1 - T.BOSS_SLAM_WARD_MULT)} less from big moves.`,
    rule('healer', 'retribution') && `An enemy that hits a warded hero takes ${pc(T.RULE_RETRIBUTION)} back.`,
    setOn('healer', 'dawnward', 3) && `It heals the party ${pc(T.SET_DAWNWARD_REGEN)} of max health a second.`]);
  if (n.smoke > 0) {
    const sm = ABILITIES.rogue.find(a => a.name === 'Smoke Bomb')?.dur ?? T.SMOKE_SEC, rog = S.g.heroes.find(h => h.id === 'rogue');
    timed(aoj, 'smoke', n.smoke, sm, ['Smoke Bomb', `Enemies miss ${T.SMOKE_MISS === 0.5 ? 'half' : pc(T.SMOKE_MISS)} of their attacks. Big moves still land.`,
      rule('rogue', 'vanish') && `They can't target ${R}.`, rule('rogue', 'choking') && rog && !rog.downed && `The smoke hurts every enemy for ${pc(T.RULE_CHOKE_DPS)} of ${R}'s attack a second.`,
      cardOn('confession') && `Enemies in it take ${pc(T.RP_CONFESSION)} more damage.`]);
  }
  if (n.heist > 0) timed(aoj, 'heist', n.heist, T.HEIST_SEC, ['Heist', 'Every kill drops at least one item.',
    legendOn('gilded') && "Heist's drops roll one rarity higher."]);
  if ((n.sanctuary ?? 0) > 0) timed(aoj, 'sanctuary', n.sanctuary!, T.RULE_SANCTUARY_SEC, ['Sanctuary', `The party has ${pc(T.RULE_SANCTUARY_ARMOR)} more armor against normal hits.`]);
  if (n.frenzy?.length) {
    const k = n.frenzy.length, last = Math.max(...n.frenzy);
    aoj.push({ icon: 'frenzy', label: `x${k}`, group: 'aoj', tip: tip('Blood Frenzy', `Each kill in the last ${T.RP_FRENZY_SEC} s: the party attacks ${pc(T.RP_FRENZY_PER)} faster, up to ${T.RP_FRENZY_MAX}.`,
      `${k} now: ${pc(T.RP_FRENZY_PER * k)} faster.`, `The last fades in ${Math.ceil(last)} s.`) });
  }
  for (const b of n.partyBuffs) {
    if (b.fights !== undefined) aoj.push({ icon: 'cleave', label: 'next', group: 'aoj', tip: tip(b.name, `The party deals ${pc(b.dmg)} more damage in the next fight.`, 'Until the next fight.') });
    else if (b.floor) aoj.push({ icon: b.dmg < 0 ? 'crash' : 'cleave', label: 'floor', bad: b.dmg < 0, group: 'aoj', tip: tip(b.name, `The party deals ${pc(b.dmg)} ${b.dmg < 0 ? 'less' : 'more'} damage.`, 'Until the next floor.') });
    else timed(aoj, b.dmg < 0 ? 'crash' : 'hellfire', b.t, b.max, [b.name, `The party deals ${pc(b.dmg)} ${b.dmg < 0 ? 'less' : 'more'} damage${b.speed ? ` and acts ${pc(b.speed)} faster` : ''}.`], b.dmg < 0);
  }
  if (n.sulk > 0) timed(aoj, 'crash', n.sulk, T.CURIO_SULK_SEC, [`${heroLabel('mage')} sulks`, `He read the guild bank log: his damage is ${pc(T.CURIO_SULK_DMG)} lower.`], true);
  // #477: a full bag. Last of the AOJ group (it comes and goes with the bag, so nothing else moves); shown only while it is full
  if (n.location === 'dungeon' && S.g.bag.length >= S.g.bagSize) aoj.push({ icon: 'bag', label: 'full', bad: true, group: 'aoj', tip: tip(...BAG_FULL_LINES) });
  // ---- real life: the desk (what comes from it changes the fight, her or the loot)
  { const f = fuel(), rooms = (k: number) => `${k} room${k === 1 ? '' : 's'} left.`, pause = rushOnBosses() ? [] : ['A boss fight pauses it.'];   // the Goblin Fuel in rooms (F2): its rush, then the crash
    if (f.rush > 0) rl.push({ icon: 'can', label: String(f.rush), group: 'rl', tip: tip('Goblin Fuel', 'The party attacks faster. Skills come back sooner.',
      ...(f.billTired || f.billCrash ? [`Then the crash: Tiredness +${f.billTired} and ${f.billCrash} rooms slower.`] : []), ...pause, rooms(f.rush)) });
    if (f.crash > 0) rl.push({ icon: 'crash', label: String(f.crash), bad: true, group: 'rl', tip: tip('Sugar crash', 'The party attacks slower.', ...pause, rooms(f.crash)) }); }
  if (n.goodDog > 0) timed(rl, 'judge', n.goodDog, T.GOOD_BOY_SEC, ['Good Boy', `He found you a lucky sock: loot goblins show up ${T.GOOD_BOY_GOBLIN} times as often.`]);
  if (n.guilt > 0) timed(rl, 'crash', n.guilt, T.GUILT_SEC, ['Guilt', `She caught you: the party deals ${pc(T.GUILT_DMG)} less damage.`], true);
  if (n.headset) {
    const full = n.zone >= 1;
    rl.push({ icon: 'headset', label: full ? 'full' : `${Math.ceil((1 - n.zone) * T.ZONE_FILL_SEC)}s`, sweep: full ? undefined : 1 - n.zone, tip: tip(...zoneWords()), group: 'rl' });
  }
  if (on('tired') && n.tired >= T.TIRED_YAWN) rl.push({ icon: 'tired', label: String(Math.round(n.tired)), bad: true, tip: tip(...tiredLines()), group: 'rl' });
  if ((n.sharpEars ?? 0) > 0) timed(rl, 'ear', n.sharpEars!, T.TRICK_EARS_SEC, ['Sharp ears', `You hear her footsteps ${T.TRICK_EARS_EARLY} s sooner and louder.`]);
  if (n.wired) rl.push({ icon: 'wired', label: 'night', tip: tip('Wired', 'No microsleeps for the rest of the night.', 'All night.'), group: 'rl' });
  if (isWitching()) rl.push({ icon: 'moon', label: 'dawn', tip: tip(...witchingLines(), 'Until dawn.'), group: 'rl' });
  return capStatus([...aoj, ...rl]);
}
/** At most STATUS_CAP: the last slot becomes "+N", naming each hidden entry and its first line (nothing dropped silently). */
export function capStatus(all: StatusEntry[]): StatusEntry[] {
  if (all.length <= STATUS_CAP) return all;
  const shown = all.slice(0, STATUS_CAP - 1), hid = all.slice(STATUS_CAP - 1);   // the floor's plaque is first: never hidden
  const lines = hid.map(e => { const [t, l] = e.tip.split('\n'); return `${t}: ${l ?? ''}`.trim(); });
  return [...shown, { label: '', more: hid.length, group: hid[0].group, tip: tip(`${hid.length} more`, ...lines) }];
}
