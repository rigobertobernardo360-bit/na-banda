# banda sonora do trailer: composta aqui, sem sons de terceiros
import numpy as np,soundfile as sf
SR=44100;D=29.2;n=int(D*SR);T=np.arange(n)/SR;R=np.random.default_rng(7);o=np.zeros((n,2))
def poe(t,y,g=1,pan=0):
    i=int(t*SR);y=np.asarray(y)[:max(0,n-i)];
    if y.ndim==1: y=np.stack([y*np.sqrt((1-pan)/2),y*np.sqrt((1+pan)/2)],1)*1.3
    o[i:i+len(y)]+=y*g
def filt(x,f0,f1=None):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);m=1/(1+(f/f0)**4);
    if f1: m*=1-1/(1+(f/f1)**4)
    return np.fft.irfft(X*m,len(x))
def nota(f,d,a=.02,r=None,h=(1,.5,.25,.12),det=.003):
    t=np.arange(int(d*SR))/SR;y=sum(g*(np.sin(2*np.pi*f*(k+1)*t)+np.sin(2*np.pi*f*(k+1)*(1+det)*t+k)) for k,g in enumerate(h));e=np.minimum(1,t/a)*(np.exp(-t*3/d) if r is None else np.minimum(1,(d-t)/r));return y*e*.3
def baque(f=46,d=3.4):
    t=np.arange(int(d*SR))/SR;y=np.sin(2*np.pi*(f*t+30*(1-np.exp(-t*16))/16*2))*np.exp(-t*1.9);z=filt(R.normal(size=len(t)),900)*np.exp(-t*7)*2.4;return np.tanh((y*1.5+z)*1.3)
def sobe(d): t=np.arange(int(d*SR))/SR;y=filt(R.normal(size=len(t)),5200,500);return y*(t/d)**3*2+np.sin(2*np.pi*(70*t+ (260/d)*t*t/2))*(t/d)**3*.35
def tique(a=1): t=np.arange(int(.09*SR))/SR;return (np.sin(2*np.pi*2300*t)*np.exp(-t*170)+np.sin(2*np.pi*830*t)*np.exp(-t*90)*.8+filt(R.normal(size=len(t)),7000,1500)*np.exp(-t*260))*a
# tempos dos cortes (segundos)
C=[0,4.2,7.4,10.6,13.2,16.6,20.6,24.0]
for f,g in((36.7,.5),(55,.3),(73.4,.16),(110,.05)): o+=np.stack([np.sin(2*np.pi*f*T+np.sin(T*.7)*.6)*g,np.sin(2*np.pi*f*1.002*T+np.sin(T*.6+1)*.6)*g],1)*(np.clip(T/3,0,1)*(1-.6*(T>C[7])))[:,None]*.5
v=filt(R.normal(size=n),700,90);o+=(v*(.5+.4*np.sin(T*.5))*np.clip(1-T/12,0,1)*.55)[:,None]
for i in range(int(C[6])): poe(i+.5,tique(.34+.014*i),1,.25 if i%2 else -.25)
for t in np.arange(C[4],C[6],.5): poe(t,tique(.25),1,-.3)
# melodia: quatro notas que nao resolvem; no fim resolvem
M=[146.8,174.6,164.8,220,207.7,174.6,164.8,138.6]
for i,f in enumerate(M): t=1.2+i*2.05;poe(t,nota(f,4.2,.015,h=(1,.32,.16,.05)),.30,(-.3,.3)[i%2]);poe(t+.38,nota(f*2,3,.01,h=(1,.2)),.07,.5)
for c,L in((C[2],(73.4,110,146.8,174.6)),(C[4],(69.3,103.8,138.6,207.7)),(C[5],(65.4,98,130.8,196,233.1))): [poe(c,nota(f,4.4,1.6,1.2,(1,.7,.5,.34,.2),.006),.16,(-.5,.5)[k%2]) for k,f in enumerate(L)]
for t in np.arange(C[4],C[7]-.9,.25): a=.3+.7*(t-C[4])/(C[7]-C[4]);poe(t,nota(73.4 if int(t*4)%8<6 else 69.3,.22,.004,h=(1,.8,.6,.5,.3)),.34*a)
for c,g in((0.05,.5),(C[1],.55),(C[2],.8),(C[3],.55),(C[4],.95),(C[5],.9),(C[6],.85)): poe(c,baque(),g*.85)
poe(C[7]-2.6,sobe(2.35),.8);i=int((C[7]-.25)*SR);j=int((C[7]+.0)*SR);o[i:j]*=np.linspace(1,0,j-i)[:,None]**2*.2
poe(C[7],baque(36.7,5),1.5)
for k,f in enumerate((73.4,110,146.8,185,220,293.7)): poe(C[7]+.05,nota(f,5,.5,1.6,(1,.6,.4,.25,.14),.005),.17,(-.6,.6)[k%2])
for k,f in enumerate((587.3,880,1174.7)): poe(C[7]+.5+k*.16,nota(f,3,.005,h=(1,.3,.1)),.10,(k-1)*.5)
# sala
L=int(2.6*SR);ir=filt(R.normal(size=L),3800)*np.exp(-np.arange(L)/SR*2.6);ir/=np.sqrt((ir**2).sum());N=n+L;w=np.stack([np.fft.irfft(np.fft.rfft(o[:,k],N)*np.fft.rfft(np.roll(ir,k*211),N),N)[:n] for k in(0,1)],1);o=o+w*.30
o*=np.minimum(1,np.clip((D-T)/1.6,0,1))[:,None];o=np.tanh(o/np.percentile(np.abs(o),99.7)*.85);sf.write('/tmp/blen/musica.wav',o*.92,SR);print('som',D,np.sqrt((o**2).mean()))
