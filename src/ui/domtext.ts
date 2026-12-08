import { layout, textCanvas, faceInfo } from '../text/atlas';

// The few things on screen that are DOM, not the renderer's canvases (the dev panel, the old tooltip box, the drag ghost's
// label, the testers' Skip intro), have their words drawn by the atlas too (#247): every text node becomes one little
// canvas per word, cut from the baked faces, so no browser font and no browser text rasterizing is left anywhere.
// A canvas inside #stageTop is shown by present() on whole grid pixels, like the renderer's own (ui/present.ts), and
// the DOM keeps it only for layout and the pointer. The space between words is a margin of the face's own space advance.
// A face has no ◆ ▲ ▼ → ♥: those draw as the placeholder box (dev and release alike), see docs/design/screen.md.

const cache = new Map<string, HTMLCanvasElement>();
const weight = (cs: CSSStyleDeclaration) => (Number(cs.fontWeight) >= 600 || cs.fontWeight === 'bold');

/** Replace every text node under root by atlas-drawn word canvases. `face` is the regular face, bold text gets Silkscreen Bold. */
export function atlasize(root: HTMLElement, face = 'tiny') {
  root.style.fontSize = '0';
  const sp = layout(face, ' ').w || 3;
  const nodes: Text[] = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) nodes.push(n as Text);
  for (const t of nodes) {
    const s = t.data, p = t.parentElement!;
    if (!s.trim()) { t.remove(); continue; }
    const cs = getComputedStyle(p), f = weight(cs) && faceInfo('silkb') ? 'silkb' : face, color = cs.color;
    const words = s.trim().split(/\s+/), frag = document.createDocumentFragment();
    words.forEach((word, i) => {
      const key = f + '|' + color + '|' + word;
      let src = cache.get(key); if (!src) { src = textCanvas(f, word, color); cache.set(key, src); }
      const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
      c.getContext('2d')!.drawImage(src, 0, 0);
      c.className = 'pxt'; c.setAttribute('role', 'text'); c.setAttribute('aria-label', word);
      c.style.width = c.width * 2 + 'px'; c.style.height = c.height * 2 + 'px';
      if (i === 0 && /^\s/.test(s)) c.style.marginLeft = sp * 2 + 'px';
      if (i < words.length - 1 || /\s$/.test(s)) c.style.marginRight = sp * 2 + 'px';
      frag.appendChild(c);
    });
    t.replaceWith(frag);
  }
}
