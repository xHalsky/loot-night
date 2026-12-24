# Monday's zip and the tee before the couch (claude/loot-night-big-teases.md §4, #600) in Chrome at x2 and x3, the real mouse: the first scene after New game, the gold pull, the drag, the
# catch, the stop, the tee, the couch; every picture 1:1 in its own colours; the sound follows the hand; a click and Space move a notch; banked; Skip intro; the dev panel's button.
# After `npm run build`. python3 test/zip.py [2 3] [--firefox via tools/firefox/run.py]; stills test/shots/zip/
import asyncio, os, sys, io
from PIL import Image
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; OUT = 'test/shots/zip'; os.makedirs(OUT, exist_ok=True)
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, Z=L.prologue.zip; return eval(js)}"
A = lambda n: Image.open(f'src/assets/scenes/placeholder/{n}.png').convert('RGBA')
closed, waist, low, pull, tee = (A(f'tease_{n}') for n in ('zip_closed', 'zip_waist', 'zip_low', 'zip_pull', 'tee')); shut = closed.copy(); shut.paste(pull, (277, 107), pull)
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script("window.__lnTutorials = true")
            pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); ev = lambda js: pg.evaluate(EV, js)
            async def until(js, s=6):
                for _ in range(int(s * 40)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(25)
                return False
            async def new():
                await pg.goto('file://' + os.path.abspath('dist/index.html')); await until("L.title().introDone", 10)
                for _ in range(6):   # the title takes the press once its menu is up
                    await pg.wait_for_timeout(500); await pg.keyboard.press('Enter')
                    if await until("L.prologue.on() || g.screen === 'night'", 1.5): return
            async def grab(name=None):   # the screen's own pixels, back on the grid: every block of K x K is one colour
                im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); g = im.resize((640, 360), Image.NEAREST)
                if name: im.save(f'{OUT}/{name}_x{K}.png')
                for q in (im, g): q.paste((0, 0, 0), tuple(v * q.width // 640 for v in (276, 0, 364, 20)))   # the testers' Skip intro is browser text
                return g, im.tobytes() == g.resize(im.size, Image.NEAREST).tobytes()
            async def press(js):   # a press goes on 0.35 s of the game's own time after her line
                for _ in range(8):
                    await pg.wait_for_timeout(450); await pg.mouse.click(600 * K, 60 * K); await pg.wait_for_timeout(60)
                    if await ev(js): return
            def same(g, want, skip):   # the picture inside the frame, outside the windows on it
                w = want.convert('RGB').load(); q = g.load(); return sum(q[x + 17, y + 15] != w[x, y] for y in range(330) for x in range(606) if not any(a <= x + 17 < c and e <= y + 15 < f for a, e, c, f in skip))
            WIN = [(22, 20, 150, 39), (420, 20, 618, 110), (276, 0, 364, 20), (150, 350, 200, 360)]
            mv = lambda x, y, st=1: pg.mouse.move(x * K, y * K, steps=st)
            await new(); await mv(600, 60)
            check(await until("L.prologue.on() && L.prologue.intro.on()"), f'x{K}: after New game she comes home first (its own test is test/intro.py)'); await ev("L.prologue.openerNow()"); check(await until("Z.on()"), f'x{K}: the dev button: straight to the zip'); check(await ev("g.screen==='title' && !g.night"), 'before the night, before the launch')
            await until("Z.view().say.done"); check(await ev("Z.view().say.line") == "I've been in this thing since eight.", 'she asks')
            await until("Z.glow() === 0"); await until("Z.glow() === 1"); g, whole = await grab('1_asks'); check(whole, 'every grid pixel is one block on the screen'); d = same(g, shut, WIN + [(291, 119, 307, 143)]); check(d == 0, f'the closed picture 1:1 in its own colours ({d} off)')
            gold = Image.open(f'{OUT}/1_asks_x{K}.png').getpixel((293 * K, 135 * K)); await until("Z.glow() === 1"); await until("Z.glow() === 0"); g, _ = await grab(); check(same(g, shut, WIN) == 0, 'the blink off: the picture as Paweł sent it, pull and all'); check(gold == (241, 169, 52) != g.getpixel((293, 135)), f'the pull blinks gold {gold}')
            await mv(299, 131); await pg.wait_for_timeout(120); check(await pg.evaluate("document.getElementById('prologueArea').style.cursor") == 'grab', 'over the pull the pointer can grab')
            await pg.wait_for_timeout(5000); check(await ev("Z.y()") == 107, 'it waits for him')
            await ev("L.audio.soundLog(true)"); await pg.mouse.down(); await pg.wait_for_timeout(300)
            for y in range(132, 152): await mv(299, y); await pg.wait_for_timeout(45)
            await pg.wait_for_timeout(150); log = await ev("L.audio.soundLogT(true).filter(c => /^zip/.test(c[0]))"); y0 = await ev("Z.y()"); way = 155 / 32
            check(y0 == 127 and {c for c, _ in log} == {'zip_step'} and len(log) == int((y0 - 107) / way), f'a slow hand: the pull stays on it, the whole clack for every step ({len(log)})')
            await ev("L.audio.soundLog(true)"); await pg.wait_for_timeout(500); check(not await ev("L.audio.soundLog(true).some(c => /^zip/.test(c))"), 'the hand still: silent'); g, _ = await grab('2_going')
            pal = {c for im in (closed, waist, low) for _, c in im.convert('RGB').getcolors(999)}
            def her(g): return {g.getpixel((x, y)) for y in range(95, 345) for x in range(250, 380)} - pal - ptr(g)
            check(not her(g), 'mid-way every pixel of her is a colour of the three pictures ' + str(her(g) or ''))
            await mv(305, 260, 4); await until("Z.caught()"); await pg.wait_for_timeout(330); check(await ev("Z.y() === Z.catchY() && Z.y() === 196 && Z.view().say.line === 'Careful.'"), 'it catches at her waist: "Careful."'); g, _ = await grab('3_catches'); d = same(g, waist, WIN + [(290, 200, 330, 290)]); check(d == 0, f'the waist picture 1:1 ({d} off)'); check('zip_snag' in await ev("L.audio.soundLog(true)"), '...with its own sound')
            t = [q for c, q in await ev("L.audio.soundLogT(true)") if c == 'zip_hit']; d = [b2 - a2 for a2, b2 in zip(t, t[1:])]; dead = await ev('L.audio.time() === 0'); check(dead or len(d) > 5 and max(d) < 0.05 and max(d) - min(d) < 0.03, f'a quick hand: even clacks ({min(d) * 1000:.0f} to {max(d) * 1000:.0f} ms)' + (' SKIPPED: no audio clock here' if dead else ''))
            await until("!Z.caught()"); await pg.wait_for_timeout(250); check(await ev("Z.y() === 196 && Z.slip() === -1"), '...and it stays there till he pulls again'); await mv(305, 266, 2); check(await until("Z.slip() > 0", 1), 'the next pull: her strap slips'); await until("Z.slip() === 1 && Z.y() === 202", 2); await pg.wait_for_timeout(60); g, _ = await grab('4_slipped'); check(await ev("Z.y()") == 202 and not her(g), 'then the zip runs on under his hand, every pixel a colour of the pictures ' + str(her(g) or ''))
            await mv(600, 359, 6); await until("Z.stage() === 'far'"); await pg.wait_for_timeout(60); check(await ev("Z.view().say.line") == "That's far enough. The rest is after nine.", 'she stops it at the end, his hand off the picture and still down')
            check('zip_end' in await ev("L.audio.soundLog(true)"), '...the stop is heard'); await until("Z.view().say.done"); await pg.mouse.up(); await mv(600, 60); await pg.wait_for_timeout(100); g, _ = await grab('5_far_enough'); d = same(g, low, WIN); check(d == 0, f"the open picture 1:1, whole ({d} off)")
            await press("Z.stage() === 'tee'"); await until("Z.stage() === 'tee' && Z.view().fade === 0 && Z.view().say.done"); await pg.wait_for_timeout(80); g, _ = await grab('6_tee'); d = same(g, tee, WIN); check(d == 0 and await ev("Z.view().say.line") == 'Stop staring. Couch.', f'the tee 1:1 ({d} off): "Stop staring. Couch."')
            check(await ev("(L.audio.ambienceNow() || {}).cue") is None, 'no TV in the bedroom'); await press("Z.view()?.fade > 0 || !Z.on()"); check(await until("!Z.on() && L.prologue.on() && L.prologue.view().fade === 0"), 'one click: the couch'); await until("L.prologue.done()"); g, _ = await grab('7_couch')
            check(await ev("L.prologue.step() === 0 && L.prologue.view().say.line === 'Hey, you. Long day?' && L.audio.ambienceNow().cue === 'tv'"), 'the opener as built, her TV on')
            check(await ev("!(JSON.parse(localStorage.getItem('lootnight.prefs')||'{}').tutorial?.seen?.prologue)"), 'not banked yet'); await pg.click('#skipIntro'); check(await until("g.screen === 'night'"), 'Skip intro still ends it')
            await new(); check(await until("g.screen === 'night'") and not await ev("Z.on() || L.prologue.on()"), 'a second New game skips the whole opener')
            await pg.evaluate("()=>localStorage.clear()"); await new(); await ev("L.prologue.openerNow()"); await until("Z.on()"); await until("Z.view().say.done")
            for i in range(5): await pg.mouse.click(303 * K, (131 + i * 19) * K); await pg.wait_for_timeout(250)
            check(await ev("Z.caught()"), 'five clicks on the pull: the catch'); await pg.wait_for_timeout(800)
            for i in range(4): await pg.keyboard.press('Space'); await pg.wait_for_timeout(700)
            check(await ev("Z.stage()") == 'far', 'four presses of Space: the strap, the stop')
            await pg.evaluate("()=>localStorage.clear()"); await new(); await ev("L.prologue.openerNow()"); await until("Z.on()"); await pg.click('#skipIntro'); check(await until("g.screen === 'night' && !Z.on()"), 'Skip intro from the zip: the night')
            await pg.wait_for_timeout(600); await pg.keyboard.press('Backquote'); await pg.wait_for_timeout(200); await pg.click('#debug [data-act=dbgTab][data-arg=life]'); await pg.wait_for_timeout(300)
            await pg.click('#debug [data-act=dbgOpener][data-arg=""]'); check(await until("Z.on() && g.screen === 'title'"), "the dev panel's Real life tab plays it again")
            check(not errs, f'no page errors {errs[:2]}'); await cx.close()
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await cx.new_page(); await pg.goto('file://' + os.path.abspath('dist/index.html')); 
        for _ in range(12):
            await pg.wait_for_timeout(700); await pg.keyboard.press('Enter')
            if await pg.evaluate(EV, "g.screen === 'night' || L.prologue.on()"): break
        check(await pg.evaluate(EV, "g.screen === 'night' && !Z.on()"), 'the bots skip it'); await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED'); raise SystemExit(1 if fails else 0)
def ptr(g):   # the pointer's own colours, where it is on the pull
    return {(142, 133, 141), (242, 239, 220), (10, 8, 20)}
asyncio.run(main())
