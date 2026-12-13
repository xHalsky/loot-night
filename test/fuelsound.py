# Goblin Fuel's drink sounds in Chrome (#404): two real pours with the mouse and Space in the try-out (?fuel), a careful one and Space
# held from the start, with the page's own output recorded. Checks from the game's own sound log (cue, audio-clock time): the fizz
# plays while it pours; one fuel_glug per surge (the rules' glug count); one fuel_gulp per gulp of his (the rules' count), never closer
# than about a third of a second; the cough only on the held pour, one fuel_cough per cough (#428); his ahh once on the careful pour (HALF or
# more) and never on the held one (#428); each cue decoded. Writes a clip of each pour with its sound for
# Paweł to listen to: docs/review/goblin-fuel/pour_sound_careful.mp4, pour_sound_held.mp4. After `npm run build`.
import asyncio, base64, io, math, os, subprocess, tempfile
from playwright.async_api import async_playwright
from PIL import Image
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
X = 74; K = 2; OUT = 'docs/review/goblin-fuel'
REC0 = """async () => { const L = window.__lootnight; let tap = null; for (let k = 0; k < 400 && !tap; k++) { tap = L.audio.tap(); if (!tap) await new Promise(r => setTimeout(r, 5)); }
  const rec = new MediaRecorder(tap, { mimeType: 'audio/webm' }); window.__rec = { rec, parts: [] }; rec.ondataavailable = e => window.__rec.parts.push(e.data);
  rec.start(); window.__rec.t0 = performance.now() / 1000; return true; }"""
REC1 = """async () => { const R = window.__rec; R.rec.stop(); await new Promise(r => R.rec.onstop = r);
  const b = new Blob(R.parts), buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]); return btoa(s); }"""
