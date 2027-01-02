# ao-alto.py <filme> "<TÍTULO>" "<linha da estreia>" [pasta] : versao 1080x1920 do trailer feito por falas/trailer.py.
# Le <pasta>/<filme>-trailer.mp4 e <filme>-vd.json (pasta: /tmp/lab/tr/). Usa o desenho de na-banda-cinema/trailer/vertical.py. Sai <filme>-ao-alto.mp4
import json,re,sys,os,subprocess,tempfile,textwrap
F,TIT,EST=sys.argv[1:4];B=os.path.abspath(sys.argv[4] if len(sys.argv)>4 else '/tmp/lab/tr')+'/'
d=json.load(open(B+F+'-vd.json'));s=open(os.path.dirname(os.path.abspath(__file__))+'/../na-banda-cinema/trailer/vertical.py').read()
P=[(a,None if x<0 else x) for a,x in d['p']];L=[]
for a,b,t in d['l']:
    q=textwrap.wrap(t,36);assert len(q)<3,'legenda com 3 linhas tapa a data, partir em duas no vd.json: '+t;L.append((a,b,'|'.join(q)))
s=re.sub(r'^P=.*$',lambda _:f'P={P};FIM={P[-1][0]+5.4}',s,flags=re.M);s=re.sub(r'^L=.*$',lambda _:f'L={L}',s,flags=re.M)
for a,b in(("'CEM KWANZAS',C(92)",f'{TIT!r},C({min(92,int(92*15/max(15,len(TIT))))})'),("'ESTREIA HOJE · 21H'",repr(EST)),("'/tmp/blen/cem-trailer.mp4'",repr(B+F+'-trailer.mp4')),("'v.mp4'",repr(B+F+'-ao-alto.mp4'))):
    assert a in s,'o vertical.py mudou: '+a;s=s.replace(a,b)
with tempfile.TemporaryDirectory() as t: subprocess.run([sys.executable,'-c',s],cwd=t,check=True)
print('PRONTO',B+F+'-ao-alto.mp4')
