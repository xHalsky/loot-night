// The foot massage on the screen (claude/loot-night-massage.md, #621): v for PK.massage. The rules are systems/massage.ts.
import { T } from '../config/tuning';
import { RUB, RUB_GOLD, RUB_WINE, RUB_BOYS, rubPics, type RubScene } from '../data/massage';
import { rubNow, rubDef, rubOnOpt, setRubFoot } from '../systems/massage';
import { stillImage } from './stillArt';

for (const s of Object.keys(RUB) as RubScene[]) rubPics(s).forEach(id => stillImage(id));
/** Every picture of it is in the build (a release without them skips the scene). */
export const rubReady = (s: RubScene) => !!RUB[s] && rubPics(s).every(id => !!stillImage(id));
/** Where a foot is: the blue of the give picture's first pose (tools/art/massage_pass.py). */
const FEET: Partial<Record<RubScene, Uint8Array>> = {};
function feetOf(s: RubScene): Uint8Array | null {
  if (FEET[s]) return FEET[s]!; const im = stillImage(`rub_${s}_give`); if (!im) return null;
  const c = document.createElement('canvas'); c.width = 668; c.height = 330; const g = c.getContext('2d')!; g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, 668, 330).data;
  return (FEET[s] = Uint8Array.from({ length: 668 * 330 }, (_, i) => D[i * 4 + 2]));
}
setRubFoot((s, x, y) => (feetOf(s)?.[(y | 0) * 668 + (x | 0)] ?? 0) > 120);

export function rubView() {
  const r = rubNow(); if (!r) return null; const d = rubDef(r), pics = rubPics(r.scene), pre = `rub_${r.scene}_`;
  return { r, def: d, art: (k: string) => stillImage(pre + k), warm: r.mode === 'ask' ? pics.map(p => p.slice(pre.length)) : null, close: r.from === 'play' || r.from === 'peak', gold: RUB_GOLD, boys: RUB_BOYS, ring: T.RUB_RING_PX, push: T.RUB_PUSH,
    say: r.mode === 'wine' || r.mode === 'given' ? RUB_WINE.at : d.askAt, opt: r.mode === 'wine' && r.t > 2 * T.RUB_ASK_GUARD_SEC ? { words: RUB_WINE.answer, ...RUB_WINE.opt, on: rubOnOpt(r) } : null, typed: Math.floor(r.ls * T.PROLOGUE_CPS), fade: r.out >= 0 ? r.out / T.RUB_OUT_SEC : Math.max(0, 1 - r.T / T.TEASE_STEP_SEC) };
}
