# The status row (#430, docs/design/status-row.md) in Chrome at x2 (ZK=3 for x3), with the real mouse:
# - the layout: with a boss winding up and with a curio card up, 3, 7 and 16 states on: no icon touches what the row must never cover
#   (the corner overlay, the curio card and its close box, a bubble, an enemy's bar, tag or cast label: the renderer's own list), none
#   left of the curio card, every icon inside the battle area, and every state is either an icon or named in the "+N" (none dropped);
# - the hover: the pointer on each icon shows that icon's tooltip;
# - Excel in front: the row is not on screen;
# - the Pointer: the first real-life icon (the headset) brings "Right now" at the real-life icons, once, banked.
# Run after `npm run build`.
import asyncio, os, json, re
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
IDS = re.findall(r"^  (\w+): \{ form:", open('src/data/tutorial.ts').read(), re.M)
CLEAR = "n.boost=0;n.crash=0;n.lastStand=0;n.taunt=0;n.ward=0;n.smoke=0;n.heist=0;n.sanctuary=0;n.afterglow=null;n.frenzy=[];n.goodDog=0;n.guilt=0;n.sulk=0;n.headset=false;n.zone=0;n.tired=0;n.sharpEars=0;n.wired=false;n.partyBuffs=[];"
SETS = {
    3: ("n.taunt=3; n.ward=4; n.boost=40;", 3),
    7: ("n.taunt=3; n.ward=4; n.smoke=2; n.heist=6; n.boost=40; n.headset=true; n.zone=0.6; n.tired=72;", 7),
    16: ("n.lastStand=4; n.taunt=3; n.ward=4; n.smoke=2; n.heist=6; n.sanctuary=3; n.afterglow={t:3,dps:5}; n.frenzy=[1.2,2,2.8]; n.sulk=20;"
         "n.boost=40; n.goodDog=30; n.guilt=10; n.headset=true; n.zone=1; n.tired=92; n.sharpEars=120; n.wired=true;", 16),
}
BOSS = ("n.floor=5; n.phase='battle'; n.phaseT=0; n.reserve=[]; n.pack=null; n.floorLoot=[]; n.juice=[]; n.curio=null;"
        "n.enemies=[{uid:7, defId:'bailiff', name:'The Gaoler', hp:9000, maxHp:9000, atk:1, armor:5, speed:0, atb:-1e9, aliveSec:5, stunned:0, boss:true, flash:0, slot:5, acts:9, wind:1.6, windMax:3, smashN:4}];"
        "n.bossSay={x:250,text:'You will rot down here with the rest.',t:0.5}; g.timeScale=0;")
