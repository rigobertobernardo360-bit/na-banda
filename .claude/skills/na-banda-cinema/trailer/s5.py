exec(open('/tmp/blen/cena.py').read());limpa()
# o carro, os farois e dois homens
fundo('#33507c',.07);random.seed(3);cx(0,10,-.1,40,60,.1,mat('#2a2c30',foto=J+'cidade/asfalto.webp',esc=.3,r=.22,bump=.5,tinta='#8a8f98'),0);ag=mat('#06080b',r=.03,coat=1)
for i in range(16): bola(random.uniform(-3.2,3.2),random.uniform(-2,9),0,1,ag,(random.uniform(.3,.9),random.uniform(.3,1),.005))
par=[mat(c,foto=J+'cidade/parede.webp',esc=.4,tinta=c,sujo=.8,r=.9) for c in('#6a5a4c','#4c5a60','#5f4a44')]
for s in(-1,1):
    for i in range(6): cx(s*(6.2+random.random()),-2+i*4.4,0,3,4.2,random.uniform(3,6),par[i%3],.03)
b=open(J+'carros/car.bin','rb').read();l=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+l]);n=h['nv'];o9=4+l;p=np.frombuffer(b,'<i2',n*4,o9).reshape(-1,4)[:,:3]/32767*h['e'];o9+=n*8;o9+=n*4;uv=np.frombuffer(b,'<u2',n*2,o9).reshape(-1,2)/65535.;o9+=n*4+n*4;ix=np.frombuffer(b,'<u2',h['n0'],o9).reshape(-1,3);e=4.7/h['t'][0];v=np.stack([p[:,0],-p[:,2],p[:,1]],-1)*e;v[:,2]-=v[:,2].min()
me=D.meshes.new('car');me.from_pydata(v.tolist(),[],ix.tolist());u9=me.uv_layers.new();lo=np.array([q.vertex_index for q in me.loops]);z=uv[lo].copy();z[:,1]=1-z[:,1];u9.data.foreach_set('uv',z.ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(mat('#0a0b0e',r=.12,m=.3,coat=1));o=D.objects.new('car',me);S.collection.objects.link(o);o.location=(0,6.2,0);o.rotation_euler=(0,0,-math.pi/2)
fr=6.2-v[:,0].max()
for s in(-1,1):
    bola(s*.66,fr+.1,.66,.10,mat('#fff2d8',emi=60),(1.2,.35,.8));luz('SPOT',(s*.66,fr-.05,.68),(s*.9,-8,.5),1300,'#ffe9c4',.07,62,.9)
luz('AREA',(0,14,6),(0,4,0),900,'#7fa2e0',3);luz('AREA',(-4,1,4),(0,2.5,1),60,'#6f96e8',1);luz('AREA',(4,0,3.4),(0,2.5,1),26,'#ff9a5a',1)
a=Pessoa('c2-h3','h3',pos=(-.62,2.6,0),rot=-math.pi/2+.08);g=Pessoa('c2-h1','h1',pos=(.72,3.0,0),rot=-math.pi/2-.12);nevoa(.011,'#ffffff',50,.6,(0,8,4),20)
def f(t,u):
    a.em(5.4+t*.7,(-.62,2.6-t*.05,0));g.em(3+t*.7);olha(mxv((.15,-3.1,.62),(.0,-2.3,.78),u),(0,4,1.28),(-.5,2.6,1.3),.0,t,.003)
cam(40,2);corre('s5',3.4,f,10)
