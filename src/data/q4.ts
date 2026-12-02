// Q4, the Excel clicker (#182 to #186; design-archive-0.158:design/q4, claude/loot-night-q4-handoff.md): the job titles, the macros' names
// and what each does, the stamps, and the sheet's layout (the same numbers as render/page/q4.js, which draws it; the
// particles start from these boxes). The money numbers are in tuning.ts.

export const Q4_TITLES = ['Intern', 'Junior Analyst', 'Analyst', 'Senior Analyst', 'Team Lead', 'Manager', 'Director'];
export const Q4_SHORT = ['Intern', 'Jr. Analyst', 'Analyst', 'Sr. Analyst', 'Team Lead', 'Manager', 'Director'];
export type MacroId = 'intern' | 'vlookup' | 'autosum' | 'condfmt' | 'pivotm' | 'pq';
/** All six, in the pane's order (each in its own row). */
export const MACROS: { id: MacroId; name: string; fx: string }[] = [
  { id: 'intern', name: 'Intern', fx: 'Types a cell every 2 s' },
  { id: 'vlookup', name: 'VLOOKUP', fx: 'Cells pay +25%' },
  { id: 'autosum', name: 'AutoSum', fx: 'Sums and saves' },
  { id: 'condfmt', name: 'Conditional Formatting', fx: 'Better stamps' },
  { id: 'pivotm', name: 'Pivot macro', fx: 'Spins the Pivot' },
  { id: 'pq', name: 'Power Query', fx: 'Macros earn x2' },
];
export type Q4StampId = 'none' | 'CHECKED' | 'TIDY' | 'BALANCED' | 'AUDIT-PROOF';
/** The ladder, worst first (the odds and pay are tuning.ts's Q4_STAMPS). */
export const Q4_LADDER: Q4StampId[] = ['none', 'CHECKED', 'TIDY', 'BALANCED', 'AUDIT-PROOF'];
export const Q4_MON = ['Oct', 'Nov', 'Dec'];
/** What a promotion's mail says is new, by title. */
export const Q4_UNLOCKS = ['', 'New on your toolbar: Sort and Fill Down (Ctrl+D). And you can hire an Intern.', 'New on your toolbar: PivotTable. New macro: VLOOKUP.',
  'New macros: AutoSum, Conditional Formatting and the Pivot macro.', 'Your team is proud of you.', 'New macro: Power Query.', 'The corner office is yours.'];

// ---- the sheet's layout, in the game screen's px (474 x 232): 12 rows of 12 px from y 64
export const q4Y = (r: number) => 64 + (r - 1) * 12;
/** Cell i (0..14): B2 to B6, C2 to C6, D2 to D6. */
export const q4CellBox = (i: number) => [60 + Math.floor(i / 5) * 52, q4Y(2 + (i % 5)), 52, 12] as const;
export const q4TotBox = (c: number) => [60 + c * 52, q4Y(7), 52, 12] as const;
export const q4RevBox = (c: number) => [60 + c * 52, q4Y(8), 52, 12] as const;
export const q4BuyBox = (k: number) => [407, q4Y(7 + k) + 1, 64, 10] as const;
export const Q4_MAIL_BOX = [102, 44, 270, 162] as const;
export const q4Addr = (i: number) => 'BCD'[Math.floor(i / 5)] + (2 + (i % 5));
/** A cell's sales figure, three digits (a key a digit, Paweł, 0.122.0): the same for a sheet and a cell every time. */
export function q4Val(sheet: number, i: number): number { return 100 + Math.floor(hash3(i + 1, sheet + 3, 77) * 900); }
// render/page/engine.js's hash, so a sheet reads the same numbers as the reference page
function hash3(x: number, y: number, s: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
