# Objectos cinematograficos em 3D (Blender/Cycles). Uso: python blender_objectos.py <telefone|contrato|logo> <pasta> [f0 f1 passo] [escala%] [amostras]
import bpy,sys,math,random,os
from mathutils import Vector,Euler
nome,out=sys.argv[1:3];a=sys.argv[3:]
AQ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU'
DUR=dict(telefone=98,contrato=72,logo=126)[nome];sc.frame_start=0;sc.frame_end=DUR-1;sc.render.fps=30
sc.render.resolution_x=1080;sc.render.resolution_y=1920;sc.render.resolution_percentage=int(a[3]) if len(a)>3 else 67
sc.cycles.samples=int(a[4]) if len(a)>4 else 24;sc.cycles.use_denoising=True;sc.cycles.denoiser='OPENIMAGEDENOISE';sc.cycles.use_adaptive_sampling=True
sc.cycles.max_bounces=5;sc.cycles.sample_clamp_indirect=4;sc.cycles.seed=3;sc.render.use_persistent_data=True;sc.render.use_motion_blur=nome!='logo';sc.render.motion_blur_shutter=.45
sc.view_settings.view_transform='Khronos PBR Neutral';
try: pass
except Exception: pass
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.006,.010,.026,1);w.node_tree.nodes['Background'].inputs[1].default_value=1
def mat(n,c,r=.4,m=0,e=0,img=None,coat=0,emi=None):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Coat Weight'].default_value=coat
    if e: b.inputs['Emission Color'].default_value=(*(emi or c),1);b.inputs['Emission Strength'].default_value=e
    if img:
        t=M.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img);l=M.node_tree.links
        l.new(t.outputs[0],b.inputs['Base Color'])
        if e: l.new(t.outputs[0],b.inputs['Emission Color'])
    return M
def liga(o,m=None):
    if m:o.data.materials.clear();o.data.materials.append(m)
    return o
def caixa(x,y,z,d,m,bev=0,seg=6):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=d;bpy.ops.object.transform_apply(scale=True)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg
        for p in o.data.polygons:p.use_smooth=True
    return liga(o,m)
def cil(r1,r2,h,m,loc=(0,0,0),v=48):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r1,radius2=r2,depth=h,location=loc);o=bpy.context.object
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    return liga(o,m)
def toro(R,r,m,loc=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=128,minor_segments=20,location=loc);o=bpy.context.object
    for p in o.data.polygons:p.use_smooth=True
    return liga(o,m)
def area(loc,alvo,e,t,c=(1,1,1)):
    L=bpy.data.lights.new('l','AREA');L.energy=e;L.size=t;L.color=c;o=bpy.data.objects.new('l',L);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def camara(f0=45,ab=0):
    c=bpy.data.cameras.new('c');c.lens=f0;c.sensor_fit='VERTICAL';c.sensor_height=36;o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);sc.camera=o
    if ab:c.dof.use_dof=True;c.dof.aperture_fstop=ab
    return o
def olha(o,p,t,rol=0):
    o.location=p;q=(Vector(t)-Vector(p)).to_track_quat('-Z','Y');o.rotation_euler=(q.to_matrix()@Euler((0,0,rol)).to_matrix()).to_euler();
