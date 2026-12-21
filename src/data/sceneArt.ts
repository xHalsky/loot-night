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
/** The first catch's picture (0.207.0). */
export const CAUGHT_ART = 'caught';
/** A picture per rung (batch 3, 0.255.0, #359): the 1st catch of a night `caught`, the 2nd `caught_2` (glaring), the 3rd and later
 *  `caught_3` (pointing mid-shout); same framing, caught's own 14 colours. */
export const CAUGHT_RUNGS = ['caught', 'caught_2', 'caught_3'] as const;
/** The still a rung shows: its own, else the first catch's (an own/ caught.png alone covers every rung, as before), else none (the
 *  baked faces). */
export const caughtArtFor = (rung: number, has: (id: string) => boolean): string | null => {
  const own = CAUGHT_RUNGS[Math.max(0, Math.min(2, rung - 1))];
  return has(own) ? own : has(CAUGHT_ART) ? CAUGHT_ART : null;
};
/** Her two starting selfies (0.221.0; fan-service step 5): the photo key's first word -> the still it shows and where its bubble crop
 *  (74 x 54, the photo at its own pixel size) starts in the 180 x 240 picture. Every jersey variant ('jersey:fury', ...) shows the
 *  hoodie picture: an AI picture cannot wear her gifts. Without a picture the code-drawn selfie shows, with its own crops. */
export const SELFIE_ART: Record<string, { id: string; crop: [number, number]; preview?: string }> = {
  jersey: { id: 'selfie_hoodie', crop: [53, 38] },
  duvet: { id: 'selfie_bed', crop: [53, 68] },
  // her weekday selfies (0.368.0, claude/loot-night-weekday-selfies.md §5): AI placeholders, the code-drawn duvet selfie without them
  couch_intro: { id: 'selfie_couch_intro', crop: [90, 60] },   // her shin and foot up, the TV behind (Paweł, 0.373.0: more legs)
  couch_episode: { id: 'selfie_couch_episode', crop: [62, 44] },   // the same
  couch_climax: { id: 'selfie_couch_climax', crop: [54, 24] },   // the funeral on her TV (Paweł, 0.373.0)
  couch_credits: { id: 'selfie_couch_credits', crop: [53, 34] },   // the credits and her toes (0.370.0)
  headstand: { id: 'selfie_headstand', crop: [40, 150] },          // her face
  pasta_closeup: { id: 'selfie_pasta_closeup', crop: [53, 50] },   // her eyes over the pot
  bed_reading: { id: 'selfie_bed_reading', crop: [50, 138] },      // the book and her hand
  mirror_selfie: { id: 'selfie_mirror', crop: [36, 26] },          // her face and the phone
  // the fakeout B (#527): its bubble is its own picture (74 x 54, painted whole), not a crop; Paweł 2026-12-21 11:38
  fake_couch: { id: 'selfie_fake_couch', crop: [53, 34], preview: 'selfie_fake_couch_preview' },
};
/** The towel picture (0.221.0; step 8): 492 x 360, the right screen while you bring her a towel, under the away card. */
export const TOWEL_ART = 'towel';
/** Her in the bath reaching for the glass, on the right screen while you bring her wine (0.259.0, #366; as the towel still). */
export const WINE_ART = 'wine';
/** The star reward polaroids (0.224.0): the star -> the still it shows, 100 x 66, drawn 1:1 in its own colours (24 per picture, taken
 *  from the picture itself; picture colours stay inside the picture). Sweet keeps its code-drawn Breakfast photo without one; Deep and
 *  Unseen draw no polaroid without one. */
export const STAR_ART: Record<'sweet' | 'unseen' | 'deep', string> = { sweet: 'star_breakfast', unseen: 'star_trust', deep: 'star_chest' };
/** The cuddle break's picture (0.225.0): the two of them on the couch, her head on him; one still per face, 492 x 360, the right screen
 *  at 1x in its own colours. Without all four (a release build) the window shows over the dimmed battle. */
export type CuddleFace = 'smile' | 'eyes_closed' | 'annoyed' | 'sleepy';
export const CUDDLE_ART: Record<CuddleFace, string> = { smile: 'cuddle_smile', eyes_closed: 'cuddle_eyes_closed', annoyed: 'cuddle_annoyed', sleepy: 'cuddle_sleepy' };
/** Her evening's faces (batch 3, 0.254.0, #358): the still each expression slot shows. Each is the opener's picture with only her head
 *  redrawn (a box round it, 164..261 x 1..123), in the opener's 15 colours, so the 0.3 s dissolve changes only her face. smile and smirk
 *  keep the opener's own two. Without its picture (a release build) a slot falls back to the opener's (render/eveningView.ts). */
export const EVENING_ART: Record<string, string> = {
  neutral: 'evening_neutral', laughing: 'evening_laugh', sleepy: 'evening_sleepy', teasing: 'evening_teasing', tired: 'evening_tired', upset: 'evening_upset',
};
