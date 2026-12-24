// The big teases (claude/loot-night-big-teases.md): one big picture of her a night, through his eyes. She asks for his hands, and she is the one who
// stops it. Her lines are the design chat's, start values: Paweł rewrites them.
import type { ProLine } from './prologue';
export * from './zipPath.gen';
/** Monday's goodnight text, with the photo (`goodnight`, sceneArt.ts SELFIE_ART), whatever her Mood: the second when it is red. */
export const GOODNIGHT_LINE = "Your side's cold.";
export const GOODNIGHT_LINE_RED = "Still mad. Your side's cold anyway.";
/** Monday's opener, before the couch: the zip's two pictures and its pull, then the tee. Without all four (a release build) the opener starts on the couch. */
export const ZIP_ART = { closed: 'tease_zip_closed', open: 'tease_zip_open', pull: 'tease_zip_pull', tee: 'tease_tee' } as const;
/** The pull's top row when the zip is all the way down: her waist, where Paweł's open picture has it. */
export const ZIP_END = 299;
export const ZIP_PLATE = 'Bedroom 19:58';
export const ZIP_ASK: ProLine = { who: 'Jessie', line: "Unzip me? I've been in this thing since eight." };
export const ZIP_CAREFUL: ProLine = { who: 'Jessie', line: 'Careful.' };
export const ZIP_FAR: ProLine = { who: 'Jessie', line: "That's far enough. The rest is after nine." };
export const TEE_LINE: ProLine = { who: 'Jessie', line: 'Stop staring. Couch.' };
