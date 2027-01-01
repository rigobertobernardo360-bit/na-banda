# novela em planos de cinema: filme.py cena:plano,cena:plano ...   (env PC=percentagem, SAM=amostras, TH=linhas)
exec(open('/tmp/blen/cena.py').read())
import base64,glob
from PIL import Image,ImageDraw,ImageFont,ImageFilter
E=.0347;V3=lambda x,y,z:(x*E,-z*E,y*E);N='/tmp/blen/n/';OUTD='/tmp/blen/q/';os.makedirs(OUTD,exist_ok=True);os.makedirs('/tmp/blen/tx',exist_ok=True)
EL=dict(z='m2',t='m3',a='h8',s='pol',v='f-h3',g='h1',j='h7',k9='kal',m1='m6',m4='m4',h6='h6')
TMP=[]
class Gente:
    def __init__(s,k,m,geo,ang):
        s.k=k;p=np.frombuffer(base64.b64decode(m['p']),'f4').reshape(-1,3);q=np.stack([p[:,0],-p[:,2],p[:,1]],-1)*E
        if k=='s': q[:,2]*=.835;q[:,:2]=np.median(q[:,:2],0)+(q[:,:2]-np.median(q[:,:2],0))*.835
        s.q=q;g=geo[m['id']];uv=np.frombuffer(base64.b64decode(g['uv']),'f4').reshape(-1,2).copy();ix=np.frombuffer(base64.b64decode(g['ix']),'u4').reshape(-1,3)
        if uv.max()>2: uv=uv/65535.
        me=D.meshes.new(k);me.from_pydata(q.tolist(),[],ix.tolist());ul=me.uv_layers.new();lo=np.array([l.vertex_index for l in me.loops]);u=uv[lo];u[:,1]=1-u[:,1];ul.data.foreach_set('uv',u.ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));c=EL[k];arq=f'/tmp/blen/tx/{c}.png' if os.path.exists(f'/tmp/blen/tx/{c}.png') else f'{J}gente/{c}.webp'
        mt=D.materials.get('p-'+c)
        if not mt:
            mt=mat(foto=arq,esc=0,r=.6,bump=.3,sss=.06);mt.name='p-'+c;tx=[n for n in mt.node_tree.nodes if n.type=='TEX_IMAGE'][0];mt.node_tree.links.new(tx.outputs[1],mt.node_tree.nodes['Principled BSDF'].inputs['Alpha'])
        me.materials.append(mt);s.o=D.objects.new(k,me);S.collection.objects.link(s.o);w=s.o.modifiers.new('w','WELD');w.merge_threshold=.0004;n=s.o.modifiers.new('s','SUBSURF');n.levels=n.render_levels=1;n.boundary_smooth='PRESERVE_CORNERS'
        s.top=float(q[:,2].max());s.a=ang;s.f=Vector((math.cos(ang),-math.sin(ang),0));s.l=Vector((-s.f.y,s.f.x,0));med=q.mean(0)
        # cabeca: pontos perto do topo e perto do eixo do corpo (maos ao alto nao contam)
        alto=1.70 if s.top>1.45 else 1.14;t=min(s.top,alto+.09);h=q[(q[:,2]>t-.2)&(q[:,2]<=t)];c0=np.median(q[q[:,2]>t-.5],0);h=h[np.hypot(h[:,0]-c0[0],h[:,1]-c0[1])<.2];s.cl=np.median(h,0) if len(h)>20 else med;s.topo=float(h[:,2].max()) if len(h)>20 else t;s.h=Vector((float(s.cl[0]),float(s.cl[1]),s.topo-.11));s.L=[s.o]
        if k=='a' or k=='k9': s.chapeu()
    def chapeu(s):
        o=chapeu() if s.k=='a' else juntos(boina());o.matrix_world=Matrix.Translation((s.h.x,s.h.y,s.topo-.012))@Matrix.Rotation(-s.a,4,'Z');s.L+=[o]+list(o.children)
    def fora(s):
        for o in s.L: D.objects.remove(o,do_unlink=True)
def disco(img,r,pos,fr,emi=0):
    me=D.meshes.new('d');n=64;me.from_pydata([(r*math.cos(i*2*math.pi/n),0,r*math.sin(i*2*math.pi/n)) for i in range(n)],[],[tuple(range(n))]);u=me.uv_layers.new()
    for l in me.loops: c=me.vertices[l.vertex_index].co;u.data[l.index].uv=(.5+c.x/r/2,.5+c.z/r/2)
    o=D.objects.new('d',me);me.materials.append(mat(foto=img,esc=0,bump=0,r=.5,emi=0));o.location=pos;S.collection.objects.link(o);return o
def relogio(hr,x,y,z,r=.19):
    a,b=map(int,(hr or '7:10').split(':'));p=f'/tmp/blen/tx/rel{a}{b}.png';Z=1024
    i=Image.new('RGB',(Z,Z),'#efe6d0');d=ImageDraw.Draw(i);c=Z/2;f=ImageFont.truetype('/tmp/blen/f/rubik600.ttf',104)
    for k in range(60):
        q=k/60*2*math.pi;R=.455*Z;w=14 if k%5==0 else 5;l=46 if k%5==0 else 22;d.line([c+math.sin(q)*R,c-math.cos(q)*R,c+math.sin(q)*(R-l),c-math.cos(q)*(R-l)],fill='#1a1612',width=w)
    for k in range(1,13): q=k/12*2*math.pi;d.text((c+math.sin(q)*.35*Z,c-math.cos(q)*.35*Z),str(k),font=f,fill='#1a1612',anchor='mm')
    for q,l,w,co in(((a%12+b/60)/12*2*math.pi,.23,30,'#14110e'),(b/60*2*math.pi,.36,20,'#14110e'),(.72*2*math.pi,.4,6,'#a81d16')): d.line([c-math.sin(q)*40,c+math.cos(q)*40,c+math.sin(q)*l*Z,c-math.cos(q)*l*Z],fill=co,width=w)
    d.ellipse([c-26,c-26,c+26,c+26],fill='#14110e');i.save(p)
    L=[disco(p,r,(x,y-.045,z),0)];o=torno([(r,.0),(r+.03,.0),(r+.035,-.03),(r+.03,-.06),(r,-.055),(r-.004,-.04)],mat('#3a2012',r=.25,coat=.6));o.location=(x,y,z);o.rotation_euler=(-math.pi/2,0,0);o.rotation_euler=(math.pi/2,0,0);o.scale=(1,1,-1);return L+[o]
