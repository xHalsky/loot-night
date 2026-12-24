# The first Monday's desktop (#619) in Chrome (and Firefox) at x2 and x3 with the real mouse and keys: it waits, the icon's gold after 4 s, Space only then, each joke's window opened by its icon and closed by
# its X, Esc and its button, a click beside the icons does nothing, the game started with a joke open, a player who has seen the launch at the login, everything clear of the phone.
# After `npm run build`. python3 test/desktop.py [2 3]; stills test/shots/desktop/
import asyncio, io, os, sys
from PIL import Image
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; OUT = 'test/shots/desktop'; os.makedirs(OUT, exist_ok=True); fails = []
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, D=L.launch.desk(), A=L.audio; return eval(js)}"
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script("window.__lnDesktop = true"); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); ev = lambda js: pg.evaluate(EV, js)
            async def until(js, s=8):
                for _ in range(int(s * 50)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(20)
                return False
            async def new(seen=False):
                await pg.goto('file://' + os.path.abspath('dist/index.html')); await until("L.title().introDone", 12); await ev(f"L.launch.setSeen({'true' if seen else 'false'}); 1"); await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(100)
                await pg.mouse.move(8, 350); await until("!!D", 4)
            at = lambda x, y: pg.evaluate("([x,y])=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.x+x*r.width/334, r.y+y*r.height/232]}", [x, y])
            async def spot(arg):
                h = await ev(f"L.launch.deskHits().find(h => h.arg === '{arg}')"); return await at(h['x'] + h['w'] / 2, h['y'] + h['h'] / 2)
            async def click(arg): await pg.mouse.click(*(await spot(arg))); await pg.wait_for_timeout(120)
            async def shot(name): await pg.wait_for_timeout(80); im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); im.save(f'{OUT}/{name}_x{K}.png'); return im
            await new(); await pg.wait_for_timeout(2600); im = await shot('wait')
            check(await ev("!!D && !D.ready && L.launch.t() < 1.2"), f'x{K}: after 2.6 s the desktop still waits'); mon = im.crop((157 * K, 20 * K, 500 * K, 240 * K)); check(mon.resize((343, 220), Image.NEAREST).resize(mon.size, Image.NEAREST).tobytes() == mon.tobytes(), 'on the monitor every grid pixel is one block')
            ph = await pg.evaluate("()=>{const r=document.getElementById('phHand').getBoundingClientRect(); return r.x}"); right = max([(await at(h['x'] + h['w'], 0))[0] for h in await ev("L.launch.deskHits()")]); check(right < ph, 'no icon under the phone')
            await pg.keyboard.press('Space'); await pg.wait_for_timeout(100); check(await ev("!!D"), 'Space does nothing before the gold'); await pg.mouse.click(*(await at(250, 150))); await pg.wait_for_timeout(100); check(await ev("!!D && !D.open"), 'a click beside the icons does nothing')
            check(await until("D.gold", 3), 'nothing opened for 4 s: the icon is gold'); await shot('gold')
            for j, how in (('bin', 'close'), ('work', 'Escape'), ('txt', 'close'), ('xls', 'button')):
                await click(j); check(await ev(f"D.open === '{j}'"), f'{j} opens by its icon'); await shot(j); w = await ev("(L.launch.deskHits().filter(h => h.act === '')[0])"); check((await at(w['x'] + w['w'], 0))[0] < ph, 'its window is clear of the phone')
                if how == 'Escape': await pg.wait_for_timeout(400); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(120)
                elif how == 'button': h = (await ev("L.launch.deskHits().filter(h => h.arg === 'close')"))[1]; await pg.mouse.click(*(await at(h['x'] + h['w'] / 2, h['y'] + h['h'] / 2))); await pg.wait_for_timeout(120)
                else: await click('close')
                check(await ev("!!D && !D.open && !g.paused && n.monitor !== 'excel'"), f'closed by its {how}')
            await click('bin'); await click('work'); check(await ev("D.open === 'work'"), 'one at a time: another icon takes its place')
            await click('aoj'); check(await ev("!D && L.launch.t() >= 1.2 && L.launch.t() < 3.2"), 'Age of Judgment starts with a joke window open'); await shot('start')
            check(await until("L.launch.t() > 10.8", 5), 'then Procrastination Studios'); check(await until("L.launch.t() >= 1.2 && L.S.g.voice && L.launch.chat().lines.length >= 2", 4), "Mike's line after the click")
            log = await ev("A.time() === 0 ? null : L.launch.fired.filter(f => f[1] === 'mouse').length"); check(log in (None, 2), f"the double click's sound: {log} clicks")
            await new(); await until("D.ready", 6); await pg.keyboard.press('Space'); await pg.wait_for_timeout(100); check(await ev("!D && L.launch.t() >= 1.2 && L.launch.t() < 4"), 'after the gold Space starts it')
            await new(True); await pg.wait_for_timeout(500); await click('aoj'); check(await ev("L.launch.t() >= 25"), 'a player who has seen the launch: the login'); check(not errs, 'no errors ' + str(errs[:2])); await cx.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED: ' + '; '.join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
