# The title's press into both next screens, recorded from the game's own output (#200), to check the press sound's
# tail by ear: 2 s of the title's theme, the press at 2 s, then 6 s of what comes next. No save: the first Monday's
# launch from the Windows desktop (its double-click lands 2.6 s after the press). A save: the next night's login (its
# theme and rain fading in from 1.35 s). Writes test/shots/title_press_newgame.mp3 and title_press_returning.mp3.
# Run after `npm run build`; needs ffmpeg.
import asyncio, os, base64, subprocess
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
REC = """async (ms) => {
  const s = window.__lootnight.audio.tap(), r = new MediaRecorder(s, { mimeType: 'audio/webm' }), parts = [];
  r.ondataavailable = (e) => parts.push(e.data); r.start();
  window.__recStop = () => new Promise((res) => { r.onstop = async () => { const b = new Blob(parts); const buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode(...buf.subarray(i, i + 8192)); res(btoa(s)); }; r.stop(); });
  return true;
}"""

async def take(b, name, saved):
    cx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await cx.new_page()
    ev = lambda js: pg.evaluate(EV, js)
    await pg.goto(URL); await pg.wait_for_timeout(500)
    if saved:
        await ev("L.S.g.day = 1; L.save(); 0"); await pg.reload(); await pg.wait_for_timeout(500)
    for _ in range(150):   # the theme plays and the intro (#201) has landed
        if await ev("L.title().theme === 'title_theme' && L.title().introDone"): break
        await pg.wait_for_timeout(50)
    await pg.evaluate(REC, 0)
    await pg.wait_for_timeout(2000); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(6000)
    data = await pg.evaluate("()=>window.__recStop()")
    webm = f'/tmp/{name}.webm'; open(webm, 'wb').write(base64.b64decode(data))
    out = f'test/shots/{name}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', webm, '-ac', '2', '-b:a', '128k', out], check=True)
    print('wrote', out, await ev("g.screen"), await ev("L.launch.t()"))
    await cx.close()

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        await take(b, 'title_press_newgame', False)
        await take(b, 'title_press_returning', True)
        await b.close()

asyncio.run(main())
