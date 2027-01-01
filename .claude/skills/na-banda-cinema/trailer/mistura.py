import numpy as np,soundfile as sf,glob,subprocess
SR=44100;D=29.2;n=int(D*SR);T='/tmp/voz/obra/tomas/';m,_=sf.read('/tmp/blen/musica.wav');voz=np.zeros(n)
def le(k,ritmo=1):
    b=subprocess.run(['ffmpeg','-v','error','-i',T+k+'-1.wav','-af',f'highpass=f=60,atempo={ritmo},acompressor=threshold=-22dB:ratio=3:attack=6:release=140:makeup=3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout
    y=np.frombuffer(b,np.float32).copy();e=np.convolve(np.abs(y),np.ones(900)/900,'same');a=np.flatnonzero(e>e.max()*.04);y=y[max(0,a[0]-900):a[-1]+6000];q=np.abs(y)>np.abs(y).max()*.08;y=y/np.sqrt((y[q]**2).mean())*.17;y[-1500:]*=np.linspace(1,0,1500);return y
fim=0
for t,k,r in [(.9,'91b57b86',1),(7.9,'dc3db582',1),(11.1,'b3fa47e4',1),(13.4,'9b6f2882',1.06),(18.2,'094f674b',1),(20.38,'e695d1bd',1.05)]:
    y=le(k,r);i=int(t*SR);print(k,t,round(t+len(y)/SR,2),'sobrepoe' if t<fim else '');fim=t+len(y)/SR;voz[i:i+len(y)]+=y[:n-i]
e=np.convolve(np.abs(voz),np.ones(9000)/9000,'same');g=1-.62*np.clip(e/.05,0,1)
# sala curta na voz, para nao soar colada
r=np.random.default_rng(3);L=int(.9*SR);ir=r.normal(size=L)*np.exp(-np.arange(L)/SR*7);ir/=np.sqrt((ir**2).sum());N=n+L;w=np.fft.irfft(np.fft.rfft(voz,N)*np.fft.rfft(ir,N),N)[:n]
o=m[:n]*.62*g[:,None]+(voz+w*.10)[:,None]*1.25;o=np.tanh(o*1.15)/1.05;sf.write('/tmp/blen/mistura.wav',o,SR);print(np.abs(o).max())
