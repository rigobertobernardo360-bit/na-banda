exec(open('/tmp/blen/cena.py').read());limpa()
# beco, ao amanhecer, com cacimbo
fundo('#8fa6c4',.16);random.seed(4)
par=[mat(c,foto=J+'cidade/parede.webp',esc=.45,tinta=c,sujo=.85,bump=.4,r=.9) for c in('#c98f5f','#7f9a94','#b4765a','#a89a86','#6f86a0')];zn=mat(foto=J+'cidade/zinco.webp',esc=.7,bump=.8,r=.55,m=.4,sujo=.5,tinta='#9a948c');ma=mat('#3a2415',r=.7,sujo=.5);me=mat('#20242a',r=.4,m=.8)
ch=mat(foto=J+'cidade/terra.webp',esc=.4,bump=.6,r=.9,tinta='#8a7460');cx(0,8,-.2,9,40,.2,ch,0)
ag=mat('#0a0c10',r=.04,m=0,coat=1)
for x,y,a,b in((-.3,1.2,.9,.5),(.6,3.3,.6,.9),(-.7,5.4,.7,.6),(.2,7.6,1,.5),(.5,-.3,.5,.3)): o=bola(x,y,.0,1,ag,(a,b,.006))
for s in(-1,1):
    y=-2
    for i in range(7):
        w=random.uniform(2.2,3.4);h=random.uniform(2.5,3.5);o=cx(s*(2.75+random.uniform(0,.18)),y+w/2,0,1.9,w-.04,h,par[(i*2+(s>0))%5],.02);cx(s*2.55,y+w/2,h-.02,2.7,w+.1,.05,zn,0,ry=s*.07)
        if i%2==(s>0): cx(s*1.86,y+w*.5,0,.1,.85,2.0,ma,.01);cx(s*1.83,y+w*.5,2.02,.12,1.0,.1,ma,.01)
        else: cx(s*1.86,y+w*.5,1.15,.08,.75,.75,ma,.01);[cx(s*1.8,y+w*.5-.28+j*.14,1.15,.02,.02,.75,me,0) for j in range(5)]
        y+=w
for i in range(9):
    y=-1+i*1.7;p=[(-2+4*k/12,y+random.uniform(-.1,.1)+k*.06*((i%3)-1),3.5+.1*(i%3)-math.sin(k/12*math.pi)*.3) for k in range(13)];c=D.curves.new('f','CURVE');c.dimensions='3D';c.bevel_depth=.008;q=c.splines.new('POLY');q.points.add(12);[setattr(q.points[k],'co',(*p[k],1)) for k in range(13)];o=D.objects.new('f',c);c.materials.append(me);S.collection.objects.link(o)
for x,y,c in((-1.5,2.2,'#2f5f9a'),(1.45,4.6,'#a8322a'),(-1.45,6.6,'#c9a24a')): b=mat(c,r=.45,sujo=.4);cil(x,y,0,.22,.62,b,.25);cil(x+.1,y+.5,0,.17,.4,b,.2)
# cantina ao fundo
cx(0,13.6,0,5.4,2,3.3,par[1],.02);cx(-1.25,12.5,0,1.0,.3,2.25,mat('#ffb860',emi=9),0);cx(.9,12.55,1.0,1.5,.2,.9,mat('#ffb25a',emi=6),0);[cx(.15+j*.3,12.42,1.0,.03,.03,.9,me,0) for j in range(6)];cx(0,11.9,2.5,4.6,1.4,.05,zn,0,rx=-.18);tb=mat(foto='/tmp/blen/tab.png',esc=0,bump=0,r=.6);bpy.ops.mesh.primitive_plane_add(size=1,location=(0,11.15,2.95),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(2.2,.55,1);o.data.materials.append(tb)
cil(-.1,11.1,2.25,.05,.1,mat('#ffd9a0',emi=60))
luz('POINT',(-.1,11.0,2.25),None,90,'#ffb25a',.06);luz('AREA',(-1.25,12.2,1.2),(-1,6,.5),260,'#ffae58',1,tamy=2)
luz('SUN',(0,0,9),(-3,-9,0),.0,'#9fb6d8',2);luz('SPOT',(1.6,17,7.5),(-.4,2,.4),9000,'#ffd2a0',.35,46,.6)
luz('AREA',(0,-3,5),(0,3,0),110,'#7f9ccc',4);luz('AREA',(-1.7,5.6,2.6),(-.3,4.6,1.2),55,'#9fc0ff',.5);luz('AREA',(1.6,6.4,2.4),(-.3,5,1.2),45,'#ffb872',.4)
nevoa(.03,'#ffffff',60,.55,(0,10,5),30)
a=Pessoa('a1-h8','h8',rot=math.pi/2);a.cab=chapeu();P=po(50,(0,2,1.3),(3,5,2.4),.0035,2,1.2)
def f(t,u):
    i=11.2+t*.165;a.em(i,(-.3,4.3+t*.22,0));P(t);olha((.28,-1.6+u*.9,1.02+u*.12),(-.22,8,1.5),a.cabeca(),0,t,.003)
cam(38,1.8);corre('s1',4.2,f,10)
