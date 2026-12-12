import { layout } from '../text/atlas';

// The drink's end verdict (#412): its lines start at VERDICT_X in the scene and wrap by words so none runs past VERDICT_RIGHT, which clears
// the IN YOU glass and its HALF and FULL names (render/page/ebreak.js drawInYou: the glass's frame from the scene's width - 33, the names and
// the check to about 7 px further left). Words unchanged. test/verdict.ts checks the longest case.
export const VERDICT_X = 136, VERDICT_RIGHT = 392 - 66;
export const VERDICT_MAX_W = VERDICT_RIGHT - VERDICT_X;
/** A line of the verdict cut into lines that fit (the atlas's tiny face). */
export function verdictWrap(line: string, maxW = VERDICT_MAX_W): string[] {
  if (!line) return [];
  // too long: break after the score's sentence first ("TRICK POUR 25,000: GOBLIN MODE." / its bonuses), then by words
  const dot = line.indexOf('. ');
  if (layout('tiny', line).w > maxW && dot > 0) return [...verdictWrap(line.slice(0, dot + 1), maxW), ...verdictWrap(line.slice(dot + 2), maxW)];
  const out: string[] = []; let cur = '';
  for (const w of line.split(' ')) { const t = cur ? cur + ' ' + w : w; if (cur && layout('tiny', t).w > maxW) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur);
  return out;
}
