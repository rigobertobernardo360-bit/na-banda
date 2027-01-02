// O SILÊNCIO: a chegada do detetive ao local do crime. window.sbChegada(n,A) devolve as cenas da noite n (0..5).
// Nenhuma luz verdadeira: paredes e chão levam uma película que calcula faróis, sirenes, candeeiros e reflexos no molhado.
// A precisa de: V3, lerp, sua, clamp, atF, calm, leve (e os sons: sirene, tumT, passoS, baque, susto, estalo, respira, nota22, chia, toc, vibra).
(()=>{
let K=null;
const OX=-9000,OZ=-4000,TAU=Math.PI*2,lp=(a,b,k)=>a+(b-a)*Math.min(1,Math.max(0,k)),sv=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k)},seg=(k,a,b)=>Math.min(1,Math.max(0,(k-a)/(b-a))),sai=k=>1-(1-Math.min(1,Math.max(0,k)))**3,
tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t},
RUI='float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}',
VS='varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
// uH: posição do carro e força; uD: direcção; uB: sirene; uL: candeeiro; uE: detetive (faz sombra); uG: clarão da porta; uC: câmara
FS='precision highp float;varying vec3 vP,vN;uniform vec4 uH[2],uB,uL,uG;uniform vec2 uD[2];uniform vec3 uE,uC;uniform float uT,uCh;'+RUI+`
float sombra(vec2 a,vec2 p){vec2 d=p-a,e=uE.xz-a;float l=length(d);d/=l;float s=dot(e,d);if(s<4.||s>l)return 1.;float w=abs(e.x*d.y-e.y*d.x);float r=5.+(l-s)*.035;return 1.-uE.y*smoothstep(4.,18.,s)*(1.-smoothstep(r*.55,r*1.25,w));}
void main(){vec3 c=vec3(0.);vec3 V=vP-uC;float vl=length(V);vec2 vx=normalize(V.xz);float ry=rn(vP.xz*.09)*.6+rn(vP.xz*.31)*.4,poca=uCh*smoothstep(.34,.66,rn(vP.xz*.021+3.));
for(int i=0;i<2;i++){vec3 v=vP-uH[i].xyz;float d=length(v);vec3 u=v/d;vec3 D=normalize(vec3(uD[i].x,-.045,uD[i].y));float s=smoothstep(.80,.985,dot(u,D)),n=max(dot(-u,vN),0.);float q=uH[i].w*sombra(uH[i].xz,vP.xz);
 c+=vec3(1.,.9,.7)*q*s*mix(.16,1.,n)*(.62+.5*ry)*1.5/(1.+d*d/26000.);
 float a=max(dot(vx,normalize(uH[i].xz-vP.xz+vec2(ry-.5)*6.)),0.);c+=vec3(1.,.92,.76)*q*uCh*(.25+.75*poca)*pow(a,90.)*.5/(1.+d/190.)*smoothstep(-.25,.35,dot(normalize(uC.xz-uH[i].xz),uD[i]));}
{vec3 v=vP-uB.xyz;float d=length(v);vec2 u=normalize(v.xz),r=vec2(cos(uT),sin(uT));float n=.3+.7*max(dot(-v/d,vN),0.);float R=pow(max(dot(u,r),0.),11.)*1.35,Z=pow(max(dot(u,-r),0.),11.)*1.35,a=pow(max(dot(vx,normalize(uB.xz-vP.xz+vec2(ry-.5)*9.)),0.),34.)*uCh*(.3+.7*poca);
 vec3 q=vec3(1.,.07,.05)*(R+.05)+vec3(.08,.24,1.)*(Z+.07);c+=q*uB.w*n*(.55+.5*ry)*1.05/(1.+d*d/17000.);c+=mix(vec3(1.,.08,.06),vec3(.1,.28,1.),.5-.5*sin(uT))*a*uB.w*.42/(1.+d/120.);}
{vec3 v=vP-uL.xyz;float d=length(v),s=smoothstep(.45,.95,-v.y/d)+.16;c+=vec3(1.,.68,.34)*uL.w*s*(.6+.5*ry)*.95/(1.+d*d/5200.);float a=pow(max(dot(vx,normalize(uL.xz-vP.xz+vec2(ry-.5)*5.)),0.),150.);c+=vec3(1.,.66,.32)*a*uL.w*uCh*.4/(1.+d/130.);}
{vec3 v=vP-uG.xyz;float d=length(v);c+=vec3(1.,.6,.28)*uG.w*.5/(1.+d*d/1500.);}
c/=1.+.45*max(c.r,max(c.g,c.b));c*=mix(1.,.72,smoothstep(0.,1.,vP.y/90.))*exp(-vl*.00085);gl_FragColor=vec4(c,1.);}`,
puff=()=>tela(128,128,(g,w)=>{let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<46;i++){const a=r()*TAU,d=Math.sqrt(r())*34,q=13+r()*20,X=64+Math.cos(a)*d,Y=64+Math.sin(a)*d*.75,o=g.createRadialGradient(X,Y,0,X,Y,q);o.addColorStop(0,'rgba(255,255,255,.17)');o.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=o;g.fillRect(0,0,w,w)}g.globalCompositeOperation='destination-in';const o=g.createLinearGradient(0,64,0,128);o.addColorStop(0,'#000');o.addColorStop(.97,'rgba(0,0,0,0)');g.fillStyle=o;g.fillRect(0,0,w,w)}),
halo=()=>tela(128,128,(g,w)=>{const o=g.createRadialGradient(64,64,0,64,64,64);o.addColorStop(0,'rgba(255,255,255,1)');o.addColorStop(.09,'rgba(255,255,255,.72)');o.addColorStop(.3,'rgba(255,255,255,.18)');o.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=o;g.fillRect(0,0,w,w)}),
// alguém atrás da cortina, com a luz de casa nas costas
janT=i=>tela(64,80,(g,w,h)=>{const o=g.createRadialGradient(32,26,4,32,40,52);o.addColorStop(0,'#ffd992');o.addColorStop(1,'#a85f20');g.fillStyle=o;g.fillRect(0,0,w,h);g.fillStyle='#8a4a1a66';for(let j=0;j<4;j++)g.fillRect(j<2?j*7+1:w-(j-1)*7,0,4,h);if(i<3){const X=[32,26,38][i],Y=[40,46,34][i];g.fillStyle='#160d0a';g.beginPath();g.ellipse(X,Y,8.5,10.5,0,0,TAU);g.fill();g.beginPath();g.ellipse(X,Y+32,20,21,0,0,TAU);g.fill();if(i==1){g.beginPath();g.ellipse(45,56,6,7.5,0,0,TAU);g.fill();g.fillRect(36,62,18,20)}}g.fillStyle='#1a1512';g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3);g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);g.fillRect(w/2-1,0,2,h)}),
fitT=()=>tela(512,32,(g,w,h)=>{g.fillStyle='#f2c31a';g.fillRect(0,0,w,h);g.fillStyle='#14161b';for(let i=0;i<4;i++){const a=i*128;g.beginPath();g.moveTo(a,0);g.lineTo(a+16,0);g.lineTo(a+4,h);g.lineTo(a-12,h);g.fill();g.font='800 22px Rubik,sans-serif';g.textBaseline='middle';g.fillText('POLÍCIA',a+24,h/2+2)}}),
// a sombra: capuz, ombros caídos, manto que se desfaz em baixo. Sem cara.
vulT=()=>tela(192,256,(g,w,h)=>{g.fillStyle='#000';g.beginPath();g.moveTo(99,6);g.bezierCurveTo(113,12,119,28,118,46);g.bezierCurveTo(118,54,122,58,130,61);g.bezierCurveTo(147,66,152,76,153,92);g.bezierCurveTo(156,128,158,176,172,250);g.lineTo(22,250);g.bezierCurveTo(36,176,37,128,40,92);g.bezierCurveTo(41,76,46,66,62,61);g.bezierCurveTo(70,58,75,54,75,46);g.bezierCurveTo(74,26,82,10,99,6);g.fill();g.globalCompositeOperation='destination-out';const o=g.createLinearGradient(0,196,0,252);o.addColorStop(0,'rgba(0,0,0,0)');o.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=o;g.fillRect(0,196,w,60)}),
monta=A=>{if(K)return K;const H=THREE,g=new H.Group(),lev=!!(typeof A.leve=='function'?A.leve():A.leve),add={blending:H.AdditiveBlending,transparent:true,depthWrite:false};g.position.set(OX,0,OZ);
 const U={uH:{value:[new H.Vector4(0,13,0,0),new H.Vector4(0,13,0,0)]},uD:{value:[new H.Vector2(0,1),new H.Vector2(0,1)]},uB:{value:new H.Vector4(0,30,0,0)},uL:{value:new H.Vector4(0,92,0,0)},uG:{value:new H.Vector4(0,20,0,0)},uE:{value:new H.Vector3()},uC:{value:new H.Vector3()},uT:{value:0}},
 pel=(ch)=>new H.ShaderMaterial({uniforms:{...U,uCh:{value:ch}},vertexShader:VS,fragmentShader:FS,...add,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),chao=pel(1),par=pel(0),areia=pel(.22),agua=pel(1.7),HA=halo(),PU=puff(),
 cv=new H.ConeGeometry(1,1,lev?14:26,1,true);cv.translate(0,-.5,0);cv.rotateX(-Math.PI/2); // vértice na origem, abre para +z
 const feM=()=>new H.ShaderMaterial({uniforms:{uF:{value:1},uT:U.uT,uK:{value:0},uQ:{value:new H.Color(1,.9,.72)}},side:H.DoubleSide,...add,vertexShader:'varying vec3 vN,vV,vW;varying float a;void main(){a=position.z;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=-m.xyz;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'precision mediump float;varying vec3 vN,vV,vW;varying float a;uniform float uF,uK;uniform vec3 uQ;'+RUI+'void main(){float f=pow(abs(dot(normalize(vN),normalize(vV))),1.7),n=.45+.85*rn(vec2(vW.x*.03+uK*.5,vW.z*.018-uK*.3)+vW.y*.04);float z=clamp(length(vV)/70.,0.,1.);gl_FragColor=vec4(uQ*f*n*z*uF*smoothstep(0.,13.,vW.y)*pow(1.-a,1.5)*smoothstep(0.,.03,a),1.);}'}),
 spr=(t,o={})=>{const s=new H.Sprite(new H.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false,...o}));g.add(s);return s},
 carro=()=>({fe:[-1,1].map(()=>{const m=new H.Mesh(cv,feM());m.frustumCulled=false;g.add(m);return m}),ha:[-1,1].map(()=>spr(HA,{blending:H.AdditiveBlending,color:'#fff3d8'})),hb:[-1,1].map(()=>spr(HA,{blending:H.AdditiveBlending,color:'#ffe9c0',depthTest:false})),ri:spr(HA,{blending:H.AdditiveBlending,color:'#8fb4ff'})});
 K={H,g,U,chao,par,areia,agua,lev,spr,add,HA,PU,malhas:[],car:[carro(),carro()],si:[spr(HA,{blending:H.AdditiveBlending,color:'#ff2018'}),spr(HA,{blending:H.AdditiveBlending,color:'#2a5cff'})],
  lz:spr(HA,{blending:H.AdditiveBlending,color:'#ffb866'}),lc:(()=>{const m=new H.Mesh(cv,feM());m.material.uniforms.uQ.value.setRGB(1,.68,.36);m.frustumCulled=false;g.add(m);return m})(),
  fu:Array.from({length:lev?9:18},()=>spr(PU,{})),vu:spr(vulT(),{}),vf:Array.from({length:lev?3:6},()=>spr(PU,{color:'#000000'})),ja:[],set:{},t0:0};
 K.vu.center.set(.5,0);for(const c of K.car)[...c.fe,...c.ha,...c.hb,c.ri].forEach(m=>m.renderOrder=6);for(const m of[...K.si,K.lz,K.lc])m.renderOrder=6;K.vu.renderOrder=7;for(const m of K.vf)m.renderOrder=8;for(const m of K.fu)m.center.set(.5,0);K.jm=[0,1,2,3].map(i=>new H.MeshBasicMaterial({map:janT(i),toneMapped:false}));K.fm=new H.MeshBasicMaterial({map:fitT(),side:H.DoubleSide});K.pm=new H.PlaneGeometry(1,1);
 // apaga-se sozinho quando o filme acaba ou passa a outra cena
 setInterval(()=>{if(K.g.parent&&performance.now()-K.t0>350)K.g.parent.remove(K.g)},120);
 return K},
// junta rectângulos [x,y,z,largura,altura,direcção] numa só malha; dir: 'x+','x-','z+','z-','y'
rects=(L,m)=>{const H=THREE,P=[],N=[],I=[];L.forEach(([x,y,z,w,h,d],i)=>{const q=i*4,a=w/2,b=h/2,n={'x+':[1,0,0],'x-':[-1,0,0],'z+':[0,0,1],'z-':[0,0,-1],y:[0,1,0]}[d];for(const [s,t] of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(...(d=='y'?[x+s*a,y,z-t*b]:d=='z+'?[x+s*a,y+t*b,z]:d=='z-'?[x-s*a,y+t*b,z]:d=='x+'?[x,y+t*b,z-s*a]:[x,y+t*b,z+s*a]));N.push(...n)}I.push(q,q+1,q+2,q,q+2,q+3)});const G=new H.BufferGeometry();G.setAttribute('position',new H.Float32BufferAttribute(P,3));G.setAttribute('normal',new H.Float32BufferAttribute(N,3));G.setIndex(I);const M=new H.Mesh(G,m);M.frustumCulled=false;return M},
// ---- lugar 1: a praia
fitas=(k,g,P)=>{for(let i=0;i<P.length-1;i++)for(const y of[24,13]){const [a,b]=P[i],[c,d]=P[i+1],m=new THREE.Mesh(k.pm,k.fm),l=Math.hypot(c-a,d-b);m.scale.set(l,3.6,1);m.position.set((a+c)/2,y,(b+d)/2);m.rotation.y=-Math.atan2(d-b,c-a);g.add(m)}g.fita=P},
// ---- lugar 0: a rua comprida
LUG={rua:k=>{const g=new THREE.Group(),L=[],j=[];for(let i=0;i<12;i++)for(const s of[-1,1]){const z=230-i*106,h0=58+(i*7+(s>0?3:0))%4*8;L.push([s*63.6,h0/2,z,82,h0,s>0?'x-':'x+'],[s*102,h0/2,z+41.5,76,h0,'z+'],[s*102,h0/2,z-41.5,76,h0,'z-']);j.push([s*62.1,34,z-18,s>0?-1:1])}
  g.add(rects(L,k.par),rects([[0,.35,-380,84,1500,'y'],[-47,3.05,-380,10,1500,'y'],[47,3.05,-380,10,1500,'y'],[-57.4,.35,-380,11,1500,'y'],[57.4,.35,-380,11,1500,'y']],k.chao));
  g.jan=j.map(([x,y,z,d],i)=>{const m=new THREE.Mesh(k.pm,k.jm[[0,3,1,2,3][i%5]]);m.scale.set(14.6,18.6,1);m.position.set(x,y,z);m.rotation.y=d*Math.PI/2;m.visible=false;g.add(m);return m});
  // a porta da casa do crime, aberta
  const pr=new THREE.Mesh(k.pm,new THREE.MeshBasicMaterial({map:tela(64,128,(c,w,h)=>{const o=c.createLinearGradient(0,0,0,h);o.addColorStop(0,'#1c0f08');o.addColorStop(.7,'#5a2e12');o.addColorStop(1,'#8a4a1c');c.fillStyle=o;c.fillRect(0,0,w,h);c.fillStyle='#120a06';c.fillRect(0,0,13,h);c.fillRect(0,0,w,7);c.fillStyle='#0c0705';c.fillRect(34,58,30,46)}),toneMapped:false}));pr.scale.set(19,38,1);pr.position.set(61.9,20,32);pr.rotation.y=-Math.PI/2;g.add(pr);
  const ft=(a,y,b,c,d)=>{const m=new THREE.Mesh(k.pm,k.fm),l=Math.hypot(c-a,d-b);m.scale.set(l,3.6,1);m.position.set((a+c)/2,y,(b+d)/2);m.rotation.y=-Math.atan2(d-b,c-a);g.add(m)};
  g.fita=[[40,-14],[24,-2],[24,24]];g.fitb=[[24,50],[24,72],[40,84]];for(const q of[g.fita,g.fitb])for(let i=0;i<2;i++)for(const y of[24,13])ft(q[i][0],y,q[i][1],q[i+1][0],q[i+1][1]);
  return g},
 praia:k=>{const g=new THREE.Group();g.add(rects([[0,.5,35,1700,490,'y']],k.areia),rects([[0,1.3,-460,1700,500,'y']],k.agua),rects([[0,.5,322,1700,84,'y']],k.chao),rects([[-107,46,-149.2,86,92,'z+'],[152,39,-133,100,62,'z+']],k.par));fitas(k,g,[[-118,-60],[-40,-34],[44,-60]]);return g}},
// ---- um quadro: põe tudo no sítio. s: {lu, h:[{x,z,a,f}], b:[x,z,f], l:[x,y,z,f], e:[x,z,f], g:[..], ja:n, v:[x,z,alt,op], fu:[força, z0, z1]}
quadro=(A,X,s)=>{const k=monta(A),sc=A.V3.sc,cm=A.V3.cm,t=performance.now()/1000,calm=!!A.calm,tv=calm?t*.25:t;k.t0=performance.now();if(k.g.parent!=sc)sc.add(k.g);
 const L=k.set[s.lu]||(k.set[s.lu]=LUG[s.lu](k));for(const q in k.set){const v=k.set[q];if(q==s.lu){if(v.parent!=k.g)k.g.add(v)}else if(v.parent)k.g.remove(v)}
 const C=cm.position,cx=C.x-OX,cy=C.y,cz=C.z-OZ,U=k.U;U.uC.value.set(cx,cy,cz);U.uT.value=calm?t*.9:t*5.2;
 for(let i=0;i<2;i++){const c=k.car[i],q=s.h?.[i],on=q&&q.f>0;[...c.fe,...c.ha,...c.hb,c.ri].forEach(m=>m.visible=!!on);if(!on){U.uH.value[i].w=0;continue}
  const ca=Math.cos(q.a),sa=Math.sin(q.a),y=12.5+(q.dy||0),fx=q.x+ca*(q.L||35),fz=q.z+sa*(q.L||35);U.uH.value[i].set(fx,y,fz,q.f);U.uD.value[i].set(ca,sa);
  const dx=cx-fx,dz=cz-fz,d=Math.hypot(dx,cy-y,dz)||1,fr=Math.max(0,(dx*ca+dz*sa)/d);
  for(const j of[0,1]){const u=j?10:-10,a=fx-sa*u,b=fz+ca*u,m=c.fe[j];m.position.set(a,y,b);m.rotation.set(.05,Math.PI/2-q.a,0,'YXZ');m.scale.set(52,40,330);m.material.uniforms.uF.value=.85*q.f*(q.fe??1);m.material.uniforms.uK.value=tv*.5;const w=c.ha[j],e=fr**3;w.position.set(a+ca*1.5,y,b+sa*1.5);const z=Math.min(23,11+e*14);w.scale.set(z*1.15,z,1);w.material.opacity=Math.min(1,.5+e)*Math.min(1,q.f);const W=c.hb[j],Z=(24+e*(62+d*.12))*Math.min(1.15,q.f);W.position.copy(w.position);W.scale.set(Z,Z,1);W.material.opacity=(q.hb??.75)*Math.min(1,.2+e)*Math.min(1,q.f)}
  c.ri.position.set(fx+ca*2,y,fz+sa*2);const e=fr**5;c.ri.scale.set((130+d*.5)*e+.01,(3.4+d*.012)*e+.01,1);c.ri.material.opacity=.5*e*Math.min(1,q.f)}
 {const b=s.b,f=b?b[2]:0,r=U.uT.value;U.uB.value.set(b?b[0]:0,31,b?b[1]:0,f);k.si.forEach((m,i)=>{m.visible=f>0;if(f>0){const a=Math.atan2(cz-b[1],cx-b[0]),p=Math.max(0,Math.cos(r+(i?Math.PI:0)-a)),q=calm?.45:.18+.82*p**3;m.position.set(b[0],31,b[1]+(i?4:-4));const z=(46+q*70);m.scale.set(z,z,1);m.material.opacity=q*f}})}
 {const l=s.l,f=l?l[3]:0;U.uL.value.set(l?l[0]:0,l?l[1]:0,l?l[2]:0,f);k.lz.visible=k.lc.visible=f>0;if(f>0){k.lz.position.set(l[0],l[1],l[2]);k.lz.scale.set(70,70,1);k.lz.material.opacity=f;k.lc.position.set(l[0],l[1],l[2]);k.lc.rotation.set(Math.PI/2,0,0);k.lc.scale.set(44,44,l[1]);k.lc.material.uniforms.uF.value=.6*f;k.lc.material.uniforms.uK.value=tv*.4}}
 {const e=s.e;U.uE.value.set(e?e[0]:0,e?e[2]??1:0,e?e[1]:0)}{const q=s.g;U.uG.value.set(...(q||[0,0,0,0]))}
 L.jan?.forEach((m,i)=>m.visible=!!s.ja&&s.ja(i));
 // fumo: cada nuvem apanha a cor da luz que tem perto
 const F=s.fu||[1,-420,120],n=k.fu.length;k.fu.forEach((m,i)=>{const u=(i*.618034)%1,w=(i*.381966+.13)%1,px=(u-.5)*(F[3]||112)+Math.sin(tv*.13+i*2.4)*16,pz=lp(F[1],F[2],(i+.5)/n)+Math.sin(tv*.1+i*1.7)*20,py=.4+w*(F[4]||14),z=78+w*64;let r=.03,g=.042,b=.07;
  for(const j of[0,1]){const q=U.uH.value[j];if(q.w>0){const dx=px-q.x,dz=pz-q.z,d=Math.hypot(dx,dz)||1,c=(dx*U.uD.value[j].x+dz*U.uD.value[j].y)/d,f=q.w*Math.max(0,(c-.55)/.45)*.46/(1+d/150);r+=f;g+=f*.9;b+=f*.72}}
  {const q=U.uB.value;if(q.w>0){const dx=px-q.x,dz=pz-q.z,d=Math.hypot(dx,dz)||1,a=Math.cos(U.uT.value-Math.atan2(dz,dx)),f=q.w*.42/(1+d/110),R=Math.max(0,a)**3*f,B=Math.max(0,-a)**3*f;r+=R+B*.1;g+=R*.06+B*.25;b+=R*.05+B}}
  {const q=U.uL.value;if(q.w>0){const d=Math.hypot(px-q.x,pz-q.z),f=q.w*.36/(1+d*d/15000);r+=f;g+=f*.66;b+=f*.34}}
  m.position.set(px,py,pz);m.scale.set(z*1.6*(i%2?-1:1),z*.95,1);m.material.color.setRGB(Math.min(1,r),Math.min(1,g),Math.min(1,b));const dc=Math.hypot(px-cx,pz-cz);m.material.opacity=.5*F[0]*Math.min(1,Math.max(0,(dc-46)/90))});
 {const v=s.v;k.vu.visible=!!v;if(v){k.vu.position.set(v[0],0,v[1]);k.vu.scale.set(v[2]*.72,v[2],1);k.vu.material.rotation=calm?0:Math.sin(t*1.1)*.018;k.vu.material.opacity=v[3]}k.vf.forEach((m,i)=>{m.visible=!!v;if(v){const a=i*1.9+tv*.3;m.position.set(v[0]+Math.cos(a)*(8+i*3),3+i%3*3,v[1]+Math.sin(a)*8+2);m.scale.set(44,20+i%2*8,1);m.material.opacity=v[3]*.55}})}},
carro=(A,id,q,k='car',c='#14171b',st=0)=>{const g=A.V3.get('sb'+id,k,c);g.position.set(OX+q.x,q.dy||0,OZ+q.z);g.rotation.set(0,-q.a,q.in||0,'YXZ');g.visible=true;if(g.r&&g.b){const f=A.calm?1:(performance.now()/210|0)%2;g.r.visible=!!f;g.b.visible=!f||!!A.calm}return g},
postes=(X,L)=>{for(const q of L)for(const [a,z] of q){X.cy.add(a,14,z,.9,28,'#c9ced3');X.cy.add(a,1,z,4.4,2,'#22262c')}};

window.sbChegada=(n,A)=>{const H=Math.PI/2,ca=A.calm,NO={e:.5,s:.34,sc:'#7f9be0',h:.3,hc:'#4a64a4',gr:'#0a0e18',cu:'#060a14',fo:'#070c18'},b2=(b,t,x,z,a,ph=0,mv=0,o={})=>b(A.atF(t),x,z,a,ph,mv,o),som=(f,...a)=>{try{A[f]?.(...a)}catch{}};
 if(n>0)return OUT[n]?.({A,H,ca,NO,b2,som})||[];
 const PO=[28,-46],SI=[PO[0]-1,PO[1]-4],D=[-16,-64],pol=()=>carro(A,'pol',{x:PO[0],z:PO[1],a:H+.14},'cop','#10243f'),
 cena=(X,o)=>{pol();postes(X,[K?.set.rua?.fita||[],K?.set.rua?.fitb||[]]);quadro(A,X,{lu:'rua',b:[...SI,1],g:[58,16,32,1],ja:()=>1,...o})},
 guarda=(b)=>{b2(b,'pol',30,64,Math.PI,0,0,{});b2(b,'pol',30,4,Math.PI+.5,0,0,{})},viz=b=>{b2(b,'m4',-54,70,-.5,0,0,{});b2(b,'h4',-55,54,-.1,0,0,{});b2(b,'m2',-53,-40,.5,0,0,{})};
 return[
 // 1. dois olhos de luz ao fundo da rua, a cortar o fumo
 {d:5.6,cer:'detbairro',luz:NO,pol:0,n:()=>{som('nota22',55,5.6,.12,'sine',48);for(let i=0;i<6;i++){som('nota22',44+i*5,1.3,.02+i*.022,'sawtooth',48+i*5.5,i*.9);som('chia',1.3,.008+i*.011,240+i*40,i*.9)}for(let i=0;i<3;i++){som('nota22',560,.8,.018,'triangle',820,.4+i*1.6);som('nota22',820,.8,.018,'triangle',560,1.2+i*1.6)}som('tumT',3)},
  cam:k=>[lp(-20,-26,sv(k)),lp(15,24,sv(k)),lp(236,204,sv(k)),lp(4,-8,k),lp(30,24,k),-300,50],
  at:(k,b,X)=>{const q=sai(seg(k,.1,1))*.72+seg(k,.1,1)*.28,z=lp(-1000,D[1]-60,q),c={x:lp(0,D[0],seg(k,.7,1)),z,a:H,f:lp(.2,1,seg(k,.06,.2))*(1)};carro(A,'det',c);b2(b,'pol',-41,128,-H+.2,0,0,{negro:1});guarda(b);
   cena(X,{h:[c],ja:i=>i==4||i==9||(230-(i>>1)*106)<z+150&&i%5!=1&&k>.3,fu:[.8,-620,40]})}},
 // 2. trava: o carro pára em cima da câmara
 {d:3.4,cer:'detbairro',luz:NO,n:()=>{som('nota22',76,1,.15,'sawtooth',50);som('chia',1,.16,420);som('chia',.75,.2,2100,.35);som('nota22',700,.6,.035,'sawtooth',420,.45);setTimeout(()=>som('baque'),1100);som('nota22',48,1.5,.08,'sawtooth',30,1.15);som('nota22',820,2.3,.03,'triangle',210,1.1);som('chia',.06,.35,1500,2.3);som('nota22',130,.14,.35,'sine',70,2.32)},
  cam:k=>{const t=k*3.4,v=!ca&&t>1&&t<1.5?Math.sin(t*80)*1.1*(1.5-t)*2:0;return[lp(-3,2,sv(k))+v,lp(6,9,k)+v,lp(74,60,sv(k)),lp(-13,-20,sv(k)),lp(19,24,k),-64,50]},
  at:(k,b,X)=>{const q=sai(seg(k,0,.36)),z=lp(D[1]-320,D[1],q),t=k*3.4-1.05,c={x:D[0],z,a:H,f:1.1,L:38,fe:.34,hb:.62,in:-(k<.36?.035*seg(k,.04,.3):t<1?.035*Math.cos(t*9)*Math.exp(-t*5):0)};carro(A,'det',c);viz(b);guarda(b);porta(X,D,k>.68?sv(seg(k,.68,.86)):0);cena(X,{h:[c],fu:[1,-340,-110]})}},
 // 3. contraluz: o detetive sai e vem na nossa direcção, com a sombra à frente
 {d:5.2,cer:'detbairro',luz:{...NO,s:.2,h:.24},n:()=>{som('nota22',55,5.2,.16,'sine',52);for(let i=0;i<9;i++){const q=.75+i*.5;som('chia',.07,.2,700+i%2*160,q);som('nota22',78,.11,.24,'sine',44,q);som('chia',.1,.05,2600,q+.06)}},
  cam:k=>[lp(10,-2,sv(k)),lp(8,15,k),lp(122,138,sv(k)),lp(-12,-9,k),lp(31,36,k),-40,44],
  eu:k=>{const u=seg(k,.16,1);return[lp(-38,-10,sv(seg(k,.1,.5))),lp(-56,52,u),k<.16?0:lp(.9,H,seg(k,.16,.36)),k>.14?1:0,u*30]},eo:()=>({negro:1,chap:1}),
  at:(k,b,X)=>{const c={x:D[0],z:D[1],a:H,f:1.1,fe:.6,hb:.3,L:37},u=seg(k,.16,1);carro(A,'det',c);porta(X,D,1-sv(seg(k,.22,.34)));cena(X,{h:[c],e:[lp(-38,-10,sv(seg(k,.1,.5))),lp(-56,52,u),1],fu:[1.1,-360,-84]})}},
 // 4. passa a fita e entra na casa
 {d:4.6,cer:'detbairro',luz:{...NO,e:.46,s:.2,h:.24},n:()=>{for(let i=0;i<7;i++){const q=.1+i*.5;som('chia',.07,.17,760,q);som('nota22',78,.11,.22,'sine',44,q)}setTimeout(()=>som('tumT',3),900);som('nota22',196,1.9,.05,'sawtooth',150,3);som('chia',1.4,.05,500,3.1)},
  cam:k=>[lp(-58,-26,sv(k)),lp(17,22,k),lp(88,66,sv(k)),62,lp(34,28,k),lp(30,36,k),48],
  eu:k=>{const u=seg(k,0,.82);return[lp(2,70,u),lp(40,32,sv(u)),-.1,k<.82?1:0,u*26]},eo:k=>{const a=lp(2,70,k/.82);return{chap:1,y:2.6*seg(a,39,43)*(1-seg(a,53,57))}},
  at:(k,b,X)=>{const c={x:D[0],z:D[1],a:H,f:.34};carro(A,'det',c);b2(b,'pol',47,57,-2.3,0,0,{y:2.6});b2(b,'pol',47,2,1.9,0,0,{y:2.6});cena(X,{h:[c],e:[lp(2,70,k/.82),36,.8],fu:[.5,-240,-90],g:[56,16,32,.75],b:[...SI,1.5]})}},
 // 5. a rua fica vazia. Um candeeiro acende-se sozinho, e alguém está debaixo dele
 {d:5,mudo:1,cer:'detbairro',luz:{...NO,e:.46},tx:[],n:()=>{som('cala');som('estalo',1.25);som('nota22',100,.5,.03,'sawtooth',100,1.3);som('estalo',4.3)},
  cam:k=>[lp(-16,-9,k),lp(30,27,k),lp(-130,-190,sv(k)),lp(-12,-9,k),lp(42,43,k),-480,lp(44,27,sv(k))],
  at:(k,b,X)=>{const t=k*5,l=t<1.25?0:ca?(t<4.3?1:0):t<1.45?.9:t<1.6?.1:t<4.25?1-.06*Math.sin(t*31):t<4.34?.2:t<4.42?.8:0;quadro(A,X,{lu:'rua',b:[...SI,.5],l:[-42,92,-459,l*1.25],v:t>1.2&&t<4.5?[10+Math.sin(t*.9)*2,lp(-545,-600,(t-1.2)/3.3),86,1]:0,ja:i=>i==3||i==6,fu:[1,-760,-625,120,10]})}}]};
// a porta do carro aberta (o modelo tem-na fechada)
const porta=(X,[x,z],f)=>{if(f<.02)return;const a=f*1.05,hx=x-13.4,hz=z+9,l=18,cx=hx-Math.sin(a)*l/2,cz=hz-Math.cos(a)*l/2;X.box.add(cx,13.5,cz,l,13,1.5,'#14171b',Math.PI/2-a);};

const mo=(som,d)=>{for(let i=0;i<d;i++){som('nota22',44+i*5,1.3,.02+i*.022,'sawtooth',48+i*5.5,i*.9);som('chia',1.3,.008+i*.011,240+i*40,i*.9)}},
pas=(som,n,t0,f=700,v=.2)=>{for(let i=0;i<n;i++){const q=t0+i*.5;som('chia',.08,v,f+i%2*140,q);som('nota22',78,.11,v,'sine',44,q)}},
onda=(som,n,v)=>{for(let i=0;i<n;i++)som('chia',1.9,v,420,i*1.35)},
// f à frente do carro parado em D e virado para a; s para o lado
luzC=(D,a)=>(f,s)=>[D[0]+Math.cos(a)*f-Math.sin(a)*s,D[1]+Math.sin(a)*f+Math.cos(a)*s],
OUT={
// ======== NOITE 2: a praia. Os faróis varrem a areia e, quando falham, há alguém à beira da água ========
1:({A,H,ca,NO,b2,som})=>{const D=[10,262],W=luzC(D,-H),SI=[58,240],pol=()=>carro(A,'pol',{x:58,z:236,a:-H-.3},'cop','#10243f'),
 cena=(X,o)=>{postes(X,[K?.set.praia?.fita||[]]);quadro(A,X,{lu:'praia',b:[...SI,1],...o})},
 eu=k=>{const [x,z]=W(lp(14,112,seg(k,.08,1)),lp(-24,2,sv(seg(k,.05,.45))));return[x,z]};return[
 // 1. da beira da água: os faróis vêm pela marginal, viram e apanham-nos de frente
 {d:5.4,cer:'detpraia',luz:NO,n:()=>{onda(som,4,.07);mo(som,5);for(let i=0;i<2;i++){som('nota22',560,.8,.018,'triangle',820,.3+i*1.6);som('nota22',820,.8,.018,'triangle',560,1.1+i*1.6)}som('nota22',55,5.4,.12,'sine',48)},
  cam:k=>[lp(36,18,sv(k)),lp(8,15,k),lp(-26,6,sv(k)),Math.min(14,lp(-760,D[0],sai(seg(k,0,.62)))+lp(90,4,seg(k,.3,.7))),lp(34,28,k),300,50],
  at:(k,b,X)=>{const u=sai(seg(k,0,.62)),v=sv(seg(k,.42,.84));carro(A,'det',{x:lp(-760,D[0],u),z:lp(322,D[1],v),a:lp(0,-H,v)});pol();b2(b,'pol',44,178,-H,0,0,{});b2(b,'h1',-34,196,-H,0,0,{});b2(b,'m3',-48,190,-H+.2,0,0,{});
   cena(X,{h:[{x:lp(-760,D[0],u),z:lp(322,D[1],v),a:lp(0,-H,v),f:1.1,L:38,hb:.9}],fu:[.9,60,330,620,8]})}},
 // 2. contraluz na areia
 {d:4.8,cer:'detpraia',luz:{...NO,s:.2,h:.24},n:()=>{onda(som,4,.05);som('nota22',110,4.8,.08,'sawtooth',104);som('nota22',820,2.3,.03,'triangle',210);som('chia',.06,.35,1500,.05);pas(som,8,.6,420,.14)},
  cam:k=>{const [x,z]=W(lp(182,198,sv(k)),lp(20,6,sv(k))),[q,w]=W(30,4);return[x,lp(8,14,k),z,q,lp(31,35,k),w,44]},
  eu:k=>[...eu(k),lp(-H+.55,-H,seg(k,.1,.4)),k>.06?1:0,seg(k,.08,1)*29],eo:()=>({negro:1,chap:1}),
  at:(k,b,X)=>{const c={x:D[0],z:D[1],a:-H,f:1.1,fe:.6,hb:.3,L:38};carro(A,'det',c);pol();cena(X,{h:[c],e:[...eu(k),1],fu:[1,286,420,420,14]})}},
 // 3. de costas: a sombra dele chega à fita antes dele
 {d:4.4,cer:'detpraia',luz:{...NO,e:.5,s:.14,h:.24},n:()=>{onda(som,4,.08);pas(som,8,.1,420,.12);som('tumT',4)},
  cam:k=>[lp(30,16,sv(k)),lp(30,38,k),lp(206,150,sv(k)),lp(-10,-24,k),lp(22,24,k),-60,46],
  eu:k=>[lp(4,-14,k),lp(136,26,k),-H-.12,1,k*28],eo:()=>({chap:1}),
  at:(k,b,X)=>{b2(b,'pol',-74,-36,H-.3,0,0,{});b2(b,'pol',24,-58,H+.3,0,0,{});cena(X,{h:[{x:D[0],z:D[1],a:-H-.03,f:1.9,fe:.3}],b:[...SI,.9],e:[lp(4,-14,k),lp(136,26,k),1],fu:[.8,-330,-170,520,8]})}},
 // 4. a praia vazia, só com os faróis. Falham. Quando voltam, está alguém entre nós e o mar
 {d:5,mudo:1,cer:'detpraia',luz:{...NO,e:.44,s:.24},n:()=>{som('cala');som('estalo',1.15);som('estalo',2.1);som('estalo',4.3)},
  cam:k=>[lp(10,16,k),lp(20,23,k),lp(-84,-112,sv(k)),lp(12,17,k),lp(32,38,k),-290,lp(50,42,sv(k))],
  at:(k,b,X)=>{const t=k*5,f=t<1.15?(ca?1.15:1.15-.1*Math.sin(t*23)):t<2.1?0:t<4.3?1.15:0;cena(X,{b:0,h:[{x:14,z:-16,a:-H,f:f*1.25,fe:.55}],v:t>2.1&&t<4.3?[24+Math.sin(t)*1.5,lp(-272,-306,(t-2.1)/2.2),80,1]:0,fu:[1.1,-470,-335,420,4]})}}]}};
})();
