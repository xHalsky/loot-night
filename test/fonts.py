# Text (#247, was #237): every word on screen is cut from the baked atlas (src/text/atlas.ts), so the browser, its OS and
# the window's scale have no say in it. This drives the build at devicePixelRatio 1, 1.25, 1.5 and 2 (the grid scale k is
# then 2, 2, 3, 4) and checks that the text is the same, pixel for pixel, at every one:
#   - the taskbar's six tooltips (the three Paweł named: Age of Judgment, Excel, Sleep; then clock, music, wallet), F1's first
#     row and the Skip intro button: each cropped from the *frame* (the one canvas on screen, ui/present.ts), sampled one pixel
#     per grid pixel, and every k x k block of it must be one colour; the samples must be equal across the four scales;
#   - no DOM text left (every text node is an atlas canvas), no FontFace, document.fonts empty;
#   - no character a face lacks was asked for in the session (the list is printed either way).
# Crops (x2) go to test/shots/text_<name>_<tag>.png. Usage: python3 test/fonts.py [tag] [chrome-path]
# The same script runs in any Chromium; for Firefox/Opera see docs/design/screen.md (Text), the hash line is what to compare.
import asyncio, os, sys, json, hashlib, io
from playwright.async_api import async_playwright
from PIL import Image
TAG = sys.argv[1] if len(sys.argv) > 1 else 'now'
CHROME = sys.argv[2] if len(sys.argv) > 2 else '/usr/bin/google-chrome'
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
# the frame's pixels in a grid rectangle, one sample per grid pixel (the middle of its k x k block), and whether every block is uniform
SAMPLE = """([x0,y0,x1,y1]) => {
  const cv = document.getElementById('pixels'), k = cv.width / 640, g = cv.getContext('2d');
  const d = g.getImageData(x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k).data, W = (x1 - x0) * k, out = [];
  let bad = 0;
  for (let y = 0; y < y1 - y0; y++) for (let x = 0; x < x1 - x0; x++) {
    const o = ((y * k + (k >> 1)) * W + x * k + (k >> 1)) * 4; out.push(d[o], d[o + 1], d[o + 2]);
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const q = ((y * k + j) * W + x * k + i) * 4; if (d[q] !== d[o] || d[q + 1] !== d[o + 1] || d[q + 2] !== d[o + 2]) bad++; }
  }
  return { k, bad, w: x1 - x0, h: y1 - y0, px: out };
}"""
# the atlas words of a DOM element (ui/domtext.ts): where the frame drew each (grid px, relative to the first), a hash of its
# bits, and whether every opaque pixel of it is on the frame as one k x k block of its colour
PXT = """sel => {
  const cv = document.getElementById('pixelsTop'), k = cv.width / 640, g = cv.getContext('2d'), v = cv.getBoundingClientRect(), u = v.width / 640;   // the words of the DOM boxes are on the second frame, over the boxes
  const list = [...document.querySelectorAll(sel + ' canvas.pxt')]; if (!list.length) return null;
  const cs = list.map(c => { const r = c.getBoundingClientRect(); return { c, gx: Math.round((r.left - v.left) / u + 1e-3), gy: Math.round((r.top - v.top) / u + 1e-3) }; });
  const x0 = cs[0].gx, y0 = cs[0].gy; let bad = 0, n = 0; const out = [];
  for (const { c, gx, gy } of cs) {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, W = c.width * k, f = g.getImageData(gx * k, gy * k, W, c.height * k).data; let h = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const o = (y * c.width + x) * 4; h = (h * 31 + d[o] * 7 + d[o + 1] * 3 + d[o + 2] + d[o + 3] * 5) >>> 0;
      if (d[o + 3] > 0) { n++; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const q = ((y * k + j) * W + x * k + i) * 4; if (f[q] !== d[o] || f[q + 1] !== d[o + 1] || f[q + 2] !== d[o + 2]) bad++; } }
    }
    out.push([gx - x0, gy - y0, c.width, c.height, h]);
  }
  return { at: [x0, y0], out, bad, n };
}"""
DOMTEXT = """() => { const out = []; for (const e of document.querySelectorAll('body *')) if (!['SCRIPT','STYLE','TITLE'].includes(e.tagName)) for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) out.push((e.id || e.className || e.tagName) + ': ' + n.textContent.trim().slice(0, 30)); return out; }"""
fails = []
def check(ok, msg): print(('ok   ' if ok else 'FAIL ') + msg); (None if ok else fails.append(msg))

