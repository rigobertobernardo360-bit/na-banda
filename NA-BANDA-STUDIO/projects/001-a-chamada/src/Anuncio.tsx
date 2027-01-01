import React from 'react';import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig,staticFile,Img,Audio,OffthreadVideo,random} from 'remotion';
import T from './tempo.json';import C from './cenas.json';import {COR,sai,lin,kz,SOMBRA} from './estilo';import {Legendas} from './Legendas';
type Cena={id:string,clip:string,de:number,a:number,b:number};const CE=C as Cena[];const A=(i:string)=>CE.find(c=>c.id===i)!;
const pal=(id:string,w:string)=>((T.falas as any[]).find(f=>f.id===id).pal as any[]).find(p=>p[0]===w)[1] as number;
// cor por ambiente
const GRAU:Record<string,{f:string,o:string}>={
 auro:{f:'contrast(1.16) saturate(1.12) brightness(1.04)',o:'linear-gradient(180deg,rgba(28,30,110,.30),rgba(255,92,40,.26) 55%,rgba(20,8,40,.45))'},
 dia:{f:'contrast(1.10) saturate(1.16) brightness(1.05)',o:'linear-gradient(180deg,rgba(0,80,140,.22),rgba(255,170,70,.22) 60%,rgba(40,18,0,.30))'},
 tarde:{f:'contrast(1.10) saturate(1.10) brightness(1.10)',o:'linear-gradient(180deg,rgba(70,20,90,.28),rgba(255,140,40,.24) 55%,rgba(30,8,10,.35))'},
 noite:{f:'contrast(1.14) saturate(1.12) brightness(1.22)',o:'linear-gradient(180deg,rgba(0,40,110,.28),rgba(0,140,150,.10) 55%,rgba(0,0,0,.40))'},
 puro:{f:'contrast(1.04)',o:'none'}};
const AMB:Record<string,string>={a1:'auro',a2:'auro',a3:'auro',a4:'auro',a5:'auro',b1:'dia',b2:'dia',b3:'dia',b4:'dia',b5:'tarde',e1:'dia',e2:'noite',e3:'tarde',e4:'dia',e5:'dia',f1:'noite',f2:'noite',g1:'auro',g2:'tarde',g3:'auro'};
const FORTE=new Set(['a1','b1','telefone','contrato','e1','f1','g1','logo','tel2','cartao']);
const Plano:React.FC<{c:Cena}>=({c})=>{const f=useCurrentFrame(),{fps}=useVideoConfig(),d=(c.b-c.a)*fps,gr=GRAU[AMB[c.clip]||'puro'],forte=FORTE.has(c.id)&&c.id!=='a1';
 const e=sai(f,0,forte?9:6,forte?.14:.05,0),z=1.03+e+.02*f/d,tr=(k:number)=>Math.sin(f/fps*(1.7+k*.6)+k*9)*3.2+Math.sin(f/fps*(4.1+k)+k)*1.1,im=Math.max(0,1-f/7)*(forte?16:5);
 const est:React.CSSProperties={width:'100%',height:'100%',objectFit:'cover',filter:gr.f+(forte&&f<5?` blur(${(5-f)*3}px)`:'')};
 return <AbsoluteFill style={{overflow:'hidden',background:'#05060c'}}>
  <AbsoluteFill style={{transform:`translate(${tr(0)+(random('x'+c.id+f)-.5)*im}px,${tr(1)+(random('y'+c.id+f)-.5)*im}px) scale(${z}) rotate(${tr(2)*.035}deg)`}}>
   {c.clip.startsWith('cif')?<Cifrao c={c}/>:<OffthreadVideo muted src={staticFile(`clips/${c.clip==='cartao'?'logo':c.clip}.mp4`)} trimBefore={Math.round(c.de*fps)} style={est}/>}
  </AbsoluteFill>
  {gr.o!=='none'&&<AbsoluteFill style={{background:gr.o,mixBlendMode:'soft-light'}}/>}
  {forte&&f<6&&<AbsoluteFill style={{background:c.id==='f1'||c.id==='contrato'||c.id==='telefone'?'#000':'#fff2dc',opacity:sai(f,0,6,.75,0)}}/>}
 </AbsoluteFill>};
