# The tutorial system in the browser (#194, T1): a Lesson over the frame with its ring, the book mark and the chime,
# the game crawling under it, done by doing it and banked in lootnight.prefs; a reload and a new game don't repeat
# it; pause, How to play lists it, Show tutorials again brings it back, Tutorials: off silences them. A Heads-up
# holds the night until Got it (Enter). Under automation the tutorial is off unless the test asks (__lnTutorials).
# Run after `npm run build`; screens test/shots/tut_*.png.
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 720})
        pg = await cx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        url = 'file://' + os.path.abspath('dist/index.html')
        # under automation, off unless asked
        await pg.goto(url); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(1500); await pg.evaluate(GO, 'dbgCall|courier'); await pg.wait_for_timeout(800)
        check(await ev("L.tut.cur()") is None, 'under automation the tutorial is off (the bots play without it)')
        # asked for: Wednesday, the phone rings
        await pg.add_init_script('window.__lnDay = 2; window.__lnTutorials = true')
        await pg.goto(url); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(500)
        # Wednesday's New tonight (T3) may hold the night first: Got it with Enter
        for _ in range(3):
            c = await ev("L.tut.cur()")
            if c and c['def'].get('weight') == 'stop':
                await pg.wait_for_timeout(400); await pg.screenshot(path='test/shots/tut_headsup.png')
                t0 = await ev("n.threat"); await pg.wait_for_timeout(400); check(await ev("n.threat") == t0, 'a Heads-up holds the night')
                await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(1500)
        await ev("n.apt.lastVisitEnd = 1e9; n.phoneScript = []; L.tut.did('buzz'); L.tut.close(); 0")   # the text's buzz pointer comes first on a Wednesday (#307): bank it, so the call's Lesson is the one up
        await pg.evaluate(GO, 'dbgCall|courier'); await pg.wait_for_timeout(900)
        for _ in range(40):   # A1 (0.247.0): after the cathedral's fade the screen is clear TUT_AFTER_SCENE_SEC, and TUT_GAP_SEC after the last one closed
            c = await ev("L.tut.cur()")
            if c: break
            await pg.wait_for_timeout(100)
        check(c is not None and c['id'] == 'ring', f'the phone rings: its Lesson ({c and c["id"]})')
        check(await ev("L.tut.rect()") is not None, f'it rings the phone {await ev("L.tut.rect()")}')
        await pg.screenshot(path='test/shots/tut_lesson.png')
        th0 = await ev("n.threat"); await pg.wait_for_timeout(1000); th1 = await ev("n.threat")
        check(0.1 < th1 - th0 < 0.5, f'the game crawls under it ({th1 - th0:.2f} s of game in 1 s)')
        r = await ev("L.tut.rect()")
        pt = await pg.evaluate("r=>{const b=document.getElementById('coachArea').getBoundingClientRect(); return [b.left+(r[0]+r[2]/2)/640*b.width, b.top+(r[1]+r[3]*0.6)/360*b.height]}", r)
        await pg.mouse.click(*pt); await pg.wait_for_timeout(600)   # the real click: through the ring to the phone
        check(await ev("L.tut.cur()") is None and await ev("L.tut.banked('ring')"), 'picked up: done and banked')
        check(await pg.evaluate("()=>JSON.parse(localStorage.getItem('lootnight.prefs')).tutorial.seen.ring") == 1, 'banked in lootnight.prefs')
        # a reload and a new game: not again
        await pg.goto(url); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(500)
        for _ in range(3):
            c = await ev("L.tut.cur()")
            if c and c['def'].get('weight') == 'stop': await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(1500); await ev("n.apt.lastVisitEnd = 1e9; n.phoneScript = []; 0")
        await pg.evaluate(GO, 'dbgCall|courier'); await pg.wait_for_timeout(900)
        check((await ev("L.tut.cur()") or {}).get('id') != 'ring', 'a reload and a new game: not shown again')
        await pg.evaluate(GO, 'closeGame'); await pg.wait_for_timeout(300)
        # the record
        for _ in range(3):   # T6 (#285): Esc closes the Lesson that is up first; the press that finds nothing open pauses
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250)
            if await ev("g.paused"): break
        await pg.evaluate(GO, 'howtoOpen'); await pg.wait_for_timeout(300)
        await pg.evaluate(GO, 'recordTab|3'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='test/shots/tut_record.png')
        check(await ev("L.tut.banked('ring')"), 'the record lists it (Phone and home)')
        await pg.evaluate(GO, 'tutReset'); await pg.wait_for_timeout(200)
        check(not await ev("L.tut.banked('ring')"), 'Show tutorials again: the bank is cleared')
        await pg.evaluate(GO, 'recordClose'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await ev("n.interrupts = []; n.game = null; 0"); await pg.wait_for_timeout(300)
        await pg.evaluate(GO, 'dbgCall|courier'); await pg.wait_for_timeout(1200)
        check((await ev("L.tut.cur()") or {}).get('id') == 'ring', 'and it comes back at its next trigger')
        check(not errs, 'no page errors ' + ' / '.join(errs[:2]))
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
asyncio.run(main())
