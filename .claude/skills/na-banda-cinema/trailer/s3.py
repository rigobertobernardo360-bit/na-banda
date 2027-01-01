exec(open('/tmp/blen/cena.py').read());limpa()
# Abilio: o chapeu sobe devagar e ve-se a cara
fundo('#101a2c',.06);pr=mat('#4a5a52',foto=J+'cidade/parede.webp',esc=.5,tinta='#5a6a62',sujo=.8,r=.9);cx(-2.6,0,0,.2,7,4,pr,0)
me=mat('#15100c',r=.5)
for i in range(4): cx(-2.45,-1.1+i*.75,1.1,.05,.06,1.5,me,0)
cx(-2.47,.0,1.1,.02,2.3,1.5,mat('#ffb060',emi=.5),0)
for i in range(7): bola(-2.2+random.random()*.3,-2+i*.7,2.1+.15*(i%2),.035,mat('#ffc070',emi=26))
a=Pessoa('a1-h8','h8',rot=0);a.cab=chapeu()
luz('AREA',(1.0,1.1,2.05),(0,0,1.55),34,'#ffb878',.35);luz('AREA',(-1.1,-.9,2.1),(0,0,1.6),60,'#6f9cff',.5);luz('AREA',(1.4,-1.2,1.2),(0,0,1.5),9,'#86a8e0',1)
P=po(70,(.3,0,1.6),(1.6,1.8,.9),.0016,3,2)
def f(t,u):
    a.em(.2+t*.12);P(t);c=a.cabeca();a.cab.matrix_world=a.cab.matrix_world@Matrix.Rotation(.34*(1-sv(u*1.3)),4,'Y');olha(mxv((1.2,-.34,1.50),(.9,-.2,1.60),sv(u)),(c[0],c[1]-.02,c[2]-.02),(c[0]+.08,c[1]+.03,c[2]),.02,t,.0016)
cam(62,1.6);corre('s3',3.2,f,10)
