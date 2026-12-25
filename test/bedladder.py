# The bed ladder (claude/loot-night-bed-ladder.md, #625) in Chrome (and Firefox) at x2 and x3 with the real mouse: the dev panel's four buttons, brushing her hair, the lamp, the duvet pulled and won, let go, Esc; every picture 1:1 in its
# own colours, every bent pixel one block of the grid and no new colour, the night waiting under it, the frame rate while the cloth strains. After `npm run build`. python3 test/bedladder.py [2 3]; stills test/shots/bed/
import asyncio, io, os, re, sys
from PIL import Image
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; OUT = 'test/shots/bed'; os.makedirs(OUT, exist_ok=True); fails = []
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, b=L.bed.now(); return eval(js)}"
GO = re.search(r'^GO = "(.*)"$', open('test/launch.py').read(), re.M).group(1); A = lambda k: Image.open(f'src/assets/scenes/placeholder/night_{k}.png').convert('RGB')
MOON = {c for k in ('dark', 'asleep', 'duvet', 'mine') for _, c in A(k).getcolors(999)}
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
async def main():
    url = 'file://' + os.path.abspath('dist/index.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); ev = lambda js: pg.evaluate(EV, js)
            async def until(js, s=8):
                for _ in range(int(s * 50)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(20)
                return False
            mv = lambda x, y, st=1: pg.mouse.move((17 + x) * K, (15 + y) * K, steps=st)
            async def shot(name):
                im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); im.save(f'{OUT}/{name}_x{K}.png'); q = im.crop((17 * K, 15 * K, 623 * K, 345 * K)); g = q.resize((606, 330), Image.NEAREST); check(g.resize(q.size, Image.NEAREST).tobytes() == q.tobytes(), f'x{K} {name}: every grid pixel is one block'); return g
            same = lambda g, k, box: g.crop(box).tobytes() == A(k).crop(box).tobytes()
            async def dev(arg): await pg.evaluate("([a,arg])=>{const e=document.createElement('button');e.dataset.act=a;e.dataset.arg=arg;document.getElementById('stage').appendChild(e);e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));e.remove()}", ['dbgBed', arg])
            await pg.goto(url); await until("L.pk.ready()"); await pg.wait_for_timeout(800); await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(400); await ev("L.launch.skip(); 1"); await pg.wait_for_timeout(300); await ev("g.howto = false; g.voice = null; 1"); check(await until("L.bed.ready()"), f'x{K}: its pictures are in')
            clock = await ev("n.clock"); await dev('1'); check(await until("b?.mode === 'hair'", 2), 'the dev panel: with her'); await mv(40, 40); await pg.wait_for_timeout(2300); g = await shot('hair'); check(same(g, 'hair', (0, 70, 200, 280)), 'her hair over her face, 1:1')
            await mv(190, 200); await pg.mouse.down(); await mv(230, 130, 8); check(await ev("b.p > 0.15 && b.p < 1"), 'the real mouse brushes it'); await pg.wait_for_timeout(80); await shot('hair_half'); await pg.mouse.up()
            for _ in range(8):
                if not await ev("b.mode === 'hair'"): break
                await mv(180, 205); await pg.mouse.down(); await mv(240, 110, 10); await pg.mouse.up()
            check(await until("b.mode === 'hi'", 2), 'her second eye finds him'); await mv(590, 315); await pg.wait_for_timeout(700); g = await shot('hi'); check(same(g, 'awake', (0, 70, 400, 330)), 'her awake, 1:1'); check(await until("L.bed.view().lamp", 6), '"Lamp."'); await pg.wait_for_timeout(350); await shot('lamp'); await mv(259, 30); await pg.mouse.click((17 + 259) * K, (15 + 30) * K); check(await ev("b.mode === 'kiss'"), 'a real click on the lamp'); await pg.wait_for_timeout(900); await shot('kiss')
            await mv(590, 315); check(await until("b.mode === 'sleep' && b.t > 1.6", 6), 'asleep'); g = await shot('asleep'); check(same(g, 'asleep', (0, 0, 580, 305)), 'her asleep, 1:1'); check(await until("!b", 5), 'over'); check(await ev("n.clock") - clock < 1, 'the night waited under it')
            await dev('2'); await until("b?.mode === 'duvet'", 2); await mv(350, 150); await pg.wait_for_timeout(2400); g = await shot('duvet'); check(same(g, 'duvet', (0, 80, 230, 330)), 'the duvet, 1:1'); await mv(270, 280); await pg.mouse.down(); await mv(262, 294, 4); await pg.wait_for_timeout(350); g = await shot('corner'); check(same(g, 'duvet', (0, 60, 145, 330)) and same(g, 'duvet', (440, 60, 606, 290)), 'the corner follows; her face, her arm and her leg stay still'); check(not same(g, 'duvet', (200, 240, 330, 320)), '...and the cloth moves')
            await mv(235, 326, 6); check(await until("b.mode === 'mine'", 2), '"Mine!"'); await pg.wait_for_timeout(500)
            fps = await pg.evaluate("async () => { let n = 0; const t = performance.now(); await new Promise(r => { const f = () => { n++; performance.now() - t > 900 ? r() : requestAnimationFrame(f); }; requestAnimationFrame(f); }); return n / (performance.now() - t) * 1000; }"); print(f'     x{K}: {fps:.0f} frames a second while the cloth strains (no graphics card here)')
            g = await shot('mine'); cs = {c for _, c in g.crop((60, 90, 540, 250)).getcolors(9999)}; check(cs <= MOON, f'the bent cloth keeps the picture\'s own colours ({len(cs - MOON)} others)'); await pg.mouse.up(); await pg.wait_for_timeout(120); await shot('weak'); check(await ev("b.mode === 'mine' && ['Ha. Weak.', 'Nope.', 'My duvet.'].includes(b.line)"), f"let go: {await ev('b.line')}")
            await mv(270, 260); await pg.mouse.down(); await mv(225, 326, 6); check(await until("b.mode === 'won'", 5), 'pulled in: she comes with it'); await pg.mouse.up(); await pg.wait_for_timeout(1700); await shot('ours'); await pg.keyboard.press('Escape'); check(await until("!b", 2), 'Esc ends it')
            await dev('3'); await until("b?.said.a && b.ls > 0.6", 4); await shot('very_late'); await pg.keyboard.press('Escape'); await until("!b", 2); await dev('morning'); check(await until("b?.said.b && b.ls > 0.7", 7), 'the morning'); g = await shot('morning'); check(same(g, 'chest', (300, 0, 606, 330)), 'on his chest, 1:1'); await pg.keyboard.press('Escape'); await until("!b", 2)
            check(not errs, f'no errors {errs[:2]}'); await cx.close()
        await b.close()
asyncio.run(main()); print('FAILED: ' + '; '.join(fails) if fails else 'PASS'); sys.exit(bool(fails))
