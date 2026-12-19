import { T } from '../config/tuning';
import { on } from './week';
import { S, N, type CanPose } from '../core/state';
import { toastAs } from '../core/fx';
const toast = toastAs('YOU');   // feed tag (#49)
import { sfx } from '../ui/audio';
import { placeDropped, trimPile, nextPileId, type PileCan } from './pile';
import { fuelDrank, fuelFaintNext } from './fuel';
import { endNight } from './night';

// Goblin Fuel: a boost you operate by hand (docs/design/desk.md, #61). Code names still say "monster".
// 1 pull the desk drawer open, 2 drag a can onto the desk, 3 pull the tab until it pops,
// 4 pour it into your mouth (side view, liquid physics: what goes down sets the boost),
// 5 one throw at the bin; a miss stays on the floor for good (S.g.floorCans).
// The scene and its input live in ui/monsterScene.ts, the physics in systems/fuelPhysics.ts; this file holds the rules.

export function openMonster() {
  const n = N();
  if (n.game || !on('fuel')) return;   // the Goblin Fuel comes in on Thursday (#56)
  if (S.g.monsters <= 0) { toast('No cans left in the drawer.', '#a999bd'); sfx.bad(); return; }
  if (fuelFaintNext()) { faint(); return; }   // the 4th can tonight (F2): no pour, he's out
  n.action = 'miniGame';
  // the mini fridge (Shop, #55): a cold can already waits on the desk, so the break starts at the can
  n.game = { kind: 'monster', stage: S.g.owned.includes('fridge') ? 'open' : 'drawer', opened: false, feedback: '', drunk: 0, result: null };
  sfx.click();
}

const G = () => { const g = N().game; return g && g.kind === 'monster' ? g : null; };

export function monsterDrawerOpen() { const g = G(); if (g?.stage === 'drawer') g.stage = 'grab'; }

/** The can stands on the desk. */
export function monsterPlaced() { const g = G(); if (g?.stage === 'grab') g.stage = 'open'; }

/** The tab popped: the can is open (a little Noise), one can used. */
export function monsterOpenCan() {
  const g = G();
  if (!g || g.stage !== 'open') return;
  const n = N();
  g.opened = true; S.g.monsters--;
  g.stage = 'drink'; g.feedback = '';
}

/** Poured too fast: it went the wrong way. */
export function monsterCough() {
  const g = G();
  if (!g) return;
  const n = N();
  g.feedback = '*cough cough* Too fast!';   // F3 (#485, Paweł 12-18 15:57): the break makes no Noise; the cough's sound still plays
  sfx.bad();
}

/** The can is empty: `share` of it went down. 85%+ is the full boost, 60%+ half of it, less is nothing. */
export function monsterDrank(share: number, trick?: { score: number; tier: number; line: string }) {
  const g = G();
  if (!g || g.stage !== 'drink') return;
  g.drunk = share;
  if (trick?.score) { g.trick = trick; toast(trick.line, '#b8e637'); }   // #399: the Trick pour's end card line
  const pct = Math.round(share * 100);
  const rooms = fuelDrank(share, !!g.clean, g.fizz ?? 0);   // F2: the rush and its bill (systems/fuel.ts)
  g.result = share >= T.MONSTER_DRINK_FULL ? 'full' : share >= T.MONSTER_DRINK_HALF ? 'half' : 'none';
  if (rooms) { N().blink = { state: 'open', lid: 0, nextIn: Math.max(N().blink.nextIn, 30) }; toast(`GOBLIN FUEL! ${pct}% down. A rush for ${rooms} rooms: the party attacks faster, skills come back sooner.`, '#6fcf7f'); sfx.level(); }
  else { toast(`Only ${pct}% went down. The rest is on your shirt and the desk. No rush.`, '#ff8a80'); sfx.bad(); }
  g.stage = 'toss'; g.feedback = '';
}

/** The 4th can tonight (F2, spec §2b): before the pour his head drops on the desk. The night ends there as Sleep does (the run banked,
 *  unbanked loot kept), with sleep debt as for staying up to dawn. */
function faint() {
  const n = N();
  toast('Your head hits the keyboard. Out cold.', '#ff8a80'); sfx.bad();
  (n as { fainted?: boolean }).fainted = true;
  endNight('sleep', true);
}

/** A thrown can hit something hard. F3 (#485, Paweł 12-18 15:57): no Noise; the clank's sound still plays (the toss's own). */
export function monsterClank(_power: number) { /* nothing reaches her */ }

/** The Trick pour reached tier k (0 SIP to 3 GOBLIN MODE): its bonus, real life only (#399; never RPG loot or gold). F4 (#486, spec §5):
 *  SIP Extra fizz: this can's rush lasts TRICK_SIP_ROOMS more rooms. GULP Sharp ears: her footsteps come TRICK_EARS_EARLY s earlier and
 *  TRICK_EARS_VOL louder for TRICK_EARS_SEC real s. CHUG Clean burn: this can's bill (Tiredness and the crash) is skipped; the can still
 *  counts toward tonight's multiplier and the faint. GOBLIN MODE Lucky can: a can drops into the drawer, if it has room. */
export function trickTier(k: number) {
  const n = N(), g = G();
  if (k === 0 && g) g.fizz = T.TRICK_SIP_ROOMS;   // F4 (#486): SIP, Extra fizz: this can's rush lasts more rooms (Hush went: the break makes no Noise since F3)
  else if (k === 1) n.sharpEars = T.TRICK_EARS_SEC;
  else if (k === 2 && g) g.clean = true;            // F4: CHUG, Clean burn: this can's bill is skipped; the can still counts (Wired went)
  else if (k === 3 && S.g.monsters < T.MONSTER_DRAWER) S.g.monsters++;
}

/** The throw is over. `bin` and `floor` are where every can now lies (the floor ones stay for good). */
export function monsterTossed(bin: CanPose[], floor: PileCan[], inBin: boolean, style: 'swish' | 'bank' | 'rim') {
  const n = N();
  const g = G();
  if (!g || g.stage !== 'toss') return;
  n.bin = bin; n.cans = bin.length;
  S.g.floorCans = trimPile(floor);
  n.game = null; n.action = 'none';
  if (inBin) {
    toast(style === 'swish' ? 'Swish! Nothing but bin.' : style === 'bank' ? 'Off the wall and in. Clean.' : 'Rattled in off the rim.', '#6fcf7f');
    if (style !== 'rim') n.flow = Math.min(T.FLOW_MAX, n.flow + T.MONSTER_SWISH_FLOW);
  } else {
    const k = S.g.floorCans.length;
    toast(`Missed. It stays there.${k > 1 ? ` ${k} cans on the floor now.` : ''}`, '#a999bd');
  }
}

/** Closing early: before it is open nothing is lost; while drinking the can is wasted; after drinking it stays on the floor. */
export function cancelMonster() {
  const n = N();
  const g = G();
  if (!g) return;
  n.game = null; n.action = 'none';
  if (g.opened && g.stage === 'drink') toast('You put it down half full. Wasted.', '#a999bd');
  if (g.stage === 'toss') {
    const c = placeDropped(trimPile(S.g.floorCans, T.MONSTER_FLOOR_CANS_MAX - 1), nextPileId(S.g.floorCans));   // #401: set down by the chair, with the pile
    if (c) S.g.floorCans = trimPile([...trimPile(S.g.floorCans, T.MONSTER_FLOOR_CANS_MAX - 1), c]);
    toast('You drop the empty by your chair. It stays there.', '#a999bd');
  }
}
