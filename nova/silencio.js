// O SILENCIO: o processo criminal. Os actos abrem com o tempo (o mesmo para toda a cidade) e cada pessoa investiga ao seu ritmo.
// A historia esta fechada em nova/silencio-dados.js; aqui so esta o ecra. Quem ele e nao esta escrito em lado nenhum.
window.novaSilencio = X => {
const { clean, toast, save, foto, nota, chia, vibra, beep, kz } = X, P = () => X.P(), D = window.nbSil, G = D.G, te = new TextEncoder(),
 // o jogo põe no feminino os textos quando joga uma mulher; aqui falam-se de outras pessoas, e fica como está
 no = c => Array.isArray(c) ? c.map(no) : typeof c == 'string' ? document.createTextNode(c) : c, h = (t, a, ...c) => X.h(t, a, ...c.map(no));
const W8 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), b64 = a => btoa(String.fromCharCode(...a)), N = D.A.length;
const abreC = async (kb, s) => { const k = await crypto.subtle.importKey('raw', kb, 'AES-GCM', false, ['decrypt']), d = W8(s); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, k, d.slice(12)))) };
const sha = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode(t)));
const quando = n => n <= 1 ? 0 : Date.UTC(2027, 0, n, 18), quandoD = i => Date.UTC(2027, 0, 8 + i * 2, 18), agora = X.agora;
const ate = () => { let n = 1; while (n < N && agora() >= quando(n + 1)) n++; return n };
const A = {}, acto = async n => A[n] ??= await abreC(await sha('o-silencio-' + n), D.A[n - 1]);
const S = () => { const p = P(), s = p.sil = p.sil || {}; s.a ??= {}; s.c ??= []; s.l ??= []; s.te ??= 0; s.er ??= 0; s.v ??= {}; return s };
const el = i => document.getElementById(i), leve = X.leve(), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
let R = null, sv = null, vz = 0; // R: a janela; sv: o que o servidor disse; vz: cada ecra novo cala o anterior

// ======== som: grave, lento, sem sustos gratuitos ========
const grave = () => { nota(46, 3.4, .2, 'sine', 40); nota(92, 2.6, .05, 'triangle', 88, .2) }, pista9 = () => { nota(784, .5, .06, 'sine', 784); nota(1175, .8, .05, 'sine', 1175, .14); vibra(40) };
const apito = () => { nota(2350, .5, .012, 'sine', 2390, .2); nota(2350, .9, .009, 'sine', 2320, .9) };
const IMG = n => X.base.replace(/nova\/$/, 'silencio/') + n + '.webp';

// ======== a janela ========
function janela() {
  if (R) return R; X.para(); X.cala(1);
  const bg = h('div', { class: 'slb' }), fu = h('canvas', { class: 'slf', 'aria-hidden': 'true' }), cx = h('div', { class: 'slc' }), d = h('div', { id: 'sil', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'O Silêncio, processo criminal' }, bg, fu, h('div', { class: 'slv', 'aria-hidden': 'true' }), cx);
  document.body.append(d); R = { d, bg, fu, cx, im: '', viv: 1 }; fumo(); return R;
}
function fecha() { if (!R) return; R.viv = 0; vz++; X.vxPara(); R.d.remove(); R = null; X.cala(0); save(); X.fecho?.() }
function fundo(n, o = {}) {
  const r = janela(); if (r.im == n) return; r.im = n; const e = h('div', { class: 'sli' + (o.m ? ' m' : '') }); r.bg.append(e);
  const i = new Image(); i.onload = () => { if (!r.viv) return; e.style.backgroundImage = 'url(' + i.src + ')'; e.classList.add('on') }; i.src = IMG(n);
  setTimeout(() => [...r.bg.children].slice(0, -1).forEach(q => q.remove()), 1300);
}
// fumo e relampagos: uma tela pequena, esticada. Em telemoveis fracos fica parada
function fumo() {
  const r = R, c = r.fu, g = c.getContext('2d'), L = Array.from({ length: leve ? 7 : 14 }, () => [Math.random() * 120, 30 + Math.random() * 60, 18 + Math.random() * 26, (Math.random() - .5) * .09, Math.random() * 6]); c.width = 120; c.height = 90; let t0 = 0, ra = 9 + Math.random() * 9, fl = 0;
  const q = t => { if (!r.viv) return; requestAnimationFrame(q); if (document.hidden || t - t0 < (leve ? 90 : 45)) return; const dt = Math.min(.2, (t - t0) / 1e3); t0 = t;
    g.clearRect(0, 0, 120, 90); for (const p of L) { if (!calmo) p[0] += p[3] * dt * 60; if (p[0] < -40) p[0] = 150; if (p[0] > 160) p[0] = -35; const a = .055 + Math.sin(t / 2600 + p[4]) * .025, z = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], p[2]); z.addColorStop(0, 'rgba(176,190,208,' + a + ')'); z.addColorStop(1, 'rgba(176,190,208,0)'); g.fillStyle = z; g.fillRect(0, 0, 120, 90) }
    if (!calmo && r.raios) { ra -= dt; if (ra < 0) { ra = 14 + Math.random() * 16; fl = .34; X.trovao?.(.5) } if (fl > .01) { g.fillStyle = 'rgba(205,222,255,' + fl + ')'; g.fillRect(0, 0, 120, 90); fl *= .72 } } };
  requestAnimationFrame(q);
}
const poe = (...l) => { vz++; X.vxPara(); janela(); R.cx.replaceChildren(...l.filter(Boolean)); R.cx.scrollTop = 0; return vz };
const volta = (t, f) => h('button', { type: 'button', class: 'slx', onclick: () => { beep(330, .04); f() } }, '‹ ' + t);
const botao = (t, f, c = '') => h('button', { type: 'button', class: 'slg ' + c, onclick: () => { beep(520, .05); f() } }, t);
const cara = k => { const e = h('img', { src: IMG('r-' + k), alt: '', width: 54, height: 54, loading: 'lazy' }), q = h('span', { class: 'slr' }, e); e.onerror = () => q.replaceChildren(foto(G[k][2])); return q }, horaL = t => { const d = new Date(t + 36e5); return d.getUTCDate() + ' de janeiro, às ' + d.getUTCHours() + 'h' };
const P0 = {}; // pistas conhecidas: id -> [nome, texto]
async function indice() { for (let n = 1; n <= ate(); n++) { const a = await acto(n); for (const l of a.lo) for (const p of l.pt) if (p[2]) P0[p[2]] = [p[3], p[4], n]; for (const f of a.fa) for (const q of f.q) if (q[2]) P0[q[2]] = [q[3], q[4], n]; for (const l of a.li) P0[l[2]] = [l[3], l[4], n, 1] } }
const falta = (a, s = S()) => { const v = s.a[a.n]?.v || []; let t = 0, f = 0; for (const l of a.lo) for (const p of l.pt) if (p[2]) { t++; if (!s.c.includes(p[2])) f++ } for (const z of a.fa) for (const q of z.q) if (q[2]) { t++; if (!s.c.includes(q[2])) f++ } return [t - f, t, v] };
const visto = (n, k) => { const s = S(), a = s.a[n] ??= {}; (a.v ??= []).includes(k) || a.v.push(k); save() }, viu = (n, k) => !!S().a[n]?.v?.includes(k);
function ganha(id) { const s = S(); if (!id || s.c.includes(id)) return; s.c.push(id); save(); pista9(); avisa('Nova pista', P0[id][0]) }
function avisa(a, b) { const e = h('div', { class: 'sla', role: 'status' }, h('small', {}, a), h('b', {}, b)); R?.d.querySelectorAll('.sla').forEach(q => q.remove()); R?.d.append(e); setTimeout(() => e.remove(), 3200) }

