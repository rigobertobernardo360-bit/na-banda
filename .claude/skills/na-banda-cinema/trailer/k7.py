# Kalunga: aproximacao lenta sobre a capa enviada pelo dono, com po a flutuar e um clarao a passar
import numpy as np;from PIL import Image,ImageFilter
im=Image.open('/tmp/blen/poster.png').convert('RGB');N=82;r=np.random.default_rng(4);P=r.random((46,5));W,H=1280,536
yy,xx=np.mgrid[0:H,0:W]
for i in range(N):
    k=i/(N-1);w=1010-250*(k**.85);h=w*H/W;cx=512+(480-512)*k;cy=300-18*k;x0=min(max(0,cx-w/2),1024-w);y0=max(76,cy-h/2)
    a=np.asarray(im.transform((W,H),Image.EXTENT,(x0,y0,x0+w,y0+h),Image.BICUBIC).filter(ImageFilter.UnsharpMask(2,60,2))).astype(float)
    l=np.exp(-((xx-(-250+k*1700))/260.)**2)[...,None]*np.array([26,17,8]);a=a*(.72+.28*min(1,k*4))+l*(a/255+.15)
    d=Image.new('L',(W,H));q=d.load()
    from PIL import ImageDraw;D=ImageDraw.Draw(d)
    for u,v,z,s,f in P: X=((u+.05*k*(1+z))%1)*W;Y=((v-.09*k*(.5+s))%1)*H;R=1+z*3.2;D.ellipse([X-R,Y-R,X+R,Y+R],fill=int(50+90*abs(np.sin(f*6+k*3))))
    a+=np.asarray(d.filter(ImageFilter.GaussianBlur(1.6))).astype(float)[...,None]*np.array([.55,.42,.24]);Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'k7/{i:04d}.jpg',quality=95)
