exec(open('/tmp/blen/cena.py').read());limpa()
fundo('#20304a',.05)
md=mat('#3b2212',foto=J+'cidade/casca.webp',esc=.0,r=.35,bump=.0);md=mat('#4a2c18',r=.32,sujo=.75,coat=.3);cx(0,0,-.05,3,2,.05,md,.002)
for i in range(-6,7): cx(0,i*.11,-.0005,3,.0016,.001,mat('#120904',r=.9),0)
# nota, com dobras
N=60;M=28;v=[];f0=[];uv=[]
for j in range(M+1):
    for i in range(N+1):
        x=i/N;y=j/M;z=.0016+.004*abs(math.sin((x-.34)*3.2))*abs(x-.34)+.010*max(0,x-.72)**1.4*3+.0035*math.sin(x*7+y*3)*.5+.0018*math.cos(y*9)+.002;v.append(((x-.5)*.156,(y-.5)*.073,z));uv.append((x,y))
for j in range(M):
    for i in range(N): a=j*(N+1)+i;f0.append((a,a+1,a+N+2,a+N+1))
me=D.meshes.new('n');me.from_pydata(v,[],f0);ul=me.uv_layers.new();[setattr(ul.data[l.index],'uv',uv[l.vertex_index]) for l in me.loops];me.polygons.foreach_set('use_smooth',[True]*len(f0));o=D.objects.new('n',me);S.collection.objects.link(o);o.rotation_euler=(0,0,-.16);me.materials.append(mat(foto='/tmp/blen/nota.png',esc=0,r=.7,bump=.3))
# chavena de cafe e moedas
lo=mat('#e9e2d4',r=.12,coat=1);c=torno([(0,.004),(.022,.004),(.026,.008),(.034,.03),(.038,.058),(.0365,.058),(.032,.03),(.02,.012),(0,.011)],lo);c.location=(-.085,.085,.006);p=torno([(0,0),(.04,0),(.062,.009),(.061,.011),(.04,.004),(0,.004)],lo);p.location=(-.085,.085,0);k=torno([(0,.05),(.0362,.05)],mat('#1c0b04',r=.03,coat=1));k.location=(-.085,.085,.006)
bpy.ops.mesh.primitive_torus_add(major_radius=.014,minor_radius=.0035,location=(-.126,.085,.038),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(lo);bpy.ops.object.shade_smooth()
mo=mat('#b88a3c',r=.28,m=1,sujo=.5)
for x,y,z in((.1,.05,0),(.103,.052,.0022),(.07,.075,0),(.125,.02,0)): cil(x,y,z,.0115,.002,mo,n=48)
luz('AREA',(-.5,.55,.32),(0,0,0),5,'#ffb468',.25,tamy=.12);luz('AREA',(.5,.5,.5),(0,0,0),2.2,'#7ea4e8',.4);luz('SPOT',(-.25,.9,.6),(.02,0,0),15,'#ffcf98',.01,14,.3)
P=po(60,(0,.02,.07),(.4,.3,.12),.00035,5,2)
# vapor
for i in range(3): pass
def f(t,u):
    P(t*.6);e=sv(u);olha(mxv((.11,-.25,.12),(.045,-.15,.135),u),mxv((-.02,.02,.0),(.006,-.002,.0),e),mxv((-.03,.01,.006),(.01,.0,.005),sv(u*1.7)),-.03,t,.0006)
cam(50,5);corre('s2',3.2,f,10)
