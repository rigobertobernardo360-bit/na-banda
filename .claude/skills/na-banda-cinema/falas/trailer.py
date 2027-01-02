# trailer.py <filme> : trailer de qualquer filme, dos planos ja feitos. A voz manda nos cortes; a musica acompanha.
# tr-<filme>.json : {"dir":"30-mil","titulo":"OS 850 MILHÕES","sub":"...","q":[{"p":"a2-2","f":"texto da fala","i":[2],"a":.6,"d":.5,"x":50}|{"p":..,"s":1.1}],"rap":[...]}
import sys,json,os,re,subprocess,numpy as np,cv2
F=sys.argv[1];_a=os.path.abspath(__file__);J=_a.split('/.claude/')[0]+'/' if '/.claude/' in _a else '/home/user/jogo/';B='/tmp/lab/tr/';Q=json.load(open(f'/tmp/lab/tr-{F}.json'));os.chdir(J+'.claude/skills/na-banda-intelligent-voice-director/scripts');sys.path.insert(0,'.')
from montar import *
from PIL import Image,ImageDraw,ImageFont
E=elenco();N=json.load(open(f'{OBRA}/notas.json'));X={chave(x['texto']):x for x in falas([Q['dir']])};FPS=24;W,H=1280,536;SA=44100
pes=subprocess.run(['true']);V=[];C=[];t=0;L=[]
def parte(x,i):
    k,n=melhor(x,i,E[x['quem']]['ref'],N);p=x['partes'][i];assert k,x['texto'];y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',k,'-af',f"atempo={p.get('ritmo',1)},highpass=f=60,acompressor=threshold=-22dB:ratio=3:attack=6:release=140:makeup=3",'-ar',str(SA),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,'f4').copy();e=np.convolve(np.abs(y),np.ones(900)/900,'same');a=np.flatnonzero(e>e.max()*.04);y=y[max(0,a[0]-900):a[-1]+5000];q=np.abs(y)>np.abs(y).max()*.08;y=y/np.sqrt((y[q]**2).mean())*.17;y[-1500:]*=np.linspace(1,0,1500);return y,p['t']
def inicio(x,i):  # onde comeca a parte i no som do filme (para acertar a boca do clipe)
    s=0
    for j in range(i): s+=len(apara(sf.read(melhor(x,j,E[x['quem']]['ref'],N)[0],dtype='float32')[0]))/SR/x['partes'][j].get('ritmo',1)+x['partes'][j].get('pausa',350)/1000
    return s
S9=[]
for q in Q['q']:
    if 's' in q: S9.append((t,q['p'],q.get('o',0),q.get('x',50)));t+=q['s'];continue
    x=X[chave(q['f'])];t0=t;t+=q.get('a',.4);off=0
    for n,i in enumerate(q.get('i',range(len(x['partes'])))):
        y,tx=parte(x,i);d=len(y)/SA
        if n==0: off=inicio(x,i)
        V.append((t,y));L.append([round(t-.05,2),round(t+d+.2,2),tx.strip('"')]);t+=d+.22
    t+=q.get('d',.35)-.22;S9.append((t0,q['p'],max(0,off+.25-q.get('a',.4)) if os.path.exists(f'/tmp/lab/c/{F}/{q["p"]}.mp4') else 0,q.get('x',50)))
TI=t;D=TI+5.4;n=int(D*SA);corte=[s[0] for s in S9]+[TI]
# --- musica: a mesma escrita do trailer de Cem Kwanzas, com os cortes deste
so=open(J+'.claude/skills/na-banda-cinema/trailer/som.py').read();fr=Q.get('acto',[0,.14,.28,.42,.55,.7,.86]);cc=[min(corte,key=lambda z:abs(z-f*TI)) for f in fr]+[TI]
so=so.replace('D=29.2',f'D={D}').replace('C=[0,4.2,7.4,10.6,13.2,16.6,20.6,24.0]',f'C={cc}').replace('/tmp/blen/musica.wav',B+'musica.wav').replace('default_rng(7)',f"default_rng({Q.get('sem',11)})").replace('i*2.05',f'i*{TI/11.7:.3f}')
if Q.get('tom'): so=so.replace('M=[146.8,174.6,164.8,220,207.7,174.6,164.8,138.6]',f"M={Q['tom']}")
open(B+'som.py','w').write(so);subprocess.run([sys.executable,B+'som.py'],check=True);m,_=sf.read(B+'musica.wav');m=m[:n];voz=np.zeros(n)
for a,y in V: i=int(a*SA);voz[i:i+len(y)]+=y[:n-i]
e=np.convolve(np.abs(voz),np.ones(9000)/9000,'same');g=1-.62*np.clip(e/.05,0,1);r=np.random.default_rng(3);l9=int(.9*SA);ir=r.normal(size=l9)*np.exp(-np.arange(l9)/SA*7);ir/=np.sqrt((ir**2).sum());N9=n+l9;w=np.fft.irfft(np.fft.rfft(voz,N9)*np.fft.rfft(ir,N9),N9)[:n]
o=m*.62*g[:len(m),None]+((voz+w*.10)[:,None]*1.25)[:len(m)];sf.write(B+'mistura.wav',np.tanh(o*1.15)/1.05,SA)
# --- imagem
ft=lambda f,s:ImageFont.truetype('/tmp/blen/f/'+f,s)
def letra(li):
    i=Image.new('RGBA',(W,H));d=ImageDraw.Draw(i);[d.text((W/2,y),s,font=f,fill=c,anchor='mm',stroke_width=k,stroke_fill='#000') for s,f,y,c,k in li];a=np.asarray(i).astype('f4')/255;return a[...,:3]*a[...,3:],a[...,3:]
