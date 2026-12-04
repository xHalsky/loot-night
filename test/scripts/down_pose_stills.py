# Stills for a downed hero (D1, claude/loot-night-down-pose.md): kneeling and limping while the party lives, lying and
# mid-fall in a wipe, at x1 (the grid's own pixels) and x3, plus the party and Dutch's fall forward. Review only,
# no pass/fail. Time held still (timeScale 0), the death's and the wipe's ages set by hand.
# Run after `npm run build`. Output: test/shots/downpose_*.png
import asyncio, os, io, json, base64, sys, numpy as np
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
sys.path.insert(0, 'test')
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, D=window.__lnDown; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0"
POS_X = [126, 87, 56, 21]
CONTACT = {'knight': 1.45, 'rogue': 1.03, 'mage': 1.58, 'healer': 1.65}
NAME = {'knight': 'Dutch', 'rogue': 'Hixx', 'mage': 'Hudzor', 'healer': 'Arkbishop'}
TOPPLE = 0.22

async def setup(b):
    pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>window.__lootnight.audio.init()"); await pg.wait_for_timeout(1500)
    await ev(QUIET)
    await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
    for _ in range(80):
        if await ev("n.phase") == 'battle': break
        await pg.wait_for_timeout(150)
    await ev("n.enemies.forEach(e => { e.atk = 0; e.hp = e.maxHp = 1e9; }); g.heroes.forEach(h => { h.hp = 1e6; }); g.timeScale = 0; n.juice = []; 0")
    return pg, ev, errs

async def grid(pg):
    s = await pg.evaluate("()=>{const s=__lnScale(); return {k:s.k, png:s.backing()}}")
    k = s['k']; back = np.asarray(Image.open(io.BytesIO(base64.b64decode(s['png'].split(',')[1]))).convert('RGBA')).astype(int)
    return back.reshape(360, k, 640, k, 4)[:, 0, :, 0, :3].astype('uint8')

def crop(g, i, w=84, top=160):   # the lane round hero i (game screen at 157, 8); top 128 for a figure still up
    x = 157 + POS_X[i]; return g[8 + top:8 + 205, x - 34:x - 34 + w]

def up(im, k): return Image.fromarray(im).resize((im.shape[1] * k, im.shape[0] * k), Image.NEAREST)

FALLEN = "n.fallen = {t: %s, floor: 1, items: 0, gold: 0, souls: 0, first: false, seen: false, skip: null, town: false, fired: [], bag: [], gear: []}; n.phase = 'fallen'; 0"

async def reset(ev):
    await ev("g.heroes.forEach(h => { h.downed = false; h.hp = 1e6; h.dfx = undefined; }); n.fallen = null; n.phase = 'battle'; 0")

async def down(pg, ev, i, fell):
    await ev(f"D.fell({i}); const h=g.heroes[{i}]; h.dfx.fell={fell}; h.dfx.begun=true; h.dfx.rise=null; 0")

async def wipe(pg, ev, last, w):
    """every hero down: hero `last` died as the wipe began (w seconds ago), the others knelt long before"""
    for i in range(4): await down(pg, ev, i, w if i == last else 99)
    await ev(FALLEN % w); await pg.wait_for_timeout(150)
    return await grid(pg)

def sheet(name, title, a, b, la, lb):
    W, H = a.shape[1], a.shape[0]
    im = Image.new('RGB', (W * 3 * 2 + 30, H * 3 + H + 40), (24, 24, 28)); d = ImageDraw.Draw(im)
    d.text((6, 4), f'{title}: {la} | {lb}   x1 (above) and x3', fill=(220, 220, 220))
    im.paste(up(a, 1), (6, 18)); im.paste(up(b, 1), (W + 18, 18)); im.paste(up(a, 3), (6, H + 30)); im.paste(up(b, 3), (W * 3 + 24, H + 30))
    im.save(f'test/shots/{name}.png')

def strip(name, frames):
    W, H = frames[0].shape[1], frames[0].shape[0]; im = Image.new('RGB', (W * 3 * len(frames), H * 3), (24, 24, 28))
    for k, f in enumerate(frames): im.paste(up(f, 3), (k * W * 3, 0))
    im.save(f'test/shots/{name}.png')

async def main():
    os.makedirs('test/shots', exist_ok=True)
    for f in os.listdir('test/shots'):
        if f.startswith('downpose_'): os.remove('test/shots/' + f)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg, ev, errs = await setup(b)
        order = json.loads(await ev("JSON.stringify(g.heroes.map(h => h.id))"))
        for i, hid in enumerate(order):
            C = CONTACT[hid]
            # down while the party lives: kneeling, dark; then limping along the walk
            await down(pg, ev, i, 99); await pg.wait_for_timeout(150); kneel = crop(await grid(pg), i, top=128)
            await ev("n.phase = 'walk'; 0"); await pg.wait_for_timeout(150); kneel_walk = crop(await grid(pg), i, top=128); limps = []
            for _ in range(6): await pg.wait_for_timeout(170); limps.append(crop(await grid(pg), i, 56, 128))
            await reset(ev)
            # the wipe: lying, and mid-fall as the last to die
            lie = crop(await wipe(pg, ev, i, 1.9), i); await reset(ev)
            mid = crop(await wipe(pg, ev, i, round(C - TOPPLE * 0.5, 3)), i); await reset(ev)
            sheet(f'downpose_{hid}_down', f'{NAME[hid]} down (party alive)', kneel, kneel_walk, 'kneeling', 'limping on the walk')
            sheet(f'downpose_{hid}_wipe', f'{NAME[hid]} in a wipe', lie, mid, 'lying', 'mid-fall')
            strip(f'downpose_{hid}_limp', limps)
            for nm, im in (('kneel', kneel), ('lying', lie), ('fall', mid)):
                Image.fromarray(im).save(f'test/shots/downpose_{hid}_{nm}_x1.png'); up(im, 3).save(f'test/shots/downpose_{hid}_{nm}_x3.png')
            # Dutch's whole fall forward, frame by frame
            if hid == 'knight':
                fr = []
                for q in (0.0, 0.25, 0.5, 0.75, 1.0):
                    fr.append(crop(await wipe(pg, ev, i, round(C - TOPPLE + TOPPLE * q, 3)), i)); await reset(ev)
                strip('downpose_knight_fallstrip', fr)
        # the whole party: one kneeling in a fight; the four lying in the wipe's hold; the kneelers going over in turn
        await down(pg, ev, 2, 99); await pg.wait_for_timeout(150); up((await grid(pg))[8 + 140:8 + 206, 157:157 + 170], 3).save('test/shots/downpose_party_one_down_x3.png'); await reset(ev)
        up((await wipe(pg, ev, 0, 1.9))[8 + 140:8 + 206, 157:157 + 170], 3).save('test/shots/downpose_party_wiped_x3.png'); await reset(ev)
        up((await wipe(pg, ev, 3, 0.75))[8 + 140:8 + 206, 157:157 + 170], 3).save('test/shots/downpose_party_wiping_x3.png'); await reset(ev)
        print('page errors', errs)
        await b.close()
asyncio.run(main())
