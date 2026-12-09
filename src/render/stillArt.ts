// The stills' pictures (#256, 6.3 and 6.6): src/assets/scenes/own/<id>.png (Paweł's final art) wins over
// placeholder/<id>.png (the fake pass's stand-in, which a release build never carries: vite.config.ts placeholderGuard).
// Each is at the battle area's native size and already in the palette; the page maps its pixels to palette indices once.
const own = import.meta.glob('../assets/scenes/own/*.png', { eager: true, query: '?inline', import: 'default' }) as Record<string, string>;
const placeholder = import.meta.glob('../assets/scenes/placeholder/*.png', { eager: true, query: '?inline', import: 'default' }) as Record<string, string>;
const byId = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).filter(([, url]) => !!url).map(([p, url]) => [p.split('/').pop()!.replace(/\.png$/, ''), url]));
// her sprites (0.238.0, #338): the same rule, own/ over placeholder/ (data/herSprites.ts)
const herOwn = import.meta.glob('../assets/her/own/*.png', { eager: true, query: '?inline', import: 'default' }) as Record<string, string>;
const herPlaceholder = import.meta.glob('../assets/her/placeholder/*.png', { eager: true, query: '?inline', import: 'default' }) as Record<string, string>;
const URLS: Record<string, string> = { ...byId(placeholder), ...byId(herPlaceholder), ...byId(own), ...byId(herOwn) };
const imgs: Record<string, HTMLImageElement> = {};

/** The still's picture once it has loaded (null until then, or if it has none: the page draws a dark stand-in). */
export function stillImage(id: string): HTMLImageElement | null {
  const url = URLS[id]; if (!url || typeof Image === 'undefined') return null;
  let im = imgs[id];
  if (!im) { im = imgs[id] = new Image(); im.src = url; }
  return im.complete && im.naturalWidth > 0 ? im : null;
}
/** Which stills have a picture, and whose (for the tests). */
export const stillArt = () => Object.fromEntries(Object.keys(URLS).map(id => [id, own[`../assets/scenes/own/${id}.png`] || herOwn[`../assets/her/own/${id}.png`] ? 'own' : 'placeholder']));
/** Every one of these has its picture loaded: a set of sprites shows only whole (a release build, with no placeholder, shows the code-drawn her). */
export const allLoaded = (ids: readonly string[]) => ids.every(id => !!stillImage(id));
