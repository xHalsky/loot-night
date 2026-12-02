# Q4 videos with sound (#185, #187), drawn by the game and its sounds rendered by the game (ui/q4sound.ts, offline, at
# the game's level), over Excel's music as the game plays it:
#   promotion   the reference's promotion clip: a Sum crosses $75, HR's mail opens, a click closes it, Save, two keys
#   typing      six keys at once, then a key every 0.15 s, a digit a key (three a cell), Space on each gold Total,
#               Ctrl+S once the report is done: the cells one by one, each figure climbing to its note
# Writes test/shots/q4/NAME_build.mp4 (x3). Run after npm run build: python3 test/scripts/q4video.py [promotion|bashing]
import asyncio, base64, os, re, subprocess, shutil, sys
import numpy as np
from playwright.async_api import async_playwright
from scipy.io import wavfile
# the Q4 reference's clips, as it has them (they lived in test/q4stills.py until 0.161, #238)
CLIPS = r'''
const hash = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const q4rVal = (sheet, i) => 180 + Math.floor(hash(i + 1, sheet + 3, 77) * 2300);
const DEMO = (() => {
  const E = [], at = (t, a, o = {}) => E.push({ t, a, ...o });
  for (const t of [0.7, 0.98, 1.26, 1.54, 1.82]) at(t, 'type', { x: 96, y: 104 });
  at(2.4, 'sum', { x: 86, y: 142 });
  [3.6, 3.82, 4.04, 4.26, 4.48].forEach((t, k) => at(t, 'type', { k: 'JKLJK'[k] }));
  at(5.0, 'sum', { k: 'Space', stamp: 'none' });
  [5.5, 5.72, 5.94, 6.16, 6.38].forEach((t, k) => at(t, 'type', { k: 'LKJLK'[k] }));
  at(6.9, 'sum', { k: 'Space', stamp: 'TIDY' });
  at(7.85, 'save', { k: 'Ctrl+S' });
  at(8.6, 'type', { k: 'J' }); at(8.85, 'type', { k: 'K' });
  at(9.4, 'buy', { id: 'intern', x: 438, y: 142 });
  [10.0, 10.22, 10.44].forEach((t, k) => at(t, 'type', { k: 'LJK'[k] }));
  return E;
})();
const FULL = (cols) => { const a = Array(15).fill(0); for (let i = 0; i < cols * 5; i++) a[i] = q4rVal(0, i); return a; };
const CL = {
  open: { ev: () => DEMO, from: 0, to: 0.6, hold: 0.6 }, typing: { ev: () => DEMO, from: 0.55, to: 2.0, hold: 0.5 }, full: { ev: () => DEMO, from: 1.95, to: 2.3, hold: 1.4 }, sum: { ev: () => DEMO, from: 2.2, to: 3.4, hold: 0.8 },
  save: { ev: () => DEMO, from: 6.7, to: 8.9, hold: 0.8 }, macros: { ev: () => DEMO, from: 8.4, to: 12.4, hold: 0.8 },
  golden: { ev: () => { const E = [{ t: 1.6, a: 'gold', x: 138, y: 82 }]; [2.3, 2.5, 2.7, 2.9, 3.1, 3.3, 3.5].forEach((t, k) => E.push({ t, a: 'type', k: 'JKLJKLJ'[k] })); return E; },
    sc: { init: { cells: [1204, 980, 1415, 760, 2210, 1532, 0, 0, 0, 0, 0, 0, 0, 0, 0], sums: ['CHECKED'], wallet: 14.2, life: 14.2, lastIn: -1, own: { intern: 0 } }, gold: [{ t: 0.2, i: 5, out: 'crunch' }], tin: -4 }, from: 0, to: 4.8, hold: 0.8 },
  promo: { ev: () => [{ t: 0.6, a: 'sum', stamp: 'TIDY', x: 190, y: 142 }, { t: 6.4, a: 'closePromo', x: 270, y: 79 }, { t: 7.3, a: 'save', k: 'Ctrl+S' }, { t: 8.1, a: 'type', k: 'J' }, { t: 8.35, a: 'type', k: 'K' }],
    sc: { init: { cells: FULL(3), sums: ['CHECKED', 'none'], wallet: 41.6, life: 70.4, lastIn: -1, own: { intern: 1 }, saves: 1, sheet: 1 }, tin: -3, firstSum: false }, from: 0, to: 9.6, hold: 1 },
  later: { ev: () => [{ t: 0.5, a: 'type', k: 'J' }, { t: 0.75, a: 'type', k: 'K' }, { t: 1.4, a: 'fill', k: 'Ctrl+D' }, { t: 2.0, a: 'sum', k: 'Space', stamp: 'none' }, { t: 2.9, a: 'sort', x: 165, y: 31 }, { t: 3.5, a: 'pivot', x: 258, y: 31 }, { t: 3.8, a: 'pivot', x: 258, y: 31 }],
    sc: { init: { title: 2, own: { intern: 3, vlookup: 1 }, internNext: 3.2, cells: [1204, 980, 1415, 760, 2210, 610, 0, 0, 0, 0, 0, 0, 0, 0, 0], sums: ['TIDY'], wallet: 212.4, life: 688, lastIn: -1, saves: 14, sheet: 14, sortCharge: 0.8 }, tin: -2, noPromo: true, gold: [{ t: 4.2, i: 3, out: 'bonus' }], firstSum: false }, from: 0, to: 5.6, hold: 1 },
};
const STAMP = (st) => ({ ev: () => [{ t: 0.6, a: 'sum', stamp: st, x: 190, y: 142 }], sc: { init: { cells: FULL(3), sums: ['CHECKED', 'none'], wallet: 26, life: 31, own: { intern: 1 }, internNext: 99, lastIn: -1 }, tin: -6, noPromo: true, firstSum: false }, from: 0, to: st === 'AUDIT-PROOF' ? 3.4 : 2.9, hold: 0.6 });
const clip = (id) => CL[id] || STAMP(id);
const ptrAt = (evs, T) => {   // the reference's q4rPtr: the scripted pointer glides to each click 0.35 s ahead of it
  const ms = evs.filter((e) => e.x != null).sort((a, b) => a.t - b.t); if (!ms.length) return null;
  let p = [300, 150];
  for (const e of ms) { if (e.t <= T) { p = [e.x, e.y]; continue; } if (T >= e.t - 0.35) { const k = Math.min(1, Math.max(0, (T - (e.t - 0.35)) / 0.3)), s = k * k * (3 - 2 * k); p = [p[0] + (e.x - p[0]) * s, p[1] + (e.y - p[1]) * s]; } break; }
  return { x: p[0], y: p[1], down: ms.some((e) => T >= e.t - 0.02 && T < e.t + 0.08) };
};
'''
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
