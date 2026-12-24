# A pause can always be left (#597, #598), in Chrome at x2: paused over her caught picture, the 3rd catch's dark, the plug's picture and blackout (set by hand: no key gets there), and in the
# middle of the switch to Excel (the real Tab, then Esc): RESUME by a real click and Esc both work. After `npm run build`. python3 test/pausemenu.py
import asyncio, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scripts'))
from ecl_common import *
from playwright.async_api import async_playwright
bad = []
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for when in ('the switch', 'caught picture', '3rd dark', 'plug picture', 'plug dark'):
            for how in ('RESUME', 'Esc'):
                P = await boot(b, 2, day=4); ev, pg = P.ev, P.pg; await ev("g.realLifeOff=false; n.phoneScript=[]; n.dog.next=1e9; 0")
                if when == 'the switch': await pg.keyboard.press('Tab'); await P.wait(400); await pg.keyboard.press('Escape')
                else:
                    if 'plug' in when: await ev("n.mood=100; 0")
                    else: await P.go('dbgHerVisit', 'shot:' + ('click' if '3rd' in when else 'own'))
                    for _ in range(100):
                        if (await pg.evaluate("()=>window.__lnCaught().t")) > 1: break
                        await P.wait(40)
                    if 'dark' in when: await pg.mouse.click(700, 200); await P.wait(900)
                    await ev("g.paused=true; 0")
                await P.wait(400); was = await ev('g.paused')
                await (pg.mouse.click(530, 391) if how == 'RESUME' else pg.keyboard.press('Escape')); await P.wait(400)
                ok = was and not await ev('g.paused') and not P.errs; print(('ok   ' if ok else 'FAIL ') + f'paused in {when}: {how} leaves the pause'); ok or bad.append(when); await pg.close()
        await b.close()
    print('PASS' if not bad else f'{len(bad)} FAILED'); raise SystemExit(1 if bad else 0)
asyncio.run(main())
