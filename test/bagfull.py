# A full bag the player can see (#477) in Chrome at x2 and x3, with real clicks and keys; stills in test/shots/bagfull/:
# - the status row: "Bag full" next to other icons, over a boss winding up and over a curio card: crimson frame, "full", its tooltip under
#   the real mouse, nothing it must not cover; it goes the moment one slot frees; Excel in front: the row is not on screen;
# - a click on a drop (and Space) with a full bag: "Bag full" in crimson over the drop where its name stands, the drop stays, it ends;
#   with room in the bag: no crimson there;
# - the floor map: the words in crimson under the Flow line, clear of the portal plate, the cards and the path note; none with room;
# - town: the Merchant's gold dot while the bag is full, gone with one slot free; its tooltip's line.
# Run after `npm run build`; ZK=2 or 3 (both by default).
import asyncio, io, os, base64
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,pointerType:'mouse',button:0,clientX:1,clientY:1})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/bagfull'
CLEAR = "n.fuel={rush:0,crash:0,cans:0,billTired:0,billCrash:0};n.lastStand=0;n.taunt=0;n.ward=0;n.smoke=0;n.heist=0;n.sanctuary=0;n.frenzy=[];n.goodDog=0;n.guilt=0;n.sulk=0;n.headset=false;n.zone=0;n.tired=0;n.sharpEars=0;n.wired=false;n.partyBuffs=[];"
BOSS = ("n.floor=5; n.phase='battle'; n.phaseT=0; n.reserve=[]; n.pack=null; n.floorLoot=[]; n.juice=[]; n.curio=null;"
        "n.enemies=[{uid:7, defId:'bailiff', name:'The Gaoler', hp:9000, maxHp:9000, atk:1, armor:5, speed:0, atb:-1e9, aliveSec:5, stunned:0, boss:true, flash:0, slot:5, acts:9, wind:1.6, windMax:3, smashN:4}];"
        "n.bossSay={x:250,text:'You will rot down here with the rest.',t:0.5}; g.timeScale=0;")
CURIO = "n.enemies=[]; n.bossSay=null; n.phase='curio'; n.curio={id:'shrine',stage:'ask',t:5,max:7}; n.curioAt={id:'shrine',x:210,passed:false}; g.timeScale=0;"
FILL = "(()=>{ while (g.bag.length < g.bagSize) { const it = L.genItem(3); it.identified = true; it.locked = false; it.rarity = 'common'; g.bag.push({kind:'item', id: it.id, item: it}); } return g.bag.length })()"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def shot(pg):
    u = await pg.evaluate("()=>document.getElementById('rpgArea').toDataURL()")
    return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
def crimson(im, box):   # how many pixels in the box (grid px) are the crimson the page paints
    x0, y0, x1, y1 = box; c = 0
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b = im.getpixel((x, y))
            if r > 180 and g < 80 and b < 120: c += 1
    return c

