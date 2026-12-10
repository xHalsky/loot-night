# Heavy hits read (#375): GIFs at x2 of the battle area, each case played at real speed from the wind-up through the hit: Smash
# unanswered (four heroes), Smash with Taunt, with Ward, with Bash; EXECUTE on spot 4; Shove; Hook. The answers are real key
# presses. Frames are the battle canvas itself, every animation frame. Writes test/shots/heavy/*.gif and a few stills. Needs a build.
import asyncio, io, base64, sys
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
CAP = """ms => new Promise(res => { const cv=document.getElementById('rpgArea'), out=[], t0=performance.now();
  const step = () => { out.push([performance.now()-t0, cv.toDataURL()]); if (performance.now()-t0 < ms) requestAnimationFrame(step); else res(out); }; requestAnimationFrame(step); })"""
ONLY = sys.argv[1:] or None
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(600)
        await pg.mouse.click(640, 360)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle','windup'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.dog.nextAt=1e9; n.apt.lastVisitEnd=1e9; n.tease.left=0; n.tease.bedAt=1e9; n.tired=0; 0")
        await go('portal')
        for _ in range(120):
            await pg.wait_for_timeout(150)
            if await ev("n.phase==='battle' || n.phase==='walk' && n.location==='dungeon'"): break
        await ev("g.heroes.forEach(h=>{h.level=3; h.xp=0}); g.trees={knight:['s2'], rogue:['s2'], mage:['s2'], healer:['s2']}; 0")   # Bash and Ward are slot 2, bought in the tree
        async def case(name, defId, extra, keys=(), ms=2600, floor=5):
            if ONLY and name not in ONLY: return
            await ev(f"""(()=>{{ n.floor={floor}; n.phase='battle'; n.phaseT=0; n.reserve=[]; n.pack=null; n.floorLoot=[]; n.taunt=0; n.ward=0; n.juice=[];
              g.heroes.forEach(h=>{{ h.downed=false; h.hp=L.maxHp(h); h.cd=[0,0,0,0]; }});
              n.enemies=[Object.assign({{uid:Math.floor(Math.random()*1e6), defId:'{defId}', name:'{defId}', hp:9000, maxHp:9000, atk:1, armor:5, speed:0, atb:-1e9, aliveSec:5, stunned:0, boss:{'true' if defId in ('bailiff','landlord') else 'false'}, flash:0, slot:{5 if defId in ('bailiff','landlord') else 1}, acts:9}}, {extra})]; g.timeScale=1; return 0; }})()""")
            await pg.wait_for_timeout(120)
            task = asyncio.ensure_future(pg.evaluate(CAP, ms))
            for at, k in keys:
                await pg.wait_for_timeout(at); await pg.keyboard.press(k)
            frames = await task
            ims = [Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB') for _, u in frames]
            w, h = ims[0].size
            sel, last = [], -1e9
            for (tm, _), im in zip(frames, ims):
                if tm - last >= 33: sel.append(im.resize((w * 2, h * 2), Image.NEAREST)); last = tm
            sel[0].save(f'test/shots/heavy/{name}_x2.gif', save_all=True, append_images=sel[1:], duration=33, loop=0)
            print(name, len(frames), 'frames', f'{w}x{h}', 'gif', len(sel))
            return ims, frames
        # hp at full; Smash's wind-up 1.6 s left of 3 s
        R = {}
        R['smash'] = await case('smash', 'bailiff', "{wind:1.6, windMax:3, smashN:4}")
        R['smash_taunt'] = await case('smash_taunt', 'bailiff', "{wind:1.6, windMax:3, smashN:4}", keys=[(500, '1')])
        R['smash_ward'] = await case('smash_ward', 'bailiff', "{wind:1.6, windMax:3, smashN:4}", keys=[(500, 'x')])
        R['smash_bash'] = await case('smash_bash', 'bailiff', "{wind:1.6, windMax:3, smashN:4}", keys=[(700, '2')])
        R['execute'] = await case('execute', 'landlord', "{wind:1.6, windMax:3, evict:3, shield:false}")
        R['shove'] = await case('shove', 'brute', "{wind:1.4, windMax:2.5}", floor=3)
        R['hook'] = await case('hook', 'ghoul', "{wind:1.4, windMax:2.5}", floor=3)
        print('ERRORS', errs)
        await b.close()
asyncio.run(main())
