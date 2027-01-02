# plano.py cem|mil <plano,plano>  -> /tmp/lab/o/<filme>/<plano>/ : fundo.jpg, fundo.z, pessoas (.json/.bin) prontas para filmar com roda.mjs
import sys,os
FI=sys.argv[1];LISTA=sys.argv[2];sys.argv=['x',LISTA];os.environ.setdefault('LEVE','1')
import json,re,base64,time,math,zlib,numpy as np
OUT0=f'/tmp/lab/o/{FI}/';os.makedirs(OUT0,exist_ok=True);DIR=json.load(open(f'/tmp/lab/dir-{FI}.json')) if os.path.exists(f'/tmp/lab/dir-{FI}.json') else {}
exec(open('/tmp/lab/anima.py').read())
if FI=='cem':
    os.environ.setdefault('SAI',OUT0);_t=open('/tmp/blen/filme.py').read();_a,_=_t.rsplit("exec(open('/tmp/blen/planos.py').read())",1);exec(_a);_p=open('/tmp/blen/planos.py').read()
else: _t=open(f'/tmp/blen/{FI}.py').read();_i=_t.rindex("if __name__=='__main__'");_cod=_t[:_i].replace("exec(_p[:_m])","pass");exec(_cod);_main=_t[_i:]
OUTD=OUT0
_gi=Gente.__init__
def gi(s,k,m,geo,ang):
    _gi(s,k,m,geo,ang);u=np.frombuffer(base64.b64decode(geo[m['id']]['uv']),'f4').reshape(-1,2);s.uv=u/65535. if u.max()>2 else u.copy();_b=base64.b64decode(geo[m['id']]['ix']);s.tq=np.frombuffer(_b,'u4' if np.frombuffer(_b,'u4').max()<len(u) else 'u2').reshape(-1,3).astype(int)
Gente.__init__=gi
HOMEM=lambda c:not c[0]in'm' and not c.startswith('o-')
def vivo(g):
    try: g.o.name;return True
    except ReferenceError: return False
def lut():  # a cor do cinema, em tabela
    p='/tmp/lab/lut.bin'
    if os.path.exists(p): return
    n=32;g=2.0**(np.linspace(0,1,n)*16-10);b,gg,r=np.meshgrid(g,g,g,indexing='ij');a=np.stack([r,gg,b,np.ones_like(r)],-1).reshape(n,n*n,4) if 0 else np.stack([r,gg,b,np.ones_like(r)],-1).reshape(n*n,n,4)
    im=D.images.new('lut',n,n*n,float_buffer=True);im.pixels.foreach_set(a.astype('f4').ravel());f=S.render.image_settings.file_format;S.render.image_settings.file_format='PNG';im.save_render('/tmp/lab/lut.png',scene=S);S.render.image_settings.file_format=f
    Image.open('/tmp/lab/lut.png').convert('RGB').transpose(Image.FLIP_TOP_BOTTOM).tobytes() and open(p,'wb').write(np.asarray(Image.open('/tmp/lab/lut.png').convert('RGB'))[::-1].tobytes())
def assa(o,tipo,filt,sm):  # luz por ponto
    me=o.data;ca=me.color_attributes.new('l'+tipo,'FLOAT_COLOR','POINT');me.color_attributes.active_color=ca;bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.context.view_layer.update();S.cycles.samples=sm;B=S.render.bake;B.target='VERTEX_COLORS';B.view_from='ACTIVE_CAMERA'
    bpy.ops.object.bake(type=tipo,pass_filter=filt,target='VERTEX_COLORS');a=np.empty(len(me.vertices)*4,'f4');me.color_attributes['l'+tipo].data.foreach_get('color',a);o.select_set(False);return a.reshape(-1,4)[:,:3].copy()
