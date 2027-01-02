import cv2,numpy as np,sys,subprocess,os
def f32(a):return a.astype(np.float32,copy=False) if isinstance(a,np.ndarray) and a.dtype==np.float64 else a
def _w(f):
    def g(*a,**k):return f(*[f32(x) for x in a],**k)
    return g
for _n in('GaussianBlur','Sobel','resize','remap','warpAffine','warpPerspective','boxFilter'):setattr(cv2,_n,_w(getattr(cv2,_n)))
_s,_c,_e=np.sin,np.cos,np.exp   # escalares em float de python para nao promover tudo a 64 bits
np.sin=lambda x:float(_s(x)) if np.ndim(x)==0 else _s(x)
np.cos=lambda x:float(_c(x)) if np.ndim(x)==0 else _c(x)
np.exp=lambda x:float(_e(x)) if np.ndim(x)==0 else _e(x)
cv2.setNumThreads(1)
FPS=25;W=int(os.environ.get('LW',1080));H=W*16//9;K=W/941.
RW,RH=941,1672
VX,VY=500.,925.;FL=747.;XR,XL=1420.,-1226.
rng=np.random.default_rng(11)
D={k:v.astype(np.float32) for k,v in np.load('camadas.npz').items()};R=np.load('rato.npz')
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s) if s>.15 else a
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);t=float(t) if np.ndim(t)==0 else t;return t*t*(3-2*t)
def nitido(a):return np.clip(a+.45*(a-G(a,1.1)),0,None)
for k in('Hc','Hw','Pc','Pw'):D[k]=nitido(D[k])
HA=D['Ha'][...,None];HCp=D['Hc']*HA;HWp=D['Hw']*HA
H3=np.dstack([HCp,D['Ha']]);P1=np.dstack([D['Pc'],D['Pa']])
# ---------- tempos
def kf(t,ks):
    x=[k[0] for k in ks];i=int(np.clip(np.searchsorted(x,t)-1,0,len(ks)-2));a,b=ks[i],ks[i+1]
    return a[1]+(b[1]-a[1])*float(ss(a[0],b[0],t))
LK=[(0,1),(6.5,1),(6.95,.42),(7.5,.34),(7.95,.93),(8.75,1),(9.2,.22),(9.75,.16),(10.25,.66),(10.55,.55),(11.1,1),(18.6,1),(19.0,.72),(19.5,1),(22.6,1),(23.0,.8),(23.5,.86),(23.7,.05),(24.2,0),(26.28,0),(26.52,.9),(27.4,.84),(28,1),(50,1)]
def lamp(t):return kf(t,LK)*(1+.02*np.sin(t*7.3)*np.sin(t*2.1)+.015*np.sin(t*4.1+1))
def rajada(t):return float(.55+.28*np.sin(t*.53+.4)+.2*np.sin(t*1.13+2)+.6*np.exp(-((t-12.7)/.9)**2)+.35*np.exp(-((t-4.6)/1.2)**2)+.4*np.exp(-((t-20.5)/1.3)**2))
def doll(t):return .07+.012*t/10+.20*ss(9,24,t)*1.0+.05*ss(16,24,t)+.16*ss(25.5,36,t)
def deriva(t):return 9*np.sin(t*.37)+4*np.sin(t*.83+1),6*np.sin(t*.31+2)+3*np.sin(t*.71)
def expo(t):return 1-ss(31,34.1,t)
# ---------- ruido que evolui sem repetir
SW,SH=384,680
def tile(s,o,seed):
    r=np.random.default_rng(seed);f=np.fft.fft2(r.normal(size=(SH,SW)));fy=np.fft.fftfreq(SH)*SH;fx=np.fft.fftfreq(SW)*SW
    k=np.hypot(fy[:,None]/(SH/SW),fx[None])
    a=np.exp(-((np.log2(np.maximum(k,.3)/s))/o)**2);n=np.fft.ifft2(f*a).real;return (n/n.std()).astype(np.float32)
class Ev:
    def __init__(s,f,o,w,seed):s.a=[tile(f,o,seed*10+i) for i in range(4)];s.w=w
    def __call__(s,t):
        p=t*s.w;q=t*s.w*.618+1.3
        return (s.a[0]*np.cos(p)+s.a[1]*np.sin(p)+s.a[2]*np.cos(q)+s.a[3]*np.sin(q))*.7071
