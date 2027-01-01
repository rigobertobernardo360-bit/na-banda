// Lista de planos filmados no jogo real. u = 0..1 ao longo do plano, t = segundos.
// Tudo corre dentro do jogo (ev): car = jogador, keys = comandos, __car = carro do proprio jogo colocado em cena.
const X=-9000,Z=8000,mis=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),sua=u=>u*u*(3-2*u),fora=u=>1-(1-u)**3;
const c2=(A,B,f0,f1,ease=sua,r0=0,r1=0)=>u=>{const k=ease(u);return{p:mis(A[0],B[0],k),l:mis(A[1],B[1],k),f:f0+(f1-f0)*k,r:r0+(r1-r0)*k}};
const MANS=`if(G.kind!='mans')entraM('mansao')`,RUA=(x,y,a)=>`if(G.kind!='rua')begin('rua');car.x=${x};car.y=${y};car.a=${a}`;
// camara presa ao jogador: f=para a frente, l=para o lado, h=altura
const segue=(A,B,alvoA,alvoB,f0,f1)=>u=>{const k=sua(u),P=mis(A,B,k),Q=mis(alvoA,alvoB,k),c=Math.cos(window.__J.a),s=Math.sin(window.__J.a),w=([f,l,h])=>[__J.x+f*c-l*s,h,__J.y+f*s+l*c];return{p:w(P),l:w(Q),f:f0+(f1-f0)*k}};
const PL={
 // madrugada: os camioes chegam
 a1:{s:3.4,luz:'cre',prep:MANS,carros:[['cam','#8a2b22'],['cam','#25455e']],mov:(t,c)=>{const e=fora(Math.min(1,t/2.8));c(0,X-50,Z+520+300*e,1.57);c(1,X+70,Z+430+330*e,1.57)},cam:c2([[X-88,16,Z+925],[X-20,58,Z+600]],[[X-82,17,Z+928],[X-25,40,Z+600]],50,44)},
 a2:{s:3.6,luz:'cre',prep:MANS,carros:[['cam','#8a2b22'],['cam','#25455e']],mov:(t,c)=>{c(0,X-60,Z+560+Math.max(0,40-t*26),-1.57);c(1,X+70,Z+600+Math.max(0,60-t*32),-1.57)},cam:c2([[X+20,235,Z+1050],[X,80,Z+250]],[[X,150,Z+880],[X,66,Z+250]],52,50)},
 a3:{s:3,luz:'cre',prep:MANS+';car.x=-8742;car.y=8300;car.a=-1.57',cam:c2([[X+300,64,Z+408],[X+262,34,Z+170]],[[X+276,50,Z+372],[X+258,34,Z+150]],56,50)},
 a4:{s:2.6,luz:'cre',prep:MANS,carros:[['cam','#8a2b22'],['cam','#25455e']],mov:(t,c)=>{c(0,X-60,Z+560+t*95,1.57);c(1,X+70,Z+640+t*120,1.57)},cam:c2([[X-170,26,Z+900],[X+20,40,Z+560]],[[X-150,30,Z+930],[X,56,Z+520]],50,46)},
 a5:{s:4.4,luz:'cre',prep:MANS+';car.x=-8750;car.y=8300;car.a=1.57',cam:segue([64,-14,36],[44,-6,40],[0,0,38],[0,0,40],40,34)},
 // o comeco
 b1:{s:3.6,luz:'',prep:RUA(540,1888,0),cam:c2([[300,420,2300],[1300,40,1300]],[[420,230,2130],[900,40,1500]],50,50)},
 b2:{s:5,luz:'sol',prep:RUA(430,1888,0),cam:segue([92,-26,34],[58,-14,40],[0,0,30],[0,0,40],42,36)},
 b3:{s:2.6,luz:'sol',prep:RUA(300,2400,0),carros:[['van','#2f8fd8']],mov:(t,c)=>c(0,560+t*170,1842,0),cam:u=>{const x=560+u*2.6*170;return{p:[x-118+u*20,15+u*8,1806-u*6],l:[x+20,22,1846],f:54,r:.05-.08*u}}},
 b4:{s:2.6,luz:'sol',prep:RUA(2918,1880,1.57),cam:c2([[3010,20,1786],[2938,54,1950]],[[2986,26,1784],[2940,50,1950]],60,54)},
 b5:{s:4,luz:'tar',prep:RUA(1040,1862,1.57),carros:[['gt','#ffc81f'],['suv','#101216']],mov:(t,c)=>{c(0,1010,1925,-2.2);c(1,1100,1930,-2.2)},cam:c2([[1076,40,1750],[1045,40,1900]],[[1068,34,1778],[1042,37,1905]],54,49)},
 // riqueza de tres dias
 e1:{s:2.2,luz:'sol',prep:MANS,cam:c2([[X-170,120,Z+520],[X+10,44,Z+120]],[[X-20,84,Z+440],[X+40,46,Z+100]],60,54,u=>u)},
 e2:{s:2.6,luz:'noi',festa:1,prep:RUA(540,1888,0),cam:c2([[905,13,1876],[768,28,1812]],[[880,17,1866],[756,30,1806]],30,26,u=>u)},
 e3:{s:2.4,luz:'tar',prep:RUA(300,2400,0),carros:[['gt','#ffc81f']],mov:(t,c)=>c(0,560+t*300,1842,0),cam:u=>{const x=560+u*2.4*300;return{p:[x+96-u*30,11+u*6,1806],l:[x,16,1846],f:58-8*u,r:-.06+.1*u}}},
 e4:{s:2.4,luz:'sol',prep:MANS+';car.x=-8700;car.y=8330;car.a=-1.57',cam:c2([[X+292,13,Z+262],[X+252,17,Z+180]],[[X+232,12,Z+240],[X+248,17,Z+180]],50,46,u=>u)},
 e5:{s:3.4,luz:'sol',prep:MANS+';car.x=-8750;car.y=8300;car.a=1.57',cam:segue([40,12,34],[62,20,38],[0,0,42],[0,0,38],40,42)},
 // a queda
 f1:{s:3,luz:'noi',prep:MANS,carros:[['cam','#8a2b22'],['cam','#25455e']],mov:(t,c)=>{const e=fora(Math.min(1,t/2.8));c(0,X-50,Z+520+300*e,1.57);c(1,X+70,Z+430+330*e,1.57)},cam:c2([[X-88,16,Z+925],[X-20,58,Z+600]],[[X-82,17,Z+928],[X-25,40,Z+600]],50,44)},
 f2:{s:3,luz:'noi',prep:MANS,carros:[['cam','#8a2b22'],['cam','#25455e']],mov:(t,c)=>{c(0,X-60,Z+560,-1.57);c(1,X+70,Z+600,-1.57)},cam:c2([[X-240,40,Z+720],[X+60,44,Z+420]],[[X-190,34,Z+700],[X+60,50,Z+420]],50,44)},
 // o regresso
 g1:{s:4.6,luz:'cre',prep:RUA(430,1888,0),cam:segue([92,-26,34],[54,-12,40],[0,0,30],[0,0,41],42,36)},
 g2:{s:4.4,luz:'tar',prep:RUA(330,1826,0),tecla:'u',cam:segue([-64,-8,16],[-125,-4,44],[60,0,48],[120,0,46],52,54)},
 g3:{s:3.4,luz:'cre',prep:RUA(540,1888,0),cam:c2([[420,190,2130],[900,60,1500]],[[300,440,2330],[1300,90,1300]],52,50)},
};
