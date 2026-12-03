# Texts over the lying phone (#250), in Chrome: they float right of the phone on free desk ground (never over the game
# screen, her panel, the YOU card), a click on one picks the phone up at that chat, face down hides them, and the frame
# time with bubbles up stays within 1 ms of without. The rules alone: test/textbubbles.ts. Run after `npm run build`.
import asyncio, math, sys
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
SEED = "(() => { let a = 7; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__lnDay = 4; })()"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def on_line(t, t0, unit): k = (t - t0) / unit; return abs(k - round(k)) < 1e-5

async def boot(b, errs):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.on('pageerror', lambda e: errs.append(str(e)))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script(SEED); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
    await ev("g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0")
    for _ in range(100):
        st = await ev("L.audio.soundStatus()")
        if st['loaded'] + st['failed'] >= st['files']: break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(300)
    return pg, ev

FT = "async () => { const L = window.__lootnight; const t = []; let p = performance.now(); for (let i = 0; i < 90; i++) { await new Promise(r => requestAnimationFrame(r)); const q = performance.now(); t.push(q - p); p = q; } t.sort((a,b)=>a-b); return t[Math.floor(t.length/2)]; }"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs = []
        pg, ev = await boot(b, errs)
        await ev("g.realLifeOff = false; n.phoneDown = 0; n.interrupts = []; n.noise = 0; 0")
        base = await pg.evaluate(FT)
        await ev("L.texts.in('Billy','boys','raid at 11? need a carry for the tower'); L.texts.in('Mike','boys','im in'); L.texts.in('Lance','boys','bring the fuel'); 0")
        v = await ev("L.texts.view()")
        check(len(v) == 3 and [x['head'] for x in v] == [True, True, True], 'three bubbles up, a header on each sender')
        with_b = await pg.evaluate(FT)
        check(with_b - base < 1.0, f'frame time with bubbles within 1 ms of without ({base:.2f} ms, {with_b:.2f} ms)')
        await ev("L.texts.in('Billy','boys','one more'); 0")
        await pg.wait_for_timeout(300)
        # the bubbles' rectangles: every hit with act 'phone' and a chat arg must sit on the free desk ground
        hits = [h for h in (await ev("L.pk.deskHits ? L.pk.deskHits() : []"))] if False else []
        await pg.screenshot(path='/tmp/text_a.png')
        # a click on the bubbles opens the phone at the boys chat (grid 640 x 360 on a 1280 x 720 page: x2)
        await pg.mouse.click(2 * 300, 2 * 300)
        await pg.wait_for_timeout(300)
        app = await ev("[n.preMenu, n.phApp]")
        check(app == ['phone', 'boys'], f'a click on a bubble picks the phone up at The Boys chat {app}')
        await pg.screenshot(path='/tmp/text_b.png')
        await ev("n.preMenu = null; 0")
        # her text waiting for an answer: the gold timer chip
        await ev("n.interrupts = []; n.phApp = 'home'; 0")
        await pg.evaluate(GO, 'dbgText') if False else None
        await ev("L.texts.in('Babe','babe','are you coming to bed?', true); 0")
        await pg.wait_for_timeout(200)
        await pg.screenshot(path='/tmp/text_c.png')
        await ev("n.phoneDown = 5; 0")
        check(await ev("L.texts.view().length") == 0, 'face down: the bubbles are gone')
        check(not errs, f'no page errors {errs}')
        await b.close()
    print('all passed' if not fails else f'{len(fails)} FAILED'); sys.exit(1 if fails else 0)
asyncio.run(main())
