// Placeholder art never ships publicly (#256, 6.3c). A placeholder is a stand-in made by the fake pass (tools/art/fakepass.py)
// from an AI image Paweł used to test a direction. Each lives under src/assets/**/placeholder/ and is listed here with the
// file the final, hand-made art goes to (the same name under own/, at native size, already in the palette). The game draws
// the own/ file when it exists and the placeholder when it does not.
//   - a playtest build may carry placeholders; the title's version line then says "placeholder art"
//   - `npm run build:release` FAILS while a listed asset has no own/ file, and names each one (vite.config.ts, placeholderGuard);
//     an asset marked `parked` belongs to a still no trigger plays now, so the release does not wait for its own/ file (and the
//     title's version line does not count it); the release still loads its stand-in as nothing. Un-parking it (delete `parked`)
//     is part of building the trigger.
//   - an asset with a `fallback` has code-drawn art the game shows without it (0.207.0: the mornings and caught; 0.221.0: her two selfies and the towel; 0.224.0: the star polaroids; 0.368.0: her weekday selfies): the release does
//     not wait for its own/ file, loads its stand-in as nothing and shows the code-drawn art; the AI check below still refuses it
//     if its bytes get in. A playtest build carries it and counts it on the title's version line.
//   - a placeholder never appears on the Steam page, in screenshots, a trailer, a demo or a festival build
import { HAND_ART } from './handArt.ts';
export interface PlaceholderArt { id: string; what: string; placeholder: string; own: string; parked?: string; fallback?: string }
/** The foot massage's pictures (#621, #622), as data/massage.ts asks for them (test/massage.ts holds the two equal; this file is read by the build alone, so it imports nothing). */
export const RUB_IDS = {
  bath: 'base splay half full curl ow1 ow2 f_watch f_closed f_melt f_ouch f_tickle f_closed_1 f_closed_2 f_closed_3 f_melt_1 f_melt_2 f_melt_3 wide open give toes wine hold'.split(' ').map(k => `rub_bath_${k}`),
  bed: 'base splay half full curlu curll curlb ow1 ow2 f_watch f_closed f_melt f_ouch f_tickle f_drowsy f_asleep f_closed_1 f_closed_2 f_closed_3 f_melt_1 f_melt_2 f_melt_3 wide open give toes'.split(' ').map(k => `rub_bed_${k}`),
};
/** The bed ladder's pictures (#625), as data/bedLadder.ts asks for them (test/bedladder.ts holds the two equal). */
export const BED_IDS = [['night_hair', 'her on the pillow, her hair over her face, the lamp on (606 x 330)'], ['night_awake', 'the same, her hair brushed away'], ['night_lift', 'her lock swinging back, 15 frames of 160 x 134'], ['night_dark', 'the same pillow by moonlight'],
  ['night_asleep', 'her asleep'], ['night_duvet', 'she has the whole duvet'], ['night_mine', 'she fights for it, both fists'], ['night_dark_2x', 'the pillow by moonlight twice as big, for his lean in (1212 x 660)'], ['night_chest', 'the morning, asleep on his chest']] as const;
/** The towel's pictures (#629), as data/towel.ts asks for them (test/towel.ts holds the two equal). */
export const TOWEL_IDS = [['towel_ask', 'her in the bath, her hand open for it (606 x 330)'], ['towel_rise', 'half out of the foam for it: "Seriously?"'], ['towel_catch', 'she has it in one fist'], ['towel_prop', 'the towel, cut out (141 x 321)'],
  ['towel_wave', 'the foam that comes up over him, cut out (750 x 540)'], ['towel_smile', 'her on the rim in the towel, for the camera to pass over (776 x 651)'], ['towel_laugh', 'the same, laughing at him']] as const;
/** The clasp's pictures (#631), as data/clasp.ts asks for them (test/clasp.ts holds the two equal). */
export const CLASP_IDS = [['clasp_close', 'her back close, without the clasp (606 x 330)'], ['clasp_l', "the band's left end, cut out (195 x 183)"], ['clasp_r', "the band's right end, cut out (151 x 182)"], ['clasp_smile', 'her face for the box, over her shoulder (196 x 216)'], ['clasp_ow', 'the same, "Ow."'], ['clasp_laugh', 'the same, laughing at him'],
  ['clasp_wide', 'the whole picture, the clasp closed (606 x 330)'], ['clasp_open', 'the same, undone'], ['clasp_slow', 'the same camera, her in his T-shirt'], ['clasp_wide_2x', 'the whole picture twice as big, for the camera (1212 x 682)'], ['clasp_open_2x', 'the same, undone'], ['clasp_blur', 'what he sees through the lace (606 x 330)'], ['clasp_lace', 'black lace, cut out (820 x 521)']] as const;
