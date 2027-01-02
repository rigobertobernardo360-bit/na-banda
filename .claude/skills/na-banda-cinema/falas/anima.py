# um plano falado: fundo limpo + pessoas com a luz ja pintada na pele + movimento.  Usa-se com filme.py (cem) ou mil.py
import sys,os,json,math,time,numpy as np,bpy
sys.path.insert(0,'/tmp/lab');import boneco as BO
from mathutils import Vector,Matrix
FPS=24
RX=lambda a:np.array(Matrix.Rotation(a,3,'X'));RY=lambda a:np.array(Matrix.Rotation(a,3,'Y'));RZ=lambda a:np.array(Matrix.Rotation(a,3,'Z'))
EMO={'triste':dict(AK_03_BrowInnerUp=.75,AK_30_MouthFrownLeft=.4,AK_31_MouthFrownRight=.4,AK_19_EyeSquintLeft=.2,AK_20_EyeSquintRight=.2),
 'zanga':dict(AK_01_BrowDownLeft=.7,AK_02_BrowDownRight=.7,AK_50_NoseSneerLeft=.25,AK_51_NoseSneerRight=.25,AK_19_EyeSquintLeft=.25,AK_20_EyeSquintRight=.25),
 'medo':dict(AK_03_BrowInnerUp=.6,AK_04_BrowOuterUpLeft=.4,AK_05_BrowOuterUpRight=.4,AK_21_EyeWideLeft=.45,AK_22_EyeWideRight=.45),
 'riso':dict(AK_44_MouthSmileLeft=.55,AK_45_MouthSmileRight=.55,AK_07_CheekSquintLeft=.4,AK_08_CheekSquintRight=.4),
 'duvida':dict(AK_01_BrowDownLeft=.35,AK_05_BrowOuterUpRight=.5,AK_19_EyeSquintLeft=.25,AK_20_EyeSquintRight=.2),
 'vivo':dict(AK_03_BrowInnerUp=.3,AK_04_BrowOuterUpLeft=.35,AK_05_BrowOuterUpRight=.35,AK_21_EyeWideLeft=.25,AK_22_EyeWideRight=.25),
 'calmo':dict(AK_03_BrowInnerUp=.12)}
CLI={'vivo':('talk_excited_01','talk_excited_02'),'triste':('talk_sad_01',),'zanga':('talk_angry_01','talk_excited_01'),'medo':('talk_nervous_01',),'riso':('talk_relaxed_01',),'duvida':('talk_neutral_02',),'calmo':('talk_neutral_01','talk_relaxed_02')}
PAL=[('riso','smil laugh warm charm amus light humour tender kind playful motherly'),('zanga','angr cold hard bitter firm flat dry steel disbelief threat command furious contempt'),('medo','fear afraid whisper nerv terr urgent breathless dread caught stumbl panick chill'),('triste','sad sorrow asham tired grief trembl break quiet tear worn guilt heavy thin lonely choking sigh'),('duvida','suspic intrig careful curious test think puzzl probing wary')]
def emocao(d):
    if isinstance(d,dict): return d.get('em') or emocao(d.get('e'))
    d=(d or '').lower();r=[(d.index(w),e) for e,l in PAL for w in l.split() if w in d];return min(r)[1] if r else 'calmo'
def suavon(n,k):  # ruido lento e macio
    r=np.random.default_rng(k);p=np.arange(0,n+40,20);v=r.normal(0,1,len(p));return np.interp(np.arange(n),p,np.convolve(np.pad(v,1,'edge'),[.25,.5,.25],'valid'))
