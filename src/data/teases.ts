// The big teases (claude/loot-night-big-teases.md): one big picture of her a night, through his eyes. She asks for his hands, and she is the one who
// stops it. Her lines are the design chat's, start values: Paweł rewrites them.
import type { ProLine } from './prologue';
export * from './zipPath.gen';
/** Monday's goodnight text, with the photo (`goodnight`, sceneArt.ts SELFIE_ART), whatever her Mood: the second when it is red. */
export const GOODNIGHT_LINE = "Your side's cold.";
export const GOODNIGHT_LINE_RED = "Still mad. Your side's cold anyway.";
/** Monday's opener, before the couch: the zip's two pictures, its pull and its teeth, then the tee. Without all five (a release build) the opener starts on the couch. */
export const ZIP_ART = { closed: 'tease_zip_closed', open: 'tease_zip_open', pull: 'tease_zip_pull', teeth: 'tease_zip_teeth', tee: 'tease_tee' } as const;
/** Where the picture sits on the 640 x 360, inside the scene frame (tease.js). */
export const TEASE_ART = { x: 17, y: 15 };
export const ZIP_PLATE = 'Bedroom 19:58';
export const ZIP_ASK: ProLine = { who: 'Jessie', line: "Unzip me? I've been in this thing since eight." };
export const ZIP_CAREFUL: ProLine = { who: 'Jessie', line: 'Careful.' };
export const ZIP_FAR: ProLine = { who: 'Jessie', line: "That's far enough. The rest is after nine." };
export const TEE_LINE: ProLine = { who: 'Jessie', line: 'Stop staring. Couch.' };

/** The desk teases (§6e, #602): the day, the framings (each a new cut of the full-size picture, closer), her words. `ask`: what she says first (his hand counts from
 *  the last one on), `won` when he goes all the way, `lost` when it breaks off or he leaves her waiting, `after`: the note in the log. `box`: where her words sit, clear of her face. */
export type DeskTease = 'mouse' | 'kiss' | 'legs';
export const DESK_TEASES: Record<DeskTease, { day: number; pics: string[]; ask: string[]; won: string; lost: string; after: string; box: { x: number; y: number } }> = {
  mouse: { day: 1, pics: ['tease_mouse_1', 'tease_mouse_2', 'tease_mouse_3'], ask: ['Looking for this?', 'Come and get it.'], won: 'You only had to ask.', lost: 'Fine. Raid, then.', after: 'She gave your mouse back.', box: { x: 422, y: 34 } },
  kiss: { day: 2, pics: ['tease_kiss_1', 'tease_kiss_2', 'tease_kiss_3'], ask: ['Hold still.'], won: "Now you can't focus. Good.", lost: 'Missed your chance.', after: 'She kissed you.', box: { x: 422, y: 282 } },
  legs: { day: 3, pics: ['tease_legs'], ask: ["They're cold. Fix it."], won: "Higher and you're logging off.", lost: 'Still cold.', after: 'Her legs are warm.', box: { x: 192, y: 34 } },
};
/** Her knee, in the picture's own pixels: where his hand goes on Thursday. */
export const TEASE_KNEE = { x: 236, y: 148, rx: 34, ry: 22 };
/** Friday's come to bed (#603): over the whole screen with the built answer on it. */
export const BED_PIC = 'tease_bed';
