# Fonts (#237): the taskbar's tooltips (the three Paweł named: Age of Judgment, Excel, Sleep; then the clock, music, wallet),
# cropped from the frame at 4x (test/shots/fonttip_<name>_<tag>.png, strips fonttips_<tag>.png and _all.png); then, if the build has the hook,
# every text style the renderer uses: its face loaded, drawn at its own size (no partial pixels), no faked bold; and
# no font warnings from the dev check over a short session.  Usage: python3 test/fonts.py [tag]
import asyncio, os, sys, json, base64, io
from playwright.async_api import async_playwright
from PIL import Image
TAG = sys.argv[1] if len(sys.argv) > 1 else 'now'
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
DOMSCAN = """() => {
  const out = {}, loaded = {};
  for (const f of document.fonts) if (f.status === 'loaded') (loaded[f.family.replace(/["']/g, '')] ??= []).push(String(f.weight));
  // the DOM's faces come from Google Fonts at run time (index.html asks for these weights); offline (as here) they don't load
  for (const [fam, ws] of Object.entries({ 'Pixelify Sans': ['400', '600'], Inter: ['400', '600', '700'], 'Patrick Hand': ['400'] })) loaded[fam] ??= ws;
  for (const e of document.querySelectorAll('body *')) {
    if (!['SCRIPT', 'STYLE', 'CANVAS'].includes(e.tagName) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (r.width < 1 || r.height < 1 || cs.visibility !== 'visible' || +cs.opacity === 0) continue;
      let hidden = false; for (let a = e; a; a = a.parentElement) if (getComputedStyle(a).display === 'none') { hidden = true; break; } if (hidden) continue;
      const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), w = cs.fontWeight, st = cs.fontStyle;
      const ws = loaded[fam] || [], ok = ws.some((x) => x.split(' ').map(Number).some((v) => v === +w) || (x.includes(' ') && +x.split(' ')[0] <= +w && +w <= +x.split(' ')[1]));
      const k = `${fam} ${w}${st !== 'normal' ? ' ' + st : ''} ${cs.fontSize}`;
      (out[k] ??= { ok, loaded: ws.join('/'), n: 0, ex: (e.id || e.className || e.tagName) + ': ' + e.textContent.trim().slice(0, 24) }).n++;
    }
  }
  return out;
}"""
fails = []
def check(ok, msg): print(('ok   ' if ok else 'FAIL ') + msg); (None if ok else fails.append(msg))

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs, warns = [], []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: warns.append(m.text[:200]) if m.type == 'warning' and 'font' in m.text.lower() else None)
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 5; try { localStorage.setItem("lootnight.fontcheck", "1") } catch (e) {}')
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        async def dom(label):
            r = await pg.evaluate(DOMSCAN); print(f"  dom {label}: {len(r)} text style(s) visible")
            for k, v in r.items():
                print(f"  dom {label:7} {k:34} x{v['n']:<3} loaded {v['loaded'] or '-':12} {v['ex']}")
                check(v['ok'], f"dom {label}: {k} is a loaded face and weight ({v['ex']})")
        await pg.wait_for_timeout(2500); await dom('title')
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(1500); await dom('intro')
        await pg.click('#skipIntro'); await pg.wait_for_timeout(2000)
        await ev("(g.realLifeOff = true, n.curioPlan = [], g.tutOff = true, n.clock = 23*60+30, 0)"); await pg.wait_for_timeout(500)
        crops = []
        for name, pred in [('aoj', "h=>h.tip==='tab:rpg'"), ('excel', "h=>h.tip==='tab:excel'"), ('sleep', "h=>h.act==='sleep'"), ('clock', "h=>h.tip==='clock'"), ('music', "h=>h.act==='music'"), ('wallet', "h=>h.tip==='wallet'")]:
            pos = await pg.evaluate("pred=>{const hs=window.__lnTips.hits().desk; const h=[...hs].reverse().find(eval(pred)); if(!h) return null; const r=document.getElementById('rsArea').getBoundingClientRect(); return {x:r.left+(h.x+h.w/2)/492*r.width, y:r.top+(h.y+h.h/2)/360*r.height}}", pred)
            if not pos: check(False, f'{name}: no hit'); continue
            await pg.mouse.move(pos['x'] + 3, pos['y'] + 1); await pg.wait_for_timeout(120); await pg.mouse.move(pos['x'], pos['y']); await pg.wait_for_timeout(450)
            t = await pg.evaluate("()=>window.__lnTips.now()"); tip = t['real'] or t['rpg']
            check(bool(tip and tip.get('title')), f'{name}: tooltip "{tip and tip.get("title")}"')
            # the tooltip's box, from its own layer (grid px), and the frame around it (client px, 2 per grid px)
            bb = await pg.evaluate("()=>{const c=document.getElementById('tipArea'), d=c.getContext('2d').getImageData(0,0,640,360).data; let x0=640,y0=360,x1=0,y1=0; for(let y=0;y<360;y++) for(let x=0;x<640;x++) if(d[(y*640+x)*4+3]>0){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);} return x1>=x0?[x0,y0,x1+1,y1+1]:null}")
            if not bb: check(False, f'{name}: nothing on the tooltip layer'); continue
            r = await pg.evaluate("()=>{const r=document.getElementById('tipArea').getBoundingClientRect(); return [r.left,r.top,r.width/640]}")
            x0, y0 = r[0] + (bb[0] - 4) * r[2], r[1] + (bb[1] - 4) * r[2]; w, h = (bb[2] - bb[0] + 8) * r[2], (bb[3] - bb[1] + 8) * r[2]
            raw = await pg.screenshot(clip={'x': x0, 'y': y0, 'width': w, 'height': h})
            im = Image.open(io.BytesIO(raw)).convert('RGB'); c = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
            path = f'test/shots/fonttip_{name}_{TAG}.png'; c.save(path); crops.append(c); print('  wrote', path)
            await pg.mouse.move(5, 5); await pg.wait_for_timeout(250)
        for cs, out in [(crops[:3], f'test/shots/fonttips_{TAG}.png'), (crops, f'test/shots/fonttips_{TAG}_all.png')]:   # the three Paweł named; all the taskbar's
            if not cs: continue
            W = max(c.width for c in cs); H = sum(c.height for c in cs) + 8 * (len(cs) - 1)
            s = Image.new('RGB', (W, H), (20, 16, 28)); y = 0
            for c in cs: s.paste(c, (0, y)); y += c.height + 8
            s.save(out)
        audit = await pg.evaluate("()=>window.__lnFonts ? window.__lnFonts() : null")
        if audit is None: print('  (no __lnFonts hook in this build)')
        else:
            for a in audit:
                print(f"  {a['key']:7} {a['font']:34} loaded {a['loaded']!s:5} partial {a['partial']:.3f} fragile {a['fragile']:.3f}")
                check(a['loaded'], f"{a['key']}: its face is loaded ({a['font']})")
                if a['key'] == 'dot16': print(f"  note dot16: DotGothic16's dots aren't square at any size; the cut decides {a['fragile']:.0%} of its ink (a call for Paweł)"); continue
                check(a['partial'] < 0.02 or a.get('exempt'), f"{a['key']}: drawn at its own size (partial pixels {a['partial']:.3f})")
            # a short session through other screens, then the dev check's warnings; the DOM's visible text on each
            await dom('town')
            await ev("(g.realLifeOff = false, 0)"); await pg.wait_for_timeout(1500)
            await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(3000); await dom('dungeon')
            check(not warns, f'no font warnings from the dev check {warns[:3]}')
        check(not errs, f'no page errors {errs[:1]}')
        await b.close()
    print('FAILS: ' + str(fails) if fails else 'all ok')
asyncio.run(main())
