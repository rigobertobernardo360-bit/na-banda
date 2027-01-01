// Empresas especializadas: 21 ramos, trabalhadores, mercadoria, clientes, impostos, concorrencia e falencia. So dinheiro do jogo.
// Uma hora verdadeira e um dia da empresa. As contas fazem-se aqui; o telemovel so mostra.
import { PR } from './precos.mjs';
const LE = { type: 'json', consistency: 'strong' }, HR = 36e5, MAXH = 72, i0 = () => ({ e: {}, op: [], h: [], n: 0 }), g0 = () => ({ e: {}, i: {} });
const R = (a, b) => a + Math.random() * (b - a), rd = v => Math.round(v / 100) * 100, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const H = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; return (x ^ x >>> 13) >>> 0 };
// ramo: [abrir custa (milhoes), margem, gosto (1 zona rica, -1 zona popular, 0 tanto faz), categorias da loja que pode receber de importacoes]
export const EMT = [[40, .28, 0, [3]], [8, .32, 0, [0]], [4, .42, 1, [1]], [4, .44, 1, [1]], [12, .24, -1, [4]], [9, .36, 1, [2]], [10, .28, -1, [5]], [15, .34, 0, [0, 1, 2, 3, 4, 5, 6, 7]], [15, .34, 0, []], [14, .4, -1, []], [80, .26, 1, [3]], [30, .45, 1, [6]], [5, .46, 1, [7]], [18, .38, 0, []], [20, .2, -1, [0, 1, 2, 4, 5, 7]], [6, .4, -1, []], [60, .34, -1, []], [3, .5, -1, []], [3.5, .38, -1, [5]], [3, .48, 1, [2]], [4, .5, 1, []]];
// zona: [renda, riqueza]
export const EMZ = { Talatona: [1.4, 1], Ilha: [1.5, 1], Maianga: [1.2, .75], Kilamba: [1.1, .65], Viana: [.9, .4], Rangel: [.8, .3], Cazenga: [.7, .15], Cacuaco: [.7, .15] };
const K = [0, 1, 2, 3.6, 6, 10], W = [0, 3, 5, 8, 12, 18], SOBE = [0, .9, 1.5, 2.4, 4], PUB = [[1, 0], [1.15, .003], [1.32, .008], [1.5, .016]], PM = [.9, 1, 1.12, 1.3], SL = [[.8, .85], [1, 1], [1.25, 1.12]], FO = [[.9, -1], [1, 0], [1.12, 1]];
const CB = c => EMT[c.t][0] * 1e6, U = c => CB(c) * K[c.lv] * .05, BS = c => U(c) / EMT[c.t][1], TETO = c => BS(c) * 60;
// epocas: festas, aulas, chuva, e um ou outro ramo que aquece ou arrefece nesse dia
const EP = { 11: { 2: .25, 3: .3, 4: .25, 11: .35, 12: .35, 20: .4, 19: .2, 1: .2 }, 1: { 20: .3, 3: .15, 12: .15 }, 2: { 11: .1, 3: .1 }, 8: { 1: .2, 2: .1 }, 3: { 17: .15, 6: -.15 }, 5: { 6: .15, 15: .15 } };
const eco = (t, agora) => { const d = new Date(agora + HR), h = H(t + 'e' + d.toISOString().slice(0, 10)) % 12; return (1 + (EP[d.getUTCMonth()]?.[t] || 0)) * (h == 0 ? 1.25 : h == 1 ? .78 : 1) };
const infl = agora => 1 + .06 * Math.sin(agora / (9 * 24 * HR) * 2 * Math.PI); // a vida encarece e alivia em ciclos de nove dias
const zona = c => { const [, r] = EMZ[c.b], g = EMT[c.t][2]; return .8 + .5 * (g > 0 ? r : g < 0 ? 1 - r * .7 : .5) };
// imprevistos: cada opcao devolve [letra, dinheiro em U, fama, mercadoria perdida ou ganha em U, horas fechada, procura, horas da procura, pessoal]
const s = p => Math.random() < p, EV = {
  grev: [1, () => ['a', -1.5, 2], () => s(.55) ? ['b', 0, 1] : ['c', 0, -4, 0, 4], () => s(.5) ? ['d', 0, -3, 0, 0, 0, 0, -1] : ['e', 0, -9, 0, 3, 0, 0, -1]],
  insp: [2, c => c.mn > 50 ? ['a', 0, 3] : ['b', -3, -4], () => s(.5) ? ['c', -1, 0] : ['d', -5, -8], () => ['e', -.6, 0]],
  caix: [1, () => s(.7) ? ['a', 1, 0] : ['b', -2, 0], () => s(.5) ? ['c', 0, 1] : ['d', -3, 0], () => s(.5) ? ['e', 1.5, 2, 0, 0, 0, 0, -1] : ['f', 0, -5]],
  quei: [0, () => ['a', -.6, 5], () => s(.5) ? ['b', 0, 0] : ['c', 0, -10], () => s(.3) ? ['d', 0, 6, 0, 0, 1.3, 10] : ['e', 0, -13]],
  gran: [2, c => { const k = Math.min(1, c.sk / (4 * U(c))); return s(.58) ? ['a', 7 * k, 2, -4] : ['b', 0, 0, -4] }, c => s(.4) ? ['c', 3 * Math.min(1, c.sk / (2 * U(c))), 1, -2] : ['d', 0, 0], () => ['e', 0, 0]],
  luz: [0, () => ['a', -1.2, 0], () => s(.5) ? ['b', 0, 0] : ['c', 0, -3, -2, 3]],
  guer: [1, () => ['a', -1.5, 1], () => s(.5) ? ['b', 0, 2] : ['c', 0, 0, 0, 0, .7, 12], () => s(.65) ? ['d', -2, 3, 0, 0, 1.3, 14] : ['e', -2, 0]],
  lote: [1, () => s(.6) ? ['a', -4, 0, 7] : ['b', -4, -2, 1.5], () => ['c', 0, 0]]
};
const aplica = (c, k, i, agora) => { const [l, d = 0, f = 0, m = 0, fe = 0, mu = 0, mh = 0, p = 0] = EV[k][i + 1](c), x = rd(d * U(c)); let st = 0; c.cx += x; c.rp = lim(c.rp + f, 0, 100); if (m) { const a = c.sk; c.sk = lim(c.sk + m * U(c), 0, TETO(c)); st = Math.round(c.sk - a) } if (fe) c.fe = agora + fe * HR; if (mu) { c.mu = mu; c.mt = agora + mh * HR } if (p) c.w = Math.max(1, c.w + p); return { k, i, r: l, x, f, st, fe, mu, p } };
// um dia da empresa
const passa = (c, t, conc) => {
  const [, g] = EMT[c.t], k = K[c.lv], cb = CB(c) * k, b = BS(c), aberta = !(c.fe > t), sal = SL[c.sl], pu = PUB[c.ad];
  const pr = [1.3, 1, .45 + .4 * c.rp / 100, .1 + .5 * c.rp / 100][c.pm], riv = Math.max(.4, 1 / (1 + .06 * conc[0] + .14 * conc[1]));
  const procura = aberta ? b * pr * (.5 + c.rp / 100) * pu[0] * zona(c) * riv * eco(c.t, t) * (c.mt > t ? c.mu : 1) * R(.8, 1.2) : 0;
  const braco = b * c.w / W[c.lv] * 1.15 * sal[1] * (c.mn < 35 ? .7 : 1), v = Math.min(procura, braco, c.sk), falta = procura > 0 && c.sk < Math.min(procura, braco), gente = procura > braco * 1.1;
  const rec = v * (1 + g) * PM[c.pm], ds = cb * .0043 * 3 * c.w / W[c.lv] * sal[0] * infl(t), dr = cb * .007 * EMZ[c.b][0] * infl(t), dp = cb * pu[1], dg = c.ge ? cb * .003 : 0, jr = c.cx < 0 ? -c.cx * .015 : 0;
  const bruto = rec - v - ds - dr - dp - dg - jr, im = bruto > 0 ? bruto * .14 : 0;
  c.sk -= v; if (c.sk < 1) c.sk = 0; c.cx += rec - ds - dr - dp - dg - jr - im; c.mn = lim(c.mn - R(.5, .95), 0, 100);
  if (c.ge && c.cx > 0 && c.sk < b * 10) { const q = Math.min(b * 24 - c.sk, c.cx * .8); if (q > 0) { c.sq = (c.sq * c.sk) / (c.sk + q); c.sk += q; c.cx -= q } }
  const alvo = 50 + 18 * c.sq + 9 * (c.sl - 1) + [8, 0, -3, -9][c.pm] + (c.mn - 60) * .25 + 3 * c.lv - (falta ? 32 : 0) - (gente ? 12 : 0); if (aberta) c.rp = lim(c.rp + (alvo - c.rp) * .045, 0, 100);
  const lc = bruto - im; c.lt += lc; c.vt += rec; c.it += im; c.h.push([t, rec, v, ds, dr, dp + dg, im, lc, falta ? 1 : gente ? 2 : aberta ? 0 : 3].map(Math.round)); c.h = c.h.slice(-24);
  c.nv = c.cx < 0 ? (c.nv || 0) + 1 : 0; return c.cx < -cb * .6 || c.nv > 40;
};
const vira = (D, agora, G, id) => {
  let m = false;
  for (const i in D.e) { const c = D.e[i], conc = rivais(G, c, id + ':' + i, agora); if (agora - c.tu > MAXH * HR && agora - c.tv > MAXH * HR) { const lim9 = c.tv + MAXH * HR; if (c.tu < lim9) m = corre(D, i, c, lim9, conc) || m; c.pa = 1; if (D.e[i]) c.tu = agora - (agora - c.tu) % HR; m = true; continue }
    m = corre(D, i, c, agora, conc) || m }
  return m;
};
const corre = (D, i, c, ate, conc) => { let m = false;
  c.pa = 0; while (ate - c.tu >= HR) { m = true;
    // dono ausente e caixa a dever: a empresa fecha as portas e espera por ele, sem falir
    if (c.cx < 0 && c.tu - c.tv > 12 * HR) { c.pa = 1; c.tu = ate - (ate - c.tu) % HR; break }
    c.tu += HR;
    if (c.ev && c.tu > c.ev.t + 12 * HR) { c.ul = { ...aplica(c, c.ev.k, EV[c.ev.k][0], c.tu), au: 1 }; c.ev = null; c.pe = c.tu + R(8, 15) * HR }
    if (passa(c, c.tu, conc)) { D.h = [...(D.h || []), [c.tu, c.n, c.t, 'fal', Math.round(c.lt), c.lg]].slice(-12); D.fa = [...(D.fa || []), c.n].slice(-3); delete D.e[i]; break }
    if (!c.ev && c.tu >= c.pe) { const L = Object.keys(EV).filter(k => k != c.ult); c.ev = { k: L[Math.random() * L.length | 0], t: c.tu }; c.ult = c.ev.k }
  } return m };
