#!/usr/bin/env node
// Verificação diária do Na Banda. Só lê e mede: não publica, não entra no jogo verdadeiro, não altera nada.
// Uso: node .claude/ferramentas/verifica.js   (cerca de 1 minuto; sai com 1 se houver falhas)
const fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const { abre, RAIZ } = require('./jogo.js');
const SITIOS = ['https://jogonabanda.com/', 'https://na-banda.nabanda.workers.dev/', 'https://rigobertobernardo360-bit.github.io/na-banda/', 'https://nabanda-nb.netlify.app/'];
const CENAS = ['rua', 'manha', 'sk0', 'sk4', 'pm', 'garcom'], R = { falhas: [], avisos: [], ok: [] };
const pede = (u, corpo) => new Promise(r => execFile('curl', ['-sL', '-m', '20', '-w', '\n%{http_code}', ...(corpo ? [] : ['-o', '/dev/null']), u], { maxBuffer: 1 << 26 }, (e, o = '') => { const i = o.lastIndexOf('\n'); r({ c: +o.slice(i + 1) || 0, t: o.slice(0, i) }); }));
async function sitios() {
  const v = fs.readFileSync(path.join(RAIZ, 'versao.txt'), 'utf8').trim();
  await Promise.all(SITIOS.map(async (s, i) => {
    const [a, b] = await Promise.all([pede(s), pede(s + 'versao.txt?z=' + Date.now(), 1)]), k = i ? R.avisos : R.falhas;
    if (a.c !== 200) k.push(`${s} respondeu ${a.c || 'nada'}`);
    else if (b.c !== 200 || b.t.trim() !== v) R.avisos.push(`${s} tem a versão ${b.c === 200 ? b.t.trim().slice(0, 20) : 'desconhecida'}; o repositório tem ${v}`);
    else R.ok.push(`${s} no ar e actualizado`);
  }));
}
async function vozes() {
  const j = await abre(); await j.p.waitForTimeout(4000);
  const r = await j.ev(async () => {
    try { wake(); } catch {} const m = await (await fetch('sons/x/mapa.json')).json(), o = { n: 0, mau: [] }; VXM = m;
    for (const [t, id] of Object.entries(m)) { if (vxTem(t) !== id) o.mau.push('texto sem voz: ' + t); const q = await fetch('sons/x/' + id + '.mp3', { method: 'HEAD' }); q.ok ? o.n++ : o.mau.push('falta sons/x/' + id + '.mp3'); }
    for (const k of new Set(Object.values(VOZ).map(z => z[0]))) { const q = await fetch('sons/' + k + '.mp3', { method: 'HEAD' }); q.ok ? o.n++ : o.mau.push('falta sons/' + k + '.mp3'); }
    return o;
  });
  r.mau.length ? R.falhas.push(...r.mau.slice(0, 10)) : R.ok.push(`${r.n} gravações de voz presentes`);
  if (j.erros.length) R.falhas.push(...new Set(j.erros.map(e => 'entrada: ' + e)));
  await j.p.screenshot({ path: '/tmp/verifica-entrada.png' }); await j.fecha();
}
async function cena(c) {
  let j; try {
    j = await abre({ teste: c }); await j.p.waitForTimeout(5000);
    const m = await j.ev(() => ({ mode, err: typeof ERR !== 'undefined' ? ERR.n | 0 : 0 })), c2 = await j.p.context().newCDPSession(j.p);
    fs.writeFileSync(`/tmp/verifica-${c}.jpg`, Buffer.from((await c2.send('Page.captureScreenshot', { format: 'jpeg' })).data, 'base64'));
    const faltas = j.faltas.filter(x => !x.startsWith("api/")), f = [...new Set(j.erros)].map(e => `${c}: ${e}`); if (m.err) f.push(`${c}: o motor registou ${m.err} erros`); if (faltas.length) f.push(`${c}: ficheiros em falta: ${[...new Set(faltas)].slice(0, 5)}`);
    f.length ? R.falhas.push(...f) : R.ok.push(`cena ${c} abre sem erros`);
  } catch (e) { R.falhas.push(`${c}: ${e.message.split('\n')[0]}`); } finally { await j?.fecha(); }
}
(async () => {
  const s = sitios(); await vozes().catch(e => R.falhas.push('vozes: ' + e.message.split('\n')[0]));
  for (let i = 0; i < CENAS.length; i += 2) await Promise.all(CENAS.slice(i, i + 2).map(cena)); await s;
  for (const [t, l] of [['FALHAS', R.falhas], ['AVISOS', R.avisos], ['BEM', R.ok]]) console.log(`\n${t} (${l.length})\n` + l.map(x => '- ' + x).join('\n'));
  console.log('\nImagens em /tmp/verifica-*.jpg e .png: ver se há ecrãs pretos ou cortados.'); process.exit(R.falhas.length ? 1 : 0);
})();
