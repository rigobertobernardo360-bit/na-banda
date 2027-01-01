# Banda sonora e efeitos ORIGINAIS, sintetizados de raiz (numpy). Seguem a montagem (cenas.json) e a voz (tempo.json).
# python musica.py projects/001-a-chamada  -> public/musica.wav, public/efeitos.wav
import json,sys,os,numpy as np,soundfile as sf,librosa
from scipy.signal import butter,sosfilt,fftconvolve
P=sys.argv[1];SR=48000;T=json.load(open(P+"/src/tempo.json"));K={c["id"]:c for c in json.load(open(P+"/src/cenas.json"))};F={f["id"]:f for f in T["falas"]}
D=T["dur"];n=int((D+1)*SR);R=np.random.default_rng(7);MU=np.zeros((n,2));FX=np.zeros((n,2));SD=np.zeros((n,2))
t_=lambda d:np.arange(int(d*SR))/SR
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],"band",fs=SR,output="sos"),x,axis=0)
def lp(x,f,o=2):return sosfilt(butter(o,f,"low",fs=SR,output="sos"),x,axis=0)
def hp(x,f,o=2):return sosfilt(butter(o,f,"high",fs=SR,output="sos"),x,axis=0)
def poe(B,x,s,g=1.,p=0.):
    i=int(s*SR);
    if x.ndim==1:x=np.stack([x*np.sqrt((1-p)/2)*1.414,x*np.sqrt((1+p)/2)*1.414],1)
    if i<0:x=x[-i:];i=0
    m=min(len(x),n-i)
    if m>0:B[i:i+m]+=g*x[:m]
def env(d,a,r,s=1.):
    t=t_(d);return np.minimum(1,t/max(a,1e-4))*np.minimum(1,(d-t)/max(r,1e-4))*s
hz=lambda m:440*2**((m-69)/12)
# --- instrumentos
def serra(f,d,c,det=.004,v=5):
    t=t_(d);return lp(sum(2*((f*(1+det*(i-v//2))*t+R.random())%1)-1 for i in range(v))/v,c)
def cordas(ms,d,c=900,a=.6,r=.8):
    return np.stack([sum(serra(hz(m),d,c,.0035+.001*k) for m in ms)*env(d,a,r)/len(ms) for k in(0,1)],1)
def kal(m,d=1.6,v=1.):   # kissange
    t=t_(d);f=hz(m);return v*(np.sin(2*np.pi*f*t+.8*np.sin(2*np.pi*f*2*t)*np.exp(-t*14))*np.exp(-t*3.6)+.22*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*22)+.05*R.normal(size=len(t))*np.exp(-t*90))
def sub(m,d,v=1.):
    t=t_(d);return v*np.tanh(1.6*np.sin(2*np.pi*hz(m)*t))*env(d,.008,.06)
def bombo(v=1.,a=150,b=46,d=.34):
    t=t_(d);f=b+(a-b)*np.exp(-t*34);return v*np.tanh(1.8*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9))
def tom(f,v=1.,d=.4):
    t=t_(d);return v*(np.sin(2*np.pi*np.cumsum(f*(1+.5*np.exp(-t*40)))/SR)*np.exp(-t*11)+.25*bp(R.normal(size=len(t)),f*2,f*7)*np.exp(-t*45))
def caixa(v=1.):
    t=t_(.16);return v*(bp(R.normal(size=len(t)),900,8000)*np.exp(-t*30)*.9+.4*np.sin(2*np.pi*215*t)*np.exp(-t*40))
def palma(v=1.):
    t=t_(.2);e=sum((t>o)*np.exp(-np.clip(t-o,0,9)*(90 if o<.02 else 24)) for o in(0,.011,.022));return v*bp(R.normal(size=len(t)),800,3500)*e*.7
def dik(v=1.,d=.05):
    t=t_(d+.03);return v*hp(R.normal(size=len(t)),6500)*np.exp(-t/d*3.2)*.5
def recoreco(v=1.):
    t=t_(.14);return v*bp(R.normal(size=len(t)),2500,7000)*(np.sin(2*np.pi*52*t)>0)*np.exp(-t*16)*.5
def sino(f,d=2.5,v=1.):
    t=t_(d);return v*sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*(2+r)) for r,a in((1,1),(2.01,.5),(2.76,.3),(5.4,.12)))
# --- efeitos
def braam(m=26,d=2.6,v=1.):
    t=t_(d);x=sum(serra(hz(m+k),d,1400,.006) *g for k,g in((0,1),(12,.7),(19,.35),(24,.25)));x=np.tanh(2.4*x)*np.minimum(1,t/.02)*np.exp(-t*1.5);return v*lp(x,1700)+v*.9*np.sin(2*np.pi*hz(m)*t)*np.exp(-t*1.6)
def impacto(v=1.,d=2.2):
    t=t_(d);f=32+70*np.exp(-t*16);return v*(np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.6))+.35*lp(R.normal(size=len(t)),1200)*np.exp(-t*12))