CURIO = "n.enemies=[]; n.bossSay=null; n.phase='curio'; n.curio={id:'shrine',stage:'ask',t:5,max:7}; n.curioAt={id:'shrine',x:210,passed:false}; g.timeScale=0;"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        K = int(os.environ.get('ZK', '2'))
        cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K})
        seen = {i: 9 for i in IDS if i != 'status'}
        await cx.add_init_script("window.__lnDay = 4; window.__lnTutorials = true; globalThis.__lnStatusDebug = 1; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {seen: %s, shows: {}, off: false}}))" % json.dumps(seen))
        pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await ev("Object.assign(L.tut.T, {TUT_SPACING_SEC: 1, TUT_POINTER_GAP_SEC: 1, TUT_AFTER_SCENE_SEC: 0.2, TUT_GAP_SEC: 0.2}); 0")
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'howtoClose')
        await ev("g.realLifeOff = true; g.heroes.forEach(h => h.level = 6); n.tired = 0; 0")
        await pg.evaluate(GO, 'portal')
        for _ in range(200):
            if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
            await pg.wait_for_timeout(100)
        await ev("n.enemies.forEach(e => { e.hp = e.maxHp = 99999; e.atk = 1 }); n.tired = 0; 0")
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
        at = lambda gx, gy: (r[0] + gx * r[2], r[1] + gy * r[2])

        # ---- the Pointer: the first real-life icon
        await pg.wait_for_timeout(1500)
        check(not await ev("(L.tut.cur() || {}).id === 'status'"), 'no Pointer while only AOJ states are on')
        await ev(f"(()=>{{ {CLEAR} n.tired = 0; n.headset = true; return 0 }})()")
        got = False
        for _ in range(60):
            if await ev("(L.tut.cur() || {}).id === 'status'"): got = True; break
            await pg.wait_for_timeout(100)
        check(got, 'the headset on: the status Pointer shows')
        words = await ev("JSON.stringify([(L.tut.cur() || {}).title, (L.tut.cur() || {}).body])")
        check(json.loads(words) == ['Right now', "What's changing your game shows up here. Hover one to see what it does."], f'its words: {words}')
        tr = json.loads(await ev("JSON.stringify(L.tut.rect ? L.tut.rect() : null)") or 'null')
        placed = await pg.evaluate("()=>globalThis.__lnStatusPlaced")
        rl = [q for q in placed if q['group'] == 'rl']
        check(bool(rl) and tr is not None, f'it points at the real-life icons ({len(rl)} on screen, rect {tr})')
        await pg.screenshot(path=f'test/shots/status/pointer_x{K}.png', clip={'x': r[0], 'y': r[1], 'width': 334 * r[2], 'height': 232 * r[2]})
        for _ in range(250):
            if not await ev("L.tut.cur()"): break
            await pg.wait_for_timeout(100)
        check(await ev("L.tut.banked('status')"), 'the Pointer is banked')
        await ev("n.headset = false; 0"); await pg.wait_for_timeout(300); await ev("n.headset = true; 0"); await pg.wait_for_timeout(2500)
        check(not await ev("(L.tut.cur() || {}).id === 'status'"), 'a second time: no Pointer')

        # ---- the layout, the hover
        for scene, js in (('boss', BOSS), ('curio', CURIO)):
            for count, (on, total) in SETS.items():
                await ev(f"(()=>{{ {js} {CLEAR} {on} return 0; }})()"); await pg.wait_for_timeout(250)
                placed = await pg.evaluate("()=>globalThis.__lnStatusPlaced")
                keep = await pg.evaluate("()=>globalThis.__lnStatusKeep")
                if scene == 'curio': keep = keep + [[82, 0, 200, 90]]
                bad = [(q['x'], q['y'], k) for q in placed for k in keep if q['x'] - 1 < k[0] + k[2] and q['x'] + 14 > k[0] and q['y'] - 1 < k[1] + k[3] and q['y'] + 21 > k[1]]
                check(not bad, f'{scene} {count}: no icon on what the row must not cover ({bad[:3]})')
                check(all(0 <= q['x'] and q['x'] + 13 <= 334 and 0 <= q['y'] and q['y'] + 21 <= 232 for q in placed), f'{scene} {count}: every icon inside the battle area')
                n_all = sum(q['more'] or 1 for q in placed)
                check(n_all == total, f'{scene} {count}: {total} states on, {len(placed)} icons, {n_all} counted with the "+N" (none dropped)')
                if scene == 'curio': check(all(q['x'] >= 284 for q in placed), f'curio {count}: every icon right of the card')
                # the hover: the real mouse on each icon shows its tooltip
                good = 0
                for q in placed:
                    await pg.mouse.move(*at(q['x'] + 6.5, q['y'] + 6.5)); await pg.wait_for_timeout(60)
                    t = await pg.evaluate("()=>{const t=window.__lnTips.now().rpg; return t ? t.lines.map(l => l[1]).join('\\n') : null}")
                    if t == q['tip']: good += 1
                    elif good == 0: print('     hover', repr(t)[:80], 'want', repr(q['tip'])[:80])
                check(good == len(placed), f'{scene} {count}: the hover on each icon shows its own tooltip ({good} of {len(placed)})')
                await pg.mouse.move(*at(160, 150))
        # ---- Excel in front: the row is not on screen
        await ev(f"(()=>{{ {BOSS} {CLEAR} {SETS[3][0]} return 0; }})()"); await pg.wait_for_timeout(250)
        q = (await pg.evaluate("()=>globalThis.__lnStatusPlaced"))[0]
        await ev("g.timeScale = 1; 0"); await pg.evaluate(GO, 'showExcel')
        for _ in range(50):
            if await ev("n.monitor === 'excel' && !n.switching"): break
            await pg.wait_for_timeout(100)
        x, y = at(q['x'] + 6, q['y'] + 6)
        shown = await pg.evaluate("""()=>{ for (let e = document.getElementById('rpgArea'); e; e = e.parentElement) { const s = getComputedStyle(e);
          if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false } return true }""")
        mon = await ev("n.monitor")
        check(mon == 'excel' and not shown, f'Excel in front: the row is not on screen (monitor {mon}, the battle area shown: {shown})')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print(f'{len(fails)} FAILED' if fails else 'all passed')
    raise SystemExit(1 if fails else 0)

asyncio.run(main())
