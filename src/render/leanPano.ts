// The lean view's apartment as one painting (0.263.0, #371; docs/design/her-sprites.md): `lean_apartment.png`, the view from the door
// gap's point, which every ray of the lean passes within about 0.4 u of. Its camera: the eye (140.3, 88.4), z 21, looking straight down
// the hallway; a flat projection, f 1005.3 px, centre x 1288, horizon y 552. Two copies are kept as plain RGBA: the full picture for the
// 2.4x close-up, and one scaled to the lean's lens (f 650, smoothed) for the main view. Prepared once, off the lean's frames; until then
// (or without the file, as in a release) the lean keeps the code's colours.
import { stillImage } from './stillArt';

export const LEAN_PANO_ID = 'lean_apartment';
export const LEAN_PANO_CAM = { eye: [140.3, 88.4] as const, z: 21, f: 1005.3, cx: 1288, hy: 552 };
const LEAN_F = 650;   // the lean's own lens (page/lean.js LEAN.f)
export type PanoCopy = { d: Uint8ClampedArray; w: number; h: number; f: number; cx: number; hy: number };
export type LeanPano = { lo: PanoCopy; hi: PanoCopy; eye: readonly [number, number]; z: number };
let pano: LeanPano | null = null;

function copy(img: HTMLImageElement, k: number): PanoCopy {
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k), c = document.createElement('canvas');
  c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true })!;
  x.imageSmoothingEnabled = k !== 1; x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h);
  const C = LEAN_PANO_CAM;
  return { d: x.getImageData(0, 0, w, h).data, w, h, f: C.f * k, cx: C.cx * k, hy: C.hy * k };
}
/** The painting's two copies once its file has loaded, else null (the first call after loading prepares them). */
export function leanPano(): LeanPano | null {
  if (pano) return pano;
  const img = stillImage(LEAN_PANO_ID); if (!img) return null;
  pano = { hi: copy(img, 1), lo: copy(img, LEAN_F / LEAN_PANO_CAM.f), eye: LEAN_PANO_CAM.eye, z: LEAN_PANO_CAM.z };
  return pano;
}
