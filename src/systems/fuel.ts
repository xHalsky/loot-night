// Goblin Fuel as a rush with a bill (the fuel rush F2, #484; claude/loot-night-fuel-rush.md §2). A can that goes down well starts a rush:
// the party attacks RUSH_ATTACK_MULT faster and skills come back sooner (RUSH_CD_MULT) for a number of rooms (the floor's pips), and sets
// Tiredness to 0. When the rush's last room is left, the bill lands: Tiredness +CRASH_TIRED and CRASH_ROOMS rooms of crash (attack
// x CRASH_MULT), both x the can's multiplier (FUEL_BILL_MULT by cans drunk tonight). Rooms tick in the dungeon only, when a room is left
// (its fight won, its stop passed); a boss fight is one room. Chaining: a can in a rush restarts it at full length and adds its bill; a
// can in a crash ends it, starts a rush, and the unpaid crash joins the bill. The 4th can tonight: he faints before the pour.
import { T } from '../config/tuning';
import { N } from '../core/state';
import { toastAs } from '../core/fx';
import { sfx } from '../ui/audio';
const toast = toastAs('YOU');

/** The night's Goblin Fuel (on the night state, so a reload keeps it). */
export interface FuelState { rush: number; crash: number; cans: number; billTired: number; billCrash: number }
export const fuel = (): FuelState => {
  const n = N() as unknown as { fuel?: FuelState };
  return (n.fuel ??= { rush: 0, crash: 0, cans: 0, billTired: 0, billCrash: 0 });
};
/** The dev panel's slider (1.25 to 2): the rush's attack speed, live; T.RUSH_ATTACK_MULT until it's moved. */
let attackMult = T.RUSH_ATTACK_MULT;
export const rushAttackMult = () => attackMult;
export function setRushAttackMult(v: number) { attackMult = Math.max(T.RUSH_ATTACK_RANGE[0], Math.min(T.RUSH_ATTACK_RANGE[1], v)); }

/** The dev panel's toggle: whether the rush and the crash work in a boss fight (T.RUSH_ON_BOSSES until it's flipped). Off: a boss fight
 *  takes nothing from the drink and spends no room of it; the rush or crash goes on after. */
let onBosses = T.RUSH_ON_BOSSES;
export const rushOnBosses = () => onBosses;
export function setRushOnBosses(v: boolean) { onBosses = v; }
/** A boss is in this fight (the drink pauses in it while RUSH_ON_BOSSES is off). */
const bossFight = () => { const n = N(); return n.location === 'dungeon' && n.phase === 'battle' && !n.curioFight && (n.enemies ?? []).some(e => e.boss); };
export const fuelPaused = () => !onBosses && bossFight();

export const inRush = () => fuel().rush > 0;
export const inCrash = () => fuel().crash > 0;
/** The bill's multiplier for the can after `cans` cans tonight (the 1st x1, the 2nd x2, the 3rd x4). */
export const billMult = (cans: number) => T.FUEL_BILL_MULT[Math.min(cans, T.FUEL_BILL_MULT.length - 1)];
/** The party's attack speed from the drink: the rush, the crash, or nothing. */
export const fuelAttackMult = () => (fuelPaused() ? 1 : inRush() ? attackMult : inCrash() ? T.CRASH_MULT : 1);
/** Skill cooldowns run this much faster in a rush (x0.6 cooldowns: 1 / 0.6). */
export const fuelCdRate = () => (inRush() && !fuelPaused() ? 1 / T.RUSH_CD_MULT : 1);
/** The 4th can: no pour, he faints (FUEL_FAINT_AT). */
export const fuelFaintNext = () => fuel().cans >= T.FUEL_FAINT_AT - 1;

/** A can went down (`share` of it): it counts tonight whatever the share; 60%+ starts the rush (85%+ the full one); `clean`: the Trick
 *  pour's Clean burn (F4) skips this can's bill; `fizz`: Extra fizz adds rooms. Returns the rush's rooms (0: no rush). */
export function fuelDrank(share: number, clean = false, fizz = 0): number {
  const n = N(), f = fuel(), mult = billMult(f.cans);
  f.cans++;
  if (share < T.MONSTER_DRINK_HALF) return 0;
  if (f.crash > 0) { f.billCrash += f.crash; f.crash = 0; }   // a can in a crash: the crash ends, its unpaid rooms join the bill
  f.rush = (share >= T.MONSTER_DRINK_FULL ? T.RUSH_ROOMS : T.RUSH_ROOMS_HALF) + fizz;   // restarts at full length, never stacks
  if (!clean) { f.billTired += T.CRASH_TIRED * mult; f.billCrash += T.CRASH_ROOMS * mult; }
  n.tired = 0;
  if (f.cans === T.FUEL_FAINT_AT - 1) toast('(My heart is doing a drum solo. No more.)', '#ff8a80');
  return f.rush;
}

/** A room was left (its fight won, its stop passed): the rush spends it, then the crash. In the dungeon only (rooms exist only there). */
export function fuelRoomLeft(boss = false) {
  const n = N(), f = fuel();
  if (boss && !onBosses) return;   // the boss's room: the drink paused in it, it spends nothing
  if (f.rush > 0) {
    f.rush--;
    if (f.rush === 0 && (f.billTired > 0 || f.billCrash > 0)) {   // the bill lands
      n.tired = Math.min(100, n.tired + f.billTired); f.crash = f.billCrash;
      toast(`Sugar crash. The party attacks slower for ${f.crash} room${f.crash === 1 ? '' : 's'}. Tiredness +${f.billTired}.`, '#ff9a4d');
      f.billTired = 0; f.billCrash = 0; sfx.bad();
    }
    return;
  }
  if (f.crash > 0) f.crash--;
}

/** Ash Choir (a set): the party's debuffs go, the crash with them. */
export function fuelCleanse(): boolean { const f = fuel(), had = f.crash > 0; f.crash = 0; return had; }