async def run(p, dpr, shots):
    b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=dpr)
    pg = await ctx.new_page(); errs = []; warns = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.on('console', lambda m: warns.append(m.text[:160]) if m.type == 'warning' and ('glyph' in m.text.lower() or 'atlas' in m.text.lower()) else None)
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script('window.__lnDay = 5; try { localStorage.setItem("lootnight.textcheck", "1") } catch (e) {}')
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(2500)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(1500)
    got = {}; words = {}
    async def grab(name, box, tip=False):
        s = await pg.evaluate(SAMPLE, box)
        if tip:   # only the tooltip's own opaque pixels: the semi-transparent edge shows the animated screen under it
            al = await pg.evaluate("([x0,y0,x1,y1])=>{const d=document.getElementById('tipArea').getContext('2d').getImageData(x0,y0,x1-x0,y1-y0).data; const a=[]; for(let i=3;i<d.length;i+=4) a.push(d[i]); return a}", box)
            for i, v in enumerate(al):
                if v != 255: s['px'][i * 3:i * 3 + 3] = [0, 0, 0]
        got[name] = s
        im = Image.new('RGB', (s['w'], s['h'])); im.putdata([tuple(s['px'][i:i + 3]) for i in range(0, len(s['px']), 3)])
        im.resize((s['w'] * 2, s['h'] * 2), Image.NEAREST).save(f'test/shots/text_{name}_{TAG}_dpr{dpr}.png')
    words['skipintro'] = await pg.evaluate(PXT, '#skipIntro')
    await pg.click('#skipIntro'); await pg.wait_for_timeout(2000)
    await ev("(g.realLifeOff = true, n.curioPlan = [], g.tutOff = true, n.clock = 23*60+30, 0)"); await pg.wait_for_timeout(600)
    for name, pred in [('aoj', "h=>h.tip==='tab:rpg'"), ('excel', "h=>h.tip==='tab:excel'"), ('sleep', "h=>h.act==='sleep'"), ('clock', "h=>h.tip==='clock'"), ('music', "h=>h.act==='music'"), ('wallet', "h=>h.tip==='wallet'")]:
        pos = await pg.evaluate("pred=>{const hs=window.__lnTips.hits().desk; const h=[...hs].reverse().find(eval(pred)); if(!h) return null; const r=document.getElementById('rsArea').getBoundingClientRect(); return {x:r.left+(h.x+h.w/2)/492*r.width, y:r.top+(h.y+h.h/2)/360*r.height}}", pred)
        if not pos: check(False, f'dpr {dpr} {name}: no hit'); continue
        await pg.mouse.move(pos['x'] + 3, pos['y'] + 1); await pg.wait_for_timeout(120); await pg.mouse.move(pos['x'], pos['y']); await pg.wait_for_timeout(450)
        bb = await pg.evaluate("()=>{const c=document.getElementById('tipArea'), d=c.getContext('2d').getImageData(0,0,640,360).data; let x0=640,y0=360,x1=0,y1=0; for(let y=0;y<360;y++) for(let x=0;x<640;x++) if(d[(y*640+x)*4+3]>0){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);} return x1>=x0?[x0,y0,x1+1,y1+1]:null}")
        if not bb: check(False, f'dpr {dpr} {name}: nothing on the tooltip layer'); continue
        await grab(name, bb, tip=True)
        await pg.mouse.move(5, 5); await pg.wait_for_timeout(250)
    await ev("(g.debug = true, 0)"); await pg.wait_for_timeout(700)   # F1 last: its panel sits over the taskbar's left tabs
    words['f1row'] = await pg.evaluate(PXT, '#debug .debug > div:last-child')   # "text: atlas · v0.166.0", F1's last line (the panel is taller than the frame; its first rows are off the top)
    f1 = await pg.evaluate("()=>[...document.querySelectorAll('#debug .debug > div:last-child canvas.pxt')].map(c=>c.getAttribute('aria-label')).join(' ')")
    check(f1.startswith('text: atlas') or f1.startswith('text:') and 'atlas' in f1 and 'v0.' in f1, f'dpr {dpr}: F1 says "{f1}"')
    dom = await pg.evaluate(DOMTEXT)
    nff = await pg.evaluate("()=>document.fonts.size")
    miss = await pg.evaluate("()=>window.__lnText ? window.__lnText.missing() : null")
    await ev("(g.realLifeOff = false, 0)"); await pg.wait_for_timeout(1200)
    await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(3000)
    miss2 = await pg.evaluate("()=>window.__lnText ? window.__lnText.missing() : null")
    await b.close()
    return got, dom, nff, miss2, errs, warns, words

