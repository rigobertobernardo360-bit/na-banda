// OS NUMEROS DO JOGO: o que as pessoas fazem, sem ler conversas. So contas e tempos; o gestor ve somas, nunca nomes.
// 'nup' = uma ficha pequena por jogador (para saber se voltou e ate onde chegou); 'nud' = somas por dia.
// Ideias estudadas em ferramentas abertas (OpenPanel, Rybbit, Rawbbit): grupos por dia de chegada, funil e sessoes sem tempo parado. Codigo nosso, sem copiar.
const DIA = 864e5, LE = { type: 'json', consistency: 'strong' }, dia = t => new Date(t + 36e5).toISOString().slice(0, 10), nd = t => Math.floor((t + 36e5) / DIA);
const num = (v, a, b) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : a }, cod = (v, r = /^[a-z0-9]{1,12}$/) => typeof v == 'string' && r.test(v) && !(v in {}) ? v : '';
export const PASSOS = ['and', 'msg', 'cv', 'emp', 'neg', 'casa', 'caso', 'kal']; // andou, falou com alguem, mandou curriculo, teve emprego, teve negocio, entrou em casa, pegou num caso, entrou numa historia
const CORTE = [60, 180, 300, 600, 1200, 2400], cx = s => { const i = CORTE.findIndex(c => s < c); return i < 0 ? CORTE.length : i };
const p0 = () => ({ t0: 0, l: {} }), d0 = () => ({ d: {}, v: {} });
const hoje = (D, h) => { const d = D.d[h] ??= { s: 0, a: 0, b: Array(7).fill(0), e: {}, x: {}, dv: {}, at: 0, re: 0, sp: 0 }; for (const k of Object.keys(D.d).sort().slice(0, -45)) delete D.d[k]; return d };
const mais = (o, k, n = 1, max = 90) => { if (Object.hasOwn(o, k) || Object.keys(o).length < max) o[k] = (o[k] || 0) + n };
const falou = new Set(); // quem falou com outra pessoa desde a ultima ficha (so o facto, nunca o texto)
export const nuFala = id => { if (falou.size < 2000) falou.add(id) };

// alguem abriu o jogo e saiu sem criar jogador: conta-se um, sem qualquer identificacao
let spH = '', spN = 0;
export async function nuVisita(muda, st, n, agora) { const h = dia(agora); if (spH != h) { spH = h; spN = 0 } if (++spN > 3000) return; await muda(st, 'nud', D => { const d = hoje(D, h); d.sp = Math.max(0, (d.sp || 0) + (n > 0 ? 1 : -1)); return true }, d0) }

