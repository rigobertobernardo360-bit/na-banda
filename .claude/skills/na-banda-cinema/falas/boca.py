# tira da gravacao quando se diz cada som e transforma em formas de boca.  boca.py <lista.json> : [{"id","au","x"}] -> boca/<id>.json
import sys,json,os,re,subprocess,numpy as np,unicodedata
from faster_whisper import WhisperModel
FPS=24;OUT='/tmp/lab/boca/';os.makedirs(OUT,exist_ok=True)
V='00_Sil 01_PP 02_FF 03_TH 04_DD 05_KK 06_CH 07_SS 08_nn 09_RR 10_aa 11_E 12_I 13_O 14_U'.split();IV={v.split('_')[1]:i for i,v in enumerate(V)}
def sons(p):
    p=re.sub(r'[^a-záàâãéêíóôõúçü]','',p.lower());r=[];i=0;n=len(p)
    while i<n:
        d=p[i:i+2];c=p[i];l=1;ult=i==n-1 or p[i+1:]=='s'
        if d in('ch','lh','nh','rr','ss','qu','gu','ou','ão','õe','sc'): 
            l=2;r+={'ch':[('CH',.9)],'lh':[('nn',.6),('I',.3)],'nh':[('nn',.6),('I',.3)],'rr':[('RR',.8)],'ss':[('SS',.9)],'qu':[('KK',.6)]+([('U',.4)] if p[i+2:i+3] in'ao' else []),'gu':[('KK',.6)]+([('U',.4)] if p[i+2:i+3] in'ao' else []),'ou':[('O',1.3)],'ão':[('aa',1.1),('U',.7)],'õe':[('O',1),('I',.5)],'sc':[('SS',.9)]}[d]
        elif c in'aáàâã': r.append(('aa',1.5 if c!='a' or not ult else 1))
        elif c in'eéê': r.append(('I',.4) if c=='e' and ult and n>1 else ('E',1.5 if c!='e' else 1.1))
        elif c in'ií': r.append(('I',1.1))
        elif c in'oóôõ': r.append(('U',.7) if c=='o' and ult else ('O',1.5 if c!='o' else 1.2))
        elif c in'uúü': r.append(('U',1.1))
        elif c in'pbm': r.append(('PP',.8))
        elif c in'fv': r.append(('FF',.8))
        elif c in'td': r.append(('DD',.6))
        elif c in'nl': r.append(('nn',.6))
        elif c in'sz': r.append(('SS',.8))
        elif c=='ç': r.append(('SS',.8))
        elif c in'xj': r.append(('CH',.8))
        elif c=='c': r.append(('SS',.8) if p[i+1:i+2] in tuple('eiéíê') else ('KK',.6))
        elif c=='g': r.append(('CH',.8) if p[i+1:i+2] in tuple('eiéíê') else ('KK',.6))
        elif c in'kq': r.append(('KK',.6))
        elif c=='r': r.append(('RR',.5))
        i+=l
    return r
def onda(au): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',au,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,'f4')
M=None
def faz(q):
    global M
    M=M or WhisperModel('/home/user/tools/models/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8',cpu_threads=3)
    w=onda(q['au']);d=len(w)/16000;seg,_=M.transcribe(w,language='pt',word_timestamps=True,initial_prompt=q['x'],beam_size=1,condition_on_previous_text=False);P=[(x.word,x.start,x.end) for s in seg for x in s.words]
    N=int(d*FPS)+1;e=np.array([np.sqrt(np.mean(w[max(0,int((i/FPS-.02)*16000)):int((i/FPS+.03)*16000)]**2)+1e-9) for i in range(N)]);ref=np.percentile(e,92);e=np.clip(e/ref,0,1.25);ab=np.clip((e-.05)/.3,0,1)
    K=np.zeros((N*4,len(V)));tt=np.arange(N*4)/(FPS*4)
    for p,a,b in P:
        so=sons(p)
        if not so: continue
        a,b=max(0,a),min(d,max(b,a+.08));T=sum(z for _,z in so);t=a
        for k,z in so:
            du=(b-a)*z/T;c=t+du/2;h=max(du*.5,.03)+.045;K[:,IV[k]]=np.maximum(K[:,IV[k]],np.clip(1-np.abs(tt-c)/h,0,1)**.7*(1 if k in('PP','FF') else .92));t+=du
    S=K.sum(1,keepdims=True);K=K/np.maximum(1,S);pp=K[:,[1,2]].max(1,keepdims=True);o=[i for i in range(len(V)) if i not in(1,2)];K[:,o]*=1-pp*.85
    K=K.reshape(N,4,-1).mean(1);g=(.35+.65*np.sqrt(ab))[:,None];g=np.where(ab[:,None]<.02,.0,g);K[:,o]*=g;k=np.array([.2,.6,.2]);K=np.stack([np.convolve(np.pad(K[:,j],1,'edge'),k,'valid') for j in range(K.shape[1])],1)
    json.dump({'fps':FPS,'v':['AA_VI_'+v for v in V],'k':np.round(K,3).tolist(),'e':np.round(e,3).tolist(),'p':[(p,round(float(a),2),round(float(b),2)) for p,a,b in P],'d':d},open(OUT+q['id']+'.json','w'));print(q['id'],round(d,2),' '.join(p for p,_,_ in P),flush=True)
if __name__=='__main__':
    for q in json.load(open(sys.argv[1])):
        if not os.path.exists(OUT+q['id']+'.json'): faz(q)