gy,gx=np.mgrid[0:SH,0:SW].astype(np.float32);gv=gy/SH;gu=gx/SW
def rm0(a,x,y):return cv2.remap(a,f32(x),f32(y),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
class Fumo:
    def __init__(s,seed,chao):
        s.p=[Ev(2.2,.7,.35,seed),Ev(6,.6,.8,seed+1),Ev(15,.6,1.5,seed+2)];s.s=Ev(4.5,1.5,.45,seed+3);s.f=Ev(28,1.,1.2,seed+4)
        s.d=np.zeros((SH,SW),np.float32)+.4;s.chao=chao;s.t=-14.
    def passo(s,t):
        pot=22*s.p[0](t)*1.+6.5*s.p[1](t)+1.5*s.p[2](t)
        vx=cv2.Sobel(pot,5,0,1,scale=1/8.)*3.4;vy=-cv2.Sobel(pot,5,1,0,scale=1/8.)*3.4   # px/s na grelha
        if s.chao:vy=vy*(.35+.65*ss(1,.62,gv));
        vx=vx+ (7+13*rajada(t))*(1 if s.chao else .55);vy=vy-(2 if s.chao else 4.5)
        dt=1/FPS
        mx,my=gx-vx*dt,gy-vy*dt
        d=cv2.remap(s.d,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
        lo=cv2.erode(s.d,np.ones((3,3)));hi=cv2.dilate(s.d,np.ones((3,3)))
        d=np.clip(d,rm0(lo,mx,my),rm0(hi,mx,my));d=d*.91+cv2.blur(d,(3,3))*.09
        n=s.s(t)*.75+s.f(t)*.30
        if s.chao:alvo=np.clip(n*.75+.26,0,1.8)*np.exp(-((gv-.665)/.085)**2)*1.25+np.clip(n-.5,0,1.5)*.34*ss(.3,.6,gv)
        else:alvo=np.clip(n*.85+.12,0,2.)*np.exp(-((gv-.5)/.23)**2)
        s.d=np.clip(d+(alvo-d)*dt/3.2,0,2)
    def ate(s,t):
        while s.t<t-1e-6:s.passo(s.t);s.t=round(s.t+1/FPS,4)
Fa,Fc=Fumo(100,False),Fumo(300,True)
NV=Ev(3,.9,.16,700);NF=[Ev(3,.7,.12,710),Ev(3,.7,.12,720)];NG=Ev(2.6,.8,.3,730);BR=Ev(42,.7,2.0,740)
# ---------- grelha de saida
ox=(np.arange(W,dtype=np.float32)+.5)/K-.5;oy=(np.arange(H,dtype=np.float32)+.5)/K-.5
OX,OY=np.meshgrid(ox,oy)
def rm(a,mx,my,i=cv2.INTER_CUBIC,b=cv2.BORDER_REFLECT):return cv2.remap(a,mx.astype(np.float32),my.astype(np.float32),i,borderMode=b)
def grelha(f):  # campo SH,SW -> saida
    return cv2.resize(f,(W,H),interpolation=cv2.INTER_CUBIC)
def proj(X,Y,Z,cam):   # mundo -> ecra (px ref)
    d,tx,ty=cam;z=Z-d;return VX+(X-tx)/z,VY+(Y-ty)/z,z
luzM=np.clip(np.exp(-((OX-572)/215)**2-((OY-700)/270)**2)*1.15,0,1)+.85*np.exp(-((OX-655)/150)**2-((OY-1165)/75)**2);luzM=np.clip(luzM,0,1).astype(np.float32)[...,None]
FRI=np.array([.80,.95,1.0],np.float32);QUE=np.array([1,.52,.17],np.float32)
# ---------- folhas 3D
def folha_malha(seed):
    r=np.random.default_rng(seed);n=60;th=np.linspace(0,2*np.pi,n,endpoint=False)
    lob=np.zeros(n)
    for c,a,w in[(0,1,.20),(.95,.86,.19),(-.95,.84,.19),(1.95,.62,.2),(-1.95,.6,.2)]:
        dd=np.angle(np.exp(1j*(th-c-r.normal()*.05)));lob=np.maximum(lob,a*(1+r.normal()*.05)*np.exp(-np.abs(dd/w/1.5)**1.25))
    rad=np.maximum(lob,.34)*(1+.055*np.sign(np.sin(th*17+r.random()*6))*(lob>.4))
    rr=np.linspace(0,1,7)[1:]
    P=rad[:,None]*rr[None];x=P*np.cos(th)[:,None];y=P*np.sin(th)[:,None]
    c1,c2,c3=r.uniform(.25,.6),r.uniform(-.45,.45),r.uniform(0,6)
    z=c1*(x**2)*1.0+c2*y*np.abs(y)+.10*np.sin(5*th+c3)[:,None]*P+.06*np.sin(x*7+c3)
    vn=np.ones((n,6))
    for c in(0,.95,-.95,1.95,-1.95):
        dd=np.angle(np.exp(1j*(th-c)));vn=np.minimum(vn,1-.38*np.exp(-(dd[:,None]/(.045/np.maximum(rr,.15)))**2))
    alb=vn*(.75+.35*r.random((n,6)))*(1-.35*(rr[None]>.9))
    return np.stack([x,y,z],-1),alb
MALH=[folha_malha(i) for i in range(6)]
def rot(a,b,c):
    ca,sa,cb,sb,cc,sc=np.cos(a),np.sin(a),np.cos(b),np.sin(b),np.cos(c),np.sin(c)
    return np.array([[cc,0,sc],[0,1,0],[-sc,0,cc]])@np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])@np.array([[cb,-sb,0],[sb,cb,0],[0,0,1]])
class Folha:pass
FS=[];NT=int(46*FPS)
tt=np.arange(NT)/FPS;raj=np.array([rajada(t) for t in tt])
def nova(Z,tipo,tam,seed,x0=None,t0=None):
    r=np.random.default_rng(seed);f=Folha();f.Z=Z;f.tipo=tipo;f.tam=tam;f.m=MALH[seed%6]
    f.cor=np.array([.17,.095,.042])*r.uniform(.5,1.2);lim=560*Z+220;f.lim=lim
    if tipo=='chao':
        thr=r.uniform(.45,.8);v=np.clip(raj-thr,0,2)*r.uniform(900,1500);v=np.array(v);k=np.exp(-1/FPS/.35);s=0;vv=[]
        for q in v:s=s*k+q*(1-k);vv.append(s)
        v=np.array(vv);x=(x0 if x0 is not None else r.uniform(-lim,lim))+np.cumsum(v)/FPS
        act=np.clip(v/450,0,1);fa=np.cumsum(v/FPS/(tam*1.6))+r.uniform(0,6)
        f.y=FL-tam*.10-act*tam*(.45+.9*np.abs(np.sin(fa*.5+1))*(.6+.4*np.sin(tt*1.7+seed)));f.a=-np.pi/2+.16*np.sin(seed)+act*1.15*np.sin(fa);f.b=seed+fa*.35;f.c=act*.9*np.sin(fa*.7+1)+.05*np.sin(tt*5+seed)*np.clip(raj-.4,0,1)
        f.z=Z+.10*np.sin(fa*.3)
    else:
        v=(r.uniform(330,520)*(.5+.75*raj))*(1.5 if tipo=='perto' else 1);x=(x0 if x0 is not None else r.uniform(-lim,lim))+np.cumsum(v)/FPS+35*np.sin(tt*1.9+seed)
        h=r.uniform(-250,500);f.y=h+70*np.sin(tt*.9+seed)+38*np.sin(tt*2.3+seed*2)
        sp=r.uniform(1.6,3.);f.a=tt*sp+.8*np.sin(tt*1.3+seed);f.b=tt*sp*.6+seed;f.c=tt*r.uniform(-1.4,1.4)+np.sin(tt*2+seed);f.z=Z+.15*np.sin(tt*.7+seed)
        if tipo=='perto':f.y=h*0+(500 if seed%2 else 330)+60*np.sin(tt*1.1+seed)
    if tipo=='perto':f.x=-lim-250+(x-np.interp(t0,tt,x))
    else:f.x=(x+lim)%(2*lim)-lim
    f.v=v;FS.append(f)
