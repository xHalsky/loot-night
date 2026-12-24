# The opener (#271; claude/loot-night-prologue.md section 1; the scene frame's look from 0.200.0): a new game's first time goes
# title, opener, launch; it types her lines in, a click or Space finishes one and the next press goes on, the choice is a menu
# over the picture (mouse, arrows + Enter, Space, 1 and 2) and changes only line 4b (the smirk picture), no skip on its first view for a player (the tester's button skips), her TV and the pad play, it fades to
# void into the launch, and it is banked: a second new game goes title, launch. Under automation it doesn't play unless
# the tests turn the tutorials on (window.__lnTutorials). Stills: test/shots/prologue_*.png. Run after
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

# a pixel where the two pictures differ (so the page's canvas shows which one is up)
from PIL import Image as _I
_a = _I.open('src/assets/scenes/placeholder/couch_default.png').convert('RGB'); _b = _I.open('src/assets/scenes/placeholder/couch_smirk.png').convert('RGB')
DIFF = next((x, y, ','.join(map(str, _a.getpixel((x, y)))), ','.join(map(str, _b.getpixel((x, y))))) for y in range(8, 146) for x in range(160, 290) if _a.getpixel((x, y)) != _b.getpixel((x, y)))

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
            check(await ev("L.prologue.intro.on()"), "...she comes home first, then the zip (their own tests are test/intro.py and test/zip.py)"); await ev("L.prologue.couch()"); await pg.wait_for_timeout(40)
            check(await ev("g.screen") == 'title' and await ev("L.launch.t()") < 0, '...no night yet, no launch')
            check(await until(pg, "!!document.getElementById('skipIntro') && getComputedStyle(document.getElementById('skipIntro')).display === 'block'", 1), "the testers' Skip intro is up (a player has none)")   # shown by the next frame's render
            check(await ev("(L.audio.ambienceNow() || {}).cue") == 'tv' and await ev("(L.audio.ambienceNow() || {}).room") == 'living', 'her TV plays, clear (you are in the room)')
            check(await ev("L.title().theme") == 'prologue_pad', 'the FM pad under it (no title theme)')
            seam = await ev("L.audio.seam('prologue_pad')"); loop = await ev("L.audio.loopPoints().prologue_pad")
            check(seam is not None and seam[0] < seam[1] * 1.5 and loop is not None and abs(loop[1] - loop[0] - 64) < 0.01, f'the pad loops without a click ({seam and [round(x, 4) for x in seam]}), 64 s ({loop})')
            await pg.wait_for_timeout(300)
            check(await ev("L.prologue.step()") == 0, 'line 1 is up')
            v = await ev("L.prologue.view().say")
            check(v['line'] == 'Hey, you. Long day?' and v['n'] < len(v['line']) and not v['done'] and await ev("L.prologue.view().imgFrom === null && !!L.prologue.view().img"), f"her first line, typing ({v['n']} characters in), the default picture up")
            blips = await ev("L.audio.soundLog(true).filter(c => c === 'dlg_blip').length")
            check(blips >= 3, f'each letter typed makes a soft blip ({blips} in the first 0.3 s)')
            await pg.mouse.click(640, 200); await pg.wait_for_timeout(60)
            check(await ev("L.prologue.done()") and await ev("L.prologue.step()") == 0, 'a click finishes the line being typed')
            check(await ev("L.audio.soundLog(true).filter(c => c === 'dlg_blip').length") <= 1, 'a click that finishes the line is silent (no burst of blips)')
            await pg.screenshot(path=f'test/shots/prologue_line1.png')
            await pg.wait_for_timeout(500); await pg.keyboard.press('Space'); await pg.wait_for_timeout(80)
            check(await ev("L.prologue.step()") == 1, 'Space on a finished line goes on')
            await pg.wait_for_timeout(1400)
            blips = await ev("L.audio.soundLog(true).filter(c => c === 'dlg_blip').length")
            check(blips >= 10, f'her second line blips as it types ({blips})')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(80)
            check(await ev("L.prologue.step()") == 1 or await ev("L.prologue.step()") == 2, 'Enter goes on')
            if await ev("L.prologue.step()") == 2:
                v2 = await ev("L.prologue.view().say")
                check(v2['done'] and v2['n'] >= len(v2['line']) and await ev("L.prologue.choosing()"), 'her question stays up, typed, the moment the answers come (not typed in again)')
                check(await ev("L.prologue.view().say.line") == 'Let me guess. The boys are online.', '...the same words')
                await ev("L.audio.soundLog(true).filter(c => c === 'dlg_blip').length"); await pg.wait_for_timeout(900)
                check(await ev("L.audio.soundLog(true).filter(c => c === 'dlg_blip').length") == 0, '...and nothing is typed, so no blips while the menu waits')
            if await ev("L.prologue.step()") == 1:
                await pg.wait_for_timeout(500); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1700)
            check(await ev("L.prologue.step()") == 2, 'line 3 is the choice')
            await pg.wait_for_timeout(1700)
            check(len(await ev("L.prologue.hits()")) == 2 and await ev("L.prologue.choosing()"), 'the menu is up: two rows over the picture')
            check(await ev("L.prologue.view().menu.sel") == 0 and await ev("L.prologue.view().say.sub") == 'What do you say?', 'the heart starts on the first answer; her question stays with "What do you say?" under it')
            await pg.screenshot(path='test/shots/prologue_choice.png')
            h = (await ev("L.prologue.hits()"))[choice]
            await pg.mouse.move((h['x'] + h['w'] / 2) * 2, (h['y'] + h['h'] / 2) * 2); await pg.wait_for_timeout(80)
            check(await ev("L.prologue.sel()") == choice, f'hovering row {choice + 1} puts the heart on it')
            await pg.mouse.move(2, 2); await pg.wait_for_timeout(60)
            check(await ev("L.prologue.sel()") == choice, 'and it stays there when the pointer leaves')
            await pg.mouse.click((h['x'] + h['w'] / 2) * 2, (h['y'] + h['h'] / 2) * 2); await pg.wait_for_timeout(60)
            check(await ev("L.prologue.step()") == 3, f'a click on row {choice + 1} picks it')
            check((choice == 1) == (await ev("L.prologue.view().imgFrom !== null")), 'only the "all yours" answer swaps the picture (the dissolve starts)')
            v = await ev("L.prologue.view().say")
            await pg.wait_for_timeout(120)
            mid = await ev("L.prologue.view().k")
            check(0 < mid < 1 or choice == 0, f'the 8 x 8 Bayer dissolve is under way, k = {mid:.2f}' if choice == 1 else 'no dissolve for the default answer')
            await pg.wait_for_timeout(600)
            check(await ev("L.prologue.view().imgFrom") is None, 'the dissolve is done')
            await pg.wait_for_timeout(100)
            px = await ev("Array.from(document.getElementById('prologueArea').getContext('2d').getImageData(%d, %d, 1, 1).data).slice(0, 3).join(',')" % (17 + DIFF[0], 15 + DIFF[1]))
            check(px == (DIFF[3] if choice == 1 else DIFF[2]), f"the liar picture is on screen for 4b only, 1:1, in its own colours ({px})")
            check(v['line'].startswith('Liar.') == (choice == 1) and v['line'].startswith('Of course') == (choice == 0), f"her line: {v['line']}")
            await pg.wait_for_timeout(2400); await pg.screenshot(path=f'test/shots/prologue_answer{choice}.png')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(2600)   # line 5 types longer since the text pass (2026-12-20)
            check(await ev("L.prologue.step()") == 4, 'line 5')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(2000)
            check(await ev("L.prologue.step()") == 5, 'line 6')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(2400)
            await pg.keyboard.press('Enter'); check(await until(pg, "L.prologue.den.on()", 3), 'after line 6 the picture fades to the den (#617)')
            await pg.wait_for_timeout(1500); await pg.keyboard.press('Enter')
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
        # the menu's input: the arrows + Enter, Space (the heart's answer), 1 and 2 pick directly; the mouse is above
        async def to_menu():
            cx, pg, errs = await fresh(b); ev = lambda js: pg.evaluate(EV, js)
            await until(pg, "L.title().introDone"); await enter(pg); await until(pg, "L.prologue.on()", 4); await ev("L.prologue.couch()")
            await pg.wait_for_timeout(1200)
            for _ in range(2):
                await until(pg, "L.prologue.done()", 4); await pg.wait_for_timeout(450); await pg.keyboard.press('Space'); await pg.wait_for_timeout(100)
            await until(pg, "L.prologue.choosing()", 6)
            return cx, pg, ev
        for name, keys, want in (('ArrowDown then Enter', ['ArrowDown', 'Enter'], 1), ('ArrowDown, ArrowUp, Enter', ['ArrowDown', 'ArrowUp', 'Enter'], 0), ('Space on the first answer', ['Space'], 0), ('the 1 key', ['Digit1'], 0), ('the 2 key', ['Digit2'], 1), ('ArrowUp at the top stays, then Space', ['ArrowUp', 'Space'], 0)):
            cx, pg, ev = await to_menu()
            for k in keys:
                await pg.keyboard.press(k); await pg.wait_for_timeout(60)
            check(await ev("L.prologue.step()") == 3 and (await ev("L.prologue.view().say.line")).startswith('Liar.') == (want == 1), f'{name}: picks answer {want + 1}')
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
