# Caught (V7, #72; grid doc 7e): she peeks while the game is on screen, three times. Each catch plays the 0.8 s scare
# (flash, interlaced punch-in, shake) and holds her screen with the text window: the rung's face and what the catch
# cost. A click during the scare does nothing (and never reaches the game); a click after it, a key, or the hold running
# out (CAUGHT_HOLD_SEC, 20 s) puts it away. The night is held while she is up. Then the eye says CAUGHT and lands on her panel; the
# 3rd catch's click turns the monitor off with its full 8 s (claude/loot-night-caught-visits.md). Screenshots test/shots/caught_*.png and a sheet test/shots/caught_sheet.png next to stills 031 to 033.
# (the redesign's reference stills are archived in the git tag design-archive-0.158: missing here, the sheet shows the build alone)
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image
import numpy as np
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
CA = "()=>window.__lnCaught()"
shots, fails = [], []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main(k):
    shots.clear()
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:500]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        async def shot(name):
            path = f'test/shots/caught_{name}{"" if k == 2 else "_x3"}.png'; await pg.screenshot(path=path); shots.append((name, path))
        async def catch():   # a peek while the RPG is on screen; she may only lean and look, so try again until she catches you
            for _ in range(8):
                await ev("n.visit.stage='idle'; n.visit.nextAt=1e9; n.apt.lastVisitEnd=-100; n.lastDemand=-100; n.monitor='rpg'; 0")
                await go('dbgVisit', 'peek'); await ev("n.visit.lean=false; 0")
                for _ in range(400):
                    c = await pg.evaluate(CA)
                    if c['t'] >= 0: return c
                    if await ev("n.visit.stage") == 'idle': break
                    await pg.wait_for_timeout(20)
            raise AssertionError('she never caught you')
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; 0")
        await go('portal'); await pg.wait_for_timeout(800)
        await go('dbgSpeed', '3')

        # 1st: the scare, a click during it (ignored), then a click after it
        c = await catch(); await shot('1_scare')
        check(c['rung'] == 1 and c['line'] and 'Flow reset' in c['cost'] and 'Guilt' in c['cost'], f"1st: {c['pic']} \"{c['line']}\" {c['cost']}")
        await pg.mouse.click(320 * k, 180 * k)
        check((await pg.evaluate(CA))['t'] >= 0, 'a click during the scare does not put it away')
        await pg.wait_for_timeout(900); await shot('1_held')
        t0 = await ev("n.t"); await pg.wait_for_timeout(500); check(await ev("n.t") == t0, 'the night is held while she is up')
        check(await ev("L.eyes()") == 0, 'her panel does not count it yet')
        before = await ev("[g.screen, n.monitor, !!n.game]")
        await pg.mouse.click(500 * k, 200 * k)
        check((await pg.evaluate(CA))['t'] < 0, 'a click after the scare puts it away')
        check(await ev("[g.screen, n.monitor, !!n.game]") == before, 'the click never reached the game')
        await pg.wait_for_timeout(500); await shot('1_eye'); await pg.wait_for_timeout(1500); check(await ev("L.eyes()") == 1, 'the eye landed: her panel shows 1')
        await pg.wait_for_timeout(3000)

        # 2nd: a key after the scare (Tab, the alt-tab key: it must not switch to Excel)
        c = await catch(); await pg.wait_for_timeout(1000); await shot('2_held')
        check(c['rung'] == 2 and c['pic'] in ('caught_glare', 'caught_tank', 'caught_towel') and 'Flow' not in c['cost'], f"2nd: {c['pic']} \"{c['line']}\" {c['cost']}")
        await pg.keyboard.press('Tab'); await pg.wait_for_timeout(150)
        check((await pg.evaluate(CA))['t'] < 0, 'a key puts it away')
        check(not await ev("!!n.switching || n.monitor === 'excel'"), 'the key never reached the game (no alt-tab)')
        await pg.wait_for_timeout(5000)

        # 3rd: her click turns the monitor off, for its whole time after the player's click
        c = await catch(); await ev("g.timeScale=1; 0"); await pg.wait_for_timeout(1000); await shot('3_held')
        check(c['rung'] == 3 and 'monitor off for 8 s' in c['cost'] and 'Flow reset' in c['cost'], f"3rd: {c['pic']} \"{c['line']}\" {c['cost']}")
        left = await ev("n.monitorOff"); await pg.mouse.click(320 * k, 180 * k)
        check(left > 7.5, f'the monitor-off waits for the click ({left:.1f} s left)')
        await pg.wait_for_timeout(3400)
        check(await ev("n.monitorOff > 0"), 'the monitor is off after it')
        await shot('3_after')
        # a 4th catch keeps the 3rd face and says the count
        await ev("n.monitorOff=0; g.timeScale=3; 0"); await pg.wait_for_timeout(5000)
        c = await catch()
        check(c['rung'] == 3 and await ev('n.catches') == 4, f"4th: {c['pic']} \"{c['line']}\"")
        # the moments her picture must survive (#592): caught in the switch to Excel, and away from the desk: older guards swallow clicks there, and the night is held
        up = lambda: pg.evaluate(CA)
        async def wait_up():
            for _ in range(200):
                if (await up())['t'] >= 0: return True
                await pg.wait_for_timeout(30)
            return False
        await pg.wait_for_timeout(1000); await pg.mouse.click(320 * k, 180 * k); await pg.wait_for_timeout(300); await ev("n.monitorOff=0; g.timeScale=1; 0"); await pg.wait_for_timeout(2500); calm = "n.mood=20; g.goodwill=50; 0"
        for what, js in (('in the switch to Excel', None), ('away from the desk', "n.pre={kind:'charge', t:9, max:9, away:true}; 0")):
            await ev(calm); await go('dbgHerVisit', 'shot:lag' if js is None else 'shot:own')
            if js: await ev(js)
            ok = await wait_up(); await pg.wait_for_timeout(1000); await pg.mouse.click(320 * k, 180 * k); check(ok and (await up())['t'] < 0, f'caught {what}: a click puts it away'); await ev("n.pre=null; 0"); await pg.wait_for_timeout(2600)
        # the 3rd catch's dark: the phone in his hand stays lit, alone
        await ev(calm); await go('dbgHerVisit', 'shot:click'); await wait_up(); await pg.wait_for_timeout(1000); await pg.mouse.click(320 * k, 180 * k); await pg.wait_for_timeout(3000); await ev("n.preMenu='phone'; n.phApp='babe'; 0"); await pg.wait_for_timeout(500); await shot('3_phone')
        im = Image.open(shots[-1][1]).convert('L').resize((640, 360), Image.NEAREST); lit = lambda b: int((np.asarray(im.crop(b)) > 60).sum()) / ((b[2] - b[0]) * (b[3] - b[1]))
        check(lit((165, 130, 280, 175)) > 0.02 and lit((440, 262, 632, 350)) < 0.01, f'the dark with the phone up: the phone is lit, the desk is not ({lit((165, 130, 280, 175)):.3f}, {lit((440, 262, 632, 350)):.3f})')
        await ev("n.preMenu=null; n.monitorOff=0; 0"); await pg.wait_for_timeout(400)
        # the plug: her picture, a click, the blackout (no key and no click does anything), then the morning
        await ev("n.mood=100; 0"); await wait_up(); c = await up(); check(c['pic'] == 'unplugged_cord' and c['line'] == 'Oops.', f"the plug: {c['pic']} \"{c['line']}\""); await pg.wait_for_timeout(1000); await pg.mouse.click(320 * k, 180 * k); await pg.wait_for_timeout(900)
        st = "JSON.stringify([g.paused, n.monitor, !!n.switching, !!n.game, n.preMenu, g.screen])"; s0 = await ev(st)
        for key in ('Tab', 'Escape', 'g', '1', ' '): await pg.keyboard.press(key)
        await pg.mouse.click(150 * k, 300 * k); await pg.wait_for_timeout(200); check(await ev(st) == s0 and '"night"' in s0, f'the blackout: nothing answers ({s0})'); await shot('plug')
        await ev('g.paused=true; 0'); await pg.wait_for_timeout(3600); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200); check(not await ev('g.paused'), 'a pause over the blackout can be left (#597)'); await pg.wait_for_timeout(400); check(await ev('g.screen') == 'morning', 'then the morning (#643)')
        check(not errs, 'errors: ' + ('none' if not errs else errs[0]))
        await b.close()
    # the sheet: each held screen next to its still (stills are 640 x 360: shown at 2x)
    pair = {'1_held': '031__her__caught__1st', '2_held': '032__her__caught__2nd', '3_held': '033__her__caught__3rd-and-later'}
    rows = [(n, Image.open(pth).convert('RGB')) for n, pth in shots]
    W = 1280 * 2 + 8; sheet = Image.new('RGB', (W, len(rows) * 728), (20, 16, 26))
    for i, (n, im) in enumerate(rows):
        sheet.paste(im, (0, i * 728))
        if n in pair and os.path.exists(f'design/redesign/stills/{pair[n]}.png'): sheet.paste(Image.open(f'design/redesign/stills/{pair[n]}.png').convert('RGB').resize((1280, 720), Image.NEAREST), (1288, i * 728))
    sheet.save('test/shots/caught_sheet.png'); print('sheet', sheet.size, [n for n, _ in rows])
for k in [int(a) for a in sys.argv[1:] if a.isdigit()] or [2, 3]: print(f'--- x{k}'); asyncio.run(main(k))
print('PASS' if not fails else f'FAILED {len(fails)}'); sys.exit(1 if fails else 0)
