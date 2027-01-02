// Perfil de uma pessoa: um cartão pequeno com o que toda a gente já pode ver dela. Nunca dinheiro, contactos nem localização.
window.novaPerfil=C=>{const{h,svg,clean,toast,fotoP,mil,faz}=C,SV=()=>C.SV(),P=()=>C.P();
const ID=/^[0-9a-f]{12}$/,RV={t:0,d:{},w:null},INV=3e5;let A=null;
document.head.append(h('style',{},`
#pfp{position:fixed;inset:0;z-index:79;background:#10243d70;display:flex;align-items:flex-end;justify-content:center;font-family:Rubik,sans-serif;animation:pfpf .18s ease-out}
#pfp.sai{opacity:0;transition:opacity .15s}#pfp.sai .pflx{transform:translateY(24px);transition:transform .15s}
@keyframes pfpf{from{opacity:0}}@keyframes pfps{from{transform:translateY(40px)}}
#pfp .pflx{position:relative;width:calc(100% - 16px);max-width:420px;max-height:min(88%,640px);margin:0 8px max(10px,env(safe-area-inset-bottom));box-sizing:border-box;display:flex;flex-direction:column;background:linear-gradient(#e3f0ff,#eef6ff 130px);color:#10243d;border-radius:22px;box-shadow:0 14px 40px #10243d40;overflow:hidden;animation:pfps .22s cubic-bezier(.2,.8,.3,1)}
#pfp button{font-family:inherit;border:0;box-shadow:none;min-height:0;color:inherit;margin:0}
#pfp .pflt{flex:none;display:flex;align-items:center;gap:12px;padding:14px 50px 10px 14px}
#pfp .pflf{position:relative;flex:none;width:62px;height:62px;padding:0;border-radius:50%;background:#cfe2f8}
#pfp .pflf img,#pfp .pflf svg{width:62px;height:62px;border-radius:50%;object-fit:cover;object-position:top;border:2.5px solid #fff;box-sizing:border-box;display:block;box-shadow:0 2px 8px #10243d26}#pfp .pflf img.pfr{object-position:center}
#pfp .pflf i{position:absolute;right:2px;bottom:2px;width:13px;height:13px;border-radius:50%;background:#1fae5b;border:2.5px solid #fff;box-sizing:border-box}
#pfp .pfln{min-width:0;flex:1}#pfp .pfln h2{margin:0;font:700 17px/1.2 Rubik,sans-serif;color:#10243d;overflow-wrap:anywhere;letter-spacing:0}
#pfp .pfln p{margin:3px 0 0;font-size:12.5px;line-height:1.35;color:#45597a}#pfp .pfln p.on{color:#0b7a3c}
#pfp .pfls{display:flex;align-items:center;gap:6px;margin-top:5px}#pfp .pfls>span{display:inline-flex;align-items:center;gap:3px;background:#fff;border-radius:10px;padding:2px 8px;font-size:12px;font-weight:600;line-height:1.3}#pfp .pfls svg{margin:0!important;display:block!important}
#pfp .pflz{position:absolute;top:10px;right:10px;width:32px;height:32px;padding:0;border-radius:50%;background:#ffffffb8;font-size:20px;line-height:32px;color:#14407c;z-index:2}
#pfp .pfla{flex:none;display:flex;gap:6px;padding:0 14px 12px}
#pfp .pfla button{flex:1 1 0;min-width:0;height:50px;padding:6px 0 0;border-radius:13px;background:#ffffffc9;color:#14407c;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10.8px;letter-spacing:-.15px;font-weight:500;line-height:1.2;white-space:nowrap}
#pfp .pfla button.off{opacity:.45}#pfp .pfla button.p{background:#1259c0;color:#fff;flex-grow:1.35}#pfp .pfla.um button{flex-direction:row;justify-content:center;gap:7px;height:38px;padding:0;font-size:13.5px}
#pfp .pfla button:focus-visible,#pfp .pflb button:focus-visible{outline:2px solid #1259c0;outline-offset:1px}
#pfp .hni{width:20px;height:20px}
#pfp .pflc{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 14px 14px;scrollbar-width:none}
#pfp h3{margin:9px 2px 5px;font:700 13px/1.2 Rubik,sans-serif;color:#10243d}#pfp .pflc>section:first-child h3{margin-top:0}
#pfp h3{display:flex;justify-content:space-between;align-items:center}#pfp h3 button{padding:3px 10px;margin:-3px 0;border-radius:10px;background:#ffffffc9;color:#1259c0;font-size:12px;font-weight:600}#pfp .pflb{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
#pfp .pflb>*{grid-column:span 2;min-width:0;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;align-items:center;gap:1px 5px;text-align:center;background:#ffffffc9;border-radius:13px;padding:7px 4px 6px;box-sizing:border-box}
#pfp .pflb>.m{grid-column:span 3}#pfp .pflb>.l{grid-column:1/-1}
#pfp .pflb>:is(.m,.l){display:grid;grid-template-columns:auto 1fr;column-gap:9px;row-gap:0;justify-content:stretch;text-align:left;justify-items:start;align-content:center;align-items:center;padding:6px 10px}#pfp .pflb>:is(.m,.l) .hni{grid-row:1/3}
#pfp .pflb .hni{color:#2f6fc4}#pfp .pflb>:not(.m,.l)>.hni{width:16px;height:16px}#pfp .pflb>:not(.m,.l)>small{width:100%}#pfp .pflb>:not(.m,.l)>b{max-width:calc(100% - 22px)}#pfp .pflb b{font-size:13px;font-weight:600;line-height:1.25;max-width:100%;overflow-wrap:anywhere}#pfp .pflb small{font-size:11px;line-height:1.25;color:#45597a;max-width:100%}
#pfp .pflb button{cursor:pointer}#pfp .pflb button b::after{content:' ›';color:#2f6fc4}
#pfp .pflv{margin:8px 2px 0;font-size:12.5px;line-height:1.4;color:#45597a;text-align:center}
#pfp .pflm{position:absolute;right:14px;top:150px;z-index:3;width:216px;max-height:calc(100% - 20px);overflow:auto;box-sizing:border-box;background:#fff;border-radius:16px;padding:5px;box-shadow:0 10px 30px #10243d40;animation:pfpf .12s}
#pfp .pflm button{display:flex;align-items:center;gap:10px;width:100%;height:38px;padding:0 10px;border-radius:11px;background:none;font-size:13.5px;font-weight:500;text-align:left}#pfp .pflm button:active{background:#e8f2ff}#pfp .pflm .hni{width:18px;height:18px;color:#2f6fc4}#pfp .pflm .vm,#pfp .pflm .vm .hni{color:#b3261e}
#pfg{position:fixed;inset:0;z-index:99;background:#10243dc4;display:grid;place-items:center;animation:pfpf .15s}#pfg img{width:min(74vw,62vh,320px);height:min(74vw,62vh,320px);border-radius:50%;object-fit:cover;object-position:top;border:4px solid #fff;box-sizing:border-box;background:#cfe2f8}#pfg img.pfr{object-position:center}
@media(max-width:340px){#pfp .pfla{gap:4px;padding:0 10px 10px}#pfp .pfla button{font-size:10.5px}#pfp .pflc{padding:0 10px 12px}}
@media(orientation:landscape) and (max-height:480px){#pfp{align-items:center}#pfp .pflx{max-width:680px;max-height:calc(100% - 16px);margin:8px;display:grid;grid-template-columns:272px 1fr;grid-template-rows:auto 1fr;background:linear-gradient(90deg,#e3f0ff,#eef6ff 300px)}#pfp .pfla{align-self:start;display:grid;grid-template-columns:repeat(3,1fr)}#pfp .pfla.um{grid-template-columns:1fr}#pfp .pflc{grid-column:2;grid-row:1/3;padding:14px 50px 14px 2px}#pfp .pflt{padding-right:10px}#pfp .pflm{left:14px;right:auto;top:10px}}
@media(prefers-reduced-motion:reduce){#pfp,#pfp *,#pfg{animation:none!important}}`));
// desenhos que faltam na família de ícones do jogo
const IC={msg:0,tel:0,aceno:'<path d="M7.500 12.500L5.300 9a1.300 1.300 0 0 1 2.200-1.400l2.300 3.500M9.800 11.100L7.100 6.400a1.300 1.300 0 0 1 2.300-1.300l2.700 4.700M12.100 9.800L9.900 5.500a1.300 1.300 0 0 1 2.300-1.200l3.600 6.500.5-2.300a1.400 1.400 0 0 1 2.700.5l-.3 5.300a6 6 0 0 1-10.300 3.900L5 14.200a1.300 1.300 0 0 1 2-1.700"/><path d="M17 3.500a5 5 0 0 1 3.300 2.700M4.800 20.500a5.500 5.500 0 0 1-2.300-3"/>',
 din:'<rect x="2.500" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.800"/><path d="M6 9.500v5M18 9.500v5"/>',nao:'<circle cx="12" cy="12" r="9"/><path d="M5.700 5.700l12.600 12.600"/>',band:'<path d="M5.500 21V4M5.500 4.500h12l-2.500 4 2.500 4h-12"/>',cam:'<path d="M4 7.500h3.500L9 5h6l1.500 2.500H20a1.500 1.500 0 0 1 1.500 1.500v9a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 18V9A1.500 1.500 0 0 1 4 7.500z"/><circle cx="12" cy="13" r="3.700"/>'};
const ic=k=>IC[k]?(e=>{e.setAttribute('class','hni');e.setAttribute('aria-hidden','true');return e})(svg(IC[k],'0 0 24 24')):C.hnI(k);
// o que já é público noutros ecrãs do jogo: República, Mercado e Liga. Fica guardado 5 minutos
const pede=()=>{const T=C.TST();if(T||!SV().on||RV.w||Date.now()-RV.t<INV)return;const um=(k,o)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12e3);return fetch(C.API,{method:'POST',signal:c.signal,headers:{'content-type':'text/plain'},body:JSON.stringify({k:C.chave(),[k]:o})}).then(r=>r.json()).then(d=>{if(d?.id)RV.d[k]=d;else throw 0}).finally(()=>clearTimeout(t))};
 RV.w=Promise.allSettled([um('rp',{a:'ver'}),um('mc',{a:'lista'}),um('lg',{a:'ver'})]).then(l=>{RV.w=null;const ok=l.some(q=>q.status=='fulfilled');RV.t=ok?Date.now():Date.now()-INV+3e4;RV.er=ok?0:1;pinta()})};
