// The pictures the night's end shows (0.207.0): each morning's and the caught screen's, by the still id it loads
// (render/stillArt.ts: src/assets/scenes/own/<id>.png wins over placeholder/<id>.png). For the playtests the placeholders are AI
// direction tests (config/placeholders.ts, AI_PLACEHOLDERS); a release build carries none of them and shows the code-drawn art.
/** A morning's picture and the side its summary window takes (where her face isn't). The code-drawn fallback keeps it right. */
export interface MorningArt { id: string; summary: 'left' | 'right' }
export const MORNING_ART: Record<string, MorningArt> = {
  green: { id: 'morning_green', summary: 'right' },
  yellow: { id: 'morning_yellow', summary: 'right' },
  red: { id: 'morning_red', summary: 'left' },   // the intro's living room: the TV left, the lamp right, her face on the right
  unplugged: { id: 'morning_unplugged', summary: 'right' },
};
/** One caught picture for every rung (1st, 2nd, 3rd and later). */
export const CAUGHT_ART = 'caught';
/** Her two starting selfies (0.221.0; fan-service step 5): the photo key's first word -> the still it shows and where its bubble crop
 *  (74 x 54, the photo at its own pixel size) starts in the 180 x 240 picture. Every jersey variant ('jersey:fury', ...) shows the
 *  hoodie picture: an AI picture cannot wear her gifts. Without a picture the code-drawn selfie shows, with its own crops. */
export const SELFIE_ART: Record<string, { id: string; crop: [number, number] }> = {
  jersey: { id: 'selfie_hoodie', crop: [53, 38] },
  duvet: { id: 'selfie_bed', crop: [53, 68] },
};
/** The towel picture (0.221.0; step 8): 492 x 360, the right screen while you bring her a towel, under the away card. */
export const TOWEL_ART = 'towel';