for i,Z in enumerate([1.25,1.4,1.6,1.75,1.9,2.1,2.3,2.5,2.8,3.1,1.5,2.0]):nova(Z,'chao',46+ (i*7)%20,i+1)
for i,Z in enumerate([2.0,2.5,3.0,3.6,2.3,4.2]):nova(Z,'ar',46+(i*9)%18,40+i)
for i,(Z,t0) in enumerate([(.78,1.1),(.95,11.9),(.85,19.2),(.9,28.2)]):nova(Z,'perto',62,60+i,0,t0)
def amostra(a,fi):
    i=int(np.clip(np.floor(fi),0,NT-2));u=fi-i;b=a[i+1]
    if abs(b-a[i])>400:return a[i]
    return a[i]*(1-u)+b*u
def quente(px,py):  # quanto o candeeiro ilumina um ponto do ecra
    return 1.5*np.exp(-((px-200)/190)**2)*ss(330,620,py)
def desenha_folha(im,f,t,cam0,L,amb,ex):
    fi=t*FPS;x=amostra(f.x,fi);X,Y,z=proj(x,amostra(f.y,fi),amostra(f.z,fi),cam0)
    if z<.35:return
    s=f.tam/z;r=s*1.25+(48 if f.tipo=='perto' else 6)
    ve=abs(f.v[min(int(fi),NT-1)])/FPS*.5/z
    if X<-r-ve or X>RW+r+ve or Y-r>RH:return
    PX=int((r+ve)*K)+4;cx,cy=int(X*K),int(Y*K);SS=3 if s<60 else 2
    n=2*PX;acc=np.zeros((n,n,4),np.float32);P0,alb=f.m;sub=4 if ve>1.2 else 2
    q=quente(X,Y)*L;lw=np.array([-.35,-.9,-.25]);lc=np.array([.1,-.45,.9])
    for j in range(sub):
        g=fi+(j/sub-.5)*.5;M=rot(amostra(f.a,g),amostra(f.b,g),amostra(f.c,g));P=P0@M.T
        wx=amostra(f.x,g)+P[...,0]*f.tam;wy=amostra(f.y,g)+P[...,1]*f.tam;wz=amostra(f.z,g)+P[...,2]*f.tam/1000
        sx,sy,_=proj(wx,wy,wz,cam0);U=np.stack([sx*K-cx+PX,sy*K-cy+PX],-1)*SS
        du=np.roll(P,-1,0)-P;dv=np.diff(P,axis=1,prepend=0);N=np.cross(du,dv);N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-6
        cw=np.abs(N@lw)*.9+.15;cc=np.abs(N@lc)*.55+.25
        col=(alb[...,None]*f.cor*(cw[...,None]*q*QUE*2.0+cc[...,None]*amb*FRI*.55))
        c8=np.clip(np.sqrt(np.clip(col,0,1))*255,0,255);dep=P[:,:,2].mean(1)
        buf=np.zeros((n*SS,n*SS,4),np.uint8);I=np.int32(np.round(U*8));ce=np.int32(np.round(U.mean((0,1))*0+np.array([sx.mean()*0,0])))
        c0x,c0y,_=proj(amostra(f.x,g),amostra(f.y,g),amostra(f.z,g),cam0);c0=np.int32([(c0x*K-cx+PX)*SS*8,(c0y*K-cy+PX)*SS*8])
        for a in np.argsort(-dep):
            b=(a+1)%60
            for e in range(6):
                p=[I[a,e],I[b,e],I[b,e-1],I[a,e-1]] if e else [I[a,0],I[b,0],c0]
                cv2.fillConvexPoly(buf,np.array(p),(*c8[a,e],255),cv2.LINE_AA if 0 else 8,3)
        u=cv2.resize(buf,(n,n),interpolation=cv2.INTER_AREA).astype(np.float32)/255;u[...,:3]**=2;acc+=u/sub
    foco=(abs(1/z-1/2.3)*3.1 if z<1.6 else .35)*s/60*K*(2.6 if f.tipo=='perto' else 1)
    acc=G(acc,min(foco,14))
    if f.tipo=='chao':  # sombra e reflexo na estrada
        gx_,gy_,_=proj(x,FL,amostra(f.z,fi),cam0);alt=max(0,(gy_-Y)/s)
        sombra(im,gx_*K+ .25*s*K,gy_*K,s*.75*K,s*.2*K,.62/(1+2.2*alt),2+alt*s*.12*K)
    cola(im,acc*np.array([ex,ex,ex,1],np.float32),cx-PX,cy-PX)
def cola(im,s,x,y):
    h,w=s.shape[:2];x0,y0,x1,y1=max(x,0),max(y,0),min(x+w,W),min(y+h,H)
    if x1<=x0 or y1<=y0:return
    c=s[y0-y:y1-y,x0-x:x1-x];im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-np.clip(c[...,3:],0,1))+c[...,:3]
def sombra(im,cx,cy,rx,ry,a,bl):
    p=int(max(rx,ry)+bl*3+3);m=np.zeros((2*p,2*p),np.float32);fx,fy=cx-np.floor(cx),cy-np.floor(cy)
    cv2.ellipse(m,(int((p+fx)*16),int((p+fy)*16)),(int(rx*16),int(max(ry,1)*16)),0,0,360,a,-1,8,4);m=G(m,bl)
    cola(im,np.dstack([m*0,m*0,m*0,m]),int(np.floor(cx))-p,int(np.floor(cy))-p)
