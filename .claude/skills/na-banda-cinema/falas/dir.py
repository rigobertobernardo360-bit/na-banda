import re,json,sys
fi=sys.argv[1];import os;_p=f'/home/user/jogo/nova/o-{fi}.js';s=open(_p if os.path.exists(_p) else f'/tmp/lab/o-{fi}.js').read();D=[]
for l in s.split('\n'):
    m=re.match(r'^(?:\[[^\]]*\]\s*)?([a-z]\d?|h\d|m\d|k9)\{([^}]*)\}: (.*)$',l.strip())
    if m: D.append(m.groups())
lim=lambda t:re.sub(r'[^a-zà-ú]','',re.sub(r'\{[^}]*\}','',t.lower()))
P={'cem':'n','mil':'nm','duas':'nd'}[fi];O={};import glob;fal=0
for f in sorted(glob.glob(f'/tmp/blen/{P}/[a-z]?.json')):
    for t in json.load(open(f)):
        if not t.get('w') or t['w']=='k': continue
        x=lim(t['x']);b=max(D,key=lambda d:(d[0]==t['w'])*(len(set(re.findall(r'\w+',d[2].lower()))&set(re.findall(r'\w+',t['x'].lower())))/max(1,len(set(re.findall(r'\w+',t['x'].lower()))))));O[f"{f[-7:-5]}-{t['i']}"]={'e':b[1]};fal+=b[0]!=t['w']
json.dump(O,open(f'/tmp/lab/dir-{fi}.json','w'),ensure_ascii=False,indent=0)
import importlib.util
src=open('/tmp/lab/anima.py').read();i=src.index('EMO=');j=src.index('def suavon');exec(src[i:j]);import collections
print(fi,len(O),'sem par',fal,collections.Counter(emocao(v['e']) for v in O.values()))
for k,v in list(O.items())[:70]: print(k,emocao(v['e']),'|',v['e'][:70])
