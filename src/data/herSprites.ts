// Her placeholder sprites (0.238.0, #338; docs/design/her-sprites.md). AI direction tests Paweł generated from one character
// sheet, for the playtests only: he redraws every one (src/assets/her/own/<id>.png wins with no code change). They are drawn RAW
// in their own shared 24 colours (HER_SPRITE_PAL), never through her panel's dither to her 16, and never in a release build:
// each is in config/placeholders.ts (PLACEHOLDER_ART, AI_PLACEHOLDERS) with the code-drawn her as its fallback.

/** The 24 colours every one of her sprites is painted in (taken from the sprites themselves; the polaroid precedent). */
export const HER_SPRITE_PAL = ['#101012', '#18171c', '#1f1f23', '#26272a', '#40312b', '#343438', '#46484b', '#61453b', '#815b4e', '#707074',
  '#a16d5d', '#ab8671', '#909298', '#c5826f', '#cf937b', '#e59f84', '#e1a78c', '#b0b6be', '#d6b58f', '#f1b192', '#f5b899', '#f5bd9e', '#d1d4da', '#f1f2f6'];

/** The doorway poses (batch 1). `leaving` and `leaving_2` failed (front views); batch 3's `leaving` (her back, a wave) is drawn apart
 *  from this table, for a moment after a visit ends (ui/door.ts, 0.255.0). */
export const DOOR_POSES = ['pink_door', 'towel_happy', 'stand_neutral', 'stand_smile', 'stand_pout', 'plate', 'tease_lean', 'tease_stretch', 'blown_kiss', 'come_to_bed',
  'towel', 'peek_around', 'ask', 'suspicious', 'tea', 'hurt'] as const;
export type DoorPose = typeof DOOR_POSES[number];
export const doorSpriteId = (p: DoorPose) => `her_${p}`;

/** Every doorway sprite shares one 106 x 159 canvas; her feet are on row 154, centred on column 53. */
export const DOOR_SPRITE = { w: 106, h: 159, feetRow: 154, feetCol: 53 };
/** Where a pose's canvas sits in her panel (grid px), when not at her usual spot (feet centred where the code-drawn her's are).
 *  peek_around: its cut edge (column 65, the removed door frame) on the doorway's right edge, grid x 120, so the frame covers it.
 *  tease_lean: she leans on the right-hand frame, as the code-drawn her did (the left side is the open door); the batch's picture is
 *  mirrored for that (0.239.1, #340), its cut edge (column 76, her shoulder against the frame) under the same frame, grid x 120. */
export const DOOR_POSE_X: Partial<Record<DoorPose, number>> = { peek_around: 55, tease_lean: 44 };
/** A pose whose canvas is taller than 159, by this many rows on top: her raised arms (her feet stay on the line). */
export const DOOR_POSE_UP: Partial<Record<DoorPose, number>> = { tease_stretch: 16 };
/** After D2 she walks away in the same tube top (ui/door.ts); without the picture, or ignored (she only peeked), the door shuts at once. */
export const FAKE_LEAVE = 'her_fake_leaving';
/** She walks away in what she wore at the door; every other pose is the tee (her_leaving, her_leaving_smile). No picture: the door shuts at once. */
export const LEAVE_WEAR: Partial<Record<DoorPose, string>> = { come_to_bed: 'her_leaving_tank', towel: 'her_leaving_towel', towel_happy: 'her_leaving_towel', pink_door: FAKE_LEAVE };

/** What a doorway visit shows (view only: no rule reads it). The visit's own fields, and how long she has stood in the doorway. */
export interface PoseVisit {
  kind: string; result: string; bed?: boolean; esc?: boolean; tea?: boolean; ask?: string; outfit?: string; lapSit?: boolean;
  pink?: boolean;   // the couch fakeout's night (A), and she comes straight from the couch: the tube top she wears there
  quip?: { ctx: string; react: { k: number } | null } | null;
  chat?: { react?: unknown; last: number } | null;
}
const BY_ANSWER: DoorPose[] = ['stand_smile', 'stand_neutral', 'hurt', 'stand_pout'];   // sweet, meh, rude, silence (systems/answers.ts)
/** Straight out of the shower or the bath she comes in the towel (Paweł, 2026-12-22): friendly, or annoyed where the tee would pout, look
 *  hurt or suspicious. Not with a snack (she has been in the kitchen) and not back from a cuddle: the cuddle's picture is in the tee. */
