import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { UNCONFIRMED_SOUNDS, missingOwnArt, placeholdersInBuild, PLACEHOLDER_ART, AI_PLACEHOLDERS, carriesBytes } from './src/config/placeholders.ts';

/** The redesign's renderer: the mockup page's modules (src/render/page, in the order of its ORDER file) share one
 *  scope, as they did on the page, so they are concatenated into one module with src/render/facade.js at the end.
 *  The game imports it as 'virtual:pagekit' (types in src/render/pagekit.d.ts). */
/** The scenes of his hands that wait for a night (#634 to #636): dev panel only. A release build has none of them: their code (src/hands, src/render/hands), pictures and sounds load as nothing. */
const HANDS_ENTRY = /[\\/]src[\\/]hands[\\/](index|ui)\.ts$/, HANDS_PAGE = 'src/render/hands';
function pagekit(release: boolean): Plugin {
  const dir = 'src/render/page';
  const files = () => readFileSync(`${dir}/ORDER`, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
  return {
    name: 'pagekit',
    resolveId: (id) => (id === 'virtual:pagekit' ? '\0pagekit' : null),
    load(id) {
      if (id !== '\0pagekit') return null;
      const parts = [...files().map((f) => `${dir}/${f}`), 'src/render/facade.js', ...(release ? [] : readdirSync(HANDS_PAGE).filter((f) => f.endsWith('.js')).sort().map((f) => `${HANDS_PAGE}/${f}`))];
      for (const f of parts) this.addWatchFile(f);
      return parts.map((f) => `// ---- ${f}\n` + readFileSync(f, 'utf8')).join('\n');
    },
    handleHotUpdate({ file, server }) {
      if (file.includes('/src/render/page/') || file.includes(`/${HANDS_PAGE}/`) || file.endsWith('/src/render/facade.js')) {
        const m = server.moduleGraph.getModuleById('\0pagekit');
        if (m) { server.moduleGraph.invalidateModule(m); server.ws.send({ type: 'full-reload' }); }
        return [];
      }
    },
  };
}

/** Placeholder art never ships publicly (#256, 6.3c): the release build stops while a listed placeholder has no own/ file,
 *  and names it. Every other build carries them and says so (the define below, the title's version line).
 *  LN_ART_ROOT points the check at another tree (test/placeholder.ts). */
const artRoot = () => process.env.LN_ART_ROOT || '.';
function placeholderGuard(mode: string): Plugin {
  return {
    name: 'placeholder-guard',
    enforce: 'pre',   // before vite's asset loader, so a placeholder's bytes never reach a release build
    buildStart() {
      const miss = missingOwnArt(existsSync, artRoot());
      if (mode === 'release' && miss.length) this.error(`Release build refused: placeholder art without its own file:\n${miss.map((a) => `  ${a.id}: ${a.what}\n    needs ${a.own} (the final art, native size); the stand-in is ${a.placeholder}`).join('\n')}`);
      const noise = UNCONFIRMED_SOUNDS.filter((a) => !existsSync(`${artRoot()}/${a.own}`));   // and no sound whose licence nobody has confirmed (#617)
      if (mode === 'release' && noise.length) this.error(`Release build refused: sounds with no confirmed licence:\n${noise.map((a) => `  ${a.cue}: ${a.what}\n    needs ${a.own}, or its licence confirmed (UNCONFIRMED_SOUNDS, config/placeholders.ts)`).join('\n')}`);
    },
    // and with every own/ file in, a release still carries no placeholder's bytes: each one loads as nothing (#256, 6.3c)
    // the last line of defence: AI art never ships. Whatever the rest of this guard let through, a release whose finished bundle
    // carries an AI placeholder's bytes is refused (LN_ART_NOBLANK=1 turns the blanking off, so the test can prove this check trips)
    generateBundle(_o, bundle) {
      if (mode !== 'release') return;
      const built = Object.values(bundle).map((c) => (c.type === 'chunk' ? c.code : typeof c.source === 'string' ? c.source : Buffer.from(c.source).toString('latin1'))).join('');
      const leaked = PLACEHOLDER_ART.filter((a) => AI_PLACEHOLDERS.includes(a.id) && existsSync(a.placeholder) && carriesBytes(built, readFileSync(a.placeholder).toString('base64')));
      if (leaked.length) this.error(`Release build refused: AI placeholder art is in the bundle:\n${leaked.map((a) => `  ${a.id}: ${a.placeholder}`).join('\n')}\nAI art never ships. Put the final art in ${leaked.map((a) => a.own).join(', ')}.`);
    },
    load(id) { if (mode === 'release' && /[\\/]config[\\/]handArt\.ts$/.test(id.split('?')[0])) return 'export const HAND_IDS = [], HAND_ART = [];'; if (mode === 'release' && HANDS_ENTRY.test(id.split('?')[0])) return 'export const hands = null, handsUi = null;'; if (mode === 'release' && UNCONFIRMED_SOUNDS.some((a) => id.split('?')[0].endsWith(a.baked))) return 'export default ""'; if (mode === 'release' && process.env.LN_ART_NOBLANK !== '1' && /[\\/]assets[\\/].*[\\/]placeholder[\\/]/.test(id.split('?')[0])) return 'export default ""'; return null; },
  };
}

// `vite build --mode release` (npm run build:release) is the release build: config/build.ts's RELEASE turns the testers'
// tools off (#238). Every other mode is the playtest build.
export default defineConfig(({ mode }) => ({ plugins: [pagekit(mode === 'release'), placeholderGuard(mode), viteSingleFile()], build: { target: 'es2020' }, define: { __RELEASE__: JSON.stringify(mode === 'release'), __PLACEHOLDER_ART__: JSON.stringify(placeholdersInBuild(existsSync, artRoot(), mode === 'release').map((a) => a.id)) } }));
