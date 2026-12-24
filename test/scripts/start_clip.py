# The whole start of the game on a new player's first Monday, New game to the first fight (#615, #617, #618, #619), in Chrome at x2 with the real mouse and keys: once at reading pace, filmed with the game's own
# sound (to the town and Let's go), once clicked through as fast as it lets you. Prints the seconds to each stage. test/shots/start/start.mp4, start.txt. After `npm run build`. python3 test/scripts/start_clip.py [nofilm]
import asyncio, base64, os, re, subprocess, sys
import numpy as np
from playwright.async_api import async_playwright
src = open('test/scripts/bashsound.py').read(); REC0 = re.search(r'REC0 = """(.*?)"""', src, re.S).group(1); REC1 = re.search(r'REC1 = """(.*?)"""', src, re.S).group(1); SR = 48000; OUT = 'test/shots/start'; W = '/tmp/startclip'
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, P=L.prologue, I=P.intro, Z=P.zip, D=P.den; return eval(js)}"; os.makedirs(OUT, exist_ok=True); os.makedirs(W, exist_ok=True); out = []
def say(s): print(s, flush=True); out.append(s)
async def play(b, reading, film):
    cx = await b.new_context(viewport={'width': 1280, 'height': 720}); await cx.add_init_script("window.__lnTutorials = true; window.__lnDesktop = true"); pg = await cx.new_page(); ev = lambda js: pg.evaluate(EV, js); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    async def until(js, s=30, gap=20):
        for i_ in range(int(s * 1000 / gap)):
            if await ev(js): return True
            await pg.wait_for_timeout(gap)
        say("TIMED OUT: " + js + " " + str(await ev("[P.on(), D.on(), D.t(), L.launch.t(), g.screen, document.hidden]"))); return False
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await until("L.pk.ready() && L.title().open >= 0"); await until("L.title().introDone"); await pg.wait_for_timeout(1200); await pg.evaluate("()=>{document.getElementById('skipIntro').style.visibility='hidden'}"); frames = []; cdp = await cx.new_cdp_session(pg); M = {}
    if film:
        [os.remove(f'{W}/{f}') for f in os.listdir(W)]
        async def ack(f): open(f'{W}/{len(frames):05d}.jpg', 'wb').write(base64.b64decode(f['data'])); frames.append(f['metadata']['timestamp']); await cdp.send('Page.screencastFrameAck', {'sessionId': f['sessionId']})
        cdp.on('Page.screencastFrame', lambda f: asyncio.ensure_future(ack(f))); await pg.evaluate(REC0); await pg.wait_for_timeout(200); a0, w0 = await pg.evaluate("()=>[window.__lootnight.audio.time(), Date.now()/1000]"); await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 92, 'maxWidth': 1280, 'maxHeight': 720})
    now = lambda: pg.evaluate("performance.now()"); await pg.mouse.move(640, 561, steps=8); t0 = await now()
    async def mark(k): M[k] = (await now() - t0) / 1000; print('  ', k, round(M[k], 1), flush=True)
    read = lambda s: pg.wait_for_timeout(int(s * 1000) if reading else 0)
    click = lambda x=1100, y=500: pg.mouse.click(x, y)
    await click(640, 561); await until("P.on()")
    if reading:
        await until("I.beat() === 'shoes' && I.done()"); await mark('her in the hallway, her line out'); await read(1.8); await click(); await until("I.beat() === 'ask' && I.done()"); await read(1.8); await click(); await until("Z.on() && Z.view().say.done"); await read(1.6); await click(); await until("Z.glow() === 1")
    else:
        while not await ev("Z.on() && Z.glow() === 1"): await click(); await pg.wait_for_timeout(40)
    await mark("the zipper's blink")
    if reading:
        await read(1); await pg.mouse.move(598, 262, steps=20); await pg.mouse.down(); y = 131
        while await ev("Z.on()") and y < 215: y += 1; await pg.mouse.move(598 + (y - 131) // 6, y * 2); await pg.wait_for_timeout(45)
        await pg.mouse.up()
    k = 0
    while not await ev("D.on()") and k < 900:
        k += 1
        if await ev("Z.on()"): await (pg.wait_for_timeout(500) if reading else pg.keyboard.press('Space')); 
        if reading and not await ev("Z.on()"): await pg.wait_for_timeout(2300)
        if await ev("D.on()"): break
        if await ev("P.choosing()"): await read(.8); await pg.keyboard.press('Digit1')
        elif k > 1 or not reading: await pg.keyboard.press('Space')
        await pg.wait_for_timeout(60)
    await mark('the den')
    if reading: await until("D.t() >= 13"); await read(1.2)
    while await ev("P.on()"): await pg.keyboard.press('Space'); await pg.wait_for_timeout(60)
    await until("!!L.launch.desk()"); await mark('the desktop')
    if reading:
        await pg.mouse.move(700, 330, steps=10); await read(1.8)
        for x, y, w, cx1, cy1 in ((380, 135, 2, 954, 114), (380, 214, 2, 954, 114), (380, 296, 2, 954, 114), (380, 376, 2.2, 736, 268)): await pg.mouse.move(x, y, steps=10); await click(x, y); await read(w); await pg.mouse.move(cx1, cy1, steps=12); await click(cx1, cy1); await read(.5)
        await pg.mouse.move(380, 54, steps=12); await read(.3)
    await click(380, 54); await mark('the click on Age of Judgment')
    while not await ev("L.launch.stage() === 'game'"):
        if not reading: await click(640, 250)
        await pg.wait_for_timeout(40)
    await mark('the town'); await until("g.voice && !L.launch.chat().typing"); await read(2.2)
    if film:
        await cdp.send('Page.stopScreencast'); pcm, r0 = await pg.evaluate(REC1); x = np.frombuffer(base64.b64decode(pcm), np.float32); r0 -= 4096 / SR; av = a0 + (frames[0] - w0) - r0
        with open(f'{W}/l.txt', 'w') as L: [L.write(f"file '{i:05d}.jpg'\nduration {max(.001, (frames[i + 1] if i + 1 < len(frames) else t + .1) - t):.4f}\n") for i, t in enumerate(frames)]
        (np.clip(x, -1, 1) * 32767).astype(np.int16).tofile(f'{W}/a.raw'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', f'{W}/l.txt', '-ss', f'{max(0, av):.3f}', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', f'{W}/a.raw', '-r', '30', '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', f'{OUT}/start.mp4'], check=True); say(f'film: {len(x) / SR:.1f} s, peak {20 * np.log10(np.abs(x).max()):.1f} dBFS, {len(frames)} frames')
    say(('reading pace: ' if reading else 'clicked through: ') + ', '.join(f'{k} {v:.1f} s' for k, v in M.items()))
    if not film:   # on to the first fight: Let's go, then whatever the steps ask
        await pg.keyboard.press('Enter'); k = 0
        while k < 1500 and not await ev("n && n.phase === 'battle' && n.location === 'dungeon'"):
            k += 1; c = await ev("L.tut.cur() ? [L.tut.cur().kind, L.tut.cur().id] : null")
            if c and c[0] == 'do':
                r = await ev("L.tut.rect()")
                if r: await click((r[0] + r[2] / 2) * 2, (r[1] + r[3] / 2) * 2)
            elif c or await ev("!!g.voice"): await read(2.5); await pg.keyboard.press('Enter')
            await pg.wait_for_timeout(60)
        await mark('the first fight'); say(('reading pace' if reading else 'clicked through') + f": the first fight at {M['the first fight']:.1f} s")
    say('errors: ' + str(errs)); await cx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        (await play(b, False, False)) if 'fast' in sys.argv or 'nofilm' not in sys.argv else None; await play(b, True, False)
        if 'nofilm' not in sys.argv: await play(b, True, True)
        await b.close()
    open(f'{OUT}/start.txt', 'w').write('\n'.join(out) + '\n')
asyncio.run(main())
