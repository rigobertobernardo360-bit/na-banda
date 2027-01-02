# entra.py <filme> <direcao> : imagens, vozes e guiao do filme entram no jogo
import sys,json,os,glob,re,shutil,subprocess,hashlib
F,DI=sys.argv[1:3];J='/home/user/jogo/';D=J+f'filme/{F}/';os.makedirs(D,exist_ok=True)
for f in glob.glob(f'/tmp/blen/w{F}/*.webp'): shutil.copy(f,D)
U=json.load(open(f'/tmp/blen/w{F}/u.json'))
for q in json.load(open(f'/tmp/lab/{F}.json')):
    k=q['id'][len(F)+1:];p=f'/tmp/lab/o/{F}/{k}.json';u=json.load(open(p)).get('u') if os.path.exists(p) else None
    U[k]=round(max(.12,min(.88,u if u is not None else .5)),2)
p=J+f'nova/o-{F}.js'
if not os.path.exists(p): shutil.copy(f'/tmp/lab/o-{F}.js',p)
s=open(p).read()
if 'fo:{' not in s: s=s.replace(' t:String.raw`',' fo:{v:0,u:%s},\n t:String.raw`'%json.dumps(U,separators=(',',':')),1)
s=re.sub(r'// EM PRODUCAO:[^\n]*\n','',s);open(p,'w').write(s)
V=J+'.claude/skills/na-banda-intelligent-voice-director/scripts';print(subprocess.run(['/tmp/voz/v1/bin/python','montar.py',DI],cwd=V,capture_output=True,text=True).stdout[-700:])
d=J+'sons/x';n=0
for q in json.load(open(f'/tmp/lab/{F}.json')): shutil.copy(q['au'],d);n+=1
m=d+'/mapa.json';h=open(J+'index.html',encoding='utf8').read();v=hashlib.md5(open(m,'rb').read()+b''.join(open(f,'rb').read() for f in sorted(glob.glob(f'{d}/*.mp3')))).hexdigest()[:8]
h=re.sub(r'x/mapa\.json\?v=[0-9a-f]+',f'x/mapa.json?v={v}',h);h=re.sub(r"(k\+'\.mp3\?v=)[0-9a-z]+(')",rf"\g<1>{v}\2",h,count=1)
a="if(!window.nbOrig?.cem)await sc('o-cem.js');";b=f"if(!window.nbOrig?.{F})await sc('o-{F}.js').catch(()=>{{}});"
if b not in h: assert h.count(a)==1;h=h.replace(a,a+b)
open(J+'index.html','w',encoding='utf8').write(h);print(n,'vozes dos clipes; versao das vozes',v,'; planos com foco',len(U))