def plano_img(img,pos,w,h,rot=(0,0,0),r=.8,bump=0,ond=.0):
    n,m=12,12;v=[];f=[];uv=[]
    for j in range(m+1):
        for i in range(n+1): x,y=i/n,j/m;v.append(((x-.5)*w,(y-.5)*h,ond*(math.sin(x*5+1)*math.cos(y*4)+.6*max(0,x-.8)*5)));uv.append((x,y))
    for j in range(m):
        for i in range(n): a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1))
    me=D.meshes.new('i');me.from_pydata(v,[],f);u=me.uv_layers.new();[setattr(u.data[l.index],'uv',uv[l.vertex_index]) for l in me.loops];me.polygons.foreach_set('use_smooth',[True]*len(f));o=D.objects.new('i',me);S.collection.objects.link(o);o.location=pos;o.rotation_euler=rot;me.materials.append(mat(foto=img,esc=0,r=r,bump=bump));return o
NOTA='/tmp/blen/nota.png'
def mapa_img():
    p='/tmp/blen/tx/mapa.png'
    if os.path.exists(p): return p
    random.seed(12);W,H=2400,1640;i=Image.new('RGB',(W,H),'#dccfa8');d=ImageDraw.Draw(i);ser=lambda s:ImageFont.truetype('/tmp/blen/f/cinzel700.ttf',s);ru=lambda s:ImageFont.truetype('/tmp/blen/f/rubik600.ttf',s)
    rio=[(330+120*math.sin(y/260)+y*.05,y) for y in range(-20,H+40,20)];d.line(rio,fill='#8db4bd',width=150,joint='curve');d.line(rio,fill='#a5c8ce',width=118,joint='curve')
    for a,b,w in(((0,560),(W,470),54),((1290,0),(1380,H),40),((560,0),(700,H),24),((0,1130),(W,1060),26),((1960,0),(2010,H),24)): d.line([a,b],fill='#8d7a55',width=w+8);d.line([a,b],fill='#efe3c0',width=w)
    for y0 in(90,210,330,640,760,880,1000,1170,1290,1400):
        for x in range(480,2330,64):
            if 1480<x<1930 and 590<y0<1050 or abs(x-1330)<70 or abs(x-630)<40 or abs(x-1985)<44 or random.random()<.12: continue
            w,h=random.randint(34,52),random.randint(40,74);d.rectangle([x,y0,x+w,y0+h],fill=random.choice(['#b79f72','#c0aa7e','#a98f62']),outline='#6f5c3b',width=3)
    d.rectangle([1500,610,1920,1020],fill='#fbf8ee',outline='#b3211a',width=9);d.text((1710,790),'TERRENO',font=ser(62),fill='#b3211a',anchor='mm');d.text((1710,866),'VAZIO',font=ser(62),fill='#b3211a',anchor='mm')
    d.rectangle([24,24,W-24,H-24],outline='#5d4b2d',width=8);d.text((1000,508),'AVENIDA',font=ser(40),fill='#5d4b2d',anchor='mm');d.text((390,880),'RIO',font=ser(54),fill='#3f6b77',anchor='mm')
    d.rectangle([760,1230,1900,1600],fill='#e9dfc0',outline='#5d4b2d',width=6);d.text((800,1250),'CARTA DO BAIRRO  ·  FOLHA 212',font=ser(38),fill='#4a3a20');d.line([820,1520,1280,1520],fill='#5d4b2d',width=4);d.line([1380,1520,1860,1520],fill='#5d4b2d',width=4)
    hs=['/tmp/blen/f/script.ttf'];fs=ImageFont.truetype(hs[0],104) if hs else ru(56);d.text((1050,1470),'K. Kalunga',font=fs,fill='#1e3f93',anchor='mm')
    for k in range(5): d.line([(830+j*22,1470+random.randint(-34,34)) for j in range(21)],fill='#15161c',width=7,joint='curve')
    d.text((1620,1468),'Abílio Sacramento',font=fs,fill='#1e3f93',anchor='mm')
    for x in(800,1600): d.line([x,0,x,H],fill='#c2b288',width=5)
    d.line([0,820,W,820],fill='#c2b288',width=5);a=np.asarray(i).astype('f4');r=np.random.default_rng(1);n=Image.fromarray((r.random((40,60))*255).astype('u1')).resize((W,H),Image.BICUBIC);a*=(.86+.18*np.asarray(n)[...,None]/255);Image.fromarray(a.clip(0,255).astype('u1')).save(p);return p
def suave(c,r=.85,s=.42):
    m=mat(c,r=r,sujo=s);[setattr(q.color_ramp.elements[0],'color',(.34,.3,.26,1)) for q in m.node_tree.nodes if q.type=='VALTORGB'];return m
def parede(c,x,y,z,w,d,h,esc=.5,sujo=.42): return cx(x,y,z,w,d,h,suave(c,.85,sujo),0)
def banco(x,y,ma,rot=0): 
    L=[cil(x,y,.43,.19,.04,ma,n=40)]+[cil(x+.13*math.cos(q),y+.13*math.sin(q),0,.018,.43,ma) for q in(.8,2.37,3.94,5.5)];return L
def cadeira(x,y,ma,f):
    b=[cx(-.0,0,.42,.46,.46,.045,ma,.01),cx(-.22,0,.46,.035,.44,.5,ma,.012)]+[cx(a*.2,c*.2,0,.04,.04,.42,ma,.004) for a in(-1,1) for c in(-1,1)];e=juntos(b);e.location=(x,y,0);e.rotation_euler=(0,0,math.atan2(f.y,f.x));return [e]+b
def janela(x,y,z,w,h,c,emi,luzp,ma):  # janela na parede do fundo, com grade
    cx(x,y,z,w,.02,h,mat(c,emi=emi),0);[cx(x-w/2+i*w/4,y-.03,z,.03,.05,h,ma,.003) for i in range(5)];[cx(x,y-.03,z+j*h/2-.015,w+.06,.06,.03,ma,.003) for j in range(3)]
    luz('AREA',(x,y-.12,z+h/2),(x-.3,y-5,.6),luzp,c,w,tamy=h)