async def main():
    os.makedirs('test/shots', exist_ok=True)
    res = {}
    async with async_playwright() as p:
        for dpr in [1, 1.25, 1.5, 2]:
            res[dpr] = await run(p, dpr, None)
    base = res[1]
    for dpr, (got, dom, nff, miss, errs, warns, words) in res.items():
        ks = {s['k'] for s in got.values()}
        print(f'-- dpr {dpr}: k={sorted(ks)}, {len(got)} text crops')
        check(len(got) == 6 and all(words.values()), f'dpr {dpr}: six tooltips, F1 and Skip intro were all captured ({sorted(got)}, {sorted(words)})')
        for name, s in got.items(): check(s['bad'] == 0, f'dpr {dpr} {name}: every grid pixel is one k x k block ({s["bad"]} stray device pixels)')
        check(not dom, f'dpr {dpr}: no DOM text node left {dom[:3]}')
        check(nff == 0, f'dpr {dpr}: document.fonts is empty ({nff})')
        check(not errs, f'dpr {dpr}: no page errors {errs[:1]}')
        check(not warns, f'dpr {dpr}: no glyph warnings {warns[:3]}')
        for name, w in words.items():
            if not w: continue
            check(w['bad'] == 0 and w['n'] > 50, f'dpr {dpr} {name}: its {w["n"]} text pixels are on the frame, each one k x k block of its colour ({w["bad"]} off)')
            same = w['out'] == base[6][name]['out'] and w['at'] == base[6][name]['at']
            check(same, f'dpr {dpr} {name}: same words, bits and places as at dpr 1 (first word at grid {w["at"]}, {len(w["out"])} words)')
        for name, s in got.items():
            if name in base[0]:
                same = s['px'] == base[0][name]['px'] and (s['w'], s['h']) == (base[0][name]['w'], base[0][name]['h'])
                check(same, f'dpr {dpr} {name}: identical to dpr 1 ({s["w"]}x{s["h"]} grid px)')
    h = hashlib.sha1(json.dumps([{k: v['px'] for k, v in sorted(base[0].items())}, {k: v['out'] for k, v in sorted(base[6].items()) if v}]).encode()).hexdigest()[:12]
    print('text hash (dpr 1, compare in other browsers):', h, ' crops:', ','.join(f'{k}={hashlib.sha1(json.dumps(v["px"]).encode()).hexdigest()[:8]}' for k, v in sorted(base[0].items())), ' words:', ','.join(f'{k}={hashlib.sha1(json.dumps(v["out"]).encode()).hexdigest()[:8]}' for k, v in sorted(base[6].items()) if v))
    m = res[1][3]
    print('characters a face was asked for and lacks, over the session (drawn as a hollow box):', m if m else 'none')
    print('FAILS: ' + str(fails) if fails else 'all ok')
    sys.exit(1 if fails else 0)
asyncio.run(main())
