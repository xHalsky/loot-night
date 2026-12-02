# The skills' effects (#193), a video with sound for review: the battle area only, cropped and scaled up. Every skill
# clicked on the skill bar, then the four ultimates, at full speed; then all of it again at a quarter speed, so each
# effect's layers can be seen (the flames, the shards, the heal's flash and motes, the icon over the caster).
# Run after `npm run build`: python3 test/scripts/skillfxvideo.py   Writes test/shots/skillfx_review.mp4
import asyncio, base64, os, shutil, subprocess, time
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); 0"
OVERLAY = open(os.path.join(os.path.dirname(__file__), 'pickupvideo.py')).read().split('OVERLAY = """')[1].split('"""')[0]
NAMES = {'knight': ('Taunt', 'Bash', 'Last Stand'), 'rogue': ('Backstab', 'Smoke Bomb', 'Heist'), 'mage': ('Fire', 'Frost', 'Cataclysm'), 'healer': ('Mend', 'Ward', 'Miracle')}
async def main():
    os.makedirs('test/shots', exist_ok=True)
    vd = '/tmp/skillfxvideo'; shutil.rmtree(vd, ignore_errors=True)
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
        await ev("for (const h of g.heroes) { (g.trees ??= {})[h.id] = ['g1','g2','s2','m1','m2','m3','p1','ult']; h.level = 8; } 0")
        await pg.mouse.click(5, 5)
        await pg.evaluate("""() => { window.__lootnight.audio.init(); const s = window.__lootnight.audio.tap(); window.__rec = []; const r = new MediaRecorder(s, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192000 });
          r.ondataavailable = e => window.__rec.push(e.data); r.start(250); window.__recr = r; }""")
        t_rec = time.time()
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
        X = lambda gx: r[0] + gx * r[2]; Y = lambda gy: r[1] + gy * r[2]
        await pg.evaluate(f"() => {{ const c = document.getElementById('vcap'); c.style.left = '{r[0]:.0f}px'; c.style.top = '{r[1] + 232 * r[2] + 4:.0f}px'; }}")   # the caption under the battle area
        async def click(gx, gy, wait):
            await pg.mouse.move(X(gx), Y(gy), steps=6); await pg.wait_for_timeout(120); await pg.mouse.click(X(gx), Y(gy)); await pg.wait_for_timeout(wait)
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(500)
        for _ in range(80):
            if await ev("n.phase") == 'battle': break
            await pg.wait_for_timeout(150)
        await ev("n.enemies.forEach(e => { e.maxHp = e.hp = e.hp * 60; e.atk = Math.ceil(e.atk * 0.3); }); 0")
        await pg.wait_for_timeout(1500)
        gx = [6, 88, 170, 252]
        order = await ev("g.heroes.map(h => h.id)")
        async def every(speed, gap, ugap):
            await ev(f"g.timeScale = {speed}; 0")
            for hid in ('knight', 'rogue', 'mage', 'healer'):
                n = order.index(hid)
                for s in (1, 2):
                    await ev("S.g.heroes.forEach(h => { h.cd = [0,0,0,0]; h.hp = Math.max(1, Math.round(h.hp * 0.7)); }); 0")
                    await cap(f"{'Full speed' if speed == 1 else 'Quarter speed'}: {NAMES[hid][s - 1]}")
                    await click(gx[n] + 28 + (s - 1) * 16 + 7, 215, gap)
            for hid in ('knight', 'rogue', 'mage', 'healer'):
                n = order.index(hid)
                await ev("S.g.heroes.forEach(h => { h.ult = 1; h.hp = Math.max(1, Math.round(h.hp * 0.6)); }); 0")
                await cap(f"{'Full speed' if speed == 1 else 'Quarter speed'}: {NAMES[hid][2]} (ultimate)")
                await click(gx[n] + 28 + 32 + 7, 215, ugap)
            await ev("g.timeScale = 1; 0")
        await every(1, 1500, 2000)
        await every(0.25, 3600, 4800)
        await cap('')
        await pg.wait_for_timeout(600)
        await pg.evaluate("() => new Promise(res => { window.__recr.onstop = res; window.__recr.stop(); })")
        b64 = await pg.evaluate("async () => { const b = new Blob(window.__rec, { type: 'audio/webm' }); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); }")
        open('/tmp/skillfxvideo.webm', 'wb').write(base64.b64decode(b64))
        vpath = await pg.video.path()
        await cx.close(); await b.close()
    off = t_rec - t_page
    dst = 'test/shots/skillfx_review.mp4'
    # the battle area, scaled up, and the caption's strip under it
    x0, y0, w, h = int(r[0]), int(r[1]), int(334 * r[2]) // 2 * 2, int(232 * r[2]) // 2 * 2
    TW = round(w * 640 / h / 2) * 2
    vf = f"split[a][b];[a]crop={w}:{h}:{x0}:{y0},scale={TW}:640:flags=neighbor[top];[b]crop={w}:40:{x0}:{y0 + h + 2},scale={TW}:{round(40 * TW / w / 2) * 2}[cap];[top][cap]vstack"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vpath, '-itsoffset', f'{off:.3f}', '-i', '/tmp/skillfxvideo.webm', '-map', '0:v', '-map', '1:a', '-vf', vf,
                    '-af', 'volume=12dB,alimiter=limit=0.9', '-c:v', 'libx264', '-crf', '27', '-preset', 'medium', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', dst], check=True)
    print('errors:', errs or 'none'); print('wrote', dst, f'(sound offset {off:.2f} s)')
asyncio.run(main())