def cabe(s,f,mx):
    z=mx
    while ft(f,z).getlength(s)>W*.86: z-=2
    return ft(f,z)
FI=letra([(Q['titulo'],cabe(Q['titulo'],'cinzel900.ttf',86),H*.40,'#e8c478',0),(Q.get('sub','NOVELA INTERACTIVA'),ft('rubik600.ttf',23),H*.53,'#e1e1e1',0),('jogonabanda.com',ft('rubik600.ttf',34),H*.68,'#ffffff',0),('Imagens de cinema. Os gráficos do jogo são diferentes.',ft('rubik600.ttf',16),H*.80,'#a5a5a5',0)])
def parte_l(s):
    f=ft('rubik600.ttf',27);o9=[];c=''
    for p in s.split():
        if f.getlength(c+' '+p)>W*.7: o9.append(c);c=p
        else: c=(c+' '+p).strip()
    return o9+[c]
LT=[letra([(z,ft('rubik600.ttf',27),H-52-34*(len(parte_l(s))-1-j),'#fff6e2',3) for j,z in enumerate(parte_l(s))]) for _,_,s in L]
for leg in(0,1):
    sai=B+f'{F}-trailer'+('-leg' if leg else '')+'.mp4';pr=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',B+'mistura.wav','-c:v','libx264','-preset','slow','-crf','19' if leg else '23','-maxrate','5000k' if leg else '2200k','-bufsize','9000k' if leg else '4400k','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k' if leg else '128k','-movflags','+faststart','-shortest',sai],stdin=subprocess.PIPE)
    Y,XX=np.mgrid[0:H,0:W].astype('f4');vg=1-.40*np.clip((np.hypot(XX/W-.5,Y/H-.5)*1.3-.35)/.7,0,1)[...,None]**1.5;rg=np.random.default_rng(1);gr=[rg.normal(0,.012,(H,W,1)).astype('f4') for _ in range(7)];ia=-1
    for f in range(int(D*FPS)):
        T9=f/FPS
        if T9<TI:
            i=max(j for j,s in enumerate(S9) if s[0]<=T9+1e-6);a,p,off,xx=S9[i];v=T9-a;fimp=S9[i+1][0] if i+1<len(S9) else TI
            if i!=ia:
                ia=i;VC=None;cl=f'/tmp/lab/c/{F}/{p}.mp4';cl=cl if os.path.exists(cl) else J+f'filme/{F}/{p}.mp4'
                if os.path.exists(cl): VC=cv2.VideoCapture(cl);vn=-1
                else: A=cv2.cvtColor(cv2.imread((f'/tmp/blen/w{F}/' if os.path.exists(f'/tmp/blen/w{F}/{p}.webp') else J+f'filme/{F}/')+p+'.webp'),cv2.COLOR_BGR2RGB).astype('f4')/255
            if VC:
                al=int((v+off)*24)
                while vn<al:
                    ok,fr=VC.read();vn+=1
                    if not ok: vn=10**9;break
                    A=cv2.cvtColor(fr,cv2.COLOR_BGR2RGB).astype('f4')/255
            k=v/max(.1,fimp-a);z=(1.05+.055*k)*W/A.shape[1];hh=A.shape[0];ww=A.shape[1];cx,cy=ww*(.5+(.006 if i%2 else -.006)*(k*2-1)),hh*.47;im=cv2.warpAffine(A,np.float32([[z,0,W/2-cx*z],[0,z,H/2-cy*z]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
            im=im*vg+gr[f%7]
            if T9<.6: im=im*(T9/.6)
            if leg:
                for (b,c,_),l8 in zip(L,LT):
                    if b<=T9<c: im=im*(1-l8[1])+l8[0]
        else: u=T9-TI;k=np.clip((u-.15)/.8,0,1)*np.clip((D-T9)/.7,0,1);im=np.zeros((H,W,3),'f4')+gr[f%7]*.5;im=im*(1-FI[1]*k)+FI[0]*k
        pr.stdin.write((np.clip(im,0,1)*255).astype('u1').tobytes())
    pr.stdin.close();pr.wait()
json.dump(dict(f=f'{F}-trailer',v=1,p=[[round(s[0],2),s[3]] for s in S9]+[[round(TI,2),-1]],l=L),open(B+F+'-vd.json','w'),ensure_ascii=False)
subprocess.run(['ffmpeg','-v','error','-y','-i',B+f'{F}-trailer.mp4','-an','-vf','crop=iw*.86:ih,scale=640:312','-crf','28','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',B+f'{F}-trailer-p.mp4'],check=True);subprocess.run(['ffmpeg','-v','error','-y','-ss',str(Q.get('capa',1.5)),'-i',B+f'{F}-trailer.mp4','-frames:v','1','-c:v','libwebp','-quality','78',B+f'{F}-trailer.webp'],check=True);print('TRAILER',round(D,1),'s',os.path.getsize(B+f'{F}-trailer.mp4')//1024,'KB')
