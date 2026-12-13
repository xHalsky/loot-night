"""The status row's stills (#430): each layout (A, C, A2) with 3, 7 and 12+ icons, over a curio card and over a boss winding up.
No pass/fail. Usage: python3 test/scripts/status_stills.py [k] [modes]  -> test/shots/status/
k: the scale (2 or 3). modes: comma list, default A,C,A2."""
import asyncio, io, base64, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw

K = int(sys.argv[1]) if len(sys.argv) > 1 else 2
MODES = (sys.argv[2] if len(sys.argv) > 2 else 'A,C,A2').split(',')
OUT = os.path.join(os.path.dirname(__file__), '..', 'shots', 'status'); os.makedirs(OUT, exist_ok=True)
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
CLEAR = "n.boost=0;n.crash=0;n.lastStand=0;n.taunt=0;n.ward=0;n.smoke=0;n.heist=0;n.sanctuary=0;n.afterglow=null;n.frenzy=[];n.goodDog=0;n.guilt=0;n.sulk=0;n.headset=false;n.zone=0;n.tired=0;n.sharpEars=0;n.wired=false;n.partyBuffs=[];"
SETS = {
    3: "n.taunt=3; n.ward=4; n.boost=40;",
    7: "n.taunt=3; n.ward=4; n.smoke=2; n.heist=6; n.boost=40; n.headset=true; n.zone=0.6; n.tired=72;",
    12: "n.lastStand=4; n.taunt=3; n.ward=4; n.smoke=2; n.heist=6; n.sanctuary=3; n.afterglow={t:3,dps:5}; n.frenzy=[1.2,2,2.8]; n.sulk=20;"
        "n.boost=40; n.goodDog=30; n.guilt=10; n.headset=true; n.zone=1; n.tired=92; n.sharpEars=120; n.wired=true;",
    'aoj': "n.lastStand=4; n.taunt=3; n.ward=4; n.smoke=2; n.heist=6; n.sanctuary=3;",
    'rl': "n.boost=40; n.goodDog=30; n.headset=true; n.zone=0.4; n.tired=55; n.sharpEars=120;",
}


async def shot(pg):
    u = await pg.evaluate("()=>document.getElementById('rpgArea').toDataURL()")
    return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','coach:status','map','phone','dog','caught','cuddle','windup'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.dog.nextAt=1e9; n.apt.lastVisitEnd=1e9; n.tease.left=0; n.tease.bedAt=1e9; n.tired=0; 0")
        await go('portal')
        for _ in range(120):
            await pg.wait_for_timeout(150)
            if await ev("n.phase==='battle' || n.phase==='walk' && n.location==='dungeon'"): break
        boss = ("n.floor=5; n.phase='battle'; n.phaseT=0; n.reserve=[]; n.pack=null; n.floorLoot=[]; n.juice=[]; n.curio=null;"
                "n.enemies=[{uid:7, defId:'bailiff', name:'The Gaoler', hp:9000, maxHp:9000, atk:1, armor:5, speed:0, atb:-1e9, aliveSec:5, stunned:0, boss:true, flash:0, slot:5, acts:9, wind:1.6, windMax:3, smashN:4}];"
                "n.bossSay={x:250,text:'You will rot down here with the rest.',t:0.5}; g.timeScale=0;")
        curio = "n.enemies=[]; n.bossSay=null; n.phase='curio'; n.curio={id:'shrine',stage:'ask',t:5,max:7}; n.curioAt={id:'shrine',x:210,passed:false}; g.timeScale=0;"
        for mode in MODES:
            await pg.evaluate(f"()=>{{globalThis.__lnStatusLayout='{mode}'}}")
            tiles = []
            for scene, js in (('boss', boss), ('curio', curio)):
                for count in (3, 7, 12):
                    await ev(f"(()=>{{ {js} {CLEAR} {SETS[count]} return 0; }})()"); await pg.wait_for_timeout(250)
                    im = await shot(pg); im = im.resize((im.width * K, im.height * K), Image.NEAREST)
                    im.save(os.path.join(OUT, f'{mode}_{scene}_{count}_x{K}.png')); tiles.append((f'{mode} {scene} {count}', im))
            # the contact sheet: 3 across
            w, h = tiles[0][1].size; sheet = Image.new('RGB', (w * 3 + 8, (h + 14) * 2 + 4), (20, 20, 24)); d = ImageDraw.Draw(sheet)
            for i, (name, im) in enumerate(tiles):
                x, y = (i % 3) * (w + 4), (i // 3) * (h + 14)
                d.text((x + 4, y + 1), name, fill=(220, 220, 220)); sheet.paste(im, (x, y + 13))
            sheet.save(os.path.join(OUT, f'sheet_{mode}_x{K}.png'))
            print('sheet', mode)
        # AOJ only, real life only (the chosen layout)
        await pg.evaluate("()=>{delete globalThis.__lnStatusLayout}")
        for name in ('aoj', 'rl'):
            await ev(f"(()=>{{ {boss} {CLEAR} {SETS[name]} n.enemies[0].wind=0; return 0; }})()"); await pg.wait_for_timeout(250)
            im = await shot(pg); im.resize((im.width * K, im.height * K), Image.NEAREST).save(os.path.join(OUT, f'only_{name}_x{K}.png'))
        await b.close()

asyncio.run(main())