const Cifrao:React.FC<{c:Cena}>=({c})=>{const f=useCurrentFrame(),{fps}=useVideoConfig(),u=f/((c.b-c.a)*fps),n=c.clip==='cif1'?'cif-rua':'cif-sala',um=n==='cif-rua';
 const L=(k:number):React.CSSProperties=>({position:'absolute',height:um?1990:2060,left:um?-385:-330,top:um?-20:-60,maxWidth:'none',transform:um?`scale(${1+.03*k+(.05+.07*k)*u}) translate(${(1-u)*-10*k}px,${-14*k*u}px)`:`scale(${1.12-(.03+.06*k)*u+.02*k}) translate(${(u-.5)*-34*k}px,0)`,transformOrigin:um?'52% 24%':'56% 40%'});
 return <AbsoluteFill style={{background:'#080504'}}><Img src={staticFile(n+'-fundo.webp')} style={{...L(0),filter:'blur(5px) brightness(.8)'}}/><AbsoluteFill style={{background:`radial-gradient(circle at ${40+20*u}% 30%,rgba(255,150,50,.25),transparent 60%)`}}/>
  <Img src={staticFile(n+'-frente.webp')} style={{...L(1),filter:'contrast(1.06) saturate(1.05) drop-shadow(0 0 30px rgba(0,0,0,.8))'}}/>
  {Array.from({length:22}).map((_,i)=>{const x=random('a'+i)*1080,v=.3+random('b'+i),y=(random('c'+i)*1900-f*v*4+3800)%1950;return <div key={i} style={{position:'absolute',left:x+Math.sin(f/20+i)*14,top:y,width:5+v*6,height:5+v*6,borderRadius:9,background:'#ffb25a',opacity:.25+.4*random('d'+i),filter:`blur(${v>1?4:1.5}px)`}}/>})}
  <AbsoluteFill style={{background:'linear-gradient(0deg,rgba(0,0,0,.78),transparent 48%)'}}/></AbsoluteFill>};
// capitulos + barra
const CAP:[string,string][]=[['Seis da manhã','a1'],['O começo','b1'],['A chamada','telefone'],['A assinatura','contrato'],['Três dias','e1'],['A queda','f1'],['O regresso','g1']];
const Topo:React.FC=()=>{const f=useCurrentFrame(),{fps}=useVideoConfig(),t=f/fps,fim=A('logo').a;if(t>=fim)return null;const S=CAP.map(([n,c],i)=>({n,a:A(c).a,b:i+1<CAP.length?A(CAP[i+1][1]).a:fim})),at=S.findIndex(s=>t<s.b),s=S[at],k=sai(t,s.a,s.a+.4),o=sai(t,fim-.3,fim,1,0);
 return <div style={{position:'absolute',left:70,right:70,top:168,opacity:o}}><div style={{display:'flex',gap:9}}>{S.map((q,i)=><div key={i} style={{flex:q.b-q.a,height:7,borderRadius:9,background:'rgba(255,255,255,.28)',overflow:'hidden',boxShadow:'0 1px 6px rgba(0,0,0,.4)'}}><div style={{height:'100%',width:lin(t,q.a,q.b)*100+'%',background:i===at?COR.laranja:'#fff'}}/></div>)}</div>
  <div style={{marginTop:24,display:'flex',alignItems:'center',gap:14,opacity:k,transform:`translateX(${(1-k)*-24}px)`}}><div style={{width:14,height:14,borderRadius:9,background:COR.laranja,boxShadow:`0 0 18px ${COR.laranja}`}}/><div style={{fontFamily:'Rubik',fontWeight:700,fontSize:33,color:'#fff',textShadow:SOMBRA}}>{s.n}</div></div></div>};
