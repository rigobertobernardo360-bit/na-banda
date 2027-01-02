#!/usr/bin/env node
// Mede quanto trabalho o jogo dá ao telefone em cada lugar. Só numa cópia local, com o servidor cortado.
// Uso: node .claude/ferramentas/mede-lugares.js [lugar...]   Ex.: node .claude/ferramentas/mede-lugares.js parado menu   (com SEM=1 à frente: gestor de lugares desligado, para comparar)
// Telefone simulado: 360x740, toque, processador 4x mais lento. A placa gráfica é fingida (conta, não pinta): mede-se o trabalho do processador e a memória pedida.
const { abre } = require('./jogo.js');
const CONTA = mudo => {
  const M = window.__m = { cena: 0, pecas: 0, tempos: 0, rede: 0, buf: 0, tex: 0, rb: 0 };
  const si = setInterval, st = setTimeout;
  window.setInterval = (f, t, ...a) => si(typeof f == 'function' ? (...b) => { M.tempos++; return f(...b) } : f, t, ...a);
  window.setTimeout = (f, t, ...a) => st(typeof f == 'function' ? (...b) => { M.tempos++; return f(...b) } : f, t, ...a);
  const ft = window.fetch; window.fetch = (...a) => { if (/api\//.test(a[0]?.url || a[0])) M.rede++; return ft(...a) };
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (!C) continue; const P = C.prototype, lig = {}, tam = new WeakMap(), poe = (o, v, k) => { if (!o) return; M[k] += v - (tam.get(o) || 0); tam.set(o, v) };
    const T = { b: {}, t: {}, u: 0, r: null };
    const w = (n, f, antes) => { const o = P[n]; if (o) P[n] = function (...a) { if (antes) antes.apply(this, a); const r = f === 0 ? undefined : o.apply(this, a); if (f) f.apply(this, a); return r } };
    w('bindBuffer', (t, b) => { T.b[t] = b }); w('bindVertexArray', () => { T.b[34963] = null });
    w('bufferData', (t, d) => poe(T.b[t], typeof d == 'number' ? d : d?.byteLength || 0, 'buf')); w('deleteBuffer', b => poe(b, 0, 'buf'));
    w('activeTexture', u => { T.u = u }); w('bindTexture', (t, b) => { T.t[T.u + '-' + t] = b });
    const face = t => t >= 34069 && t <= 34074 ? 34067 : t, tx = function (t, l, ...a) { if (l) return; const b = T.t[T.u + '-' + face(t)], im = a.length > 5 ? { w: a[1], h: a[2] } : { w: a[3]?.videoWidth || a[3]?.width || 0, h: a[3]?.videoHeight || a[3]?.height || 0 }; poe(b, im.w * im.h * 4 * (t == face(t) ? 1 : 6), 'tex') };
    w('texImage2D', tx); w('texStorage2D', (t, n, f, x, y) => poe(T.t[T.u + '-' + t], x * y * 4, 'tex')); w('generateMipmap', t => { const b = T.t[T.u + '-' + t]; b && poe(b, (tam.get(b) || 0) * 4 / 3, 'tex') }); w('deleteTexture', b => poe(b, 0, 'tex'));
    w('bindRenderbuffer', (t, b) => { T.r = b }); w('renderbufferStorage', (t, f, x, y) => poe(T.r, x * y * 4, 'rb')); w('renderbufferStorageMultisample', (t, n, f, x, y) => poe(T.r, x * y * 4 * n, 'rb')); w('deleteRenderbuffer', b => poe(b, 0, 'rb'));
    for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) w(n, mudo ? 0 : undefined, () => { M.pecas++ });
  }
};
const espera = ms => new Promise(r => setTimeout(r, ms));
const MSG = () => { CXM.t1 = { n: 'Teste', b: 0, pp: 'h1', m: [] }; for (let i = 0; i < 20; i++) CXM.t1.m.push([i % 2, 'Mensagem de teste ' + i, Date.now() - i * 6e4, 1]); abreDM('t1', { n: 'Teste', b: 0, pp: 'h1' }) };
// cada lugar: [cena de teste, como se entra, como se sai, segundos a assentar]
const LUG = {
  parado: ['rua', null, null, 11],
  conduzir: ['rua', () => { P.carro = P.carro || Object.keys(CARROS)[0]; entraCarro(); window.__anda = setInterval(() => { keys.u = 1; keys.r = Date.now() % 9000 > 8300 ? 1 : 0 }, 200) }, () => { clearInterval(window.__anda); for (const k in keys) keys[k] = 0; saiCarro() }, 3],
  menu: ['rua', () => pause(), () => play(), 20],
  mensagens: ['rua', MSG, () => fechaDM(), 3],
  jogadores: ['rua', () => ulAbre(), () => $('uld')?.remove(), 3],
  mercado: ['rua', () => { TST = ''; mkAbre(); TST = 'rua' }, () => mkFecha(), 3],
  cinema: ['rua', async () => { TST = ''; try { await cnLer(); CNK.c.meu = () => null } catch { } await cnEntra(); TST = 'rua' }, () => CNS?.fim(), 6],
  trailer: ['rua', async () => { await orLer(); NBK.o.trailer('cem') }, () => document.querySelector('#ortv .ortx')?.click(), 4],
  filme: ['rua', async () => { window.nbFilme = 1; await orLer(); NBK.o.corre('cem', 1, '') }, null, 8],
  caso: ['sk0', null, null, 10],
  casodarua: ['rua', () => begin('det'), null, 8],
  investigar: ['manha', null, null, 12],
};
const METR = async c => Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
async function mede(k, { seg = 6, mudo = true } = {}) {
  const [cena, entra, , assenta] = LUG[k], j = await abre({ w: 360, h: 740, dsf: 2, teste: cena, fraco: 4, antes: `window.nbSemLugares=${process.env.SEM ? 1 : 0};(${CONTA})(${mudo})` });
  try {
    await espera(9000); await j.ev(() => { if (!V3.__c) { V3.__c = 1; const r = V3.re.render; V3.re.render = function (...a) { __m.cena++; return r.apply(this, a) } } });
    if (cena == 'rua') await j.ev(() => { P.tour = P.bv = 1; $('jgd')?.remove(); if (!$('cena').hidden) sair(); });
    if (entra) await j.ev(entra); await espera(assenta * 1000);
    const c = await j.p.context().newCDPSession(j.p); await c.send('Performance.enable'); await c.send('HeapProfiler.collectGarbage');
    const a = await METR(c), m0 = await j.p.evaluate(() => ({ ...__m })); await espera(seg * 1000); const b = await METR(c), m1 = await j.p.evaluate(() => ({ ...__m })), s = b.Timestamp - a.Timestamp;
    const est = await j.ev(() => mode + (G?.dir ? '+carro' : '') + (G?.fi ? '+filme' : '') + (VDA ? '+sala' : '') + ' v' + Math.round(car.sp || 0));
    const mb = v => +(v / 1048576).toFixed(1), ps = q => +((m1[q] - m0[q]) / s).toFixed(1);
    return { lugar: k, desenhos_s: ps('cena'), pecas_s: Math.round(ps('pecas')), trabalho_ms_s: Math.round((b.TaskDuration - a.TaskDuration) / s * 1000), conta_ms_s: Math.round((b.ScriptDuration - a.ScriptDuration) / s * 1000), rede_s: +ps('rede'), temporizadores_s: ps('tempos'), heap_MB: mb(a.JSHeapUsedSize), grafica_MB: mb(m1.buf + m1.tex + m1.rb), est, erros: [...new Set(j.erros)].slice(0, 3).join(' | ') };
  } finally { await j.fecha() }
}
module.exports = { mede, LUG, CONTA, espera };
if (require.main === module) (async () => {
  const L = process.argv.slice(2), F = L.length ? L : Object.keys(LUG), R = [], um = async () => { let k; while (k = F.shift()) { let r; try { r = await mede(k) } catch (e) { r = { lugar: k, erros: e.message.split('\n')[0] } } R.push(r); console.log(JSON.stringify(r)) } };
  await Promise.all([um(), um()]); // dois navegadores de cada vez: chega para ser rápido sem um estragar a medida do outro
})();
