# Poe as pessoas dos filmes a falar: mesma cara e mesma pose da imagem, com boca, olhos, sobrancelhas e gestos.
import bpy,os,json,base64,math,numpy as np
from mathutils import Matrix
RB='/tmp/lab/rb/';AN='/tmp/lab/an/';CA='/tmp/lab/ca/';os.makedirs(CA,exist_ok=True)
LAY={'A':((0,0,.6,1),(.6,0,.4,2/3),(.6,2/3,.2,1/3)),'B':((0,0,.5,2/3),(.5,0,.5,2/3),(0,2/3,.25,1/3)),'C':((4/7,0,3/7,.75),(0,0,4/7,1),(4/7,.75,1/7,.25))}
QUEM={'bento':('Business_Male_05','A'),'m2':('Female_Party_02','A'),'f-h3':('Business_Male_05','A'),'h1':('Male_Adult_04','A'),'h2':('Male_Adult_18','A'),'k1':('Male_Child_02','A'),'m1':('Business_Female_01','A'),'m3':('Female_Adult_11','A'),'m4':('Female_Adult_03','A'),'obr':('Construction_Male_03','A'),'pol':('Police_Male_01','A'),'q2':('Medical_Male_01','B'),'qb':('Male_Adult_05','B'),
 'h6':('Male_Adult_08','C'),'f-h6':('Male_Adult_08','C'),'lemba':('Male_Adult_08','C'),'h7':('Male_Adult_12','C'),'h8':('Male_Adult_12','C'),'kal':('Male_Adult_12','C'),'m6':('Female_Adult_11','C'),'o-preto':('Female_Adult_11','C'),'o-verm':('Female_Adult_11','C')}
CORPO={'h6':'Male_Adult_16','h7':'Male_Adult_16','h8':'Male_Adult_16','f-h6':'Business_Male_05','lemba':'Business_Male_05','kal':'Business_Male_05'}
def _imp(f):
    antes=set(bpy.data.objects);acts=set(bpy.data.actions);sc=bpy.context.scene;bpy.ops.import_scene.fbx(filepath=f,use_anim=True)
    return [o for o in bpy.data.objects if o not in antes],[a for a in bpy.data.actions if a not in acts]
def _lixo(L,A):
    for o in L: bpy.data.objects.remove(o,do_unlink=True)
    for a in A: bpy.data.actions.remove(a)
