# Bundle the game's page renderer + the town mockups into one self-contained harness.html (file:// safe).
import base64, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
order = open(os.path.join(ROOT, 'src/render/page/ORDER')).read().split()
js = '\n'.join(open(os.path.join(ROOT, 'src/render/page', f)).read() for f in order)
mine = '\n'.join(open(os.path.join(HERE, f)).read() for f in ['crowd_ref.js', 'common.js', 'mockA.js', 'mockB.js', 'mockC.js', 'mockCb.js'] if os.path.exists(os.path.join(HERE, f)))
FONTS = {'silkb': 'silkscreen-700', 'tiny5': 'tiny5-400', 'm5': 'micro5-400', 'j10': 'jersey10-400'}
ff = ''.join(f"@font-face{{font-family:{k};src:url(data:font/woff2;base64,{base64.b64encode(open(os.path.join(ROOT, 'src/assets/fonts', v + '.woff2'), 'rb').read()).decode()})}}" for k, v in FONTS.items())
html = f'''<!doctype html><html><head><meta charset="utf-8"><style>{ff}</style></head><body style="margin:0;background:#111">
<script>{js}
{mine}
window.ready=(async()=>{{await Promise.all([document.fonts.load('8px silkb'),document.fonts.load('8px tiny5'),document.fonts.load('11px m5'),document.fonts.load('19px j10')]);
 TC=document.createElement('canvas');TC.width=600;TC.height=64;TX=TC.getContext('2d',{{willReadFrequently:true}});return true;}})();
window.shot=(name,t,scale,o)=>{{const c=MOCKS[name](t,o||{{}});const k=document.createElement('canvas');k.width=c.width*scale;k.height=c.height*scale;const x=k.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(c,0,0,k.width,k.height);return k.toDataURL('image/png');}};
</script></body></html>'''
open(os.path.join(HERE, 'harness.html'), 'w').write(html)
print('built', len(html))
