# Review GIFs for #256 (no pass/fail): the Gaoler's thrown-out scene from floor 5 (he stands there) and from floor 3 (his voice
# far off), and the first-kill still. The game stepped frame by frame (__lnFallenSeek; the still's own clock set by hand), the
# battle area captured at x2, 15 frames a second. Run after `npm run build`. Output: test/shots/gaoler_*.gif
import asyncio, os, io
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0"
FPS = 15

async def grid(pg):
    s = await pg.evaluate("()=>{const s=__lnScale(); return {k:s.k, png:s.backing()}}")
    import base64, numpy as np
    k = s['k']; back = np.asarray(Image.open(io.BytesIO(base64.b64decode(s['png'].split(',')[1]))).convert('RGB'))
    g = back.reshape(360, k, 640, k, 3)[:, 0, :, 0, :]
    return Image.fromarray(g[8:8 + 232, 157:157 + 334].astype('uint8')).resize((668, 464), Image.NEAREST)

def gif(frames, path):
    pal = [f.convert('P', palette=Image.ADAPTIVE, colors=255) for f in frames]
    pal[0].save(path, save_all=True, append_images=pal[1:], duration=int(1000 / FPS), loop=0, optimize=False)
    print('wrote', path, len(frames), 'frames')

async def battle(pg, ev):
    await ev("g.timeScale = 1; 0"); await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
    for _ in range(80):
        if await ev("n.phase") == 'battle': break
        await pg.wait_for_timeout(150)

async def scene(pg, ev, floor5, path):
    await battle(pg, ev)
    if floor5:   # the front enemy becomes the Gaoler, the floor his
        await ev("n.floor = 5; const e = n.enemies[0]; e.defId = 'bailiff'; e.name = 'The Gaoler'; e.boss = true; e.hp = e.maxHp = 9999; 0")
    await ev("n.enemies.forEach(e => { e.atk = 0; }); S.g.heroes.forEach(h => { h.hp = 0; h.downed = true; }); 0")
    for _ in range(40):
        if await ev("!!n.fallen"): break
        await pg.wait_for_timeout(50)
    await ev("g.timeScale = 0; 0")
    frames = []
    for i in range(int(10.6 * FPS)):
        await pg.evaluate("t=>window.__lnFallenSeek(t)", i / FPS); await pg.wait_for_timeout(15)
        frames.append(await grid(pg))
    await pg.evaluate("t=>window.__lnFallenSeek(t)", 11.0)   # to its end: in town, the scene over
    gif(frames, path)

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(300)
        await ev(QUIET)
        await scene(pg, ev, True, 'test/shots/gaoler_thrown_floor5.gif')
        await ev("n.runCard = null; 0")
        await scene(pg, ev, False, 'test/shots/gaoler_thrown_floor3.gif')
        # the first-kill still, on its own clock
        await ev("n.runCard = null; 0"); await battle(pg, ev)
        await ev("g.timeScale = 0; n.still = { id: 'gaoler_dead', t: 0, skip: null }; 0")
        frames = []
        for i in range(int(5.0 * FPS)):
            await ev(f"n.still.t = {i / FPS}; 0"); await pg.wait_for_timeout(40)
            frames.append(await grid(pg))
        gif(frames, 'test/shots/gaoler_dead_still.gif')
        await b.close()
asyncio.run(main())
