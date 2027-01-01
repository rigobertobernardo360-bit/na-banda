// KALUNGA: o Director. Le as historias (nova/h-*.js), decide quando e como contar, e guarda o que foi vivido em P.nb
window.novaKalunga = X => {
const { h, kz, clean, toast, jgCaixa, save, lug, dist, foto, nota, chia, vibra, FR9 } = X, P = () => X.P(), T = () => X.T();
const el = i => document.getElementById(i), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pk = a => a[Math.random() * a.length | 0];
const VIS = ['cena', 'par', 'prova', 'busca', 'foge'];

// ======== ler uma historia ========
const LIDAS = {};
function linhas(t, N) { // le os nos de um texto
  let no = null, ult = null;
  const poe = (a) => { no.l.push(a); return a };
  for (const l0 of t.split('\n')) {
    let l = l0.trim(); if (!l) continue;
    if (l[0] == '=') { N._cap = l.slice(1).split('|'); continue }
    if (l[0] == ':') {
      const [cab, tx] = l.slice(1).trim().split('|').reduce((a, q, i) => i ? [a[0], a[1] ? a[1] + '|' + q : q] : [q, ''], ['', '']), w = cab.split(/\s+/);
      no = { id: w[0], k: w[1], a: w.slice(2).filter(q => !/^t\d$/.test(q) && !/^se=/.test(q)), t: +(/ t(\d)/.exec(' ' + w.slice(2).join(' ')) || [0, 2])[1], se: (/ se=(\S+)/.exec(cab) || [])[1], x: tx, l: [], o: [], al: [], po: [], ir: [], cap: N._cap };
      if (ult) ult.pr = no.id; ult = no; N[no.id] = no; N._o.push(no.id); continue
    }
    let c = ''; const m = /^\[([^\]]*)\]\s*/.exec(l); if (m) { c = m[1]; l = l.slice(m[0].length) }
    if (l[0] == '?') { const [a, b] = l.slice(1).split('->'), [d, e] = (b || '').split(';'); no.o.push({ c, t: a.trim(), d: d.trim(), e: (e || '').trim() }) }
    else if (l.startsWith('->')) no.ir.push({ c, d: l.slice(2).trim() });
    else if (/^\S+ -> /.test(l)) { const [a, b] = l.split(' -> '); no.ir.push({ r: a, d: b.trim() }) }
    else if (l[0] == '!') poe({ c, e: l.slice(1).trim() });
    else if (l[0] == '+') { const [a, b] = l.slice(1).split('::'), i = a.trim().split(' ')[0]; poe({ c, pi: i, n: a.trim().slice(i.length).trim(), x: b.trim() }) }
    else if (l[0] == '@') { const [a, n] = l.slice(1).trim().split('|'), q = a.trim().split(/\s+/); no.al.push({ id: q[0], p: q.slice(1, 4).map(Number), n, l: [] }); no.l = no.al.at(-1).l }
    else if (l[0] == '>') { const [a, n, d] = l.slice(1).trim().split('|'), q = a.split(' '); no.po.push({ l: q[0], pp: q[1], n, d }) }
    else { const q = /^(\w+)(?:\{([^}]*)\})?:\s*(.+)$/.exec(l); if (q) poe({ c, w: q[1], x: q[3] }) }
  }
  return N;
}
function le(id) {
  if (LIDAS[id]) return LIDAS[id];
  const t = window.nbHist?.[id]; if (!t) return null; const H = { id, pp: {}, v: [], N: { _o: [] } }, r = [];
  for (const l of t.split('\n')) {
    if (l[0] == '#') { const [a, n, s] = l.slice(1).trim().split('|'); H.n = n; H.s = s }
    else if (l[0] == '$') { const [k, v] = l.slice(1).trim().split('='), [p, n, s] = v.split(':'); H.pp[k] = { p, n, s } }
    else if (l[0] == '~') { const a = l.slice(1).trim().split(/\s+/), nao = a.at(-1)[0] == '!' ? a.pop().slice(1) : ''; H.v.push([a[0], a.slice(1), nao]) }
    else r.push(l);
  }
  linhas(r.join('\n'), H.N); return LIDAS[id] = H;
}
const abre = t => t.split('\n').map(l => /^\[([^\]]*)\] k\{[^}]*\}: (.+)$/.exec(l)).filter(Boolean).map(m => [m[1], m[2]]);

// ======== memoria ========
const M = () => { const p = P(); const m = p.nb = p.nb || {}; m.me ??= { conf: 0, mem: 0 }; m.sk ??= {}; m.am ??= {}; m.hi ??= []; m.px ??= 0; return m };
const SK = { obs: 'Observação', neg: 'Negociação', int: 'Intuição', cor: 'Coragem', lid: 'Liderança' };
function val(k, H) { const m = M(), a = H?.v || {}; if (k in a) return a[k]; if (k.startsWith('am.')) return m.am[k.slice(3)] || 0; if (k in m.me) return m.me[k]; if (k in SK) return m.sk[k] || 0; return 0 }
function certo(c, H) {
  if (!c) return true; H = H || M().h;
  return c.split(' ou ').some(g => g.trim().split(/\s+/).every(q => {
    let n = false; if (q[0] == '!') { n = true; q = q.slice(1) } let r; const m = /^([\w.]+)([=><])(\S+)$/.exec(q);
    if (q.startsWith('c:')) r = !!H?.pi.some(z => z[0] == q.slice(2)); else if (m) { const v = val(m[1], H); r = m[2] == '=' ? v == m[3] : m[2] == '>' ? +v > +m[3] : +v < +m[3] } else r = !!H?.fl.includes(q);
    return n ? !r : r;
  }));
}
function efeito(e, H) {
  const m = M(), p = P(); let md = [];
  for (const q of (e || '').split(/\s+/).filter(Boolean)) {
    let r;
    if (q.startsWith('f:')) { if (!H.fl.includes(q.slice(2))) H.fl.push(q.slice(2)) }
    else if (q.startsWith('nt:')) { m.nt = q.slice(3); X.noticia(m.nt) }
    else if ((r = /^kz([+-]\d+)$/.exec(q))) { const v = +r[1]; if (v > 0) { if ((m.pg || []).includes(H.id)) continue; (m.pg ??= []).push(H.id); p.kz += v; md.push('+' + kz(v)) } else if (X.tenho() >= -v) { X.tira(-v); md.push('-' + kz(-v)) } }
    else if ((r = /^([\w.]+)([+-]\d+)$/.exec(q))) { const k = r[1], v = +r[2]; if (k.startsWith('am.')) m.am[k.slice(3)] = cl((m.am[k.slice(3)] || 0) + v, -10, 10); else if (k in SK) m.sk[k] = Math.min(20, (m.sk[k] || 0) + v); else m.me[k] = cl((m.me[k] || 0) + v, -20, 20) }
  }
  if (md.length) setTimeout(() => toast(md.join('  ')), 600);
  save();
}
const pode = o => { const r = /kz-(\d+)/.exec(o.e || ''); return !r || X.tenho() >= +r[1] };
const fala = t => t.replace('{par}', clean(P().par || 'A sua família', 16)).replace(/\{([^{}\/]+)\/([^{}]+)\}/g, (_, a, b) => X.oa(a, b));
const quem = w => { const H = le(M().h?.id); return w == 'k' ? { n: 'Kota Kalunga', p: 'kal' } : H?.pp[w] || { n: '', p: 'logo' } };
const MOD = { lemba: 'f-h5', laura: 'f-m6', paulo: 'h6', pesc: 'h8', jojo: 'jojo', enf: 'm2', h1: 'f-h1', h2: 'f-h3' };
const cara = k => { const m = MOD[k], p = quem(k).p; if (m && X.tem(m)) return m; if (m) X.pede(m); return p };
const noDe = id => { const H = le(M().h?.id); return H?.N[id] || SOL()[id] };
let _sol; const SOL = () => _sol = _sol || linhas(window.nbHist?.soltas || '', { _o: [] });

// executa as linhas de um no, uma vez so, e devolve o que se ve e ouve
function batidas(l, H, ja) {
  const B = [];
  for (const q of l) {
    if (!certo(q.c, H)) continue;
    if (q.e != null) { if (!ja) efeito(q.e, H) }
    else if (q.pi) { if (!H.pi.some(z => z[0] == q.pi)) { H.pi.push([q.pi, q.n, q.x]); B.length ? (B.at(-1).pi ??= []).push(q) : B.push({ w: 'n', x: q.x, pi: [q] }) } }
    else B.push({ w: q.w, x: fala(q.x) });
  }
  return B;
}
const seguinte = (N, H, r) => { const s = N.ir.find(q => (r ? q.r == r : !q.r) && certo(q.c, H)); return s ? s.d : r ? N.ir.find(q => q.r == 'tudo')?.d : N.pr };