def base(av):  # a personagem original, guardada em numeros
    p=CA+av+'.npz'
    if not os.path.exists(p):
        L,A=_imp(RB+av+'_facial.fbx');o=next(o for o in L if o.type=='MESH');ar=next(o for o in L if o.type=='ARMATURE');me=o.data;n=len(me.vertices);me.calc_loop_triangles()
        g=np.array(o.matrix_world);f=lambda a:(np.c_[a,np.ones(len(a))]@g.T)[:,:3]
        v=np.empty(n*3);K=me.shape_keys.key_blocks;K['Basis'].data.foreach_get('co',v);v=v.reshape(-1,3);bn=[b.name for b in ar.data.bones];ix={b:i for i,b in enumerate(bn)}
        W=np.zeros((n,len(bn)));gn={q.index:ix.get(q.name) for q in o.vertex_groups}
        for x in me.vertices:
            for q in x.groups:
                if gn[q.group] is not None: W[x.index,gn[q.group]]=q.weight
        W/=np.maximum(W.sum(1,keepdims=True),1e-9);R=np.stack([np.array(ar.matrix_world@b.matrix_local) for b in ar.data.bones]);R[:,:3,:3]/=np.linalg.norm(R[:,:3,:3],axis=1,keepdims=True)
        D={}
        for k in K:
            if k.name.startswith(('AA_VI','AK_')): d=np.empty(n*3);k.data.foreach_get('co',d);D[k.name]=((d.reshape(-1,3)-v)@g[:3,:3].T).astype('f4')
        T=me.loop_triangles;tri=np.array([t.vertices for t in T]);tl=np.array([t.loops for t in T]);tm=np.array([t.material_index for t in T]);uv=np.empty(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',uv)
        mn=[m.name.split('.')[0].split('_')[-1] for m in me.materials];tipo=np.array([{'body':0,'head':1}.get(x,2) for x in mn])
        np.savez(p,v=f(v),W=W,R=R,pai=np.array([ix[b.parent.name] if b.parent else -1 for b in ar.data.bones]),bn=np.array(bn),tri=tri,uv=uv.reshape(-1,2)[tl],tm=tipo[tm],dn=np.array(list(D)),d=np.stack(list(D.values())));_lixo(L,A)
    return dict(np.load(p))
def clipe(nome,fps=24):  # movimento: rotacao local de cada osso em cada instante
    p=CA+nome+f'-{fps}.npz'
    if not os.path.exists(p):
        sc=bpy.context.scene;f0=sc.frame_current;L,A=_imp(AN+nome+'.max.fbx');ar=max((o for o in L if o.type=='ARMATURE'),key=lambda o:len(o.data.bones));a,b=ar.animation_data.action.frame_range;N=int((b-a)/30*fps);ps=ar.pose.bones;bn=[q.name for q in ps];O=np.empty((N,len(bn),3,3))
        for i in range(N):
            f=a+i*30/fps;sc.frame_set(int(f),subframe=f%1);G=[np.array((ar.matrix_world@q.matrix).to_3x3().normalized()) for q in ps];I={b:k for k,b in enumerate(bn)}
            for k,q in enumerate(ps): O[i,k]=(G[I[q.parent.name]].T@G[k]) if q.parent else G[k]
        _lixo(L,A);sc.frame_set(f0);np.savez(p,bn=np.array(bn),O=O)
    return dict(np.load(p))
def kabsch(a,b,w):
    w=w/w.sum();ca,cb=w@a,w@b;U,_,Vt=np.linalg.svd((a-ca).T@((b-cb)*w[:,None]));d=np.sign(np.linalg.det(Vt.T@U.T));R=Vt.T@np.diag([1,1,d])@U.T;return R,cb-R@ca
def slerp(A,B,t):  # entre duas rotacoes 3x3
    from mathutils import Matrix as M
    return np.array(M(A.tolist()).to_quaternion().slerp(M(B.tolist()).to_quaternion(),t).to_matrix())
def _esc(b,uv,q,uvq,m):  # tamanho de uma parte, pelos pares unicos
    from mathutils.kdtree import KDTree
    kd=KDTree(len(uvq));[kd.insert((x,y,0),i) for i,(x,y) in enumerate(uvq)];kd.balance();A=[];B=[]
    for t,uu in zip(b['tri'][m][::3],uv[m][::3]):
        h=kd.find_range((uu[0][0],uu[0][1],0),.0016)
        if len(h)==1 or h and max(np.linalg.norm(q[x[1]]-q[h[0][1]]) for x in h)<.002: A.append(b['v'][t[0]]);B.append(q[h[0][1]])
    return np.array(A),np.array(B)
def cruza(c,h,lay,q,uvq):  # corpo de uma personagem com cabeca de outra
    def uvl(b):
        r=np.array(LAY[lay])[b['tm']];u=b['uv']%1.0000001;u=u.copy();u[...,1]=1-u[...,1];return u*r[:,None,2:]+r[:,None,:2]
    tam=lambda A:np.median(np.linalg.norm(A-np.median(A,0),axis=1))
    bn=list(c['bn']);kb=bn.index('Bip01 Head');hb=list(h['bn']);kh=hb.index('Bip01 Head')
    A,B=_esc(h,uvl(h),q,uvq,h['tm']==1);hi=A[:,2]>h['R'][kh][2,3]+.03;eh=tam(B[hi])/tam(A[hi])
    # corpo: compara o tronco, ponto a ponto
    A,B=_esc(c,uvl(c),q,uvq,c['tm']==0);zc=A[:,2];tr=(np.abs(A[:,0])<.16)&(zc>.95)&(zc<1.4);tr=tr if tr.sum()>30 else np.ones(len(A),bool);ec=tam(B[tr])/tam(A[tr]);f=eh/ec
    mc=c['tm']==0;mh=h['tm']>0;X=c['R'][kb]@np.diag([f,f,f,1.])@np.linalg.inv(h['R'][kh]);vh=np.c_[h['v'],np.ones(len(h['v']))]@X.T
    n=len(c['v']);mp=[hb.index(x) if x in hb else -1 for x in bn];W=np.stack([h['W'][:,j] if j>=0 else np.zeros(len(h['v'])) for j in mp],1);W/=np.maximum(W.sum(1,keepdims=True),1e-9)
    R=c['R'].copy();cab=[i for i,x in enumerate(bn) if i!=kb and _filho(c['pai'],i,kb)]
    for i in cab:
        if mp[i]>=0: R[i]=X@h['R'][mp[i]];R[i][:3,:3]/=np.linalg.norm(R[i][:3,:3],axis=0,keepdims=True)
    d=h['d']@X[:3,:3].T;return dict(v=np.r_[c['v'],vh[:,:3]],W=np.r_[c['W'],W],R=R,pai=c['pai'],bn=c['bn'],tri=np.r_[c['tri'][mc],h['tri'][mh]+n],uv=np.r_[c['uv'][mc],h['uv'][mh]],tm=np.r_[c['tm'][mc],h['tm'][mh]],dn=h['dn'],d=np.concatenate([np.zeros((len(d),n,3),d.dtype),d],1)),float(ec)
def _filho(pai,k,a):
    while k>=0:
        if k==a: return True
        k=pai[k]
    return False
class Boneco:
    def __init__(s,corpo,q,uvq,tq=None):  # q: pontos da pessoa na imagem (ja no lugar), uvq: uv de cada ponto
        av,lay=QUEM[corpo];ec=0
        if corpo in CORPO: b,ec=cruza(base(CORPO[corpo]),base(av),lay,q,uvq);s.b=b
        else: b=s.b=base(av)
        s.lay=lay;r=np.array(LAY[lay])[b['tm']];u=b['uv'].copy();u=u%1.0000001;u[...,1]=1-u[...,1]
        s.uv=u*r[:,None,2:]+r[:,None,:2]
        # cada ponto original procura o seu par na imagem pelo desenho da pele
        from mathutils.kdtree import KDTree
        kd=KDTree(len(uvq));[kd.insert((x,y,0),i) for i,(x,y) in enumerate(uvq)];kd.balance();n=len(b['v']);T=np.zeros((n,3));c=np.zeros(n);H=[[] for _ in range(n)]
        for t,uu in zip(b['tri'],s.uv):
            for v,w in zip(t,uu):
                if len(H[v])<60: H[v]+=[(d,i) for co,i,d in kd.find_range((w[0],w[1],0),.0016)[:30]]
        ok=np.zeros(n,bool)
        # escala: mesma altura de cabeca a maos; estima-se pelos pares unicos
        for v,h in enumerate(H):
            if h: T[v]=q[min(h)[1]];ok[v]=1
        s.H=H;s.q=q;B=b['v'];W=b['W'];W2=W@np.eye(W.shape[1]);R=b['R'];pai=b['pai'];nb=len(pai);cab=s.i('Bip01 Head')
        hd=ok&(W2[:,[i for i in range(nb) if s.desc(i,cab)]].sum(1)>.95);a,t=B[hd],T[hd];e=np.median(np.linalg.norm(t-np.median(t,0),axis=1))/np.median(np.linalg.norm(a-np.median(a,0),axis=1));s.e=e=float(ec or e);s.B=B*e;s.R=R.copy();s.R[:,:3,3]*=e;s.D=b['d']*e
        s.cab=cab;rosto=[i for i in range(nb) if i!=cab and s.desc(i,cab)]
        corp=np.zeros(n,bool);corp[np.unique(b['tri'][b['tm']!=2])]=1
        for volta in range(5):
            M=np.tile(np.eye(4),(nb,1,1))
            for k in range(nb):
                p=pai[k]
                if k in rosto: M[k]=M[cab];continue
                w=np.where(ok,W[:,k],0) if k!=cab else np.where(hd,1.,0)
                w=np.where(w>.5,w**2,0);j=w>0
                if (j&corp).sum()>=6: w=np.where(corp,w,0);j=w>0  # cintos e cabelo nao mandam no encaixe
                if j.sum()>=6:
                    ro,tr=kabsch(s.B[j],T[j],w[j])
                    for _ in range(3):
                        er=np.linalg.norm(s.B[j]@ro.T+tr-T[j],axis=1);bom=er<=max(.004,np.median(er)*1.8)
                        if bom.sum()<5: break
                        ro,tr=kabsch(s.B[j],T[j],w[j]*bom)
                    M[k,:3,:3]=ro;M[k,:3,3]=tr
                elif p>=0: M[k]=M[p]
            L=s.pele(M);mud=0
            for v,h in enumerate(H):  # pele espelhada: escolhe o lado certo
                if len(h)>1:
                    i=min(h,key=lambda x:np.linalg.norm(q[x[1]]-L[v])+x[0]*5)[1]
                    if (T[v]!=q[i]).any(): T[v]=q[i];mud+=1
            if not mud: break
        s.M0=M;s.ok=ok;L=s.pele(M);s.res=np.where(ok[:,None],T-L,0);s.erro=np.linalg.norm(s.res[ok],axis=1)
        s.res[np.linalg.norm(s.res,axis=1)>.03]=0
        G=np.einsum('bij,bjk->bik',M,s.R);s.G0=G;s.l0=np.stack([G[k,:3,:3] if pai[k]<0 else G[pai[k],:3,:3].T@G[k,:3,:3] for k in range(nb)])
        s.t0=np.stack([G[k,:3,3] if pai[k]<0 else G[pai[k],:3,:3].T@(G[k,:3,3]-G[pai[k],:3,3]) for k in range(nb)]);s.iR=np.linalg.inv(s.R)
        if tq is not None: s.acerta(corpo,q,uvq,tq)
    def sem_pernas(s):  # sentado a mesa: os joelhos ficam debaixo do tampo e nao se veem
        b=s.b;W=b['W'];bn=b['bn'];I=lambda *k:[i for i,x in enumerate(bn) if any(y in x for y in k)];pz=s.R[s.i('Bip01 Pelvis')][2,3];f=(W[:,I('Calf','Foot','Toe')].sum(1)>.35)|((W[:,I('Thigh')].sum(1)>.5)&(s.B[:,2]<pz-.16))
        m=~f[b['tri']].any(1);print('PERNAS fora',int((~m).sum()),'bacia',round(float(pz),2));b['tri']=b['tri'][m];b['tm']=b['tm'][m];s.uv=s.uv[m]
    def acerta(s,corpo,q,uvq,tq):  # tira o que a nossa personagem nao tem (pestanas, oculos) e junta o que ela tem a mais (trancas, brincos, fio)
        b=s.b;nv=len(s.B);tem=np.array([len(h)>0 for h in s.H]);fora=(b['tm']==2)&~tem[b['tri']].any(1)
        if fora.sum()>.3*(b['tm']==2).sum(): fora=(b['tm']==2)&~tem[b['tri']].all(1)
        # por pecas inteiras: uma gola meio reconhecida fica inteira, uns oculos que a nossa personagem nao tem saem inteiros
        j2=np.flatnonzero(b['tm']==2)
        if len(j2):
            import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components as cc
            _,ig=np.unique(np.round(b['v'],4),axis=0,return_inverse=True);ig=ig.ravel();T=ig[b['tri'][j2]];k=ig.max()+1;_,lb=cc(sp.coo_matrix((np.ones(2*len(T)),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),(k,k)),directed=False);c=lb[T[:,0]];f0=fora.copy()
            for z in np.unique(c): q9=j2[c==z];fora[q9]=f0[q9].mean()>.6
            print('PECAS',[(int((c==z).sum()),round(float(f0[j2[c==z]].mean()),2)) for z in np.unique(c) if (c==z).sum()>30][:14])
        from mathutils.kdtree import KDTree
        u=s.uv.reshape(-1,2);kd=KDTree(len(u));[kd.insert((x,y,0),i) for i,(x,y) in enumerate(u)];kd.balance();perto=np.array([kd.find((x,y,0))[2]<.0016 for x,y in uvq])
        ex=tq[~perto[tq].any(1)];print('ACERTA',corpo,'tirados',int(fora.sum()),'de',int((b['tm']==2).sum()),'juntos',len(ex),'erro',np.round(np.percentile(s.erro,[50,90,99,100]),3),flush=True)
        if os.environ.get('DIAG'):
            e=np.zeros(nv);e[s.ok]=s.erro;w=b['W'].argmax(1)
            for k in np.unique(w): print('   ',b['bn'][k],int((w==k).sum()),round(float(e[w==k].max()),3),round(float(np.median(e[w==k])),3))
        m=~fora;b['tri']=b['tri'][m];b['tm']=b['tm'][m];s.uv=s.uv[m]
        if not len(ex): return
        iv,nt=np.unique(ex,return_inverse=True);P=q[iv];n=len(iv);ca=s.cab;pes=s.G0[ca][2,3];sp=[i for i,x in enumerate(b['bn']) if 'Spine2' in x or x=='Bip01 Spine1'][-1]
        # cada pedaco solto segue um osso inteiro: cabeca se esta acima do queixo, tronco se nao
        pa=np.arange(n);nt=nt.reshape(-1,3)
        def raiz(x):
            while pa[x]!=x: x=pa[x]
            return x
        # os pontos repetidos nas costuras contam como um so
        _,ig=np.unique(np.round(P,4),axis=0,return_inverse=True);ig=ig.ravel();pr={}
        for i,g in enumerate(ig): pa[raiz(i)]=raiz(pr.setdefault(g,i))
        for a_,b_,c_ in nt: pa[raiz(b_)]=raiz(a_);pa[raiz(c_)]=raiz(a_)
        R=np.array([raiz(i) for i in range(n)]);os_=np.empty(n,int)
        for r in np.unique(R): z=P[R==r,2];os_[R==r]=ca if np.median(z)>pes else sp
        iM=np.linalg.inv(s.M0);V=np.einsum('nij,nj->ni',iM[os_][:,:3],np.c_[P,np.ones(n)]);W=np.zeros((n,b['W'].shape[1]),b['W'].dtype);W[np.arange(n),os_]=1
        s.B=np.r_[s.B,V];b['W']=np.r_[b['W'],W];b['v']=np.r_[b['v'],V];s.D=np.concatenate([s.D,np.zeros((len(s.D),n,3),s.D.dtype)],1);s.res=np.r_[s.res,np.zeros((n,3))];s.ok=np.r_[s.ok,np.ones(n,bool)];b['tri']=np.r_[b['tri'],nt+nv];b['tm']=np.r_[b['tm'],np.full(len(nt),3)];s.uv=np.r_[s.uv,uvq[ex]]
        s.__dict__.pop('i4',None);s.__dict__.pop('w4',None)
    def i(s,n): return list(s.b['bn']).index(n)
    def desc(s,k,a):
        while k>=0:
            if k==a: return True
            k=s.b['pai'][k]
        return False
    def pele(s,M,V=None): V=s.B if V is None else V;X=np.c_[V,np.ones(len(V))];s._top();Q=np.einsum('nk,nkij->nij',s.w4,M[:,:3][s.i4]);return np.einsum('nij,nj->ni',Q,X)
    def _top(s):
        if not hasattr(s,'i4'): W=s.b['W'];s.i4=np.argsort(-W,1)[:,:5];s.w4=np.take_along_axis(W,s.i4,1);s.w4/=s.w4.sum(1,keepdims=True)
    def ossos(s,rot):
        pai=s.b['pai'];G=np.tile(np.eye(4),(len(pai),1,1))
        for k in range(len(pai)):
            l=rot.get(k,s.l0[k])
            if pai[k]<0: G[k,:3,:3]=l;G[k,:3,3]=s.t0[k]
            else: g=G[pai[k]];G[k,:3,:3]=g[:3,:3]@l;G[k,:3,3]=g[:3,:3]@s.t0[k]+g[:3,3]
        return G
    def pose(s,rot,caras):  # rot: {osso: rotacao local nova}, caras: {forma: quanto}
        pai=s.b['pai'];nb=len(pai);G=np.tile(np.eye(4),(nb,1,1))
        for k in range(nb):
            l=rot.get(k,s.l0[k])
            if pai[k]<0: G[k,:3,:3]=l;G[k,:3,3]=s.t0[k]
            else: g=G[pai[k]];G[k,:3,:3]=g[:3,:3]@l;G[k,:3,3]=g[:3,:3]@s.t0[k]+g[:3,3]
        M=s.M=np.einsum('bij,bjk->bik',G,s.iR);V=s.B
        if caras:
            s.dn=getattr(s,'dn',None) or {k:i for i,k in enumerate(s.b['dn'])};K=[k for k,v in caras.items() if v];V=V+(np.tensordot(np.array([caras[k] for k in K]),s.D[[s.dn[k] for k in K]],1) if K else 0)
        # o acerto fino segue o corpo
        s._top();RR=np.einsum('bij,bkj->bik',M[:,:3,:3],s.M0[:,:3,:3]);Ro=np.einsum('nk,nkij->nij',s.w4,RR[s.i4]);return s.pele(M,V)+np.einsum('nij,nj->ni',Ro,s.res)