const TOWEL_CROSS: DoorPose[] = ['stand_pout', 'hurt', 'suspicious'];
const DRESSED = ['cuddling', 'cuddleGood', 'cuddleMeh'];
export function doorPose(v: PoseVisit, inFor: number, peekSec: number): DoorPose {
  if (v.ask) return 'towel';   // she asked for a towel or her wine and he ignored it: annoyed
  if (v.pink && !v.lapSit && (v.kind === 'peek' || v.kind === 'chat')) return 'pink_door';   // she checks on him or asks about work, arms crossed; the rest (a snack, a cuddle, the tease, bed) as built
  const pose = teePose(v, inFor, peekSec);
  if (v.outfit !== 'towel' || pose === 'come_to_bed' || v.kind === 'snack' || DRESSED.includes(v.result)) return pose;
  return TOWEL_CROSS.includes(pose) ? 'towel' : 'towel_happy';
}
function teePose(v: PoseVisit, inFor: number, peekSec: number): DoorPose {
  if (v.kind === 'night' || (v.kind === 'tease' && v.bed)) return 'come_to_bed';   // come to bed, the walk-by: by the visit, never by the outfit (the kitchen's was his hoodie too, so a snack run hid its plate)
  if (v.kind === 'tease') return v.result === 'kissed' ? 'blown_kiss' : v.result === 'pout' ? 'stand_pout' : v.esc ? 'tease_stretch' : 'tease_lean';
  if (v.result === 'look') return 'tease_lean';   // she just leans on the frame and looks at you
  if (v.kind === 'snack') return v.result === 'snackOk' ? 'stand_smile' : v.tea ? 'tea' : 'plate';
  if (v.result === 'quip' && v.quip) return v.quip.react ? BY_ANSWER[v.quip.react.k] ?? 'stand_neutral' : v.quip.ctx === 'idle' || v.quip.ctx === 'seal' ? 'suspicious' : 'ask';
  if (v.result === 'chat' && v.chat) return v.chat.react ? BY_ANSWER[v.chat.last] ?? 'stand_neutral' : 'ask';
  const byResult: Record<string, DoorPose> = { chatGood: 'stand_smile', chatMeh: 'stand_neutral', chatBad: 'hurt', ask: 'ask', refused: 'stand_pout',
    cuddling: 'stand_smile', cuddleGood: 'stand_smile', cuddleMeh: 'stand_pout', forgiven: 'stand_pout', caught: 'suspicious' };
  if (byResult[v.result]) return byResult[v.result];
  if (v.kind === 'peek' && (v.result === 'pass' || v.result === '') && inFor < peekSec) return 'peek_around';   // while she checks
  return 'stand_neutral';
}

/** The lean view's activities with a full set: 3 stages, her tell, spotted, focus (yoga and couch batch 1, the kitchen and the sheet
 *  mask batch 2, each activity's tell batch 2: 0.240.0, #341; the mirror routine and the bath batch 4: 0.259.0, #366). */
export const LEAN_SETS = ['yoga', 'couch', 'kitchen', 'mask', 'mirror', 'bath'] as const;
export type LeanSet = typeof LEAN_SETS[number];
export const LEAN_FRAMES = ['1', '2', '3', 'tell', 'spotted', 'focus'] as const;
export type LeanFrame = typeof LEAN_FRAMES[number];
/** Batch 4 (0.259.0, #366): the file a frame shows where it isn't `her_lean_<set>_<frame>`. The mirror routine's stages are named for
 *  what she does (brushing, cream, the bun); the bath: `bath_1` for every stage (its focus cut from it), its own tell and spotted
 *  (her hair wet, 0.403.0, #574). */