// a profissão só vem de quem está online: o telefone lembra-se da última que viu
const PFK='bandaPfP',mem=()=>{try{return JSON.parse(C.LS(PFK)||'{}')||{}}catch{return{}}},lembra=()=>{const M=mem(),t=Math.round(Date.now()/6e4);for(const p of SV().peers)if(!p.ch&&p.em)M[p.by]=[p.em,t];const k=Object.keys(M);if(k.length>150)k.sort((a,b)=>M[a][1]-M[b][1]).slice(0,k.length-150).forEach(i=>delete M[i]);C.LS(PFK,JSON.stringify(M));return M};
const n1=(n,a,b)=>n==1?a:b,dt=(t,c)=>{const d=new Date(t);return d.getDate()+' '+['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'][d.getMonth()]+(c?'':' '+d.getFullYear())};
// junta tudo o que se sabe. Cada bloco é [ícone, texto, legenda, toque]
const junta=(id,q0)=>{const S=SV(),p=P(),eu=id==S.id,on=eu?null:S.peers.find(q=>q.by==id),z=C.nomeP(id),n=z&&(z.n!='Jogador'||!q0)?z.n:clean(q0?.n||z?.n||'',16)||'Jogador',f=x=>C.muM(pp)?x.replace(/o$/,'a'):x,D=RV.d,
 md=(S.md||[]).find(q=>q[0]==id),pp=(z?.pp&&z.pp!='eu'?z.pp:0)||q0?.pp||md?.[5]||'eu',b=z?.b||q0?.b||md?.[2]||'',gt=C.gtP(id),ul=(S.ul||[]).find(q=>q[0]==id),pa=eu?C.PA():on?.presence.pa,E=S.es||{},fi=[E.r,E.d,E.j].find(q=>q?.id==id)?.f||{},
 seen=eu||on?'online agora':ul?'visto '+C.vpFaz(ul[4]):gt?.dd!=null?C.vistoP(gt):'',no=(S.no||[]).filter(q=>q[2]==id).sort((a,b)=>b[0]-a[0]),nu=t=>C.hnHa?.(t)||faz(t);
 const F=[],K=[],B=[],N=[];
 // o que faz
 const em=eu?p.emp?.t:on?.em||'',ve=!em&&!on&&!eu&&mem()[id];if(em)F.push(['neg',em,'Profissão']);else if(ve)F.push(['neg',ve[0],'Visto '+faz(ve[1]*6e4)]);
 const R=D.rp;if(R){const m=Object.entries(R.m||{}).find(([,q])=>q.id==id&&q.ok);if(R.p?.id==id)F.push(['pol','Presidente','República da Banda',()=>vai(()=>C.rpAbre())]);else if(m)F.push(['pol',(C.RPT[m[0]]?.[0]||'Ministro'),'Cargo no Governo',()=>vai(()=>C.rpAbre())]);else if(R.e?.c?.some(q=>q.id==id))F.push(['pol',f('Candidato'),'A Presidente',()=>vai(()=>C.rpAbre())])}
 const Xs=no.filter(q=>q[1]=='fali').map(q=>q[5]),jaE=new Set();for(const q of no){const t={empx:['neg','Empresa'],firma:['casa','Construtora'],noite:['festa','Discoteca']}[q[1]];if(t&&!Xs.includes(q[5])&&!jaE.has(q[5])&&jaE.size<2){jaE.add(q[5]);F.push([t[0],clean(q[5],22),t[1]+' · '+nu(q[0])])}}
 if(fi.n&&!jaE.size)F.push(['neg',clean(fi.n,18),'Negócio']);
 const L=(D.mc?.l||[]).filter(q=>q.de==id&&C.mkNome(q.t,q.q)),es=L.find(q=>q.es)?.es;if(L.length)F.push(['merc',L.length+n1(L.length,' artigo',' artigos'),'À venda'+(es?' · ★'+String(es[0]).replace('.',','):''),()=>vai(()=>C.mk(L[0].i,L.length))]);
 const T=D.lg?.t||[],c=T.findIndex(q=>q.id==id);if(c>=0)F.push(['bola',clean(T[c].n,20),'Clube · '+(c+1)+'.º na liga']);else{const q=no.find(q=>q[1]=='clube');if(q)F.push(['bola',clean(q[5],20),'Clube'])}
 const V=C.FP();if(V?.ld?.id==id&&V.ld.ok)F.push(['mic','PodCast','Lidera esta semana']);else if(V?.s?.some(q=>q.id==id))F.push(['mic','PodCast','Vai ao palco']);
 // conquistas
 const k=S.dn?.[id]|0,ps=C.posD(id);if(k)K.push(['lupa',mil(k),n1(k,'caso resolvido','casos resolvidos')]);if(ps)K.push(['trofeu',ps+'.º','melhor detetive']);
 const o=C.podio().findIndex(q=>q.id==id);if(o>=0)K.push(['trofeu',(o+1)+'.º lugar','em pontos']);const tb=Object.keys(S.top||{}).find(t=>S.top[t]?.[0]==id);if(tb)K.push(['pol','N.º 1',C.artT('do',tb)]);
 const r=(S.rc?.l||[]).findIndex(q=>q[0]==id);if(r>=0)K.push(['coroa',(r+1)+'.º','dos mais ricos']);const j=(S.hr?.l||[]).findIndex(q=>q[0]==id);if(j>=0)K.push(['rel',(j+1)+'.º','a jogar mais']);
 if(S.slc?.[2]==id)K.push(['lupa','O Silêncio','descobriu primeiro']);if(S.hmc?.[2]==id)K.push(['lupa','O Homem...','descobriu primeiro']);
 const w=eu?p.wp:C.players().find(q=>q.id==id)?.wp;if(w>0)K.push(['hab',mil(w),n1(w,'ponto','pontos')]);
 if(C.seloA(id)&&!ps)K.push(['hab','Craque','da Banda']);if([E.r,E.d,E.j].some(q=>q?.id==id))K.push(['trofeu','Estátua','na Praça']);if(V?.s?.find(q=>q.id==id)?.pr)K.push(['mic','Prémio','no PodCast']);
 if(T[c]?.tt)K.push(['bola',T[c].tt,n1(T[c].tt,'liga ganha','ligas ganhas')]);if(T[c]?.v)K.push(['bola',T[c].v,n1(T[c].v,'vitória','vitórias')]);if(fi.g)K.push(['bola',mil(fi.g),n1(fi.g,'golo','golos')]);if(fi.t)K.push(['caixa',mil(fi.t),'entregas']);
 // na banda
 if(fi.p0)B.push(['dia',dt(fi.p0),'Joga desde']);else if(on?.nv)B.push(['novo',f('Novo'),'Acabou de chegar']);
 const ca=no.find(q=>q[1]=='casa'&&C.CASAS[q[5]]),cr=no.find(q=>(q[1]=='carro'||q[1]=='luxo')&&C.CARROS[q[5]]);if(ca)B.push(['casa',C.CASAS[ca[5]].n,'Comprou '+nu(ca[0])]);else if(fi.c)B.push(['casa',fi.c,n1(fi.c,'casa','casas')]);if(cr)B.push(['carro',C.CARROS[cr[5]].n,'Comprou '+nu(cr[0])]);else if(fi.a)B.push(['carro',fi.a,n1(fi.a,'carro','carros')]);
 if((eu?p.nq:on?.presence.nq)&&!C.namO(id))B.push(['cora','Livre','para namorar']);
 const G=eu?[]:Object.entries(C.GRS()).filter(([,g])=>g.m.some(q=>q[0]==id));if(G.length)B.push(['amigos',G.length==1?G[0][1].n:G.length+' grupos','Em comum',()=>G.length==1?vai(()=>C.abreDM(G[0][0])):toast(G.map(g=>g[1].n).join(', '))]);
 // entre os dois
 if(!eu){const nm=C.namO(id),l=C.CXM()[id]?.l||[];if(nm)N.push(['cora',nm.cas?'Casados':'A namorar',nm.d?'Desde '+dt(nm.d):'Os dois']);if(p.amr.some(a=>a.id==id))N.push(['amigos','Amigos','Nos contactos']);
  const pr=[...l].reverse().find(m=>/^(DEU|DIN)#/.test(m[1]));if(pr)N.push(['caixa',/^DIN/.test(pr[1])?'Dinheiro':clean(pr[1].slice(4),22),(pr[0]?'Você deu ':'Recebeu ')+faz(pr[2])]);
  let g=0,d=0,e=0;for(const m of l){const q=/^PPR#(\d{1,4})#([012])$/.exec(m[1]);if(!q)continue;const v=C.pptG(+q[2],q[1]%3)*(m[0]?1:-1);v>0?g++:v<0?d++:e++}if(g+d+e)N.push(['mao',g+' a '+d,'Desafios ganhos']);
  const tr=C.eqL().find(w=>w.rl==id),ct=(p.ktr||[]).find(q=>q.id==id);if(tr)N.push(['neg',C.KTF(tr.f),'Trabalha para si']);if(ct)N.push(['neg',C.KTF(ct.f),'Trabalha para '+(C.muM(pp)?'ela':'ele')]);
  const ms=l.filter(m=>m[1]!='🚫');if(ms.length&&l.length<200)N.push(['msg','Conversam','desde '+dt(ms[0][2],1)])}
 return{id,eu,on,n,b,pp,pa,seen,k,S:[['O que faz',F],['Conquistas',K],['Na banda',B],[eu?'':'Connosco',N]],bl:C.blocked().includes(id)}};
IC.mao='<path d="M7 11V7.500a1.700 1.700 0 0 1 3.400 0M10.400 10V6.300a1.700 1.700 0 0 1 3.400 0V10M13.800 10V7.300a1.700 1.700 0 0 1 3.400 0v5.200c0 4-2 7-5.700 7-3.500 0-5.700-2.300-5.700-5.500v-1.500A1.700 1.700 0 0 1 7.500 11h4.300a1.700 1.700 0 0 1 0 3.400H9.500"/>';
const fecha=()=>{const e=A?.e;if(!e)return;A=null;clearInterval(fecha.t);e.classList.add('sai');setTimeout(()=>e.remove(),150)},vai=f=>{fecha();document.getElementById('jgd')?.remove();f()};
// 3 colunas quando os textos cabem, senão 2; uma fila nunca fica com buracos
const grelha=l=>{const c=q=>String(q[1]).length>12||String(q[2]).length>22,r=[];let i=0;while(i<l.length){const s=l.length-i,t=l.slice(i,i+3);if(s==1){r.push('l');i++}else if(s==2||s==4||t.some(c)){r.push('m','m');i+=2}else{r.push('','','');i+=3}}return h('div',{class:'pflb'},...l.map((q,i)=>h(q[3]?'button':'div',{class:r[i],...(q[3]?{type:'button',onclick:q[3]}:{})},ic(q[0]),h('b',{},''+q[1]),h('small',{},q[2]))))};
const amplia=()=>{const m=A.e.querySelector('.pflf img');if(!m)return;const e=h('div',{id:'pfg',role:'dialog','aria-label':'Fotografia',onclick:()=>e.remove()},h('img',{src:m.src,alt:'Foto de '+A.z.n,class:m.classList.contains('pfr')?'pfr':''}));document.body.append(e)};
const menu=()=>{const X=A.e.querySelector('.pflx'),ja=X.querySelector('.pflm');if(ja)return ja.remove();const z=A.z,id=z.id,p=P(),am=p.amr.some(a=>a.id==id),op=(i,t,f,c)=>h('button',{type:'button',class:c||'',onclick:()=>{m.remove();f()}},ic(i),t),m=h('div',{class:'pflm',role:'menu'},
  z.on&&!z.bl?op('jogar','Jogar juntos',()=>vai(()=>C.hnRua(()=>C.jgMenu(id)))):null,z.on&&!z.bl?op('casa','Convidar para casa',()=>vai(()=>C.hnRua(()=>C.hzPede(id)))):null,
  z.bl?null:op('amigos',am?'Tirar dos contactos':'Guardar contacto',()=>{p.amr=am?p.amr.filter(a=>a.id!=id):[...p.amr,{id,n:z.n,b:z.b}].slice(-30);C.save();toast(am?'Tirado dos contactos':'Guardado nos contactos');pinta()}),
  z.bl?null:op('novo','Criar grupo',()=>vai(()=>C.novoG([id]))),A.e.querySelector('.pflf img.pfr')?op('cam',p.chefe?'Tirar esta foto':'Denunciar a foto',()=>vai(()=>C.pfVe(id,z.n))):null,
  op('band','Denunciar',()=>C.jgCaixa('Denunciar '+z.n+'?','O gestor vê a denúncia e as duas últimas mensagens que recebeu desta pessoa.',[['Denunciar',()=>{queixa(id,z.n);toast('Denúncia enviada ao gestor')},'r'],['Voltar',null,'b']]),'vm'),
  op('nao',z.bl?'Desbloquear':'Bloquear',()=>{if(z.bl){C.blocked(C.blocked().filter(q=>q!=id));toast('Desbloqueado');C.sinc();return pinta()}C.jgCaixa('Bloquear '+z.n+'?','Deixa de ver esta pessoa e de receber mensagens dela. Pode voltar atrás aqui no perfil.',[['Bloquear',()=>{C.blocked([...C.blocked(),id]);p.amr=p.amr.filter(a=>a.id!=id);C.save();if(document.getElementById('dm')&&C.cxA()==id)C.fechaDM();toast('Bloqueado');pinta()},'r'],['Voltar',null,'b']])},z.bl?'':'vm'));
 const B=A.e.querySelector('.pfla').getBoundingClientRect(),x=X.getBoundingClientRect();X.append(m);if(innerWidth<=innerHeight||innerHeight>480){const y=B.bottom-x.top-4;m.style.top=Math.max(10,Math.min(y,x.height-m.offsetHeight-10))+'px'}},
queixa=(id,n)=>C.envia('queixa',id,(C.CXM()[id]?.l||[]).filter(m=>!m[0]).slice(-2).map(m=>m[1]).join(' / ').slice(0,140)||'Perfil',{n});
const pinta=()=>{if(!A)return;const z=A.z=junta(A.id,A.q),s=JSON.stringify([z,C.seloA(z.id),C.bilD(z.id),RV.er,!!RV.w&&!RV.t,SV().on]);if(s==A.k)return;const pr=!A.k;A.k=s;const X=A.e.querySelector('.pflx'),sc=X.querySelector('.pflc')?.scrollTop||0,mn=X.querySelector('.pflm'),id=z.id,
  ac=(i,t,f,o)=>h('button',{type:'button',class:o||'','aria-label':t=='Olá'?'Cumprimentar':t=='Dinheiro'?'Enviar dinheiro':null,onclick:f},ic(i),t),v={id,n:z.n,b:z.b,pp:z.pp},fora=()=>toast(z.n+' não está online agora'),nm=C.namO(id),
  lin=[z.seen,z.b,z.pa&&z.pa!='ao'?C.PAIS[z.pa]?.em:''].filter(Boolean),sel=[z.k?h('span',{'aria-label':z.k+' assassinos apanhados'},C.estH(14),''+z.k):null,C.bilD(id)?h('span',{},C.bilH(15),f1(z.pp)):null,C.seloA(id)?h('span',{},C.seloH(14),'Craque'):null].filter(Boolean),
  bs=z.S.filter(q=>q[1].length);
 const foto=pr?null:X.querySelector('.pflf');
 X.replaceChildren(h('button',{type:'button',class:'pflz','aria-label':'Fechar',onclick:fecha},'×'),
  h('div',{class:'pflt'},foto?(foto.querySelector('i')?.remove(),z.on||z.eu?foto.append(h('i',{})):0,foto):h('button',{type:'button',class:'pflf','aria-label':'Ver a fotografia',onclick:amplia},fotoP(z.pp,id),z.on||z.eu?h('i',{}):null),h('div',{class:'pfln'},h('h2',{},z.n),h('p',{class:z.on||z.eu?'on':''},lin.join(' · ')||'Jogador da banda'),sel.length?h('div',{class:'pfls'},...sel):null)),
  z.eu?h('div',{class:'pfla um'},ac('cam','Editar foto',()=>vai(C.pfMenu),'p')):z.bl?h('div',{class:'pfla um'},ac('nao','Desbloquear',()=>{C.blocked(C.blocked().filter(q=>q!=id));toast('Desbloqueado');C.sinc();pinta()}),ac('mais','Mais',menu)):
  h('div',{class:'pfla'},ac('msg','Mensagem',()=>document.getElementById('dm')&&C.cxA()==id?vai(()=>0):vai(()=>C.abreDM(id,v)),'p'),ac('tel','Ligar',()=>z.on?vai(()=>{if(document.getElementById('dm'))C.fechaDM();C.ligar(id)}):fora(),z.on?'':'off'),
   ac('aceno','Olá',()=>{if(!SV().on)return toast('Sem ligação à internet');if(Date.now()-(A.ol||0)<6e4||Date.now()-(ola[id]||0)<6e4)return toast('Já cumprimentou. Espere pela resposta');ola[id]=Date.now();if(!C.CXM()[id])C.cxP(id,{n:z.n,b:z.b||'',pp:z.pp});C.escreveM(id,'Boas, '+z.n+'! 👋🏾');document.getElementById('dm')?.pinta?.();C.beep(784,.1);toast('Cumprimentou '+z.n+' 👋🏾')}),
   ac('din','Dinheiro',()=>vai(()=>P().chefe||C.TST()?C.darG(id):C.daK(id,v))),ac('casa','Visitar',()=>z.on?vai(()=>{if(document.getElementById('dm'))C.fechaDM();nm?.viv?C.fmPede(id,'hc'):C.hnRua(()=>C.irTer(id))}):fora(),z.on?'':'off'),ac('mais','Mais',menu)),
  h('div',{class:'pflc'},...(z.bl?[h('p',{class:'pflv'},'Bloqueou esta pessoa. Não recebe mensagens dela.')]:[!SV().on&&!C.TST()?h('p',{class:'pflv',style:'margin:0 0 8px'},'Sem ligação. É o que o telefone já sabe.'):null,...bs.map(([t,l])=>h('section',{},h('h3',{},t,l.length>6?h('button',{type:'button',onclick:()=>{A.ab={...A.ab,[t]:!A.ab?.[t]};A.k=' ';pinta()}},A.ab?.[t]?'Menos':'+'+(l.length-6)):null),grelha(l.length>6&&!A.ab?.[t]?l.slice(0,6):l))),
   RV.w&&!RV.t?h('p',{class:'pflv'},'A ver se há mais...'):!bs.length?h('p',{class:'pflv'},z.eu?'Ainda não há nada para mostrar. Jogue e este cartão enche-se.':'Ainda há pouco para contar. Diga olá!'):null,
   z.eu?h('p',{class:'pflv'},'É assim que os outros '+(C.muM(z.pp)?'a':'o')+' vêem.'):null])));
 if(mn)X.append(mn);X.querySelector('.pflc').scrollTop=sc},f1=pp=>C.muM(pp)?'A mais rica':'O mais rico',ola={};
return{fecha,abre(id,q){if(id=='eu')id=SV().id;if(!id||id!=SV().id&&!ID.test(id))return;document.getElementById('pfp')?.remove();clearInterval(fecha.t);C.stopKeys();const e=h('div',{id:'pfp',role:'dialog','aria-modal':'true','aria-label':'Perfil',onclick:v=>{if(v.target==e)fecha();else if(!v.target.closest('.pflm,.pfla'))e.querySelector('.pflm')?.remove()}},h('div',{class:'pflx'}));
 lembra();A={id,q,e,k:''};document.body.append(e);const S=SV();if(id!=S.id){C.vpFoi(id,'v');if(!S.peers.some(p=>p.by==id)&&!S.ul&&S.on){S.ulp=1;C.sinc()}}pede();pinta();fecha.t=setInterval(()=>A&&A.e.isConnected?pinta():clearInterval(fecha.t),1500)}}};
