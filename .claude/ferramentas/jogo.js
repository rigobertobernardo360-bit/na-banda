// Base comum: serve o jogo local e abre-o num navegador, com acesso às funções internas (só nesta cópia servida).
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '..', '..');
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.glb': 'model/gltf-binary', '.webmanifest': 'application/manifest+json' };
function serve(raiz = RAIZ) {
  return new Promise(ok => {
    const s = http.createServer((q, r) => {
      let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
      const f = path.join(raiz, u);
      if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' });
      if (u === '/index.html') {
        const h = fs.readFileSync(f, 'utf8'), a = '\nfunction vxTem(t)';
        if (!h.includes(a)) console.error('AVISO: não encontrei a âncora vxTem; os testes internos não vão funcionar');
        return r.end(h.replace(a, '\nwindow.__e=s=>eval(s);function vxTem(t)')
          .replace('t=G.fi.t,b=vh>vw?vh*.13:vh*.1', 't=G.fi.t,b=window.__semBarras?0:vh>vw?vh*.13:vh*.1'));   // vídeos sem barras pretas
      }
      fs.createReadStream(f).pipe(r);
    }).listen(0, '127.0.0.1', () => ok({ s, url: 'http://127.0.0.1:' + s.address().port + '/' }));
  });
}
// relógio controlado: congela o jogo e avança-o exactamente o tempo pedido
const RELOGIO = () => {
  const P = performance, n0 = P.now.bind(P), d0 = Date.now.bind(Date), st = setTimeout.bind(window), si = setInterval.bind(window), ct = clearTimeout.bind(window), raf = requestAnimationFrame.bind(window);
  const V = window.__v = { on: 0, t: 0, d: 0, R: [], L: new Map(), id: 1e9 };
  P.now = () => V.on ? V.t : n0(); Date.now = () => V.on ? V.d + V.t : d0();
  const corre = () => { const R = V.R; V.R = []; for (const [, f] of R) try { f(P.now()); } catch (e) { console.error(e); } };
  window.requestAnimationFrame = f => { V.R.push([++V.id, f]); if (!V.on && V.R.length === 1) raf(() => V.on || corre()); return V.id; };
  window.cancelAnimationFrame = i => { V.R = V.R.filter(q => q[0] !== i); };
  window.setTimeout = (f, m = 0, ...a) => { if (!V.on || typeof f !== 'function') return st(f, m, ...a); V.L.set(++V.id, { q: V.t + m, f, a }); return V.id; };
  window.setInterval = (f, m = 0, ...a) => { if (!V.on || typeof f !== 'function') return si(f, m, ...a); V.L.set(++V.id, { q: V.t + m, f, a, r: Math.max(m, 4) }); return V.id; };
  window.clearTimeout = window.clearInterval = i => { V.L.delete(i) || ct(i); };
  V.congela = () => { V.t = n0(); V.d = d0() - V.t; V.on = 1; };
  V.passo = ms => { const z = V.t + ms; for (const [i, l] of [...V.L]) if (l.q <= z) { l.r ? l.q += l.r : V.L.delete(i); try { l.f(...l.a); } catch (e) { console.error(e); } } V.t = z; corre(); };
};
async function abre({ w = 390, h = 844, dsf = 1, teste, relogio, fraco, antes } = {}) {   // fraco: telemóvel de toque com o processador N vezes mais lento; antes: função a correr antes do jogo
  const sv = await serve(), nav = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, locale: 'pt-PT', ...(fraco ? { hasTouch: true, isMobile: true } : {}) }), p = await ctx.newPage();
  if (fraco) await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: +fraco });
  if (antes) await p.addInitScript(antes);
  const erros = [], faltas = [];
  p.on('pageerror', e => erros.push(e.message));
  p.on('response', r => r.status() >= 400 && r.url().startsWith(sv.url) && faltas.push(r.url().slice(sv.url.length)));
  if (relogio) await p.addInitScript(RELOGIO);
  // nada sai desta máquina: um teste nunca pode aparecer como jogador no jogo verdadeiro
  await ctx.route(u => !u.href.startsWith(sv.url) && /^(http|ws)/.test(u.protocol), r => r.abort());
  await ctx.routeWebSocket(/.*/, w => w.close());
  await p.goto(sv.url, { waitUntil: 'domcontentloaded' });
  const ev = (f, a) => p.evaluate(([s, a]) => window.__e('(' + s + ')')(a), [f.toString(), a]);
  if (teste) {   // abre uma cena do modo de teste com um perfil fictício, só nesta cópia
    await p.waitForFunction(() => window.__e && window.__e('!!V3&&typeof cenT=="function"'), null, { timeout: 45000 });
    await ev(k => { TST = k; P = fix({ n: 'Detetive', b: 0, c: '#1673d1', pers: 'h1', bv: 1, tst: 1, kz: 2e6 }); Object.assign(P, { vida: true, vconc: 1, son: 'livre', mao: 7, pks: 5, ds: 1, chefe: 0 }); wake(); cenT(k)[3](); }, teste);
  }
  return { p, ev, erros, faltas, fecha: async () => { await nav.close(); sv.s.close(); } };
}
module.exports = { abre, serve, RAIZ };