const LEAN_FILE: Partial<Record<LeanSet, Partial<Record<LeanFrame, string>>>> = {
  mirror: { 1: 'brush', 2: 'creme', 3: 'bun' },
  bath: { 2: '1', 3: '1' },
};
export const leanSpriteId = (a: LeanSet, f: LeanFrame) => `her_lean_${a}_${LEAN_FILE[a]?.[f] ?? f}`;
/** The kitchen's tell and spotted while she has no mug (the first two pictures); both or none, else the mug pair. */
export const KITCHEN_EXTRA = ['tell_empty', 'spotted_empty'] as const;
/** Every lean file (a file several frames share is listed once). */
/** Yoga's six poses (watching her H3, batch 5): the extra frames (her_lean_yoga_<frame>), shown only when all of them are there;
 *  without them yoga keeps its three stages and one tell. */
export const YOGA_EXTRA = ['warrior', 'dog', 'bridge', 'tell_warrior', 'tell_dog', 'tell_sit', 'tell_bridge', 'tell_lie'] as const;
export const LEAN_FILES = [...new Set([...LEAN_SETS.flatMap(a => LEAN_FRAMES.map(f => leanSpriteId(a, f))), ...YOGA_EXTRA.map(f => `her_lean_yoga_${f}`), ...KITCHEN_EXTRA.map(f => `her_lean_kitchen_${f}`)])];
/** Her bedtime bathroom slot (the rules' `mask` activity): each night shows the sheet mask or the routine at the mirror (batch 3's
 *  decision, built 0.259.0). View only: a hash of the night and the save's own evening dice, never the game's stream, written nowhere,
 *  so a reload shows the same and the seeded sims can't move. */
export function bedRoutine(day: number, seed = 0): 'mask' | 'mirror' {
  let t = (0x2545f491 ^ Math.imul(day + 1, 0x9e3779b1) ^ Math.imul(seed | 0, 0x85ebca6b)) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) % 2 ? 'mirror' : 'mask';
}
/** The routine's reflection in the hall mirror (batch 4): `mirror_her`, a front view, at the rig's mirrorMask spot reflected; its own
 *  picture for the focus lens. Anchor: her feet's centre on that spot ('floor'). The sheet mask keeps the rig's reflection. */
export const LEAN_REFL = { img: 'her_lean_mirror_her', ax: 20, ay: 135, focus: { img: 'her_lean_mirror_her_focus', ax: 51, ay: 325 } } as const;
/** Each lean sprite's anchor (render/page/lean.js leanSprite): [column, row, how]. 'floor': that pixel on the point she stands or sits on
 *  (her feet's centre standing; her seat sitting and lying; her hips over the stool's spot for the sheet mask); 'couch': that column on
 *  her, that row on the couch back's top edge (the rows under it behind the back: she sits behind it, Pawel's mockup, 0.246.0); 'aim': the picture centred on the focus framing; 'head': that pixel (her hair's
 *  middle) on the focus framing's aim (the kitchen's, aimed at her head); 'frame' (a close-up cut at the bottom, 0.245.0): that column
 *  on the framing's centre, its bottom row on the view's bottom edge, the framing re-aimed so the row's height on her (the number, in
 *  plan units) lands there: the cut never shows and the room behind her matches; 'rim' (the bath, 0.259.0): that row one pixel under the
 *  tub's near rim at her column, drawn just behind the rim so it covers the foam's bottom edge. Rows count from the top; the sizes are tools/art/her_lean_pass.py's. */
