# STILLS and a GIF for K4 (#531, claude/loot-night-knight-cliff.md §R4): FLEE lights gold when a normal fight turns. The battle canvas,
# Wednesday's party, in the playtest build (npm run build first):
#   pre (a normal fight, nobody hurt: the plate stone), lit (Dutch hanging on: the plate gold), after (the fight won: the plate stone again),
#   boss (a boss fight, Dutch hanging on: the plate dimmed, never gold). Stills at x2 and x3.
#   turn_x2.gif: the enemy's real hit leaves Dutch hanging on, FLEE blinks gold and stays lit, the fight ends, the plate goes back. The
#   blink's frames are drawn with the game's clock held, 40 ms of its time apart (a busy machine's capture misses a 0.12 s beat).
# Checks each state (gold on the plate or not) and every pixel of every frame against the canvas palette. test/shots/kflee/
import asyncio, io, base64, os, sys
from PIL import Image
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
CAP = """ms => new Promise(res => { const cv=document.getElementById('rpgArea'), out=[], t0=performance.now();
  const step = () => { out.push([performance.now()-t0, cv.toDataURL()]); if (performance.now()-t0 < ms) requestAnimationFrame(step); else res(out); }; requestAnimationFrame(step); })"""
OUT = 'test/shots/kflee'
PAL = ["#0a0814", "#1e1a3e", "#263160", "#2d4e80", "#39719d", "#5398b5", "#81c1c8", "#092334", "#113c44", "#135a54", "#3f7960", "#749970", "#aebb89", "#241939", "#452750", "#6b3b62", "#925673", "#b87a83", "#d9a69c", "#241c2e", "#452c3d", "#6a4240", "#8a614d", "#aa8667", "#c7b18c", "#f2efdc", "#852e30", "#c16229", "#f1a934", "#fae299", "#d23c5a", "#8b5ad6"]
PALETTE = set(PAL + ['#eadf3a', '#fbf5a8', '#1c1c1c', '#303030', '#484848', '#646464', '#868686', '#aeaeae', '#17191e', '#24272e', '#363b44', '#525a65', '#828b96', '#c9c3b8', '#b8e637'])   # Moonwell 32 and the UI-only slots (engine.js)
GOLD = (0xf1, 0xa9, 0x34)
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def img(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
def off(im): return sum(1 for c in im.get_flattened_data() if '#%02x%02x%02x' % c not in PALETTE)
def plate_gold(im):   # the FLEE plate: x 4 to 38, y 36 to 60 on the grid
    return sum(1 for y in range(36, 60) for x in range(4, 38) if im.getpixel((x, y)) == GOLD)

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script("window.__lnDay = 2; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {off: true, seen: {}, shows: {}}}))")
        await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(900)
        await pg.mouse.click(640, 360)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle','windup'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.dog.nextAt=1e9; n.apt.lastVisitEnd=1e9; n.tease.left=0; 0")
        await go('portal')
        for _ in range(120):
            await pg.wait_for_timeout(150)
            if await ev("n.phase==='battle' || n.phase==='walk' && n.location==='dungeon'"): break
        await ev("g.heroes.forEach(h=>{h.level=3; h.xp=0}); 0")
        FIGHT = """(()=>{ n.fallen=null; n.floor=3; n.phase='battle'; n.phaseT=0; n.reserve=[]; n.pack=null; n.floorLoot=[]; n.taunt=0; n.ward=0; n.juice=[]; n.vfx=[]; n.spread=0; n.turned=undefined;
          g.heroes.forEach(h=>{ h.downed=false; h.hp=L.maxHp(h); h.cd=[9,9,9,9]; h.hang=null; h.hangUsed=false; h.hangLow=false; h.atb=-1e9; });
          n.enemies=[Object.assign({uid:Math.floor(Math.random()*1e6), defId:'skeleton', name:'Hollow', hp:9000, maxHp:9000, atk:40, armor:5, speed:0, atb:-1e9, aliveSec:5, stunned:0, boss:%s, flash:0, slot:0, acts:0, marks:{}, enter:0, wind:0})]; return 0; })()"""
        async def still(name):
            u = await pg.evaluate("()=>document.getElementById('rpgArea').toDataURL()"); im = img(u); w, h = im.size
            for k in (2, 3): im.resize((w * k, h * k), Image.NEAREST).save(f'{OUT}/{name}_x{k}.png')
            return im
        # --- a normal fight: the turn on camera ---
        await ev(FIGHT % 'false'); await pg.wait_for_timeout(400)
        im = await still('pre'); check(plate_gold(im) == 0 and await ev("n.turned==null && !!n.run"), "pre: a normal fight, nobody hurt: FLEE is stone")
        await ev("g.heroes[0].hp=1; 0")
        # the GIF in three parts, its frames on the game's own clock where it matters: (1) real frames up to the hit, (2) the blink: the
        # plate's age stepped 0 to 0.5 s in 40 ms frames (a busy machine's capture can't catch a 0.12 s beat), (3) real frames, lit, then won
        task = asyncio.ensure_future(pg.evaluate(CAP, 700))
        await pg.wait_for_timeout(450); await ev("n.taunt=0.5; n.enemies[0].atb=100; 0")   # one real hit (Taunt up for half a second, so it is Dutch's): he hangs on, the fight turns
        seg1 = await task
        for _ in range(40):
            if await ev("n.turned!=null"): break
            await pg.wait_for_timeout(25)
        seg2 = await pg.evaluate("""async () => { const g = window.__lootnight.S.g, n = g.night, cv = document.getElementById('rpgArea'), out = [], t0 = n.turned;
          g.paused = true;   // the game's clock held (the pause menu is the desk's, not this canvas): each frame drawn at exactly its age
          for (let a = 0; a <= 0.5; a += 0.04) { n.threat = t0 + a; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); out.push([a * 1000, cv.toDataURL(), n.threat - t0]); }
          g.paused = false; return out; }""")
        task = asyncio.ensure_future(pg.evaluate(CAP, 2600))
        await pg.wait_for_timeout(600)
        im = await still('lit'); check(plate_gold(im) > 100 and await ev("!!g.heroes[0].hang && n.turned!=null"), f'lit: Dutch hanging on, FLEE gold ({plate_gold(im)} gold pixels)')
        await pg.wait_for_timeout(900); await ev("n.enemies[0].hp=0; 0")   # the fight is won
        seg3 = await task
        await pg.wait_for_timeout(300)
        im = await still('after'); check(plate_gold(im) == 0 and await ev("n.phase!=='battle'"), f'after: the fight over ({await ev("n.phase")}), FLEE back to stone')
        def pick(fr):
            sel, last = [], -1e9
            for f in fr:
                if f[0] - last >= 30: sel.append((f[0], img(f[1]))); last = f[0]
            return sel
        s1, s3 = pick(seg1), pick(seg3); s1 = [x for x in s1 if plate_gold(x[1]) <= 100]   # up to the hit (stone)
        s2 = [(f[0], img(f[1])) for f in seg2]   # the blink, from the moment it lights
        b2 = [plate_gold(f) > 100 for _, f in s2]
        ages = [round(f[2], 2) for f in seg2]
        check(len(s1) >= 3, f'the GIF: {len(s1)} stone frames up to the hit')
        dark = [i for i, x in enumerate(b2) if not x]
        check(b2[0] and dark and dark == list(range(dark[0], dark[-1] + 1)) and b2[-1], f'the blink: gold, one dark beat, gold steady (plate by age {list(zip(ages, b2))})')
        g3 = [plate_gold(f) > 100 for _, f in s3]
        check(g3[0] and not g3[-1] and g3.index(False) > 0 and not any(g3[g3.index(False):]), 'the GIF: steady gold till the fight is won, stone after')
        sel = s1 + s2 + s3
        offs = sum(off(f) for _, f in sel); check(offs == 0, f'the GIF: {offs} pixels off the palette over {len(sel)} frames')
        w, h = sel[0][1].size; big = [f.resize((w * 2, h * 2), Image.NEAREST) for _, f in sel]
        durs = [max(20, round(s1[i + 1][0] - s1[i][0])) if i + 1 < len(s1) else 40 for i in range(len(s1))] + [40] * len(s2) + \
               [max(20, round(s3[i + 1][0] - s3[i][0])) if i + 1 < len(s3) else 900 for i in range(len(s3))]
        big[0].save(f'{OUT}/turn_x2.gif', save_all=True, append_images=big[1:], duration=durs, loop=0)
        # --- a boss fight: never lit ---
        await ev(FIGHT % 'true'); await pg.wait_for_timeout(300)
        await ev("g.heroes[0].hp=1; n.taunt=0.5; n.enemies[0].atb=100; 0"); await pg.wait_for_timeout(1200)
        im = await still('boss'); check(plate_gold(im) == 0 and await ev("(!!g.heroes[0].hang || g.heroes[0].downed) && n.turned==null"), "boss: Dutch hanging on in a boss fight, FLEE dimmed, never gold")
        for name in ('pre', 'lit', 'after', 'boss'):
            o = off(Image.open(f'{OUT}/{name}_x2.png').convert('RGB')); check(o == 0, f'{name}: {o} pixels off the palette')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('FAILED: ' + '; '.join(fails) if fails else 'PASS'); sys.exit(1 if fails else 0)
asyncio.run(main())