export async function nuGuarda(muda, st, id, q, nasceu, agora) {
  const i = cod(q?.i, /^[a-z0-9]{6,10}$/); if (!i) return; const a = num(q.a, 0, 43200), act = cod(q.u), ver = cod(q.v, /^[0-9a-f]{12}$/); let nova = false, ant = 0, ent = '', mor = '', dH = '', at = 0, re = 0, bom = true;
  await muda(st, 'nup', D => {
    D.t0 ||= agora; const z = D.l[id] ??= { n: nasceu || agora, d: [], t: 0, s: 0, m: {}, h: {}, c: [0, 0] };
    // as ultimas 4 visitas ficam guardadas: dois separadores abertos ou uma recarga nao contam duas vezes
    z.r ??= []; const r0 = z.r.find(w => w[0] == i); nova = !r0; if (nova) { const h = dia(agora); if (z.nd != h) { z.nd = h; z.nv = 0 } if (++z.nv > 40) { bom = false; return false } z.s++; mor = cod(q.x) }
    const w = r0 || [i, 0, dia(agora), 0, 0, '', agora]; if (nova) z.r = [...z.r, w].slice(-4);
    z.u1 = agora; ant = w[1]; const s = Math.max(ant, Math.min(a, ant + 7200, (agora - w[6]) / 1e3 + 900)) | 0; w[1] = s; z.t += s - ant; dH = w[2]; if (z.s == 1) z.f = s; // f: tempo activo na primeira vez
    if (!w[5] && cod(q.p)) ent = w[5] = q.p; if (act) z.u = act;
    const k = nd(agora) - nd(z.n); if (k >= 0 && k <= 400 && !z.d.includes(k)) { z.d.push(k); z.d = z.d.slice(-40) }
    for (const [p, t] of Object.entries(q.m && typeof q.m == 'object' ? q.m : {})) if (PASSOS.includes(p) && z.m[p] == null) z.m[p] = num(t, 0, 1e7);
    if (falou.delete(id)) { z.m.msg ??= z.t; z.fa = agora }
    for (const [k, c] of Object.entries(q.h && typeof q.h == 'object' ? q.h : {}).slice(0, 12)) if (cod(k) && Array.isArray(c) && (z.h[k] || Object.keys(z.h).length < 12)) { const o = z.h[k] ??= [0, 0, 0]; o[0] = Math.max(o[0], num(c[0], 0, 30)); o[1] = Math.max(o[1], c[1] ? 1 : 0); o[2] = agora }
    const c = Array.isArray(q.k) ? q.k : []; at = Math.max(0, num(c[0], 0, 30) - w[3]); re = Math.max(0, num(c[1], 0, 30) - w[4]); w[3] += at; w[4] += re; z.c[0] += at; z.c[1] += re;
    const ks = Object.keys(D.l); if (ks.length > 2000) ks.sort((x, y) => D.l[x].u1 - D.l[y].u1).slice(0, 200).forEach(k => delete D.l[k]);
    ant = [ant, s]; return true }, p0); if (!bom || !Array.isArray(ant)) return;
  await muda(st, 'nud', D => {
    const d = hoje(D, dH), [o, s] = ant; d.a += s - o; if (nova) { d.s++; d.b[cx(s)]++ } else if (cx(o) != cx(s)) { d.b[cx(o)] = Math.max(0, d.b[cx(o)] - 1); d.b[cx(s)]++ }
    if (ent) mais(d.e, ent); if (mor) mais(d.x, mor); d.at += at; d.re += re;
    const v = ver && (D.v[ver] ??= { t: agora, s: 0, a: 0, x: 0 }); if (v) { v.a += s - o; if (nova) v.s++; const K = Object.keys(D.v); if (K.length > 60) K.sort((x, y) => D.v[x].s - D.v[y].s || D.v[x].t - D.v[y].t).slice(0, 10).forEach(k => delete D.v[k]) }
    const vx = cod(q.xv, /^[0-9a-f]{12}$/); if (mor && D.v[vx]) D.v[vx].x++; // a falha conta para a versao em que aconteceu
    const c = num(q.c, 0, 120000), g = cod(q.g, /^(apple|android|pc)[0-2]$/); if (nova && c > 200 && g) { const z = d.dv[g] ??= [0, 0, 0]; z[0]++; z[1] += c; if (c > 15000) z[2]++ }
    return true }, d0);
}