# ---------- ratos
RC=cv2.resize(R['c'],None,fx=.5,fy=.5,interpolation=3)*R['a'][::2,::2,None];RA=R['a'][::2,::2]
def perna(buf,h,ang1,l1,l2,l3,pe,cor,pata):
    # dois ossos ate ao pe + pata
    hx,hy=h;dx,dy=pe[0]-hx,pe[1]-hy;dd=np.clip(np.hypot(dx,dy),8,(l1+l2)*.985);a=np.arctan2(dy,dx)
    c=np.arccos(np.clip((l1*l1+dd*dd-l2*l2)/(2*l1*dd),-1,1));k=a+ang1*c;kx,ky=hx+l1*np.cos(k),hy+l1*np.sin(k);ex,ey=hx+dd*np.cos(a),hy+dd*np.sin(a)
    def seg(p,q,w0,w1,co):
        v=np.array([q[0]-p[0],q[1]-p[1]]);n=np.array([-v[1],v[0]])/(np.hypot(*v)+1e-4)
        cv2.fillConvexPoly(buf,np.int32(np.round(np.array([p+n*w0,q+n*w1,q-n*w1,p-n*w0])*16)),(*co,1.),16,4)
        for z,w in((p,w0),(q,w1)):cv2.circle(buf,(int(z[0]*16),int(z[1]*16)),int(w*16),(*co,1.),-1,16,4)
    p0,p1,p2=np.array([hx,hy]),np.array([kx,ky]),np.array([ex,ey]);seg(p0,p1,11,6,cor);seg(p1,p2,6.5,3.6,cor);seg(p2,p2+np.array([l3*np.cos(pe[2]),l3*np.sin(pe[2])]),3.6,2.2,pata)
def rato_buf(ph,L,q,amb):
    """ph em passadas; devolve RGBA 560x260, centro do corpo em 340, chao y=190"""
    buf=np.zeros((260,560,4),np.float32);luz=(amb*FRI*.8+q*L*QUE*1.5)
    fl=np.sin(2*np.pi*ph);pit=.055*np.sin(2*np.pi*ph+.9);bob=-5*np.sin(2*np.pi*ph+2.2)
    CX,CY=345,112+bob;ca,sa=np.cos(pit),np.sin(pit);ex=1+.05*fl
    loc=lambda x,y:(CX+(x-345)*ex*ca-(y-85)*sa,CY+(x-345)*ex*sa+(y-85)*ca)
    esc=np.array([.009,.0075,.0065])*luz*1.0;pel=np.array([.015,.0125,.0105])*luz;rosa=np.array([.10,.055,.043])*luz
    def pe(p,x0,amp,alt):
        p=p%1;st=.36
        if p<st:u=p/st;return x0+amp*(1-2*u),190.,.05+.0
        u=(p-st)/(1-st);return x0-amp+2*amp*(u*u*(3-2*u)),190-alt*np.sin(np.pi*u),.9*np.sin(np.pi*u)*(1 if u<.5 else .2)
    def traz(o,co):x,y,a=pe(ph+o,272,46,30);perna(buf,loc(276,100),-1,34,44,20,(x-6,y-3,a),co,rosa*(co[0]/pel[0]))
    def frente(o,co):x,y,a=pe(ph+o,402,42,24);perna(buf,loc(392,104),1,30,38,12,(x,y-3,a),co,rosa*(co[0]/pel[0]))
    traz(.13,esc);frente(.60,esc)
    # cauda: onda que corre para tras
    pts=[]
    for i in range(34):
        u=i/33;x=240-225*u;y=75+ 34*u**.8+ (3+15*u)*np.sin(2*np.pi*(ph*.5-u*.9))*u**.6-8*u*u;pts.append(loc(x,y))
    for i in range(33):
        w=3.9*(1-i/33)**.8+.8;a=np.array(pts[i]);b=np.array(pts[i+1]);cv2.line(buf,tuple(np.int32(a*16)),tuple(np.int32(b*16)),(*(np.array([.065,.043,.034])*luz),1.),int(round(w*1.6)),16,4)
    traz(.0,pel);
    M=np.float32([[ca*ex,-sa,CX-345*ca*ex+85*sa],[sa*ex,ca,CY-345*sa*ex-85*ca]])
    # sprite: corpo em 0.5 => corpo ~ x 238..452
    c=cv2.warpAffine(np.dstack([RC*luz*1.25,RA]),M,(560,260),flags=cv2.INTER_CUBIC);c=np.clip(c,0,None);a=np.clip(c[...,3:],0,1)
    buf[:]=buf*(1-a)+np.dstack([c[...,:3],a[...,0]])
    b2=buf.copy();buf[:]=0;frente(.47,pel);l=G(buf,.8).copy();a=l[...,3:]
    # a perna da frente entra por baixo do pelo
    m=np.clip((np.arange(260,dtype=np.float32)-(CY+8))/16,0,1)[:,None,None];l=l*m;b2=b2*(1-l[...,3:])+l
    # contraluz: fio de luz fria no dorso, patas e cauda
    al=G(b2[...,3],1.);rim=np.clip(al-np.roll(al,4,0),0,1);rim=rim*al
    b2[...,:3]+=rim[...,None]*(FRI*amb*.20+QUE*q*L*.30);return b2
RT=[dict(t0=4.0,t1=6.2,x0=-1180,x1=1180,Z=2.02,s=1.28,am=.0),dict(t0=16.5,t1=18.5,x0=1480,x1=-1480,Z=2.7,s=1.25,am=.1)]
def rato(im,r,t,cam,L,amb,ex):
    if not(r['t0']-.1<t<r['t1']+.1):return
    n=5;acc=None
    for j in range(n):
        tj=t+(j/n-.5)*.45/FPS;u=(tj-r['t0'])/(r['t1']-r['t0']);u2=u+.035*np.sin(2*np.pi*u*1.5)
        x=r['x0']+(r['x1']-r['x0'])*u2;dr=np.sign(r['x1']-r['x0']);Z=r['Z']+.10*np.sin(u*5)
        X,Y,z=proj(x,FL,Z,cam);ph=abs(x)*np.sign(x)*dr/330.
        if j==0:cx,cy=X,Y;q=float(np.exp(-((X-250)/170)**2))
        b=rato_buf(ph,L,q,amb);esc=r['s']*K*(2.155/z)*.5
        if j==0:w_,h_=int(560*esc)+44,int(260*esc)+24
        M=np.float32([[esc*dr,0,w_/2+(X-cx)*K-345*esc*dr],[0,esc,h_-10-260*esc+(Y-cy)*K]])
        b=cv2.warpAffine(G(b,.45/esc),M,(w_,h_),flags=cv2.INTER_LINEAR);acc=b/n if acc is None else acc+b/n
    gyl=h_-10-260*esc+190*esc                       # linha do chao no recorte
    x0=int(cx*K-w_/2);y0=int(cy*K-gyl)
    sombra(im,cx*K,cy*K+1*K,80*K*2.155/z,6*K,.62,3*K)
    ref=acc[:int(gyl)][::-1].copy();ref=cv2.resize(ref,(w_,max(2,int(ref.shape[0]*.8))));ref=cv2.GaussianBlur(ref,(0,0),1.5*K,sigmaY=5*K)*np.linspace(.42,.0,ref.shape[0],dtype=np.float32)[:,None,None]
    cola(im,ref*np.array([ex,ex,ex,1],np.float32),x0,int(cy*K));cola(im,acc*np.array([ex,ex,ex,1],np.float32),x0,y0)
