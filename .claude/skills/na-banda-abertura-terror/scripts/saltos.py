# mede a diferenca entre fotogramas seguidos e assinala os que saltam em relacao aos vizinhos
import cv2,numpy as np,sys
c=cv2.VideoCapture(sys.argv[1]);p=None;d=[];b=[];l=[]
while 1:
    o,f=c.read()
    if not o:break
    g=cv2.GaussianBlur(cv2.resize(cv2.cvtColor(f,6),(270,480),interpolation=3),(0,0),1.5).astype(np.float32);l.append(g.mean())
    if p is not None:
        x=np.abs(g-p);d.append(x.mean());b.append(cv2.blur(x,(24,24)).max())
    p=g
d=np.array(d);b=np.array(b)
def pico(v):
    return [(i+1,round(float(v[i]),2)) for i in range(2,len(v)-2) if v[i]>2.2*np.median(np.r_[v[max(0,i-6):i],v[i+1:i+7]])+.25]
print('n',len(l),'dif media',d.mean().round(3),'max',d.max().round(3),'em',d.argmax()+1);print('saltos globais',pico(d));print('saltos locais',pico(b));print('luz por s',[round(float(x),1) for x in l[::25]])
