import sys,glob,os
from PIL import Image,ImageDraw
d,pre,out=sys.argv[1:4];L=[]
for p in pre.split(','): L+=sorted(glob.glob(f'{d}/{p}-*[0-9].jpg'),key=lambda q:int(q.rsplit('-',1)[1][:-4]))
n=5;w=384;h=216;I=Image.new('RGB',(n*w,((len(L)+n-1)//n)*h));D=ImageDraw.Draw(I)
for i,q in enumerate(L): x,y=i%n*w,i//n*h;I.paste(Image.open(q).resize((w,h)),(x,y));D.text((x+4,y+2),os.path.basename(q)[:-4],fill='#0f0')
I.save(out)
