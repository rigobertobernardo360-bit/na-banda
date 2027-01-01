exec(open('/tmp/blen/cena.py').read());limpa()
# titulo: letras de ouro, luz que passa, po
ou=mat('#d9a441',r=.3,m=1);n=ou.node_tree.nodes;z=n.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=14;z.inputs['Detail'].default_value=8;b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.22;b.inputs['Distance'].default_value=.01;ou.node_tree.links.new(z.outputs[0],b.inputs['Height']);ou.node_tree.links.new(b.outputs[0],n['Principled BSDF'].inputs['Normal'])
texto('CEM KWANZAS','cinzel900',.62,ou,.07,.011,(0,0,0),esp=1.06);texto('UMA NOVELA NA BANDA ORIGINALS','rubik600',.105,mat('#e8dcc4',r=.5,emi=.55),.004,.001,(0,0,-.56),esp=1.28)
cx(0,0,-1.2,14,10,.1,mat('#05060a',r=.12,coat=1),0);cx(0,5,-1.5,20,.1,8,mat('#0a0e18',r=.9,sujo=.5),0)
K=luz('AREA',(0,-2.5,1.5),(0,0,0),320,'#ffd9a0',.5,tamy=2.4);R=luz('AREA',(3.4,1.6,1.4),(0,0,0),220,'#6f9cff',1);luz('AREA',(-3.6,1.4,1.2),(0,0,0),200,'#ffab5c',1);luz('AREA',(0,-2,4),(0,0,0),110,'#fff0d8',2);luz('SPOT',(0,4.4,2.6),(0,0,-.2),700,'#ffcf90',.2,46,.9);nevoa(.012,tam=16,pos=(0,0,2),an=.5);P=po(150,(0,-1.2,.1),(5,2.4,2.2),.0032,8,2.4)
def f(t,u):
    K.location=(mx(-4.5,3.2,sv(u*1.15)),-2.3,1.1);K.rotation_euler=(Vector((mx(-2,1.2,sv(u*1.15)),0,0))-K.location).to_track_quat('-Z','Y').to_euler();P(t);olha((0,mx(-5.9,-5.1,1-(1-u)**2),.12),(0,0,-.1),(0,-.1,0),0,t,.001)
cam(38,2.8);corre('s8',4.4,f,10)
