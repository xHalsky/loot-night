// The opener as the scene frame's view model (#271, 0.200.0): which of the two pictures, the line and how much of it is typed,
// the menu, and the cards. The frame itself is render/page/sceneframe.js; the cards' data is render/sceneFrameView.ts.
import { PRO_TIME, PRO_ASK, PRO_CHOICES, ProPic } from '../data/prologue';
import { proLine, proTyped, proLineDone, proChoosing, proFade, proT, proPic, proPicFrom, proDissolve, proSel } from '../systems/prologue';
import { zipOn, zipStage, zipY, zipGlow, zipDissolve, zipFade, zipT, zipCutting } from '../systems/zip';
import { ZIP_ART, ZIP_ROW0, ZIP_TRACK, ZIP_LEFT, ZIP_RIGHT, ZIP_PULL, ZIP_END, ZIP_PLATE } from '../data/teases';
import { stillImage } from './stillArt';
import { whenCard, herCard } from './sceneFrameView';

const ID = { default: 'intro_scene_default', liar: 'intro_scene_liar' } as const;
// the pictures start loading at boot, so the first frame of the opener has them
stillImage(ID.default); stillImage(ID.liar);
const ZIP_IDS = Object.values(ZIP_ART); ZIP_IDS.forEach(id => stillImage(id));
/** Monday's first scene has its pictures (a release build doesn't: the opener starts on the couch). */
export const zipReady = () => ZIP_IDS.every(id => !!stillImage(id));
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

/** v for PK.tease while Monday's zip or the tee is up. Her words sit at the top right, over the curtain: they never cover her. */
export function zipView() {
  if (!zipOn()) return null;
  const st = zipStage(), L = proLine(), closed = stillImage(ZIP_ART.closed), open = stillImage(ZIP_ART.open), k = zipDissolve();
  const zip = { open, pull: stillImage(ZIP_ART.pull), teeth: stillImage(ZIP_ART.teeth), y: zipY(), row0: ZIP_ROW0, track: ZIP_TRACK, left: ZIP_LEFT, right: ZIP_RIGHT, at: ZIP_PULL, end: ZIP_END, glow: zipGlow() };
  return {
    img: st === 'pull' ? closed : st === 'far' || zipCutting() ? open : stillImage(ZIP_ART.tee), imgFrom: k < 1 ? closed : null, k, zip: st === 'pull' ? zip : null, zipFrom: st === 'far' && k < 1 ? zip : null,
    say: { who: L.who, line: L.line, n: proTyped(), done: proLineDone(), t: zipT(), more: st !== 'pull' && !zipCutting() }, box: { x: 422, y: 34 }, plate: ZIP_PLATE, fade: zipFade(),
  };
}
