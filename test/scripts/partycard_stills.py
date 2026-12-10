# Stills of the party row (B1/B2, #351, #352): the equip glow on Hudzor's portrait (a right-click on his staff with Dutch
# selected), at x2 (1280 x 720) and x3 (1920 x 1080). Review only, no pass/fail.
# Run after `npm run build`: python3 test/scripts/partycard_stills.py <out prefix>   e.g. docs/review/partycard/before
import asyncio, os, sys
from playwright.async_api import async_playwright
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = sys.argv[1] if len(sys.argv) > 1 else 'test/shots/partycard'
SEL = sys.argv[2] if len(sys.argv) > 2 else 'knight'
LIT = sys.argv[3] if len(sys.argv) > 3 else ''   # B2: the selected card's option, 'A' or 'B' (window.__selLit)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k, (vw, vh) in ((2, (1280, 720)), (3, (1920, 1080))):
            pg = await b.new_page(viewport={'width': vw, 'height': vh})
            ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnDay = 4; window.__selLit = %r' % (LIT or None) if False else 'window.__lnDay = 4; window.__selLit = ' + (repr(LIT) if LIT else 'null')); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
            await ev("""g.realLifeOff=true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map');
              g.bag.push({kind:'item',id:'st',item:{id:'st',name:'Runed Staff',slot:'weapon',rarity:'rare',ilvl:4,affixes:[{stat:'atk',amount:9}],value:40,identified:true,cls:'mage'}}); 0""")
            await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(1500)
            await ev("n.visit.nextAt=1e9; n.dog.next=1e9; n.phoneScript=[]; n.friendsLeft=0; 0")
            await pg.evaluate(GO, 'heroTab'); await ev(f"n.heroTab=g.heroes.findIndex(h=>h.id==='{SEL}'); 0"); await pg.wait_for_timeout(200)
            sp = await pg.evaluate("()=>{const r=document.getElementById('spArea').getBoundingClientRect(); return [r.left,r.top,r.width/140]}")
            ki = await ev("g.bag.findIndex(e=>e.id==='st')")
            cx, cy = sp[0] + (4 + 2 + (ki % 6) * 22 + 10) * sp[2], sp[1] + (126 + (ki // 6) * 22 + 10) * sp[2]
            await pg.mouse.move(cx, cy); await pg.wait_for_timeout(150)
            await pg.mouse.click(cx, cy, button='right'); await pg.wait_for_timeout(90)
            await pg.screenshot(path=f'{OUT}_x{k}.png', clip={'x': sp[0], 'y': sp[1], 'width': 140 * sp[2], 'height': 56 * sp[2]})
            await pg.close()
        await b.close()
asyncio.run(main())