// ======== cenas: uma imagem, uma frase de cada vez ========
function cena(L, fim, o = {}) {
  const B = []; for (const [im, l] of L) for (const q of l) B.push([im, q]); let i = -1, tm = 0, W = '';
  const px = h('div', { class: 'sltx', 'aria-live': 'polite' }), d = h('button', { type: 'button', class: 'slce', 'aria-label': 'Continuar' }, h('i', { class: 'slt1' }), h('i', { class: 'slt2' }), px, h('small', {}, 'Toque para continuar')), k = poe(d, o.pula ? h('button', { type: 'button', class: 'slpu', onclick: () => { clearTimeout(tm); fim() } }, 'Saltar') : null);
  R.raios = 1; grave();
  const seg = () => { clearTimeout(tm); if (k != vz) return; i++; const b = B[i]; if (!b) return fim(); fundo(b[0], { m: 1 }); if (b[0] != W) { W = b[0]; if (i) grave() }
    const q = b[1], eu = Array.isArray(q) && q[0] == 'eu', t = Array.isArray(q) ? q[1] : q; px.replaceChildren(h('p', { class: Array.isArray(q) ? 'f' : '' }, Array.isArray(q) ? h('b', {}, eu ? clean(P().n || 'Detetive', 14) : G[q[0]][0]) : null, t));
    if (q && /^(QUEM|DORME)?\.?$|^Cartão/.test(t)) nota(58, 2.4, .22, 'sine', 52); const vo = X.vxDiz(t); tm = setTimeout(seg, vo ? 3e4 : 2600 + t.length * 62); if (vo) { let n = 0; const e = () => { if (k != vz) return; const u = X.vxDur(); if (u) { clearTimeout(tm); tm = setTimeout(seg, u * 1e3 + 900) } else if (n++ < 30) setTimeout(e, 90); else { clearTimeout(tm); tm = setTimeout(seg, 2600 + t.length * 62) } }; e() } };
  d.onclick = seg; seg();
}
// a mensagem dele: ecra negro, uma linha de som, pausas
function recado(L, fim, sub) {
  const px = h('div', { class: 'slm', 'aria-live': 'polite' }), on = h('canvas', { class: 'slo', width: 600, height: 90, 'aria-hidden': 'true' }), bt = h('div', { class: 'slbt' }), pu = h('button', { type: 'button', class: 'slpu', onclick: () => { i = L.length; tudo() } }, 'Ler tudo'), k = poe(h('div', { class: 'slme' }, h('small', { class: 'slh' }, sub || 'Gravação recebida no SIC'), on, px, bt), pu);
  fundo('s-vulto', { m: 1 }); R.raios = 0; let i = -1, fo = 0, tm = 0; const g = on.getContext('2d');
  const des = t => { if (k != vz || !R) return; requestAnimationFrame(des); g.clearRect(0, 0, 600, 90); g.strokeStyle = '#c33'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= 600; x += 4) { const e = Math.sin(x / 600 * Math.PI), a = fo * e * (Math.sin(x * .09 + t * .011) * 17 + Math.sin(x * .23 - t * .017) * 12); x ? g.lineTo(x, 45 + a) : g.moveTo(x, 45 + a) } g.stroke(); fo += ((falando ? 1 : .04) - fo) * .08 }; let falando = 0; requestAnimationFrame(des);
  const tudo = () => { clearTimeout(tm); X.vxPara(); falando = 0; px.replaceChildren(...L.map(t => h('p', {}, t))); pu.remove(); bt.replaceChildren(botao('Continuar', fim)); apito() };
  const seg = () => { if (k != vz) return; i++; if (i >= L.length) { falando = 0; pu.remove(); apito(); bt.replaceChildren(botao('Continuar', fim)); return } const t = L[i]; px.append(h('p', {}, t)); falando = 1; const vo = X.vxDiz(t), q = s => { tm = setTimeout(() => { falando = 0; tm = setTimeout(seg, 950) }, s) }; if (!vo) { nota(62, 1.6, .1, 'sawtooth', 55); return q(1100 + t.length * 58) } let n = 0; const e = () => { if (k != vz) return; const u = X.vxDur(); u ? q(u * 1e3) : n++ < 30 ? tm = setTimeout(e, 90) : q(1100 + t.length * 58) }; e() };
  chia(1.2, .05, 900); tm = setTimeout(seg, 1300);
}

