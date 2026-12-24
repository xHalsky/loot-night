# J1 stills: every slot that now says Jessie / JESSIE, at x2 and x3 (test/shots/jessie_*). No pass/fail; the fit is checked by eye
# and by test/jessie.ts. Slots: her panel's header, the scene frame's card and dialogue tab, the caught tab, the cuddle tab, the
# lean-in tab, her text bubble on the desk, her chat on the phone with "Jessie unsent a photo.", the phone's contact list.
import asyncio, base64, io, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
def save(im, name, box=None):
    if box: im = im.crop(box)
    for k in (2, 3): im.resize((im.width * k, im.height * k), Image.NEAREST).save(f'test/shots/jessie_{name}_x{k}.png')
def img(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 5'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(900)
        # the scene frame: card and dialogue tab
        u = await ev("""(()=>{const P=L.prologue, img=P.pic('couch_default'); const when={week:'WEEK 1',day:'Tuesday',time:'19:55',today:1,stars:[3,0,0,0,0,0,0]};
          const her={portrait:{img:P.pic('couch_portrait'),sx:0,sy:0},mood:'happy',activity:'her show',hearts:4,goodwill:0.5,gwMarks:[0.4,0.6],where:'Living room'};
          return P.frame({img,imgFrom:null,k:1,plate:'Living room',when,her,say:{who:'Jessie',line:'Hey, you. Long day?',n:99,done:true,t:0,sub:''},menu:null,fade:0}).toDataURL()})()""")
        f = img(u); save(f, 'sceneframe'); save(f, 'sceneframe_card', (440, 114, 628, 170)); save(f, 'sceneframe_tab', (20, 250, 200, 290))
        # caught and the cuddle tab
        save(img(await ev("L.endFrames.caught(1, 2, 'Seriously? Again?', false).toDataURL()")), 'caught', (90, 270, 330, 330))
        save(img(await ev("L.pk.cuddle(null, {p:0.3,warmth:0.4,jerk:0,near:false,mx:null,my:null,secs:8}, 1, null).canvas.toDataURL()")), 'cuddle_tab', (0, 130, 290, 200))
        # a night: her panel's header, her text on the desk, the phone
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.turn=null; n.visit.nextAt=1e9; 0")
        await go('portal'); await pg.wait_for_timeout(600)
        await ev("L.texts.in('Jessie','babe','are you coming to bed?'); 0"); await pg.wait_for_timeout(400)
        s = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((640, 360), Image.NEAREST)
        save(s, 'panel_header', (0, 0, 148, 20)); save(s, 'desk_bubble', (148, 200, 500, 360))
        await ev("g.herThread = [...(g.herThread||[]), {s:'sys', text:'Jessie unsent a photo.', clock: n.clock, night: g.nightsPlayed}]; 0")
        await go('openPhone'); await pg.wait_for_timeout(500); await ev("n.phApp = 'messages'; 0"); await pg.wait_for_timeout(400)
        s = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((640, 360), Image.NEAREST); save(s, 'phone_contacts', (160, 110, 290, 360))
        await ev("n.phApp = 'babe'; 0"); await pg.wait_for_timeout(400)
        s = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((640, 360), Image.NEAREST); save(s, 'phone_chat', (160, 110, 290, 360))
        await b.close()
asyncio.run(main())
