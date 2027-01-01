# um plano = pessoas do jogo + cenario + camara de cinema + luz de cinema
TUDO={};GEO={}
def carrega(no):
    if no not in TUDO: TUDO[no]={t['i']:t for t in json.load(open(N+no+'.json'))};GEO[no]=json.load(open(N+'geo-'+no+'.json'))
    return TUDO[no]
def casa_m(t):  # a quem pertence cada corpo
    R={}
    for m in t['M']:
        b=min(((math.hypot(t['V'][k]['x']-m['x'],t['V'][k]['z']-m['z']),k) for k in t['A'] if k in t['V']),default=(99,0))
        if b[0]<22 and b[1] not in R: R[b[1]]=m
    return R
EMP={('a1',2,'a'):8,('a1',7,'a'):4}
def pessoa(no,i,k):
    T9=carrega(no);t=T9[i];R=casa_m(t);v=t['V'][k]
    if k in R and (no,i,k) not in EMP: return Gente(k,R[k],GEO[no],v['a'])
    L9=[j for j in T9 if k in casa_m(T9[j])]
    if not L9: return None
    j=EMP.get((no,i,k)) or min(L9,key=lambda j:(math.hypot(T9[j]['V'][k]['x']-v['x'],T9[j]['V'][k]['z']-v['z'])>15,abs(j-i)));m=dict(casa_m(T9[j])[k]);w=T9[j]['V'][k];p=np.frombuffer(base64.b64decode(m['p']),'f4').reshape(-1,3).copy();d=v['a']-w['a'];c,s=math.cos(d),math.sin(d);x=p[:,0]-w['x'];z=p[:,2]-w['z'];p[:,0]=v['x']+x*c-z*s;p[:,2]=v['z']+x*s+z*c;m['p']=base64.b64encode(p.astype('f4').tobytes()).decode();return Gente(k,m,GEO[no],v['a'])
def mao(g):
    q=g.q;u=(q-np.array(g.h))@np.array(g.f);ok=(q[:,2]>.55)&(q[:,2]<1.55);z=q[ok][np.argsort(-u[ok])[:50]];return Vector([float(v) for v in z.mean(0)])
def retrato(saida):  # Kalunga: a capa enviada pelo dono
    im=Image.open('/tmp/blen/poster.png').convert('RGB');return im
def sujeito(t):
    c=t['cam'];return c[1] if len(c)>1 and c[0] in('perto','cara','baixo','segue','coisa','dois','costas','janela') else None