const Em:React.FC<{a:number,b:number,children:React.ReactNode}>=({a,b,children})=><Sequence from={Math.round(a*30)} durationInFrames={Math.max(1,Math.round((b-a)*30))} layout="none">{children}</Sequence>;
const Hora:React.FC<{t:string,s?:string,c?:string,y?:number}>=({t,s,c='#fff',y=330})=>{const f=useCurrentFrame(),{durationInFrames:d}=useVideoConfig(),k=sai(f,2,12),pisca=Math.floor(f/15)%2===0;return <div style={{position:'absolute',top:y,left:0,right:0,textAlign:'center',opacity:k*lin(f,d-5,d,1,0),transform:`scale(${1.25-.25*k})`,filter:k<1?`blur(${(1-k)*12}px)`:undefined}}><div style={{fontFamily:'Rubik',fontWeight:900,fontSize:210,letterSpacing:-8,lineHeight:.95,color:c,textShadow:`0 0 60px ${c==='#fff'?'rgba(255,140,60,.55)':c+'88'}, 0 8px 30px rgba(0,0,0,.6)`}}>{t.split(':').map((p,i)=><React.Fragment key={i}>{i>0&&<span style={{opacity:pisca?1:.25}}>:</span>}{p}</React.Fragment>)}</div>{s&&<div style={{fontFamily:'Serif',fontSize:74,color:'#fff',textShadow:SOMBRA}}>{s}</div>}</div>};
const Carimbo:React.FC<{t:string,y:number,r?:number,x?:number}>=({t,y,r=-9,x=0})=>{const f=useCurrentFrame(),k=sai(f,3,9);return <div style={{position:'absolute',top:y,left:x,right:0,display:'flex',justifyContent:'center'}}><div style={{opacity:k,transform:`rotate(${r}deg) scale(${2.3-1.3*k})`,border:`11px solid ${COR.verm}`,borderRadius:20,padding:'8px 38px 12px',fontFamily:'Rubik',fontWeight:900,fontSize:104,letterSpacing:1,color:COR.verm,background:'rgba(20,0,0,.35)',boxShadow:`0 0 50px ${COR.verm}55`,textShadow:`0 0 24px ${COR.verm}77`}}>{t}</div></div>};
const Carteira:React.FC<{de:number,para:number,ini?:number,dur:number,leg:string,c?:string}>=({de,para,ini=6,dur,leg,c=COR.amar})=>{const f=useCurrentFrame(),{durationInFrames:d}=useVideoConfig(),k=sai(f,0,9),u=sai(f,ini,ini+dur),v=de+(para-de)*u,p=u>0&&u<1?1+.03*Math.sin(f*2):1;return <div style={{position:'absolute',top:330,left:0,right:0,display:'flex',justifyContent:'center',opacity:k*lin(f,d-4,d,1,0)}}><div style={{transform:`translateY(${(1-k)*-40}px) scale(${p})`,background:'rgba(8,12,26,.72)',border:'2px solid rgba(255,255,255,.18)',borderRadius:34,padding:'22px 46px 26px',textAlign:'center',boxShadow:'0 16px 60px rgba(0,0,0,.5)'}}><div style={{fontFamily:'Rubik',fontWeight:500,fontSize:34,color:'rgba(255,255,255,.78)'}}>{leg}</div><div style={{fontFamily:'Rubik',fontWeight:900,fontSize:112,letterSpacing:-3,lineHeight:1.02,color:c,fontVariantNumeric:'tabular-nums',textShadow:`0 0 40px ${c}55`}}>{kz(v)}</div></div></div>};
const Selo:React.FC<{t:string,v:string,y?:number}>=({t,v,y=350})=>{const f=useCurrentFrame(),{durationInFrames:d}=useVideoConfig(),k=sai(f,1,9);return <div style={{position:'absolute',left:70,top:y,opacity:k*lin(f,d-4,d,1,0),transform:`translateX(${(1-k)*-60}px)`,display:'flex',alignItems:'center',gap:20}}><div style={{fontFamily:'Rubik',fontWeight:900,fontSize:88,color:'#fff',letterSpacing:-2,textShadow:SOMBRA}}>{t}</div><div style={{fontFamily:'Rubik',fontWeight:800,fontSize:46,color:'#06231f',background:COR.turq,borderRadius:16,padding:'6px 20px',transform:`scale(${sai(f,8,15)})`}}>{v}</div></div>};
const Nome:React.FC=()=>{const f=useCurrentFrame(),k=sai(f,8,20),l=sai(f,2,14);return <div style={{position:'absolute',left:70,top:330}}><div style={{width:7,height:150*l,background:COR.amar,position:'absolute',borderRadius:9,boxShadow:`0 0 24px ${COR.amar}`}}/><div style={{marginLeft:32,opacity:k,transform:`translateX(${(1-k)*-30}px)`}}><div style={{fontFamily:'Rubik',fontWeight:900,fontSize:82,letterSpacing:-2,color:'#fff',textShadow:SOMBRA}}>Kota Cifrão</div><div style={{fontFamily:'Serif',fontSize:56,color:COR.amar,textShadow:SOMBRA}}>Empresta depressa. Cobra melhor.</div></div></div>};
const Dia:React.FC<{n:number}>=({n})=>{const f=useCurrentFrame(),k=sai(f,0,6);return <div style={{position:'absolute',top:320,left:0,right:0,textAlign:'center',transform:`scale(${1.5-.5*k}) rotate(-4deg)`,opacity:k}}><span style={{fontFamily:'Titan',fontSize:190,color:[COR.amar,COR.turq,COR.laranja][n-1],WebkitTextStroke:'14px #0a1030',paintOrder:'stroke fill',textShadow:'0 14px 0 #0a1030, 0 24px 50px rgba(0,0,0,.5)'}}>Dia {n}</span></div>};
const Aviso:React.FC=()=>{const t=useCurrentFrame()/30,c=CE.find(c=>t>=c.a&&t<c.b);if(!c)return null;const cin=/^(telefone|cif|contrato|logo|cartao)/.test(c.clip);if(/logo|cartao/.test(c.clip))return null;return <div style={{position:'absolute',left:0,right:0,top:1292,textAlign:'center',fontFamily:'Rubik',fontWeight:500,fontSize:25,color:'rgba(255,255,255,.72)',textShadow:SOMBRA}}>{cin?'Imagem cinematográfica':'Imagens reais do jogo'}</div>};
const Lema:React.FC=()=>{const t=useCurrentFrame()/30+A('logo').a,P=(T.falas as any[]).find(f=>f.id==='L14').pal as any[];const w=P.slice(P.findIndex(p=>p[0]==='A'));return <div style={{position:'absolute',left:60,right:60,top:1110,display:'flex',flexWrap:'wrap',justifyContent:'center',columnGap:18}}>{w.map(([p,a],i)=>{const k=sai(t,a-.05,a+.2),z=/zero/.test(p);return <span key={i} style={{opacity:k,transform:`translateY(${(1-k)*26}px)`,filter:k<1?`blur(${(1-k)*12}px)`:undefined,fontFamily:z?'Serif':'Rubik',fontWeight:z?400:800,fontSize:z?112:76,lineHeight:1.1,color:z?COR.amar:'#fff',textShadow:SOMBRA}}>{p}</span>})}</div>};
const Cartao:React.FC=()=>{const f=useCurrentFrame(),k=(a:number)=>sai(f,a,a+9),pulsa=1+.022*Math.sin(f/4.6);return <AbsoluteFill><AbsoluteFill style={{background:'linear-gradient(0deg,rgba(4,8,26,.92) 22%,rgba(4,8,26,.35) 52%,transparent 70%)'}}/>
 <div style={{position:'absolute',left:0,right:0,top:1030,textAlign:'center'}}>
  <div style={{opacity:k(2),transform:`translateY(${(1-k(2))*40}px)`,fontFamily:'Serif',fontSize:92,color:'#fff',textShadow:SOMBRA}}>Começa a tua vida.</div>
  <div style={{display:'inline-block',marginTop:20,opacity:k(6),transform:`scale(${(.7+.3*k(6))*pulsa})`,background:`linear-gradient(180deg,${COR.amar},${COR.laranja})`,borderRadius:90,padding:'24px 62px 28px',fontFamily:'Rubik',fontWeight:900,fontSize:74,letterSpacing:-2,color:'#1b0c00',boxShadow:`0 0 70px ${COR.laranja}88, 0 12px 30px rgba(0,0,0,.4)`}}>jogonabanda.com</div>
  <div style={{opacity:k(12),marginTop:24,fontFamily:'Rubik',fontWeight:700,fontSize:38,color:'#fff',textShadow:SOMBRA}}>Joga no telemóvel ou no computador</div></div></AbsoluteFill>};