class Actor:
    def __init__(s,g,corpo,fala,emo,preso,sem,homem):
        s.g=g;s.b=BO.Boneco(corpo,g.q,g.uv,g.tq);s.fala=fala;s.emo=emo;s.preso=preso;s.sem=sem;b=s.b
        if getattr(g,'mesa',0): b.sem_pernas()
        L=CLI[emo] if fala else ('listen_neutral_01','listen_neutral_02');pre='m' if homem else 'f'
        nome=next((f'{pre}_gestic_{c}' for c in L if os.path.exists(f'{BO.AN}{pre}_gestic_{c}.max.fbx')),f'{pre}_gestic_talk_neutral_01')
        s.c=BO.clipe(nome,FPS);s.ci=[list(s.c['bn']).index(x) if x in s.c['bn'] else -1 for x in b.b['bn']];s.ini=int(np.random.default_rng(sem).integers(20,max(21,len(s.c['O'])-260)))
        s.nome=nome;s.corpo=corpo;s.homem=homem
        # pele mais fina: cada triangulo em quatro (regra de Loop)
        import scipy.sparse as sp
        T=b.b['tri'];n=len(b.B);E={};viz=[set() for _ in range(n)];cnt={}
        for t in T:
            for x,y in((0,1),(1,2),(2,0)):
                e=tuple(sorted((int(t[x]),int(t[y]))));cnt.setdefault(e,[]).append(int(t[3-x-y]))
                if e not in E: E[e]=n+len(E)
                viz[e[0]].add(e[1]);viz[e[1]].add(e[0])
        I=[];J=[];V=[];bord=[[] for _ in range(n)]
        for e,o in cnt.items():
            if len(o)!=2: bord[e[0]].append(e[1]);bord[e[1]].append(e[0])
        def p(i,j,v): I.append(i);J.append(j);V.append(v)
        for v in range(n):
            k=len(viz[v])
            if bord[v]:
                if len(bord[v])==2: p(v,v,.75);[p(v,x,.125) for x in bord[v]]
                else: p(v,v,1)
            elif k<3: p(v,v,1)
            else:
                be=3/16 if k==3 else 3/(8*k);p(v,v,1-k*be);[p(v,x,be) for x in viz[v]]
        for e,o in cnt.items():
            q=E[e]
            if len(o)==2: p(q,e[0],.375);p(q,e[1],.375);p(q,o[0],.125);p(q,o[1],.125)
            else: p(q,e[0],.5);p(q,e[1],.5)
        s.nv=n+len(E);s.Su=sp.csr_matrix((V,(I,J)),(s.nv,n));T2=[];U2=[]
        for t,u in zip(T,b.uv):
            a_,b_,c_=map(int,t);ab,bc,ca=E[tuple(sorted((a_,b_)))],E[tuple(sorted((b_,c_)))],E[tuple(sorted((c_,a_)))];ua,ub,uc=u;m,k,l=(ua+ub)/2,(ub+uc)/2,(uc+ua)/2
            T2+=[(a_,ab,ca),(ab,b_,bc),(ca,bc,c_),(ab,bc,ca)];U2+=[(ua,m,l),(m,ub,k),(l,k,uc),(m,k,l)]
        s.T2=np.array(T2,'u4');s.U2=np.array(U2,'f4');a1=np.r_[s.T2[:,0],s.T2[:,1],s.T2[:,2]];a2=np.r_[s.T2[:,1],s.T2[:,2],s.T2[:,0]];Ad=sp.csr_matrix((np.ones(len(a1)*2),(np.r_[a1,a2],np.r_[a2,a1])),(s.nv,s.nv));Ad.data[:]=1;s.Ad=Ad;s.gr=np.maximum(np.asarray(Ad.sum(1)).ravel(),1)
        me=bpy.data.meshes.new('at');v=s.Su@b.pose({},{});me.from_pydata(v.tolist(),[],s.T2.tolist());u=me.uv_layers.new(name='p');q=s.U2.copy();q[...,1]=1-q[...,1];u.data.foreach_set('uv',q.reshape(-1));me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(g.o.data.materials[0])
        im=next((x.image for x in g.o.data.materials[0].node_tree.nodes if x.type=='TEX_IMAGE' and x.image),None);s.tx=bpy.path.abspath(im.filepath)
        o=s.o=bpy.data.objects.new('actor',me);bpy.context.scene.collection.objects.link(o);bpy.data.objects.remove(g.o,do_unlink=True);g.o=o;g.L=[o]+[x for x in g.L[1:]]
    def liso(s,a,v):
        for _ in range(v): a=.4*a+.6*(s.Ad@a)/s.gr[:,None]
        return a
    def prep(s,N,bo,fps):  # escolhe o pedaco do gesto em que as maos mais se mexem e se levantam
        if not s.fala: return
        O=s.c['O'];bn=list(s.b.b['bn']);ps=[]
        def alt(f):
            R={k:O[f,s.ci[k]] for k,n in enumerate(bn) if s.ci[k]>=0 and any(x in n for x in('Clavicle','UpperArm','Forearm','Hand'))};M=s.b.ossos(R);return [M[bn.index(f'Bip01 {l} Hand')][:3,3] for l in 'LR']
        fs=list(range(0,len(O),6));H=np.array([alt(f) for f in fs]);al=H[:,:,2].max(1);mv=np.r_[0,np.linalg.norm(np.diff(H,axis=0),axis=2).sum(1)];n=max(1,N//6);best=max(range(0,max(1,len(fs)-n)),key=lambda i:np.clip(al[i:i+n]-al.min(),0,.45).mean()+2.2*mv[i:i+n].mean()+.02*((i*7+s.sem)%5));s.ini=fs[best]
    def assar(s,N): 
        co=s.Su@s.b.pose(s.rot(N//2,N,1) if 0 else {},{**s.caras(0,N,None),**({'AK_25_JawOpen':.5} if s.fala else {})});s.o.data.vertices.foreach_set('co',co.ravel());s.o.data.update()
    def grava(s,pr,N,bo,irr,esp):
        s.T2.tofile(pr+'t');s.U2.tofile(pr+'u');irr.astype('f4').tofile(pr+'i');esp.astype('f4').tofile(pr+'e');F=np.empty((N,s.nv,3),'f4');HM=np.empty((N,4,4),'f4');h=s.b.cab;i0=np.linalg.inv(s.b.M0[h])
        for i in range(N): F[i]=s.Su@s.b.pose(s.rot(i,N,1.),s.caras(i,N,bo));HM[i]=(s.b.M[h]@i0).T
        F.tofile(pr+'f');HM.tofile(pr+'h')
    def caras(s,i,N,bo):
        r={};e=min(1,i/8+.35)
        for k,v in EMO[s.emo].items(): r[k]=r.get(k,0)+v*e*(.8+.2*math.sin(i*.07+s.sem))
        if bo is not None and s.fala:
            j=i-int(bo['t0']*FPS)
            if 0<=j<len(bo['k']):
                for n,v in zip(bo['v'],bo['k'][j]): r[n]=v*1.0
                en=bo['e'][j];r['AK_25_JawOpen']=.16*en*max(0,1-3*bo['k'][j][1]);r['AK_03_BrowInnerUp']=r.get('AK_03_BrowInnerUp',0)+.18*max(0,en-.75)
                for k in('AK_44_MouthSmileLeft','AK_45_MouthSmileRight'): r[k]=r.get(k,0)*.6
        # pestanas
        rg=np.random.default_rng(s.sem+5);t=rg.integers(8,40)
        while t<N+10:
            d=i-t;z={-2:.3,-1:.8,0:1,1:.9,2:.5,3:.2}.get(int(d),0)
            if z: r['AK_09_EyeBlinkLeft']=r['AK_10_EyeBlinkRight']=z
            t+=rg.integers(45,110)
        a,c=suavon(N+1,s.sem+9)[i]*.10,suavon(N+1,s.sem+11)[i]*.06
        for k,v in(('AK_15_EyeLookOutLeft',a),('AK_14_EyeLookInRight',a),('AK_13_EyeLookInLeft',-a),('AK_16_EyeLookOutRight',-a),('AK_17_EyeLookUpLeft',c),('AK_18_EyeLookUpRight',c),('AK_11_EyeLookDownLeft',-c),('AK_12_EyeLookDownRight',-c)):
            if v>0:r[k]=v
        dn=set(s.b.b['dn']);return {k:v for k,v in r.items() if k in dn}
    def rot(s,i,N,forca):
        b=s.b;bn=list(b.b['bn']);O=s.c['O'];f=(s.ini+i)%len(O);f0=s.ini;R={};gi=min(1,(i+6)/18);gi=gi*gi*(3-2*gi)
        for k,n in enumerate(bn):
            c=s.ci[k]
            if c<0 or 'Thigh' in n or 'Calf' in n or 'Foot' in n or 'Toe' in n or 'Pelvis' in n: continue
            A=O[f,c];n=n.replace('Bip01 ','')
            if n in('Spine','Spine1','Spine2','Neck','Head'):
                am={'Head':.8,'Neck':.7}.get(n,.55)*(1 if s.fala else .6);M0=np.mean(O[f0:f0+N+1,c],0);U,_,V=np.linalg.svd(M0);M0=U@V;D=M0.T@A;R[k]=b.l0[k]@BO.slerp(np.eye(3),D,am)
            elif any(x in n for x in('Clavicle','UpperArm','Forearm','Hand','Finger')):
                if s.preso or not s.fala:
                    M0=O[f0,c];R[k]=b.l0[k]@BO.slerp(np.eye(3),M0.T@A,.12)
                else: R[k]=BO.slerp(b.l0[k],A,forca*gi)
        return R
