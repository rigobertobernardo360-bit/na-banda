# mistura final: voz + musica (baixa quando ha voz) + efeitos, -14 LUFS, pico real <= -1 dB
import sys,json,numpy as np,soundfile as sf,pyloudnorm as pl
from scipy.signal import butter,sosfilt,resample_poly
P=sys.argv[1];v,s=sf.read(P+"/public/voz.wav");mu,_=sf.read(P+"/public/musica.wav");fx,_=sf.read(P+"/public/efeitos.wav");n=min(len(v),len(mu),len(fx));v,mu,fx=v[:n],mu[:n],fx[:n]
e=np.convolve(np.abs(v),np.ones(2400)/2400,"same");alvo=np.clip(e/.05,0,1);g=np.zeros(n);x=0;h=240
at,re=np.exp(-h/s/.05),np.exp(-h/s/.38);k=[]
for a in alvo[::h]:x=(at if a>x else re)*x+(1-(at if a>x else re))*a;k.append(x)
k=np.interp(np.arange(n),np.arange(len(k))*h,k)[:,None]
M=pl.Meter(s);lm=M.integrated_loudness(mu);mu=mu*10**((-20.5-lm)/20);lf=M.integrated_loudness(fx);fx=fx*10**((-22-lf)/20)
banda=lambda x:sosfilt(butter(1,[700,4500],"band",fs=s,output="sos"),x,axis=0)
mu=mu*(1-.62*k)-banda(mu)*k*.18;fx=fx*(1-.52*k);V=np.stack([v,v],1);V*=10**((-15.5-M.integrated_loudness(V))/20)
m=V+mu+fx
def limita(m,t=.86):
    p=np.abs(resample_poly(m,4,1,axis=0)).max(1).reshape(-1,4).max(1);g=np.minimum(1,t/np.maximum(p,1e-6));from scipy.ndimage import minimum_filter1d,uniform_filter1d;g=uniform_filter1d(minimum_filter1d(g,481),241);return m*g[:,None]
for _ in range(3):m=limita(m*10**((-14-M.integrated_loudness(m))/20))
sf.write(P+"/public/mistura.wav",m,s,subtype="PCM_24")
vz=k[:,0]>.5;r=lambda x:20*np.log10(np.sqrt((x[vz]**2).mean())+1e-9)
print("LUFS %.1f  pico %.2f dB  voz acima do fundo: %.1f dB"%(M.integrated_loudness(m),20*np.log10(np.abs(resample_poly(m,4,1,axis=0)).max()),r(V)-r(mu+fx)))
