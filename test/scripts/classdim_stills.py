# The bag's class dim (#435): stills of the side panel at x2 and x3, the dungeon's bag and the town's Inventory tab, with Dutch
# selected and then Hixx. The bag holds every class's gear in several rarities (an epic and a legendary of other classes among
# them), a ring, boots, a trinket, an unidentified helm, a map, a feather, a locked item, a fresh item and an upgrade (▲).
# Run: python3 test/scripts/classdim_stills.py [html] [out dir] [tag]   (default: dist/index.html, test/shots/classdim, after)
import asyncio, os, sys
from playwright.async_api import async_playwright
HTML = sys.argv[1] if len(sys.argv) > 1 else 'dist/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'test/shots/classdim'
TAG = sys.argv[3] if len(sys.argv) > 3 else 'after'
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
BAG = """g.realLifeOff=true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map');
  const mk=(id,slot,r,name,cls,x)=>({kind:'item',id,item:{id,name,slot,rarity:r,ilvl:4,affixes:[{stat:'atk',amount:9}],value:40,identified:true,...(cls?{cls}:{}),...(x||{})}});
  g.bag.length=0;
  g.bag.push(mk('k1','weapon','rare','Steel Sword','knight'), mk('m1','armor','epic','Arcane Robe','mage'), mk('h1','armor','legendary','Ancient Vestments','healer'),
    mk('r1','helm','rare','Runed Hood','rogue'), mk('b1','boots','uncommon','Worn Boots'), mk('g1','ring','rare','Fine Band'),
    mk('m2','weapon','legendary','Starfall Staff','mage'), mk('k2','armor','epic','Steel Plate','knight'), mk('r2','weapon','epic','Silver Dirk','rogue',{locked:true}),
    mk('t1','trinket','epic','Bone Charm'), mk('u1','helm','rare','Strange Helm','healer',{identified:false}), mk('k3','helm','uncommon','Sturdy Greathelm','knight'),
    mk('m3','helm','rare','Runed Circlet','mage'), mk('r3','armor','rare','Elven Leathers','rogue'), mk('h2','weapon','rare','Silver Scepter','healer'));
  g.bag.push({kind:'map',id:'mp',map:'vault'}); g.bag.push({kind:'feather',id:'fe'}); 0"""
async def shoot(pg, name, sp):
    await pg.wait_for_timeout(250)
    await pg.screenshot(path=f'{OUT}/{name}.png', clip={'x': sp[0], 'y': sp[1], 'width': sp[2], 'height': sp[3]})
async def run(p, k):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath(HTML)); await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
    await ev(BAG)
    await ev("n.fresh.push({id:'k2',t:1e9}); 0")   # a fresh item (its outline), held for the still
    ki = await ev("g.heroes.findIndex(h=>h.id==='knight')"); ri = await ev("g.heroes.findIndex(h=>h.id==='rogue')")
    await ev("n.visit.nextAt=1e9; n.dog.next=1e9; n.phoneScript=[]; n.friendsLeft=0; 0")
    await pg.mouse.move(2, 2)
    # town, the Inventory tab
    await ev("n.townTab='inventory'; 0")
    sp = await pg.evaluate("()=>{const r=document.getElementById('spArea').getBoundingClientRect(); return [r.left,r.top,r.width,r.height]}")
    for who, i in (('dutch', ki), ('hixx', ri)):
        await ev(f"n.heroTab={i}; 0"); await shoot(pg, f'{TAG}_town_{who}_x{k}', sp)
    await ev("n.townTab='town'; 0"); await shoot(pg, f'{TAG}_towntab_x{k}', sp)
    # the dungeon
    await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(1500)
    await ev("n.visit.nextAt=1e9; n.dog.next=1e9; n.phoneScript=[]; n.friendsLeft=0; n.fresh.push({id:'k2',t:1e9}); 0")
    sp = await pg.evaluate("()=>{const r=document.getElementById('spArea').getBoundingClientRect(); return [r.left,r.top,r.width,r.height]}")
    for who, i in (('dutch', ki), ('hixx', ri)):
        await ev(f"n.heroTab={i}; 0"); await shoot(pg, f'{TAG}_dungeon_{who}_x{k}', sp)
    print(f'x{k}: page errors {len(errs)}', errs[:2])
    await b.close()
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        for k in (2, 3): await run(p, k)
asyncio.run(main())