async def run(b, K):
    cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K})
    await cx.add_init_script("window.__lnDay = 4; globalThis.__lnStatusDebug = 1; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false}))")
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    ev = lambda js: pg.evaluate(EV, js); go = lambda a: pg.evaluate(GO, a)
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose')
    await ev("g.realLifeOff = true; g.heroes.forEach(h => h.level = 6); n.tired = 0; n.note = null; g.tipsSeen.push('coach:loot','map'); 0")
    await go('portal')
    for _ in range(200):
        if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
        await pg.wait_for_timeout(100)
    r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
    at = lambda gx, gy: (r[0] + gx * r[2], r[1] + gy * r[2])
    placed = lambda: pg.evaluate("()=>globalThis.__lnStatusPlaced")
    save = lambda im, name: im.resize((im.width * K, im.height * K), Image.NEAREST).save(f'{OUT}/{name}_x{K}.png')
    BAGTIP = 'Bag full\nNew loot stays on the floor.\nGo home through the portal and sell what nobody wears.'

    # ---- the status row
    for scene, js in (('boss', BOSS), ('curio', CURIO)):
        await ev(f"(()=>{{ {js} {CLEAR} n.taunt=3; n.ward=4; n.smoke=2; n.fuel={rush:3,crash:0,cans:1,billTired:0,billCrash:0}; return 0 }})()"); await pg.wait_for_timeout(250)
        n0 = len(await placed()); check(not any(q['tip'] == BAGTIP for q in await placed()), f'x{K} {scene}: room in the bag: no entry')
        save(await shot(pg), f'row_{scene}_room')
        await ev(FILL); await pg.wait_for_timeout(250)
        P = await placed(); q = next((q for q in P if q['tip'] == BAGTIP), None)
        check(q is not None and len(P) == n0 + 1, f'x{K} {scene}: full bag: the entry joins the others ({n0} to {len(P)}), its tooltip is the spec\'s')
        keep = await pg.evaluate("()=>globalThis.__lnStatusKeep") + ([[82, 0, 200, 90]] if scene == 'curio' else [])
        bad = [k for k in keep if q and q['x'] - 1 < k[0] + k[2] and q['x'] + 14 > k[0] and q['y'] - 1 < k[1] + k[3] and q['y'] + 21 > k[1]]
        check(q is not None and not bad and q['x'] + 13 <= 334 and (scene != 'curio' or q['x'] >= 284), f'x{K} {scene}: it covers no card, label or bubble')
        if q:
            await pg.mouse.move(*at(q['x'] + 6.5, q['y'] + 6.5)); await pg.wait_for_timeout(120)
            t = await pg.evaluate("()=>{const t=window.__lnTips.now().rpg; return t ? t.lines.map(l => l[1]).join('\\n') : null}")
            check(t == BAGTIP, f'x{K} {scene}: the real mouse on it shows the tooltip ({t!r:.60})')
            save(await shot(pg), f'row_{scene}_full_tip')
            await pg.mouse.move(*at(160, 150)); await pg.wait_for_timeout(150)
        save(await shot(pg), f'row_{scene}_full')
        await ev("g.bag.pop(); 0"); await pg.wait_for_timeout(250)
        check(not any(q['tip'] == BAGTIP for q in await placed()), f'x{K} {scene}: one slot free: the entry is gone at once')
    # Excel in front: the row is not on screen (as every icon's)
    await ev(f"(()=>{{ {BOSS} {CLEAR} {FILL}; g.timeScale = 1; return 0 }})()"); await go('showExcel')
    for _ in range(50):
        if await ev("n.monitor === 'excel' && !n.switching"): break
        await pg.wait_for_timeout(100)
    shown = await pg.evaluate("""()=>{ for (let e = document.getElementById('rpgArea'); e; e = e.parentElement) { const s = getComputedStyle(e);
      if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false } return true }""")
    check(not shown, f'x{K}: Excel in front: the battle area, and the row, are not on screen')
    await go('showRpg')
    for _ in range(60):
        if await ev("n.monitor === 'rpg' && !n.switching"): break
        await pg.wait_for_timeout(100)
    check(await ev("n.monitor === 'rpg' && !n.switching"), f'x{K}: back on the RPG')
    await pg.wait_for_timeout(300)

    # ---- the fly-up
    await ev(f"(()=>{{ {BOSS} {CLEAR} n.enemies=[]; n.phase='walk'; g.timeScale=0; return 0 }})()")
    await ev("(()=>{ const it = L.genItem(4); it.rarity='rare'; it.identified=true; n.floorLoot=[{entry:{kind:'item', id:it.id, item:it}, x:170, t:5}]; return 0 })()")
    await pg.wait_for_timeout(250)
    box = (120, 30, 230, 150)
    base = await shot(pg); save(base, 'drop_room')
    await ev("g.bag.length = 0; 0")
    await ev(FILL); await pg.wait_for_timeout(100)
    id0 = await ev("n.floorLoot[0].entry.id")
    await ev("g.timeScale = 1; 0")
    h = await ev(f"(L.tut.hits().live.find(x => x.act === 'lootTake' && x.arg === '{id0}') || null)")
    check(h is not None, f'x{K}: the drop has its click area')
    if h: await pg.mouse.click(*(await pg.evaluate("h=>{const e=document.getElementById('rpgArea').getBoundingClientRect(); return [e.left+(h.x+h.w/2)/334*e.width, e.top+(h.y+h.h/2)/232*e.height]}", h)))
    await pg.wait_for_timeout(250)
    check(await ev("n.floorLoot.length === 1 && !!n.bagNopeFly"), f'x{K}: a click on a drop with a full bag: the drop stays, the fly-up starts')
    im = await shot(pg); save(im, 'drop_refused_click')
    # crimson in the strip over the drop's name, which the room case does not have there
    check(crimson(im, (140, 70, 200, 100)) > crimson(base, (140, 70, 200, 100)) + 12, f'x{K}: "Bag full" is drawn in crimson over the drop ({crimson(im, (140, 70, 200, 100))} px against {crimson(base, (140, 70, 200, 100))})')
    await pg.wait_for_timeout(1200)
    check(await ev("!n.bagNopeFly && n.floorLoot.length === 1"), f'x{K}: it ends by itself; the drop is still there')
    await pg.keyboard.press('Space'); await pg.wait_for_timeout(250)
    check(await ev("!!n.bagNopeFly && n.floorLoot.length === 1"), f'x{K}: Space with a full bag: the same')
    save(await shot(pg), 'drop_refused_space')
    await ev("g.timeScale = 0; 0")

    # ---- the floor map
    await ev("g.bag.length = 0; g.timeScale = 1; 0"); await go('dbgFloor')
    for _ in range(80):
        if await ev("n.phase === 'mapChoice' && !!n.paths"): break
        await pg.wait_for_timeout(150)
    await ev("g.timeScale = 0; n.mapAway = 0; 0")
    async def map_shot(name):
        await pg.wait_for_timeout(350)
        im = await shot(pg); save(im, name); return im
    await ev("g.bag.length = 0; 0"); room = await map_shot('map_room')
    await ev(FILL); full = await map_shot('map_full')
    check(crimson(full, (18, 26, 70, 38)) > crimson(room, (18, 26, 70, 38)) + 10, f'x{K}: the floor map: "Bag full" in crimson under the Flow line')
    # the new crimson: where "Bag full" is. Its box must sit clear of the plate, the path note, the cards and the foot line (the map breathes:
    # a light flicker moves single pixels everywhere, so the check is on the crimson that appeared, not on every pixel)
    def reds(im): return {(x, y) for y in range(232) for x in range(334) if (lambda c: c[0] > 180 and c[1] < 80 and c[2] < 120)(im.getpixel((x, y)))}
    allnew = reds(full) - reds(room)   # (the red ring round "you are here" turns by itself, so look at the strip under the header only)
    new = {p for p in allnew if p[1] < 60 and p[0] < 200}; right = {p for p in allnew if p[1] < 100 and p[0] >= 200}
    xs = [p[0] for p in new]; ys = [p[1] for p in new]
    check(not right and new and min(xs) >= 18 and max(xs) <= 70 and min(ys) >= 27 and max(ys) <= 37, f'x{K}: the new crimson is one small box under Flow, clear of the plate, the note, the cards and the foot line ({(min(xs), min(ys), max(xs), max(ys)) if new else None})')
    await pg.mouse.move(*at(30, 31)); await pg.wait_for_timeout(150)
    t = await pg.evaluate("()=>{const t=window.__lnTips.now().rpg; return t ? t.lines.map(l => l[1]).join('\\n') : null}")
    check(t == BAGTIP, f'x{K}: the real mouse on the words shows the same tooltip')

    # ---- town
    await pg.mouse.move(*at(160, 150))
    hp = await ev("(L.tut.hits().live.find(x => x.act === 'toTown') || null)")
    check(hp is not None, f'x{K}: the portal plate is there to click')
    await pg.mouse.click(*(await pg.evaluate("h=>{const e=document.getElementById('rpgArea').getBoundingClientRect(); return [e.left+(h.x+h.w/2)/334*e.width, e.top+(h.y+h.h/2)/232*e.height]}", hp)))
    await ev("g.timeScale = 1; 0")
    for _ in range(120):
        if await ev("n.location === 'town'"): break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(1500)
    await ev("n.runCard = null; 0")   # the run card's OK (act runCardOk), so the still is the town
    await pg.mouse.move(*at(167, 215)); await pg.wait_for_timeout(1200)
    await ev("g.bag.length = 0; 0"); await pg.wait_for_timeout(300); tr = await shot(pg); save(tr, 'town_room')
    await ev(FILL); await pg.wait_for_timeout(300); tf = await shot(pg); save(tf, 'town_full')
    diff = [(x, y) for y in range(232) for x in range(334) if tr.getpixel((x, y)) != tf.getpixel((x, y)) and abs(sum(tr.getpixel((x, y))) - sum(tf.getpixel((x, y)))) > 24]
    xs = [p[0] for p in diff]; ys = [p[1] for p in diff]
    # the town breathes (lights, the crowd): the dot is the gold run in the merchant's column (x 65 to 117 in the town)
    gold = [(x, y) for (x, y) in diff if 60 <= x <= 120 and y < 90]
    check(len(gold) >= 3, f'x{K}: the Merchant has a mark while the bag is full ({len(gold)} px changed round his sign)')
    await ev("g.bag.pop(); 0"); await pg.wait_for_timeout(300); t2 = await shot(pg)
    gone = [(x, y) for (x, y) in gold if abs(sum(t2.getpixel((x, y))) - sum(tf.getpixel((x, y)))) > 24]
    check(len(gone) >= 3, f'x{K}: one slot free: the mark goes at once')
    check(not errs, f'x{K}: no page errors {errs[:2]}')
    await cx.close()

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for K in ([int(os.environ['ZK'])] if os.environ.get('ZK') else [2, 3]): await run(b, K)
        await b.close()
    print(f'{len(fails)} FAILED' if fails else 'PASS')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
