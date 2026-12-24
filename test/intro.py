# She comes home before the zip (claude/loot-night-intro.md, #615) in Chrome at x2 and x3 with the real mouse and keys: New game plays black, hallway, hallway, bedroom, zip; both pictures 1:1 in their
# own colours; the first key's sound is whole, nothing hangs after a click or Skip intro, no music before the bedroom; a fast clicker skips no picture; the dev panel's three takes; banked; the seconds.
# After `npm run build`. python3 test/intro.py [2 3] [release]; stills test/shots/intro/
import asyncio, os, sys, io, re, subprocess, tempfile, base64
from PIL import Image
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; REL = 'release' in sys.argv; OUT = 'test/shots/intro'; os.makedirs(OUT, exist_ok=True); FF = 'firefox' in os.environ.get('LN_BROWSER', '')
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, P=L.prologue, I=P.intro, Z=P.zip, A=L.audio; return eval(js)}"
A = lambda n: Image.open(f'src/assets/scenes/placeholder/{n}.png').convert('RGB'); LINES = ["Babe? I'm home.", 'Never let me buy these again.', 'Help me out of this dress?', "I've been in this thing since eight."]
WIN = [(22, 20, 150, 39), (420, 20, 618, 110), (276, 0, 364, 20), (150, 350, 200, 360)]; fails = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
def release():
    d = tempfile.mkdtemp(); root = os.path.join(d, 'root'); px = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
    src = open('src/config/placeholders.ts').read()
    for f in re.findall(r"own: '([^']+)'", src): f = os.path.join(root, f); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(px)
    r = subprocess.run(['node_modules/.bin/vite', 'build', '--mode', 'release', '--outDir', os.path.join(d, 'out'), '--emptyOutDir'], capture_output=True, text=True, env={**os.environ, 'LN_ART_ROOT': root}); check(r.returncode == 0, 'the release builds'); f = os.path.join(d, 'out', 'index.html')
    h = open(f).read(); check(not any(base64.b64encode(open(f'src/assets/scenes/placeholder/{n}.png', 'rb').read()).decode()[400:480] in h for n in ('intro_shoes', 'intro_ask')), 'it carries neither picture'); return f
