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
