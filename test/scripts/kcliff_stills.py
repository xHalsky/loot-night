# STILLS and GIFs for the Knight's cliff (#377, K2 and K3; claude/loot-night-knight-cliff.md §2, §3), the battle canvas (the fight and the
# skill bar), Wednesday's party, in the playtest build:
#   hang2 (Dutch hanging on, 2 pips), hang0 (no pips left), kneel (Hixx down, the gold marker), lift_mid (the real mouse clicked him, the ring
#   half full, Arkbishop's... the helper's group grey), lift_done (Hixx standing). Stills at x2 and x3.
#   pips_x2.gif: Dutch hanging on, the enemy's real hits breaking both pips, then the one that downs him; lift_x2.gif: the click to standing.
# Checks only that each state is the one drawn. test/shots/kcliff/
import asyncio, io, base64, os
from PIL import Image
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
CAP = """ms => new Promise(res => { const cv=document.getElementById('rpgArea'), out=[], t0=performance.now();
  const step = () => { out.push([performance.now()-t0, cv.toDataURL()]); if (performance.now()-t0 < ms) requestAnimationFrame(step); else res(out); }; requestAnimationFrame(step); })"""
OUT = 'test/shots/kcliff'
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def img(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1920, 'height': 1080})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script("window.__lnDay = 2; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {off: true, seen: {}, shows: {}}}))")
        await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(900)
        await pg.mouse.click(960, 540)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle','windup'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.dog.nextAt=1e9; n.apt.lastVisitEnd=1e9; n.tease.left=0; 0")
        await go('portal')
        for _ in range(120):
            await pg.wait_for_timeout(150)
            if await ev("n.phase==='battle' || n.phase==='walk' && n.location==='dungeon'"): break
        await ev("g.heroes.forEach(h=>{h.level=3; h.xp=0}); 0")
        FIGHT = """(()=>{ n.fallen=null; n.floor=3; n.phase='battle'; n.phaseT=0; n.reserve=[]; n.pack=null; n.floorLoot=[]; n.taunt=0; n.ward=0; n.juice=[]; n.vfx=[]; n.spread=0; n.lift=null; n.liftsLeft=1;
          g.heroes.forEach(h=>{ h.downed=false; h.hp=L.maxHp(h); h.cd=[0,0,0,0]; h.hang=null; h.hangUsed=false; h.atb=-1e9; });
          n.enemies=[Object.assign({uid:Math.floor(Math.random()*1e6), defId:'skeleton', name:'Hollow', hp:9000, maxHp:9000, atk:%s, armor:5, speed:%s, atb:%s, aliveSec:5, stunned:0, boss:false, flash:0, slot:0, acts:0, marks:{}, enter:0, wind:0})]; return 0; })()"""
        async def still(name):
            u = await pg.evaluate("()=>document.getElementById('rpgArea').toDataURL()"); im = img(u); w, h = im.size
            for k in (2, 3): im.resize((w * k, h * k), Image.NEAREST).save(f'{OUT}/{name}_x{k}.png')
            return im
        async def gif(name, ms):
            frames = await pg.evaluate(CAP, ms); sel, last = [], -1e9
            for tm, u in frames:
                if tm - last >= 30: im = img(u); sel.append((tm, im)); last = tm
            w, h = sel[0][1].size; big = [im.resize((w * 2, h * 2), Image.NEAREST) for _, im in sel]
            durs = [max(20, round(sel[i + 1][0] - sel[i][0])) if i + 1 < len(sel) else 600 for i in range(len(sel))]
            big[0].save(f'{OUT}/{name}_x2.gif', save_all=True, append_images=big[1:], duration=durs, loop=0)
            return len(sel)
        # --- Hanging on: 2 pips, 0 pips (the enemy idle) ---
        await ev(FIGHT % (1, 0, -1e9)); await pg.wait_for_timeout(200)
        await ev("const d=g.heroes[0]; d.hp=1; d.hangUsed=true; d.hang={pips:2, at:n.threat}; 0"); await pg.wait_for_timeout(500)
        st = await ev("JSON.stringify(L.pk ? 0 : 0)")
        await still('hang2'); check(await ev("g.heroes[0].hang && g.heroes[0].hang.pips === 2"), 'hang2: Dutch hanging on with 2 pips')
        await ev("g.heroes[0].hang.pips=0; 0"); await pg.wait_for_timeout(500); await still('hang0')
        check(await ev("g.heroes[0].hang && g.heroes[0].hang.pips === 0 && !g.heroes[0].downed"), 'hang0: no pips left, still up')
        # --- the pips GIF: the enemy hits, real game rules ---
        await ev(FIGHT % (4, 40, 0)); await pg.wait_for_timeout(100)
        await ev("const d=g.heroes[0]; d.hp=1; d.hangUsed=true; d.hang={pips:2, at:n.threat}; g.heroes.slice(1).forEach(h=>{h.hp=L.maxHp(h)}); 0")
        task = asyncio.ensure_future(gif('pips', 3200))
        await task
        await ev("n.enemies.forEach(e=>{e.speed=0; e.atb=-1e9}); 0")
        check(await ev("g.heroes[0].downed"), 'pips: the hits broke both pips, then one downed him')
        # --- the kneeling hero with the gold marker ---
        await ev(FIGHT % (1, 0, -1e9)); await pg.wait_for_timeout(150)
        await ev("const r=g.heroes[1]; r.downed=true; r.hp=0; 0"); await pg.wait_for_timeout(900)
        await still('kneel'); check(await ev("n.liftsLeft===1 && !n.lift && g.heroes[1].downed"), 'kneel: Hixx down, a lift available (the gold marker)')
        # --- the lift: the real mouse on him ---
        # the kneeling figure's own hit box (live.js: m.x - 12, 150, 24 x 48 on the 334 x 232 battle grid); his x read off the kneel still's columns
        r = await pg.evaluate("()=>{const L=window.__lootnight, r=L.tut.targetRect('downedHero','rogue'), s=document.getElementById('stage').getBoundingClientRect(); return r ? [s.left+(r[0]+r[2]/2)/640*s.width, s.top+(r[1]+r[3]/2)/360*s.height] : null}")
        if r is None:
            a = await pg.evaluate("()=>{const b=document.getElementById('rpgArea').getBoundingClientRect(); return [b.left,b.top,b.width,b.height]}")
            r = [a[0] + 88 / 334 * a[2], a[1] + 180 / 232 * a[3]]
        check(r is not None, f'the kneeling hero has a click target ({r})')
        if r:
            task = asyncio.ensure_future(gif('lift', 3400))
            await pg.wait_for_timeout(300); await pg.mouse.click(*r)
            await pg.wait_for_timeout(950); await still('lift_mid')
            check(await ev("!!n.lift && n.lift.down==='rogue'"), f"lift_mid: the lift runs, helper {await ev('n.lift && n.lift.helper')}")
            await task
            await still('lift_done'); check(await ev("!g.heroes[1].downed && n.liftsLeft===0"), 'lift_done: Hixx standing, the use spent')
        check(not errs, 'no page errors ' + ' | '.join(errs))
        await b.close()
    print('FAIL' if fails else 'PASS')
asyncio.run(main())