export const PLACEHOLDER_ART: PlaceholderArt[] = [
  { id: 'gaoler_thrown_out', what: "the Gaoler's thrown-out still (6.3)", placeholder: 'src/assets/scenes/placeholder/gaoler_thrown_out.png', own: 'src/assets/scenes/own/gaoler_thrown_out.png' },
  { id: 'gaoler_dead', what: "the Gaoler's first-kill still (6.5)", placeholder: 'src/assets/scenes/placeholder/gaoler_dead.png', own: 'src/assets/scenes/own/gaoler_dead.png' },
  { id: 'couch_default', what: "AI PLACEHOLDER: her on the couch, the opener's and every evening's picture of her, a smile; neutral too (0.431.0, #613; tools/art/couch_pass.py, 410 x 242, one set of 48 colours for the seven)", placeholder: 'src/assets/scenes/placeholder/couch_default.png', own: 'src/assets/scenes/own/couch_default.png' },
  { id: 'couch_smirk', what: "AI PLACEHOLDER: her on the couch, the smirk (0.431.0; the opener's line 4b and an evening's face; same)", placeholder: 'src/assets/scenes/placeholder/couch_smirk.png', own: 'src/assets/scenes/own/couch_smirk.png' },
  { id: 'morning_green', what: 'AI PLACEHOLDER: the green morning (0.207.0; an AI direction test processed to her 16 colours, 640 x 360)', fallback: 'the code-drawn morning (tools/morning2d)', placeholder: 'src/assets/scenes/placeholder/morning_green.png', own: 'src/assets/scenes/own/morning_green.png' },
  { id: 'morning_yellow', what: 'AI PLACEHOLDER: the yellow morning (0.451.2, #642: asleep on her front, her phone lit beside her; its own 48 colours, tools/art/morning_pass.py)', fallback: 'the code-drawn morning (tools/morning2d)', placeholder: 'src/assets/scenes/placeholder/morning_yellow.png', own: 'src/assets/scenes/own/morning_yellow.png' },
  { id: 'morning_red', what: "AI PLACEHOLDER: the red morning, the intro's living room (0.207.0; same)", fallback: 'the code-drawn morning (tools/morning2d)', placeholder: 'src/assets/scenes/placeholder/morning_red.png', own: 'src/assets/scenes/own/morning_red.png' },
  { id: 'morning_unplugged', what: 'AI PLACEHOLDER: the unplugged morning, the empty bed (0.207.0; same)', fallback: 'the code-drawn morning (tools/morning2d)', placeholder: 'src/assets/scenes/placeholder/morning_unplugged.png', own: 'src/assets/scenes/own/morning_unplugged.png' },
  { id: 'caught_letdown', what: 'AI PLACEHOLDER: her caught picture, 1st catch, her own visit or a chat: let down (tools/art/caught_pass.py, 640 x 360, 48 colours)', fallback: 'the baked caught portraits (caught_img.js)', placeholder: 'src/assets/scenes/placeholder/caught_letdown.png', own: 'src/assets/scenes/own/caught_letdown.png' },
  { id: 'caught_smirk', what: 'AI PLACEHOLDER: her caught picture, 1st catch, she saw him peeking or the switch was still running: a smirk (tools/art/caught_pass.py, 640 x 360, 48 colours)', fallback: 'the baked caught portraits (caught_img.js)', placeholder: 'src/assets/scenes/placeholder/caught_smirk.png', own: 'src/assets/scenes/own/caught_smirk.png' },
  { id: 'caught_worried', what: 'AI PLACEHOLDER: her caught picture, 1st catch, Noise brought her: she came with a slipper (tools/art/caught_pass.py, 640 x 360, 48 colours)', fallback: 'the baked caught portraits (caught_img.js)', placeholder: 'src/assets/scenes/placeholder/caught_worried.png', own: 'src/assets/scenes/own/caught_worried.png' },
  { id: 'caught_tank', what: 'AI PLACEHOLDER: her caught picture, after yoga, the sheet mask or woken up, every catch: the tank top (tools/art/caught_pass.py, 640 x 360, 48 colours)', fallback: 'the baked caught portraits (caught_img.js)', placeholder: 'src/assets/scenes/placeholder/caught_tank.png', own: 'src/assets/scenes/own/caught_tank.png' },
  { id: 'caught_towel', what: 'AI PLACEHOLDER: her caught picture, after the shower or the bath, every catch: the towel, wet hair (tools/art/caught_pass.py, 640 x 360, 48 colours)', fallback: 'the baked caught portraits (caught_img.js)', placeholder: 'src/assets/scenes/placeholder/caught_towel.png', own: 'src/assets/scenes/own/caught_towel.png' },
  { id: 'caught_glare', what: 'AI PLACEHOLDER: her caught picture, 2nd catch, or he switched back in front of her: the eyes (tools/art/caught_pass.py, 640 x 360, 48 colours)', fallback: 'the baked caught portraits (caught_img.js)', placeholder: 'src/assets/scenes/placeholder/caught_glare.png', own: 'src/assets/scenes/own/caught_glare.png' },
  { id: 'caught_click', what: 'AI PLACEHOLDER: her caught picture, 3rd and later catches: at the screen, switching it off (tools/art/caught_pass.py, 640 x 360, 48 colours)', fallback: 'the baked caught portraits (caught_img.js)', placeholder: 'src/assets/scenes/placeholder/caught_click.png', own: 'src/assets/scenes/own/caught_click.png' },
  { id: 'unplugged_cord', what: 'AI PLACEHOLDER: her caught picture, she pulled the plug: all his cables (tools/art/caught_pass.py, 640 x 360, 48 colours)', fallback: 'the baked caught portraits (caught_img.js)', placeholder: 'src/assets/scenes/placeholder/unplugged_cord.png', own: 'src/assets/scenes/own/unplugged_cord.png' },
  // the big teases (claude/loot-night-big-teases.md; tools/art/tease_pass.py): without them the scene is skipped and the game plays as before
  ...([['tease_zip_closed', "Monday's first picture, her work dress zipped shut (its pull apart; 606 x 330, 48 colours with the open one)"], ['tease_zip_waist', 'the same, unzipped to her waist (606 x 330)'], ['tease_zip_low', 'the same, unzipped to the small of her back, the strap off her shoulder (606 x 330)'],
    ['tease_zip_pull', "the zip's pull (10 x 18, 1-bit alpha)"], ['tease_tee', 'she pulls the white tee on (606 x 330, 48 colours)']] as const).map(([id, w]) => ({
    id, what: `AI PLACEHOLDER: ${w}`, fallback: 'none: the opener starts on the couch', placeholder: `src/assets/scenes/placeholder/${id}.png`, own: `src/assets/scenes/own/${id}.png` })),
  ...([['intro_shoes', 'she takes her last heel off, one hand on the wall, her coat over the dress'], ['intro_ask', 'she looks over her shoulder, the coat sliding off, and asks']] as const).map(([id, w]) => ({
    id, what: `AI PLACEHOLDER: the intro (#615), the hallway: ${w} (tools/art/tease_pass.py intro; 606 x 330, one set of 48 colours for the two)`, fallback: 'none: the opener starts on the couch', placeholder: `src/assets/scenes/placeholder/${id}.png`, own: `src/assets/scenes/own/${id}.png` })),
  ...([['intro_den', "the den (#617): his room from the doorway, the painted light taken out (606 x 330; the light is drawn in code)"], ['intro_den_mask', "the den's mask: what stands in front of the light (the door, his hand, the chair, the screen)"]] as const).map(([id, w]) => ({
    id, what: `AI PLACEHOLDER: ${w} (tools/art/den_pass.py)`, fallback: 'none: the couch goes straight to the desk', placeholder: `src/assets/scenes/placeholder/${id}.png`, own: `src/assets/scenes/own/${id}.png` })),
  ...([['tease_mouse_1', 'Tuesday: she sits on his desk with his mouse'], ['tease_mouse_2', 'the same, closer'], ['tease_mouse_3', 'the same, closest'], ['tease_kiss_1', 'Wednesday: she leans in'], ['tease_kiss_2', 'the same, closer'],
    ['tease_kiss_3', 'the same, closest'], ['tease_legs', 'Thursday: her legs across his lap'], ['tease_bed', 'Friday: she holds the duvet open (#603)']] as const).map(([id, w]) => ({
    id, what: `AI PLACEHOLDER: a big tease (#602, #603), ${w} (606 x 330, 48 colours)`, fallback: 'none: that night has no big picture', placeholder: `src/assets/scenes/placeholder/${id}.png`, own: `src/assets/scenes/own/${id}.png` })),
  // the bed ladder (#625; tools/art/bed_ladder_pass.py): without them the night ends as before
  ...BED_IDS.map(([id, w]) => ({ id, what: `AI PLACEHOLDER: the bed ladder, ${w} (one set of 48 colours for the lamp, one for the moonlight, one for the morning)`, fallback: 'none: no scene, the mornings as before (the pay stays)', placeholder: `src/assets/scenes/placeholder/${id}.png`, own: `src/assets/scenes/own/${id}.png` })),
  // the clasp (#631; tools/art/clasp_pass.py): without them Friday has no desk tease
  ...CLASP_IDS.map(([id, w]) => ({ id, what: `AI PLACEHOLDER: the clasp, ${w} (one set of 48 colours for her back, one for her face, one for the whole picture)`, fallback: 'none: that night has no desk tease', placeholder: `src/assets/scenes/placeholder/${id}.png`, own: `src/assets/scenes/own/${id}.png` })),
  ...HAND_ART,   // the scenes that wait for a night (#634 to #636)
  // the towel (#629; tools/art/towel_pass.py): without them the towel is as it was
  ...TOWEL_IDS.map(([id, w]) => ({ id, what: `AI PLACEHOLDER: the towel, ${w} (one set of 48 colours for the bath, one for the rim)`, fallback: 'the towel as it was: he fetches it, the still on the right screen', placeholder: `src/assets/scenes/placeholder/${id}.png`, own: `src/assets/scenes/own/${id}.png` })),
  // the foot massage (#621; tools/art/massage_pass.py): without them she never calls
  ...RUB_IDS.bed.concat(RUB_IDS.bath).map(id => ({ id, what: `AI PLACEHOLDER: the foot massage ${id.startsWith('rub_bath') ? 'and the wine in the bath (#622)' : 'in the bedroom (#621)'}, ${id.replace(/^rub_(bed|bath)_/, '').replace(/^f_/, 'her face: ')} (one set of 48 colours for her feet, one for her face, one for the big picture)`, fallback: id.startsWith('rub_bath') ? 'the wine as it was: he fetches it, the still on the right screen' : 'none: the scene is skipped',
    placeholder: `src/assets/scenes/placeholder/${id}.png`, own: `src/assets/scenes/own/${id}.png` })),
  { id: 'selfie_hoodie', what: 'AI PLACEHOLDER: her mirror selfie in his hoodie, the photo window and the bubble crop (0.221.0; an AI direction test processed to her 16 colours, 180 x 240)', fallback: 'the code-drawn selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/selfie_hoodie.png', own: 'src/assets/scenes/own/selfie_hoodie.png' },
  { id: 'selfie_bed', what: 'AI PLACEHOLDER: her selfie under the duvet, on her side in the grey tee (#609; tools/art/tease_pass.py, 180 x 240, its own 48 colours)', fallback: 'the code-drawn selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/selfie_bed.png', own: 'src/assets/scenes/own/selfie_bed.png' },
  { id: 'goodnight_bed', what: "AI PLACEHOLDER: Monday's goodnight photo, in bed, from above (#601; tools/art/tease_pass.py, 180 x 240, its own 48 colours)", fallback: 'the code-drawn duvet selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/goodnight_bed.png', own: 'src/assets/scenes/own/goodnight_bed.png' },
  { id: 'goodnight_pillow', what: "AI PLACEHOLDER: her goodnight photo on Friday to Sunday, hugging his pillow (#609; tools/art/tease_pass.py photo, 180 x 240, its own 48 colours)", fallback: 'the code-drawn duvet selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/goodnight_pillow.png', own: 'src/assets/scenes/own/goodnight_pillow.png' },
  { id: 'selfie_couch_intro', what: "AI PLACEHOLDER: her weekday photo, her view down her legs, her show's intro on the TV (#609; tools/art/tease_pass.py photo, 180 x 240, its own 48 colours)", fallback: 'the code-drawn selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/selfie_couch_intro.png', own: 'src/assets/scenes/own/selfie_couch_intro.png' },
  { id: 'selfie_couch_episode', what: "AI PLACEHOLDER: her weekday photo, the same, the dinner on her TV (#609; tools/art/tease_pass.py photo, 180 x 240, its own 48 colours)", fallback: 'the code-drawn selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/selfie_couch_episode.png', own: 'src/assets/scenes/own/selfie_couch_episode.png' },
  { id: 'selfie_couch_climax', what: "AI PLACEHOLDER: her weekday photo, the same, the funeral on her TV (#609; tools/art/tease_pass.py photo, 180 x 240, its own 48 colours)", fallback: 'the code-drawn selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/selfie_couch_climax.png', own: 'src/assets/scenes/own/selfie_couch_climax.png' },
  { id: 'selfie_couch_credits', what: "AI PLACEHOLDER: her weekday photo, the same, on her side, the credits (#609; tools/art/tease_pass.py photo, 180 x 240, its own 48 colours)", fallback: 'the code-drawn selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/selfie_couch_credits.png', own: 'src/assets/scenes/own/selfie_couch_credits.png' },
  { id: 'selfie_yoga', what: "AI PLACEHOLDER: her weekday photo, on the mat right after her headstand (#609; tools/art/tease_pass.py photo, 180 x 240, its own 48 colours)", fallback: 'the code-drawn selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/selfie_yoga.png', own: 'src/assets/scenes/own/selfie_yoga.png' },
  { id: 'selfie_pasta_closeup', what: "AI PLACEHOLDER: her weekday selfie, her eyes over a pot of pasta (0.368.0; a Gemini picture through tools/art/selfie_pass.py, 180 x 240, its own 24 colours)", fallback: 'the code-drawn selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/selfie_pasta_closeup.png', own: 'src/assets/scenes/own/selfie_pasta_closeup.png' },
  { id: 'selfie_bed_reading', what: "AI PLACEHOLDER: her weekday photo, on her back, the book on her, upside down (#609; tools/art/tease_pass.py photo, 180 x 240, its own 48 colours)", fallback: 'the code-drawn selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/selfie_bed_reading.png', own: 'src/assets/scenes/own/selfie_bed_reading.png' },
  { id: 'selfie_mirror', what: "AI PLACEHOLDER: her weekday photo, in his blue shirt at the bathroom mirror (#609; tools/art/tease_pass.py photo, 180 x 240, its own 48 colours)", fallback: 'the code-drawn selfie (render/page/phone.js)', placeholder: 'src/assets/scenes/placeholder/selfie_mirror.png', own: 'src/assets/scenes/own/selfie_mirror.png' },
  { id: 'selfie_fake_couch', what: "AI PLACEHOLDER: the fakeout B's photo: her on the couch with the dog, a pink tube top and shorts (#527; tools/art/fakeout_pass.py, 180 x 240, its own 24 colours)", fallback: 'none: the photo is not offered', placeholder: 'src/assets/scenes/placeholder/selfie_fake_couch.png', own: 'src/assets/scenes/own/selfie_fake_couch.png' },
  { id: 'selfie_fake_couch_preview', what: "AI PLACEHOLDER: the fakeout B's bubble picture, its own picture, not a crop (#527; 74 x 54, the photo's 24 colours)", fallback: 'none: the photo is not offered', placeholder: 'src/assets/scenes/placeholder/selfie_fake_couch_preview.png', own: 'src/assets/scenes/own/selfie_fake_couch_preview.png' },
  { id: 'towel', what: 'AI PLACEHOLDER: her at the bathroom door in a towel, on the right screen while you bring one (0.221.0; same, 492 x 360)', fallback: 'the dimmed right screen and the empty chair', placeholder: 'src/assets/scenes/placeholder/towel.png', own: 'src/assets/scenes/own/towel.png' },
  { id: 'wine', what: 'AI PLACEHOLDER: her in the bath reaching for the glass, on the right screen while you bring the wine (0.259.0; 492 x 360, its own 32 colours)', fallback: 'the dimmed right screen and the empty chair', placeholder: 'src/assets/scenes/placeholder/wine.png', own: 'src/assets/scenes/own/wine.png' },
  { id: 'corridor', what: "AI PLACEHOLDER: the apartment's corridor behind her in the doorway (0.262.0, #370; Paweł's painting of the hallway wall across from his door, the flat plan's layout (2026-12-24), true colour, 184 x 336, drawn 1:1 into the door's canvas and dithered by her panel)", fallback: "the code-drawn corridor (ui/door.ts drawHallway, 0.260.0)", placeholder: 'src/assets/scenes/placeholder/corridor.png', own: 'src/assets/scenes/own/corridor.png' },
  { id: 'lean_hand', what: "AI PLACEHOLDER: his hand on the door in the lean view, the shadow version (#382; a Gemini picture through tools/art/lean_hand_pass.py, the desk's Graphite, 213 x 185)", fallback: 'the code-drawn hand (render/page/lean.js leanHandCode)', placeholder: 'src/assets/scenes/placeholder/lean_hand.png', own: 'src/assets/scenes/own/lean_hand.png' },
  ...([['living', 'the living room'], ['kitchen', 'the kitchen'], ['bedroom', 'the bedroom'], ['bathroom', 'the bathroom']] as const).map(([r, w]) => ({
    id: `lean_room_${r}`, what: `AI PLACEHOLDER: the lean's flat apartment, ${w} straight from the front (a Gemini picture through tools/art/lean_rooms_pass.py, 480 tall, its own 48 colours)`, fallback: 'the code-drawn flat rooms (render/page/lean.js LEAN_CODE)',
    placeholder: `src/assets/scenes/placeholder/lean_room_${r}.png`, own: `src/assets/scenes/own/lean_room_${r}.png` })),
  { id: 'lean_bath_props', what: "AI PLACEHOLDER: the bath's wine glass and candles, three stages each (0.408.0, #578; Paweł's Gemini sheet through tools/art/bath_flat_pass.py, 58 x 144)", fallback: 'the code-drawn glass and candles (render/page/lean.js leanProps)', placeholder: 'src/assets/scenes/placeholder/lean_bath_props.png', own: 'src/assets/scenes/own/lean_bath_props.png' },
  { id: 'lean_room_asleep', what: 'AI PLACEHOLDER: the bedroom with the lamp off and her asleep in it, a whole room (0.409.0, #581; tools/art/bed_pass.py, its own 48 colours)', fallback: "the bedroom's shut door", placeholder: 'src/assets/scenes/placeholder/lean_room_asleep.png', own: 'src/assets/scenes/own/lean_room_asleep.png' },
  { id: 'lean_bed_shadow', what: "AI PLACEHOLDER: her shadow on the duvet when she reads (0.409.0, #581; the bedroom's own pixels darkened, tools/art/bed_pass.py)", fallback: "the bedroom's shut door", placeholder: 'src/assets/scenes/placeholder/lean_bed_shadow.png', own: 'src/assets/scenes/own/lean_bed_shadow.png' },
  { id: 'lean_room_shut', what: "a room's shut door in the lean's flat apartment, drawn by code (tools/art/lean_rooms_pass.py), not AI", fallback: 'the code-drawn flat rooms (render/page/lean.js LEAN_CODE)', placeholder: 'src/assets/scenes/placeholder/lean_room_shut.png', own: 'src/assets/scenes/own/lean_room_shut.png' },
  { id: 'week_one_map', what: "AI PLACEHOLDER: the week-one cliffhanger's map (#312, #317; a Gemini picture through tools/art/week_one_pass.py, the coming-soon veil, 334 x 232)", placeholder: 'src/assets/scenes/placeholder/week_one_map.png', own: 'src/assets/scenes/own/week_one_map.png' },
  { id: 'star_breakfast', what: "AI PLACEHOLDER: the Sweet star's polaroid, her at the stove (0.224.0; an AI direction test fitted to 100 x 66 by tools/art/fit_polaroids.py, 24 colours of its own)", fallback: 'the code-drawn Breakfast photo (render/page/morning.js)', placeholder: 'src/assets/scenes/placeholder/star_breakfast.png', own: 'src/assets/scenes/own/star_breakfast.png' },
  { id: 'star_trust', what: "AI PLACEHOLDER: the Unseen star's polaroid, her at the bedroom door with a mug (0.224.0; same, 100 x 66)", fallback: 'no polaroid (the summary still lists the reward)', placeholder: 'src/assets/scenes/placeholder/star_trust.png', own: 'src/assets/scenes/own/star_trust.png' },
  { id: 'star_chest', what: "AI PLACEHOLDER: the Deep star's polaroid, the glowing chest (0.224.0; same, 100 x 66)", fallback: 'no polaroid (the summary still lists the reward)', placeholder: 'src/assets/scenes/placeholder/star_chest.png', own: 'src/assets/scenes/own/star_chest.png' },
  { id: 'cuddle_smile', what: "AI PLACEHOLDER: the cuddle break's picture, the two of them on the couch, her smile (0.431.0, #613; tools/art/couch_pass.py, 492 x 360, one set of 48 colours for the four)", fallback: 'the cuddle window over the dimmed battle', placeholder: 'src/assets/scenes/placeholder/cuddle_smile.png', own: 'src/assets/scenes/own/cuddle_smile.png' },
  { id: 'cuddle_eyes_closed', what: "AI PLACEHOLDER: the cuddle picture, her eyes closed, on her breath (0.431.0; same)", fallback: 'the cuddle window over the dimmed battle', placeholder: 'src/assets/scenes/placeholder/cuddle_eyes_closed.png', own: 'src/assets/scenes/own/cuddle_eyes_closed.png' },
  { id: 'cuddle_annoyed', what: "AI PLACEHOLDER: the cuddle picture, her annoyed, too fast and pulling away (0.431.0; same)", fallback: 'the cuddle window over the dimmed battle', placeholder: 'src/assets/scenes/placeholder/cuddle_annoyed.png', own: 'src/assets/scenes/own/cuddle_annoyed.png' },
  { id: 'cuddle_sleepy', what: "AI PLACEHOLDER: the cuddle picture, her sleepy, a pass (0.431.0; same)", fallback: 'the cuddle window over the dimmed battle', placeholder: 'src/assets/scenes/placeholder/cuddle_sleepy.png', own: 'src/assets/scenes/own/cuddle_sleepy.png' },
  // her on the couch, the other faces (0.431.0, #613): couch_default's own pixels outside her head
  { id: 'couch_portrait', what: "AI PLACEHOLDER: her card's face in the scene frame, cut from couch_default (0.431.0; 40 x 40)", fallback: 'her card without a face', placeholder: 'src/assets/scenes/placeholder/couch_portrait.png', own: 'src/assets/scenes/own/couch_portrait.png' },
  ...(['laugh', 'sleepy', 'teasing', 'tired', 'upset'] as const).map(f => ({
id: `couch_${f}`, what: `AI PLACEHOLDER: her on the couch, ${f} (0.431.0, #613; an evening's face; same)`, fallback: 'couch_default (teasing: couch_smirk)',
    placeholder: `src/assets/scenes/placeholder/couch_${f}.png`, own: `src/assets/scenes/own/couch_${f}.png` })),
  { id: 'fuel_can18', what: "the Goblin Fuel can on the title that opens the try-out (#400; 18 x 43, baked once from the 36 x 87 in the can's own colours; Paweł redraws it)", parked: 'the try-out is off in a release build, so nothing there draws it', placeholder: 'src/assets/scenes/placeholder/fuel_can18.png', own: 'src/assets/scenes/own/fuel_can18.png' },
  { id: 'the_fall', what: 'the premise still (plays at the first descent to floor 6, W7)', placeholder: 'src/assets/scenes/placeholder/the_fall.png', own: 'src/assets/scenes/own/the_fall.png' },
  { id: 'bellringer_dead', what: "AI PLACEHOLDER: the Bellringer's first-kill still (D; 0.237.0, #336; a Gemini picture through tools/art/fakepass.py, 334 x 195 and 37 rows of void under it)", placeholder: 'src/assets/scenes/placeholder/bellringer_dead.png', own: 'src/assets/scenes/own/bellringer_dead.png' },
  { id: 'inquisitor_dead', what: "AI PLACEHOLDER: the Inquisitor's first-kill still (E; 0.237.0, #336; a Gemini picture through tools/art/fakepass.py, 334 x 232)", placeholder: 'src/assets/scenes/placeholder/inquisitor_dead.png', own: 'src/assets/scenes/own/inquisitor_dead.png' },
  // her doorway sprites (0.238.0, #338): AI direction tests from one character sheet, 106 x 159 each, drawn raw in their shared 24 colours
  ...(['pink_door', 'tank_door', 'towel_happy', 'stand_neutral', 'stand_smile', 'stand_pout', 'plate', 'tease_lean', 'tease_stretch', 'blown_kiss', 'come_to_bed', 'towel', 'peek_around', 'ask', 'suspicious', 'tea', 'hurt'] as const).map(p => ({
    id: `her_${p}`, what: `AI PLACEHOLDER: her doorway sprite, ${p.replace(/_/g, ' ')} (0.238.0; 106 x 159, her shared 24 colours)`, fallback: 'the code-drawn her (ui/her.ts)',
    placeholder: `src/assets/her/placeholder/her_${p}.png`, own: `src/assets/her/own/her_${p}.png` })),
  // her lean view (0.239.0, #339; the kitchen, the sheet mask and every tell 0.240.0, #341): 3 stages, her tell and spotted each,
  // at their size for the lean camera, her 24 colours
  ...(['yoga', 'couch', 'kitchen', 'mask'] as const).flatMap(a => (['1', '2', '3', 'tell', 'spotted'] as const).map(f => ({
    id: `her_lean_${a}_${f}`, what: `AI PLACEHOLDER: her lean view, ${a} ${/\d/.test(f) ? 'stage ' + f : f} (tools/art/her_lean_pass.py, her shared 24 colours)`, fallback: 'the lean rig (render/page/lean.js)',
    placeholder: `src/assets/her/placeholder/her_lean_${a}_${f}.png`, own: `src/assets/her/own/her_lean_${a}_${f}.png` }))),
  ...([['tell_empty', 'her tell with no mug'], ['spotted_empty', 'spotted with no mug']] as const).map(([n, w]) => ({
    id: `her_lean_kitchen_${n}`, what: `AI PLACEHOLDER: her lean view, the kitchen, ${w} (tools/art/her_lean_pass.py, her shared 24 colours)`, fallback: 'the pair with the mug',
    placeholder: `src/assets/her/placeholder/her_lean_kitchen_${n}.png`, own: `src/assets/her/own/her_lean_kitchen_${n}.png` })),
  // batch 4 (0.259.0, #366): the bedtime routine at the mirror (3 stages, her tell, spotted), its reflection in the hall mirror,
  // the bath (one picture for the stages, its tell, spotted; Paweł's three for the flat bathroom, tools/art/bath_flat_pass.py, #580)
  ...([['mirror_brush', 'the routine, brushing her hair (stage 1)'], ['mirror_creme', 'the routine, face cream (stage 2)'], ['mirror_bun', 'the routine, tying her hair up (stage 3)'],
    ['mirror_tell', 'the routine, her tell'], ['mirror_spotted', 'the routine, spotted'],
    ['mirror_her', "the routine's reflection in the hall mirror"],
    ['bath_1', 'the bath, every stage'], ['bath_tell', 'the bath, her tell'], ['bath_spotted', 'the bath, spotted']] as const).map(([n, w]) => ({
    id: `her_lean_${n}`, what: `AI PLACEHOLDER: her lean view, ${w} (0.259.0; tools/art/her_lean_pass.py, her shared 24 colours)`,
    fallback: n.startsWith('bath') ? 'the lean rig (render/page/lean.js)' : n.startsWith('mirror_her') ? "the rig's reflection (render/page/lean.js mirrorMask)" : 'the sheet mask sprites, else the lean rig',
    placeholder: `src/assets/her/placeholder/her_lean_${n}.png`, own: `src/assets/her/own/her_lean_${n}.png` })),
  // batch 7 (0.409.0, #581; tools/art/bed_pass.py): the bedroom, the call (two pictures, her tell, spotted) and reading (one, her tell, spotted)
  ...([['call_1', 'on the phone'], ['call_2', 'on the phone, laughing'], ['tell', 'on the phone, her tell'], ['spotted', 'on the phone, spotted'],
    ['read', 'reading'], ['read_tell', 'reading, her tell'], ['read_spotted', 'reading, spotted']] as const).map(([n, w]) => ({
    id: `her_lean_bed_${n}`, what: `AI PLACEHOLDER: her lean view, the bedroom, ${w} (tools/art/bed_pass.py, her shared 24 colours)`, fallback: "the bedroom's shut door",
    placeholder: `src/assets/her/placeholder/her_lean_bed_${n}.png`, own: `src/assets/her/own/her_lean_bed_${n}.png` })),
  // batch 5 (watching her H3, #480; GF_batch_5.zip, green-screen JPEGs keyed by tools/art/key_green.py): yoga's poses 2, 3 and 5 and the
  // tell of each pose but the first
  ...([['warrior', 'yoga, pose 2 (warrior)'], ['dog', 'yoga, pose 3 (downward dog)'], ['bridge', 'yoga, pose 5 (bridge)'],
    ['tell_warrior', 'yoga, the warrior\'s tell'], ['tell_dog', 'yoga, the downward dog\'s tell'], ['tell_sit', 'yoga, the seated reach\'s tell'],
    ['tell_bridge', 'yoga, the bridge\'s tell'], ['tell_lie', 'yoga, lying flat\'s tell']] as const).map(([n, w]) => ({
    id: `her_lean_yoga_${n}`, what: `AI PLACEHOLDER: her lean view, ${w} (watching her H3; tools/art/her_lean_pass.py, her shared 24 colours)`,
    fallback: "yoga's three stages and one tell (her_lean_yoga_1 to 3, _tell), else the lean rig",
    placeholder: `src/assets/her/placeholder/her_lean_yoga_${n}.png`, own: `src/assets/her/own/her_lean_yoga_${n}.png` })),
  { id: 'her_leaving', what: 'AI PLACEHOLDER: her doorway sprite, leaving: her back, mid-step, a neutral look over her shoulder (V2, 0.375.0; 106 x 159, her shared 24 colours, the planted foot on the feet line)', fallback: 'none: she goes as before (the code-drawn her shows no leaving pose)',
    placeholder: 'src/assets/her/placeholder/her_leaving.png', own: 'src/assets/her/own/her_leaving.png' },
  { id: 'her_leaving_smile', what: 'AI PLACEHOLDER: her doorway sprite, leaving with a smile over her shoulder (V2, 0.375.0; 106 x 159, her shared 24 colours)', fallback: 'her_leaving, or none: she goes as before',
    placeholder: 'src/assets/her/placeholder/her_leaving_smile.png', own: 'src/assets/her/own/her_leaving_smile.png' },
  // the fakeouts (#527; claude/loot-night-fakeouts.md; tools/art/fakeout_pass.py, her shared 24 colours): without them the built moment plays as before
  ...([['her_lean_fakea_1', 'the fakeout A, A1: from behind on the couch, only her braid, bare shoulders and the bowl above its back (her lean view, every couch frame but the tell and spotted)'],
    ['her_lean_fakea_tell', 'the fakeout A, A1 with her head turned: she heard something (#589; the tell)'],
    ['her_lean_fakea_spotted', 'the fakeout A, A2: turned round, kneeling, forearms on the couch back, a pink tube top, the bowl by her (spotted)'],
    ['her_fake_peek', 'the fakeout D, D1: peeking round the door frame, her fingers over it (106 x 159)'],
    ['her_fake_jump', 'the fakeout D, D2: jumped into the doorway, arms wide, a white tube top and shorts (117 x 159, her arms past the doorway)']] as const).map(([id, w]) => ({
    id, what: `AI PLACEHOLDER: ${w} (#527)`, fallback: 'the built moment (the couch set, tease_stretch, blown_kiss)',
    placeholder: `src/assets/her/placeholder/${id}.png`, own: `src/assets/her/own/${id}.png` })),
  ...([['her_leaving_tank', 'her tank top, a hand in her hair (after come to bed and the walk-by)'], ['her_leaving_towel', 'the towel, her hair wet']] as const).map(([id, w]) => ({
    id, what: `AI PLACEHOLDER: her walk away in ${w} (106 x 159, her shared 24 colours)`, fallback: 'none: the door shuts at once',
    placeholder: `src/assets/her/placeholder/${id}.png`, own: `src/assets/her/own/${id}.png` })),
  { id: 'her_fake_leaving', what: 'AI PLACEHOLDER: the fakeout D, after D2: her back in the pink tube top, looking back, one finger up (106 x 159, her shared 24 colours and D2\'s rose)', fallback: 'none: the door shuts at once',
    placeholder: 'src/assets/her/placeholder/her_fake_leaving.png', own: 'src/assets/her/own/her_fake_leaving.png' },
  // the Eclipse's drop beat (E4, #537; tools/art/eclipse_pass.py)
  ...([['her_eclipse_call', 'she calls him from the doorway, two wine glasses in her hand'], ['her_eclipse_smile', 'he looked: she smiles'],
    ['her_eclipse_final_warm', 'the toast, a glass in each hand (looked at)']] as const).map(([id, w]) => ({
    id, what: `AI PLACEHOLDER: her doorway sprite in the drop beat: ${w} (#537; 106 x 159, her shared 24 colours)`, fallback: "the built tease's poses (tease_lean, blown_kiss), or the code-drawn her",
    placeholder: `src/assets/her/placeholder/${id}.png`, own: `src/assets/her/own/${id}.png` })),
  { id: 'eclipse_cg', what: "AI PLACEHOLDER: the drop beat's event picture: her on his lap raising a glass (#537; 640 x 360, its own 32 colours)", fallback: 'the code-drawn eclipse, whole (render/page/eclipse.js drawBeat)',
    placeholder: 'src/assets/scenes/placeholder/eclipse_cg.png', own: 'src/assets/scenes/own/eclipse_cg.png' },
  { id: 'her_eclipse_pout', what: 'AI PLACEHOLDER: her doorway sprite in the drop beat: not looked at, she pouts, a hand on her hip (#541; 106 x 159, her shared 24 colours)', fallback: 'her_eclipse_call stays',
    placeholder: 'src/assets/her/placeholder/her_eclipse_pout.png', own: 'src/assets/her/own/her_eclipse_pout.png' },
  { id: 'her_eclipse_leaving', what: 'AI PLACEHOLDER: her doorway sprite after the drop beat: her back, walking away with the glasses (#541; 106 x 159, her shared 24 colours)', fallback: 'none: the door shuts at once',
    placeholder: 'src/assets/her/placeholder/her_eclipse_leaving.png', own: 'src/assets/her/own/her_eclipse_leaving.png' },
  // her hallway sprites (0.241.0, #342): far 79 px, near and caught 141 px on one canvas, her shared 24 colours
  ...(['far', 'near', 'caught'] as const).map(p => ({
    id: `her_hallway_${p}`, what: `AI PLACEHOLDER: her in the hallway, ${p} (0.241.0; her shared 24 colours)`, fallback: 'the code-drawn her (ui/her.ts)',
    placeholder: `src/assets/her/placeholder/her_hallway_${p}.png`, own: `src/assets/her/own/her_hallway_${p}.png` })),
  // her questions, the lean-in (0.252.0, #356): whole pictures anchored to the frame's bottom right, her shared 24 colours
  ...(['smile', 'blush', 'wink', 'pout', 'neutral'] as const).map(f => ({
    id: `her_leanin_${f}`, what: `AI PLACEHOLDER: her question's lean-in, ${f} (0.252.0; 220 or 248 x 330, her shared 24 colours)`, fallback: 'the code-drawn lean-in (ui/her.ts drawHerPeek)',
    placeholder: `src/assets/her/placeholder/her_leanin_${f}.png`, own: `src/assets/her/own/her_leanin_${f}.png` })),
  // the lap sit (0.253.0, #357): four faces in the webcam (148 x 266, the view at grid size) and the back of her head over the battle (640 x 360)
  ...(['smile', 'blush', 'pout', 'wink'] as const).map(f => ({
    id: `her_lap_${f}`, what: `AI PLACEHOLDER: the lap sit in the webcam, ${f} (0.253.0; Pawel's composition, 148 x 266, her shared 24 colours)`, fallback: 'the code-drawn her on his lap (ui/door.ts)',
    placeholder: `src/assets/her/placeholder/her_lap_${f}.png`, own: `src/assets/her/own/her_lap_${f}.png` })),
  // the lap sit lit by the monitor (0.256.0, #362): each face at 4 baked light levels (tools/art/lap_relight.py), her 24 and the webcam room's own greys
  ...(['smile', 'blush', 'pout', 'wink'] as const).flatMap(f => [0, 1, 2, 3].map(l => ({
    id: `her_lap_${f}_L${l}`, what: `AI PLACEHOLDER: the lap sit lit by the monitor, ${f}, level ${l} (0.256.0; 148 x 266, her 24 and the room's greys)`, fallback: 'her_lap_<face> (0.253.0), then the code-drawn her on his lap',
    placeholder: `src/assets/her/placeholder/her_lap_${f}_L${l}.png`, own: `src/assets/her/own/her_lap_${f}_L${l}.png` }))),
  { id: 'her_lap_back', what: 'AI PLACEHOLDER: the back of her head over the battle in the lap sit (0.253.0; 640 x 360, darkened, her shared 24 colours)', fallback: "the code-drawn back of her head (render/page/her.js lapOver)",
    placeholder: 'src/assets/her/placeholder/her_lap_back.png', own: 'src/assets/her/own/her_lap_back.png' },
  // the shower daydream (0.243.0, #344): 72 x 72 in its own 24 colours (the polaroid rule), the code's fog over it
  { id: 'her_daydream_shower', what: 'AI PLACEHOLDER: the shower daydream in his thought bubble (0.243.0; its own 24 colours)', fallback: 'the code-drawn frosted cabin (ui/door.ts)',
    placeholder: 'src/assets/her/placeholder/her_daydream_shower.png', own: 'src/assets/her/own/her_daydream_shower.png' },
];
/** Her sprites (0.238.0 on): every one is an AI placeholder. */
export const HER_SPRITE_IDS = PLACEHOLDER_ART.filter(a => a.id.startsWith('her_')).map(a => a.id);
/** Sounds nobody has confirmed we may sell (#617): a release build is refused while one has no file of its own in own/, and never carries its bytes. Confirmed: take it off this list. */
export const UNCONFIRMED_SOUNDS: { cue: string; what: string; baked: string; own: string }[] = [
  { cue: 'den_harp', what: "the den's harp gliss: its file says \"(c) 2026 Joe Dines (JDS Sound Effects)\"", baked: 'src/assets/sfx/den_harp.mp3', own: 'src/assets/sfx/own/den_harp.mp3' },
  { cue: 'den_choir', what: "the den's choir: its file names no author (made in 2008)", baked: 'src/assets/sfx/den_choir.mp3', own: 'src/assets/sfx/own/den_choir.mp3' },
];
/** AI art never ships (0.200.0): the listed placeholders that ARE AI images, by id. A release build is refused if the finished bundle
 *  carries the bytes of any of them (vite.config.ts, placeholderGuard's generateBundle), whatever else lets it through. */
