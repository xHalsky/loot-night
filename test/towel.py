# The towel (claude/loot-night-towel.md, #629) in Chrome (and Firefox) at x2 and x3 with the real mouse: given at once, given after one tease, teased twice, Esc, left alone; every picture 1:1 in its own colours, every grid pixel one
# block, her old line never over a new face, the raid running on under it, the frame rate through the water, the dev panel's buttons. After `npm run build`. python3 test/towel.py [2 3] [release]; stills test/shots/towel/
import asyncio, base64, io, os, re, subprocess, sys, tempfile
from PIL import Image
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; REL = 'release' in sys.argv; OUT = 'test/shots/towel'; os.makedirs(OUT, exist_ok=True); fails = []
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, w=L.towel.now(); return eval(js)}"
GO = re.search(r'^GO = "(.*)"$', open('test/launch.py').read(), re.M).group(1); A = lambda k: Image.open(f'src/assets/scenes/placeholder/towel_{k}.png').convert('RGB')
cols = lambda *ks: {c for k in ks for _, c in A(k).getcolors(999)}
BATH, RIM = cols('ask', 'rise', 'catch', 'prop', 'wave'), cols('smile', 'laugh')
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
exec(re.search(r'^def release\(\):.*?(?=^async def)', open('test/bednight.py').read(), re.M | re.S).group(0).replace("('night_hair', 'night_chest')", "('towel_ask', 'towel_rise', 'towel_laugh')").replace('neither picture', 'none of three of its pictures'))   # bednight's own release build
async def main():
    url = 'file://' + os.path.abspath(release() if REL else 'dist/index.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); ev = lambda js: pg.evaluate(EV, js)
            async def until(js, s=8):
                for _ in range(int(s * 50)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(20)
                return False
            mv = lambda x, y, st=1: pg.mouse.move((17 + round(x)) * K, (15 + round(y)) * K, steps=st)
            async def shot(name):
                im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); im.save(f'{OUT}/{name}_x{K}.png'); q = im.crop((17 * K, 15 * K, 623 * K, 345 * K)); g = q.resize((606, 330), Image.NEAREST); check(g.resize(q.size, Image.NEAREST).tobytes() == q.tobytes(), f'x{K} {name}: every grid pixel is one block'); return g
            same = lambda g, k, box, at=(0, 0): g.crop(box).tobytes() == A(k).crop((box[0] + at[0], box[1] + at[1], box[2] + at[0], box[3] + at[1])).tobytes()
            async def dev(arg=''): await pg.evaluate("([a,arg])=>{const e=document.createElement('button');e.dataset.act=a;e.dataset.arg=arg;document.getElementById('stage').appendChild(e);e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));e.remove()}", ['dbgTowel', arg])
            await pg.goto(url); await until("L.pk.ready()"); await pg.wait_for_timeout(800); await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(400); await ev("L.launch.skip(); 1"); await pg.wait_for_timeout(300); await ev("g.howto = false; g.voice = null; 1")
            if REL: check(not await ev("L.towel.ready()"), 'a release has none of its pictures'); await dev(); await pg.wait_for_timeout(200); check(not await ev("!!w"), 'and no scene'); await cx.close(); continue
            check(await until("L.towel.ready()"), f'x{K}: its pictures are in')
            async def drag(dx, dy=0, wait=0):   # hold the towel and pull it by this much
                x, y = await ev("w.gx"), await ev("w.gy"); await mv(x - 15, y + 70); await pg.mouse.down(); await mv(x - 15 + dx * .5, y + 70 + dy * .5, 5)
                if wait: await pg.wait_for_timeout(wait)
                await mv(x - 15 + dx, y + 70 + dy, 5)
            # given at once
            clock = await ev("n.threat"); await dev(); check(await until("w?.mode === 'ask'", 2), 'the dev panel: from the start'); await mv(20, 20); await pg.wait_for_timeout(2000); g = await shot('ask'); check(same(g, 'ask', (180, 100, 380, 275)), 'her in the bath, 1:1'); check({c for _, c in g.crop((180, 120, 606, 275)).getcolors(9999)} <= BATH, "the towel in the picture's own colours")
            await drag(-60, 40, 60); await shot('swing'); check(await ev("w.mode === 'ask' && w.grab"), 'the real mouse holds it'); await mv(330, 170, 4); check(await until("w.mode === 'give'", 2), 'given'); await pg.wait_for_timeout(210); await shot('give'); await pg.mouse.up(); await mv(600, 325); check(await ev("w.lt <= 0"), 'her line is gone at the cut')
            await until("w.mode === 'tilt' && w.t > 0.6", 2); g = await shot('tilt_legs'); check(same(g, 'smile', (0, 0, 590, 315), (105, 321)) and True or {c for _, c in g.crop((0, 0, 590, 315)).getcolors(9999)} <= RIM, "her legs first, in the picture's colours"); await until("w.t > 1.9", 3); await shot('tilt_mid'); check(await until("w.said.a && w.ls > 0.7", 5), 'her face'); g = await shot('smile'); check(same(g, 'smile', (0, 120, 590, 315), (0, 9)), 'her on the rim, 1:1'); check(await ev("w.line") == 'Eyes up here.', '"Eyes up here."')
            check(await until("w.said.b && w.ls > 0.6", 4), 'her last word'); await shot('hero'); check(await ev("w.line") == 'My hero.', '"My hero."'); check(await until("!w", 6), 'back at the desk by itself'); check(await ev("n.threat") > clock, 'the night ran on')
            # teased once, then given
            await dev(); await until("w.t > 1", 3); await drag(100, 10); check(await until("w.mode === 'rise'", 2), 'pulled away: she comes up for it'); check(await ev("w.lt <= 0 || w.ls < .3"), 'her old line is gone'); await pg.mouse.up(); await mv(20, 20); await until("w.t > 1.5", 3); g = await shot('rise'); check(same(g, 'rise', (180, 100, 380, 275)), 'half out of the foam, 1:1'); check(await ev("['Seriously?', \"Oh, we're doing this?\"].includes(w.line)"), await ev("w.line"))
            await drag(-120, 60); check(await until("w.mode === 'give'", 2), 'given after one tease'); await pg.mouse.up(); await until("w.said?.b && w.ls > .6", 9); check(await ev("w.line") == "That's what I thought.", await ev("w.line")); await shot('teased'); await mv(500, 300); await pg.mouse.down(); await pg.mouse.up(); check(await until("!w", 1.5), 'a click there: back to the desk')
            # teased twice
            await dev(); await until("w.t > 1", 3); await drag(100); await until("w.mode === 'rise' && w.t > 1", 3); await pg.mouse.up(); await pg.wait_for_timeout(300); await drag(100); check(await until("w.mode === 'caught'", 2), 'again: she has it'); await pg.mouse.up(); await mv(430, 240); await pg.mouse.down(); await mv(480, 300, 5); await pg.wait_for_timeout(420); g = await shot('caught'); check(await ev("w.line") == 'Got you.', '"Got you."')
            check(await until("w.mode === 'yank' && w.t > .2", 3), 'she yanks'); await shot('yank_1'); await until("w.mode === 'yank' && w.t > .33 || w.mode === 'under'", 1); await shot('yank_2'); await pg.mouse.up(); await mv(600, 325); await until("w.mode === 'under' && w.t > .45", 2); await shot('under'); await until("w.mode === 'tilt' && w.t > .75", 3); await shot('water_1')
            fps = await pg.evaluate("async () => { let n = 0; const t = performance.now(); await new Promise(r => { const f = () => { n++; performance.now() - t > 900 ? r() : requestAnimationFrame(f); }; requestAnimationFrame(f); }); return n / (performance.now() - t) * 1000; }"); print(f'     x{K}: {fps:.0f} frames a second through the water (no graphics card here)')
            g = await shot('water_2'); check({c for _, c in g.crop((0, 90, 590, 315)).getcolors(9999)} <= RIM, "the water keeps the picture's own colours"); check(await until("w.said.a && w.ls > .7", 5), 'her face, laughing'); await shot('laugh'); check(await ev("w.line") == 'Nice try.', '"Nice try."'); await until("w.said.b && w.ls > .9", 4); await shot('both'); check(await ev("w.line") == 'Now we both need a towel.', '"Now we both need a towel."'); check(await until("!w", 5), 'back at the desk')
            # Esc, the panel's two endings
            await dev(); await until("w.t > 1", 3); await pg.keyboard.press('Escape'); check(await until("w.mode === 'give'", 1), 'Esc gives it to her'); await pg.wait_for_timeout(900); await pg.keyboard.press('Escape'); check(await until("!w", 1.5), '...and again: the desk'); check(not await ev("g.paused"), 'never the pause menu')
            await dev('give'); check(await ev("w.mode === 'give'"), 'the panel: she gets it'); await dev('caught'); check(await ev("w.mode === 'caught'"), 'the panel: she pulls you in'); await pg.keyboard.press('Escape'); await until("!w", 2)
            if K == KS[0]:
                import time; await dev(); await mv(20, 20); t0 = time.time(); await until("w.lk || w.line === \"Babe. My arm's getting tired.\"", 12); await pg.wait_for_timeout(1300); await shot('nag'); check(await until("w.mode === 'give'", 14), 'left alone: she has it herself'); check(await until("!w", 12), f'and he is out after {time.time() - t0:.0f} s')
            check(not errs, f'no errors {errs[:2]}'); await cx.close()
        await b.close()
asyncio.run(main()); print('FAILED: ' + '; '.join(fails) if fails else 'PASS'); sys.exit(bool(fails))
