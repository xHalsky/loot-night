# The title's logo cue against the theme (Issue 4, 0.274+): records the page's own output (Chrome, autoplay allowed, a cold load) for 9 s and
# prints the level (RMS, peak, dBFS) in windows of the intro. No pass/fail. Run after `npm run build`; needs ffmpeg and scipy.
#   python3 test/scripts/title_logo_levels.py [--nologo]   (--nologo: the theme alone, for the comparison; sets music on, logo off by LATE)
import asyncio, os, base64, subprocess, sys, tempfile
import numpy as np
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath('dist/index.html')
REC = """async (ms) => { const L = window.__lootnight; let tap = null; for (let k = 0; k < 200 && !tap; k++) { tap = L.audio.tap(); if (!tap) await new Promise(r => setTimeout(r, 5)); }
  const rec = new MediaRecorder(tap, { mimeType: 'audio/webm' }), parts = []; rec.ondataavailable = e => parts.push(e.data);
  const t0 = performance.now() / 1000; rec.start(); await new Promise(r => setTimeout(r, ms)); rec.stop(); await new Promise(r => rec.onstop = r);
  const b = new Blob(parts), buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]);
  const T = L.title(); return { t0, intro0: T.intro0, logo: T.logo, data: btoa(s) }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        await pg.add_init_script("localStorage.setItem('lootnight.prefs', JSON.stringify({music: true}))")
        await pg.goto(URL)
        r = await pg.evaluate(REC, 9000)
        await b.close()
    d = tempfile.mkdtemp(); web = os.path.join(d, 'a.webm'); open(web, 'wb').write(base64.b64decode(r['data']))
    wav = os.path.join(d, 'a.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', web, '-ac', '1', '-ar', '44100', wav], check=True)
    from scipy.io import wavfile
    sr, x = wavfile.read(wav); x = x.astype(float) / 32768
    lag = r['t0'] - r['intro0']
    print('logo:', r['logo'], ' recording starts', round(lag, 3), 's into the intro; whole peak %.3f (%.1f dBFS)' % (np.abs(x).max(), 20 * np.log10(np.abs(x).max() + 1e-9)))
    db = lambda v: 20 * np.log10(v + 1e-9)
    for a, e in ((0.0, 0.7), (0.7, 1.5), (1.5, 2.5), (2.5, 3.5), (3.5, 5.0), (5.0, 6.9), (7.0, 9.0)):
        s = x[max(0, int((a - lag) * sr)):int((e - lag) * sr)]
        if len(s): print(f'  intro {a:.1f}-{e:.1f} s: rms {db(np.sqrt((s ** 2).mean())):6.1f} dBFS  peak {db(np.abs(s).max()):6.1f} dBFS')
    np.save('/tmp/title_levels_x.npy', x)
asyncio.run(main())
