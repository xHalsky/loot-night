// What the scenes of his hands sound like (#634 to #636): their own cues (src/assets/hands/sfx, tools/sfx/hands.py: stand-ins, tune by ear) and her voice, the cloth and the pats of the massage, the towel and the clasp.
import { addCues, play } from '../ui/audio';
addCues(import.meta.glob('../assets/hands/sfx/*.mp3', { eager: true, query: '?inline', import: 'default' }) as Record<string, string>);
/** What the rules call it: the cue, how loud, how fast. */
const CUES: Record<string, [string, number?, number?]> = {
  hm: ['her_ask', 1, 0.98], mm: ['her_ask', 1, 0.9], what: ['towel_what'], laugh: ['towel_laugh'], cloth: ['towel_cloth'], whoosh: ['clasp_whoosh'], pat: ['clasp_pat'],
  shutter: ['hand_shutter', 0.7], stretch: ['hand_stretch', 0.5], snap: ['hand_snap', 1.2], thud: ['hand_thud', 1.5],
  gasp: ['hand_cold', 1.1], ow: ['rub_ow'], squirt: ['hand_squirt', 0.6], sputter: ['hand_sputter', 1], slick: ['rub_stroke', 0.8],
};
export function handPlay(k: string) { const c = CUES[k]; if (c) play(c[0], { bus: 'loud', ...(c[1] != null ? { vol: c[1] } : {}), ...(c[2] ? { rate: c[2] } : {}) }); }
