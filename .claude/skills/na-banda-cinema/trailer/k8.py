# titulo: letras douradas da capa do dono, com entrada em clarao, brilho a varrer e faiscas
import numpy as np;from PIL import Image,ImageFilter,ImageDraw
im=Image.open('/tmp/blen/poster.png').convert('RGB');N=125;r=np.random.default_rng(9);P=r.random((70,5));W,H=1280,536;yy,xx=np.mgrid[0:H,0:W]
for i in range(N):
    k=i/(N-1);e=1-(1-k)**3;w=890+105*e;h=w*H/W;x0=512-w/2;y0=1036-h/2
    a=np.asarray(im.transform((W,H),Image.EXTENT,(x0,y0,x0+w,y0+h),Image.BICUBIC).filter(ImageFilter.UnsharpMask(2,60,2))).astype(float)
    v=np.clip((yy/H-.02)/.14,0,1)[...,None]*np.clip((1-yy/H)/.06,0,1)[...,None];a*=v
    ouro=np.clip((a[...,0]-a[...,2]-70)/90,0,1)[...,None]; s=np.exp(-((xx+yy*.5-(-350+((i-14)/58)*2100))/85.)**2)[...,None] if i>14 else 0
    a=a*min(1,.15+i/9)+ouro*s*np.array([150,135,95])+np.exp(-i/5)*np.array([95,70,34])*np.exp(-((yy-280)/170.)**2)[...,None]
    d=Image.new('L',(W,H));D=ImageDraw.Draw(d)
    for u,q,z,t,f in P: X=((u+.06*k*(1+z))%1)*W;Y=((q-.22*k*(.5+t))%1)*H;R=.8+z*1.9;D.ellipse([X-R,Y-R,X+R,Y+R],fill=int(60+150*abs(np.sin(f*6+k*5))))
    a+=np.asarray(d.filter(ImageFilter.GaussianBlur(.9))).astype(float)[...,None]*np.array([.75,.5,.2]);Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'k8/{i:04d}.jpg',quality=95)
