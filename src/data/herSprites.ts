// Her placeholder sprites (0.238.0, #338; docs/design/her-sprites.md). AI direction tests Paweł generated from one character
// sheet, for the playtests only: he redraws every one (src/assets/her/own/<id>.png wins with no code change). They are drawn RAW
// in their own shared 24 colours (HER_SPRITE_PAL), never through her panel's dither to her 16, and never in a release build:
// each is in config/placeholders.ts (PLACEHOLDER_ART, AI_PLACEHOLDERS) with the code-drawn her as its fallback.

/** The 24 colours every one of her sprites is painted in (taken from the sprites themselves; the polaroid precedent). */
export const HER_SPRITE_PAL = ['#101012', '#18171c', '#1f1f23', '#26272a', '#40312b', '#343438', '#46484b', '#61453b', '#815b4e', '#707074',
  '#a16d5d', '#ab8671', '#909298', '#c5826f', '#cf937b', '#e59f84', '#e1a78c', '#b0b6be', '#d6b58f', '#f1b192', '#f5b899', '#f5bd9e', '#d1d4da', '#f1f2f6'];

/** The doorway poses (batch 1). `leaving` and `leaving_2` failed (front views); batch 3's `leaving` (her back, a wave) is drawn apart
 *  from this table, for a moment after a visit ends (ui/door.ts, 0.255.0). */
