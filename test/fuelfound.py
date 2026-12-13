# Goblin Fuel's found sounds in Chrome (#428): two whole breaks in the try-out (?fuel) with the real mouse and Space, the page's own output
# recorded: a careful pour (HALF or more) and, after AGAIN, Space held from start to end (it coughs, under HALF). From the game's own sound
# log (cue, audio-clock time) against the break's pace log: fuel_can_desk at the set-down, fuel_can_open at the pop (the `can` hiss never;
# the synthesised pop is gone from the code), one fuel_cough per cough of his, fuel_ahh once at the frame his jaw starts closing on the
# careful pour and never on the held one; no UI tick anywhere in a break (#429), ringing on past the step change (not cut) with the break's music dipped under it; and the ahh's
# wait: a cough this moment makes it start as the cough ends. Writes docs/review/goblin-fuel/found_sounds_break.mp4 for Paweł.
# After `npm run build`.
import asyncio, base64, io, os, subprocess, tempfile
from playwright.async_api import async_playwright
from PIL import Image
import fueltry
EV = fueltry.EV
K = 2; OUT = 'docs/review/goblin-fuel'
REC0 = """async () => { const L = window.__lootnight; let tap = null; for (let k = 0; k < 400 && !tap; k++) { tap = L.audio.tap(); if (!tap) await new Promise(r => setTimeout(r, 5)); }
  const rec = new MediaRecorder(tap, { mimeType: 'audio/webm' }); window.__rec = { rec, parts: [] }; rec.ondataavailable = e => window.__rec.parts.push(e.data);
  rec.start(); window.__rec.t0 = performance.now() / 1000; return true; }"""
REC1 = """async () => { const R = window.__rec; R.rec.stop(); await new Promise(r => R.rec.onstop = r);
  const b = new Blob(R.parts), buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]); return btoa(s); }"""
fails = []
def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)

async def film(pg, stop, frames):
    while not stop.is_set():
        u = await pg.evaluate("()=>[document.getElementById('fuelArea').toDataURL(), performance.now()/1000 - window.__rec.t0]")
        frames.append((u[1], Image.open(io.BytesIO(base64.b64decode(u[0].split(',')[1]))).convert('RGB').crop((fueltry.X + 46, 30, fueltry.X + 446, 330)).resize((800, 600), Image.NEAREST)))
        await asyncio.sleep(0.03)

