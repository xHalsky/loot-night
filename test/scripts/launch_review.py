# The launch for review by ear and eye (0.220.0, claude/loot-night-launch-skip.md): a fresh save's first boot with no input
# and one clicked through (a click 1 s into Halsky Labs, Procrastination and the title), recorded from the game's own output;
# a GIF of the clicked-through one; the measured real time of each stage and the bubbles' landings, and a later night's
# login to the town. Writes test/shots/launch_full.mp3, launch_clicked.mp3, launch_clicked.gif, launch_times.txt.
# Run after `npm run build`; needs ffmpeg.
import asyncio, os, base64, subprocess, io, time
from playwright.async_api import async_playwright
from PIL import Image
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
URL = 'file://' + os.path.abspath('dist/index.html')
REC = open('test/scripts/titleaudio.py').read().split('REC = """')[1].split('"""')[0]
out_lines = []
def say(s): print(s); out_lines.append(s)

async def run(b, name, clicks, gif=False, later=False):
    cx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await cx.new_page()
    ev = lambda js: pg.evaluate(EV, js)
    await pg.goto(URL); await pg.wait_for_timeout(600)
    if later:
        await ev("L.S.g.day = 1; L.save(); 0"); await pg.reload(); await pg.wait_for_timeout(600)
    await pg.mouse.click(640, 360)
    if not gif: await pg.evaluate(REC, 0)
    t0 = time.time()
    if later: await pg.keyboard.press('Enter')
    else: await pg.evaluate(GO, 'newGame')
    for _ in range(200):
        if await ev("L.launch.t() >= 0"): break
        await pg.wait_for_timeout(20)
    start = time.time(); stage, seen_at, clicked, frames, lands, nlines = None, {}, set(), [], [], 0
    while time.time() - start < 40:
        st = await ev("L.launch.stage()"); now = time.time() - start
        if st != stage: seen_at[st] = now; stage = st
        c = await ev("L.launch.chat()")
        if c and len(c['lines']) > nlines: nlines = len(c['lines']); lands.append((round(now, 1), c['lines'][-1][1]))
        if st in clicks and st not in clicked and now - seen_at[st] >= 1.0:
            await pg.mouse.click(640, 250); clicked.add(st)
        if gif: frames.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((640, 360), Image.NEAREST))
        else: await pg.wait_for_timeout(30)
        if st == 'game' and now - seen_at['game'] > 2.5: break
    order = list(seen_at)
    say(f'{name}: ' + ', '.join(f'{k} {seen_at[order[i + 1]] - seen_at[k]:.1f} s' for i, k in enumerate(order[:-1])) + f'; the town at {seen_at.get("game", -1):.1f} s')
    say(f'  bubbles landed (s, line): {lands}')
    if gif:
        frames[0].save('test/shots/launch_clicked.gif', save_all=True, append_images=frames[1::2], duration=int(1000 * (time.time() - start) / max(1, len(frames[1::2]) + 1)), loop=0)
        say(f'  gif: {len(frames[1::2]) + 1} frames')
    else:
        data = await pg.evaluate("()=>window.__recStop()")
        webm = f'/tmp/{name}.webm'; open(webm, 'wb').write(base64.b64decode(data))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', webm, '-ac', '2', '-b:a', '160k', f'test/shots/{name}.mp3'], check=True)
    await cx.close()

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        await run(b, 'launch_full', set())
        await run(b, 'launch_clicked', {'publisher', 'developer', 'title'})
        await run(b, 'launch_later_night', set(), later=True)
        await b.close()
    open('test/shots/launch_times.txt', 'w').write('\n'.join(out_lines) + '\n')

async def gif():   # the clicked-through launch as a 12 fps GIF, from the browser's screencast (a screenshot a frame is too slow)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await cx.new_page()
        ev = lambda js: pg.evaluate(EV, js)
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.mouse.click(640, 360)
        cdp = await cx.new_cdp_session(pg); frames = []
        def on(f):
            frames.append((time.time(), f['data'])); asyncio.ensure_future(cdp.send('Page.screencastFrameAck', {'sessionId': f['sessionId']}))
        cdp.on('Page.screencastFrame', on)
        await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 85, 'maxWidth': 1280, 'maxHeight': 720, 'everyNthFrame': 1})
        await pg.evaluate(GO, 'newGame')
        start = time.time(); seen = {}; clicked = set(); stage = None
        while time.time() - start < 30:
            st = await ev("L.launch.stage()"); now = time.time() - start
            if st != stage: seen[st] = now; stage = st
            if st in ('publisher', 'developer', 'title') and st not in clicked and now - seen[st] >= 1.0: await pg.mouse.click(640, 250); clicked.add(st)
            if st == 'game' and now - seen['game'] > 2.5: break
            await pg.wait_for_timeout(40)
        await cdp.send('Page.stopScreencast')
        await cx.close(); await b.close()
    t0 = frames[0][0]; step = 1 / 12; out = []; k = 0; t = t0
    while t <= frames[-1][0]:
        while k + 1 < len(frames) and frames[k + 1][0] <= t: k += 1
        out.append(Image.open(io.BytesIO(base64.b64decode(frames[k][1]))).convert('RGB').resize((640, 360), Image.NEAREST)); t += step
    pal = [im.quantize(colors=128, method=Image.MEDIANCUT) for im in out]
    pal[0].save('test/shots/launch_clicked.gif', save_all=True, append_images=pal[1:], duration=int(1000 * step), loop=0, optimize=True)
    print(len(frames), 'raw frames', len(out), 'gif frames', round(frames[-1][0] - t0, 1), 's', os.path.getsize('test/shots/launch_clicked.gif') // 1024, 'KB')

asyncio.run(main())
asyncio.run(gif())