def suave(x):x=max(0,min(1,x));return x*x*(3-2*x)
def sai(x,p=3):x=max(0,min(1,x));return 1-(1-x)**p
ouro=mat('ouro',(1,.58,.16),.2,1);preto=mat('preto',(.008,.009,.012),.18,.3,coat=1)
Q=[]   # funcoes chamadas em cada fotograma
if nome=='telefone':
    chao=mat('chao',(.012,.018,.04),.16,.2);caixa(0,0,-.05,(40,40,.1),chao)
    an=toro(1.55,.014,mat('anel',(1,.5,.12),e=16));an.location.z=.01;an2=toro(1,.006,mat('anel2',(1,.45,.1),e=10));an2.location.z=.012
    g=bpy.data.objects.new('tel',None);sc.collection.objects.link(g)
    c=caixa(0,0,0,(.94,.085,2.0),mat('corpo',(.02,.021,.025),.25,.9),.04,8);c.parent=g
    b=c.modifiers.new('b2','BEVEL');c.modifiers.move(1,0);b.width=.11;b.segments=10;b.affect='EDGES';b.limit_method='WEIGHT'
    at=c.data.attributes.new('bevel_weight_edge','FLOAT','EDGE')
    for e in c.data.edges:
        v=[c.data.vertices[i].co for i in e.vertices];at.data[e.index].value=1. if abs(v[0].y-v[1].y)>.01 else 0.
    tl=mat('ecra',(0,0,0),.12,0,1.35,AQ+'/assets/images/ecra-chamada.png',coat=.25);me=bpy.data.meshes.new('e');W,H,R=.43,.965,.09;vs=[]
    for cx,cz,a0 in((W-R,H-R,0),(-W+R,H-R,90),(-W+R,-H+R,180),(W-R,-H+R,270)):
        for i in range(9):t=math.radians(a0+i*11.25);vs.append((cx+R*math.cos(t),-.0445,cz+R*math.sin(t)))
    me.from_pydata(vs,[],[list(range(len(vs)))]);uv=me.uv_layers.new()
    for i,v in enumerate(vs):uv.data[i].uv=(v[0]/W/2+.5,v[2]/H/2+.5)
    e=bpy.data.objects.new('e',me);sc.collection.objects.link(e);me.materials.append(tl);e.parent=g
    if me.polygons[0].normal.y>0:me.flip_normals()
    area((-3,-2,4),(0,0,1),240,1.2,(1,.72,.42));area((3.2,1.5,2.5),(0,0,1),300,1,(.35,.55,1));area((0,-4,3),(0,0,1),30,3)
    cm=camara(50,2.2)
    def q(f):
        t=f/30;r=(t%1.5);v=1 if r<.38 or .55<r<.93 else 0
        g.location=(v*.012*math.sin(f*2.9),0,1.34+.03*math.sin(t*1.7)+v*.008*math.sin(f*4.1));g.rotation_euler=(math.radians(-7),math.radians(-9+3*math.sin(t*.8))+v*.02*math.sin(f*3.3),math.radians(20-t*9))
        k=(t%.75)/.75;an2.scale=(.6+k*1.9,)*2+(1,);an2.hide_render=k>.9
        d=4.5-.95*suave(t/3.5);olha(cm,(.35-.2*t/3.5,-d,1.15+.12*t/3.5),(0,0,1.22));cm.data.dof.focus_distance=d-.05
    Q.append(q)
