# The red bar fills only while he sees her, in Chrome with the real mouse. For yoga's six poses, the couch, the kitchen, the sheet mask, the
# mirror routine and the bath: the lean drifts to where she is in the slit, in her stage's picture, her tell and spotted; looking at her
# while she looks, the bar rises; looking elsewhere (the room's doorway too), it doesn't and her next glance waits. The hall mirror owned: she is in it, clear and
# fogged. Monday's first lean with its steps: looked away from, her tell waits; back on her, `lean3` comes with her in the slit.
# `python3 test/leansee.py <html>` checks another build (a release: the code-drawn stand-in). Run after `npm run build`.
import asyncio, sys
exec(open('test/leanctl.py').read().split('async def main')[0])
if len(sys.argv) > 1: URL = 'file://' + os.path.abspath(sys.argv[1])
CASES = [('yoga %d' % (i + 1), 'yoga', 'living', t, None) for i, t in enumerate((85, 70, 55, 40, 26, 10))] + [('couch %d' % (i + 1), 'tv', 'living', t, None) for i, t in enumerate((85, 50, 12))] + [('couch, the fakeout', 'tv', 'living', 50, None)] + \
        [('kitchen', 'tea', 'kitchen', 50, None), ('sheet mask', 'mask', 'bathroom', 50, 'mask'), ('mirror routine', 'mask', 'bathroom', 50, 'mirror'), ('bath', 'bath', 'bathroom', 50, None)]
