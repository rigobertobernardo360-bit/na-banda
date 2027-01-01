// Loja da Banda: precos, procura, stock dos raros e o que cada pessoa tem. So dinheiro do jogo.
import { PR, RA } from './precos.mjs';
const DIA = 864e5, LE = { type: 'json', consistency: 'strong' }, CT = {}; PR.forEach((o, c) => { for (const k in o) CT[k] = c });
export const ljTem = q => Object.hasOwn(CT, q);
const H = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; return (x ^ x >>> 13) >>> 0 };
const ar = v => { const k = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 2); return Math.max(500, Math.round(v / k) * k) };
const dia = t => new Date(t + 36e5).toISOString().slice(0, 10), l0 = () => ({ d: {}, v: {}, r: {} }), i0 = () => ({ i: {}, o: [] });
const pont = (D, q, agora) => { const z = D?.d?.[q]; return z ? z[0] * 2 ** ((z[1] - agora) / DIA) : 0 };
export const ljF = (D, q, agora) => Math.round(Math.max(.65, Math.min(1.35, 1 + .35 * Math.tanh(pont(D, q, agora) / 7))) * 100) / 100;
export const ljPr = (q, f, d, semPromo) => { const c = CT[q], h = H(q + d); return ar(PR[c][q] * (1 + .06 * Math.sin(H(c + 'c' + d) % 628 / 100)) * f * (!semPromo && !RA[q] && h % 100 < 3 ? .7 + h % 15 / 100 : 1)) };
const mexe = (D, q, n, agora) => { const s = pont(D, q, agora) + n; D.d[q] = [Math.round(Math.max(-30, Math.min(30, s)) * 100) / 100, agora]; for (const k in D.d) if (Math.abs(pont(D, k, agora)) < .08) delete D.d[k] };
// passa um produto de uma pessoa para outra (anuncio vendido no Mercado)
export async function ljPassa(muda, st, de, para, q) {
  let ok = false; await muda(st, 'lji:' + de, D => { ok = (D.i[q] || 0) > 0; if (!ok) return false; if (--D.i[q] < 1) delete D.i[q]; return true }, i0);
  if (ok) await muda(st, 'lji:' + para, D => { D.i[q] = (D.i[q] || 0) + 1; return true }, i0); return ok;
}
// quem apaga o perfil devolve as pecas raras ao stock do mundo
export async function ljApaga(muda, st, id) {
  let R = null; await muda(st, 'lji:' + id, D => { R = D.i; if (!Object.keys(D.i).length) return false; D.i = {}; return true }, i0);
  if (Object.keys(R || {}).some(q => RA[q])) await muda(st, 'loja', D => { for (const q in R) if (RA[q]) D.r[q] = Math.max(0, (D.r[q] || 0) - R[q]); return true }, l0);
}
export const ljConta = async (st, id, q) => (await st.get('lji:' + id, LE))?.i?.[q] || 0;
export async function loja(muda, st, id, m, agora) {
  const a = String(m?.a || ''), q = String(m?.q || ''), n = Math.max(1, Math.min(20, m?.n | 0)), v = +m?.v || 0, o = /^[a-z0-9]{6,14}$/.test(m?.o) ? m.o : '', d = dia(agora);
  let r = a == 'ver' ? 'ok' : 'nao', x = 0;
  if (a != 'ver' && o && ljTem(q)) {
    const I = await st.get('lji:' + id, LE) || i0(), ja = I.o.find(z => z[0] == o);
    if (ja) { r = 'ok'; x = ja[1] }
    else if (a == 'compra') {
      if (!I.i[q] && Object.keys(I.i).length >= 500 || (I.i[q] || 0) + n > 999) r = 'cheio';
      else {
        await muda(st, 'loja', D => { r = 'nao'; const p = ljPr(q, ljF(D, q, agora), d); if (RA[q] && (D.r[q] || 0) + n > RA[q]) { r = 'esg'; return false } if (!(v >= p * .94)) { r = 'preco'; return false } if (RA[q]) D.r[q] = (D.r[q] || 0) + n; D.v[q] = (D.v[q] || 0) + n; mexe(D, q, n, agora); r = 'ok'; x = v * n; return true }, l0);
        if (r == 'ok') { let dup = 0; await muda(st, 'lji:' + id, D => { dup = D.o.some(z => z[0] == o) ? 1 : 0; if (dup) return false; D.i[q] = (D.i[q] || 0) + n; D.o = [...D.o, [o, x]].slice(-30); return true }, i0); if (dup && RA[q]) await muda(st, 'loja', D => { D.r[q] = Math.max(0, (D.r[q] || 0) - n); return true }, l0) }
      }
    } else if (a == 'vende' || a == 'usa') {
      const M = await st.get('merc', LE), pr = Object.values(M?.l || {}).filter(z => z.de == id && !z.vd && z.t == 'prod' && z.q == q).length, L = await st.get('loja', LE) || l0(), g = ljF(L, q, agora), g2 = Math.max(.65, g - .05 * (n - 1)), val = a == 'vende' ? ar(Math.min(ljPr(q, g2, d, 1) * .5, ljPr(q, g2, d) * .6)) * n : 0;
      await muda(st, 'lji:' + id, D => { r = 'nao'; if (D.o.some(z => z[0] == o)) { r = 'ok'; x = D.o.find(z => z[0] == o)[1]; return false } if ((D.i[q] || 0) - pr < n) { r = pr ? 'anun' : 'nao'; return false } D.i[q] -= n; if (D.i[q] < 1) delete D.i[q]; D.o = [...D.o, [o, val]].slice(-30); r = 'ok'; x = val; return true }, i0);
      if (r == 'ok' && a == 'vende' && x) await muda(st, 'loja', D => { if (RA[q]) D.r[q] = Math.max(0, (D.r[q] || 0) - n); mexe(D, q, -n, agora); return true }, l0);
    }
  }
  const D = await st.get('loja', LE) || l0(), f = {}, ra = {}; for (const k in D.d) { const z = ljF(D, k, agora); if (z != 1) f[k] = z } for (const k in D.r) if (RA[k] && D.r[k]) ra[k] = Math.max(0, RA[k] - D.r[k]);
  return { id, r, x, i: (await st.get('lji:' + id, LE))?.i || {}, f, ra, top: Object.entries(D.v).sort((p, q) => q[1] - p[1]).slice(0, 30).map(z => z[0]) };
}