def prat(y,x0,x1,zs,sem=6):  # prateleiras cheias na parede do fundo
    random.seed(sem);ma=mat('#4a2c18',r=.4,sujo=.7);CO=[mat(c,r=.34,coat=.3) for c in('#9c3424','#c79a3a','#2e5f86','#cfc4ac','#3d6b3c','#7a4a2a','#d9762a','#e6dfcd')];ta=mat('#b9b2a4',r=.3,m=.8);ve=mat('#1f5a36',r=.08,coat=1);am=mat('#6b3410',r=.06,coat=1)
    for z in zs:
        cx((x0+x1)/2,y-.15,z,x1-x0,.3,.035,ma,.003);x=x0+.08
        while x<x1-.08:
            q=random.random();m=random.choice(CO)
            if q<.34: h=.11+.07*random.random();cil(x,y-.15,z+.035,.042,h,m,n=24);cil(x,y-.15,z+.035+h,.043,.006,ta,n=24);x+=.1
            elif q<.6: g=random.choice([ve,am]);cil(x,y-.15,z+.035,.034,.17,g,n=24);cil(x,y-.15,z+.205,.034,.05,g,.012,n=24);cil(x,y-.15,z+.255,.012,.05,g,n=16);x+=.085
            else: w=.08+.08*random.random();cx(x+w/2-.04,y-.15,z+.035,w,.12,.14+.1*random.random(),m,.002);x+=w+.015
def lamp(x,y,z,w=40,c='#ffc27c',cor='#1d4a40'):
    cil(x,y,z+.1,.005,3.1-z,mat('#111111'));cil(x,y,z,.15,.13,mat(cor,r=.3,m=.5),.035);bola(x,y,z+.01,.042,mat('#ffdca8',emi=40));luz('POINT',(x,y,z-.06),None,w,c,.06)
def folhas(c,r,n,mats,esc=1):
    v=[];f=[];mi=[]
    for i in range(n):
        q=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,.8)));q=q.normalized()*r*random.uniform(.55,1.03);q=Vector((q.x*1.35,q.y*1.1,q.z*.72))+Vector(c);a=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized();b=a.orthogonal().normalized();L9=.085*esc;k=len(v);v+=[q-a*L9,q+b*L9*.4,q+a*L9,q-b*L9*.4];f.append((k,k+1,k+2,k+3));mi.append(random.randrange(len(mats)))
    me=D.meshes.new('fo');me.from_pydata(v,[],f);[me.materials.append(m) for m in mats];me.polygons.foreach_set('material_index',mi);o=D.objects.new('fo',me);S.collection.objects.link(o)
def carro(x,y,rot,c='#0a0b0e',tipo='car'):
    b=open(J+f'carros/{tipo}.bin','rb').read();l=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+l]);n=h['nv'];o9=4+l;p=np.frombuffer(b,'<i2',n*4,o9).reshape(-1,4)[:,:3]/32767*h['e'];o9+=n*12;uv=np.frombuffer(b,'<u2',n*2,o9).reshape(-1,2)/65535.;o9+=n*8;ix=np.frombuffer(b,'<u2',h['n0'],o9).reshape(-1,3);e=4.7/h['t'][0];v=np.stack([p[:,0],-p[:,2],p[:,1]],-1)*e;v[:,2]-=v[:,2].min()
    me=D.meshes.new('car');me.from_pydata(v.tolist(),[],ix.tolist());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(mat(c,r=.12,m=.3,coat=1));o=D.objects.new('car',me);S.collection.objects.link(o);o.location=(x,y,0);o.rotation_euler=(0,0,rot);f=v[:,0].max();L=[o]
    for s in(-1,1):
        q=Matrix.Rotation(rot,4,'Z')@Vector((f-.06,s*.66,.66));L.append(bola(x+q.x,y+q.y,q.z,.09,mat('#fff2d8',emi=45),(.8,.8,.8)))
    return L