// ======== comecar, parar, continuar ========
function comeca(id = 'mil') {
  const H = le(id); if (!H) return; const m = M(), v = {};
  const ant = m.hi.filter(z => z[0] == id).at(-1)?.[3] || {};
  for (const [k, l, nao] of H.v) { let c = l.filter(q => !nao || q != v[nao]); if (k == 'q' && c.length > 1) c = c.filter(q => q != ant.q); v[k] = pk(c) }
  m.h = { id, no: H.N._o[0], v, fl: (m.pg || []).includes(id) ? ['japago'] : [], pi: [], ap: [], vi: [], de: [], cv: [], t0: Date.now(), tu: Date.now() }; m.rj = 0; save(); corre(m.h.no);
}
let FILME = null, pend = null, troca = 0; // troca: entre o fim de um filme e o passo seguinte
const aberto = () => !!(FILME || troca || el('nbk') || el('nbd') || el('nbj'));
function vai(no, t) { const H = M().h; H.no = no; H.tu = Date.now(); H.ob = null; H.es = 0; if (t != null) { H.cv.push(t); H.cv = H.cv.slice(-60) } save() }
// passa ao no seguinte, com ou sem filme a correr
function segue(d) {
  const H = M().h; if (!H) return; if (d == 'adia') return adia();
  const N = noDe(d); if (!N) return console.error('kalunga: falta', d);
  if (FILME) { if (VIS.includes(N.k)) { const c = monta(N); if (c) { X.mete(c); X.seg() } return } pend = d; troca = 1; return X.fim(1) }
  corre(d);
}
let emCh = 0; // continua na mesma chamada, sem voltar a tocar
function corre(d) {
  const e0 = emCh, H = M().h, N = noDe(d); emCh = 0; if (!H || !N) return; pinta();
  if (N.k == 'volta') { const L = noDe(N.a[0]); return H.vi.filter(q => L.po.some(z => z.d == q)).length >= +L.a[0] ? corre(seguinte(L, H)) : corre(N.a[0]) }
  if (N.k == 'cruza') return corre(cruza(N, H));
  if (N.k == 'dir') { const d = dirige(H), s = seguinte(N, H); vai(N.id); if (!d) return corre(s); H.vol = s; (H.so ??= []).push(d); save(); return corre(d) }
  if (N.k == 'esp') { if (H.no != N.id || !H.es) { vai(N.id); H.es = Date.now() + (+N.a[0] || 3) * 6e4; save() } return pinta() }
  vai(N.id, N.t);
  if (VIS.includes(N.k)) return filme(N);
  if (N.k == 'tel') return chamada(N, e0);
  if (N.k == 'sms') return sms(N);
  if (N.k == 'rua') { H.ob = { l: N.a[0], pp: N.a[1], x: N.x, d: seguinte(N, H) }; save(); pinta(); return avisa(N.x) }
  if (N.k == 'livre') { save(); pinta(); return H.vi.length ? 0 : escolhe() }
  if (N.k == 'jog') return perito();
  if (N.k == 'fim') return acaba(N);
}
const depois = N => { const H = M().h; if (SOL()[N.id] == N) { return H.vol || le(H.id).N._o[0] } return seguinte(N, H) };
function adia() { const m = M(); m.h = null; m.rj = (m.rj || 0) + 1; m.px = Date.now() + 2 * 864e5; save(); pinta() }
function continua() { const H = M().h; if (!H || aberto()) return; if (X.can()) return toast('A história continua em Luanda'); if (!X.pronto()) return; const N = noDe(H.no); if (!N) return; if (N.k == 'esp') { H.es = 0; return corre(seguinte(N, H)) } if (N.k == 'livre') return escolhe(); if (N.k == 'rua') return rumo(); if (N.k == 'jog') return perito(); corre(H.no) }

// ======== o Director: que emocao falta agora? ========
function cruza(N, H) {
  const p = P(), s = X.sit(), L = [['div', s.div], ['pres', s.pres], ['det', s.det], ['emp', s.emp], ['par', p.par]].filter(q => q[1] && N.ir.some(z => z.r == q[0]));
  const ja = M().cz || []; const q = L.find(z => !ja.includes(z[0])) || L[0]; const r = q ? q[0] : 'tudo'; M().cz = [...ja, r].slice(-6); return N.ir.find(z => z.r == r).d;
}
function dirige(H) {
  const c = H.cv.slice(-4), md = c.reduce((a, b) => a + b, 0) / (c.length || 1), S = SOL(), L = S._o.map(i => S[i]).filter(n => !(H.so || []).includes(n.id) && !(M().sv || []).includes(n.id) && certo(n.se?.replace(/,/g, ' '), H));
  const q = md >= 3 ? L.filter(n => n.t <= 1) : md <= 2 ? L.filter(n => n.t >= 3) : L; // depois do aperto, respirar; depois da calma, apertar
  const n = q.length ? pk(q) : null; if (n) { M().sv = [...(M().sv || []), n.id].slice(-5); return n.id } return null;
}

// ======== cenas: cada fala e um plano, escolhido pela tensao e por quem fala ========
const Z = (a, b) => k => a.map((v, i) => v + (b[i] - v) * k);
const LU = { banco: ['tar', 0], gab: ['ouro', 1], sala: ['sal', 1], rest: ['arm', 1], mesa: ['arm', 1], esq: ['pal', 1], hosp: ['cli', 1], arq: ['pal', 1], trib: ['arm', 1], porto: ['noi', 0], armaz: ['arm', 0], rua: ['tar', 0], mans: ['pal', 1], aero: ['tar', 1] };
const OU = { noi: 'noi', tar: 'tar', cre: 'cre' };
function posto(n, i) { return n < 2 ? 14 : n == 2 ? [-26, 30][i] : n == 3 ? [-50, 4, 58][i] : -70 + i * 46 }
function monta(N) {
  const H = M().h; vai(N.id, N.t);
  const ja = H.ap.includes(N.id); if (!ja) H.ap.push(N.id);
  for (const q of N.l) if (MOD[q.w]) cara(q.w); if (N.k == 'par') { cara('h1'); cara('h2') }
  const B = batidas(N.al.length ? N.l.filter(q => !N.al.some(a => a.l.includes(q))) : N.l, H, ja); H.ap = H.ap.slice(-90); save();
  if (N.k == 'busca') return busca(N, H);
  if (N.k == 'foge') return foge(N, H);
  const par = N.k == 'par', G = [...new Set(B.map(b => b.w).filter(w => w != 'n'))]; if (!par && !G.length && N.a[0] == 'gab') G.push(null); if (['mesa', undefined].includes(N.a[0]) && !par) G.splice(0, 9, 'lemba', 'ondina', 'laura');
  if (!B.length) B.push({ w: 'n', x: '...' });
  const ca = B.map((b, i) => plano(N, B, b, i, G.filter(Boolean), par, i == B.length - 1));
  return ca;
}
const som = t => { if (t >= 5) { nota(44, 2.6, .3, 'sine', 30); nota(880, 1.4, .035, 'sawtooth', 830) } else if (t == 4) { nota(55, 2.4, .2, 'sine', 48); nota(659, .9, .04, 'sine', 622, .5) } else if (t == 3) nota(73, 2, .12, 'sine', 70); else if (t <= 1) [262, 330, 392].forEach((f, i) => nota(f, 1.6, .045, 'sine', f, i * .16)) };
// o tema do Kalunga: quatro notas que voltam, mais lentas ou mais graves conforme a historia
const tema = (g = 1, v = .06) => [[330, 0], [392, .42], [370, .84], [247, 1.45]].forEach(([f, a]) => { nota(f * g, 1.9, v, 'triangle', f * g, a); nota(f * g / 2, 2.4, v * .7, 'sine', f * g / 2, a) });
function capitulo(N) {
  const H = M().h, c = N.cap; if (!c || SOL()[N.id] == N || H.cp == c[0]) return; const pri = !H.cp; H.cp = c[0]; save(); tema(pri ? 1 : .75);
  X.O('nbcp', h('small', {}, pri ? 'Uma história do Kota Kalunga' : 'Capítulo ' + c[0].trim()), h('b', {}, pri ? le(H.id).n : c[1]), pri ? h('small', {}, 'Capítulo 1 · ' + c[1]) : null);
}
function plano(N, B, b, i, G, par, ult) {
  const t = N.t, s0 = N.a[0] || 'mesa', [lz, int] = LU[s0] || LU.rua, l = (par ? N.a.map(q => OU[q]).find(Boolean) : N.a.includes('noi') && !int ? 'nov' : N.a.map(q => OU[q]).find(q => q && q != 'noi')) || lz, ch = N.a.includes('chu') ? 1 : 0, g = b.w == 'n' ? -1 : G.indexOf(b.w), gx = g < 0 ? 0 : posto(G.length, g), m = quem(b.w), nar = b.w == 'n', f = 1 - t * .045;
  const tx = nar ? b.x : b.x, d = cl(1.9 + tx.length * .058, 3, 11), lado = i % 2 ? 1 : -1;
  const me = s0 == 'mesa', ex = me ? -62 : -34, ez = me ? -98 : -86, ey = me ? 44 : 42;
  let c;
  if (par) c = i % 2 ? Z([70, 30, -40, 0, 34, -190, 40], [44, 32, -60, 0, 36, -190, 34]) : Z([-120, 62, 40, 0, 34, -170, 46], [-84, 54, 10, 0, 34, -180, 40]);
  else if (!nar && i % 4 == 3) c = Z([-62, 52, -52, gx, 39, -172, 40 * f], [-54, 50, -62, gx, 40, -172, 34 * f]); // por cima do seu ombro
  else if (!nar && t >= 4) c = Z([gx + lado * 22, 43, -116, gx, 41, -172, 36 * f], [gx + lado * 11, 43, -126, gx, 42, -172, 29 * f]); // aperta
  else if (!nar) c = Z([gx + lado * 34, 44, -92, gx, 39, -172, 42 * f], [gx + lado * 24, 43, -106, gx, 40, -172, 36 * f]);
  else if (ult && t >= 4) c = Z([ex + 50, ey + 5, ez - 42, ex, ey, ez, 34], [ex + 24, ey + 3, ez - 38, ex, ey, ez, 25]); // muito perto da sua cara, no fim
  else if (i % 3 == 1) c = Z([ex - 28, ey + 5, ez - 64, ex, ey - 3, ez, 42], [ex - 20, ey + 4, ez - 54, ex, ey - 2, ez, 36 * f]); // a sua cara
  else if (i % 3 == 2) c = Z([60, 30, -60, 0, 34, -190, 44], [44, 32, -78, 0, 36, -190, 38]);
  else if (s0 == 'mesa') c = Z([34, 72, 30, 4, 36, -165, 56], [-16, 62, 14, 4, 38, -165, 54]); // a mesa toda, a rodar devagar
  else c = Z([120, 86, 70, 0, 34, -150, 52], [86, 70, 40, 0, 36, -160, 46]);
  const esc = ult && N.o.length ? N.o.filter(o => certo(o.c, M().h)) : null;
  const ncp = i == 0 && N.cap && SOL()[N.id] != N && M().h.cp != N.cap[0] ? 2.5 : 0;
  const q = { g: 'ceu', l, d: d + ncp, ch, int, med: cl((t - 1) / 4, 0, 1), sr: 1, lei: 1,
    cam: k => { const z = c(k); if (t >= 4) { z[0] += Math.sin(T() * 1.7) * .9; z[1] += Math.sin(T() * 2.3) * .6 } return z },
    tx: [[(i ? .15 : .7) + ncp, tx, nar ? '' : m.n]],
    n: () => { document.getElementById('fro')?.classList.add('nb'); document.querySelectorAll('.nbgr,.nbfa' + (i ? '' : ',.nbpa')).forEach(e => i && e.matches('.par') || e.remove()); X.O('nbgr c' + t + (s0 == 'porto' || s0 == 'rua' || l == 'noi' ? ' no' : '')); if (i == 0) { som(t); X.O('nbfa' + (par ? ' par' : '')); capitulo(N); if (par) X.O('nbpa', h('b', {}, 'Enquanto isso...')) } if (b.pi) b.pi.forEach((p, j) => setTimeout(() => pista(p), 700 + j * 900)) },
    at: (F, k, v) => lugar(F, s0, { l, par, G, fala: b.w, v, N, t }) };
  if (!ult) return q;
  if (N.k == 'prova') { q.ops = () => [['Mostrar uma prova', () => provas(N), 'v']]; return [q].flat()[0] }
  if (esc?.length) { q.ops = () => esc.map(o => [fala(o.t), () => opta(N, o), pode(o) ? '' : 'fec']); return q }
  q.lig = () => segue(depois(N)); return q;
}
function opta(N, o) {
  const H = M().h; if (!pode(o)) { toast('Não tem esse dinheiro'); return X.tx() && X.repete() } efeito(o.e, H); H.de.push([N.id, clean(o.t.replace(/^"|"$/g, ''), 80)]); H.de = H.de.slice(-40); save();
  segue(o.d == '!' || SOL()[N.id] == N ? depois(N) : o.d);
}
// depois de uma cena sem escolha, uma ligacao invisivel chama a seguinte
const comLig = L => { const u = L.at(-1); if (u?.lig) { const f = u.lig; delete u.lig; L.push({ g: u.g, l: u.l, int: u.int, ch: u.ch, sr: 1, d: 99, cam: u.cam, at: u.at, tx: [[0, '']], n: () => setTimeout(f, 0), tn: () => setTimeout(f, 0) }) } return L };
function filme(N) {
  const c = comLig(monta(N)); FILME = { n: N.id }; pend = null; fechaTudo();
  X.roda(c, () => le(M().h?.id)?.n || '', ok => { FILME = null; const d = pend; pend = null; if (d) setTimeout(() => { troca = 0; corre(d) }, 200); else { troca = 0; pinta(); toast('Guardado. Continua quando quiser') } });
}
X.mete = (m => c => m(comLig(c)))(X.mete);

