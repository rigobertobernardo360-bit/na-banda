#!/usr/bin/env node
// Mede o preço de UM quadro da cidade, com o jogo congelado, e tira pares de imagens do mesmo instante com cada poupança ligada e desligada.
// Uso: node .claude/ferramentas/mede-conduzir.js [--parte=ruas|sombras|predios|letreiros|volante|tudo] [--sitios=bairro,marginal,cruzamento,predios,largo] [--horas=12,20] [--modos=pe,tras,dentro] [--fotos=pasta] [--anda=30] [--n=3]
// Telefone simulado 360x740, desenho por software: os milissegundos só servem para comparar. Objectos e triângulos são certos.
// Os interruptores vivem em window.nbLig (ver .claude/CONDUZIR.md): { ruas:0 } desliga a poupança das ruas; sem nada, está tudo ligado.
const fs = require('fs'), path = require('path'), { abre } = require('./jogo.js');
const SITIOS = { bairro: [540, 2340, 0], marginal: [1900, 260, 0], cruzamento: [1700, 1820, 0], predios: [2280, 1100, -1.57], largo: [2500, 2860, 3.14], nova: 'nova' };   // x, y, para onde se olha (Cidade Nova: --sitios=nova)
const ANTES = () => { // acaso sempre igual, para duas aberturas darem a mesma cidade
  let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; window.nbLig = {}; const P = Performance.prototype, n = P.now; window.__agora = () => n.call(performance);
};
const espera = ms => new Promise(r => setTimeout(r, ms));
// no máximo 2 navegadores ao mesmo tempo na máquina inteira (todas as cópias do repositório): os outros esperam na fila
const TRANCA = '/tmp/na-banda-navegador';
async function fila() {
  const lim = +process.env.NAVS || 2;
  for (;;) for (let i = 0; i < lim; i++) {
    const t = TRANCA + i;
    try { fs.writeFileSync(t, '' + process.pid, { flag: 'wx' }); const solta = () => { try { fs.unlinkSync(t) } catch { } }; process.on('exit', solta); return solta } catch { }
    try { process.kill(+fs.readFileSync(t, 'utf8'), 0) } catch (e) { if (e.code == 'ESRCH') try { fs.unlinkSync(t) } catch { } }
    await espera(700);
  }
}
// corre dentro do jogo. Alterna desligado/ligado no mesmo instante congelado, para o barulho da máquina cair igual nos dois lados
const PAR = async ({ parte, n, foto }) => {
  const nova = mode == 'nova', re = V3.re, g = re.getContext(), px = new Uint8Array(4), r0 = re.render; let sc, cm, inf, somb = 0;
  const cena = () => { if (!nova) return [V3.sc, V3.cm]; let m = null; re.render = function (s, c) { if (s.isScene && (!m || s.children.length > m[0].children.length)) m = [s, c]; return r0.call(re, s, c) }; UQ = 0; __v.passo(0); re.render = r0; return m };
  const lig = on => { window.nbLig = on == null ? {} : Object.fromEntries(['ruas', 'sombras', 'predios', 'letreiros', 'volante'].map(k => [k, parte == 'tudo' || parte == k ? +on : 0])); window.nbLigN = (window.nbLigN | 0) + 1; for (let i = 0; i < 3; i++) { UQ = 0; __v.passo(0) } [sc, cm] = cena() };
  const um = s => { re.shadowMap.needsUpdate = !!s; re.info.autoReset = false; re.info.reset(); const t = __agora(); r0.call(re, sc, cm); const js = __agora() - t; g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); inf = { ms: __agora() - t, js, c: re.info.render.calls, t: re.info.render.triangles }; re.info.autoReset = true; return inf };
  const S = [{ q: [], s: [] }, { q: [], s: [] }], F = [];
  for (let i = 0; i < n; i++) for (const on of [0, 1]) { lig(on); um(1); S[on].q.push(um(0)); S[on].s.push(um(1)); if (foto && !i) { um(1); F[on] = re.domElement.toDataURL('image/png') } }
  const pr = re.getPixelRatio(), sz = re.getSize(new THREE.Vector2()), V = [0, 1].map(on => { lig(on); re.setPixelRatio(.02); um(0); const a = um(0).ms, b = um(1).ms; re.setPixelRatio(pr); re.setSize(sz.x, sz.y, false); return [a, b] });
  const med = (L, k) => L.map(q => q[k]).sort((a, b) => a - b)[L.length >> 1], R = [0, 1].map(on => ({ ms: Math.round(med(S[on].q, 'ms')), ms_sombra: Math.round(med(S[on].s, 'ms')), sem_pontos: Math.round(V[on][0]), sem_pontos_sombra: Math.round(V[on][1]), chamadas: S[on].q[0].c, tri: S[on].q[0].t, tri_sombra: S[on].s[0].t - S[on].q[0].t, chamadas_sombra: S[on].s[0].c - S[on].q[0].c }));
  lig(null); return { R, F };
};
// a andar: conta tudo o que se desenha em n passos de 33 ms, com as sombras ao ritmo do jogo
const ANDA = ({ parte, n }) => {
  window.nbLig = Object.fromEntries(['ruas', 'sombras', 'predios', 'letreiros', 'volante'].map(k => [k, parte == 'nada' ? 0 : parte == 'tudo' || parte == k ? 1 : 0])); const re = V3.re, g = re.getContext(), px = new Uint8Array(4), r0 = re.render, sr = re.shadowMap.render; let ms = 0, c = 0, t = 0, so = 0, q = 0; const x0 = car.x, y0 = car.y;
  re.shadowMap.render = function (...a) { if (re.shadowMap.needsUpdate) so++; return sr.apply(this, a) };
  re.render = function (...a) { const b = __agora(); re.info.autoReset = false; re.info.reset(); const r = r0.apply(re, a); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); ms += __agora() - b; c += re.info.render.calls; t += re.info.render.triangles; re.info.autoReset = true; return r };
  try { for (let i = 0; i < n; i++) { keys.u = 1; __v.passo(33); q++ } } finally { re.render = r0; re.shadowMap.render = sr; keys.u = 0 }
  return { ms_quadro: Math.round(ms / q), chamadas: Math.round(c / q), tri: Math.round(t / q), sombras_refeitas: so, quadros: q, andou: Math.round(Math.hypot(car.x - x0, car.y - y0)) };
};
const MUNDO = () => ({ x: car.x | 0, y: car.y | 0, a: +car.a.toFixed(2), sp: car.sp | 0, mode, gq: GQ, pr: V3.re.getPixelRatio() });
// põe o jogo num sítio, a uma hora e num modo, e congela-o. gq 1 = telefone normal
const MONTA = ({ s, hora, modo, gq = 1 }) => {
  window.nbLig = {};
  psoMede = () => { }; gqm = true; NBP = 0; RZ = 0; if (GQ != gq) { GQ = gq; V3.qualidade() }
  window.nbHr = hora; P.tour = P.bv = 1; $('jgd')?.remove(); if (!$('cena').hidden) sair();
  P.carro = 'uso'; if (G.dir && modo == 'pe') { saiCarro() } G.est = null;
  Object.assign(car, { x: s[0], y: s[1], a: s[2], sp: 0, vx: 0, vy: 0, st: 0 }); if (modo != 'pe' && !G.dir) entraCarro();
  Object.assign(car, { x: s[0], y: s[1], a: s[2], sp: 0 }); view = modo == 'dentro' ? 2 : 1; snap3 = true;
};
async function monta(j, o) { if (o.s == 'nova') { if (await j.ev(() => mode != 'nova')) { await j.p.evaluate(() => { if (!__v.on) return; __v.on = 0; const R = __v.R; __v.R = []; for (const q of R) requestAnimationFrame(q[1]) }); await j.ev(() => { Object.assign(P.pr, paT, { dia: P.day }); cidadeN('carro') }); await j.p.waitForFunction(() => window.__e('!!NVA?.S'), null, { timeout: 40000 }); await espera(4000); await j.ev(() => { __v.congela(); for (let i = 0; i < 6; i++) __v.passo(33) }) } o = { ...o, nova: 1 } }
  if (!o.nova) await j.ev(MONTA, o); await j.p.evaluate(async n => { if (!__v.on) __v.congela(); const re = __e('V3.re'), r = re.render; for (let i = 0; i < n; i++) { re.render = i < n - 3 ? () => { } : r; __v.passo(33); if (i % 8 == 7) await new Promise(r => { const c = new MessageChannel; c.port1.onmessage = r; c.port2.postMessage(0) }) } re.render = r }, o.passos || 24) }
