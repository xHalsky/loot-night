// Her evening as the scene frame's view model (J3, 0.233.0; evenings.md §2, The frame): the opener's frame, her face per line,
// the menu's three answers with their trade, her card with the night's numbers (ticking to the answer's effect).
// Pictures: 8 expression slots, her on the couch (COUCH_ART, data/sceneArt.ts; own/ wins); neutral and smile share couch_default. A slot
// without its picture (a release build) falls back: the smirk for teasing, the default for the rest.
import { proLine, proTyped, proLineDone, proChoosing, proFade, proT, proPic, proPicFrom, proDissolve, proSel, proPick, proScript } from '../systems/prologue';
import { eveCard } from '../systems/evening';
import { EVE_TIME, FACES, Face } from '../data/jessie';
import { PRO_ASK } from '../data/prologue';
import { stillImage, stillArt } from './stillArt';
import { COUCH_ART, COUCH_FACE } from '../data/sceneArt';
import { whenCard, herCard } from './sceneFrameView';

/** The still for a face: its own slot when it has a picture, else the default or the smirk. */
export function faceStill(face: string): string {
  const own = COUCH_ART[face];
  if (own && own in stillArt()) return own;
  return face === 'smirk' || face === 'teasing' ? COUCH_ART.smirk : COUCH_ART.smile;
}
FACES.forEach((f: Face) => stillImage(faceStill(f)));   // loading from boot, like the opener's

export function eveningView() {
  const L = proLine(), from = proPicFrom(), choosing = proChoosing(), card = eveCard(proPick());
  return {
    img: stillImage(faceStill(proPic())), imgFrom: from ? stillImage(faceStill(from)) : null, k: proDissolve(), plate: 'Living room',
    when: whenCard({ time: EVE_TIME }),
    her: herCard({ portrait: { img: stillImage(COUCH_FACE), sx: 0, sy: 0 }, mood: card.mood, goodwill: card.goodwill, activity: 'her show', where: 'Her TV, living room' }),   // the start of the night, not last night's leftovers
    say: { who: L.who, line: L.line, n: proTyped(), done: proLineDone(), t: proT(), sub: choosing ? PRO_ASK : '' },
    menu: choosing ? { title: 'YOU', rows: proScript().choices, sel: proSel() } : null,
    fade: proFade(),
  };
}
