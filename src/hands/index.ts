// The way into the scenes of his hands (#634 to #636) for the rules (core/loop.ts). A release build loads this file and ui.ts as nothing (vite.config.ts), so none of it is in there: everyone asks with `hands?.`.
import { handNow, handUpdate } from './shell';
import './photo';
import './tights';
import './lotion';
export interface HandsRules { now: typeof handNow; update: typeof handUpdate }
export const hands: HandsRules | null = { now: handNow, update: handUpdate };