// ======== a capa do processo ========
const vitN = () => { const t = sv?.pri?.[3] || X.sinal()?.[3]; let n = ate(); if (t) { n = 1; while (n < N && t >= quando(n + 1)) n++ } return Math.min(n, 5) };
async function capa() {
  const k0 = ++vz; await indice(); if (k0 != vz) return; const s = S(), n = ate(), L = []; for (let i = 1; i <= n; i++) L.push(await acto(i)); if (k0 != vz) return; janela(); fundo('s-vulto'); R.raios = 1; const q = X.sinal(), prox = n < N ? quando(n + 1) : 0, pend = L.find(a => !s.a[a.n]?.f), det = X.det();
  const pal = ['QUEM', 'OUVIU', 'E', 'CALOU', 'NÃO', 'DORME'], ult = s.ok ? 'Descobriu quem é O Silêncio' : q?.[0] ? clean(q[1], 16) + ' já descobriu quem é. O seu processo continua aberto' : 'Continua à solta';
  poe(h('header', { class: 'slhd' }, volta('Sair', fecha), h('span', {}, 'Processo n.º 11')),
    h('div', { class: 'slca' }, h('small', { class: 'pro' }, 'PROCURADO N.º 11'), h('h2', {}, 'O Silêncio'), h('p', { class: 'tg' }, 'A cidade inteira procura um assassino. Mas será que está a procurar a pessoa certa?')),
    h('div', { class: 'slfr', role: 'img', 'aria-label': 'Cartões: ' + pal.slice(0, n).join(' ') }, ...pal.map((w, i) => h('i', { class: i < n ? 'on' : '' }, i < n ? w : '?'))),
    h('div', { class: 'sldd' }, ...[['Vítimas confirmadas', vitN()], ['Pistas', s.c.filter(i => P0[i] && !P0[i][3]).length + ' de ' + Object.values(P0).filter(z => !z[3]).length], ['Ligações', s.l.length], ['Recompensa', kz(X.premio())]].map(([a, b]) => h('div', {}, h('b', {}, '' + b), h('small', {}, a)))),
    h('p', { class: 'sles' }, h('b', {}, 'Último acontecimento: '), L.at(-1).no[0]), h('p', { class: 'sles' }, h('b', {}, 'Estado: '), ult + '.'),
    !det ? h('div', { class: 'slav' }, h('p', {}, 'Só os detetives do SIC podem abrir o processo.'), botao('Ser detetive', () => { fecha(); X.ser() })) : botao(pend ? s.a[pend.n] ? 'Continuar: ' + pend.t : 'Abrir: ' + pend.t : s.ok ? 'Rever o final' : 'Fazer a acusação', () => pend ? entra(pend) : s.ok ? final() : acusa(), 'p'),
    det ? h('div', { class: 'slmn' }, ...[['Quadro das provas', quadro], ['De quem desconfia', () => suspeitos(n)], ['Melhores detetives', tabela], ['Acusar', acusa]].map(([t, f]) => h('button', { type: 'button', onclick: () => { beep(440, .05); f() } }, t))) : null,
    h('h3', {}, 'As noites do Silêncio'),
    ...L.map(a => { const [c, t] = falta(a, s), z = s.a[a.n]; return h('button', { type: 'button', class: 'slac' + (z?.f ? ' f' : ''), disabled: !det, onclick: () => entra(a) }, h('i', {}, '' + a.n), h('span', {}, h('b', {}, a.t), h('small', {}, a.v.n + (a.v.vivo ? ', sobreviveu' : '') + (z ? ' · ' + c + ' de ' + t + ' pistas' : ' · por abrir')))) }),
    prox ? h('p', { class: 'slpr' }, 'Próximos acontecimentos: ' + horaL(prox) + '. Não precisa de estar aqui: nada se perde.') : null,
    ...(n == N ? D.D.map((_, i) => agora() >= quandoD(i) ? h('button', { type: 'button', class: 'slac', disabled: !det, onclick: async () => recado(await abreC(await sha('o-silencio-d' + i), D.D[i]), capa, 'Nova mensagem') }, h('i', {}, '…'), h('span', {}, h('b', {}, 'Nova mensagem do Silêncio'), h('small', {}, horaL(quandoD(i))))) : null) : []));
  pede({ a: 'ver', c: n });
}
async function pede(o) { try { const d = await X.pede({ slc: o }); if (d?.v) sv = d; return d } catch { return null } }

