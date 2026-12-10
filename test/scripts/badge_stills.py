# Stills for the "!" on a portrait (B3, #353): no upgrade in the bag (no "!"), a mage's staff in the bag (a "!" on Hudzor only),
# Hudzor downed (none). Panel row at x3. Review only. Run after `npm run build`: python3 test/scripts/badge_stills.py <out prefix>
import asyncio, os, sys
from playwright.async_api import async_playwright
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = sys.argv[1] if len(sys.argv) > 1 else 'test/shots/badge'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1920, 'height': 1080}); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
        await ev("g.realLifeOff=true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0")
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(1500)
        await ev("n.visit.nextAt=1e9; n.dog.next=1e9; n.phoneScript=[]; n.friendsLeft=0; 0")
        await pg.evaluate(GO, 'heroTab'); await ev("n.heroTab=0; 0"); await pg.wait_for_timeout(200)
        sp = await pg.evaluate("()=>{const r=document.getElementById('spArea').getBoundingClientRect(); return [r.left,r.top,r.width/140]}")
        clip = {'x': sp[0], 'y': sp[1], 'width': 140 * sp[2], 'height': 120 * sp[2]}
        await pg.mouse.move(5, 5)
        await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '_1_empty_x3.png', clip=clip)
        await ev("g.bag.push({kind:'item',id:'st',item:{id:'st',name:'Runed Staff',slot:'weapon',rarity:'rare',ilvl:4,affixes:[{stat:'atk',amount:9}],value:40,identified:true,cls:'mage'}}); 0")
        await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '_2_staff_x3.png', clip=clip)
        await ev("g.heroes.find(h=>h.id==='mage').downed=true; 0")
        await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '_3_downed_x3.png', clip=clip)
        await b.close()
asyncio.run(main())