def sopro(d=.5,v=1.,pico=.7):
    t=t_(d);u=t/d;e=np.where(u<pico,(u/pico)**2.4,((1-u)/(1-pico))**1.5);x=R.normal(size=len(t));y=np.zeros(len(t));L=int(.02*SR)
    for i in range(0,len(t),L):
        c=400+4200*np.sin(np.pi*min(1,u[i]*.9));y[i:i+L]=0
    y=bp(x,500,2600,1)*(1-u)+bp(x,1500,7000,1)*u;return v*y*e*.9
def riser(d,v=1.):
    t=t_(d);u=t/d;f=90*2**(u*2.6);return v*(u**2.2)*(.5*hp(R.normal(size=len(t)),1500)*.5+.5*np.sin(2*np.pi*np.cumsum(f)/SR)+.3*np.sin(2*np.pi*np.cumsum(f*1.503)/SR))*np.minimum(1,(d-t)/.01)
def coracao(v=1.):
    x=np.zeros(int(.6*SR));a=bombo(1,70,40,.22);x[:len(a)]+=a;i=int(.2*SR);x[i:i+len(a)]+=.7*a;return v*lp(x,160)
def motor(d,v=1.,f0=34,f1=24):
    t=t_(d);f=np.linspace(f0,f1,len(t));fz=np.cumsum(f)/SR;x=sum(np.sin(2*np.pi*fz*k+R.random()*6)/k**.7 for k in(1,2,3,4,6,8));return v*(np.tanh(x*.8)*.5+.5*lp(R.normal(size=len(t)),500)*(1+.6*np.sin(2*np.pi*fz*2)))*env(d,.5,.5)
def travao(v=1.):
    t=t_(.7);return v*bp(R.normal(size=len(t)),2200,9000)*np.minimum(1,t/.01)*np.exp(-t*6)*.8
def toque(v=1.):   # toque de telefone original, notas do tema
    x=np.zeros(int(1.25*SR))
    for i,m in enumerate((81,84,86,84,81,84,89,86)):
        a=sino(hz(m),.5,.5);j=int(i*.095*SR);a=a[:len(x)-j];x[j:j+len(a)]+=a
    return v*hp(x,500)
def vibra(d=.75,v=1.):
    t=t_(d);return v*lp(np.sign(np.sin(2*np.pi*152*t)),900)*(.7+.3*np.sin(2*np.pi*27*t))*env(d,.02,.04)*.4
def risco(d,v=1.):
    t=t_(d);e=np.abs(np.sin(2*np.pi*3.1*t+.4))**.6*env(d,.03,.08);return v*bp(R.normal(size=len(t)),2600,8200)*e*.35
def moeda(v=1.,f=2400):
    t=t_(.12);return v*(np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.51*t))*np.exp(-t*48)*.5
def relogio(v=1.,f=2100):
    t=t_(.05);return v*(np.sin(2*np.pi*f*t)*np.exp(-t*160)+.4*R.normal(size=len(t))*np.exp(-t*400))
def jogo(f,d,v=1.):
    y,_=librosa.load(os.path.join(os.path.dirname(__file__),"../../sons",f),sr=SR);y=y[:int(d*SR)];k=int(.25*SR);y[-k:]*=np.linspace(1,0,k);return v*y/np.abs(y).max()
