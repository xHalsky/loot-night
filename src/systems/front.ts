import { S, type Night } from '../core/state';

/** The RPG is not in front: Excel, mid alt-tab, the monitor off, away from the PC, her on your lap, the lean-in view.
 *  A peek at the door does not count (it changes none of these). Its own file so the boys' chat can ask without the away texts. */
export function awayNow(n: Night): boolean {
  if (S.g.screen !== 'night' || (n.location !== 'dungeon' && n.location !== 'town')) return false;
  return n.monitor === 'excel' || !!n.switching || n.monitorOff > 0 || n.action !== 'none' || !!n.unplugged || !!n.lean || !!n.lap || !!n.rub || !!n.towel || !!n.hand;
}
