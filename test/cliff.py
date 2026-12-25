# The week-one cliffhanger (#312; claude/loot-night-biomes.md 1) in Chrome: a fresh save at Sunday. An unplugged Sunday does not show it;
# its passed replay does: the morning's button says Continue and plays the realm's map (a still, its one-line card waits for a click),
# then The Boys' three bubbles after their typing dots, then "End of week one." and Continue; Continue goes to the title, the save is
# marked, the log has both events. A playtest build's title then stops ("Week two is coming.", New game alone, through its box, #426); a second passed Sunday
# never shows it again. Stills: test/shots/cliff_*.png. Run after `npm run build`.
import asyncio, os, json
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); e.remove();}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:500]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        async def until(js, ms=15000):
            for _ in range(ms // 50):
                if await ev(js): return True
                await pg.wait_for_timeout(50)
            return False
        await pg.add_init_script('window.__lnDay = 6'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        quiet = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); n.phoneScript=[]; n.visit.nextAt=1e9; 0"
        await ev(quiet)
        # an unplugged Sunday: no cliffhanger, the same night again
        await ev("n.mood = 100; 0"); await pg.wait_for_timeout(2500); await pg.keyboard.press('Space'); await until("g.screen === 'morning'")
        check(await ev("g.results.ending") == 'unplugged' and await ev("g.weekOne") is None, 'an unplugged Sunday does not set it')
        await go('morning'); await pg.wait_for_timeout(300)
        check(await ev("g.screen") == 'morning' and await ev("L.endFrames.morningView().next") is None, "its morning's button is the usual one")
        await go('startNight'); await pg.wait_for_timeout(300); await go('howtoClose')
        check(await ev("g.screen") == 'night' and await ev("g.day") == 6, 'it plays Sunday again, no cliffhanger')
        # its passed replay
        await ev(quiet); await ev("n.mood = 12; n.clock = 23 * 60 + 30; 0"); await go('sleep'); await until("g.screen === 'results'")
        check(await ev("g.weekOne") == 'due' and await ev("g.day") == 7, 'a passed Sunday sets it due')
        await pg.wait_for_timeout(1500); await go('morning'); await pg.wait_for_timeout(500)
        check(await ev("L.endFrames.morningView().next") == 'Continue', "the morning's button says Continue")
        await pg.screenshot(path='test/shots/cliff_0_morning.png')
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
        check(await ev("g.screen") == 'cliff' and await ev("g.cliff.stage") == 'map', 'its button plays the map')
        check(await ev("L.plog.lines().filter(l => l.e === 'cliff' && l.step === 'shown').length") == 1, 'the log has it shown')
        # the map: the card waits for a click; a press before it does nothing
        await go('cliffPress'); check(await ev("g.cliff.stage") == 'map' and await ev("g.cliff.skip") is None, 'a press before the card does nothing')
        await pg.wait_for_timeout(1000); await pg.screenshot(path='test/shots/cliff_1_map_dark.png')
        await until("g.cliff.t > 2.5")
        await pg.screenshot(path='test/shots/cliff_2_map_card.png')
        import numpy as np
        from PIL import Image   # #317: the picture is the placeholder PNG, 1:1 (no second dither, no smoothing); the card covers its bottom 37 rows
        P = np.array(Image.open('src/assets/scenes/placeholder/week_one_map.png').convert('RGB'))[:192]; Sx = np.array(Image.open('test/shots/cliff_2_map_card.png').convert('RGB'))
        check(P.shape[0] == 192 and (Sx[128:128 + 384, 306:306 + 668] == np.kron(P, np.ones((2, 2, 1), dtype=np.uint8))).all(), 'the map picture is drawn 1:1 at x2 (the card covers its bottom 37 rows)')
        await until("g.cliff.t > 3.2"); await pg.screenshot(path='test/shots/cliff_3_map_arrow.png')
        check(await ev("g.cliff.stage") == 'map' and await ev("g.cliff.skip") is None, 'the card waits for a click (it does not go on by itself)')
        await pg.mouse.click(640, 360); await pg.wait_for_timeout(300)
        check(await ev("g.cliff.skip") is not None, 'a click reads it')
        check(await until("g.cliff.stage === 'chat'", 4000), 'then the chat')
        # the chat: typing dots, then a bubble each
        await until("g.cliff.t > 0.9"); await pg.screenshot(path='test/shots/cliff_4_chat_typing.png')
        await until("g.cliff.t > 5.0"); await pg.screenshot(path='test/shots/cliff_5_chat_two.png')
        await until("g.cliff.t > 7.9"); await pg.screenshot(path='test/shots/cliff_6_chat_three.png')
        check(await until("g.cliff.stage === 'end'", 8000), 'then the end card')
        await pg.wait_for_timeout(900); await pg.screenshot(path='test/shots/cliff_7_end.png')
        check(await ev("g.weekOne") == 'due', 'the save is not marked until Continue')
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
        check(await ev("g.screen") == 'title' and await ev("g.weekOne") == 'ended', 'Continue goes to the title and marks the save')
        lines = await ev("L.plog.lines().filter(l => l.e === 'cliff').map(l => [l.n, l.c, l.step])")
        check(lines == [[6, 1410, 'shown'], [6, 1410, 'end']], f'the log: shown and ended, night 6, the clock {lines}')
        saved = await pg.evaluate("()=>JSON.parse(localStorage.getItem('lootnight.save.v3')).weekOne")
        check(saved == 'ended', 'the save holds it')
        # the playtest build's stop
        await pg.evaluate("()=>{window.__lnStop = true}"); await until("L.title().introDone", 20000); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='test/shots/cliff_8_title_stop.png')
        check(await ev("L.title().plates.map(p => p.id).join()") == 'newGame', 'the title stops: New game alone, no Continue (#426)')
        await pg.keyboard.press('Space'); await pg.wait_for_timeout(500)
        check(await ev("L.title().box") and await ev("g.screen") == 'title', '...its press goes through the box')
        await pg.keyboard.press('Space'); await pg.wait_for_timeout(300)   # NO is focused
        check(await ev("g.screen") == 'title' and not await ev("L.title().box") and await ev("L.title().press") < 0, '...NO keeps the stop')
        # a reload: the same
        await pg.add_init_script('window.__lnStop = true'); await pg.reload(); await pg.wait_for_timeout(3500)
        await until("L.title().introDone", 8000)
        check(await ev("g.screen") == 'title' and await ev("L.title().plates.map(p => p.id).join()") == 'newGame', 'after a reload it still stops')
        # the dev panel carries on into the repeat week
        await go('dbgCarryOn'); await pg.wait_for_timeout(300)
        check(await ev("g.screen") == 'night' and await ev("g.day") == 7, 'the dev panel carries on into the repeat week')
        # a second passed Sunday: never again
        await go('dbgDay', '6'); await pg.wait_for_timeout(300); await go('howtoClose'); await ev(quiet); await ev("n.mood = 12; n.clock = 23 * 60 + 30; 0"); await go('sleep'); await until("g.screen === 'results'")
        check(await ev("g.weekOne") == 'ended', 'a second passed Sunday does not set it again')
        await pg.wait_for_timeout(1500); await go('morning'); await pg.wait_for_timeout(300)
        check(await ev("L.endFrames.morningView().next") is None, "its morning's button is the usual one")
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('\nFAILED: ' + '; '.join(fails) if fails else '\nall ok'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
