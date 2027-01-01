# revela: cor de cinema, webp leve e a lista de onde esta a personagem. revela.py <destino> <pasta> 
import glob,os,json,sys,re
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
DST=sys.argv[1];SRC=sys.argv[2] if len(sys.argv)>2 else '/tmp/blen/q';os.makedirs(DST,exist_ok=True)
W,H=1024,576
def cor(i,f=1):
    a=np.asarray(i.convert('RGB')).astype('f4')/255;l=(a@np.array([.3,.59,.11]))[...,None];s=a*a*(3-2*a);a=a*(1-.38*f)+s*.38*f;a+=f*((1-l)**2*np.array([-.012,.002,.018])+l*l*np.array([.022,.006,-.024]));l=(a@np.array([.3,.59,.11]))[...,None];a=l+(a-l)*(1+.06*f)
    b=np.asarray(Image.fromarray((a.clip(0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(14))).astype('f4')/255;a=1-(1-a)*(1-np.clip(b-.55,0,1)*.38*f);return Image.fromarray((a.clip(0,1)*255).astype('u1'))
U={};tot=0
def grava(n,i,z,u):
    global tot
    i.save(f'{DST}/{n}.webp',quality=82,method=6);z.convert('L').convert('RGB').save(f'{DST}/{n}-z.webp',quality=86,method=6);U[n]=round(max(.12,min(.88,u)),2);tot+=os.path.getsize(f'{DST}/{n}.webp')+os.path.getsize(f'{DST}/{n}-z.webp')
for p in glob.glob(SRC+'/*.jpg'):
    n=os.path.basename(p)[:-4]
    if not re.fullmatch(r'[a-z]\d-\d+',n) or not os.path.exists(f'{SRC}/{n}-z.png'): continue
    i=Image.open(p).resize((W,H),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,45,2));grava(n,cor(i),Image.open(f'{SRC}/{n}-z.png'),json.load(open(f'{SRC}/{n}.json'))['u'])
k=Image.open('/tmp/blen/poster.png').convert('RGB')
for n,(x,y,w),u in(('j2-1',(0,74,1024),.46),('j2-3',(230,76,590),.5)):
    i=k.crop((x,y,x+w,y+w*9//16)).resize((W,H),Image.LANCZOS);z=Image.new('L',(1024,1536),40);d=ImageDraw.Draw(z);d.rectangle([600,0,1024,780],fill=75);d.polygon([(20,1000),(60,700),(330,530),(600,580),(780,760),(800,1000)],fill=170);d.ellipse([275,85,690,540],fill=215);z=z.crop((x,y,x+w,y+w*9//16)).resize((128,72)).filter(ImageFilter.GaussianBlur(3));grava(n,i,z,u)
k9=lambda n:(n.split('-')[0],int(n.split('-')[1]));U=dict(sorted(U.items(),key=lambda q:k9(q[0])));json.dump(U,open(DST+'/u.json','w'));print(len(U),'planos',tot//1024,'KB')
