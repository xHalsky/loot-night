# The equip payoff (#303, claude/loot-night-hint-first.md §3): an upgrade put on flashes his sprite gold (2 frames), counts
# his ◆ up with a green ▲, and the save's first one raises "+N" over him; in town his card's portrait is framed gold; a
# downgrade shows none of it. Stills (a fight, town; before and after) and a GIF go to test/shots/ and docs/review/hint-first/.
# The payoff's clock is held (__lnEquipFx.clock) so each moment is drawn exactly. Run after `npm run build`.
import asyncio, os, io, base64
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what); (None if ok else fails.append(what))
async def grid(pg):
    s = await pg.evaluate("()=>{const s=__lnScale(); return {k:s.k, png:s.backing()}}")
    k = s['k']; back = np.asarray(Image.open(io.BytesIO(base64.b64decode(s['png'].split(',')[1]))).convert('RGB'))
    return back.reshape(360, k, 640, k, 3)[:, 0, :, 0, :].astype('uint8')
RING = "(ilvl, r) => { const it = L.genItem(ilvl); it.slot = 'ring'; it.cls = undefined; it.identified = true; it.rarity = ['common','uncommon','rare','epic','legendary'][r]; g.bag.push({ kind: 'item', id: it.id, item: it }); return it.id; }"
async def frame_at(pg, t):
    await pg.evaluate("t=>window.__lnEquipFx.clock(t)", t); await pg.wait_for_timeout(90); return await grid(pg)
async def main():
    os.makedirs('test/shots', exist_ok=True); os.makedirs('docs/review/hint-first', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(300)
        await ev("g.realLifeOff = true; g.timeScale = 1; 0"); await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
        for _ in range(80):
            if await ev("n.phase") == 'battle': break
            await pg.wait_for_timeout(150)
        await ev("g.timeScale = 0; g.heroes.forEach(h => { h.hp = 9999; }); 0")
        hero = await ev("n.heroTab = 0; 0")
        # ---- an upgrade, in the fight: the save's first
        await pg.evaluate("t=>window.__lnEquipFx.clock(t)", 100.0)
        before = await grid(pg); Image.fromarray(before).save('test/shots/equipfx_fight_before.png')
        rid = await pg.evaluate("([R]) => { const L=window.__lootnight, S=L.S, g=S.g; return eval(R)(12, 3); }", [RING])
        p0 = await ev("L.S.g.heroes[0] && 0")
        await ev(f"n.selected = '{rid}'; 0"); await pg.evaluate(GO, 'equip|0'); await pg.wait_for_timeout(60)
        fx = await pg.evaluate("()=>window.__lnEquipFx.list()")
        check(len(fx) == 1 and fx[0]['to'] > fx[0]['from'] and fx[0]['plus'], f"an upgrade: a payoff for him, power {fx[0]['from'] if fx else '?'} -> {fx[0]['to'] if fx else '?'}, the save's first (+N)")
        at0 = fx[0]['at'] if fx else 100.0
        frames = []
        for dt in [0.0, 0.033, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0, 1.1]:
            frames.append(await frame_at(pg, at0 + dt))
        f0 = frames[0]
        GOLD = np.array([0xf4, 0xb8, 0x41])
        gold_px = lambda a: int((np.abs(a[60:180, 157:300].astype(int) - GOLD).sum(axis=2) < 40).sum())
        check(gold_px(f0) > gold_px(frames[3]) + 30, f'his sprite flashes gold in the first frames ({gold_px(f0)} gold px, {gold_px(frames[3])} at 0.2 s)')
        Image.fromarray(f0).save('test/shots/equipfx_fight_flash.png'); Image.fromarray(frames[3]).save('test/shots/equipfx_fight_count.png')
        Image.fromarray(frames[7]).save('test/shots/equipfx_fight_after.png')
        gif = [Image.fromarray(f[0:240, 150:640]).resize((980, 480), Image.NEAREST) for f in frames]
        gif[0].save('docs/review/hint-first/equip_payoff_fight.gif', save_all=True, append_images=gif[1:], duration=[33, 67, 100, 100, 100, 100, 100, 100, 200, 200, 600], loop=0)
        # ---- a downgrade: nothing
        wid = await pg.evaluate("([R]) => { const L=window.__lootnight, S=L.S, g=S.g; return eval(R)(1, 0); }", [RING])
        await pg.evaluate("t=>window.__lnEquipFx.clock(t)", at0 + 5)
        await ev(f"n.selected = '{wid}'; 0"); await pg.evaluate(GO, 'equip|0'); await pg.wait_for_timeout(60)
        check(len(await pg.evaluate("()=>window.__lnEquipFx.list()")) == 0, 'a downgrade: no flash, no count (the number just changes)')
        check(await ev("g.heroes[0].gear.ring && g.heroes[0].gear.ring.id") == wid, '...and it did go on')
        # ---- in town: the card's portrait framed gold, the ◆ counting; a second upgrade: no "+N" (the first only)
        await ev("g.timeScale = 1; 0"); await pg.evaluate(GO, 'dbgFloor')
        for _ in range(60):
            if await ev("n.phase") == 'mapChoice': break
            await pg.wait_for_timeout(150)
        await pg.evaluate(GO, 'toTown'); await pg.wait_for_timeout(1500)
        for _ in range(60):
            if await ev("n.location") == 'town': break
            await pg.wait_for_timeout(150)
        check(await ev("n.location") == 'town', 'in town')
        await pg.evaluate(GO, 'townTab|inventory'); await ev("g.timeScale = 0; 0"); await pg.evaluate("t=>window.__lnEquipFx.clock(t)", 300.0)
        tb = await grid(pg); Image.fromarray(tb).save('test/shots/equipfx_town_before.png')
        rid2 = await pg.evaluate("([R]) => { const L=window.__lootnight, S=L.S, g=S.g; return eval(R)(20, 4); }", [RING])
        await ev(f"n.selected = '{rid2}'; 0"); await pg.evaluate(GO, 'equip|0'); await pg.wait_for_timeout(60)
        fx = await pg.evaluate("()=>window.__lnEquipFx.list()")
        check(len(fx) == 1 and not fx[0]['plus'], 'a second upgrade: the flash and the count, no "+N" (the save\'s first only)')
        at1 = fx[0]['at'] if fx else 300.0
        tf = [await frame_at(pg, at1 + d) for d in [0.0, 0.1, 0.25, 0.4, 0.6]]
        panel = lambda a: a[8:240, 491:631]
        frame_gold = int((np.abs(panel(tf[0]).astype(int) - GOLD).sum(axis=2) < 40).sum()) - int((np.abs(panel(tf[4]).astype(int) - GOLD).sum(axis=2) < 40).sum())
        check(frame_gold > 20, f'in town: his card\'s portrait framed gold ({frame_gold} more gold px in the panel)')
        Image.fromarray(tf[0]).save('test/shots/equipfx_town_flash.png'); Image.fromarray(tf[2]).save('test/shots/equipfx_town_count.png'); Image.fromarray(tf[4]).save('test/shots/equipfx_town_after.png')
        gif = [Image.fromarray(f[0:240, 480:640]).resize((480, 720), Image.NEAREST) for f in tf]
        gif[0].save('docs/review/hint-first/equip_payoff_town.gif', save_all=True, append_images=gif[1:], duration=[100, 150, 150, 200, 700], loop=0)
        await pg.evaluate("()=>window.__lnEquipFx.clock(null)")
        await b.close()
    print('PASS' if not fails else f'FAILS {fails}')
asyncio.run(main())
