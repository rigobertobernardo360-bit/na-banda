# vozes.py <filme> <direcao> [aceita] : monta a parte as falas ja boas e faz a lista para a boca; diz o que falta
import sys,json,os,subprocess,re
os.chdir('/home/user/jogo/.claude/skills/na-banda-intelligent-voice-director/scripts');sys.path.insert(0,'.')
from montar import *
F,DI=sys.argv[1:3];E=elenco();N=json.load(open(f'{OBRA}/notas.json'));D='/tmp/lab/vx/';os.makedirs(D,exist_ok=True)
P=[p for p in json.load(open(f'/tmp/claude-0/s/053221179292/scratchpad/v-{F}/p.json'))['P'] if p['pt']];mu=set(open(f'/tmp/lab/mudos-{F}.txt').read().strip().split(','))
X={chave(x['texto']):x for x in falas([DI])};L=[];fa=[]
for p in P:
    if p['id'] in mu: continue
    t=' '.join(p['pt']);x=X.get(chave(t))
    if not x: fa.append((p['id'],'SEM FALA',t));continue
    w=D+x['id']+'.mp3'
    if not os.path.exists(w):
        y,av=monta(x,E[x['quem']]['ref'],N)
        if y is None or av: fa.append((p['id'],av));continue
        sf.write(D+'t.wav',y,SR);subprocess.run(["ffmpeg","-v","error","-y","-i",D+'t.wav',"-af","highpass=f=55,acompressor=threshold=-20dB:ratio=2:attack=8:release=160:makeup=2,loudnorm=I=-17:TP=-1.5:LRA=11,aresample=32000","-ac","1","-c:a","libmp3lame","-b:a","56k","-map_metadata","-1",w],check=True)
    L.append({'id':f"{F}-{p['id']}",'au':w,'x':t,'w':x['quem']})
json.dump(L,open(f'/tmp/lab/{F}.json','w'),ensure_ascii=False);print(len(L),'prontas;',len(fa),'faltam',fa)
