# The misses as a mess (#401) in Chrome: a real miss in a night (the try-out's sandbox) lands, starts its 3D roll and joins the pile at
# its planned rest (#417: the card comes 0.5 s after the landing, so the rest of the roll goes unseen; test/pile.ts checks it whole); it
# is drawn where the game keeps it (the renderer's cans, not sprites); a save with a pile reloads to the same pile, byte for byte;
# an older save's floor (2D poses) loads laid out in the room; no page errors. After `npm run build`.
import asyncio, json, os, subprocess, sys
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    pile = json.loads(subprocess.run(['npx', 'tsx', 'test/scripts/pile_gen.ts', '12', '7'], capture_output=True, text=True).stdout)['pile']
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        # 1 a real miss among a pile, in the try-out (its own night): it rolls, rests, joins the pile
        await pg.goto(URL + '?fuel'); await pg.wait_for_timeout(1500)
        await pg.evaluate(EV, "g.floorCans=%s; n.game.stage='toss'; n.game.opened=true; 0" % json.dumps(pile)); await pg.wait_for_timeout(2000)
        await pg.mouse.click(10, 10)   # a gesture: the sound runs
        for vx, vy in ((900, -500), (950, -520), (860, -480), (1000, -560)):
            await pg.evaluate(EV, "L.audio.soundLog(true)")
            await pg.evaluate(f"()=>window.__lnThrow({vx}, {vy})")
            for _ in range(80):
                await pg.wait_for_timeout(50)
                if await pg.evaluate("()=>window.__lnFuel().phase") == 'end': break
            if await pg.evaluate("()=>window.__lnFuel().report.toss && !window.__lnFuel().report.toss.inBin"): break
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(400); await pg.evaluate(EV, "n.game.stage='toss'; n.game.opened=true; 0"); await pg.wait_for_timeout(1500)
        heard = await pg.evaluate(EV, "L.audio.soundLog()")
        r = await pg.evaluate("()=>window.__lnRoll()")
        floor = await pg.evaluate(EV, "g.floorCans")
        # #417: the try-out's card (a night's window) comes 0.5 s after the landing, so the roll may finish unseen (its rest is kept)
        check(r is not None and r['t'] > 0, f'a miss starts rolling where it lands ({r and round(min(r["t"], r["T"]), 2)} of its {r and round(r["T"], 2)} s seen, {r and r["rest"]["k"]})')
        check(len(floor) == len(pile) + 1 and json.dumps(floor[-1], sort_keys=True) == json.dumps(r['rest'], sort_keys=True), f'it joined the pile as it rests ({len(pile)} then {len(floor)})')
        tins = [h for h in heard if str(h).startswith('tin')]
        check(len(tins) >= 1, f'a clank as it lands (the rattle while it is seen): {len(tins)} tin sounds ({heard[-12:]})')
        check(T_0 <= r['T'] <= T_1 + 0.05 if r and r['T'] else False, f"landing to still in {T_0} to {T_1} s ({r and r['T']:.2f})")
        # 2 a save with a pile reloads to the same pile
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.evaluate(EV, "g.floorCans=%s; L.save(); 0" % json.dumps(floor))
        saved = await pg.evaluate("()=>JSON.parse(localStorage.getItem('lootnight.save.v3')).floorCans")
        await pg.reload(); await pg.wait_for_timeout(1500)
        back = await pg.evaluate("()=>{ const L=window.__lootnight; L.load(); return L.S.g.floorCans }")
        check(json.dumps(saved) == json.dumps(back) == json.dumps(floor), f'a save with a pile of {len(floor)} reloads to the same pile')
        # 3 an older save's floor (2D poses) loads laid out in the room
        raw = await pg.evaluate("()=>localStorage.getItem('lootnight.save.v3')")
        old = json.loads(raw); old['floorCans'] = [{'x': 567, 'y': 263.5, 'a': 0}, {'x': 576, 'y': 246, 'a': 0.1}, {'x': 450, 'y': 263.5, 'a': 3.14}, {'x': 318, 'y': 263.7, 'a': 0}]
        await pg.evaluate("s=>localStorage.setItem('lootnight.save.v3', s)", json.dumps(old)); await pg.reload(); await pg.wait_for_timeout(1500)
        mig = await pg.evaluate("()=>{ const L=window.__lootnight; L.load(); return L.S.g.floorCans }")
        check(len(mig) == 4 and all('k' in c and 'o' in c and c['k'] == 'side' for c in mig), f'an older save: its 4 misses laid on their sides in the room ({[c.get("k") for c in mig]})')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('\nFAILED %d' % len(fails) if fails else '\nall pile checks passed')
    sys.exit(1 if fails else 0)
T_0, T_1 = 0.5, 1.5
asyncio.run(main())