const cor = t => { document.getElementById('fro')?.classList.add('nb'); document.querySelectorAll('.nbgr,.nbfa,.nbpa').forEach(e => e.remove()); X.O('nbgr c' + t) };
// ---- procurar: tocar nas coisas do sitio
function busca(N, H) {
  const mx = +N.a[1] || 2, s0 = N.a[0], [l, int] = LU[s0], V = (H.bu ??= {})[N.id] ??= [], falta = () => N.al.filter(a => !V.includes(a.id));
  const ver = a => { V.push(a.id); save(); const B = batidas(a.l, H), c = B.map((b, i) => ({ g: 'ceu', l, int, sr: 1, med: .6, lei: 1, d: cl(2 + b.x.length * .058, 3, 11), cam: Z([a.p[0] * .6 + 20, a.p[1] + 24, a.p[2] + 96 - i * 8, a.p[0], a.p[1], a.p[2], 40], [a.p[0] * .8 + 8, a.p[1] + 14, a.p[2] + 66 - i * 8, a.p[0], a.p[1], a.p[2], 32]), tx: [[0, b.x, b.w == 'n' ? '' : quem(b.w).n]], n: () => { cor(3); som(3); b.pi?.forEach((p, j) => setTimeout(() => pista(p), 700 + j * 900)) }, at: F => lugar(F, s0, { l, G: [], so: 1, N, t: 3 }) }));
    c.at(-1).lig = () => V.length >= mx || !falta().length ? segue(seguinte(N, H)) : (X.mete(busca(N, H)), X.seg()); X.mete(c); X.seg() };
  return [{ g: 'ceu', l, int, sr: 1, med: .7, d: 1, cam: k => [Math.sin(T() * .25) * 16, 66, 92, 0, 38, -190, 62], tx: [[0, N.x + ' (' + (mx - V.length) + ')']], n: () => { cor(N.t); som(N.t) }, at: F => lugar(F, s0, { l, G: [], so: 1, N, t: 3 }),
    step: () => { document.getElementById('fro')?.classList.add('nb'); let b = el('nbal'); if (!b) { b = X.O('nbal'); if (!b) return; b.id = 'nbal'; falta().forEach(a => b.append(h('button', { type: 'button', 'aria-label': a.n, onclick: () => { if (b.ja) return; b.ja = 1; b.remove(); X.beep(660, .06); ver(a) } }, h('i'), h('span', {}, a.n)))) } falta().forEach((a, i) => { const p = X.proj(a.p), q = b.children[i]; if (q) { q.hidden = !p; if (p) q.style.transform = `translate(${cl(p.x, 60, innerWidth - 60)}px,${cl(p.y, 120, innerHeight - 190)}px)` } }) },
    ops: () => X.tx() ? falta().map(a => [a.n, () => ver(a)]) : null }];
}
// ---- fugir, de noite, pelas ruas
function foge(N, H) {
  const bom = N.l.find(q => q.w == 'bom').x, mau = N.l.find(q => q.w == 'mau').x; let hp0 = 50, R = '';
  const fimF = v => { const ok = X.tx() ? Math.random() < .6 : hp0 - v.hp < 9; efeito(ok ? 'f:fugiu cor+1' : 'f:apanhado mem+1', H); R = ok ? bom : mau };
  return [{ g: 'ceu', l: 'noi', d: 22, sp: 430, dr: 1, tf: 1, med: 1, sr: 1, cam: (k, v, al) => X.cond(v, al), tx: [[0, N.x], [7, 'As luzes atrás de si aproximam-se.'], [15, 'Ali à frente, um beco. Só mais um pouco!']],
    n: v => { v.hp = hp0 = 50; v.cx = 0; X.big('Conduza!'); som(5); cor(4); X.O('nbfa') }, step: (dt, v) => { v.hp = Math.max(v.hp, 14); v.cx += (v.x - v.cx) * Math.min(1, dt * 1.1); if (v.t >= 21.8 && !R) fimF(v); if ((v.u.n = (v.u.n || 0) - dt) < 0) { v.u.n = 1.1; nota(82, .2, .14, 'square', 78) } },
    at: (F, k, v) => { cidade(F, v); X.traf(F, v); F.car('nbe', v.x, 0, FR9 + v.vx * .0009, 'car', '#1673d1'); const a = 150 + Math.sin(T() * .9) * 26 - k * 20; for (const s of [-1, 1]) { const x = v.cx + s * 34 + Math.sin(T() * 1.3 + s) * 8, z = a + (s > 0 ? 34 : 0); F.car('nbp' + s, x, z, FR9, 'suv', '#0b0d12'); for (const q of [-1, 1]) F.o(x + q * 7, 11, z - 24, 3, 2, 1.5, '#fff3c4') } } },
  { g: 'ceu', l: 'noi', d: 7, sr: 1, med: .7, lei: 1, cam: Z([80, 60, 60, -20, 20, -120, 46], [50, 50, 20, -20, 24, -120, 40]), tn: v => R || fimF(v), tx: [[0, () => R || bom]], n: () => { cor(2); som(2) }, at: F => { lugar(F, 'rua', { l: 'noi', G: [], so: 1, N, t: 3 }); F.car('nbe', -20, -120, .6, 'car', '#1673d1') }, lig: () => segue(seguinte(N, H)) }];
}
function cidade(F, v) {
  const d = v.d % 240; F.b(0, -1, -900, 330, 1, 3200, '#262a33'); for (const s of [-1, 1]) F.b(s * 210, 1, -900, 90, 3, 3200, '#4b4f57');
  for (let i = 0; i < 12; i++) { const z = 260 - i * 240 + d, n = Math.floor(v.d / 240) + i; for (const x of [-80, 0, 80]) F.b(x, .3, z, 3, .5, 70, x ? '#d8dde6' : '#f2c744'); for (const s of [-1, 1]) { const r = Math.abs(Math.sin(n * 12.9 + s * 4.1) * 43758) % 1, a = 110 + r * 220; F.b(s * 330, a / 2, z, 150, a, 190, ['#3a3346', '#2e3b4a', '#47392f', '#37424a'][(n + (s > 0 ? 1 : 0)) % 4]); for (let j = 0; j < 4; j++) F.b(s * 254, 28 + j * a * .2, z - 60 + (j * 53) % 130, 2, 16, 20, (n + j) % 3 ? '#ffcf7a' : '#151a24'); F.l(s * 172, 0, z, s * 172, 92, z, 1.6, '#6d757c'); F.o(s * 164, 92, z, 9, 3, 5, '#ffdf9a') } }
}