export const LEAN_ANCHOR: Record<string, [number, number, 'floor' | 'couch' | 'aim' | 'head' | 'frame' | 'rim']> = {
  her_lean_yoga_1: [12, 188, 'floor'], her_lean_yoga_spotted: [33, 163, 'floor'], her_lean_yoga_2: [82, 70, 'floor'], her_lean_yoga_3: [73, 32, 'floor'],
  her_lean_yoga_focus: [91, 1, 'frame'],
  her_lean_couch_1: [13, 26, 'couch'], her_lean_couch_2: [8, 15, 'couch'], her_lean_couch_3: [28, 59, 'couch'], her_lean_couch_spotted: [10, 22, 'couch'],
  her_lean_couch_focus: [32, 41, 'couch'],
  her_lean_yoga_tell: [32, 159, 'floor'], her_lean_couch_tell: [9, 40, 'couch'],
  // the fakeout A (#527): her source's centre column, the cut row on the couch back's top edge (A2: under her forearms)
  her_lean_fakea_1: [17, 33, 'couch'], her_lean_fakea_focus: [41, 79, 'couch'], her_lean_fakea_spotted: [18, 49, 'couch'],
  // batch 5 (watching her H3, #480): yoga's poses 2, 3 and 5 and a tell for each pose; 'floor' at her hips' column on the mat's row, so a
  // tell sits where its pose does (the dog and the bridge by their feet, at the picture's right edge)
  her_lean_yoga_warrior: [79, 135, 'floor'], her_lean_yoga_tell_warrior: [47, 150, 'floor'],
  her_lean_yoga_dog: [83, 88, 'floor'], her_lean_yoga_tell_dog: [84, 93, 'floor'],
  her_lean_yoga_tell_sit: [80, 70, 'floor'],
  her_lean_yoga_bridge: [77, 55, 'floor'], her_lean_yoga_tell_bridge: [68, 55, 'floor'],
  her_lean_yoga_tell_lie: [74, 32, 'floor'],
  // the kitchen: 25 columns right of her feet's centre, so her face is in the slit and not behind the door's edge (2026-12-22)
  her_lean_kitchen_1: [116, 672, 'floor'], her_lean_kitchen_2: [82, 744, 'floor'], her_lean_kitchen_3: [72, 680, 'floor'],
  her_lean_kitchen_tell: [75, 667, 'floor'], her_lean_kitchen_spotted: [75, 671, 'floor'], her_lean_kitchen_focus: [239, 515, 'head'],
  her_lean_kitchen_tell_empty: [75, 666, 'floor'], her_lean_kitchen_spotted_empty: [79, 671, 'floor'],   // no mug yet: she waits or reaches (batch 6)
  her_lean_mask_1: [40, 167, 'floor'], her_lean_mask_2: [24, 167, 'floor'], her_lean_mask_3: [22, 167, 'floor'],
  her_lean_mask_tell: [36, 167, 'floor'], her_lean_mask_spotted: [22, 167, 'floor'], her_lean_mask_focus: [58, 14, 'frame'],
  // batch 4 (0.259.0): the routine standing in the sheet mask's slot (her feet's centre); its focus cut 9.3 u up her (340 of 492 rows)
  her_lean_mirror_brush: [23, 204, 'floor'], her_lean_mirror_creme: [23, 204, 'floor'], her_lean_mirror_bun: [27, 204, 'floor'],
  her_lean_mirror_tell: [23, 204, 'floor'], her_lean_mirror_spotted: [23, 204, 'floor'], her_lean_mirror_focus: [51, 9.3, 'frame'],
  // the bath ('rim'): that column on her, that row (the foam's flat bottom edge) one pixel under the tub's near rim, behind it
  her_lean_bath_1: [61, 138, 'rim'], her_lean_bath_tell: [61, 138, 'rim'], her_lean_bath_spotted: [61, 138, 'rim'], her_lean_bath_focus: [147, 332, 'rim'],
};

/** Her at the kitchen counter in the webcam's crack, one per lean stage: [the column between her soles, the soles' row] (tools/art/her_kitchen_far.py). */
export const HALL_KITCHEN = [{ id: 'her_hall_kitchen_1', feet: [16, 72] }, { id: 'her_hall_kitchen_2', feet: [11, 79] }, { id: 'her_hall_kitchen_3', feet: [9, 73] }] as const;

/** Her questions, the lean-in (batch 3, 0.252.0, #356): five whole pictures, 220 or 248 x 330, their right and bottom edges the frame's
 *  (anchored to the frame's bottom right). Each face carries its own gesture. */
