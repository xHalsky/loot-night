# The night waits for Let's go and the How-to cards (#173): until then a click anywhere else (the portal, the town,
# the desk) does nothing but point at Let's go: the button breathes, then the gold ring and a callout ask for it, the
# phone shakes on a refused click. Let's go works, the cards' buttons work, then the night is yours.
# Run after `npm run build`; shoots test/hold_*.png.
import asyncio
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def until(ev, pg, js, sec=10):
    for _ in range(int(sec / 0.1)):
        if await ev(js): return True
        await pg.wait_for_timeout(100)
    return False
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        errs = []
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.on('pageerror', lambda e: errs.append(str(e)))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(1500)
        await ev("L.launch.seek(30); 0"); await pg.wait_for_timeout(300)
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(200)
        check(await ev("n.location") == 'town', 'during the launch: the portal does nothing')
        await until(ev, pg, "L.launch.t() > 40.3", 15)
        check(await ev("!!g.voice") and await ev("L.hold.letsGoHint()") == 1, "the town is in: Let's go waits and breathes")
        await pg.wait_for_timeout(1200)
        await pg.screenshot(path='test/hold_waiting.png')
        # a click on the portal: refused, and Let's go asks for you
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(150)
        check(await ev("n.location") == 'town', 'the portal before Let\'s go: refused, the party stays in town')
        check(await ev("L.hold.letsGoHint()") == 2, '...and Let\'s go asks for you (ring, callout)')
        await pg.wait_for_timeout(500)
        check(await ev("document.getElementById('coachArea').style.display") == 'block', '...drawn on the coach layer')
        await pg.screenshot(path='test/hold_nudge.png')
        # a click in the town (a building), the bag, the music speaker: refused too
        for act in ('townTab|forge', 'music', 'showExcel', 'heroTab|1'):
            await pg.evaluate(GO, act)
        await pg.wait_for_timeout(200)
        check(await ev("n.monitor") == 'rpg' and await ev("L.audio.musicOn()"), 'Excel, the speaker, the town: refused')
        # after LETSGO_HINT_SEC it asks by itself
        await pg.wait_for_timeout(int(1000 * 4.2))
        check(await ev("L.hold.letsGoHint()") == 2, 'left waiting: it keeps asking')
        # Let's go: the cards come up; still held
        await pg.evaluate(GO, 'voiceOk'); await pg.wait_for_timeout(300)
        check(await ev("!g.voice && g.howto"), "Let's go: the chat goes down, the How-to cards come up")
        check(await ev("L.hold.letsGoHint()") == 0 and await ev("document.getElementById('coachArea').style.display") == 'none', '...the hint goes')
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(150)
        check(await ev("n.location") == 'town', 'the portal while a card is up: refused')
        await pg.evaluate(GO, 'howtoNext'); await pg.wait_for_timeout(100)
        check(await ev("g.howtoPage") == 1, "the card's Next works")
        await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(200)
        check(await ev("!g.howto && !L.hold.nightHeld()"), 'the cards closed: the night is yours')
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(300)
        check(await ev("n.location") == 'dungeon', 'now the portal takes the party down')
        check(errs == [], f'no page errors {errs[:3]}')
        await b.close()
    print('all passed' if not fails else f'{len(fails)} FAILED')
asyncio.run(main())