const rivais = (G, c, eu, agora) => { let a = 0, b = 0; for (const k in G?.e) { const z = G.e[k]; if (k == eu || z[1] != c.t || agora - z[9] > 7 * 24 * HR) continue; a++; if (z[2] == c.b) b++ } return [a, b] };
const conta = c => { const k = K[c.lv], cb = CB(c) * k; return { dia: Math.round(BS(c)), teto: Math.round(TETO(c)), wn: W[c.lv], wm: Math.ceil(W[c.lv] * 1.5), sal: Math.round(cb * .0043 * 3 / W[c.lv] * SL[c.sl][0]), ren: Math.round(cb * .007 * EMZ[c.b][0]), pub: PUB.map(p => Math.round(cb * p[1])), ger: Math.round(cb * .003), rep: rd((100 - c.mn) / 100 * cb * .12), sob: c.lv < 5 ? rd(CB(c) * SOBE[c.lv]) : 0, val: valor(c) } };
const valor = c => rd(Math.max(0, CB(c) * (.5 + .5 * [0, 0, .9, 2.4, 4.8, 8.8][c.lv]) * (.6 + .4 * c.mn / 100) * .8 + c.sk * .6 + c.cx));
export async function emxSinal(st, id) { const D = await st.get('empx:' + id, LE); let n = ''; for (const i in D?.e) { const c = D.e[i]; if (c.ev) n += i + c.ev.k; else if (c.pe <= c.tu + HR * Math.floor((Date.now() - c.tu) / HR)) n += i + 'e' + c.pe; if (c.cx < 0) n += i + 'neg' } return n + (D?.fa?.length || '') }
export async function emxApaga(muda, st, id) { await muda(st, 'empx:' + id, D => D.n ? (Object.assign(D, i0()), D.fa = [], true) : false, i0); await muda(st, 'empi', G => { let m = false; for (const k in G.e) if (k.startsWith(id + ':')) { delete G.e[k]; m = true } if (G.i[id]) { delete G.i[id]; m = true } return m }, g0) }
export async function emxCarga(muda, st, id, n) { await muda(st, 'empi', G => { const z = Object.hasOwn(G.i, id) ? G.i[id] : [0, 0]; G.i[id] = [z[0] + n, z[1] + 1]; const K9 = Object.keys(G.i); if (K9.length > 400) K9.sort((a, b) => G.i[a][0] - G.i[b][0]).slice(0, 50).forEach(k => delete G.i[k]); return true }, g0) }
// uma importacao que vai direta para a empresa: diz quanto vale e se cabe
export const emxCabe = (D, i, q) => { const c = Object.hasOwn(D?.e || {}, i) ? D.e[i] : null; if (!c) return 0; const k = PR.findIndex(o => Object.hasOwn(o, q)); return k >= 0 && EMT[c.t][3].includes(k) ? Math.floor((TETO(c) - c.sk) / (PR[k][q] * .66)) : 0 };
export async function emxMete(muda, st, id, G9) { let F = []; await muda(st, 'empx:' + id, D => { let m = 0; F = []; for (const [o, q, n, i] of G9) { if (D.op.some(z => z[0] == 'g' + o)) continue; m = 1; D.op = [...D.op, ['g' + o, 0, null]].slice(-60); const c = D.e[i], k = PR.findIndex(x => Object.hasOwn(x, q)); if (!c || k < 0) { D.op.pop(); F.push(o); continue } const v = PR[k][q] * .66 * n; c.sq = (c.sq * c.sk + .5 * v) / (c.sk + v); c.sk += v } return m > 0 }, i0); return F }
// vender a empresa inteira a outro jogador: o que se mostra, quantas ja tem, e a passagem (pode repetir-se sem duplicar)
// antes de mostrar ou passar, fazem-se as contas em atraso com as regras do dono ausente
const emDia = async (muda, st, id) => { const G = await st.get('empi', LE) || g0(); await muda(st, 'empx:' + id, D => Object.keys(D.e).length ? vira(D, Date.now(), G, id) : false, i0) };
export async function emxVe(muda, st, id, i) { await emDia(muda, st, id); const D = await st.get('empx:' + id, LE), c = Object.hasOwn(D?.e || {}, i) ? D.e[i] : null; return c ? { n: c.n, d: { t: c.t, b: c.b, lv: c.lv, rp: Math.round(c.rp), mn: Math.round(c.mn), cx: Math.floor(c.cx), sk: Math.floor(c.sk), lt: Math.round(c.lt), val: valor(c) } } : null }
export async function emxQuantas(st, id) { return Object.keys((await st.get('empx:' + id, LE))?.e || {}).length }
export async function emxPassa(muda, st, de, para, i, k, v) {
  await emDia(muda, st, de); const A = await st.get('empx:' + de, LE), c = Object.hasOwn(A?.e || {}, i) ? A.e[i] : null; let novo = '';
  await muda(st, 'empx:' + para, D => { const ja = (D.rc || []).find(z => z[0] == k); novo = ja ? ja[1] : ''; if (ja) return false; if (!c || Object.keys(D.e).length >= 3) return false; D.n++; novo = 'e' + D.n; D.e[novo] = { ...c, tv: Date.now() }; D.rc = [...(D.rc || []), [k, novo]].slice(-20); return true }, i0);
  if (!novo) return false; if (c) { await muda(st, 'empx:' + de, D => Object.hasOwn(D.e, i) ? (D.h = [...(D.h || []), [Date.now(), c.n, c.t, 'ven', v, c.lg]].slice(-12), delete D.e[i]) : false, i0);
    await muda(st, 'empi', G => { const z = G.e[de + ':' + i]; if (!z) return false; delete G.e[de + ':' + i]; G.e[para + ':' + novo] = [para, ...z.slice(1)]; return true }, g0) }
  return true }
