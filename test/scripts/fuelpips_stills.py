# Goblin Fuel's rooms on the pips (the fuel rush F1, #483; claude/loot-night-fuel-rush.md §2a, §8), stills only, in Chrome at x2 and x3
# (test/shots/fuelpips/): a rush inside one floor (acid frames from the room he's in, then the crash's crimson), a rush that runs past
# the floor's door ("+2" in acid, the crash's "+N" in crimson), the preview with the real mouse on the desk's Drink button (dashed), the
# crash alone. The rules aren't wired (F2): each state is set on the night by hand (rushRooms, crashRooms, cansTonight). After `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/fuelpips'
ROOMS = "n.rooms = [{t:'pack',done:true},{t:'pack'},{t:'curio',gap:1},{t:'elite'},{t:'chest',gap:2},{t:'pack'}]; n.battleIdx = 1; n.phase = 'battle'; "
CASES = [
    ('rush_inside', ROOMS + "n.rushRooms = 3; n.crashRooms = 2; n.cansTonight = 1; 0"),
    ('rush_carry', ROOMS + "n.rooms[1].done = true; n.rooms[2].done = true; n.battleIdx = 2; n.rushRooms = 5; n.crashRooms = 4; n.cansTonight = 2; 0"),
    ('crash_only', ROOMS + "n.rushRooms = 0; n.crashRooms = 2; n.cansTonight = 1; 0"),
]
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script("window.__lnDay = 4; localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose')
            await ev("n.note = null; g.realLifeOff = true; g.heroes.forEach(h => h.level = 8); g.monsters = 3; n.turn = null; 0")
            await go('portal')
            for _ in range(150):
                if await ev("n.location==='dungeon' && n.phase==='battle'"): break
                await pg.wait_for_timeout(100)
            await ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999;e.atk=0}); g.timeScale=0; 0"); await pg.wait_for_timeout(300)
            r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
            clip = {'x': r[0], 'y': r[1], 'width': 150 * r[2], 'height': 34 * r[2]}
            for name, js in CASES:
                await ev(js); await pg.wait_for_timeout(300)
                await pg.screenshot(path=f'{OUT}/{name}_x{k}.png', clip=clip)
                await pg.screenshot(path=f'{OUT}/{name}_frame_x{k}.png')
            # the preview: the real mouse on the desk's Drink button, no rush running, the 2nd can next (its bill x2)
            await ev(ROOMS + "n.rushRooms = 0; n.crashRooms = 0; n.cansTonight = 1; 0")
            t = (1228 / 1280 * 640 * k, 558 / 720 * 360 * k)   # the YOU card's Drink button on the desk (its place at x2: 1228, 558)
            print(k, 'drink button', t)
            if t:
                await pg.mouse.move(t[0], t[1]); await pg.wait_for_timeout(400)
                await pg.screenshot(path=f'{OUT}/preview_x{k}.png', clip=clip)
                await pg.screenshot(path=f'{OUT}/preview_frame_x{k}.png')
                await pg.mouse.move(5, 5); await pg.wait_for_timeout(300)
                await pg.screenshot(path=f'{OUT}/preview_off_x{k}.png', clip=clip)
            print(k, 'errors', errs)
            await pg.close()
        await b.close()
    # one sheet per scale: the four crops, each with its name
    for k in (2, 3):
        ims = [Image.open(f'{OUT}/{n}_x{k}.png') for n in ('rush_inside', 'rush_carry', 'preview', 'crash_only') if os.path.exists(f'{OUT}/{n}_x{k}.png')]
        w, h = ims[0].size; S = Image.new('RGB', (w, (h + 6) * len(ims)), (20, 18, 24))
        for i, im in enumerate(ims): S.paste(im, (0, i * (h + 6)))
        S.save(f'{OUT}/sheet_x{k}.png')
asyncio.run(main())
