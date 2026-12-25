# The narrow crack on the hallway (#612) in Chrome at x2: she is far, at your door, caught you, and each room she can be in, at three widths, and the open doorway.
# After `npm run build`. python3 test/scripts/crack_stills.py [html] [tag]; sheet test/shots/crack/<tag>.png
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ecl_common as E
from ecl_common import *
from playwright.async_api import async_playwright
from PIL import Image
if len(sys.argv) > 1: E.URL = 'file://' + os.path.abspath(sys.argv[1])
TAG = sys.argv[2] if len(sys.argv) > 2 else 'now'
V = "Object.assign(n.visit,{kind:'peek',result:'',quip:null,chat:null,ask:undefined,from:'tv',lean:false,t:99}); n.lean=null; n.apt.asleep=false; n.apt.moving=0; n.peekCaught=false; n.peekSus=0; n.monitor='game'; n.say=[]; "
CASES = [('far', "n.visit.stage='far';"), ('door', "n.visit.stage='hall';"), ('caught', "n.visit.stage='hall'; n.peekCaught=true;")] + [
    (a, f"n.visit.stage='idle'; n.apt.room='{r}'; n.apt.activity='{a}'; n.apt.dur=60; n.apt.t={t};") for r, a, t in (('kitchen', 'tea', 14), ('living', 'tv', 60), ('bedroom', 'phone', 60), ('bathroom', 'shower', 60))] + [('in', "n.visit.stage='in'; n.visit.checked=true; n.visit.result='pass';")]
async def main():
    os.makedirs('test/shots/crack', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        P = await boot(b, 2, day=3); sheet = Image.new('RGB', (len(CASES) * 236 + 8, 3 * 400 + 8), (40, 40, 48))
        for i, (name, js) in enumerate(CASES):
            for j, w in enumerate((0.23, 0.6, 1)):
                await P.ev(V + js + f"n.peek={w}; n.peeking=true; 0"); await P.wait(60)
                await P.ev(V + js + f"n.peek={w}; n.peeking=true; 0"); await P.wait(40)
                g = (await P.shot()).crop((36, 0, 264, 392)); sheet.paste(g, (8 + i * 236, 8 + j * 400))
        sheet.save(f'test/shots/crack/{TAG}.png'); print('errors', P.errs or 'none'); await b.close()
asyncio.run(main())
