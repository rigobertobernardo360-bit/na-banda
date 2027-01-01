// O SILENCIO (procurado n.º 11): quem ja o descobriu, e de quem desconfia a banda. Quem ele e nao esta aqui.
import { createHash } from 'node:crypto';
const LE = { type: 'json', consistency: 'strong' }, s0 = () => ({ l: [], i: {}, v: {} });
const FICHAS = {"86860716cc7147cc1926e5fc9f22550b629f008ac7decfe01c240b75ec78f6c6":100,"e019bb7ed314b2786866b7ee577fba01282c8fe7213b77ca743062d4b2b3106b":95,"0fdc5b37c7c14df8777ff6d330059029d2059714589d1dd3bbfe81d7799fccbe":85,"1deb742d86604188a30b4901ffbefd78ea523e0d633c0468df5d373f737a0551":80,"81b45a54486fc11214f5750a3d304a81148bf89892ed94a333aae786bd07a127":90,"ef689ba7a74a3fe448ad62b41d68807575273182c08d80293cd20a6a465a27e2":75,"ac63895255c393da86bab8b4e19a1e8d3aecb4a8a8f051648a8d92a7bdf52f7a":70,"32b1918edfba9de6f14a0756a3069fcbe1af3ed13b25ce20a036fab7d31e2372":65};
const FICHAS12 = {"95a9608a913fc28dad771be7c39175c9f3f47f1c81e859c6d7178438b4a9402a":100,"25205e3833714151d52a4527143052332fe836aeff760f1913f0171adb3185bb":90,"0b4ae19e5a6d5bc139a04a61e7c849d7cdee4f9e0f4341c803c8dd33540704a4":95,"0bc6da062db3ff5528f4abc0c186f7520b4f2f9c24398cef292c374ca2c31c29":85,"7ce13df37972bc158112ac004dc50740d99b5e906b84606cefa2eedcf822420b":80,"3bfe364cb13e409fa7f7c39ec07348074fb9fca7119fa83013a35fcbaecca1a3":75};
export const SLN = 11, HMN = 12;
const sha = s => createHash('sha256').update(s).digest('hex');
// os dois casos usam as mesmas regras; muda onde se guardam, quando abrem e quem sao os suspeitos
const SIL = { k: 'silen', p: 'sil:', F: FICHAS, n: 6, cedo: 4, abre: n => n <= 1 ? 0 : Date.UTC(2027, 0, n, 18), S: /^(dom|mat|cel|rit|vas|nad|ans|fai|tav|fef)$/ };
export const HOM = { k: 'homem', p: 'hom:', F: FICHAS12, n: 8, cedo: 7, abre: n => Date.UTC(2027, 0, n + 6, 18), S: /^(gas|nel|ben|gra|cap|ild|fer|kal|ros|eva|jor|abe)$/, teo: 1 };
// [quantos ja descobriram, nome, quem, quando] para o cartaz de toda a gente
export const slSinal = (D, tira) => { const l = (D?.l || []).filter(z => !tira(z)); return l.length ? [l.length, l[0][1], l[0][0], l[0][3]] : [0, '', '', 0] };
export const slTem = (D, id) => !!D?.i?.[id];
// quem ja ia no 11.o dos antigos passa adiante: os lugares 11 e 12 ficam vagos para os dois casos (uma so vez cada)
const vaga = (D, m, n) => { if (D[m]) return false; D[m] = 1; if (D.l.length < n) return true; D.l.splice(n - 1, 0, { t: 0, l: [], i: {} }); for (const i in D.z || {}) if (D.z[i] >= n) D.z[i]++; return true };
export const slVaga = D => { const a = vaga(D, 's11', SLN), b = vaga(D, 's12', HMN); return a || b };
export async function slApaga(muda, st, id) { for (const ch of ['silen', 'homem']) await muda(st, ch, D => { let m = false; if (D.e?.[id]) { delete D.e[id]; m = true } if (D.i[id]) { delete D.i[id]; D.l = D.l.filter(z => z[0] != id); m = true } for (const c in D.v) if (D.v[c][id]) { delete D.v[c][id]; m = true } for (const i in D.t || {}) { if (i == id) { delete D.t[i]; m = true } else if (D.t[i].g?.[id]) { delete D.t[i].g[id]; m = true } } return m }, s0) }
function conta(V) { const o = {}; let t = 0; for (const k in V || {}) { o[V[k]] = (o[V[k]] || 0) + 1; t++ } return { t, o } }
// conta = esta pessoa entra nas tabelas (o dono e quem esta em teste nao entram)
export async function silencio(muda, st, id, m, eu, entra, tira, agora, C = SIL) {
  const a = String(m?.a || ''), c = Math.max(1, Math.min(C.n, m?.c | 0)); let r = a == 'ver' ? 'ok' : 'nao', novo = 0;
  if (a == 'voto' && typeof m.s == 'string' && C.S.test(m.s) && agora >= C.abre(c)) {
    r = 'ok'; if (entra) await muda(st, C.k, D => { const V = D.v[c] ??= {}; if (V[id] == m.s) return false; if (!V[id] && Object.keys(V).length >= 4000) return false; V[id] = m.s; return true }, s0);
  }
  if (a == 'fim' && typeof m.t == 'string' && m.t.length < 60 && agora >= C.abre(C.cedo)) {
    const f = sha(C.p + m.t), q = Object.hasOwn(C.F, f) ? C.F[f] : 0;
    if (q) { r = 'ok'; if (entra) await muda(st, C.k, D => { novo = 0; if (D.i[id]) return false; const er = Math.max(0, Math.min(99, m.e | 0)), li = Math.max(0, Math.min(99, m.l | 0)); D.i[id] = 1; D.l.push([id, String(eu.n || 'Jogador').slice(0, 16), eu.b || '', agora, Math.max(10, q - er * 10 - Math.min(20, li)), er, /^[a-z]{1,3}\d?$/.test(eu.pp) ? eu.pp : 'eu']); if (D.l.length > 3000) D.l.length = 3000; novo = D.l.length; return true }, s0) }
  }
  if (C.teo && agora >= C.abre(1)) { // mural das teorias: so escolhas da lista, nunca texto livre
    const PR = /^[a-z0-9-]{2,8}$/, str = (v, x) => typeof v == 'string' && x.test(v);
    if (a == 'teo' && str(m.s, C.S) && Number.isInteger(m.q) && m.q >= 0 && m.q < 6 && Array.isArray(m.p) && m.p.length == 2 && m.p.every(i => str(i, PR))) {
      r = 'ok'; if (entra) await muda(st, C.k, D => { const T = D.t ??= {}; if (!T[id] && Object.keys(T).length >= 200) { const v = Object.entries(T).sort((x, y) => x[1].t - y[1].t)[0][0]; delete T[v] } T[id] = { n: String(eu.n || 'Jogador').slice(0, 16), pp: /^[a-z]{1,3}\d?$/.test(eu.pp) ? eu.pp : 'eu', s: m.s, q: m.q, p: [m.p[0], m.p[1]], t: agora, g: {} }; return true }, s0);
    }
    if (a == 'gosto' && str(m.i, /^[0-9a-f]{12}$/) && m.i != id && entra) { r = 'ok'; await muda(st, C.k, D => { const z = D.t && Object.hasOwn(D.t, m.i) ? D.t[m.i] : null; if (!z) return false; z.g ??= {}; if (z.g[id]) delete z.g[id]; else if (Object.keys(z.g).length < 300) z.g[id] = 1; else return false; return true }, s0) }
    // cada pessoa conta uma vez por suspeito acusado sem razao
    if (a == 'err' && str(m.s, C.S) && entra && agora >= C.abre(C.cedo)) { r = 'ok'; await muda(st, C.k, D => { const E = (D.e ??= {})[id] ??= []; if (E.includes(m.s)) return false; E.push(m.s); return true }, s0) }
  }
  const D = await st.get(C.k, LE) || s0(), l = D.l.filter(z => !tira(z));
  return { id, r, novo, n: l.length, pri: l[0] || null, top: [...l].sort((x, y) => y[4] - x[4] || x[3] - y[3]).slice(0, 30), v: conta(D.v[c]), ag: agora, ...(C.teo ? { err: Object.values(D.e || {}).reduce((t, x) => t + x.length, 0), teo: Object.entries(D.t || {}).filter(z => !tira([z[0]])).map(([i, z]) => ({ i, n: z.n, pp: z.pp, s: z.s, q: z.q, p: z.p, t: z.t, k: Object.keys(z.g || {}).length, g: !!z.g?.[id], m: i == id })).sort((x, y) => y.k - x.k || y.t - x.t).slice(0, 30) } : {}) };
}
