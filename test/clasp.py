# The clasp (claude/loot-night-clasp.md, #631) in Chrome (and Firefox) at x2 and x3 with the real mouse: a slip, the first hook that catches again, both undone, the lace pulled off, his T-shirt; left alone; Esc; every picture 1:1 in its own
# colours, every grid pixel one block, the band never torn, the camera the same before and after the lace, the frame rate. After `npm run build`. python3 test/clasp.py [2 3]; stills test/shots/clasp/
import asyncio, base64, io, os, re, sys, time
from PIL import Image
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; OUT = 'test/shots/clasp'; os.makedirs(OUT, exist_ok=True); fails = []
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, c=L.clasp.now(), Z=L.tease; return eval(js)}"
GO = re.search(r'^GO = "(.*)"$', open('test/launch.py').read(), re.M).group(1); A = lambda k: Image.open(f'src/assets/scenes/placeholder/clasp_{k}.png').convert('RGB')
cols = lambda *ks: {c for k in ks for _, c in A(k).getcolors(999)}
BACK, WIDE = cols('close', 'l', 'r'), cols('wide', 'open', 'slow', 'blur', 'lace')
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script("window.__lnDay = 4"); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); ev = lambda js: pg.evaluate(EV, js)
            async def until(js, s=8):
                for _ in range(int(s * 50)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(20)
                return False
            mv = lambda x, y, st=1: pg.mouse.move((17 + round(x)) * K, (15 + round(y)) * K, steps=st)
            async def shot(name):
                im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); im.save(f'{OUT}/{name}_x{K}.png'); q = im.crop((17 * K, 15 * K, 623 * K, 345 * K)); g = q.resize((606, 330), Image.NEAREST); check(g.resize(q.size, Image.NEAREST).tobytes() == q.tobytes(), f'x{K} {name}: every grid pixel is one block'); return g
            same = lambda g, k, box: g.crop(box).tobytes() == A(k).crop(box).tobytes()
            async def catch(name, js):   # a beat too short for a screenshot: the scene's own canvas, on the frame it is true
                await pg.evaluate("([k, js]) => { const f = () => { const L = window.__lootnight, c = L.clasp.now(); if (c && eval(js)) { window['__' + k] = document.getElementById('teaseArea').toDataURL(); } else requestAnimationFrame(f); }; requestAnimationFrame(f); }", [name, js])
            async def caught(name):
                d = await pg.evaluate("k => window['__' + k]", name); check(bool(d), f'x{K} {name}'); Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((640 * K, 360 * K), Image.NEAREST).save(f'{OUT}/{name}_x{K}.png')
            async def dev(arg): await pg.evaluate("([a,arg])=>{const e=document.createElement('button');e.dataset.act=a;e.dataset.arg=arg;document.getElementById('stage').appendChild(e);e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));e.remove()}", ['dbgTease', arg])
            async def hook(name=None, slip=False):   # push it in, then lift
                await mv(290, 165); await pg.mouse.down(); await mv(300, 165, 3); await mv(317, 165, 4); await pg.wait_for_timeout(260)
                if name: await shot(name)
                if not slip: await mv(317, 150, 3); await mv(317, 130, 4)
                if slip: await pg.mouse.up()
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await until("L.pk.ready()"); await pg.wait_for_timeout(900); await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(400); await ev("L.launch.skip(); 1"); await pg.wait_for_timeout(300); await ev("g.howto = false; g.voice = null; 1")
            await dev('clasp'); check(await until("c?.mode === 'sit'", 3), f'x{K}: the dev panel: she sits down'); await mv(600, 325); await until("c.said.a && c.ls > 1.6", 4); g = await shot('stuck'); check(same(g, 'wide', (0, 100, 340, 315)), 'the whole picture, 1:1'); await until("c.said.b && c.ls > 1.2", 4); await shot('ask'); check(await ev("c.line") == "Unhook me? It's caught.", await ev("c.line"))
            await until("c.mode === 'in' && c.t > .25", 5); await shot('camera'); await until("c.mode === 'play' && c.t > .3", 4); g = await shot('back'); check(same(g, 'close', (0, 0, 200, 290)), 'her back, 1:1'); check({q for _, q in g.crop((0, 0, 380, 290)).getcolors(9999)} <= BACK | cols('close'), "the band in the picture's own colours"); await pg.wait_for_timeout(1500); await shot('hint')
            await hook('slack', True); await pg.wait_for_timeout(130); await shot('ow'); check(await ev("c.fails === 1 && c.hooks === 2 && c.face === 'ow'"), f"let go early: {await ev('c.line')}"); await pg.wait_for_timeout(1400)
            await hook(); check(await ev("c.hooks === 1 && c.fake > 0"), 'the first hook is out...'); await pg.mouse.up(); await pg.wait_for_timeout(330); await shot('one_hook'); check(await until("c.hooks === 2", 2), '...and it catches again'); await pg.wait_for_timeout(700); await shot('closed_it'); check(await ev("c.line") == 'Babe. You just closed it.', await ev("c.line")); await until("c.face === 'smile'", 4)
            await catch('sprung', "c.mode === 'pop' && c.t > .16"); await hook(); check(await ev("c.hooks === 1 && c.fake === 0"), 'the first one, really'); await pg.mouse.up(); await pg.wait_for_timeout(700); await shot('one'); await mv(290, 165); await pg.mouse.down(); await mv(317, 165, 5); await pg.wait_for_timeout(200); await mv(317, 145, 3); await shot('one_lift'); await mv(317, 130, 3); check(await until("c.mode === 'pop'", 1), 'the second'); await pg.mouse.up(); await mv(600, 325)
            await until("c.mode === 'out' && c.t > .3", 2); await shot('camera_back'); await caught('sprung'); await until("c.mode === 'out' && c.said.a && c.ls > 1.1", 4); g = await shot('open'); check(same(g, 'open', (0, 100, 340, 315)), 'undone, 1:1'); check(await ev("c.line") == 'Only took you a year.', await ev("c.line")); await until("c.mode === 'throw' && c.t > .2", 4); await shot('throw')
            await until("c.mode === 'lace' && c.t > 1.4", 4); g = await shot('lace'); check({q for _, q in g.crop((0, 40, 590, 290)).getcolors(9999)} <= WIDE, "the lace in the pictures' own colours"); await mv(250, 120); await pg.mouse.down(); await mv(290, 160, 6)
            fps = await pg.evaluate("async () => { let n = 0; const t = performance.now(); await new Promise(r => { const f = () => { n++; performance.now() - t > 900 ? r() : requestAnimationFrame(f); }; requestAnimationFrame(f); }); return n / (performance.now() - t) * 1000; }"); print(f'     x{K}: {fps:.0f} frames a second under the lace (no graphics card here)'); await shot('pull'); check(await ev("c.mode === 'lace' && c.lx > 30"), 'it follows his hand'); await mv(420, 200, 6); check(await until("c.mode === 'slow'", 1), 'off'); await pg.wait_for_timeout(120); await shot('off'); await pg.mouse.up(); await mv(600, 325)
            mood = await ev("n.mood"); await until("c.said.a && c.ls > .9 && c.t > 1.7", 4); g = await shot('too_slow'); check(same(g, 'slow', (0, 100, 340, 315)), 'in his T-shirt, 1:1'); check(await ev("c.line") == 'Too slow.', await ev("c.line")); check(await until("c.said.b && c.ls > 1.2", 5), 'her last word'); await shot('back_please'); check(await ev("c.line") == 'Can I have that back?', await ev("c.line")); check(await ev("n.mood") < max(mood, 1) and await ev("c.paid"), f"her Mood: {mood:.0f} to {await ev('n.mood'):.0f}"); check(await until("!c", 4), 'back at the desk')
            await dev('clasp'); await until("c?.t > 1", 3); await pg.keyboard.press('Escape'); check(await until("!c", 1) and not await ev("g.paused"), 'Esc: back at the desk, no pause')
            if len(KS) > 0:
                await dev('clasp'); await mv(20, 20); t0 = time.time(); check(await until("c?.said.idle && c.ls > .9", 24), 'left alone: "Need a tutorial?"'); await shot('tutorial'); check(await until("c.self && c.mode === 'out' && c.ls > .6 && c.t > .7", 18), 'she does it herself'); await shot('herself'); check(await until("!c", 30), f'and he is out after {time.time() - t0:.0f} s')
            check(not errs, f'no errors {errs[:2]}'); await cx.close()
        await b.close()
asyncio.run(main()); print('FAILED: ' + '; '.join(fails) if fails else 'PASS'); sys.exit(bool(fails))
