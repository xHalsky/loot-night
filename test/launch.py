# The launch on the first Monday in Chrome (#127): it plays on a fresh save while the boys' chat comes in; nothing starts
# the night before the town (Let's go, Esc, Enter, the close box); the skips (0.220.0): a real click and Space at each
# stage at 0.1 s and 1 s (only the logos and the title go on, never in a stage's first 0.35 s), a held Space skips once,
# nothing from a skipped stretch fires, the seen flag, then a click in the desktop goes to the login with only its bubbles; the cue sheet fires each cue once, in order, on the
# launch's clock; pause holds it; the skip stops it and nothing fires after; then Let's go and the town fades in. Also
# the render time of the title and the login (dev panel). Stills: test/shots/launch_*.png. Run after `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
ok = True
def check(c, msg):
    global ok
    print(('ok   ' if c else 'FAIL ') + msg); ok = ok and bool(c)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(600)
        await pg.mouse.click(640, 360)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(1500)
        st = await ev("L.audio.soundStatus()")
        check(st['loaded'] == st['files'] and not st['failed'], f"every sound decoded ({st['loaded']} files)")
        check(await ev("!!g.voice && g.voice.launch && L.launch.t() > 0.5"), 'a fresh save: the first Monday plays the launch with the boys\' chat')
        px = await pg.evaluate("()=>{const c=document.getElementById('rpgArea'); const d=c.getContext('2d').getImageData(200,150,1,1).data; return [d[0],d[1],d[2]]}")
        check(await ev("L.launch.t()") < 3 and px[1] > 80 and px[0] < 60, f'the monitor runs it: the Windows desktop first {px}')
        # nothing starts the night before it ends
        for key in ('Escape', 'Enter', ' '):
            await pg.keyboard.press(key); await pg.wait_for_timeout(80)
        await pg.evaluate(GO, 'voiceOk'); await pg.wait_for_timeout(80)
        check(await ev("!!g.voice && g.howto"), 'Esc, Enter, Space and the pill do nothing while it loads')
        check(await pg.evaluate("()=>getComputedStyle(document.getElementById('phClose')).visibility") == 'hidden', 'no close box on the phone while it loads')
        check(await ev("n.threat") < 0.5, 'the night has not started')
        # pause holds the clock
        t0 = await ev("L.launch.t()"); await ev("g.paused = true; 0"); await pg.wait_for_timeout(700); t1 = await ev("L.launch.t()"); await ev("g.paused = false; 0")
        check(abs(t1 - t0) < 0.05, f'pause holds it ({t0:.2f} -> {t1:.2f})')
        # the render time of the title and the login (the frames the desk waits on)
        await ev("g.debug = true; 0"); await pg.wait_for_timeout(400)
        await pg.evaluate("()=>document.querySelector('#debug nav button[data-arg=info]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}))")   # the dev panel's Info tab: the render time
        ms = {}
        for name, T in (('title', 21.6), ('login', 28.0), ('procrastination', 13.0)):
            await ev(f"L.launch.seek({T}); 0"); await pg.wait_for_timeout(1200)
            txt = await pg.evaluate("()=>document.getElementById('dbgLive').innerText")
            import re
            m = re.search(r'render ([0-9.]+) ms', txt); ms[name] = float(m.group(1)) if m else -1
            await pg.screenshot(path=f'test/shots/launch_{name}.png')
        print('render ms', ms)
        check(all(0 < v < 33 for v in ms.values()), 'the launch draws inside a 30 fps frame (title, login, Procrastination Studios)')
        await ev("g.debug = false; 0")
        # back to the start: let it play for real and listen to the cue sheet
        await ev("L.launch.seek(0); 0"); await pg.wait_for_timeout(100)
        await ev("L.launch.fired.length = 0; 0")
        await pg.wait_for_timeout(10500)
        fired = await ev("L.launch.fired.map(f=>f.join(':'))")
        times = [float(f.split(':')[0]) for f in fired]
        check(times == sorted(times), f'the cues fire in order ({len(fired)} by 10 s)')
        check(len(fired) == len(set(fired)), 'each once')
        names = [f.split(':')[1] for f in fired]
        check(names[:3] == ['mouse', 'mouse', 'crt'] and names[3] == 'ps_drop' and not any(n.startswith('hl_') or n == 'bootline' for n in names), 'the PC, then Procrastination Studios')
        # the skip: straight to the end, nothing after
        await pg.keyboard.press('Backquote'); await pg.wait_for_timeout(200)
        await pg.evaluate("()=>document.querySelector('#debug nav button[data-arg=night]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}))"); await pg.wait_for_timeout(100)   # the dev panel's Night tab: Skip the launch
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('[data-act=dbgSkipLaunch]')][0]; b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}))}")
        await pg.wait_for_timeout(300)
        n_after_skip = await ev("L.launch.fired.length")
        await pg.wait_for_timeout(1500)
        check(await ev("L.launch.fired.length") == n_after_skip and await ev("L.launch.t()") >= 40, 'Skip the launch: at its end, nothing fires after it')
        await pg.keyboard.press('Backquote')
        await pg.wait_for_timeout(500)
        await pg.screenshot(path='test/shots/launch_after_skip.png')
        check(await ev("!!g.voice"), "after it: the phone stays up, Let's go is there (#142)")
        await pg.evaluate(GO, 'voiceOk'); await pg.wait_for_timeout(300)
        check(await ev("!g.voice && !g.howto"), "Let's go: the phone goes down, the night starts (no How-to cards, #195)")
        check(await ev("n.log.some(l=>l.text.startsWith('Welcome to Age of Judgment'))"), 'the welcome line in the feed')
        # ---- the skips (0.220.0), with the real mouse and keyboard, in a new page (its settings: a new player)
        pg2 = await (await b.new_context(viewport={'width': 1280, 'height': 720})).new_page(); await pg2.add_init_script('window.__lnDesktop = true')
        pg2.on('pageerror', lambda e: errs.append(str(e)))
        ev2 = lambda js: pg2.evaluate(EV, js)
        await pg2.goto('file:///home/claude/loot-night/dist/index.html'); await pg2.wait_for_timeout(600)
        await pg2.mouse.click(640, 360); await pg2.evaluate(GO, 'newGame'); await pg2.wait_for_timeout(800)
        check(await ev2("L.launch.t() > 0 && !L.launch.seen()"), 'a new page: a new player (the launch not seen)')
        # a held Space skips once
        await ev2("L.launch.seek(10.6); 0"); await pg2.wait_for_timeout(500); j0 = await ev2("L.launch.jumps()")
        await pg2.keyboard.down('Space')
        for _ in range(20):
            await pg2.evaluate("()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:' ',code:'Space',repeat:true,bubbles:true}))"); await pg2.wait_for_timeout(60)
        await pg2.keyboard.up('Space')
        check(await ev2("L.launch.jumps()") - j0 == 1 and await ev2("L.launch.stage()") == 'title', 'a held Space skips once (Procrastination to the title, not on to the login)')
        STAGES = [('desktop', 0), ('developer', 10.6), ('title', 17), ('login', 25), ('load', 30.4)]
        res = []
        for name, a in STAGES:
            for how in ('click', 'space'):
                await ev2(f"L.launch.seek({a}); 0"); j0 = await ev2("L.launch.jumps()")
                await pg2.wait_for_timeout(100)
                if how == 'click': await pg2.mouse.click(640, 250)
                else: await pg2.keyboard.press('Space')
                await pg2.wait_for_timeout(30); early = await ev2("L.launch.jumps()") - j0
                await ev2(f"L.launch.seek({a}); 0"); await pg2.wait_for_timeout(1000)
                st = await ev2("L.launch.stage()"); fired0 = await ev2("L.launch.fired.length"); tb = await ev2("L.launch.t()")
                if how == 'click': await pg2.mouse.click(1000, 600)
                else: await pg2.keyboard.press('Space')
                await pg2.wait_for_timeout(150)
                late = await ev2("L.launch.jumps()") - j0; ta = await ev2("L.launch.t()")
                after = await ev2(f"L.launch.fired.slice({fired0}).map(f=>f[0])")
                res.append((name, how, early, late, st))
                if late: check(not any(tb < x < ta - 0.6 for x in after), f'{name} ({how}): nothing from the skipped stretch {tb:.1f} to {ta:.1f} fires ({after[:4]})')
        got = {(n_, h): (e, l) for n_, h, e, l, _ in res}
        want = {n_: (1 if n_ in ('developer', 'title') else 0) for n_, _ in STAGES}
        check(all(e == 0 for e, _ in got.values()), 'no skip at 0.1 s into any stage (the 0.35 s guard)')
        check(all(got[(n_, h)][1] == want[n_] for n_, _ in STAGES for h in ('click', 'space')), 'at 1 s only Procrastination and the title skip, by a click or Space: ' + str([(n_, h, l) for n_, h, e, l, _ in res]))
        check(await ev2("L.launch.seen()") and await pg2.evaluate("()=>JSON.parse(localStorage.getItem('lootnight.prefs')).launch") == 1, 'the login reached: the launch seen, kept in the settings (launch: 1)')
        # seen, a fresh save: Age of Judgment's icon goes to the login (#619), only Billy's bubble before the login's
        await pg2.evaluate("()=>{localStorage.removeItem('lootnight.save.v3')}"); await pg2.reload(); await pg2.wait_for_timeout(600)
        await pg2.mouse.click(640, 360); await pg2.evaluate(GO, 'newGame'); await pg2.wait_for_timeout(700)
        for _ in range(40):
            if await ev2("L.launch.t() > 1.0"): break
            await pg2.wait_for_timeout(50)
        t_desk = await ev2("L.launch.t()"); await pg2.mouse.click(640, 250); await pg2.wait_for_timeout(100); check(await ev2('!!L.launch.desk()'), 'a click beside the icons does nothing'); await pg2.mouse.click(380, 54); await pg2.wait_for_timeout(100)
        check(t_desk < 1.21 and await ev2("L.launch.stage()") == 'login', f'a seen launch, a fresh save: a click on the icon (T {t_desk:.1f}) goes to the login')
        for _ in range(100):
            if await ev2("L.launch.t() >= 40"): break
            await pg2.wait_for_timeout(100)
        lines = [l for l in await ev2("L.launch.chat().lines.map(l=>l[1])") if l != "yo. realm's up"]
        check(len(lines) == 3 and lines[0].startswith("anyone else's moon") and lines[2].startswith("we're at the cathedral"), f'only the login\'s bubbles: {lines}')
        await pg2.screenshot(path='test/shots/launch_seen_town.png')
        print('ERRORS', errs); check(not errs, 'no page errors')
        await b.close()
    print('PASS' if ok else 'FAIL')
asyncio.run(main())
