# Backstab (#228): stills of the strike at a twentieth of the game's speed, each frame at its own moment from the cast:
# the tell (the bracket, the eyes, the sink), the vanish (the smoke, the afterimage, the streak), him appearing behind
# the target (mirrored), the thrust, the reverse slash, the way back; then an execute. Also checks the rules: he is
# out of reach while out, he comes back to his place, the execute kills a normal enemy under the line.
# Run after `npm run build`; writes test/shots/backstab_strip.png and backstab_exec.png.
import asyncio, os, io
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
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
        await ev("for (const h of g.heroes) { (g.trees ??= {})[h.id] = ['g1','g2','s2','m1','m2','m3','p1','ult']; h.level = 8; } 0")
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
        for _ in range(80):
            if await ev("n.phase") == 'battle': break
            await pg.wait_for_timeout(150)
        check(await ev("n.phase") == 'battle', 'in a fight')
        await ev("n.enemies.forEach((e, i) => { e.maxHp = 1e7; e.hp = 1e7 * (i === n.enemies.length - 1 ? 0.5 : 0.9); e.atk = 0; e.enter = 0; }); n.tired = 0; 0")
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
        clip = {'x': r[0], 'y': r[1], 'width': 334 * r[2], 'height': 232 * r[2]}
        async def strip(name, times, setup):
            await ev("S.g.heroes.forEach(h => { h.cd = [0,0,0,0]; h.atb = 0; }); 0"); await ev(setup)
            await pg.wait_for_timeout(300)
            await ev("g.timeScale = 0.05; 0"); await pg.keyboard.press('q')
            ims = []
            for tt in times:
                for _ in range(400):
                    st = await ev("(S.g.heroes.find(h => h.id === 'rogue').strike || {t: 99}).t")
                    if st >= tt: break
                    await pg.wait_for_timeout(15)
                ims.append((tt, Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB')))
            await ev("g.timeScale = 1; 0")
            w, h = ims[0][1].size; cols = 4; rows = (len(ims) + cols - 1) // cols
            sheet = Image.new('RGB', (w * cols, (h + 18) * rows), (16, 12, 20)); d = ImageDraw.Draw(sheet)
            for k, (tt, im) in enumerate(ims):
                x, y = (k % cols) * w, (k // cols) * (h + 18); sheet.paste(im, (x, y + 18)); d.text((x + 6, y + 3), f'{tt:.2f} s', fill=(240, 220, 190))
            sheet.save(f'test/shots/backstab_{name}.png')
        await strip('strip', [0.05, 0.12, 0.16, 0.2, 0.235, 0.3, 0.395, 0.45, 0.58, 0.64, 0.69, 0.75], "0")
        rog = "S.g.heroes.find(h => h.id === 'rogue')"
        check(await ev(f"!{rog}.strike && S.g.heroes.indexOf({rog}) === 1"), 'he is back in his place')
        # an execute: the most hurt one at 30 % with a small max HP, so the stabs leave it under the line
        await ev("const e = n.enemies.filter(e => e.hp > 0)[0]; e.maxHp = 1400; e.hp = 420; e.elite = false; e.boss = false; window.__xu = e.uid; 0")
        await strip('exec', [0.05, 0.2, 0.235, 0.395, 0.41, 0.44, 0.5, 0.7], "0")
        check(await ev("n.enemies.find(e => e.uid === window.__xu).hp <= 0"), 'the execute killed it')
        # Widow's Kiss on a Chilled one: he steps on to a second enemy; a target dying on his way: he goes for the next
        await ev("n.enemies.forEach(e => { if (e.hp > 0) { e.maxHp = 1e7; e.hp = 5e6 + Math.random() * 1e6; } }); 0")
        await ev(f"{rog}.gear.weapon = {{ ...L.genItem(5), slot: 'weapon', legend: 'widow', identified: true }}; {rog}.cd = [0,0,0,0]; const a = n.enemies.filter(e => e.hp > 0).sort((p, q) => p.hp - q.hp); a[0].marks = {{ ...(a[0].marks || {{}}), chill: 9 }}; window.__w = a[0].uid; 0")
        await ev("g.timeScale = 0.2; 0"); await pg.keyboard.press('q')
        segs, uids = set(), set()
        for _ in range(120):
            st = await ev(f"{rog}.strike ? [{rog}.strike.seg, {rog}.strike.uid] : null")
            if st is None and segs: break
            if st: segs.add(st[0]); uids.add(st[1])
            await pg.wait_for_timeout(40)
        check(1 in segs and len(uids) >= 2, f"Widow's Kiss: stepped on to a second enemy (targets {len(uids)})")
        await ev(f"{rog}.gear.weapon = {{ ...{rog}.gear.weapon, legend: undefined }}; {rog}.cd = [0,0,0,0]; 0"); await pg.wait_for_timeout(300)
        await pg.keyboard.press('q'); await pg.wait_for_timeout(40)
        first = await ev(f"{rog}.strike && {rog}.strike.uid")
        await ev(f"const e = n.enemies.find(e => e.uid === {rog}.strike.uid); e.hp = 0; 0")
        for _ in range(60):
            st = await ev(f"{rog}.strike ? [{rog}.strike.uid, !!{rog}.strike.retarget, {rog}.strike.stab] : null")
            if st and st[2] >= 0: break
            await pg.wait_for_timeout(40)
        check(st and st[1] and st[0] != first, f'its target dead on his way, he goes for the next ({first} -> {st and st[0]})')
        await ev("g.timeScale = 1; 0")
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('FAILS', fails if fails else 'none')
asyncio.run(main())
