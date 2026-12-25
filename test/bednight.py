# Coming to bed for real (claude/loot-night-bed-ladder.md §2 to §4, #626) in Chrome at x2 and x3: Sleep at 00:10 (Tuesday), at 02:00 and at 04:00, her Mood red; the scene, then the night's results, then the morning's picture alone with her two
# lines, then the summary clear of her face and hand; Esc, a reload in the morning, Space all the way; the next evening's text and its icon with the tooltip. After `npm run build`. python3 test/bednight.py [2 3]; stills test/shots/bed/night_*
import asyncio, os, re, sys
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; OUT = 'test/shots/bed'; os.makedirs(OUT, exist_ok=True); fails = []
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, b=L.bed.now(); return eval(js)}"; GO = re.search(r'^GO = "(.*)"$', open('test/launch.py').read(), re.M).group(1)
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script("window.__lnBed = true; window.__lnDay = 1"); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); ev = lambda js: pg.evaluate(EV, js); go = lambda a: pg.evaluate(GO, a); shot = lambda k: pg.screenshot(path=f'{OUT}/night_{k}_x{K}.png')
            async def until(js, s=8):
                for _ in range(int(s * 50)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(20)
                return False
            async def bed(clock, mood=10): await ev(f"g.howto = false; g.voice = null; n.clock = {clock}; n.mood = {mood}; n.enemies = []; n.run = null; n.location = 'town'; n.phase = 'walk'; 0"); await go('sleep')
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await until("L.pk.ready() && L.bed.ready()"); await pg.wait_for_timeout(700); await go('newGame'); await pg.wait_for_timeout(500); await ev("L.launch.skip(); 1"); await pg.wait_for_timeout(300)
            # with her
            await bed(24 * 60 + 10); check(await until("g.screen === 'results' && b?.mode === 'hair'", 2), f'x{K}: Sleep at 00:10: she is awake'); await pg.wait_for_timeout(2500); await shot('hair'); check(await ev("g.results.bed === 1 && g.bedEvening === true && !n.fallen"), 'settled and paid before the scene'); await pg.keyboard.press('Escape'); check(await until("!b", 2), 'Esc: over'); await pg.wait_for_timeout(1500); await shot('results'); check(await ev("g.screen === 'results'"), "then the night's results")
            await go('morning'); check(await until("b?.mode === 'morning' && b.said.b && b.ls > .8", 7), 'the morning: the picture alone, two lines'); await shot('chest'); check(await until("!b", 5), 'then by itself'); await pg.wait_for_timeout(400); await shot('summary'); check(await ev("g.morning.talk[1] === \"Who's Arkbishop?\" && g.screen === 'morning'"), 'the summary over it')
            async def nextnight():   # the morning's button, or Continue: her evening and the launch skipped
                for _ in range(12):
                    if await ev("g.screen === 'night'"): break
                    await go('skipIntro'); await pg.wait_for_timeout(250)
                await ev("L.launch.skip(); 1"); await pg.wait_for_timeout(300); return await ev("g.screen === 'night'")
            await pg.reload(); await until("L.pk.ready() && L.bed.ready()"); await pg.wait_for_timeout(900); await go('continue'); await pg.wait_for_timeout(500); check(await nextnight(), 'a reload in the morning, then Continue: the next night')
            check(await ev("g.screen === 'night' && !!n.bedQuiet"), 'the next evening starts quiet'); await go('skipIntro'); await ev("g.howto = false; g.voice = null; 0"); await go('portal'); await until("n.location === 'dungeon' && n.phase === 'battle'", 40)
            check(await until("(g.herThread || []).some(l => l.text.startsWith('Slept so well'))", 25), 'her text'); await pg.wait_for_timeout(500); await shot('text'); check(await ev("n.clock < 1260"), 'before 21:00')
            hit = await pg.evaluate("() => { const L = window.__lootnight; const h = (L.statusHits || L.liveHits?.() || []).find(h => (h.tip || '').startsWith('Quiet evening')); return h ? [h.x, h.y, h.w, h.h] : null; }"); print('     status hit', hit)
            # late, very late, red
            await bed(26 * 60); check(await until("b?.mode === 'duvet'", 2), 'Sleep at 02:00: the duvet'); await pg.wait_for_timeout(1500); await shot('late')
            for _ in range(20):
                if not await ev("!!b"): break
                await pg.keyboard.press('Space'); await pg.wait_for_timeout(400)
            check(await ev("!b && g.results.bed === 2 && !g.bedEvening && g.results.debtAfter <= g.results.debtBefore"), 'only Space: through; no sleep debt'); await go('morning'); await until("b?.mode === 'morning'", 2); await pg.keyboard.press('Space'); await pg.wait_for_timeout(150); await pg.keyboard.press('Space'); await pg.wait_for_timeout(150); await pg.keyboard.press('Space'); check(await until("!b", 2), 'Space hurries the morning'); check(await ev("g.screen === 'morning'"), '...and does not press its button'); await pg.wait_for_timeout(300); await go('startNight'); await pg.wait_for_timeout(400); await nextnight()
            if await ev("g.screen === 'night'"):
                await bed(28 * 60); check(await until("b?.mode === 'sleepIn'", 2), 'Sleep at 04:00: she mumbles'); await pg.keyboard.press('Escape'); await until("!b", 2); await go('morning'); await pg.wait_for_timeout(900); check(await ev("!b && !g.morning.talk"), 'its morning as built'); await shot('very_late_morning'); await go('startNight'); await pg.wait_for_timeout(400); await nextnight()
                if await ev("g.screen === 'night'"): await bed(24 * 60, 80); await pg.wait_for_timeout(700); check(await ev("g.screen === 'results' && !b && !g.results.bed"), 'her Mood red: no scene')
            else: check(False, 'the next night did not start')
            check(not errs, f'no errors {errs[:2]}'); await cx.close()
        await b.close()
asyncio.run(main()); print('FAILED: ' + '; '.join(fails) if fails else 'PASS'); sys.exit(bool(fails))
