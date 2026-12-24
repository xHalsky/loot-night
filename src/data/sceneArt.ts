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
/** Her caught pictures, one a case (systems/caughtShot.ts picks it), and the plug's; without its file a catch shows the baked portraits. */
export const CAUGHT_PICS = ['caught_letdown', 'caught_smirk', 'caught_worried', 'caught_tank', 'caught_towel', 'caught_glare', 'caught_click', 'unplugged_cord'] as const;
/** Her two starting selfies (0.221.0; fan-service step 5): the photo key's first word -> the still it shows and where its bubble crop
 *  (74 x 54, the photo at its own pixel size) starts in the 180 x 240 picture. Every jersey variant ('jersey:fury', ...) shows the
 *  hoodie picture: an AI picture cannot wear her gifts. Without a picture the code-drawn selfie shows, with its own crops. */
export const SELFIE_ART: Record<string, { id: string; crop: [number, number]; preview?: string }> = {
  jersey: { id: 'selfie_hoodie', crop: [53, 38] },
  duvet: { id: 'selfie_bed', crop: [37, 64] },
  goodnight: { id: 'goodnight_bed', crop: [50, 65] },   // Monday's goodnight photo (#601): her face, one shoulder and its strap, so the bubble never reads as undressed; without it the code-drawn duvet selfie
  pillow: { id: 'goodnight_pillow', crop: [34, 91] },   // her mouth, her shoulder and the camisole's lace; her goodnight on the other nights (Friday to Sunday): hugging his pillow
  // her weekday selfies (0.368.0, claude/loot-night-weekday-selfies.md §5): AI placeholders, the code-drawn duvet selfie without them
  // new pictures on 2026-12-24 (claude/loot-night-selfies-v2.md, #609): her own view down her legs to the TV, one a stage; her face on the others
  couch_intro: { id: 'selfie_couch_intro', crop: [66, 60] },   // her feet, the wine and her show's first people
  couch_episode: { id: 'selfie_couch_episode', crop: [72, 58] },   // the dinner on her TV
  couch_climax: { id: 'selfie_couch_climax', crop: [56, 66] },   // her glass and her knee
  couch_credits: { id: 'selfie_couch_credits', crop: [28, 86] },   // her legs
  headstand: { id: 'selfie_yoga', crop: [36, 48] },   // right after it (the key is the old photo's: it is in saved chats)
  pasta_closeup: { id: 'selfie_pasta_closeup', crop: [53, 50] },   // her eyes over the pot
  bed_reading: { id: 'selfie_bed_reading', crop: [56, 68] },   // her legs, her shorts and her stomach (Paweł's crop, as the two around it)
  mirror_selfie: { id: 'selfie_mirror', crop: [61, 68] },   // her mouth, the open collar, the bare shoulder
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
/** Her on the couch (0.431.0, #613): the still each expression slot shows, in Monday's opener (smile, and the smirk for line 4b) and every evening. Outside her head all of
 *  them are couch_default's own pixels, so the 0.3 s dissolve changes only her face. couch_eyes_closed has no line yet: its source is tools/art/couch_src/. Without its
 *  picture (a release build) a slot falls back (render/eveningView.ts). */
export const COUCH_ART: Record<string, string> = {
  smile: 'couch_default', neutral: 'couch_default', smirk: 'couch_smirk', laughing: 'couch_laugh', sleepy: 'couch_sleepy', teasing: 'couch_teasing', tired: 'couch_tired', upset: 'couch_upset',
};
/** Her card's face in the scene frame, 40 x 40, cut from couch_default. */
export const COUCH_FACE = 'couch_portrait';
