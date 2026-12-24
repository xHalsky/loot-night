// The desk teases on the screen (claude/loot-night-big-teases.md §6e, #602): v for PK.tease, in the couch scene's frame. The rules are systems/desktease.ts.
import { S } from '../core/state';
import { T } from '../config/tuning';
import { DESK_TEASES, TEASE_KNEE, TEASE_ART, BED_PIC, type DeskTease } from '../data/teases';
import { teaseNow, teaseText, teaseTyped } from '../systems/desktease';
import { stillImage } from './stillArt';
import { fmtClock } from '../core/fx';

const PICS = Object.values(DESK_TEASES).flatMap(d => d.pics); PICS.forEach(id => stillImage(id)); stillImage(BED_PIC);
/** Every framing of tonight's is in the build (a release without them skips the scene). */
export const teasePics = (id: DeskTease) => DESK_TEASES[id].pics.every(p => !!stillImage(p));
/** Is this point (640 x 360) on her knee? */
export const onKnee = (x: number, y: number, k = 1) => ((x - TEASE_ART.x - TEASE_KNEE.x) / (TEASE_KNEE.rx * k)) ** 2 + ((y - TEASE_ART.y - TEASE_KNEE.y) / (TEASE_KNEE.ry * k)) ** 2 <= 1;

export function deskTeaseView() {
  const t = teaseNow(); if (!t || !S.g.night) return null;
  const d = DESK_TEASES[t.id], k = Math.min(1, t.stepT / T.TEASE_STEP_SEC), line = teaseText(t), n = teaseTyped(t), done = n >= line.length;
  const kiss = t.id === 'kiss' && t.s === 'won' ? Math.min(1, t.lineT / T.TEASE_KISS_DARK_SEC) : 0;
  return {
    img: stillImage(d.pics[t.step]), imgFrom: k < 1 ? stillImage(d.pics[t.from]) : null, k, zip: null, zipFrom: null, dark: kiss, fade: Math.max(0, 1 - t.t / T.TEASE_STEP_SEC),
    say: { who: 'Jessie', line, n, done, t: t.lineT, more: t.s === 'won' }, box: d.box, plate: `Your desk ${fmtClock(S.g.night.clock)}`,
    spot: t.id === 'legs' && t.s !== 'won' ? { ...TEASE_KNEE, k: t.k / T.TEASE_HOLD_SEC, on: t.held, glow: t.s === 'do' && !t.held && (Math.floor(t.t * 2.4) & 1) === 0 ? 1 : 0 } : null,
  };
}

/** Come to bed's big picture (#603): her question and its answer are the desk's own dialogue window, over it; once she smiles, her words are on the picture. */
export const bedPicReady = () => !!stillImage(BED_PIC);
export function bedPicView() {
  const n = S.g.night, v = n?.visit; if (!n || !v) return null; const line = "Don't be long.", t = Math.max(0, 1.8 - v.t), typed = Math.floor(t * T.PROLOGUE_CPS), kissed = v.result === 'kissed';
  return { img: stillImage(BED_PIC), imgFrom: null, k: 1, zip: null, zipFrom: null, dark: 0, fade: Math.max(0, 1 - (v.pic ?? 0) / T.TEASE_STEP_SEC), say: kissed ? { who: 'Jessie', line, n: typed, done: typed >= line.length, t, more: false } : null,
    box: { x: 422, y: 34 }, plate: `Bedroom ${fmtClock(n.clock)}`, spot: null };
}