// quem entrou e quem voltou, contado por dias de Luanda
const med = l => { l = l.filter(Number.isFinite).sort((a, b) => a - b); return l.length ? l[l.length >> 1] : null };
export async function nuVer(st, ban, agora, marcas) {
  const LV = Object.entries(await st.get('livro', LE) || {}).filter(([i]) => !ban.includes(i)), P = await st.get('nup', LE) || p0(), D = await st.get('nud', LE) || d0(), H = (await st.get('horas', LE)) || { l: {} }, AT = await st.get('ativ', LE) || { d: {}, t: {} }, PC = await st.get('pico', LE), J = await st.get('junto', LE);
  for (const q of LV) { const d = P.l[q[0]]?.d; if (d?.length) q[1] = { ...q[1], p1: Math.max(q[1].p1, q[1].p0 + Math.max(...d) * DIA) } } // quem volta sem recarregar a pagina tambem conta
  const hj = nd(agora), dist = z => nd(z.p1) - nd(z.p0), ant = LV.filter(([, z]) => nd(z.p0) < hj), r = { ag: agora, t0: P.t0 || 0, n: LV.length };
  // voltar: conta quem apareceu N ou mais dias depois de chegar. So entra quem ja teve tempo para isso
  const grupo = l => [1, 3, 7, 14, 30].map(n => { const e = l.filter(([, z]) => hj - nd(z.p0) >= n); return [n, e.length, e.filter(([, z]) => dist(z) >= n).length] });
  r.ret = grupo(LV); r.nun = [ant.filter(([, z]) => dist(z) < 1).length, ant.length, ant.filter(([, z]) => z.v <= 1).length]; r.rec = LV.filter(([, z]) => z.v > 1 && dist(z) < 1).length;
  { const g = {}; for (const [, z] of LV) { const d = dia(z.p0), q = g[d] ??= [0, 0]; q[0]++; if (dist(z) >= 1) q[1]++ } r.dias = Object.entries(g).sort(([a], [b]) => a < b ? -1 : 1).slice(-45).map(([d, q]) => [d, ...q]) }
  // antes e depois de cada actualizacao: quem chegou nas 24 horas antes e nas 24 horas depois
  r.mar = (Array.isArray(marcas) ? marcas : []).slice(0, 40).map(Number).filter(Number.isFinite).map(t => { const g = (a, b) => { const l = LV.filter(([, z]) => z.p0 >= a && z.p0 < b), e = l.filter(([, z]) => nd(z.p0) < hj); return [l.length, e.length, e.filter(([, z]) => dist(z) >= 1).length] }; return [t, ...g(t - DIA, t), ...g(t, t + DIA)] });
  { const g = {}; for (const [, z] of LV) { const k = String(z.n || '').trim().toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '') + '|' + z.b; (g[k] ??= []).push(z) } const q = Object.values(g).filter(l => l.length > 1); r.dup = [q.length, q.reduce((a, l) => a + l.length - 1, 0), q.reduce((a, l) => a + l.filter(z => z.v <= 1).length, 0)] }
  { const g = {}; for (const [i, z] of LV) if (z.pf) { const q = g[z.pf] ??= { n: 0, e: 0, v: 0, u: 0, m: [] }; q.n++; if (nd(z.p0) < hj) { q.e++; if (dist(z) >= 1) q.v++ } if (z.v <= 1) q.u++; const d = H.l[i]?.d; if (d) q.m.push(Object.values(d).reduce((a, n) => a + n, 0)) } r.pf = Object.entries(g).map(([k, q]) => [k, q.n, q.e, q.v, q.u, med(q.m)]).sort((a, b) => b[1] - a[1]); r.spf = LV.filter(([, z]) => !z.pf).length }
  { const l = LV.map(([i]) => Object.entries(H.l[i]?.d || {}).filter(([d]) => d >= dia(agora - 6 * DIA)).reduce((a, [, n]) => a + n, 0)).filter(n => n > 0); r.tj = [l.length, l.length ? Math.round(l.reduce((a, n) => a + n, 0) / l.length) : 0, med(l)] }
  // daqui para baixo so ha numeros desde que esta medicao comecou
  const F = Object.entries(P.l).filter(([i]) => !ban.includes(i)).map(([, z]) => z), N = F.filter(z => P.t0 && z.n >= P.t0 - 36e5), longe = F.filter(z => agora - z.u1 > 2 * DIA), parou = N.filter(z => agora - z.u1 > 18e5);
  r.nov = [N.length, parou.length, ...[60, 180, 300, 600].map(c => parou.filter(z => z.s == 1 && (z.f || 0) < c).length)];
  r.pas = PASSOS.map(k => { const l = N.filter(z => z.m[k] != null); return [k, l.length, med(l.map(z => z.m[k]))] });
  const junta = (l, f) => { const o = {}; for (const z of l) { const k = f(z); if (k) o[k] = (o[k] || 0) + 1 } return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 12) };
  r.ult = junta(F.filter(z => agora - z.u1 > 18e5), z => z.u); r.ulf = junta(longe, z => z.u); r.lon = longe.length;
  { const s = N.filter(z => agora - z.u1 > 18e5), c = s.filter(z => z.m.emp == null); r.sem = [s.length, c.length, c.filter(z => (z.f || 0) < 300).length, c.filter(z => z.m.cv != null).length, c.filter(z => z.m.and == null).length] }
  { const o = {}; for (const z of F) for (const [k, [c, f, t]] of Object.entries(z.h)) { const q = o[k] ??= { i: 0, f: 0, p: {} }; q.i++; if (f) q.f++; else if (agora - t > DIA) q.p[c] = (q.p[c] || 0) + 1 } r.his = Object.entries(o).map(([k, q]) => [k, q.i, q.f, Object.entries(q.p)]).sort((a, b) => b[1] - a[1]) }
  r.fal = [F.filter(z => z.m.msg != null).length, F.length];
  const sm = (n0, n1) => { const o = { s: 0, a: 0, b: Array(7).fill(0), e: {}, x: {}, dv: {}, at: 0, re: 0, sp: 0 }; for (let i = n0; i < n1; i++) { const d = D.d[dia(agora - i * DIA)]; if (!d) continue; for (const k of ['s', 'a', 'at', 're', 'sp']) o[k] += d[k] || 0; d.b.forEach((v, j) => o.b[j] += v); for (const k of ['e', 'x']) for (const q in d[k]) o[k][q] = (o[k][q] || 0) + d[k][q]; for (const q in d.dv) { const z = o.dv[q] ??= [0, 0, 0]; d.dv[q].forEach((v, j) => z[j] += v) } } return o };
  r.ses = sm(0, 7); r.sd = Object.entries(D.d).sort(([a], [b]) => a < b ? -1 : 1).map(([d, q]) => [d, q.s, q.a, Object.values(q.x).reduce((a, n) => a + n, 0)]); r.ver = Object.entries(D.v).map(([k, v]) => [k, v.t, v.s, v.a, v.x]).sort((a, b) => b[1] - a[1]).slice(0, 20);
  { const o = {}; for (let i = 0; i < 7; i++) for (const [k, a] of Object.entries(AT.d?.[dia(agora - i * DIA)] || {})) { const z = o[k] ??= [0, 0, 0]; a.forEach((v, j) => z[j] += v) } r.act = Object.entries(AT.t || {}).map(([k, a]) => [k, ...a, ...(o[k] || [0, 0, 0])]).sort((a, b) => b[1] - a[1]) }
  r.ad = Object.entries(AT.d || {}).sort(([a], [b]) => a < b ? -1 : 1).map(([d, o]) => [d, Object.entries(o).filter(([k]) => !/^vg/.test(k)).reduce((s, [, a]) => s + a[0], 0), Object.fromEntries(Object.entries(o).map(([k, a]) => [k, a[0]]))]);
  r.pc = Object.entries(PC?.d || {}).sort(([a], [b]) => a < b ? -1 : 1).map(([d, q]) => [d, Math.max(...q.m), q.u]); r.ju = Object.entries(J?.d || {}).sort(([a], [b]) => a < b ? -1 : 1).slice(-7).reduce((o, [, q]) => { for (const k in q) o[k] = (o[k] || 0) + q[k]; return o }, {});
  const fl = (await st.get('falhas', LE))?.l || {}; r.err = Object.entries(fl).filter(([m]) => !/^(voz:|morreu)/.test(m)).sort(([, a], [, b]) => b.n - a.n).slice(0, 6).map(([m, q]) => [m.slice(0, 90), q.n, q.t]); r.mor = Object.entries(fl).filter(([m]) => /^morreu/.test(m)).reduce((a, [, q]) => a + q.n, 0);
  r.flu = Object.entries((await st.get('fluidez', LE))?.l || {}).map(([k, v]) => [k, v.n, Math.round(v.f / v.n)]).sort((a, b) => b[1] - a[1]).slice(0, 12);
  return r;
}
export const nuApaga = (muda, st, id) => muda(st, 'nup', D => D.l?.[id] ? delete D.l[id] : false, p0);
