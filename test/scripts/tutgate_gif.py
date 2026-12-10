# Review GIF for A1 (#348, 0.247.0; no pass/fail): thrown out on a fresh save, the tutorials live, x2. Ravenhold's Pointer
# (`town`) comes due by its own trigger the moment the party is back in town (a plot he can afford): it waits out the rest of
# the scene, the run's card (read, then OK), and shows only once the town has been clear and yours for TUT_AFTER_SCENE_SEC. The monitor at x2, 6 frames a second, real time; the frame counter's top-left label says
# what owns the screen (L.tut.clear()). Run after `npm run build`. Output: docs/review/tutgate/thrown_out_x2.gif
import asyncio, os, io, base64
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
FPS, OUT = 6, 'docs/review/tutgate'
async def frame(pg, label):
    s = await pg.evaluate("()=>{const s=__lnScale(); return {k:s.k, png:s.backing()}}")
    k = s['k']; back = np.asarray(Image.open(io.BytesIO(base64.b64decode(s['png'].split(',')[1]))).convert('RGB'))
    im = Image.fromarray(back[8 * k:(8 + 232) * k, 157 * k:(157 + 334) * k].astype('uint8'))
    d = ImageDraw.Draw(im); d.rectangle([0, im.height - 16, im.width, im.height], fill=(10, 8, 20)); d.text((6, im.height - 14), label, fill=(241, 169, 52))
    return im
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 3; window.__lnTutorials = true')
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'howtoClose')
        await ev("g.realLifeOff = true; g.gold = 9999; g.mats = 9999; L.tut.ids().filter(i => i !== 'town').forEach(i => L.tut.did(i)); 0")   # only Ravenhold's Pointer is left, and a plot he can afford
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
        for _ in range(80):
            if await ev("n.phase") == 'battle': break
            await pg.wait_for_timeout(150)
        await ev("n.floor = 5; const e = n.enemies[0]; e.defId = 'bailiff'; e.name = 'The Gaoler'; e.boss = true; e.hp = e.maxHp = 9999; n.enemies.forEach(q => { q.atk = 0; }); S.g.heroes.forEach(h => { h.hp = 0; h.downed = true; }); 0")
        for _ in range(60):
            if await ev("!!n.fallen"): break
            await pg.wait_for_timeout(50)
        frames, due, shown, t0, card_at = [], False, None, None, None
        import time
        t0 = time.time()
        while time.time() - t0 < 60:
            st = await ev("JSON.stringify([L.tut.clear(), (L.tut.cur()||{}).id || '', !!n.fallen && n.fallen.kind, n.location])")
            import json
            clr, cur, fk, loc = json.loads(st)
            if not due and await ev("L.tut.queue.some(q => q.id === 'town')"): due = True   # back in town: Ravenhold's Pointer comes due (its own trigger)
            if await ev("!!n.runCard") and time.time() - (card_at := card_at or time.time()) > 3: await pg.evaluate(GO, 'runCardOk')   # he reads the run's card, then OK
            if fk == 'thrown' and await ev("!!(n.fallen && n.fallen.B && n.fallen.t >= n.fallen.B.card + 4)"): await pg.keyboard.press('Space')   # he has read the card
            label = f"t {time.time() - t0:5.1f} s   {'scene: ' + clr['scene'] if clr['scene'] else 'clear %.1f s' % clr['clear']}   {'callout due' if due and not cur and shown is None else ''}{'CALLOUT: ' + cur if cur else ''}"
            frames.append(await frame(pg, label))
            if cur and shown is None: shown = time.time()
            if shown and time.time() - shown > 3: break
            await pg.wait_for_timeout(int(1000 / FPS) - 60)
        pal = [f.convert('P', palette=Image.ADAPTIVE, colors=255) for f in frames]
        path = f'{OUT}/thrown_out_x2.gif'; pal[0].save(path, save_all=True, append_images=pal[1:], duration=int(1000 / FPS), loop=0)
        print('wrote', path, len(frames), 'frames', os.path.getsize(path) // 1024, 'KB')
        await b.close()
asyncio.run(main())
