// The scenes of his hands on the screen: v for PK.hands (src/render/hands). The rules are shell.ts and one file a scene.
import { HANDS as H, T } from '../config/tuning';
import { handNow, type HandKind } from './shell';
import { PHOTO_CAPS, PHOTO_GOLD, photoAlbum, photoFrame, photoHand } from './photo';
import { TIGHTS_AT, TIGHTS_GOLD, tightsHand } from './tights';
import { handPic } from './art';
import { himPhoto } from './himPhoto';
export const HAND_PICS: Record<HandKind, readonly string[]> = { photo: ['photo_1', 'photo_2', 'photo_3', 'photo_grab'], tights: ['tights_off', 'tights_on', 'tights_mask', 'tights_f_on', 'tights_f_laugh', 'tights_f_free', 'tights_toes', 'tights_cloth', 'tights_ball'], lotion: [] };
for (const k of Object.values(HAND_PICS)) k.forEach(handPic);
/** Every picture of the scene is in the build and loaded. */
export const handPics = (k: HandKind) => HAND_PICS[k].length > 0 && HAND_PICS[k].every(id => !!handPic(id));
export function handView() {
  const h = handNow(); if (!h) return null; const p = photoHand(), g = tightsHand(), out = h.out >= 0;
  return {
    pointer: h.mode === 'end' ? 'default' : 'none',
    h, art: (k: string) => handPic(`${h.kind}_${k}`), typed: Math.floor(h.ls * T.PROLOGUE_CPS), fade: out ? h.out / H.OUT_SEC : 0, ring: T.RUB_RING_PX,
    gold: out ? '' : p ? (h.mode === 'shoot' && !p.d.shots.length ? PHOTO_GOLD : '') : g ? (h.mode === 'pull' && !g.d.grab && g.d.hit <= 0.1 && (!g.d.snaps || h.idle > 3) ? TIGHTS_GOLD : '') : '',
    photo: p && { frame: photoFrame(p.d), album: h.mode === 'album' || h.mode === 'end' ? photoAlbum(p.d) : [], polaSec: H.PHOTO_POLA_SEC, himCap: PHOTO_CAPS.him, him: himPhoto },
    tights: g && { at: TIGHTS_AT, hard: H.TIGHTS_HARD_PX },
  };
}