def faz(no,i):
    T9=carrega(no);t=T9[i];n=t['cam'][0];A=t['A'];nome=f'{no}-{i}';C=CEN[no];P={};antes=set(D.objects);su=sujeito(t);e=t.get('w')
    if (no,i) in(('j2',1),('j2',3)): return
    def res(alvo,us): # guarda onde esta quem interessa, para os telemoveis ao alto
        q=CAM.matrix_world.inverted()@Vector(us);hw=18/CAM.data.lens;u=.5+q.x/-q.z/hw/2;json.dump({'u':round(float(u),3)},open(OUTD+nome+'.json','w'))
    def pess(L9):
        for k in L9:
            if k in A and k not in P:
                g=pessoa(no,i,k)
                if g: P[k]=g
    def luzes(h,dv,k=1,frio='#86b0ff',quente='#ffcb98',lado=1):
        if C=='beco': luz('AREA',Vector(h)+dv*1.6+Vector((0,0,.5)),h,26*k,'#fff0dc',1.4);return
        r=Vector((-dv.y,dv.x,0))*lado;luz('AREA',Vector(h)+dv*.95+r*1.05+Vector((0,0,.5)),h,40*k,quente,.55);luz('AREA',Vector(h)-dv*1.05-r*.75+Vector((0,0,.6)),h,46*k,frio,.45);luz('AREA',Vector(h)+dv*1.3-r*1.2+Vector((0,0,-.1)),h,7*k,frio,1.1)
    cam(50,2);c=[float(v) for v in t['c']];cp=Vector(V3(*c[:3]));cl=Vector(V3(*c[3:6]));hz=(cp-cl);hz.z=0;hz.normalize()
    (no=='e1' and i in(0,4,5)) or pess(A);foco=None;us=None
    for k,g in P.items():
        if C in('cantina','casa') and A[k].get('sent') and A[k]['f']!='levanta': b=Vector((float(np.median(g.q[:,0])),float(np.median(g.q[:,1])),0));cadeira(g.h.x-g.f.x*.04,g.h.y-g.f.y*.04,mat('#4a2c18',r=.45,sujo=.7),g.f)
    ob=t['E'].get('ob') or {};ONDE=None
    for o,k in ob.items():
        if k in P and not(no=='g1' and o=='caixa') and (no,i)!=('g2',2) and A[k]['f'] not in('cabeca','chora','telefone','ri','bracos','mao'):
            m=mao(P[k]);g=P[k];rz=math.atan2(g.f.y,g.f.x)-math.pi/2;ONDE=m+g.f*.03
            if o=='nota' and n=='coisa': dq=(g.f*.75-g.l*.55+Vector((0,0,.62))).normalized().to_track_quat('Z','Y').to_matrix();w=plano_img('/tmp/blen/tx/verso.png' if no=='j1' and i==3 else NOTA,ONDE+Vector((0,0,.05))+g.f*.02,.21,.099,(0,0,0),r=.9,bump=.2,ond=.004);w.rotation_euler=(dq@Matrix.Rotation(-.14,3,'Z')@Matrix.Rotation(-.18,3,'X')).to_euler()
            elif o=='nota': plano_img(NOTA,ONDE+Vector((0,0,.03)),.2,.094,(1.0,0,rz),bump=.3,ond=.006)
            elif o=='papel': plano_img('/tmp/blen/q0.png',ONDE+Vector((0,0,.05)),.21,.297,(.75,0,rz+math.pi),ond=.01)
            elif o=='mapa': plano_img(mapa_img(),ONDE+Vector((0,0,.06)),.46,.314,(.95,0,rz+math.pi),ond=.014)
    if C=='cantina': relogio(t['E'].get('hora') or '7:10',-3.85,9.08,2.2)
    K=(no,i)
    def clk(d,mm,x=.5): return ((-3.85+x,9.05-d,2.02),(-3.85+.1*x,9.05,2.2),(-3.85,9.05,2.2)),mm
    if K in(('a1',1),('a1',10),('g1',0),('g1',4),('g1',10)):
        q={('a1',1):(2.5,48,1.1),('a1',10):(1.55,55,.45),('g1',0):(1.9,50,-.7),('g1',4):(1.35,55,-.3),('g1',10):(.95,55,.2)}[K];(a,b,foco),mm=clk(*q);CAM.data.lens=mm;CAM.data.dof.aperture_fstop=2.2;luz('AREA',(-3.0,8.3,2.9),(-3.85,9,2.2),22,'#ffcb90',.3);luz('AREA',(-4.8,8.2,1.6),(-3.85,9,2.2),9,'#86b0ff',.4);us=foco
    elif K in(('a1',5),('g2',2)):
        o=plano_img(NOTA,(1.05,6.52,1.047),.2,.094,(0,0,-.1),r=.9,bump=.3,ond=.006);cx(1.3,6.78,1.03,.34,.24,.05,mat('#1a1d20',r=.4),.01) if 0 else None
        if K[0]=='g2': P['z'].fora();P['z']=Gente('z',casa_m(carrega('g2')[2])['z'],GEO['g2'],t['V']['z']['a'])
        a,b,foco=(1.3,6.02,1.34),(1.03,6.56,1.05),(1.05,6.5,1.05);CAM.data.lens=56;CAM.data.dof.aperture_fstop=4;luz('AREA',(.55,6.55,1.6),foco,17,'#ffdcb0',.3);luz('AREA',(1.9,6.9,1.5),foco,7,'#86b0ff',.25);us=foco
    elif K==('g1',5):
        la=mat('#a8231c',r=.25,m=.5,coat=.6);dr=mat('#d9b25a',r=.25,m=.9);x,y=.95,6.55;q=torno([(0,.0),(.13,.0),(.135,.01),(.135,.13),(.13,.135),(.128,.02),(0,.015)],la);q.location=(x,y,1.03);q=torno([(.136,.03),(.138,.035),(.138,.05),(.136,.055)],dr);q.location=(x,y,1.03);q=torno([(0,.03),(.14,.03),(.142,0),(.138,0),(.136,.022),(0,.022)],la);q.location=(x+.3,y-.02,1.03);random.seed(2)
        for j in range(11): plano_img(f'/tmp/blen/q{j%4}.png',(x+random.uniform(-.02,.02),y-.06+j*.013,1.165+random.uniform(-.012,.02)),.13,.2,(1.25+random.uniform(-.1,.1),random.uniform(-.12,.12),random.uniform(-.12,.12)),ond=.008)
        plano_img('/tmp/blen/q1.png',(x-.28,y-.05,1.037),.17,.24,(0,0,.3),ond=.006);plano_img('/tmp/blen/q2.png',(x-.1,y-.2,1.039),.17,.24,(0,0,-.25),ond=.006);a,b,foco=(.35,5.75,1.5),(x-.02,y+.02,1.12),(x,y-.05,1.15);CAM.data.lens=45;CAM.data.dof.aperture_fstop=3;luz('AREA',(.2,6.8,1.9),foco,20,'#ffc88c',.3);luz('AREA',(1.8,6.9,1.7),foco,12,'#86b0ff',.3);us=foco
    elif K==('d1',3): a,b,foco=(-.1,1.55,1.3),(-.6,2.4,.82),(-.5,2.3,.8);CAM.data.lens=45;CAM.data.dof.aperture_fstop=2.8;us=foco;[g.fora() for g in P.values()]
    elif K in(('e1',4),('e1',5)):
        cx(0,0,-.05,4,4,.05,mat('#2a1a12',r=.4,coat=.3),0);plano_img(mapa_img(),(0,0,.006),1.2,.82,(0,0,.06),ond=.008);q=K[1]==5;foco=(.21,0.02,0) if not q else (.1,-.33,0);a,b=((-.1,-.95,.95),(.05,-.0,0)) if not q else ((.12,-.72,.3),(.06,-.32,0));CAM.data.lens=45;CAM.data.dof.aperture_fstop=5 if not q else 4;luz('AREA',(-.8,.7,.8),(0,0,0),26,'#ffd2a0',.4);luz('AREA',(.9,.5,.9),(.1,0,0),10,'#86b0ff',.5);us=foco
    elif K==('e1',0): carro(1.2,1.2,-math.pi/2-.25,'#07080a');a,b,foco=(-1.4,-4.6,.6),(.9,1.6,1.05),(1,0,.9);CAM.data.lens=35;CAM.data.dof.aperture_fstop=2.8;us=(1,0,1)
    elif K==('f1',7): a,b,foco=(-2.2,5.0,1.25),(-3.95,8.7,1.15),(-4,8.7,1.1);CAM.data.lens=35;luz('AREA',(-2.4,7.2,2.6),(-4,8.7,1.1),60,'#ffbf80',.4);luz('AREA',(-5.4,7.0,2.2),(-4,8.7,1),22,'#5f8fe6',.6);us=foco
    elif K==('f2',0): g=P['v'];a,b,foco=(.75,3.6,1.45),(-.1,8,1.5),tuple(g.h);CAM.data.lens=40;luz('AREA',(-1.5,8.6,2.3),g.h,190,'#7fa8ff',.6);luz('AREA',(1.2,6.0,1.9),g.h,7,'#ffc890',.4);us=foco
    elif K==('h2',7):
        plano_img('/tmp/blen/q0.png',(.1,5.72,.79),.21,.297,(0,0,.12),ond=.004);q=mat('#3a2012',r=.25,coat=1);cil(.16,5.66,.795,.024,.03,mat('#8c1d18',r=.4));cil(.16,5.66,.825,.014,.06,q,.011);bola(.16,5.66,.9,.02,q);a,b,foco=(-.38,5.12,1.22),(.13,5.7,.83),(.13,5.66,.82);CAM.data.lens=50;CAM.data.dof.aperture_fstop=3.5;luz('AREA',(-.6,6.0,1.5),foco,16,'#ffdcae',.3);luz('AREA',(.9,5.9,1.4),foco,8,'#9fc0ff',.3);us=foco
    elif K==('j2',0): g=P['k9'];a,b,foco=(-2.7,5.0,1.5),(-5.1,7.9,1.05),tuple(g.h);CAM.data.lens=36;luzes(g.h,Vector((.6,-.8,0)),.7);us=foco
    elif K==('j2',2): plano_img(mapa_img(),(-5.0,7.5,.765),.62,.42,(0,0,-.2),ond=.006);a,b,foco=(-4.35,6.85,1.32),(-4.98,7.42,.77),(-4.9,7.36,.78);CAM.data.lens=45;CAM.data.dof.aperture_fstop=3.5;luz('AREA',(-5.5,7.9,1.6),foco,8,'#ffc88c',.3);luz('AREA',(-4.1,7.9,1.5),foco,8,'#86b0ff',.3);us=foco
    elif n=='janela':
        for k in('v','z'):
            if k not in P: P[k]=pessoa('e1',7,k)
        g=P[su];dx=-1 if g.h.x>0 else 1;a=(g.h.x+dx*.62,1.18,g.h.z+.02);b=(g.h.x-dx*.03,g.h.y,g.h.z-.06);foco=tuple(g.h);CAM.data.lens=42;CAM.data.dof.aperture_fstop=2;luz('AREA',(g.h.x-dx*.55,.75,g.h.z+.25),g.h,11,'#ffe2c0',.35);luz('AREA',(g.h.x+dx*.6,.5,g.h.z+.3),g.h,3,'#a9c4ff',.4);us=foco
    elif n in('perto','cara') and su in P:
        g=P[su];q=math.radians({'perto':27,'cara':17}[n]);dv=(g.f*math.cos(q)-g.l*math.sin(q)).normalized();al=.66 if n=='perto' else .42;mm=52 if n=='perto' else 68;h=g.h;ol=A[su].get('ol');ld=.10 if g.f.cross(dv).z>0 else -.10
        if n=='perto' and (e==su or not e) and A[su]['f'] in('le','entrega','aponta','carimba','bracos'): al=.86
        a,b,foco=enq(h+Vector((0,0,-.17*al/.66)),dv+Vector((0,0,.03)),al,mm,1.9 if n=='perto' else 1.7,ld*.9,h+g.f*.07);luzes(h,dv,(.9 if n=='perto' else .8)*(1.9 if C=='arquivo' else 1),lado=1);us=tuple(h)
    elif n=='coisa' and su in P:
        g=P[su];m=ONDE or mao(g);dv=(g.f*.75-g.l*.55+Vector((0,0,.62))).normalized();a,b,foco=enq(m+Vector((0,0,.05)),dv,.3 if ob.get('nota')==su else .42,50,4,0,m+Vector((0,0,.05)));luzes(m,Vector((dv.x,dv.y,0)).normalized(),.75);us=tuple(m)
    elif n=='dois' and su in P and t['cam'][2] in P and (P[su].h-P[t['cam'][2]].h).length>3.3:
        sp=P.get(e) or P[su];ot=P[t['cam'][2]] if sp is P[su] else P[su];d=sp.h-ot.h;d.z=0;d.normalize();r=Vector((d.y,-d.x,0));a=ot.h-d*.75+r*.42+Vector((0,0,.02));b=sp.h+Vector((0,0,-.2))-r*.35;CAM.data.lens=max(50,min(100,20.25/1.25*(sp.h-a).length));CAM.data.dof.aperture_fstop=3;foco=tuple(sp.h);luzes(sp.h,-d,1.1);us=foco;su=e if e in P else su
    elif n=='dois' and su in P and t['cam'][2] in P:
        g,h=P[su],P[t['cam'][2]];m=(g.h+h.h)/2;ds=(g.h-h.h);ds.z=0;w=ds.length+1.0;al=max(1.0,w*9/16);ba=min(g.h.z,h.h.z);m.z=ba-.16+(g.h.z+h.h.z-2*ba)*.4;nv=Vector((-ds.y,ds.x,0)).normalized();nv=nv if nv.dot(hz)>0 else -nv;dv=(nv*.86+hz*(.35 if C!='beco' else .9)).normalized();sp=P.get(e) or g;a,b,foco=enq(m,dv+Vector((0,0,.05)),al,42,2.4,0,sp.h);luzes(sp.h,dv,1.1);ot=h if sp is g else g;luz('AREA',ot.h-dv*1.0+Vector((0,0,.6)),ot.h,34,'#86b0ff',.4) if C!='beco' else 0;us=tuple(sp.h)
    elif n=='costas' and su in P and t['cam'][2] in P:
        g,h=P[su],P[t['cam'][2]];d=h.h-g.h;d.z=0;d.normalize();r=Vector((d.y,-d.x,0));a=g.h-d*.62+r*.34+Vector((0,0,.03));b=h.h+Vector((0,0,-.18))-r*.12;CAM.data.lens=max(44,min(90,20.25/1.45*(h.h-a).length));CAM.data.dof.aperture_fstop=2;foco=tuple(h.h);luzes(h.h,-d,1.1);us=foco
    elif n=='baixo' and su in P: g=P[su];a,b,foco=enq(Vector((g.h.x,g.h.y,1.02)),(g.f*.9-g.l*.35).normalized(),1.75,26,2.4);a=(a[0],a[1],.42);foco=tuple(g.h);luzes(g.h,g.f,1.3);us=foco
    elif n=='segue' and su in P:
        g=P[su]
        if K==('a1',2): a,b,foco=(g.h.x+.55,g.h.y-2.1,1.5),(g.h.x+.15,g.h.y+3,1.35),tuple(g.h);CAM.data.lens=35;luz('AREA',g.h+Vector((-.9,1.2,.8)),g.h,45,'#ffcb98',.4);luz('AREA',g.h+Vector((1.1,-.4,.8)),g.h,20,'#86b0ff',.5)
        else: a,b,foco=enq(Vector((g.h.x,g.h.y,1.12)),(g.f*.8-g.l*.5).normalized(),1.35,38,2.2,0,g.h);luzes(g.h,(g.f*.8-g.l*.5).normalized(),1.2)
        us=tuple(g.h)
    else: # geral
        z=P.get(e) or next(iter(P.values()),None);a=(cp.x,cp.y+.2,1.72);FR=[g.h for g in P.values() if g.h.y>a[1]+2] or [Vector((cl.x,cl.y,1.5))];al=sum(FR,Vector())/len(FR);b=(al.x*.7+cl.x*.3,al.y,1.15);CAM.data.lens=40 if C in('esquadra','cantina') else 32;CAM.data.dof.aperture_fstop=3.2;foco=tuple(z.h) if z else b
        if C!='beco': [luz('AREA',g.h+Vector((.4,.9,.9)),g.h,34,'#ffd6a8',.5) for g in P.values()]
        if C=='arquivo': a=(1.1,-.6,1.55);b=(-.7,3.6,1.35);CAM.data.lens=35
        if K==('d2',5): carro(-6.5,1.0,-.55,'#07080a');a=(2.9,8.6,1.55);b=(-3.2,3,.95);foco=(-5,2,1);CAM.data.lens=34
        us=foco
    olha(a,b,foco,0,0,0);bpy.context.view_layer.update();fz=(Vector(foco)-Vector(a)).length
    d0=(Vector(b)-Vector(a)).normalized()
    if C not in('carro','gabinete'):
        for k,g in list(P.items()):
            if k==su or (n in('dois','costas') and k==t['cam'][2]) : continue
            try: w=g.h-Vector(a)
            except ReferenceError: continue
            pr_=w.dot(d0);lat=(w-d0*pr_).length
            if (pr_<fz-.3 and pr_>-.6 and lat<pr_*18/CAM.data.lens+.42 and n not in('geral',)) or w.length<.75: g.fora()
    res(b,us);S.render.resolution_y=720;S.render.filepath=OUTD+nome+'.jpg';t0=time.time();bpy.ops.render.render(write_still=True);t1=time.time();depth(nome);print('Q',nome,round(t1-t0,1),round(time.time()-t1,1),flush=True)
    for o in set(D.objects)-antes: D.objects.remove(o,do_unlink=True)
    bpy.ops.outliner.orphans_purge(do_recursive=True)
if __name__=='__main__':
    L9=[q for q in sys.argv[1].split(',')];L9=[q for q in L9 if os.environ.get('REF') or not os.path.exists(OUTD+q+'-z.png')];g={}
    for q in L9:
        no,i=q.split('-');c=CEN[no];c='beco' if q=='e1-0' else 'mapa' if q in('e1-4','e1-5') else c;c+='T' if no=='j1' else '';g.setdefault(c,[]).append((no,int(i)))
    for c,l in g.items():
        limpa()
        if c=='becoT': s_beco(tarde=1)
        elif c=='mapa': fundo('#101820',.1)
        else: globals()['s_'+c]()
        for no,i in l:
            CEN['e1']='beco' if c=='beco' and no=='e1' else 'carro'
            try: faz(no,i)
            except Exception:
                import traceback;print('ERRO',no,i);traceback.print_exc();sys.stdout.flush()
