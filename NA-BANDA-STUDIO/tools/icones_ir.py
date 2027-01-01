# Segunda folha de icones 3D do menu "Ir" do jogo (mesmo angulo e luz da primeira). Uso: python icones_ir.py <pasta> [nomes]
import bpy,sys,math,os
from mathutils import Vector
out=sys.argv[1];so=sys.argv[2].split(',') if len(sys.argv)>2 else None
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=40;sc.cycles.use_denoising=True
    sc.render.resolution_x=sc.render.resolution_y=256;sc.render.film_transparent=True;sc.view_settings.view_transform='Standard';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.threads_mode='FIXED';sc.render.threads=2
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(.92,.96,1,1);b.inputs[1].default_value=.75
    l=bpy.data.lights.new('s','SUN');l.energy=2.6;l.angle=.25;o=bpy.data.objects.new('s',l);o.rotation_euler=(.75,.12,-.5);sc.collection.objects.link(o)
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=2.9;o=bpy.data.objects.new('c',c);d=Vector((.52,-1,.62)).normalized();o.location=d*10+Vector((0,0,.95));o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);sc.camera=o;return sc
def M(c,r=.45,m=0,e=0,a=1):
    c=[int(c[i:i+2],16)/255 for i in(1,3,5)];c=[x/12.92 if x<.04 else((x+.055)/1.055)**2.4 for x in c];m0=bpy.data.materials.new('m');m0.use_nodes=True;b=m0.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Alpha'].default_value=a
    if e:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
    return m0
def fim(o,m,bev=0):
    o.data.materials.clear();o.data.materials.append(m)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=4
    for p in o.data.polygons:p.use_smooth=bool(bev)
    return o
def cx(x,y,z,a,b,c,m,bev=.02,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot);o=bpy.context.object;o.scale=(a,b,c);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fim(o,m,bev)
def ci(x,y,z,r,h,m,rot=(0,0,0),r2=None,bev=.015):
    bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z),rotation=rot);return fim(bpy.context.object,m,bev)
def es(x,y,z,r,m,sc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=20,radius=r,location=(x,y,z));o=bpy.context.object;o.scale=sc;fim(o,m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def to(x,y,z,R,r,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=16,location=(x,y,z),rotation=rot);o=bpy.context.object;fim(o,m)
    for p in o.data.polygons:p.use_smooth=True
    return o
H=math.pi/2
def chao(c='#d5d8de',a=2.1,b=1.7):cx(0,0,.05,a,b,.1,M(c),.03)
def hosp():
    chao();W=M('#f6f7f9');V=M('#2c5f93',.15);R=M('#e0262f');cx(0,.1,.75,1.5,1,1.3,W);cx(0,-.5,.38,.62,.35,.55,W);cx(0,-.69,.33,.34,.04,.44,V,0);cx(0,-.5,.69,.78,.5,.07,R)
    for x in(-.52,.52):
        for z in(.45,.95):cx(x,-.41,z,.3,.04,.28,V,0)
    cx(0,-.43,1.08,.16,.1,.5,R);cx(0,-.435,1.08,.5,.1,.16,R);cx(0,.1,1.43,1.56,1.06,.07,M('#c9d0d9'))
def esc():
    chao('#7cbf5a');A=M('#f3c04b');T=M('#c8502f');V=M('#2c5f93',.15);W=M('#ffffff');cx(0,.15,.6,1.75,.8,1,A);cx(0,-.1,.8,.62,.9,1.4,A)
    bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.66,depth=.5,location=(0,-.1,1.74),rotation=(0,0,math.pi/4));fim(bpy.context.object,T);cx(0,.15,1.13,1.85,.9,.08,T);cx(0,-.56,.36,.26,.04,.52,M('#7a3f1d'),0)
    ci(0,-.56,1.15,.19,.05,W,(H,0,0));K=M('#1c2838');cx(0,-.6,1.2,.03,.03,.12,K,0);cx(.04,-.6,1.15,.1,.03,.03,K,0)
    for x in(-.6,.6):
        for z in(.42,.84):cx(x,-.26,z,.32,.04,.24,V,0)
