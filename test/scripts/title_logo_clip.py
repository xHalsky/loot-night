# The title's intro with its logo sound (0.270.0), from the real build: a clip for Paweł and the numbers that say the sound lands with
# the picture. No pass/fail of its own (test/title.py has the rules). Run after `npm run build`.
#   - Chrome with autoplay allowed, so sound runs on the title's first frame (TT.ran): the cue starts with the intro, at the intro's clock
#   - the page's own output is recorded (audioTap, MediaRecorder) while the intro plays; the frames are the renderer's own at 30 fps
#   - the decoded cue's loudest hits near LOOT's landings (2.60, 2.75, 2.90, 3.05 s into the intro) are printed
# Output: docs/review/title/title_intro_sound.mp4
import asyncio, os, base64, subprocess, tempfile, json
import numpy as np
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath('dist/index.html')
OUT = 'docs/review/title'
REC = """async (ms) => { const L = window.__lootnight; let tap = null; for (let k = 0; k < 200 && !tap; k++) { tap = L.audio.tap(); if (!tap) await new Promise(r => setTimeout(r, 5)); }
  const rec = new MediaRecorder(tap, { mimeType: 'audio/webm' }), parts = []; rec.ondataavailable = e => parts.push(e.data);
  const t0 = performance.now() / 1000; rec.start(); await new Promise(r => setTimeout(r, ms)); rec.stop(); await new Promise(r => rec.onstop = r);
  const b = new Blob(parts), buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]);
  const T = L.title(); return { t0, intro0: T.intro0, logo: T.logo, data: btoa(s) }; }"""
ONSETS = """() => { const L = window.__lootnight, info = L.audio.bufferInfo('title_logo'); if (!info) return null;
  return info; }"""
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        await pg.add_init_script("localStorage.setItem('lootnight.prefs', JSON.stringify({music: true}))")
        await pg.goto(URL)
        r = await pg.evaluate(REC, 7000)
        print('logo:', r['logo'], ' recorder started', round(r['t0'] - r['intro0'], 3), 's into the intro')
        print('decoded cue:', await pg.evaluate(ONSETS))
        frames = tempfile.mkdtemp()
        end = await pg.evaluate("() => window.__lootnight.titleIntroEnd()")
        for k in range(int(7 * 30)):
            t = k / 30
            url = await pg.evaluate("""(t) => { const L = window.__lootnight, f = L.titleFrame({ t, intro: t, glintT: t - L.titleIntroEnd(), twist: true, fade: 0, prompt: true, next: '', ver: '0.270.0' });
              const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0, 1280, 720); return c.toDataURL('image/png'); }""", t)
            open(os.path.join(frames, f'{k:04d}.png'), 'wb').write(base64.b64decode(url.split(',')[1]))
        await b.close()
    web = os.path.join(frames, 'a.webm'); open(web, 'wb').write(base64.b64decode(r['data']))
    lag = r['t0'] - r['intro0']   # the recording's 0 is this far into the intro
    wav = os.path.join(frames, 'a.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', web, '-ac', '1', '-ar', '44100', wav], check=True)
    from scipy.io import wavfile
    sr, x = wavfile.read(wav); x = x.astype(float); x /= (np.abs(x).max() + 1e-9)
    env = np.convolve(np.abs(x), np.ones(220) / 220, mode='same')
    for at in (2.60, 2.75, 2.90, 3.05):   # the loudest rise within 80 ms of each landing, in intro time
        a, e = int((at - lag - 0.08) * sr), int((at - lag + 0.08) * sr)
        if a < 0 or e > len(env): print('landing', at, 'outside the recording'); continue
        d = np.diff(env[a:e]); k = int(np.argmax(d))
        print(f'LOOT landing {at:.2f} s: the sound\'s hit at {(a + k) / sr + lag:.3f} s')
    out = os.path.join(OUT, 'title_intro_sound.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', os.path.join(frames, '%04d.png'), '-ss', '0', '-itsoffset', f'{lag:.4f}', '-i', web,
                    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', out], check=True)
    print('wrote', out)
asyncio.run(main())
