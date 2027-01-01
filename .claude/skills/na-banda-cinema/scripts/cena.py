import bpy,math,random,sys,json,struct,time,os,numpy as np
from mathutils import Vector,Matrix,noise
J='/home/user/jogo/';D=bpy.data;S=None
ESC=1
def limpa():
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=int(os.environ.get('SAM',40));c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.use_adaptive_sampling=True;c.adaptive_threshold=.06;c.max_bounces=5;c.diffuse_bounces=2;c.glossy_bounces=3;c.transmission_bounces=3;c.volume_bounces=0;c.transparent_max_bounces=8;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4;c.volume_step_rate=4;c.volume_max_steps=64
    r=S.render;r.use_persistent_data=not os.environ.get('LEVE');r.resolution_x=1280;r.resolution_y=536;r.resolution_percentage=int(os.environ.get('PC',100));r.threads_mode='FIXED';r.threads=int(os.environ.get('TH',4));r.image_settings.file_format='JPEG';r.image_settings.quality=95
    S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
    S.world=D.worlds.new('w');S.world.use_nodes=True;fundo('#000000',0)
def L(h):
    h=h.lstrip('#');q=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in q)+(1,)
def fundo(c,f):
    b=S.world.node_tree.nodes['Background'];b.inputs[0].default_value=L(c);b.inputs[1].default_value=f
def nevoa(d,c='#ffffff',tam=60,an=.35,pos=(0,0,0),alt=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos);o=bpy.context.object;o.scale=(tam,tam,alt or tam);m=D.materials.new('nev');m.use_nodes=True;n=m.node_tree.nodes;n.clear();v=n.new('ShaderNodeVolumeScatter');v.inputs['Density'].default_value=d;v.inputs['Color'].default_value=L(c);v.inputs['Anisotropy'].default_value=an;u=n.new('ShaderNodeOutputMaterial');m.node_tree.links.new(v.outputs[0],u.inputs['Volume']);o.data.materials.append(m);return o
TX={}
def tex(n,p,cs='sRGB'):
    k=(p,cs)
    im=D.images.load(p,check_existing=True);im.colorspace_settings.name=cs;im.alpha_mode='CHANNEL_PACKED';t=n.new('ShaderNodeTexImage');t.image=im;return t
def mat(cor='#888888',r=.6,m=0,foto=None,esc=1,emi=0,bump=.15,nor=None,sss=0,sujo=0,tinta=None,coat=0):
    M=D.materials.new('m');M.use_nodes=True;n=M.node_tree.nodes;k=M.node_tree.links.new;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=L(cor);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Coat Weight'].default_value=coat
    if emi: b.inputs['Emission Color'].default_value=L(cor);b.inputs['Emission Strength'].default_value=emi
    if sss: b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Scale'].default_value=.008;b.inputs['Subsurface Radius'].default_value=(1,.3,.15)
    c=None
    if foto:
        t=tex(n,foto);c=t.outputs[0]
        if esc: g=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(esc,)*3;k(g.outputs['Object'],mp.inputs[0]);k(mp.outputs[0],t.inputs[0]);t.projection='BOX';t.projection_blend=.15
        if tinta: x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;k(c,x.inputs[6]);x.inputs[7].default_value=L(tinta);c=x.outputs[2]
        if bump: w=n.new('ShaderNodeBump');w.inputs['Strength'].default_value=bump;w.inputs['Distance'].default_value=.02;k(t.outputs[0],w.inputs['Height']);k(w.outputs[0],b.inputs['Normal'])
    if sujo:
        g=n.new('ShaderNodeTexCoord');z=n.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=2.2;z.inputs['Detail'].default_value=9;z.inputs['Roughness'].default_value=.68;k(g.outputs['Object'],z.inputs['Vector']);rp=n.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.36;rp.color_ramp.elements[1].position=.66;rp.color_ramp.elements[0].color=(.12,.1,.08,1);rp.color_ramp.elements[1].color=(1,1,1,1);k(z.outputs[0],rp.inputs[0]);x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=sujo
        if c: k(c,x.inputs[6])
        else: x.inputs[6].default_value=L(cor)
        k(rp.outputs[0],x.inputs[7]);c=x.outputs[2]
        if not foto: w=n.new('ShaderNodeBump');w.inputs['Strength'].default_value=.25;w.inputs['Distance'].default_value=.02;k(z.outputs[0],w.inputs['Height']);k(w.outputs[0],b.inputs['Normal'])
    if c: k(c,b.inputs['Base Color'])
    return M