A=lambda i:K[i]["a"]
# ===== 1. SEIS DA MANHA
fim1=A("b1")
poe(MU,cordas([26,33,38],fim1+.4,420,1.2,.5),0,.34);poe(MU,cordas([62,65],fim1,1500,2.5,.5),0,.05)
for i in np.arange(.0,fim1-.5,1.02):poe(MU,coracao(),i,.62)
poe(FX,braam(26),0,.62);poe(FX,impacto(),0,.5);poe(FX,motor(A("a3")+.3),0,.42);poe(FX,travao(),1.55,.28,.3);poe(FX,travao(),A("a2")+.8,.16,-.3)
for c,v in(("a3",.5),("a4",.5),("a5",.42)):poe(FX,impacto(d=1.5),A(c),v)
poe(FX,motor(1.6,1,26,46),A("a4"),.3)
dono=[w for w in F["L03"]["pal"] if w[0]=="porque"][0][1];poe(SD,impacto(d=1.6),dono-.12,.4);poe(FX,sopro(.8,1,.9),fim1-.72,.3)
# ===== 2. O COMECO  (96 bpm, kissange e percussao leve)
b=60/96;s0=fim1;s1=A("b5");AC=[(38,62,65,69),(34,62,65,70),(41,60,65,69),(36,60,64,67)];arp=[0,2,1,3,2,1,3,2];i=0;t=s0
while t<s1-.05:
    c=AC[int((t-s0)/(b*4))%4];nt=[c[1],c[2],c[3],c[1]+12][arp[i%8]]+12;poe(MU,kal(nt,1.5,.8 if i%4 else 1),t,.19,(-.35,.35)[i%2])
    if i%8==0:poe(MU,sub(c[0],b*1.8),t,.24)
    if t>A("b2")-.01:
        if i%8 in(0,3):poe(MU,bombo(),t,.34)
        if i%8 in(4,):poe(MU,palma(),t,.17)
        poe(MU,dik(),t,.1 if i%2 else .05,.3)
    if t>A("b3")-.01:
        if i%8 in(0,3,6):poe(MU,tom(128),t,.22,-.3)
        if i%8 in(2,5,7):poe(MU,tom(196),t,.17,.3)
        poe(MU,recoreco(),t,.1,.4)
    t+=b/2;i+=1
