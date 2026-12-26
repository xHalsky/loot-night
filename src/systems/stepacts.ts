import { S, N, type Hero } from '../core/state';
import { setStepActs } from './tutorial';
import { on } from './week';
import { spotOpens } from './turn';
import { tpLocked } from './townportal';
import { gateOpens } from './gate';
import { castRefusal, smashing, smashAnswers } from './battle';
import { canTakeDrop } from './loot';
import { equipRefusal } from './bag';
import { canWear } from './gear';
import { canChoosePath, canLeaveDungeon } from './dungeon';
import { picksHold, picksReady } from './picks';
import { phoneRefused } from './interrupts';
import { preBlocked } from './preemptive';
import { altTabRefused } from './excel';
import { q4Up, q4CanType } from './q4';
import { doorHolds } from './peek';
import { canLook } from './eyes';
import { gKey, plateOffered, chatOpen, cuddleAsked, bedOffered } from './visits';
import { lapOpen } from './lapsit';
import { askTakes } from './asks';
import { herTyping } from './herType';
import { canSwap } from './positions';
import { keysHeld, handsFree, rpgUp } from './keys';

// A do step pauses the game until he does the thing, so it may only be up while the thing works (#651; claude/loot-night-step-traps.md).
// Every do step has its check here, made of the action's own refusal test (never a copy of it). The engine (systems/tutorial.ts) asks it
// before a step opens and every frame while it is up. `pick`: what the step is about, chosen as it opens (the hero and his key).
// test/stepacts.ts fails when a do step has no check.

const hero = (id: string) => S.g.heroes.find(h => h.id === id);
/** A skill's key does it now: the key reaches the raid, and the skill itself is ready. */
const casts = (id: string, slot: number) => { const h = hero(id); return !!h && !keysHeld() && handsFree() && !picksHold() && castRefusal(h, slot) === null; };
const skillArg = (a: string): [string, number] => { const [id, s] = a.split(','); return [id, Number(s)]; };
/** Tuesday's `keys`: a hero who isn't Dutch and can use his first skill now. */
export const keysHero = (): Hero | undefined => S.g.heroes.find(h => h.id !== 'knight' && casts(h.id, 1));
/** The answers to the SMASH being wound up now, as 'hero,slot', best first: only what he can cast now. */
const answers = (): string[] => { const e = smashing(); return e ? smashAnswers(e).map(([i, s]) => `${S.g.heroes[i].id},${s}`).filter(a => casts(...skillArg(a))) : []; };
/** [Tab] switches the screen now. */
const tabs = () => !altTabRefused() && !keysHeld();
/** His own phone comes up into his hand at a click (or is up already), not a call that is waiting. */
const phoneIdle = () => N().preMenu === 'phone' || (!phoneRefused() && !N().interrupts.length);
/** The hero the `gear` step is about: the one picked in the panel if he can wear it, else the first who can. */
export function wearer(itemId: string): Hero | undefined {
  const e = S.g.bag.find(x => x.id === itemId);
  if (!e || e.kind !== 'item') return undefined;
  const sel = S.g.heroes[N().heroTab];
  return sel && canWear(sel, e.item) ? sel : S.g.heroes.find(h => canWear(h, e.item));
}
const spot = (a: string) => () => rpgUp() && spotOpens(a) && !tpLocked();
const drop = (a: string) => rpgUp() && canTakeDrop(a);

setStepActs({
  // ---- the raid
  portal: { can: () => rpgUp() && gateOpens() },
  skills: { can: () => casts('knight', 1) },
  keys: { can: a => casts(...skillArg(a)), pick: () => { const h = keysHero(); return h ? `${h.id},1` : ''; } },
  windup: { can: a => answers().includes(a), pick: () => answers()[0] ?? '', lasts: true },
  loot: { can: drop },
  hold: { can: drop, lasts: true },
  gear: { can: a => { const e = S.g.bag.find(x => x.id === a), h = wearer(a); return rpgUp() && !tpLocked() && !N().dropPopup && !!h && e?.kind === 'item' && equipRefusal(e.item, h) === null; } },
  path: { can: () => rpgUp() && (N().paths ?? []).some((_, k) => canChoosePath(k)) },
  home: { can: () => rpgUp() && canLeaveDungeon() && !N().tp },
  picks: { can: picksReady, lasts: true },
  zone: { can: a => { const h = hero(a); return rpgUp() && !!h && S.g.heroes.some(x => x !== h && canSwap(h, x)); } },
  // ---- the town
  merchant: { can: spot('merchant') }, forge: { can: spot('forge') }, appraiser: { can: spot('appraiser') }, auction: { can: spot('auction') },
  tree: { can: () => rpgUp() && on('tree') && !tpLocked() },
  // ---- hiding
  steps: { can: tabs }, chatTab: { can: tabs }, back: { can: tabs }, clear: { can: tabs },
  cover: { can: () => q4Up() && !keysHeld() && handsFree() && q4CanType() },
  headset: { can: () => on('headset') && !N().headset && !keysHeld() && handsFree() },
  chatHs: { can: () => on('headset') && N().headset && !keysHeld() && handsFree() },
  lean1: { can: doorHolds }, lean2: { can: () => !!N().lean }, lean3: { can: () => !!N().lean },
  // ---- her
  chat: { can: () => chatOpen() && !herTyping() },
  snack: { can: plateOffered },
  cans: { can: () => gKey() === 'hide' && !keysHeld() && !N().game },
  tease: { can: canLook },
  comebed: { can: bedOffered },
  lap: { can: lapOpen },
  cuddle: { can: () => cuddleAsked() && !herTyping() },
  towel: { can: () => askTakes() && !herTyping() },
  // ---- the phone, the dog, the can
  phone: { can: () => !phoneRefused() },
  shop: { can: () => on('shop') && phoneIdle() },
  text: { can: () => !preBlocked('text') && phoneIdle() },
  dog: { can: () => N().dog.stage === 'up' },
  fuel: { can: () => S.g.monsters > 0 && gKey() === 'drink' && !keysHeld() && !N().game },
});
