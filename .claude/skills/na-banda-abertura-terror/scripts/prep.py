import cv2,numpy as np
A=cv2.imread(__import__('sys').argv[1])[:,:,::-1].astype(np.float32)/255
H,W=A.shape[:2]
L=A**2.2
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
B=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def fill(im,m):            # membrana (Laplace) do grosso para o fino
    w0=(m<.01).astype(np.float32);o=None
    for l in (64,32,16,8,4,2,1):
        h,w=max(4,H//l),max(4,W//l)
        ww=cv2.resize(w0,(w,h),interpolation=cv2.INTER_AREA);ii=cv2.resize(im*w0[...,None],(w,h),interpolation=cv2.INTER_AREA)/np.maximum(ww,1e-4)[...,None]
        k=(ww>.35)[...,None]
        if o is None:o=np.where(k,ii,ii[k[...,0]].mean(0) if k.any() else 0)
        else:o=cv2.resize(o,(w,h),interpolation=cv2.INTER_LINEAR)
        o=o.astype(np.float32)
        for _ in range(220 if l>4 else 60 if l>1 else 15):o=np.where(k,ii,cv2.blur(o,(3,3)))
    return o
def rect(x,y,w,h,f=2,ell=False):
    m=np.zeros((H,W),np.float32)
    if ell: cv2.ellipse(m,(int(x+w/2),int(y+h/2)),(int(w/2)+2,int(h/2)+2),0,0,360,1,-1)
    else: cv2.rectangle(m,(x,y),(x+w,y+h),1,-1)
    return m
def poly(p,s=0):
    m=np.zeros((H*4,W*4),np.uint8);cv2.fillPoly(m,[np.int32(np.array(p)*4)],255)
    m=cv2.resize(m,(W,H),interpolation=3).astype(np.float32)/255
    return B(m,s) if s else m
# 1) folhas a voar sobre fumo e paredes
im=L.copy()
fly=[(326,718,50,34),(328,832,40,42),(200,938,52,38),(396,958,48,36),(276,1008,46,38),(216,1044,46,50),(0,736,56,54),(0,1030,46,50),(874,1054,44,34),(334,1040,38,32),(386,886,20,16),(338,1100,26,20),(468,1044,32,22),(282,790,30,26)]
m=np.zeros((H,W),np.float32)
for r in fly:m=np.maximum(m,rect(*r,ell=True))
t8=(np.clip(im,0,1)**(1/2.2)*255).astype(np.uint8)
tel=(cv2.inpaint(t8,(m>0).astype(np.uint8),5,cv2.INPAINT_TELEA)/255.)**2.2
tel=tel.astype(np.float32)
for x,y,w,h in [(196,936,60,42),(0,732,60,62),(0,1024,52,62),(870,1050,52,42)]:   # paredes: coluna a coluna
    x1=min(W,x+w);a=L[y-8:y-1,x:x1].mean(0);b_=L[y+h+1:y+h+8,x:x1].mean(0);u=(np.arange(h)/h)[:,None,None];n=L[y-h-8:y-8,x:x1];n=n/(B(n,6)+1e-4) if 0 else 1
    tel[y:y+h,x:x1]=a*(1-u)+b_*u;m[y:y+h,x:x1]=1
mm=B(m,1.5)[...,None];im=im*(1-mm)+tel.astype(np.float32)*mm
# 2) ratos e folhas grandes no chao: baixa frequencia + pormenor do asfalto vizinho
gr=[((505,1206,232,84),(-20,86)),((262,1142,170,52),(-35,62)),((616,1110,134,44),(-150,8)),((40,1405,185,160),(350,-60)),((440,1500,222,172),(215,-4)),((650,1326,205,92),(-200,66))]
src=im.copy()
for r,(dx,dy) in gr:
    m=rect(*r);f=fill(im,m)
    M=np.float32([[1,0,-dx],[0,1,-dy]]);sh=cv2.warpAffine(src,M,(W,H),borderMode=cv2.BORDER_REFLECT)
    lo=B(sh,9);ratio=np.clip(sh/(lo+1e-4),.25,1.9)
    ratio=ratio.mean(2,keepdims=True)
    mm=B(rect(r[0]+4,r[1]+4,r[2]-8,r[3]-8),3)[...,None];im=im*(1-mm)+f*ratio*mm
clean=im
# 3) figura
fp=np.array([(573,544),(551,553),(538,573),(530,600),(527,640),(503,653),(482,667),(470,695),(463,740),(454,800),(445,870),(438,940),(432,1010),(428,1080),(712,1080),(707,1010),(702,940),(694,870),(685,800),(676,740),(669,695),(658,669),(640,655),(616,643),(612,600),(604,573),(593,553)],float)
def smooth(p,n=14):
    q=[]
    N=len(p)
    for i in range(N):
        a,b,c,d=p[i-1],p[i],p[(i+1)%N],p[(i+2)%N]
        for t in np.arange(n)/n:q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(q)
fa=poly(smooth(fp));q1=np.clip((yy-660)/80,0,1);q2=np.clip((yy-790)/130,0,1);f0,f1,f2_=B(fa,1.3),B(fa,2.5),B(fa,5);fa=(f0*(1-q1)+f1*q1)*(1-q2)+f2_*q2
figm=(cv2.dilate(poly(smooth(fp)),cv2.getStructuringElement(2,(57,57)))>0).astype(np.float32)
# 4) poste
pp=[(112,266),(280,266),(281,297),(257,297),(257,318),(247,331),(232,333),(217,329),(211,317),(213,297),(141,297),(141,1198),(108,1200)]
pa=B(poly(pp),.7)
pm=(cv2.dilate(poly(pp),np.ones((9,9)))>0).astype(np.float32)
# 5) casas e chao
hl=[(0,437),(30,473),(30,500),(0,503)]
h1=[(0,557),(50,561),(111,629),(140,678),(180,692),(210,734),(210,740),(189,742),(189,1300),(0,1300)]
hr=[(941,555),(904,561),(833,640),(833,650),(860,652),(861,680),(838,681),(767,735),(767,743),(787,745),(787,1300),(941,1300)]
ha=np.maximum(np.maximum(poly(hl),poly(h1)),poly(hr));ha=B(ha,.8)
soft=np.maximum(poly([(150,742),(189,760),(262,850),(315,960),(315,1300),(150,1300)],22),poly([(830,742),(787,750),(752,800),(722,900),(712,1300),(830,1300)],34))
inn=((xx<189)|(xx>787));soft=np.where(inn,0,soft)
ha=np.maximum(ha,soft)
g=np.clip((yy-1062)/52,0,1);g=g*g*(3-2*g);ha=np.maximum(ha,g)
post_h=pm*(yy>560)
# parede por tras do poste
t8=(np.clip(clean,0,1)**(1/2.2)*255).astype(np.uint8)
tel=(cv2.inpaint(t8,(post_h>0).astype(np.uint8),4,cv2.INPAINT_TELEA)/255.)**2.2
f=fill(clean,pm);mm=B(pm,1.2)[...,None]
Hc=clean*(1-mm)+(.6*tel.astype(np.float32)+.4*f)*mm
# figura sai do chao/nevoa
mm=B(figm,4)[...,None];f2=fill(Hc,np.maximum(figm,0));Hc=Hc*(1-mm)+f2*mm
# ceu
hm=(cv2.dilate((ha>.02).astype(np.uint8),np.ones((9,9)))>0).astype(np.float32)
sm=np.clip(pm+figm+hm,0,1)
moon=rect(781-44,92-44,88,88,ell=True)
S=fill(clean,np.clip(sm,0,1));
mm=B(sm,7)[...,None];mm=np.maximum(mm,sm[...,None]);S=clean*(1-mm)+S*mm
# pormenor de fumo na zona da figura, emprestado ao lado e espelhado
sh=cv2.flip(clean,1);sh=cv2.warpAffine(sh,np.float32([[1,0,90],[0,1,-60]]),(W,H),borderMode=cv2.BORDER_REFLECT)
lo=B(sh,40);rt=np.clip(sh.mean(2)/(lo.mean(2)+2e-3),.55,1.7);rt=B(rt,1.5)
k=B(figm,18)*np.clip((1050-yy)/150,0,1);S*=(1+1.1*np.exp(-((xx-572)/95)**2-((yy-690)/150)**2)*B(figm,10))[...,None];k=np.clip((yy-760)/170,0,1)[...,None];S=S*(1-k)+B(S,32)*k
f=fill(S,moon);mm=B(moon,9)[...,None];S0=S*(1-mm)+f*mm
mc=clean[92-40:92+40,781-40:781+40].copy();r=np.hypot(*(np.mgrid[-40:40,-40:40]+.5))
mc=np.maximum(mc,cv2.rotate(mc,cv2.ROTATE_180));mal=np.clip((27.5-r)/1.6,0,1)
mc=np.maximum(mc,.16*np.array([.85,.95,1],np.float32))
# 6) luz do candeeiro separada da luz fria (linear)
def sep(I):
    rc,rw=.80,.12
    R,Bb=I[...,0],I[...,2]
    c=np.clip((Bb-rw*R)/(1-rw*rc),0,None);w=np.clip(R-rc*c,0,None)
    q=B(w,9)/(B(w,9)+B(rc*c,9)+1e-5);q=np.clip((q-.06)/.94,0,1)*np.clip((660-xx)/200,0,1)
    t=np.clip(q/.2,0,1)[...,None];t=t*t*(3-2*t);q=q[...,None]
    lum=(I*[.25,.6,.15]).sum(-1,keepdims=True);lum=np.minimum(lum,B(lum[...,0],14)[...,None]*2.2)
    cool=(1-q)*lum*np.array([.84,1.02,1.12],np.float32)*.9
    cool=np.minimum(I*(1-t)+cool*t,I+.004)
    cool=np.maximum(cool,.05*lum*np.array([.84,1.02,1.12]))
    return cool.astype(np.float32),np.clip(I-cool,0,None).astype(np.float32)
Hcool,Hwarm=sep(Hc);Sc,Sw=sep(S0);Pc,Pw=sep(clean)
# candeeiro aceso: lampada toda quente
np.savez('camadas.npz',Hc=Hcool,Hw=Hwarm,Ha=ha,Sc=Sc,Sw=Sw,Pc=Pc*pa[...,None],Pw=Pw*pa[...,None],Pa=pa,Fa=fa,Fc=np.minimum(clean,.02)*fa[...,None],moon=mc*mal[...,None],moona=mal)
# rato
x0,y0=500,1200;rt=L[y0:y0+90,x0:x0+240];rt=cv2.resize(rt,(960,360),interpolation=cv2.INTER_CUBIC)
b=np.array([(476,150),(500,122),(525,100),(560,76),(620,62),(680,69),(730,90),(782,118),(790,100),(803,97),(812,110),(820,97),(832,97),(840,125),(868,143),(903,180),(905,192),(888,206),(850,204),(815,206),(795,224),(762,238),(728,234),(700,214),(600,216),(570,236),(530,232),(505,205),(482,172)],float)
m=np.zeros((360,960),np.uint8);cv2.fillPoly(m,[np.int32(smooth(b,6))],255);m=B(m.astype(np.float32)/255,3)
np.savez('rato.npz',c=np.clip(rt,0,1),a=m)
g=lambda i:(np.clip(i,0,1)**(1/2.2)*255).astype(np.uint8)[:,:,::-1]
sh=np.hstack([g(Hcool*ha[...,None]),g(Hwarm*ha[...,None]),g(Sc),g(Sw),g(clean)]);cv2.imwrite('p.png',cv2.resize(np.clip(sh*1.4,0,255).astype(np.uint8),None,fx=.42,fy=.42,interpolation=3))
