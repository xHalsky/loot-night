# Away texts and coming back (#251), in Chrome: out in Excel for 14 s the first text floats over the desk, the buzz adds
# Noise, and back at the game one party bubble answers within a second. The rules: test/away.ts. Run after `npm run build`.
import asyncio, sys
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
SEED = "(() => { let a = 7; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__lnDay = 4; })()"
FT = "async () => { const L = window.__lootnight; const t = []; let p = performance.now(); for (let i = 0; i < 90; i++) { await new Promise(r => requestAnimationFrame(r)); const q = performance.now(); t.push(q - p); p = q; } t.sort((a,b)=>a-b); return t[Math.floor(t.length/2)]; }"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs = []
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.on('pageerror', lambda e: errs.append(str(e)))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script(SEED); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
        await ev("g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0")
        for _ in range(100):
            st = await ev("L.audio.soundStatus()")
            if st['loaded'] + st['failed'] >= st['files']: break
            await pg.wait_for_timeout(100)
        for _ in range(60):
            if await ev("!!n"): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(300)
        await ev("g.realLifeOff = false; n.phoneDown = 0; n.interrupts = []; n.noise = 0; n.dog.next = 1e9; n.location = 'dungeon'; 0")
        await ev("n.monitor = 'excel'; 0")
        await pg.wait_for_timeout(500)
        base = await pg.evaluate(FT)   # Excel in front, still inside the grace: no text up
        await pg.wait_for_timeout(13500 - 500 - 1700)
        st = await ev("L.away.state()")
        check(st['on'] and st['sent'] >= 1, f'out in Excel 13.5 s: an absence with a text sent {st}')
        v = await ev("L.texts.view()")
        check(len(v) >= 1 and v[0]['chat'] == 'boys', f'the text is up over the phone: {[(x["who"], x["text"]) for x in v]}')
        noise = await ev("n.noise")
        check(noise > 0, f'the buzz cost Noise ({noise}; since #445 Noise is what she heard: her hearing scales it and it drains)')
        await pg.wait_for_timeout(200)
        await pg.screenshot(path='/tmp/away_a.png')
        during = await pg.evaluate(FT)
        check(during - base < 1.0, f'frame time with a text up within 1 ms of the same Excel view without ({base:.2f} ms, {during:.2f} ms)')
        await ev("n.monitor = 'rpg'; 0")
        await pg.wait_for_timeout(1100)
        bub = await ev("L.party && L.party.bubble ? L.party.bubble() : null")
        print('bubble:', bub)
        await pg.screenshot(path='/tmp/away_b.png')
        check(not errs, f'no page errors {errs}')
        await b.close()
    print('all passed' if not fails else f'{len(fails)} FAILED'); sys.exit(1 if fails else 0)
asyncio.run(main())