def merc():
    R=M('#e8432e');G=M('#8b95a3',.25,.8);rot=(0,0,0);P=[('#f39a1e',-.35,-.1),('#4aa83c',.05,.12),('#e0262f',.4,-.12),('#f3c94b',.1,-.25),('#7a3fc0',-.15,.2)]
    cx(0,0,.72,1.5,.95,.07,R);cx(0,-.47,.98,1.5,.05,.5,R);cx(0,.47,.98,1.5,.05,.5,R);cx(-.74,0,.98,.05,.95,.5,R);cx(.74,0,.98,.05,.95,.5,R);S=M('#ffffff')
    for x in(-.45,-.15,.15,.45):cx(x,-.505,.98,.06,.02,.32,S,0)
    for c,x,y in P:es(x,y,1.27,.26,M(c,.35))
    cx(-.1,0,.42,1.2,.7,.05,G);ci(-.95,0,1.45,.045,.95,G,(H,0,0))
    for y in(-.4,.4):cx(-.84,y,1.2,.05,.05,.62,G,0,(0,-.4,0));cx(-.45,y,.56,.05,.05,.3,G,0);cx(.45,y,.56,.05,.05,.3,G,0)
    for x in(-.5,.45):
        for y in(-.38,.38):ci(x,y,.2,.18,.1,M('#1c2838'),(H,0,0))
def emp():
    chao();V=M('#2e78c9',.12,.2);W=M('#eef1f5');L=M('#bfe0ff',.1);cx(-.25,.1,1.05,.95,.9,1.95,V);cx(.55,.05,.65,.6,.85,1.15,W)
    for z in(.45,.8,1.15,1.5,1.82):
        for x in(-.55,-.25,.05):cx(x,-.36,z,.2,.03,.2,L,0)
        for y in(-.15,.15,.42):cx(.235,y,z,.03,.18,.2,L,0) if z>1.2 else 0
    for z in(.5,.85):
        for x in(.4,.68):cx(x,-.385,z,.18,.03,.2,V,0)
    cx(-.25,-.4,.24,.3,.06,.3,M('#10243f'),0);O=M('#f0b52b',.25,.7)
    for i in range(3):ci(.55,-.62,.14+i*.085,.17,.07,O)
def tel():
    K=M('#10243f',.25);G=M('#1fa45a',.5,0,.25);W=M('#ffffff');a=(.0,0,-.15);cx(0,0,1,1.05,.16,1.95,K,.1,a);cx(0.012,-.085,1,.93,.02,1.72,G,.01,a)
    bpy.ops.object.empty_add();
    o=to(.03,-.14,1.02,.3,.1,W,(H,0,-.15));import bmesh
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.x+v.co.y>.06],context='VERTS');bm.to_mesh(o.data)
    es(-.17,-.16,1.24,.15,W,(1,.7,1));es(.24,-.10,.81,.15,W,(1,.7,1));cx(.3,-.17,1.9,.02,.02,.02,W,0)
def boneco(x,y,c,p,e=1,cab='#17110e'):
    ci(x,y,.42*e,.34*e,.8*e,M(c),r2=.2*e,bev=.05);es(x,y,1.05*e,.27*e,M(p,.5));es(x,y+.04,1.13*e,.275*e,M(cab,.8),(1,1,.85))
def amig():
    boneco(-.55,.3,'#1673d1','#7a4a2c',1.15);boneco(.55,.3,'#ff9a1f','#5a3420',1.15);boneco(0,-.35,'#17935a','#8a5637',1.3)
def nam():
    for(x,y,z,s,c)in((-.15,0,1.02,1.1,'#e5204a'),(.72,-.35,.48,.55,'#ff6f91')):
        n,k=90,24;V=[];F=[]
        for a in range(k+1):
            f=math.pi*(a/k-.5);q=max(.001,math.cos(f))**.8
            for i in range(n):t=2*math.pi*i/n;V.append((.056*q*16*math.sin(t)**3,.34*math.sin(f),.056*q*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))))
        for a in range(k):
            for i in range(n):F.append((a*n+i,a*n+(i+1)%n,a*n+n+(i+1)%n,a*n+n+i))
        me=bpy.data.meshes.new('h');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));o=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(0,0,.25);o.scale=(s,s,s);me.materials.append(M(c,.22))
