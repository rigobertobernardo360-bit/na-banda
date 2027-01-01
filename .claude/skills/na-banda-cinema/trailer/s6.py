exec(open('/tmp/blen/cena.py').read());limpa()
# a parede das 364 queixas e quem a descobre
fundo('#0c1220',.05);random.seed(9);pr=mat('#3c4238',foto=J+'cidade/parede.webp',esc=.5,tinta='#565a4c',sujo=.8,r=.9);cx(0,2.1,0,9,.2,4,pr,0);cx(0,0,-.1,9,6,.1,mat('#2b1c12',r=.4,sujo=.7),0)
qs=[mat(foto=f'/tmp/blen/q{i}.png',esc=0,r=.85,bump=0) for i in range(4)];pi=mat('#b3161a',r=.25,coat=1)
def folha(x,z,r,m):
    vs=[];fs=[];uv=[]
    for j in range(5):
        for i in range(4): u=i/3;w=j/4;vs.append(((u-.5)*.155,-.004-.022*(1-w)**2*random.uniform(.4,1.3)*(1+.5*(u-.5)),(w-1)*.215));uv.append((u,w))
    for j in range(4):
        for i in range(3): a=j*4+i;fs.append((a,a+1,a+5,a+4))
    me=D.meshes.new('q');me.from_pydata(vs,[],fs);l=me.uv_layers.new();[setattr(l.data[k.index],'uv',uv[k.vertex_index]) for k in me.loops];me.polygons.foreach_set('use_smooth',[True]*12);o=D.objects.new('q',me);o.location=(x,1.995,z);o.rotation_euler=(0,r,0);S.collection.objects.link(o);me.materials.append(m)
PN=[]
for j in range(11):
    for i in range(33):
        x=-3+i*.186+random.uniform(-.02,.02);z=3.0-j*.245+random.uniform(-.018,.018)
        if (i,j)==(18,5): VAZ=(x,1.99,z-.1);continue
        folha(x,z,random.uniform(-.09,.09),random.choice(qs));PN.append((x,1.985,z-.012))
for p in PN: bpy.ops.mesh.primitive_uv_sphere_add(radius=.0075,location=p,segments=8,ring_count=6) if 0 else None
bpy.ops.mesh.primitive_uv_sphere_add(radius=.0085,location=(0,0,-9),segments=10,ring_count=8);b=bpy.context.object;b.data.materials.append(pi)
for p in PN: o=D.objects.new('p',b.data);o.location=p;S.collection.objects.link(o)
# fio vermelho
random.seed(2);c=D.curves.new('f','CURVE');c.dimensions='3D';c.bevel_depth=.0028;L9=[random.choice(PN) for _ in range(11)]+[VAZ];q=c.splines.new('POLY');q.points.add(len(L9)-1);[setattr(q.points[i],'co',(p[0],p[1]-.012,p[2],1)) for i,p in enumerate(L9)];o=D.objects.new('f',c);c.materials.append(mat('#c0151b',r=.6));S.collection.objects.link(o)
a=Pessoa('c2-m2','m2',pos=(VAZ[0]-.42,.75,0),rot=math.pi/2)
lm=luz('SPOT',(VAZ[0]-.1,.9,3.3),(VAZ[0],1.9,1.5),420,'#ffc27a',.05,86,.7);lp=cil(0,0,0,.16,.16,mat('#14201c',r=.3,m=.6),.05);lb=bola(0,0,0,.035,mat('#ffe0a8',emi=70))
luz('AREA',(-3,-1.6,2.2),(0,1,1.2),16,'#5f86d8',1.2);luz('AREA',(VAZ[0]+.7,1.1,2.5),(VAZ[0]-.4,.7,1.5),7,'#ffcf98',.2);luz('AREA',(VAZ[0]-1.7,.9,2.2),(VAZ[0]-.4,.7,1.3),9,'#7fa4f0',.25);nevoa(.02,tam=14,pos=(0,0,2));P=po(70,(VAZ[0],1.2,1.8),(2.6,1.3,1.6),.0018,3,2)
def f(t,u):
    k=math.sin(t*1.5)*.09;lm.location=(VAZ[0]-.1+k*1.4,.95,2.75);lm.rotation_euler=(Vector((VAZ[0]+k*3,1.9,1.45))-lm.location).to_track_quat('-Z','Y').to_euler();lp.location=(VAZ[0]-.1+k*1.4,.95,2.86);lp.rotation_euler=(0,-k,0);lb.location=(VAZ[0]-.1+k*1.4,.95,2.76)
    a.em(t*.5);P(t);e=sv(u);olha(mxv((VAZ[0]-1.9,-1.35,1.5),(VAZ[0]-.95,-.15,1.68),e),mxv((VAZ[0]-.1,2,1.55),VAZ,e),mxv(a.cabeca(),VAZ,sv(u*1.5-.3)),0,t,.002)
cam(35,1.8);corre('s6',4,f,10)
