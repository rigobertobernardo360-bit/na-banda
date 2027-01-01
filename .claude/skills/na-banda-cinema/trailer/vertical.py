from PIL import Image,ImageDraw,ImageFont
import subprocess
F='/tmp/blen/f/';W,H=1080,1920
P=[(0,50),(4.2,55),(7.4,69),(10.6,44),(13.2,50),(16.6,70),(20.6,62),(24,None)];FIM=29.2
L=[(.85,3.6,'Diga-me uma coisa:'),(3.6,6.5,'quanto vale, para si,|uma nota de cem kwanzas?'),(7.85,10.1,'Ele rouba sempre|a mesma coisa.'),(11.05,12.6,'Ela deixa.'),(13.35,15.6,'E hoje, pela primeira vez,|alguém com muito dinheiro'),(15.6,18,'quer que ele pare.'),(18.15,20.3,'E ninguém faz|a pergunta certa.'),(20.35,22,'Não lhe digo mais nada.'),(22,23.95,'Veja com os seus olhos.')]
def txt(d,y,t,f,c,sp=1.25):
    for l in t.split('|'):
        w=d.textlength(l,font=f);d.text(((W-w)/2+2,y+3),l,font=f,fill=(0,0,0,200));d.text(((W-w)/2,y),l,font=f,fill=c);y+=f.size*sp
R=lambda s:ImageFont.truetype(F+'rubik600.ttf',s);C=lambda s:ImageFont.truetype(F+'cinzel900.ttf',s)
b=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(b);txt(d,250,'CEM KWANZAS',C(92),(232,196,120,255));txt(d,372,'NOVELA INTERACTIVA',R(34),(225,225,225,255));txt(d,1560,'ESTREIA HOJE · 21H',R(58),(255,255,255,255));txt(d,1640,'No Cine Banda, dentro do jogo',R(38),(205,205,205,255));txt(d,1704,'jogonabanda.com',R(50),(232,196,120,255));b.save('b.png')
for i,(a,z,t) in enumerate(L):
    m=Image.new('RGBA',(W,H),(0,0,0,0));txt(ImageDraw.Draw(m),1392,t,R(52),(255,255,255,255));m.save(f'l{i}.png')
CW=640;VH=904;Y=476;fl='';n=len(P)
fl+='[0]split=%d%s;'%(n,''.join(f'[s{i}]' for i in range(n)))
for i,(t,f) in enumerate(P):
    e=P[i+1][0] if i<n-1 else FIM
    cr=f'crop={CW}:536:{max(0,min(1280-CW,1280*f/100-CW/2)):.0f}:0,scale={W}:{VH}:flags=lanczos,unsharp=5:5:.5' if f is not None else f'scale={W}:-2:flags=lanczos,pad={W}:{VH}:0:(oh-ih)/2:black'
    fl+=f'[s{i}]trim={t}:{e},setpts=PTS-STARTPTS,{cr},setsar=1[v{i}];'
fl+=''.join(f'[v{i}]' for i in range(n))+f'concat=n={n}:v=1[c];[c]pad={W}:{H}:0:{Y}:0x07080b[q];[q][1]overlay[o];';a='o'
for i,(s,z,t) in enumerate(L): fl+=f"[{a}][{i+2}]overlay=enable='between(t,{s},{z})'[o{i}];";a=f'o{i}'
fl+=f'[{a}]null[v]'
subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/blen/cem-trailer.mp4','-i','b.png']+sum([['-i',f'l{i}.png'] for i in range(len(L))],[])+['-filter_complex',fl,'-map','[v]','-map','0:a','-r','24','-c:v','libx264','-crf','19','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','v.mp4'],check=True)
