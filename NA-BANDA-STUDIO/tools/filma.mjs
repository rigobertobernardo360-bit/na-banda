// Filma a lista de planos de um projecto. node tools/filma.mjs projects/001-a-chamada [ids|todos] [--prova]  (--prova = 3 fotogramas pequenos por plano)
import {abre,grava} from './jogo.mjs';import {readFileSync,mkdirSync,existsSync,writeFileSync} from 'fs';
const [pj,ids='todos',mod]=process.argv.slice(2),src=readFileSync(pj+'/planos.js','utf8'),out=pj+'/clips';mkdirSync(out,{recursive:true});
const J=await abre({esc:mod?1:2,h:960,w:540,log:!!process.env.LOG}),dorme=ms=>new Promise(r=>setTimeout(r,ms)),{pg,ev}=J;
for(let i=0;i<90;i++){await dorme(400);if(await ev("!!V3&&mode"))break}
await new (Object.getPrototypeOf(async()=>{}).constructor)('J','ev','pg',readFileSync(new URL('./abertura.js',import.meta.url),'utf8').replace(/await import\('fs'\)/g,'null'))(J,ev,pg);
await pg.evaluate(()=>{const r=window.__ev('V3.re'),r0=r.render.bind(r);r.render=(s,c)=>{window.__n=(window.__n||0)+1;const k=window.__cam;if(k&&c===window.__ev('V3.cm')&&s===window.__ev('V3.sc')){c.clearViewOffset();c.position.set(...k.p);c.up.set(k.r||0,1,0);c.fov=k.f||50;c.near=2;c.far=9000;c.lookAt(...k.l);c.updateProjectionMatrix();c.updateMatrixWorld()}return r0(s,c)}});
await ev(`(()=>{${src.replace(/^const PL=/m,'window.PL=')};window.__prep=id=>{const o=PL[id];__limpa();__cam=null;for(const k of'udlr')keys[k]=false;o.festa?__agora():__hora(10);__luz=o.luz;eval(o.prep)};window.__arma=id=>{const o=PL[id];__limpa();eval(o.prep);__J={x:car.x,y:car.y,a:car.a};(o.carros||[]).forEach(q=>__car(q[0],q[1],0,0,0));if(o.tecla)keys[o.tecla]=true;const c=(i,x,y,a)=>{const g=__X[i];g.position.set(x,0,y);g.rotation.y=-a};let sx;window.__pl=(i,t)=>{o.mov&&o.mov(t,c);if(o.tecla){__J.x=car.x;__J.y+=(car.y-__J.y)*.25}window.__cam=o.cam(Math.min(1,t/o.s))};__pl(0,0)}})()`);
// carrega primeiro os modelos 3D de todos os carros usados
await ev(`for(const k of new Set(Object.values(PL).flatMap(o=>(o.carros||[]).map(q=>q.join())))){const[a,b]=k.split(',');__car(a,b,car.x+60,car.y+60,0)}`);for(let k=0;k<14;k++){await pg.evaluate(()=>{for(let i=0;i<2;i++)window.__rel.passo(60)});await dorme(400)}
globalThis.TAM='1080:1920';const L=ids=='todos'?await ev('Object.keys(PL)'):ids.split(',');
for(const id of L){const f=`${out}/${id}.mp4`;if(!mod&&existsSync(f))continue;const t0=Date.now();
 await ev(`__prep('${id}')`);for(let k=0;k<4;k++){await pg.evaluate(()=>{for(let i=0;i<8;i++)window.__rel.passo(50)});await dorme(250)}
 await ev(`__arma('${id}')`);const s=await ev(`PL['${id}'].s`);await pg.evaluate(()=>{for(let i=0;i<4;i++){window.__ev('__pl')(0,0);window.__rel.passo(33)}});
 if(mod){for(const [n,u] of[[0,0],[1,.5],[2,1]]){if(n)await pg.evaluate(([a,b])=>{for(let i=a;i<b;i++){window.__ev('__pl')(i,i/8);window.__rel.passo(125)}},[Math.round((u-.5)*s*8),Math.round(u*s*8)]);
   writeFileSync(`${out}/${id}-${n}.jpg`,Buffer.from(await pg.evaluate(()=>{window.__rel.passo(40);return document.getElementById('g').toDataURL('image/jpeg',.85).split(',')[1]}),'base64'))}}
 else await grava(J,{out:f,seg:s,antes:'__pl'});
 console.log(id,((Date.now()-t0)/1e3).toFixed(0)+'s')}
await J.fecha();process.exit(0);
