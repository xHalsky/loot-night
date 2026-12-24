// The opener as the scene frame's view model (#271, 0.200.0): which of the two pictures, the line and how much of it is typed,
// the menu, and the cards. The frame itself is render/page/sceneframe.js; the cards' data is render/sceneFrameView.ts.
import { PRO_TIME, PRO_ASK, PRO_CHOICES, ProPic } from '../data/prologue';
import { proLine, proTyped, proLineDone, proChoosing, proFade, proT, proPic, proPicFrom, proDissolve, proSel } from '../systems/prologue';
import { zipOn, zipStage, zipY, zipGlow, zipDissolve, zipFade, zipT, zipCutting, zipSlip, zipWaits } from '../systems/zip';
import { introOn, introBeat, introSays, introFade, introT, introLine, introTyped, introLineDone } from '../systems/intro';
import { DEN_PAL, DEN_DUST, DEN_SPARKS } from '../data/den.gen';
import { denOn, denT, denFade } from '../systems/den';
import { DEN_ART, INTRO_ART, INTRO_CAPTION, INTRO_PLATE, ZIP_ART, ZIP_ROW0, ZIP_TRACK, ZIP_LEFT, ZIP_RIGHT, ZIP_LOW_RIGHT, ZIP_LOW_LEFT, ZIP_PULL, ZIP_WAIST, ZIP_LOW, ZIP_PLATE } from '../data/teases';
import { stillImage } from './stillArt';
import { COUCH_ART, COUCH_FACE } from '../data/sceneArt';
import { whenCard, herCard } from './sceneFrameView';

const ID = { default: COUCH_ART.smile, liar: COUCH_ART.smirk } as const;
// the pictures start loading at boot, so the first frame of the opener has them
stillImage(ID.default); stillImage(ID.liar); stillImage(COUCH_FACE);
const INTRO_IDS = Object.values(INTRO_ART); INTRO_IDS.forEach(id => stillImage(id));
/** The hallway's pictures are in (a release build has none: it starts on the couch, as the zip's are missing too). */
export const introReady = () => zipReady() && INTRO_IDS.every(id => !!stillImage(id));
const ZIP_IDS = Object.values(ZIP_ART); ZIP_IDS.forEach(id => stillImage(id));
/** Monday's first scene has its pictures (a release build doesn't: the opener starts on the couch). */
export const zipReady = () => ZIP_IDS.every(id => !!stillImage(id));

/** v for PK.sceneFrame; sel: the answer the heart is on (the pointer moves it, the arrow keys move it). */
export function prologueView() {
  const L = proLine(), from = proPicFrom(), choosing = proChoosing();
  return {
    img: stillImage(ID[proPic() as ProPic]), imgFrom: from ? stillImage(ID[from as ProPic]) : null, k: proDissolve(), plate: 'Living room',
    when: whenCard({ time: PRO_TIME }),
    her: herCard({ portrait: { img: stillImage(COUCH_FACE), sx: 0, sy: 0 } }),
    say: { who: L.who, line: L.line, n: proTyped(), done: proLineDone(), t: proT(), sub: choosing ? PRO_ASK : '' },
    menu: choosing ? { title: 'YOU', rows: PRO_CHOICES, sel: proSel() } : null,
    fade: proFade(),
  };
}

stillImage(DEN_ART.room); stillImage(DEN_ART.mask);
/** His room's picture is in (a release build has none: the couch goes straight to the desk). */
export const denReady = () => !!stillImage(DEN_ART.room) && !!stillImage(DEN_ART.mask);
/** v for PK.den; `t`: another moment (the tests, the stills). */
export const denView = (t = denT()) => ({ t, img: stillImage(DEN_ART.room), mask: stillImage(DEN_ART.mask), pal: DEN_PAL, dust: DEN_DUST, sparks: DEN_SPARKS, fade: denOn() ? denFade() : 0 });
/** v for PK.tease while she comes home (#615): the black with its caption, then the hallway in the zip's frame, her words where the zip has them. */
export function introView() {
  if (!introOn()) return null;
  const b = introBeat(), L = introLine(), home = b === 'home';
  const say = introSays() ? { who: L.who, line: L.line, n: introTyped(), done: introLineDone(), t: introT(), more: !home } : null;
  return { img: home ? null : stillImage(INTRO_ART[b]), imgFrom: null, k: 1, zip: null, say, box: { x: 422, y: 34 }, plate: INTRO_PLATE, fade: introFade(), black: home ? INTRO_CAPTION : null };
}
/** v for PK.tease while Monday's zip or the tee is up. Her words sit at the top right, over the curtain: they never cover her. */
export function zipView() {
  if (!zipOn()) return null;
  const st = zipStage(), L = proLine(), pic = (id: string) => stillImage(id), closed = pic(ZIP_ART.closed), low = pic(ZIP_ART.low), k = zipDissolve(), sl = zipSlip(), pull = st === 'pull';
  const zip = (slip: boolean) => ({ slip, closed, waist: pic(ZIP_ART.waist), low, pull: pic(ZIP_ART.pull), y: zipY(), row0: ZIP_ROW0, track: ZIP_TRACK, left: ZIP_LEFT, right: ZIP_RIGHT, lowRight: ZIP_LOW_RIGHT, lowLeft: ZIP_LOW_LEFT, at: ZIP_PULL, end: ZIP_WAIST, last: ZIP_LOW, glow: zipGlow() });
  const slips = pull && sl >= 0 && sl < 1, from = slips || (!pull && k < 1), done = sl >= 0 ? low : pic(ZIP_ART.waist);
  return {   // the slip and the last stretch into the whole picture: the state before it dissolves away
    img: pull ? (sl >= 0 ? low : closed) : st === 'far' || zipCutting() ? done : pic(ZIP_ART.tee), imgFrom: from ? (slips || sl < 0 ? closed : low) : null, k: slips ? sl : k, zip: pull ? zip(sl >= 0) : null, zipFrom: from ? zip(!slips && sl >= 0) : null,
    say: { who: L.who, line: L.line, n: proTyped(), done: proLineDone(), t: zipT(), more: zipWaits() || (st !== 'pull' && !zipCutting()) }, box: { x: 422, y: 34 }, plate: ZIP_PLATE, fade: zipFade(),
  };
}
