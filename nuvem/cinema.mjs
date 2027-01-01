// CINE BANDA: sessoes com hora marcada, salas e lugares reservados. Um lugar por pessoa em cada sessao. So dados do jogo.
const LE = { type: 'json', consistency: 'strong' }, MIN = 6e4;
export const ESTREIA = Date.UTC(2027, 0, 1, 20), PASSO = 30 * MIN, ATRASO = 12 * MIN, NL = 46, SALAS = 30; // 21h de Luanda; depois ha uma sessao de meia em meia hora
// as proximas sessoes: a que ainda aceita gente (ate 12 minutos depois de comecar) e as tres seguintes
export const sessoes = (agora, n = 4) => { const i = Math.max(0, Math.ceil((agora - ATRASO - ESTREIA) / PASSO)); return [...Array(n)].map((_, k) => ESTREIA + (i + k) * PASSO) };
const v0 = () => ({ s: {} }), lug = x => /^(\d{1,2})-(\d{1,2})$/.exec(String(x || ''));
export async function cineApaga(muda, st, id) { await muda(st, 'cine', D => { let m = false; for (const t in D.s) { const z = D.s[t], q = z.u[id]; if (q) { delete z.u[id]; delete z.l[q]; m = true } } return m }, v0) }
export async function cinema(muda, st, id, m, agora, L9, ban, nome) {
  const a = String(m?.a || ''), L = sessoes(agora), T = typeof m?.t == 'number' ? m.t : 0, t = L.includes(T) ? T : L[0], q = lug(m?.l); let r = a == 'ver' ? 'ok' : 'nao';
  if (a == 'res' && q && +q[1] >= 1 && +q[1] <= SALAS && +q[2] < NL && L.includes(T)) await muda(st, 'cine', D => {
    r = 'nao'; for (const k in D.s) if (+k < agora - 2 * 36e5) delete D.s[k]; const z = D.s[t] ??= { l: {}, u: {} }, k = +q[1] + '-' + +q[2];
    // nao se abre uma sala longe: so as que ja tem gente, ou a primeira com lugar
    const ch = {}; for (const y in z.l) { const n = +y.split('-')[0]; ch[n] = (ch[n] || 0) + 1 } let ab = 1; while (ab < SALAS && (ch[ab] || 0) >= NL) ab++; if (+q[1] > ab && !ch[+q[1]]) return false;
    if (z.l[k] == id) { r = 'ok'; return false } if (z.l[k]) { r = 'ocupado'; return false }
    for (const y in D.s) if (D.s[y] === z || +y > agora) { const w = D.s[y]; if (w.u[id]) { delete w.l[w.u[id]]; delete w.u[id] } } // um so bilhete por pessoa: mudar de sessao liberta o anterior
    z.l[k] = id; z.u[id] = k; r = 'ok'; return true }, v0);
  if (a == 'sai' && L.includes(T)) await muda(st, 'cine', D => { const z = D.s[t], k = z?.u[id]; r = 'ok'; if (!k) return false; delete z.u[id]; delete z.l[k]; return true }, v0);
  const D = await st.get('cine', LE) || v0(), z = D.s[t] || { l: {}, u: {} }, meu = z.u[id] || '', cheias = {}; for (const k in z.l) { const s = +k.split('-')[0]; cheias[s] = (cheias[s] || 0) + 1 }
  // a sala que se mostra: a pedida, a minha, ou a primeira com lugar. So se abre uma sala nova quando a anterior enche
  let ab = 1; while (ab < SALAS && (cheias[ab] || 0) >= NL) ab++; const mx = Math.max(ab, ...Object.keys(cheias).map(Number), 1); let s = Math.floor(+m?.s || 0); if (!(s >= 1 && s <= mx)) s = meu ? +meu.split('-')[0] : ab;
  const l = []; for (const k in z.l) { const [x, y] = k.split('-').map(Number), i = z.l[k], e = L9[i]; if (x != s) continue; l.push(ban.includes(i) || !e ? [y, '', 'Jogador', 'eu'] : [y, i, nome(e.n), String(e.pp || e.pers || 'eu').slice(0, 4)]) }
  return { id, r, ag: agora, est: ESTREIA, t, s, mx, l, eu: meu, n: Object.keys(z.l).length, ss: L.map(k => [k, Object.keys(D.s[k]?.l || {}).length, D.s[k]?.u[id] || '']) };
}
// so entra na sala ao vivo quem tem lugar nela: 'k:<sessao>:<sala>'
export const cinePode = (D, sl, id) => { const q = /^k:(\d{13}):(\d{1,2})$/.exec(sl), z = q && D?.s?.[q[1]]; return !!z && Object.hasOwn(z.u, id) && z.u[id].split('-')[0] == q[2] };
