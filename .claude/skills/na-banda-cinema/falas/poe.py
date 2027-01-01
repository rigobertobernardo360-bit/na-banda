# poe.py <filme> : leva os clipes prontos para o jogo (filme/<f>/<plano>.mp4 + primeira imagem) e actualiza a lista no guiao
import sys,os,subprocess,glob,re,json
from PIL import Image
F=sys.argv[1];J='/home/user/jogo/';D=J+f'filme/{F}/';L=[]
for f in sorted(glob.glob(f'/tmp/lab/c/{F}/*.mp4')):
    k=os.path.basename(f)[:-4]
    if k.endswith('-voz'): continue
    open(D+k+'.mp4','wb').write(open(f,'rb').read())
    subprocess.run(['ffmpeg','-v','error','-y','-ss','0.13','-i',f,'-frames:v','1','/tmp/lab/q.png'],check=True);Image.open('/tmp/lab/q.png').convert('RGB').save(D+k+'.webp',quality=80,method=6)
    if os.path.exists(D+k+'-z.webp'): os.remove(D+k+'-z.webp')
    L.append(k)
p=J+f'nova/o-{F}.js';s=open(p).read();s=re.sub(r'fo:\{v:(\d+),(mv:\[[^\]]*\],)?',lambda m:'fo:{v:%d,mv:%s,'%(int(m[1])+(0 if len(sys.argv)>2 else 1),json.dumps(L,separators=(',',':'))),s,1);open(p,'w').write(s);print(len(L),'clipes',sum(os.path.getsize(D+k+'.mp4') for k in L)//1024,'KB')
