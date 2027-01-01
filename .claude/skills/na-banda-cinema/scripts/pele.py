from PIL import Image,ImageFilter
import numpy as np
for k,m in dict(m2=(.72,.6,.53),pol=(.56,.46,.41)).items():
    i=Image.open(f'/home/user/jogo/gente/{k}.webp').convert('RGBA');a=np.asarray(i).astype('f4');r,g,b=a[...,0],a[...,1],a[...,2];s=((r>g*1.12)&(g>b*1.05)&(r-b>28)).astype('f4')
    if k=='pol':
        H,W=s.shape
        for x,y,q in((110,402,36),(653,404,30),(74,578,9),(693,578,9)): a[y-q:y+q,x-q:x+q,:3]=a[y+q+6:y+q+7,x-q:x+q,:3].mean((0,1));s[y-q:y+q,x-q:x+q]=0
    s=np.asarray(Image.fromarray((s*255).astype('u1')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.5))).astype('f4')[...,None]/255
    a[...,:3]*=1-s+s*np.array(m);Image.fromarray(a.clip(0,255).astype('u1'),'RGBA').save(f'tx/{k}.png')
