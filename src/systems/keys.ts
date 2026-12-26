import { N } from '../core/state';

// What holds his keys and his hands right now: one test for the key handler (main.ts) and for the steps that ask for a key (#651).

/** Every key is dead for the moment: the screen is switching, his hands are busy (a text, a towel or a glass on its way), or his eyes are shut. */
export function keysHeld(): 'switch' | 'pre' | 'lids' | null {
  const n = N();
  return n.switching ? 'switch' : n.pre ? 'pre' : n.blink.state !== 'open' ? 'lids' : null;
}
/** Nothing in his hands (a call on speaker keeps them free). */
export const handsFree = () => { const g = N().game; return !g || (g.kind === 'phone' && !!g.speaker); };
/** The game is on the monitor and answers. */
export const rpgUp = () => { const n = N(); return n.monitor === 'rpg' && !n.switching && n.monitorOff <= 0; };
