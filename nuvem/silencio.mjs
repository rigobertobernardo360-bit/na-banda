// O SILENCIO (procurado n.º 11): quem ja o descobriu, e de quem desconfia a banda. Quem ele e nao esta aqui.
import { createHash } from 'node:crypto';
const LE = { type: 'json', consistency: 'strong' }, s0 = () => ({ l: [], i: {}, v: {} });
const FICHAS = {"86860716cc7147cc1926e5fc9f22550b629f008ac7decfe01c240b75ec78f6c6":100,"e019bb7ed314b2786866b7ee577fba01282c8fe7213b77ca743062d4b2b3106b":95,"0fdc5b37c7c14df8777ff6d330059029d2059714589d1dd3bbfe81d7799fccbe":85,"1deb742d86604188a30b4901ffbefd78ea523e0d633c0468df5d373f737a0551":80,"81b45a54486fc11214f5750a3d304a81148bf89892ed94a333aae786bd07a127":90,"ef689ba7a74a3fe448ad62b41d68807575273182c08d80293cd20a6a465a27e2":75,"ac63895255c393da86bab8b4e19a1e8d3aecb4a8a8f051648a8d92a7bdf52f7a":70,"32b1918edfba9de6f14a0756a3069fcbe1af3ed13b25ce20a036fab7d31e2372":65};
export const SLN = 11, slAbre = n => n <= 1 ? 0 : Date.UTC(2027, 0, n, 18);
const SUSP = /^(dom|mat|cel|rit|vas|nad|ans|fai|tav|fef)$/, sha = s => createHash('sha256').update(s).digest('hex');
// [quantos ja descobriram, nome, quem, quando] para o cartaz de toda a gente
export const slSinal = (D, tira) => { const l = (D?.l || []).filter(z => !tira(z)); return l.length ? [l.length, l[0][1], l[0][0], l[0][3]] : [0, '', '', 0] };
export const slTem = (D, id) => !!D?.i?.[id];
// quem ja ia no 11.o dos antigos passa para o 12.o: o lugar 11 fica vago para O Silencio (uma so vez)
export const slVaga = D => { if (D.s11) return false; D.s11 = 1; if (D.l.length < SLN) return true; D.l.splice(SLN - 1, 0, { t: 0, l: [], i: {} }); for (const i in D.z || {}) if (D.z[i] >= SLN) D.z[i]++; return true };
export async function slApaga(muda, st, id) { await muda(st, 'silen', D => { let m = false; if (D.i[id]) { delete D.i[id]; D.l = D.l.filter(z => z[0] != id); m = true } for (const c in D.v) if (D.v[c][id]) { delete D.v[c][id]; m = true } return m }, s0) }
function conta(V) { const o = {}; let t = 0; for (const k in V || {}) { o[V[k]] = (o[V[k]] || 0) + 1; t++ } return { t, o } }
// conta = esta pessoa entra nas tabelas (o dono e quem esta em teste nao entram)
export async function silencio(muda, st, id, m, eu, entra, tira, agora) {
  const a = String(m?.a || ''), c = Math.max(1, Math.min(6, m?.c | 0)); let r = a == 'ver' ? 'ok' : 'nao', novo = 0;
  if (a == 'voto' && typeof m.s == 'string' && SUSP.test(m.s) && agora >= slAbre(c)) {
    r = 'ok'; if (entra) await muda(st, 'silen', D => { const V = D.v[c] ??= {}; if (V[id] == m.s) return false; if (!V[id] && Object.keys(V).length >= 4000) return false; V[id] = m.s; return true }, s0);
  }
  if (a == 'fim' && typeof m.t == 'string' && m.t.length < 60 && agora >= slAbre(4)) {
    const f = sha('sil:' + m.t), q = Object.hasOwn(FICHAS, f) ? FICHAS[f] : 0;
    if (q) { r = 'ok'; if (entra) await muda(st, 'silen', D => { novo = 0; if (D.i[id]) return false; const er = Math.max(0, Math.min(99, m.e | 0)), li = Math.max(0, Math.min(99, m.l | 0)); D.i[id] = 1; D.l.push([id, String(eu.n || 'Jogador').slice(0, 16), eu.b || '', agora, Math.max(10, q - er * 10 - Math.min(20, li)), er, /^[a-z]{1,3}\d?$/.test(eu.pp) ? eu.pp : 'eu']); if (D.l.length > 3000) D.l.length = 3000; novo = D.l.length; return true }, s0) }
  }
  const D = await st.get('silen', LE) || s0(), l = D.l.filter(z => !tira(z));
  return { id, r, novo, n: l.length, pri: l[0] || null, top: [...l].sort((x, y) => y[4] - x[4] || x[3] - y[3]).slice(0, 30), v: conta(D.v[c]), ag: agora };
}
