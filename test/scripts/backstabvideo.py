# Backstab (#228), a review video with sound: the battle area, scaled up, captioned. A normal fight, an execute, Bash then
# Backstab on the Staggered one, Widow's Kiss stepping on to a second enemy, and a target dying while he is on the way
# (he goes for the next); at full speed, then all of it again at a quarter speed.
# Run after `npm run build`: python3 test/scripts/backstabvideo.py   Writes test/shots/backstab_review.mp4
import asyncio, base64, os, shutil, subprocess, time
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); 0"
OVERLAY = open(os.path.join(os.path.dirname(__file__), 'pickupvideo.py')).read().split('OVERLAY = """')[1].split('"""')[0]
async def main():
    os.makedirs('test/shots', exist_ok=True)
    vd = '/tmp/bsvideo'; shutil.rmtree(vd, ignore_errors=True)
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
        await ev("n.enemies.forEach(e => { e.maxHp = e.hp = e.hp * 60; e.atk = Math.ceil(e.atk * 0.2); }); n.reserve = []; 0")
        await pg.wait_for_timeout(1500)
        R = "S.g.heroes.find(h => h.id === 'rogue')"
        async def reset(hpk=60):
            await ev(f"S.g.heroes.forEach(h => {{ h.cd = [0,0,0,0]; h.hp = h.hp; }}); n.enemies.forEach(e => {{ if (e.hp > 0) {{ e.maxHp = Math.max(e.maxHp, 2000); e.hp = e.maxHp * (0.6 + 0.3 * Math.random()); delete (e.marks || {{}}).stagger; delete (e.marks || {{}}).chill; }} }}); {R}.gear.weapon = window.__w0; 0")
        await ev(f"window.__w0 = {R}.gear.weapon; 0")
        async def scenes(speed, k):
            sp = 'Full speed' if speed == 1 else 'Quarter speed'
            await ev(f"g.timeScale = {speed}; 0")
            for i in range(2):
                await reset(); await cap(f'{sp}: Backstab, a normal fight (the most hurt enemy)'); await pg.keyboard.press('q'); await pg.wait_for_timeout(int(1600 * k))
            await reset(); await ev("const a = n.enemies.filter(e => e.hp > 0 && !e.boss); const e = a[a.length - 1]; e.elite = false; e.maxHp = 1400; e.hp = 520; 0")
            await cap(f'{sp}: the execute (a normal enemy left under 25%)'); await pg.keyboard.press('q'); await pg.wait_for_timeout(int(2200 * k))
            await reset(); await cap(f'{sp}: Bash, then Backstab on the Staggered one (x2)'); await pg.keyboard.press('2'); await pg.wait_for_timeout(int(500 * k)); await pg.keyboard.press('q'); await pg.wait_for_timeout(int(2200 * k))
            await reset(); await ev(f"{R}.gear.weapon = {{ ...L.genItem(5), slot: 'weapon', legend: 'widow', identified: true }}; 0")
            await cap(f"{sp}: Widow's Kiss: Frost (Chill), then Backstab steps on to a second"); await pg.keyboard.press('s'); await pg.wait_for_timeout(int(600 * k)); await pg.keyboard.press('q'); await pg.wait_for_timeout(int(2600 * k))
            await reset(); await cap(f'{sp}: the target dies while he is on the way: he goes for the next'); await pg.keyboard.press('q')
            await pg.wait_for_timeout(int(60 / speed)); await ev(f"const s = {R}.strike; if (s) {{ const e = n.enemies.find(e => e.uid === s.uid); if (e) e.hp = 0; }} 0"); await pg.wait_for_timeout(int(2200 * k))
            await ev("g.timeScale = 1; 0")
        await scenes(1, 1)
        await scenes(0.25, 3.6)
        await cap('')
        await pg.wait_for_timeout(600)
        await pg.evaluate("() => new Promise(res => { window.__recr.onstop = res; window.__recr.stop(); })")
        b64 = await pg.evaluate("async () => { const b = new Blob(window.__rec, { type: 'audio/webm' }); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); }")
        open('/tmp/bsvideo.webm', 'wb').write(base64.b64decode(b64))
        vpath = await pg.video.path()
        await cx.close(); await b.close()
    off = t_rec - t_page
    dst = 'test/shots/backstab_review.mp4'
    # the battle area, scaled up, and the caption's strip under it
    x0, y0, w, h = int(r[0]), int(r[1]), int(334 * r[2]) // 2 * 2, int(232 * r[2]) // 2 * 2
    TW = round(w * 640 / h / 2) * 2
    vf = f"split[a][b];[a]crop={w}:{h}:{x0}:{y0},scale={TW}:640:flags=neighbor[top];[b]crop={w}:40:{x0}:{y0 + h + 2},scale={TW}:{round(40 * TW / w / 2) * 2}[cap];[top][cap]vstack"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vpath, '-itsoffset', f'{off:.3f}', '-i', '/tmp/bsvideo.webm', '-map', '0:v', '-map', '1:a', '-vf', vf,
                    '-af', 'volume=12dB,alimiter=limit=0.9', '-c:v', 'libx264', '-crf', '27', '-preset', 'medium', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', dst], check=True)
    print('errors:', errs or 'none'); print('wrote', dst, f'(sound offset {off:.2f} s)')
asyncio.run(main())
