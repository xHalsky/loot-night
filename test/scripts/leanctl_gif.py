# The lean's control (#381) for Paweł: a frame-by-frame GIF at x2 (the turn, the hallway opening, the drift, a wiggle, letting go) and a
# glance GIF, with stills. Game time slowed for the turn so each frame is one step of LEAN_DELAY. Output docs/review/leanctl/. Needs a build.
import asyncio, os, io, json, re
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.dog.next=1e9; n.tease.left=0; 0"
YOGA = "n.apt.activity='yoga'; n.apt.room='living'; n.apt.moving=0; n.apt.asleep=false; n.apt.t=60; n.apt.dur=90; n.apt.calm=99; n.apt.calmHard=true; 0"
OUT = 'docs/review/leanctl'
IDS = [i for i in re.findall(r"^  (\w+): \{ form:", open('src/data/tutorial.ts').read(), re.M)]
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
        await pg.add_init_script("localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {seen: %s, shows: {}, off: false}}))" % json.dumps({i: 9 for i in IDS}))
        await pg.add_init_script('window.__lnDay = 1'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300); await go('voiceOk'); await go('howtoClose')
        await ev(QUIET); await go('portal'); await pg.wait_for_timeout(3500); await ev(YOGA)
        door = None
        for yy in range(120, 420, 20):
            for xx in range(60, 260, 20):
                await pg.mouse.move(xx, yy); await pg.wait_for_timeout(10)
                if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'grab' and (xx, yy) != (60, 120): door = (xx, yy); break
            if door: break
        await ev("0")
        frames, durs = [], []
        async def grab(ms, name=None):
            im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); frames.append(im); durs.append(ms)
            if name: im.save(f'{OUT}/{name}_x2.png')
        await grab(500, '0_desk')
        await ev("g.timeScale = 0.1; 0"); await pg.mouse.move(*door); await pg.mouse.down()
        while not await ev("!!n.lean"):
            await pg.wait_for_timeout(120); await grab(60)
        await ev("n.lean.lookT = 99; n.lean.safe = 99; 0")   # she stays busy for the pictures
        frames[len(frames) // 2].save(f'{OUT}/1_turn_mid_x2.png')
        for _ in range(8): await pg.wait_for_timeout(250); await grab(80)   # the slit opens on the hallway
        frames[-1].save(f'{OUT}/2_hallway_x2.png')
        await ev("g.timeScale = 0.25; 0")
        for _ in range(12): await pg.wait_for_timeout(200); await grab(80)  # the drift to her
        frames[-1].save(f'{OUT}/3_drifted_x2.png')
        await ev("g.timeScale = 1; 0"); x = door[0]
        for dx in [-20, -20, -20, -10, 10, 20, 20, 20, 20, 20, -10, -20, -10]:   # a wiggle
            x += dx; await pg.mouse.move(x, door[1], steps=3); await pg.wait_for_timeout(60); await grab(90)
        frames[-1].save(f'{OUT}/4_wiggle_x2.png')
        # his hand (#382) at a narrow and a wide slit: the wheel moves the leaf's edge and the hand with it
        for _ in range(6): await pg.mouse.wheel(0, 100); await pg.wait_for_timeout(450)
        await pg.wait_for_timeout(300); await grab(400, '5_hand_narrow')
        for _ in range(16): await pg.mouse.wheel(0, -100); await pg.wait_for_timeout(450)
        await pg.wait_for_timeout(300); await grab(400, '6_hand_wide')
        await pg.mouse.up()
        for _ in range(4): await pg.wait_for_timeout(30); await grab(60)
        await grab(600)
        frames[0].save(f'{OUT}/lean_turn_x2.gif', save_all=True, append_images=frames[1:], duration=durs, loop=0)
        # a glance: let go mid-turn
        frames, durs = [], []
        await pg.mouse.move(*door); await pg.wait_for_timeout(200); await grab(400)
        await ev("g.timeScale = 0.1; 0"); await pg.mouse.down()
        for _ in range(12): await pg.wait_for_timeout(150); await grab(60)
        await pg.mouse.up()
        for _ in range(5): await pg.wait_for_timeout(20); await grab(60)
        await grab(600)
        frames[0].save(f'{OUT}/lean_glance_x2.gif', save_all=True, append_images=frames[1:], duration=durs, loop=0)
        print('frames ok'); await b.close()
asyncio.run(main())