# ---------------------------------------------------------------- cenarios
def s_cantina(noite=0):
    fundo('#3a4a66',.16);ma=mat('#4a2c18',r=.45,sujo=.7);mc=mat('#5a3820',r=.25,sujo=.6,coat=.4);fe=mat('#15100c',r=.4,m=.7);random.seed(3)
    cx(-.3,0,-.1,15,20,.1,mat('#5e4634',foto=J+'cidade/tijoleira.webp' if os.path.exists(J+'cidade/tijoleira.webp') else None,esc=.6,r=.35,sujo=.7,tinta='#9a7458'),0)
    parede('#3f7a6e',-.3,9.2,0,15,.2,1.2);parede('#c99a5e',-.3,9.2,1.2,15,.2,2.2);cx(-.3,9.09,1.18,15,.03,.05,ma,.004)
    for x in(-7.6,7.0): parede('#3f7a6e',x,0,0,.2,20,1.2);parede('#c08f55',x,0,1.2,.2,20,2.2)
    cx(-.3,0,3.35,15,20,.1,mat('#4a3322',r=.9,sujo=.5),0);[cx(-.3,-7+i*2.2,3.2,15,.12,.16,ma,.01) for i in range(8)]
    prat(9.1,-2.9,3.9,(1.25,1.68,2.11,2.54));janela(-5.6,9.08,1.15,1.5,1.35,'#ffc27a',5,90,fe)
    cx(1.04,6.73,0,5.3,.62,.98,ma,.012);cx(1.04,6.70,.98,5.5,.78,.05,mc,.01);[cx(-1.45+i*.62,6.41,.1,.5,.02,.78,mat('#6b4226',r=.4,sujo=.5),.006) for i in range(9)]
    # caixa registadora, pao, frascos, radio
    cx(2.65,6.78,1.03,.5,.46,.16,mat('#2b333d',r=.3,m=.5),.02);o=cx(2.65,6.86,1.19,.44,.26,.2,mat('#39434f',r=.3,m=.5),.03);cx(2.65,6.9,1.39,.3,.1,.12,mat('#1a2026',r=.2),.01);[cx(2.5+i*.06,6.62-.0+j*.0,1.2+j*.045,.04,.02,.03,mat('#e8e2d2',r=.4),.005) for i in range(6) for j in range(3)]
    ce=mat('#b07f46',r=.8,sujo=.3);torn=torno([(0,0),(.2,0),(.27,.1),(.28,.11),(.2,.02),(0,.02)],ce);torn.location=(-.75,6.72,1.03);[bola(-.75+.13*math.cos(i*1.26),6.72+.13*math.sin(i*1.26),1.1+.05*(i>4),.07,mat('#c98a42',r=.7,sujo=.35),(1.35,.9,.72)) for i in range(8)]
    for i,x in enumerate((.25,.5,.72)): cil(x,6.9,1.03,.07,.2,mat(('#d9a441','#c2452d','#7fae5a')[i],r=.1,coat=1));cil(x,6.9,1.23,.072,.03,mat('#a81d16',r=.3))
    cx(3.55,8.95,1.72,.42,.16,.22,mat('#5a2a1a',r=.35,coat=.5),.03)
    # mesa do canto e outras mesas
    for x,y in((-4.9,7.45),(-4.6,3.4),(4.9,3.6),(-4.3,-.6),(-1.6,2.6),(1.9,.2)):
        cil(x,y,.72,.48,.035,mc,n=64);cil(x,y,0,.045,.72,fe);cil(x,y,0,.24,.03,fe,n=40)
        if y<7: [cadeira(x+.72*math.cos(q),y+.72*math.sin(q),ma,Vector((-math.cos(q),-math.sin(q),0))) for q in(.3,2.4,4.4)];cil(x+.1,y,.755,.03,.12,mat('#e8eef2',r=.1,coat=1),.035)
    lo=mat('#e9e2d4',r=.12,coat=1);p=torno([(0,0),(.04,0),(.062,.009),(.061,.011),(.04,.004),(0,.004)],lo);p.location=(-4.75,7.2,.757);c=torno([(0,.004),(.022,.004),(.034,.03),(.038,.058),(.0365,.058),(.02,.012),(0,.011)],lo);c.location=(-4.75,7.2,.762)
    for x,y,w in((-.6,6.0,55),(2.2,6.0,55),(-4.9,6.9,38),(-3.6,1.6,40),(3.6,1.6,40)): lamp(x,y,2.35,w*2.3)
    # porta da rua atras da camara
    parede('#3f7a6e',-.3,-9.6,0,15,.2,1.2);parede('#c99a5e',-.3,-9.6,1.2,15,.2,2.2);cx(0,-9.47,0,1.5,.04,2.3,mat('#bcd0ea',emi=3.2),0);[cx(s*.8,-9.45,0,.1,.12,2.4,ma,.01) for s in(-1,1)];cx(0,-9.45,2.3,1.7,.12,.1,ma,.01);luz('AREA',(0,-9.2,1.3),(0,0,.8),420,'#a9c4f0',1.5,tamy=2.2)
    for x in(-4.4,4.2): cx(x,-9.47,1.1,1.5,.04,1.2,mat('#bcd0ea',emi=2.6),0);[cx(x-.75+i*.375,-9.43,1.1,.03,.05,1.2,fe,.003) for i in range(5)]
    luz('AREA',(6.8,1,2.0),(0,5,1),50,'#9fbdf0',1.4);luz('AREA',(-.3,-3,3.1),(-.3,-8.5,1),130,'#ffcf98',4,tamy=2)
