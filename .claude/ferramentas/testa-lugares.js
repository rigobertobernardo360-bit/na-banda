#!/usr/bin/env node
// Prova dos lugares (nova/lugares.js): entrar e sair dez vezes, chamada, conduzir, segundo plano. Só numa cópia local, com o servidor cortado.
// Uso: node .claude/ferramentas/testa-lugares.js [vezes|vida]   (sem nada: as duas partes ao mesmo tempo, cerca de 1 minuto)
const { abre } = require('./jogo.js'), { LUG, CONTA, espera } = require('./mede-lugares.js');
const R = [], diz = (ok, t) => { R.push(ok); console.log((ok ? 'BEM    ' : 'FALHA  ') + t) };
const rua = async fraco => { const j = await abre({ w: 360, h: 740, teste: 'rua', fraco, antes: `(${CONTA})(true)` }); await espera(8000); await j.ev(() => { P.tour = P.bv = 1; $('cena').hidden || sair(); const r = V3.re.render; V3.re.render = function (...a) { __m.cena++; return r.apply(this, a) } }); await espera(1000); return j };
const ve = j => j.ev(() => ({ mode, cima: LGZ.estado.cima, n: __m.cena, mb: (__m.buf + __m.tex + __m.rb) / 1048576, x: car.x, y: car.y, kz: P.kz, dia: P.day, g: G?.kind }));
const heap = async j => { const c = await j.p.context().newCDPSession(j.p); await c.send('HeapProfiler.collectGarbage'); await c.send('Performance.enable'); const m = (await c.send('Performance.getMetrics')).metrics; await c.detach(); return m.find(q => q.name == 'JSHeapUsedSize').value / 1048576 };
const desenha = async (j, ms = 600) => { const a = (await ve(j)).n; await espera(ms); return (await ve(j)).n - a };
async function vezes() {
  const j = await rua(2);
  for (const k of ['mensagens', 'jogadores', 'mercado', 'menu', 'trailer', 'cinema']) {
    const a = await ve(j), h0 = []; let dorme = 1, acorda = 1;
    for (let i = 0; i < 10; i++) { await j.ev(LUG[k][1]); await espera(k == 'trailer' && !i ? 3200 : k == 'cinema' ? 600 : 450); if (['mensagens', 'jogadores', 'trailer'].includes(k) && await desenha(j, 200)) dorme = 0; await j.ev(LUG[k][2]); await espera(k == 'cinema' ? 500 : 150); await j.ev(() => { document.querySelectorAll('#nbor,#cnb').forEach(e => e.remove()); if (mode != 'play') mode == 'pause' ? play() : sair() }); await espera(200); if (!i || i == 9) h0.push(await heap(j)) }
    acorda = await desenha(j); const b = await ve(j);
    diz(dorme && acorda > 3, `${k}: dez vezes, dorme e acorda (${acorda} desenhos em 0,6 s)`);
    diz(Math.hypot(a.x - b.x, a.y - b.y) < 5 && a.dia == b.dia && a.kz == b.kz && b.mode == 'play', `${k}: mesmo sítio, dia e dinheiro`);
    diz(h0[1] - h0[0] < 2 && b.mb < a.mb + 8, `${k}: memória ${h0[0].toFixed(1)} -> ${h0[1].toFixed(1)} MB, gráfica ${a.mb.toFixed(0)} -> ${b.mb.toFixed(0)} MB`);
  }
  diz(!j.erros.length, 'sem erros ' + j.erros.slice(0, 3)); await j.fecha();
}
async function vida() {
  const j = await rua(4);
  // chamada a meio de um filme
  await j.ev(LUG.trailer[1]); await espera(3500); diz((await ve(j)).cima == 'ortv', 'trailer: a cidade dorme');
  await j.ev(() => { P.nl = 0; mensagem({ k: 'liga', de: 'x1', n: 'Amigo', b: 0, h: 0, i: 1 }) }); await espera(700);
  const cha = await j.ev(() => { const e = $('jgd') || $('cham') || document.querySelector('.chv'), c = e?.querySelector('button') || e, r = c?.getBoundingClientRect(), t = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { fase: CH?.fase, toca: !!SV.toq, id: e?.id, cl: e?.className, vis: !!t && (e.contains(t)), por: t?.id || t?.className } });
  diz(cha.fase == 'entra' && cha.toca, 'chamada a chegar no filme: toca ' + JSON.stringify(cha)); await j.p.screenshot({ path: require('os').tmpdir() + '/lugares-chamada.png' });
  await j.ev(() => { try { CH && fechaCH() } catch { } document.querySelector('#ortv .ortx')?.click() }); await espera(400); await j.ev(() => document.querySelectorAll('#nbor').forEach(e => e.remove())); diz(await desenha(j) > 3, 'sair do trailer: a cidade volta');
  // o que não pode parar com a cidade a dormir
  await j.ev(() => ulAbre()); await espera(600); const s0 = await j.ev(() => ({ gt: G.t, T, s: 0 })); await j.ev(() => { window.__n = 0; const q = save; window.__i = setInterval(() => __n++, 100) }); await espera(2000); const s1 = await j.ev(() => ({ T, n: __n })); await j.ev(() => clearInterval(__i));
  diz(Math.abs(s1.T - s0.T - 2) < .6, `relógio do motor continua: ${(s1.T - s0.T).toFixed(2)} s em 2 s`); await j.ev(() => $('uld')?.remove()); await espera(300);
  // a conduzir, abrir mensagens e voltar
  await j.ev(LUG.conduzir[1]); await espera(3000); const c0 = await ve(j); await j.ev(() => clearInterval(window.__anda)); await j.ev(LUG.mensagens[1]); await espera(1500); const c1 = await ve(j); diz(c1.cima == 'dm', 'mensagens a conduzir: a cidade dorme'); await j.ev(() => fechaDM()); await espera(300); const c2 = await ve(j);
  diz(await j.ev(() => !!G.dir) && Math.hypot(c2.x - c0.x, c2.y - c0.y) < 260, 'mensagens a conduzir: volta ao volante no mesmo sítio'); diz(await desenha(j) > 5, 'mensagens a conduzir: volta a desenhar');
  // segundo plano com um ecrã por cima
  const esc = v => j.p.evaluate(v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')) }, v);
  await j.ev(() => ulAbre()); await espera(500); await esc(true); await espera(700); await j.ev(() => $('uld')?.remove()); await espera(300); await esc(false); await espera(600); await j.ev(() => { if (mode == 'pause') play() }); await espera(300); diz(await desenha(j) > 5 && !(await ve(j)).cima, 'segundo plano: volta a desenhar');
  // trabalhos com ecrã próprio opaco: têm de andar ao ritmo normal
  for (const k of ['banca', 'mina']) { await j.ev(k => begin(k), k); await espera(1200); const q = () => j.ev(() => ({ t: G.t, bt: $('bt').textContent, c: LGZ.estado.cima, l: LGZ.lento() })), a = await q(); await espera(2200); const b = await q(); diz(!b.c && !b.l && (k != 'banca' || a.bt != b.bt), k + ': não adormece' + (k == 'banca' ? ', relógio ' + a.bt + ' -> ' + b.bt : '')) } await j.ev(() => begin('rua')); await espera(600);
  // entrar num caso e voltar
  await j.ev(() => begin('det')); await espera(2500); const d = await ve(j); diz(d.g == 'det' && await desenha(j) > 3, `caso: abre e desenha (gráfica ${d.mb.toFixed(0)} MB)`); await j.ev(() => begin('rua')); await espera(1500); diz(await desenha(j) > 3, `sair do caso: a cidade volta (${(await ve(j)).mb.toFixed(0)} MB)`);
  diz(!j.erros.length, 'sem erros ' + j.erros.slice(0, 3)); await j.fecha();
}
(async () => { const k = process.argv[2], F = { vezes, vida }; await Promise.all((k ? [F[k]] : [vezes, vida]).map(f => f().catch(e => diz(0, e.message.slice(0, 300))))); process.exit(R.every(Boolean) ? 0 : 1) })();
