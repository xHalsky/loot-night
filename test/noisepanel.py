# The Noise row on her panel in Chrome (N2, #446; claude/loot-night-noise.md §3): the mark at NOISE_SOON, gold under it, crimson
# past it, full blinks crimson and gold; her note's three texts (past the mark, under a calm, full on her way); the row blank
# asleep; the tooltip awake and asleep. Read from her panel's own canvas at 1x; stills x2 and x3: test/shots/noise/panel_*.png.
# Run after `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
# her panel's canvas is drawn at 2x its 148 x 360 grid: one grid pixel = the canvas pixel (2x, 2y)
PX = "([x,y])=>{const c=document.getElementById('herArea'),k=c.width/148,d=c.getContext('2d').getImageData(Math.floor(x*k),Math.floor(y*k),1,1).data;return [d[0],d[1],d[2]]}"
URL = 'file://' + os.path.abspath('dist/index.html')
PC98 = {'gold': None, 'crimson': (0xd5, 0x35, 0x4f), 'beige': (0xed, 0xd7, 0xb5)}
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def main():
    os.makedirs('test/shots/noise', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
            errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:300]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            px = lambda x, y: pg.evaluate(PX, [x, y])
            await pg.add_init_script('window.__lnDay = 1'); await pg.goto(URL); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1200); await ev('L.launch.skip()'); await pg.wait_for_timeout(200)
            await ev("n.turn=null; n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.note=null; Object.assign(n.apt,{activity:'tv',room:'living',moving:0,t:500,calm:0,calmHard:false}); 0")
            gold = tuple(await ev("(()=>{const h=getComputedStyle(document.documentElement).getPropertyValue('--gold');return null})()") or ())
            hit = await ev("L.herHits.find(h=>h.tip==='noise')")
            check(hit is not None, f'x{k}: the Noise row has its hit region')
            sy = 327; fill = (52, sy + 22); mark = (48 + 1 + round(74 * 0.5), sy + 19)   # stage layouts (#488): the card's Noise row at 347, its bar from 48, 76 wide
            async def at(noise, ms=150, extra=''):
                await ev(f"n.noise={noise}; n.visit.stage='idle'; {extra} 0"); await pg.wait_for_timeout(ms)
            await at(30)
            c_gold = await px(*fill)
            check(c_gold[0] > 200 and c_gold[1] > 150 and c_gold[2] < 120, f'x{k}: under the mark the fill is gold {c_gold}')
            check(tuple(await px(*mark)) == PC98['beige'], f'x{k}: the mark at {await ev("L.herView().stats.noiseMarks")} (beige tick above the bar)')
            note = await ev("L.herView().note")
            check(note and note['label'] == 'HER', f'x{k}: under the mark her note is her own ({note and note["label"]})')
            await pg.screenshot(path=f'test/shots/noise/panel_gold_x{k}.png')
            await at(70, extra="n.apt.t=500;")
            check(tuple(await px(*fill)) == PC98['crimson'], f'x{k}: past the mark the fill is crimson')
            note = await ev("L.herView().note")
            check(note and note['label'] == 'SHE HEARD YOU' and note['body'] == "She'll come to check when she's done." and note['tone'] == 'warn', f'x{k}: her note past the mark ({note})')
            await pg.screenshot(path=f'test/shots/noise/panel_past_x{k}.png')
            await at(70, extra="n.apt.calm=60;")
            note = await ev("L.herView().note")
            check(note and note['body'] == "She heard you. She's busy for now.", f'x{k}: under a calm ({note and note["body"]})')
            # full under a hard calm: she stays idle, so the bar can be seen blinking
            await ev("n.noise=100; n.apt.calm=60; n.apt.calmHard=true; 0")
            seen = set()
            for _ in range(12):
                await ev("n.noise=100; 0"); await pg.wait_for_timeout(30)
                c = tuple(await px(*fill)); seen.add('crimson' if c == PC98['crimson'] else 'gold' if c[0] > 200 and c[2] < 120 and c[1] > 150 else str(c)); await pg.wait_for_timeout(90)
            check(seen == {'crimson', 'gold'}, f'x{k}: full, it blinks crimson and gold ({seen})')
            await pg.screenshot(path=f'test/shots/noise/panel_full_x{k}.png')
            # full without a calm: she drops it and comes; her note says so
            await ev("n.apt.calm=0; n.apt.calmHard=false; n.apt.room='bedroom'; n.noise=100; 0"); await pg.wait_for_timeout(250)   # a far room: since H2 (0.341.0) a near one skips the far stage
            v = await ev("({stage:n.visit.stage, cause:n.visit.cause})"); note = await ev("L.herView().note")
            check(v['stage'] == 'far' and v['cause'] == 'full', f'x{k}: full, she comes ({v})')
            check(note and note['label'] == 'SHE HEARD THAT' and note['body'] == 'She dropped everything. She is coming.' and note['tone'] == 'alarm', f'x{k}: her note on her way ({note})')
            await pg.screenshot(path=f'test/shots/noise/panel_coming_x{k}.png')
            tip = await ev("L.herTip('noise')")
            check(tip and 'Noise she heard' in tip and 'Past the' in tip and 'Any visit empties it.' in tip, f'x{k}: the tooltip awake')
            # asleep: the Noise row is her Waking bar in the same place (stage layouts #488; it was blank)
            await ev("n.visit.stage='idle'; n.visit.t=0; Object.assign(n.apt,{asleep:true,activity:'sleep',room:'bedroom',wake:0}); n.noise=0; 0"); await pg.wait_for_timeout(200)
            row = [tuple(await px(x, sy + 22)) for x in range(4, 146, 6)]
            check(await ev("JSON.stringify(L.herView().stats.rows.slice(-1))") == '["wake"]' and PC98['beige'] in row, f'x{k}: asleep, the row is Waking in the Noise row\'s place')
            tip = await ev("L.herTip('noise')")
            check(tip and "She's asleep. What she hears fills her waking bar." in tip, f'x{k}: the tooltip asleep')
            await pg.screenshot(path=f'test/shots/noise/panel_asleep_x{k}.png')
            check(not errs, f'x{k}: no page errors ({errs[:2]})')
            await pg.close()
        await b.close()
    print(f'{len(fails)} FAILED' if fails else 'PASS')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