def s_esquadra():
    fundo('#2c3c55',.06);ma=mat('#5a3a22',r=.35,sujo=.5,coat=.3);ci=mat('#59646b',r=.4,m=.6,sujo=.4);fe=mat('#1a1d22',r=.4,m=.7);random.seed(5)
    cx(0,0,-.1,15,20,.1,mat('#6d6a60',r=.22,sujo=.6,coat=.2),0);parede('#35567a',0,8.6,0,15,.2,1.15);parede('#cfc7ae',0,8.6,1.15,15,.2,2.2);cx(0,8.49,1.13,15,.03,.05,ma,.004)
    for x in(-7,7): parede('#35567a',x,0,0,.2,20,1.15);parede('#c6bea5',x,0,1.15,.2,20,2.2)
    cx(0,0,3.3,15,20,.1,mat('#b9b4a4',r=.9,sujo=.4),0);parede('#35567a',0,-7.6,0,15,.2,1.15);parede('#cfc7ae',0,-7.6,1.15,15,.2,2.2);cx(0,-7.47,0,1.5,.04,2.3,mat('#dfe9f6',emi=3.4),0);luz('AREA',(0,-7.2,1.3),(0,2,.8),420,'#cfe0ff',1.5,tamy=2.2);[cx(s*.8,-7.45,0,.1,.12,2.4,ma,.01) for s in(-1,1)]
    for x in(-4.3,4.3): cx(x,-7.47,1.1,1.5,.04,1.2,mat('#dfe9f6',emi=2.8),0)
    # secretaria do sargento
    cx(0,5.55,0,2.3,.1,.74,ma,.01);[cx(s*1.08,5.85,0,.1,.7,.74,ma,.01) for s in(-1,1)];cx(0,5.85,.74,2.5,.86,.045,mat('#6b4426',r=.22,sujo=.5,coat=.5),.01)
    pa=mat('#e9e2cf',r=.85);[cx(-.75+random.uniform(-.01,.01),5.9+random.uniform(-.01,.01),.785+i*.012,.22,.3,.012,pa if i%3 else mat('#b98d52',r=.8),.001,rz=random.uniform(-.1,.1)) for i in range(13)]
    [cx(.8+random.uniform(-.01,.01),5.95,.785+i*.012,.22,.3,.012,pa if i%4 else mat('#7a8f5a',r=.8),.001,rz=random.uniform(-.1,.1)) for i in range(8)]
    cil(.45,5.72,.785,.05,.02,mat('#8c1d18',r=.5),n=32);cil(.3,5.75,.785,.022,.05,mat('#3a2012',r=.3),.018);bola(.3,5.75,.85,.024,mat('#3a2012',r=.2,coat=1))
    cx(-.35,6.1,.785,.24,.17,.05,mat('#1c1f24',r=.25),.02);cx(-.35,6.1,.845,.25,.05,.04,mat('#1c1f24',r=.25),.02)
    # arquivos, quadro, bandeira, janela com persiana
    for i in range(4): x=2.6+i*.52;cx(x,8.2,0,.5,.55,1.45,ci,.01);[(cx(x,7.91,.06+j*.35,.44,.02,.31,ci,.006),cx(x,7.89,.2+j*.35,.12,.02,.02,fe,.004)) for j in range(4)]
    [cx(2.5+i*.5,8.2,1.45,.3,.35,.1+.05*(i%3),random.choice([mat('#b98d52',r=.8),mat('#8a5a34',r=.8)]),.004) for i in range(4)]
    cx(.1,8.46,1.3,1.8,.04,1.15,mat('#8a6a42',r=.9,sujo=.3),.004);[cx(.1+a,8.45,1.28+b,w,.05,h,ma,.004) for a,b,w,h in((0,0,1.9,.06),(0,1.15,1.9,.06),(-.92,0,.06,1.2),(.92,0,.06,1.2))]
    for i in range(14): o=cx(-.7+(i%7)*.25+random.uniform(-.03,.03),8.43,1.42+(i//7)*.48+random.uniform(-.04,.04),.18,.004,.25,pa,0,ry=random.uniform(-.08,.08))
    fx=-3.9;cx(fx,8.48,1.15,1.9,.02,1.3,mat('#fff1d0',emi=7),0);[cx(fx,8.4,1.17+i*.075,1.95,.05,.006,mat('#d9d2bf',r=.5),0,rx=.5) for i in range(18)];[cx(fx+s*1,8.43,1.1,.07,.09,1.4,ma,.006) for s in(-1,1)];luz('AREA',(fx,8.3,1.8),(fx+1.5,4,.6),420,'#ffd9a0',1.8,tamy=1.3)
    cx(-4.1,5.2,.42,2.6,.42,.05,ma,.01);cx(-4.1,5.44,.55,2.6,.05,.4,ma,.01);[cx(-5.2+i*1.1,5.2,0,.06,.38,.42,ma,.006) for i in range(3)]
    for x,y in((-2.6,5.2),(2.6,5.2),(-2.6,1.6),(2.6,1.6)): cx(x,y,3.2,.25,1.3,.05,mat('#eaf2ff',emi=5),.01);luz('AREA',(x,y,3.14),(x,y,0),26,'#e4eeff',.3,tamy=1.2)
    luz('AREA',(0,-2,3.1),(0,-7,1),110,'#dfe8ff',4,tamy=2)
    return
def s_beco(vazio=0,tarde=0):
    sk=S.world.node_tree;t=sk.nodes.new('ShaderNodeTexSky');
    try: t.sky_type='HOSEK_WILKIE'
    except Exception: pass
    b=sk.nodes['Background'];g=sk.nodes.new('ShaderNodeTexCoord');r=sk.nodes.new('ShaderNodeValToRGB');m=sk.nodes.new('ShaderNodeSeparateXYZ');sk.links.new(g.outputs['Generated'],m.inputs[0]);sk.links.new(m.outputs[2],r.inputs[0]);r.color_ramp.elements[0].color=L('#ffd2a0' if tarde else '#dfe9ee');r.color_ramp.elements[1].position=.45;r.color_ramp.elements[1].color=L('#7f9ac0' if tarde else '#6fa0d2');nz=sk.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=3.2;nz.inputs['Detail'].default_value=8;mp=sk.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,3.4);sk.links.new(g.outputs['Generated'],mp.inputs[0]);sk.links.new(mp.outputs[0],nz.inputs['Vector']);rn=sk.nodes.new('ShaderNodeValToRGB');rn.color_ramp.elements[0].position=.5;rn.color_ramp.elements[1].position=.72;sk.links.new(nz.outputs[0],rn.inputs[0]);mi=sk.nodes.new('ShaderNodeMix');mi.data_type='RGBA';mi.inputs[7].default_value=L('#ffe9d2' if tarde else '#ffffff');sk.links.new(rn.outputs[0],mi.inputs[0]);sk.links.new(r.outputs[0],mi.inputs[6]);sk.links.new(mi.outputs[2],b.inputs[0]);b.inputs[1].default_value=.9 if tarde else 1.35
    so=luz('SUN',(0,0,9),(5,6,-1.5) if tarde else (4,5,-7),4.5,'#ffc896' if tarde else '#ffe9c8',1.2)
    random.seed(4);par=[suave(c,.9,.38) for c in('#cf8c63','#6fa3a3','#dcb871','#98a97c','#c08290','#7f98bb','#dccfb4')];zn=mat(foto=J+'cidade/zinco.webp',esc=.7,bump=.8,r=.5,m=.4,sujo=.5,tinta='#b9b2a6');ma=mat('#5a3820',r=.7,sujo=.5);me=mat('#20242a',r=.4,m=.8);vi=mat('#16222c',r=.08,coat=1)
    cx(0,5,-.2,60,60,.2,mat(foto=J+'cidade/terra.webp',esc=.35,bump=.6,r=.95,tinta='#b99b80'),0)
    def casa(x,y,w,h,m,frente=1,lado='y'):
        cx(x,y,0,w,3,h,m,.02);cx(x,y-.15,h,w+.5,3.5,.05,zn,0,rx=.05);[cx(x-w/2+random.random()*w,y-1+random.random()*2,h+.05,.3,.25,.12,mat('#8a8078',r=.95),.02,rz=random.random()) for _ in range(3)]
        cx(x-w*.2,y-1.52,0,.95,.1,2.05,ma,.01);cx(x-w*.2,y-1.55,2.05,1.1,.14,.08,ma,.01);cx(x+w*.24,y-1.5,1.05,.95,.06,.85,vi,0);[cx(x+w*.24-.42+i*.21,y-1.56,1.05,.025,.03,.85,me,0) for i in range(5)];cx(x+w*.24,y-1.56,.98,1.1,.14,.07,mat('#cfc4ac',r=.8),.006);cx(x,y-1.54,0,w+.02,.06,.35,mat('#6b5a4a',r=.95,sujo=.6),.005)
    x=-15.5
    for i in range(10): w=random.uniform(3,3.7);casa(x+w/2,11.6+(i%2)*.5,w-.05,random.uniform(2.6,3.3),par[i*3%7]);x+=w
    for s in(-1,1):
        y=-13
        for i in range(7): w=random.uniform(2.8,3.6);h=random.uniform(2.6,3.3);cx(s*12.6,y+w/2,0,3,w-.05,h,par[(i*2+(s>0))%7],.02);cx(s*12.5,y+w/2,h,3.6,w+.3,.05,zn,0);cx(s*11.06,y+w*.5,0,.1,.9,2,ma,.01);y+=w
    x=-14
    for i in range(8): w=random.uniform(3.2,3.9);cx(x+w/2,-14,0,w-.05,3,random.uniform(2.7,3.3),par[(i*5+1)%7],.02);cx(x+w/2,-14,3.2,w+.3,3.6,.05,zn,0);x+=w
    # arvore grande e banco
    tr=mat(foto=J+'cidade/casca.webp',esc=.8,bump=1,r=.95,tinta='#a98a6a');ax,ay=-1.6,7.9
    o=torno([(.62,-.05),(.42,.25),(.33,.8),(.3,1.6),(.33,2.3),(.2,2.9),(0,3)],tr,28);o.location=(ax,ay,0)
    for p,q,r1 in(((0,0,2.1),(1.7,.2,3.7),.13),((0,0,2.2),(-1.7,-.3,3.8),.14),((0,0,2.3),(.3,1.2,4.2),.12),((0,0,2.4),(-.3,-1.1,4.1),.1),((0,0,2.5),(.2,.1,4.6),.12)):
        a,b=Vector(p),Vector(q);d=b-a;bpy.ops.mesh.primitive_cone_add(vertices=14,radius1=r1,radius2=r1*.45,depth=d.length,location=Vector((ax,ay,0))+(a+b)/2);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(tr);bpy.ops.object.shade_smooth()
    vs=[mat(c,r=.5,sss=.0) for c in('#3f7a34','#5a953f','#2f6430','#79a84a')]
    for p,r in(((1.8,.2,4.1),1.25),((-1.8,-.3,4.2),1.3),((.3,1.3,4.6),1.3),((-.3,-1.2,4.5),1.15),((.1,0,5.2),1.45)): folhas((ax+p[0],ay+p[1],p[2]),r,2600,vs,1.25)
    cx(1.9,6.12,.42,3.4,.42,.06,ma,.012);[cx(1.9+s*1.45,6.12,0,.1,.36,.42,ma,.01) for s in(-1,1)]
    for x,y,c in((-4.2,9.4,'#2f5f9a'),(4.9,9.3,'#a8322a'),(5.4,9.5,'#c9a24a')): cil(x,y,0,.25,.7,mat(c,r=.45,sujo=.4),.28)
    c0=[mat(c,r=.9) for c in('#f1efe8','#b9382c','#2f63a0','#e3b23c','#f1efe8','#4c8a55')]
    for i in range(9): cx(-6.3+i*.0+i*.5,9.2,1.35-.05*math.sin(i*.4*math.pi),.38,.012,.5,c0[i%6],.002,rz=.08*math.sin(i))
    cx(-4.2,9.2,1.86,4.6,.01,.01,me,0)
    for i in range(5):
        p=[(-13+26*k/14,3+i*2.3+k*.05*((i%3)-1),4.1+.15*(i%3)-math.sin(k/14*math.pi)*.5) for k in range(15)];c=D.curves.new('f','CURVE');c.dimensions='3D';c.bevel_depth=.01;q=c.splines.new('POLY');q.points.add(14);[setattr(q.points[k],'co',(*p[k],1)) for k in range(15)];o=D.objects.new('f',c);c.materials.append(me);S.collection.objects.link(o)
    cil(3.9,7.9,0,.035,2.5,mat('#5d666f',r=.4,m=.6));cx(3.9,7.86,2.15,1.5,.03,.36,mat('#1d4f9a',r=.35),.01);t=texto('BECO DA MULEMBA','rubik600',.145,mat('#f4f4f0',r=.5),.002,0,(3.9,7.835,2.33))
def s_casa():
    fundo('#1c2a44',.14);ma=mat('#4a2c18',r=.45,sujo=.7);random.seed(8);cx(0,2,-.1,12,16,.1,mat('#4e3a2c',r=.5,sujo=.7),0);parede('#5f7a80',0,8.9,0,12,.2,3.2);parede('#587278',-6,2,0,.2,16,3.2);parede('#587278',6,2,0,.2,16,3.2);cx(0,-5.5,0,12,.2,3.2,mat('#4a5f64',r=.9,sujo=.6),0);cx(0,2,3.1,12,16,.1,mat('#3a2a1e',r=.9),0)
    cx(-4.0,8.76,0,1.0,.08,2.1,mat('#3a2415',r=.55,sujo=.6),.01);[cx(-4+s*.55,8.74,0,.1,.12,2.2,ma,.008) for s in(-1,1)];cx(-4,8.74,2.1,1.2,.12,.1,ma,.008);bola(-3.62,8.68,1.0,.035,mat('#c9a23a',r=.2,m=1))
    cx(4.0,8.78,1.15,1.5,.02,1.2,mat('#2a4a86',emi=2.2),0);[cx(4-.75+i*.5,8.73,1.13,.05,.06,1.24,ma,.005) for i in range(4)];cx(4,8.73,1.72,1.5,.06,.05,ma,.005);luz('AREA',(4,8.6,1.8),(1,5,.9),90,'#5f8fe6',1.5,tamy=1.2)
    cx(2.1,6.95,.72,2.7,1.15,.05,mat('#5a3820',r=.28,sujo=.6,coat=.4),.01);[cx(2.1+a*1.25,6.95+b*.5,0,.07,.07,.72,ma,.006) for a in(-1,1) for b in(-1,1)];plano_img(mapa_img(),(1.9,6.95,.775),1.1,.75,(0,0,.1),ond=.004);cil(3.15,7.1,.77,.04,.1,mat('#2f5d50',r=.3));[cil(3.15+random.uniform(-.015,.015),7.1,.8,.004,.17,mat(c,r=.4)) for c in('#c8332b','#22262e','#f0b429')]
    cx(2.0,8.76,1.55,.7,.05,.88,mat('#a8803f',r=.25,m=.6),.01);plano_img(foto_mae(),(2.0,8.72,1.99),.58,.76,(math.pi/2,0,0))
    cx(-1.6,8.55,0,1.5,.45,.95,ma,.01);[cx(-1.97+i*.74,8.31,.1,.68,.02,.75,mat('#5a3820',r=.4,sujo=.4),.01) for i in range(2)];cil(-1.2,8.5,.95,.05,.25,mat('#c9a06a',r=.5),.03)
    lamp(.7,6.1,2.25,170,'#ffb868','#3a2a14');luz('AREA',(-2,0,2.9),(0,6,1),170,'#8fa8e0',3);luz('AREA',(0,-4.5,2.6),(0,0,1),60,'#6f86b8',3);cx(-4.0,8.70,.004,.94,.03,.02,mat('#ffd9a0',emi=9),0);relogio('11:20',-1.6,8.78,1.9,.15)
def foto_mae():
    p='/tmp/blen/tx/mae.png'
    if not os.path.exists(p):
        i=Image.open(J+'gente/foto-m6.webp').convert('L').convert('RGB').resize((600,600));a=np.asarray(i).astype('f4')*np.array([1.0,.86,.66]);j=Image.new('RGB',(600,780),'#b39a72');j.paste(Image.fromarray(a.clip(0,255).astype('u1')),(0,110));j.filter(ImageFilter.GaussianBlur(1.5)).save(p)
    return p
def s_gabinete():
    fundo('#0c1424',.06);ma=mat('#2b1910',r=.25,sujo=.2,coat=.6);random.seed(7);cx(0,2,-.1,14,18,.1,mat('#2a1c14',r=.12,coat=.6),0);[cx(s*6,2,0,.2,18,3.4,mat('#3a2a20',r=.5,sujo=.3),0) for s in(-1,1)];cx(0,2,3.3,14,18,.1,mat('#1c1713',r=.8),0);cx(0,-6.5,0,14,.2,3.4,mat('#2c211a',r=.6),0)
    # cidade a noite, la fora
    for i in range(420): x=random.uniform(-16,16);z=random.uniform(-1,4.6)*(1-abs(x)/40);bola(x,30+random.random()*6,z,.05+random.random()*.05,MB[i%4],(1,1,1)) if 0 else None
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,15,2.2),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(30,17,1);m=mat(foto=noite_img(),esc=0,bump=0,r=1);n=m.node_tree;bs=n.nodes['Principled BSDF'];t=[q for q in n.nodes if q.type=='TEX_IMAGE'][0];n.links.new(t.outputs[0],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=1.6;bs.inputs['Base Color'].default_value=(0,0,0,1);o.data.materials.append(m)
    al=mat('#14171c',r=.3,m=.8);[cx(-6+i*2,9.3,0,.07,.1,3.4,al,.005) for i in range(7)];[cx(0,9.3,z,12,.1,.07,al,.005) for z in(0,.9,3.2)]
    cx(0,5.9,.74,2.6,1.1,.06,ma,.01);cx(0,5.5,0,2.4,.06,.74,ma,.01);[cx(s*1.15,5.9,0,.08,.9,.74,ma,.01) for s in(-1,1)];lo=mat('#c9a24a',r=.2,m=1);cil(-.95,6.1,.8,.1,.02,lo);cil(-.95,6.1,.82,.012,.34,lo);cil(-.95,6.1,1.12,.17,.14,mat('#1f5a40',r=.3,coat=1),.1);luz('POINT',(-.95,6.1,1.1),None,22,'#ffcf8a',.05)
    cx(.55,5.8,.8,.3,.42,.02,mat('#e9e2cf',r=.8),.002);cx(.95,5.9,.8,.12,.18,.26,lo,.01);luz('AREA',(0,9.1,2),(0,5,1),60,'#6f96e8',5,tamy=2)
def noite_img():
    p='/tmp/blen/tx/noite.png'
    if not os.path.exists(p):
        r=random.Random(3);i=Image.new('RGB',(1920,1080),'#070c18');d=ImageDraw.Draw(i);[d.line([0,y,1920,y],fill=(int(8+y*.018),int(13+y*.018),int(26+y*.02))) for y in range(1080)]
        for k in range(90):
            x=r.randint(-50,1900);w=r.randint(40,120);h=r.randint(140,620);b=r.randint(8,20);d.rectangle([x,1080-h,x+w,1080],fill=(b,b+3,b+10))
            for a in range(x+8,x+w-8,14):
                for y in range(1090-h,1060,18):
                    if r.random()<.34: d.rectangle([a,y,a+6,y+8],fill=r.choice(['#ffc878','#ffe2a8','#9fc4ff','#ffb050']))
        i.filter(ImageFilter.GaussianBlur(3)).save(p)
    return p
def s_arquivo():
    fundo('#0c1424',.08);random.seed(9);Y=4.75;parede('#5d6552',0,Y+.1,0,14,.2,4);cx(0,0,-.1,14,12,.1,mat('#3a281b',r=.35,sujo=.6),0);parede('#4a5146',-6,0,0,.2,12,4);parede('#4a5146',5,0,0,.2,12,4);ma=mat('#4a2c18',r=.3,sujo=.6,coat=.3)
    qs=[mat(foto=f'/tmp/blen/q{i}.png',esc=0,r=.85,bump=0) for i in range(4)];pi=mat('#b3161a',r=.25,coat=1)
    def folha(x,z,r,m):
        vs=[];fs=[];uv=[]
        for j in range(5):
            for i in range(4): u=i/3;w=j/4;vs.append(((u-.5)*.17,-.004-.022*(1-w)**2*random.uniform(.4,1.3)*(1+.5*(u-.5)),(w-1)*.235));uv.append((u,w))
        for j in range(4):
            for i in range(3): a=j*4+i;fs.append((a,a+1,a+5,a+4))
        me=D.meshes.new('q');me.from_pydata(vs,[],fs);l=me.uv_layers.new();[setattr(l.data[k.index],'uv',uv[k.vertex_index]) for k in me.loops];me.polygons.foreach_set('use_smooth',[True]*12);o=D.objects.new('q',me);o.location=(x,Y-.005,z);o.rotation_euler=(0,r,0);S.collection.objects.link(o);me.materials.append(m)
    PN=[]
    for j in range(9):
        for i in range(30): x=-3.7+i*.215+random.uniform(-.02,.02);z=2.9-j*.27+random.uniform(-.018,.018);folha(x,z,random.uniform(-.09,.09),random.choice(qs));PN.append((x,Y-.015,z-.012))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.0095,location=(0,0,-9),segments=10,ring_count=8);b=bpy.context.object;b.data.materials.append(pi)
    for p in PN: o=D.objects.new('p',b.data);o.location=p;S.collection.objects.link(o)
    c=D.curves.new('f','CURVE');c.dimensions='3D';c.bevel_depth=.0032;L9=[random.choice(PN) for _ in range(12)];q=c.splines.new('POLY');q.points.add(11);[setattr(q.points[i],'co',(p[0],p[1]-.012,p[2],1)) for i,p in enumerate(L9)];o=D.objects.new('f',c);c.materials.append(mat('#c0151b',r=.6));S.collection.objects.link(o)
    cx(-.69,2.35,.74,2.4,.95,.05,ma,.01);[cx(-.69+a*1.1,2.35+b*.4,0,.07,.07,.74,ma,.005) for a in(-1,1) for b in(-1,1)]
    for i in range(26): o=plano_img(f'/tmp/blen/q{i%4}.png',(-.69+random.uniform(-.95,.95),2.35+random.uniform(-.33,.33),.795+i*.0012),.21,.297,(0,0,random.uniform(-.6,.6)),ond=.003)
    lamp(-.69,2.3,2.15,60,'#ffc27a','#14201c');luz('SPOT',(-.7,2.9,2.9),(-.7,Y,1.7),260,'#ffc27a',.1,110,.8);luz('AREA',(-5,0,2.4),(0,3.5,1.2),45,'#5f86d8',1.2);luz('AREA',(4.5,1,2.4),(0,3.5,1.2),20,'#7fa4f0',1)