# ---------- ramos no canto
def ramos():
    r=np.random.default_rng(5);S=[]
    def cresce(par,ang,comp,esp,n):
        if n==0 or comp<9:return
        base=par
        for i in range(3):
            S.append([base,ang+r.normal()*.10,comp/3,esp*(1-.12*i),n,r.uniform(0,6)]);base=len(S)-1;ang+=r.normal()*.10
            if n>1 and (i>0 or n<5):cresce(base,ang+r.choice([-1,1])*r.uniform(.45,.95),comp*r.uniform(.5,.72),esp*.52,n-1)
        cresce(base,ang+r.normal()*.2,comp*.72,esp*.62,n-1)
    cresce(-1,np.pi+.28,205,9,5);S.append([-2,np.pi-.18,1,6,5,1.]);k=len(S)-1;cresce(k,np.pi-.15,150,6,4);return S
RM=ramos()
def desenha_ramos(t):
    m=np.zeros((H//1,W//1),np.uint8);P=[];g=rajada(t)
    dx,dy=deriva(t);z=1+doll(t)*.5
    for i,(par,ang,comp,esp,n,f) in enumerate(RM):
        if par==-1:b=np.array([985-dx*.7,330-dy*.7-60*(z-1)]);A=0
        elif par==-2:b=np.array([985-dx*.7,205-dy*.7-60*(z-1)]);A=0
        else:b,A=P[par]
        A+= (.0035+.0030*(5-n))*(np.sin(t*1.25+f*.25)*1.1+.55*np.sin(t*2.7+f)*(6-n)*.5)*(.5+g)+.004*(g-.5)
        e=b+comp*z*np.array([np.cos(ang+A),np.sin(ang+A)]);P.append((e,A))
        cv2.line(m,tuple(np.int32(b*K*16)),tuple(np.int32(e*K*16)),255,max(1,int(round(esp*K*.75))),cv2.LINE_AA,4)
        if n<=2 and i%7==0:
            d=np.array([np.cos(ang+A+1.1+.5*np.sin(t*3.1+f)*g),np.sin(ang+A+1.1+.5*np.sin(t*3.1+f)*g)])*(9+4*np.sin(f));nn=np.array([-d[1],d[0]])*.33
            cv2.fillConvexPoly(m,np.int32(np.array([e,e+d*.4+nn,e+d,e+d*.5-nn])*K*16),255,cv2.LINE_AA,4)
    return G(m.astype(np.float32)/255,1.3*K)
# ---------- portada da janela
PW=cv2.resize(D['Hc'][872:965,845:868],(120,240),interpolation=3)
def tabuas():
    r=np.random.default_rng(3);h,w=240,150;im=np.zeros((h,w),np.float32)+1
    for i in range(5):im[:,i*30:(i+1)*30]*=r.uniform(.75,1.2);im[:,i*30:i*30+2]*=.25
    im*=1+.22*cv2.resize(r.normal(size=(6,75)).astype(np.float32),(w,h),interpolation=3)
    for y in(34,190):im[y:y+20]*=1.25;im[y+20:y+24]*=.4
    return im
TB=tabuas()
def portada(t):  # angulo em graus, 0 fechada
    a=kf(t,[(0,0),(11.3,0),(11.9,16),(12.2,11),(12.72,82),(12.86,70)]) if t<12.86 else None
    if a is None:
        if t<13.0:a=70*(1-((t-12.86)/.14)**2)
        elif t<13.5:a=17*np.sin(np.pi*(t-13)/.5)
        elif t<13.85:a=5*np.sin(np.pi*(t-13.5)/.35)
        else:a=max(0,7*np.sin((t-13.9)*1.3)*np.exp(-((t-20.6)/1.2)**2))
    return max(a,0)
def desenha_portada(im,t,cam,amb,bl,ex):
    for (a,pes) in [(portada(t-.008),1.),(portada(t+.008),.5)]:
        if a<.6:continue
        th=np.radians(a);zf,zn=4.15,3.84;w=(zf-zn)*1000
        q=[(XR,-232,zf),(XR-w*np.sin(th),-232,zf-(w/1000)*np.cos(th)),(XR-w*np.sin(th),172,zf-(w/1000)*np.cos(th)),(XR,172,zf)]
        p=np.float32([proj(*c,cam)[:2] for c in q])*K
        M=cv2.getPerspectiveTransform(np.float32([(0,0),(150,0),(150,240),(0,240)]),p)
        x0,y0=np.int32(p.min(0))-4;x1,y1=np.int32(p.max(0))+5;T=np.float32([[1,0,-x0],[0,1,-y0],[0,0,1]])
        al=cv2.warpPerspective(np.ones((240,150),np.float32),T@M,(x1-x0,y1-y0));tx=cv2.warpPerspective(TB,T@M,(x1-x0,y1-y0))
        al=G(al,.9);v=(.006+.022*np.sin(th)*(amb*.6+bl*.6))*tx
        cola(im,np.dstack([v*.82*al,v*.95*al,v*al,al])*pes,x0,y0)
# ---------- po
r=np.random.default_rng(77);NP=190
PO=np.stack([r.uniform(60,420,NP),r.uniform(300,1150,NP),r.uniform(.5,1.5,NP),r.uniform(0,6.28,NP)],1)
def po(t,L,bl):
    m=np.zeros((H,W),np.float32);g=8
    for i,(x,y,s,f) in enumerate(PO):
        X=60+(x-60+t*(9+10*s)+14*np.sin(t*.5+f))%400;Y=300+(y-300-t*4*s+18*np.sin(t*.43*s+f*2))%850
        e=min(1,(X-60)/40,(460-X)/40,(Y-300)/40,(1150-Y)/60);cone=np.exp(-((X-232)/(30+.28*max(Y-320,0)))**2)*np.exp(-(Y-320)/430)
        b=e*cone*(.45+.55*np.sin(t*1.1*s+f)**2)*(.12+.45*s*s*.5)
        if b>.01:
            px,py=X*K,Y*K;ra=.75*s*K;ix,iy=int(px),int(py)
            if 4<ix<W-5 and 4<iy<H-5:
                yy,xx=np.mgrid[iy-4:iy+5,ix-4:ix+5];m[iy-4:iy+5,ix-4:ix+5]+=b*np.exp(-((xx-px)**2+(yy-py)**2)/(2*ra*ra))
    return m*L
# ---------- titulo
def texto():
    from PIL import Image,ImageDraw,ImageFont
    def linha(s,f,tam,esp,peso=0):
        ft=ImageFont.truetype(f,int(tam*K));im=Image.new('L',(W,int(tam*K*2.2)));d=ImageDraw.Draw(im);tot=sum(ft.getlength(c) for c in s)+esp*K*(len(s)-1);x=(W-tot)/2
        for c in s:d.text((x,im.height*.72),c,255,font=ft,anchor='ls');x+=ft.getlength(c)+esp*K
        print(s,tot/W) if 0 else None;return np.array(im).astype(np.float32)/255
    m=np.zeros((H,W),np.float32);a=linha('O SILÊNCIO','fontes/league.ttf',188,15.6);b=linha('PROCURADO N.º 11','fontes/oswald.ttf',34,13.8)
    y=int(H*.5-a.shape[0]*.55);m[y:y+a.shape[0]]=a;y2=int(y+a.shape[0]*.72-188*K*1.13-b.shape[0]*.72);m[y2:y2+b.shape[0]]=np.maximum(m[y2:y2+b.shape[0]],b);return m
TX=texto()
VIN=np.clip(1-.34*(((OX-470)/640)**2+((OY-880)/1060)**2)**1.3,.25,1)[...,None].astype(np.float32)
def curva(x):   # revelacao: joelho suave nas luzes
    x=np.clip(x,0,None);return np.where(x<.55,x,.55+.45*(1-np.exp(-(x-.55)/.45)))
def grao(im,i):
    q=np.random.default_rng(9000+i);n=q.normal(size=(H//2+2,W//2+2)).astype(np.float32);n2=q.standard_normal((H,W),dtype=np.float32)
    n=cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC)*.75+n2*.55
    l=im.mean(2,keepdims=True);return im+n[...,None]*(.006+.0125*np.sqrt(np.clip(l,0,1))*(1-l*.6))
def figura_warp(t,esc,cam):
    # ecra -> imagem da figura; respira ao nivel dos ombros, bainha a mexer
    bx,by=572.,1045.;zc=5.2;mag=esc*zc/(zc-cam[0]);X=bx+(bx-VX)*(mag/esc-1)-cam[1]/zc;Y=by-cam[2]/zc
    u=(OX-X)/mag+bx;v=(OY-Y)/mag+by
    r_=np.sin(t*2*np.pi/4.3)
    fundo=ss(28.3,29.9,t)*(1-ss(30.3,32.2,t));br=.55*r_*(1-fundo)+2.0*fundo
    omb=np.exp(-((v-672)/75)**2)*1.0+.45*np.exp(-((v-600)/50)**2)
    v=v+omb*3.1*br;u=u-(u-bx)*.011*br*np.exp(-((v-740)/110)**2)
    h=ss(760,1000,v);g=.5+rajada(t)*.7
    u=u+h*g*(6.5*np.sin(t*1.35-v*.021)+3.2*np.sin(t*2.3-v*.045+1.2)+.02*(u-bx)*np.sin(t*.9))+1.6*np.sin(t*.55)*(by-v)/500
    return u,v
def quadro(i):
    t=i/FPS
    Fa.ate(t);Fc.ate(t)
    if t>=34.1:return final(i,t)
    L=float(lamp(t));ex=float(expo(t));tx,ty=deriva(t);cam=(float(doll(t)),tx,ty);d=cam[0]
    apag=ss(23.47,23.85,t)*(1-ss(26.28,26.6,t))
    bl=float((.20+.16*ss(8,14,t)+.64*ss(14,20.5,t))*(1-.93*apag));amb=float(.62*(1-.30*apag));cf=float(1-.0*apag)
    # ceu
    sx=VX+(OX-VX)/(1.02+.06*d)+tx*.05;sy=VY+(OY-VY)/(1.02+.06*d)+ty*.05
    n1,n2=grelha(NF[0](t)),grelha(NF[1](t))
    gxn=cv2.Sobel(n1,5,0,1,ksize=5)/128*W/10.;gyn=-cv2.Sobel(n1,5,1,0,ksize=5)/128*W/10.
    T=13.;C=0
    for k in(0,.5):
        p=(t/T+k)%1;w=1-abs(2*p-1);w=w*w*(3-2*w);o=(p-.5)*T
        mx=sx-o*(3.4+2.2*gxn)+6*n2;my=sy-o*(-.9+2.2*gyn)+6*n1
        C=C+w*rm(D['Sc'],mx,my)
    C=np.clip(C,0,None)
    nuv=grelha(NV(t));C*=(.82+.22*np.clip(nuv,-1.6,1.8))[...,None]*(1-.0*apag)
    # lua: nuvem espessa que passa
    mv=float(np.clip(.52+.42*np.sin(t*.235-1.2)+.16*np.sin(t*.61),.06,1));hal=np.exp(-(((OX-781)**2+(OY-92)**2)/115**2))[...,None];C*=1+hal*(1.1*mv-.55)
    mxm=(sx-781+40-.5);mym=(sy-92+40-.5);mo=rm(D['moon'],mxm,mym,1,cv2.BORDER_CONSTANT);mla=rm(D['moona'],mxm,mym,1,cv2.BORDER_CONSTANT)[...,None]
    lum=C.mean(2,keepdims=True);tap=np.clip(1.15*mv+.35*np.clip(nuv[...,None]*.5-.1,-1,1)-lum*.5,.03,1)
    C=C*(1-mla*.75*tap)+mo*tap*.95
    fl=amb*(1-luzM)+luzM*(bl+(1-bl)*.10*amb);C*=fl
    # fumo de tras, iluminado pela luz branca
    Da=grelha(G(Fa.d,.9));Da=np.clip(Da,0,2);DcS=G(Fc.d,.7);Dc=np.clip(grelha(DcS),0,2)
    lz=np.exp(-((OX-572)/250)**2-((OY-690)/290)**2)*.55+np.exp(-((OX-572)/120)**2-((OY-680)/170)**2)*.6
    lu=(.007*amb+bl*lz)[...,None]*FRI
    wp=2.85/(2.85-d);px=VX+(OX-VX+tx/2.85)/wp;py=VY+(OY-VY+ty/2.85)/wp
    Lq=rm(D['Sw'],px+3*n1+1.5*n2,py+4*n2);conef=(.62+.55*np.clip(Da,0,1.4))[...,None];nl=np.exp(-((px-232)**2+(py-318)**2)/60**2)[...,None];conef=conef*(1-nl)+nl
    wl=np.exp(-((px-235)/170)**2-((py-640)/330)**2)*ss(310,420,py)
    a=(1-np.exp(-Da*(.55*bl*lz+.10+.0*lz)*1.4))[...,None];C=C*(1-a*.55)+Da[...,None]*lu*.62+Lq*L*conef+(Dc+Da*.5)[...,None]*wl[...,None]*QUE*L*.045
    # casas e chao com paralaxe de verdade
    u=OX-VX;v=OY-VY+1e-4
    iz=np.maximum(np.maximum((v+0)/FL,u/XR),np.maximum(u/XL,1/60.));z=1/iz
    hx=VX+(u*z+tx)/(z+d);hy=VY+(v*z+ty)/(z+d)
    h3=rm(H3,hx,hy);hw=rm(HWp,hx,hy);ha=np.clip(h3[...,3:],0,1)
    br=grelha(BR(t));ch=ss(1100,1180,OY)
    hw=hw*(1+ch*np.clip(hw[...,0]*3-.15,0,1)*.20*np.clip(br,-1.6,2.2))[...,None]
    hc=h3[...,:3]*(amb*(1-luzM)*1.0+luzM*(.30*amb+bl*.95))*(1+ch*.10*np.clip(br,-1.5,2)*luzM[...,0])[...,None]
    im=C*(1-ha)+np.clip(hc,0,None)+np.clip(hw,0,None)*L*(1-.35*0)
    desenha_portada(im,t,cam,amb,bl,1.)
    # figura a nascer do fumo
    vis=ss(14,20.2,t) if t<25 else 1.
    som=(1-ss(23.65,24.6,t)) if t<25 else ss(26.22,26.62,t)   # apaga-se e volta com a luz, por igual
    if som<=0:vis=0
    for f in FS:
        if f.tipo=='ar':desenha_folha(im,f,t,cam,L,amb+.35*bl,1.)   # passam por tras da figura, nunca dentro dela
    af0=0.
    if vis>0:
        esc=.80+.012*ss(14,24,t) if t<25 else 1.035+.02*ss(26.5,34,t)
        fu,fv=figura_warp(t,esc,cam);fa=rm(D['Fa'],fu,fv,1,cv2.BORDER_CONSTANT)
        pe=1-ss(790+55*n1+35*n2,1085,fv)**2.3;lim=grelha(G(Fa.d,7))*.55+grelha(G(NG(t),4))*.10+.25*ss(560,1000,fv)
        ap=np.clip((vis*3.1-lim-.2)/1.25,0,1);ap=ap*ap*(3-2*ap)*min(1,vis*1.5) if vis<1 else 1.
        af=np.clip(fa*pe*ap*som,0,1);af0=af
        peq=cv2.resize(im,(W//8,H//8),interpolation=cv2.INTER_AREA);env=cv2.resize(G(peq,K*2.6),(W,H),interpolation=1)
        bor=np.clip(1-G(fa,6*K),0,1)
        fc=np.array([.0009,.0012,.0015],np.float32)*(amb+bl)+env*(bor*.34+.002)[...,None]
        im=im*(1-af[...,None])+fc*af[...,None]
        # raios: a figura corta a luz no fumo
        q=8;oc=cv2.resize((1-af)*lz*(.35+Da),(W//q,H//q),interpolation=cv2.INTER_AREA).astype(np.float32)
        yy,xx=np.mgrid[0:H//q,0:W//q].astype(np.float32);cx,cy=572*K/q,(700)*K/q
        for s_ in(.90,.81,.66,.5):oc=.5*(oc+cv2.remap(oc,cx+(xx-cx)*s_,cy+(yy-cy)*s_,1,borderMode=cv2.BORDER_REPLICATE))
        im+=(cv2.resize(oc,(W,H),interpolation=cv2.INTER_CUBIC)*np.exp(-((OX-572)/260)**2-((OY-760)/330)**2))[...,None]*FRI*bl*.10*(ss(14,18,t)*som if t<25 else som)*(1-.97*af[...,None])
    # fumo da frente, rente ao chao
    den=Dc*(.42+.50*ss(9,20,t))+Da*.12*ss(13,16,t)*(1-.45*ss(19,22,t))
    den=den*(1-.75*ss(1120,1420,OY))*(1-.93*af0*(1-ss(800,1000,OY)**1.6));a=1-np.exp(-den*.85)
    luz=(.020*amb+bl*(.17*np.exp(-((OX-572)/300)**2-((OY-960)/260)**2)+.10*lz))[...,None]*FRI+(L*.060*np.exp(-((OX-215)/210)**2-((OY-1000)/270)**2))[...,None]*QUE
    im=im*(1-a[...,None]*.66)+luz*(a*1.25)[...,None]
    # poste
    p1=rm(P1,px,py,cv2.INTER_CUBIC,cv2.BORDER_CONSTANT);pw=rm(D['Pw'],px,py,cv2.INTER_CUBIC,cv2.BORDER_CONSTANT);pa=np.clip(p1[...,3:],0,1)
    im=im*(1-pa)+np.clip(p1[...,:3],0,None)*amb+np.clip(pw,0,None)*L
    if L<.5: # filamento a arrefecer
        im+=(np.exp(-((px-233)**2+((py-322)*1.6)**2)/9**2)*.10*(.5-L)*(1-ss(24.2,25.6,t) if t<26 else ss(26.1,26.3,t))*(1 if t>23 else L))[...,None]*np.array([1,.22,.03],np.float32)
    im+=po(t,L,bl)[...,None]*QUE*.5
    for f in FS:
        if f.Z>=2.0 and f.tipo!='ar':desenha_folha(im,f,t,cam,L,amb+.35*bl,1.)
    for r_ in RT:rato(im,r_,t,cam,L,amb+.5*bl,1.)
    for f in sorted(FS,key=lambda f:-f.Z):
        if f.Z<2.0 and f.tipo!='ar':desenha_folha(im,f,t,cam,L,amb+.35*bl,1.)
    # nevoa muito perto da camara
    im+=(np.clip(Dc[::-1]*0+grelha(Fa.d[::-1,::-1]),0,2)*(.0045*amb+.006*bl))[...,None]*FRI*ss(1000,1600,OY)[...,None]
    rmz=desenha_ramos(t)[...,None];im=im*(1-rmz*.96)+rmz*.0016*FRI*amb
    return revela(im*ex,i,True,af0)
def final(i,t):
    """a voz no escuro: fumo lento e, muito ao de leve, o contorno da figura, que entre as duas frases ja la nao esta; depois o titulo nasce do fumo"""
    T0=45.3;Da,Dc=np.clip(grelha(G(Fa.d,.9)),0,2),np.clip(grelha(G(Fc.d,.7)),0,2);tl=ss(T0-.08,T0+.95,t);sai=1-ss(49.3,49.96,t)
    Db=np.clip(grelha(Fc.d[::-1]),0,2)
    esc=ss(34.1,36.2,t)*(1-ss(44.0,45.2,t))                       # so fumo, quase nada
    l=np.exp(-((OX-520)/420)**2-((OY-880)/430)**2);im=((.25+Da*.7+Dc*.5)*l*.011*esc)[...,None]*FRI
    f_=ss(34.3,36.0,t)*(1-ss(37.3,38.55,t))                       # a figura
    if f_>0:
        cam=(float(doll(t)),*deriva(t));fu,fv=figura_warp(t,1.055,cam);fa=rm(D['Fa'],fu,fv,1,cv2.BORDER_CONSTANT)*(1-ss(790,1060,fv)**1.5)
        lz=np.exp(-((OX-572)/150)**2-((OY-690)/230)**2);im=im+(lz*(.25+Da*.8)*.028*f_)[...,None]*FRI
        bor=np.clip(1-G(fa,4*K),0,1)*fa;im=im*(1-fa[...,None]*(.92*f_))+(bor*lz*.030*f_)[...,None]*FRI
    if t>T0-.1:
        b=.15*ss(T0-.02,T0+.35,t)*(1-.55*ss(T0+.5,T0+2.7,t));n=Da*.7+Db*.5
        im=im+(n*np.exp(-((OX-470)/400)**2-((OY-835)/210)**2)*b)[...,None]*FRI*.62
        e=1+.022*(t-T0)/3.2;tx=cv2.warpAffine(TX,np.float32([[e,0,W/2*(1-e)],[0,e,H/2*(1-e)]]),(W,H),flags=cv2.INTER_CUBIC)
        lim=np.clip(G(Da,6*K)*.55+grelha(NG(t))*.13+.3,0,1.3);ap=np.clip((tl*1.75-lim)/.4,0,1)
        k=1-ss(T0-.05,T0+.7,t);bl=G(tx,1+9*K*k) if k>0 else tx
        halo=cv2.resize(G(cv2.resize(tx,(W//8,H//8),interpolation=cv2.INTER_AREA),K*3.2),(W,H),interpolation=1)
        im=im+(halo*ap*n*.16*(1-.4*ss(T0+1.2,T0+3.2,t)))[...,None]*FRI
        im=im+(np.clip(bl*ap,0,1)*(.70-.16*np.clip(Dc+Da*.6,0,1.3)))[...,None]*np.array([.90,.95,1.],np.float32)
    return revela(im*sai,i,False)
def revela(im,i,vin=True,fig=0.):
    if vin:im=im*VIN
    p=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA);gl=cv2.resize(G(np.clip(p-.25,0,3),9*K)*.22+G(p,22*K)*.045,(W,H),interpolation=1)
    if np.ndim(fig):gl=gl*(1-.8*fig*(1-ss(760,1000,OY)))[...,None]
    im=curva(np.clip(im+gl,0,None))**(1/2.2)
    im=grao(im,i);return (np.clip(im,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='f':
        for t in sys.argv[3].split(','):cv2.imwrite(f'{sys.argv[2]}{float(t):05.2f}.png',quadro(int(round(float(t)*FPS)))[:,:,::-1])
    else:
        a,b=int(sys.argv[1]),int(sys.argv[2])
        p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 25 -i - -c:v libx264 -preset medium -threads 1 -crf 18 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf scale=out_color_matrix=bt709 -g 50 {sys.argv[3]}'.split(),stdin=subprocess.PIPE)
        for i in range(a,b):p.stdin.write(quadro(i).tobytes())
        p.stdin.close();sys.exit(p.wait())
