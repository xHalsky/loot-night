// Her evening as the scene frame's view model (J3, 0.233.0; evenings.md §2, The frame): the opener's frame, her face per line,
// the menu's three answers with their trade, her card with the night's numbers (ticking to the answer's effect).
// Pictures: 8 expression slots. Six have their own picture (batch 3, 0.254.0: EVENING_ART, data/sceneArt.ts; own/ wins); smile and
// smirk are the opener's two. A slot without its picture (a release build) falls back to the opener's: the smirk for teasing, the
// default for the rest.
import { proLine, proTyped, proLineDone, proChoosing, proFade, proT, proPic, proPicFrom, proDissolve, proSel, proPick, proScript } from '../systems/prologue';
import { eveCard } from '../systems/evening';
import { EVE_TIME, FACES, Face } from '../data/jessie';
import { PRO_ASK } from '../data/prologue';
import { stillImage, stillArt } from './stillArt';
import { EVENING_ART } from '../data/sceneArt';
import { whenCard, herCard } from './sceneFrameView';

const FALLBACK = { default: 'intro_scene_default', liar: 'intro_scene_liar' } as const;
/** The still for a face: its own slot when it has a picture, else the opener's placeholder. */
export function faceStill(face: string): string {
  const own = EVENING_ART[face];
  if (own && own in stillArt()) return own;
  return face === 'smirk' || face === 'teasing' ? FALLBACK.liar : FALLBACK.default;
}
FACES.forEach((f: Face) => stillImage(faceStill(f)));   // loading from boot, like the opener's
const FACE = { sx: 188, sy: 66 };   // her portrait on the card: the default picture's face (as the opener)

export function eveningView() {
  const L = proLine(), from = proPicFrom(), choosing = proChoosing(), card = eveCard(proPick());
  return {
    img: stillImage(faceStill(proPic())), imgFrom: from ? stillImage(faceStill(from)) : null, k: proDissolve(), plate: 'Living room',
    when: whenCard({ time: EVE_TIME }),
    her: herCard({ portrait: { img: stillImage(FALLBACK.default), ...FACE }, mood: card.mood, goodwill: card.goodwill, activity: 'her show', where: 'Her TV, living room' }),   // the start of the night, not last night's leftovers
    say: { who: L.who, line: L.line, n: proTyped(), done: proLineDone(), t: proT(), sub: choosing ? PRO_ASK : '' },
    menu: choosing ? { title: 'YOU', rows: proScript().choices, sel: proSel() } : null,
    fade: proFade(),
  };
}