// ======== um acto ========
const MSG = a => 'Gravação n.º ' + a.n + ' · recebida no SIC';
function entra(a) { const s = S(); if (!s.a[a.n]) { s.a[a.n] = { v: [] }; save(); return cena(a.ab, () => recado(a.ms, () => vitima(a), MSG(a)), { pula: 1 }) } noite(a) }
function vitima(a) { const v = a.v; fundo(a.ab.at(-1)[0]); R.raios = 1; poe(h('header', { class: 'slhd' }, volta('Processo', capa), h('span', {}, 'Noite ' + a.n)), h('div', { class: 'slvi' }, h('small', { class: 'pro' }, v.vivo ? 'SOBREVIVEU' : 'VÍTIMA N.º ' + a.n), h('h2', {}, v.n), h('p', { class: 'tg' }, v.i + ' anos. ' + v.p + '. ' + v.o + '.'), h('div', { class: 'slcd' }, v.w), h('p', {}, v.h), h('p', {}, v.r)), botao('Começar a investigar', () => noite(a), 'p')) }
function noite(a) {
  const s = S(), [c, t] = falta(a), z = s.a[a.n]; fundo(a.lo[0].im); R.raios = 1; const tud = [...a.lo.map(l => 'l' + l.id), ...a.fa.map(f => 'f' + f.w)].every(k => viu(a.n, k));
  const it = (k, im, t1, t2, f) => h('button', { type: 'button', class: 'slit' + (viu(a.n, k) ? ' f' : ''), onclick: () => { beep(440, .05); f() } }, im, h('span', {}, h('b', {}, t1), h('small', {}, t2)));
  poe(h('header', { class: 'slhd' }, volta('Processo', capa), h('span', {}, c + ' de ' + t + ' pistas')), h('div', { class: 'slvi' }, h('small', { class: 'pro' }, 'NOITE ' + a.n), h('h2', {}, a.t)),
    h('h3', {}, 'Sítios'), ...a.lo.map(l => it('l' + l.id, h('span', { class: 'slth', style: 'background-image:url(' + IMG(l.im) + ')' }), l.n, l.s, () => sitio(a, l))),
    h('h3', {}, 'Pessoas'), ...a.fa.map(f => it('f' + f.w, cara(f.w), G[f.w][0], G[f.w][1], () => fala(a, f))),
    h('div', { class: 'slmn' }, h('button', { type: 'button', onclick: () => vitima(a) }, 'A vítima'), h('button', { type: 'button', onclick: () => recado(a.ms, () => noite(a), MSG(a)) }, 'Ouvir a gravação'), h('button', { type: 'button', onclick: quadro }, 'Quadro das provas'), h('button', { type: 'button', onclick: () => jornal(a) }, 'As notícias')),
    botao(z.f ? 'Rever a reunião da equipa' : tud ? 'Reunir a equipa' : 'Fechar a noite e reunir a equipa', () => reuniao(a), tud ? 'p' : ''), !tud && !z.f ? h('p', { class: 'slpr' }, 'Ainda há sítios e pessoas por ver. Pode voltar aqui quando quiser.') : null);
}
function sitio(a, l, tx) {
  visto(a.n, 'l' + l.id); fundo(l.im); R.raios = 1; const c = h('p', { class: 'slle' }, tx || l.x);
  poe(h('header', { class: 'slhd' }, volta('Noite ' + a.n, () => noite(a)), h('span', {}, l.s)), h('div', { class: 'slba' }, h('h2', {}, l.n), c, h('div', { class: 'slpt' }, ...l.pt.map((p, i) => h('button', { type: 'button', class: viu(a.n, l.id + i) ? 'f' : '', onclick: e => { beep(560, .05); visto(a.n, l.id + i); e.currentTarget.classList.add('f'); c.textContent = p[1]; c.classList.remove('e'); void c.offsetWidth; c.classList.add('e'); X.vxPara(); X.vxDiz(p[1]); ganha(p[2]) } }, p[0])))));
}
function fala(a, f) {
  visto(a.n, 'f' + f.w); fundo(f.im); R.raios = 0; const c = h('p', { class: 'slle' }, f.x), L = h('div', { class: 'slpg' });
  const bt = f.q.map((q, i) => h('button', { type: 'button', class: viu(a.n, 'q' + f.w + i) ? 'f' : '', onclick: e => { beep(500, .05); visto(a.n, 'q' + f.w + i); e.currentTarget.classList.add('f'); c.className = 'slle f'; c.textContent = q[1]; void c.offsetWidth; c.classList.add('e'); X.vxPara(); X.vxDiz(q[1]); ganha(q[2]) } }, q[0])); L.append(...bt);
  poe(h('header', { class: 'slhd' }, volta('Noite ' + a.n, () => noite(a)), h('span', {}, 'Conversa')), h('div', { class: 'slba' }, h('div', { class: 'slqu' }, cara(f.w), h('span', {}, h('h2', {}, G[f.w][0]), h('small', {}, G[f.w][1]))), c, L));
}
function jornal(a) { fundo('s-quadro'); poe(h('header', { class: 'slhd' }, volta('Noite ' + a.n, () => noite(a)), h('span', {}, 'Notícias da Banda')), h('div', { class: 'slba' }, h('h2', {}, 'Última hora'), ...a.no.map(t => h('p', { class: 'slno' }, t)))) }
function reuniao(a) { cena([['s-sic', a.de]], () => { const z = S().a[a.n]; z.f = 1; save(); suspeitos(a.n, 1) }) }

