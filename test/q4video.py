# A promotion in the build, with its sound (#185): the reference's promotion clip (a Sum crosses $75, HR's mail opens,
# a click closes it, Save, two keys) played through the game's rules and drawn by the game, 30 fps, x3; the sound is
# every cue Q4 played at its time (the game's own files and MIX, a cell's pitch as its rate), over Excel's music.
# Writes test/shots/q4/promotion_build.mp4. Run after npm run build: python3 test/q4video.py
import asyncio, base64, os, re, subprocess, shutil
import numpy as np
from playwright.async_api import async_playwright
from scipy.io import wavfile
CLIPS = open('test/q4stills.py').read().split("CLIPS = r'''")[1].split("'''")[0]
OUT = 'test/shots/q4'; FR = '/tmp/q4video_frames'; SR = 44100
END, HOLD = 9.6, 1.0
JS = '''([T, first]) => {''' + CLIPS + '''
  const L = window.__lootnight, h = L.q4(), c = clip('promo'), sc = c.sc || {}, I = sc.init || {};
  if (first) { L.S.g.night.clock = 20 * 60 + 6; h.scene({ ...I, tin: sc.tin ?? 0, gold: sc.gold || [], firstSum: sc.firstSum, noPromo: sc.noPromo }); }
  h.play(c.ev().map((e) => ({ ...e })), T);
  return h.draw(T, ptrAt(c.ev(), T));
}'''
def mix_of():
    s = open('src/data/sounds.ts').read()
    return {k: float(v) for k, v in re.findall(r'(\w+):\s*([0-9.]+)', s.split('export const MIX')[1].split('};')[0])}
def dec(p):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(out, dtype=np.float32).astype(float)
async def main():
    shutil.rmtree(FR, ignore_errors=True); os.makedirs(FR); os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(300); await pg.evaluate(GO, ['howtoClose', None])
        await pg.evaluate("() => { window.__lootnight.S.g.paused = true; }"); await pg.wait_for_timeout(1500)
        n = int(END * 30) + 1
        for k in range(n):
            d = await pg.evaluate(JS, [k / 30, k == 0])
            open(f'{FR}/{k:04d}.png', 'wb').write(base64.b64decode(d.split(',')[1]))
        for k in range(n, n + int(HOLD * 30)): shutil.copy(f'{FR}/{n - 1:04d}.png', f'{FR}/{k:04d}.png')
        heard = await pg.evaluate("() => window.__lootnight.q4().heard()")
        await b.close()
    # the sound: every cue at its time, over Excel's music
    M = mix_of(); total = END + HOLD + 0.5
    out = np.zeros(int(total * SR))
    mus = dec('src/assets/sfx/mus_excel.mp3')[int(0.25 * SR):]
    out += mus[:len(out)] * M['mus_excel']
    for at, cue, rate, vol in heard:
        x = dec(f'src/assets/sfx/{cue}.mp3')
        if rate != 1: x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
        i = int(max(0, at) * SR); x = x[:len(out) - i]
        out[i:i + len(x)] += x * M.get(cue, 0.5) * vol
    out = out / max(1e-9, np.max(np.abs(out))) * 0.89
    wavfile.write('/tmp/q4video.wav', SR, (out * 32767).astype(np.int16))
    dst = f'{OUT}/promotion_build.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', f'{FR}/%04d.png', '-i', '/tmp/q4video.wav', '-vf', 'scale=iw*3:ih*3:flags=neighbor',
                    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', dst], check=True)
    print('cues', len(heard), [(round(a, 2), c) for a, c, r, v in heard if c in ('q4_mail', 'q4_bin', 'q4_stamp_checked', 'q4_stamp_tidy')])
    print('wrote', dst)
asyncio.run(main())