export const LEANIN_FACES = ['smile', 'blush', 'wink', 'pout', 'neutral'] as const;
export type LeaninFace = typeof LEANIN_FACES[number];
export const leaninSpriteId = (f: LeaninFace) => `her_leanin_${f}`;
/** Which picture (view only, read from systems/lap.ts's state): smile while she arrives and asks with no sweet answer yet, blush after
 *  one sweet, wink after two; pout after a meh or rude answer and when she leaves with "Fine. Enjoy your report."; neutral when she leaves
 *  with "Okay, nerd. Have fun.". Leaving after two sweet answers ("Love you!") keeps the wink. */
export function leaninFace(l: { stage: string; sweet: number; face: string }): LeaninFace {
  if (l.stage === 'leave') return l.face === 'pout' ? 'pout' : l.face === 'neutral' ? 'neutral' : 'wink';   // lap.ts leave(): pout with "Fine.", neutral with "Okay, nerd.", blush with "Love you!"
  if (l.stage === 'react' && l.face === 'pout') return 'pout';
  return l.sweet >= 2 ? 'wink' : l.sweet === 1 ? 'blush' : 'smile';
}

/** The lap sit (batch 3, 0.253.0, #357): Paweł's composition, her beside him with her arm round his neck. Four faces, 148 x 266 each: the
 *  webcam view at grid size (the door canvas halved), her place baked in; drawn raw over him. And the back of her head over the battle,
 *  640 x 360, the whole frame (her crown at 212, 94; nothing left of x 148: lapOver's left third). */
export const LAP_FACES = ['smile', 'blush', 'pout', 'wink'] as const;
export type LapFace = typeof LAP_FACES[number];
export const lapSpriteId = (f: LapFace) => `her_lap_${f}`;
export const LAP_BACK = 'her_lap_back';
/** Her face on your lap (the code-drawn her's rule, ui/door.ts): she has the mouse, wink; the last answer sweet, blush; rude, pout; else smile. */
export const lapFace = (mouse: boolean, last: number): LapFace => (mouse ? 'wink' : last === 0 ? 'blush' : last === 2 ? 'pout' : 'smile');
/** The lap sit lit by the monitor (0.256.0): each face at 4 baked light levels, L0 darkest .. L3 brightest, the same 148 x 266 and
 *  placement as `her_lap_<face>`. A set shows only whole (all 16); without it the plain faces, then the code-drawn lap. */
export const LAP_LEVELS = [0, 1, 2, 3] as const;
export const lapLightId = (f: LapFace, level: number) => `her_lap_${f}_L${level}`;
export const LAP_LIGHT_IDS = LAP_FACES.flatMap(f => LAP_LEVELS.map(l => lapLightId(f, l)));

/** The fakeouts (#527; claude/loot-night-fakeouts.md). A: on its night every couch frame is A1 (its close-up for the focus) and spotted
 *  is A2. D: the tease's escalation pose is D1, the reveal D2. Without all of a fakeout's pictures it doesn't play. */
export const FAKE_A = { frame: 'her_lean_fakea_1', focus: 'her_lean_fakea_focus', spotted: 'her_lean_fakea_spotted' } as const;
export const FAKE_A_FILES = Object.values(FAKE_A);
/** The drop beat (E4, #537; tools/art/eclipse_pass.py): the three pictures share one origin, so her head stays put as they step. All
 *  three loaded, or the built tease's poses play. */
export const BEAT_DOOR = { call: 'her_eclipse_call', smile: 'her_eclipse_smile', warm: 'her_eclipse_final_warm' } as const;
/** Not looked at (#541): her pout, on the same origin; without it the calling picture stays. Then, and after the toast, she walks away in
 *  the same clothes (the leave beat, ui/door.ts); without it the door shuts at once. */
export const BEAT_POUT = 'her_eclipse_pout', BEAT_LEAVE = 'her_eclipse_leaving';
export const BEAT_CG = 'eclipse_cg';
export const FAKE_DOOR = { peek: 'her_fake_peek', jump: 'her_fake_jump' } as const;
/** D1's cut edge (column 102, the slab's left edge) on the doorway's right edge, grid x 120, as peek_around's; its fingers (columns
 *  102 to 105) draw over the frame. D2's canvas is 117 wide, her standing foot's centre on column 59 (the usual feet column is 53). */
export const FAKE_PEEK_X = 120 - 102, FAKE_JUMP_FEET = 59;