def vira(me):  # faces para fora, senao a luz e a do lado de dentro
    import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.faces.ensure_lookup_table();v=set();c0=sum((x.co for x in b.verts),Vector())/len(b.verts)
    for f0 in b.faces:
        if f0 in v: continue
        I=[];P9=[f0]
        while P9:
            f=P9.pop()
            if f in v: continue
            v.add(f);I.append(f);P9+=[g for e in f.edges for g in e.link_faces if g not in v]
        m9=sum((f.calc_center_median() for f in I),Vector())/len(I);t=sorted(I,key=lambda f:-(f.calc_center_median()-m9).length)[:max(8,len(I)//6)]
        if sum((f.calc_center_median()-m9).normalized().dot(f.normal)*f.calc_area() for f in I if f.normal.length>0 and f.calc_center_median().z>=m9.z)<0: bmesh.ops.reverse_faces(b,faces=I)
    b.to_mesh(me);b.free();me.update()
def vizinho(me,P,irr,cab):  # forro e dobras encostados por baixo da roupa: levam a luz do tecido de fora, senao aparecem pretos quando o corpo se mexe
    from scipy.spatial import cKDTree
    P=np.where(np.isfinite(P).all(1)[:,None],P,1e3);irr=np.nan_to_num(irr,nan=.2,posinf=1.);N=np.empty(len(P)*3);me.vertices.foreach_get('normal',N);N=N.reshape(-1,3);N=np.nan_to_num(N);l=irr.mean(1);D,K=cKDTree(P).query(P,k=40,distance_upper_bound=.045);ok=np.isfinite(D);K=np.where(ok,K,0);s=ok&((N[K]*N[:,None]).sum(-1)>.5);L=np.where(s,l[K],-1);L.sort(1);n=s.sum(1);j=np.clip((40-n*.3).astype(int),0,39);al=L[np.arange(len(P)),j]*.8
    f=np.where((n>4)&~cab&(l<al),al/np.maximum(l,1e-4),1.);q=np.argmax(np.where(s,np.where(l[K]>=al[:,None],1.,0),-1),1);cor=irr[K[np.arange(len(P)),q]];cor=cor/np.maximum(cor.mean(1,keepdims=True),1e-5)*al[:,None];return np.where((f>1)[:,None],cor,irr)
MESA={('mil','a2'),('mil','a3'),('duas','a2'),('duas','a3'),('duas','f1')}
def filma(nome,P,su,t,C):
    import gc;gc.collect()
    for k9,g9 in P.items():  # o alisamento de cada corpo gasta 1 GB: so fica em quem nao vai ser animado
        if vivo(g9) and EL[k9] in BO.QUEM: g9.o.modifiers.clear()
    lut();bo=None;q=f'/tmp/lab/boca/{FI}-{nome}.json'
    if os.path.exists(q): bo=json.load(open(q));bo['t0']=.25
    di=DIR.get(nome,{});dur=di.get('dur') or ((bo['d']+.9) if bo else t['d']);N=int(dur*FPS);pa=OUT0+nome+'/';os.makedirs(pa,exist_ok=True);R=S.render;R.resolution_y=720;R.use_persistent_data=True
    sj=P.get(t.get('w')) or P.get(su)
    if sj and vivo(sj) and not os.environ.get('SEMRAIO'):  # nada entre a camara e a cara
        bpy.context.view_layer.update();cm=CAM.matrix_world.translation.copy();h=sj.h.copy();gt={o.name for g in P.values() if vivo(g) for o in g.L};u9=(cm-h);d9=u9.length;u9.normalize();o9=h+u9*.3;me9=d9
        for dx in((0,0,0),(0,0,.12),(0,0,-.35),(.15,0,0),(-.15,0,0)):
            a9=o9+Vector(dx);r9=d9-.3
            for _ in range(12):
                hit,pt,_n,_i,ob9,_m=S.ray_cast(bpy.context.evaluated_depsgraph_get(),a9,u9,distance=r9)
                if not hit: break
                if ob9.name in gt or ob9.name.startswith('g') or max(ob9.dimensions)<.28: r9-=(pt-a9).length+.01;a9=pt+u9*.01;continue
                me9=min(me9,(pt-h).length);break
        if me9<d9-.02:
            n9=max(.75,me9-.14);CAM.matrix_world.translation=h+u9*n9;CAM.data.lens*=n9/d9;CAM.data.dof.focus_distance*=n9/d9;bpy.context.view_layer.update();print('CAMARA',nome,'chegada de',round(d9,2),'para',round(n9,2),flush=True)
    if di.get('zo') and sj:  # mais perto da cara: tira os joelhos do enquadramento
        ca=CAM.matrix_world.translation.copy();al9=sj.h-Vector((0,0,.15));CAM.data.lens*=di['zo'];M9=(al9-ca).to_track_quat('-Z','Y').to_matrix().to_4x4();M9.translation=ca;CAM.matrix_world=M9;bpy.context.view_layer.update()
    t0=time.time();w=t.get('w');A=t['A'];AT=[];iM=CAM.matrix_world.inverted();hw=18/CAM.data.lens
    def dentro(g):
        for z in(g.h,g.h-Vector((0,0,.45)),g.h-Vector((0,0,.9)),g.h-Vector((0,0,1.3))):
            q=iM@z;m=.35/max(.3,-q.z)
            if q.z<-.15 and abs(q.x/-q.z)<hw+m and abs(q.y/-q.z)<hw*9/16+m: return True
    for k,g in P.items():
        if not vivo(g) or EL[k] not in BO.QUEM or not dentro(g): continue
        preso=A[k]['f'] in('telefone','entrega','le','mao','tira','chapeu','abraca','levanta','carimba','corre','chora') or (bool(A[k].get('sent')) and A[k]['f'] in('senta','')) and 0 or k in ((t['E'].get('ob') or {}).values())
        g.mesa=bool(A[k].get('sent')) and (FI,nome[:2]) in MESA;ext=[x for x in g.L if x is not g.o and x.type=='MESH'];a=Actor(g,EL[k],k==w and bo is not None,emocao(di) if k==w else 'calmo',preso,sum(map(ord,nome+k))+int(os.environ.get('SEM','0')),HOMEM(EL[k]));a.chap=ext;a.prep(N,bo,FPS);AT.append(a)
    todos=[o for a in AT for o in [a.o]+a.chap]
    for o in todos: o.visible_camera=False
    sm=S.cycles.samples;R.image_settings.file_format='JPEG';R.filepath=pa+'fundo.jpg';bpy.ops.render.render(write_still=True);t1=time.time()
    # profundidade do cenario
    vl=bpy.context.view_layer;vl.use_pass_z=True;CAM.data.dof.use_dof=False;S.cycles.samples=1;S.cycles.use_denoising=False;I=R.image_settings
    try: I.media_type='MULTI_LAYER_IMAGE'
    except Exception: pass
    I.file_format='OPEN_EXR_MULTILAYER';R.filepath=pa+'z.exr';bpy.ops.render.render(write_still=True)
    try: I.media_type='IMAGE'
    except Exception: pass
    I.file_format='JPEG';CAM.data.dof.use_dof=True;vl.use_pass_z=False
    import OpenEXR;ch={k:v for q in OpenEXR.File(pa+'z.exr').parts for k,v in q.channels.items()};zk=next(x for x in ch if x.endswith('Depth.Z'));Z=np.minimum(np.array(ch[zk].pixels),200).astype('f4');Z.tofile(pa+'z.bin');os.remove(pa+'z.exr');t2=time.time()
    for o in todos: o.visible_camera=True
    try: depth(nome)
    except Exception as x: print('z',x)
    FF={'DIRECT','INDIRECT'};ts=[time.time()];cams=dict(M=[list(r) for r in CAM.matrix_world],lens=CAM.data.lens,f=CAM.data.dof.aperture_fstop,foco=CAM.data.dof.focus_distance,W=Z.shape[1],H=Z.shape[0]);G=[]
    for j,a in enumerate(AT):
        a.assar(N);co9=np.empty(a.nv*3);a.o.data.vertices.foreach_get('co',co9);co9=co9.reshape(-1,3);mo=a.o.data.materials[0];mc=mo.copy();a.o.data.materials[0]=mc;nt=mc.node_tree;bs=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED')
        for nm in('Normal','Base Color','Alpha'):
            for l in list(bs.inputs[nm].links): nt.links.remove(l)
        bs.inputs['Base Color'].default_value=(.4,.4,.4,1);bs.inputs['Alpha'].default_value=1
        bs.inputs['Subsurface Weight'].default_value=0;assa(a.o,'EMIT',set(),1);irr=a.liso(assa(a.o,'COMBINED',FF|{'DIFFUSE'},int(os.environ.get('SB',160)))/.4,3);hh=a.Su@(a.b.b['W'][:,a.b.cab]);med=np.median(irr[hh>.5],0);zz=co9[:,2];alto=zz>a.g.h.z-.75;mc9=np.median(irr[alto],0);irr=np.where((hh>.5)[:,None],np.maximum(irr,med*.22),np.maximum(irr,mc9*.7+irr*.3));irr=vizinho(a.o.data,co9,irr,hh>.5);esp=a.liso(np.nan_to_num(assa(a.o,'GLOSSY',FF|{'COLOR'},int(os.environ.get('SB',160))//2),nan=0,posinf=0,neginf=0),2);a.grava(pa+f'p{j}',N,bo,irr,esp);d=dict(n=a.nv,t=len(a.T2),tx=a.tx,k=a.g.k,d=(a.g.h-CAM.location).length,ch=[])
        for c in a.chap:
            m=c.data.copy();c.data=m;me2=bpy.data.meshes.new_from_object(c.evaluated_get(bpy.context.evaluated_depsgraph_get()));c.modifiers.clear();c.data=me2;vira(me2);[setattr(q9,'material',mat('#1b1815' if FI=='duas' else '#ab8759',r=.85,bump=0)) for q9 in c.material_slots if q9.material and any(x.type=='TEX_BRICK' for x in q9.material.node_tree.nodes)];l=assa(c,'COMBINED',{'DIRECT','INDIRECT','DIFFUSE','GLOSSY','EMIT'},96);me2.calc_loop_triangles();v=np.empty(len(me2.vertices)*3);me2.vertices.foreach_get('co',v);v=v.reshape(-1,3)@np.array(c.matrix_world)[:3,:3].T+np.array(c.matrix_world)[:3,3];T=np.array([x.vertices for x in me2.loop_triangles],'u4');i=len(d['ch']);v.astype('f4').tofile(pa+f'p{j}c{i}v');l.astype('f4').tofile(pa+f'p{j}c{i}l');T.tofile(pa+f'p{j}c{i}t');d['ch'].append([len(v),len(T)])
        G.append(d);ts.append(time.time())
    json.dump(dict(N=N,fps=FPS,t0=.25,cam=cams,P=G,au=(bo is not None)),open(pa+'info.json','w'));S.cycles.samples=sm;S.cycles.use_denoising=True;print('PRONTO',nome,'N',N,'fundo',round(t1-t0,1),'z',round(t2-t1,1),'pessoas',round(time.time()-t2,1),[round(y-x,1) for x,y in zip(ts,ts[1:])],[(a.g.k,a.emo,a.fala,a.preso,a.nome) for a in AT],flush=True);R.use_persistent_data=False
_x=_p.index("bpy.ops.render.render(write_still=True)");_y=_p.index("flush=True)",_x)+11
_p=_p[:_x]+"filma(nome,P,su,t,C)"+_p[_y:]
assert "al=.66 if n=='perto'" in _p;_p=_p.replace("al=.66 if n=='perto'","al=.9 if n=='perto'").replace("-.17*al/.66","-.17*al/.72")
assert _p.count('ONDE+Vector((0,0,.05))+g.f*.02,.21,.099')==1;_p=_p.replace('ONDE+Vector((0,0,.05))+g.f*.02,.21,.099','ONDE+Vector((0,0,.068))+g.f*.035,.21,.099')
os.environ['REF']='1'
assert _p.count('ONDE=m+g.f*.03')==1;_p=_p.replace('ONDE=m+g.f*.03','ONDE=m-g.f*(.07 if no=="f1" and FI=="cem" else -.03)')
if FI=='cem': exec(_p)
else: exec(_p[:_p.index("if __name__=='__main__'")]);CASA_={'casa':'casaM' if FI=='mil' else 'casaD','carro':'carroM'};exec(_main)
