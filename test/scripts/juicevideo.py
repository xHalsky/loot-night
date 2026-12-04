# The AOJ feel (#192), a video with sound for review, the game playing in real time in Chrome (Playwright's recording,
# the game's own output tapped in the page and muxed): a fight with its blows on both sides, every skill clicked on
# the skill bar (the slot answers, the hero flares, his skill's name, its effect and sound), a crit, the ultimates;
# then the realm's clicks: the floor cards (hover, the seal), the town's tabs, the tree, the bag, the switch, the dial.
# A drawn pointer shows the clicks, a caption names each part. The sound is 12 dB up (the game's master is at 0.35).
# Run after `npm run build`: python3 test/scripts/juicevideo.py   Writes test/shots/juice_review.mp4
import asyncio, base64, os, shutil, subprocess, time
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); 0"
OVERLAY = open(os.path.join(os.path.dirname(__file__), 'pickupvideo.py')).read().split('OVERLAY = """')[1].split('"""')[0]
async def main():
    os.makedirs('test/shots', exist_ok=True)
    vd = '/tmp/juicevideo'; shutil.rmtree(vd, ignore_errors=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}, record_video_dir=vd, record_video_size={'width': 1280, 'height': 720})
        t_page = time.time()
        pg = await cx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        cap = lambda s: pg.evaluate("s => document.getElementById('vcap').textContent = s", s)
        await pg.add_init_script('window.__lnDay = 3')
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(OVERLAY)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(300)
        await ev(QUIET)
        await ev("for (const h of g.heroes) { (g.trees ??= {})[h.id] = ['g1','g2','s2','m1','m2','m3','p1','ult']; h.level = 8; } g.mats = 400; 0")
        await pg.mouse.click(5, 5)
        await pg.evaluate("""() => { window.__lootnight.audio.init(); const s = window.__lootnight.audio.tap(); window.__rec = []; const r = new MediaRecorder(s, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192000 });
          r.ondataavailable = e => window.__rec.push(e.data); r.start(250); window.__recr = r; }""")
        t_rec = time.time()
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
        X = lambda gx: r[0] + gx * r[2]; Y = lambda gy: r[1] + gy * r[2]
        async def click(gx, gy, wait=600):
            await pg.mouse.move(X(gx), Y(gy), steps=10); await pg.wait_for_timeout(200); await pg.mouse.click(X(gx), Y(gy)); await pg.wait_for_timeout(wait)
        # 1. the fight: the blows on both sides
        await cap('1. A fight: every blow lands with a crunch, a white flash, a knock and sparks (both sides)')
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(500)
        for _ in range(80):
            if await ev("n.phase") == 'battle': break
            await pg.wait_for_timeout(150)
        await ev("n.enemies.forEach(e => { e.maxHp = e.hp = e.hp * 40; }); 0")
        await pg.mouse.move(X(300), Y(60), steps=6)
        await pg.wait_for_timeout(5000)
        # 2. every skill clicked on the bar
        await cap('2. Each skill clicked on the skill bar: the slot answers, the hero flares, its name, its effect and sound')
        await ev("S.g.heroes.forEach(h => { h.cd = [0,0,0,0]; }); 0")
        gx = [6, 88, 170, 252]
        order = await ev("g.heroes.map(h => h.id)")
        for n, hid in enumerate(order):
            for s in (1, 2):
                await click(gx[n] + 28 + (s - 1) * 16 + 7, 215, 1300)
        # 3. a crit, then the ultimates
        await cap('3. A crit (a heavier crunch, the screen shakes); then the ultimates')
        await ev("const h = g.heroes.find(h => h.id === 'rogue'); h.nextCrit = true; h.cd = [0,0,0,0]; 0")
        n_r = order.index('rogue'); await click(gx[n_r] + 28 + 7, 215, 1500)
        await ev("S.g.heroes.forEach(h => { h.ult = 1; }); 0")
        for hid in ('mage', 'knight'):
            n = order.index(hid); await click(gx[n] + 28 + 32 + 7, 215, 2000)
        # 4. the realm's clicks: the floor map
        await cap('4. The floor map: a tick on each card under the pointer, the seal when one is chosen')
        await ev("n.enemies.forEach(e => { e.hp = 0; }); n.reserve = []; n.battleIdx = 3; 0")
        for _ in range(100):
            if await ev("n.phase") == 'mapChoice': break
            await ev("n.floorLoot = []; n.linger = 0; 0"); await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(600)
        for gxp in range(60, 300, 12): await pg.mouse.move(X(gxp), Y(188), steps=3); await pg.wait_for_timeout(120)   # along the cards
        for gxp in range(300, 150, -16): await pg.mouse.move(X(gxp), Y(188), steps=3); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(400); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(300)
        if await ev("n.phase") == 'mapChoice': await pg.evaluate(GO, 'path|0')
        await pg.wait_for_timeout(2500)
        # 5. the town: tabs, the tree, the bag, the switch, the dial
        await cap('5. The town: tabs, a hero, a node, an item, the auto-salvage switch, the floor dial')
        await pg.evaluate(GO, 'dbgFloor'); await pg.wait_for_timeout(300)   # the portal is on the floor map (#258)
        await pg.evaluate(GO, 'toTown'); await pg.wait_for_timeout(3500)
        await ev("g.checkpoints = [1, 6, 11]; 0")
        sp = await pg.evaluate("()=>{const r=document.getElementById('spArea').getBoundingClientRect(); return [r.left,r.top,r.width/140]}")
        SX = lambda gx: sp[0] + gx * sp[2]; SY = lambda gy: sp[1] + gy * sp[2]
        async def pclick(gx, gy, wait=700):
            await pg.mouse.move(SX(gx), SY(gy), steps=8); await pg.wait_for_timeout(150); await pg.mouse.click(SX(gx), SY(gy)); await pg.wait_for_timeout(wait)
        for tab in ('inventory', 'tree', 'town'):
            await pg.evaluate(GO, f'townTab|{tab}'); await pg.wait_for_timeout(700)
        await pg.evaluate(GO, 'townTab|tree'); await pg.wait_for_timeout(500)
        for h in ('rogue', 'mage'): await pg.evaluate(GO, f'treeHero|{h}'); await pg.wait_for_timeout(600)
        for nd in ('g1', 's2', 'ult'): await pg.evaluate(GO, f'treeNode|{nd}'); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'townTab|inventory'); await pg.wait_for_timeout(500)
        ids = await ev("g.bag.slice(0, 2).map(e => e.id)")
        for i in ids: await pg.evaluate(GO, f'bagCell|{i}'); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'autoSalvage'); await pg.wait_for_timeout(600); await pg.evaluate(GO, 'autoSalvage'); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'townTab|town'); await pg.wait_for_timeout(500)
        for st in (1, 1, -1): await pg.evaluate(GO, f'pickFloor|{st}'); await pg.wait_for_timeout(500)
        await cap('')
        await pg.wait_for_timeout(800)
        await pg.evaluate("() => new Promise(res => { window.__recr.onstop = res; window.__recr.stop(); })")
        b64 = await pg.evaluate("async () => { const b = new Blob(window.__rec, { type: 'audio/webm' }); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); }")
        open('/tmp/juicevideo.webm', 'wb').write(base64.b64decode(b64))
        vpath = await pg.video.path()
        await cx.close(); await b.close()
    off = t_rec - t_page
    dst = 'test/shots/juice_review.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vpath, '-itsoffset', f'{off:.3f}', '-i', '/tmp/juicevideo.webm', '-map', '0:v', '-map', '1:a',
                    '-af', 'volume=12dB,alimiter=limit=0.9', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', dst], check=True)
    print('errors:', errs or 'none'); print('wrote', dst, f'(sound offset {off:.2f} s)')
asyncio.run(main())
