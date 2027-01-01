// Importar de outros paises: fornecedores, viagem, alfandega, imprevistos e armazem. So dinheiro do jogo.
// Tudo o que e sorte decide-se aqui, e o telemovel so sabe o resultado depois de acontecer.
import { PR, RA } from './precos.mjs';
import { ljF, ljTem } from './loja.mjs';
import { emxCabe, emxMete, emxCarga } from './empresa.mjs';
const LE = { type: 'json', consistency: 'strong' }, M = 6e4, HR = 36e5, i0 = () => ({ o: {}, a: [], op: [], h: [], n: 0 }), s0 = () => ({ c: {} });
// pais: [categorias (com quanto se paga la, face ao preco de ca), minutos de barco, minutos de aviao]
export const IPA = { ae: [{ 6: 0.325, 7: 0.406, 0: 0.426 }, 46, 11], cn: [{ 0: 0.386, 5: 0.433, 2: 0.405, 1: 0.383 }, 62, 15], us: [{ 0: 0.414, 1: 0.391, 4: 0.452 }, 54, 13], br: [{ 4: 0.421, 1: 0.387, 7: 0.406 }, 36, 9], pt: [{ 4: 0.439, 5: 0.446, 1: 0.399, 2: 0.435 }, 34, 9], fr: [{ 7: 0.39, 6: 0.342, 1: 0.403 }, 40, 10], de: [{ 5: 0.433, 3: 0.378, 2: 0.422 }, 44, 11], jp: [{ 0: 0.398, 3: 0.366 }, 66, 15], kr: [{ 0: 0.394, 7: 0.394 }, 64, 15], za: [{ 4: 0.43, 3: 0.381, 6: 0.335 }, 26, 7], tr: [{ 1: 0.376, 2: 0.409, 5: 0.442 }, 42, 10], ca: [{ 5: 0.437, 2: 0.426, 4: 0.443 }, 52, 12] };
// fornecedor: [preco, confianca]
export const IFO = [[1, .8], [.88, .5], [1.12, .96]];
const TX = [.2, .25, .15, .3, .1, .08, .45, .2]; // direitos de alfandega por categoria
const CT = {}; PR.forEach((o, c) => { for (const k in o) CT[k] = c });
const rd = v => Math.round(v / 100) * 100, R = (a, b) => a + Math.random() * (b - a);
// imprevistos: cada opcao da [texto do resultado, custo em parte do valor, perda de carga, atraso em minutos, ganho na venda]
const EV = {
  forn: { o: [() => Math.random() < .55 ? ['a', 0, 0, 0, 0] : ['b', 0, 0, 7, 0], () => ['c', 0, 0, 5, 0], () => ['d', .05, 0, 0, 0]], d: 1 },
  temp: { o: [() => ['a', .04, 0, 8, 0], () => Math.random() < .6 ? ['b', 0, 0, 0, .04] : ['c', 0, R(.15, .4), 3, 0]], d: 0, m: 1 },
  greve: { o: [() => ['a', .06, 0, 0, 0], () => Math.random() < .5 ? ['b', 0, 0, 4, 0] : ['c', 0, 0, 14, 0]], d: 1 },
  papel: { o: [() => ['a', .05, 0, 0, 0], () => ['b', 0, 0, 8, 0], () => Math.random() < .45 ? ['c', .02, 0, 0, 0] : ['d', .16, 0, 10, -.02]], d: 1 },
  cont: { o: [() => Math.random() < .5 ? ['a', 0, 0, 0, .22] : ['b', 0, .2, 0, 0], () => ['c', 0, 0, 9, 0]], d: 1 },
  roubo: { o: [() => ['a', .03, 0, 0, 0], () => Math.random() < .55 ? ['b', 0, 0, 0, 0] : ['c', 0, R(.2, .5), 0, 0]], d: 0 },
  moeda: { o: [() => Math.random() < .5 ? ['a', .03, 0, 0, .1] : ['b', .03, 0, 0, 0], () => Math.random() < .5 ? ['c', .09, 0, 0, 0] : ['d', 0, 0, 0, 0]], d: 1 },
  cham: { o: [() => Math.random() < .6 ? ['a', 0, 0, 6, .12] : ['b', 0, .1, 10, 0], () => Math.random() < .6 ? ['c', 0, 0, 0, 0] : ['d', .14, .25, 6, 0]], d: 0 },
  viral: { o: [() => ['a', .08, 0, -12, .3], () => Math.random() < .4 ? ['b', 0, 0, 0, .24] : ['c', 0, 0, 0, -.1]], d: 1 },
  rival: { o: [() => ['a', 0, 0, 0, 0, 1], () => Math.random() < .5 ? ['b', 0, 0, 0, .15] : ['c', 0, 0, 0, -.12]], d: 1 }
};
const nova = (tr, conf) => { const P = Object.keys(EV).filter(k => !(k == 'temp' && tr == 'a')), L = [], n = tr == 'a' ? 1 + (Math.random() < .4) : 2 + (Math.random() < .55); if (Math.random() > conf + .1) L.push('forn'); while (L.length < n) { const k = P[Math.random() * P.length | 0]; if (!L.includes(k)) L.push(k) } const s = L.filter(k => k != 'forn').sort(() => Math.random() - .5); return (L.includes('forn') ? ['forn', ...s] : s).slice(0, 3) };
const val = z => z.u * z.n, rival = z => rd(val(z) * (1 - z.pf) * z.ri), fim = z => z.t1 + z.at * M;
const aplica = (z, e, i, agora) => { const [r, c, p, a, g, v] = EV[e.k].o[i](); e.r = r; e.d = i; e.tr = agora; let x = -rd(val(z) * c), se = 0; if (p) { const ant = z.pf; z.pf = Math.min(.9, 1 - (1 - z.pf) * (1 - p)); if (z.sg) { se = rd(val(z) * (z.pf - ant) * .8); z.se = (z.se || 0) + se } } z.at += z.tr == 'a' ? Math.round(a * .4) : a; z.g += g; e.x = x; e.p = Math.round(p * 100); e.a = a; e.se = se; if (v) { z.st = 'ven'; e.x = x = rival(z); z.tf = agora } return x + se };
// acerta o relogio: imprevistos sem resposta seguem o caminho prudente, e a carga chega a alfandega
const vira = (D, agora) => {
  let m = false;
  for (const i in D.o) { const z = D.o[i];
    if (z.st == 'via') {
      for (const e of z.ev) if (e.d == null && agora > e.t + e.l) { const c = EV[e.k], x = aplica(z, e, c.d, e.t + e.l); e.au = 1; if (x < 0) z.dv = (z.dv || 0) - x; else z.cr = (z.cr || 0) + x; m = true; if (z.st != 'via') break }
      if (z.st == 'via' && agora >= fim(z) && !z.ev.some(e => e.d == null && agora > e.t)) { for (const e of z.ev) if (e.d == null) e.d = -1; z.st = 'alf'; z.ta = Math.max(fim(z), 0); z.im = rd(val(z) * (1 - z.pf) * TX[CT[z.q]] * R(.85, 1.2)); m = true }
    }
    if (['per', 'ven', 'ok'].includes(z.st) && agora - (z.tf || agora) > 48 * HR) { delete D.o[i]; m = true }
  }
  return m;
};
const mostra = (D, agora) => ({ o: Object.entries(D.o).map(([i, z]) => ({ i, q: z.q, n: z.n, pa: z.pa, f: z.f, u: z.u, tr: z.tr, sg: z.sg, st: z.st, t0: z.t0, t1: fim(z), pf: z.pf, im: z.im || 0, dv: z.dv || 0, cr: z.cr || 0, ct: z.ct || 0, ch: z.ch || 0, tf: z.tf || 0, ev: z.ev.filter(e => e.t <= agora && e.d !== -1).map(e => ({ k: e.k, t: e.t, l: e.l, d: e.d, r: e.r, x: e.x, p: e.p, a: e.a, se: e.se, au: e.au, ...(e.k == 'rival' && e.d == null ? { v: rival(z) } : {}) })) })).sort((a, b) => b.t0 - a.t0), a: D.a.map(l => ({ i: l.i, q: l.q, n: l.n, c: l.c, pa: l.pa, t: l.t })), h: D.h.slice(-12).reverse(), ne: Object.fromEntries(Object.entries(D.ne || {}).filter(([, z]) => agora - z[0] <= 30 * M).map(([k, z]) => [k, z[1]])) });
// quando ha qualquer coisa nova para ver (entra no sinal geral do jogo)
export async function imxSinal(st, id, agora) { const D = await st.get('imx:' + id, LE); if (!D) return ''; let n = ''; for (const i in D.o) { const z = D.o[i]; if (z.st == 'via') { const e = z.ev.find(e => e.d == null && e.t <= agora); if (e) n += i + e.k; else if (fim(z) <= agora) n += i + 'alf' } else if (z.st == 'alf' && !(z.ct > agora)) n += i + 'alf' + (z.ch || '') } return n }
const sat = (S, c, agora) => { const z = S?.c?.[c]; return z ? z[0] * 2 ** ((z[1] - agora) / (12 * HR)) : 0 };
export async function importa(muda, st, id, m, agora) {
  const a = String(m?.a || ''), o = /^[a-z0-9]{6,14}$/.test(m?.o) ? m.o : '', v = Math.max(0, +m?.v || 0), i = String(m?.i || ''); let r = 'nao', x = 0, d = null, ms = null;
  const [S, L] = [await st.get('imsat', LE) || s0(), await st.get('loja', LE)], EX = a == 'emp' ? await st.get('empx:' + id, LE) : null; let ch = 0;
  const R1 = await muda(st, 'imx:' + id, D => {
    r = 'nao'; x = 0; d = null; ms = null; ch = 0; const mu = vira(D, agora); if (a == 'ver') { r = 'ok'; return mu } if (!o) return mu;
    const ja = D.op.find(z => z[0] == o); if (ja) { r = 'ok'; x = ja[1]; d = ja[2] || null; return mu }
    const z = Object.hasOwn(D.o, i) ? D.o[i] : null, paga = c => { if (c > v) { r = 'falta'; d = { c }; return false } return true }, fecha = () => { r = 'ok'; D.op = [...D.op, [o, x, d]].slice(-40); return true };
    if (a == 'pede') {
      const q = String(m.q || ''), c = CT[q], pa = Object.hasOwn(IPA, m.pa) ? IPA[m.pa] : null, f = IFO[m.f | 0], n = Math.max(0, Math.min(500, m.n | 0)), tr = m.tr == 'a' ? 'a' : 'm';
      if (!ljTem(q) || RA[q] || !pa || !f || !pa[0][c] || n < 5) return mu; if (Object.values(D.o).filter(z => z.st == 'via' || z.st == 'alf').length >= 6) { r = 'cheio'; return mu }
      // regatear: quem pede de mais arrisca-se a ouvir que nao
      const kn = m.pa + (m.f | 0) + q; D.ne ??= {}; for (const k in D.ne) if (agora - D.ne[k][0] > 30 * M) delete D.ne[k]; const ng = D.ne[kn], rg = ng ? 0 : [0, .05, .12, .2][m.rg | 0] || 0;
      if (v < PR[c][q] * pa[0][c] * f[0] * .8 * n) { r = 'falta'; d = { c: Math.ceil(PR[c][q] * pa[0][c] * f[0] * n) }; return mu }
      if (rg && Math.random() > 1.02 - rg * 3.6 - (n < 30 ? .08 : 0)) { const mais = rg > .1 ? 1 : 0; D.ne[kn] = [agora, mais ? 1.03 : 1]; d = { neg: 1, mais }; return fecha() }
      const ok = 1, u = Math.round(PR[c][q] * pa[0][c] * f[0] * (1 - rg) * (ng ? ng[1] : 1) * 10) / 10, w = u * n, fr = rd(w * (tr == 'a' ? .16 : .06) + (tr == 'a' ? 9e3 : 3e3)), sg = m.sg ? rd(w * .07) : 0, tot = rd(w) + fr + sg;
      if (!paga(tot)) return mu; const t1 = agora + pa[tr == 'a' ? 2 : 1] * M * R(.92, 1.1), K = nova(tr, f[1]), D9 = t1 - agora;
      D.n++; D.o['i' + D.n.toString(36)] = { q, n, pa: m.pa, f: m.f | 0, u, tr, sg: m.sg ? 1 : 0, st: 'via', t0: agora, t1, at: 0, pf: 0, g: 0, ri: R(1.02, 1.3), me: R(.68, 1.38), ga: tot, ev: K.map((k, j) => ({ k, t: agora + D9 * (.12 + (j + R(.1, .8)) * .78 / K.length), l: 10 * HR, d: null })) };
      x = -tot; d = { ok: ok ? 1 : 0, rg, u, fr, sg, i: 'i' + D.n.toString(36) }; return fecha();
    }
    if (a == 'ev' && z?.st == 'via') { const e = z.ev.find(e => e.d == null && e.t <= agora), k = m.e | 0; if (!e || m.k != e.k || !EV[e.k].o[k]) { r = 'foi'; return mu } const q = JSON.parse(JSON.stringify(z)), ie = z.ev.indexOf(e), y9 = aplica(q, q.ev[ie], k, agora); let y = y9, fi = 0; if (q.st == 'ven') y = Math.max(0, y + (q.cr || 0) - (q.dv || 0)); else if (-y > v) { q.dv = (q.dv || 0) - y; y = 0; fi = 1 } q.ga -= y; D.o[i] = q; x = y; d = { fi, k: e.k, r: q.ev[ie].r, x: q.ev[ie].x, p: q.ev[ie].p, a: q.ev[ie].a, se: q.ev[ie].se }; if (q.st == 'ven') D.h.push([agora, z.q, z.n, Math.round(z.ga), x, 'r']); D.h = D.h.slice(-30); return fecha() }
    if (a == 'alf' && z?.st == 'alf') { if (z.ct > agora) { r = 'espera'; return mu }
      if (m.e == 1 && z.ch) { r = 'foi'; return mu } if (D.a.length >= 40) { r = 'arm'; return mu }
      if (m.e == 1) { z.ch = Math.random() < .5 ? 1 : 2; z.im = rd(z.im * (z.ch == 1 ? .6 : 1.2)); z.ct = agora + 5 * M; d = { ch: z.ch, im: z.im }; return fecha() }
      const c = z.im + (z.dv || 0) - (z.cr || 0); if (c > 0 && !paga(c)) return mu; const n = Math.floor(z.n * (1 - z.pf)); z.st = n ? 'ok' : 'per'; z.tf = agora; x = -c; if (n) D.a.push({ i, q: z.q, n, n0: n, c: Math.max(0, Math.round((z.ga + c) / n)), pa: z.pa, t: agora, me: z.me, g: z.g }); d = { n }; ch = n; ms = [CT[z.q], Math.min(1, val(z) / 4e7 + .2)]; return fecha() }
    if (a == 'grosso') { const l = D.a.find(l => l.i == i), n = Math.min(l?.n || 0, Math.max(1, m.n | 0)); if (!l || !n) { r = 'foi'; return mu } const c = CT[l.q], vq = D.vq?.[l.q], ja9 = vq ? vq[0] * 2 ** ((vq[1] - agora) / (12 * HR)) : 0, u = PR[c][l.q] * .74 * l.me * (1 + l.g) * Math.min(1, ljF(L, l.q, agora)) * (1 - .32 * Math.tanh(sat(S, c, agora) / 6)) * (1 - .3 * Math.tanh((ja9 + n / 2) / 900)); D.vq ??= {}; for (const k in D.vq) if (agora - D.vq[k][1] > 72 * HR) delete D.vq[k]; D.vq[l.q] = [ja9 + n, agora]; x = Math.max(100, rd(u * n)); d = { n, c: l.c * n, l: x - l.c * n }; l.n -= n; if (!l.n) D.a = D.a.filter(y => y != l); D.h.push([agora, l.q, n, l.c * n, x, 'g']); D.h = D.h.slice(-30); return fecha() }
    if (a == 'guarda') { const l = D.a.find(l => l.i == i), n = Math.min(l?.n || 0, Math.max(1, m.n | 0), 50); if (!l || !n) { r = 'foi'; return mu } l.n -= n; if (!l.n) D.a = D.a.filter(y => y != l); d = { n, q: l.q }; D.g = [...(D.g || []), [o, l.q, n]].slice(-20); return fecha() }
    if (a == 'emp') { const l = D.a.find(l => l.i == i); if (!l) { r = 'foi'; return mu } const n = Math.min(l.n, emxCabe(EX, String(m.e || ''), l.q)); if (n < 1) { r = 'cabe'; return mu } l.n -= n; if (!l.n) D.a = D.a.filter(y => y != l); d = { n, q: l.q }; D.g3 = [...(D.g3 || []), [o, l.q, n, String(m.e), { ...l, n }]].slice(-20); return fecha() }
    return mu;
  }, i0);
  if (r == 'ok' && ch) await emxCarga(muda, st, id, ch);
  if (R1?.d?.g3?.length) { const G = R1.d.g3; const F = await emxMete(muda, st, id, G); await muda(st, 'imx:' + id, D => { for (const z of D.g3 || []) if (F.includes(z[0])) { const l = D.a.find(l => l.i == z[4].i); if (l) l.n += z[2]; else D.a.push(z[4]) } D.g3 = (D.g3 || []).filter(z => !G.some(y => y[0] == z[0])); return true }, i0) }
  if (r == 'ok' && ms) await muda(st, 'imsat', S => { S.c[ms[0]] = [Math.min(40, sat(S, ms[0], agora) + ms[1]), agora]; return true }, s0);
  // mercadoria que passa do armazem para as coisas da pessoa: marca-se para nunca entrar duas vezes
  if (R1?.d?.g?.length) { const G = R1.d.g; await muda(st, 'lji:' + id, D => { let n = 0; for (const [k, q, q9] of G) if (!D.o.some(z => z[0] == 'g' + k)) { D.i[q] = (D.i[q] || 0) + q9; D.o = [...D.o, ['g' + k, 0]].slice(-60); n++ } return n > 0 }, () => ({ i: {}, o: [] })); await muda(st, 'imx:' + id, D => { D.g = (D.g || []).filter(z => !G.some(y => y[0] == z[0])); return true }, i0) }
  const D = await st.get('imx:' + id, LE) || i0(), cs = {}; for (let c = 0; c < 8; c++) { const s = sat(S, c, agora); cs[c] = s > 5 ? 2 : s > 2 ? 1 : 0 }
  return { id, r, x, d, t: agora, ...mostra(D, agora), cs, ...(a == 'guarda' ? { inv: (await st.get('lji:' + id, LE))?.i || {} } : {}) };
}
