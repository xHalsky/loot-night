// The pictures of the scenes that wait for a night (#634 to #636; tools/art/hands_pass.py), as src/hands/view.ts asks for them (test/hands.ts holds the two equal): a list of its own, because a release build has neither the scenes nor
// their pictures nor their names (vite.config.ts loads this as an empty list there; the guard itself still reads it whole).
import type { PlaceholderArt } from './placeholders.ts';
export const HAND_IDS = [['photo_1', 'take my picture, the first pose (606 x 330)'], ['photo_2', 'the second pose'], ['photo_3', 'the third pose'], ['photo_grab', '"My turn!", twice as big, for the camera (1212 x 660)']] as const;
export const HAND_ART: PlaceholderArt[] = HAND_IDS.map(([id, w]) => ({ id, what: `AI PLACEHOLDER: ${w} (one set of 48 colours a scene)`, fallback: 'none: a release build leaves the whole scene out', placeholder: `src/assets/hands/placeholder/${id}.png`, own: `src/assets/hands/own/${id}.png` }));
