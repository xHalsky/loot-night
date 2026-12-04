# Discard by dragging onto the fight, and the T key (#257): a common dragged to the fight is destroyed with a feed line and
# never lands on the floor; an epic or an unidentified item opens the confirm card and stays until Discard (T again too);
# Esc and Keep keep it; a locked item is refused; a drop over the party card or a gear slot still equips; no zone over the
# floor map or a curio; T on a hovered item follows the same rules. Writes test/shots/discard_*.png. Run after `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
# crimson-ish pixels on the battle canvas (the veil), sampled on a grid
VEIL = "()=>{const c=document.getElementById('rpgArea'), d=c.getContext('2d').getImageData(0,0,c.width,c.height).data; let n=0; for(let i=0;i<d.length;i+=4*7){ if(d[i]>d[i+1]+45&&d[i]>d[i+2]+20) n++; } return n}"
fails = []
def check(ok, msg): print(('ok   ' if ok else 'FAIL ') + msg); (None if ok else fails.append(msg))
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
        await ev("""g.realLifeOff=true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map');
          const mk=(id,slot,r,name,extra)=>({kind:'item',id,item:{id,name,slot,rarity:r,ilvl:4,affixes:[{stat:'atk',amount:9}],value:40,identified:true,...(extra||{})}});
          g.bag.push(mk('c1','ring','common','Plain Band'), mk('e1','trinket','epic','Gilded Charm'), mk('e2','trinket','epic','Silver Charm'), mk('lk','ring','rare','Locked Band',{locked:true}),
            mk('u1','ring','common','Strange Ring',{identified:false}), mk('c2','ring','uncommon','Fine Band'), mk('c3','ring','rare','Rare Band'), mk('c4','trinket','common','Old Charm'),
            mk('sw','weapon','rare','Iron Sword',{cls:'knight'}), {kind:'map',id:'mp',map:Object.keys(window.__lootnight.maps||{vault:1})[0]||'vault'});
          0""")
        await pg.wait_for_timeout(300)
        await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(1500)
        await ev("n.visit.nextAt=1e9; n.dog.next=1e9; n.phoneScript=[]; n.friendsLeft=0; n.heroTab=0; 0")
        sp = await pg.evaluate("()=>{const r=document.getElementById('spArea').getBoundingClientRect(); return [r.left,r.top,r.width/140]}")
        rp = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width,r.height]}")
        pat = lambda px, py: (sp[0] + px * sp[2], sp[1] + py * sp[2])
        cell = lambda k: (4 + 2 + (k % 6) * 22, 126 + (k // 6) * 22)
        centre = lambda k: pat(cell(k)[0] + 10, cell(k)[1] + 10)
        slot_of = lambda id: ev(f"g.bag.findIndex(e=>e.id==='{id}')")
        field = (rp[0] + rp[2] * 0.5, rp[1] + rp[3] * 0.45)
        bagn = lambda: ev("g.bag.length")
        feed = lambda: ev("n.log.filter(l=>/^Discarded/.test(l.text)).map(l=>l.text+'|'+l.color)")
        async def drag(id, to, shot=None, hold=False):
            k = await slot_of(id); x, y = centre(k)
            await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + 12, y - 10, steps=4); await pg.mouse.move(to[0], to[1], steps=10); await pg.wait_for_timeout(150)
            if shot: await pg.screenshot(path=shot)
            veil = await pg.evaluate(VEIL)
            if not hold: await pg.mouse.up(); await pg.wait_for_timeout(450)
            return veil
        # ---- a common dragged onto the fight is destroyed, with a feed line in its colour
        await pg.wait_for_timeout(300)
        quiet = await pg.evaluate(VEIL); n0 = await bagn(); fl0 = await ev("n.floorLoot.length")
        veil = await drag('c1', field, 'test/shots/discard_zone.png')
        check(veil > quiet + 20, f'the crimson veil shows while dragging ({quiet} -> {veil} sampled pixels)')
        check(await bagn() == n0 - 1 and not await ev("g.bag.some(e=>e.id==='c1')"), 'a common dragged to the fight is destroyed (the bag count drops)')
        f = await feed()
        check(any(l.startswith('Discarded: Plain Band.|#') for l in f), f'one feed line, in its colour: {f}')
        check(await ev("n.floorLoot.length") == fl0 and await ev("n.floorLoot.every(l=>!l.hold)"), 'it never lands on the floor and never starts a hold')
        after = await pg.evaluate(VEIL); check(after < veil / 5, f'the veil is gone when the drag ends ({after} against {veil})')
        # ---- an epic opens the confirm and does nothing until Discard
        n1 = await bagn()
        await drag('e1', field)
        check(await bagn() == n1 and await ev("n.discardAsk==='e1'"), 'an epic dragged to the fight opens the confirm; it stays in the bag')
        await pg.mouse.move(*pat(70, 60)); await pg.wait_for_timeout(250)
        await pg.screenshot(path='test/shots/discard_confirm.png', clip={'x': sp[0], 'y': sp[1], 'width': 140 * sp[2], 'height': 232 * sp[2]})
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
        check(await ev("n.discardAsk")==None and await bagn() == n1 and not await ev("g.paused"), 'Esc on the card is Keep (and does not pause)')
        await drag('e1', field); await pg.mouse.move(*pat(70, 60)); await pg.keyboard.press('t'); await pg.wait_for_timeout(250)
        check(await bagn() == n1 - 1 and not await ev("g.bag.some(e=>e.id==='e1')"), 'T again on the card discards it')
        check(any(l.startswith('Discarded: Gilded Charm.|') for l in await feed()), 'its feed line')
        # ---- unidentified asks even at common
        n2 = await bagn(); await drag('u1', field)
        check(await ev("n.discardAsk==='u1'") and await bagn() == n2, 'an unidentified item asks too')
        await ev("n.discardAsk=null; 0")
        # ---- locked: refused, no tint, it returns
        n3 = await bagn(); veil_l = await drag('lk', field, hold=True)
        check(veil_l < veil / 5, f'a locked item shows no zone ({veil_l} against {veil})')
        await pg.mouse.up(); await pg.wait_for_timeout(450)
        check(await bagn() == n3 and await ev("n.discardAsk")==None and await ev("g.bag.some(e=>e.id==='lk')"), 'a locked item is refused and returns')
        # ---- a map goes at once
        n4 = await bagn(); await drag('mp', field)
        check(await bagn() == n4 - 1, 'a map goes at once (no rarity)')
        # ---- over the party card and a gear slot it still equips
        await ev("n.heroTab=0; 0"); n5 = await bagn(); ki = await ev("g.heroes.findIndex(h=>h.id==='knight')")
        await drag('sw', pat(4 + ki * 34 + 11, 20))
        check(await ev("!!g.heroes[%d].gear.weapon && g.heroes[%d].gear.weapon.id==='sw'" % (ki, ki)), 'released over a party card, it still equips')
        # ---- no zone over the floor map or a curio's window
        n6 = await bagn(); await ev("n.paths=[]; 0"); await pg.wait_for_timeout(200)
        v = await drag('c2', field, hold=True); await pg.mouse.up(); await pg.wait_for_timeout(450)
        check(await bagn() == n6 and v < veil / 5, f'no zone on the floor-choice map: it returns ({v} against {veil})')
        await ev("n.paths=null; n.phase='curio'; 0"); await pg.wait_for_timeout(200)
        await drag('c2', field)
        check(await bagn() == n6, 'no zone at a curio: it returns')
        await ev("n.phase='walk'; 0"); await pg.wait_for_timeout(200)
        # ---- T on a hovered item
        k = await slot_of('c3'); await pg.mouse.move(*centre(k)); await pg.wait_for_timeout(250); n7 = await bagn()
        await pg.keyboard.press('t'); await pg.wait_for_timeout(250)
        check(await bagn() == n7 - 1 and not await ev("g.bag.some(e=>e.id==='c3')"), 'T on a hovered rare destroys it')
        k = await slot_of('e2'); await pg.mouse.move(*centre(k)); await pg.wait_for_timeout(250); n8 = await bagn()
        await pg.keyboard.press('t'); await pg.wait_for_timeout(250)
        check(await bagn() == n8 and await ev("n.discardAsk==='e2'"), 'T on a hovered epic opens the confirm')
        await pg.screenshot(path='test/shots/discard_t_confirm.png')
        await pg.get_by_text("x").first.count()
        await ev("n.discardAsk=null; 0")
        k = await slot_of('lk'); await pg.mouse.move(*centre(k)); await pg.wait_for_timeout(250)
        await pg.keyboard.press('t'); await pg.wait_for_timeout(250)
        check(await ev("g.bag.some(e=>e.id==='lk')") and await ev("n.discardAsk")==None, 'T on a locked item is refused')
        # ---- the BAG FULL card is open: dragging to the field does what clicking that bag item does (swap it for the new drop)
        await ev("n.dropPopup={entry:{kind:'item',id:'nw',item:{id:'nw',name:'New Drop',slot:'ring',rarity:'rare',ilvl:4,affixes:[{stat:'atk',amount:5}],value:10,identified:true}},t:8}; 0")
        await pg.wait_for_timeout(200); n10 = await bagn(); await drag('c2', field)
        check(await ev("n.dropPopup")==None and await ev("g.bag.some(e=>e.id==='nw')") and await bagn() == n10, 'with the BAG FULL card open the drag swaps the item for the new drop')
        # ---- the old ways are untouched: the trash can
        k = await slot_of('c4'); n9 = await bagn()
        tx, ty = pat(140 - 8, 232 - 6); x, y = centre(k)
        await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + 10, y + 10, steps=3); await pg.mouse.move(tx, ty, steps=10); await pg.mouse.up(); await pg.wait_for_timeout(300)
        check(await bagn() == n9 - 1 and any('Destroyed Old Charm' in l['text'] for l in await ev("n.log")), 'the trash can still destroys with its own line')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('FAILED' if fails else 'PASS'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
