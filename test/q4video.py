# Q4 videos with sound (#185, #187), drawn by the game and its sounds rendered by the game (ui/q4sound.ts, offline, at
# the game's level), over Excel's music as the game plays it:
#   promotion   the reference's promotion clip: a Sum crosses $75, HR's mail opens, a click closes it, Save, two keys
#   typing      six keys at once, then a key every 0.15 s, a digit a key (three a cell), Space on each gold Total,
#               Ctrl+S once the report is done: the cells one by one, each figure climbing to its note
# Writes test/shots/q4/NAME_build.mp4 (x3). Run after npm run build: python3 test/q4video.py [promotion|bashing]
import asyncio, base64, os, re, subprocess, shutil, sys
import numpy as np
from playwright.async_api import async_playwright
from scipy.io import wavfile
CLIPS = open('test/q4stills.py').read().split("CLIPS = r'''")[1].split("'''")[0]
OUT = 'test/shots/q4'; SR = 44100
BASH = r'''{ ev: () => [{ t: 0.5, key: 'asdfjk' }], bot: { from: 1.2, every: 0.15 }, sc: { init: { wallet: 0, life: 0 }, tin: 0, gold: [] }, from: 0 }'''
VIDEOS = {'promotion': ("clip('promo')", 9.6), 'typing': (BASH, 13.0)}
def js(expr):
    return '''([T, first]) => {''' + CLIPS + '''
  const L = window.__lootnight, h = L.q4(), c = ''' + expr + ''', sc = c.sc || {}, I = sc.init || {};
  if (first) { L.S.g.night.clock = 20 * 60 + 6; h.scene({ ...I, tin: sc.tin ?? 0, gold: sc.gold || [], firstSum: sc.firstSum, noPromo: sc.noPromo }); }
  if (c.bot) {   // a player at a key every 'every' s: Space for what is gold, Ctrl+S once it is done, else a digit
    if (first) window.__q4bot = c.bot.from;
    while (window.__q4bot <= T) { h.play(c.ev().map((e) => ({ ...e })), window.__q4bot); const v = h.view(); if (v.gold) h.key(' '); else if (v.saveGold) h.key('s', true); else if (v.canType) h.key('jkl'[Math.floor(window.__q4bot * 7) % 3]); window.__q4bot = +(window.__q4bot + c.bot.every).toFixed(3); }
  }
  h.play(c.ev().map((e) => ({ ...e })), T);
  return h.draw(T, ptrAt(c.ev(), T));
}'''
def mix_of():
    s = open('src/data/sounds.ts').read()
    return {k: float(v) for k, v in re.findall(r'(\w+):\s*([0-9.]+)', s.split('export const MIX')[1].split('};')[0])}
def dec(p):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(out, dtype=np.float32).astype(float)
async def video(pg, name, expr, end, hold=1.0):
    fr = f'/tmp/q4video_{name}'; shutil.rmtree(fr, ignore_errors=True); os.makedirs(fr)
    n = int(end * 30) + 1
    for k in range(n):
        d = await pg.evaluate(js(expr), [k / 30, k == 0])
        open(f'{fr}/{k:04d}.png', 'wb').write(base64.b64decode(d.split(',')[1]))
    for k in range(n, n + int(hold * 30)): shutil.copy(f'{fr}/{n - 1:04d}.png', f'{fr}/{k:04d}.png')
    total = end + hold
    q4 = np.array(await pg.evaluate("([d]) => window.__lootnight.q4().sound(0, d)", [total]))
    heard = await pg.evaluate("() => window.__lootnight.q4().heard()")
    music = dec('src/assets/sfx/mus_excel.mp3')[int(0.25 * SR):][:len(q4)] * mix_of()['mus_excel'] * 0.35   # the music as the game plays it (MASTER_GAIN)
    mixd = q4 + np.pad(music, (0, len(q4) - len(music)))
    wavfile.write(f'/tmp/q4video_{name}.wav', SR, (np.clip(mixd, -1, 1) * 32767).astype(np.int16))
    dst = f'{OUT}/{name}_build.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', f'{fr}/%04d.png', '-i', f'/tmp/q4video_{name}.wav', '-vf', 'scale=iw*3:ih*3:flags=neighbor',
                    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', dst], check=True)
    print(f'{name}: {len(heard)} cues, peak {20 * np.log10(np.max(np.abs(mixd)) + 1e-9):.1f} dBFS, music alone {20 * np.log10(np.sqrt(np.mean(music ** 2)) + 1e-9):.1f} dB RMS; wrote {dst}')
    return heard
async def main():
    want = sys.argv[1:] or list(VIDEOS)
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
        for name in want:
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
            await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(300); await pg.evaluate(GO, ['howtoClose', None])
            await pg.evaluate("() => { window.__lootnight.S.g.paused = true; }"); await pg.wait_for_timeout(1500)
            expr, end = VIDEOS[name]
            heard = await video(pg, name, expr, end)
            if name == 'promotion': print('  the mail and the bin at', [(round(a, 2), c) for a, c, r, v in heard if c in ('q4_mail', 'q4_bin')])
            if name == 'typing': print('  cells in at', [round(a, 2) for a, c, r, v in heard if c == 'q4_cell'][:12])
        print('errors', errs)
        await b.close()
asyncio.run(main())
