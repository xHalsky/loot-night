# The opener (#271; claude/loot-night-prologue.md section 1): a new game's first time goes title, opener, launch; it types
# her lines in, a click or Space finishes one and the next press goes on, the choice's two pills change only line 4 (the
# raised eyebrow), no skip on its first view for a player (the tester's button skips), her TV and the pad play, it fades to
# void into the launch, and it is banked: a second new game goes title, launch. Under automation it doesn't play unless
# the tests turn the tutorials on (window.__lnTutorials). Stills: test/shots/prologue_*.png (both states). Run after
# `npm run build`.
import asyncio, os, json
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def fresh(b, tut=True, prefs=None):
    cx = await b.new_context(viewport={'width': 1280, 'height': 720})
    if tut: await cx.add_init_script("window.__lnTutorials = true")
    if prefs is not None: await cx.add_init_script("if (!localStorage.getItem('lootnight.prefs')) localStorage.setItem('lootnight.prefs', %s)" % json.dumps(json.dumps(prefs)))
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(URL); await pg.wait_for_timeout(700)
    return cx, pg, errs

async def until(pg, js, secs=8):
    for _ in range(int(secs * 20)):
        if await pg.evaluate(EV, js): return True
        await pg.wait_for_timeout(50)
    return False

async def enter(pg):
    await pg.keyboard.press('Enter')

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for choice in (0, 1):
            cx, pg, errs = await fresh(b)
            ev = lambda js: pg.evaluate(EV, js)
            check(await until(pg, "L.title().introDone"), 'the title is up')
            await enter(pg)
            check(await until(pg, "L.prologue.on()", 4), 'a new game, first time: the opener (not the launch)')
            check(await ev("g.screen") == 'title' and await ev("L.launch.t()") < 0, '...no night yet, no launch')
            check(await ev("!!document.getElementById('skipIntro') && getComputedStyle(document.getElementById('skipIntro')).display") == 'block', "the testers' Skip intro is up (a player has none)")
            check(await ev("(L.audio.ambienceNow() || {}).cue") == 'tv' and await ev("(L.audio.ambienceNow() || {}).room") == 'living', 'her TV plays, clear (you are in the room)')
            check(await ev("L.title().theme") == 'prologue_pad', 'the FM pad under it (no title theme)')
            seam = await ev("L.audio.seam('prologue_pad')"); loop = await ev("L.audio.loopPoints().prologue_pad")
            check(seam is not None and seam[0] < seam[1] * 1.5 and loop is not None and abs(loop[1] - loop[0] - 64) < 0.01, f'the pad loops without a click ({seam and [round(x, 4) for x in seam]}), 64 s ({loop})')
            await pg.wait_for_timeout(300)
            check(await ev("L.prologue.step()") == 0, 'line 1 is up')
            v = await ev("L.prologue.view()")
            check(v['line'] == 'Hey, you. Long day?' and v['pic'] == 'smile' and not v['done'], f"her first line, typing ({v['n']} characters in)")
            await pg.mouse.click(640, 200); await pg.wait_for_timeout(60)
            check(await ev("L.prologue.done()") and await ev("L.prologue.step()") == 0, 'a click finishes the line being typed')
            await pg.screenshot(path=f'test/shots/prologue_line1.png')
            await pg.wait_for_timeout(500); await pg.keyboard.press('Space'); await pg.wait_for_timeout(80)
            check(await ev("L.prologue.step()") == 1, 'Space on a finished line goes on')
            await pg.wait_for_timeout(1400)
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(80)
            check(await ev("L.prologue.step()") == 1 or await ev("L.prologue.step()") == 2, 'Enter goes on')
            if await ev("L.prologue.step()") == 1:
                await pg.wait_for_timeout(500); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1700)
            check(await ev("L.prologue.step()") == 2, 'line 3 is the choice')
            await pg.wait_for_timeout(1700)
            check(len(await ev("L.prologue.hits()")) == 2, 'two pink pills')
            await pg.keyboard.press('Space'); await pg.wait_for_timeout(100)
            check(await ev("L.prologue.step()") == 2, 'Space does not choose for you')
            await pg.screenshot(path='test/shots/prologue_choice.png')
            h = (await ev("L.prologue.hits()"))[choice]
            await pg.mouse.click((h['x'] + h['w'] / 2) * 2, (h['y'] + h['h'] / 2) * 2); await pg.wait_for_timeout(300)
            check(await ev("L.prologue.step()") == 3, f'pill {choice + 1} chosen')
            v = await ev("L.prologue.view()")
            check((v['pic'] == 'brow') == (choice == 1), f"only the \"all yours\" answer raises the eyebrow ({v['pic']})")
            await pg.wait_for_timeout(200)
            px = await ev("Array.from(document.getElementById('prologueArea').getContext('2d').getImageData(340, 62, 1, 1).data).slice(0, 3).join(',')")
            check((px == '255,221,204') == (choice == 1), f"the raised brow is in the picture itself: forehead through the bangs {px}")
            check(v['line'].startswith('Liar.') == (choice == 1) and v['line'].startswith('Of course') == (choice == 0), f"her line: {v['line']}")
            await pg.wait_for_timeout(2400); await pg.screenshot(path=f'test/shots/prologue_answer{choice}.png')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1900)
            check(await ev("L.prologue.step()") == 4, 'line 5')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(2000)
            check(await ev("L.prologue.step()") == 5, 'line 6')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(2400)
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
            check(await ev("L.prologue.view().fade") > 0, 'after line 6 the picture fades to void')
            check(await until(pg, "g.screen === 'night' && L.launch.t() >= 0", 3), 'then the first Monday\'s launch')
            check(not await ev("L.prologue.on()"), 'the opener is over')
            # banked
            check(await ev("JSON.parse(localStorage.getItem('lootnight.prefs')).tutorial.seen.prologue") == 1, 'banked in lootnight.prefs as prologue')
            check(not errs, f'no page errors {errs[:2]}')
            if choice == 0:
                # a second new game: title, launch
                await pg.evaluate("() => { const L = window.__lootnight; }")
                await pg.reload(); await pg.wait_for_timeout(900)
                check(await until(pg, "L.title().introDone"), 'the title again')
                await enter(pg)
                check(await until(pg, "g.screen === 'night' && L.launch.t() >= 0", 4) and not await ev("L.prologue.on()"), 'a second new game: title, launch (the opener is banked)')
            await cx.close()
        # Skip intro (the testers') skips it; automation (no __lnTutorials) never plays it
        cx, pg, errs = await fresh(b)
        ev = lambda js: pg.evaluate(EV, js)
        await until(pg, "L.title().introDone"); await enter(pg); await until(pg, "L.prologue.on()", 4)
        await pg.click('#skipIntro'); await pg.wait_for_timeout(1200)
        check(await until(pg, "g.screen === 'night'", 3) and not await ev("L.prologue.on()"), "the testers' Skip intro skips it")
        await cx.close()
        cx, pg, errs = await fresh(b, tut=False)
        ev = lambda js: pg.evaluate(EV, js)
        await until(pg, "L.title().introDone"); await enter(pg)
        check(await until(pg, "g.screen === 'night'", 4) and not await ev("L.prologue.on()"), 'under automation (the bots) it does not play')
        await cx.close()
        await b.close()
    print('\nPASS' if not fails else '\nFAIL: %d' % len(fails))
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
