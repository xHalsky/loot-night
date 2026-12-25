# When she asks for his hands (#623), in Chrome at x2 and x3 with the real mouse: Tuesday 21:45 in a fight, "Babe? My feet are dying." in her window with one answer, a real click, the bedroom, Esc back to the raid;
# Saturday, near the start of her bath, "Babe, bring my wine?", a real click, her open hand. After `npm run build`. python3 test/massageweek.py [2 3]; stills test/shots/massage/week_* `again`: she asks again (#624), every reason's lines.
import asyncio, os, sys
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; OUT = 'test/shots/massage'; os.makedirs(OUT, exist_ok=True); fails = []
src = open('test/desktease.py').read(); GO, EV0, QUIET, KEEP = [eval([l for l in src.split('\n') if l.startswith(k + ' = ')][0].split(' = ', 1)[1]) for k in ('GO', 'EV', 'QUIET', 'KEEP')]; EV = EV0.replace('Z=L.tease, t=Z.now()', 'r=L.rub.now()')
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            for day, s in ((1, 'bed'), (5, 'bath')):
                cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script(f"window.__lnDay = {day}; window.__lnTeases = true"); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); say = f'x{K} {s}: '
                ev = lambda js: pg.evaluate(EV, js); go = lambda a: pg.evaluate(GO, [a, None]); shot = lambda n: pg.screenshot(path=f'{OUT}/week_{s}_{n}_x{K}.png')
                async def until(js, s=8):
                    for _ in range(int(s * 40)):
                        if await ev(js): return True
                        await pg.wait_for_timeout(25)
                    return False
                await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(1200); await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await pg.wait_for_timeout(300)
                await pg.evaluate(KEEP); await go('portal'); await until("n.location === 'dungeon'", 20); await until("n.phase === 'battle'", 40)
                await ev(QUIET + "g.teased = ['mouse']; n.deskTease = null; n.herAsk = null; n.visit.stage = 'idle'; n.lastDemand = -99; n.floorLoot = []; " + ("n.clock = 1304; Object.assign(n.apt, {activity: 'phone', room: 'bedroom', moving: 0, asleep: false, t: 60, dur: 60, cued: false}); 0" if s == 'bed' else "n.clock = 1330; Object.assign(n.apt, {activity: 'bath', room: 'bathroom', moving: 0, asleep: false, t: 66, dur: 70, cued: false, ajar: false, towelAsk: true, rubWine: true, wineAt: 62}); 0"))
                if s == 'bed': await pg.wait_for_timeout(600); check(await ev("!n.herAsk"), say + 'not at 21:44')
                check(await until(f"n.herAsk?.kind === '{'feet' if s == 'bed' else 'wine'}'", 12), say + 'she asks'); await pg.wait_for_timeout(2600); await shot('ask')
                hit = await ev("(h => h && [h.x, h.y, h.w, h.h])((L.askHits || []).find(h => h.act === 'herAsk'))"); one = await ev("(L.askHits || []).filter(h => h.act === 'herAsk').length")
                check(bool(hit) and one == 1, say + f'one answer on screen: {hit}')
                if hit: await pg.mouse.click((hit[0] + hit[2] / 2) * K, (hit[1] + hit[3] / 2) * K)
                check(await until(f"r?.scene === '{s}' && r.mode === '{'ask' if s == 'bed' else 'wine'}'", 3), say + 'a real click and he is with her'); await pg.wait_for_timeout(1800); await shot('there')
                if s == 'bed': await pg.keyboard.press('Escape'); check(await until("!r", 3), say + 'Esc: back at the desk'); await pg.wait_for_timeout(500); await shot('back'); check(await ev("n.visit.stage === 'idle' && n.mood <= 45 && n.location === 'dungeon'"), say + 'nothing lost')
                else: await pg.keyboard.press('Escape'); check(await until("r?.mode === 'given'", 2), say + 'Esc gives her the glass')
                for why in (('ignored', 'left', 'fell', 'missed') if 'again' in sys.argv else ()):   # she asks again (#624): each reason's two lines, on her window and in her room
                    await ev("n.rub = null; n.herAsk = null; n.visit.stage = 'idle'; n.pre = null; 0"); await pg.wait_for_timeout(1500)
                    await ev(QUIET + f"g.rubs = {{ {s}: {{ day: -5, why: '{why}' }} }}; n.rubAsked = undefined; n.lastDemand = -99; n.floorLoot = []; n.visit.stage = 'idle'; n.apt.quietTo = null; " + ("n.clock = 1310; Object.assign(n.apt, {activity: 'phone', room: 'bedroom', moving: 0, asleep: false, t: 60, dur: 60, cued: false}); 0" if s == 'bed' else "n.clock = 1330; Object.assign(n.apt, {activity: 'bath', room: 'bathroom', moving: 0, asleep: false, t: 62, dur: 70, cued: false, ajar: false, towelAsk: false, rubWine: true, wineAt: 62}); 0"))
                    check(await until("!!n.herAsk?.line", 15), say + f"{why}: {await ev('n.herAsk?.line')}"); await pg.wait_for_timeout(2800); await shot('again_' + why)
                    h = await ev("(h => h && [h.x + h.w / 2, h.y + h.h / 2])((L.askHits || []).find(h => h.act === 'herAsk'))"); await pg.mouse.click(h[0] * K, h[1] * K); check(await until("!!r", 3), say + f"{why}, there: {await ev('r?.line')}"); await pg.wait_for_timeout(1900); await shot(f'again_{why}_there')
                check(not errs, say + f'no errors {errs[:2]}'); await cx.close()
        await b.close()
asyncio.run(main()); print('FAILED: ' + '; '.join(fails) if fails else 'PASS'); sys.exit(bool(fails))
