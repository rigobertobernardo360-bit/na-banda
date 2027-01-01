// Critico automatico: joga uma historia milhares de vezes, a sorte, e procura becos sem saida, caminhos injustos e cenas iguais.
// node .claude/ferramentas/avalia-historia.mjs [vezes]
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), N0 = +process.argv[2] || 4000, W = { document: { head: { append() {} }, getElementById: () => null, querySelectorAll: () => [] } };
W.window = W; const cx = vm.createContext({ ...W, console, setTimeout: () => 0, clearTimeout() {}, setInterval() {}, clearInterval() {}, innerWidth: 400, innerHeight: 700 }); cx.window = cx;
for (const f of ['nova/h-mil.js', 'nova/kalunga.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), cx);
let P, S; const X = new Proxy({ P: () => P, T: () => 0, h: () => ({}), save() {}, tenho: () => 1e8, tira: v => { P.g += v }, sit: () => S, clean: t => t, oa: a => a, kz: String, lug: () => ({}) }, { get: (o, k) => o[k] ?? (() => {}) });
const K = cx.novaKalunga(X), _ = K._, rnd = a => a[Math.random() * a.length | 0], falhas = new Map(), F = m => falhas.set(m, (falhas.get(m) || 0) + 1), vis = {}, fins = {}, E = [], tx = new Set();
const H0 = K.le('mil');
for (const id of H0.N._o) { const n = H0.N[id]; for (const d of [...n.ir.map(q => q.d), ...n.o.map(q => q.d), ...n.po.map(q => q.d)]) if (d != 'adia' && !H0.N[d]) F('ligação para lado nenhum: ' + id + ' -> ' + d) }
for (let g = 0; g < N0; g++) {
  P = { kz: 1e8, bk: 0, g: 0, par: Math.random() < .5 ? 'Ana' : '' }; S = Object.fromEntries(['div', 'pres', 'det', 'emp'].map(k => [k, Math.random() < .25])); const m = K.M(), v = {}; for (const [k, l, x] of H0.v) v[k] = rnd(l.filter(q => !x || q != v[x]));
  const H = m.h = { id: 'mil', no: 'a', v, fl: [], pi: [], ap: [], vi: [], de: [], cv: [], so: [] }; let d = 'a', p = 0, seg = 0, cam = [], ten = [];
  while (d && p++ < 200) {
    if (d == 'adia') break; const n = _.noDe(d); if (!n) { F('no em falta ' + d); break } (vis[d] ??= 0), vis[d]++; H.no = d; cam.push(d);
    if (n.k == 'volta') { const L = H0.N.hub; d = H.vi.length >= +L.a[0] ? _.seguinte(L, H) : 'hub'; continue }
    if (n.k == 'livre') { const q = rnd(n.po.filter(z => !H.vi.includes(z.d))); H.vi.push(q.d); d = q.d; continue }
    if (n.k == 'cruza') { d = (['div', 'pres', 'det', 'emp'].map(k => S[k] && n.ir.find(z => z.r == k)).find(Boolean) || (P.par ? n.ir.find(z => z.r == 'par') : n.ir.find(z => z.r == 'tudo'))).d; continue }
    if (n.k == 'dir') { const c = H.cv.slice(-4), md = c.reduce((a, b) => a + b, 0) / c.length, L = _.SOL()._o.map(i => _.SOL()[i]).filter(z => !H.so.includes(z.id) && _.certo(z.se, H) && (md >= 3 ? z.t <= 1 : md <= 2 ? z.t >= 3 : true)); if (L.length) { const z = rnd(L); H.so.push(z.id); vis[z.id] = (vis[z.id] || 0) + 1; H.cv.push(z.t); ten.push(z.t); _.batidas(z.l, H).forEach(b => seg += 1.9 + b.x.length * .058) } d = _.seguinte(n, H); continue }
    if (['esp', 'rua'].includes(n.k)) { d = _.seguinte(n, H); continue }
    if (n.k == 'fim') { const f = ['fim1', 'fim2', 'fim3'].find(q => H.fl.includes(q)); if (!f) F('acaba sem final'); fins[v.q + ' ' + f] = (fins[v.q + ' ' + f] || 0) + 1; d = null; break }
    H.cv.push(n.t); ten.push(n.t);
    const B = _.batidas(n.al.length ? [] : n.l, H); for (const b of B) { seg += 1.9 + b.x.length * .058; tx.add(b.x); if (b.x.length > 230) F('fala comprida demais em ' + d); if (/\{(?!par)/.test(b.x)) F('chaveta por trocar ' + d) }
    if (!B.length && !['busca', 'foge', 'jog'].includes(n.k)) F('cena vazia ' + d + ' q=' + v.q);
    if (n.k == 'busca') { const a = [...n.al].sort(() => Math.random() - .5).slice(0, +n.a[1]); for (const z of a) { const q = _.batidas(z.l, H); if (!q.length) F('objecto sem nada: ' + d + '/' + z.id + ' ' + v.q + v.f); q.forEach(b => seg += 1.9 + b.x.length * .058) } d = _.seguinte(n, H); continue }
    if (n.k == 'prova') { const ok = H.pi.filter(z => z[0][0] == v.q).length, no = H.pi.filter(z => z[0][0] != v.q).length; E.push([ok, no]); if (!ok) F('injusto: chega à mesa sem nenhuma prova certa, q=' + v.q); d = _.seguinte(n, H, Math.random() < ok / (ok + no || 1) ? 'certo' : 'errado'); continue }
    const o = n.o.filter(z => _.certo(z.c, H)); if (n.o.length && !o.length) F('sem opções ' + d); if (o.length) { let q = rnd(o); if (q.d == 'adia') q = o[0]; _.efeito(q.e, H); d = q.d } else d = _.seguinte(n, H);
  }
  if (p >= 200) F('anda às voltas'); let sobe = 0; for (let i = 1; i < ten.length; i++) if (Math.abs(ten[i] - ten[i - 1]) >= 2) sobe++;
  let pl = 0, mx = 0; for (const t of ten) { pl = t >= 4 ? pl + 1 : 0; mx = Math.max(mx, pl) } E.r ??= []; E.r.push([cam.join(), seg / 60, sobe, mx, ten.length, [...new Set(cam)]]);
}
const md = a => a.reduce((x, y) => x + y, 0) / a.length, r = E.r, jac = []; for (let i = 0; i < 400; i++) { const a = new Set(rnd(r)[5]), b = rnd(r)[5], c = b.filter(q => a.has(q)).length; jac.push(c / (a.size + b.length - c)) }
console.log('percursos', N0, '| caminhos diferentes', new Set(r.map(q => q[0])).size); console.log('minutos de leitura', md(r.map(q => q[1])).toFixed(1), '| cenas', md(r.map(q => q[4])).toFixed(1)); console.log('provas certas / falsas à mesa', md(E.map(q => q[0])).toFixed(1), '/', md(E.map(q => q[1])).toFixed(1), '| mínimo de certas', Math.min(...E.map(q => q[0])));
console.log('mudanças fortes de emoção', md(r.map(q => q[2])).toFixed(1), '| cenas de aperto seguidas, no máximo', Math.max(...r.map(q => q[3]))); console.log('cenas em comum entre dois jogadores', Math.round(md(jac) * 100) + '%'); console.log('finais', Object.keys(fins).length, JSON.stringify(fins));
console.log('nunca vistas:', [...H0.N._o, ..._.SOL()._o].filter(i => !vis[i]).join(' ') || 'nenhuma'); console.log(falhas.size ? 'FALHAS\n' + [...falhas].map(q => '- ' + q[0] + ' x' + q[1]).join('\n') : 'SEM FALHAS'); process.exit(falhas.size ? 1 : 0);
