// The week-one cliffhanger's view model (#312; systems/cliff.ts has the rules): what the renderer's cliff screen (page/cliff.js) draws.
import { T } from '../config/tuning';
import { cliffView as rules, CLIFF_STILL } from '../systems/cliff';
import { readView } from '../systems/readwait';
import { stillImage } from './stillArt';

stillImage(CLIFF_STILL);   // starts loading at once
export function cliffScreenView() {
  const v = rules();
  return {
    stage: v.stage, t: v.t, skip: v.skip, card: v.card, img: stillImage(CLIFF_STILL), chat: v.chat, lines: v.lines,
    B: { ...T.STILL }, rd: readView(v.rd, v.t, T.STILL.card + T.STILL.cardSec, v.skip != null), cardH: T.STILL_CARD_H,
    time: T.CLIFF.time, date: T.CLIFF.date,
  };
}