// L: livro dos jogadores; bom(nome): diz se o nome se pode mostrar
export async function empresa(muda, st, id, m, agora, L, ban, bom) {
  const a = String(m?.a || ''), o = /^[a-z0-9]{6,14}$/.test(m?.o) ? m.o : '', v = Math.max(0, +m?.v || 0), i = String(m?.i || ''), q = Math.max(0, Math.min(1e13, Math.floor(+m?.q || 0))), nj = (+m?.n | 0); let r = 'nao', x = 0, d = null, novo = '', fal = [];
  const G = await st.get('empi', LE) || g0(), nome = String(m?.nm || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 22), lg = Array.isArray(m?.lg) ? [lim(m.lg[0] | 0, 0, 7), lim(m.lg[1] | 0, 0, 7), lim(m.lg[2] | 0, 0, 20)] : [0, 0, 0];
  const igual = n => Object.entries(G.e).some(([k, z]) => z[3].toLowerCase() == n.toLowerCase() && k != id + ':' + i);
  const av9 = a == 'tira' || a == 'fecha' ? Object.values((await st.get('merc', LE))?.l || {}).some(z => z.de == id && z.t == 'emp' && z.q == i && (!z.vd || z.vd.p)) : false;
  await muda(st, 'empx:' + id, D => {
    r = 'nao'; x = 0; d = null; novo = ''; fal = []; const mu = vira(D, agora, G, id); for (const k in D.e) D.e[k].tv = agora; if (D.fa?.length) { fal = D.fa; D.fa = [] }
    if (a == 'ver') { r = 'ok'; return mu || fal.length > 0 || Object.keys(D.e).length > 0 } if (!o) return mu;
    const ja = D.op.find(z => z[0] == o); if (ja) { r = 'ok'; x = ja[1]; d = ja[2] || null; return mu }
    const c = Object.hasOwn(D.e, i) ? D.e[i] : null, paga = k => { if (k > v) { r = 'falta'; d = { c: k }; return false } return true }, cx = k => { if (!c || c.cx < k) { r = 'caixa'; d = { c: k }; return false } return true }, fecha = () => { r = 'ok'; D.op = [...D.op, [o, x, d]].slice(-60); return true };
    if (a == 'abre') {
      const t = m.t | 0, T = EMT[t]; if (!T || !Object.hasOwn(EMZ, m.b)) return mu; if (Object.keys(D.e).length >= 3) { r = 'tres'; return mu } if (nome.length < 3 || !bom(nome)) { r = 'nome'; return mu } if (igual(nome)) { r = 'igual'; return mu }
      const C = T[0] * 1e6; if (!paga(C)) return mu; D.n++; i9(D, { t, n: nome, lg, b: m.b, lv: 1, w: 2, sl: 1, ad: 0, pm: 1, ge: 0, sk: C * .15, sq: 0, cx: Math.round(C * .1), mn: 100, rp: 50, lt: 0, vt: 0, it: 0, h: [], t0: agora, tu: agora, tv: agora, pe: agora + R(3, 7) * HR, ev: null }); x = -C; d = { i: 'e' + D.n }; novo = nome; return fecha();
    }
    if (!c) { r = 'foi'; return mu }
    if (av9) { r = 'venda'; return mu }
    if (a == 'mete') { if (!q || !paga(q)) return mu; c.cx += q; x = -q; return fecha() }
    if (a == 'tira') { if (!q || !cx(q)) return mu; c.cx -= q; x = q; return fecha() }
    if (a == 'compra') { const f = FO[m.f | 0], h = lim(+m.n || 0, .5, 60); if (!f) return mu; const cabe = TETO(c) - c.sk, qt = Math.min(BS(c) * h, cabe), k = rd(qt * f[0] * infl(agora)); if (qt < BS(c) * .5) { r = 'cheio'; return mu } if (!cx(k)) return mu; c.cx -= k; c.sq = (c.sq * c.sk + f[1] * qt) / (c.sk + qt); c.sk += qt; d = { k }; return fecha() }
    if (a == 'gente') { const w = lim(nj, 1, Math.ceil(W[c.lv] * 1.5)); if (w < c.w) { const k = rd((c.w - w) * conta(c).sal * 4); if (!cx(k)) return mu; c.cx -= k; c.rp = Math.max(0, c.rp - 2); d = { k } } c.w = w; return fecha() }
    if (a == 'muda') { const T9 = { pm: 3, ad: 3, sl: 2, ge: 1 }, k = String(m.k); if (!Object.hasOwn(T9, k) || nj < 0 || nj > T9[k]) return mu; c[k] = nj; return fecha() }
    if (a == 'nome') { if (nome.length < 3 || !bom(nome)) { r = 'nome'; return mu } if (igual(nome)) { r = 'igual'; return mu } c.n = nome; c.lg = lg; return fecha() }
    if (a == 'repara') { const k = conta(c).rep; if (!k || !cx(k)) return mu; c.cx -= k; c.mn = 100; d = { k }; return fecha() }
    if (a == 'sobe') { const k = conta(c).sob; if (!k) return mu; if (!cx(k)) return mu; c.cx -= k; c.lv++; d = { k }; return fecha() }
    if (a == 'ev') { const k = m.e | 0; if (!c.ev || c.ev.k != m.k || k < 0 || !EV[c.ev.k][k + 1]) { r = 'foi'; return mu } d = aplica(c, c.ev.k, k, agora); c.ev = null; c.pe = agora + R(8, 15) * HR; return fecha() }
    if (a == 'fecha') { x = valor(c); D.h = [...(D.h || []), [agora, c.n, c.t, 'ven', x, c.lg]].slice(-12); delete D.e[i]; d = { v: x }; return fecha() }
    return mu;
  }, i0);
  const D = await st.get('empx:' + id, LE) || i0();
  // montra publica: concorrencia e classificacoes
  const meu = {}; for (const k in D.e) { const c = D.e[k]; meu[id + ':' + k] = [id, c.t, c.b, c.n, c.lg, c.lv, Math.round(c.rp), Math.round(c.lt), Math.round(c.vt), agora] }
  const velho = Object.keys(G.e).filter(k => k.startsWith(id + ':')), dif = velho.some(k => !meu[k]) || Object.entries(meu).some(([k, z]) => { const y = G.e[k]; return !y || JSON.stringify(y.slice(0, 9)) != JSON.stringify(z.slice(0, 9)) || agora - y[9] > 6 * HR }); let G2 = G;
  if (dif) G2 = (await muda(st, 'empi', G => { for (const k in G.e) if (k.startsWith(id + ':') && !meu[k] || agora - G.e[k][9] > 30 * 24 * HR) delete G.e[k]; Object.assign(G.e, meu); return true }, g0))?.d || G;
  const V = Object.entries(G2.e).filter(([, z]) => !ban.includes(z[0]) && bom(z[3])), gn = k => { const n = L[k]?.n; return n && bom(n) ? String(n).slice(0, 16) : 'Jogador' }, gp = k => /^[a-z]{1,3}\d?$/.test(L[k]?.pp) ? L[k].pp : 'eu', lin = ([, z]) => ({ n: z[3], lg: z[4], t: z[1], b: z[2], lv: z[5], rp: z[6], l: z[7], d: gn(z[0]), eu: z[0] == id ? 1 : 0 });
  const S = {}; for (const [, z] of V) S[z[0]] = (S[z[0]] || 0) + z[7];
  const rk = a == 'ver' ? { lu: V.slice().sort((p, q) => q[1][7] - p[1][7]).filter(z => z[1][7] > 0).slice(0, 10).map(lin), po: V.slice().sort((p, q) => q[1][6] * (1 + q[1][5] * .2) - p[1][6] * (1 + p[1][5] * .2)).slice(0, 10).map(lin), em: Object.entries(S).sort((p, q) => q[1] - p[1]).filter(z => z[1] > 0).slice(0, 10).map(([k, l]) => ({ d: gn(k), pp: gp(k), id: k, l, n: V.filter(z => z[1][0] == k).length, eu: k == id ? 1 : 0 })), im: Object.entries(G2.i).filter(([k]) => !ban.includes(k) && L[k]).sort((p, q) => q[1][0] - p[1][0]).slice(0, 10).map(([k, z]) => ({ d: gn(k), pp: gp(k), id: k, u: z[0], n: z[1], eu: k == id ? 1 : 0 })) } : undefined;
  const ct = {}; for (const [, z] of V) { const k = z[1] + z[2]; ct[k] = (ct[k] || 0) + 1 }
  return { id, r, x, d, t: agora, novo, fal, e: Object.entries(D.e).map(([k, c]) => ({ i: k, t: c.t, n: c.n, lg: c.lg, b: c.b, lv: c.lv, w: c.w, sl: c.sl, ad: c.ad, pm: c.pm, ge: c.ge, sk: Math.floor(c.sk), sq: Math.round(c.sq * 100) / 100, cx: Math.floor(c.cx), mn: Math.round(c.mn), rp: Math.round(c.rp), lt: Math.round(c.lt), vt: Math.round(c.vt), it: Math.round(c.it), h: c.h, t0: c.t0, nx: c.tu + HR, ev: c.ev, ul: c.ul || null, fe: c.fe > agora ? c.fe : 0, pa: c.pa || 0, mu: c.mt > agora ? c.mu : 0, nv: c.nv || 0, ri: rivais(G2, c, id + ':' + k, agora), ...conta(c) })), h: (D.h || []).slice().reverse(), c: EMT.map(t => t[0] * 1e6), eco: EMT.map((_, t) => Math.round(eco(t, agora) * 100)), inf: Math.round(infl(agora) * 100), inx: infl(agora), ct, rk };
}
const i9 = (D, c) => { D.e['e' + D.n] = c };
