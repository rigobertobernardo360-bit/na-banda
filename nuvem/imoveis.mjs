// Imobiliaria: imoveis unicos, um so dono cada. Comprar, arrendar, remodelar, construir num terreno e vender. So dinheiro do jogo.
import { IM, MS } from './imolista.mjs';
const LE = { type: 'json', consistency: 'strong' }, HR = 36e5, MIN = 6e4, MAX = 8, v0 = () => ({ o: {}, op: {} }), N = {}; for (const z of IM) N[z[0]] = z;
const H = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; return ((x ^ x >>> 13) >>> 0) / 4294967296 };
const rd = v => { const k = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 2); return Math.round(v / k) * k }, MT = {}; for (const k in MS) for (const q of MS[k].split(' ')) MT[q] = k;
// o que se pode construir num terreno: [tipo final, custo por m2 do terreno (mil Kz), renda %/h, custo %/h]
export const CO = { viv: [3, 60, .2, .03], loj: [5, 75, .26, .04], arm: [7, 45, .25, .035], pre: [11, 190, .22, .04] };
// fases da obra e os materiais que cada uma pede
export const FA = [[['Base', 5], ['Metal', 3]], [['Paredes', 6], ['Madeira', 2]], [['Telhado', 4], ['Madeira', 2]], [['Eletricidade', 4], ['Canalização', 2], ['Casa de banho', 2]], [['Chão', 4], ['Tintas', 3], ['Portas e janelas', 4]]], FT = [8, 12, 10, 15, 12], RM = [['Chão', 3], ['Tintas', 3], ['Casa de banho', 2]];
// quem quer arrendar: [renda, risco de fugir sem pagar por dia, estragos]
const IQ = [[.95, .01, 1], [1.1, .05, 1.2], [1.5, .17, 1.8]];
const zonaM = (z, agora) => { const d = agora / (2 * 24 * HR), i = Math.floor(d), f = d - i; return .9 + .2 * (H(z + i) * (1 - f) + H(z + (i + 1)) * f) };
const merca = (D, agora) => { const t = {}, o = {}, M = {}; for (const z of IM) { t[z[3]] = (t[z[3]] || 0) + 1; if (D.o[z[0]]) o[z[3]] = (o[z[3]] || 0) + 1 } for (const z in t) M[z] = zonaM(z, agora) * (1 + .2 * (o[z] || 0) / t[z]); return M };
const base = (z, c) => z[5] + (c?.ct || 0) * 1.25, valor = (z, c, M) => rd(base(z, c) * M[z[3]] * (c ? (1 + .08 * (c.rv || 0)) * (.8 + .2 * c.mn / 100) : 1));
// a agencia compra por menos, e da pouco pela obra nova: o lucro esta em arrendar ou vender a outro jogador
const banco = (z, c, M) => { const k = Math.min(1.05, M[z[3]]); return rd((z[5] * .88 * k + (c.ct || 0) * .6 * Math.min(1, k)) * (1 + .08 * (c.rv || 0)) * (.8 + .2 * c.mn / 100)) };
const taxa = (z, c) => c?.b ? CO[c.b].slice(2) : [z[6], z[7]], rendaH = (z, c, r) => Math.round(base(z, c) * (taxa(z, c)[0] * (1 + .12 * (c.rv || 0)) * (.6 + .4 * c.mn / 100) * r - taxa(z, c)[1]) / 100);
const obraV = (z, b) => rd(z[4] * CO[b][1] * 1e3 / 5 * (z[5] / z[4] / 15e3) ** .4), remV = (z, c) => rd(base(z, c) * .07), repV = (z, c) => rd(base(z, c) * .06 * (100 - c.mn) / 100);
const livre = (c, agora) => !c.ob && !(c.lz && agora < c.lz.f && !c.lz.x);
// contas em dia: rendas, obras e inquilinos que fogem
const vira = (z, c, agora) => {
  let m = false; if (c.ob?.e && agora >= c.ob.e) { m = true; if (c.ob.r) { c.rv = (c.rv || 0) + 1; c.mn = 100; c.ob = null; c.av = 'rem' } else { c.ob.f++; c.ob.e = 0; if (c.ob.f >= 5) { c.b = c.ob.b; c.ct = c.ob.c; c.mn = 100; c.ob = null; c.av = 'pro' } else c.av = 'fas' } }
  const l = c.lz; if (l && !l.x) { const ate = Math.min(agora, l.f, l.k || 9e15), h = (ate - l.t) / HR; if (h > 0) { c.cx += rendaH(z, c, l.r) * h; c.mn = Math.max(5, c.mn - .18 * l.d * h); l.t = ate; m = true } if (l.k && agora >= l.k && l.k < l.f) { l.x = 1; c.cx = Math.max(0, c.cx - rendaH(z, c, l.r) * ((l.k - (l.t0 || l.k)) / HR) * .3); c.mn = Math.max(5, c.mn - 12); c.av = 'fug'; m = true } else if (agora >= l.f) { l.x = 1; c.av = 'fim'; m = true } }
  return m;
};
// tres interessados, iguais ate a pessoa escolher; mudam de seis em seis horas
const interess = (i, c, z, agora) => [0, 1, 2].map(k => { const s = H(i + 'q' + k + Math.floor(agora / (6 * HR)) + (c.lz?.f || 0)), t = [0, 1, 2][(k + (H(i + Math.floor(agora / (6 * HR))) * 3 | 0)) % 3], r = IQ[t][0] * (.95 + s * .1); return { k, n: Math.floor(s * 997), t, r, h: [24, 48, 72][Math.floor(s * 7919) % 3], v: rendaH(z, c, r) } });
export async function imvSinal(st, id, agora) { const D = await st.get('imv', LE); let s = ''; for (const i in D?.o || {}) { const c = D.o[i]; if (c.dn != id) continue; if (c.ob?.e && agora >= c.ob.e) s += i + 'o' + c.ob.f; if (c.lz && !c.lz.x && agora >= Math.min(c.lz.f, c.lz.k || 9e15)) s += i + 'l'; if (c.av) s += i + c.av } return s }
export async function imvApaga(muda, st, id) { await muda(st, 'imv', D => { let m = !!D.op[id]; delete D.op[id]; if (D.cr?.[id]) { delete D.cr[id]; m = true } if (D.tv) delete D.tv[id]; for (const i in D.o) if (D.o[i].dn == id) { delete D.o[i]; m = true } return m }, v0) }
export async function imvVe(st, id, i) { const D = await st.get('imv', LE), c = D?.o[i], z = N[i]; if (!z || c?.dn != id || c.ob) return null; return { n: z[2], d: { i, z: z[3], a: z[4], rv: c.rv || 0, mn: Math.round(c.mn), b: c.b || '', val: valor(z, c, merca(D, Date.now())) } } }
export async function imvQuantos(st, id) { return Object.values((await st.get('imv', LE))?.o || {}).filter(c => c.dn == id).length }
// passa a outro jogador; a renda por levantar vai para quem vende
export async function imvPassa(muda, st, de, para, i, k) { let ok = false; await muda(st, 'imv', D => { const c = D.o[i]; ok = false; if (c?.uk == k && c.dn == para) { ok = true; return false } if (!N[i] || c?.dn != de || Object.values(D.o).filter(c => c.dn == para).length >= MAX) return false; vira(N[i], c, Date.now()); const g = Math.floor(c.cx); if (g > 0) (D.cr ??= {})[de] = (D.cr[de] || 0) + g; Object.assign(c, { dn: para, cx: 0, uk: k, t0: Date.now() }); delete c.av; ok = true; return true }, v0); return ok }
export async function imoveis(muda, st, id, m, agora, nomeDe) {
  const a = String(m?.a || ''), i = String(m?.i || ''), o = /^[a-z0-9]{6,14}$/.test(m?.o) ? m.o : '', v = Math.max(0, Math.min(1e16, +m?.v || 0)), z = Object.hasOwn(N, i) ? N[i] : null; let r = 'nao', x = 0, d = null, novo = '';
  const M9 = Array.isArray(m?.mt) ? m.mt.slice(0, 40).map(String) : [], pv = Object.values((await st.get('merc', LE))?.l || {}), av9 = pv.some(q => q.de == id && q.t == 'imo' && q.q == i && (!q.vd || q.vd.p)), anu = {}; for (const q of pv) if (q.de == id && q.t == 'prod' && !q.vd) anu[q.q] = (anu[q.q] || 0) + 1;
  // os materiais saem do que a pessoa tem na Loja; conferem-se antes e tiram-se depois de a obra arrancar
  const uso = {}; for (const q of M9) uso[q] = (uso[q] || 0) + 1; const inv = M9.length ? (await st.get('lji:' + id, LE))?.i || {} : {}, serve = L => { const f = {}; for (const q in uso) { if (!Object.hasOwn(MT, q) || (inv[q] || 0) - (anu[q] || 0) < uso[q]) return false; f[MT[q]] = (f[MT[q]] || 0) + uso[q] } return L.every(([k, n]) => f[k] == n) && Object.keys(f).length == L.length };
  const poeOp = D => { const K = Object.keys(D.op); if (K.length > 600) for (const k of K.slice(0, 100)) if (k != id) delete D.op[k]; const L = D.op[id] || []; delete D.op[id]; D.op[id] = [...L, [o, x, d]].slice(-15) }; let gasta = false;
  await muda(st, 'imv', D => {
    r = 'nao'; x = 0; d = null; novo = ''; gasta = false; let mu = false; if (!(agora - (D.tv?.[id] || 0) < 864e5)) { (D.tv ??= {})[id] = agora; mu = true }
    // quem nao aparece ha 60 dias: a agencia compra-lhe os imoveis e guarda-lhe o dinheiro
    { const M = merca(D, agora); for (const k in D.o) { const c = D.o[k], t = D.tv?.[c.dn] || c.t0; if (agora - t > 60 * 864e5) { vira(N[k], c, agora); (D.cr ??= {})[c.dn] = (D.cr[c.dn] || 0) + banco(N[k], c, M) + Math.floor(c.cx) + Math.round((c.ob?.c || 0) * .6); delete D.o[k]; mu = true } } }
    for (const k in D.o) if (D.o[k].dn == id) mu = vira(N[k], D.o[k], agora) || mu; if (a == 'ver') { r = 'ok'; return mu }
    if (!o) return mu; const ja = D.op[id]?.find(q => q[0] == o); if (ja) { r = 'ok'; x = ja[1]; d = ja[2]; return mu }
    const ok = () => { r = 'ok'; poeOp(D); return true }, falta = k => { if (v < k) { r = 'falta'; d = { c: k }; return true } return false };
    if (a == 'cred') { x = D.cr?.[id] || 0; if (x) delete D.cr[id]; return ok() }
    if (!z) return mu; const c = D.o[i], M = merca(D, agora), meu = c?.dn == id;
    if (a == 'compra') { if (c) { r = 'foi'; return mu } if (Object.values(D.o).filter(c => c.dn == id).length >= MAX) { r = 'max'; return mu } const p = valor(z, null, M); if (+m.p && p > m.p * 1.02) { r = 'preco'; return mu } if (falta(p)) return mu; D.o[i] = { dn: id, t0: agora, pg: p, rv: 0, mn: z[1] ? 78 + H(i) * 22 : 100, cx: 0, lz: null, ob: null }; x = -p; if (p >= 1e8) novo = z[2]; return ok() }
    if (!meu) { r = 'foi'; return mu }
    if (a == 'viu') { delete c.av; r = 'ok'; return true }
    if (a == 'renda') { x = Math.floor(c.cx); if (x < 1) { r = 'cedo'; return mu } c.cx -= x; return ok() }
    if (av9) { r = 'venda'; return mu }
    if (a == 'arrenda') { if (!z[1] && !c.b || !livre(c, agora)) { r = 'ocup'; return mu } const q = interess(i, c, z, agora)[m.k | 0]; if (!q || q.n != (m.n | 0)) { r = 'mudou'; return mu } const f = agora + q.h * HR, kk = Math.random() < 1 - (1 - IQ[q.t][1]) ** (q.h / 24) ? agora + (.25 + Math.random() * .7) * q.h * HR : 0; c.lz = { r: q.r, t: agora, t0: agora, f, k: kk, d: IQ[q.t][2], n: q.n, q: q.t }; delete c.av; return ok() }
    if (!livre(c, agora) && !(a == 'obra' && c.ob && !c.ob.e)) { r = 'ocup'; return mu }
    if (a == 'repara') { const k = repV(z, c); if (k < 1 || c.mn > 97 || falta(k)) return mu; c.mn = 100; x = -k; return ok() }
    if (a == 'remodela') { if (!z[1] && !c.b || (c.rv || 0) >= 3) return mu; if (M9.length && !serve(RM)) { r = 'mat'; return mu } const k = rd(remV(z, c) * (M9.length ? .6 : 1)); if (falta(k)) return mu; gasta = M9.length > 0; c.ob = { r: 1, e: agora + 20 * MIN }; x = -k; return ok() }
    if (a == 'obra') { if (z[1] || c.b) return mu; const b = c.ob ? c.ob.b : String(m.b); if (!Object.hasOwn(CO, b)) return mu; const f = c.ob?.f || 0; if (M9.length && !serve(FA[f])) { r = 'mat'; return mu } const C = obraV(z, b), k = rd(C * (M9.length ? .65 : 1)); if (falta(k)) return mu; gasta = M9.length > 0; c.ob ||= { b, f: 0, c: 0 }; c.ob.c += C; c.ob.e = agora + FT[f] * MIN; c.ob.i = agora; delete c.av; x = -k; return ok() }
    if (a == 'banco') { x = banco(z, c, M) + Math.floor(c.cx); delete D.o[i]; return ok() }
    return mu;
  }, v0);
  if (gasta) await muda(st, 'lji:' + id, D => { for (const q in uso) { D.i[q] = (D.i[q] || 0) - uso[q]; if (D.i[q] < 1) delete D.i[q] } return true }, () => ({ i: {}, o: [] }));
  const D = await st.get('imv', LE) || v0(), M = merca(D, agora), o9 = {};
  for (const k in D.o) { const c = D.o[k], z = N[k]; if (c.dn != id) { o9[k] = { d: nomeDe(c.dn), b: c.b || '' }; continue } const l = c.lz && !c.lz.x ? c.lz : null, po = z[1] || c.b;
    o9[k] = { eu: 1, b: c.b || '', rv: c.rv || 0, mn: Math.round(c.mn), cx: Math.floor(c.cx), pg: c.pg, val: valor(z, c, M), bc: banco(z, c, M), av: c.av || '', rep: repV(z, c), ...(l ? { lz: { h: Math.round(rendaH(z, c, l.r)), f: l.f, n: l.n } } : {}), ...(c.ob ? { ob: { f: c.ob.f || 0, e: c.ob.e || 0, i: c.ob.i || 0, r: c.ob.r || 0, b: c.ob.b || '' } } : {}), ...(c.ob && !c.ob.r ? { px: obraV(z, c.ob.b) } : {}), ...(po && !c.ob ? { rem: (c.rv || 0) < 3 ? remV(z, c) : 0 } : {}), ...(po && !c.ob && !l ? { iq: interess(k, c, z, agora).map(({ t, r, ...q }) => q) } : {}), ...(!po && !c.ob ? { co: Object.fromEntries(Object.keys(CO).map(b => [b, obraV(z, b)])) } : {}) } }
  return { id, r, x, d, novo, t: agora, o: o9, p: Object.fromEntries(IM.filter(z => !D.o[z[0]]).map(z => [z[0], valor(z, null, M)])), zm: Object.fromEntries(Object.entries(M).map(([k, v]) => [k, Math.round(v * 100)])), cr: D.cr?.[id] || 0, ...(M9.length || a == 'ver' ? { inv: (await st.get('lji:' + id, LE))?.i || {} } : {}) };
}
