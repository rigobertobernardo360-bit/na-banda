// prepara o jogo para filmar: jogador com vida feita, luz controlavel, interface escondida
await ev("P=fix({n:'Beto',b:0,dif:1,pers:'eu',rc:null,bv:0,dd:hojeS(),ds:1,wk:week()});P.vida=true;P.home='mansao';P.casas={ao:'mansao'};P.tst=0;P.bv=9e9;const n0=V3.noite;V3.noite=(m,d)=>n0(window.__luz?frLZ[window.__luz]:m,d);window.__luz='';ULTR=1;GQ=2;RZ=0;gqm=true;V3.qualidade();V3.re.setPixelRatio(devicePixelRatio);V3.re.setPixelRatio=()=>{};begin('rua')");
await pg.addStyleTag({content:'body>*:not(#g){visibility:hidden!important}#g{visibility:visible!important}'});
// fotografia de prova: avanca n passos do relogio virtual e guarda o canvas
globalThis.anda=(n=8,ms=40)=>pg.evaluate(([n,ms])=>{for(let i=0;i<n;i++)window.__rel.passo(ms)},[n,ms]);
globalThis.foto=async(nome,cam,luz,n=6,pre='')=>{await pg.evaluate(([c,l,p])=>{window.__cam=c;window.__luz=l||'';if(p)window.__ev(p)},[cam,luz,pre]);await anda(n);await dorme(150);
 const b=await pg.evaluate(()=>{window.__rel.passo(33);const g=document.getElementById('g'),c=document.createElement('canvas');c.width=540;c.height=960;c.getContext('2d').drawImage(g,0,0,540,960);return c.toDataURL('image/jpeg',.88).split(',')[1]});(await import('fs')).writeFileSync(nome,Buffer.from(b,'base64'));return 1};
// objectos extra, mantidos na cena mesmo depois da limpeza do jogo
await ev(`(()=>{window.__X=[];window.__car=(k,c,x,z,a)=>{const g=V3.get('zz'+__X.length,k,c);V3.sc.add(g);__X.push(g);g.P=[x,z,a];g.visible=true;g.position.set(x,0,z);g.rotation.y=-a;return g};window.__limpa=()=>{for(const g of __X)V3.sc.remove(g);__X=[]};
const r=V3.re.render.bind(V3.re);V3.re.render=(s,c)=>{if(s===V3.sc)for(const g of __X){if(g.parent!==V3.sc)V3.sc.add(g);g.visible=true}return r(s,c)}})()`);
await pg.evaluate(()=>window.__rel.manual());await anda(5);return await ev("[mode,G.kind,car.x,car.y]")
