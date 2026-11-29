# Skip intro (#191, testing only): a small button while the launch, the boys' chat and the How-to cards hold the night;
# a click puts you in the town with the night running (the chat still in The Boys' thread), on the first Monday and
# on a later night. Run after `npm run build`; shoots test/skipintro_*.png.
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def run(b, day):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script(f'window.__lnDay = {day}'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
    check(not await pg.is_visible('#skipIntro'), f'day {day}: not on the title screen')
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(2500)
    check(await pg.is_visible('#skipIntro') and await ev("!!g.voice"), f'day {day}: shown while the launch and the chat hold the night')
    await pg.screenshot(path=f'test/skipintro_{day}_before.png')
    await pg.click('#skipIntro'); await pg.wait_for_timeout(1500)
    st = await ev("[!!g.voice, !!g.howto, L.launch.t(), n.location, g.paused]")
    check(not st[0] and not st[1] and st[3] == 'town' and not st[4], f'day {day}: a click: no chat, no How-to cards, in the town ({st})')
    check(not await pg.is_visible('#skipIntro'), f'day {day}: the button is gone')
    check(await ev("(g.boysThread || []).length > 1"), f'day {day}: the chat is kept in The Boys\' thread')
    await pg.wait_for_timeout(1500)
    await pg.screenshot(path=f'test/skipintro_{day}_after.png')
    await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
    check(await ev("n.location") == 'dungeon', f'day {day}: the night is on (the portal takes the party down)')
    check(not errs, f'day {day}: no page errors {errs[:1]}')
    await pg.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        await run(b, 0); await run(b, 2)
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
asyncio.run(main())
