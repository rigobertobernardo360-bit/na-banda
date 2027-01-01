exec(open('/tmp/blen/cena.py').read());limpa()
# Dona Teresa ao balcao
fundo('#14202e',.06);random.seed(6);pr=mat('#3f6a60',foto=J+'cidade/parede.webp',esc=.5,tinta='#4f7a6e',sujo=.7,r=.85);cx(-1.9,0,0,.2,7,4,pr,0);ma=mat('#4a2c18',r=.4,sujo=.7)
for z in(1.05,1.5,1.95,2.4):
    cx(-1.68,0,z,.28,4,.03,ma,.003);y=-1.9
    while y<1.9:
        q=random.random();c=random.choice(['#8c2f22','#c79a3a','#2e5f86','#cfc4ac','#3d6b3c','#7a4a2a']);m=mat(c,r=.3+.3*q,coat=.3)
        if q<.5: cil(-1.66,y,z+.03,.035+.015*q,.12+.08*q,m,n=20);cil(-1.66,y,z+.15+.08*q,.03,.02,mat('#b9b2a4',r=.3,m=.8),n=20)
        else: cx(-1.66,y,z+.03,.09,.08,.14+.1*q,m,.002)
        y+=.11+q*.05
cx(.48,0,0,.6,5,1.02,ma,.01);cx(.48,0,1.02,.7,5,.045,mat('#5a3820',r=.25,sujo=.6,coat=.4),.006)
cil(.5,.42,1.065,.085,.02,mat('#c9a06a',r=.6));[bola(.5+.05*math.cos(i*1.3),.42+.05*math.sin(i*1.3),1.12+.02*(i%2),.038,mat('#c98a42',r=.7,sujo=.4),(1,1.3,.8)) for i in range(6)];cil(.6,-.42,1.065,.03,.11,mat('#e8eef2',r=.1),.035)
for y in(-1.1,1.2): cil(.1,y,2.62,.004,1,mat('#111111'));cil(.1,y,2.5,.13,.13,mat('#1d4a40',r=.3,m=.5),.03);bola(.1,y,2.5,.04,mat('#ffdca8',emi=45))
a=Pessoa('c2-m3','m3',rot=0)
luz('POINT',(.1,-1.1,2.45),None,40,'#ffc27c',.05);luz('POINT',(.1,1.2,2.45),None,55,'#ffc27c',.05);luz('AREA',(1.9,1.3,2.2),(0,0,1.45),46,'#ffd0a0',.5);luz('AREA',(-1.0,-1.2,2.3),(0,0,1.5),30,'#86b0ff',.4);luz('AREA',(2.2,-1.6,1.4),(0,0,1.4),9,'#8fb0e8',1)
P=po(26,(-.6,0,1.7),(1.2,2.2,.9),.0012,3,1.6)
def f(t,u):
    a.em(4+t*.6);P(t);c=a.cabeca();olha(mxv((1.75,.55,1.48),(1.42,.38,1.52),sv(u)),(c[0],c[1]+.02,c[2]-.07),(c[0]+.08,c[1],c[2]),0,t,.002)
cam(58,1.8);corre('s4',2.6,f,10)