// ---- representar: quem fala gesticula conforme a tensao; quem ouve olha para quem fala. Quem mente desvia os olhos
function gesto(k, i, at, dx, t, mente) {
  const q = T(), s = Math.sin(q * 1.9 + i * 2), c = Math.sin(q * 1.13 + i), b = Math.sin(q * .9 + i * 3) * .012;
  if (mente) return { y: .55 + c * .1, p: -.3, i: .05 + b };
  if (!at) return { y: dx ? cl(-dx / 90, -.75, .75) : c * .08, p: -.03 + c * .03, i: b };
  if (t >= 5) return { y: c * .06, p: -.08 + s * .03, i: .09 + b }; // imovel, inclinado para a frente
  if (t == 4) return { y: c * .07, p: -.02 + s * .05, i: .06 + b, d: [.5 + s * .06, 1.5 + s * .16, -.25] };
  if (k == 'laura') return { y: c * .1, p: s * .03, i: b, e: [.35, 1.55, -.75], d: [.35, 1.55, -.75] }; // bracos cruzados
  return { y: c * .12, p: s * .05, i: .02 + b, d: [.35 + s * .1, 1.25 + s * .22, .1], e: i % 2 || s > .2 ? [.3 - s * .08, 1.1 - c * .2, .1] : null };
}
// ---- cenarios
function paredes(F, c, ch, w = 250) { F.b(0, -1, -60, w * 2 + 40, 1, 640, ch); F.b(0, 90, -300, w * 2 + 40, 190, 6, c[0]); for (const s of [-1, 1]) F.b(s * w, 90, -60, 6, 190, 640, c[1] || c[0]) }
const janela = (F, x, fl) => { F.b(x, 100, -296, 70, 100, 2, fl ? '#dfe8ff' : '#14223e'); F.b(x, 100, -294, 3, 100, 2, '#e9e2d2'); F.b(x, 100, -294, 70, 3, 2, '#e9e2d2') };
function mesa(F, x, z, w, d, c) { F.b(x, 27, z, w, 3, d, c); for (const a of [-1, 1]) for (const b of [-1, 1]) F.b(x + a * (w / 2 - 4), 13, z + b * (d / 2 - 4), 4, 26, 4, '#2a1b12') }
const cafe = (F, x, y, z) => { F.c(x, y, z, 5, 1, '#f4efe6'); F.c(x, y + 3, z, 3, 5, '#ffffff'); F.c(x, y + 5.3, z, 2.5, .4, '#2a150c'); F.s(x + Math.sin(T()) * .8, y + 11 + Math.sin(T() * 1.4), z, .8, 3, .8, '#c9ced6') };
function lugar(F, s, o) {
  const fl = X.raio() > 0, l = o.l, no = l == 'noi';
  if (s == 'gab') { X.S.gab(F, 0, { vazio: 1, esc: 0 }); if (o.so) { F.b(-96, 84, -294, 46, 58, 3, '#c9a23a', 0, .09); F.b(-96, 84, -292, 38, 50, 2, '#2f5d50', 0, .09); F.b(34, 24, -140, 16, 1.5, 20, '#7a1420'); cafe(F, -40, 24, -140); F.c(92, 9, -150, 9, 18, '#5a5f68'); for (let i = 0; i < 4; i++) F.s(90 + i * 2, 19 + i % 2 * 2, -150 + i, 3.4, 3, 3.4, '#f4f4f0') } }
  else if (s == 'sala') { X.S.sala(F, 0, { vazio: 1, esc: no }); }
  else if (s == 'rua') { X.S.noite(F, 0, {}); F.b(-120, 30, -230, 60, 60, 30, '#c4472e'); F.b(-120, 64, -214, 70, 4, 50, '#ffc81f') }
  else if (s == 'banco') { F.b(0, -1, -60, 900, 1, 700, '#8f8a80'); F.b(0, 110, -300, 620, 220, 30, '#e7e0d0'); for (let i = 0; i < 6; i++) F.c(-200 + i * 80, 80, -268, 11, 160, '#f5f0e4'); F.b(0, 166, -262, 520, 20, 40, '#d8cfba'); F.b(0, 182, -240, 190, 20, 3, '#0f7a43'); for (let i = 0; i < 4; i++) F.b(0, 2 + i * 3, -236 + i * -9, 470 - i * 14, 4, 20, '#cfc8b8'); F.b(0, 50, -280, 56, 100, 4, '#3a2a1c') }
  else if (s == 'hosp') { paredes(F, ['#cfe3e6', '#bcd6da'], '#dfe9ea'); F.b(0, 62, -296, 500, 6, 2, '#5aa7b0'); for (const q of [-1, 1]) { F.b(q * 150, 17, -210, 60, 8, 120, '#ffffff'); F.b(q * 150, 24, -250, 44, 7, 26, '#e8f4ff'); F.b(q * 150, 8, -210, 56, 10, 110, '#8fa3ad'); F.l(q * 150 + 42, 0, -240, q * 150 + 42, 74, -240, 1, '#9aa7b0'); F.b(q * 150 + 42, 70, -240, 8, 14, 3, '#d8efff'); F.b(q * 196, 80, -200, 2, 150, 170, '#a9d6cf') } janela(F, 0, fl); F.b(0, 180, -120, 90, 3, 14, (T() * 7 | 0) % 23 ? '#ffffff' : '#9fb4bb') }
  else if (s == 'esq') { paredes(F, ['#33507a', '#2b456b'], '#4a5160'); F.b(0, 130, -295, 190, 34, 3, '#10243f'); F.b(0, 130, -293, 120, 14, 1, '#ffc81f'); mesa(F, 0, -140, 150, 46, '#5a4632'); F.b(-44, 33, -140, 24, 10, 30, '#d9c48a'); F.b(-44, 40, -140, 22, 5, 28, '#c9b276'); F.b(40, 36, -140, 26, 18, 4, '#14181f'); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) F.b(q * 190, 30 + i * 46, -280, 70, 40, 26, i % 2 ? '#6c7684' : '#7c8694'); F.c(70, 70, -200, 1, 140, '#2b2f36') }
  else if (s == 'rest' || s == 'mesa') { paredes(F, ['#7a3b26', '#6a3220'], '#5a3d2a'); for (let i = 0; i < 5; i++) { F.l(-200 + i * 100, 190, -200, -200 + i * 100, 130, -200, .6, '#222'); F.s(-200 + i * 100, 124, -200, 9, 9, 9, '#ffd98a') } janela(F, -150, fl); janela(F, 150, fl); if (s == 'mesa') { F.c(0, 27, -128, 46, 3, '#f4efe6'); F.c(0, 13, -128, 6, 26, '#3a2416'); F.b(0, 29.5, -124, 9, 1.4, 16, '#0c0e12'); F.b(0, 30.4, -124, 7.5, .4, 13, (T() * 2 | 0) % 2 ? '#4fd08a' : '#2f9a60'); cafe(F, -26, 29, -134); F.c(44, 31, -132, 1.7, 5, '#8c1420'); F.c(-4, 31, -146, 1.7, 5, '#8c1420') } else { mesa(F, 0, -132, 90, 50, '#8a5a32'); cafe(F, 20, 29, -130); for (const q of [-1, 1]) { mesa(F, q * 150, -210, 70, 50, '#8a5a32') } } }
  else if (s == 'arq') { paredes(F, ['#23262f', '#1c1f27'], '#2c2e35'); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { F.b(q * (80 + i * 62), 24 + j * 40, -270 + i * 14, 54, 36, 30, (i + j) % 2 ? '#56606e' : '#4a5462'); F.b(q * (80 + i * 62), 26 + j * 40, -254 + i * 14, 14, 4, 2, '#c9a23a') } mesa(F, -20, -140, 100, 40, '#3c3026'); F.b(-40, 30, -140, 26, 3, 20, '#8c1420'); F.b(-40, 32, -140, 24, .8, 18, '#f4efe6'); F.l(20, 29, -146, 24, 58, -146, 1, '#222'); F.s(18, 58, -144, 8, 5, 8, '#ffe2a0'); if (o.so) { F.s(96, 6, -130, 7, 5, 4, '#2a2420'); F.s(102, 11, -130, 4, 4, 4, '#2a2420'); for (const e of [-1, 1]) F.s(104.5, 12, -130 + e * 1.6, .8, .8, .8, '#9dff7a') } }
  else if (s == 'porto') { const a = t => Math.sin(T() * 1.1 + t) * 2.5; F.b(0, -3, -60, 420, 4, 420, '#6b543c'); for (let i = 0; i < 14; i++) F.b(0, -.6, 130 - i * 28, 416, .6, 2, '#3e2f20'); F.b(0, -14, -900, 3000, 2, 1300, no ? '#0d2238' : '#2b6f8f'); for (let i = 0; i < 12; i++) F.b(-500 + i * 90, -12 + a(i) * .5, -420 - (i % 4) * 90, 70, .8, 3, no ? '#33557a' : '#9fd0e0'); F.b(70, 2 + a(0), -330, 110, 26, 44, '#1d5fae'); F.b(70, 16 + a(0), -330, 118, 4, 50, '#eef2f6'); F.b(92, 34 + a(0), -330, 36, 34, 32, '#dfe6ee'); F.l(50, 16 + a(0), -330, 50, 100 + a(0), -330, 1.6, '#7a5a36'); F.s(92, 58 + a(0), -330, 4, 4, 4, '#ffcf7a'); for (const q of [-1, 1]) { F.c(q * 190, 14, -200, 8, 34, '#3a2a1c'); F.b(q * 150, 12, -120, 34, 24, 34, '#8a6a42') } F.l(-150, 0, -240, -150, 110, -240, 2, '#565d66'); F.o(-142, 108, -240, 10, 3, 6, '#ffe2a0') }
  else if (s == 'armaz') { F.b(0, -1, -100, 1200, 1, 900, '#8a765c'); for (let i = 0; i < 4; i++) { F.b(-210 + i * 140, 70, -310, 12, 140, 12, '#8f8f8f'); F.b(-210 + i * 140, 140, -310, 150, 8, 14, '#9a9a9a') } F.b(-160, 16, -220, 90, 34, 60, '#a9a296'); for (let i = 0; i < 8; i++) F.b(120 + i % 4 * 24, 7 + (i / 4 | 0) * 13, -220, 22, 12, 30, '#b9a27c'); F.b(200, 90, -300, 10, 180, 10, '#ffc81f'); F.b(120, 178, -300, 190, 8, 8, '#ffc81f'); F.l(50, 174, -300, 50, 110, -300, .8, '#222'); F.c(-70, 9, -150, 12, 18, '#d2691e') }
  else if (s == 'trib') { paredes(F, ['#5a3a22', '#4c3019'], '#7a5636'); F.b(0, 30, -230, 190, 60, 40, '#3a2414'); F.b(0, 62, -230, 200, 4, 48, '#8a5a32'); F.b(0, 120, -294, 70, 70, 3, '#c9a23a'); F.b(0, 120, -292, 58, 58, 2, '#7a1420'); F.p('h4', 0, -262, Math.PI / 2, { y: 34, longa: 1 }, 0, '#101216'); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) F.p(['h1', 'm2', 'h3', 'm4', 'h6', 'm1'][i + (q > 0 ? 3 : 0)], q * (110 + i * 34), -190, q > 0 ? Math.PI * .85 : .15 * Math.PI, { sent: 1, y: 10 }, 0, ['#5a6472', '#7a3b2a', '#2b4f6f'][i]) }
  else if (s == 'aero') { paredes(F, ['#cfe0f2', '#b9cfe6'], '#e3e9f0', 320); for (let i = 0; i < 5; i++) { F.b(-240 + i * 120, 100, -296, 108, 130, 2, '#f0a860'); F.b(-180 + i * 120, 100, -294, 5, 140, 3, '#6d7c8c') } F.b(-60, 78, -290, 150, 16, 2, '#f4f8fb'); F.b(-118, 100, -290, 8, 36, 2, '#1673d1'); F.b(0, 168, -240, 170, 30, 4, '#10243f'); for (let i = 0; i < 3; i++) F.b(0, 176 - i * 8, -237, 150, 3, 1, (T() | 0) % 3 == i ? '#ffc81f' : '#6fb0ff'); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) F.b(q * (80 + i * 34), 14, -230, 28, 5, 24, '#24406e') }
  else if (s == 'mans') { paredes(F, ['#171b28', '#12151f'], '#3a2b20'); F.b(0, 60, -292, 120, 90, 4, '#2c1b12'); F.b(0, 50, -289, 60, 46, 2, '#0a0604'); for (let i = 0; i < 5; i++) F.s(-20 + i * 10, 36 + Math.sin(T() * 6 + i) * 4, -286, 6, 13 + Math.sin(T() * 8 + i * 2) * 4, 3, i % 2 ? '#ff8a2a' : '#ffc14a'); F.b(0, 128, -292, 80, 50, 3, '#c9a23a'); F.b(0, 128, -290, 70, 42, 2, '#26313f'); for (const q of [-1, 1]) { F.b(q * 70, 18, -200, 46, 26, 46, '#5a1a1e'); F.b(q * 92, 34, -200, 10, 50, 48, '#6b2228') } F.c(0, 14, -190, 18, 2, '#8a5a32'); cafe(F, 0, 16, -190) }
  // gente
  const n = o.G.length, w = Math.PI / 2;
  if (o.par) { const a = s == 'porto' ? -170 : -196; for (const q of [-1, 1]) F.p(cara(q < 0 ? 'h2' : 'h1'), q * 27, a, q < 0 ? .25 : Math.PI - .25, { longa: 1, chap: 1, alto: 0 }, 0, '#0b0d12'); return }
  if (o.so) return;
  if (!X.leve() && ['banco', 'aero', 'hosp', 'rua'].includes(s)) for (let i = 0; i < 2; i++) { const a = ((T() * 15 + i * 190) % 460) - 230, v = i ? -1 : 1; F.p(['h2', 'm1'][i], a * v, -252 + i * 14, v > 0 ? 0 : Math.PI, {}, .7, ['#7a3b2a', '#2b4f6f'][i]) }
  const ix = o.G.indexOf(o.fala), xs = ix < 0 ? null : posto(n, ix), qs = M().h?.v.q, cul = { L: 'lemba', O: 'ondina', P: 'laura', V: '' }[qs];
  o.G.forEach((k, i) => { const x = posto(n, i), at = k == o.fala, v = Math.sin(T() * 2.1 + i); F.p(cara(k), x, -172, w + (x + 34) * .004 + (at ? v * .1 : 0), { longa: 1, sent: s == 'mesa' ? 1 : 0, y: s == 'mesa' ? 19 : 0, vi: gesto(k, i, at, xs == null ? 0 : xs - x, o.t || 2, s == 'mesa' && k == cul && !at) }, 0, { ondina: '#15171d', lemba: '#3a2f4a', laura: '#1b3f94', enf: '#e9f4f6', pesc: '#2f6f6a', paulo: '#ff7a1a', valdemar: '#efe6d0', jojo: '#1673d1', h2: '#101216' }[k] || '#4a4a55') });
  F.p('eu', s == 'mesa' ? -62 : -34, s == 'mesa' ? -98 : -86, FR9 + .35, { sent: s == 'mesa' ? 1 : 0, y: s == 'mesa' ? 19 : 0 }, 0);
}

