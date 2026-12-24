# The den between the couch and the desk (#617) in Chrome at x2 and x3 with the real mouse and keys: after the couch's last answer, 1:1 in its 64 colours inside the zip's frame, its sounds in the log at
# their moments, the frame rate in the light, it waits dark, a click, Space and Enter go to the desk with nothing left sounding but the fan (which ends with the game's first sound); Skip intro.
# After `npm run build`. python3 test/den.py [2 3] [release]; stills test/shots/den/
import asyncio, io, os, re, sys, base64, subprocess, tempfile
from PIL import Image
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; REL = 'release' in sys.argv; OUT = 'test/shots/den'; os.makedirs(OUT, exist_ok=True)
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, P=L.prologue, D=P.den, A=L.audio; return eval(js)}"; fails = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
def release():
    d = tempfile.mkdtemp(); root = os.path.join(d, 'root'); px = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='); own = re.findall(r"own: '([^']+)'", open('src/config/placeholders.ts').read())
    build = lambda: subprocess.run(['node_modules/.bin/vite', 'build', '--mode', 'release', '--outDir', os.path.join(d, 'out'), '--emptyOutDir'], capture_output=True, text=True, env={**os.environ, 'LN_ART_ROOT': root})
    for f in own:
        if '/sfx/' not in f: f = os.path.join(root, f); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(px)
    r = build(); check(r.returncode != 0 and 'den_harp' in r.stdout + r.stderr and 'den_choir' in r.stdout + r.stderr, 'a release is refused while the harp and the choir have no confirmed licence')
    for f in own: f = os.path.join(root, f); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(px)
    r = build(); check(r.returncode == 0, 'with their own files it builds'); f = os.path.join(d, 'out', 'index.html'); h = open(f).read()
    check(not any(base64.b64encode(open(p, 'rb').read()).decode()[4000:4080] in h for p in ('src/assets/sfx/den_harp.mp3', 'src/assets/sfx/den_choir.mp3', 'src/assets/scenes/placeholder/intro_den.png')), 'and carries neither of them, nor the picture'); return f
async def main():
    url = 'file://' + os.path.abspath(release() if REL else 'dist/index.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script("window.__lnTutorials = true"); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); ev = lambda js: pg.evaluate(EV, js)
            async def until(js, s=8):
                for _ in range(int(s * 50)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(20)
                return False
            await pg.goto(url); await until("L.title().introDone", 12)
            for _ in range(6):
                await pg.wait_for_timeout(500); await pg.keyboard.press('Enter')
                if await until("P.on()", 1.5): break
            await ev("P.couch()"); dead = await ev("A.time() === 0")
            async def couch():
                for _ in range(60):
                    if await ev("!P.on() || D.on()"): return
                    if await ev("P.choosing()"): await pg.keyboard.press('Digit1')
                    else: await pg.keyboard.press('Enter')
                    await pg.wait_for_timeout(120)
            await ev("A.soundLogT(true)"); await couch()
            if REL: check(await until("!P.on() && g.screen === 'night'", 4) and not await ev("D.on()"), f'x{K}: a release goes from the couch to the desk'); await cx.close(); continue
            check(await ev("D.on()"), f'x{K}: after the last answer: the den'); await pg.mouse.move(700 * K // 2, 20)
            n = await pg.evaluate("""()=>new Promise(r=>{const D=window.__lootnight.prologue.den; let k=0,t0=0,w=0,l=0; const f=t=>{ if(D.t()>2){ if(!t0)t0=t; else {k++; w=Math.max(w,t-l);} l=t; } if(t0&&t-t0>3000) r([k/((t-t0)/1000),w]); else requestAnimationFrame(f)}; requestAnimationFrame(f)})"""); rate = f'in the light: {n[0]:.0f} frames a second, the longest {n[1]:.0f} ms'; check(n[0] > (50 if K == 2 else 20), rate)   # (x3 without a graphics card: the couch, a still picture, runs at 25)
            im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); im.save(f'{OUT}/light_x{K}.png'); g = im.resize((640, 360), Image.NEAREST); box = (17, 21, 270, 345); cut = lambda q, k: q.crop(tuple(v * k for v in box))
            check(cut(im, K).tobytes() == cut(g, 1).resize((253 * K, 324 * K), Image.NEAREST).tobytes(), 'every grid pixel is one block'); pal = set(re.findall(r"'([0-9a-f]{6})'", open('src/data/den.gen.ts').read())); used = {'%02x%02x%02x' % c for _, c in cut(g, 1).getcolors(9999)}; check(used <= pal, f'only its 64 colours ({len(used)})')
            log = await ev("A.soundLogT(true).filter(c => /^den_/.test(c[0])).map(c => c[0]).join()"); check(dead or log in ('', 'den_fan,den_harp,den_choir') and set(await ev("D.playing()")) >= {'den_fan', 'den_choir'}, 'the fan, the harp and the choir play'); check(await ev("L.audio.ambienceNow ? (A.ambienceNow()||{}).cue === 'tv' : true"), 'her TV through the wall')
            await pg.wait_for_timeout(1000); await (pg.mouse.click(200 * K, 300 * K) if K == 2 else pg.keyboard.press('Space')); check(await until("g.screen === 'night' && !P.on()", 3), ('a click' if K == 2 else 'Space') + ': the desk'); await pg.wait_for_timeout(150); check(dead or await ev("D.playing().join()") == 'den_fan', 'the harp and the choir are out, the fan goes on')
            await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/desk_x{K}.png'); check(dead or await until("L.launch.t() > 10.8 && D.playing().length === 0", 25), "...till the game's own sound starts")
            await ev("D.now()"); await pg.wait_for_timeout(1200); check(await ev("D.on()"), 'the dev panel: the den'); await pg.click('#skipIntro'); await pg.wait_for_timeout(500); check(await ev("!P.on() && !D.on()") and (dead or not await ev("D.playing().some(c => c !== 'den_fan')")), 'Skip intro: gone, no choir left')
            check(not errs, 'no errors ' + str(errs[:2])); await cx.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED'); sys.exit(1 if fails else 0)
asyncio.run(main())
