# The version string in every scene (#389, 0.275.0) and the Skip intro's spot (#393, 0.277.0), in Chrome at x2 and x3.
#   python3 test/version.py            the playtest build (dist/index.html): the string on every screen but the title, at grid (154, 352),
#                                      atlas ink in Graphite's #828b96 with a void shadow, taking no click; Skip intro at the top centre, the same
#                                      spot on the opener and every held launch screen
#   python3 test/version.py release    a release build (every own/ file faked): the string on the pause only (the title draws its own line),
#                                      no Skip intro
import asyncio, base64, io, os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GO = "a=>{const e=document.createElement('button'); e.dataset.act=Array.isArray(a)?a[0]:a; if(Array.isArray(a)&&a[1]!=null)e.dataset.arg=a[1]; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,button:0})); e.dispatchEvent(new MouseEvent('click',{bubbles:true})); e.remove(); return 1}"
REL = len(sys.argv) > 1 and sys.argv[1] == 'release'
GREY, VOID = (0x82, 0x8b, 0x96), (0x0a, 0x08, 0x14)
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def tag(pg, k):
    r = await pg.evaluate("()=>{const e=document.getElementById('verTag'), f=e.querySelector('.vf canvas'), b=f&&f.getBoundingClientRect(); return {shown:getComputedStyle(e).display!=='none', x:b?b.left:0, y:b?b.top:0, w:b?b.width:0, h:b?b.height:0, pe:getComputedStyle(e).pointerEvents}}")
    return r
async def ink(pg, r, k):
    png = await pg.screenshot(); im = np.asarray(Image.open(io.BytesIO(png)).convert('RGB'))
    x0, y0, w, h = int(r['x']), int(r['y']), int(r['w']), int(r['h'])
    reg = im[max(0, y0 - 2 * k):y0 + h + 2 * k, max(0, x0 - 2 * k):x0 + w + 2 * k].reshape(-1, 3)
    return int(((reg == GREY).all(1)).sum()), int(((reg == VOID).all(1)).sum())
async def skipbox(pg):
    return await pg.evaluate("()=>{const e=document.getElementById('skipIntro'), r=e.getBoundingClientRect(); return {shown:getComputedStyle(e).display!=='none', x:r.left, y:r.top}}")
async def main():
    url = 'file://' + os.path.abspath('dist/index.html')
    if REL:
        tmp = tempfile.mkdtemp(); root = os.path.join(tmp, 'root'); PIX = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
        for m in re.finditer(r"own: '([^']+)'", open('src/config/placeholders.ts').read()):
            f = os.path.join(root, m.group(1)); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(PIX)
        r = subprocess.run(['node_modules/.bin/vite', 'build', '--mode', 'release', '--outDir', os.path.join(tmp, 'out'), '--emptyOutDir'], capture_output=True, text=True, env={**os.environ, 'LN_ART_ROOT': root})
        check(r.returncode == 0, 'the release build goes through' + ('' if r.returncode == 0 else '\n' + (r.stdout + r.stderr)[-600:]))
        url = 'file://' + os.path.join(tmp, 'out', 'index.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for vw, vh, k in ((1280, 720, 2), (1920, 1080, 3)):
            cx = await b.new_context(viewport={'width': vw, 'height': vh}); await cx.add_init_script('window.__lnDay = 3; window.__lnTutorials = false')
            pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
            await pg.goto(url); await pg.wait_for_timeout(700)
            t = await tag(pg, k); check(not t['shown'], f'x{k}: the title: no overlay (it draws its own BUILD line)')
            await go('newGame'); await pg.wait_for_timeout(500)   # the launch holds the night: its desktop, login, chat
            t = await tag(pg, k); s = await skipbox(pg)
            if REL:
                check(not t['shown'], f'x{k}: release: no string on the launch'); check(not s['shown'], f'x{k}: release: no Skip intro')
            else:
                check(t['shown'], f'x{k}: the launch shows the string')
                check(s['shown'] and abs(s['x'] - 280 * k) < 1.01 and abs(s['y'] - 4 * k) < 1.01, f'x{k}: Skip intro at grid (280, 4) on the launch ({s["x"]:.0f}, {s["y"]:.0f})')
            await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300)
            if not REL:
                s2 = await skipbox(pg); check(s2['shown'] and (s2['x'], s2['y']) == (s['x'], s['y']), f'x{k}: Skip intro on the boys\' chat: the same spot')
            await go('voiceOk'); await go('howtoClose'); await pg.wait_for_timeout(500)
            t = await tag(pg, k); check(await ev('g.screen') == 'night' and not (await skipbox(pg))['shown'], f'x{k}: on the desk, Skip intro is gone')
            if REL: check(not t['shown'], f'x{k}: release: no string on the desk')
            else:
                check(t['shown'] and abs(t['x'] - 154 * k) <= 0.5 * k and abs(t['y'] - 352 * k) <= 1.5 * k and t['pe'] == 'none', f'x{k}: the string at the bottom edge, x 154, takes no click ({t["x"]:.0f}, {t["y"]:.0f}, {t["pe"]})')
                gi, vi = await ink(pg, t, k); check(gi >= 20 * k * k and vi >= 5, f'x{k}: its ink is Graphite\'s #828b96 ({gi} px) with a void shadow ({vi} px)')
                check(t['y'] + t['h'] <= 360 * k, f'x{k}: it sits inside the frame ({t["y"] + t["h"]:.0f} <= {360 * k})')
                hit = await pg.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y); return !!e && !!e.closest('#verTag')}", [t['x'] + 4, t['y'] + 4]); check(not hit, f'x{k}: a click at its spot goes to what is under it')
            await ev("g.paused = true; 0"); await pg.wait_for_timeout(300)
            t = await tag(pg, k); check(t['shown'], f'x{k}: the pause shows the string' + (' (a release too)' if REL else ''))
            await ev("g.paused = false; 0"); await pg.wait_for_timeout(200)
            check(not errs, f'x{k}: no page errors {errs[:2]}')
            await cx.close()
        if not REL:   # the opener
            cx = await b.new_context(viewport={'width': 1280, 'height': 720}); await cx.add_init_script('window.__lnTutorials = true'); pg = await cx.new_page()
            await pg.goto(url); await pg.wait_for_timeout(500)
            for _ in range(800):
                if await pg.evaluate(EV, "L.title().introDone"): break
                await pg.wait_for_timeout(50)
            await pg.wait_for_timeout(800); await pg.keyboard.press('Enter')
            for _ in range(80):
                if await pg.evaluate(EV, "L.prologue.on()"): break
                await pg.wait_for_timeout(50)
            await pg.wait_for_timeout(1500)
            check(await pg.evaluate(EV, 'L.prologue.on()'), 'the opener is up')
            t = await tag(pg, 2); s = await skipbox(pg)
            check(t['shown'], 'the opener shows the string'); check(s['shown'] and (s['x'], s['y']) == (560, 8), f'the opener: Skip intro at the same top centre spot ({s["x"]:.0f}, {s["y"]:.0f})')
            await cx.close()
        await b.close()
    print('\nFAILED %d' % len(fails) if fails else '\nall version and Skip intro checks passed')
    sys.exit(1 if fails else 0)
asyncio.run(main())
