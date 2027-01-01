exec(open('/tmp/blen/cena.py').read());limpa()
# Kota Kalunga na mesa do canto
fundo('#0e1626',.05);pr=mat('#4a3a34',foto=J+'cidade/parede.webp',esc=.5,tinta='#5a463c',sujo=.8,r=.9);cx(-1.9,0,0,.2,7,4,pr,0);cx(0,1.9,0,5,.2,4,pr,0);ma=mat('#3a2112',r=.3,sujo=.6,coat=.4)
a=Pessoa('a1-kal','kal');B=boina();a.em(0);c=a.cl;print('KAL',c,a.topo,a.fr);O=oculos(a.fr-.012,a.topo-.137);T=[(o,o.matrix_basis.copy()) for o in B];Oz=[(o,o.matrix_basis.copy()) for o in O]
cx(.72,0,.70,.72,1.3,.045,ma,.008);cil(.72,0,0,.05,.7,ma);lo=mat('#e9e2d4',r=.12,coat=1);x=torno([(0,.004),(.022,.004),(.034,.03),(.038,.058),(.0365,.058),(.032,.03),(0,.011)],lo);x.location=(.62,-.24,.752);y=torno([(0,0),(.04,0),(.062,.009),(.04,.004),(0,.004)],lo);y.location=(.62,-.24,.746);k=torno([(0,.05),(.0362,.05)],mat('#1c0b04',r=.03));k.location=(.62,-.24,.752)
bpy.ops.mesh.primitive_plane_add(size=1,location=(.7,.14,.749),rotation=(0,0,1.9));o=bpy.context.object;o.scale=(.156,.073,1);o.data.materials.append(mat(foto='/tmp/blen/nota.png',esc=0,bump=0,r=.7))
cil(.72,0,2.2,.15,.15,mat('#16241f',r=.3,m=.6),.04);bola(.72,0,2.2,.04,mat('#ffdca8',emi=40));luz('SPOT',(.72,0,2.2),(.55,0,0),150,'#ffc886',.04,110,.8);luz('AREA',(.5,-1.5,1.7),(0,0,1.2),46,'#ffb070',.3);luz('AREA',(-1.1,1.1,2.0),(0,0,1.3),44,'#6f9cff',.4);luz('AREA',(1.9,.9,1.1),(0,0,1.2),4,'#7fa0e8',.8)
nevoa(.02,tam=12,pos=(0,0,2))
def f(t,u):
    a.em(2+t*.6);M=Matrix.Translation((float(a.cl[0]),float(a.cl[1]),a.topo-.045))
    for o,m in T: o.matrix_world=M@m
    d=Matrix.Translation((a.fr-F0[0],float(a.cl[1]),a.topo-F0[1]))
    for o,m in Oz: o.matrix_world=d@m
    q=a.cabeca();olha(mxv((1.85,-.62,1.12),(1.25,-.30,1.22),sv(u)),mxv((.2,0,1.08),(q[0],q[1],q[2]-.03),sv(u)),(q[0]+.08,q[1],q[2]),0,t,.0018)
F0=(a.fr,a.topo)
cam(50,2);corre('s7',3.4,f,10)
