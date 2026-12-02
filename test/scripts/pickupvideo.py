# Loot by hand (#189), a video with sound for review, the game playing in real time in Chrome (Playwright's recording,
# the game's own output tapped and recorded in the page, muxed): a click pickup for each rarity, a common lost at the
# left edge, a rare hold taken in time, a legendary hold lost while in Excel (the taskbar's bar, the PC's ticks), and
# Light Fingers I. A drawn pointer shows where the clicks go; a caption names each part. The sound is 12 dB up (the
# game's master is at 0.35; the mix between sounds is the game's).
# Run after `npm run build`: python3 test/scripts/pickupvideo.py   Writes test/shots/pickup_review.mp4
import asyncio, base64, os, shutil, subprocess, time
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.realLifeOff = false; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.dog.next=1e9; n.interrupts=[]; 0"
OVERLAY = """() => {
  const cap = document.createElement('div'); cap.id = 'vcap';
  cap.style.cssText = 'position:fixed;left:12px;top:8px;z-index:99999;font:600 18px Inter,Arial,sans-serif;color:#fff;background:rgba(0,0,0,.72);padding:5px 10px;border-radius:4px;pointer-events:none';
  document.body.appendChild(cap);
  const ptr = document.createElement('div'); ptr.id = 'vptr';
  ptr.style.cssText = 'position:fixed;left:-50px;top:-50px;z-index:99999;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:18px solid #fff;transform:rotate(-30deg);transform-origin:0 0;filter:drop-shadow(0 0 2px #000);pointer-events:none';
  document.body.appendChild(ptr);
  addEventListener('mousemove', e => { ptr.style.left = e.clientX + 'px'; ptr.style.top = e.clientY + 'px'; }, true);
  addEventListener('mousedown', () => { ptr.style.borderBottomColor = '#ffd84a'; setTimeout(() => ptr.style.borderBottomColor = '#fff', 180); }, true);
}"""
async def main():
    os.makedirs('test/shots', exist_ok=True)
    vd = '/tmp/pickupvideo'; shutil.rmtree(vd, ignore_errors=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}, record_video_dir=vd, record_video_size={'width': 1280, 'height': 720})
        t_page = time.time()
        pg = await cx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        cap = lambda s: pg.evaluate("s => document.getElementById('vcap').textContent = s", s)
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(OVERLAY)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'howtoClose')
        await ev(QUIET); await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2200); await ev(QUIET)
        # the game's sound, recorded in the page from its master bus
        await pg.mouse.click(5, 5)   # a user gesture for the audio
        await pg.evaluate("""() => { window.__lootnight.audio.init(); const s = window.__lootnight.audio.tap(); window.__rec = []; const r = new MediaRecorder(s, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192000 });
          r.ondataavailable = e => window.__rec.push(e.data); r.start(250); window.__recr = r; }""")
        t_rec = time.time()
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
        X = lambda gx: r[0] + gx * r[2]; Y = lambda gy: r[1] + gy * r[2]
        async def click(gx, gy=140):
            await pg.mouse.move(X(gx), Y(gy), steps=12); await pg.wait_for_timeout(350); await pg.mouse.click(X(gx), Y(gy))
        # 1. one of each rarity, a click each (the floor held still at a curio's stop, so they wait)
        await cap('1. A click takes a drop: common, uncommon, rare, epic, legendary')
        await ev("n.phase = 'curio'; n.curio = null; n.floorLoot = []; n.enemies = []; n.pack = null; g.bag = []; 0")
        xs = [110, 150, 190, 230, 270]
        for k, x in enumerate(xs): await ev(f"L.loot.drop({k}, {x})")
        await pg.mouse.move(X(60), Y(120)); await pg.wait_for_timeout(1200)
        for x in xs: await click(x); await pg.wait_for_timeout(1100)
        await pg.wait_for_timeout(800)
        # 2. the walk: a common at the left edge is lost
        await cap('2. A common left on the floor: lost at the left edge')
        # the walk with nothing else coming up (no pack, no curio, no door), so only our drops reach the edge
        await ev("n.curioPlan = []; window.__calm = setInterval(() => { const m = window.__lootnight.S.g.night; m.pack = null; m.enemies = []; m.reserve = []; m.door = null; m.curioAt = null; m.goblin = null; }, 30); 0")
        await ev("n.phase = 'walk'; n.phaseT = 0; n.linger = 0; L.loot.drop(0, 120); 0")
        await pg.mouse.move(X(200), Y(60), steps=8)
        await pg.wait_for_timeout(4200)
        # 3. a rare held at the edge, taken in time
        await cap('3. A rare stops in front of the party and holds the walk (8 s): taken in time')
        await ev("L.loot.drop(2, 230); 0")
        for _ in range(60):
            if await ev("n.floorLoot.some(l => l.hold)"): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(3500)
        await click(162, 150); await pg.wait_for_timeout(1800)
        # 4. a legendary held while you are in Excel: the taskbar, the PC's ticks; lost
        await cap('4. A legendary held (20 s) while you are in Excel: the taskbar bar, the PC ticks. Lost.')
        await ev("L.loot.drop(4, 200); 0")
        for _ in range(60):
            if await ev("n.floorLoot.some(l => l.hold)"): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(900)
        await pg.keyboard.press('Tab'); await pg.mouse.move(X(380), Y(240) + 130, steps=10)
        await pg.wait_for_timeout(20000)
        await pg.keyboard.press('Tab'); await pg.wait_for_timeout(2500)
        # 5. Light Fingers I: commons and uncommons fly by themselves; a rare still waits for you
        await ev("clearInterval(window.__calm); 0")
        await cap('5. Light Fingers I: commons and uncommons fly to the bag by themselves; a rare waits for a click')
        await ev("(g.trees ??= {}).rogue = ['g1', 'lf1']; n.phase = 'curio'; n.floorLoot = []; 0")
        await pg.wait_for_timeout(500)
        for k, x in ((0, 150), (1, 180), (2, 215), (0, 250), (1, 285)): await ev(f"L.loot.drop({k}, {x})"); await pg.wait_for_timeout(550)
        await pg.wait_for_timeout(1500); await click(215); await pg.wait_for_timeout(2000)
        await cap('')
        # the sound out of the page
        await pg.evaluate("() => new Promise(res => { window.__recr.onstop = res; window.__recr.stop(); })")
        b64 = await pg.evaluate("async () => { const b = new Blob(window.__rec, { type: 'audio/webm' }); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); }")
        open('/tmp/pickupvideo.webm', 'wb').write(base64.b64decode(b64))
        vpath = await pg.video.path()
        await cx.close(); await b.close()
    off = t_rec - t_page
    dst = 'test/shots/pickup_review.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vpath, '-itsoffset', f'{off:.3f}', '-i', '/tmp/pickupvideo.webm', '-map', '0:v', '-map', '1:a',
                    '-af', 'volume=12dB', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', dst], check=True)
    print('errors:', errs or 'none'); print('wrote', dst, f'(sound offset {off:.2f} s)')
asyncio.run(main())
