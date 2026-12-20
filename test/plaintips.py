# Tooltips in plain words (#222): hovers the tooltips Paweł named (the gold counter with a run's unbanked gold, the town
# portal in and out of a fight, Sleep before and after 23:00) and a sample of the rest (the way down, the starting
# floor, a building, a skill, an unbanked item, a blessing, a curio's choices, the desk's tray), prints each tooltip's
# lines, checks that each has a title and none uses the old jargon, and writes test/shots/tip_<name>.png (a crop
# around the pointer) and a contact sheet test/shots/tips_plain.png.
import asyncio, os, re, json
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
JARGON = re.compile(r'\b(trips?|carried|wipe|wipes|run gold|nodes?)\b', re.I)   # the game's words (run, banked, unbanked) stay, explained; #222's own replacements went
fails, shots = [], []
def check(ok, msg): print(('ok   ' if ok else 'FAIL ') + msg); (None if ok else fails.append(msg))
CANVAS = {'live': ('rpgArea', 334, 232), 'panel': ('spArea', 140, 232), 'desk': ('rsArea', 492, 360)}

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        ev = lambda js: pg.evaluate(EV, js)
        async def until(js, sec=12):
            for _ in range(int(sec * 20)):
                if await ev(js): return True
                await pg.wait_for_timeout(50)
            return False
        async def hover(name, where, pred, want=None):
            """Hovers the first hit of a canvas whose tip (or act) matches pred (JS, h => bool); reads the tooltip."""
            cid, cw, ch = CANVAS[where]
            pos = await pg.evaluate("([cid,cw,ch,where,pred])=>{const hs=window.__lnTips.hits()[where]; const f=eval(pred); const h=[...hs].reverse().find(f); if(!h) return null; const r=document.getElementById(cid).getBoundingClientRect(); return {x:r.left+(h.x+h.w/2)/cw*r.width, y:r.top+(h.y+h.h/2)/ch*r.height}}", [cid, cw, ch, where, pred])
            if not pos: check(False, f'{name}: no hit for {pred}'); return None
            await pg.mouse.move(pos['x'] + 3, pos['y'] + 1); await pg.wait_for_timeout(120); await pg.mouse.move(pos['x'], pos['y']); await pg.wait_for_timeout(350)
            t = await pg.evaluate("()=>window.__lnTips.now()")
            tip = t['rpg'] or t['real']
            if not tip: check(False, f'{name}: no tooltip (key {t["key"][:60]!r})'); return None
            lines = [l[1] for l in tip['lines']]
            title = (tip.get('title') or next((l[1] for l in tip['lines'] if l[0].startswith('h')), None))
            text = ' / '.join(([title] if tip.get('title') else []) + lines)
            print(f'  {name:12} {text}')
            check(bool(title), f'{name}: has a title ({title})')
            bad = JARGON.findall(text)
            check(not bad, f'{name}: no jargon {bad}')
            if want: check(all(w in text for w in want), f'{name}: says {want}')
            x0, y0 = max(0, int(pos['x']) - 330), max(0, int(pos['y']) - 200)
            path = f'test/shots/tip_{name}.png'
            await pg.screenshot(path=path, clip={'x': x0, 'y': y0, 'width': min(660, 1280 - x0), 'height': min(400, 720 - y0)}); shots.append((name, path))
            return text

        await pg.add_init_script('window.__lnDay = 5'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(1500)
        await pg.click('#skipIntro'); await pg.wait_for_timeout(2000)
        await ev("(g.realLifeOff = true, n.curioPlan = [], g.tutOff = true, g.gold = 180, g.mats = 9, g.checkpoints = [1, 6], g.record = 7, 0)")
        await pg.wait_for_timeout(300)
        # ---- town
        await hover('descend', 'panel', "h=>h.act==='portal'", ['4 minutes', 'unbanked (lost if the party dies)'])
        await hover('startfloor', 'panel', "h=>h.act==='pickFloor'", ['boss'])
        await hover('build', 'panel', "h=>h.act==='build'", ['Costs', 'gold', 'Souls'])
        await hover('goldtown', 'panel', "h=>/^Gold/.test(h.tip)", ['Merchant'])
        await hover('souls', 'panel', "h=>/^Souls/.test(h.tip)", ['keep them'])
        await hover('record', 'panel', "h=>/^Record/.test(h.tip)")
        # ---- the dungeon, carrying gold and an item
        await pg.evaluate(GO, 'portal')
        await until("n.location==='dungeon' && n.phase==='walk' && !n.entry", 10)
        await ev("(n.phase='mapChoice', 0)"); await pg.evaluate(GO, 'dbgEpic'); await pg.evaluate(GO, 'dbgMap'); await ev("(n.phase='walk', g.bag.forEach(e=>{if(e.kind==='item') e.item.identified=true}), 0)")
        await ev("(n.pack=null, n.enemies=[], n.reserve=[], n.phaseT=-60, n.run.gold=45, g.bag.forEach(e=>e.run=true), n.run.blessings.push('moonwell'), n.floorGold=[{id:1,x:205,amount:9,t:0}], n.linger=99, 0)")
        await pg.wait_for_timeout(300)
        await hover('goldrun', 'panel', "h=>/^Gold/.test(h.tip)", ['Unbanked: 45 (lost if the party dies)', 'town portal'])
        await hover('blessing', 'live', "h=>/^Moonwater/.test(h.tip)", ['You get', 'The price', 'run'])
        await hover('flow', 'live', "h=>/^Flow/.test(h.tip)", ['x3'])
        await hover('stake', 'live', "h=>/^Unbanked/.test(h.tip)", ['Lost if the party dies', 'floor map'])   # #258: the corner's stake line
        check(not await pg.evaluate("()=>window.__lnTips.hits().live.some(h=>h.act==='toTown')"), 'no town portal on the floor (#258)')
        await hover('skill', 'live', "h=>/^skill:\\d+:2$/.test(h.tip)")
        await pg.evaluate(GO, 'dbgFloor'); await pg.wait_for_timeout(600)   # the portal is on the floor map (#258)
        await hover('portal', 'live', "h=>h.act==='toTown'", ['4 minutes', 'Unbanked now (lost if the party dies)', 'banks them', 'floor 1', 'blessings', 'between floors'])
        await hover('item', 'panel', "h=>/^bag:/.test(h.tip) && window.__lootnight.S.g.bag.find(e=>'bag:'+e.id===h.tip)?.kind==='item'", ['Unbanked', 'power'])
        await hover('map', 'panel', "h=>/^bag:/.test(h.tip) && window.__lootnight.S.g.bag.find(e=>'bag:'+e.id===h.tip)?.kind==='map'", ['adds this path'])
        await hover('autosalvage', 'panel', "h=>h.tip==='autosalvage'", ['Souls'])
        await hover('trash', 'panel', "h=>h.tip==='trash'", ['for good'])
        await hover('hero', 'panel', "h=>/^hero:/.test(h.tip)", ['Drag him onto another hero'])   # the formation's words (#318)
        # a curio's choices (the Moonwell)
        await ev("(n.curio={id:'moonwell', stage:'ask', t:20, max:20}, n.curioAt={id:'moonwell', x:200}, n.phase='curio', 0)"); await pg.wait_for_timeout(300)
        await hover('curio', 'live', "h=>h.act==='curio' && h.arg==='moonwell'", ['You get', 'Flow drops'])
        await ev("(n.curio={id:'strongbox', stage:'ask', t:20, max:20}, n.curioAt={id:'strongbox', x:200}, 0)"); await pg.wait_for_timeout(300)
        await hover('curiopick', 'live', "h=>h.act==='curio' && h.arg==='pick'", ['Excel'])
        await ev("(n.curio=null, n.curioAt=null, n.phase='walk', 0)")
        # ---- the desk's tray: Sleep before and after 23:00 (here, mid-run), the clock, the wallet
        await ev("(n.clock = 22*60, 0)"); await pg.wait_for_timeout(500)
        await hover('sleepearly', 'desk', "h=>h.act==='sleep'", ['23:00'])
        await ev("(n.clock = 23*60+30, 0)"); await pg.wait_for_timeout(500)
        await hover('sleep', 'desk', "h=>h.act==='sleep'", ['Ends tonight', 'Banks this run', 'less tired'])
        await hover('clock', 'desk', "h=>h.tip==='clock'", ['dungeon'])
        await hover('wallet', 'desk', "h=>h.tip==='wallet'", ['Shop'])
        await hover('music', 'desk', "h=>h.act==='music'")
        await ev("(n.tired = 55, 0)"); await pg.wait_for_timeout(500)
        await hover('tired', 'desk', "h=>h.tip==='tired'", ['Goblin Fuel'])
        await hover('zone', 'desk', "h=>h.tip==='zone'", ['headset'])
        await hover('phone', 'desk', "h=>h.act==='phone'", ['Do Not Disturb'])
        await hover('excel', 'desk', "h=>h.tip==='tab:excel'", ['Tab'])
        await hover('drink', 'desk', "h=>h.tip==='drink'", ['crash'])
        check(not errs, f'no page errors {errs[:1]}')
        await b.close()
    # a contact sheet
    ims = [Image.open(p) for _, p in shots]
    if ims:
        cols, tw, th = 4, 330, 200
        sheet = Image.new('RGB', (cols * tw, ((len(ims) + cols - 1) // cols) * th), (20, 16, 28))
        for k, im in enumerate(ims): im.thumbnail((tw, th)); sheet.paste(im, ((k % cols) * tw, (k // cols) * th))
        sheet.save('test/shots/tips_plain.png')
    print('FAILS: ' + str(fails) if fails else 'all ok')
asyncio.run(main())