async function abreRua() {
  const j = await abre({ w: 360, h: 740, dsf: 2, teste: 'rua', fraco: 1, relogio: true, antes: `window.nbHr=12;(${ANTES})()` });
  await j.p.waitForTimeout(9000); return j; // as fotografias das paredes, as árvores e os carros carregam aos poucos
}
// quanto mudam duas imagens: % de pontos com diferença que se possa notar (mais de 12 em 255) e a maior diferença
async function difere(j, a, b) { return j.p.evaluate(async ([a, b]) => { const le = u => new Promise(r => { const i = new Image; i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); r(g.getImageData(0, 0, i.width, i.height).data) }; i.src = u }), [A, B] = [await le(a), await le(b)]; let n = 0, m = 0; for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d > 12) n++; if (d > m) m = d } return { mudou: +(n / A.length * 400).toFixed(3), maior: m } }, [a, b]) }
module.exports = { abre, ANTES, PAR, ANDA, MUNDO, MONTA, SITIOS, espera, fila, monta, abreRua, difere };
if (require.main === module) (async () => {
  const A = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('='))), lista = (k, d) => (A[k] || d).split(',');
  const parte = A.parte || 'tudo', pasta = A.fotos, solta = await fila(), t0 = Date.now(), j = await abreRua(); if (pasta) fs.mkdirSync(pasta, { recursive: true });
  const guarda = (n, u) => fs.writeFileSync(path.join(pasta, n + '.png'), Buffer.from(u.split(',')[1], 'base64'));
  try {
    for (const s of lista('sitios', 'bairro')) for (const h of lista('horas', '12')) for (const m of lista('modos', 'tras')) {
      await monta(j, { s: SITIOS[s], hora: +h, modo: m, gq: +(A.gq || 1) }); const nome = `${s}-${h}h-${m}`, r = await j.ev(PAR, { parte, n: +(A.n || 3), foto: 1 }), d = await difere(j, ...r.F);
      console.log(JSON.stringify({ nome, parte, desligado: r.R[0], ligado: r.R[1], imagem: d })); if (pasta) { guarda(nome + '-0', r.F[0]); guarda(nome + '-1', r.F[1]) }
      if (A.anda && s != 'nova') for (const p of ['nada', parte]) { await monta(j, { s: SITIOS[s], hora: +h, modo: m, gq: +(A.gq || 1) }); console.log(JSON.stringify({ nome, a_andar: p, ...await j.ev(ANDA, { parte: p, n: +A.anda }) })) }
    }
    console.log(j.erros.length ? 'ERROS: ' + [...new Set(j.erros)].join(' | ') : 'sem erros', Math.round((Date.now() - t0) / 1000) + 's');
  } finally { await j.fecha(); solta() }
})().catch(e => { console.error(e); process.exit(1) });