fails = []
def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)
def can_for(hx, hy, a): return (hx - (12 * math.cos(a) + 40 * math.sin(a)), hy - (12 * math.sin(a) - 40 * math.cos(a)))
async def one(b, name, careful):
    pg = await b.new_page(viewport={'width': 640 * K, 'height': 360 * K})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('file://' + os.path.abspath('dist/index.html') + '?fuel'); await pg.wait_for_timeout(1500)
    await pg.mouse.click(5, 5); await pg.wait_for_timeout(300)   # a first gesture: the audio starts
    await pg.evaluate(EV, "n.game.stage='drink'; n.game.opened=true; 0"); await pg.wait_for_timeout(900)
    sc = lambda x, y: ((X + 50 + x) * K, (68 + y) * K)
    f = await pg.evaluate("()=>window.__lnFluid()"); off = f['off']; mx, my = f['mx'], f['my']
    await pg.evaluate(REC0)
    await pg.evaluate("()=>window.__lootnight.audio.soundLogT(true)")
    t_rec = await pg.evaluate("()=>[performance.now()/1000, window.__rec.t0]")
    await pg.mouse.click(*sc(f['x'] + off[0], f['y'] + off[1])); await pg.wait_for_timeout(200)
    frames, hist, t0, on = [], [], None, True
    for i in range(3000):
        f = await pg.evaluate("()=>window.__lnFluid()")
        a = max(f['a'], 1.2); cx, cy = can_for(mx, my - 20, a); await pg.mouse.move(*sc(cx + off[0], cy + off[1]))
        if t0 is None: t0 = f['t']
        tt = f['t'] - t0
        # #414 the careful hand pours in bursts (test/pour.ts's pause bot): tilt until his mouth is a third full, wait until it is nearly empty
        if careful and on and f['mouthFill'] >= f['cap'] / 3: on = False
        elif careful and not on and f['mouthFill'] < 0.5 and f['air'] == 0: on = True
        if not careful or on: await pg.keyboard.down(' ')
        else: await pg.keyboard.up(' ')
        u = await pg.evaluate("()=>[document.getElementById('fuelArea').toDataURL(), performance.now()/1000 - window.__rec.t0]")
        frames.append((u[1], Image.open(io.BytesIO(base64.b64decode(u[0].split(',')[1]))).convert('RGB').crop((X + 46, 30, X + 446, 330)).resize((800, 600), Image.NEAREST)))
        if (f['inCan'] == 0 and f['left'] >= 80) or (tt > 1 and not f['held']) or tt > 50: break   # done: the can is put down
        await pg.wait_for_timeout(15)
    await pg.keyboard.up(' '); await pg.wait_for_timeout(1500)
    f = await pg.evaluate("()=>window.__lnFluid()")
    log = await pg.evaluate("()=>window.__lootnight.audio.soundLogT()")
    info = await pg.evaluate("()=>['fuel_fizz','fuel_glug','fuel_gulp','fuel_cough','fuel_ahh'].map(c=>[c, !!window.__lootnight.audio.bufferInfo(c)])")
    web = base64.b64decode(await pg.evaluate(REC1))
    await pg.close()
    cnt = lambda c: sum(1 for x in log if x[0] == c)
    gt = [x[1] for x in log if x[0] == 'fuel_gulp']
    gaps = [b2 - a2 for a2, b2 in zip(gt, gt[1:])]
    print(f'{name}: {round(100 * f["drunk"] / 80)}% down; fizz {cnt("fuel_fizz")} log lines, glugs {cnt("fuel_glug")} (rules {f["glugs"]}), gulps {cnt("fuel_gulp")} (rules {f["gulps"]}), coughs {cnt("fuel_cough")}; gulp gaps {[round(g, 2) for g in gaps]}')
    check(all(ok for _, ok in info), f'{name}: every drink cue decoded {info}')
    check(cnt('fuel_fizz') > 0, f'{name}: the fizz plays while it pours')
    check(cnt('fuel_glug') == f['glugs'] and f['glugs'] > 0, f'{name}: one glug per surge ({cnt("fuel_glug")} = {f["glugs"]})')
    check(cnt('fuel_gulp') == f['gulps'] and f['gulps'] > 0, f'{name}: one gulp sound per gulp ({cnt("fuel_gulp")} = {f["gulps"]})')
    check(not gaps or min(gaps) >= 0.3, f'{name}: gulps at most about 3 a second')
    check((cnt('fuel_cough') > 0) == (not careful) and cnt('fuel_cough') == f['coughs'], f'{name}: {"a cough" if not careful else "no cough"}, one sound per cough ({cnt("fuel_cough")} = {f["coughs"]})')
    half = f['drunk'] / 80 >= 0.6
    check(cnt('fuel_ahh') == (1 if half else 0) and half == careful, f'{name}: {round(100 * f["drunk"] / 80)}% down: {"his ahh once" if half else "no ahh"} ({cnt("fuel_ahh")})')
    check(not errs, f'{name}: no page errors {errs[:2]}')
    # the clip: each frame for as long as it was on screen, the recording under it
    d = tempfile.mkdtemp(); open(os.path.join(d, 'a.webm'), 'wb').write(web)
    with open(os.path.join(d, 'list.txt'), 'w') as L:
        start = frames[0][0]
        for k, (t, im) in enumerate(frames):
            im.save(os.path.join(d, f'{k:04d}.png')); dur = (frames[k + 1][0] - t) if k + 1 < len(frames) else 1.5
            L.write(f"file '{k:04d}.png'\nduration {dur:.4f}\n")
        L.write(f"file '{len(frames) - 1:04d}.png'\n")
    out = os.path.join(OUT, f'pour_sound_{name}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(d, 'list.txt'), '-ss', f'{start:.3f}', '-i', os.path.join(d, 'a.webm'),
                    '-map', '0:v', '-map', '1:a', '-vf', 'fps=30', '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', out], check=True)
    print('wrote', out)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        await one(b, 'careful', True)
        await one(b, 'held', False)
        await b.close()
    print('\nall drink sound checks passed' if not fails else f'\n{len(fails)} failed'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
