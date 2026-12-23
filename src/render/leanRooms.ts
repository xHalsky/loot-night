// The lean's rooms as plain pixels (data/leanFlat.ts): each picture read once, off the lean's frames, into packed RGB. All six or none:
// without them (a release) the page draws its own flat rooms (render/page/lean.js LEAN_CODE).
import { stillImage } from './stillArt';
import { LEAN_FLAT } from '../data/leanFlat';
export const LEAN_ROOM_ART = ['living', 'kitchen', 'bedroom', 'bathroom', 'shut', 'asleep'] as const;
export type LeanRoomPix = Record<string, { w: number; px: Int32Array }>;
let rooms: LeanRoomPix | null = null;
export function leanRooms(): LeanRoomPix | null {
  if (rooms) return rooms;
  const im = LEAN_ROOM_ART.map(id => stillImage(`lean_room_${id}`)); if (im.some(i => !i || i.naturalHeight !== LEAN_FLAT.h)) return null;
  const out: LeanRoomPix = {};
  LEAN_ROOM_ART.forEach((id, k) => {
    const i = im[k]!, w = i.naturalWidth, h = i.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d')!; x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, w, h).data, px = new Int32Array(w * h);
    for (let q = 0; q < px.length; q++) px[q] = (d[q * 4] << 16) | (d[q * 4 + 1] << 8) | d[q * 4 + 2];
    out[id] = { w, px };
  });
  return (rooms = out);
}
