# Monday's zip (#600) as a clip with the game's own sound and a GIF, in Chrome at x2, the real mouse: a hand that goes down unevenly, the catch, the stop, the tee, the couch. Also each cue's
# (python3 test/scripts/zip_clip.py [0|1|2]: which clack) level against her typing and the pad. test/shots/zip/zip_clip.mp4 and zip_drag.gif. After `npm run build`.
import asyncio, base64, os, subprocess, sys, re, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from playwright.async_api import async_playwright
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bashsound.py')).read()
REC0 = re.search(r'REC0 = """(.*?)"""', src, re.S).group(1); REC1 = re.search(r'REC1 = """(.*?)"""', src, re.S).group(1); SR = 48000; SND = int((sys.argv[1:] or ['0'])[0]); OUT = 'test/shots/zip'; W = '/tmp/zipclip'
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, Z=L.prologue.zip; return eval(js)}"
def gif(fr, fps=20):   # the screencast's JPEG noise snapped back to the pictures' own colours, so what stands still costs nothing
    from PIL import Image; import io
    pal = {c for n in ('zip_closed', 'zip_waist', 'zip_low', 'zip_pull') for _, c in Image.open(f'src/assets/scenes/placeholder/tease_{n}.png').convert('RGB').getcolors(999)}
    pal |= {(142, 133, 141), (242, 239, 220), (10, 8, 20), (241, 169, 52), (240, 97, 138), (237, 218, 185), (46, 18, 34)}
    P = np.array(sorted(pal), np.int32); g = np.arange(0, 256, 4) + 2; lut = np.stack(np.meshgrid(g, g, g, indexing='ij'), -1).reshape(-1, 1, 3); lut = np.concatenate([((c - P[None]) ** 2).sum(-1).argmin(1) for c in np.array_split(lut, 64)]).astype(np.uint8)
    fr = sorted(fr); t0, out, last = fr[0][0], [], -1
    for t, d in fr:
        k = int((t - t0) * fps)
        if k <= last: continue
        a = np.asarray(Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB').resize((640, 360), Image.BOX)) >> 2; ix = lut[(a[..., 0].astype(int) << 12) | (a[..., 1].astype(int) << 6) | a[..., 2]]
        im = Image.fromarray(ix.repeat(2, 0).repeat(2, 1)); im.putpalette(P.astype(np.uint8).tobytes())
        if out: out[-1][1] = (k - last) * 1000 // fps
        out.append([im, 60]); last = k
    out[-1][1] = 1500; out[0][0].save(f'{OUT}/zip_drag.gif', save_all=True, append_images=[i for i, _ in out[1:]], duration=[d for _, d in out], loop=0, optimize=False)
async def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(W, exist_ok=True); [os.remove(f'{W}/{f}') for f in os.listdir(W)]; random.seed(4)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}); await cx.add_init_script("window.__lnTutorials = true"); pg = await cx.new_page(); ev = lambda js: pg.evaluate(EV, js); frames = []
        await pg.goto('file://' + os.path.abspath('dist/index.html'))
        for _ in range(20):
            await pg.wait_for_timeout(700); await pg.keyboard.press('Enter')
            if await ev("L.prologue.on()"): break
        await pg.evaluate("()=>{const e=document.getElementById('skipIntro'); e.style.visibility='hidden'}")   # the testers' button: not in a player's game
        async def until(js, s=8):
            for _ in range(int(s * 40)):
                if await ev(js): return
                await pg.wait_for_timeout(25)
        await pg.evaluate("()=>window.__lootnight.prologue.openerNow()"); await ev(f"L.tut.T.ZIP_CLACK = {SND}; 0"); await pg.mouse.move(760, 520)
        cdp = await cx.new_cdp_session(pg)
        async def ack(f): frames.append((f['metadata']['timestamp'], f['data'])); await cdp.send('Page.screencastFrameAck', {'sessionId': f['sessionId']})
        cdp.on('Page.screencastFrame', lambda f: asyncio.ensure_future(ack(f)))
        await pg.evaluate(REC0); await pg.wait_for_timeout(300); await pg.evaluate("()=>window.__lootnight.audio.soundLogT(true)")
        a0, w0 = await pg.evaluate("()=>[window.__lootnight.audio.time(), Date.now()/1000]"); await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 95, 'maxWidth': 1280, 'maxHeight': 720})
        await until("Z.view().say.done"); await pg.wait_for_timeout(1400); await pg.mouse.move(598, 262, steps=22); await pg.wait_for_timeout(450); g0 = len(frames); await pg.mouse.down(); y = 131.0; t = 0
        async def drag(to, v):   # a hand: about v grid px a second, never even
            nonlocal y
            while y < to:
                y += v * .025 * random.uniform(.3, 1.6); await pg.mouse.move((299 + min(12, (y - 131) * .13)) * 2, y * 2); await pg.wait_for_timeout(18)
        await drag(160, 22); await pg.wait_for_timeout(260); await drag(226, 80); await until("Z.y() === 196 && !Z.caught()"); await pg.wait_for_timeout(500); await drag(236, 60); await until("Z.slip() === 1"); await pg.wait_for_timeout(350); await drag(265, 40)
        await until("Z.stage() === 'far'"); await pg.wait_for_timeout(500); await pg.mouse.up(); await until("Z.view().say.done"); await pg.wait_for_timeout(1500); g1 = len(frames)
        await pg.mouse.move(1100, 420, steps=12); await pg.mouse.click(1100, 420); await until("Z.stage() === 'tee' && Z.view().say.done"); await pg.wait_for_timeout(2200); await pg.mouse.click(1100, 420); await until("!Z.on()"); await until("L.prologue.done()"); await pg.wait_for_timeout(900)
        await cdp.send('Page.stopScreencast'); log = await pg.evaluate("()=>window.__lootnight.audio.soundLogT()"); pcm, t0 = await pg.evaluate(REC1); await b.close()
    x = np.frombuffer(base64.b64decode(pcm), np.float32).astype(float); t0 -= 4096 / SR; av = a0 + (frames[0][0] - w0) - t0
    def lst(n, a, z):
        with open(f'{W}/{n}.txt', 'w') as L:
            for i in range(a, z): L.write(f"file '{i:05d}.jpg'\nduration {max(.001, (frames[i + 1][0] if i + 1 < len(frames) else frames[i][0] + .1) - frames[i][0]):.4f}\n")
    for i, (_, d) in enumerate(frames): open(f'{W}/{i:05d}.jpg', 'wb').write(base64.b64decode(d))
    lst('all', 0, len(frames)); (np.clip(x, -1, 1) * 32767).astype(np.int16).tofile(f'{W}/a.raw')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', f'{W}/all.txt', '-ss', f'{max(0, av):.3f}', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', f'{W}/a.raw', '-r', '30', '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', f'{OUT}/zip_clip_{SND}.mp4'], check=True)
    gif(frames[max(0, g0 - 12):g1])
    n = int(.05 * SR); c = np.cumsum(np.concatenate([[0], x ** 2])); e = 10 * np.log10((c[n:] - c[:-n]) / n + 1e-12); at = lambda t, d: e[int((t - t0) * SR):int((t - t0 + d) * SR)].max()
    for cue in ('dlg_blip', 'zip_a', 'zip_b', 'zip_c', 'zip_snag', 'zip_end'):
        v = [at(t, .08 if cue == 'dlg_blip' else .6) for c2, t in log if c2 == cue]; print(f'{cue:10s} {len(v):3d} times, {np.median(v) if v else float("nan"):.1f} dB')
    L = [q for c, q in log if c in ('zip_a', 'zip_b', 'zip_c')]; print('clacks at', [round(q - L[0], 2) for q in L]); print(len(frames), 'frames, peak', round(20 * np.log10(np.abs(x).max()), 1), 'dBFS, sound offset', round(av, 2)); print([os.path.getsize(f'{OUT}/{f}') // 1000 for f in (f'zip_clip_{SND}.mp4', 'zip_drag.gif')], 'KB')
asyncio.run(main())
