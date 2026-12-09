// The opener as the scene frame's view model (#271, 0.200.0): which of the two pictures, the line and how much of it is typed,
// the menu, and the cards. The frame itself is render/page/sceneframe.js; the cards' data is render/sceneFrameView.ts.
import { PRO_TIME, PRO_ASK, PRO_CHOICES, ProPic } from '../data/prologue';
import { proLine, proTyped, proLineDone, proChoosing, proFade, proT, proPic, proPicFrom, proDissolve, proSel } from '../systems/prologue';
import { stillImage } from './stillArt';
import { whenCard, herCard } from './sceneFrameView';

const ID = { default: 'intro_scene_default', liar: 'intro_scene_liar' } as const;
// the pictures start loading at boot, so the first frame of the opener has them
stillImage(ID.default); stillImage(ID.liar);
/** Her portrait on the card: the default picture's face, cut 1:1 (40 x 40 at 188, 66). */
const FACE = { sx: 188, sy: 66 };

/** v for PK.sceneFrame; sel: the answer the heart is on (the pointer moves it, the arrow keys move it). */
export function prologueView() {
  const L = proLine(), from = proPicFrom(), choosing = proChoosing();
  return {
    img: stillImage(ID[proPic() as ProPic]), imgFrom: from ? stillImage(ID[from as ProPic]) : null, k: proDissolve(), plate: 'Living room',
    when: whenCard({ time: PRO_TIME }),
    her: herCard({ portrait: { img: stillImage(ID.default), ...FACE } }),
    say: { who: L.who, line: L.line, n: proTyped(), done: proLineDone(), t: proT(), sub: choosing ? PRO_ASK : '' },
    menu: choosing ? { title: 'YOU', rows: PRO_CHOICES, sel: proSel() } : null,
    fade: proFade(),
  };
}
