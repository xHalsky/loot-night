# She comes home (#615) as clips with the game's own sound, in Chrome at x2 with the real mouse at reading pace: from New game to the zip's first pull, and each of the three black beats up to the hallway.
# Also the seconds from New game to the zipper's blink (reading pace; clicking through). test/shots/intro/intro.mp4, black_a.mp4, black_b.mp4, black_c.mp4. After `npm run build`.
import asyncio, base64, os, re, subprocess
import numpy as np
from playwright.async_api import async_playwright
src = open('test/scripts/bashsound.py').read(); REC0 = re.search(r'REC0 = """(.*?)"""', src, re.S).group(1); REC1 = re.search(r'REC1 = """(.*?)"""', src, re.S).group(1); SR = 48000; OUT = 'test/shots/intro'; W = '/tmp/introclip'
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, P=L.prologue, I=P.intro, Z=P.zip; return eval(js)}"; os.makedirs(OUT, exist_ok=True); os.makedirs(W, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}); await cx.add_init_script("window.__lnTutorials = true"); pg = await cx.new_page(); ev = lambda js: pg.evaluate(EV, js); await pg.goto('file://' + os.path.abspath('dist/index.html'))
        async def until(js, s=10):
            for _ in range(int(s * 50)):
                if await ev(js): return True
                await pg.wait_for_timeout(20)
        cdp = await cx.new_cdp_session(pg); frames = []
        async def ack(f): frames.append((f['metadata']['timestamp'], f['data'])); await cdp.send('Page.screencastFrameAck', {'sessionId': f['sessionId']})
        cdp.on('Page.screencastFrame', lambda f: asyncio.ensure_future(ack(f)))
        async def film(name, go):
            frames.clear(); await pg.evaluate(REC0); await pg.wait_for_timeout(200); a0, w0 = await pg.evaluate("()=>[window.__lootnight.audio.time(), Date.now()/1000]"); await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 95, 'maxWidth': 1280, 'maxHeight': 720})
            await go(); await cdp.send('Page.stopScreencast'); pcm, t0 = await pg.evaluate(REC1); x = np.frombuffer(base64.b64decode(pcm), np.float32); t0 -= 4096 / SR; av = a0 + (frames[0][0] - w0) - t0
            [os.remove(f'{W}/{f}') for f in os.listdir(W)]
            with open(f'{W}/l.txt', 'w') as L:
                for i, (t, d) in enumerate(frames): open(f'{W}/{i:05d}.jpg', 'wb').write(base64.b64decode(d)); L.write(f"file '{i:05d}.jpg'\nduration {max(.001, (frames[i + 1][0] if i + 1 < len(frames) else t + .1) - t):.4f}\n")
            (np.clip(x, -1, 1) * 32767).astype(np.int16).tofile(f'{W}/a.raw')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', f'{W}/l.txt', '-ss', f'{max(0, av):.3f}', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', f'{W}/a.raw', '-r', '30', '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', f'{OUT}/{name}.mp4'], check=True)
            h = int(.05 * SR); e = [20 * np.log10(np.sqrt((x[i:i + h] ** 2).mean()) + 1e-9) for i in range(0, len(x) - h, h)]; print(name, f'{len(x) / SR:.1f} s, peak {20 * np.log10(np.abs(x).max()):.1f} dBFS, loudest 50 ms {max(e):.1f} dB, {len(frames)} frames')
        await until("L.title().introDone", 15); await pg.wait_for_timeout(2500); await pg.evaluate("()=>{const e=document.getElementById('skipIntro'); e.style.visibility='hidden'}"); await pg.mouse.move(1100, 500); T = {}
        async def whole():
            t = await pg.evaluate("performance.now()"); await pg.keyboard.press('Enter'); await until("P.on()"); T['press to the black'] = (await pg.evaluate("performance.now()") - t) / 1000
            await until("I.beat() === 'shoes' && I.done()"); await pg.wait_for_timeout(1900); await pg.mouse.click(1100, 500); await until("I.beat() === 'ask' && I.done()"); await pg.wait_for_timeout(1900); await pg.mouse.click(1100, 500)
            await until("Z.on() && Z.view().say.done"); await pg.wait_for_timeout(1800); await pg.mouse.click(1100, 500); await until("Z.glow() === 1"); T['New game to the blink, reading'] = (await pg.evaluate("performance.now()") - t) / 1000
            await pg.wait_for_timeout(1300); await pg.mouse.move(598, 262, steps=20); await pg.mouse.down()
            for y in range(131, 160): await pg.mouse.move(598 + (y - 131) // 6, y * 2); await pg.wait_for_timeout(45)
            await pg.mouse.up(); await pg.wait_for_timeout(500)
        await film('intro', whole)
        for k, n in enumerate('abc'):
            async def black(): await ev(f"P.openerNow({k})"); await until("I.beat() === 'shoes' && I.done()"); await pg.wait_for_timeout(700)
            await film('black_' + n, black)
        await ev("P.openerNow(1)"); t = await pg.evaluate("performance.now()")
        while not await ev("Z.on() && Z.glow() === 1"): await pg.mouse.click(1100, 500); await pg.wait_for_timeout(40)
        T['the black to the blink, clicking through'] = (await pg.evaluate("performance.now()") - t) / 1000; print({k: round(v, 1) for k, v in T.items()}); await b.close()
asyncio.run(main())
