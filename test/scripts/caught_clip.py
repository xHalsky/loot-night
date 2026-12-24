# The caught visits (#592) as a clip with the game's own sound, in Chrome at x2: a first catch and its eye, the 3rd catch and the dark, the plug.
# Also each new cue's level in the real mix (K-weighted, 50 ms) against a sword blow and the fight's own level. test/shots/caughtvisits/caught_visits.mp4. After `npm run build`.
import asyncio, base64, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from ecl_common import *
from playwright.async_api import async_playwright
import re
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bashsound.py')).read()
REC0 = re.search(r'REC0 = """(.*?)"""', src, re.S).group(1); REC1 = re.search(r'REC1 = """(.*?)"""', src, re.S).group(1); SR = 48000; OUT = 'test/shots/caughtvisits'
from scipy import signal
def kw(x):
    x = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x)
    return signal.lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], x)
async def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs('/tmp/cv', exist_ok=True); [os.remove('/tmp/cv/' + f) for f in os.listdir('/tmp/cv')]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        P = await boot(b, 2, day=4); ev, pg = P.ev, P.pg; frames = []
        await pg.evaluate("()=>window.__lootnight.audio.init()"); await P.go('portal')
        for _ in range(150):
            if await ev("n.location==='dungeon' && n.phase==='battle'"): break
            await P.wait(100)
        keep = "g.heroes.forEach(h=>{h.hp=L.maxHp(h); h.downed=false}); n.mood=20; n.tired=0; g.goodwill=0; g.realLifeOff=false; n.dog.next=1e9; n.phoneScript=[]; 0"
        await ev(keep); await P.wait(4000)
        cdp = await pg.context.new_cdp_session(pg)
        async def ack(f):
            frames.append((f['metadata']['timestamp'], f['data'])); await cdp.send('Page.screencastFrameAck', {'sessionId': f['sessionId']})
        cdp.on('Page.screencastFrame', lambda f: asyncio.ensure_future(ack(f)))
        await pg.evaluate(REC0); await P.wait(500); await pg.evaluate("()=>window.__lootnight.audio.soundLogT(true)")
        a0, w0 = await pg.evaluate("()=>[window.__lootnight.audio.time(), Date.now()/1000]")   # the sound's clock against the picture's
        await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 92, 'maxWidth': 1280, 'maxHeight': 720})
        await P.wait(1200)
        async def up():
            for _ in range(200):
                if (await pg.evaluate("()=>window.__lnCaught()"))['t'] >= 0: return
                await P.wait(40)
        await P.go('dbgHerVisit', 'shot:own'); await up(); await P.wait(2600); await pg.mouse.click(640, 300); await P.wait(4200)
        await ev(keep); await P.go('dbgHerVisit', 'shot:click'); await up(); await P.wait(2600); await pg.mouse.click(640, 300); await P.wait(9600)
        await ev(keep + "; n.mood=100; 0"); await up(); await P.wait(2600); await pg.mouse.click(640, 300); await P.wait(6500)
        await cdp.send('Page.stopScreencast'); log = await pg.evaluate("()=>window.__lootnight.audio.soundLogT()"); pcm, t0 = await pg.evaluate(REC1); errs = P.errs; await b.close()
    x = np.frombuffer(base64.b64decode(pcm), np.float32).astype(float); t0 -= 4096 / SR
    v0 = frames[0][0]; av = a0 + (v0 - w0) - t0   # where in the sound the first frame stands
    with open('/tmp/cv/list.txt', 'w') as L:
        for i, (t, d) in enumerate(frames):
            open(f'/tmp/cv/{i:05d}.jpg', 'wb').write(base64.b64decode(d)); L.write(f"file '{i:05d}.jpg'\nduration {max(.001, (frames[i + 1][0] if i + 1 < len(frames) else t + .1) - t):.4f}\n")
    (np.clip(x, -1, 1) * 32767).astype(np.int16).tofile('/tmp/cv/a.raw')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', '/tmp/cv/list.txt', '-ss', f'{max(0, av):.3f}', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/cv/a.raw', '-r', '30', '-c:v', 'libx264', '-crf', '16',
                    '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', f'{OUT}/caught_visits.mp4'], check=True)
    y = kw(x); n = int(.05 * SR); c = np.cumsum(np.concatenate([[0], y ** 2])); e = 10 * np.log10((c[n:] - c[:-n]) / n + 1e-12)
    top = lambda t, d: e[int((t - t0) * SR):int((t - t0 + d) * SR)].max()
    first = min([t for c, t in log if c.startswith('cg_')]); blow = [top(t, .2) for c, t in log if c == 'rpg_slash' and t < first]; fight = np.median(e[int(.3 * SR):int(1.6 * SR)])
    print(f'the fight {fight:.1f} dB, a sword blow {np.median(blow) if blow else float("nan"):.1f} dB')
    for cue, t in log:
        if cue.startswith('cg_') or cue in ('sting', 'door', 'doorclose'): print(f'{cue:10s} at {t - t0:5.1f} s: {top(t, 1.5):6.1f} dB, {top(t, 1.5) - fight:+5.1f} over the fight')
    print(f'{len(frames)} frames, sound offset {av:.2f} s, peak {20 * np.log10(np.abs(x).max()):.1f} dBFS, errors {errs or "none"}'); print(sorted({c for c, _ in log}))
asyncio.run(main())
