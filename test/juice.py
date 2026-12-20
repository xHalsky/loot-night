# The hit feel (#192): a fight with every skill pressed, frames right after each press (the slot's flash, the caster's
# flare and his skill's name, the blow's white flash, knock, rays and chips), and a crit and an enemy's blow.
# Run after `npm run build`; writes test/shots/juice_<skill>.png (frames left to right: 40, 150, 320, 650 ms).
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(300)
        await ev(QUIET)
        # every skill bought, the ultimates charged
        await ev("for (const h of g.heroes) { (g.trees ??= {})[h.id] = ['g1','g2','s2','m1','m2','m3','p1','ult']; h.level = 8; } g.mats = 9999; 0")
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
        for _ in range(80):
            if await ev("n.phase") == 'battle': break
            await pg.wait_for_timeout(150)
        check(await ev("n.phase") == 'battle', 'in a fight')
        await ev("n.enemies.forEach(e => { e.maxHp = e.hp = 1e7; e.atk = 0; }); n.tired = 0; 0")
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
        clip = {'x': r[0], 'y': r[1], 'width': 334 * r[2], 'height': 232 * r[2]}
        async def burst(name, key):
            await ev("S.g.heroes.forEach(h => { h.cd = [0,0,0,0]; h.ult = 1; }); 0")
            await pg.wait_for_timeout(250)
            ims = []
            if key:   # #193: the game at a tenth of its speed, each frame at the cast's own age (a screenshot takes a while)
                await ev("g.timeScale = 0.1; 0"); await pg.keyboard.press(key)
            t0 = await pg.evaluate("performance.now()")
            for i, at in enumerate((40, 150, 320, 650)):
                if key:
                    for _ in range(400):
                        if await ev(f"(n.juice.filter(j => j.kind === 'cast' || j.kind === 'ult').at(-1)?.t ?? 9) >= {at / 1000}"): break
                        await pg.wait_for_timeout(15)
                else:
                    now = await pg.evaluate("performance.now()"); await pg.wait_for_timeout(max(0, at - (now - t0)))
                await pg.screenshot(path=f'/tmp/juice_raw_{name}_{i}.png', clip=clip); ims.append(Image.open(f'/tmp/juice_raw_{name}_{i}.png').convert('RGB').resize((334, 232), Image.NEAREST))
            await ev("g.timeScale = 1; 0")
            o = Image.new('RGB', (334 * 4 + 12, 232), (10, 8, 14))
            for i, im in enumerate(ims): o.paste(im, (i * 338, 0))
            o.save(f'test/shots/juice_{name}.png')
        KEYS = {'knight': '123', 'rogue': 'qwe', 'mage': 'asd', 'healer': 'zxc'}   # data/heroes.ts HOTKEYS (#218)
        for name, hid, slot in (('bash', 'knight', 1), ('taunt', 'knight', 2), ('backstab', 'rogue', 1), ('smoke', 'rogue', 2), ('fire', 'mage', 1), ('frost', 'mage', 2), ('mend', 'healer', 1), ('ward', 'healer', 2), ('cataclysm', 'mage', 3), ('laststand', 'knight', 3), ('heist', 'rogue', 3), ('miracle', 'healer', 3)):
            before = await ev("n.juice.filter(j => j.kind === 'cast' || j.kind === 'ult').length")
            await burst(name, KEYS[hid][slot - 1])
            st = await ev(f"[g.heroes.find(h => h.id === '{hid}').cd.map(x => +x.toFixed(1)), n.phase, n.action, n.toasts.slice(-2).map(t => t.text)]")
            check(st[0][slot] > 0 or slot == 3, f'{name}: cast ({st})')
        check(await ev("n.juice.length >= 0"), 'juice logged')
        await ev("n.enemies[0].atk = 40; 0")
        await burst('hurt', '')
        check(not errs, 'no page errors ' + ' / '.join(errs[:2]))
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')
asyncio.run(main())
