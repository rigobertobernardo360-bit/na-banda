# Escolhe a melhor tomada de cada fala, limpa, masteriza e monta a linha de tempo (voz.wav + tempo.json com palavras).
# python montar_voz.py projects/001-a-chamada production/narration/001/tomadas
import warnings;warnings.filterwarnings('ignore')
import subprocess as sp,sys,json,glob,os,re,unicodedata,difflib,numpy as np,soundfile as sf,librosa,pyloudnorm as pl
from scipy.signal import butter,sosfilt
from faster_whisper import WhisperModel
pj,tk=sys.argv[1:3];G=json.load(open(pj+"/guiao.json"));SR=48000
m=WhisperModel(os.environ.get("WHISPER","/home/user/tools/models/faster-whisper-large-v3-turbo-ct2"),device="cpu",compute_type="int8",cpu_threads=3)
N=lambda s:"".join(c for c in unicodedata.normalize("NFD",s.lower().replace("quanza","kwanza").replace("40 mil","quarenta mil")) if c.isalnum())
cf=tk+"/notas.json";C=json.load(open(cf)) if os.path.exists(cf) else {}
def nota(f,t):
    k=os.path.basename(f)+str(int(os.path.getmtime(f)))
    if k not in C:
        y,_=librosa.load(f,sr=16000);s=list(m.transcribe(y,language="pt",beam_size=2,word_timestamps=True)[0]);tx=" ".join(x.text for x in s)
        f0,v,_=librosa.pyin(y,fmin=50,fmax=300,sr=16000);q=f0[v&np.isfinite(f0)]
        if len(q)<5:q=np.array([60.]*5) # quase sussurro: penaliza
        C[k]={"tx":tx,"lp":float(np.mean([x.avg_logprob for x in s] or [-9])),"f0":float(np.median(q)),"var":float(np.std(12*np.log2(q/np.median(q)))),"pal":[[w.word.strip(),w.start,w.end] for x in s for w in x.words]}
        json.dump(C,open(cf,"w"))
    o=C[k];o["sim"]=difflib.SequenceMatcher(None,N(o["tx"]),N(t)).ratio();return o
def corta(y,sr):
    e=librosa.feature.rms(y=y,frame_length=1024,hop_length=256)[0];i=np.where(e>e.max()*.018)[0];a=max(0,i[0]*256-int(.03*sr));b=min(len(y),i[-1]*256+int(.14*sr));return y[a:b],a/sr
def shelf(y,f,g,hi=True):
    s=butter(2,f,"high" if hi else "low",fs=SR,output="sos");return y+(10**(g/20)-1)*sosfilt(s,y)