// ======== de quem desconfia: a cidade inteira responde, e pode estar enganada ========
function suspeitos(n, fim) {
  fundo('s-sic'); const s = S(), cx = h('div', { class: 'slsu' }), pc = h('p', { class: 'slpr' }); let t0 = 0;
  const pinta = () => { const v = sv?.cv == n ? sv.v : null, m = s.v[n]; cx.replaceChildren(...D.S.map(k => { const p = v?.t ? Math.round((v.o[k] || 0) * 100 / v.t) : 0; return h('button', { type: 'button', class: m == k ? 'on' : '', onclick: () => { s.v[n] = k; save(); beep(440, .06); pinta(); puxa({ a: 'voto', c: n, s: k }) } }, cara(k), h('b', {}, G[k][0].replace(/^(Inspetor-chefe|Agente|Dra\.|Irmão) /, '')), m && v?.t ? h('small', {}, p + '%') : h('small', {}, G[k][1]), m && v?.t ? h('i', { style: 'width:' + p + '%' }) : null) })); pc.textContent = !m ? 'Escolha. Depois vê o que pensa o resto da banda.' : v?.t ? v.t + (v.t == 1 ? ' detetive já respondeu' : ' detetives já responderam') + '. A maioria pode estar enganada.' : 'Guardado.' };
  const puxa = async o => { const c = ++t0, d = await pede(o); if (d && c == t0) { sv.cv = n; if (cx.isConnected) pinta() } };
  const A1 = Object.entries(s.v).filter(q => +q[0] != n).map(([i, k]) => 'Noite ' + i + ': ' + G[k][0].split(' ').slice(-2).join(' '));
  poe(h('header', { class: 'slhd' }, volta('Processo', capa), h('span', {}, 'Noite ' + n)), h('div', { class: 'slba c' }, h('h2', {}, 'De quem desconfia agora?'), h('p', { class: 'slle' }, 'Não é a acusação. É o que lhe diz o instinto esta noite.'), cx, pc, A1.length ? h('p', { class: 'slpr' }, 'Antes desconfiava de: ' + A1.join(' · ')) : null), botao('Continuar', () => fim ? quadro() : capa(), 'p')); pinta(); puxa({ a: 'ver', c: n });
}

// ======== o quadro: ligar duas pistas ========
let sel = [];
async function quadro() {
  const k0 = ++vz; await indice(); if (k0 != vz) return; fundo('s-quadro'); R.raios = 1; sel = []; const s = S(), LI = []; for (let i = 1; i <= ate(); i++) LI.push(...(await acto(i)).li); const aviso = h('p', { class: 'slpr' }, ''), g = h('div', { class: 'slqd' }), lig = h('div', {}), ok = botao('Ligar as duas', junta, 'p');
  const nov = () => LI.filter(l => !s.l.includes(l[2]) && s.c.includes(l[0]) && s.c.includes(l[1])).length;
  const pinta = () => { const L = s.c.filter(i => P0[i]); g.replaceChildren(...(L.length ? L.map(i => h('button', { type: 'button', class: (P0[i][3] ? 'd ' : '') + (sel.includes(i) ? 'on' : ''), 'aria-pressed': '' + sel.includes(i), onclick: () => { beep(480, .04); sel = sel.includes(i) ? sel.filter(q => q != i) : [...sel, i].slice(-2); pinta() } }, h('b', {}, P0[i][0]), h('small', {}, P0[i][1]))) : [h('p', { class: 'slle' }, 'Ainda não tem pistas. Comece pela primeira noite.')])); ok.disabled = sel.length < 2; const q = nov(); aviso.textContent = q ? 'Há ' + q + (q == 1 ? ' ligação' : ' ligações') + ' à espera de ser descoberta' + (q > 1 ? 's.' : '.') : L.length ? 'Não há mais ligações com as pistas que tem.' : '' };
  function junta() { const l = LI.find(z => sel.includes(z[0]) && sel.includes(z[1])); if (!l) { s.te++; save(); nota(110, .5, .08, 'sine', 90); vibra(60); avisa('Não bate certo', 'Estas duas pistas não se ligam'); sel = []; return pinta() } if (s.l.includes(l[2])) { avisa('Já ligou estas duas', l[3]); sel = []; return pinta() } s.l.push(l[2]); s.c.push(l[2]); save(); sel = []; pista9(); grave(); pinta(); lig.replaceChildren(h('div', { class: 'slde' }, h('small', {}, 'Nova ligação'), h('b', {}, l[3]), h('p', {}, l[4]))); lig.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }) }
  poe(h('header', { class: 'slhd' }, volta('Processo', capa), h('span', {}, 'Quadro das provas')), h('div', { class: 'slba c' }, h('p', { class: 'slle' }, 'Escolha duas pistas que, juntas, dizem mais do que separadas.'), lig, g, aviso), h('div', { class: 'slfx' }, ok)); pinta();
}