// ======== pistas e provas ========
function pista(p) { nota(784, .5, .07, 'sine', 784); nota(1175, .8, .06, 'sine', 1175, .14); vibra(40); const e = h('div', { class: 'nbpi', role: 'status' }, h('small', {}, 'Nova pista'), h('b', {}, p.n)); document.querySelectorAll('.nbpi').forEach(q => q.remove()); document.body.append(e); setTimeout(() => e.remove(), 3600) }
function provas(N) {
  const H = M().h, v = quem(N.l.filter(q => q.w && certo(q.c, H)).at(-1)?.w), fr = fala(N.l.filter(q => q.w && certo(q.c, H)).at(-1)?.x || '');
  janelaD('Que prova mostra?', [h('p', { class: 'nbct' }, h('b', {}, v.n + ': '), fr), ...[...H.pi].reverse().map(z => h('button', { type: 'button', class: 'nbli', onclick: () => { el('nbd').remove(); H.de.push([N.id, 'Mostrou: ' + z[1]]); if (z[0][0] == H.v.f) efeito('f:mostrouf', H); segue(seguinte(N, H, z[0][0] == H.v.q ? 'certo' : 'errado')) } }, h('b', {}, z[1]), h('small', {}, z[2])))], () => X.tx() && X.repete());
  if (!H.pi.length) segue(seguinte(N, H, 'errado'));
}

