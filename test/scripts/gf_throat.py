# Into the throat (#408): real pours with the mouse and Space in the try-out (?fuel): close over his mouth, from high up, onto his jaw's
# front (it spills), and the empty open mouth (the room through the gap); a GIF of each and stills at x2 and x3, into
# test/shots/gf/throat_*. Reports each pour's share and the renderer's mouth numbers (liquid drawn in the gap, any of the gap still in the
# old fill). No pass/fail (test/gfdrink.py has the checks). After `npm run build`.   python3 test/scripts/gf_throat.py [close high jaw empty]
import asyncio, base64, io, json, math, os, sys
from playwright.async_api import async_playwright
from PIL import Image
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
X = 74; OUT = 'test/shots/gf'
WANT = sys.argv[1:] or ['close', 'high', 'jaw', 'empty']
SPOT = {'close': (20, 0), 'high': (150, -45), 'jaw': (10, -50), 'empty': (40, 0)}   # the hole this far over his mouth, dx to the side (jaw: over his chin)
def can_for(hx, hy, a): return (hx - (12 * math.cos(a) + 40 * math.sin(a)), hy - (12 * math.sin(a) - 40 * math.cos(a)))
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for name in WANT:
            for k in (2, 3):
                pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
                await pg.goto('file://' + os.path.abspath('dist/index.html') + '?fuel'); await pg.wait_for_timeout(1500)
                await pg.evaluate(EV, "n.game.stage='drink'; n.game.opened=true; 0"); await pg.wait_for_timeout(900)
                sc = lambda x, y: ((X + 50 + x) * k, (68 + y) * k)
                f = await pg.evaluate("()=>window.__lnFluid()"); off = f['off']; mx, my = f['mx'], f['my']
                h, dx = SPOT[name]
                await pg.mouse.click(*sc(f['x'] + off[0], f['y'] + off[1])); await pg.wait_for_timeout(200)
                frames, shot, t0, caught, last, hist, ms = [], False, None, [], 0, [], None
                for i in range(900):
                    f = await pg.evaluate("()=>window.__lnFluid()")
                    a = max(f['a'], 1.2); hy = my - h if h < 999 else 6 + 40
                    cx, cy = can_for(mx + dx, hy, a); await pg.mouse.move(*sc(cx + off[0], cy + off[1]))
                    rate = f['left'] - last
                    if t0 is None: t0 = f['t']
                    tt = f['t'] - t0
                    # a careful hand (test/pour.ts's careful bot): tilt while fewer than 4 drops came out in the last half second
                    hist.append((tt, f['left'])); prev = [l for (t1, l) in hist if tt - t1 >= 0.5]
                    if name != 'empty' and f['left'] - (prev[-1] if prev else 0) < 4: await pg.keyboard.down(' ')
                    else: await pg.keyboard.up(' ')
                    if k == 2 and i % 2 == 0:
                        u = await pg.evaluate("()=>document.getElementById('fuelArea').toDataURL()")
                        frames.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').crop((X + 46, 30, X + 446, 330)).resize((800, 600), Image.NEAREST))
                    want = (name == 'empty' and tt > 1.5) or (name == 'jaw' and f['pouringNow'] and tt > 3) or (name in ('close', 'high') and f['inCan'] < 62 and f['pouringNow'] and f['caughtNow'] > 0 and tt > 2.5)
                    if not shot and want:   # mid-pour: it pours now and goes in now (the empty mouth: picked up, not tilted)
                        shot = True; ms = await pg.evaluate("()=>window.__lootnight.pk.ebMap.mouthStats()"); im = Image.open(io.BytesIO(await pg.screenshot())); x0, y0 = (X + 46) * k, 30 * k; im.crop((x0, y0, x0 + 400 * k, y0 + 300 * k)).save(f'{OUT}/throat_{name}_x{k}.png')
                    caught.append((tt, f['drunk']))
                    last = f['left']
                    if (f['inCan'] == 0 and f['left'] >= 80) or tt > 30 or (name == 'empty' and tt > 3): break
                    await pg.wait_for_timeout(20)
                await pg.keyboard.up(' '); await pg.wait_for_timeout(1200)
                f = await pg.evaluate("()=>window.__lnFluid()")
                secs = [int(t) for t, d in caught]
                dry = [s for s in range(1, max(secs) if secs else 1) if not any(d2 > d1 for (t1, d1), (t2, d2) in zip(caught, caught[1:]) if s <= t1 < s + 1)]
                print(f'{name} x{k}: {round(100 * f["drunk"] / 80)}% down in {caught[-1][0]:.1f} s; at the still: {ms if shot else None}')
                if frames: frames[0].save(f'{OUT}/throat_{name}_x2.gif', save_all=True, append_images=frames[1::2], duration=70, loop=0)
                await pg.close()
        await b.close()
asyncio.run(main())
