# Loot by hand (#189): a click on a drop's pillar takes it (the name over it on hover, in its rarity colour), it flies
# to the bag with its rarity's sparks; the click area is generous (#190); Space takes the oldest; a common at the left
# edge gutters out; a rare stops in front of the party and holds
# the walk (the bar under it, the taskbar's button lit with its bar); Light Fingers I takes commons by himself.
# Run after `npm run build`; shoots test/pickup_*.png.
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        errs = []
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.on('pageerror', lambda e: errs.append(str(e)))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 1; window.__lnTutorials = false')   # the sweep (#505): Excel by Tab is Tuesday's (Monday's allowance, the stage layouts)
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'howtoClose')
        await ev("g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0")
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
        X = lambda gx: r[0] + gx * r[2]; Y = lambda gy: r[1] + gy * r[2]
        shot = lambda path, y0=0, h=232, w=474: pg.screenshot(path=path, clip={'x': r[0], 'y': r[1] + y0 * r[2], 'width': w * r[2], 'height': h * r[2]})
        # 1. a drop of each rarity, the walk held still (a curio's stop) so they stay put
        await ev("n.phase = 'curio'; n.curio = null; n.floorLoot = []; n.enemies = []; n.pack = null; 0")
        ids = []
        for k, x in enumerate([110, 150, 190, 230, 270]): ids.append(await ev(f"L.loot.drop({k}, {x})"))
        await pg.mouse.move(X(230), Y(150)); await pg.wait_for_timeout(400)
        check(await ev(f"n.floorLoot.length === 5"), 'five drops on the floor, nobody walks to them')
        await shot('test/pickup_pillars.png', 60, 172, 334)
        # 2. a click on the epic's pillar, high up, takes it: it flies to the bag
        bag0 = await ev("g.bag.length")
        await pg.mouse.click(X(230 + 12), Y(140)); await pg.wait_for_timeout(260)   # 12 px off the pillar: generous (#190)
        check(await ev(f"!n.floorLoot.some(l => l.entry.id === '{ids[3]}') && n.lootFlights.length === 1"), 'a click 12 px off the pillar takes it: in the air')
        await shot('test/pickup_flight.png', 60, 172)
        await pg.wait_for_timeout(700)
        check(await ev(f"g.bag.length === {bag0} + 1 && g.bag.some(e => e.id === '{ids[3]}') && n.fresh.some(f => f.id === '{ids[3]}')"), '...it lands in the bag with the yellow outline')
        # 3. Space takes the oldest (leftmost), held: one every 0.15 s
        await pg.keyboard.down(' '); await pg.wait_for_timeout(380); await pg.keyboard.up(' ')
        left = await ev("n.floorLoot.map(l => l.entry.id)")
        check(left == [ids[4]] or left == [], f'held Space took the leftmost ones a beat apart (left: {len(left)})')
        await pg.wait_for_timeout(900)
        # 4. a full bag: nuh-uh, the drop stays
        await ev("while (g.bag.length < g.bagSize) g.bag.push({ ...g.bag[0], id: 'pad' + g.bag.length }); n.floorLoot = []; 0")
        fid = await ev("L.loot.drop(2, 200)"); await pg.wait_for_timeout(250)
        await pg.mouse.click(X(200), Y(170)); await pg.wait_for_timeout(120)
        st = await ev(f"[n.floorLoot.some(l => l.entry.id === '{fid}'), n.bagNope, g.bag.length, g.bagSize, n.lootFlights.length]")
        check(st[0] and st[1] > 0, f'a full bag: the nuh-uh, the drop stays on the floor {st}')
        await shot('test/pickup_full.png')
        await ev("g.bag = g.bag.filter(e => !e.id.startsWith('pad')); n.floorLoot = []; 0")
        # 5. the walk: a common at the left edge gutters out, a rare stops in front of the party and holds the walk
        await ev("n.phase = 'walk'; n.phaseT = 0; n.linger = 0; n.curioPlan = []; 0")
        c = await ev(f"L.loot.drop(0, 40)"); rr = await ev(f"L.loot.drop(2, 190)")
        await pg.wait_for_timeout(1500)
        check(await ev(f"!n.floorLoot.some(l => l.entry.id === '{c}') && !g.bag.some(e => e.id === '{c}')"), 'a common at the left edge is lost')
        check(await ev(f"!!n.floorLoot.find(l => l.entry.id === '{rr}')?.hold && n.floorLoot.find(l => l.entry.id === '{rr}').x === 162"), 'a rare stops in front of the front hero and holds the walk')
        s0 = await ev("n.walkScroll"); await pg.wait_for_timeout(500)
        check(await ev(f"n.walkScroll === {s0}"), '...the floor stands still')
        await pg.wait_for_timeout(5200)
        await shot('test/pickup_hold.png', 0, 232, 334)
        await pg.screenshot(path='test/pickup_taskbar.png')
        check(await ev("JSON.stringify(n.floorLoot.find(l => l.hold).hold.left < 3)") == 'true', '...its time drains (the last 3 s: it breaks up)')
        await pg.keyboard.press(' '); await pg.wait_for_timeout(100)
        check(await ev("!n.floorLoot.length && n.lootFlights.length === 1"), 'Space takes it in time')
        await pg.wait_for_timeout(800)
        check(await ev("n.walkScroll") > s0, '...and the walk resumes')
        # 6. a legendary left at the edge, the player in Excel: the taskbar lights, it sinks
        await ev("n.phase = 'walk'; 0"); lg = await ev("L.loot.drop(4, 160)")
        await pg.keyboard.press('Tab'); await pg.wait_for_timeout(2500)
        mon = await ev("[n.monitor, !!n.switching, g.paused, n.pre, !!n.game, n.location, n.phase]"); check(mon[0] == 'excel', f'in Excel {mon}')
        await pg.screenshot(path='test/pickup_excel.png')
        await pg.wait_for_timeout(19500)
        check(await ev(f"!n.floorLoot.length && n.toasts.some(t => t.text.startsWith('Lost: '))"), 'the legendary sinks when its time runs out: "Lost: [name]."')
        await pg.keyboard.press('Tab'); await pg.wait_for_timeout(1200)
        # 7. Light Fingers I: commons fly by themselves; a rare does not
        await ev("(g.trees ??= {}).rogue = ['g1', 'lf1']; n.phase = 'curio'; n.floorLoot = []; 0")
        lc = await ev("L.loot.drop(0, 160)"); lr = await ev("L.loot.drop(2, 200)")
        await pg.wait_for_timeout(1100)
        check(await ev(f"g.bag.some(e => e.id === '{lc}') && n.floorLoot.some(l => l.entry.id === '{lr}')"), 'Light Fingers I: the common flew to the bag, the rare waits for a click')
        await ev("n.townTab = 'tree'; n.treeHero = 'rogue'; 0")
        await b.close()
        check(not errs, 'no page errors ' + ' / '.join(errs[:2]))
    print('PASS' if not fails else f'{len(fails)} FAILED')
asyncio.run(main())
