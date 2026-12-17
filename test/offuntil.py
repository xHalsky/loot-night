# Off until its night (O3, #459; claude/loot-night-onboarding-route.md section 4) in Chrome. The skill bar, the town and the corner by night:
# Monday only Dutch's three slots are drawn (the others' slot art is not there); Tuesday every hero has his slots, the Forge and the Appraiser
# light and the Skill Tree tab comes; the Auction House stays dark until Wednesday, when front and back marks and the Goodwill row come; Flow's
# readout in the corner is Thursday's. A dark building opens nothing. Stills test/shots/offuntil_*.png. Run after `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
# distinct colours in a grid rectangle of the RPG canvas (1 grid px = 1 canvas px)
COLORS = """([x, y, w, h])=>{const c=document.getElementById('rpgArea'), g=c.getContext('2d'), d=g.getImageData(x, y, w, h).data, s=new Set(); for (let i=0;i<d.length;i+=4) s.add(d[i]+','+d[i+1]+','+d[i+2]); return s.size}"""
YELLOW = """([x, y, w, h])=>{const c=document.getElementById('rpgArea'), g=c.getContext('2d'), d=g.getImageData(x, y, w, h).data; let k=0; for (let i=0;i<d.length;i+=4) { const r=d[i], gg=d[i+1], b=d[i+2]; if (r>170 && gg>140 && b<110 && r>=gg) k++; } return k}"""
async def day(b, d, K=2):
    cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K})
    await cx.add_init_script("window.__lnDay = %d; window.__lnTutorials = true; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {off: true, seen: {}, shows: {}}}))" % d)
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300)
    if await ev("!g.night"):   # a first Monday opens with the launch and the boys' chat (lean.py's way in)
        await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'voiceOk'); await pg.wait_for_timeout(300)
    await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(300)
    await ev("g.realLifeOff = true; g.heroes.forEach(h => h.level = 6); if (n.turn) n.turn.ran = true; 0")
    r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
    clip = {'x': r[0], 'y': r[1], 'width': 334 * r[2], 'height': 232 * r[2]}
    return pg, ev, clip, errs
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        names = ['Mon', 'Tue', 'Wed', 'Thu']
        for d in range(4):
            pg, ev, clip, errs = await day(b, d)
            await pg.wait_for_timeout(400)
            # the town first
            await pg.screenshot(path=f'test/shots/offuntil_{names[d]}_1_town.png', clip=clip)
            for svc, first in (('forge', 1), ('appraiser', 1), ('auction', 2)):
                await pg.evaluate(GO, f'townSpot|{svc}'); await pg.wait_for_timeout(100)
                opened = await ev("n.svc") == svc
                check(opened == (d >= first), f'{names[d]}: the {svc} {"opens" if opened else "is dark and opens nothing"}')
                await pg.evaluate(GO, 'svcClose')
            await pg.evaluate(GO, 'townTab|tree'); await pg.wait_for_timeout(100)
            check((await ev("n.townTab") == 'tree') == (d >= 1), f'{names[d]}: the Skill Tree tab is {"there" if d >= 1 else "not there"}')
            await pg.evaluate(GO, 'townTab|town')
            await pg.evaluate(GO, 'portal')
            for _ in range(200):
                if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
                await pg.wait_for_timeout(100)
            await ev("n.enemies.forEach(e => { e.hp = e.maxHp = 99999; e.atk = 1 }); 0"); await pg.wait_for_timeout(600)
            await pg.screenshot(path=f'test/shots/offuntil_{names[d]}_2_bar.png', clip=clip)
            dutch = await pg.evaluate(COLORS, [34, 225, 15, 18]); hixx = await pg.evaluate(COLORS, [116, 225, 15, 18]); hix2 = await pg.evaluate(COLORS, [132, 225, 15, 18])
            check((hixx > dutch * 0.6 and hix2 > dutch * 0.6) == (d >= 1), f'{names[d]}: Hixx\'s slots are {"drawn" if d >= 1 else "not drawn"} (colours: Dutch {dutch}, Hixx {hixx}, {hix2})')
            check(dutch > 8, f'{names[d]}: Dutch\'s slots are drawn ({dutch} colours)')
            fl = await pg.evaluate(YELLOW, [4, 18, 72, 8])
            check((fl > 6) == (d >= 3), f'{names[d]}: Flow\'s readout is {"there" if d >= 3 else "not there"} ({fl} yellow pixels)')
            zm = await ev("typeof L.pk === 'object'")
            check(not errs, f'{names[d]}: no page errors {errs[:1]}')
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