export const Anuncio:React.FC=()=>{const f=useCurrentFrame(),{durationInFrames:D}=useVideoConfig(),a=A;
 return <AbsoluteFill style={{background:'#000'}}>
  {CE.map(c=><Sequence key={c.id} from={Math.round(c.a*30)} durationInFrames={Math.round(c.b*30)-Math.round(c.a*30)}><Plano c={c}/></Sequence>)}
  <AbsoluteFill style={{background:'radial-gradient(ellipse 78% 66% at 50% 46%,transparent 55%,rgba(0,0,0,.62) 118%)'}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(0,0,0,.42),transparent 22%,transparent 46%,rgba(0,0,0,.40) 62%,rgba(0,0,0,.30))'}}/>
  <AbsoluteFill style={{backgroundImage:`url(${staticFile('grao.png')})`,backgroundPosition:`${Math.floor(random('g'+f)*640)}px ${Math.floor(random('h'+f)*640)}px`,mixBlendMode:'overlay',opacity:.13}}/>
  <Em a={.1} b={a('a2').a}><Hora t="06:00"/></Em>
  <Em a={a('a3').a} b={a('a4').a}><Carimbo t="LEVADOS" y={380}/></Em>
  <Em a={a('a4').a} b={a('a5').a}><Carimbo t="LEVADA" y={400} r={7}/></Em>
  <Em a={a('b2').a} b={a('b3').a}><Carteira de={0} para={40000} ini={18} dur={28} leg="No bolso"/></Em>
  <Em a={a('b3').a} b={a('b4').a}><Selo t="Táxi" v="+ 2.500 Kz"/></Em>
  <Em a={a('b4').a} b={a('b2b').a}><Selo t="Obra" v="+ 4.000 Kz"/></Em>
  <Em a={a('b2b').a} b={a('b5').a}><Carteira de={46500} para={1250000} ini={2} dur={38} leg="Kwanza a kwanza"/></Em>
  <Em a={a('cif1').a} b={a('contrato').a}><Nome/></Em>
  <Em a={pal('L09','assinou.')+.35} b={a('e1').a}><Carimbo t="ASSINADO" y={360} r={-7}/></Em>
  <Em a={a('e1').a} b={a('e2').a}><Dia n={1}/></Em><Em a={a('e2').a} b={a('e3').a}><Dia n={2}/></Em><Em a={a('e3').a} b={a('e4').a}><Dia n={3}/></Em>
  <Em a={a('f1').a+.15} b={a('f2').a+.1}><Hora t="06:00" s="Dia 4" c={COR.verm}/></Em>
  <Em a={a('g1').a+.5} b={a('g3').a}><Carteira de={1250000} para={40000} ini={6} dur={40} leg="No bolso"/></Em>
  <Topo/><Legendas/><Aviso/>
  <Em a={a('logo').a} b={a('tel2').a}><Lema/></Em><Em a={a('cartao').a} b={T.dur}><Cartao/></Em>
  <AbsoluteFill style={{background:'#000',opacity:lin(f,D-7,D-1)}}/>
  <Audio src={staticFile('mistura.wav')}/>
 </AbsoluteFill>};
