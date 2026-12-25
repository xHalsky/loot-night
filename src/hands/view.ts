// The scenes of his hands on the screen: v for PK.hands (src/render/hands). The rules are shell.ts and one file a scene.
import { HANDS as H, T } from '../config/tuning';
import { handNow, type HandKind } from './shell';
import { PHOTO_CAPS, PHOTO_GOLD, photoAlbum, photoFrame, photoHand } from './photo';
import { TIGHTS_AT, TIGHTS_GOLD, tightsHand } from './tights';
import { LOTION_BOX, LOTION_BTN, LOTION_GOLD, lotionHand, lotionSkin, setLotionSkin } from './lotion';
import { handPic } from './art';
import { ptrSprite } from '../ui/pointer';
import { himPhoto } from './himPhoto';
export const HAND_PICS: Record<HandKind, readonly string[]> = { photo: ['photo_1', 'photo_2', 'photo_3', 'photo_grab'], tights: ['tights_off', 'tights_on', 'tights_mask', 'tights_f_on', 'tights_f_laugh', 'tights_f_free', 'tights_toes', 'tights_cloth', 'tights_ball'], lotion: ['lotion_dry', 'lotion_oil', 'lotion_skin', 'lotion_gloss', 'lotion_f_cold', 'lotion_f_melt', 'lotion_f_knows'] };
for (const k of Object.values(HAND_PICS)) k.forEach(handPic);
/** Every picture of the scene is in the build and loaded. */
export const handPics = (k: HandKind) => HAND_PICS[k].length > 0 && HAND_PICS[k].every(id => !!handPic(id));
let mask: Uint8Array | null = null;
/** Her back, from the picture's own mask. */
setLotionSkin((x, y) => {
  if (!mask) { const im = handPic('lotion_skin'); if (!im) return false; const c = Object.assign(document.createElement('canvas'), { width: 606, height: 330 }).getContext('2d', { willReadFrequently: true })!; c.drawImage(im, 0, 0); const D = c.getImageData(0, 0, 606, 330).data; mask = Uint8Array.from({ length: 606 * 330 }, (_, i) => D[i * 4] >> 7); }
  return x >= 0 && y >= 0 && x < 606 && y < 330 && mask[y * 606 + x] === 1;
});
export function handView() {
  const h = handNow(); if (!h) return null; const p = photoHand(), g = tightsHand(), l = lotionHand(), out = h.out >= 0;
  return {
    pointer: h.mode === 'end' ? 'default' : 'none',
    h, art: (k: string) => handPic(`${h.kind}_${k}`), typed: Math.floor(h.ls * T.PROLOGUE_CPS), fade: out ? h.out / H.OUT_SEC : 0, ring: T.RUB_RING_PX,
    gold: out ? '' : p ? (h.mode === 'shoot' && !p.d.shots.length ? PHOTO_GOLD : '') : g ? (h.mode === 'pull' && !g.d.grab && g.d.hit <= 0.1 && (!g.d.snaps || h.idle > 3) ? TIGHTS_GOLD : '') : l ? (h.mode === 'draw' && l.d.len < 10 ? LOTION_GOLD.draw : h.mode === 'rub' && (h.t < 4 || h.idle > 4) ? LOTION_GOLD.rub : '') : '',
    slip: l && h.mode === 'slip' && !out ? { img: ptrSprite('arrow').c, hot: ptrSprite('arrow').hot, x: l.d.sx, y: l.d.sy } : null,
    photo: p && { frame: photoFrame(p.d), album: h.mode === 'album' || h.mode === 'end' ? photoAlbum(p.d) : [], polaSec: H.PHOTO_POLA_SEC, himCap: PHOTO_CAPS.him, him: himPhoto },
    tights: g && { at: TIGHTS_AT, hard: H.TIGHTS_HARD_PX },
    lotion: l && { box: LOTION_BOX, btn: LOTION_BTN, skin: lotionSkin, tank: H.LOTION_TANK_PX },
  };
}
