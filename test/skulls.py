# The first floor map's words (T5, #270; `claude/loot-night-tutorial-moment.md` 3.2), on seeded nights in the browser:
#   - a seed whose first map has no skulls: `path` shows its hover line (never "skulls"), and `skulls` comes on the
#     first later map that has them, naming that map's worst condition, its arrow on the skulls;
#   - a seed whose first map has skulls: `path` names them and `skulls` is banked with it, never shown.
# The map is never seeded for the tutorial: the seeds are found by looking, not made. Math.random is mulberry32 from the
# seed (as test/seed.mjs). Only path and skulls are left unbanked; the spacing is shortened so a map's Pointer isn't
# dropped by the quick floors (test/tutmonday.py checks the real spacing). Run after `npm run build`.
import asyncio, os, json, re
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
SEED = "(() => { let a = %d >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()"
IDS = re.findall(r"^  (\w+): \{ form:", open('src/data/tutorial.ts').read(), re.M)
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def night(b, seed, tut):
    cx = await b.new_context(viewport={'width': 1280, 'height': 720})
    seen = {i: 9 for i in IDS if i not in ('path', 'skulls')}
    await cx.add_init_script(SEED % seed + ("; window.__lnTutorials = true; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {seen: %s, shows: {}, off: false}}))" % json.dumps(seen) if tut else ''))
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    if tut: await ev("Object.assign(L.tut.T, {TUT_SPACING_SEC: 1, TUT_POINTER_GAP_SEC: 1}); 0")
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(600)
    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
    await ev("n.apt.lastVisitEnd = 1e9; n.visit.nextAt = 1e9; n.phoneScript = []; n.dog.next = 1e9; 0")
    await pg.evaluate(GO, 'portal')
    for _ in range(200):
        if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
        await pg.wait_for_timeout(100)
    return cx, pg, ev, errs

async def to_map(pg, ev):
    await pg.evaluate(GO, 'dbgFloor')
    for _ in range(300):
        if await ev("n.phase === 'mapChoice'"): return True
        await pg.wait_for_timeout(100)
    return False

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        # find the seeds: the first map's cards, with the tutorial off (the same draws: it never touches Math.random)
        plain = skull = None
        for seed in range(1, 40):
            cx, pg, ev, _ = await night(b, seed, False)
            ok = await to_map(pg, ev); conds = await ev("(n.paths || []).map(c => c.cond || '')") if ok else None
            await cx.close()
            if conds is None: continue
            if not any(conds) and plain is None: plain = seed
            if any(conds) and skull is None: skull = seed
            if plain and skull: break
        check(plain is not None and skull is not None, f'seeds found by looking: first map without skulls {plain}, with skulls {skull}')

        # a first map without skulls: path's hover line; skulls on the first map that has them
        cx, pg, ev, errs = await night(b, plain, True)
        await to_map(pg, ev)
        for _ in range(120):   # its hint first (HINT_SEC.path), after A1's clear window (0.247.0)
            if await ev("(L.tut.cur() || {}).id === 'path'"): break
            await pg.wait_for_timeout(100)
        c = await ev("L.tut.cur()")
        check(c and c['id'] == 'path' and c['variant'] == -1 and 'Hover a path' in c['body'] and 'Skull' not in c['body'], f'seed {plain}, no skulls on the first map: path says "{c and c["body"]}"')
        await pg.screenshot(path='test/shots/skulls_path_hover.png')
        got = None
        for floor in range(2, 12):
            await pg.evaluate(GO, 'path|0'); await pg.wait_for_timeout(400)
            for _ in range(200):
                if await ev("n.phase === 'battle' || n.phase === 'walk'"): break
                await pg.wait_for_timeout(100)
            if not await to_map(pg, ev): break
            conds = await ev("(n.paths || []).map(c => c.cond || '')")
            for _ in range(80):   # A1 (0.247.0): the map's clear window, then the gap
                if await ev("(L.tut.cur() || {}).id === 'skulls'"): break
                await pg.wait_for_timeout(100)
            c = await ev("L.tut.cur()")
            if any(conds):
                got = (floor, conds, c)
                break
            check(not (c and c['id'] == 'skulls'), f'map {floor} has no skulls: no skulls Pointer')
        check(got is not None, f'a later map with skulls came ({got and got[0]})')
        if got:
            floor, conds, c = got
            worst = await ev("(() => { const D = {silent: 1, haunted: 1, flooded: 2, dark: 2, swarm: 2, cursed: 3}; return n.paths.filter(c => c.cond).sort((a, b) => D[b.cond] - D[a.cond])[0].cond })()")
            check(c and c['id'] == 'skulls', f'skulls shows on that first map with skulls ({conds})')
            check(c and c['variant'] == 0 and c['body'].endswith('on this floor. More skulls, the harder it gets.'), f'...naming its worst condition ({worst}): "{c and c["body"]}"')
            r = await ev("L.tut.rect()"); a = await ev("L.tut.arrow()")
            check(r is not None and r[2] <= 17 and r[3] == 5, f'...its arrow on the skulls {r} (side {a and a["arrow"] and a["arrow"]["side"]})')
            await pg.wait_for_timeout(300); await pg.screenshot(path='test/shots/skulls_pointer.png')
        check(not errs, f'no page errors {errs[:2]}')
        await cx.close()

        # a first map with skulls: path names them, skulls banked silently with it
        cx, pg, ev, errs = await night(b, skull, True)
        await to_map(pg, ev)
        for _ in range(120):   # its hint first (HINT_SEC.path), after A1's clear window (0.247.0)
            if await ev("(L.tut.cur() || {}).id === 'path'"): break
            await pg.wait_for_timeout(100)
        c = await ev("L.tut.cur()")
        check(c and c['variant'] == 0 and 'Skulls mark a dangerous floor' in c['body'], f'seed {skull}, skulls on the first map: path says "{c and c["body"]}"')
        check(await ev("L.tut.banked('skulls')"), '...and skulls is banked with it, never shown')
        await cx.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')

asyncio.run(main())
