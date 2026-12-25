# The caught visits (#592 on) in Chrome: every case of the dev panel's "Caught, each picture" row, held, with its line checked against its pool;
# the eye after it (caught, let off, safe); the 3rd catch's dark; the plug. Sheets in test/shots/caughtvisits/. python3 test/scripts/caught_stills.py [2 3]
import asyncio, os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ecl_common import *
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
OUT = 'test/shots/caughtvisits'; fails = []
WANT = {'own': 'caught_letdown', 'chat': 'caught_letdown', 'spotted': 'caught_smirk', 'lag': 'caught_smirk', 'noise': 'caught_worried', 'yoga': 'caught_tank', 'mask': 'caught_tank', 'woke': 'caught_tank',
        'wet': 'caught_towel', 'asked': 'caught_towel', 'second': 'caught_glare', 'back': 'caught_glare', 'click': 'caught_click'}
CA = "()=>window.__lnCaught()"
LOG = "clear=>window.__lootnight.audio.soundLogT(clear)"
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def sheet(tiles, path, cols):
    w, h = tiles[0][1].size; rows = -(-len(tiles) // cols); S = Image.new('RGB', (cols * (w + 8), rows * (h + 22)), (12, 12, 18)); d = ImageDraw.Draw(S)
    for i, (n, im) in enumerate(tiles): x, y = i % cols * (w + 8), i // cols * (h + 22); d.text((x + 4, y + 5), n, fill=(230, 225, 210)); S.paste(im, (x, y + 20))
    S.save(path)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for k in [int(a) for a in sys.argv[1:] if a.isdigit()] or [2, 3]:
            P = await boot(b, k, day=4); ev, pg = P.ev, P.pg; tiles = []; await pg.evaluate("()=>window.__lootnight.audio.init()"); await P.wait(1500)
            keep = "g.heroes.forEach(h=>{h.hp=L.maxHp(h); h.downed=false}); n.mood=20; n.tired=0; n.clock=Math.min(n.clock, 21*60); g.goodwill=50; g.realLifeOff=false; n.dog.next=1e9; n.phoneScript=[]; n.interrupts=[]; 0"
            async def up(ms=6000):
                for _ in range(ms // 40):
                    c = await pg.evaluate(CA)
                    if c['t'] >= 0: return c
                    await P.wait(40)
                return await pg.evaluate(CA)
            async def grab(name): im = await P.shot(); tiles.append((f'{name}', im.resize((640, 360), 0)))
            pools = {}
            for case, pic in WANT.items():
                await ev(keep); await pg.evaluate(LOG, True); await P.go('dbgHerVisit', f'shot:{case}'); c = await up(); cues = [q for q, _ in await pg.evaluate(LOG, False) if q in ('cg_burst', 'cg_turn')]; want = 'cg_turn' if case == 'back' else 'cg_burst'
                check(cues == [want], f'x{k} {case}: {cues} (the door, or no door for back; #596)')
                check(c['t'] >= 0 and c['pic'] == pic, f"x{k} {case}: {c['pic']} \"{c['line']}\" [{c['cost']}]")
                if case != 'second': check('gain' not in c['line'], f'x{k} {case}: no "again"')
                await P.wait(1100); await grab(f"{case}: {c['line']}")
                n = await ev("L.eyes()"); real = await ev("n.catches"); check(n == real - 1, f'x{k} {case}: her panel waits ({n} of {real})')
                await pg.mouse.click(320 * k, 180 * k)
                if case == 'own':
                    for ms, nm in ((420, 'the eye'), (900, 'it flies'), (330, 'it lands')): await P.wait(ms); await grab('CAUGHT, ' + nm)
                await P.wait(3100 if case == 'click' else 2300); check(await ev("L.eyes()") == real, f'x{k} {case}: counted once it landed')
            sheet(tiles, f'{OUT}/pictures_x{k}.png', 4); tiles.clear()
            # let off, three ways, and safe
            for name, js in (('forgiven', "n.visit.safe=true; 0"),):
                await ev(keep); await P.go('dbgHerVisit', name)
                for _ in range(200):
                    if await ev("n.visit.result==='forgiven'"): break
                    await P.wait(30)
                await P.wait(850); await grab('LET OFF, the first chance'); check((await pg.evaluate(CA))['t'] < 0, f'x{k} let off: no picture')
            await P.wait(3500); await ev(keep); await P.go('dbgHerVisit', 'pass')
            for _ in range(900):
                if await ev("n.visit.stage==='idle'"): break
                await pg.keyboard.press('5'); await P.wait(30)   # he works: she watches until he does
            check(await ev("n.visit.stage==='idle'"), f'x{k} safe: she believed him and left')
            await P.wait(250); await grab('SAFE, opening'); await P.wait(350); await grab('SAFE'); await P.wait(1500)
            # the 3rd catch's dark, in real time
            await ev(keep); await P.go('dbgHerVisit', 'shot:click'); await up(); await P.wait(1000); left = await ev("n.monitorOff"); await pg.mouse.click(320 * k, 180 * k)
            check(left > 7.9, f'x{k} the monitor waits for the click ({left:.2f} s left)')
            t = 0
            for ms, nm in ((300, 'the button'), (700, 'his eyes'), (900, 'CAUGHT in the dark'), (1500, 'the box'), (2600, 'still dark')): await P.wait(ms - (60 if t else 0)); t += ms; await grab(f'3rd: {nm} ({t / 1000:.1f} s)')
            for _ in range(200):
                if await ev("n.monitorOff<=0"): break
                await P.wait(40)
            await P.wait(300); await grab('3rd: back on')
            # the plug
            await ev(keep); await P.go('dbgHerMorning', 'unplugged'); c = await up(); check(c['pic'] == 'unplugged_cord' and c['line'] == 'Oops.', f"x{k} the plug: {c['pic']} \"{c['line']}\" [{c['cost']}]"); await P.wait(1100); await grab('The plug: ' + c['line'])
            await pg.mouse.click(320 * k, 180 * k); t = 0
            for ms, nm in ((60, 'the tear'), (500, 'black'), (900, 'his face'), (900, 'his soul'), (800, 'gone')): await P.wait(ms); t += ms; await grab(f'plug: {nm} ({t / 1000:.1f} s)')
            for _ in range(100):
                if await ev("g.screen") != 'night': break
                await P.wait(40)
            check(await ev("g.screen") == 'morning', f'x{k} then the morning ({await ev("g.screen")})'); await P.wait(900); await grab('the morning')
            sheet(tiles, f'{OUT}/after_x{k}.png', 4); check(not P.errs, f'x{k} no page errors {P.errs[:2]}'); await pg.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED'); sys.exit(1 if fails else 0)
asyncio.run(main())
