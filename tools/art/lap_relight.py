# The lap sit lit by the monitor (0.256.0, #362): how the design chat baked her_lap_<face>_L0..L3 from batch 3's lap faces (docs/design/
# her-sprites.md, Lap light levels). Kept as the record of the bake; its paths are the design chat's own, not this repo's.
import sys, json, itertools, numpy as np
sys.path.insert(0,'/home/claude/xhalsky/loot-night/tools/art')
from PIL import Image
from fit_polaroids import to_lab
her=json.load(open('/home/claude/work/pkg24/her_sprites_palette.json'))
room=['#0a0814','#17191e','#1b191c','#24272e','#2b282c','#363b44','#423d43','#525a65','#625b62','#09080b','#1b1917','#171b19']
PAL=np.array([[int(h[i:i+2],16) for i in (1,3,5)] for h in her+room],float)
lp=to_lab(PAL); K=len(PAL)
cands=[(i,i) for i in range(K)]+[(i,j) for i,j in itertools.combinations(range(K),2) if np.linalg.norm(lp[i]-lp[j])<=22]
cl=np.array([(lp[i]+lp[j])/2 for i,j in cands]); pen=np.array([0 if i==j else 6.0 for i,j in cands])
src=np.asarray(Image.open('/home/claude/b3out/lap/lap_smile.png').convert('RGBA')).astype(float)
rgb,al=src[...,:3],src[...,3]
H,W=al.shape; ys=np.where(al.max(1)>0)[0]; top,bot=ys.min(),ys.max()
# monitor light comes from the camera side at head height: full on her head and chest, falling off toward her legs
yy=np.arange(H)[:,None]; fall=np.clip(1-0.32*(yy-(top+40))/(bot-top-40),0.68,1)
TINT=np.array([0.92,0.97,1.08])
SPREAD=float(sys.argv[1]) if len(sys.argv)>1 else 26
LEVELS=[0.40,0.47,0.56,0.70]
out=[]
for m in LEVELS:
    x=np.clip(rgb*m*TINT*fall[...,None],0,255)
    B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-0.47
    d=B4[np.arange(H)[:,None]%4,np.arange(W)[None]%4]*SPREAD*m/0.5
    L=to_lab(np.clip(x+d[...,None],0,255)); idx=np.linalg.norm(L[:,:,None]-lp[None,None],axis=-1).argmin(-1)
    o=np.zeros((H,W,4),np.uint8); o[...,:3]=PAL[idx]; o[...,3]=np.where(al>=128,255,0)
    out.append(o)
    Image.fromarray(o).save(f'lap_smile_L{len(out)-1}.png')
print('ok', top, bot)