// ======== telefone ========
function toca(nome, atende, nao) {
  fechaTudo(); X.cala(1); X.para(); const t = () => { [0, 420].forEach(a => setTimeout(() => el('nbk')?.dataset.r && X.beep(440, .3, 'sine', .09), a)); vibra([250, 120, 250]) }; t(); const iv = setInterval(t, 2300); let to; const fe = () => { clearInterval(iv); clearTimeout(to); el('nbk')?.remove(); X.cala(0) };
  const rj = () => { fe(); window.nbTel?.(0); nao?.() }; const d = h('div', { id: 'nbk', role: 'dialog', 'aria-label': 'Chamada de ' + nome }, h('div', { class: 'nbkf' }, foto('kal')), h('small', {}, 'Chamada recebida'), h('h2', {}, nome), h('div', { class: 'nbkb' }, h('button', { type: 'button', onclick: rj }, 'Agora não'), h('button', { type: 'button', class: 's', onclick: () => { fe(); window.nbTel?.(1); atende() } }, 'Atender'))); d.dataset.r = 1; document.body.append(d); to = setTimeout(rj, 22e3);
}
function contexto(H) { const s = X.sit(), L = abre(window.nbHist?.aberturas || ''), R = abre(window.nbHist?.regressos || ''), m = M(); if (m.rj0) { m.rj0 = 0; return R.find(q => q[0] == 'recusou')[1] } if (m.zg) { m.zg = 0; return R.find(q => q[0] == 'zangado')[1] } const k = ['festa', 'fora', 'pres', 'dir', 'det', 'div', 'emp', 'rico', 'noite', 'casa', 'pobre'].filter(q => s[q]); const u = k.find(q => !(m.ab || []).includes(q)) || ''; m.ab = [...(m.ab || []), u].slice(-5); return L.find(q => q[0] == u)[1] }
let chamada = function (N, dentro) {
  const H = M().h; if (!dentro) return toca('Kota Kalunga', () => chamada(N, 1), () => { H.es = Date.now() + 6 * 6e4; save(); pinta(); toast('Sem problema. Ele volta a ligar') });
  H.es = 0; const ja = H.ap.includes(N.id); if (!ja) H.ap.push(N.id); const B = batidas(N.l, H, ja); if (N.id == le(H.id).N._o[0]) { H.ctx ??= contexto(H); B.unshift({ w: 'k', x: H.ctx }) } save();
  fechaTudo(); X.cala(1); X.para(); som(N.t);
  const tx = h('div', { class: 'nbkt', 'aria-live': 'polite' }), op = h('div', { class: 'nbko' }), re = h('small', {}, '00:00'), t0 = Date.now(), d = h('div', { id: 'nbk', class: 'on', role: 'dialog', 'aria-label': 'Chamada com o Kota Kalunga' }, h('div', { class: 'nbkf' }, foto('kal')), h('h2', {}, 'Kota Kalunga'), re, tx, op);
  document.body.append(d); let tm = 0, i = -1, j = 0, pt = [], viv = true; const rl = setInterval(() => { if (!d.isConnected) return clearInterval(rl); const s = (Date.now() - t0) / 1e3 | 0; re.textContent = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') }, 500);
  const fe = () => { viv = false; clearTimeout(tm); clearInterval(rl); X.vxPara(); d.remove(); X.cala(0) };
  const parte = () => { if (!viv) return; clearTimeout(tm); if (j >= pt.length) return tm = setTimeout(prox, 900); const p = pt[j++]; tx.append(h('p', {}, p)); tx.scrollTop = 9e9; const T0 = pt.join(' ').length, du = d.du ? d.du * p.length / T0 * 1e3 : 900 + p.length * 62; tm = setTimeout(parte, du) };
  const prox = () => { if (!viv) return; clearTimeout(tm); i++; const b = B[i]; if (!b) return fimC(); if (b.w != 'k') { tx.replaceChildren(h('p', { class: 'n' }, b.x)); return tm = setTimeout(prox, 1200 + b.x.length * 58) }
    pt = b.x.split('|').map(s => s.trim()); j = 0; tx.replaceChildren(); d.du = 0; const t = pt.join(' ');
    if (X.vxDiz(t)) { let n = 0; const esp = () => { if (!viv) return; const q = X.vxDur(); if (q) { d.du = q + .1; return parte() } if (n++ > 24) { X.vxPara(); return parte() } tm = setTimeout(esp, 90) }; esp() } else parte() };
  tx.onclick = () => { if (!viv || i >= B.length) return; clearTimeout(tm); if (j < pt.length) { while (j < pt.length) tx.append(h('p', {}, pt[j++])); tm = setTimeout(prox, 2600) } else { X.vxPara(); prox() } };
  const fimC = () => { i = 1e3; const L = N.o.filter(o => certo(o.c, H)); op.replaceChildren(...(L.length ? L.map(o => h('button', { type: 'button', onclick: () => { fe(); emCh = 1; opta(N, o); emCh = 0 } }, o.t)) : [h('button', { type: 'button', onclick: () => { fe(); segue(depois(N)) } }, 'Desligar')])) };
  B.forEach(b => b.pi?.forEach(p => setTimeout(() => d.isConnected && pista(p), 3500))); tm = setTimeout(prox, 500);
}
function sms(N) {
  const H = M().h, ja = H.ap.includes(N.id); if (!ja) H.ap.push(N.id); const B = batidas(N.l, H, ja), de = B.find(b => b.w == 'd')?.x || 'Mensagem', L = N.o.filter(o => certo(o.c, H)); save(); fechaTudo(); vibra([90, 60, 90]); X.beep(1320, .09, 'sine', .07); som(N.t);
  const b = h('div', { class: 'nbko' }, ...(L.length ? L.map(o => h('button', { type: 'button', onclick: () => { d.remove(); opta(N, o) } }, o.t)) : [h('button', { type: 'button', onclick: () => { d.remove(); segue(depois(N)) } }, 'Guardar o telefone')]));
  const d = h('div', { id: 'nbk', class: 'sms', role: 'dialog', 'aria-label': de }, h('div', { class: 'nbtl' }, h('header', {}, h('b', {}, de)), ...B.filter(q => q.w == 'm').map((q, i) => h('p', { style: 'animation-delay:' + (.5 + i * 1.5) + 's' }, q.x))), b); document.body.append(d);
}

// ======== a cidade: objectivos, gente a espera, escolhas ========
const avisa = t => X.card('Novo passo', t, 'Mostrar', rumo);
const alvos = () => { const H = M().h; if (!H || X.can()) return []; const N = noDe(H.no); if (N?.k == 'rua' && H.ob) return [H.ob]; if (N?.k == 'livre') return N.po.filter(q => !H.vi.includes(q.d)).map(q => ({ l: q.l, pp: q.pp, x: q.n, d: q.d, po: 1 })); return [] };
const onde = a => { const l = lug(a.l); return l && { x: l.x + 34, y: l.y + 2 } };
function alvo() { if (aberto() || X.dir()) return null; for (const a of alvos()) { const p = onde(a); if (p && dist(p, X.car()) < 92 && dist(lug(a.l), X.car()) > 24) return { t: a.pp ? 'Falar: ' + quem(a.pp).n.replace(/^(Dr\.|Mestre|Inspetora|Enfermeira|Kota) /, '').split(' ')[0] : 'Entrar', f: () => chega(a) } } return null }
function chega(a) { const H = M().h; if (a.po) { H.vi.push(a.d); save() } segue(a.d) }
function desenha(boneco) { for (const a of alvos()) { const p = onde(a), c = X.car(); if (p && a.pp && dist(p, c) < 520) boneco({ ph: 1, pers: cara(a.pp) }, p.x, p.y, dist(p, c) < 160 ? Math.atan2(c.y - p.y, c.x - p.x) : 1.57, { ondina: '#15171d', lemba: '#3a2f4a', laura: '#1b3f94', enf: '#e9f4f6', pesc: '#2f6f6a', paulo: '#ff7a1a' }[a.pp] || '#333', 0, 0, { longa: 1 }) } }
const nomes = () => alvos().filter(a => a.pp).map(a => ({ n: quem(a.pp).n, p: onde(a) })).filter(a => a.p && dist(a.p, X.car()) < 330);
function rumo() { const A = alvos(); if (!A.length) return diario(); if (A.length > 1) return escolhe(); const a = A[0], l = lug(a.l); jgCaixa(l.n, a.x, [['Ir já', () => X.vai(a.l), 'v', 'De mota até à porta'], ['Vou pela rua', null, ''], ['Ver o diário', diario, '']], quem(a.pp)?.p) }
function escolhe() { const H = M().h, N = noDe(H.no), L = alvos(), f = +N.a[0] - H.vi.filter(q => N.po.some(z => z.d == q)).length; if (X.can()) return toast('A história continua em Luanda'); janelaD('Para onde vai agora?', [h('p', { class: 'nbct' }, 'Só dá tempo para mais ' + f + (f == 1 ? ' visita' : ' visitas') + '. O que não vir, não saberá.'), ...L.map(a => h('button', { type: 'button', class: 'nbli ft', onclick: () => { el('nbd').remove(); X.vai(a.l) } }, foto(quem(a.pp).p), h('span', {}, h('b', {}, a.x), h('small', {}, lug(a.l).n))))]) }

// ---- pedir a outra pessoa: so ela ve os papeis
function perito() {
  const H = M().h, N = noDe(H.no), q = N.l.find(z => z.w == 'q').x, L = X.online().filter(u => u.id != H.pe?.id).slice(0, 12), p = H.pe; if (p?.r != null) return voltou(); const mais = !p || Date.now() - p.t > 12e4;
  janelaD('Precisa de outros olhos', [h('p', { class: 'nbct' }, p ? p.n + ' tem os papéis na mão. Pode continuar a jogar: avisamos quando responder.' + (mais && L.length ? ' Está a demorar? Peça também a outra pessoa.' : '') : 'Há três papéis e dois são falsos. Escolha alguém que esteja a jogar. Só essa pessoa os vai ver.'), ...(!mais ? [] : L.map(u => h('button', { type: 'button', class: 'nbli ft', onclick: () => { H.pe = { i: Math.random().toString(36).slice(2, 9), id: u.id, n: clean(u.n, 14), t: Date.now() }; save(); X.envia(u.id, 'NBP#' + H.pe.i); el('nbd').remove(); toast('Enviado a ' + H.pe.n); pinta() } }, foto(u.pp, u.id), h('span', {}, h('b', {}, clean(u.n, 14)), h('small', {}, 'Está a jogar agora'))))), p || L.length ? null : h('p', { class: 'nbct' }, 'Agora não há mais ninguém na rua. Pode esperar ou seguir sem ajuda.'), h('button', { type: 'button', class: 'nbbt', onclick: () => { el('nbd').remove(); opta(N, N.o[0]) } }, 'Seguir sem ajuda')]);
}
function voltou() { const H = M().h, N = noDe(H.no); if (N?.k != 'jog' || H.pe?.r == null) return; const o = N.l.filter(z => z.w == 'o')[H.pe.r]?.x || '', bom = H.pe.r == 1; jgCaixa(H.pe.n + ' respondeu', '"' + o + '."' + (bom ? (H.pi.some(z => z[0] == 'N3') ? ' Ondina falou-lhe de dois abraços. Bate certo.' : ' Um pormenor assim não se inventa. Bate certo.') : ' Faz sentido. Mas alguma coisa nisso não o deixa descansado.'), [['Continuar', () => { efeito('f:j' + H.pe.r + ' conf+1', H); if (bom && !H.pi.some(z => z[0] == 'J1')) { const c = { pi: 'J1', n: 'A carta é verdadeira', x: H.pe.n + ' viu três papéis e escolheu a carta. Os outros dois são falsos.' }; H.pi.push(['J1', c.n, c.x]); pista(c) } H.de.push([N.id, 'Pediu ajuda a ' + H.pe.n]); save(); segue(seguinte(N, H)) }, 'v']], 'msg') }
const vistos = []; // quem ja pediu ajuda na ultima hora
function msg(m, n, p) { // mensagens entre jogadores
  const i = String(p[1] || '').slice(0, 12).replace(/\W/g, ''), de = m.de;
  if (p[0] == 'NBP') { const N = le('mil')?.N.jg; if (!N || m.t && Date.now() - m.t > 864e5) return; const ag = Date.now(); while (vistos[0] && ag - vistos[0][1] > 36e5) vistos.shift(); if (vistos.length >= 4 || vistos.some(z => z[0] == de && ag - z[1] < 6e5)) return; vistos.push([de, ag]); const q = N.l.find(z => z.w == 'q').x, o = N.l.filter(z => z.w == 'o'); X.card(n + ' precisa de si', 'Três papéis. Só você os pode ver', 'Ver os papéis', () => jgCaixa('Três papéis', q, o.map((z, j) => [z.x, () => { X.envia(de, 'NBR#' + i + '#' + j); toast('A sua resposta foi para ' + n); efeitoLeve() }, '']), 'msg'), de) }
  else if (p[0] == 'NBR') { const H = M().h; if (!H?.pe || H.pe.i != i || H.pe.id != de || H.pe.r != null || !/^[0-2]$/.test(p[2])) return; H.pe.r = +p[2]; save(); if (noDe(H.no)?.k == 'jog') X.card(H.pe.n + ' respondeu', 'Já viu os três papéis', 'Ouvir', voltou) }
}
function efeitoLeve() { const m = M(); m.sk.obs = Math.min(20, (m.sk.obs || 0) + 1); save() }

// ======== diario e fim ========
function janelaD(t, l, x) { el('nbd')?.remove(); X.para(); const sai = () => { d.remove(); x?.() }, d = h('div', { id: 'nbd', role: 'dialog', 'aria-label': t, onclick: e => e.target == d && sai() }, h('div', {}, h('header', {}, h('h2', {}, t), h('button', { type: 'button', 'aria-label': 'Fechar', onclick: sai }, '×')), h('div', { class: 'nbdc' }, ...l.filter(Boolean)))); document.body.append(d); return d }
function diario() {
  const m = M(), H = m.h, S = H && le(H.id), N = H && noDe(H.no), b = (t, ...l) => h('section', {}, h('h3', {}, t), ...l);
  const am = Object.entries(m.am).filter(q => q[1]), nm = k => k == 'casa' ? clean(P().par || 'A sua casa', 16) : le('mil')?.pp[k]?.n, rl = v => v >= 4 ? 'Confia em si' : v > 0 ? 'Gosta de si' : v <= -4 ? 'Não o perdoa' : 'Desconfia de si';
  janelaD('Diário', [
    H ? b('Agora', h('div', { class: 'nbag' }, h('small', {}, S.s), h('b', {}, S.n), h('p', {}, N?.k == 'rua' ? N.x : N?.k == 'livre' ? 'Escolher quem visitar' : N?.k == 'jog' ? 'Pedir ajuda a outro jogador' : N?.k == 'esp' ? 'À espera de uma chamada' : 'A meio de uma cena'), h('button', { type: 'button', class: 'nbbt', onclick: () => { el('nbd').remove(); continua() } }, 'Continuar'))) : b('Agora', h('div', { class: 'nbag' }, h('b', {}, m.hi.length ? 'Nenhuma história a correr' : 'O Kalunga tem uma história para si'), h('button', { type: 'button', class: 'nbbt', onclick: () => { el('nbd').remove(); liga() } }, m.hi.length ? 'Viver outra vez' : 'Atender'), m.hi.length ? h('small', {}, 'A verdade muda de cada vez') : null)),
    H?.pi.length ? b('Pistas (' + H.pi.length + ')', ...[...H.pi].reverse().map(z => h('div', { class: 'nbli' }, h('b', {}, z[1]), h('small', {}, z[2])))) : null,
    H ? b('Perguntas em aberto', ...[[1, 'Quem assinou por um morto?'], [H.pi.some(z => z[0] == 'K1'), 'Onde estava o Kalunga nessa noite?'], [H.fl.includes('seguido'), 'Quem anda atrás de si?'], [H.pi.some(z => z[0] == 'N7' || z[0] == 'N5'), 'Quem serve o café?']].filter(q => q[0]).map(q => h('p', { class: 'nbpe' }, q[1]))) : null,
    am.length ? b('Pessoas', ...am.filter(q => nm(q[0])).map(([k, v]) => h('div', { class: 'nbli ft' }, k == 'casa' ? foto('logo') : foto(le('mil').pp[k].p), h('span', {}, h('b', {}, nm(k)), h('small', {}, rl(v)))))) : null,
    H?.de.length ? b('O que decidiu', ...H.de.slice(-8).reverse().map(z => h('p', { class: 'nbpe' }, z[1]))) : null,
    Object.keys(m.sk).length ? b('O que aprendeu', h('div', { class: 'nbsk' }, ...Object.entries(m.sk).map(([k, v]) => h('span', {}, SK[k] + ' ' + v)))) : null,
    m.hi.length ? b('Histórias vividas', ...[...m.hi].reverse().slice(0, 6).map(z => h('div', { class: 'nbli' }, h('b', {}, le(z[0])?.n || z[0]), h('small', {}, 'Acabou: ' + z[2])))) : null]);
}
const FINS = { fim1: 'com a verdade à luz do dia', fim2: 'com a verdade nas mãos de quem a merecia', fim3: 'com dinheiro e sem paz' };
function acaba(N) {
  const m = M(), H = m.h, S = le(H.id), f = ['fim1', 'fim2', 'fim3'].find(q => H.fl.includes(q)) || 'fim1'; m.hi.push([H.id, f, FINS[f], H.v, Date.now()]); m.hi = m.hi.slice(-30); m.px = Date.now() + 20 * 36e5; m.zg = H.fl.includes('corta') || H.fl.includes('zanga') ? 1 : 0; const pi = H.pi.length, de = H.de.slice(-40); m.h = null; save(); pinta(); X.acabou(H.id); som(1);
  janelaD(S.n, [h('div', { class: 'nbag fi' }, h('small', {}, 'Acabou'), h('b', {}, FINS[f][0].toUpperCase() + FINS[f].slice(1)), h('p', {}, 'Encontrou ' + pi + ' pistas e tomou ' + de.length + ' decisões. Outra pessoa, com esta mesma história, encontrará outra verdade.')), h('h3', {}, 'O seu caminho'), ...de.slice(-7).map(z => h('p', { class: 'nbpe' }, z[1])), h('button', { type: 'button', class: 'nbbt', onclick: () => { el('nbd').remove(); X.opina() } }, 'Dizer o que achei da história'), h('button', { type: 'button', class: 'nbbt lt', onclick: () => el('nbd').remove() }, 'Voltar à rua')]);
}
function liga() { const m = M(); if (m.h) return continua(); if (!X.can() && !X.pronto()) return; if (X.can()) return toast('O Kota Kalunga só atende em Luanda'); m.rj0 = m.rj ? 1 : 0; comeca('mil') }

// ======== passo na rua ========
function fechaTudo() { for (const i of ['nbk', 'nbd', 'aviso']) { const e = el(i); if (i != 'aviso') e?.remove() } X.limpa(); X.fecha() }
function pinta() {
  const H = M().h; if (H && !noDe(H.no)) { H.no = le(H.id).N._o[0]; H.es = 0; save() } const N = H && noDe(H.no), ver = H && N && X.rua() && !aberto() && !X.can(); let e = el('nbo'); if (!ver) return e?.remove();
  const t = N.k == 'rua' ? N.x : N.k == 'livre' ? 'Escolha quem visitar' : N.k == 'jog' ? (H.pe ? H.pe.r != null ? H.pe.n + ' respondeu' : 'À espera de ' + H.pe.n : 'Peça ajuda a alguém') : N.k == 'esp' || H.es ? '' : 'Continuar a história'; if (!t) return e?.remove();
  if (!e) { e = h('button', { id: 'nbo', type: 'button', onclick: () => { const k = noDe(M().h?.no)?.k; k == 'rua' || k == 'livre' ? rumo() : continua() } }); (el('hud') || document.body).append(e) } if (e.t != t) { e.t = t; e.replaceChildren(foto(N.k == 'rua' ? quem(N.a[1])?.p || 'kal' : 'kal'), h('span', {}, t)) }
}
let t9 = 0, ini = Date.now();
function passo() { // de 2 em 2 segundos
  const a = Date.now(); if (a - t9 < 1900) return; t9 = a; pinta(); if (aberto() || !X.calmo()) return; const m = M(), H = m.h;
  if (H) { const N = noDe(H.no); if (H.es && a > H.es) { if (N.k == 'esp') { const s = seguinte(N, H), q = noDe(s); H.es = 0; if (q.k == 'tel') return corre(s); H.es = a + 9e5; save(); return X.card('Kota Kalunga', 'Alguém está à sua espera lá fora', 'Ir ver', () => M().h?.no == N.id && corre(s)) } if (N.k == 'tel') { H.es = 0; return corre(H.no) } } return }
  if (!m.hi.length && (P().day >= 2 || performance.now() > 3e5) && a - ini > 4e4 && a > (m.px || 0) && !X.can()) { m.px = a + 864e5; save(); m.rj0 = m.rj ? 1 : 0; toca('Kota Kalunga', () => { comecaJa() }, () => { toast('Sem problema. Ele volta a ligar outro dia') }) }
}
function comecaJa() { const o = toca0; toca0 = 1; comeca('mil'); toca0 = o }
let toca0 = 0; const ch0 = chamada; chamada = (N, d) => ch0(N, d || toca0); // ja atendeu: nao volta a tocar

// ======== aspecto ========
document.head.append(h('style', {}, `
#nbk{position:fixed;inset:0;z-index:72;display:flex;flex-direction:column;align-items:center;gap:6px;padding:calc(46px + env(safe-area-inset-top)) 20px calc(24px + env(safe-area-inset-bottom));background:radial-gradient(120% 70% at 50% 18%,#1d3f73,#0a1629 70%);color:#fff;font-family:Rubik,sans-serif;text-align:center;animation:nbfe .35s}
#nbk h2{font-size:22px;margin:8px 0 0}#nbk>small{font-size:13.5px;color:#a9c6ec;font-variant-numeric:tabular-nums}
.nbkf{width:104px;height:104px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 5px #ffffff1f,0 0 0 13px #ffffff0d;flex:none}.nbkf>*{width:100%!important;height:100%!important;object-fit:cover;display:block;border-radius:50%}
#nbk[data-r] .nbkf{animation:nbto 1.15s infinite}@keyframes nbto{50%{box-shadow:0 0 0 12px #ffffff26,0 0 0 26px #ffffff0f}}
.nbkb{margin-top:auto;display:flex;gap:12px;width:100%;max-width:340px}#nbk button{border:0;border-radius:15px;min-height:46px;padding:9px 14px;font:600 14.5px/1.25 Rubik,sans-serif;color:#fff;background:#ffffff24}.nbkb button{flex:1}#nbk .nbkb .s{background:#17935a}
.nbkt{flex:1;width:100%;max-width:400px;display:flex;flex-direction:column;justify-content:center;gap:9px;overflow:auto}.nbkt p{margin:0;font-size:18px;line-height:1.42;font-weight:500;animation:nbfe .5s;text-wrap:balance}.nbkt p.n{font-style:italic;color:#c8daf3;font-weight:400}
.nbko{display:grid;gap:8px;width:100%;max-width:360px}#nbk .nbko button{background:#eaf3ff;color:#0b2c57;animation:nbfe .4s}
#nbk.sms{justify-content:center;gap:18px}.nbtl{width:100%;max-width:330px;background:#dcebff;border-radius:22px;padding:0 12px 14px;color:#10243f;text-align:left;overflow:hidden}.nbtl header{margin:0 -12px 12px;padding:12px 16px;background:#1b3f74;color:#fff;font-size:14.5px}.nbtl p{margin:0 0 7px;background:#fff;border-radius:14px 14px 14px 4px;padding:9px 12px;font-size:15px;line-height:1.35;width:fit-content;max-width:92%;opacity:0;animation:nbfe .4s forwards}
@keyframes nbfe{from{opacity:0}to{opacity:1}}
#nbd{position:fixed;inset:0;z-index:74;display:grid;place-items:center;padding:14px;background:#06101fa8;animation:nbfe .2s}#nbd>div{width:100%;max-width:390px;max-height:min(82vh,620px);display:flex;flex-direction:column;background:linear-gradient(#e8f2ff,#d6e7ff);border-radius:20px;color:#10243f;overflow:hidden}
#nbd header{display:flex;align-items:center;justify-content:space-between;padding:12px 12px 8px 16px}#nbd h2{font-size:17px;margin:0}#nbd header button{width:34px;height:34px;border:0;border-radius:50%;background:#fff;font-size:20px;line-height:1;color:#10243f}
.nbdc{overflow:auto;padding:0 12px 14px}.nbdc h3{font-size:12.5px;margin:14px 4px 6px;color:#3d5a80;font-weight:600}.nbdc section:first-child h3{margin-top:2px}.nbct{font-size:14px;line-height:1.4;margin:0 4px 10px}
.nbli{display:block;width:100%;text-align:left;background:#fff;border:0;border-radius:13px;padding:9px 12px;margin:0 0 6px;color:#10243f;font-family:Rubik,sans-serif}.nbli b{display:block;font-size:14px;font-weight:600}.nbli small{display:block;font-size:12.5px;line-height:1.35;color:#47607f;margin-top:2px}.nbli.ft{display:flex;gap:10px;align-items:center}.nbli.ft>:first-child{width:36px!important;height:36px!important;border-radius:50%;flex:none;object-fit:cover}button.nbli:active{background:#f0f6ff}
.nbag{background:#fff;border-radius:15px;padding:12px;display:grid;gap:5px}.nbag b{font-size:16px}.nbag p{margin:0;font-size:13.5px;line-height:1.4}.nbag small{font-size:12px;color:#47607f}.nbag.fi{text-align:center}
.nbbt{border:0;border-radius:13px;min-height:42px;width:100%;margin-top:8px;background:#0560d9;color:#fff;font:600 14.5px Rubik,sans-serif}.nbbt.lt{background:#fff;color:#0b4fae}.nbpe{margin:0 0 5px;padding:8px 12px;background:#ffffff8c;border-radius:11px;font-size:13.5px;line-height:1.35}.nbsk{display:flex;flex-wrap:wrap;gap:6px}.nbsk span{background:#fff;border-radius:99px;padding:5px 11px;font-size:12.5px}
#nbo{position:absolute;left:8px;top:calc(104px + env(safe-area-inset-top));display:flex;align-items:center;gap:5px;height:24px;min-height:0;max-width:min(190px,54vw);border:0;border-radius:12px;padding:0 9px 0 3px;background:#0b143055;color:#fff;font:500 11px/1 Rubik,sans-serif;text-shadow:0 1px 3px #000;text-align:left;pointer-events:auto}body.hq #nbo{top:calc(var(--hqb) + 5px)}#nbo::after{content:'';position:absolute;inset:-9px 0 -4px}#nbo>:first-child{width:18px!important;height:18px!important;border-radius:50%;flex:none;object-fit:cover}#nbo span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.3}
.nbpi{position:fixed;z-index:75;left:50%;top:calc(64px + env(safe-area-inset-top));transform:translateX(-50%);background:#eaf3ff;color:#10243f;border-radius:14px;padding:7px 15px;text-align:center;font-family:Rubik,sans-serif;box-shadow:0 8px 24px #0006;animation:nbpi 3.6s both;pointer-events:none;max-width:82vw}.nbpi small{display:block;font-size:11.5px;color:#3d5a80}.nbpi b{font-size:14px}@keyframes nbpi{0%{opacity:0;margin-top:-16px}8%,88%{opacity:1;margin-top:0}100%{opacity:0}}
.nbfa{position:absolute;inset:0;background:#000;animation:nbfa 1s both;pointer-events:none}@keyframes nbfa{to{opacity:0}}.nbfa.par{animation:nbfp 1s both;background:#060c18}@keyframes nbfp{to{opacity:.24}}
.nbpa{position:absolute;inset:0;pointer-events:none;border:solid #000;border-width:13vh 0}.nbpa b{position:absolute;left:18px;top:14px;color:#fff;font:500 15px Rubik,sans-serif;animation:nbfe 1.4s}
.nbal{position:absolute;inset:0;pointer-events:none}.nbal button{position:absolute;left:0;top:0;width:0;height:0;border:0;padding:0;background:none;pointer-events:auto}.nbal i{position:absolute;left:-19px;top:-19px;width:38px;height:38px;border-radius:50%;background:#ffffff2e;border:2px solid #fff;animation:nbto2 1.5s infinite}.nbal span{position:absolute;top:23px;left:0;transform:translateX(-50%);white-space:nowrap;background:#0c1f3ce0;color:#fff;border-radius:99px;padding:4px 10px;font:500 12px Rubik,sans-serif}#nbal button:nth-child(odd) span{top:-45px}
#fro.nb .frx{left:22px;right:22px}#fro.nb .frx p{background:none!important;box-shadow:none;border:0;text-shadow:0 1px 2px #000,0 0 14px #000d;font-weight:500;animation:nbfe .45s}#fro.nb .frx b{display:block;font-size:12.5px;font-weight:500;color:#ffdf9a;margin-bottom:2px;letter-spacing:.01em}#fro.nb .frr{background:none;font-size:13px;font-weight:500;opacity:.8}#fro.nb .frb button{min-height:38px;font-size:13px;font-weight:500;background:#0006;border-color:#fff4}
.qdo.nbgr,.qdo.nbfa{max-width:none;margin:0}
.nbgr{position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,#000c 6%,#0007 26%,#0000 48%),radial-gradient(95% 75% at 50% 42%,#0000 55%,#0009 100%)}
.nbgr.c0,.nbgr.c1{background:linear-gradient(0deg,#1a0c00cc 6%,#1a0c0066 26%,#0000 48%),radial-gradient(70% 50% at 92% 6%,#ffb35a4d,#0000 70%)}
.nbgr.c3{background:linear-gradient(0deg,#00080fd9 6%,#00080f80 26%,#0000 48%),linear-gradient(160deg,#0b3b4a33,#0000 55%),radial-gradient(95% 75% at 50% 42%,#0000 50%,#000a 100%)}
.nbgr.c4{background:linear-gradient(0deg,#000610e0 8%,#00061099 28%,#0000 50%),linear-gradient(200deg,#0a2b5a40,#0000 60%),radial-gradient(85% 65% at 50% 42%,#0000 42%,#000c 100%)}
.nbgr.c5{background:linear-gradient(0deg,#0a0002e6 8%,#0a000299 28%,#0000 50%),radial-gradient(75% 58% at 50% 42%,#0000 38%,#14000ad9 100%);animation:nbpu 2.2s infinite}@keyframes nbpu{50%{opacity:.84}}
.nbcp{position:absolute;inset:0;z-index:5;background:#05080f;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:0 24px;animation:nbcp 3.1s both;pointer-events:none}.nbcp b{font-size:29px;line-height:1.15;font-weight:600;text-wrap:balance}.nbcp small{font-size:13.5px;color:#a9c6ec}@keyframes nbcp{0%{opacity:1}72%{opacity:1}100%{opacity:0}}.nbcp>*{animation:nbfe 1s .25s both}
#fro.nb .frx p{font-size:15px;line-height:1.38;padding:9px 13px}#fro.nb .frx i{font-size:11.5px}#fro.nb .fro button{min-height:42px;font-size:14px;padding:8px 12px}@keyframes nbto2{50%{transform:scale(1.14);background:#ffffff52}}
@media (prefers-reduced-motion:reduce){#nbk[data-r] .nbkf,.nbal i{animation:none}}`));
return { lugar, pista, toca, passo, alvo, desenha, nomes, diario, liga, continua, msg, pinta, ativo: () => !!M().h, M, le, aberto, _: { corre, segue, comeca, certo, SOL, noDe, batidas, seguinte, efeito } };
};