def fam():
    boneco(-.45,.15,'#24406e','#6a3f26',1.45);boneco(.42,.15,'#c2327a','#8a5637',1.35);boneco(-.02,-.45,'#f3c04b','#7a4a2c',.85)
def pod():
    G=M('#aab3bf',.25,.8);K=M('#1c2838',.3);R=M('#8b1fa8',.3);es(0,0,1.5,.42,G,(1,1,1.05));
    for a in range(5):to(0,0,1.22+a*.14,.425*math.sqrt(max(.05,1-((a-2)*.33)**2)),.018,K)
    to(0,0,1.28,.42,.05,M('#f0b52b',.25,.7));ci(0,0,.92,.24,.72,R,r2=.36);ci(0,0,.45,.07,.5,K);ci(0,0,.12,.52,.14,K);ci(0,0,.2,.4,.05,R)
def lup():
    m=M('#f4ead2');cx(-.1,.25,.75,1.35,.06,1.4,m,.02,(-.12,0,0));L=M('#9a8f78')
    for z in(1.2,1.02,.35,.2):cx(-.1,.19-(z-.75)*-.1,z,.95,.03,.05,L,0)
    R=M('#e0262f');es(-.1,.12,.7,.13,R,(1,.3,1));cx(-.1,.13,.5,.05,.04,.22,R,0)
    to(.22,-.35,1.05,.5,.08,M('#f0b52b',.25,.8),(H,0,.2));g=ci(.22,-.35,1.05,.48,.03,M('#bfe0ff',.05,0,0,.35),(H,0,.2));cx(.66,-.42,.38,.17,.17,.75,M('#5b2f18'),.05,(0,-.72,0))
def cid():
    chao('#3b4657');
    for x,y,a,h,c,l in((-.6,.25,.5,1.5,'#4b6fa5','#ffe08a'),(0,.3,.5,2.05,'#1f9c9c','#d6fbff'),(.6,.2,.5,1.25,'#c9745a','#ffe9c9'),(-.3,-.4,.45,.8,'#e9ecf1','#2e78c9'),(.38,-.42,.45,.95,'#f0b52b','#6b3c00')):
        cx(x,y,.1+h/2,a,a,h,M(c,.3));L=M(l,.3,0,.2);z=.3
        while z<h-.02:
            for d in(-.13,.0,.13):cx(x+d,y-a/2-.008,z,.08,.02,.12,L,0);cx(x+a/2+.008,y+d,z,.02,.08,.12,L,0)
            z+=.22
    ci(0,.3,2.3,.02,.35,M('#e0262f'))
def res():
    cx(0,0,.06,2.1,1.7,.12,M('#f1d9a0',.8),.05);cx(.0,-.72,.09,2.1,.28,.13,M('#35b6d6',.1),.03);ci(-.15,.2,.95,.035,1.8,M('#ffffff'))
    for i in range(10):
        me=bpy.data.meshes.new('u');a0,a1=[2*math.pi*(i+k)/10 for k in(0,1)];me.from_pydata([(0,0,.42),(.95*math.cos(a0),.95*math.sin(a0),0),(.95*math.cos(a1),.95*math.sin(a1),0),(0,0,.36)],[],[(0,1,2),(3,2,1)]);o=bpy.data.objects.new('u',me);bpy.context.scene.collection.objects.link(o);o.location=(-.15,.2,1.55);o.rotation_euler=(.12,-.1,0);me.materials.append(M('#e8432e' if i%2 else '#ffffff'))
    W=M('#1673d1');cx(.45,-.15,.3,.95,.42,.07,W,.03);cx(.0,-.15,.5,.5,.42,.07,W,.03,(0,.75,0));es(-.65,-.35,.27,.17,M('#ff9a1f'))
N=['hosp','esc','merc','emp','tel','amig','nam','fam','pod','lup','cid','res']
for n in so or N:
    sc=limpa();globals()[n]()
    if n in('tel','amig','lup'):sc.camera.data.ortho_scale=2.35
    if n=='tel':
        for o in list(sc.objects):
            if o.type=='MESH':o.matrix_world=__import__('mathutils').Matrix.Rotation(.38,4,'Z')@o.matrix_world
    bpy.context.view_layer.update();sc.render.filepath=f'{out}/{n}.png';bpy.ops.render.render(write_still=True)