// ======== tabela ========
async function tabela() {
  fundo('s-vulto'); const L = h('div', { class: 'slta' }, h('p', { class: 'slpr' }, 'A carregar...')); poe(h('header', { class: 'slhd' }, volta('Processo', capa), h('span', {}, 'Melhores detetives')), h('div', { class: 'slba c' }, h('h2', {}, 'Quem descobriu O Silêncio'), h('p', { class: 'slle' }, 'Conta a precisão: a qualidade das provas, as acusações erradas e as ligações falhadas. Chegar depois não tira pontos.'), L));
  const d = await pede({ a: 'ver', c: ate() }); if (!L.isConnected) return; L.replaceChildren(...(d?.top?.length ? d.top.map((z, i) => h('div', { class: z[0] == d.pri?.[0] ? 'p' : '' }, h('i', {}, '' + (i + 1)), foto(z[6], z[0]), h('b', {}, clean(z[1], 16), z[0] == d.pri?.[0] ? h('small', {}, 'Foi a primeira pessoa a descobrir') : null), h('strong', {}, z[4] + '%'))) : [h('p', { class: 'slle' }, d ? 'Ninguém. Por enquanto, a cidade dorme mal.' : 'Sem ligação à internet.')]));
}

// ======== a acusacao ========
async function acusa() {
  const k0 = ++vz; await indice(); if (k0 != vz) return; const s = S(), n = ate(); fundo('s-quadro'); R.raios = 1; if (s.ok) return final(); const cab = h('header', { class: 'slhd' }, volta('Processo', capa), h('span', {}, 'Acusação')), nao = (t, x) => poe(cab, h('div', { class: 'slba' }, h('h2', {}, t), h('p', { class: 'slle' }, x)), botao('Voltar ao processo', capa));
  if (n < 4) return nao('Ainda é cedo', 'O procurador só aceita uma acusação a partir da quarta noite: ' + horaL(quando(4)) + '. Até lá, junte provas.');
  if ((s.nx || 0) > agora()) return nao('O juiz devolveu o processo', 'Reveja as provas. Pode voltar a acusar daqui a ' + Math.ceil((s.nx - agora()) / 6e4) + ' min.');
  const E = {}, PV = s.c.filter(i => P0[i]), ok = botao('Entregar ao juiz', manda, 'p'), q = (k, t, L) => { const b = h('div', { class: 'slop' }); const pi = () => { b.replaceChildren(...L.map(([v, x]) => h('button', { type: 'button', class: E[k] == v ? 'on' : '', 'aria-pressed': '' + (E[k] == v), onclick: () => { beep(460, .04); E[k] = v; pi(); ok.disabled = !['q', 'p', 'a', 'b'].every(z => E[z] != null) || E.a == E.b } }, x))) }; pi(); return h('section', {}, h('h3', {}, t), b) };
  async function manda() {
    ok.disabled = true; ok.textContent = 'O juiz está a ler...'; const c = [E.q, E.p, E.a, E.b].join('|'), m = await crypto.subtle.importKey('raw', te.encode(c), 'PBKDF2', false, ['deriveBits']), r = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: W8(D.sal), iterations: 3e5 }, m, 512)), id = b64(r.slice(0, 9)), w = D.W.find(z => z[0] == id);
    if (w) { const z = await abreC(r.slice(32, 64), w[1]); s.ok = z.q; s.k = z.k; s.t = z.t; s.qm = E.q; save(); return final(1) }
    s.er++; s.nx = agora() + 18e5; save(); nota(82, 2, .2, 'sine', 60); vibra([80, 60, 80]); nao('A acusação não se aguenta', 'O juiz leu tudo, até ao fim. "Detetive, isto não prova o que diz. Ou é a pessoa errada, ou é a prova errada, ou é a razão errada. Não prendo ninguém com talvez." Pode tentar outra vez daqui a 30 minutos.');
  }
  ok.disabled = true; poe(cab, h('div', { class: 'slba c' }, h('h2', {}, 'Quem é O Silêncio?'), h('p', { class: 'slle' }, 'Uma acusação errada prende um inocente. Já aconteceu.'), q('q', 'A pessoa', D.S.map(k => [k, G[k][0]])), q('p', 'A razão', D.Q.map((t, i) => [i, t])), q('a', 'A prova de que esteve com as vítimas antes de toda a gente', PV.map(i => [i, P0[i][0]])), q('b', 'A prova que liga essa pessoa ao Kianda', PV.map(i => [i, P0[i][0]]))), h('div', { class: 'slfx' }, ok));
}
async function final(novo) {
  const s = S(), F = await abreC(W8(s.k), D.fim), env = async () => { const d = await pede({ a: 'fim', t: s.t, e: s.er, l: s.te }); if (d?.r == 'ok') { s.en = 1; save(); return d } };
  if (!s.pg) { s.pg = 1; X.venceu(); save() } const r = s.en ? null : env();
  cena(F.ce, async () => { const k = vz, d = await r; if (k != vz) return; const pri = d?.novo == 1; fundo('s-mar'); R.raios = 0; poe(h('div', { class: 'slba c slfi' }, h('small', { class: 'pro' }, 'PROCESSO N.º 11'), h('h2', {}, 'Encerrado'), pri ? h('p', { class: 'slpm' }, 'Foi a primeira pessoa da banda a descobrir O Silêncio.') : null, h('p', { class: 'tg' }, F.fi), h('div', { class: 'sldd' }, h('div', {}, h('b', {}, Math.max(10, s.ok - s.er * 10 - Math.min(20, s.te)) + '%'), h('small', {}, 'Precisão')), h('div', {}, h('b', {}, kz(X.premio())), h('small', {}, 'Recompensa')))), botao('Ver os melhores detetives', tabela, 'p'), botao('Voltar ao processo', capa)) }, { pula: !novo });
}
// quem provou sem internet: entrega assim que houver
async function entrega() { const s = P()?.sil; if (!s?.ok || s.en || !s.t) return; const d = await pede({ a: 'fim', t: s.t, e: s.er, l: s.te }); if (d?.r == 'ok') { s.en = 1; save() } }

