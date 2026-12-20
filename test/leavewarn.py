# The leave warning (#499): during a night the browser asks before the page goes (a reload here), on the title it doesn't; under
# automation it stays quiet unless a check asks (__lnUnloadCheck), so the other checks' reloads never hang. Needs a build.
import asyncio, io, base64, sys
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
CAP = """ms => new Promise(res => { const cv=document.getElementById('rpgArea'), out=[], t0=performance.now();
  const step = () => { out.push([performance.now()-t0, cv.toDataURL()]); if (performance.now()-t0 < ms) requestAnimationFrame(step); else res(out); }; requestAnimationFrame(step); })"""

async def main():
    fails = []
    def ok(c, what): print(('ok   ' if c else 'FAIL ') + what); (None if c else fails.append(what))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        seen = []
        async def on_dialog(d): seen.append(d.type); await d.accept()
        pg.on('dialog', lambda d: asyncio.ensure_future(on_dialog(d)))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script("window.__lnDay = 1; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {off: true, seen: {}, shows: {}}}))")
        await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(800)
        await pg.mouse.click(640, 360); await pg.wait_for_timeout(300)
        await pg.evaluate('window.__lnUnloadCheck = true')
        seen.clear(); await pg.reload(); await pg.wait_for_timeout(500)
        ok('beforeunload' not in seen, f'the title: no warning ({seen})')
        await pg.mouse.click(640, 360); await pg.wait_for_timeout(300)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await go('portal'); await pg.wait_for_timeout(1500)
        scr = await ev("g.screen + ' ' + !!n")
        await pg.mouse.click(400, 120); await pg.wait_for_timeout(200)
        seen.clear(); await pg.evaluate('window.__lnUnloadCheck = false')
        await pg.reload(); await pg.wait_for_timeout(500)
        ok('beforeunload' not in seen, f'a night under automation without the flag: no warning, the reload goes through ({scr})')
        await pg.mouse.click(640, 360); await pg.wait_for_timeout(300)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await go('portal'); await pg.wait_for_timeout(1500)
        await pg.mouse.click(400, 120); await pg.wait_for_timeout(200)
        await pg.evaluate('window.__lnUnloadCheck = true'); seen.clear()
        try: await pg.reload(timeout=5000)
        except Exception as e: print('reload:', str(e)[:80])
        await pg.wait_for_timeout(500)
        ok('beforeunload' in seen, f'a night: the browser asks before leaving ({seen})')
        ok(not errs, f'no page errors {errs}')
        await b.close()
    print('FAILED' if fails else 'PASS'); sys.exit(1 if fails else 0)
asyncio.run(main())