async def one_break(pg, hand, name, dips):
    await pg.evaluate("()=>window.__lootnight.audio.soundLogT(true)")
    n0 = len(await pg.evaluate("()=>window.__lnPace()"))
    done = asyncio.Event()
    async def watch():   # the music's dip while the ahh plays
        while not done.is_set():
            a = await pg.evaluate("()=>window.__lootnight.audio.ahh()")
            t = await pg.evaluate("()=>window.__lootnight.audio.time()")
            if a and a['t0'] <= t and (a['ended'] < 0) and t - a['t0'] < 0.4: dips.append((await pg.evaluate("()=>window.__lootnight.audio.fuelMusic()"))['dip'])
            await asyncio.sleep(0.02)
    w = asyncio.create_task(watch())
    ok = await fueltry.play(pg, K, hand=hand)
    await pg.wait_for_timeout(1500); done.set(); await w
    pace = (await pg.evaluate("()=>window.__lnPace()"))[n0:]
    log = await pg.evaluate("()=>window.__lootnight.audio.soundLogT()")
    f = await pg.evaluate("()=>window.__lnFluid()")
    at = lambda ev: next((e[2] for e in pace if e[0] == ev), None)
    cues = lambda c: [t for x, t in log if x == c]
    drunk = f['drunk'] / 80
    print(f'  {name}: steps {ok}; {round(drunk * 100)}% down, {f["coughs"]} coughs; cues {sorted(set(x for x, _ in log))}')
    return dict(pace=pace, log=log, at=at, cues=cues, drunk=drunk, coughs=f['coughs'])

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 640 * K, 'height': 360 * K})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('file://' + os.path.abspath('dist/index.html') + '?fuel'); await pg.wait_for_timeout(1500)
        await pg.mouse.click(5, 5); await pg.wait_for_timeout(300)
        await pg.evaluate(REC0)
        stop, frames = asyncio.Event(), []
        task = asyncio.create_task(film(pg, stop, frames))
        dips_good, dips_held = [], []
        good = await one_break(pg, 'careful', 'a careful pour', dips_good)
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)   # AGAIN
        held = await one_break(pg, 'held', 'Space held', dips_held)
        stop.set(); await task
        web = base64.b64decode(await pg.evaluate(REC1))
        frame = 1 / 30
        for r, name in ((good, 'a careful pour'), (held, 'Space held')):
            desk, opn = r['cues']('fuel_can_desk'), r['cues']('fuel_can_open')
            check(len(desk) == 1 and abs(desk[0] - r['at']('placed')) <= frame, f"{name}: fuel_can_desk once, at the set-down ({[round(d - r['at']('placed'), 3) for d in desk]} s)")
            check(len(opn) == 1 and abs(opn[0] - r['at']('pop')) <= frame, f"{name}: fuel_can_open once, at the pop ({[round(o - r['at']('pop'), 3) for o in opn]} s)")
            check(not r['cues']('can') and not [t for t in r['cues']('tin') if abs(t - r['at']('placed')) < 0.1], f"{name}: no `can` hiss, no tin tick at the set-down (the throw's clanks are tin)")
            check(len(r['cues']('fuel_cough')) == r['coughs'], f"{name}: one fuel_cough per cough ({len(r['cues']('fuel_cough'))} = {r['coughs']})")
            check(not r['cues']('ui_click'), f"{name}: no UI tick anywhere in the break (#429; {len(r['cues']('ui_click'))} heard)")
        g = good; ah = g['cues']('fuel_ahh'); emp = g['at']('empty'); tossed = g['at']('enter:toss')
        check(g['drunk'] >= 0.6, f"the careful pour reached HALF ({round(g['drunk'] * 100)}%)")
        check(len(ah) == 1 and emp is not None and 0 <= ah[0] - emp <= frame + 0.6, f"the careful pour: fuel_ahh once, as his jaw starts closing ({[round(a - emp, 3) for a in ah] if emp else None} s after the can's done)")
        cg = [t for t in g['cues']('fuel_cough') if ah and 0 <= ah[0] - t < 0.6]
        check(not cg or ah[0] >= cg[-1] + 0.45, f'...never on a cough ({len(cg)} coughs in the 0.6 s before it)')
        a = await pg.evaluate("()=>window.__lootnight.audio.ahh()")
        check(held['cues']('fuel_ahh') == [], f"Space held ({round(held['drunk'] * 100)}%, under HALF): no ahh")
        check(held['coughs'] > 0, 'Space held: he coughs')
        check(dips_good and min(dips_good) < 0.6, f'the break\'s music dips under the ahh (its gain {round(min(dips_good), 2) if dips_good else None}, a stinger\'s -6 dB is 0.5)')
        # the wait: a cough now, the ahh right after it starts when the cough has ended
        await pg.evaluate("()=>window.__lootnight.audio.soundLogT(true)")
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(400)   # AGAIN: no tick either (#429)
        await pg.evaluate("()=>window.__lootnight.audio.coughAhh()"); await pg.wait_for_timeout(1800)
        lg = await pg.evaluate("()=>window.__lootnight.audio.soundLogT()"); c = [t for x, t in lg if x == 'fuel_cough']; h = [t for x, t in lg if x == 'fuel_ahh']
        check(not [x for x, _ in lg if x == 'ui_click'], 'AGAIN on the end card: no UI tick (#429)')
        w = await pg.evaluate("()=>window.__lootnight.audio.ahh()")
        check(c and h and 0.47 <= h[0] - c[0] <= 0.53, f'a cough this moment: the ahh waits for it to end ({round(h[0] - c[0], 3) if c and h else None} s after, the cough is 0.50 s at plus or minus 3%)')
        check(w and w['ended'] > 0 and w['ended'] - w['t0'] > 1.0, f"...and plays whole ({round(w['ended'] - w['t0'], 2) if w else None} s)")
        info = await pg.evaluate("()=>['fuel_can_desk','fuel_can_open','fuel_cough','fuel_ahh'].map(c=>[c, window.__lootnight.audio.bufferInfo(c)])")
        check(all(i for _, i in info), f'the four found sounds decoded {[(c, bool(i)) for c, i in info]}')
        check(not errs, f'no page errors {errs[:2]}')
        await pg.close()
        # the good pour's ahh against the step change, from its recorded start: the toss step began 0.35 s after the can's done, the ahh is 1.07 s
        check(a and ah and abs(a['t0'] - ah[0]) < 1e-6 and tossed and a['ended'] > tossed + 0.3 and a['ended'] - a['t0'] > 1.0,
              f"the ahh rings on over the throw step, not cut (it ended {round(a['ended'] - tossed, 2) if a and tossed else None} s after the step changed, {round(a['ended'] - a['t0'], 2) if a else None} s long)")
        # the clip: each frame for as long as it was on screen, the recording under it
        d = tempfile.mkdtemp(); open(os.path.join(d, 'a.webm'), 'wb').write(web)
        with open(os.path.join(d, 'list.txt'), 'w') as L:
            start = frames[0][0]
            for k, (t, im) in enumerate(frames):
                im.save(os.path.join(d, f'{k:04d}.png')); dur = (frames[k + 1][0] - t) if k + 1 < len(frames) else 1.0
                L.write(f"file '{k:04d}.png'\nduration {dur:.4f}\n")
            L.write(f"file '{len(frames) - 1:04d}.png'\n")
        out = os.path.join(OUT, 'found_sounds_break.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(d, 'list.txt'), '-ss', f'{start:.3f}', '-i', os.path.join(d, 'a.webm'),
                        '-map', '0:v', '-map', '1:a', '-vf', 'fps=30', '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', out], check=True)
        print('wrote', out)
        await b.close()
    print('\nall found-sound checks passed' if not fails else f'\n{len(fails)} failed'); raise SystemExit(1 if fails else 0)

asyncio.run(main())