document.head.append(h('style', {}, `#sil{position:fixed;inset:0;z-index:2147482000;background:#050608;color:#e9edf3;font:400 15px/1.45 Rubik,sans-serif;overflow:hidden}#sil *{box-sizing:border-box}#sil button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}#sil :focus-visible{outline:2px solid #ff6a5c;outline-offset:2px}
.slb,.sli,.slf,.slv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.sli{background-size:cover;background-position:center;opacity:0;transition:opacity 1.2s}.sli.on{opacity:.62;animation:slz 26s ease-in-out infinite alternate;will-change:transform}.sli.m.on{opacity:.95}@keyframes slz{to{transform:scale(1.09)}}.slf{opacity:.8}.slv{background:radial-gradient(ellipse at 50% 38%,#0000 30%,#050608d9 100%),linear-gradient(#0506088c,#0000 26%,#0506083d 52%,#050608e6)}
.slc{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;padding:calc(env(safe-area-inset-top) + 8px) 14px calc(env(safe-area-inset-bottom) + 20px);scrollbar-width:none}.slc::-webkit-scrollbar{display:none}.slc>*{max-width:620px;margin-left:auto;margin-right:auto}
.slhd{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;font-size:12.5px;color:#a8b2c0}.slx{background:none;border:0;padding:10px 12px 10px 0;font-size:14px!important;color:#dfe5ee!important}#sil h2{font:600 25px/1.14 Rubik,sans-serif;margin:3px 0 4px;color:#fff;text-wrap:balance}#sil h3{font:600 13px/1.2 Rubik,sans-serif;color:#a8b2c0;margin:18px auto 7px}.slc .pro{color:#ff6a5c;font-weight:600;font-size:12px}.slca{padding:20vh 0 12px}.slca h2{font-size:38px!important}.tg{color:#c3ccd8;margin:0;text-wrap:balance}
.slfr{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}.slfr i{font:600 11.5px/1 Rubik,sans-serif;text-align:center;padding:11px 0;border-radius:7px;background:#ffffff0f;color:#7d8795;font-style:normal}.slfr .on{background:#eee9db;color:#17130d}
.sldd{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px auto}.sldd div{background:#0e1219cc;border-radius:11px;padding:8px 6px;text-align:center;min-width:0}.sldd b{display:block;font-size:14.5px;font-weight:600;overflow-wrap:anywhere}.sldd small{font-size:11px;color:#9aa5b4;line-height:1.2;display:block}.slfi .sldd{grid-template-columns:1fr 1fr}.sles{margin:4px auto;font-size:13.5px;color:#c3ccd8}.slc .sles b{color:#fff;font-weight:600}
.slg{display:block;width:100%;min-height:46px;margin:12px auto 0;border-radius:13px;border:0;background:#ffffff1c;font-weight:600!important;padding:9px 14px}.slg.p{background:#c8281d;color:#fff}.slg:disabled{opacity:.45}.slg:active,.slit:active,.slac:active{transform:scale(.985)}.slmn{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px}.slmn button{min-height:42px;border-radius:11px;border:0;background:#131924d9;font-size:13.5px;padding:7px}
.slac,.slit{display:flex;align-items:center;gap:11px;width:100%;text-align:left;background:#0e1219d1;border:0;border-radius:13px;padding:8px 11px;margin-bottom:6px;min-height:54px}.slac i{flex:none;width:30px;height:30px;border-radius:50%;background:#c8281d;display:grid;place-items:center;font:600 13px/1 Rubik,sans-serif}.slac.f i{background:#2b3544}.slac:disabled{opacity:.75}.slc b{font-weight:600}.slac small,.slit small{display:block;font-size:12.5px;color:#9aa5b4}.slit span:last-child{flex:1;min-width:0}.slit.f:after{content:"✓";color:#7fce9c;font-size:14px}.slth{flex:none;width:58px;height:40px;border-radius:8px;background:#1b2230 center/cover}
.slr{flex:none;width:40px;height:40px;border-radius:50%;overflow:hidden;background:#1b2230;display:block}.slr>*{width:100%!important;height:100%!important;object-fit:cover;display:block}.slpr{font-size:12.5px;color:#9aa5b4;margin:10px auto;text-align:center;text-wrap:balance}.slav{text-align:center;color:#c3ccd8}.slvi{padding:24vh 0 6px}.slvi p{margin:8px 0;color:#d5dce6}.slcd{display:inline-block;margin:10px 0 4px;background:#eee9db;color:#17130d;padding:12px 22px;font:600 19px/1 'Courier New',monospace;transform:rotate(-1.6deg);box-shadow:0 8px 22px #000a}
.slba{display:flex;flex-direction:column;justify-content:flex-end;min-height:calc(100% - 60px)}.slba.c{justify-content:flex-start;min-height:0;padding-top:10px}.slle{background:#080b10c7;border-radius:13px;padding:11px 14px;margin:8px 0 10px;color:#e3e8ef;font-size:15.5px;line-height:1.5}.slba.c .slle{background:none;padding:0;font-size:14px;color:#b9c3d0}.slle.e{animation:sle .5s both}@keyframes sle{from{opacity:0;transform:translateY(7px)}}.slle.f{border-left:0;color:#fff}.slpt,.slpg{display:flex;flex-wrap:wrap;gap:7px}.slpt button,.slpg button{border:0;background:#ffffff26;border-radius:12px;min-height:42px;padding:8px 13px;font-size:14px;text-align:left}.slpg button{width:100%}.slpt .f,.slpg .f{background:#ffffff12;color:#a8b2c0}.slqu{display:flex;gap:11px;align-items:center}.slqu .slr{width:54px;height:54px}.slqu h2{font-size:19px!important;margin:0!important}.slqu small{color:#a8b2c0}
.slce{position:absolute;inset:0;width:100%;max-width:none!important;background:none;border:0;padding:0;text-align:center}.slt1,.slt2{position:absolute;left:0;right:0;height:9vh;background:#000;top:0}.slt2{top:auto;bottom:0;height:12vh}.sltx{position:absolute;left:20px;right:20px;bottom:15vh;pointer-events:none}.sltx p{max-width:600px;margin:0 auto;font-size:18px;line-height:1.42;text-shadow:0 1px 3px #000,0 0 18px #000;animation:sle .8s both;text-wrap:balance}.sltx b{display:block;font-size:13px;color:#ffb3ab;margin-bottom:3px}.slce>small{position:absolute;bottom:4.5vh;left:0;right:0;color:#8994a3;font-size:12px}.slpu{position:fixed;right:14px;top:calc(env(safe-area-inset-top) + 10px);background:#0009;border:0;border-radius:11px;min-height:38px;padding:6px 13px;font-size:13px!important}
.slme{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px 6px}.slh{color:#9aa5b4;font-size:12.5px}.slo{width:min(420px,92%);height:64px;margin:12px 0}.slm p{font-size:19px;line-height:1.42;margin:9px 0;color:#f2f4f7;animation:sle 1.1s both;text-wrap:balance}.slbt{width:min(300px,100%);min-height:60px}.slno{background:#0c111ad9;border-radius:12px;padding:11px 14px;margin:0 0 7px}
.slsu{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:7px}.slsu button{position:relative;overflow:hidden;border:0;border-radius:13px;background:#0e1219d1;padding:10px 5px 11px;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}.slsu .on{box-shadow:inset 0 0 0 2px #ff6a5c}.slsu b{font-size:13px;line-height:1.15}.slsu small{font-size:11.5px;color:#9aa5b4;line-height:1.2}.slsu i{position:absolute;left:0;bottom:0;height:4px;background:#ff6a5c}
.slqd{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:7px}.slqd button{border:0;border-radius:9px;background:#eee9db;color:#1d1811!important;padding:9px 10px;text-align:left;display:block;box-shadow:0 3px 9px #0007}.slqd b{display:block;font-size:13.5px;line-height:1.2}.slqd small{display:block;font-size:12px;line-height:1.3;color:#57503f;margin-top:3px}.slqd .d{background:#d7e4f2}.slqd .on{box-shadow:0 0 0 3px #ff5a4a,0 6px 16px #000a}.slfx{position:sticky;bottom:0;padding-top:4px}.slfx .slg{box-shadow:0 6px 20px #000c}.slfx .slg:disabled{opacity:1;background:#3a2422;color:#b9a19e}.slde{background:#d7e4f2;color:#14202e;border-radius:12px;padding:12px 14px;margin:4px 0 12px;animation:sle .6s both}.slde p{margin:4px 0 0}.slde small{color:#4c6075}.slde b{display:block;font-size:16px}
.slop{display:flex;flex-wrap:wrap;gap:6px}.slop button{border:0;border-radius:10px;background:#ffffff1c;min-height:38px;padding:6px 11px;font-size:13.5px;text-align:left}.slop .on{background:#eee9db;color:#17130d!important;font-weight:600}.slta>div{display:flex;align-items:center;gap:10px;background:#0e1219d1;border-radius:12px;padding:7px 11px;margin-bottom:6px}.slta i{font-style:normal;width:20px;color:#9aa5b4}.slta img,.slta svg{width:34px!important;height:34px!important;border-radius:50%;object-fit:cover}.slta b{flex:1}.slta small{display:block;color:#ffc27a;font-weight:400;font-size:12px}.slta .p{box-shadow:inset 0 0 0 1.500px #ffc27a}.slfi{padding-top:30vh!important;text-align:center}.slpm{color:#ffc27a;font-weight:600;margin:6px 0}
.sla{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 56px);transform:translateX(-50%);background:#eee9db;color:#17130d;border-radius:11px;padding:8px 15px;text-align:center;box-shadow:0 8px 24px #000b;animation:slav 3.2s both;max-width:86vw;pointer-events:none}.sla small{display:block;font-size:11.5px;color:#7a5b2b}.sla b{font-size:14.5px}@keyframes slav{0%{opacity:0;margin-top:-12px}8%,86%{opacity:1;margin-top:0}100%{opacity:0}}
@media (orientation:landscape) and (max-height:520px){.slca{padding-top:8vh}.slvi{padding-top:6vh}.sltx p{font-size:16.5px}.slm p{font-size:16.5px;margin:5px 0}.slo{height:40px;margin:4px 0}.slme{padding:16px 6px}.slfi{padding-top:6vh!important}}@media (prefers-reduced-motion:reduce){.sli.on,.slle.e,.sltx p,.slm p{animation:none}}`));
return { abre: () => { janela(); capa() }, fecha, entrega, aberto: () => !!R, _: { S, acto, indice, acusa, final, quadro, ate, D } };
};
