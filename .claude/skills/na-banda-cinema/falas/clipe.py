# clipe.py <cem|mil> <plano> : filma, da a cor do filme e grava  c/<filme>/<plano>.mp4 (sem som) ; VOZ=1 faz tambem uma versao com som
import sys,subprocess,io,json,os,numpy as np
from PIL import Image,ImageFilter
src=open('/tmp/blen/revela.py').read();a=src.index('def cor(');b=src.index('U={}');exec(src[a:b])
FI,PL=sys.argv[1:3];pa=f'/tmp/lab/o/{FI}/{PL}/';I=json.load(open(pa+'info.json'));W,H=1024,576;D=f'/tmp/lab/c/{FI}/';os.makedirs(D,exist_ok=True)
r=subprocess.Popen(['node','/tmp/lab/roda.mjs',pa],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,cwd='/home/user/jogo')
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(I['fps']),'-i','-','-c:v','libx264','-preset','slow','-crf','24','-pix_fmt','yuv420p','-tune','film','-movflags','+faststart','-g','48',D+PL+'.mp4'],stdin=subprocess.PIPE)
buf=b'';n=0;from concurrent.futures import ThreadPoolExecutor as T
def um(j): return cor(Image.open(io.BytesIO(j)).convert('RGB').resize((W,H),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.1,35,2))).tobytes()
def jpgs():
    global buf
    while 1:
        d=r.stdout.read(1<<18)
        if not d: break
        buf+=d
        while 1:
            e=buf.find(b'\xff\xd9\xff\xd8')
            if e<0: break
            yield buf[:e+2];buf=buf[e+2:]
    if buf: yield buf
L=list(jpgs())
with T(4) as t:
    for o in t.map(um,L): ff.stdin.write(o);n+=1
q=np.asarray(Image.open(io.BytesIO(L[len(L)//2])).convert('L')).mean();print('ESCURO',PL) if q<12 else 0;ff.stdin.close();ff.wait();print(PL,n,'de',I['N'],os.path.getsize(D+PL+'.mp4')//1024,'KB',flush=True);assert n==I['N']
if os.environ.get('VOZ'):
    au=next(q['au'] for q in json.load(open(f'/tmp/lab/{FI}.json')) if q['id']==f'{FI}-{PL}');subprocess.run(['ffmpeg','-v','error','-y','-i',D+PL+'.mp4','-i',au,'-filter_complex','[1:a]adelay=250|250,apad[a]','-map','0:v','-map','[a]','-shortest','-c:v','copy','-c:a','aac','-b:a','128k',D+PL+'-voz.mp4'],check=True)
