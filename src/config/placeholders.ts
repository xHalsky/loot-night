// Placeholder art never ships publicly (#256, 6.3c). A placeholder is a stand-in made by the fake pass (tools/art/fakepass.py)
// from an AI image Paweł used to test a direction. Each lives under src/assets/**/placeholder/ and is listed here with the
// file the final, hand-made art goes to (the same name under own/, at native size, already in the palette). The game draws
// the own/ file when it exists and the placeholder when it does not.
//   - a playtest build may carry placeholders; the title's version line then says "placeholder art"
//   - `npm run build:release` FAILS while a listed asset has no own/ file, and names each one (vite.config.ts, placeholderGuard);
//     an asset marked `parked` belongs to a still no trigger plays now, so the release does not wait for its own/ file (and the
//     title's version line does not count it); the release still loads its stand-in as nothing. Un-parking it (delete `parked`)
//     is part of building the trigger.
//   - a placeholder never appears on the Steam page, in screenshots, a trailer, a demo or a festival build
export interface PlaceholderArt { id: string; what: string; placeholder: string; own: string; parked?: string }
export const PLACEHOLDER_ART: PlaceholderArt[] = [
  { id: 'gaoler_thrown_out', what: "the Gaoler's thrown-out still (6.3)", placeholder: 'src/assets/scenes/placeholder/gaoler_thrown_out.png', own: 'src/assets/scenes/own/gaoler_thrown_out.png' },
  { id: 'gaoler_dead', what: "the Gaoler's first-kill still (6.5)", placeholder: 'src/assets/scenes/placeholder/gaoler_dead.png', own: 'src/assets/scenes/own/gaoler_dead.png' },
  { id: 'the_fall', what: 'the premise still (parked: out of the game until W7, the first descent to floor 6)', parked: 'W7', placeholder: 'src/assets/scenes/placeholder/the_fall.png', own: 'src/assets/scenes/own/the_fall.png' },
];
/** The listed assets whose own/ file is missing under `root` (the repo's root; the test points it elsewhere). A parked one is
 *  not asked for: nothing in the game plays it. */
export function missingOwnArt(exists: (path: string) => boolean, root = '.'): PlaceholderArt[] { return PLACEHOLDER_ART.filter(a => !a.parked && !exists(`${root}/${a.own}`)); }
declare const __PLACEHOLDER_ART__: string[] | undefined;
/** The ids of the placeholders this build carries (the build defines it; under tsx nothing does, so none). */
export const PLACEHOLDERS_IN_BUILD: string[] = typeof __PLACEHOLDER_ART__ !== 'undefined' ? __PLACEHOLDER_ART__ : [];
/** The title's version line: the version, and "placeholder art" while the build carries any. */
export const versionLine = (version: string, inBuild: string[] = PLACEHOLDERS_IN_BUILD) => (inBuild.length ? `${version} · placeholder art` : version);
