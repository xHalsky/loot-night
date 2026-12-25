// The big teases (claude/loot-night-big-teases.md): one big picture of her a night, through his eyes. She asks for his hands, and she is the one who
// stops it. Her lines are the design chat's, start values: Paweł rewrites them.
import type { ProLine } from './prologue';
import { CLASP_LINES, CLASP_PICS } from './clasp';
export * from './zipPath.gen';
/** Monday's goodnight text, with the photo (`goodnight`, sceneArt.ts SELFIE_ART), whatever her Mood: the second when it is red. */
export const GOODNIGHT_LINE = "Your side's cold.";
export const GOODNIGHT_LINE_RED = "Still mad. Your side's cold anyway.";
/** Monday's opener, before the couch: the zip's three pictures and its pull, then the tee. Without all five (a release build) the opener starts on the couch. */
export const ZIP_ART = { closed: 'tease_zip_closed', waist: 'tease_zip_waist', low: 'tease_zip_low', pull: 'tease_zip_pull', tee: 'tease_tee' } as const;
/** She comes home (claude/loot-night-intro.md, #615): the hallway's two pictures, in front of the zip; the caption over the black, their plate, her lines. */
export const INTRO_ART = { shoes: 'intro_shoes', ask: 'intro_ask' } as const;
export const INTRO_CAPTION = 'Monday, 19:50';
export const INTRO_PLATE = 'Hallway 19:50';
export const INTRO_LINES: Record<'home' | 'shoes' | 'ask', ProLine> = {
  home: { who: 'Jessie', line: "Babe? I'm home." },
  shoes: { who: 'Jessie', line: 'Never let me buy these again.' },
  ask: { who: 'Jessie', line: 'Help me out of this dress?' },
};
/** The den (#617), between the couch and the desk: the room without its light, and what stands in front of the light (tools/art/den_pass.py). */
export const DEN_ART = { room: 'intro_den', mask: 'intro_den_mask' } as const;
/** Where the picture sits on the 640 x 360, inside the scene frame (tease.js). */
export const TEASE_ART = { x: 17, y: 15 };
export const ZIP_PLATE = 'Bedroom 19:58';
export const ZIP_ASK: ProLine = { who: 'Jessie', line: "I've been in this thing since eight." };
export const ZIP_CAREFUL: ProLine = { who: 'Jessie', line: 'Careful.' };
export const ZIP_FAR: ProLine = { who: 'Jessie', line: "That's far enough. The rest is after nine." };
export const TEE_LINE: ProLine = { who: 'Jessie', line: 'Stop staring. Couch.' };

/** The desk teases (§6e, #602): the day, the framings (each a new cut of the full-size picture, closer), her words. `ask`: what she says first (his hand counts from
 *  the last one on), `won` when he goes all the way, `lost` when it breaks off or he leaves her waiting, `after`: the note in the log. `box`: where her words sit, clear of her face. */
export type DeskTease = 'mouse' | 'kiss' | 'legs' | 'clasp';
export const DESK_TEASES: Record<DeskTease, { day: number; pics: string[]; ask: string[]; won: string; lost: string; after: string; box: { x: number; y: number } }> = {
  mouse: { day: 1, pics: ['tease_mouse_1', 'tease_mouse_2', 'tease_mouse_3'], ask: ['Looking for this?', 'Come and get it.'], won: 'You only had to ask.', lost: 'Fine. Raid, then.', after: 'She gave your mouse back.', box: { x: 422, y: 34 } },
  kiss: { day: 2, pics: ['tease_kiss_1', 'tease_kiss_2', 'tease_kiss_3'], ask: ['Hold still.'], won: "Now you can't focus. Good.", lost: 'Missed your chance.', after: 'She kissed you.', box: { x: 422, y: 282 } },
  legs: { day: 3, pics: ['tease_legs'], ask: ["They're cold. Fix it."], won: "Higher and you're logging off.", lost: 'Still cold.', after: 'Her legs are warm.', box: { x: 192, y: 34 } },
  clasp: { day: 4, pics: CLASP_PICS, ask: [...CLASP_LINES.ask], won: CLASP_LINES.back[0], lost: "Fine. I'll sleep in it.", after: 'She kept your T-shirt.', box: { x: 422, y: 34 } },   // Friday (#631): a scene of its own under the same rules (systems/clasp.ts)
};
/** Her knee, in the picture's own pixels: where his hand goes on Thursday. */
export const TEASE_KNEE = { x: 236, y: 148, rx: 34, ry: 22 };
/** Friday's come to bed (#603): over the whole screen with the built answer on it. */
export const BED_PIC = 'tease_bed';
