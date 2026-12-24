import cv2,numpy as np,subprocess,sys
rng=np.random.default_rng(3)
base=cv2.imread('base.png').astype(np.float32);clean=cv2.imread('clean.png').astype(np.float32)
ramp=1-np.clip((np.arange(330)-112)/52,0,1)[:,None,None]
clean=(base-(base-clean)*1.45*ramp.astype(np.float32)).clip(0,255)
occ=cv2.imread('occ.png',0)>0;chair=cv2.imread('chair.png',0)>0;scr=cv2.imread('scr.png',0)>0
H,W=330,606;FPS=30;T=17.0;cx,cy=1287*606/2576,(553-23)*606/2576
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);dx=xx-cx;dy=yy-cy;r=np.hypot(dx,dy);th=np.arctan2(dy,dx)
# distance outside of the screen rect
ox=np.maximum(np.abs(xx-cx)-61,0);oy=np.maximum(np.abs(yy-cy)-33,0);d=np.hypot(ox,oy)
fall=np.exp(-d/95)*(1-np.exp(-d/5));halo=np.exp(-d/26)
roomy=~occ
sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def light(t):   # 0..1 how holy it is
    return sm(.7,2.6,t)*(1-sm(9,13,t))
# dark room plate: no beams, dimmer, colder
lum=clean.mean(2,keepdims=True)
dark=clean*np.array([.72,.52,.44],np.float32)
glowdist=np.exp(-r/130)[...,None]
dark=dark+clean*glowdist*np.array([.30,.30,.28],np.float32)
dark[scr]=np.array([205,190,170],np.float32)*np.ones(3,np.float32)
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],np.float32)/16-.47
bay=np.tile(B,(H//4+1,W//4+1))[:H,:W,None]
# motes
N=95
mx=rng.uniform(140,470,N);my=rng.uniform(0,330,N);mv=rng.uniform(3,9,N);mp=rng.uniform(0,6.28,N);mf=rng.uniform(.3,.9,N);mz=rng.random(N)
# gliss sparkles: rise left to right with the harp (0.85..2.1 s)
SP=[]
for k in range(34):
    u=k/33;SP.append((.85+1.25*u+rng.uniform(-.05,.05),150+310*u+rng.uniform(-14,14),215-175*u+rng.uniform(-26,26),rng.uniform(.5,.95),rng.integers(2,5)))
for k in range(26):
    a=rng.uniform(0,6.28);q=rng.uniform(75,170);SP.append((rng.uniform(2.6,10.5),cx+np.cos(a)*q,cy+np.sin(a)*q*.62,rng.uniform(.5,1),rng.integers(1,4)))
def star(im,x,y,n,a):
    x=int(round(x));y=int(round(y));col=np.array([200,240,255],np.float32)
    for q in range(-n,n+1):
        f=a*(1-abs(q)/(n+1))
        for X,Y in((x+q,y),(x,y+q)):
            if 0<=X<W and 0<=Y<H and not (occ[Y,X] and not chair[Y,X]): im[Y,X]=im[Y,X]*(1-f)+col*f
REST=[]                                    # the feather's pixels once it lies on the seat
T_DROP,T_LAND,T_BLOW=4.0,11.4,11.75        # starts to fall, touches the seat, the wind takes it
prng=np.random.default_rng(11)
def blow(im,t):
    # the feather comes apart from its left end and drifts off to the right, like a dandelion
    for (x,y,c,dl,vx,vy,ph,life,kind) in REST:
        a=t-T_BLOW-dl
        if a<=0: X,Y,f=x,y,1.
        else:
            if a>life: continue
            e=a*a/(a+.55)                  # gentle start, then carried
            X=x+vx*e+3*np.sin(a*2.3+ph)*min(a,1);Y=y-vy*e+2.6*np.sin(a*3.1+ph)*min(a,1)
            f=1-max(0,(a-life*.45)/(life*.55))**1.5
        P=[(0,0,1.)]
        if kind and a>.12: P=[(0,0,.75),(0,1,.5),(-1,-1,.8),(1,-1,.8),(0,-2,.7)]   # a seed with its tuft
        for i,j,w in P:
            q=int(round(X))+i;r_=int(round(Y))+j
            if 0<=q<W and 0<=r_<H and not(occ[r_,q] and not chair[r_,q]):
                im[r_,q]=im[r_,q]*(1-w*f)+c*w*f
def feather(im,t):
    t0,t1=T_DROP,T_LAND
    if t<t0:return
    if t>=t1:
        if not REST:
            z=np.zeros((H,W,3),np.float32);z[:]=-1;draw(z,1.,.80)
            Y,X=np.where(z[...,0]>=0);lo,hi=X.min(),X.max()
            for y,x in zip(Y,X):
                u=(x-lo)/(hi-lo)
                REST.append((x,y,z[y,x].copy(),.75*u+prng.uniform(0,.35),prng.uniform(38,74),prng.uniform(6,24),prng.uniform(0,6.28),prng.uniform(1.5,2.9),prng.random()<.16))
        return blow(im,t)
    draw(im,(t-t0)/(t1-t0),max(.80,.55+.45*light(t)))
def draw(im,u,br):
    yf=20+u*(237-20)     # lands on the seat
    amp=26*(1-u*.85);x=304+22*u*u+np.sin(u*15)*26*(1-u);ang=np.cos(u*15)*.55*(1-u)
    S=4;L=np.zeros((40*S,40*S,3),np.uint8);M=np.zeros((40*S,40*S),np.uint8)
    c=lambda v:-2.6*(1-v*v)            # curved quill
    up=[(v*11,c(v)-3.4*max(0,1-abs(v)**3)*(.55+.45*(v+1)/2)) for v in np.linspace(-.8,1,16)]
    lo=[(v*11,c(v)+2.6*max(0,1-abs(v)**3)*(.55+.45*(v+1)/2)) for v in np.linspace(1,-.8,16)]
    R=lambda q:(int((20+q[0]*np.cos(ang)-q[1]*np.sin(ang))*S),int((20+q[0]*np.sin(ang)+q[1]*np.cos(ang))*S))
    cv2.fillPoly(M,[np.array([R(q) for q in up+lo])],255);L[:]=(240,250,255)
    cv2.fillPoly(L,[np.array([R((v*11,c(v))) for v in np.linspace(-.8,1,16)]+[R(q) for q in lo])],(205,205,200))
    for v,side in((-.25,1),(.35,-1),(.1,1)):       # splits in the vane
        cv2.line(M,R((v*11+1.6,c(v)+side*4)),R((v*11,c(v)+side*1.0)),0,S)
    cv2.polylines(L,[np.array([R((v*11,c(v))) for v in np.linspace(-1.35,.9,14)])],False,(120,150,170),S)
    cv2.polylines(M,[np.array([R((v*11,c(v))) for v in np.linspace(-1.35,-.7,6)])],False,255,S)
    M=cv2.resize(M,(40,40),interpolation=cv2.INTER_AREA);L=cv2.resize(L,(40,40),interpolation=cv2.INTER_AREA).astype(np.float32)
    X=int(round(x))-20;Y=int(round(yf))-20
    for j in range(40):
        for i in range(40):
            if M[j,i]>95 and 0<=Y+j<H and 0<=X+i<W and not(occ[Y+j,X+i] and not chair[Y+j,X+i]):im[Y+j,X+i]=L[j,i]*br
def frame(t):
    L=light(t);tq=np.floor(t*15)/15       # light steps at 15 fps, pixel feel
    breath=1+.07*np.sin(tq*2.1)+.03*np.sin(tq*5.3)
    im=dark*(1-L)+clean*L*1.04
    # rotating beams: two fans, opposite directions
    f1=np.clip(np.cos(th*7+tq*.42)*.5+.5,0,1)**3
    f2=np.clip(np.cos(th*11-tq*.31+1.3)*.5+.5,0,1)**5
    shim=.85+.15*np.sin(r*.09-tq*3.2+th*2)
    beam=(f1*.85+f2*.6)*shim*fall*breath*L
    beam[occ]=0
    im=im+beam[...,None]*np.array([70,135,165],np.float32)
    g=(halo*.55*(L*breath)+halo*.10*(1-L));g[occ&~chair]*=.0;g[chair]*=.22
    im=im+g[...,None]*np.array([120,185,215],np.float32)
    # light over the door edge and floor breathes
    im=im*(1+(.05*np.sin(tq*2.1))*L)
    s=np.array([250,253,255],np.float32);im[scr]=im[scr]*(1-L)+s*L
    # a halo over the chair at the peak
    a=sm(3.6,4.6,t)*(1-sm(8.6,10.2,t))
    if a>0:
        ex,ey=276,102+int(round(np.sin(tq*2)*1));e=np.hypot((xx-ex)/20,(yy-ey)/5.5);ring=np.clip(1.35-np.abs(e-1)/.16,0,1)*a
        im=im*(1-ring[...,None])+np.array([20,150,240],np.float32)*ring[...,None]
        im-= (np.exp(-((e-1)/.5)**2)*(1-ring)*a*.4)[...,None]*np.array([190,70,20],np.float32)
    # motes
    for k in range(N):
        y=(my[k]-mv[k]*t)%330;x=mx[k]+np.sin(t*mf[k]+mp[k])*7;X=int(x);Y=int(y)
        if occ[Y,X] and not chair[Y,X]:continue
        w=np.exp(-np.hypot(x-cx,y-cy)/150)*(.35+.65*(.5+.5*np.sin(t*2*mf[k]+mp[k]*3)))*(.25+.75*L)+beam[Y,X]*.8
        w=min(w*1.2,1);c=np.array([170,225,250],np.float32)
        im[Y,X]=im[Y,X]*(1-w)+c*w
        if mz[k]>.8 and X+1<W and not occ[Y,X+1]:im[Y,X+1]=im[Y,X+1]*(1-w*.6)+c*w*.6
    for (s0,x,y,l,n) in SP:
        u=(t-s0)/l
        if 0<u<1:
            q=np.sin(u*np.pi);star(im,x,y-u*5,max(1,int(round(n*q))),min(1,q*1.15)*(L if s0>2.5 else 1))
    feather(im,t)
    # in from black
    return im*sm(.15,.75,t)
# palette of 64 colours from sampled frames
sam=np.concatenate([frame(t).clip(0,255)[::4,::4].reshape(-1,3) for t in (.7,1.6,3,5,7,10,12,16)]).astype(np.float32)
_,_,pal=cv2.kmeans(sam,64,None,(3,30,.5),2,cv2.KMEANS_PP_CENTERS)
g=np.arange(32)*8+4;G=np.stack(np.meshgrid(g,g,g,indexing='ij'),-1).reshape(-1,3).astype(np.float32)
lut=((G[:,None]-pal[None])**2).sum(2).argmin(1).reshape(32,32,32)
def quant(im):
    q=((im+bay*13).clip(0,255)).astype(int)>>3
    return pal[lut[q[...,0],q[...,1],q[...,2]]].astype(np.uint8)
if len(sys.argv)>1:
    v=[quant(frame(float(t))) for t in sys.argv[1:]];cv2.imwrite('v.png',np.vstack([np.hstack(v[i:i+2]) for i in range(0,len(v),2)]));sys.exit()
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1280x720','-r',str(FPS),'-i','-','-i','mix.wav','-c:v','libx264','-crf','15','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','224k','-shortest','-movflags','+faststart','intro_den_mock.mp4'],stdin=subprocess.PIPE)
for n in range(int(T*FPS)):
    F=np.zeros((720,1280,3),np.uint8);F[:]=(28,18,22)
    F[30:690,34:1246]=cv2.resize(quant(frame(n/FPS)),None,fx=2,fy=2,interpolation=0)
    p.stdin.write(F.tobytes())
p.stdin.close();p.wait()
