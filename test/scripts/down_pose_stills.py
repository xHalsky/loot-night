# Stills for a downed hero lying down (D1, claude/loot-night-down-pose.md): per hero a lying and a mid-fall still, at x1
# (the grid's own pixels) and x3, a filmstrip of the whole fall and the get-up, and the four lying together. Review only,
# no pass/fail. Time held still (timeScale 0), the death's age set on the hero's dfx, so every still is the same each run.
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

def crop(g, i, w=84):   # the lane round hero i (game screen at 157, 8)
    x = 157 + POS_X[i]; return g[8 + 160:8 + 205, x - 34:x - 34 + w]

def up(im, k): return Image.fromarray(im).resize((im.shape[1] * k, im.shape[0] * k), Image.NEAREST)

async def pose(pg, ev, i, fell=None, rise=None, down=True):
    if down: await ev(f"D.fell({i}); const h=g.heroes[{i}]; h.dfx.fell={fell}; h.dfx.begun=true; h.dfx.rise=null; 0")
    else: await ev(f"const h=g.heroes[{i}]; h.downed=false; h.hp=1e6; h.dfx={{fell:null,begun:false,rise:{rise},deny:null,key:false}}; 0")
    await pg.wait_for_timeout(120)
    return await grid(pg)

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg, ev, errs = await setup(b)
        order = json.loads(await ev("JSON.stringify(g.heroes.map(h => h.id))"))
        print(order)
        sheets = []
        for i, hid in enumerate(order):
            C = CONTACT[hid]
            lie = crop(await pose(pg, ev, i, 99), i); mid = crop(await pose(pg, ev, i, round(C - TOPPLE * 0.5, 3)), i)
            await ev(f"g.heroes[{i}].downed=false; g.heroes[{i}].dfx=undefined; 0")
            W, H = lie.shape[1], lie.shape[0]
            sheet = Image.new('RGB', (W * 3 * 2 + 30, H * 3 + H + 40), (24, 24, 28)); d = ImageDraw.Draw(sheet)
            d.text((6, 4), f'{NAME[hid]}: lying | mid-fall   x1 (above) and x3', fill=(220, 220, 220))
            sheet.paste(up(lie, 1), (6, 18)); sheet.paste(up(mid, 1), (W + 18, 18))
            sheet.paste(up(lie, 3), (6, H + 30)); sheet.paste(up(mid, 3), (W * 3 + 24, H + 30))
            sheet.save(f'test/shots/downpose_{hid}.png'); sheets.append((hid, lie, mid))
            up(lie, 3).save(f'test/shots/downpose_{hid}_lying_x3.png'); up(mid, 3).save(f'test/shots/downpose_{hid}_fall_x3.png')
            Image.fromarray(lie).save(f'test/shots/downpose_{hid}_lying_x1.png'); Image.fromarray(mid).save(f'test/shots/downpose_{hid}_fall_x1.png')
        # the whole fall, frame by frame, then the get-up
        for i, hid in enumerate(order):
            C = CONTACT[hid]; ages = [0.0, 0.12, 0.3, 0.55, C - TOPPLE - 0.01, C - TOPPLE * 0.75, C - TOPPLE * 0.5, C - TOPPLE * 0.25, C, C + 0.1, C + 0.3, 99]
            frames = [crop(await pose(pg, ev, i, round(a, 3)), i, 84) for a in ages]
            rises = [crop(await pose(pg, ev, i, rise=r, down=False), i, 84) for r in [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]]
            await ev(f"g.heroes[{i}].downed=false; g.heroes[{i}].dfx=undefined; 0")
            W, H = frames[0].shape[1], frames[0].shape[0]
            strip = Image.new('RGB', (W * 3 * 6 + 20, H * 3 * 3 + 20), (24, 24, 28))
            for k, f in enumerate(frames): strip.paste(up(f, 3), ((k % 6) * W * 3 + 4, (k // 6) * H * 3 + 4))
            for k, f in enumerate(rises): strip.paste(up(f, 3), ((k % 6) * W * 3 + 4, (2 * H * 3) + 8 + 0)) if k == 0 else None
            row = Image.new('RGB', (W * 3 * len(rises), H * 3), (24, 24, 28))
            for k, f in enumerate(rises): row.paste(up(f, 3), (k * W * 3, 0))
            full = Image.new('RGB', (strip.width, H * 3 * 2 + H * 3 + 8), (24, 24, 28)); full.paste(strip.crop((0, 0, strip.width, H * 3 * 2)), (0, 0)); full.paste(row, (0, H * 3 * 2 + 8))
            full.save(f'test/shots/downpose_{hid}_strip.png')
        # the four lying together, and the party standing with one down
        for i in range(4): await pose(pg, ev, i, 99)
        g = await grid(pg); party = g[8 + 140:8 + 206, 157:157 + 160]
        up(party, 4).save('test/shots/downpose_party_all_x4.png')
        for i in range(4): await ev(f"g.heroes[{i}].downed=false; g.heroes[{i}].dfx=undefined; 0")
        print('page errors', errs)
        await b.close()
asyncio.run(main())