def cx(x,y,z,w,d,h,m,bev=.004,rz=0,rx=0,ry=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2));o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler=(rx,ry,rz);o.data.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2
    return o
def cil(x,y,z,r,h,m,r2=None,n=32,rx=0,ry=0):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z+h/2),rotation=(rx,ry,0));o=bpy.context.object;o.data.materials.append(m);bpy.ops.object.shade_auto_smooth();return o
def bola(x,y,z,r,m,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=32,ring_count=20);o=bpy.context.object;o.scale=s;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def torno(pts,m,n=48):
    v=[];f=[];k=len(pts)
    for i in range(n):
        a=i*2*math.pi/n
        for r,z in pts: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        for j in range(k-1): a=i*k+j;b=((i+1)%n)*k+j;f.append((a,b,b+1,a+1))
    me=D.meshes.new('t');me.from_pydata(v,[],f);me.polygons.foreach_set('use_smooth',[True]*len(f));o=D.objects.new('t',me);S.collection.objects.link(o);me.materials.append(m);return o
def luz(t,pos,alvo,f,c='#ffffff',tam=.5,ang=40,bl=.5,tamy=None):
    l=D.lights.new('l',t);l.energy=f;l.color=L(c)[:3]
    if t=='AREA': l.size=tam;(tamy and (setattr(l,'shape','RECTANGLE'),setattr(l,'size_y',tamy)))
    elif t=='SPOT': l.spot_size=math.radians(ang);l.spot_blend=bl;l.shadow_soft_size=tam
    elif t=='SUN': l.angle=math.radians(tam)
    else: l.shadow_soft_size=tam
    o=D.objects.new('l',l);o.location=pos;S.collection.objects.link(o)
    if alvo: o.rotation_euler=(Vector(alvo)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    return o
CAM=None
def cam(mm=50,f=2.0):
    global CAM
    c=D.cameras.new('c');c.lens=mm;c.sensor_width=36;c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.aperture_blades=0;c.dof.aperture_ratio=1.6;CAM=D.objects.new('c',c);S.collection.objects.link(CAM);S.camera=CAM;c.clip_start=.02;return CAM
def olha(pos,alvo,foco=None,rol=0,t=0,tr=.002):
    q=Vector((noise.noise((t*.5,1,0)),noise.noise((t*.5,5,0)),noise.noise((t*.5,9,0))))*tr*4
    CAM.location=Vector(pos)+q;d=(Vector(alvo)+q*.4-CAM.location);CAM.rotation_euler=(d.to_track_quat('-Z','Y')@Matrix.Rotation(rol,4,'Z').to_quaternion()).to_euler();CAM.data.dof.focus_distance=(Vector(foco or alvo)-CAM.location).length
mx=lambda a,b,t:a+(b-a)*t
mxv=lambda a,b,t:tuple(mx(p,q,t) for p,q in zip(a,b))
sv=lambda t:(lambda t:t*t*(3-2*t))(max(0,min(1,t)))
class Pessoa:
    def __init__(s,arq,k,pos=(0,0,0),rot=0,esc=1,r=.62,esc_cor=None):
        z=np.load(f'/tmp/blen/g/{arq}.npz');p=z['p'];s.p=np.stack([p[...,0],-p[...,2],p[...,1]],-1)*esc;s.t=z['t'];s.k=k;s.pos=np.array(pos,'f4');s.rot=rot
        me=D.meshes.new(k);ix=z['ix'];me.from_pydata(s.p[0].tolist(),[],ix.tolist());uv=z['uv']/65535.;ul=me.uv_layers.new();lo=np.array([l.vertex_index for l in me.loops]);u=uv[lo].copy();u[:,1]=1-u[:,1];ul.data.foreach_set('uv',u.ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        m=mat(foto=f'{J}gente/{k}.webp',esc=0,r=r,bump=.35,sss=.06,tinta=esc_cor);me.materials.append(m);tx=[n for n in m.node_tree.nodes if n.type=='TEX_IMAGE'][0];m.node_tree.links.new(tx.outputs[1],m.node_tree.nodes['Principled BSDF'].inputs['Alpha'])
        s.o=D.objects.new(k,me);S.collection.objects.link(s.o);s.me=me;s.cab=None;s.dz=-.012;w=s.o.modifiers.new('w','WELD');w.merge_threshold=.0004;n=s.o.modifiers.new('s','SUBSURF');n.levels=n.render_levels=1;n.boundary_smooth='PRESERVE_CORNERS'
    def em(s,t,pos=None):
        t=max(s.t[0],min(s.t[-1]-1e-3,t+s.t[0]));i=int(np.searchsorted(s.t,t,'right')-1);i=min(i,len(s.t)-2);f=(t-s.t[i])/max(1e-4,s.t[i+1]-s.t[i]);q=s.p[i]*(1-f)+s.p[i+1]*f;c,z=math.cos(s.rot),math.sin(s.rot);R=np.array([[c,-z,0],[z,c,0],[0,0,1]],'f4');po=s.pos if pos is None else np.array(pos,'f4')
        top=q[:,2].max();h=q[q[:,2]>top-.2];s.cl=h.mean(0);s.topo=float(top);s.fr=float(h[:,0].max());q=q@R.T+po;s.me.vertices.foreach_set('co',q.ravel());s.me.update();s.R=Matrix(((c,-z,0,po[0]),(z,c,0,po[1]),(0,0,1,po[2]),(0,0,0,1)))
        if s.cab: s.cab.matrix_world=s.R@Matrix.Translation((float(s.cl[0]),float(s.cl[1]),s.topo+s.dz))
    def cabeca(s): return tuple(s.R@Vector((float(s.cl[0]),float(s.cl[1]),s.topo-.11)))
def juntos(L):
    e=D.objects.new('e',None);S.collection.objects.link(e)
    for o in L: o.parent=e
    return e
def chapeu():
    a=mat('#a9865a',r=.85,bump=0);n=a.node_tree.nodes;k=a.node_tree.links.new;g=n.new('ShaderNodeTexCoord');h=None
    w=n.new('ShaderNodeTexBrick');w.inputs['Scale'].default_value=1;w.inputs['Mortar Size'].default_value=.0006;w.inputs['Brick Width'].default_value=.006;w.inputs['Row Height'].default_value=.003;w.inputs['Color1'].default_value=L('#b8935f');w.inputs['Color2'].default_value=L('#8f6c41');w.inputs['Mortar'].default_value=L('#4a331c');k(g.outputs['UV'],w.inputs['Vector']);k(w.outputs[0],n['Principled BSDF'].inputs['Base Color']);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.6;b.inputs['Distance'].default_value=.002;k(w.outputs[0],b.inputs['Height']);k(b.outputs[0],n['Principled BSDF'].inputs['Normal'])
    o=torno([(0,.062),(.03,.058),(.055,.064),(.078,.066),(.09,.05),(.097,-.02),(.101,-.052),(.13,-.06),(.165,-.058),(.182,-.05),(.184,-.053),(.165,-.064),(.13,-.066),(.09,-.06)],a);u=o.data.uv_layers.new()
    for l in o.data.loops: c=o.data.vertices[l.vertex_index].co;q=math.atan2(c.y,c.x);u.data[l.index].uv=(q*.1,math.hypot(c.x,c.y)-c.z)
    for v in o.data.vertices:
        r=math.hypot(v.co.x,v.co.y)
        if r>.12: v.co.z-=.016*(v.co.x/r)**2*(r-.12)/.06*(1 if v.co.x>0 else .2);v.co.z+=.016*(v.co.y/r)**2*(r-.12)/.06
        elif v.co.z>.03: v.co.x*=.96;v.co.y*=.86
    o.scale=(1.1,.9,1);f=torno([(.0985,-.018),(.103,-.05)],mat('#1a100b',r=.6));f.scale=(1.115,.915,1);return juntos([o,f])
def boina():
    v=mat('#8c0f16',r=.9,sujo=.25);a=bola(-.02,.014,.0,.108,v,(1.12,1.04,.4));a.rotation_euler=(.2,-.1,0);f=torno([(.08,-.055),(.0885,-.05),(.0895,-.03),(.084,-.02)],mat('#2a0a0c',r=.7));f.scale=(1.1,.9,.6);f.rotation_euler=(.05,-.1,0);return [a,f]
def oculos(x,z):
    p=mat('#050505',r=.08,coat=1);L=[]
    for s in(-1,1): o=bola(x,s*.034,z,.033,p,(.26,1.0,.86));L.append(o);L.append(cx(x-.05,s*.066,z+.006,.11,.004,.006,p,0))
    L.append(cx(x+.003,0,z+.006,.004,.02,.005,p,0));return L
def po(n,cen,tam,r=.002,sem=1,emi=3,cor='#ffe2b8'):
    random.seed(sem);m=mat(cor,emi=emi);bpy.ops.mesh.primitive_ico_sphere_add(radius=r,subdivisions=1,location=(0,0,-50));b=bpy.context.object;b.data.materials.append(m);L=[]
    for i in range(n): o=D.objects.new('p',b.data);S.collection.objects.link(o);o.scale=(random.uniform(.3,1.3),)*3;L.append((o,Vector([cen[j]+random.uniform(-.5,.5)*tam[j] for j in range(3)]),random.random()*9))
    def f(t):
        for o,p,k in L: o.location=p+Vector((math.sin(t*.4+k)*.05,math.cos(t*.33+k*2)*.05,math.sin(t*.27+k*3)*.04-t*.008))
    return f
def nota():
    from PIL import Image
def texto(t,f,tam,m,ex=.02,bev=.003,pos=(0,0,0),rot=(math.pi/2,0,0),esp=1):
    c=D.curves.new('t','FONT');c.body=t;c.font=D.fonts.load(f'/tmp/blen/f/{f}.ttf',check_existing=True);c.size=tam;c.extrude=ex;c.bevel_depth=bev;c.bevel_resolution=3;c.align_x='CENTER';c.align_y='CENTER';c.space_character=esp;o=D.objects.new('t',c);o.location=pos;o.rotation_euler=rot;c.materials.append(m);S.collection.objects.link(o);return o
def corre(nome,seg,fn,fps=12):
    a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
    N=int(seg*fps);q=[int(float(v)*(N-1)) for v in a[0].split(',')] if a and a[0]!='t' else range(N);os.makedirs(f'/tmp/blen/o/{nome}',exist_ok=True)
    for i in (list(q)[::-1] if os.environ.get('REV') else q):
        p=f'/tmp/blen/o/{nome}/'+(f'{i:04d}.jpg' if not(a and a[0]!='t') else f'p{i:04d}.jpg')
        if os.path.exists(p) and not(a and a[0]!='t'): continue
        fn(i/fps,i/max(1,N-1));S.render.filepath=p;S.cycles.seed=i;t=time.time();bpy.ops.render.render(write_still=True);print('Q',nome,i,round(time.time()-t,1),flush=True)
