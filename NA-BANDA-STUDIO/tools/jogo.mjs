// Abre o jogo REAL (o index.html deste repositorio) num Chromium sem janela, com relogio virtual:
// cada fotograma avanca exactamente 1/fps, por isso a gravacao nunca engasga, por mais lento que o computador seja.
import {createServer} from 'http';import {readFileSync,existsSync,mkdirSync} from 'fs';import {createRequire} from 'module';import {extname,join,resolve} from 'path';import {spawn} from 'child_process';
const require=createRequire(import.meta.url);let pw;try{pw=require('playwright')}catch{pw=createRequire('/opt/node22/lib/node_modules/')('playwright')}
const RAIZ=resolve(new URL('../../',import.meta.url).pathname);
const MT={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.mp4':'video/mp4','.json':'application/json','.bin':'application/octet-stream'};
export async function abre({w=540,h=960,esc=2,save=null,log=false}={}){
 const sv=createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p=='/')p='/index.html';const f=join(RAIZ,p);if(p=='/festa.json'||!f.startsWith(RAIZ)||!existsSync(f)){r.writeHead(404);return r.end()}
  let b=readFileSync(f);if(p=='/index.html'){const s=b.toString(),i=s.lastIndexOf('}</script>');b=s.slice(0,i)+';window.__ev=s=>eval(s);'+s.slice(i)}
  r.writeHead(200,{'content-type':MT[extname(f)]||'text/plain'});r.end(b)});
 await new Promise(k=>sv.listen(0,'127.0.0.1',k));
 const br=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']});
 const pg=await br.newPage({viewport:{width:w,height:h},deviceScaleFactor:esc,locale:'pt-PT',timezoneId:'Africa/Luanda'});
 if(log)pg.on('console',m=>console.log('  [jogo]',m.text().slice(0,200)));pg.on('pageerror',e=>log&&console.log('  [erro]',e.message.slice(0,200)));
 // so o servidor local: a gravacao nunca fala com o servidor dos jogadores
 await pg.route(u=>u.hostname!='127.0.0.1',r=>/(^|\.)(googleapis|gstatic)\.com$/.test(new URL(r.request().url()).hostname)?r.continue():r.abort());
 await pg.addInitScript(save=>{if(save&&!localStorage.banda)localStorage.banda=JSON.stringify(save);
  const D0=Date;let dO=0;window.Date=class extends D0{constructor(...a){if(a.length)super(...a);else super(D0.now()+dO)}static now(){return D0.now()+dO}};window.__hora=h=>{dO=Date.UTC(2027,2,16,h-1)-D0.now()}; // dia normal (sem festas de calendario), hora de Luanda
  window.__hora(10);
  window.__agora=()=>{dO=0}; // data verdadeira (com as festas do dia)
  let t=0,q=[],id=0,man=false;const p0=performance.now.bind(performance),r0=window.requestAnimationFrame.bind(window);let off=0;
  performance.now=()=>man?t:p0();window.requestAnimationFrame=f=>{q.push([++id,f]);if(!man)r0(solta);return id};window.cancelAnimationFrame=i=>{q=q.filter(a=>a[0]!=i)};
  const solta=()=>{if(man)return;const l=q;q=[];const n=p0();l.forEach(a=>a[1](n))};
  window.__rel={manual(){t=p0();man=true},passo(ms){t+=ms;const l=q;q=[];for(const a of l)try{a[1](t)}catch(e){console.error(e)}}}},save);
 await pg.goto('http://127.0.0.1:'+sv.address().port+'/',{waitUntil:'load'});
 const ev=s=>pg.evaluate(s=>{const r=window.__ev(s);return r===undefined||typeof r=='function'?null:r&&typeof r=='object'?JSON.parse(JSON.stringify(r,(k,v)=>typeof v=='function'?undefined:v)):r},s);
 return{pg,br,ev,fecha:async()=>{await br.close();sv.close()}};
}
// grava: um MP4 quase sem perdas a partir do canvas 3D (limpo) ou do ecra inteiro (com a interface do jogo)
export async function grava(J,{out,seg,fps=30,hud=false,antes=null,sub=1}){
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',''+fps,'-i','-','-vf','scale='+(hud||!globalThis.TAM?'trunc(iw/2)*2:trunc(ih/2)*2':globalThis.TAM),'-c:v','libx264','-crf','12','-preset','veryfast','-pix_fmt','yuv420p',out]);ff.stderr.on('data',d=>console.log(''+d));
 const N=Math.round(seg*fps);
 for(let i=0;i<N;i++){let b;
  if(hud){await J.pg.evaluate(([i,ms,a,s])=>{for(let k=0;k<s;k++){if(a)window.__ev(a)(i+k/s,(i+k/s)*ms/1000);window.__rel.passo(ms/s)}},[i,1000/fps,antes,sub]);b=await J.pg.screenshot({type:'jpeg',quality:96})}
  else b=Buffer.from(await J.pg.evaluate(([i,ms,a,s])=>{for(let k=0;k<s;k++){if(a)window.__ev(a)(i+k/s,(i+k/s)*ms/1000);const n=window.__n;window.__rel.passo(ms/s);if(k==s-1&&n!==undefined&&window.__n==n){window.__salt=(window.__salt||0)+1;window.__ev('V3.re.render(V3.sc,V3.cm)')}}return document.getElementById('g').toDataURL('image/jpeg',.96).split(',')[1]},[i,1000/fps,antes,sub]),'base64');
  if(!ff.stdin.write(b))await new Promise(k=>ff.stdin.once('drain',k))}
 ff.stdin.end();await new Promise(k=>ff.on('close',k));
}