def s_carro():
    fundo('#9fb4c8',.5);co=mat('#1b1512',r=.35,coat=.3);pr=mat('#0c0d10',r=.3);ca=mat('#6b4426',r=.45,sujo=.15)
    # bancos de tras; as pessoas olham para -z do jogo (+y)
    for x in(-.69,.69): cx(x,-.28,.12,.66,.72,.28,ca,.06);o=cx(x,-.42-.06,.38,.64,.17,.72,ca,.06,rx=.1);o2=cx(x,-.55,1.12,.34,.12,.2,ca,.05);[(setattr(w.modifiers['b'],'segments',7),w.data.polygons.foreach_set('use_smooth',[True]*len(w.data.polygons))) for w in(o,o2)]
    cx(0,-.3,.2,.5,.6,.34,co,.04);cx(0,0,-.05,3,4,.1,pr,0);cx(0,-.2,1.52,2.9,2.6,.06,mat('#b9ab94',r=.9),.02)
    for s in(-1,1):
        cx(s*1.32,0,0,.1,2.6,.72,co,.03);cx(s*1.3,-.9,.72,.07,.1,.8,pr,.02,rx=.2);cx(s*1.3,.75,.72,.07,.09,.8,pr,.02);cx(s*1.3,-.1,1.42,.07,2,.1,pr,.02);cx(s*1.25,.1,.62,.08,.6,.06,ca,.02)
        bpy.ops.mesh.primitive_plane_add(size=1,location=(s*6.5,0,1.6),rotation=(math.pi/2,0,math.pi/2));o=bpy.context.object;o.scale=(16,9,1);o.data.materials.append(brilho(rua_img(),1.5))
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-7,1.6),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(16,9,1);o.data.materials.append(brilho(rua_img(),1.1));[cx(s*.95,-.98,.8,1.0,.06,.06,pr,.02) for s in(-1,1)]
    luz('AREA',(-2.2,.3,1.5),(.5,.2,.9),60,'#ffe8c8',1);luz('AREA',(2.2,.3,1.5),(-.5,.2,.9),60,'#dfeaff',1)