export const AI_PLACEHOLDERS = [...BED_IDS.map(q => q[0] as string), ...TOWEL_IDS.map(q => q[0] as string), ...CLASP_IDS.map(q => q[0] as string), ...HAND_ART.map(a => a.id), ...RUB_IDS.bed, ...RUB_IDS.bath, 'couch_default', 'couch_smirk', 'couch_portrait', 'couch_laugh', 'couch_sleepy', 'couch_teasing', 'couch_tired', 'couch_upset', 'morning_green', 'morning_yellow', 'morning_red', 'morning_unplugged', 'caught_letdown', 'caught_smirk', 'caught_worried', 'caught_tank', 'caught_towel', 'caught_glare', 'caught_click', 'unplugged_cord', 'intro_shoes', 'intro_ask', 'intro_den', 'intro_den_mask', 'tease_zip_closed', 'tease_zip_waist', 'tease_zip_low', 'tease_zip_pull', 'tease_tee', 'tease_mouse_1', 'tease_mouse_2', 'tease_mouse_3', 'tease_kiss_1', 'tease_kiss_2', 'tease_kiss_3', 'tease_legs', 'tease_bed', 'goodnight_bed', 'goodnight_pillow', 'selfie_hoodie', 'selfie_bed', 'selfie_couch_intro', 'selfie_couch_episode', 'selfie_couch_climax', 'selfie_couch_credits', 'selfie_yoga', 'selfie_pasta_closeup', 'selfie_bed_reading', 'selfie_mirror', 'eclipse_cg', 'selfie_fake_couch', 'selfie_fake_couch_preview', 'towel', 'wine', 'corridor', 'lean_room_living', 'lean_room_kitchen', 'lean_room_bedroom', 'lean_room_bathroom', 'lean_bath_props', 'lean_room_asleep', 'lean_bed_shadow', 'lean_hand', 'week_one_map', 'bellringer_dead', 'inquisitor_dead', 'star_breakfast', 'star_trust', 'star_chest', 'cuddle_smile', 'cuddle_eyes_closed', 'cuddle_annoyed', 'cuddle_sleepy', ...HER_SPRITE_IDS];
/** Does the built text carry this file's bytes? (a run of its base64 from the middle of the file, as the single-file build inlines it) */
export const carriesBytes = (built: string, base64: string) => built.includes(base64.slice(400, 480));
/** The listed assets whose own/ file is missing under `root` (the repo's root; the test points it elsewhere). A parked one is
 *  not asked for: nothing in the game plays it. */
export function missingOwnArt(exists: (path: string) => boolean, root = '.'): PlaceholderArt[] { return PLACEHOLDER_ART.filter(a => !a.parked && !a.fallback && !exists(`${root}/${a.own}`)); }
/** The placeholders a build of this mode carries (for the title's version line): every listed asset without its own/ file but a
 *  parked one; a release carries none of the fallback ones (it shows the code-drawn art). */
export function placeholdersInBuild(exists: (path: string) => boolean, root = '.', release = false): PlaceholderArt[] { return PLACEHOLDER_ART.filter(a => !a.parked && !(release && a.fallback) && !exists(`${root}/${a.own}`)); }
declare const __PLACEHOLDER_ART__: string[] | undefined;
/** The ids of the placeholders this build carries (the build defines it; under tsx nothing does, so none). */
export const PLACEHOLDERS_IN_BUILD: string[] = typeof __PLACEHOLDER_ART__ !== 'undefined' ? __PLACEHOLDER_ART__ : [];
/** The title's version line: the version, and "placeholder art" while the build carries any. */
export const versionLine = (version: string, inBuild: string[] = PLACEHOLDERS_IN_BUILD) => (inBuild.length ? `${version} · placeholder art` : version);
