# The desk teases and come to bed (#602, #603) as one clip with the game's own sound, in Chrome at x2, the real mouse: each night's from the raid, all the way, back to the raid. test/shots/desktease/desk_teases.mp4. After `npm run build`.
import asyncio, base64, os, subprocess, sys, re, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from playwright.async_api import async_playwright
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bashsound.py')).read()
REC0 = re.search(r'REC0 = """(.*?)"""', src, re.S).group(1); REC1 = re.search(r'REC1 = """(.*?)"""', src, re.S).group(1); SR = 48000; OUT = 'test/shots/desktease'; W = '/tmp/dtclip'
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, Z=L.tease, t=Z.now(); return eval(js)}"
async def one(b, day, tid, k):
    d = f'{W}/{k}'; os.makedirs(d, exist_ok=True); frames = []; cx = await b.new_context(viewport={'width': 1280, 'height': 720}); await cx.add_init_script(f"window.__lnDay = {day}; window.__lnTeases = true"); pg = await cx.new_page()
    ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
    async def until(js, s=10):
        for _ in range(int(s * 40)):
            if await ev(js): return True
            await pg.wait_for_timeout(25)
    async def to(x, y, n=14): await pg.mouse.move(x * 2, y * 2, steps=n)
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(2000); await pg.mouse.click(5, 5); await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('portal')
    await until("n.location === 'dungeon' && n.phase === 'battle'", 40); await ev("n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.dog.next=1e9; n.tease.left=0; for (const e of n.enemies) { e.maxHp *= 20; e.hp = e.maxHp * .9 } for (const h of g.heroes) h.hp = 1e4; 0"); await to(330, 120)
    if tid == 'bed': await ev("n.clock = 25*60+15; n.apt.asleep = true; n.tease.bedDone = true; 0")
    cdp = await cx.new_cdp_session(pg)
    async def ack(f): frames.append((f['metadata']['timestamp'], f['data'])); await cdp.send('Page.screencastFrameAck', {'sessionId': f['sessionId']})
    cdp.on('Page.screencastFrame', lambda f: asyncio.ensure_future(ack(f)))
    await pg.evaluate(REC0); await pg.wait_for_timeout(200); a0, w0 = await pg.evaluate("()=>[window.__lootnight.audio.time(), Date.now()/1000]"); await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 92, 'maxWidth': 1280, 'maxHeight': 720}); await pg.wait_for_timeout(900)
    if tid == 'bed':
        await go('dbgBedTease'); await until("n.visit.stage === 'in'"); await to(74, 120, 20); await until("Z.bed()"); await pg.wait_for_timeout(700); await to(250, 330, 25); await until("n.visit.result === 'kissed'"); await until("n.visit.stage === 'idle'")
    else:
        await ev(f"Z.start('{tid}', true); 0"); await until("t.s === 'do' && Z.view().say.done"); await pg.wait_for_timeout(500)
        if tid == 'mouse':
            for _ in range(3): await to(320, 120, 3); await pg.wait_for_timeout(120); await to(322, 205, 10); await pg.wait_for_timeout(650)
        elif tid == 'legs': await to(253, 163, 30); await pg.wait_for_timeout(300); await pg.mouse.down(); await until("t?.s === 'won'"); await pg.wait_for_timeout(300); await pg.mouse.up()
        await until("!t", 14)
    await pg.wait_for_timeout(1100); await cdp.send('Page.stopScreencast'); pcm, t0 = await pg.evaluate(REC1); await cx.close()
    x = np.frombuffer(base64.b64decode(pcm), np.float32).astype(float); t0 -= 4096 / SR; av = a0 + (frames[0][0] - w0) - t0
    with open(f'{d}/all.txt', 'w') as L:
        for i, (ts, data) in enumerate(frames): open(f'{d}/{i:05d}.jpg', 'wb').write(base64.b64decode(data)); L.write(f"file '{i:05d}.jpg'\nduration {max(.001, (frames[i + 1][0] if i + 1 < len(frames) else ts + .1) - ts):.4f}\n")
    (np.clip(x, -1, 1) * 32767).astype(np.int16).tofile(f'{d}/a.raw')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', f'{d}/all.txt', '-ss', f'{max(0, av):.3f}', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', f'{d}/a.raw', '-r', '30', '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', f'{W}/{k}.mp4'], check=True); print(tid, len(frames), 'frames')
async def main():
    subprocess.run(['rm', '-rf', W]); os.makedirs(W); os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for k, (day, tid) in enumerate(((1, 'mouse'), (2, 'kiss'), (3, 'legs'), (4, 'bed'))): await one(b, day, tid, k)
        await b.close()
    open(f'{W}/l.txt', 'w').write(''.join(f"file '{k}.mp4'\n" for k in range(4))); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', f'{W}/l.txt', '-c', 'copy', '-movflags', '+faststart', f'{OUT}/desk_teases.mp4'], check=True); print(os.path.getsize(f'{OUT}/desk_teases.mp4') // 1000, 'KB')
asyncio.run(main())
