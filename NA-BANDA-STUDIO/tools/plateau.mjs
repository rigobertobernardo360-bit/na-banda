// Plateau de filmagem: mantem o jogo aberto e executa pedidos JS enviados por HTTP (so nesta maquina).
// node tools/plateau.mjs 7070 [save.json]  ;  curl --data-binary @plano.js 127.0.0.1:7070
import {abre,grava} from './jogo.mjs';import {createServer} from 'http';import {readFileSync} from 'fs';
const [porta=7070,sv]=process.argv.slice(2);let J=await abre({save:sv?JSON.parse(readFileSync(sv,'utf8')):null});
const CAM=()=>{const re=V3.re,r0=re.render.bind(re);window.__cam=null;re.render=(s,c)=>{const k=window.__cam;if(k&&c===V3.cm&&s===V3.sc){c.clearViewOffset();c.position.set(...k.p);c.up.set(k.r||0,1,0);c.fov=k.f||50;c.near=2;c.far=9000;c.lookAt(...k.l);c.updateProjectionMatrix();c.updateMatrixWorld()}r0(s,c)}};
const dorme=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<60;i++){await dorme(500);if(await J.ev("!!V3&&mode")) break}
await J.ev('('+CAM+')()');console.log('pronto');
const A=Object.getPrototypeOf(async()=>{}).constructor;
createServer((q,r)=>{let b='';q.on('data',d=>b+=d).on('end',async()=>{try{const x=await new A('J','ev','pg','grava','dorme',b)(J,J.ev,J.pg,o=>grava(J,o),dorme);r.end(JSON.stringify(x)+'\n')}catch(e){r.end('ERRO '+e.message.slice(0,600)+'\n')}})}).listen(+porta,'127.0.0.1');