def comp(y,th=-22,r=3,at=.006,re=.12):
    e=0;h=48;L=np.abs(y)[:len(y)//h*h].reshape(-1,h).max(1);g=[];A,R=np.exp(-h/SR/at),np.exp(-h/SR/re)
    for x in L:
        e=(A if x>e else R)*e+(1-(A if x>e else R))*x;d=20*np.log10(e+1e-6)-th;g.append(-max(0,d)*(1-1/r))
    return y*10**(np.interp(np.arange(len(y)),np.arange(len(g))*h,g)/20)
def sala(y,w,t=.5,cor=3500):
    r=np.random.default_rng(3);n=int(t*SR);ir=r.normal(size=n)*np.exp(-np.arange(n)/SR*6.9/t);ir=sosfilt(butter(1,[250,cor],"band",fs=SR,output="sos"),ir);ir/=np.sqrt((ir**2).sum());from scipy.signal import fftconvolve;c=fftconvolve(y,ir);o=np.zeros(len(c));o[:len(y)]=y;return o+w*c
def alinha(t,pal,fim):
    # as legendas usam sempre a ortografia do guiao; o Whisper so da os tempos
    W=t.split();K=[N(w) for w in W];P=[]
    for w,a,b in pal:
        k=N(w)
        if k=="quarentamil":P+=[("quarenta",a,(a+b)/2),("mil",(a+b)/2,b)]
        elif k:P.append((k,a,b))
    A="".join(K);ia=[i for i,k in enumerate(K) for _ in k];B="".join(p[0] for p in P);ib=[p[1]+(p[2]-p[1])*j/len(p[0]) for p in P for j in range(len(p[0]))]
    ini={};
    for bl in difflib.SequenceMatcher(None,A,B,False).get_matching_blocks():
        for d in range(bl.size):ini.setdefault(ia[bl.a+d],ib[bl.b+d])
    pos=[ini.get(i) for i in range(len(W))];pos[0]=pos[0] if pos[0] is not None else 0
    q=[i for i,p in enumerate(pos) if p is not None];pos=[float(np.interp(i,q,[pos[j] for j in q])) for i in range(len(W))]
    return [[w,round(p,3),round(pos[i+1] if i+1<len(W) else fim,3)] for i,(w,p) in enumerate(zip(W,pos))]
pos=0.;out=np.zeros(SR*90);T=[]
for f in G["falas"]:
    c=sorted(glob.glob(f"{tk}/{f['id']}_*.wav"));alvo=102 if f["v"]=="n" else 83
    n=[(nota(x,f["t"]),x) for x in c];n=[(o["sim"]*3+o["lp"]*.6+min(o["var"],4)*.08-abs(12*np.log2(o["f0"]/alvo))*.07,o,x) for o,x in n]
    if f.get("tomada") is not None:n=[q for q in n if q[2].endswith(f"_{f['tomada']}.wav")]
    s,o,x=max(n,key=lambda q:q[0]);y,sr=sf.read(x);y=librosa.resample(y,orig_sr=sr,target_sr=SR);y,a=corta(y,SR)
    y=sosfilt(butter(2,65,"high",fs=SR,output="sos"),y);v=f.get("vel",G.get("vel",1.))
    if v!=1:y=np.frombuffer(sp.run(["ffmpeg","-v","error","-f","f64le","-ar","48000","-ac","1","-i","-","-af",f"atempo={v}","-f","f64le","-"],input=y.tobytes(),capture_output=True).stdout)
    y=shelf(y,180,2.2,False);y=y-.22*sosfilt(butter(1,[260,480],"band",fs=SR,output="sos"),y);y=shelf(y,4800,2.5)
    y=comp(y/np.abs(y).max()*.8)
    if f["v"]=="c":y=sosfilt(butter(2,[190,5200],"band",fs=SR,output="sos"),y)*.55+y*.6;y=sala(np.tanh(y*1.6)/1.6,.22,.9)
    else:y=sala(y,.035,.35)
    y*=10**((-17-pl.Meter(SR).integrated_loudness(np.pad(y,(0,max(0,SR//2-len(y))))))/20)
    dur=(len(y)/SR)-(.9 if f["v"]=="c" else .35);pos+=f.get("antes",.2);i=int(pos*SR);out[i:i+len(y)]+=y
    T.append({"id":f["id"],"v":f["v"],"t":f["t"],"a":round(pos,3),"b":round(pos+dur,3),"pal":alinha(f["t"],[[w,pos+max(0,p-a)/v,pos+max(0,q-a)/v] for w,p,q in o["pal"]],pos+dur)})
    print(f["id"],os.path.basename(x),"sim %.2f lp %.2f f0 %d var %.1f"%(o["sim"],o["lp"],o["f0"],o["var"]),"%.2f-%.2f"%(pos,pos+dur),o["tx"],flush=True);pos+=dur
json.dump(C,open(cf,"w"));fim=pos+G.get("cauda",2.6);out=out[:int(fim*SR)];out=np.clip(out,-.97,.97)
os.makedirs(pj+"/public",exist_ok=True);sf.write(pj+"/public/voz.wav",out,SR,subtype="PCM_24");json.dump({"dur":round(fim,3),"falas":T},open(pj+"/src/tempo.json","w"),ensure_ascii=False,indent=0);print("total",fim)
