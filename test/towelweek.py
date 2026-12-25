# The towel in the weekend (#630), in Chrome at x2 and x3 with the real mouse: Sunday 20:35, the massage done on Saturday: "Babe, towel!" at the end of her bath, one answer (its step: test/tutweek.py sat), a real click, the scene at once; pulled in by
# the real mouse, the Goodwill, him dripping in the webcam; a reload and the night again: the scene doesn't come back. After `npm run build`. python3 test/towelweek.py [2 3]; stills test/shots/towel/week_*
import asyncio, os, sys
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; OUT = 'test/shots/towel'; os.makedirs(OUT, exist_ok=True); fails = []
src = open('test/desktease.py').read(); GO, EV0, QUIET, KEEP = [eval([l for l in src.split('\n') if l.startswith(k + ' = ')][0].split(' = ', 1)[1]) for k in ('GO', 'EV', 'QUIET', 'KEEP')]; EV = EV0.replace('Z=L.tease, t=Z.now()', 'w=L.towel.now()')
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
BATH = "g.teased = ['mouse','kiss','legs']; g.rubs = {bed: {done: true, day: 1}, bath: {done: true, day: 5}}; n.deskTease = null; n.herAsk = null; n.visit.stage = 'idle'; n.lastDemand = -99; n.floorLoot = []; n.clock = 1235; Object.assign(n.apt, {activity: 'bath', room: 'bathroom', moving: 0, asleep: false, t: 6, dur: 30, cued: false, ajar: false, showerUsed: true, rubWine: false, wineAt: -1, towelAsk: true, towelScene: true}); 0"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script("window.__lnDay = 6; window.__lnTeases = true"); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); ev = lambda js: pg.evaluate(EV, js); go = lambda a: pg.evaluate(GO, [a, None])
            shot = lambda n: pg.screenshot(path=f'{OUT}/week_{n}_x{K}.png')
            async def until(js, s=8):
                for _ in range(int(s * 40)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(25)
                return False
            async def fight():
                await pg.wait_for_timeout(300); await go('howtoClose'); await pg.wait_for_timeout(300); await ev("g.tipsSeen.length; 0"); await pg.evaluate(KEEP); await go('portal'); await until("n.location === 'dungeon'", 20); await until("n.phase === 'battle'", 40)
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(1500); await go('newGame')
            await fight(); await ev(QUIET + BATH); clock = await ev("n.clock"); check(await until("n.herAsk?.scene", 12), f'x{K}: her bath ends: "Babe, towel!"'); await pg.wait_for_timeout(3300); await shot('ask')
            hit = await ev("(L.askHits || []).filter(h => h.act === 'herAsk').map(h => [h.x, h.y, h.w, h.h])"); check(len(hit) == 1, f'one answer on screen: {hit}'); h = hit[0]; gw = await ev("g.goodwill")
            await pg.mouse.click((h[0] + h[2] / 2) * K, (h[1] + h[3] / 2) * K); check(await until("w?.mode === 'ask' && !n.pre", 2), 'a real click: she is there, no away card'); await until("w.t > 1.2", 3)
            for m in ('rise', 'caught'):
                x, y = await ev("w.gx"), await ev("w.gy"); await pg.mouse.move((17 + round(x) - 15) * K, (15 + round(y) + 70) * K); await pg.mouse.down(); await pg.mouse.move((17 + round(x) + 85) * K, (15 + round(y) + 80) * K, steps=8); check(await until(f"w.mode === '{m}'", 2), f'pulled away: {m}'); await pg.mouse.up(); await until("w.t > 1.2", 1.4)
            check(await until("!w", 16), 'the whole of it, back at the desk'); check(await ev("g.goodwill") > gw, f"her Goodwill: {gw:.0f} to {await ev('g.goodwill'):.0f}"); check(await ev("n.clock") > clock + 5, 'the raid and the night ran on'); await pg.wait_for_timeout(2600); await shot('drips'); check(await ev("n.wetTo > n.threat"), 'he drips in the webcam')
            check(await ev("JSON.parse(localStorage.getItem('lootnight.save.v3') || '{}').towelDone === true"), 'in the save at once'); await pg.reload(); await pg.wait_for_timeout(1500); await go('continue'); await pg.wait_for_timeout(600)
            for _ in range(12):
                if await ev("g.screen === 'night'"): break
                await go('skipIntro'); await pg.wait_for_timeout(250)
            await ev("L.launch.skip(); 1"); check(await ev("g.towelDone === true && !w"), 'a reload: it is done, it never comes back'); check(not errs, f'no errors {errs[:2]}'); await cx.close()
        await b.close()
asyncio.run(main()); print('FAILED: ' + '; '.join(fails) if fails else 'PASS'); sys.exit(bool(fails))
