# The mouth as a cup (#413; the brim at his jaw's tip, #415): real pours with the mouse and Space in the try-out (?fuel); stills at x2 and x3 of
# the empty open mouth, a low level, half and full (the level set with __lnPool, view only, while it pours close), a real pour run over the brim, the stream landing on his jaw with nothing in
# his mouth (the film), the closed mouth after the drink (no tongue); a GIF of a real pour holding Space close (no override: the level as the
# rules have it). Reports the renderer's mouth numbers. No pass/fail (test/gfdrink.py has the checks). After `npm run build`.
#   python3 test/scripts/gf_cup.py [empty low half full over film closed space]
import asyncio, base64, io, math, os, sys
from playwright.async_api import async_playwright
from PIL import Image
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
X = 74; OUT = 'test/shots/gf'
WANT = sys.argv[1:] or ['empty', 'low', 'half', 'full', 'over', 'film', 'closed', 'space']
LEVEL = {'low': 0.3, 'half': 0.5, 'high': 0.75, 'full': 1.0, 'film': 0.0}   # #415: full puts the surface on the brim's row (his jaw's tip)
def can_for(hx, hy, a): return (hx - (12 * math.cos(a) + 40 * math.sin(a)), hy - (12 * math.sin(a) - 40 * math.cos(a)))
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for name in WANT:
            for k in ((2,) if name == 'space' else (2, 3)):
                pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
                await pg.goto('file://' + os.path.abspath('dist/index.html') + '?fuel'); await pg.wait_for_timeout(1500)
                await pg.evaluate(EV, "n.game.stage='drink'; n.game.opened=true; 0"); await pg.wait_for_timeout(900)
                if name in LEVEL: await pg.evaluate("k=>window.__lnPool(k)", LEVEL[name])
                sc = lambda x, y: ((X + 50 + x) * k, (68 + y) * k)
                f = await pg.evaluate("()=>window.__lnFluid()"); off = f['off']; mx, my = f['mx'], f['my']
                await pg.mouse.click(*sc(f['x'] + off[0], f['y'] + off[1])); await pg.wait_for_timeout(200)
                frames, shot, t0, ms, tend = [], False, None, None, None
                for i in range(1200):
                    f = await pg.evaluate("()=>window.__lnFluid()")
                    a = max(f['a'], 1.2); cx, cy = can_for(mx, my - 20, a); await pg.mouse.move(*sc(cx + off[0], cy + off[1]))
                    if t0 is None: t0 = f['t']
                    tt = f['t'] - t0
                    tilt = name not in ('empty',) and f['held']
                    if not f['held'] and tt > 1 and tend is None: tend = tt
                    await (pg.keyboard.down(' ') if tilt else pg.keyboard.up(' '))
                    if name == 'space' and i % 2 == 0:
                        u = await pg.evaluate("()=>document.getElementById('fuelArea').toDataURL()")
                        frames.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').crop((X + 46, 30, X + 446, 330)).resize((800, 600), Image.NEAREST))
                    want = (name == 'empty' and tt > 1.5) or (name in LEVEL and f['pouringNow'] and f['caughtNow'] > 0 and tt > 1.5) \
                        or (name == 'closed' and tend is not None and tt - tend > 0.25) \
                        or (name == 'over' and f['mouthFill'] >= f['cap'] - 0.5 and f['pouringNow'])
                    if not shot and want and name != 'space':
                        shot = True; await pg.wait_for_timeout(30); ms = await pg.evaluate("()=>window.__lootnight.pk.ebMap.mouthStats()")
                        im = Image.open(io.BytesIO(await pg.screenshot())); x0, y0 = (X + 46) * k, 30 * k; im.crop((x0, y0, x0 + 400 * k, y0 + 300 * k)).save(f'{OUT}/cup_{name}_x{k}.png')
                    if shot or (tend is not None and tt - tend > 1.2) or tt > 20: break
                    await pg.wait_for_timeout(20)
                await pg.keyboard.up(' ')
                print(f'{name} x{k}: still {shot}; mouth {ms}; drunk {f["drunk"]}')
                if frames: frames[0].save(f'{OUT}/cup_space_x2.gif', save_all=True, append_images=frames[1:], duration=45, loop=0); print('gif', len(frames))
                await pg.close()
        await b.close()
asyncio.run(main())