async def firstlean(b):
    ctx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); cur = "(L.tut.cur() || {}).id || null"
    await pg.add_init_script("localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {seen: %s, shows: {}, off: false}})); window.__lnDay = 0; window.__lnTutorials = true" % json.dumps({i: 9 for i in IDS if i not in ('lean1', 'lean2', 'lean3')}))
    await pg.goto(URL); await pg.wait_for_timeout(500); await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300); await go('voiceOk'); await go('howtoClose'); await go('portal'); await pg.wait_for_timeout(2500)
    await ev("n.phoneScript=[]; n.friendsLeft=0; n.apt.activity='tv'; n.apt.room='living'; n.apt.moving=0; n.apt.t=80; n.apt.dur=90; n.apt.calm=99; n.apt.calmHard=true; 0")
    async def until(want, sec):
        for _ in range(int(sec * 10)):
            if await ev(cur) == want: return True
            await pg.wait_for_timeout(100)
        return False
    check(await until('lean1', 8), "Monday: lean1"); door = None
    for yy in range(120, 420, 20):
        for xx in range(60, 260, 20):
            await pg.mouse.move(xx, yy); await pg.wait_for_timeout(10)
            if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'grab' and (xx, yy) != (60, 120): door = (xx, yy); break
        if door: break
    await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(1800); await pg.mouse.move(door[0] + 300, door[1], steps=10)
    check(not await until('lean3', 15) and await ev("n.lean.look === 'busy' && n.lean.bar === 0"), 'Monday: 15 s looking away from her: no tell, no lean3')
    await pg.mouse.move(door[0], door[1], steps=10); got = await until('lean3', 14); await pg.wait_for_timeout(300); px = await ev("L.leanSeen()")
    check(got and px >= 40, f'Monday: back on her: lean3, with her in the slit ({px} px)'); await pg.wait_for_timeout(400); os.makedirs('test/shots/leansee', exist_ok=True); await pg.screenshot(path='test/shots/leansee/monday_lean3.png')
    await pg.mouse.up(); await pg.wait_for_timeout(600); check(await ev("!n.lean && !n.leanSpotted && L.tut.banked('lean3')") and not errs, f'Monday: let go: lean3 banked, not spotted {errs[:1]}'); await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg, ev, door, errs, ctx = await night(b, k)
            for name, act, room, t, bed in CASES:
                await ev((f"window.__lnBed='{bed}'; " if bed else '') + f"n.apt.activity='{act}'; n.apt.room='{room}'; n.apt.ajar=true; n.apt.moving=0; n.apt.asleep=false; n.apt.dur=90; n.apt.t={t}; n.apt.calm=99; n.apt.calmHard=true; n.fake='{'A' if 'fakeout' in name else 'B'}'; g.tipsSeen.push('lean:first'); 0")
                await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(1700)
                await ev(f"n.lean.lookT=99; g.timeScale=0.001; n.apt.t={t}; 0"); seen = []
                for look in ('busy', 'tell', 'sees'):
                    await ev(f"n.lean.look='{look}'; 0"); await pg.wait_for_timeout(120); seen.append(await ev("L.leanSeen()"))
                check(min(seen) >= 40, f'x{k} {name}: the drift ends on her ({await ev("n.lean.u"):.2f}; her pixels: busy, tell, sees {seen})')
                bar = "(()=>{n.lean.look='sees'; n.lean.lookT=9; n.lean.bar=0.3; g.timeScale=1; return 0})()"
                await ev(bar); await pg.wait_for_timeout(300); up = await ev("n.lean && n.lean.bar"); check(up and up > 0.35, f'x{k} {name}: looking at her while she looks, the bar rises (0.30 to {up:.2f})')
                await ev("n.lean.bar=0; n.lean.look='busy'; n.lean.lookT=99; 0")
                away = 300 if act in ('yoga', 'tv') else (-300 if act == 'tea' else 200)   # mouse right: toward the kitchen
                await pg.mouse.move(door[0] + away, door[1], steps=8); await pg.wait_for_timeout(120)
                check(await ev("L.leanSeen()") < 40, f'x{k} {name}: the mouse moved off her')
                await ev(bar); await pg.wait_for_timeout(300); dn = await ev("n.lean.bar"); check(dn < 0.3, f'x{k} {name}: off her, it drains (0.30 to {dn:.2f})')
                await ev("n.lean.look='busy'; n.lean.lookT=0.2; n.lean.bar=0; 0"); await pg.wait_for_timeout(700); check(await ev("n.lean.look === 'busy'"), f'x{k} {name}: off her, her next glance waits')
                await pg.mouse.up(); await pg.wait_for_timeout(350)
            # the report: the couch, pointing at the doorway (0.64, where the head used to drift)
            await ev("n.apt.activity='tv'; n.apt.room='living'; n.apt.t=50; 0"); await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(1700)
            await pg.mouse.move(door[0] + 10, door[1], steps=4); await pg.wait_for_timeout(120); await ev("n.lean.u=0.64; n.lean.look='sees'; n.lean.lookT=9; 0"); await pg.wait_for_timeout(500)   # the view widens again off her (#577)
            check(await ev("n.lean.close === 0"), f'x{k} the couch, the doorway: the view is wide again'); await ev("n.lean.bar=0.3; 0"); await pg.wait_for_timeout(300)
            check(await ev("n.lean.bar < 0.3 && Math.abs(n.lean.u - 0.64) < 0.01"), f'x{k} the couch, the doorway (0.64): the bar does not rise ({await ev("[n.lean.bar, n.lean.u, n.lean.close]")})'); await pg.mouse.up()
            await pg.wait_for_timeout(350); await ev("g.owned.includes('mirror') || g.owned.push('mirror'); 0")
            for bed in ('mask', 'mirror'):
                for fog in (0, 20):
                    await ev(f"window.__lnBed='{bed}'; n.apt.activity='mask'; n.apt.room='bathroom'; n.apt.t=50; n.leanFog={fog}; 0"); await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(1700); await ev("n.lean.lookT=99; g.timeScale=0.001; 0"); seen = []
                    for look in ('busy', 'tell', 'sees'): await ev(f"n.lean.look='{look}'; 0"); await pg.wait_for_timeout(120); seen.append(await ev("L.leanSeen()"))
                    check(min(seen) >= 40 and await ev("Math.abs(n.lean.u - 0.84) < 0.01"), f'x{k} {bed} in the hall mirror{", fogged" if fog else ""}: the drift ends on her ({seen})')
                    await ev("g.timeScale=1; n.lean.look='busy'; 0"); await pg.mouse.up(); await pg.wait_for_timeout(350)
            check(not errs, f'x{k}: no page errors {errs[:2]}'); await ctx.close()
        await firstlean(b)
        await b.close()
    print(f'\n{len(fails)} FAILED' if fails else '\nall lean sight checks passed'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