async def main():
    url = 'file://' + os.path.abspath(release() if REL else 'dist/index.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])   # no autoplay flag: New game's own click must let the sound play
        for K in KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script("window.__lnTutorials = true"); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); ev = lambda js: pg.evaluate(EV, js)
            async def until(js, s=8):
                for _ in range(int(s * 50)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(20)
                return False
            async def new():
                await pg.goto(url); await until("L.title().introDone", 12)
                for _ in range(6):
                    await pg.wait_for_timeout(500); await pg.keyboard.press('Enter')
                    if await until("P.on() || g.screen === 'night'", 1.5): return
            async def grab(name):
                im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); im.save(f'{OUT}/{name}_x{K}.png'); g = im.resize((640, 360), Image.NEAREST)
                for q in (im, g): q.paste((0, 0, 0), tuple(v * q.width // 640 for v in (276, 0, 364, 20)))
                return g, im.tobytes() == g.resize(im.size, Image.NEAREST).tobytes()
            def off(g, want): w, q = want.load(), g.load(); return sum(q[x + 17, y + 15] != w[x, y] for y in range(330) for x in range(606) if not any(a <= x + 17 < c and e <= y + 15 < f for a, e, c, f in WIN))
            click = lambda: pg.mouse.click(560 * K, 60 * K)   # on her words' window, so the pointer is off the pictures
            await new()
            if REL: check(await ev("P.on() && !I.on() && !Z.on()"), f'x{K}: a release starts on the couch'); await cx.close(); continue
            check(await ev("I.on() && I.beat() === 'home' && !Z.on()"), f'x{K}: New game: black, she comes home')
            ok = await until("I.playing().includes('intro_home')", 3); check(ok or FF, 'its sound plays, let in by the press on New game'); check(await ev("A.titleMusicNow ? A.titleMusicNow() !== 'prologue_pad' : true"), 'no music under it')
            await until("I.view().say && I.view().say.done", 5); g, whole = await grab('1_black'); c = {q for _, q in g.crop((0, 20, 420, 340)).getcolors(9999)}; check(whole and len(c) == 2, f'black, the caption, nothing else ({len(c)} colours)'); check(await ev("I.view().say.line") == LINES[0], LINES[0])
            check(await until("I.beat() === 'shoes'", 4), 'by itself: the hallway'); await until("I.view().say && I.view().say.done"); g, whole = await grab('2_shoes'); check(whole and off(g, A('intro_shoes')) == 0, 'the first picture 1:1 in its own colours'); check(await ev("I.view().say.line") == LINES[1], LINES[1])
            await pg.wait_for_timeout(2500); check(await ev("I.beat() === 'shoes' && I.fade() === 0"), 'it waits'); await click(); await until("I.fade() > 0.4 && I.beat() === 'shoes'"); check(await ev("I.playing().includes('intro_heel')") or FF, 'a click: the second heel')
            await until("I.beat() === 'ask' && I.view().say && I.view().say.done"); g, whole = await grab('3_ask'); check(whole and off(g, A('intro_ask')) == 0, 'the second picture 1:1'); check(await ev("I.view().say.line") == LINES[2], LINES[2])
            await pg.wait_for_timeout(450); await pg.keyboard.press('Space'); await until("I.fade() === 1"); check(await ev("I.playing().includes('intro_bare')") or FF, 'Space: dark, and her bare feet'); check(await until("Z.on() && Z.view().say.done", 6), 'the bedroom'); check(await ev("Z.view().say.line") == LINES[3], LINES[3])
            await pg.wait_for_timeout(900); check(await ev("Z.glow() === 0 && Z.view().say.more"), 'it waits for him'); await grab('4_bedroom'); await pg.keyboard.press('Enter'); check(await until("Z.glow() === 1", 2), 'Enter: the zipper blinks gold'); check(await ev("Z.y()") == 107, '...and has not moved')
            # Skip intro in the middle of the black: silence
            await ev("P.openerNow(2)"); await until("I.playing().length > 0 || I.t() > 0.4", 3); check(await ev("I.take()") == 2, 'the dev panel: the third take'); await pg.wait_for_timeout(500); await pg.click('#skipIntro'); await pg.wait_for_timeout(400)
            check(await ev("!P.on() && I.playing().length === 0"), 'Skip intro: gone, and nothing left sounding')
            # a player who clicks as fast as he can
            await ev("P.openerNow(1)"); await pg.evaluate("""()=>{const P=window.__lootnight.prologue; window.__seen=[]; const f=()=>{const I=P.intro,b=I.on()?(I.fade()<.2?I.beat():''):P.zip.on()?'bed':''; if(b&&__seen.at(-1)!==b)__seen.push(b); if(!P.zip.on()||I.on())requestAnimationFrame(f)}; f()}""")
            t0 = await pg.evaluate("performance.now()")
            for _ in range(200):
                await click(); await pg.wait_for_timeout(25)
                if await ev("Z.on()"): break
            dt = (await pg.evaluate("performance.now()") - t0) / 1000; check(await pg.evaluate("window.__seen.join()") == 'shoes,ask,bed', f'clicking as fast as he can: no picture skipped ({dt:.1f} s to the bedroom)'); await pg.wait_for_timeout(1300); check(await ev("I.playing().length") == 0 or await ev("A.time() === 0"), 'nothing left sounding')   # (Firefox without a sound card: its clock stands still)
            await pg.click('#skipIntro'); await until("g.screen === 'night'"); await new(); check(await ev("!P.on()"), 'a second New game: no intro (once a player)')
            check(not errs, 'no errors ' + str(errs[:2])); await cx.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED'); sys.exit(1 if fails else 0)
asyncio.run(main())