if nome=='contrato':
    mad=mat('madeira',(.035,.014,.007),.22,0,coat=.7);caixa(0,0,-.06,(9,9,.1),mad)
    P=mat('papel',(1,1,1),.75,img=AQ+'/assets/images/contrato.png');me=bpy.data.meshes.new('p');n=24;vs=[];fs=[]
    for j in range(n+1):
        for i in range(n+1):
            x=(i/n-.5)*1.24;y=(j/n-.5)*1.75;vs.append((x,y,.004+.03*max(0,x-.25)**2*2+.05*max(0,y-.55)**2*3))
    for j in range(n):
        for i in range(n):k=j*(n+1)+i;fs.append((k,k+1,k+n+2,k+n+1))
    me.from_pydata(vs,[],fs);uv=me.uv_layers.new()
    for p in me.polygons:
        p.use_smooth=True
        for li in p.loop_indices:v=vs[me.loops[li].vertex_index];uv.data[li].uv=(v[0]/1.24+.5,v[1]/1.75+.5)
    pa=bpy.data.objects.new('papel',me);sc.collection.objects.link(pa);me.materials.append(P)
    # a assinatura: tres tracos (letras, corte do t, risco final), com a caneta a levantar entre eles
    TR=[[(0.5,2.6),(1.0,3.6),(1.1,2),(.8,.1),(.9,1.5),(1.2,3.3),(2.2,3.7),(2.5,2.8),(1.4,2.0),(2.6,1.7),(2.8,.7),(1.7,.05),(1.0,.4),(2.3,.35),(3.2,.7),(3.9,1.3),(3.6,1.65),(3.2,1.0),(3.45,.2),(4.2,.35),(4.9,1.9),(5.15,3.7),(5.0,2.0),(5.0,.5),(5.3,.1),(5.9,.5),(6.5,1.25),(6.9,1.4),(6.35,1.3),(6.1,.6),(6.5,.1),(7.1,.6),(6.9,1.3),(7.6,1.3)],[(4.2,2.55),(5.1,2.65),(6.3,2.9)],[(9.4,.5),(6,-.45),(2.4,-.65),(.6,-.5),(5,-.75),(10,-.2)]]
    S0=.07;TI=[];SEG=[]
    for B in TR:
        pts=[]
        for i in range(len(B)-1):
            p0,p1,p2,p3=B[max(0,i-1)],B[i],B[i+1],B[min(len(B)-1,i+2)]
            for k in range(10):
                t=k/10;pts.append(tuple(.5*((2*p1[d])+(-p0[d]+p2[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t*t+(-p0[d]+3*p1[d]-3*p2[d]+p3[d])*t**3) for d in(0,1)))
        pts=[Vector((-.40+x*S0,-.60+y*S0,.0065)) for x,y in pts]
        cu=bpy.data.curves.new('tinta','CURVE');cu.dimensions='3D';s=cu.splines.new('POLY');s.points.add(len(pts)-1)
        for i,p in enumerate(pts):s.points[i].co=(*p,1);s.points[i].radius=.75+.45*abs(math.sin(i*.16))
        cu.bevel_depth=.0036;cu.bevel_factor_mapping_end='SPLINE';o=bpy.data.objects.new('tinta',cu);sc.collection.objects.link(o);cu.materials.append(mat('tinta',(.006,.012,.07),.25))
        if SEG:
            ul=SEG[-1][1][-1];SEG.append((None,[ul+(pts[0]-ul)*k/8+Vector((0,0,.09*math.sin(math.pi*k/8))) for k in range(9)]))
        SEG.append((o,pts))
    CP=[]
    for o,pts in SEG:
        ac=0
        for i,p in enumerate(pts):
            if i:ac+=(p-pts[i-1]).length
            CP.append((p,o,ac))
        for x in range(len(CP)-len(pts),len(CP)):CP[x]=(*CP[x][:3],ac)
    acc=[0]
    for i in range(1,len(CP)):acc.append(acc[-1]+(CP[i][0]-CP[i-1][0]).length)
    can=bpy.data.objects.new('caneta',None);sc.collection.objects.link(can)
    for o in(cil(.002,.02,.11,ouro,(0,0,.055)),cil(.032,.04,.34,preto,(0,0,.28)),cil(.043,.043,.03,ouro,(0,0,.46)),cil(.044,.046,.62,preto,(0,0,.785)),cil(.047,.047,.02,ouro,(0,0,1.1)),cil(.045,.03,.06,preto,(0,0,1.14))):o.parent=can
    an=toro(.105,.02,ouro,(.37,-.2,.03));pe=caixa(.37,-.2+.105,.045,(.11,.06,.09),ouro,.014);pd=caixa(.37,-.2+.137,.045,(.085,.02,.066),mat('onix',(.003,.003,.004),.05,0,coat=1),.01)
    random.seed(4)
    for i in range(16):
        k=i%8;o=cil(.085,.085,.014,ouro,(-.86+(i//8)*.2+random.uniform(-.008,.008),.12+(i//8)*.13+random.uniform(-.008,.008),-.003+k*.0145));o.modifiers.new('b','BEVEL').width=.003
    area((-1.4,1.3,1.5),(0,-.4,0),64,.5,(1,.74,.46));area((1.8,.3,1.1),(.1,-.4,0),14,.8,(.35,.5,1));area((0,-2,2),(0,-.4,0),6,2,(1,.85,.7))
    cm=camara(58,1.1)
    def q(f):
        t=f/30;k=suave((t-.15)/1.55);L=k*acc[-1];i=next((i for i,x in enumerate(acc) if x>=L),len(acc)-1);p,ob,_,_=CP[i];feito={};[feito.__setitem__(c[1].name,c[2]/c[3]) for c in CP[:i+1] if c[1]];up=.16*(1-suave(t/.2))+.22*suave((t-1.75)/.4)
        for o,_ in SEG:
            if o:o.hide_render=o.name not in feito;o.data.bevel_factor_end=max(.0001,feito.get(o.name,0))
        can.location=p+Vector((up*.5,0,up+.002));can.rotation_euler=(math.radians(-26),math.radians(36+4*math.sin(t*5)),0)
        u=suave(t/2.6);ps=(-.66+.3*u,-1.75+.22*u,.95-.12*u);al=(-.09+.08*u,-.38,0);olha(cm,ps,al,math.radians(-5+3*u));cm.data.dof.focus_distance=(Vector(ps)-Vector((-.1,-.5,0))).length
    Q.append(q)
if nome=='logo':
    chao=mat('chao',(.010,.022,.06),.12,.2);caixa(0,0,-.05,(60,60,.1),chao)
    ft=bpy.data.fonts.load(AQ+'/assets/fonts/titan-one-400.ttf');br=mat('branco',(.95,.96,1),.28,coat=.6);az=mat('azul',(.015,.16,.78),.25,coat=.8);mar=mat('marinho',(.01,.03,.12),.3,.2,coat=.5)
    G=[]
    def texto(s,z,tam,x=0):
        g=bpy.data.objects.new('g',None);sc.collection.objects.link(g);g.location=(x,0,z)
        for m,of,ex,y,bv in((br,0,.07,-.10,.018),(az,.052,.10,0,.02),(mar,.085,.09,.09,.012)):
            c=bpy.data.curves.new('t','FONT');c.body=s;c.font=ft;c.size=tam;c.align_x='CENTER';c.align_y='CENTER';c.extrude=ex;c.offset=of*.55;c.bevel_depth=bv+of*.45;c.bevel_resolution=4;c.materials.append(m);o=bpy.data.objects.new('t',c);sc.collection.objects.link(o);o.rotation_euler=(math.pi/2,0,0);o.location=(0,y,0);o.parent=g
        G.append(g);return g
    texto('Na',2.02,1.05);texto('Banda',1.08,1.05)
    an=toro(2.3,.016,mat('anel',(1,.5,.08),e=18));an.location=(0,.6,.01)
    so=bpy.data.objects.new('sol',bpy.data.meshes.new('s'));bpy.ops.mesh.primitive_circle_add(vertices=128,radius=1.55,fill_type='NGON',location=(0,1.6,1.55),rotation=(math.pi/2,0,0));so=liga(bpy.context.object,mat('sol',(1,.27,.03),e=.75))
    random.seed(8);po=mat('po',(1,.6,.15),e=14);PS=[]
    for i in range(70):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(.006,.017),location=(0,0,0));o=liga(bpy.context.object,po);PS.append((o,random.uniform(-2.3,2.3),random.uniform(-1.6,1.3),random.uniform(0,3.6),random.uniform(.1,.35),random.uniform(0,6)))
    area((-3,-4,4.5),(0,0,1.4),420,2,(1,.86,.7));area((4,-2,2),(0,0,1.4),260,1.5,(.35,.6,1));luz=area((-4,-3,1.6),(0,0,1.5),500,.35)
    cm=camara(42,2.8)
    def q(f):
        t=f/30
        for i,g in enumerate(G):
            k=max(0,t-.05-i*.14);b=1-math.exp(-6.5*k)*math.cos(10*k);g.scale=(max(.001,b),)*3;g.rotation_euler=(0,0,math.radians(-34*math.exp(-3.2*k)+2.2*math.sin(t*.9)))
        so.scale=(sai(t/1.1),)*3;an.scale=(sai(t/1.3),)*2+(1,)
        x=-5+10*suave((t-1)/1.7);luz.location=(x,-2.6,2.1);luz.rotation_euler=(Vector((x*.35,0,1.5))-luz.location).to_track_quat('-Z','Y').to_euler()
        for o,X,Y,Z,v,h in PS:o.location=(X+.1*math.sin(t+h),Y,(Z+v*t)%3.6)
        d=8.1-.55*sai(t/5,2);olha(cm,(.5*math.cos(t*.35),-d,1.9),(0,0,1.35));cm.data.dof.focus_distance=d-.1
    Q.append(q)
def prep(s,*_):
    for q in Q:q(s.frame_current_final if hasattr(s,'frame_current_final') else s.frame_current)
bpy.app.handlers.frame_change_pre.append(prep)
f0,f1,ps=(int(a[0]),int(a[1]),int(a[2])) if len(a)>2 else (0,DUR,1)
os.makedirs(out,exist_ok=True);sc.render.image_settings.file_format='JPEG' ;sc.render.image_settings.quality=96
import time
for f in range(f0,f1,ps):
    alvo=f'{out}/{f:04d}.jpg'
    if os.path.exists(alvo):continue
    t=time.time();sc.frame_set(f);sc.render.filepath=alvo;bpy.ops.render.render(write_still=True);print('Q',f,round(time.time()-t,1),flush=True)
