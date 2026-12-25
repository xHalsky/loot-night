// The scenes of his hands on the screen (#634 to #636): what main.ts and the dev panel need of them. Nothing in a release build (vite.config.ts), as index.ts.
import { handDid, handDown, handEsc, handMove, handNow, handStart, handUp, type HandKind } from './shell';
import { handPics, handView } from './view';
import { handPlay } from './sounds';
import './index';
type Btn = (act: string, label: string, arg?: string, cls?: string) => string;
export interface HandsUi { now: typeof handNow; start(k: string): void; move: typeof handMove; down: typeof handDown; up: typeof handUp; esc: typeof handEsc; did: typeof handDid; view: typeof handView; ready: typeof handPics; play: typeof handPlay; panel(sec: (t: string, b: string) => string, btn: Btn): string }
export const handsUi: HandsUi | null = {
  now: handNow, start: k => { if (handPics(k as HandKind)) handStart(k as HandKind); }, move: handMove, down: handDown, up: handUp, esc: handEsc, did: handDid, view: handView, ready: handPics, play: handPlay,
  panel: (sec, btn) => sec('Waiting for a night (dev panel only)', btn('dbgHand', 'Take my picture', 'photo', 'gold') + btn('dbgHand', 'The tights', 'tights', 'gold') + btn('dbgHand', 'The lotion', 'lotion', 'gold')),
};