export const DOOR_POSES = ['pink_door', 'tank_door', 'towel_happy', 'stand_neutral', 'stand_smile', 'stand_pout', 'plate', 'tease_lean', 'tease_stretch', 'blown_kiss', 'come_to_bed',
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
export const LEAVE_WEAR: Partial<Record<DoorPose, string>> = { come_to_bed: 'her_leaving_tank', tank_door: 'her_leaving_tank', towel: 'her_leaving_towel', towel_happy: 'her_leaving_towel', pink_door: FAKE_LEAVE };

/** What a doorway visit shows (view only: no rule reads it). The visit's own fields, and how long she has stood in the doorway. */
export interface PoseVisit {
  kind: string; result: string; bed?: boolean; esc?: boolean; tea?: boolean; ask?: string; outfit?: string; lapSit?: boolean;
  pink?: boolean;   // the couch fakeout's night (A), and she comes straight from the couch: the tube top she wears there
  tank?: boolean;   // she comes from yoga or the bedtime bathroom, or he woke her (inTank): the black tank top (#594)
  quip?: { ctx: string; react: { k: number } | null } | null;
  chat?: { react?: unknown; last: number } | null;
}
const BY_ANSWER: DoorPose[] = ['stand_smile', 'stand_neutral', 'hurt', 'stand_pout'];   // sweet, meh, rude, silence (systems/answers.ts)
/** Straight out of the shower or the bath she comes in the towel (Paweł, 2026-12-22): friendly, or annoyed where the tee would pout, look
 *  hurt or suspicious. Not with a snack (she has been in the kitchen) and not back from a cuddle: the cuddle's picture is in the tee. */
const TOWEL_CROSS: DoorPose[] = ['stand_pout', 'hurt', 'suspicious'];
const DRESSED = ['cuddling', 'cuddleGood', 'cuddleMeh'];
/** She wears the black tank top on this visit: straight from yoga or the bedtime bathroom, or out of bed. The door (#594) and the caught picture ask the same. */
export const inTank = (v: { woke?: boolean; from?: string }) => !!v.woke || v.from === 'yoga' || v.from === 'mask' || v.from === 'sleep';
export function doorPose(v: PoseVisit, inFor: number, peekSec: number): DoorPose {
  if (v.ask) return 'towel';   // she asked for a towel or her wine and he ignored it: annoyed
  if (v.pink && !v.lapSit && (v.kind === 'peek' || v.kind === 'chat')) return 'pink_door';   // she checks on him or asks about work, arms crossed; the rest (a snack, a cuddle, the tease, bed) as built
  if (v.tank && !v.lapSit && (v.kind === 'peek' || v.kind === 'chat')) return 'tank_door';   // the same for the tank top (#594), as her caught picture (systems/caughtShot.ts)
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

/** The lean view's activities with a full set: 3 stages, her tell, spotted (yoga and couch batch 1, the kitchen and the sheet
 *  mask batch 2, each activity's tell batch 2: 0.240.0, #341; the mirror routine and the bath batch 4: 0.259.0, #366). */
export const LEAN_SETS = ['yoga', 'couch', 'kitchen', 'mask', 'mirror', 'bath', 'call', 'read'] as const;
export type LeanSet = typeof LEAN_SETS[number];
export const LEAN_FRAMES = ['1', '2', '3', 'tell', 'spotted'] as const;
export type LeanFrame = typeof LEAN_FRAMES[number];
/** Batch 4 (0.259.0, #366): the file a frame shows where it isn't `her_lean_<set>_<frame>`. The mirror routine's stages are named for
 *  what she does (brushing, cream, the bun); the bath: `bath_1` for every stage, its own tell and spotted
 *  (0.408.0). The bedroom (batch 7, #581): the call's two pictures, reading's one, each set its own tell and spotted. */
const LEAN_FILE: Partial<Record<LeanSet, Partial<Record<LeanFrame, string>>>> = {
  mirror: { 1: 'brush', 2: 'creme', 3: 'bun' },
  bath: { 2: '1', 3: '1' },
  call: { 1: 'bed_call_1', 2: 'bed_call_2', 3: 'bed_call_2', tell: 'bed_tell', spotted: 'bed_spotted' },
  read: { 1: 'bed_read', 2: 'bed_read', 3: 'bed_read', tell: 'bed_read_tell', spotted: 'bed_read_spotted' },
};
export const leanSpriteId = (a: LeanSet, f: LeanFrame) => a === 'call' || a === 'read' ? `her_lean_${LEAN_FILE[a]![f]}` : `her_lean_${a}_${LEAN_FILE[a]?.[f] ?? f}`;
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
const nightCoin = (salt: number, day: number, seed: number) => {
  let t = (salt ^ Math.imul(day + 1, 0x9e3779b1) ^ Math.imul(seed | 0, 0x85ebca6b)) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) % 2 === 1;
};
export const bedRoutine = (day: number, seed = 0): 'mask' | 'mirror' => (nightCoin(0x2545f491, day, seed) ? 'mirror' : 'mask');
/** Her slot in the bedroom (the rules' `phone` activity): each night she is on the phone or she reads (#581), the same way: view and sound only. */
export const bedroomPick = (day: number, seed = 0): 'call' | 'read' => (nightCoin(0x6a09e667, day, seed) ? 'read' : 'call');
/** Each lean sprite's anchor (render/page/lean.js leanSprite): [column, row, how], put on her spot in the flat apartment (data/leanFlat.ts).
 *  'floor': that pixel on the point she stands or sits on; 'couch': that row on the couch back's top edge, the rows under it hidden by the
 *  back; 'rim' (the bath): that row on the tub's rim. One size for her in every room: 379 px standing, eyes to chin 24 to 26 px (docs/design/lean-rooms.md, Her size). */
export const LEAN_ANCHOR: Record<string, [number, number, 'floor' | 'couch' | 'rim']> = {
  her_lean_yoga_1: [29, 453, 'floor'], her_lean_yoga_spotted: [79, 393, 'floor'], her_lean_yoga_2: [217, 186, 'floor'], her_lean_yoga_3: [175, 78, 'floor'],
  her_lean_couch_1: [54, 141, 'couch'], her_lean_couch_2: [84, 117, 'floor'], her_lean_couch_3: [86, 182, 'couch'], her_lean_couch_spotted: [49, 142, 'couch'],
  her_lean_yoga_tell: [77, 383, 'floor'], her_lean_couch_tell: [28, 123, 'couch'],
  // the fakeout A (#527), Paweł's two made for this room (2026-12-23), where he put her in it (tools/art/fake_couch_pass.py). A2 is in front of the
  // couch's back, her forearms and the bowl on it: 'floor', nothing cut
  her_lean_fakea_1: [50, 111, 'couch'], her_lean_fakea_tell: [49, 113, 'couch'], her_lean_fakea_spotted: [54, 149, 'floor'],
  // batch 5 (watching her H3, #480): yoga's poses 2, 3 and 5 and a tell for each pose; 'floor' at her hips' column on the mat's row, so a
  // tell sits where its pose does (the dog and the bridge by their feet, at the picture's right edge)
  her_lean_yoga_warrior: [190, 325, 'floor'], her_lean_yoga_tell_warrior: [113, 361, 'floor'],
  her_lean_yoga_dog: [199, 213, 'floor'], her_lean_yoga_tell_dog: [192, 213, 'floor'],
  her_lean_yoga_tell_sit: [211, 185, 'floor'],
  her_lean_yoga_bridge: [185, 133, 'floor'], her_lean_yoga_tell_bridge: [163, 133, 'floor'],
  her_lean_yoga_tell_lie: [178, 78, 'floor'],
  // the kitchen: her feet's centre (the flat apartment, 2026-12-23)
  her_lean_kitchen_1: [80, 381, 'floor'], her_lean_kitchen_2: [63, 439, 'floor'], her_lean_kitchen_3: [55, 386, 'floor'],
  her_lean_kitchen_tell: [57, 379, 'floor'], her_lean_kitchen_spotted: [57, 381, 'floor'],
  her_lean_kitchen_tell_empty: [57, 378, 'floor'], her_lean_kitchen_spotted_empty: [59, 381, 'floor'],   // no mug yet: she waits or reaches (batch 6)
  her_lean_mask_1: [74, 309, 'floor'], her_lean_mask_2: [45, 309, 'floor'], her_lean_mask_3: [41, 309, 'floor'],
  her_lean_mask_tell: [66, 309, 'floor'], her_lean_mask_spotted: [41, 309, 'floor'],
  // batch 4 (0.259.0): the routine standing in the sheet mask's slot (her feet's centre)
  her_lean_mirror_brush: [42, 378, 'floor'], her_lean_mirror_creme: [42, 378, 'floor'], her_lean_mirror_bun: [50, 378, 'floor'],
  her_lean_mirror_tell: [42, 378, 'floor'], her_lean_mirror_spotted: [42, 378, 'floor'],
  // the bath (Paweł's three, 0.408.0): one canvas on the bathroom's own grid (tools/art/bath_flat_pass.py), so they swap without moving her. The
  // tell's leg hangs over the rim, in front of the tub: 'floor', nothing cut
  // the bedroom (batch 7): the call's canvas at (374, 131) in the bedroom, reading's at (336, 164) (tools/art/bed_pass.py); nothing cut
  her_lean_bed_call_1: [53, 310, 'floor'], her_lean_bed_call_2: [53, 310, 'floor'], her_lean_bed_tell: [53, 310, 'floor'], her_lean_bed_spotted: [53, 310, 'floor'],
  her_lean_bed_read: [64, 161, 'floor'], her_lean_bed_read_tell: [64, 161, 'floor'], her_lean_bed_read_spotted: [64, 161, 'floor'],
  her_lean_bath_1: [48, 96, 'rim'], her_lean_bath_tell: [48, 96, 'floor'], her_lean_bath_spotted: [48, 96, 'rim'],
};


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

/** The fakeouts (#527; claude/loot-night-fakeouts.md). A: on its night every couch frame is A1, her tell
 *  A1 with her head turned (#589) and spotted A2. D: the tease's escalation pose is D1, the reveal D2. Without all of a fakeout's pictures it doesn't play. */
export const FAKE_A = { frame: 'her_lean_fakea_1', tell: 'her_lean_fakea_tell', spotted: 'her_lean_fakea_spotted' } as const;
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