def brilho(img,f):
    m=mat(foto=img,esc=0,bump=0,r=1);n=m.node_tree;bs=n.nodes['Principled BSDF'];t=[q for q in n.nodes if q.type=='TEX_IMAGE'][0];n.links.new(t.outputs[0],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=f;[n.links.remove(l) for l in list(bs.inputs['Base Color'].links)];bs.inputs['Base Color'].default_value=(0,0,0,1);return m
def rua_img():
    p='/tmp/blen/tx/rua.png';o='/tmp/blen/q/d2-0.jpg'
    if os.path.exists(o) and not os.path.exists(p): Image.open(o).filter(ImageFilter.GaussianBlur(5)).save(p)
    return p if os.path.exists(p) else '/tmp/blen/tx/noite.png' if os.path.exists('/tmp/blen/tx/noite.png') else noite_img()
CEN=dict(a1='cantina',b1='esquadra',b2='esquadra',c1='cantina',c2='cantina',d1='arquivo',d2='beco',e1='carro',f1='casa',f2='gabinete',g1='cantina',g2='cantina',h1='esquadra',h2='esquadra',i1='esquadra',j1='beco',j2='cantina')
# ---------------------------------------------------------------- camara
def enq(alvo,dirv,alt,mm,f=2,lado=0,foco=None):  # enquadra: altura da imagem em metros
    d=alt/(2*math.tan(math.atan(36*9/16/2/mm)));dv=Vector(dirv).normalized();CAM.data.lens=mm;CAM.data.dof.aperture_fstop=f;p=Vector(alvo)+dv*d;r=Vector((-dv.y,dv.x,0))*lado*alt*16/9;return tuple(p),tuple(Vector(alvo)+r),tuple(foco or alvo)
def depth(nome):
    dg=bpy.context.evaluated_depsgraph_get();W,H=128,72;c=CAM.data;hw=18/c.lens;hh=hw*9/16;M=CAM.matrix_world;o=M.translation;R=M.to_3x3();a=np.zeros((H,W),'f4')
    for j in range(H):
        for i in range(W):
            d=(R@Vector(((2*(i+.5)/W-1)*hw,(1-2*(j+.5)/H)*hh,-1)));L0=d.length;ok,loc,*_=S.ray_cast(dg,o,d/L0,distance=60);a[j,i]=1/max(.2,((loc-o).length/L0) if ok else 60)
    a=(a-a.min())/max(1e-6,a.max()-a.min());im=Image.fromarray((a*255).astype('u1')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.3));im.save(OUTD+nome+'-z.png')
exec(open('/tmp/blen/planos.py').read())
