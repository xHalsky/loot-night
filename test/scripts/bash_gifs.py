# Bash's feel (B2, #493): GIFs at x2 of the battle area, the real key 1 pressed: Bash on a Hollow, and Bash breaking the Gaoler's Smash; each at
# real speed and at 1/4 speed (the same frames held four times as long). Frames are the battle canvas itself, every rendered frame (30 a
# second). Also every frame's pixels checked against Moonwell 32 + Graphite (the canvas palette) and stills of the key frames.
# Writes test/shots/bash/. Needs a build. python3 test/scripts/bash_gifs.py [hollow smash]
import asyncio, io, base64, sys
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
CAP = """ms => new Promise(res => { const cv=document.getElementById('rpgArea'), out=[], t0=performance.now();
  const step = () => { out.push([performance.now()-t0, cv.toDataURL()]); if (performance.now()-t0 < ms) requestAnimationFrame(step); else res(out); }; requestAnimationFrame(step); })"""
ONLY = sys.argv[1:] or None
OUT = 'test/shots/bash'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script("window.__lnDay = 1; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {off: true, seen: {}, shows: {}}}))"); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(600)
        await pg.mouse.click(640, 360)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle','windup'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.dog.nextAt=1e9; n.apt.lastVisitEnd=1e9; n.tease.left=0; n.tease.bedAt=1e9; n.tired=0; 0")
        await go('portal')
        for _ in range(120):
            await pg.wait_for_timeout(150)
            if await ev("n.phase==='battle' || n.phase==='walk' && n.location==='dungeon'"): break
        await ev("g.heroes.forEach(h=>{h.level=3; h.xp=0}); 0")
        PAL = ["#0a0814", "#1e1a3e", "#263160", "#2d4e80", "#39719d", "#5398b5", "#81c1c8", "#092334", "#113c44", "#135a54", "#3f7960", "#749970", "#aebb89", "#241939", "#452750", "#6b3b62", "#925673", "#b87a83", "#d9a69c", "#241c2e", "#452c3d", "#6a4240", "#8a614d", "#aa8667", "#c7b18c", "#f2efdc", "#852e30", "#c16229", "#f1a934", "#fae299", "#d23c5a", "#8b5ad6"]
        palette = set(PAL + ['#eadf3a', '#fbf5a8', '#1c1c1c', '#303030', '#484848', '#646464', '#868686', '#aeaeae', '#17191e', '#24272e', '#363b44', '#525a65', '#828b96', '#c9c3b8', '#b8e637'])   # the canvas's palette: Moonwell 32 and the UI-only slots (engine.js)
        async def case(name, defId, extra, key_at, ms, floor):
            if ONLY and name not in ONLY: return None
            boss = defId == 'bailiff'
            await ev(f"""(()=>{{ n.floor={floor}; n.phase='battle'; n.phaseT=0; n.reserve=[]; n.pack=null; n.floorLoot=[]; n.taunt=0; n.ward=0; n.juice=[]; n.fx=[]; n.vfx=[];
              g.heroes.forEach(h=>{{ h.downed=false; h.hp=L.maxHp(h); h.cd=[0,0,0,0]; }});
              n.enemies=[Object.assign({{uid:Math.floor(Math.random()*1e6), defId:'{defId}', name:'{defId}', hp:9000, maxHp:9000, atk:1, armor:5, speed:0, atb:-1e9, aliveSec:5, stunned:0, boss:{'true' if boss else 'false'}, flash:0, slot:{5 if boss else 0}, acts:9}}, {extra})]; g.timeScale=1; return 0; }})()""")
            await pg.wait_for_timeout(150)
            task = asyncio.ensure_future(pg.evaluate(CAP, ms))
            await pg.wait_for_timeout(key_at); await pg.keyboard.press('1')
            frames = await task
            ims = [Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB') for _, u in frames]
            w, h = ims[0].size
            sel, last = [], -1e9
            for (tm, _), im in zip(frames, ims):
                if tm - last >= 30 and (not sel or im.tobytes() != sel[-1][1].tobytes()): sel.append((tm, im)); last = tm
            big = [im.resize((w * 2, h * 2), Image.NEAREST) for _, im in sel]
            durs = [max(20, round(sel[i + 1][0] - sel[i][0])) if i + 1 < len(sel) else 300 for i in range(len(sel))]
            big[0].save(f'{OUT}/{name}_x2.gif', save_all=True, append_images=big[1:], duration=durs, loop=0)
            big[0].save(f'{OUT}/{name}_x2_quarter.gif', save_all=True, append_images=big[1:], duration=[d * 4 for d in durs], loop=0)
            off = 0
            if palette:
                for _, im in sel:
                    off += sum(1 for c in im.get_flattened_data() if '#%02x%02x%02x' % c not in palette)
            for i, (tm, im) in enumerate(sel):
                if key_at - 40 <= tm <= key_at + 900: im.resize((w * 3, h * 3), Image.NEAREST).save(f'{OUT}/{name}_f{i:02d}_{int(tm)}ms.png')
            print(name, len(frames), 'canvas frames,', len(sel), 'distinct', f'{w}x{h}', 'colours off the palette:', off if palette else 'no palette exposed')
        await case('hollow', 'skeleton', "{}", 600, 2600, 3)
        await case('smash', 'bailiff', "{wind:2.2, windMax:3, smashN:1}", 800, 4200, 5)
        print('ERRORS', errs)
        await b.close()
asyncio.run(main())
