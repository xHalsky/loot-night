# Pour and pause (#414): a real pour in the try-out (?fuel) at x2 with the mouse and Space, driven with the real mouse and Space: `pause` tilts
# until his mouth is a third full, lets go and waits until it is nearly empty and nothing is in the air; `hold` holds Space from the start
# (the brim, the cough). A GIF of each (test/shots/gf/pause_<mode>_x2.gif) and the pour's numbers. No pass/fail
# (test/pour.ts has the targets). After `npm run build`.   python3 test/scripts/gf_pause.py [pause hold]
import asyncio, base64, io, os, sys
from playwright.async_api import async_playwright
from PIL import Image
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
X = 74; OUT = 'test/shots/gf'; K = 2
def can_for(hx, hy, a):
    import math
    return (hx - (12 * math.cos(a) + 40 * math.sin(a)), hy - (12 * math.sin(a) - 40 * math.cos(a)))
async def drive(pg, mode):
    k = K; sc = lambda x, y: ((X + 50 + x) * k, (68 + y) * k)
    f = await pg.evaluate("()=>window.__lnFluid()"); off = f['off']; mx, my = f['mx'], f['my']
    await pg.mouse.click(*sc(f['x'] + off[0], f['y'] + off[1])); await pg.wait_for_timeout(150)
    frames, on, down, t0, tend, i = [], True, False, None, None, 0
    while True:
        f = await pg.evaluate("()=>window.__lnFluid()")
        if t0 is None: t0 = f['t']
        tt = f['t'] - t0
        cx, cy = can_for(mx, my - 20, max(f['a'], 1.2)); await pg.mouse.move(*sc(cx + off[0], cy + off[1]))
        if mode == 'skilled': on = f['mouthFill'] < f['cap'] / 2   # #416 one go, easing off while his mouth is half full
        elif mode == 'pause':
            if on and f['mouthFill'] >= f['cap'] / 3: on = False
            elif not on and f['mouthFill'] < 0.5 and f['air'] == 0: on = True
        want = on and f['held'] and f['inCan'] > 0
        if want != down: await (pg.keyboard.down(' ') if want else pg.keyboard.up(' ')); down = want
        i += 1
        if i % 3 == 0:
            u = await pg.evaluate("()=>document.getElementById('fuelArea').toDataURL()")
            frames.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').crop((X + 46, 30, X + 446, 330)).resize((800, 600), Image.NEAREST))
        if not f['held'] and tt > 1 and tend is None: tend = tt
        if (tend is not None and tt - tend > 1.0) or tt > 50: break
        await pg.wait_for_timeout(15)
    await pg.keyboard.up(' ')
    tr = await pg.evaluate("()=>window.__lnTrick()")
    return frames, tt, f['drunk'], tr['score'], tr['bails']
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for mode in (sys.argv[1:] or ['skilled', 'pause', 'hold']):
            pg = await b.new_page(viewport={'width': 640 * K, 'height': 360 * K})
            await pg.goto('file://' + os.path.abspath('dist/index.html') + '?fuel'); await pg.wait_for_timeout(1500)
            await pg.evaluate(EV, "n.game.stage='drink'; n.game.opened=true; 0"); await pg.wait_for_timeout(900)
            fr, secs, drunk, trick, bails = await drive(pg, mode)
            fr[0].save(f'{OUT}/pause_{mode}_x2.gif', save_all=True, append_images=fr[1:], duration=90, loop=0)
            print(f"{mode}: {round(100 * drunk / 80)}% down, {secs:.1f} s of game time, trick {trick}, bails {bails}, frames {len(fr)}")
            await pg.close()
        await b.close()
asyncio.run(main())