poe(MU,cordas([50,57,62,65],s1-s0+.3,1100,1.5,.4),s0,.12)
for c in("b2","b3","b4","b2b"):poe(FX,sopro(.4,1,.8),A(c)-.3,.24)
for j in range(14):poe(FX,moeda(1,2100+70*j),A("b2")+.9+j*.07,.10,.2)
for j in range(20):poe(FX,moeda(1,1900+75*j),A("b2b")+.1+j*.065,.11,-.2)
poe(FX,motor(K["b3"]["b"]-A("b3")+.4,1,52,64),A("b3")-.1,.26)
# ===== tensao
t0=A("b5");t1=A("telefone");poe(MU,cordas([38,45,50,53],t1-t0+.1,800,.3,.05),t0,.3);poe(MU,cordas([74,77],t1-t0,2600,1.5,.05),t0,.07);poe(FX,riser(t1-t0-.02),t0,.34)
for j in range(int((t1-t0)/.5)):poe(MU,tom(82),t0+j*.5,.34)
# ===== 3. A CHAMADA
poe(FX,impacto(),t1,.55);c1=A("cif1");cf=A("contrato")
tocar=F["L08"]["b"];poe(FX,vibra(),t1+.12,.28);poe(FX,toque(),t1+.12,.16)
if c1-tocar>.35:poe(FX,vibra(.6),tocar+.02,.3);poe(FX,toque(),tocar+.02,.2)
poe(MU,cordas([24,31,36],cf-t1+.3,300,.6,.3),t1,.34);poe(FX,braam(25,3),c1,.5);poe(MU,cordas([61,62],cf-c1,1600,1.,.3),c1,.05)
t=c1;
while t<cf-.3:poe(MU,coracao(),t,.55);t+=.86
poe(SD,impacto(d=1.8),A("cif2"),.4)
# ===== 4. A ASSINATURA
e=A("e1");poe(MU,cordas([26,33],e-cf,360,.1,.02),cf,.3);poe(FX,sopro(.45),cf-.3,.28);ass=F["L09"]["pal"][-1][1]
poe(FX,risco(max(.5,ass-cf-.05)),cf+.25,.42);poe(SD,impacto(),ass+.05,.62);poe(FX,sopro(.7,1,.93),e-.66,.45)
# ===== 5. TRES DIAS: kuduro 136
b=60/136;f=A("f1");t=e;i=0;pad=[(41,60,65,69),(43,62,67,71),(38,62,65,69),(36,60,64,67)]
while t<f-.04:
    k=i%16;c=pad[(i//16)%4]
    if k in(0,4,8,12):poe(MU,bombo(1,170,50),t,.58)
    if k in(3,6,11,14):poe(MU,caixa(),t,.3,.1)
    if k in(4,12):poe(MU,palma(),t,.27)
    if k in(2,5,7,10,13,15):poe(MU,tom((150,205,170)[i%3]),t,.28,(-.4,.4)[i%2])
    poe(MU,dik(1,.03 if k%4!=2 else .09),t,.15,.25)
    if k in(0,3,6,8,11,14):poe(MU,sub(c[0],b/4*1.7),t,.36);poe(MU,cordas(c[1:],.16,3600,.004,.06),t,.5)
    if k%2==0:poe(MU,kal(c[1+(i//2)%3]+12,.5),t,.16,(-.5,.5)[(i//2)%2])
    t+=b/4;i+=1
for c in("e1","e2","e3","e4","e5"):poe(FX,impacto(d=.9),A(c),.3);poe(FX,sopro(.3,1,.8),A(c)-.2,.22)
poe(FX,jogo("gente.mp3",f-A("e2")),A("e2"),.1);poe(FX,motor(K["e3"]["b"]-A("e3")+.5,1,70,104),A("e3")-.15,.3)
# ===== 6. A QUEDA
g=A("g1");poe(FX,impacto(d=3),f,.75);poe(FX,braam(26,3.4),f,.6);poe(MU,cordas([26,32,38],g-f+.2,380,.05,.5),f,.3)
for j in range(int((g-f)/.5)):poe(MU,relogio(1,2100 if j%2 else 1700),f+.5+j*.5,.16,(-.2,.2)[j%2])
poe(FX,motor(g-f,1,40,24),f,.4);poe(FX,travao(),f+2.3,.24);poe(SD,impacto(),A("f2"),.5)
# ===== 7. O REGRESSO
L=A("logo");b=60/84;t=g;i=0
while t<L-.05:
    c=AC[[0,1,2,3][int((t-g)/(b*2))%4]];poe(MU,kal([c[1],c[3],c[2],c[3]][i%4]+12,2.2,.9),t,.2,(-.3,.3)[i%2])
    if t>A("g2")-.05:
        poe(MU,tom(98 if i%2 else 82),t,.34);poe(MU,tom(130),t+b/4,.16,.3)
    t+=b/2;i+=1
poe(MU,cordas([50,57,62,65,69],L-g+.1,1300,1.6,.05),g,.17);poe(FX,riser(max(1.,L-A("g2"))),A("g2"),.34)
# ===== 8. NA BANDA
t2=A("tel2");poe(FX,impacto(d=3),L+.02,.8);poe(FX,braam(29,3),L+.02,.4);poe(MU,cordas([41,48,53,57,60,65],t2-L+.25,2600,.03,.25),L,.42);b=60/136;t=L;i=0
for j,m in enumerate((65,69,72,77,81)):poe(MU,sino(hz(m+12),2.2),L+.12+j*.09,.07,(-.4,.4)[j%2])
while t<t2-.05:
    k=i%16
    if k in(0,4,8,12):poe(MU,bombo(1,160,48),t,.46)
    if k in(3,6,11,14):poe(MU,caixa(),t,.2)
    if k in(2,5,7,10,13,15):poe(MU,tom((150,205,170)[i%3]),t,.22,(-.4,.4)[i%2])
    poe(MU,dik(),t,.1);t+=b/4;i+=1
# ===== 9. a pergunta
poe(FX,impacto(d=1.6),t2,.45);poe(FX,vibra(),t2+.02,.3);poe(FX,toque(),t2+.02,.15)
c=A("cartao");poe(FX,impacto(d=2.6),c,.7);poe(FX,braam(29,2.6),c,.3);poe(MU,cordas([41,53,57,60,65],D-c,2200,.02,.9),c,.4);t=c;i=0;b=60/136
while t<D-.75:
    k=i%16
    if k in(0,4,8,12):poe(MU,bombo(1,160,48),t,.44)
    if k in(2,5,7,10,13,15):poe(MU,tom((150,205,170)[i%3]),t,.24,(-.4,.4)[i%2])
    if k in(3,6,11,14):poe(MU,caixa(),t,.2)
    poe(MU,dik(),t,.1)
    if k%2==0:poe(MU,kal([65,69,72,77][(i//2)%4]+12,.6),t,.16)
    t+=b/4;i+=1
poe(FX,bombo(1,160,40,.6),D-.72,.6)
# sala estereo
q=int(1.8*SR);ir=np.stack([bp(R.normal(size=q)*np.exp(-np.arange(q)/SR*3.6),220,6000,1) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
def sala(x,w):return x+w*np.stack([fftconvolve(x[:,k],ir[:,k])[:len(x)] for k in(0,1)],1)
MU=sala(MU,.16);FX=sala(FX+SD,.14)
w=int((D)*SR);fd=np.ones(w);z=int(.25*SR);fd[-z:]=np.linspace(1,0,z)
for nome,x in(("musica",MU),("efeitos",FX)):
    x=np.tanh(x[:w]*.9)*fd[:,None];sf.write(f"{P}/public/{nome}.wav",x,SR,subtype="PCM_24");print(nome,"pico %.2f rms %.3f"%(np.abs(x).max(),np.sqrt((x**2).mean())))
