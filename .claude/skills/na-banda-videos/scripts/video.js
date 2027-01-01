#!/usr/bin/env node
// Guião (JSON) -> vídeo vertical 1080x1920 com cenas reais do jogo, narração, legendas, sons e fecho.
// Uso: node video.js roteiros/x.json [--prova] [--vozes pasta-do-jogo] [--sai ficheiro.mp4]
//  --som: refaz só o som e a montagem, com as imagens já filmadas (a duração dos planos tem de ser a mesma)
//  --prova: só uma folha com uma imagem por plano (segundos em vez de minutos)
const fs = require('fs'), path = require('path'), os = require('os'), { spawn, spawnSync } = require('child_process');
const { abre, RAIZ } = require(path.resolve(__dirname, '../../../ferramentas/jogo.js'));
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; }, PROVA = process.argv.includes('--prova');
const R = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), VOZES = arg('--vozes') || RAIZ, FPS = 24, SR = 44100;
const TMP = path.join(os.tmpdir(), 'nb-video-' + R.nome); fs.mkdirSync(TMP, { recursive: true });
const SAI = arg('--sai') || path.join(TMP, R.nome + '.mp4');
const ff = a => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { maxBuffer: 1 << 30 }); if (r.status) throw Error('ffmpeg: ' + r.stderr); return r.stdout; };
const pcm = f => { const b = ff(['-i', f, '-ac', '1', '-ar', '' + SR, '-f', 'f32le', '-']); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
// ---- voz e legendas
const mapa = JSON.parse(fs.readFileSync(path.join(VOZES, 'sons/x/mapa.json'), 'utf8')), chave = t => t.replace(/["“”«»]/g, '').replace(/\s+/g, ' ').trim();
function prepara(p) {
  if (!p.voz) { p.dur = p.d || 3; return; }
  const id = mapa[chave(p.voz)]; if (!id) throw Error('Sem gravação para: ' + p.voz + '\nGravar primeiro com a skill na-banda-intelligent-voice-director.');
  p.y = pcm(path.join(VOZES, 'sons/x', id + '.mp3'));
  const at = p.entra ?? .45, fr = p.legenda || (p.voz.match(/[^.?!]+[.?!]+["”]?/g) || [p.voz]).map(s => s.trim()), q = SR / 100 | 0, n = p.y.length / q | 0, r = [];
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < q; k++) s += p.y[i * q + k] ** 2; r.push(Math.sqrt(s / q)); }
  const lim = Math.max(...r) * .03, G = []; let a = -1;                       // silêncios maiores = fronteiras entre frases
  for (let i = 0; i < n; i++) { if (r[i] < lim) { if (a < 0) a = i; } else { if (a > 0 && i - a > 12) G.push([a, i]); a = -1; } }
  const c = G.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).slice(0, fr.length - 1).map(g => g[1] / 100).sort((x, y) => x - y);
  const ini = c.length === fr.length - 1 ? [0, ...c] : fr.map((_, i) => fr.slice(0, i).join('').length / fr.join('').length * n / 100);
  p.leg = fr.map((t, i) => [at + ini[i], i + 1 < fr.length ? at + ini[i + 1] - .05 : 1e9, t]); p.at = at;
  p.dur = Math.max(p.d || 0, at + n / 100 + (p.fica ?? .7));
}
// ---- imagem
const b64 = f => 'data:font/woff2;base64,' + fs.readFileSync(path.resolve(__dirname, '../fontes', f)).toString('base64');
const CSS = `@font-face{font-family:"Titan One";src:url(${b64('titan-one.woff2')})}@font-face{font-family:Rubik;font-weight:800;src:url(${b64('rubik-800.woff2')})}
body>*:not(canvas):not(#nbv):not(:has(canvas)){visibility:hidden!important}#salta,button{visibility:hidden!important}
#nbv{position:fixed;inset:0;z-index:2147483647;pointer-events:none;text-align:center;font-family:"Titan One";color:#fff}
#nbv .l{position:absolute;left:34px;right:34px;bottom:196px;font-size:31px;line-height:1.16;text-wrap:balance;-webkit-text-stroke:7px #0b0d12;paint-order:stroke fill;text-shadow:0 3px 10px #000a}
#nbv .l.f{color:#ffd21f}#nbv .c{position:absolute;inset:0;background:radial-gradient(#0003,#000b)}
#nbv .t{position:absolute;left:24px;right:24px;top:25%;font-size:66px;line-height:1;-webkit-text-stroke:12px #1673d1;paint-order:stroke fill}
#nbv .s{position:absolute;left:30px;right:30px;top:36%;font-size:27px;line-height:1.2;color:#ffd21f;-webkit-text-stroke:6px #0b0d12;paint-order:stroke fill}
#nbv .b{position:absolute;left:70px;right:70px;top:66%;background:#e5352b;border-radius:14px;padding:17px 0;font:800 27px Rubik}`;
async function filma(planos, k) {
  const j = await abre({ w: 540, h: 960, dsf: PROVA ? 1 : 2, teste: R.teste, relogio: 1 }), { p, ev } = j, cdp = await p.context().newCDPSession(p);   // o page.screenshot fica preso com o relógio congelado
  await p.addStyleTag({ content: CSS });
  await p.waitForFunction(() => window.__e('!!(G&&G.fi)'), null, { timeout: 45000 });
  await p.waitForTimeout(2500);
  await ev(() => { mute = true; window.__semBarras = 1; __v.congela(); document.body.append(Object.assign(document.createElement('div'), { id: 'nbv' })); return document.fonts.ready.then(() => 1); });
  for (const q of planos) {
    await ev(([q, lista]) => {
      const L = (0, eval)('window').__e(lista), limpa = t => String(t || '').replace(/["“”]/g, '');
      const s = L.find(z => q.usa != null && (limpa(z.txt).startsWith(limpa(q.usa)) || z.nar && limpa(z.nar).startsWith(limpa(q.usa))));
      if (!s) throw Error('Não há plano que comece por: ' + q.usa + '. Há: ' + L.map(z => z.txt).filter(Boolean).join(' | '));
      G.fi = null; iniF(() => {}, [{ ...s, txt: '', nar: '', tit: undefined, n: null, preto: undefined, jg: null, d: q.dur + 1 }]);
      for (let i = 0; i < 2; i++) __v.passo(40);                               // aquece a cena
      if (G.fi) G.fi.t = 0;
    }, [{ usa: q.usa, dur: q.dur }, q.lista || R.lista]);
    const n = Math.round(q.dur * FPS), F = PROVA ? [Math.round(n * .7)] : [...Array(n).keys()];
    const enc = PROVA ? null : spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '' + FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', path.join(TMP, `p${q.i}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    let ult = -1;
    for (const f of F) {
      const t = f / FPS, leg = (q.leg || []).find(l => t >= l[0] && t < l[1]);
      if (PROVA) await ev(t => { G.fi.t = t; __v.passo(42); }, t);               // salta para o instante, sem desenhar o caminho todo
      await p.evaluate(([ms, leg, fe, al, fala]) => {
        while (ms > 0) { __v.passo(Math.min(ms, 42)); ms -= 42; }
        const e = document.getElementById('nbv'), h = (fe ? `<div class=c></div><div class=t>${fe.titulo}</div><div class=s>${fe.sub}</div><div class=b>${fe.botao}</div>` : '') + (leg ? `<div class="l${fala ? ' f' : ''}">${leg.replace(/["“”]/g, '')}</div>` : '');
        if (e.k9 !== h) { e.innerHTML = h; e.k9 = h; } e.style.opacity = al;
      }, [PROVA ? 42 : (f - ult) * 1000 / FPS, leg && leg[2], q.fecho, q.fecho ? Math.min(1, t / .4) : 1, /^["“]/.test(q.voz || '')]); ult = f;
      const im = Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: 540, height: 960, scale: PROVA ? 1 : 2 } })).data, 'base64');
      if (PROVA) fs.writeFileSync(path.join(TMP, `p${q.i}.jpg`), im); else if (!enc.stdin.write(im)) await new Promise(r => enc.stdin.once('drain', r));
    }
    if (enc) { enc.stdin.end(); await new Promise((r, x) => enc.on('close', c => c ? x(Error('codificador ' + c)) : r())); }
    console.log(`plano ${q.i} feito (${q.dur.toFixed(1)} s)`);
  }
  if (j.erros.length) console.log('ERROS no jogo:', [...new Set(j.erros)].slice(0, 5));
  await j.fecha();
}
// ---- som: sintetizado aqui (sem direitos de terceiros) ou ficheiros de sons/
const SOM = {
  batida: t => (Math.sin(2 * Math.PI * 92 * t) * .9 + Math.sin(2 * Math.PI * 231 * t) * .5 + Math.sin(2 * Math.PI * 613 * t) * .22) * Math.exp(-t * 13) + (Math.random() - .5) * Math.exp(-t * 90),
  impacto: t => Math.sin(2 * Math.PI * (34 * t + 9 * (1 - Math.exp(-t * 7)))) * Math.exp(-t * 2.2) * 1.1 + (Math.random() - .5) * .25 * Math.exp(-t * 16),
  agudo: t => (Math.sin(2 * Math.PI * (1240 - 90 * t) * t) + Math.sin(2 * Math.PI * (1318 - 110 * t) * t)) * .22 * Math.exp(-t * 2.4) * Math.min(1, t * 60),
  subida: (t, d) => ((Math.random() - .5) * .35 + Math.sin(2 * Math.PI * (70 + 60 * (t / d) ** 2) * t) * .4) * (t / d) ** 2.4,
  coracao: t => { const u = t % .95; return Math.sin(2 * Math.PI * 52 * u) * Math.exp(-u * 16) + (u > .24 ? Math.sin(2 * Math.PI * 46 * (u - .24)) * Math.exp(-(u - .24) * 18) * .8 : 0); },
  passo: t => Math.sin(2 * Math.PI * (70 - 60 * t) * t) * Math.exp(-t * 24) + (Math.random() - .5) * .3 * Math.exp(-t * 45) };
function mistura(total) {
  const M = new Float32Array(Math.ceil(total * SR)), cache = {}, poe = (y, t, v) => { const o = Math.round(t * SR); for (let i = Math.max(0, -o); i < y.length && o + i < M.length; i++) M[o + i] += y[i] * v; };
  const som = s => { if (SOM[s.s]) { const d = s.d || (s.s === 'impacto' ? 2.5 : 1.4), y = new Float32Array(d * SR | 0); for (let i = 0; i < y.length; i++) y[i] = SOM[s.s](i / SR, d) * Math.min(1, (y.length - i) / 900); return y; } return cache[s.s] ||= pcm(path.join(RAIZ, 'sons', s.s + '.mp3')); };
  for (let i = 0; i < M.length; i++) { const t = i / SR, e = Math.min(1, t / 2, (total - t) / 1.5) * (R.fundo ?? .05); M[i] += (Math.sin(2 * Math.PI * 55 * t) + Math.sin(2 * Math.PI * 58.3 * t) * .8 + Math.sin(2 * Math.PI * 82.6 * t) * .35 * (1 + Math.sin(t * .7))) * e * (.8 + .2 * Math.sin(t * .43)); }
  for (const a of R.ambiente || []) { const y = som(a); for (let t = 0; t < total; t += y.length / SR - .05) poe(y, t, a.v ?? .15); }
  let t = 0; for (const p of R.planos) { for (const s of p.sons || []) poe(som(s), t + (s.t || 0), s.v ?? .5); t += p.dur; }
  t = 0; for (const p of R.planos) {                                           // os efeitos baixam enquanto alguém fala
    if (p.y) { const o = Math.round((t + p.at) * SR); let e = 0, g = 1; for (let i = -SR * .1 | 0; i < p.y.length + SR * .3 && o + i < M.length; i++) { if (o + i < 0) continue; e = Math.max(Math.abs(p.y[i + (SR * .1 | 0)] || 0), e * .99985); g += ((e > .03 ? .3 : 1) - g) * .0008; M[o + i] *= g; } poe(p.y, t + p.at, 1); }
    t += p.dur; }
  const w = path.join(TMP, 'som.f32'); fs.writeFileSync(w, Buffer.from(M.buffer)); return w;
}
(async () => {
  const t0 = Date.now(); R.planos.forEach((p, i) => { p.i = i; prepara(p); }); const total = R.planos.reduce((a, p) => a + p.dur, 0);
  const N = PROVA ? 2 : Math.min(+process.env.NB_TRAB || 2, R.planos.length), C = [...Array(N)].map(() => [0, []]);
  for (const p of [...R.planos].sort((a, b) => b.dur - a.dur)) { C.sort((a, b) => a[0] - b[0]); C[0][0] += p.dur; C[0][1].push(p); }
  if (!process.argv.includes('--som')) await Promise.all(C.map((c, k) => filma(c[1], k)));
  if (PROVA) { const s = path.join(TMP, 'prova.jpg'); ff([...R.planos.flatMap(p => ['-i', path.join(TMP, `p${p.i}.jpg`)]), '-filter_complex', R.planos.map((p, i) => `[${i}]scale=300:-1[a${i}]`).join(';') + ';' + R.planos.map((p, i) => `[a${i}]`).join('') + `hstack=${R.planos.length}`, s]); return console.log('prova', s, total.toFixed(1) + ' s'); }
  const l = path.join(TMP, 'lista.txt'); fs.writeFileSync(l, R.planos.map(p => `file 'p${p.i}.mp4'`).join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', l, '-f', 'f32le', '-ar', '' + SR, '-ac', '1', '-i', mistura(total), '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-maxrate', '8M', '-bufsize', '16M', '-pix_fmt', 'yuv420p', '-r', '30', '-af', 'acompressor=threshold=-18dB:ratio=3:attack=6:release=180:makeup=2,loudnorm=I=-14:TP=-2:LRA=9,aresample=192000,alimiter=limit=0.76:level=0', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', SAI]);
  console.log('pronto', SAI, total.toFixed(1) + ' s', 'em', ((Date.now() - t0) / 1000).toFixed(0) + ' s');
})().catch(e => { console.error('FALHOU:', e.message); process.exit(1); });
