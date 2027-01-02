// Servidor do Na Banda: quem esta online, conversas, chamadas e ofertas do gestor.
import { DurableObject } from 'cloudflare:workers';
import { createHash } from 'node:crypto';
import { importa, imxSinal } from './importa.mjs';
import { governa, gvVira, gvVer, gvPend, gvTaxa, gvTira, gvDeve, gvRepete, gvGuarda, gvSujo, CARGOS } from '../nova/governo-regras.mjs';
import { cinema, cineApaga, cinePode } from './cinema.mjs';
import { imoveis, imvSinal, imvApaga, imvVe, imvQuantos, imvPassa } from './imoveis.mjs';
import { empresa, emxSinal, emxApaga, emxVe, emxQuantas, emxPassa } from './empresa.mjs';
import { nuGuarda, nuVisita, nuVer, nuFala, nuApaga } from './numeros.mjs';
import { silencio, slSinal, slTem, slApaga, slVaga, SLN, HMN, HOM } from './silencio.mjs';
import { fpOferta, fpSai, fpCala, fpRobo, fpDoa, fpRb, fpMeta, fpDiz } from './podcast.mjs';
import { Cerebro } from './cerebro.mjs';
import { loja, ljTem, ljPassa, ljConta, ljApaga } from './loja.mjs';

const CHEFE = '9281fe3c1dd1cd5b36317a76145b2ce423da7e1d2f4fca789985c14e46eec122';
const BAIRROS = ['Cazenga','Viana','Sambizanga','Maianga','Rangel','Kilamba','Cacuaco','Bengo','Benguela','Bié','Cabinda','Cuando','Cuanza Norte','Cuanza Sul','Cubango','Cunene','Huambo','Huíla','Icolo e Bengo','Luanda','Lunda Norte','Lunda Sul','Malanje','Moxico','Moxico Leste','Namibe','Uíge','Zaire','Lubango'];
const VIVO = 60e3, MSG = 180e3, MAX_ON = 600, LOT = 60, LOTP = ['br', 'us', 'fr', 'ca'], VEZ = 130; // LOT: a partir daqui, quem chega de novo a Luanda surge noutro pais; VEZ: acima disto cada um so recebe quem esta perto
const sha = s => createHash('sha256').update(s).digest('hex');
// cada um pode dar o seu numero nas conversas; links nunca. PROIB fica so para os nomes
// texto com paragrafos: ate 8 linhas, nunca mais de uma linha vazia seguida
const txtP = (s, n) => String(s ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').replace(/[ \t]*\n[ \t]*/g, '\n').replace(/\n{3,}/g, '\n\n').trim().split('\n').reduce((a, l, i) => a + (i ? i < (n > 200 ? 24 : 8) ? '\n' : ' ' : '') + l, '').slice(0, n);
const LIGA = { r: /https?:|www\.|\.(com|net|org)\b/i, test: s => LIGA.r.test(String(s).replace(/(?<![\w.@-])(https?:\/\/)?(www\.)?jogonabanda\.com(?![\w.@:-]*[\w@])(\/[\w\-?=&#]*)?/gi, '')) }; // o endereco do jogo passa
const PROIB = /(\d[\s.\-_()]*){7,}|https?:|www\.|\.(com|net|org|ao|me)\b/i;
const RESERV = /na\s*banda|apresentador|\bflay\b|gestor|admin|moderador|netlify/i;
const txt = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, n);
const num = (v, a, b) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : a };
const cab = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST,OPTIONS', 'cache-control': 'no-store', 'content-type': 'application/json' };
const resp = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: cab });
// salas de voz: nascem quando alguem atende; vivem so em memoria
export const SALAS = new Map(), LIGS = new Map(), ESP = new Map(), FIOS = new Map(); // ESP: quem ligou e ja esta com a voz pronta; FIOS: linha aberta de cada jogador, para tocar logo
const toque = id => { try { FIOS.get(id)?.send('{"t":"ja"}') } catch { } }, TOCA = new Set(['liga', 'atende', 'recusa', 'fim', 'msg', 'jg', 'carta']);
const salaN = (a, b, pv, agora) => { for (const [k, z] of SALAS) if (!z.w.size && agora - z.t > 60e3 || !z.ab && b && z.g.has(a) && z.g.has(b)) SALAS.delete(k); if (SALAS.size > 60) return null; const s = sha(a + b + agora + Math.random()).slice(0, 10); SALAS.set(s, { s, g: new Set([a, b].filter(Boolean)), w: new Map(), p: new Map(), i: 0, pv, t: agora, n: agora }); return SALAS.get(s) };
const TIPOS = new Set(['liga', 'atende', 'recusa', 'msg', 'fim', 'convite', 'recebi', 'jg']);
// o que o gestor pode dar, sem ligar
const prenda = o => { o = o || {}; return o.t == 'din' ? { t: 'din', v: num(o.v, 1000, 1e9) } : o.t == 'emp' ? { t: 'emp', i: num(o.i, 0, 20) } : (o.t == 'car' || o.t == 'casa') && /^[a-z]{2,8}$/.test(o.q) ? { t: o.t, q: o.q } : o.t == 'hab' && /^(ouro|ent|per|bol|iman|moed|imu|pulo|voar|lobo|falcao|tigre)$/.test(o.q) ? { t: 'hab', q: o.q } : ['en', 'cad', 'cid', 'selo'].includes(o.t) ? { t: o.t } : null };

// le, muda e grava; se alguem gravou no meio, tenta outra vez
export async function muda(st, k, f, vazio) {
  for (let i = 0; i < 9; i++) {
    const r = await st.getWithMetadata(k, { type: 'json', consistency: 'strong' });
    const d = r?.data ?? vazio(), ok = f(d);
    if (!ok) return { d, ok: true };
    const w = await st.setJSON(k, d, r ? { onlyIfMatch: r.etag } : { onlyIfNew: true });
    if (w?.modified !== false) return { d, ok: true };
    await new Promise(s => setTimeout(s, 25 + Math.random() * 90 * (i + 1)));
  }
  return { d: null, ok: false };
}

// comentarios da rua: ficam so os ultimos 15 (a faixa de entrada nao conta); os mais antigos apagam-se, com as suas reacoes
export const GEM = 15, ge15 = E => { const l = E.ge.filter(z => z.id != 'entr'); if (l.length <= GEM) return false; const f = new Set(l.slice(0, -GEM)); E.ge = E.ge.filter(z => !f.has(z)); if (E.gx) E.gx = E.gx.filter(w => w.x || E.ge.some(z => z.id + ':' + z.t == w.q)); return true };
export function aplica(E, id, b, chefe, agora) {
  let mudou = ge15(E); const erros = [], ca = [], ex = [], jt = [];
  for (const k in E.on) if (agora - E.on[k].t > VIVO) { delete E.on[k]; mudou = true }
  const ms = E.ms.filter(m => agora - m.t < MSG); if (ms.length != E.ms.length) { E.ms = ms; mudou = true }
  if (E.ban.includes(id) && !chefe) return { mudou, ban: true, erros };
  const p = b.p || {}, a = E.on[id];
  if (b.sair) { if (a) { delete E.on[id]; mudou = true } return { mudou, erros } }
  let n = txt(p.n, 16); if (!n || PROIB.test(n) || (!chefe && RESERV.test(n))) n = 'Jogador';
  const q = { n, b: BAIRROS.includes(p.b) ? p.b : '', x: num(p.x, -1200, 4700), y: num(p.y, -1500, 4700), a: +(Number(p.a) || 0).toFixed(2), pa: /^(ao|ca|br|fr|us)$/.test(p.pa) ? p.pa : 'ao', mo: num(p.mo, 0, 3), at: txt(p.at, 8), c: /^#[0-9a-f]{6}$/i.test(p.c) ? p.c : '#1673d1', pp: /^[a-z]{1,3}\d?$/.test(p.pp) ? p.pp : 'eu', em: txt(p.em, 30), wp: num(p.wp, 0, 1e6), wk: txt(p.wk, 10), tp: num(p.tp, 0, 1e9), sc: num(p.sc, 0, 99) };
  if (p.say && Number.isFinite(+p.say.t)) { const s = txtP(p.say.s, 100); if (s && (chefe || !LIGA.test(s))) q.say = { s, t: +p.say.t } }
  if (/^[a-z]{3,6},\d{1,14}$/.test(p.rx)) q.rx = p.rx; // danca, aceno, riso...
  if (typeof p.tr == 'string' && p.tr.length < 700 && /^[\d,;-]+$/.test(p.tr)) q.tr = p.tr; // o caminho do carro, para quem vai de boleia
  if (/^[a-z]{2,9}$/.test(p.fz)) q.fz = p.fz; // o que esta a fazer: so o dono do jogo recebe
  if (/^([0-9a-f]{12}|gestor)$/.test(p.ty)) q.ty = p.ty; // a escrever a quem: so essa pessoa o sabe
  if (p.bg === 1) q.bg = 1; if (p.nu === 1) q.nu = 1; if (/^[0-9a-g]{14}$/.test(p.vs)) q.vs = p.vs; // vendeu a roupa: anda de fralda
  if (p.nq === 1 && !chefe) { q.nq = 1; q.mk = num(p.mk, 0, 1e300) } // disse que esta livre para namorar; o dinheiro so ve quem tambem disse
  if (chefe) q.ch = 1; else if (/^o?e?$/.test(p.hb) && p.hb) q.hb = p.hb; if (a?.nv || b.novo) q.nv = 1;
  if (!a && Object.keys(E.on).length >= MAX_ON) return { mudou, cheio: true, erros };
  const igual = a && a.tr == q.tr && a.rx == q.rx && a.fz == q.fz && a.ty == q.ty && a.nq == q.nq && a.nu == q.nu && a.vs == q.vs && !(q.nq && agora - a.t > 9e3 && a.mk != q.mk) && ['n', 'b', 'at', 'pa', 'mo', 'c', 'pp', 'em', 'wp', 'tp', 'sc'].every(k => a[k] == q[k]) && Math.hypot(a.x - q.x, a.y - q.y) < 6 && a.say?.t == q.say?.t && !!a.nv == !!q.nv && !!a.ch == !!q.ch && a.hb == q.hb;
  if (!igual || agora - a.t > 22e3) { E.on[id] = { ...q, t: agora, r: a?.r || [], lc: a?.lc || [] }; mudou = true }
  if (animaR(E, !a && !chefe ? q.n : '', !a, agora, !a && q.hb?.includes('e') ? id : '')) mudou = true;
  // lugar cheio: quem acaba de chegar vai para o proximo com espaco
  let ir = ''; const nl = k => Object.values(E.on).reduce((s, z) => s + (z.pa == k ? 1 : 0), 0); if (!a && b.s && !chefe && q.pa == 'ao' && nl('ao') > LOT) ir = LOTP.find(k => nl(k) < LOT) || ''; const ao = nl('ao') < LOT - 8 ? 1 : 0;
  const eu = E.on[id], mp = !a || a.tp != q.tp, ms1 = q.sc > (a?.sc || 0);
  for (const m of (Array.isArray(b.e) ? b.e : []).slice(0, 6)) {
    const c = txt(m.c, 24); if (!c || E.ms.some(z => z.de == id && z.c == c) || E.ge.some(z => z.id == id && z.c == c)) continue;
    eu.r = (eu.r || []).filter(t => agora - t < 60e3); if (eu.r.length >= (chefe ? 120 : 30)) { erros.push('calma'); break }
    const x = (m.k == 'carta' || m.k == 'geral' ? txtP : txt)(m.x, m.k == 'carta' ? 700 : 140); if (x && !b.dono && LIGA.test(x)) { erros.push('proibido'); continue }
    if (m.k == 'geral') { if (x) { E.ge.push({ id, c, n: eu.n, b: eu.b, s: x, t: Math.max(agora, (E.ge.at(-1)?.t || 0) + 1), ch: chefe ? 1 : 0, ...(E.on[id]?.pa && E.on[id].pa != 'ao' ? { pa: E.on[id].pa } : {}), ...(eu.hb?.includes('o') ? { o: 1 } : {}) }); ge15(E); if (chefe && /@todos(?![\p{L}\d])/iu.test(x)) E.td = { s: x, t: agora }; eu.r.push(agora); mudou = true } continue }
    if (m.k == 'gapaga' || m.k == 'greage') { // eliminar para todos, ou reagir a um comentario
      const [q, i] = x.split('|'), z = E.ge.find(z => z.id + ':' + z.t == q); if (!z) continue; const t = Math.max(agora, (E.gx?.at(-1)?.t || 0) + 1); let o = { t, q };
      if (m.k == 'gapaga') { if (z.id != id && !chefe) continue; E.ge = E.ge.filter(w => w != z); o.x = 1 }
      else { if (!/^[0-5]$/.test(i)) continue; const R = z.re ??= {}, ja = R[i]?.includes(id); for (const k in R) { R[k] = R[k].filter(w => w != id); if (!R[k].length) delete R[k] } if (!ja) R[i] = [...(R[i] || []), id].slice(-400); o.r = Object.fromEntries(Object.entries(R).map(([k, l]) => [k, l.length])) }
      E.gx = [...(E.gx || []).filter(w => w.q != q && agora - w.t < 36e5), o].slice(-60); eu.r.push(agora); mudou = true; continue
    }
    if (m.k == 'queixa') { const pa = txt(m.para, 16); E.q.push({ de: id, dn: eu.n, id: pa, n: txt(m.n, 16), s: x, t: agora }); E.q = E.q.slice(-40); eu.r.push(agora); mudou = true; continue }
    if (chefe && m.k == 'expulsa') { const pa = txt(m.para, 16); if (pa && pa != id) { E.ban = [...new Set([...E.ban, pa])].slice(-500); delete E.on[pa]; E.ge = E.ge.filter(z => z.id != pa); mudou = true } continue }
    if (chefe && m.k == 'perdoa') { E.ban = E.ban.filter(z => z != m.para); mudou = true; continue }
    if (m.k == 'carta') { // mensagem sem ligar: fica na caixa de quem recebe ate ser lida
      if (!x || (eu.lc || []).includes(c)) continue; if (/^PRD#/.test(x) || /^HA[BR]#/.test(x)) continue; { const z = /^DIN#(.*)$/.exec(x); if (z && !(/^\d{4,7}#\w{1,12}$/.test(z[1]) && parseInt(z[1]) <= 1e6 && parseInt(z[1]) >= 1e3)) continue } { const z = /^EM[SG]#(.*)$/.exec(x); if (z && !(/^\w{4,12}#\d{1,7}(#\d{4,7}#\d{1,2})?$/.test(z[1]) && +z[1].split('#')[1] <= 15e5 && +z[1].split('#')[1] >= 1)) continue } eu.lc = [...(eu.lc || []), c].slice(-12); ca.push({ pa: txt(m.para, 16), x, c }); eu.r.push(agora); mudou = true; continue
    }
    if (m.k == 'grupo') { // criar, juntar, mudar o nome ou sair de um grupo
      if ((eu.lc || []).includes(c)) continue; eu.lc = [...(eu.lc || []), c].slice(-12); const o = m.o || {}, n = txt(o.n, 24).trim(); if (PROIB.test(n) || RESERV.test(n)) { erros.push('nomeg'); continue }
      ex.push({ k: 'grupo', c, a: txt(o.a, 6), g: txt(o.g, 12), n, m: (Array.isArray(o.m) ? o.m : []).map(z => txt(z, 12)).filter(z => /^[0-9a-f]{12}$/.test(z) && !E.ban.includes(z)).slice(0, 400) }); eu.r.push(agora); mudou = true; continue
    }
    if (m.k == 'lida' || m.k == 'estado' || chefe && (m.k == 'apagaest' || m.k == 'ordvid' && /^-?[a-z]{3,12}(,-?[a-z]{3,12}){0,19}$/.test(x))) { ex.push({ k: m.k, pa: txt(m.para, 16), x: x.slice(0, m.k == 'ordvid' ? 140 : 120), cr: num(m.cr, 0, 7) }); eu.r.push(agora); mudou = true; continue }
    if (b.dono && m.k == 'prenda') { // para uma pessoa ou para todas as que estao online
      if (m.o?.t == 'selo') { const w = txt(m.para, 16); if (!/^[0-9a-f]{12}$/.test(w)) continue; const era = (E.sv || []).includes(w); E.sv = (E.sv || []).filter(z => z != w); if (m.o.x) { mudou = true; continue } E.sv = [...E.sv, w].slice(-60); mudou = true; if (era) continue }
      const o = prenda(m.o), pa = txt(m.para, 16), L = pa == 'todos' ? Object.keys(E.on).filter(z => z != id) : E.on[pa] && pa != id ? [pa] : []; if (!o) continue; if (!L.length) { if (pa == 'todos' || pa == id || !/^[0-9a-f]{12}$/.test(pa) || (eu.lc || []).includes(c)) { erros.push('offline'); continue } eu.lc = [...(eu.lc || []), c].slice(-12); ca.push({ pa, x: 'PRD#' + JSON.stringify(o), c, g: 1 }); eu.r.push(agora); mudou = true; continue }
      for (const z of L) E.ms.push({ i: ++E.seq, c, de: id, para: z, k: 'prenda', x: '', n: eu.n, b: eu.b, t: agora, ch: 1, o });
      if (E.ms.length > 400) E.ms = E.ms.slice(-400); eu.r.push(agora); mudou = true; continue
    }
    if (!TIPOS.has(m.k) && !(chefe && m.k == 'oferta')) continue;
    const pa = txt(m.para, 16); if (!E.on[pa] || pa == id) { erros.push('offline'); continue }
    const z = { i: ++E.seq, c, de: id, para: pa, k: m.k, x, n: eu.n, b: eu.b, t: agora }; if (chefe) z.ch = 1;
    if (m.k == 'oferta') { const o = m.o || {}; z.o = o.t == 'emp' ? { t: 'emp', i: num(o.i, 0, 20) } : { t: 'din', v: num(o.v, 1000, 100000) } }
    if (m.k == 'jg' && /^a\|[bqcm]/.test(x)) jt.push({ b: 'b', q: 'b', c: 'c', m: 'm' }[x[2]]);
    if (m.k == 'convite') z.x = txt(m.x, 8);
    if (m.k == 'liga') { LIGS.set(id + pa, agora); if (LIGS.size > 300) for (const [k, t] of LIGS) if (agora - t > 60e3) LIGS.delete(k) }
    if (m.k == 'atende' && agora - (LIGS.get(pa + id) || 0) < 60e3) { LIGS.delete(pa + id); if (![...SALAS.values()].some(z => z.w.size && z.g.has(pa) && z.g.has(id))) { const S = salaN(pa, id, chefe || E.on[pa].ch ? 1 : 0, agora), q = ESP.get(pa); if (S && q?.esp == id) q.vai(S) } }
    E.ms.push(z); if (E.ms.length > 400) E.ms = E.ms.slice(-400); eu.r.push(agora); mudou = true;
  }
  return { ir, ao, mudou, mp, ms1, erros, ca, ex, jt, n: eu.n, b: eu.b, pp: eu.pp };
}

// o Na Banda (a conta do jogo) anima os comentarios da rua: da as boas-vindas a quem entra e uma dica ao fim de 3 minutos sem ninguem escrever
const OLAS = ['Mekié {n}! A banda já estava a perguntar por si.', 'Olha quem chegou: {n}! Escondam o kumbu, pessoal.', '{n} entrou. Agora sim, a festa pode começar!', 'Bem-vindos à banda! {n}, o candongueiro já ia sem si.', '{n} chegou! Quem é que paga a gasosa?', 'Tudo fixe, {n}? Cuidado com o Gatuno, ele hoje acordou cedo.', 'Atenção, atenção: {n} pisou a rua. Os buracos que se cuidem!', 'Boas, {n}! A Avó disse para comer antes de sair.', '{n} na área! Quem deve dinheiro pode começar a correr.', 'Mekié {n}, trouxe pão ou veio só ver o mambo?', 'Chegou {n}! O Kota Neto já está a preparar uma história comprida.', '{n}, entre, entre! Só não pise a banca da zungueira.', 'Como estão, família? {n} acabou de chegar e já quer mandar.', '{n} voltou! Eu disse que voltava, ninguém acreditou.', 'Chamem o DJ, que {n} já está na rua!', '{n}, o seu lugar no muro continua guardado.', 'Eh pá, {n}! Até o semáforo ficou verde.', 'Quem apostou que {n} hoje não vinha, pode pagar.', '{n} chegou com cara de quem vai comprar uma casa hoje.', 'Façam espaço no passeio, vem aí {n}!', '{n}, a zungueira perguntou por si. Diz que lhe deve duas bananas.', 'Boa, {n}! Já somos mais um para empurrar o candongueiro.', '{n} entrou de mansinho, mas eu vi.', 'Olá, {n}! Hoje a rua está quente e o Gatuno também.', '{n} está cá! Quem quer correr até à Marginal?', 'Digam olá a {n}, que hoje veio com estilo.', '{n}, chegou mesmo a tempo: a confusão ainda agora começou.', 'A rua estava triste. Chegou {n} e até o cão abanou o rabo.', '{n}! O Kota Jojó já tem o táxi a trabalhar.', 'Hoje há sorte: {n} apareceu.', 'Cuidado com {n}, ontem ganhou a corrida e ainda não parou de falar nisso.', '{n} chegou. Alguém avise o assassino que a investigação vai recomeçar.', '{n}, há uma caixa-surpresa por aí. Eu não disse nada.', 'Já cheira a festa: {n} está na rua.', '{n}, se vir a Avó, diga que eu já almocei.', 'Entrou {n}. Escondam os carros bons!', 'Ora viva, {n}! Conte lá uma novidade da sua terra.', '{n} chegou e trouxe o sol. Ou foi coincidência?', 'Quem vai jogar com {n}? Está livre e com vontade.', '{n}, boas-vindas ao melhor bairro do mundo: este.', 'Mais uma estrela na rua: {n}!', '{n} já chegou. Agora ninguém pode dizer que a banda está vazia.', 'Eish, {n}! Tão cedo ou ainda não dormiu?', '{n}, o Mercado tem coisas novas. Vá lá antes que acabem.', 'Preparem-se, {n} entrou e não veio para brincar.'],
  DICAS = ['Dica: cada comentário seu na rua dá 5.000 Kz. São 10 por dia, e o décimo dá 50.000!', 'Dica: precisa de dinheiro? No Menu, em Express, pode pedir emprestado a um amigo e pagar com juros.', 'Isto está mais calado que o vizinho que nos deve dinheiro. Escrevam alguma coisa!', 'Dica: o Kota Kalunga não espera por ninguém. Vejam o 🕵🏾 lá em cima e corram, o primeiro leva o maior envelope!', 'Dica: toque em Comentar e escolha um emoji. O seu boneco também dança!', 'Quem ficar calado paga o almoço. Eu já falei.', 'Dica: no botão Visão, pode ver a rua de longe, de perto ou de cima.', 'Dica: no botão Ir, escolhe o sítio e vai logo para lá. Nem precisa de candongueiro.', 'De que terra é a malta que está aqui? Escrevam!', 'Dica: dinheiro no bolso, o Gatuno leva. Guardem no banco!', 'Quem já apanhou o Capuchinho Vermelho? Contem lá, mas baixinho.', 'Dica: chegue perto de um jogador e diga olá. Ninguém morde. Quase ninguém.', 'Vi um buraco na estrada tão grande que já tem número de porta.', 'Dica: joguem juntos! Toque num nome e escolham boleia, corrida ou missão.', 'Funge ou arroz? Respondam com cuidado, a Avó está a ler.', 'Dica: ajude quem tem 🙋🏾 na rua. Ganha dinheiro e um obrigado.', 'O Kota Neto ia ligar, mas eu disse-lhe que estavam ocupados. De nada.', 'Dica: o jogo está bom? Convide um amigo e tragam mais gente para a rua.', 'Quem é que hoje manda aqui na rua? Escrevam o nome!', 'Dica: há uma encomenda nova para a Cidade Nova todos os dias, no Menu. Quem é que a leva hoje?', 'Semba, kizomba ou kuduro? Vale um passo de dança de cada um.', 'Dica: abra a sua loja de tecnologia no Mercado, em Empresas. Quem está no Brasil envia os produtos!', 'Dica: no Mercado pode vender a casa, o carro e até uma habilidade.', 'Quem vendeu a roupa do corpo? Não olhem para mim.', 'Dica: no Menu, a aba Mundo mostra quantas pessoas há em cada país.', 'Dica: mande dinheiro a um amigo com o Express. Chega na hora.', 'Está alguém no Brasil? Mandem um olá e uma feijoada.', 'Já viram as horas? Eu também não. A rua não fecha.', 'Dica: quem namora pode casar, viver junto e ter um bebé. O bebé nasce no Hospital!', 'Se fossem presidentes por um dia, o que mudavam primeiro? Escrevam!', 'Dica: convide alguém para casa. Toque nas pessoas online e depois em Casa.', 'O Gatuno disse que hoje está de folga. Eu não acreditava.', 'Qual é o melhor bairro da banda? Cuidado com a resposta.', 'Dica: os assassinos deixam pistas. Peça ajuda aos melhores detetives.', 'Um candongueiro passou com vinte pessoas e um cabrito. O cabrito ia à janela.', 'Dica: a Hora da Banda é às 20h, no Largo. Há prémios para quem aparecer.', 'Quem me empresta mil kwanzas? Pago ontem.', 'Dica: toque no telefone verde e fale com toda a gente da rua.', 'Qual foi a primeira coisa que compraram no jogo? Eu comprei pão.', 'O Kota Jojó diz que conduz bem. O poste não concorda.', 'Dica: faça mais habilidades suas. Apanhe um assassino e abre uma caixinha.', 'Quem corre mais: vocês ou quem deve dinheiro?', 'Mufete ou calulu ao domingo? Isto pode dar guerra.', 'Dica: perdido? Toque na sua foto lá em cima e o Kota Jojó ajuda.', 'A Avó mandou perguntar quem é que ainda não comeu.', 'Alguém viu o meu chinelo? Só preciso do esquerdo.', 'Dica: crie um grupo com os amigos, em Mensagens.', 'Hoje a cidade está bonita. Ou são vocês que a deixam assim.', 'Quem aceita uma corrida até ao Aeroporto? Quem perder paga a gasosa.', 'Dica: arrende uma casa e o dinheiro cai mesmo com o jogo fechado.', 'O vizinho pôs a música tão alta que o prédio aprendeu a dançar.', 'Contem uma coisa boa que vos aconteceu hoje.', 'Dica: sexta às 20h há FLAY PodCast. Inscreva-se no Menu e conte a sua história. Pode ganhar até 100 milhões!', 'Quem é que vai ao FLAY PodCast esta sexta? Inscrevam-se no Menu, que é às 20h.'];
// escolhe ao acaso, mas nunca uma das ultimas que ja saiu
const varia = (B, k, L) => { const u = B[k] ??= [], n = L.map((_, i) => i).filter(i => !u.includes(i)), i = n[Math.random() * n.length | 0] ?? 0; u.push(i); while (u.length > L.length * .7) u.shift(); return L[i] };
const ALAS = ['Abram alas! {n} acaba de chegar à banda!', 'Parem tudo! {n} entrou na rua. Palmas, pessoal!', 'Tapete vermelho na rua! Chegou {n}!', 'Atenção banda: {n} está entre nós. Que entrada!', 'Toquem os tambores: {n} chegou!', 'Silêncio... Agora palmas! Chegou {n}!', '{n} entrou e a rua ficou pequena!', 'Luzes, câmara, {n}!'];
export function animaR(E, nome, entrou, agora, vip) {
  // a Na Banda não comenta: a rua é só dos jogadores. Só fica a faixa de quem ganhou a entrada em grande
  const n = E.ge.length, B = E.bot ??= { o: 0, d: 0 }, V = B.v ??= {}; E.ge = E.ge.filter(z => z.id != 'banda' && (z.id != 'entr' || agora - z.t < 6e4)); for (const k in V) if (agora - V[k] > 36e5) delete V[k];
  if (!vip || V[vip] || E.ge.some(z => z.id == 'entr') || !nome || PROIB.test(nome) || RESERV.test(nome) || LIGA.test(nome)) return E.ge.length != n;
  V[vip] = agora; E.ge.push({ id: 'entr', c: 'b' + agora, n: '🎺', b: '', s: varia(B, 'ua', ALAS).replace('{n}', '@' + nome), t: Math.max(agora, (E.ge.at(-1)?.t || 0) + 1), ch: 1, g: 1 }); return true;
}

const DIA = 864e5, dia = t => new Date(t + 36e5).toISOString().slice(0, 10), LE = { type: 'json', consistency: 'strong' };
// caixa: de quem ha cartas por entregar. As cartas apagam-se quando chegam, ou ao fim de 14 dias.
async function entrega(st, de, r, chefe, agora) {
  const L = await st.get('livro', LE) || {};
  const fila = []; for (const m of r.ca) {
    if (!GRP.test(m.pa)) { fila.push(m); continue }
    const g = (await st.get('grp', LE))?.[m.pa]; if (!g || !g.m.includes(de)) { r.erros.push('sumiu'); continue }
    if (/^(DIN|DEU|PPT|PPR|ANX|PRD|EMP|EMS|EMG|EMN|PED|KT[OANFPW])#/.test(m.x)) continue; // dinheiro e jogos sao so entre duas pessoas
    if (!await poeG(st, m.pa, g, { de, n: r.n, b: r.b, pp: r.pp, x: m.x }, agora)) r.erros.push('calma');
  }
  for (const m of fila) {
    if (m.pa == de || m.pa != 'gestor' && !L[m.pa]) { r.erros.push('sumiu'); continue }
    let i = 0, cheia = false; const velhas = [];
    await muda(st, 'caixa', X => { X.seq = i = Math.max(X.seq + 1, agora); X.d[m.pa] = agora; for (const k in X.d) if (agora - X.d[k] > 14 * DIA) { velhas.push(k); delete X.d[k] } return true }, () => ({ seq: 0, d: {} }));
    for (const k of velhas) await muda(st, 'c:' + k, C => { C.l = []; return true }, () => ({ l: [] }));
    await muda(st, 'c:' + m.pa, C => { if (C.l.length >= (m.pa == 'gestor' ? 400 : 100) || !chefe && C.l.filter(z => z.de == de && !z.gr).length >= 20) { cheia = true; return false } C.l.push({ i, de, n: r.n, b: r.b, pp: r.pp, x: m.x, t: agora, ...(chefe || m.g ? { ch: 1 } : {}) }); return true }, () => ({ l: [] }));
    if (cheia) r.erros.push('cheia');
  }
}
async function recolhe(st, id, cu, chefe, agora) {
  const X = await st.get('caixa', LE), out = []; if (!X) return out;
  for (const k of chefe ? [id, 'gestor'] : [id]) if (X.d[k]) {
    const { d: C } = await muda(st, 'c:' + k, C => { const n = C.l.length; C.l = C.l.filter(z => z.i > cu); return C.l.length != n }, () => ({ l: [] }));
    if (C?.l.length) out.push(...C.l); else await muda(st, 'caixa', X => X.d[k] ? delete X.d[k] : false, () => ({ seq: 0, d: {} }));
  }
  if (Object.values(X.g || {}).some(i => i > cu)) {
    const D = await st.get('grp', LE) || {};
    for (const g in X.g) if (X.g[g] > cu && D[g]?.m.includes(id)) { const C = await st.get('c:' + g, LE), de = Math.max(cu, D[g].e?.[id] || 0); for (const z of C?.l || []) if (z.i > de && z.de != id) out.push({ ...z, gr: g, gn: D[g].n }) }
  }
  return out.sort((a, b) => a.i - b.i).slice(0, 60).map(({ t, ...m }) => ({ ...m, h: agora - t }));
}
// grupos: 'grp' = { id: { n: nome, d: dono, m: [pessoas], f: [quem saiu], t } }. Quem sai nao volta a ser metido la dentro por outra pessoa
const GRP = /^g[0-9a-f]{11}$/, GMX = 500;
// a conversa do grupo guarda-se uma so vez ('c:' + grupo) e cada pessoa le a partir de onde ficou: por isso um grupo grande nao pesa
async function poeG(st, gid, G, m, agora) {
  let ok = true, i = 0; await muda(st, 'caixa', X => { X.seq = i = Math.max(X.seq + 1, agora); (X.g ??= {})[gid] = i; for (const k in X.g) if (agora - X.g[k] > 14 * DIA) delete X.g[k]; return true }, () => ({ seq: 0, d: {} }));
  await muda(st, 'c:' + gid, C => { if (!m.av && C.l.filter(z => z.de == m.de && !z.av && agora - z.t < 6e4).length >= 25) return ok = false; C.l = C.l.filter(z => agora - z.t < 14 * DIA).slice(-399); C.l.push({ i, ...m, t: agora }); return true }, () => ({ l: [] })); return ok
}
const avisaG = (st, g, G, x, id, n, agora) => poeG(st, g, G, { de: id, n, b: '', pp: 'eu', x: 'AVG#' + x, av: 1 }, agora);
async function grupo(st, id, m, r, agora) {
  const L = await st.get('livro', LE) || {}, eu = r.n || 'Jogador'; let av = '', gid = m.g, fim = 0;
  const { d } = await muda(st, 'grp', D => {
    av = ''; fim = 0;
    if (m.a == 'novo') {
      gid = 'g' + sha('grp:' + id + m.c).slice(0, 11); if (D[gid] || Object.values(D).filter(g => g.d == id).length >= 10) return false; const l = [...new Set(m.m)].filter(q => q != id && L[q]); if (!m.n || !l.length) return false;
      if (Object.keys(D).length > 3000) for (const k of Object.keys(D).sort((x, y) => D[x].t - D[y].t).slice(0, 200)) delete D[k];
      D[gid] = { n: m.n, d: id, m: [id, ...l].slice(0, GMX), f: [], t: agora }; av = eu + ' criou o grupo'; return true
    }
    const g = Object.hasOwn(D, gid) && D[gid]; if (!g || !g.m.includes(id)) return false;
    if (m.a == 'junta') { const l = [...new Set(m.m)].filter(q => L[q] && !g.m.includes(q) && !(g.f || []).includes(q)).slice(0, Math.max(0, GMX - g.m.length)); if (!l.length) return false; g.m.push(...l); g.e ??= {}; for (const q of l) g.e[q] = agora - 1; // quem entra agora nao le o que foi dito antes
      g.t = agora; av = eu + ' juntou ' + l.map(q => PROIB.test(L[q].n) ? 'Jogador' : L[q].n).join(', ').slice(0, 90); return true }
    if (m.a == 'nome' && g.d == id && m.n) { g.n = m.n; av = 'O grupo chama-se agora ' + m.n; return true }
    if (m.a == 'tira' && g.d == id) { const q = m.m[0]; if (!q || q == id || !g.m.includes(q)) return false; g.m = g.m.filter(z => z != q); (g.f ??= []).push(q); av = (L[q]?.n || 'Jogador') + ' saiu do grupo'; return true }
    if (m.a == 'sai') { g.m = g.m.filter(z => z != id); (g.f ??= []).push(id); if (g.f.length > 5000) g.f = g.f.slice(-5000); if (g.e) delete g.e[id]; if (!g.m.length) { delete D[gid]; fim = 1 } else { if (g.d == id) g.d = g.m[0]; av = eu + ' saiu do grupo' } return true }
    return false
  }, () => ({}));
  if (av && d?.[gid]) await avisaG(st, gid, d[gid], av, id, eu, agora); if (fim) await limpaG(st, [gid]); r.gr = 1;
}
async function limpaG(st, l) { for (const g of l) { await muda(st, 'c:' + g, C => { C.l = []; return true }, () => ({ l: [] })); await muda(st, 'caixa', X => X.g?.[g] ? delete X.g[g] : false, () => ({ seq: 0, d: {} })) } }
async function meusG(st, id) { const D = await st.get('grp', LE) || {}, L = await st.get('livro', LE) || {}; return Object.entries(D).filter(([, g]) => g.m.includes(id)).slice(0, 40).map(([k, g]) => ({ i: k, n: g.n, d: g.d, c: g.m.length, m: [...new Set([id, g.d, ...g.m])].map(q => [q, !L[q]?.n || PROIB.test(L[q].n) || RESERV.test(L[q].n) ? 'Jogador' : L[q].n, /^[a-z]{1,3}\d?$/.test(L[q]?.pp) ? L[q].pp : 'eu']) })) }
// Zap da Banda: 'rec' = estados escritos (24 horas); 'lid' = quando cada um leu as mensagens de quem
async function zap(st, id, r, chefe, agora) {
  for (const m of r.ex) {
    if (m.k == 'grupo') { await grupo(st, id, m, r, agora); continue }
    if (m.k == 'lida') { if (!/^([0-9a-f]{12}|gestor)$/.test(m.pa) || m.pa == id || chefe && m.pa == 'gestor') continue; await muda(st, 'lid', D => { const o = D[m.pa] ??= {}; o[chefe ? 'gestor' : id] = agora; const k = Object.keys(o); const mx = m.pa == 'gestor' ? 800 : 60; if (k.length > mx) k.sort((a, b) => o[a] - o[b]).slice(0, k.length - mx).forEach(z => delete o[z]); if (Object.keys(D).length > 3000) for (const z in D) if (Object.values(D[z]).every(t => agora - t > 14 * DIA)) delete D[z]; return true }, () => ({})) }
    else if (m.k == 'ordvid') await muda(st, 'vids', D => { D.o = m.x.split(','); return true }, () => ({}));
    else await muda(st, 'rec', D => { for (const z in D) if (agora - D[z].t > DIA) delete D[z]; const q = m.k == 'apagaest' ? m.pa : id; if (m.k == 'estado' && m.x) D[q] = { x: m.x, cr: m.cr, t: agora }; else delete D[q]; return true }, () => ({}));
  }
}
// a lista de contactos: quem ja jogou, do mais recente para o mais antigo. So nome, terra, cara e dia; o gestor nao aparece
async function gente(st, id, ban, agora) {
  const L = await st.get('livro', LE) || {}, te = (await st.get('assa', LE))?.te || {}, R = await st.get('rec', LE) || {}, fora = i => te[i] || ban.includes(i);
  return { vo: (await st.get('vids', LE))?.o || [], gt: Object.entries(L).filter(([i]) => i != id && !fora(i)).sort((x, y) => y[1].p1 - x[1].p1).slice(0, 600).map(([i, z]) => [i, !z.n || PROIB.test(z.n) || RESERV.test(z.n) ? 'Jogador' : z.n, BAIRROS.includes(z.b) ? z.b : '', /^[a-z]{1,3}\d?$/.test(z.pp) ? z.pp : 'eu', Math.round((Date.parse(dia(agora)) - Date.parse(dia(z.p1))) / DIA)]),
    rec: Object.fromEntries(Object.entries(R).filter(([i, z]) => agora - z.t < DIA && !ban.includes(i)).map(([i, z]) => [i, [z.x, z.cr, agora - z.t, te[i] ? 1 : 0]])) };
}
// guerra das terras: os pontos somam sempre. t = total de cada terra, h = os de hoje, l = pessoas (c = ultimo valor que o telefone disse)
const terra = b => b == 'Lubango' ? 'Huíla' : BAIRROS.includes(b) ? b : '';
function pontos0(V) { const o = { t: {}, h: { d: '', t: {} }, l: {} }; for (const [i, z] of Object.entries(V?.l || {})) { const b = terra(z.b); if (!b) continue; o.l[i] = { n: z.n, b, wp: z.wp, c: z.wp }; o.t[b] = (o.t[b] || 0) + z.wp } return o }
async function soma(st, id, p, agora) {
  const V = await st.get('pontos', LE) ? null : await st.get('placar', LE);
  const { d } = await muda(st, 'pontos', D => {
    const w = num(p.tp, 0, 1e9), b = terra(p.b), h = dia(agora), z = D.l[id], g = z ? Math.min(1e5, Math.max(0, w - z.c)) : Math.min(1e5, w); if (!b || !z && !w) return false;
    const n = txt(p.n, 16); if (z && z.c == w && z.b == b && z.n == n) return false;
    D.l[id] = { n, b, wp: (z?.wp || 0) + g, c: w, g: (z?.b == b ? z.g ?? z.wp : 0) + g }; if (D.h.d != h) D.h = { d: h, t: {} };
    if (g) { D.t[b] = (D.t[b] || 0) + g; D.h.t[b] = (D.h.t[b] || 0) + g }
    const ks = Object.keys(D.l); if (ks.length > 3000) ks.sort((x, y) => D.l[x].wp - D.l[y].wp).slice(0, 300).forEach(k => delete D.l[k]); return true
  }, () => pontos0(V)); return d;
}
// o que mais se joga: por dia e desde sempre, [segundos, vezes, jogadores]. Sem nomes.
// as estrelas que o dono ganhou a testar o jogo saem todas. z = quantos assassinos ja nao contam para essa pessoa
async function limpaR(st) {
  const a = await st.get('assa', LE); if (!a || a.lr) return;
  await muda(st, 'assa', D => {
    if (D.lr) return false; D.lr = 1; const N = {};
    for (const z of D.l) for (const w of z.l) if (w[0]) N[w[0]] = w[1]; for (const i in D.s || {}) N[i] = D.s[i].n;
    for (const i in N) { const k = D.l.filter(z => z.i?.[i]).length; if (!/^rigo$/i.test(String(N[i]).trim()) || k < 9) continue; (D.z ??= {})[i] = D.l.length; if (D.s) delete D.s[i]; for (const z of D.l) if (z.i?.[i]) { delete z.i[i]; z.t = Math.max(0, z.t - 1); z.l = z.l.filter(w => w[0] != i) } }
    while (D.l.length && !D.l.at(-1).t) D.l.pop(); return true
  }, () => ({ l: [] }));
}
// assassinos em serie: em cada numero, quem ja o descobriu, por ordem de chegada
async function descobre(st, id, r, sc, agora, sf) {
  let nv = 0; if (sc >= SLN && !slTem(await st.get('silen', LE), id)) sc = SLN - 1; if (sc >= HMN && !slTem(await st.get('homem', LE), id)) sc = HMN - 1;
  const { d } = await muda(st, 'assa', D => {
    if (D.te?.[id]) return false; let m = slVaga(D), n9 = false; const za = D.z?.[id] || 0; for (let i = 0; i < sc - za; i++) { const z = D.l[i] ??= { t: 0, l: [], i: {} }; if (z.i[id]) continue; z.i[id] = 1; z.t++; nv = i + 1; if (z.l.length < 30) z.l.push([id, r.n || 'Jogador', r.b || '', agora]); m = n9 = true }
    // quantas vitimas houve antes de cada prisao: [soma, casos medidos]
    if (n9) { const c = num(sf?.[1], 0, sc), z = (D.s ??= {})[id] ??= {}; z.t = agora; z.n = r.n || 'Jogador'; z.b = r.b || ''; if (c) { z.c = c; z.v = num(sf?.[0], c, c * 6) } }
    return m }, () => ({ l: [] })); if (nv) await noti(st, id, r.n, r.pp, 'det', nv, agora); return d;
}
// quem prova quem e O Silencio fica logo no n.º 11, mesmo que ainda ande atras dos anteriores
async function slMarca(st, id, eu, agora, N = SLN) {
  let ok = 0; await muda(st, 'assa', D => { ok = 0; slVaga(D); if (D.te?.[id] || D.l.length < N - 1) return false; const z = D.l[N - 1] ??= { t: 0, l: [], i: {} }; if (z.i[id]) return false; z.i[id] = 1; z.t++; if (z.l.length < 30) z.l.push([id, eu.n, eu.b || '', agora]); const s = (D.s ??= {})[id] ??= {}; s.t = agora; s.n = eu.n; s.b = eu.b || ''; ok = 1; return true }, () => ({ l: [] }));
  if (ok) await noti(st, id, eu.n, eu.pp, 'det', N, agora);
}
// melhores detetives: mais assassinos apanhados; no empate, quem precisou de menos vitimas; so depois a ordem de chegada
export function melhores(D, ban = []) {
  const o = {};
  for (const z of D?.l || []) for (const w of z.l) if (w[0] && z.i?.[w[0]] && !D.te?.[w[0]] && !ban.includes(w[0])) { const q = o[w[0]] ??= { k: 0, t: 0 }; if (w[3] >= q.t) Object.assign(q, { t: w[3], n: w[1], b: w[2] }) }
  for (const [i, z] of Object.entries(D?.s || {})) if (!D.te?.[i] && !ban.includes(i)) { const q = o[i] ??= { k: 0, t: 0 }; Object.assign(q, { t: Math.max(q.t, z.t), n: z.n, b: z.b, m: z.c ? z.v / z.c : 0 }) }
  for (const i in o) o[i].k = (D.l || []).filter(z => z.i?.[i]).length;
  return Object.entries(o).filter(([, q]) => q.k).sort(([, x], [, y]) => y.k - x.k || (x.m || 5) - (y.m || 5) || x.t - y.t).slice(0, 50).map(([i, q]) => [i, PROIB.test(q.n) ? 'Jogador' : q.n, q.b, q.k, q.m ? +q.m.toFixed(1) : 0]);
}
// o gestor so testa: nunca entra na lista de quem descobriu, e o que la estava em nome dele sai
async function testa(st, id) {
  const a = await st.get('assa', LE); if (a?.te?.[id]) return a;
  const { d } = await muda(st, 'assa', D => {
    if (D.te?.[id]) return false; (D.te ??= {})[id] = 1; if (D.s) delete D.s[id];
    for (const z of D.l) if (z.i?.[id]) { delete z.i[id]; z.t = Math.max(0, z.t - 1); z.l = z.l.filter(w => w[0] != id) }
    while (D.l.length && !D.l.at(-1).t) D.l.pop(); return true }, () => ({ l: [] })); return d;
}
// a estrela de cada terra: quem mais pontos lhe deu
function estrelas(l) { const o = {}; for (const [i, z] of Object.entries(l)) { const g = z.g ?? z.wp; if (g > 0 && g > (o[z.b]?.[2] || 0)) o[z.b] = [i, z.n, g] } return o }
// o selo azul: quem tem pelo menos 3 vezes a media de pontos (minimo 300), no maximo 40 pessoas. av = media, vm = pontos precisos
export function selos(l) { const L = Object.entries(l).filter(([, z]) => z.wp > 0).sort((x, y) => y[1].wp - x[1].wp), av = L.length ? Math.round(L.reduce((s, [, z]) => s + z.wp, 0) / L.length) : 0, vm = Math.max(300, Math.min(av * 3, L.length >= 10 ? L[9][1].wp : 1 / 0), L[39]?.[1].wp || 0); /* 3 vezes a media, ou os 10 com mais pontos */ return { vf: L.length < 5 ? [] : L.filter(([, z]) => z.wp >= vm).slice(0, 40).map(([i]) => i), av, vm } }
async function regista(st, id, f) {
  if (/^[a-z]{2,8}$/.test(f.pf)) await muda(st, 'livro', L => !L[id] || L[id].pf == f.pf ? false : (L[id].pf = f.pf, true), () => ({}));
  const A = (Array.isArray(f.at) ? f.at : []).slice(0, 40).filter(q => Array.isArray(q) && /^[a-z0-9]{2,12}$/.test(q[0])); if (!A.length) return;
  await muda(st, 'ativ', D => { const h = dia(f.agora), d = D.d[h] ??= {};
    for (const [k, s, n, j, t] of A) { if (!D.t[k] && Object.keys(D.t).length >= 140) continue; const q = [num(s, 0, 14400), num(n, 0, 500)]; for (const [o, m] of [[d, j], [D.t, t]]) { const a = o[k] ??= [0, 0, 0]; a[0] += q[0]; a[1] += q[1]; a[2] += m ? 1 : 0 } }
    for (const k of Object.keys(D.d).sort().slice(0, -30)) delete D.d[k]; return true }, () => ({ d: {}, t: {} }));
}
// para onde mais viajam: paises, Cidade Nova e viagens de carro
function idas(D, agora) { const ord = o => Object.entries(o || {}).filter(([k]) => /^vg/.test(k)).map(([k, a]) => [k, ...a]).sort((x, y) => y[2] - x[2]), s = {}; for (let i = 0; i < 7; i++) for (const [k, a] of Object.entries(D?.d?.[dia(agora - i * DIA)] || {})) { const z = s[k] ??= [0, 0, 0]; a.forEach((v, j) => z[j] += v) } return { h: ord(D?.d?.[dia(agora)]), s: ord(s), t: ord(D?.t) } }
function ativos(D, agora) {
  const ord = o => Object.entries(o || {}).filter(([k]) => !/^vg/.test(k)).map(([k, a]) => [k, ...a]).sort((x, y) => y[1] - x[1]).slice(0, 40), s = {};
  for (let i = 0; i < 7; i++) for (const [k, a] of Object.entries(D?.d?.[dia(agora - i * DIA)] || {})) { const z = s[k] ??= [0, 0, 0]; a.forEach((v, j) => z[j] += v) }
  return { h: ord(D?.d?.[dia(agora)]), s: ord(s), t: ord(D?.t) };
}
// a ordem dos botoes do Kota Jojo: o que as pessoas mais fizeram nos ultimos 7 dias, e cada pedido feito a ele vale 3 minutos. So vai a ordem, sem numeros
const OPC = { det: ['det'], nova: ['nova'], msg: ['chat'], cond: ['conduz'], obra: ['obra', 'eng'], pres: ['polit', 'lsede', 'lpalac'], pm: ['pm'], taxi: ['taxi'], prof: ['prof'], amb: ['amb'], neg: [], emi: ['lemb', 'laero', 'lporto'], trab: ['lemp', 'garcom', 'seg', 'mina', 'pesca', 'coz', 'voo', 'pm', 'prof', 'amb', 'taxi', 'moto'] };
export function pedidos(D, agora) { const s = {}; for (let i = 0; i < 7; i++) { const d = D?.d?.[dia(agora - i * DIA)] || {}; for (const k in OPC) s[k] = (s[k] || 0) + OPC[k].reduce((n, q) => n + (d[q]?.[0] || 0), 0) + (d['jj' + k]?.[1] || 0) * 180 } return Object.keys(OPC).sort((x, y) => s[y] - s[x]) }
function conta(L, D, agora) { // numeros para o gestor
  const v = Object.values(L), h = dia(agora), b = {}, n = {}; for (const z of v) { { const t = z.b == 'Lubango' ? 'Huíla' : z.b; b[t] = (b[t] || 0) + 1 } const d = dia(z.p0); n[d] = (n[d] || 0) + 1 }
  return { t: v.length, n0: n[h] || 0, a0: v.filter(z => dia(z.p1) == h).length, a7: v.filter(z => agora - z.p1 < 7 * DIA).length, v: v.length ? Math.round(v.filter(z => z.v > 1).length / v.length * 100) : 0, p0: D?.d?.[h] || 0, pm: D?.pm || 0, dias: Array.from({ length: 7 }, (_, i) => { const d = dia(agora - (6 - i) * DIA); return [d, n[d] || 0] }), b: Object.entries(b).sort((x, y) => y[1] - x[1]) };
}

// A HORA DE PICO: quantas pessoas diferentes jogaram em cada hora de Luanda, e quantas ao mesmo tempo
const horaL = t => new Date(t + 36e5).getUTCHours();
async function pico(st, id, n, agora) {
  const d = dia(agora), h = horaL(agora), k = d + ' ' + h, A = await st.get('pico', LE); if (A?.k == k && A.i.includes(id) && (A.d[d]?.m[h] || 0) >= n) return;
  await muda(st, 'pico', D => { if (D.k != k) { D.k = k; D.i = [] } const q = D.d[d] ??= { u: Array(24).fill(0), m: Array(24).fill(0) }; if (!D.i.includes(id) && D.i.length < 9000) { D.i.push(id); q.u[h]++ } q.m[h] = Math.max(q.m[h], n); for (const z of Object.keys(D.d).sort().slice(0, -30)) delete D.d[z]; return true }, () => ({ k: '', i: [], d: {} }));
}
function picoV(D, L, agora) { // hoje, media dos dias medidos (ate 7) e, enquanto nao ha dias, a hora da ultima visita de cada um
  const h = dia(agora), ds = Array.from({ length: 7 }, (_, i) => dia(agora - i * DIA)).filter(d => D?.d?.[d]), a = ds.filter(d => d != h), u = Array(24).fill(0); for (const z of Object.values(L)) if (agora - z.p1 < 7 * DIA) u[horaL(z.p1)]++;
  const md = c => Array.from({ length: 24 }, (_, i) => a.length ? Math.round(a.reduce((s, d) => s + D.d[d][c][i], 0) / a.length * 10) / 10 : 0);
  return { h: horaL(agora), n: a.length, hj: D?.d?.[h] || null, u: md('u'), m: md('m'), v: u };
}
// quantas boleias, corridas, missoes, convites e desafios houve em cada dia: so numeros
async function soma2(st, l, agora) { await muda(st, 'junto', D => { const d = D.d[dia(agora)] ??= {}; for (const k of l) d[k] = (d[k] || 0) + 1; for (const k of Object.keys(D.d).sort().slice(0, -30)) delete D.d[k]; return true }, () => ({ d: {} })) }
// DESAFIO DO DIA: o melhor tempo de cada um; do primeiro guarda-se o caminho, que e o fantasma dos outros
const d0 = () => ({ d: '', l: {}, g: '', gi: '', ant: null }), ordD = l => Object.entries(l).map(([i, q]) => [i, ...q]).sort((x, y) => x[4] - y[4]);
const viraD = (D, h) => { if (D.d == h) return false; if (D.d) D.ant = { d: D.d, l: ordD(D.l).slice(0, 3) }; D.d = h; D.l = {}; D.g = D.gi = ''; return true };
function certo(z) { // o caminho tem de bater com o tempo, sem saltos
  const t = Number(z?.t); if (!(t >= 15e3 && t <= 15e4) || typeof z.g != 'string' || z.g.length > 3600 || !/^[\d,;]+$/.test(z.g)) return 0;
  const l = z.g.split(';').map(q => q.split(',').map(Number)); if (Math.abs(l.length - t / 500) > 4 || l.some(q => q.length != 2 || q[0] > 3500 || q[1] > 3500)) return 0;
  let s = 0; for (let i = 1; i < l.length; i++) { const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (d > 360) return 0; s += d } return s > 1700 ? Math.round(t) : 0;
}
async function desafio(st, id, b, r, chefe, ban, agora) {
  const h = dia(agora), t = b.ds && b.ds.d == h && !chefe ? certo(b.ds) : 0;
  const { d: D } = await muda(st, 'desa', D => { let m = viraD(D, h); if (t) { const a = D.l[id]; if (!a || t < a[3]) { const top = ordD(D.l)[0]; D.l[id] = [r.n, r.b, r.pp, t]; if (!top || t < top[4]) { D.g = b.ds.g; D.gi = id } const L = ordD(D.l); if (L.length > 500) delete D.l[L.at(-1)[0]]; m = true } } return m }, d0);
  if (b.ds) await soma2(st, ['z'], agora); if (!D) return null;
  const L = ordD(D.l).filter(q => !ban.includes(q[0])), i = L.findIndex(q => q[0] == id);
  return { d: D.d, n: L.length, l: L.slice(0, 10), eu: i < 0 ? 0 : [i + 1, L[i][4]], ant: D.ant && { ...D.ant, l: D.ant.l.filter(q => !ban.includes(q[0]) && !/^rigo$/i.test(q[1])) }, ...(b.dz || b.ds ? { g: ban.includes(D.gi) ? '' : D.g } : {}), ...(b.ds ? { ok: t ? 1 : 0 } : {}) };
}

// CAIXA-SURPRESA: de 10 em 10 minutos, no mesmo sitio para todos; o servidor diz quem chegou primeiro
const SX = [180, 700, 1240, 1760, 2280, 2800, 3320], SY = [260, 780, 1300, 1820, 2340, 2860, 3380];
const sitioS = s => { let h = Math.imul(s, 2654435761) >>> 0; h = Math.imul(h ^ h >>> 15, 2246822519) >>> 0; h ^= h >>> 13; h >>>= 0; const k = (h >>> 5) % 6; return { x: SX[h % 7] + 48, y: (SY[k] + SY[k + 1]) / 2 } };
async function surpresa(st, id, b, r, chefe, agora) {
  const s = Math.floor(agora / 3e5), z = sitioS(s), p = b.p || {}, vale = s % 2 == 0 && b.cx === s && !chefe && Math.hypot(p.x - z.x, p.y - z.y) < 260; let novo = 0;
  const { d: D } = await muda(st, 'surp', D => { const m = D.s != s; if (m) { D.s = s; D.l = [] } if (vale && D.l.length < 300 && !D.l.some(q => q[0] == id)) { D.l.push([id, r.n]); novo = 1 } return m && D.l.length > 0 || !!novo }, () => ({ s: 0, l: [] }));
  if (novo) await soma2(st, ['x'], agora); const l = D?.s == s ? D.l : []; return [s, l.length, l[0]?.[1] || '', l.findIndex(q => q[0] == id) + 1];
}
// QUEM JOGA MAIS: minutos por dia, em media, nos ultimos 7 dias. O dono do jogo nunca entra
async function horas(st, id, b, r, chefe, ban, agora) {
  const h = dia(agora), lim = dia(agora - 6 * DIA), soma = q => Object.entries(q.d).reduce((a, [k, v]) => k >= lim ? a + v : a, 0);
  const { d: D } = await muda(st, 'horas', D => { D.i ??= agora; const a = D.l[id]; if (!b.hj || chefe || a && agora - a.u < 9e4) return false; const d = {}; for (const k in a?.d || {}) if (k >= lim) d[k] = a.d[k]; d[h] = Math.min(1440, (d[h] || 0) + 2); D.l[id] = { n: r.n, b: r.b, pp: r.pp, u: agora, d }; const ks = Object.keys(D.l); if (ks.length > 3000) ks.sort((x, y) => D.l[x].u - D.l[y].u).slice(0, 300).forEach(k => delete D.l[k]); return true }, () => ({ l: {} }));
  const nd = Math.min(7, Math.floor((agora - (D?.i || agora)) / DIA) + 1), L = Object.entries(D?.l || {}).filter(([i]) => !ban.includes(i)).map(([i, q]) => [i, q.n, q.b, q.pp, soma(q)]).filter(q => q[4] >= 60).sort((x, y) => y[4] - x[4]);
  return { l: L.slice(0, 3).map(q => [...q.slice(0, 4), Math.round(q[4] / nd)]), eu: L.findIndex(q => q[0] == id) + 1 };
}
const geV = ({ c, re, ...m }) => ({ ...m, ...(re && Object.keys(re).length ? { r: Object.fromEntries(Object.entries(re).map(([k, l]) => [k, l.length])) } : {}) });
// PRACA DOS GRANDES: a pessoa mais rica e o melhor detetive, com a ficha que o jogo deles envia
async function estatuas(st, id, b, rc, ban, LV, agora, hr) {
  const A0 = await st.get('assa', LE), M = melhores(A0, ban)[0], R = rc?.l?.[0] || (b.fh ? Object.entries((await st.get('ricos', LE))?.l || {}).filter(([i, q]) => !ban.includes(i) && agora - q[4] < 30 * DIA).sort((x, y) => y[1][3] - x[1][3]).map(([i, q]) => [i, ...q])[0] : null), J = hr?.l?.[0], D0 = await st.get('estat', LE), sou = R?.[0] == id || M?.[0] == id || J?.[0] == id || D0?.j == id;
  if (b.fh && typeof b.fh == 'object' && sou) { const f = b.fh, n = (v, m = 1e6) => num(v, 0, m), w = v => { const s = txt(v, 28); return PROIB.test(s) || RESERV.test(s) || LIGA.test(s) ? '' : s }, F = { d: n(f.d), t: n(f.t), e: w(f.e), n: w(f.n), c: n(f.c, 99), a: n(f.a, 99), g: n(f.g), q: n(f.q, 99) }; await muda(st, 'estat', D => { if (JSON.stringify(D.f[id]?.f) == JSON.stringify(F)) return false; D.f[id] = { t: agora, f: F }; const k = Object.keys(D.f); if (k.length > 60) k.sort((x, y) => D.f[x].t - D.f[y].t).slice(0, 20).forEach(z => delete D.f[z]); return true }, () => ({ f: {} })) }
  if (J && D0?.j != J[0]) await muda(st, 'estat', D => D.j == J[0] ? false : (D.j = J[0], true), () => ({ f: {} }));
  if (!R && !M && !J) return null; const D = await st.get('estat', LE), fi = i => ({ ...(D?.f[i]?.f || {}), ...(LV[i] ? { p0: LV[i].p0, v: LV[i].v } : {}) }), s = {};
  if (R && R[4] >= 1e9) s.r = { id: R[0], n: R[1], b: R[2], pp: R[3], v: R[4], f: fi(R[0]) };
  if (M) s.d = { id: M[0], n: M[1], b: M[2], k: M[3], m: M[4], a: (A0?.l || []).map((z, i) => z.i?.[M[0]] ? i + 1 : 0).filter(Boolean).slice(-14), pp: LV[M[0]]?.pp || 'h1', f: fi(M[0]) };
  if (J) s.j = { id: J[0], n: J[1], b: J[2], pp: J[3], h: J[4], f: fi(J[0]) };
  return s;
}
// OS MILIONARIOS: os tres mais ricos do jogo. O dono do jogo nunca entra
async function ricos(st, id, b, r, chefe, ban, agora) {
  const v = Math.floor(Number(b.p?.rq)), vale = !chefe && Number.isFinite(v) && v >= 0 && v <= 1e300; // sem limite: o dinheiro pode crescer a vontade
  let marco = 0; const { d: D } = await muda(st, 'ricos', D => { const a = D.l[id]; if (chefe) return a && !b.tn ? delete D.l[id] : false; if (!vale || a && a[3] == v && a[0] == r.n && a[1] == r.b && a[2] == r.pp && agora - a[4] < DIA) return false; marco = a ? [1e12, 1e9, 1e6].find(m => a[3] < m && v >= m) || 0 : 0; D.l[id] = [r.n, r.b, r.pp, v, agora]; const k = Object.keys(D.l); if (k.length > 3000) k.sort((x, y) => D.l[x][3] - D.l[y][3]).slice(0, 300).forEach(z => z != id && delete D.l[z]); return true }, () => ({ l: {} }));
  if (marco) await noti(st, id, r.n, r.pp, 'rico', marco, agora, 1);
  const L = Object.entries(D?.l || {}).filter(([i, q]) => !ban.includes(i) && agora - q[4] < 30 * DIA).sort((x, y) => y[1][3] - x[1][3]), i = L.findIndex(q => q[0] == id);
  return { l: L.slice(0, 3).map(([i, q]) => [i, ...q.slice(0, 4)]), eu: i + 1, n: L.length, m: L.filter(q => q[1][3] >= 1e6).length };
}
// PARABENS: o primeiro e o segundo mais ricos recebem parabens e comentarios de toda a banda
const pb0 = () => ({ l: {} }), topo2 = (D, ban, agora) => Object.entries(D?.l || {}).filter(([i, q]) => !ban.includes(i) && agora - q[4] < 30 * DIA).sort((x, y) => y[1][3] - x[1][3]).slice(0, 2).map(q => q[0]);
async function parab(st, id, m, eu, ban, chefe, agora) {
  const a = String(m?.a || ''), p = txt(m?.id, 12), T = [...new Set([...topo2(await st.get('ricos', LE), ban, agora), melhores(await st.get('assa', LE), ban)[0]?.[0], (await st.get('estat', LE))?.j].filter(i => i && !ban.includes(i)))], nome = chefe ? 'Na Banda' : eu?.n && !PROIB.test(eu.n) && !RESERV.test(eu.n) ? eu.n : 'Jogador', pp = chefe ? 'logo' : /^[a-z]{1,3}\d?$/.test(eu?.pp) ? eu.pp : 'eu';
  let r = a == 'ver' ? 'ok' : 'nao';
  if (a != 'ver') await muda(st, 'parab', D => {
    r = 'nao'; const z = D.l[p] ??= { p: {}, m: [] };
    if (a == 'dar') { if (!T.includes(p) || p == id) return false; if (z.p[id]) { r = 'ja'; return false } z.p[id] = agora; const k = Object.keys(z.p); if (k.length > 3000) k.sort((x, y) => z.p[x] - z.p[y]).slice(0, 300).forEach(q => delete z.p[q]); r = 'ok' }
    else if (a == 'msg') { const s = txtP(m.s, 140), M = z.m.filter(q => q.id == id); if (!T.includes(p) || !s || !chefe && LIGA.test(s)) return false; if (M.length && agora - M.at(-1).t < 3000) { r = 'calma'; return false } z.m.push({ c: sha(id + agora).slice(0, 8), id, n: nome, pp, s, t: agora }); z.m = z.m.slice(-50); r = 'ok' } // so ficam as ultimas 50: a 51.a apaga a 1.a
    else if (a == 'tira') { const q = z.m.find(q => q.c == txt(m.c, 8)); if (!q || !(chefe || q.id == id || p == id)) return false; z.m = z.m.filter(x => x != q); r = 'ok' }
    else return false;
    const ks = Object.keys(D.l); if (ks.length > 60) for (const k of ks) if (!T.includes(k) && k != p) { delete D.l[k]; break }
    return true;
  }, pb0);
  const D = await st.get('parab', LE) || pb0();
  return { id, r, l: T.map(i => ({ id: i, n: Object.keys(D.l[i]?.p || {}).length, eu: D.l[i]?.p[id] ? 1 : 0, m: (D.l[i]?.m || []).filter(q => !ban.includes(q.id)).slice(-50).map(q => ({ ...q, ch: q.pp == 'logo' ? 1 : 0 })) })) };
}
// DEVOLVER: a 30/12/2026 o site passou a https e alguns telemoveis comecaram um jogo novo. O dinheiro que o jogo antigo tinha volta sozinho, uma vez
const DV0 = Date.UTC(2026, 11, 30, 9, 45), DV1 = Date.UTC(2026, 11, 30, 11, 50), DV2 = Date.UTC(2027, 0, 1, 12);
async function devolve(st, id, b, chefe, E, LV, agora) {
  if (b.p?.dvo || agora > DV2 || agora < DV0) return 0; const eu = LV[id], lim = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const T = await st.get('devol', LE); if (T?.n[id]) return T.n[id][0];
  if (chefe) { if (T?.c) return 0; await muda(st, 'devol', D => { if (D.c) return false; D.c = id; D.n[id] = [2e9, '', agora]; return true }, () => ({ n: {}, u: {} })); return 2e9 }
  if (!eu || eu.p0 < DV0 || !lim(eu.n)) return 0; const R = (await st.get('ricos', LE))?.l || {};
  const L = Object.entries(R).filter(([i, q]) => i != id && !T?.u[i] && !E.on[i] && LV[i] && LV[i].p0 < DV0 && LV[i].p1 <= eu.p0 + 6e5 && LV[i].p1 < DV1 && lim(q[0]) == lim(eu.n) && (eu.p0 < DV1 ? q[1] == eu.b || q[2] == eu.pp : q[1] == eu.b && q[2] == eu.pp) && q[3] >= 1000).sort((x, y) => y[1][3] - x[1][3]);
  if (!L.length) return 0; const [a, q] = L[0]; let v = 0;
  await muda(st, 'devol', D => { v = 0; if (D.n[id]) { v = D.n[id][0]; return false } if (D.u[a]) return false; D.u[a] = id; D.n[id] = [v = q[3], a, agora]; return true }, () => ({ n: {}, u: {} }));
  if (v) await muda(st, 'ricos', D => D.l[a] ? delete D.l[a] : false, () => ({ l: {} })); return v;
}
// ======== MERCADO: os jogadores vendem uns aos outros casas, carros, negocio e roupa. Quem vende recebe; quem compra leva. Cada venda so acontece uma vez
const MKT = { prod: { test: ljTem }, emp: /^e\d{1,6}$/, imo: /^i\d{1,3}$/, casa: /^[a-z0-9]{2,8}$/, car: /^[a-z]{2,6}$/, lux: /^[a-z0-9]{2,8}$/, neg: /^[1-9]$/, hab: /^(ouro|ent|per|bol|iman|moed|imu|pulo|voar|lobo|falcao|tigre)$/, vis: /^[cbshoj]\d{1,2}$/, aco: /^[1-8]-(5|10|20)$/, roupa: /^(#[0-9a-f]{6})?,(#[0-9a-f]{6})?$/ }, MKD = 21 * DIA, mk0 = () => ({ q: 0, l: {} });
// leilao que chegou ao fim: fica reservado um dia para quem deu mais; sem lances passa a anuncio normal
const mkFecha = (D, agora) => { for (const i in D?.l || {}) { const z = D.l[i], e = z.le; if (!e || e.x || z.vd || agora < e.f) continue; if (e.b) { e.x = 1; z.of = [{ id: e.b.id, n: e.b.n, pp: e.b.pp, v: e.b.v, st: 1 }]; z.rs = { id: e.b.id, v: e.b.v, t: e.f } } else z.le = 0 } return D };
const mkLimpa = (D, agora) => { mkFecha(D, agora); for (const k in D.av) if (agora - D.av[k].d > 7 * DIA) delete D.av[k]; for (const k in D.ar) if (agora - D.ar[k] > DIA) delete D.ar[k]; for (const k in D.cal) if (D.cal[k] < agora) delete D.cal[k]; for (const i in D.l) { const z = D.l[i]; if (z.le?.x && z.rs && !z.vd && agora - z.rs.t > DIA) { (D.cal ??= {})[z.rs.id] = agora + 3 * DIA; z.le = 0 } } for (const i in D.l) { const z = D.l[i]; if (z.vd ? agora - z.vd.t > 90 * DIA : agora - z.d > MKD) delete D.l[i]; else if (z.rs && agora - z.rs.t > DIA) { z.of = z.of.filter(o => o.id != z.rs.id); z.rs = 0 } } };
// o que mudou para esta pessoa: serve de aviso
const mkSinal = (D, id) => { let s = ''; for (const i in D?.l || {}) { const z = D.l[i]; if (z.vd) { if (z.vd.id == id && !z.vd.a || z.de == id && !z.vd.s) s += 'v' + i } else if (z.le && !z.le.x) { const b = z.le.b; if (b && (z.de == id || z.le.p.includes(id) && b.id != id)) s += 'l' + i + b.v; if (z.de == id && z.cm?.some(c => c.id != id)) s += 'c' + z.cm.findLast(c => c.id != id).t } else if (z.de == id) s += (z.rs && z.le ? 'L' + i : '') + z.of.filter(o => !o.st).map(o => 'o' + i + o.id.slice(0, 4) + o.v).join('') + (z.cm?.some(c => c.id != id) ? 'c' + z.cm.findLast(c => c.id != id).t : ''); else { const o = z.of.find(o => o.id == id); if (o?.st) s += 'r' + i + o.st + (o.cv || ''); if (z.cm?.some(c => c.id == id)) { const c = z.cm.findLast(c => c.id == z.de); if (c) s += 'c' + c.t } } } return s ? sha(s).slice(0, 8) : '' };
const mkMin = z => z.le.b ? Math.ceil(z.le.b.v * 1.05 / 100) * 100 : z.v;
const mkVer = (D, id, ban, agora, qi) => ({
  av: Object.entries(D.av || {}).filter(([, z]) => z.b == id).slice(0, 5).map(([i, z]) => ({ i, n: z.n, t: z.t, q: z.q })), hp: D.l[qi] && D.hp?.[D.l[qi].t + ':' + D.l[qi].q] || [],
  l: Object.entries(D.l).filter(([, z]) => !z.vd && !ban.includes(z.de) && agora - z.d < MKD).sort((x, y) => y[1].d - x[1].d).slice(0, 300).map(([i, z]) => { const o = z.of.find(o => o.id == id); return { i, de: z.de, n: z.n, b: z.b, pp: z.pp, t: z.t, q: z.nm || z.q, c: z.c, v: z.v, h: agora - z.d, ...(z.em ? { em: z.em } : {}), ...(D.es?.[z.de] ? { es: [Math.round(D.es[z.de][0] / D.es[z.de][1] * 10) / 10, D.es[z.de][1]] } : {}), ...(z.le ? { le: { r: Math.max(0, z.le.f - agora), x: z.le.x || 0, v: z.le.b?.v || 0, n: z.le.b?.n || '', nb: z.le.nb || 0, mn: mkMin(z), eu: z.le.b?.id == id ? 1 : 0, p: z.le.p.includes(id) ? 1 : 0 } } : {}), no: z.of.filter(o => o.st != 2).length, ...(z.cm?.length ? { nc: z.cm.length } : {}), ...(z.cm?.length && (z.de == id || i == qi || z.cm.some(c => c.id == id)) ? { cm: z.cm.filter(c => !ban.includes(c.id)) } : {}), ...(z.rs ? { rs: z.rs.id == id ? 1 : 2, rv: z.rs.id == id || z.de == id ? z.rs.v : 0 } : {}), ...(o ? { mo: { v: o.v, st: o.st, cv: o.cv || 0 } } : {}), ...(z.de == id ? { eu: 1, of: z.of.map(o => ({ id: o.id, n: o.n, pp: o.pp, v: o.v, st: o.st, cv: o.cv || 0 })) } : {}) } }),
  e: Object.entries(D.l).filter(([, z]) => z.vd && (z.vd.id == id && !z.vd.a || z.de == id && !z.vd.s)).map(([i, z]) => ({ i, k: z.vd.id == id ? 'c' : 'v', t: z.t, q: z.nm || z.q, c: z.c, v: z.vd.v, n: z.vd.id == id ? z.n : z.vd.n })) });
// os bens que moram noutros livros (predios, stand, casas noturnas, craques): os meus e os que estao a venda
async function mkOut(st, id, ban, agora) {
  const [O, S, N, C] = [await st.get('obras', LE), await st.get('stand', LE), await st.get('noite', LE), await st.get('clubes', LE)], L = [], ve = (d, v) => d == id || v > 0 && d && !ban.includes(d);
  for (const i in O?.o || {}) { const o = O.o[i], v = o.pn ? 0 : o.pv || 0; if (ve(o.dn, v)) L.push({ x: 'ob', i, s: o.t, n: o.n, d: o.d, pp: o.pp, de: o.dn, v, val: obV(o, agora), f: o.f, ...(o.pn ? { pn: 1 } : {}) }) }
  if (S?.dn && ve(S.dn, S.pv) && (S.dn == id || agora - S.v <= SDS)) L.push({ x: 'sd', i: 'sd', s: '', n: S.n || 'Stand de ' + S.d, d: S.d, pp: S.pp, de: S.dn, v: S.pv || 0, val: SDV });
  for (const i in N?.c || {}) { const c = N.c[i]; if (ve(c.dn, c.pv || 0)) L.push({ x: 'no', i, s: c.v, n: c.n, d: c.d, pp: c.pp, de: c.dn, v: c.pv || 0, val: 0 }) }
  if (C?.p) for (const k in C.p) { const z = C.p[k]; if (z?.o == id) L.push({ x: 'cr', i: k, s: FCP[k][2], n: FCP[k][0], de: id, v: 0, val: Math.round(Math.min(z.v, fcV(FCP[k][3]) * 1.3)) }) }
  return L.sort((a, b) => (b.de == id) - (a.de == id) || b.v - a.v).slice(0, 120).map(({ de, ...z }) => de == id ? { ...z, eu: 1 } : { ...z, de });
}
async function merc(st, id, m, eu, ban, agora) {
  const a = String(m?.a || ''), i = txt(m?.i, 10), v = num(m?.v, 0, 1e10), nome = !eu?.n || PROIB.test(eu.n) || RESERV.test(eu.n) ? 'Jogador' : eu.n, b = BAIRROS.includes(eu?.b) ? eu.b : '', pp = /^[a-z]{1,3}\d?$/.test(eu?.pp) ? eu.pp : 'eu';
  let r = 'nao', av = '', ps = null; const tx = a == 'por' && m.t == 'prod' ? await ljConta(st, id, String(m.q)) : 0, em = a == 'por' && m.t == 'emp' ? await emxVe(muda, st, id, String(m.q)) : a == 'por' && m.t == 'imo' ? await imvVe(st, id, String(m.q)) : null, cb = a == 'compra' || a == 'lance' ? await emxQuantas(st, id) : 0, ci = a == 'compra' || a == 'lance' ? await imvQuantos(st, id) : 0;
  if (a == 'lista') r = 'ok'; else await muda(st, 'merc', D => {
    r = 'nao'; av = ''; ps = null; mkLimpa(D, agora);
    if (a == 'por') {
      const t = txt(m.t, 5), q = String(m.q ?? '').slice(0, 20); if (!Object.hasOwn(MKT, t) || !MKT[t].test(q) || v < 1000 || (t == 'emp' || t == 'imo') && !em) return false; const le = [1, 6, 24].includes(+m.le) ? { f: agora + m.le * 36e5, b: null, p: [], nb: 0 } : 0; const M = Object.values(D.l).filter(z => z.de == id && !z.vd), J = M.filter(z => z.t == t && z.q == q).length, j = J >= (t == 'prod' ? tx : t == 'car' ? num(m.x, 1, 8) : 1); // carros iguais: um anuncio por carro
      if (j) { r = 'ja'; return false } if (M.length >= 60 || Object.keys(D.l).length >= 1500) { r = 'cheio'; return false }
      D.q++; D.l['k' + D.q.toString(36)] = { de: id, n: nome, b, pp, t, q, c: t == 'imo' ? q : /^m?#[0-9a-f]{6}$/i.test(m.c) ? m.c : '', v, d: agora, of: [], rs: 0, ...(le ? { le } : {}), ...(em ? { nm: em.n, em: em.d } : {}) }; r = 'ok'; if (!M.some(z => agora - z.d < 6e5)) av = 'por'; return true;
    }
    if (a == 'aval') { // estrelas de quem comprou, uma vez por compra
      const w = Object.hasOwn(D.av || {}, i) ? D.av[i] : null, e = Math.round(+m.e); if (!w || w.b != id || !(e >= 1 && e <= 5)) return false; const s = (D.es ??= {})[w.s] ??= [0, 0]; s[0] += e; s[1]++; delete D.av[i]; const K = Object.keys(D.es); if (K.length > 3000) delete D.es[K[0]]; r = 'ok'; return true;
    }
    const z = Object.hasOwn(D.l, i) ? D.l[i] : null; if (!z) { r = 'foi'; return false }
    if (a == 'ok') { if (!z.vd) return false; if (z.vd.id == id) z.vd.a = 1; else if (z.de == id) z.vd.s = 1; else return false; if (z.vd.a && z.vd.s) delete D.l[i]; r = 'ok'; return true }
    if (a == 'compra' && z.vd) { r = z.vd.id == id ? 'ok' : 'foi'; if (r == 'ok' && z.vd.p) ps = [z.de, z.q, z.t]; return false }
    if (z.vd) { r = 'foi'; return false }
    if (a == 'coment') { // perguntas e comentarios no anuncio, a vista de todos
      const s = txtP(m.s, 120), C = z.cm ??= [], M = C.filter(c => c.id == id); if (!s || LIGA.test(s) || ban.includes(z.de)) return false; if (M.length && agora - M.at(-1).t < 4e3 || M.length >= 15) { r = 'calma'; return false }
      C.push({ id, n: nome, pp, s, t: agora }); z.cm = C.slice(-40); r = 'ok'; return true;
    }
    if (a == 'descom') { const c = (z.cm || []).find(c => c.id == txt(m.id, 12) && c.t == +m.t); if (!c || z.de != id && c.id != id) return false; z.cm = z.cm.filter(q => q != c); r = 'ok'; return true }
    if (z.de == id) {
      if (z.le && !z.le.x && (a != 'tira' || z.le.b && !m.g)) { r = 'leil'; return false }
      if (a == 'tira') { if (z.le?.x && !m.g) { r = 'leil'; return false } delete D.l[i]; r = 'ok'; return true }
      if (a == 'preco' && v >= 1000) { z.v = v; r = 'ok'; return true }
      if (a == 'resp' && !z.le) { const o = z.of.find(o => o.id == txt(m.id, 12)); if (!o) { r = 'foi'; return false } if (m.r == 1) { if (z.rs && z.rs.id != o.id) { r = 'res'; return false } o.st = 1; z.rs = { id: o.id, v: o.v, t: agora } } else if (m.r == 2) { o.st = 2; if (z.rs?.id == o.id) z.rs = 0 } else if (m.r == 3 && v >= 1000) { o.st = 3; o.cv = v } else return false; r = 'ok'; return true }
      return false;
    }
    if (ban.includes(z.de)) { r = 'foi'; return false }
    if (a == 'lance') {
      const e = z.le; if (!e || e.x) { r = 'foi'; return false } if (D.cal?.[id] > agora) { r = 'cal'; return false } if (z.t == 'emp' && cb >= 3 || z.t == 'imo' && ci >= 8) { r = z.t == 'imo' ? 'oito' : 'tres'; return false } if (e.b?.id == id) { r = 'top'; return false } if (v < mkMin(z)) { r = 'baixo'; return false }
      e.b = { id, n: nome, pp, v }; e.nb++; if (!e.p.includes(id)) e.p = [...e.p, id].slice(-60); if (e.f - agora < 12e4) e.f = agora + 12e4; r = 'ok'; return true;
    }
    if (z.le && !z.le.x) { r = 'leil'; return false }
    if (a == 'oferta' && v >= 1000) { if (z.rs) { r = 'res'; return false } z.of = z.of.filter(o => o.id != id); if (z.of.length >= 25) { r = 'cheio'; return false } z.of.push({ id, n: nome, pp, v, st: 0 }); r = 'ok'; return true }
    if (a == 'compra') { if (z.rs && z.rs.id != id) { r = 'res'; return false } if (z.t == 'emp' && cb >= 3 || z.t == 'imo' && ci >= 8) { r = z.t == 'imo' ? 'oito' : 'tres'; return false } const o = z.of.find(o => o.id == id), p = z.rs ? z.rs.v : o?.st == 3 ? Math.min(o.cv, z.v) : z.v; if (v != p) { r = 'preco'; return false } z.vd = { id, n: nome, v: p, t: agora, a: 0, s: 0 }; z.of = []; z.rs = 0; if (z.t == 'prod' || z.t == 'emp' || z.t == 'imo') { ps = [z.de, z.q, z.t]; z.vd.p = 1 } if (!D.ar?.[id + z.de]) (D.ar ??= {})[id + z.de] = agora, (D.av ??= {})[i] = { b: id, s: z.de, n: z.n, t: z.t, q: z.nm || z.q, d: agora }; if (z.t != 'emp') { const k = z.t + ':' + z.q, H = D.hp ??= {}, w = H[k] || []; delete H[k]; H[k] = [...w, [p, agora]].slice(-8); const K = Object.keys(H); if (K.length > 800) delete H[K[0]] } r = 'ok'; return true }
    return false;
  }, mk0);
  if (r == 'ok' && ps) { const foi = ps[2] == 'emp' ? await emxPassa(muda, st, ps[0], id, ps[1], i, v) : ps[2] == 'imo' ? await imvPassa(muda, st, ps[0], id, ps[1], i) : await ljPassa(muda, st, ps[0], id, ps[1]); await muda(st, 'merc', D => { const z = D.l[i]; if (!z?.vd?.p) return false; if (foi) delete z.vd.p; else { const H = D.hp?.[z.t + ':' + z.q]; if (H) H.pop(); if (D.av) delete D.av[i]; delete D.l[i] } return true }, mk0); if (!foi) r = 'foi' }
  const D = mkFecha(await st.get('merc', LE) || mk0(), agora), w9 = D.l[i];
  return { id, r, ...(w9?.t == 'emp' && !w9.vd ? { emv: (await emxVe(muda, st, w9.de, w9.q))?.d } : {}), ...mkVer(D, id, ban, agora, i), sn: mkSinal(D, id), xt: await mkOut(st, id, ban, agora) };
}
// FLAY PODCAST: sextas as 20h (hora de Luanda). As pessoas inscrevem-se, o dono escolhe quem vai e da os premios (ate 100 milhoes a cada um)
const FPM = 1e8, fp0 = () => ({ ed: '', l: {}, sel: {}, vt: {}, pr: {}, m: [], ab: 0, fe: '', ld: null });
const fpT = agora => { const a = new Date(agora + 36e5), d = a.getUTCDay(), f = (5 - d + 7) % 7; return { ed: dia(agora + f * DIA), hj: d == 5, no: d == 5 && a.getUTCHours() == 20 } };
const fpVivo = (D, agora) => { const T = fpT(agora); return !!D && !(D.fm && D.ed == T.ed && (agora >= D.fm || D.rb?.f == 9 && agora > D.rb.t + 6000)) && (D.ab > agora || T.no && D.fe != T.ed) };
const fpVira = (D, agora) => { const T = fpT(agora); if (D.ed == T.ed) return; if (D.ed) { for (const i in D.sel) delete D.l[i]; Object.assign(D, { sel: {}, vt: {}, pr: {}, m: [], ab: 0, fe: '', ld: null }); delete D.rb; delete D.dn; delete D.fg } delete D.fm; D.ed = T.ed };
// acabar mais cedo com despedida: o apresentador diz adeus, da os premios prometidos e fecha
const fpAdeus = (D, agora) => { D.fm = agora + 6e4; D.rb.c = ''; fpCala(D); D.rb.f = 8; D.rb.t = 0; delete D.rb.pd; delete D.rb.rp };
// quem joga mesmo: minutos dos ultimos dias contados aqui no servidor, e idade da conta para doar
const fpFiel = async (st, agora) => { const lim = dia(agora - 6 * DIA), H = (await st.get('horas', LE))?.l || {}, L = await st.get('livro', LE) || {}; return (i, idade = 0) => { const m = Object.entries(H[i]?.d || {}).reduce((a, [k, v]) => k >= lim ? a + v : a, 0); return m >= 10 && L[i] && agora - L[i].p0 >= idade ? m : 0 } };
// se o programa fechou sem o adeus, o que foi prometido a quem comentou entrega-se na mesma, uma so vez
const fpDeve = async (st, D0, ban, agora) => { const T = fpT(agora); if (!D0 || D0.ed != T.ed || D0.au === 0 || fpVivo(D0, agora) || !D0.rb || D0.rb.f == 9) return; const fiel = await fpFiel(st, agora); let C = []; await muda(st, 'flay', D => { C = []; if (D.ed != T.ed || fpVivo(D, agora) || !D.rb || D.rb.f == 9) return false; D.rb.f = 9; D.rb.tr = []; D.rb.ut = null; for (const q of fpOferta(D.rb, ban, fiel)) C.push({ p: q, x: 'PRD#' + JSON.stringify({ t: 'din', v: D.rb.bo || 2e6 }) }); return true }, fp0); await fpCartas(st, C, agora) };
// o apresentador automatico da um passo, se for altura disso; entrega os premios que prometeu
const fpCartas = async (st, L, agora) => { if (L.length) await entrega(st, 'gestor', { n: 'Na Banda', b: '', pp: 'logo', erros: [], ca: L.map((q, i) => ({ pa: q.p, x: q.x, c: 'fp' + agora + i, g: 1 })) }, true, agora) };
// o estudio de voz do programa: todos ouvem, so fala quem esta no palco, quem lidera e a visita especial
export const FPV = { v: 0, c: '', f: new Set(), t: new Map() };
const fpVoz = (D, agora, ban = []) => { const v = fpVivo(D || fp0(), agora) ? 1 : 0, c0 = [...FPV.f].join(); FPV.v = v; FPV.c = v && D?.au !== 0 && D?.rb?.c || ''; FPV.f = new Set(v ? [D?.rb?.c, D?.ld?.ok ? D.ld.id : '', D?.fg?.id, ...(D?.au === 0 ? Object.keys(D.sel) : [])].filter(i => i && !ban.includes(i)) : []); if ([...FPV.f].join() != c0) FPV.muda?.() };
const fpVe = new Map(); // quem esta a ver o programa agora
const fpPasso = async (st, ban, agora, fg) => { const D0 = await st.get('flay', LE); await fpDeve(st, D0, ban, agora); if (!fpVivo(D0 || fp0(), agora) || D0?.au === 0 || D0?.rb?.f == 9 || !fg && D0?.rb && agora - D0.rb.t < (FPV.ce?.pronto ? 4000 : 7000)) return; const fiel = await fpFiel(st, agora), A = await st.get('flapoio', LE), ap = {}; for (const k in A?.l || {}) ap[k] = Object.keys(A.l[k].v || {}).filter(i => !ban.includes(i) && fiel(i)).length; let C = [];
  await muda(st, 'flay', D => { C = []; fpVira(D, agora); if (!fpVivo(D, agora)) return false; const h = agora + 36e5, fim = D.fm ? D.fm - agora : Math.max(D.ab - agora || 0, new Date(h).getUTCDay() == 5 && new Date(h).getUTCHours() == 20 ? 36e5 - h % 36e5 : 0); let x = false; if (fg && !D.sel[fg.id] && D.fg?.id != fg.id) { D.fg = fg; x = true } return fpRobo(D, agora, { fiel, ban, ap, cartas: C, fimEm: fim, voz: FPV.t.get(D.rb?.c) || 0, ia: FPV.ce?.pronto ? 1 : 0, ouvindo: FPV.ce?.ouvindo ? 1 : 0 }) || x }, fp0); if (FPV.ce && (await st.get('flay', LE))?.rb?.pd) FPV.ce.vai(); fpVoz(await st.get('flay', LE), agora, ban); await fpCartas(st, C, agora) };
// quem joga mais: so o dono ve esta lista, para convidar quem vai liderar o programa
const fpTop = async (st, ban, agora) => { const lim = dia(agora - 6 * DIA); return Object.entries((await st.get('horas', LE))?.l || {}).filter(([i, q]) => !ban.includes(i) && q.n && !PROIB.test(q.n) && !RESERV.test(q.n)).map(([i, q]) => ({ id: i, n: q.n, b: q.b, pp: q.pp, m: Object.entries(q.d).reduce((a, [k, v]) => k >= lim ? a + v : a, 0) })).filter(q => q.m >= 10).sort((x, y) => y.m - x.m).slice(0, 5) };
// a banda apoia, reage e comenta quem se candidatou: um apoio e uma reacao por pessoa
const fa0 = () => ({ l: {} }), FEM = /^(?=.*\p{Extended_Pictographic})[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]{1,12}$/u;
const fpSoc = (A, i, id, ban, tudo) => { const z = A?.l[i] || {}, R = {}, m = (z.m || []).filter(q => !ban.includes(q.id)); for (const k in z.r || {}) if (!ban.includes(k)) R[z.r[k]] = (R[z.r[k]] || 0) + 1; return { ap: Object.keys(z.v || {}).filter(k => !ban.includes(k)).length, ma: z.v?.[id] ? 1 : 0, rx: Object.entries(R).sort((x, y) => y[1] - x[1]).slice(0, 12), mr: z.r?.[id] || '', nc: m.length, ...(tudo ? { cm: m.map(q => ({ ...q, k: q.pp == 'logo' ? 2 : q.id == i ? 1 : 0 })) } : {}) } };
// cada apoio leva um codigo: repetido nao conta duas vezes, e um que foi anulado (o dinheiro ja voltou) nunca mais entra. Ficam os ultimos 8 de cada pessoa, 60 dias, ate 2000 pessoas
const fpCod = (D, id, cd, ok, agora) => { const F = D.df ??= {}; for (const i in F) if (agora - F[i].at(-1)[1] > 60 * DIA) delete F[i]; (F[id] = (F[id] || []).slice(-7)).push([cd, agora, ok]); const K = Object.keys(F); if (K.length > 2000) K.sort((x, y) => F[x].at(-1)[1] - F[y].at(-1)[1]).slice(0, K.length - 2000).forEach(i => delete F[i]) };
async function flay(st, id, m, eu, ban, chefe, agora) {
  const cd = typeof m?.cd == 'string' && /^[a-z0-9]{8,20}$/.test(m.cd) ? m.cd : '';
  if (m?.a == 'doav') { let r = 'nao'; if (cd) { const w = await muda(st, 'flay', D => { const q = D.df?.[id]?.find(z => z[0] == cd); r = q?.[2] ? 'ok' : 'volta'; if (q) return false; fpCod(D, id, cd, 0, agora); return true }, fp0); if (!w.ok) r = 'nao' } return { id, r, s: [], m: [] } }
  const a = String(m?.a || ''), p = txt(m?.id, 12), v = num(m?.v, 0, FPM), limpo = eu?.n && !PROIB.test(eu.n) && !RESERV.test(eu.n), nome = chefe ? 'Apresentador' : limpo ? eu.n : 'Jogador', b = BAIRROS.includes(eu?.b) ? eu.b : '', pp = /^[a-z]{1,3}\d?$/.test(eu?.pp) ? eu.pp : 'eu';
  let r = 'nao', carta = null, diz = '', lid = false, CT = []; const fiel = a == 'doa' ? await fpFiel(st, agora) : null, esp = limpo ? eu.n : 'Convidado especial'; await fpPasso(st, ban, agora, chefe ? { id, n: esp, b, pp } : null); const top = chefe ? await fpTop(st, ban, agora) : [];
  if (/^(apoia|reage|comenta|tirac)$/.test(a)) {
    const D = await st.get('flay', LE); if ((D?.l[p] || D?.sel[p]) && !ban.includes(p)) await muda(st, 'flapoio', A => {
      r = 'nao'; const z = Object.hasOwn(A.l, p) ? A.l[p] : { v: {}, r: {}, m: [] };
      if (a == 'apoia') { if (p == id || chefe) return false; if (z.v[id]) delete z.v[id]; else z.v[id] = 1 }
      else if (a == 'reage') { const x = String(m.x || ''); if (x && !FEM.test(x) || x.includes('🖕')) return false; if (!x || z.r[id] == x) delete z.r[id]; else z.r[id] = x }
      else if (a == 'comenta') { const s = txt(m.s, 140).trim(), M = z.m.filter(q => q.id == id); if (!s || !chefe && LIGA.test(s)) return false; if (M.length && agora - M.at(-1).t < 2000) { r = 'calma'; return false } z.m.push({ c: sha(id + agora).slice(0, 8), id, n: nome, pp: chefe ? 'logo' : pp, s, t: agora }); z.m = z.m.slice(-40) }
      else { const q = z.m.find(q => q.c == txt(m.c, 8)); if (!q || !(chefe || q.id == id || p == id)) return false; z.m = z.m.filter(x => x != q) }
      A.l[p] = z; for (const k in A.l) if (!D.l[k] && !D.sel[k] && k != p) delete A.l[k]; r = 'ok'; return true
    }, fa0);
  } else if (a == 'ver') r = 'ok'; else { const w = await muda(st, 'flay', D => {
    r = 'nao'; carta = null; diz = ''; CT = []; fpVira(D, agora); const vivo = fpVivo(D, agora); lid = D.ld?.id == id && !!D.ld.ok;
    if (a == 'entra') { const h = txt(m.h, 200).trim(); if (chefe || h.length < 3 || LIGA.test(h)) return false; if (!D.l[id] && Object.keys(D.l).length >= 500) { r = 'cheio'; return false } D.l[id] = { n: nome, b, pp, h, t: D.l[id]?.t || agora, p: 1 }; if (D.sel[id]) Object.assign(D.sel[id], { n: nome, b, pp, h }); r = 'ok'; return true }
    if (a == 'sai') { fpSai(D, id); delete D.l[id]; delete D.sel[id]; r = 'ok'; return true }
    if (a == 'msg') { const s = txtP(m.s, 140), M = D.m.filter(z => z.id == id); if (!vivo) { r = 'fim'; return false } if (!s || !chefe && LIGA.test(s)) return false; if (M.length && agora - M.at(-1).t < 1500) { r = 'calma'; return false } const au = D.au !== 0; if (au) { const R = fpRb(D); R.cm[id] = 1; if (R.c == id) R.ut = { s, t: agora } } D.m.push({ id, n: chefe && au ? esp : nome, pp: chefe && !au ? 'logo' : pp, s, t: agora, k: chefe ? au ? 1 : 2 : lid ? 3 : D.sel[id] ? 1 : 0 }); D.m = D.m.slice(-90); r = 'ok'; return true }
    if (a == 'doa') { const q = cd && D.df?.[id]?.find(z => z[0] == cd); if (q) { r = q[2] ? 'ok' : 'nao'; return false } if (!vivo) { r = 'fim'; return false } if (ban.includes(p)) return false; if (!chefe && !fiel(id, DIA)) { r = 'novo'; return false } r = fpDoa(D, id, chefe ? esp : nome, p, v, agora, CT); if (r == 'ok') { (D.dn.n ??= {})[id] = chefe ? esp : nome; (D.dn.q ??= {})[id] = pp; if (cd) fpCod(D, id, cd, 1, agora) } return r == 'ok' }
    if (a == 'desce') { const R = D.rb; if (!vivo || R?.c != id) return false; fpSai(D, id); fpDiz(D, '@' + nome + ' prefere contar noutro dia. Palmas na mesma! 👏 Quem é o próximo?', agora); r = 'ok'; return true }
    if (chefe && a == 'auto') { fpCala(D); D.au = D.au === 0 ? 1 : 0; r = 'ok'; return true }
    if (a == 'vota') { if (!vivo || !Object.hasOwn(D.sel, p) || p == id) return false; D.vt[id] = p; r = 'ok'; return true }
    if (a == 'lidsim' || a == 'lidnao') { if (D.ld?.id != id) return false; if (a == 'lidnao') D.ld = { ...D.ld, ok: 0, nao: 1 }; else { if (!D.ld.ok) diz = '🎙️ @' + D.ld.n + ' vai liderar o FLAY PodCast na sexta-feira, às 20h!'; D.ld = { ...D.ld, ok: 1, nao: 0 } } r = 'ok'; return true }
    if (chefe && a == 'convida') { const z = top.find(q => q.id == p); if (!z) return false; if (D.ld?.id == p && !D.ld.nao) { r = 'ok'; return false } D.ld = { id: p, n: z.n, b: z.b, pp: z.pp, ok: 0, t: agora }; carta = '🎙️ É das pessoas que mais jogam o Na Banda! Fica aqui o convite para liderar o FLAY PodCast na sexta-feira, às 20h. Abra o Menu, toque em FLAY PodCast e responda ao convite.'; r = 'ok'; return true }
    if (chefe && a == 'desconvida') { D.ld = null; r = 'ok'; return true }
    if (!chefe && !(lid && (a == 'escolhe' || a == 'fecha' && vivo))) return false; // o lider escolhe quem fala e termina; os premios sao so do dono
    if (a == 'escolhe') { const z = D.l[p]; if (!z || ban.includes(p)) return false; if (!D.sel[p]) { if (Object.keys(D.sel).length >= 12) { r = 'cheio'; return false } D.sel[p] = { n: z.n, b: z.b, pp: z.pp, h: z.h }; if (D.rb) delete D.rb.fe[p]; carta = '🎙️ Parabéns! Foi escolha do FLAY PodCast. Esteja no jogo na sexta-feira, às 20h, e conte a sua história a toda a banda. Pode ganhar até 100 milhões!' } r = 'ok'; return true }
    if (a == 'tira') { if (vivo) { fpSai(D, p, 1); delete D.l[p] } delete D.sel[p]; r = 'ok'; return true }
    if (a == 'premio') { const z = D.sel[p], ja = D.pr[p] || 0; if (!z || v < 1000) return false; if (ja + v > FPM) { r = 'max'; return false } D.pr[p] = ja + v; carta = 'PRD#' + JSON.stringify({ t: 'din', v }); diz = '🎙️ @' + z.n + ' ganhou ' + String(v).replace(/\B(?=(\d{3})+$)/g, '.') + ' Kz no FLAY PodCast!'; r = 'ok'; return true }
    if (a == 'abre') { D.ab = agora + 36e5; D.fe = ''; D.fm = 0; delete D.rb; diz = '🎙️ O FLAY PodCast está no ar! Entrem no Menu e venham ver.'; r = 'ok'; return true }
    if (a == 'fecha') { if (vivo && !D.fm && D.au !== 0 && D.rb && D.rb.f < 8) { fpAdeus(D, agora); r = 'ok'; return true } fpCala(D); D.ab = 0; D.fe = fpT(agora).ed; r = 'ok'; return true }
    return false;
  }, fp0); if (!w.ok) { r = 'nao'; carta = null; CT = [] } }
  if (r == 'ok' && carta) await entrega(st, 'gestor', { n: 'Na Banda', b: '', pp: 'logo', erros: [], ca: [{ pa: p, x: carta, c: 'fp' + agora, g: 1 }] }, true, agora);
  if (r == 'ok') await fpCartas(st, CT, agora);
  if (a == 'sai' && r == 'ok') await muda(st, 'flapoio', A => A.l[id] ? delete A.l[id] : false, fa0);
  const A = await st.get('flapoio', LE), ab = txt(m?.o, 12), soc = i => fpSoc(A, i, id, ban, i == ab); const D = await st.get('flay', LE) || fp0(); fpVira(D, agora); fpVoz(D, agora, ban); const vt = {}; for (const k in D.vt) vt[D.vt[k]] = (vt[D.vt[k]] || 0) + 1;
  const ld = D.ld && !ban.includes(D.ld.id) && (chefe || D.ld.ok || D.ld.id == id && !D.ld.nao) ? { ...D.ld, ...(chefe ? {} : { nao: 0 }) } : null;
  fpVe.set(id, agora); if (fpVe.size > 3000) fpVe.clear(); let pu = 0; for (const [k, t] of fpVe) agora - t < 2e4 ? pu++ : fpVe.delete(k);
  return { id, r, ld, pu, mt: fpMeta(D), dd: Object.entries(D.dn?.d || {}).filter(([i]) => !ban.includes(i)).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([i, v]) => [D.dn.n?.[i] || 'Jogador', v, D.dn.q?.[i] || 'eu', i]), ...(chefe ? { top } : {}), au: D.au === 0 ? 0 : 1, fg: D.fg && !D.sel[D.fg.id] && !ban.includes(D.fg.id) ? { ...D.fg, dn: D.dn?.p[D.fg.id] || 0 } : null, ed: D.ed, v: fpVivo(D, agora) ? 1 : 0, eu: D.sel[id] ? 2 : D.l[id] ? 1 : 0, h: D.l[id]?.h || '', n: Object.keys(D.l).length, s: Object.entries(D.sel).filter(([i]) => !ban.includes(i)).map(([i, z]) => ({ id: i, ...z, ...soc(i), vt: vt[i] || 0, pr: D.pr[i] || 0, dn: D.dn?.p[i] || 0, at: D.rb?.c == i ? 1 : 0 })), mv: D.vt[id] || '', m: D.m.filter(z => !ban.includes(z.id)), l: Object.entries(D.l).filter(([i]) => !D.sel[i] && !ban.includes(i)).map(q => [...q, soc(q[0])]).sort((x, y) => y[2].ap - x[2].ap || x[1].t - y[1].t).slice(0, chefe ? 500 : 120).map(([i, z, q]) => ({ id: i, ...z, ...q, h: chefe || z.p || i == id ? z.h : '' })) };
}
// TV BANDA: anuncios pagos das lojas dos jogadores. Um anuncio por loja; acaba sozinho
const tv0 = () => ({ l: {} }), tvVivos = (D, ban, agora) => Object.entries(D?.l || {}).filter(([i, z]) => z.a > agora && !ban.includes(i));
async function tvb(st, id, m, eu, ban, agora) {
  const a = String(m?.a || ''), i = txt(m?.id, 12); let r = 'nao';
  if (a == 'poe') await muda(st, 'tvb', D => {
    r = 'nao'; const s = txt(m.s, 60).trim(), l = txt(m.l, 20).trim(), p = (Array.isArray(m.p) ? m.p : []).slice(0, 3).filter(q => Array.isArray(q) && /^[a-z]{2,5}$/.test(q[0])).map(q => [q[0], num(q[1], 1, 1e9)]), mn = [20, 45, 90].includes(m.m) ? m.m : 20;
    if (!s || !p.length || LIGA.test(s) || PROIB.test(s)) { r = 'texto'; return false }
    for (const k in D.l) if (D.l[k].a < agora) delete D.l[k]; if (!D.l[id] && Object.keys(D.l).length >= 80) { r = 'cheio'; return false }
    const limpo = x => x && !PROIB.test(x) && !RESERV.test(x); D.l[id] = { n: limpo(eu.n) ? eu.n : 'Jogador', l: limpo(l) ? l : 'Loja', pp: /^[a-z]{1,3}\d?$/.test(eu.pp) ? eu.pp : 'eu', s, p, t: agora, a: agora + mn * 6e4, m: mn, v: 0 }; r = 'ok'; return true
  }, tv0);
  else if (a == 'viu') { if (i != id) await muda(st, 'tvb', D => { if (!Object.hasOwn(D.l, i)) return false; D.l[i].v++; return true }, tv0); r = 'ok' } else r = 'ok';
  const D = await st.get('tvb', LE); return { id, r, l: tvVivos(D, ban, agora).sort((x, y) => y[1].m - x[1].m || y[1].t - x[1].t).slice(0, 40).map(([i, z]) => ({ id: i, ...z })) };
}
const tvAgora = (D, ban, agora) => { const L = tvVivos(D, ban, agora); if (!L.length) return null; const [i, z] = L[Math.floor(agora / 3e4) % L.length], p = z.p[Math.floor(agora / 3e4 / L.length) % z.p.length]; return [L.length, i, z.l, p[0], p[1], z.s] };
// ENCOMENDAS: lojas de tecnologia pedem produtos la fora; quem la esta compra e envia. c = custo de um, la
const IMT = { tel: 6e4, pc: 25e4, tv: 18e4, jogo: 2e5, som: 4e4, drone: 15e4, rh: 3e4, rm: 35e3, ten: 45e3, tab: 110000, rel: 70000, aus: 25000, cam: 320000, imp: 90000, car: 8000, pow: 15000, rou: 55000, com: 650000, mic: 60000, fri: 280000, fog: 160000, lav: 240000, ven: 18000, ac: 260000, ger: 380000, sol: 420000, sof: 300000, cma: 270000, lam: 12000, fat: 180000, noi: 450000, pan: 20000, bon: 8000, ocu: 15000, mal: 90000, moc: 25000, sal: 50000, bot: 70000, chi: 4000, beb: 18000, per: 40000, maq: 22000, cab: 85000, joi: 350000, luz: 950000, bol: 12000, chu: 55000, bic: 140000, tro: 190000, gin: 80000, gui: 130000, tec: 220000, bri: 10000, liv: 6000, pne: 75000, fer: 50000, bar: 1200000 }, IMP = ['br', 'us', 'fr', 'ca'], im0 = () => ({ l: {} });
const imLimpa = (D, agora) => { for (const i in D.l) { const z = D.l[i]; if (z.ac ? agora - z.ac.t > 60 * DIA : agora - z.d > 7 * DIA) delete D.l[i] } };
const imVer = (D, id, pa, ban) => { const l = [], me = [], e = []; for (const i in D.l) { const z = D.l[i], b = { i, n: z.n, b: z.b, pp: z.pp, de: z.de, l: z.l, t: z.t, q: z.q, v: z.v, pa: z.pa }; if (z.ac) { if (z.de == id && !z.ac.a) e.push({ ...b, k: 'dono', v: z.ac.v, qm: z.ac.n }); if (z.ac.id == id && !z.ac.s) e.push({ ...b, k: 'envia', v: z.ac.v }) } else if (z.de == id) me.push({ ...b, of: z.of }); else if (z.pa == pa && !ban.includes(z.de)) { const o = z.of.find(o => o.id == id); l.push({ ...b, ...(o ? { mo: o.v } : {}) }) } } return { me, e, l: l.sort((x, y) => y.v - x.v).slice(0, 40) } };
const imSinal = (D, id, pa) => { let s = ''; for (const i in D?.l || {}) { const z = D.l[i]; if (z.ac) { if (z.de == id && !z.ac.a || z.ac.id == id && !z.ac.s) s += 'a' + i } else if (z.de == id) s += z.of.map(o => 'o' + i + o.id.slice(0, 4) + o.v).join(''); else if (z.pa == pa) s += 'n' + i } return s ? sha(s).slice(0, 8) : '' };
async function impo(st, id, m, eu, ban, pa, agora) {
  const a = String(m?.a || ''), i = txt(m?.i, 12), v = num(m?.v, 0, 1e10), mau = x => PROIB.test(x) || RESERV.test(x), nome = !eu?.n || mau(eu.n) ? 'Jogador' : eu.n, b = BAIRROS.includes(eu?.b) ? eu.b : '', pp = /^[a-z]{1,3}\d?$/.test(eu?.pp) ? eu.pp : 'eu'; let r = 'nao';
  if (a == 'lista') r = 'ok'; else await muda(st, 'imp', D => {
    r = 'nao'; imLimpa(D, agora); const z = Object.hasOwn(D.l, i) ? D.l[i] : null;
    if (a == 'por') { const t = txt(m.t, 5), q = num(m.q, 1, 50), lj = txt(m.l, 20); if (z) { r = z.de == id ? 'ok' : 'nao'; return false } if (!/^[a-z0-9]{8,12}$/.test(i) || !Object.hasOwn(IMT, t) || !IMP.includes(m.pa)) return false; const c = IMT[t] * q; if (v < c * 1.05 || v > c * 3) { r = 'preco'; return false } const M = Object.values(D.l).filter(z => z.de == id && !z.ac); if (M.length >= 5 || Object.keys(D.l).length >= 800) { r = 'cheio'; return false } D.l[i] = { de: id, n: nome, b, pp, l: !lj || mau(lj) ? 'Loja de tecnologia' : lj, t, q, v, pa: m.pa, d: agora, of: [], ac: 0 }; r = 'ok'; return true }
    if (!z) { r = 'foi'; return false }
    if (a == 'ok') { if (!z.ac) return false; if (z.de == id) z.ac.a = 1; else if (z.ac.id == id) z.ac.s = 1; else return false; if (z.ac.a && z.ac.s) delete D.l[i]; r = 'ok'; return true }
    if (z.ac) { r = z.ac.id == id ? 'ok' : 'foi'; return false }
    if (z.de == id) { if (a == 'tira') { delete D.l[i]; r = 'ok'; return true } const o = z.of.find(o => o.id == txt(m.id, 12)); if (!o) { r = 'foi'; return false } if (a == 'sim') { if (v != o.v) { r = 'preco'; return false } z.ac = { id: o.id, n: o.n, v: o.v, t: agora, a: 0, s: 0 }; z.of = []; r = 'ok'; return true } if (a == 'nao') { z.of = z.of.filter(q => q != o); r = 'ok'; return true } return false }
    if (ban.includes(z.de)) { r = 'foi'; return false } if (z.pa != pa) { r = 'longe'; return false }
    if (a == 'aceita') { if (v != z.v) { r = 'preco'; return false } z.ac = { id, n: nome, v: z.v, t: agora, a: 0, s: 0 }; z.of = []; r = 'ok'; return true }
    if (a == 'sobe') { if (v <= z.v || v > IMT[z.t] * z.q * 3) { r = 'preco'; return false } z.of = z.of.filter(o => o.id != id); if (z.of.length >= 20) { r = 'cheio'; return false } z.of.push({ id, n: nome, pp, v }); r = 'ok'; return true }
    return false
  }, im0);
  const D = await st.get('imp', LE) || im0(); return { id, r, ...imVer(D, id, pa, ban), si: imSinal(D, id, pa) };
}
// a pedido do dono: os 100 milhoes que o MB (Kilamba) perdeu do esconderijo. Uma so vez, so para quem ja jogava antes desta hora
async function mbDeu(st, id, eu, agora) {
  if (agora > Date.UTC(2027, 0, 14) || !eu || eu.p0 > Date.UTC(2026, 11, 30, 11, 40) || !/^mb$/i.test(String(eu.n || '').trim()) || eu.b != 'Kilamba') return;
  let vai = false; await muda(st, 'devol', D => { vai = !D.mb; if (!vai) return false; D.mb = [id, agora]; return true }, () => ({ n: {}, u: {} }));
  if (vai) await entrega(st, 'gestor', { n: 'Na Banda', b: '', pp: 'logo', erros: [], ca: [{ pa: id, x: 'PRD#' + JSON.stringify({ t: 'din', v: 1e8 }), c: 'mb1', g: 1 }] }, true, agora);
}
// QUARTEL DOS KALUNGA: organizacoes ficticias criadas pelos jogadores. Dinheiro, zonas e pessoas so existem dentro do jogo
const GZ = [['cais', 28], ['merc', 34], ['roda', 40], ['linha', 48], ['fabr', 62], ['salin', 74], ['esta', 90], ['ilha', 112], ['mina', 140], ['aero', 170], ['torre', 215], ['palac', 290]], GF = { f1: 'Os Sombras', f2: 'Irmandade do Cais', f3: 'Clã da Noite' },
  GA = [[15e4, 6], [4e5, 14], [1e6, 30], [5e6, 120]], GB = [0, 1e6, 5e6, 25e6, 1e8], GP = { chefe: 'x', braco: 'cdrmabep', cmd: 'ba', fin: 'ce', inf: '', ter: 'a', seg: '', rec: '' }, GH = 36e5,
  GN = ['Zeca Sombra', 'Kiame', 'Dona Fuba', 'Tito Navalha', 'Mingota', 'Bala Lenta', 'Nando Cinza', 'Joana Fumo', 'Kito Relógio', 'Velho Matos', 'Preta Lua', 'Sabalo', 'Dedé Muralha', 'Lurdes Gelo', 'Pepetinho', 'Jorge Trovão', 'Tia Sete', 'Mudo', 'Quim Escada', 'Nela Faísca'], GPP = ['h1', 'h3', 'm3', 'h4', 'm1', 'h2', 'h3', 'm4', 'h1', 'h4', 'm2', 'h2', 'h4', 'm3', 'h1', 'h3', 'm4', 'h2', 'h1', 'm1'];
const gg0 = () => ({ g: {}, u: {}, cv: {}, at: {}, n: 0, j: [], t: Object.fromEntries(GZ.map(([k, d], i) => [k, { g: ['', 'f1', '', 'f2', 'f3', 'f1', '', 'f2', 'f3', 'f1', 'f2', 'f3'][i], d }])) });
const gR = (a, b) => a + Math.random() * (b - a), gNo = (D, k) => GF[k] || D.g[k]?.n || 'ninguém', gPot = g => Math.round(15 + g.b * 20 + g.ar + g.f.reduce((s, f) => s + (f.c + f.i) * .16 * (f.r == 'cmd' ? 2 : 1), 0) + Object.keys(g.m).length * 15), gZo = (D, k) => Object.keys(D.t).filter(z => D.t[z].g == k),
  gSal = g => Math.round(g.f.reduce((s, f) => s + 1e4 + (f.i + f.c) * 200, 0) * (g.f.some(f => f.r == 'fin') ? .8 : 1) + g.b * 2e4), gJ = (D, agora, x) => { D.j.push([agora, x]); D.j = D.j.slice(-40) }, gDef = (D, k) => { const z = D.t[k], g = D.g[z.g]; return z.d + (g ? gPot(g) * .35 + (g.f.some(f => f.r == 'seg') ? 15 : 0) + g.al.reduce((s, q) => s + (D.g[q] ? gPot(D.g[q]) * .06 : 0), 0) : 0) };
const gCand = (gid, agora) => { let s = parseInt(sha('gc' + gid + Math.floor(agora / 216e5)).slice(0, 8), 16); const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, L = []; while (L.length < 4) { const i = r() * GN.length | 0; if (L.some(z => z.x == i)) continue; const q = () => 25 + (r() * 70 | 0); const f = { x: i, n: GN[i], p: GPP[i], i: q(), c: q(), l: 45 + (r() * 45 | 0), a: q() }; f.v = Math.round((f.i + f.c + f.l) * 900 / 1e3) * 1e3; L.push(f) } return L };
// acerta tudo o que passou enquanto ninguem olhava
function gVira(D, agora, on) {
  let mu = false;
  for (const k in D.t) { const z = D.t[k], q = z.q; if (!q || q.t > agora) continue; const at = D.g[q.g], de = D.g[z.g]; delete z.q; mu = true; const A = q.f + (q.p || 0), B = gDef(D, k) * q.r + (q.e || 0), va = A > B; gFim(D, k, q.g, va, agora) }
  for (const i in D.g) { const g = D.g[i]; let n = 0; while (agora - g.dp > 24 * GH && n++ < 30) { mu = true; g.dp += 24 * GH; const s = gSal(g); if (g.cx >= s) g.cx -= s; else { for (const f of g.f) f.l -= 14; if (n < 2) g.av = 'sal' } }
    const zs = gZo(D, i).length, h = Math.min(24, (agora - g.tr) / GH); if (h > .05 && zs) { g.cx += Math.round(h * zs * 25e3 * (1 + g.b * .15)); g.tr = agora; mu = true } else if (!zs) g.tr = agora;
    for (const f of [...g.f]) if (f.l < 18) { const v = Math.round(g.cx * gR(.04, .1)); g.cx -= v; g.f.splice(g.f.indexOf(f), 1); g.av = 'tr:' + f.n + ':' + v; gJ(D, agora, f.n + ' (personagem) abandonou "' + g.n + '" e levou dinheiro da caixa.'); mu = true } }
  for (const i in D.as || {}) if (agora - D.as[i].t > 24e5) { delete D.as[i]; mu = true }
  for (const i in D.at) if (agora - D.at[i].t > 9e5 && agora - (D.at[i].u || 0) > 18e5) { delete D.at[i]; mu = true }
  return mu;
}
function gFim(D, k, gk, va, agora) {
  const z = D.t[k], de = D.g[z.g], at = D.g[gk], v0 = z.g;
  if (va) { z.g = gk; z.d = at ? 18 + at.b * 10 : 60; z.pr = agora + 2 * GH; if (at) { at.inf += 6; at.rs += 8; if (de) { const v = Math.round(de.cx * .06); de.cx -= v; at.cx += v } } if (de) { de.inf = Math.max(0, de.inf - 5); de.av = 'pz:' + k; for (const f of de.f) f.l -= 3 } gJ(D, agora, '"' + gNo(D, gk) + '" conquistou %' + k + '%' + (v0 ? ' a "' + gNo(D, v0) + '"' : '') + '.') }
  else { if (at) { at.inf = Math.max(0, at.inf - 2); at.ar = Math.max(0, at.ar - 3); if (at.f.length && Math.random() < .25) { const f = at.f[Math.random() * at.f.length | 0]; f.pr = agora + 2 * GH; gJ(D, agora, f.n + ' (personagem), de "' + at.n + '", foi capturado em %' + k + '%.') } } if (de) { de.rs += 6; de.av = 'gz:' + k } gJ(D, agora, 'Ataque falhado: "' + gNo(D, gk) + '" recuou em %' + k + '%.') }
}
const GEV = { bra: ['caça', 'espera', 'paga'], det: ['paga', 'larga', 'foge'], gue: ['ataca', 'fala', 'ri'], ali: ['corta', 'finge', 'pergunta'], rou: ['perdoa', 'expulsa', 'segue'], inf: ['paga', 'ouve', 'nega'], mor: ['funeral', 'vinga', 'cala'], pol: ['para', 'suja', 'queima'], com: ['promove', 'enfrenta', 'afasta'], org: ['conversa', 'espia', 'ignora'], ini: ['abraça', 'fecha', 'segue'], mil: ['aceita', 'recusa', 'negoceia'] };
function gDec(g, e, o) { // consequencias escondidas: uma parte e sorte, outra e o feitio das pessoas
  const f = g.f.find(q => q.x == e.x), s = Math.random(), r = { t: 0, cx: 0, l: 0, inf: 0, ps: 0 }, bom = s < .5 + (f ? (f.l - 50) / 200 : 0) + (g.f.some(q => q.r == 'inf') ? .1 : 0), i = GEV[e.k].indexOf(o), pc = p => Math.round(g.cx * p);
  const T = { bra: [[-pc(.02), 6, 3], [-pc(.05), 0, 0], [pc(-.06), 8, 1]], det: [[-pc(.05), 12, 0], [0, -14, -3], [0, 6, 4]], gue: [[0, 5, 6], [-pc(.03), 2, 2], [0, 3, -2]], ali: [[0, 2, -2], [pc(.02), 3, 4], [0, 1, 1]], rou: [[-pc(.03), 9, 1], [0, -4, 3], [pc(.02), 2, 2]], inf: [[-pc(.03), 3, 3], [0, 2, 2], [0, 0, -1]], mor: [[-pc(.03), 14, 4], [-pc(.02), 6, 6], [0, -10, -4]], pol: [[-pc(.01), 2, -1], [-pc(.04), 0, 2], [-pc(.02), 0, 0]], com: [[0, 8, 2], [0, 4, 5], [0, -6, 0]], org: [[0, 2, 4], [-pc(.01), 2, 3], [0, 0, -3]], ini: [[0, 5, 5], [0, 1, 0], [-pc(.01), 3, 3]], mil: [[pc(.12) + 2e5, 2, 4], [0, 3, 2], [pc(.06) + 1e5, 2, 5]] }[e.k][i];
  r.b = bom ? 1 : 0; r.cx = bom ? Math.max(T[0], Math.round(T[0] / 2)) : Math.min(0, T[0]) - pc(e.k == 'mil' && !i ? .15 : .03); r.l = bom ? T[1] : -Math.abs(T[1]) - 2; r.inf = bom ? T[2] : -Math.abs(T[2]); r.ps = !bom && ['det', 'pol', 'gue', 'mil'].includes(e.k) ? 15 : 0;
  g.cx = Math.max(0, g.cx + r.cx); g.inf = Math.max(0, g.inf + r.inf); for (const q of g.f) q.l = Math.max(5, Math.min(100, q.l + r.l)); if (f && (e.k == 'rou' && i == 1 || !bom && ['bra', 'com'].includes(e.k) || e.k == 'mor')) { g.f.splice(g.f.indexOf(f), 1); r.fo = f.n } if (f && e.k == 'com' && bom && !i) f.r = 'cmd'; return r;
}
async function gangs(st, id, m, eu, ban, chefe, agora) {
  const a = String(m?.a || ''), limpo = x => x && !PROIB.test(x) && !RESERV.test(x), no = limpo(eu.n) ? eu.n : 'Jogador', on = (await st.get('estado', LE))?.on || {}; let r = 'ok', x = {};
  const { d: D } = await muda(st, 'gang', D => {
    r = 'ok'; x = {}; let mu = gVira(D, agora, on); const gi = D.u[id], g = D.g[gi], me = g?.m[id], pode = l => me && (me.r == 'chefe' || (GP[me.r] || '').includes(l)), nao = k => { r = k; return mu };
    if (g) { if (!g.dn || agora - (me.v || 0) > 6e4) { me.v = agora; me.n = no; me.p = eu.pp; mu = true }
      // acontecimentos: so quando ha alguem a mandar no jogo
      if (!g.ev && pode('d') && agora - g.et > 24e5 && (g.f.length || g.cx > 1e5)) { const K = Object.keys(GEV).filter(k => k != g.ek && (g.f.length || !['bra', 'det', 'rou', 'mor', 'com'].includes(k)) && (k != 'ali' || g.al.length)), k = K[Math.random() * K.length | 0], f = g.f[Math.random() * g.f.length | 0], b = k == 'bra' ? g.f.find(q => q.r == 'braco') || f : f; g.ev = { k, x: b?.x, n: b?.n, p: b?.p, o: Object.keys(GF)[Math.random() * 3 | 0] }; g.et = agora; g.ek = k; mu = true }
      // ataque surpresa de um grupo de personagens, so com alguem online para se defender
      const zs = gZo(D, gi).filter(k => !D.t[k].q && !(D.t[k].pr > agora)); if (zs.length && agora - (g.as || g.t) > 8 * GH && Math.random() < .3) { const k = zs[Math.random() * zs.length | 0], f = Object.keys(GF)[Math.random() * 3 | 0]; D.t[k].q = { g: f, t: agora + 6e5, f: gDef(D, k) * gR(.85, 1.2), r: 1, p: 0 }; g.as = agora; gJ(D, agora, '"' + GF[f] + '" (personagens) atacou %' + k + '%, zona de "' + g.n + '".'); mu = true } }
    if (a == 'cria') { const n = txt(m.n, 22), s = num(m.s, 0, 11), c = num(m.c, 0, 7); if (g) return nao('ja'); if (!m.ok) return nao('modo'); if (n.length < 3 || !limpo(n) || LIGA.test(n) || Object.values(D.g).some(q => q.n.toLowerCase() == n.toLowerCase()) || Object.values(GF).some(q => q.toLowerCase() == n.toLowerCase())) return nao('nome'); if (Object.keys(D.g).length >= 150) return nao('cheio'); const k = 'g' + (++D.n).toString(36); D.g[k] = { n, s, c, dn: id, t: agora, cx: 2e5, b: 1, ar: 0, w: [0, 0, 0, 0], f: [], m: { [id]: { n: no, p: eu.pp, r: 'chefe', t: agora, q: 0, v: agora } }, al: [], gw: {}, pe: {}, inf: 5, rs: 5, dp: agora, tr: agora, et: agora - 18e5, ...(chefe || /^rigo$/i.test(no) ? { o: 1 } : {}) }; D.u[id] = k; gJ(D, agora, 'Nasceu uma nova organização: "' + n + '", criada por @' + no + '.'); return true }
    if (a == 'entra') { const k = txt(m.g, 8), q = D.g[k]; if (g) return nao('ja'); if (!q || !D.cv[k + id]) return nao('convite'); if (!m.ok) return nao('modo'); if (Object.keys(q.m).length >= 10 + q.b * 6) return nao('cheio'); q.m[id] = { n: no, p: eu.pp, r: 'rec', t: agora, q: 0, v: agora }; D.u[id] = k; delete D.cv[k + id]; q.rs += 3; gJ(D, agora, '@' + no + ' entrou em "' + q.n + '".'); return true }
    if (!g) return mu;
    if (a == 'poe') { const v = num(m.v, 1, 1e13); g.cx += v; me.q += v; return true }
    if (a == 'tira') { const v = num(m.v, 1, 1e13); if (!pode('c')) return nao('poder'); if (v > g.cx) return nao('caixa'); g.cx -= v; x.v = v; if (v > g.cx * .5) for (const f of g.f) f.l -= 2; return true }
    if (a == 'fian') { const v = num(m.v, 1, 1e9); if (v > g.cx) return nao('caixa'); g.cx -= v; x.v = v; return true }
    if (a == 'rec') { if (!pode('r')) return nao('poder'); const f = gCand(gi, agora).find(q => q.x == num(m.x, 0, 99)); if (!f || g.f.some(q => q.x == f.x)) return nao('foi'); if (g.f.length >= 2 + g.b * 3) return nao('cheio'); if (g.cx < f.v) return nao('caixa'); g.cx -= f.v; const { v, ...q } = f; g.f.push({ ...q, r: 'rec', t: agora }); return true }
    if (a == 'conv') { const p = txt(m.p, 12); if (!pode('r')) return nao('poder'); if (!/^[0-9a-f]{12}$/.test(p) || ban.includes(p) || D.u[p]) return nao('ja'); const K = Object.keys(D.cv); if (K.length > 400) for (const k of K.slice(0, 100)) delete D.cv[k]; D.cv[gi + p] = agora; x.g = gi; x.n = g.n; return true }
    if (a == 'papel') { const p = txt(m.p, 12), k = txt(m.k, 6), f = m.x != null ? g.f.find(q => q.x == num(m.x, 0, 99)) : null; if (!pode('d') || !GP[k] || k == 'chefe') return nao('poder'); if (k == 'braco' && me.r != 'chefe') return nao('poder'); const o = f || g.m[p]; if (!o || o.r == 'chefe') return nao('foi'); if (k != 'rec' && k != 'ter' && k != 'seg') for (const q of [...g.f, ...Object.values(g.m)]) if (q.r == k) q.r = 'rec'; o.r = k; if (f) f.l = Math.min(100, f.l + 5); return true }
    if (a == 'bonus') { const f = g.f.find(q => q.x == num(m.x, 0, 99)); if (!pode('p')) return nao('poder'); if (!f) return nao('foi'); if (g.cx < 3e4) return nao('caixa'); g.cx -= 3e4; f.l = Math.min(100, f.l + 8); return true }
    if (a == 'fora') { const f = m.x != null ? g.f.find(q => q.x == num(m.x, 0, 99)) : null, p = txt(m.p, 12); if (!pode('d')) return nao('poder'); if (f) { g.f.splice(g.f.indexOf(f), 1); return true } if (!g.m[p] || g.m[p].r == 'chefe' || p == id) return nao('foi'); gJ(D, agora, '@' + g.m[p].n + ' foi expulso de "' + g.n + '".'); delete g.m[p]; delete D.u[p]; x.p = p; return true }
    if (a == 'sai') { delete D.u[id]; const n = g.m[id].n, ch = me.r == 'chefe'; delete g.m[id]; const K = Object.keys(g.m); if (!K.length) { for (const k in D.t) if (D.t[k].g == gi) { D.t[k].g = ''; delete D.t[k].q } for (const k in D.g) { D.g[k].al = D.g[k].al.filter(q => q != gi); delete D.g[k].gw[gi] } delete D.g[gi]; gJ(D, agora, 'Acabou a organização "' + g.n + '".') } else { if (ch) { const k = K.find(q => g.m[q].r == 'braco') || K.sort((p, q) => g.m[p].t - g.m[q].t)[0]; g.m[k].r = 'chefe'; g.dn = k; gJ(D, agora, '@' + n + ' deixou "' + g.n + '". Agora quem manda é @' + g.m[k].n + '.') } else gJ(D, agora, '@' + n + ' deixou "' + g.n + '".') } return true }
    if (a == 'base') { if (!pode('b')) return nao('poder'); if (g.b >= 5) return nao('max'); if (g.cx < GB[g.b]) return nao('caixa'); g.cx -= GB[g.b]; g.b++; g.rs += 10; gJ(D, agora, '"' + g.n + '" aumentou a sua base para o nível ' + g.b + '.'); return true }
    if (a == 'arma') { const i = num(m.i, 0, 3); if (!pode('b')) return nao('poder'); if (g.ar + GA[i][1] > g.b * 150) return nao('max'); if (g.cx < GA[i][0]) return nao('caixa'); g.cx -= GA[i][0]; g.ar += GA[i][1]; g.w[i]++; return true }
    if (a == 'paz9') { if (me.r != 'chefe') return nao('poder'); if (agora - (g.pt || 0) < 24 * GH) return nao('cedo'); g.pt = agora; g.pz = g.pz ? 0 : 1; return true }
    if (a == 'dip') { const k = txt(m.g, 8), q = D.g[k], o = txt(m.k, 4); if (!pode('d')) return nao('poder'); if (!q || k == gi) return nao('foi');
      if (o == 'gue') { if (g.al.includes(k)) { g.al = g.al.filter(z => z != k); q.al = q.al.filter(z => z != gi); gJ(D, agora, 'TRAIÇÃO: "' + g.n + '" virou-se contra a sua aliada "' + q.n + '".') } else gJ(D, agora, 'GUERRA: "' + g.n + '" declarou guerra a "' + q.n + '".'); g.gw[k] = agora; q.gw[gi] = agora; q.av = 'gu:' + g.n; delete g.pe[k]; return true }
      if (o == 'paz' || o == 'ali') { if (q.pe[gi] == o) { delete q.pe[gi]; delete g.gw[k]; delete q.gw[gi]; if (o == 'ali' && !g.al.includes(k)) { if (g.al.length >= 3 || q.al.length >= 3) return nao('max'); g.al.push(k); q.al.push(gi) } gJ(D, agora, o == 'ali' ? 'ALIANÇA: "' + g.n + '" e "' + q.n + '" estão juntas.' : 'PAZ: "' + g.n + '" e "' + q.n + '" pararam a guerra.'); x.f = 1 } else { g.pe[k] = o; q.av = 'pe:' + g.n + ':' + o } return true } return nao('foi') }
    if (a == 'ataca') { const k = txt(m.t, 6), z = D.t[k], q = D.at[id], de = D.g[z?.g]; if (!z || z.g == gi) return nao('foi'); if (q?.u && agora - q.u < 6e5) { x.f = Math.ceil((6e5 - agora + q.u) / 6e4); return nao('cedo') } if (z.pr > agora) return nao('prot'); if (z.q) return nao('disp'); if (de && (de.pz || g.pz)) return nao('pz'); if (de && g.al.includes(z.g)) return nao('ali'); if (g.cx < 2e4) return nao('caixa'); g.cx -= 2e4; D.at[id] = { t: agora, k, i: Math.random().toString(36).slice(2, 10) }; x.i = D.at[id].i; x.de = z.g; return true }
    if (a == 'luta') { const q = D.at[id], z = D.t[q?.k]; if (!q || q.u || q.i != m.i || agora - q.t < 8e3 || agora - q.t > 9e5) return nao('foi'); q.u = agora; const p = num(m.p, 0, 100), f = (18 + gPot(g)) * (.35 + p / 100 * .65) * gR(.9, 1.12); x.t = q.k; if (z.g == gi || z.q) return nao('disp'); if (D.g[z.g]) { z.q = { g: gi, t: agora + 6e5, f, r: gR(.9, 1.1), p: 0 }; D.g[z.g].av = 'at:' + q.k; x.d = 1; gJ(D, agora, '"' + g.n + '" está a atacar %' + q.k + '%, zona de "' + D.g[z.g].n + '". Dez minutos decidem tudo.'); return true } const va = f > z.d * gR(.85, 1.1); x.v = va ? 1 : 0; gFim(D, q.k, gi, va, agora); return true }
    if (a == 'asm') { me.as = me.as ? 0 : 1; return true }
    if (a == 'assa') { const p = txt(m.p, 12), k = D.u[p], q = D.g[k], w = q?.m[p]; D.as ??= {}; if (!me.as) return nao('as0'); if (!w || !w.as || k == gi || ban.includes(p) || !on[p] || q.pz || g.pz) return nao('as1'); if (g.al.includes(k)) return nao('ali'); if (agora - (me.at || 0) < 6e5) { x.f = Math.ceil((6e5 - agora + me.at) / 6e4); return nao('cedo') } if (D.as[p]) return nao('as2'); me.at = agora; const f = g.f.slice().sort((y, z) => z.c - y.c)[0]; D.as[p] = { de: id, g: gi, n: no, gn: g.n, f: f?.n || '', fp: f?.p || 'h3', t: agora, i: Math.random().toString(36).slice(2, 10) }; x.p = p; return true }
    if (a == 'asr') { const q = D.as?.[id], k = String(m.o); if (!q || q.i != m.i || !['luta', 'corre', 'entrega'].includes(k) || !q.r && agora - q.t > 15e4) return nao('foi'); if (q.r) { x = { ...q.r }; return mu } const v = num(m.v, 0, 1e13), at = D.g[q.g], f = at ? gPot(at) : 20, d = gPot(g), s = Math.random(); let pt = k == 'entrega' ? .5 : k == 'luta' ? s < Math.max(.25, Math.min(.75, .5 + (d - f) / (d + f) * .5)) ? 0 : 1 : s < .5 ? 0 : 1; q.r = { v: Math.round(v * pt), pt, o: k }; x = { ...q.r }; const w = at?.m[q.de]; if (w) { w.sa = (w.sa || 0) + q.r.v; w.sx = (pt ? 'ok:' : 'nao:') + no } if (at) { if (pt) at.rs += 2; else if (k == 'luta') { at.ar = Math.max(0, at.ar - 3); g.rs += 4 } } gJ(D, agora, pt ? '💰 Homens de "' + q.gn + '" assaltaram @' + no + ', de "' + g.n + '".' : '@' + no + ', de "' + g.n + '", escapou a um assalto de "' + q.gn + '".'); return true }
    if (a == 'asc') { x.v = me.sa || 0; x.s = me.sx || ''; if (!x.s) return mu; delete me.sa; delete me.sx; return true }
    if (a == 'defe') { const k = txt(m.t, 6), z = D.t[k], q = z?.q; if (!q || q.t < agora) return nao('foi'); const de = z.g == gi, at = q.g == gi; if (!de && !at) return nao('foi'); q.j ??= {}; if (q.j[id]) return nao('ja'); q.j[id] = 1; const v = num(m.p, 0, 100) * .22 * (1 + g.b * .25); if (de) q.e = (q.e || 0) + v; else q.p += v; return true }
    if (a == 'dec') { if (!pode('d')) return nao('poder'); if (!g.ev || !GEV[g.ev.k].includes(m.o)) return nao('foi'); const e = g.ev; delete g.ev; x = { ...gDec(g, e, m.o), k: e.k, n: e.n }; if (['mor', 'bra', 'com', 'gue', 'org'].includes(e.k)) gJ(D, agora, { mor: 'Luto em "' + g.n + '": a personagem ' + (e.n || '') + ' não volta mais.', bra: 'Mistério: ' + (e.n || 'alguém') + ' (personagem), de "' + g.n + '", esteve desaparecido.', com: 'Tensão dentro de "' + g.n + '". Alguém quer o lugar do chefe.', gue: '"' + GF[e.o] + '" (personagens) desafiou "' + g.n + '".', org: 'Uma organização desconhecida foi vista perto de "' + g.n + '".' }[e.k]); return true }
    if (a == 'viu') { if (!g.av) return mu; delete g.av; return true }
    if (a == 'not') { const k = txt(m.k, 4), n = num(m.n, 1, 5); if (agora - (me.nt || 0) < 12e4) return mu; me.nt = agora; const X = { pre: '@' + no + ', de "' + g.n + '", foi detido. Nível de procura: ' + n + '.', fia: '@' + no + ' pagou a fiança e saiu em liberdade.', abs: 'Tribunal: @' + no + ' foi absolvido por falta de provas.', fug: 'Perseguição na noite: @' + no + ' escapou à polícia.', ini: '@' + no + ' é agora inimigo público da banda.' }[k]; if (!X) return mu; gJ(D, agora, X); if (k == 'pre') { g.inf = Math.max(0, g.inf - 2); g.rs = Math.max(0, g.rs - 1) } if (k == 'fug') g.rs += 2; return true }
    return mu;
  }, gg0);
  if (!D) return { id, r: 'nao' };
  const gi = D.u[id], g = D.g[gi], ve = z => g?.f.some(f => f.r == 'inf') || g?.m[id]?.r == 'inf' || z.g == gi;
  return { id, r, x, gi: gi || '', al: g?.m[id].as ? Object.entries(D.g).filter(([k, q]) => k != gi && !q.pz && !g.al.includes(k)).flatMap(([k, q]) => Object.entries(q.m).filter(([i, w]) => w.as && on[i] && !ban.includes(i)).map(([i, w]) => ({ id: i, n: w.n, p: w.p, g: q.n, x: D.as?.[i] ? 1 : 0 }))).slice(0, 40) : [], eu: g?.m[id] || null, me: g ? { ...g, m: Object.entries(g.m).map(([i, z]) => ({ id: i, ...z, on: on[i] ? 1 : 0 })), pt: gPot(g), sl: gSal(g), cd: gCand(gi, agora).filter(f => !g.f.some(q => q.x == f.x)) } : null,
    t: Object.fromEntries(Object.entries(D.t).map(([k, z]) => [k, { g: z.g, pr: z.pr > agora ? z.pr : 0, d: ve(z) ? Math.round(gDef(D, k)) : 0, ...(z.q ? { q: { g: z.q.g, t: z.q.t, j: z.q.j?.[id] ? 1 : 0 } } : {}) }])),
    g: Object.fromEntries(Object.entries(D.g).filter(([k, q]) => !ban.includes(q.dn)).map(([k, q]) => [k, { n: q.n, s: q.s, c: q.c, p: gPot(q), m: Object.keys(q.m).length, f: q.f.length, z: gZo(D, k).length, cx: k == gi || q.o ? 0 : Math.round(q.cx), i: q.inf, r: q.rs, b: q.b, t: q.t, d: q.m[q.dn]?.n || '', pz: q.pz ? 1 : 0, o: q.o || ban.includes(q.dn) ? 1 : 0 }])), j: D.j.slice(-30).reverse(), ag: agora };
}
const gSinal = (D, id, agora) => { const k = D?.u[id], g = D?.g[k]; if (!g) return null; const z = Object.keys(D.t).find(z => D.t[z].q?.t > agora && (D.t[z].g == k || D.t[z].q.g == k) && !D.t[z].q.j?.[id]); return [z || '', z ? D.t[z].g == k ? 1 : 2 : 0, z ? D.t[z].q.t - agora : 0, g.ev && ['chefe', 'braco'].includes(g.m[id].r) ? 1 : 0, g.av || '', D.as?.[id] && !D.as[id].r && agora - D.as[id].t < 11e4 ? [D.as[id].i, D.as[id].n, D.as[id].gn, D.as[id].f, D.as[id].fp] : 0, g.m[id].sx || ''] };
// REPUBLICA DA BANDA: um so Presidente para todos, eleito pelos jogadores. Tudo ficcao dentro do jogo
const RPK = Object.keys(CARGOS), RPD = 864e5, RPM = 7 * RPD, RPG = 18e5, rp0 = () => ({ p: null, e: null, g: null, m: {}, h: [], j: [], bl: {}, ug: 0 }), rpJ = (D, agora, x) => { D.j.push([agora, x]); D.j = D.j.slice(-40) },
  // manchetes: a ultima fica a vista de todos
  rpG = (D, agora, n, cartas) => gvVira(D, agora, n, rpN(D, agora), cartas), rpN = (D, agora) => (x, g) => { rpJ(D, agora, x); if (g) D.gv.mz = { t: agora, x } },
  rpCartas = async (st, L, agora) => { for (const [pa, x] of L) await entrega(st, 'gestor', { n: 'Na Banda', b: '', pp: 'logo', erros: [], ca: [{ pa, x, g: 1 }] }, true, agora) },
  imposto = async (st, cat, v, agora) => { if (v > 0) await muda(st, 'repub', D => D.p || D.gv ? gvTaxa(D, cat, v, agora) : false, rp0) };
const rpPosse = (D, i, q, c, agora) => { if (D.p) D.h.push([D.p.n, D.p.t, agora, D.p.c]); D.h = D.h.slice(-20); D.p = { id: i, n: q.n, pp: q.pp, b: q.b || '', pr: q.pr || 0, c, t: agora, f: agora + RPM, s: agora - RPD }; D.m = {}; D.e = null; D.ug = agora };
const rpTira = (D, id) => { let m = gvTira(D, id); if (D.p?.id == id) { D.p = null; D.m = {}; D.g = null; m = true } for (const k in D.m) if (D.m[k].id == id) { delete D.m[k]; m = true } if (D.e?.c[id]) { delete D.e.c[id]; for (const v in D.e.v) if (D.e.v[v] == id) delete D.e.v[v]; m = true } if (D.e?.v[id]) { delete D.e.v[id]; m = true } if (D.g?.id == id) { D.g = null; m = true } return m };
function rpVira(D, ban, agora) {
  let mu = false; const g = D.g;
  for (const i of new Set([D.p?.id, D.gv?.op?.id, ...Object.values(D.m).map(q => q.id), ...(D.gv?.pg || []).map(q => q.id)])) if (i && ban.includes(i)) mu = rpTira(D, i) || mu;
  if (g && g.t <= agora) { D.g = null; mu = true; const V = Object.values(g.v), a = (14 + V.filter(v => v == 'a').length * 10) * gR(.75, 1.25), d = (18 + V.filter(v => v == 'd').length * 10) * gR(.75, 1.25); if (D.p) { if (a > d) { rpJ(D, agora, '💥 O golpe venceu! @' + g.n + ' tomou o palácio a @' + D.p.n + '.'); rpPosse(D, g.id, g, 'golpe', agora) } else { D.bl[g.id] = agora + 3 * RPD; D.ug = agora; rpJ(D, agora, '🛡️ O golpe de @' + g.n + ' falhou. @' + D.p.n + ' continua Presidente.') } } }
  if (D.p && D.p.f <= agora && !D.g && !D.e) { rpJ(D, agora, 'Acabou o mandato de @' + D.p.n + '.'); D.h.push([D.p.n, D.p.t, agora, D.p.c]); D.p = null; D.m = {}; mu = true }
  if (D.p && !D.e && D.p.f - agora < RPD && D.p.f > agora) { D.e = { t: D.p.f, c: {}, v: {} }; mu = true }
  if (D.e && D.e.t <= agora) { const C = D.e.c, n = {}; for (const v of Object.values(D.e.v)) n[v] = (n[v] || 0) + 1; const w = Object.keys(C).filter(i => !ban.includes(i)).sort((x, y) => (n[y] || 0) - (n[x] || 0) || C[x].t - C[y].t)[0]; D.e = null; mu = true; if (w) { D.g = null; rpJ(D, agora, '🗳️ @' + C[w].n + ' ganhou as eleições com ' + (n[w] || 0) + ' voto' + (n[w] == 1 ? '' : 's') + '.'); rpPosse(D, w, C[w], 'voto', agora) } }
  for (const i in D.bl) if (D.bl[i] < agora) { delete D.bl[i]; mu = true }
  return mu;
}
async function republica(st, id, m, eu, L, ban, on, fl, agora) {
  let cartas = []; const nA = Object.keys(on).length;
  const a = String(m?.a || ''), no = eu.n && !PROIB.test(eu.n) && !RESERV.test(eu.n) ? String(eu.n).replace(/%/g, '') || 'Jogador' : 'Jogador'; let r = 'ok', x = {};
  const { d: D } = await muda(st, 'repub', D => {
    r = 'ok'; x = {}; cartas = []; const mu = [rpVira(D, ban, agora), rpG(D, agora, nA, cartas)].some(Boolean), nao = k => { r = k; return mu }, k = txt(m.k, 4), sou = D.p?.id == id;
    const gz = governa(D, id, m, { agora, no, pp: eu.pp, mau: s => PROIB.test(s), L, J: rpN(D, agora), cartas, ban }); if (gz) { r = gz.r; x = gz.x; return true }
    if (a == 'cand') { if (fl) return nao('dono'); if (D.gv.mt[id]) return nao('multa'); if (D.bl[id]) return nao('preso'); if (D.p && !D.e) return nao('ha'); D.e ??= { t: agora + RPD, c: {}, v: {} }; if (D.e.c[id]) return nao('ja'); if (Object.keys(D.e.c).length >= 12) return nao('cheio'); if (!Object.keys(D.e.c).length && !D.p) rpJ(D, agora, '🗳️ Abriram as eleições. @' + no + ' é o primeiro candidato.'); else rpJ(D, agora, '@' + no + ' é candidato a Presidente.'); D.e.c[id] = { n: no, pp: eu.pp, b: eu.b, pr: num(m.pr, 0, 7), t: agora }; D.e.v[id] = id; return true }
    if (a == 'voto') { const p = txt(m.p, 12); if (!D.e?.c[p]) return nao('foi'); if (agora - eu.p0 < 36e5) return nao('novo'); if (D.e.v[id]) return nao('ja'); D.e.v[id] = p; return true }
    if (a == 'min') { const p = txt(m.p, 12), z = L[p]; if (!sou) return nao('pod'); if (!RPK.includes(k) || !z || p == id || ban.includes(p)) return nao('foi'); if (gvSujo(D, p)) return nao('sujo'); if (Object.values(D.m).some(q => q.id == p)) return nao('ja'); D.m[k] = { id: p, n: z.n && !PROIB.test(z.n) ? String(z.n).replace(/%/g, '') || 'Jogador' : 'Jogador', pp: z.pp, ok: 0, t: agora, s: agora - RPD }; x.p = p; return true }
    if (a == 'fora') { if (!sou || !D.m[k]) return nao('foi'); if (D.m[k].ok) rpJ(D, agora, '@' + D.m[k].n + ' deixou o Governo.'); delete D.m[k]; return true }
    if (a == 'aceita' || a == 'recusa') { const q = Object.keys(D.m).find(q => D.m[q].id == id); if (!q) return nao('foi'); if (a == 'recusa') delete D.m[q]; else if (gvSujo(D, id)) return nao('multa'); else if (!D.m[q].ok) { D.m[q].ok = 1; rpJ(D, agora, '👔 @' + no + ' entrou no Governo de @' + (D.p?.n || '') + ' (%' + q + '%).') } return true }
    if (a == 'sal') { const q = sou ? D.p : Object.values(D.m).find(q => q.id == id && q.ok); const ja = gvRepete(D, id, m); if (ja) { x = ja.x; return mu } if (!q) return nao('foi'); const S = D.gv.sl ??= {}, us = Math.max(q.s, S[id] || 0); if (agora - us < RPD) { x.h = Math.ceil((RPD - agora + us) / 36e5); return nao('cedo') } for (const i in S) if (agora - S[i] > RPD) delete S[i]; q.s = S[id] = agora; { const kg = Object.keys(D.m).find(k => D.m[k] == q); x.v = Math.min(sou ? 5e5 : CARGOS[kg][0], Math.floor(D.gv.cx)); D.gv.cx -= x.v; D.gv.dp.sal = (D.gv.dp.sal || 0) + x.v; gvGuarda(D, id, m, { v: x.v }) } return true }
    if (a == 'golpe') { if (fl) return nao('dono'); if (!D.p || sou) return nao('foi'); if (D.g) return nao('ja'); if (D.bl[id]) return nao('preso'); if (D.e) return nao('elei'); if (agora - D.ug < RPD) { x.h = Math.ceil((RPD - agora + D.ug) / 36e5); return nao('prot') } D.g = { id, n: no, pp: eu.pp, b: eu.b, t: agora + RPG, v: { [id]: 'a', [D.p.id]: 'd' } }; for (const q of Object.values(D.m)) if (q.ok && q.id != id) D.g.v[q.id] ??= 'd'; rpJ(D, agora, '🚨 GOLPE! @' + no + ' cercou o palácio de @' + D.p.n + '. Trinta minutos decidem tudo.'); return true }
    if (a == 'lado') { const v = m.v == 'a' ? 'a' : 'd', mi = Object.values(D.m).some(q => q.id == id); if (!D.g || D.g.id == id || sou) return nao('foi'); D.g.w ??= {}; if (D.g.w[id]) return nao('ja'); if (agora - eu.p0 < 36e5) return nao('novo'); D.g.w[id] = 1; if (mi && v == 'a') rpJ(D, agora, '🗡️ Traição no Governo: @' + no + ' passou para o lado do golpe.'); D.g.v[id] = v; return true }
    if (a == 'sai' && sou) { rpJ(D, agora, '@' + no + ' deixou a Presidência.'); D.h.push([D.p.n, D.p.t, agora, D.p.c]); D.p = null; D.m = {}; D.g = null; D.e = null; return true }
    return mu;
  }, rp0);
  if (cartas.length) await rpCartas(st, cartas, agora);
  if (!D) return { id, r: 'nao' }; const n = {}; for (const v of Object.values(D.e?.v || {})) n[v] = (n[v] || 0) + 1; const V = Object.values(D.g?.v || {});
  return { id, r, x, ag: agora, p: D.p ? { ...D.p, on: on[D.p.id] ? 1 : 0 } : null, m: Object.fromEntries(Object.entries(D.m).filter(([k, q]) => q.ok || q.id == id || D.p?.id == id).map(([k, q]) => [k, { ...q, on: on[q.id] ? 1 : 0 }])), e: D.e ? { t: D.e.t, v: D.e.v[id] || '', tv: Object.keys(D.e.v).length, c: Object.entries(D.e.c).filter(([i]) => !ban.includes(i)).map(([i, q]) => ({ id: i, ...q, v: n[i] || 0 })).sort((p, q) => q.v - p.v || p.t - q.t) } : null, g: D.g ? { id: D.g.id, n: D.g.n, pp: D.g.pp, t: D.g.t, a: V.filter(v => v == 'a').length, d: V.filter(v => v == 'd').length, w: D.g.w?.[id] ? D.g.v[id] : '' } : null, ug: Math.max(0, D.ug + RPD - agora), h: D.h.slice(-8).reverse(), j: D.j.slice(-20).reverse(), dn: fl ? 1 : 0, gv: gvVer(D, id, agora, fl) };
}
// [presidente, golpe a decorrer sem lado escolhido, eleicao sem voto, convite para ministro, sou presidente]
const rpSinal = (D, id, agora) => { if (!D || !D.p && !D.e && !gvPend(D, id, agora)) return null; const g = D.g && D.g.t > agora ? D.g : null, q = Object.keys(D.m).find(k => D.m[k].id == id && !D.m[k].ok); return [D.p?.n || '', g && g.id != id && !g.w?.[id] ? [g.n, g.t - agora, D.p?.id == id ? 1 : 0] : 0, D.e && D.e.t > agora && !D.e.v[id] && Object.keys(D.e.c).length ? D.e.t : 0, q || '', D.p?.id == id ? 1 : 0, D.p?.t || 0, gvPend(D, id, agora), D.gv?.mz && agora - D.gv.mz.t < 6 * 36e5 ? [D.gv.mz.t, D.gv.mz.x] : 0] };
// LIGA DA BANDA: clubes dos jogadores. Os craques e as equipas imaginarias sao inventados
const FCP = [['Rafinho Bala', 'br', 'A', 94], ['Diego Salvatierra', 'ar', 'M', 95], ['Thierry Moreau', 'fr', 'A', 93], ['Kwame Boateng Jr', 'gh', 'M', 88], ['Tiago Ferraz', 'pt', 'M', 90], ['Obi Nwankwo', 'ng', 'A', 91], ['Lars Van Dijken', 'nl', 'D', 89], ['Matteo Bellini', 'it', 'G', 92], ['Álvaro Quintana', 'es', 'M', 87], ['Hans Keller', 'de', 'D', 86], ['Moussa Diarra', 'ml', 'A', 85], ['Luisão Pedra', 'br', 'D', 84], ['Yassine Amrani', 'ma', 'M', 86], ['Sadio Keita', 'sn', 'A', 89], ['Jorge Matias', 'pt', 'G', 83], ['Harry Whitlock', 'gb', 'A', 88], ['Kenji Morita', 'jp', 'M', 82], ['Park Joon', 'kr', 'A', 83], ['Emeka Okoro', 'ng', 'D', 80], ['Enzo Caruso', 'ar', 'D', 81], ['Ibrahim Traoré', 'ci', 'M', 82], ['Samuel Mbemba', 'cd', 'D', 79], ['Fabrício Neves', 'br', 'M', 80], ['Omar Haddad', 'eg', 'A', 84], ['Zito Kapalanga', 'ao', 'A', 81], ['Manucho Tchisola', 'ao', 'M', 78], ['Gelo Ndala', 'ao', 'D', 76], ['Buba Sangamba', 'ao', 'G', 77], ['Pierre Nkoulou', 'cm', 'D', 77], ['Marek Novak', 'pl', 'A', 79], ['Ivan Petrovic', 'hr', 'M', 85], ['Carlos Mondlane', 'mz', 'A', 75], ['Nelson Tavares', 'cv', 'M', 74], ['Tyler Brooks', 'us', 'A', 76], ['Alphonse Baker', 'ca', 'D', 78], ['Sipho Dlamini', 'za', 'M', 73], ['Mário Quissanga', 'ao', 'A', 72], ['Nando Bento', 'ao', 'D', 70], ['Joel Kiala', 'ao', 'M', 69], ['Dani Lukoki', 'ao', 'A', 68], ['Euclides Paim', 'ao', 'G', 68], ['Pablo Rincón', 'co', 'M', 77], ['Miguel Sardinha', 'pt', 'D', 73], ['Chen Wei', 'cn', 'M', 70], ['Toni Kassule', 'ug', 'D', 67], ['Beto Fula', 'gw', 'A', 71], ['Abdul Rahmani', 'dz', 'G', 80], ['Erik Solberg', 'no', 'A', 90]],
  FCI = [['Unidos da Poeira', 52], ['Trovões do Mar', 58], ['Real Kandengue', 64], ['Atlético Maré Alta', 70], ['Dínamo da Serra', 76], ['Inter Savana', 82], ['Galáticos do Golfe', 88], ['Seleção do Mundo', 94]], fcV = f => Math.round(5e5 * 1.21 ** (f - 62) / 1e4) * 1e4, fc0 = () => ({ c: {}, p: {}, at: {}, j: [], wk: '', ch: null }), fcL = (D, id) => Object.keys(D.p).filter(k => D.p[k].o == id), fcF = (D, id) => { const L = fcL(D, id).map(k => FCP[k][3]).sort((a, b) => b - a).slice(0, 11); while (L.length < 11) L.push(48); return Math.round(L.reduce((a, b) => a + b, 0) / 11 * .55 + (L.slice(0, 4).reduce((a, b) => a + b, 0) / 4) * .45) },
  fcW = t => { const d = new Date(t + 36e5); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10) };
async function clubes(st, id, m, eu, ban, chefe, agora) {
  const a = String(m?.a || ''), limpo = x => x && !PROIB.test(x) && !RESERV.test(x), no = limpo(eu.n) ? eu.n : 'Jogador'; let r = 'ok', x = {};
  const { d: D } = await muda(st, 'clubes', D => {
    r = 'ok'; x = {}; let mu = false; const w = fcW(agora), J = t => { D.j.push([agora, t]); D.j = D.j.slice(-30) }, nao = k => { r = k; return mu };
    if (D.wk != w) { const T = Object.entries(D.c).filter(([i, c]) => c.pt > 0 && !c.o && !ban.includes(i)).sort((p, q) => q[1].pt - p[1].pt || q[1].gm - q[1].gs - p[1].gm + p[1].gs)[0]; if (D.wk && T) { D.ch = { n: T[1].n, s: T[1].s, c: T[1].c, d: T[1].d, pt: T[1].pt, t: D.wk }; T[1].tt = (T[1].tt || 0) + 1; T[1].cx += 5e6; J('🏆 "' + T[1].n + '", de @' + T[1].d + ', é campeão da semana!') } for (const i in D.c) Object.assign(D.c[i], { pt: 0, jg: 0, v: 0, e: 0, gm: 0, gs: 0 }); D.wk = w; mu = true }
    for (const i in D.at) if (agora - D.at[i].t > 12e5) { delete D.at[i]; mu = true }
    const c = D.c[id]; if (c && (c.d != no || c.pp != eu.pp)) { c.d = no; c.pp = eu.pp; mu = true }
    if (a == 'cria') { const n = txt(m.n, 20); if (c) return nao('ja'); if (n.length < 3 || !limpo(n) || LIGA.test(n) || Object.values(D.c).some(q => q.n.toLowerCase() == n.toLowerCase()) || FCI.some(q => q[0].toLowerCase() == n.toLowerCase())) return nao('nome'); if (Object.keys(D.c).length >= 600) return nao('cheio'); D.c[id] = { n, s: num(m.s, 0, 11), c: num(m.c, 0, 7), d: no, pp: eu.pp, t: agora, cx: 0, pt: 0, jg: 0, v: 0, e: 0, gm: 0, gs: 0, ...(chefe || /^rigo$/i.test(no) ? { o: 1 } : {}) }; J('Novo clube na liga: "' + n + '", de @' + no + '.'); return true }
    if (!c) return mu;
    if (a == 'compra') { const k = num(m.p, 0, FCP.length - 1), z = D.p[k], de = z && D.c[z.o], v = z ? Math.round(z.v * 1.3) : fcV(FCP[k][3]); if (z?.o == id) return nao('ja'); if (fcL(D, id).length >= 11) return nao('cheio'); if (z && z.pr > agora) return nao('prot'); if (num(m.v, 0, 1e13) < v) { x.v = v; return nao('preco') } if (de) { de.cx += Math.round(z.v * 1.15); de.av = 'ro:' + FCP[k][0] + ':' + c.n } D.p[k] = { o: id, v, t: agora, pr: agora + 864e5 }; x.v = v; J(de ? '💥 "' + c.n + '" pagou a cláusula e levou ' + FCP[k][0] + ' a "' + de.n + '".' : '✍️ ' + FCP[k][0] + ' assinou por "' + c.n + '".'); return true }
    if (a == 'vende') { const k = num(m.p, 0, FCP.length - 1), z = D.p[k]; if (z?.o != id) return nao('foi'); x.v = Math.round(Math.min(z.v, fcV(FCP[k][3]) * 1.3) * .7); delete D.p[k]; return true }
    if (a == 'segura') { const k = num(m.p, 0, FCP.length - 1), z = D.p[k]; if (z?.o != id) return nao('foi'); if (z.pr - agora > 2 * 864e5) return nao('ja'); x.v = Math.round(z.v * .05); z.pr = agora + 3 * 864e5; return true }
    if (a == 'levanta') { x.v = c.cx; c.cx = 0; return true }
    if (a == 'viu') { delete c.av; return true }
    if (a == 'joga') { const i = txt(m.i, 12), n = num(m.k, 0, 7), q = i ? D.c[i] : null; if (i && (!q || i == id || ban.includes(i))) return nao('foi'); D.at[id] = { t: agora, i: Math.random().toString(36).slice(2, 10), r: i || n, f: q ? fcF(D, i) : FCI[n][1] }; x = { i: D.at[id].i, n: q ? q.n : FCI[n][0], f: D.at[id].f, s: q?.s, c: q?.c, l: q ? fcL(D, i).map(k => FCP[k][0]).slice(0, 4) : [] }; return true }
    if (a == 'res') { const q = D.at[id]; if (!q || q.i != m.i || agora - q.t < 6e4) return nao('foi'); delete D.at[id]; const g = num(m.g, 0, 15), s = num(m.s, 0, 15), dia = Math.floor((agora + 36e5) / 864e5), de = typeof q.r == 'string' ? D.c[q.r] : null; if (c.dj != dia) { c.dj = dia; c.nj = 0 } c.nj++; c.jg++; c.gm += g; c.gs += s; const v = g > s, e = g == s; if (v) c.v++; if (e) c.e++; if (c.nj <= 12) c.pt += v ? 3 : e ? 1 : 0; const p = c.nj <= 8 ? Math.round((2e5 + (q.f - 45) * 25e3) * (v ? 1 : e ? .4 : .1)) : 0; c.cx += p; x = { p, pt: c.nj <= 12 ? v ? 3 : e ? 1 : 0 : 0 }; if (de) { J('⚽ "' + c.n + '" ' + g + ' - ' + s + ' "' + de.n + '".'); de.av = 'jg:' + c.n + ':' + s + '-' + g } else if (v && q.f >= 82) J('⚽ "' + c.n + '" ganhou ' + g + ' - ' + s + ' a "' + FCI[q.r][0] + '" (equipa imaginária).'); return true }
    return mu;
  }, fc0);
  if (!D) return { id, r: 'nao' }; const c = D.c[id], on = (await st.get('estado', LE))?.on || {};
  return { id, r, x, eu: c || null, f: c ? fcF(D, id) : 0, p: FCP.map(([n, pa, po, f], k) => [n, pa, po, f, D.p[k] ? Math.round(D.p[k].v * (D.p[k].o == id ? 1 : 1.3)) : fcV(f), D.p[k]?.o == id ? 1 : D.p[k] ? 2 : 0, D.c[D.p[k]?.o]?.n || '', D.p[k]?.pr > agora ? D.p[k].pr - agora : 0]), i: FCI, ch: D.ch, j: D.j.slice(-20).reverse(),
    t: Object.entries(D.c).filter(([i, q]) => !ban.includes(i) && !q.o).sort((p, q) => q[1].pt - p[1].pt || q[1].gm - q[1].gs - p[1].gm + p[1].gs || p[1].t - q[1].t).slice(0, 60).map(([i, q]) => ({ id: i, n: q.n, s: q.s, c: q.c, d: q.d, pp: q.pp, pt: q.pt, jg: q.jg, v: q.v, e: q.e, sg: q.gm - q.gs, tt: q.tt || 0, f: fcF(D, i), on: on[i] ? 1 : 0 })) };
}
// CONSTRUCAO CIVIL na Cidade Nova: terreno, licenças, obra por fases, rendas e venda entre jogadores
const OB = { cas: [3e7, 40], res: [15e7, 60], man: [25e7, 90], pre: [12e8, 240], hot: [3e9, 360], cen: [5e9, 360], arr: [12e9, 720] }, OBC = [.17, .02, .02, .05, .12, .25, .115, .21, .01, .035], OBT = [0, .08, .07, .1, .15, .3, .12, .15, .03, 0], OBE = { mat: [[.55, 0, 3, 0, .1], [.9, 2, 4, 0, 0], [.7, 0, 1, .4, .8]], gre: [[.95, 2, 3, 0, .1], [.5, 0, 2, .1, .8], [.3, 0, 5, .1, .6]], tem: [[.8, 1, 3, .1, .4], [.45, 0, 5, 0, .6], [.9, 2, 2, 0, .1]], ins: [[.85, 1, 2, .1, .3], [.35, 0, 6, 0, .7], [.6, 0, 3, .2, .6]], eng: [[.95, 3, 4, .3, .4], [.4, 0, 8, 0, .9], [.75, 1, 3, .2, .5]], inv: [[.6, -4, 3, 0, 0], [.35, -8, 5, 0, .2], [1, 0, 0, 0, 0]], viz: [[.9, 1, 2, 0, .1], [.4, 0, 4, 0, .5], [.65, 0, 2, .1, .3]] };
const ob0 = () => ({ n: 0, o: {}, u: {}, k: {}, cr: {} }), obH = (s, d) => { let a = 7; for (const c of s + d) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return ((a ^ a >>> 15) >>> 0) / 4294967296 }, obM = (t, agora) => { const d = agora / 864e5, i = Math.floor(d), f = d - i; return .85 + .4 * (obH(t, i) * (1 - f) + obH(t, i + 1) * f) }, obV = (o, agora) => Math.round(OB[o.t][0] * 1.25 * (.8 + .2 * (o.q ?? 80) / 80) * obM(o.t, agora)), obP = (o, i) => Math.round(OB[o.t][0] * OBC[i] * (o.ct ? 1 : .94) / 1e3) * 1e3, obR = (o, agora) => Math.round(Math.min(24, Math.max(0, (agora - o.rt) / 36e5)) * OB[o.t][0] * .002);
function obVira(D, agora) { let mu = false; for (const i in D.o) { const o = D.o[i]; let n = 0; while (o.f < 10 && o.e && agora >= o.e && n++ < 12) { mu = true; const t = o.e; o.f++; o.e = 0; if (o.f >= 10) { o.rt = t; o.fim = t; break } const jaE = o.evn || 0; if (o.f > 3 && o.f < 9 && jaE < 3 && Math.random() < .4) { const K = Object.keys(OBE).filter(k => !(o.evl || []).includes(k)); o.ev = K[Math.random() * K.length | 0]; o.evl = [...(o.evl || []), o.ev]; o.evn = jaE + 1 } if (o.au && !o.ev) obAnda(o, t) } } return mu }
function obAnda(o, t) { o.e = t + Math.max(1, OB[o.t][1] * OBT[o.f] * 6e4 * (1 + (o.dl || 0))); o.i = t; o.dl = 0 }
async function obras(st, id, m, eu, agora) {
  const a = String(m?.a || ''), limpo = x => x && !PROIB.test(x) && !RESERV.test(x), no = limpo(eu.n) ? eu.n : 'Jogador'; let r = 'ok', x = {};
  const { d: D } = await muda(st, 'obras', D => {
    r = 'ok'; x = {}; const mu = obVira(D, agora), U = D.u[id] ||= [], o = D.o[txt(m.i, 8)], meu = o?.dn == id, nao = q => { r = q; return mu }, din = num(m.v, 0, 1e18), firma = (o, v) => { const k = D.k[o.ct]; if (k) { const g = Math.round(v * .08); k.cx += g; k.tt += g } };
    if (a == 'ver') return mu;
    if (a == 'cred') { x.v = D.cr[id] || 0; delete D.cr[id]; return x.v > 0 || mu }
    if (a == 'firma') { const n = txt(m.n, 22); if (D.k[id]) return nao('ja'); if (n.length < 3 || !limpo(n) || LIGA.test(n) || Object.values(D.k).some(k => k.n.toLowerCase() == n.toLowerCase())) return nao('nome'); if (din < 5e6) return nao('preco'); D.k[id] = { n, d: no, pp: eu.pp, cx: 0, tt: 0, ob: 0, t: agora }; x.v = 5e6; return true }
    if (a == 'ftira') { const k = D.k[id]; if (!k) return nao('foi'); x.v = k.cx; k.cx = 0; return x.v > 0 || mu }
    if (a == 'terreno') { const t = OB[m.t] ? m.t : '', n = txt(m.n, 22); if (!t) return nao('foi'); if (n.length < 3 || !limpo(n) || LIGA.test(n)) return nao('nome'); if (U.length >= 6 || U.filter(k => D.o[k]?.f < 10).length >= 3) return nao('max'); if (Object.keys(D.o).length >= 300) return nao('cheio'); const q = { t, n, dn: id, d: no, pp: eu.pp, f: 1, e: 0, pg: 0, q: 80, t0: agora, c: num(m.c, 0, 7) }; if (m.ct && D.k[m.ct]) { q.ct = String(m.ct); D.k[q.ct].ob++ } const p = obP(q, 0); if (din < p) return nao('preco'); q.pg = p; const k = 'o' + (++D.n).toString(36); D.o[k] = q; U.push(k); x.i = k; x.v = p; return true }
    if (a == 'pen') { const s = num(m.s, 0, 2); for (const k of (Array.isArray(m.l) ? m.l : []).slice(0, 8)) { const q = D.o[txt(k, 8)]; if (q?.dn != id) continue; if (q.pn == 2 && !s) q.rt = agora; if (s) { q.pn = s; delete q.pv } else delete q.pn } return true }
    if (!o) return nao('foi');
    if (a == 'compra') { if (meu || !o.pv || o.pn) return nao('foi'); if (din < o.pv) return nao('preco'); if (num(m.p, 0, 1e18) != o.pv) return nao('mudou'); if (U.length >= 6) return nao('max'); D.cr[o.dn] = (D.cr[o.dn] || 0) + o.pv + (o.f >= 10 ? obR(o, agora) : 0); D.u[o.dn] = (D.u[o.dn] || []).filter(k => k != m.i); x.v = o.pv; Object.assign(o, { dn: id, d: no, pp: eu.pp, rt: agora }); delete o.pv; U.push(m.i); return true }
    if (!meu) return nao('poder');
    if (a == 'paga') { if (o.f >= 10 || o.e || o.ev) return nao('foi'); let v = 0; if (m.tudo) for (let i = o.f; i < 10; i++) v += obP(o, i); else v = obP(o, o.f); if (din < v) return nao('preco'); if (m.tudo) o.au = 1; firma(o, v); o.pg += v; x.v = v; obAnda(o, agora); return true }
    if (a == 'dec') { const e = OBE[o.ev]?.[num(m.o, 0, 2)]; if (!e) return nao('foi'); const ok = Math.random() < e[0], v = Math.round(OB[o.t][0] * (ok ? e[1] : e[2]) / 100); x.ok = ok ? 1 : 0; x.v = v; x.at = ok ? e[3] : e[4]; x.k = o.ev; o.pg += Math.max(0, v); o.q = Math.max(40, Math.min(110, (o.q ?? 80) + (ok ? 6 : -8))); o.dl = x.at; delete o.ev; if (o.au) obAnda(o, agora); return true }
    if (o.pn && (o.pn == 2 || a == 'venda' || a == 'banco')) return nao('pen');
    if (a == 'renda') { if (o.f < 10) return nao('foi'); x.v = obR(o, agora); if (x.v < 1) return nao('cedo'); o.rt = agora; return true }
    if (a == 'venda') { o.pv = m.p ? num(m.p, 1e6, 1e14) : 0; if (!o.pv) delete o.pv; return true }
    if (a == 'banco') { if (o.f < 10) return nao('foi'); x.v = Math.round(obV(o, agora) * .75); delete D.o[m.i]; D.u[id] = U.filter(k => k != m.i); return true }
    return nao('foi');
  }, ob0);
  const V = (k, o) => ({ i: k, t: o.t, n: o.n, d: o.d, pp: o.pp, c: o.c, f: o.f, e: o.e, ini: o.i, pv: o.pv || 0, val: obV(o, agora), q: o.q, k: D.k[o.ct]?.n || '', ...(o.dn == id ? { me: 1, pn: o.pn || 0, pg: o.pg, ev: o.ev || '', au: o.au || 0, px: o.f < 10 ? obP(o, o.f) : 0, fa: OBC.reduce((s, _, i) => i >= o.f ? s + obP(o, i) : s, 0), rr: o.f >= 10 ? obR(o, agora) : 0 } : {}) }), L = Object.entries(D.o);
  return { id, r, x, ag: agora, me: L.filter(q => q[1].dn == id).map(q => V(...q)), l: L.filter(q => q[1].dn != id).sort((a, b) => (b[1].pv ? 1 : 0) - (a[1].pv ? 1 : 0) || OB[b[1].t][0] - OB[a[1].t][0]).slice(0, 40).map(q => V(...q)), ks: Object.entries(D.k).map(([i, k]) => ({ i, n: k.n, d: k.d, pp: k.pp, ob: k.ob })).slice(0, 40), k: D.k[id] || null, cr: D.cr[id] || 0, mk: Object.fromEntries(Object.keys(OB).map(t => [t, Math.round(obM(t, agora) * 100)])) };
}
function obSinal(D, id, agora) { if (!D) return 0; const cr = D.cr[id] || 0, n = (D.u[id] || []).filter(k => { const o = D.o[k]; return o && o.f < 10 && !o.au && (!o.e || agora >= o.e) || o?.ev }).length; return cr ? [n, cr] : n ? [n] : 0 }
// STAND DE CARROS: um só dono; recebe de cada carro vendido na banda e importa do Dubai
const SDV = 2e9, SDN = { kup: 6e4, uso: 3e5, kan: 45e4, swi: 8e5, sve: 35e5, ngo: 45e5, jip: 15e5, bie: 19e5, eco: 25e5, gt: 6e6, vxr: 12e6 }, SDI = { dsu: 45e6, dmi: 9e7, dfa: 12e7, dga: 19e7, dro: 3e8, zba: 9e6, zkr: 22e6, jsa: 15e5, jfu: 28e6, gbe: 38e6, gmu: 75e6, uca: 32e6, uli: 55e6, cpa: 25e5, cdr: 6e6 }, SDP = { ae: ['d', 30], za: ['z', 10], jp: ['j', 45], de: ['g', 60], us: ['u', 60], cn: ['c', 30] }, SDE = { mil: [[.6, 25, 0], [.95, 8, 0], [1, 0, 0]], rou: [[.7, 0, 12], [.45, 6, 18], [1, 0, 8]], pro: [[.8, 0, 4], [.4, 5, 20], [.15, 0, 25]], cel: [[.75, 18, 4], [.5, 30, 8], [1, 3, 0]], fis: [[.9, 0, 3], [.35, 0, 22], [.6, 0, 10]], mec: [[.9, 6, 5], [.5, 0, 10], [.2, 0, 22]] }, SDS = 30 * 864e5;
async function stands(st, id, m, eu, agora) {
  const a = String(m?.a || ''), no = eu.n && !PROIB.test(eu.n) && !RESERV.test(eu.n) ? eu.n : 'Jogador'; let r = 'ok', x = {};
  const { d: D } = await muda(st, 'stand', D => {
    r = 'ok'; x = {}; let mu = sdVira(D, agora); const dono = D.dn == id, k = txt(m.k, 4), nao = q => { r = q; return mu }, lg = (n, t, v) => { D.lg.push([agora, n, t, v]); D.lg = D.lg.slice(-40) };
    if (dono && agora - D.v > 6e5) { D.v = agora; D.d = no; D.pp = eu.pp; mu = true } if (dono && !D.ev && D.tv > 0 && agora - (D.et || 0) > 4 * 36e5) { const K = Object.keys(SDE).filter(q => q != D.ek); D.ev = D.ek = K[Math.random() * K.length | 0]; D.et = agora; mu = true }
    if (a == 'cred') { x.v = D.cr[id] || 0; delete D.cr[id]; return x.v > 0 || mu }
    if (a == 'compra') { const p = !D.dn || agora - D.v > SDS ? SDV : D.pv; if (dono) return nao('ja'); if (!p) return nao('foi'); if (num(m.v, 0, 1e18) < p) return nao('preco'); if (num(m.p, 0, 1e18) != p) return nao('mudou'); if (D.dn) D.cr[D.dn] = (D.cr[D.dn] || 0) + p + D.cx; Object.assign(D, { dn: id, d: no, pp: eu.pp, cx: 0, tv: 0, tk: 0, tx: 0, pv: 0, v: agora, t: agora, et: agora, ev: '', lg: [] }); lg(no, 'Comprou o stand', 0); x.v = p; return true }
    if (a == 'carro') { const im = SDI[k], p = im ? D.st[k]?.p : SDN[k]; if (!p) return nao('foi'); if (im && !(D.st[k].q > 0)) return nao('esgotou'); if (num(m.p, 0, 1e18) != p) return nao('mudou'); if (im) D.st[k].q--; x.v = p; if (D.dn) { const b = im ? p : Math.round(p * .3), t = Math.round(b * .05), g = b - t; D.tx = (D.tx || 0) + t; D.cx += g; D.tv++; D.tk += g; lg(no, k, g) } return true }
    if (a == 'ver') return mu;
    if (!dono) return nao('poder');
    if (a == 'importa') { const pa = SDP[m.pa]; if (!pa) return nao('foi'); D.en ||= []; if (D.en.length >= 6) return nao('mar'); const L = Object.entries(m.L || {}).filter(q => SDI[q[0]] && q[0][0] == pa[0]).map(([q, n]) => [q, num(n, 0, 20)]).filter(q => q[1]); if (!L.length) return nao('foi'); if (L.some(([q, n]) => (D.st[q]?.q || 0) + n > 60)) return nao('cheio'); let n9 = 0; for (const [q, n] of L) n9 += n; D.en.push({ pa: m.pa, L, n: n9, i: agora, t: agora + pa[1] * 6e4 }); lg(no, 'Encomendou ' + n9 + (n9 == 1 ? ' carro' : ' carros'), 0); x.n = n9; return true }
    if (a == 'preco') { if (!D.st[k]) return nao('foi'); D.st[k].p = num(m.p, SDI[k] * .9, SDI[k] * 2); return true }
    if (a == 'nome') { const n = txt(m.n, 22); if (n.length < 3 || PROIB.test(n) || RESERV.test(n) || LIGA.test(n)) return nao('nome'); D.n = n; D.c = num(m.c, 0, 7); return true }
    if (a == 'dec') { const e = SDE[D.ev]?.[num(m.o, 0, 2)]; if (!e) return nao('foi'); const ok = Math.random() < e[0], b = Math.max(2e6, Math.min(3e8, D.cx)), v = Math.round(ok ? b * e[1] / 100 : -Math.min(D.cx, b * e[2] / 100)); D.cx += v; x.ok = ok ? 1 : 0; x.v = v; x.k = D.ev; D.ev = ''; if (v) lg(no, v > 0 ? 'Boa decisão' : 'Prejuízo', v); return true }
    if (a == 'tira') { x.v = D.cx; D.cx = 0; return x.v > 0 || mu }
    if (a == 'venda') { D.pv = m.v ? num(m.v, 1e8, 1e13) : 0; return true }
    return nao('foi');
  }, sd0);
  const eD = D.dn == id, l = D.dn && agora - D.v > SDS;
  return { id, r, x, pv: !D.dn || l ? SDV : eD ? 0 : D.pv, nm: D.dn ? D.n || '' : '', cr9: D.c || 0, d: D.dn ? { n: D.d, pp: D.pp, me: eD ? 1 : 0 } : null, st: D.st, cr: D.cr[id] || 0, ...(eD ? { me: { cx: D.cx, tv: D.tv, tk: D.tk, pv: D.pv, tx: D.tx || 0, en: D.en || [], ev: D.ev || '', ag: agora, lg: D.lg } } : {}) };
}
const sd0 = () => ({ dn: '', d: '', pp: '', cx: 0, tv: 0, tk: 0, pv: 0, v: 0, st: {}, lg: [], cr: {}, en: [] });
// os navios chegam sozinhos: alguns atrasam-se uma vez
function sdVira(D, agora) { let mu = false; for (const e of [...(D.en || [])]) if (agora >= e.t) { mu = true; if (!e.a && Math.random() < .2) { e.a = 1 + (Math.random() * 3 | 0); e.t = agora + (e.t - e.i) * .5; continue } for (const [q, n] of e.L) { D.st[q] ||= { q: 0, p: Math.round(SDI[q] * 1.35) }; D.st[q].q += n } D.en = D.en.filter(z => z != e); D.lg.push([agora, 'Porto', 'Chegaram ' + e.n + (e.n == 1 ? ' carro' : ' carros'), 0]) } return mu }
function sdSinal(D, id) { if (!D) return null; const u = D.lg[D.lg.length - 1]; return D.dn == id ? [D.n || 'Stand de ' + D.d, 1, D.tv, u?.[1] || '', u?.[2] || '', u?.[3] || 0] : D.cr[id] ? [D.n || '', 0, 0, '', '', 0, D.cr[id]] : D.dn ? [D.n || 'Stand de ' + D.d, 0] : null }
// IMPERIO DA NOITE: casas noturnas dos jogadores, na Cidade Nova. Espetaculos de danca, bebidas virtuais e dinheiro do jogo
const NN = [['Bar de bairro', 8e5, 500, 18, 3e3], ['Lounge', 6e6, 1500, 45, 2e4], ['Discoteca', 4e7, 4e3, 110, 12e4], ['Clube de luxo', 2.5e8, 1e4, 220, 7e5], ['Império', 1.5e9, 25e3, 420, 35e5]], NF = ['dj', 'seg', 'bar', 'mes', 'dan', 'lim', 'ger'], NE = ['som', 'luz', 'dec', 'vip'], NQ = [0, .8, 1.6, 2.8], NC = [0, 300, 1200, 4e3], NB = [.3, .6, 1.5, 4, 15], NPF = ['ger', 'dj', 'dan', 'seg', 'mes', 'rec', 'pro', 'bar', 'con', 'mar'], nH = 36e5;
const nn0 = () => ({ n: 0, c: {}, u: {}, cr: {}, j: [] }), nR = c => NN[c.v - 1][2], nEst = c => { const s = NF.reduce((a, k) => a + (c.f[k] || 0), 0) / 21, e = NE.reduce((a, k) => a + (c.e[k] || 0), 0) / 12, m = Object.keys(c.fr).length; return Math.round(Math.max(0, Math.min(5, 5 * (.32 * s + .24 * e + .1 * (c.f.seg || 0) / 3 + .22 * c.rp / 100 + .12 * (c.av[1] ? c.av[0] / c.av[1] / 5 : .5)) + Math.min(.4, m * .1))) * 10) / 10 }, nAb = (c, t) => { if (c.fc > t) return 0; if (c.dv) return 0; if (c.h) return 1; const h = new Date(t + nH).getUTCHours(); return h >= 20 || h < 6 ? 1 : 0 }, nDia = t => new Date(t + nH).toISOString().slice(0, 10), nLg = (c, t, n, k, v) => { c.lg.push([t, n, k, v]); c.lg = c.lg.slice(-40) },
  nSal = c => Math.round(NF.reduce((a, k) => a + NQ[c.f[k] || 0], 0) * nR(c)), nGas = c => ({ sal: nSal(c), ren: NN[c.v - 1][4], luz: Math.round(nR(c) * (1.5 + NE.reduce((a, k) => a + (c.e[k] || 0), 0) * .5) * (c.h ? 1.3 : 1)), pub: Math.round(nR(c) * (c.pu || 0) * 3) });
function nHoje(c, t) { const d = nDia(t); if (c.hj.d != d) { c.on9 = c.hj; c.hj = { d, ent: 0, beb: 0, vip: 0, fes: 0, gor: 0, des: 0, imp: 0, cl: 0, re: 0 } } return c.hj }
function nVira(D, agora) {
  let mu = false;
  for (const i in D.c) { const c = D.c[i]; let n = 0; const es = nEst(c), r = nR(c);
    while (agora - c.t > 6e4 * 3 && n++ < 80) { const p = Math.min(nH, agora - c.t) / nH, t = c.t + p * nH; c.t = t; mu = true; const j = nHoje(c, t); if (!nAb(c, t)) { const g = Math.round((NN[c.v - 1][4] + nSal(c) * .4) * p * (c.dv ? 0 : 1)); c.cx -= g; j.des += g; continue }
      const h = new Date(t + nH).getUTCHours(), hf = h >= 20 || h < 4 ? 1.5 : h >= 17 ? .9 : .35, pf = Math.max(.04, Math.min(1.5, Math.exp(-(c.pe / r - 1) * .7))), cl = NN[c.v - 1][3] * (.1 + es / 5) * hf * pf * (1 + (c.pu || 0) * .15) * (.85 + Math.random() * .3) * p, ent = Math.round(cl * c.pe), beb = Math.round(cl * r * (.7 + .3 * (c.f.bar || 0))), vip = Math.round((c.e.vip || 0) * r * 4 * p * es / 5), G = nGas(c), g = Math.round((G.sal + G.ren + G.luz + G.pub) * p), im = Math.max(0, Math.round((ent + beb + vip - g) * .1));
      c.cx += ent + beb + vip - g - im; j.ent += ent; j.beb += beb; j.vip += vip; j.des += g; j.imp += im; j.cl += cl; c.rp = Math.max(0, Math.min(100, c.rp + (es > 2.5 ? .15 : -.1) * p)) }
    if (c.cx < -nR(c) * 400 && !c.dv) { c.dv = 1; c.av9 = 'fal'; D.j.push([agora, 'As luzes de "' + c.n + '" apagaram-se: a casa tem dívidas.']) }
    if (c.ev && agora - c.ev.t > 8 * nH && c.f.ger) { const e = c.ev; delete c.ev; nLg(c, agora, 'O gerente resolveu um problema', 'ev', 0); void e }
    for (const p in c.pr) if (agora - c.pr[p].t > 3 * 864e5) { D.cr[p] = (D.cr[p] || 0) + c.pr[p].v; delete c.pr[p]; mu = true } }
  D.j = D.j.slice(-40); return mu;
}
const NEV = { mil: [['aceita', 40, 6, -30, -8], ['sobe', 80, 4, -5, -4], ['recusa', 0, 3, 0, -1]], cel: [['vip', 25, 12, -10, -3], ['publica', 10, 9, -5, -10], ['discreto', 5, 6, 0, 1]], pol: [['colabora', -4, 6, -15, 2], ['advoga', -12, 3, -20, -8], ['atrasa', 0, 0, -35, -16]], rou: [['queixa', 5, 4, -12, 1], ['perdoa', -5, 5, -15, -3], ['procura', 12, 3, -12, -6]], con: [['seguranca', -3, 5, -12, -8], ['musica', 0, 4, -6, -10], ['policia', -5, 3, -8, -2]], riv: [['paga', -15, 5, -20, -2], ['contrata', -8, 7, -15, -6], ['ri', 0, 2, -5, -9]], inv: [['ouve', 30, 3, -25, -5], ['recusa', 0, 4, 0, 0], ['exige', 60, 5, -5, -7]], ins: [['mostra', 0, 8, -10, -5], ['limpa', -6, 6, -12, -6], ['fecha', -10, 2, -10, -1]], eme: [['ambulancia', -4, 10, -8, 2], ['medico', -8, 6, -12, -10], ['esconde', 0, -4, -30, -25]], esc: [['fala', 0, 9, -5, -12], ['cala', 0, 2, -8, -10], ['festa', -10, 12, -20, -8]], luz: [['gerador', -10, 9, -15, -2], ['velas', 5, 10, -10, -8], ['devolve', -20, 6, -20, 0]], gre: [['aumenta', -10, 10, -12, 4], ['conversa', -2, 7, -10, -6], ['despede', 0, -3, -25, -14]], aci: [['reune', 0, 6, -12, -5], ['compra', -20, 5, -25, -3], ['ignora', 0, 1, -20, -10]], noi: [['champanhe', 60, 8, -15, 2], ['guarda', 35, 3, 10, 0], ['sorteia', 15, 14, -5, 6]] };
async function noites(st, id, m, eu, ban, chefe, agora) {
  const a = String(m?.a || ''), limpo = x => x && !PROIB.test(x) && !RESERV.test(x), no = limpo(eu.n) ? eu.n : 'Jogador', on = (await st.get('estado', LE))?.on || {}; let r = 'ok', x = {}, cartas = [];
  const { d: D } = await muda(st, 'noite', D => {
    r = 'ok'; x = {}; cartas = []; let mu = nVira(D, agora); const U = D.u[id] || [], c = D.c[txt(m.i, 8)], dono = c?.dn == id, R9 = c ? nR(c) : 0, nao = k => { r = k; return mu }, J = t => { D.j.push([agora, t]); D.j = D.j.slice(-40) }, muD = (k, de, p) => { const q = D.c[k]; D.u[de] = (D.u[de] || []).filter(z => z != k); (D.u[p] ||= []).push(k); q.dn = p };
    for (const k of U) { const q = D.c[k]; if (q && (q.d != no || q.pp != eu.pp)) { q.d = no; q.pp = eu.pp; mu = true } if (q && !q.ev && !q.dv && agora - q.et > 3 * nH) { const K = Object.keys(NEV).filter(z => z != q.ek && (z != 'aci' || Object.keys(q.ac).length) && (!['riv', 'inv', 'noi'].includes(z) || q.v > 1)); q.ev = { k: q.ek = K[Math.random() * K.length | 0], t: agora }; q.et = agora; mu = true } }
    if (a == 'cria') { const n = txt(m.n, 20); if (U.length >= 3) return nao('max'); if (n.length < 3 || !limpo(n) || LIGA.test(n) || Object.values(D.c).some(q => q.n.toLowerCase() == n.toLowerCase())) return nao('nome'); if (Object.keys(D.c).length >= 300) return nao('cheio'); const k = 'n' + (++D.n).toString(36); D.c[k] = { n, s: num(m.s, 0, 11), c: num(m.c, 0, 7), dn: id, d: no, pp: eu.pp, v: 1, pe: 500, h: 1, cx: 1e5, rp: 45, f: { dj: 0, seg: 0, bar: 1, mes: 0, dan: 0, lim: 0, ger: 0 }, e: { som: 1, luz: 0, dec: 0, vip: 0 }, fr: {}, pd: {}, ac: {}, pr: {}, av: [0, 0], va: {}, lg: [], hj: {}, t: agora, t0: agora, et: agora - 2 * nH, en: {}, ...(chefe || /^rigo$/i.test(no) ? { o: 1 } : {}) }; nHoje(D.c[k], agora); (D.u[id] ||= []).push(k); x.i = k; J('Abriu uma nova casa na Cidade Nova: "' + n + '", de @' + no + '.'); return true }
    if (a == 'cred') { x.v = D.cr[id] || 0; delete D.cr[id]; return x.v > 0 || mu }
    if (!c) return a == 'ver' || a == 'viu' ? mu : nao('foi');
    // ---- quem visita
    if (a == 'cli') { const k = m.k; if (!nAb(c, agora)) return nao('fechado'); const j = nHoje(c, agora), fr = c.fr[id]; let v = 0, d = '';
      if (k == 'ent') { if (dono || fr || c.ac[id] || c.en[id] > agora - 3 * nH) { x.v = 0; return mu } v = c.pe; c.en[id] = agora; for (const q in c.en) if (agora - c.en[q] > 3 * nH) delete c.en[q]; j.ent += v; j.re++; d = 'entrada' } else if (!(c.en[id] > agora - 4 * nH) && !dono && !fr && !c.ac[id]) return nao('porta');
      else if (k == 'beb') { v = Math.round(R9 * NB[num(m.b, 0, 4)] / 50) * 50; j.beb += v; d = 'bebida' } else if (k == 'vip') { if (!c.e.vip) return nao('foi'); v = R9 * 8; j.vip += v; d = 'mesa VIP' } else if (k == 'gor') { v = num(m.v, 100, 1e8); j.gor += v; d = 'gorjeta' } else if (k == 'fes') { v = R9 * 40; if (c.fe?.t > agora) return nao('festa'); const t = ['aniversário', 'vitória', 'noivado', 'negócios', 'amigos'][num(m.b, 0, 4)]; c.fe = { n: no, id, x: t, t: agora + 2 * nH }; j.fes += v; d = 'festa privada'; J('🎉 Festa de ' + t + ' de @' + no + ' em "' + c.n + '"!') } else return nao('foi');
      if (num(m.v, 0, 1e15) < v && k != 'gor') { x.v = v; return nao('preco') } c.cx += v; x.v = v; nLg(c, agora, no, d, v); if (!dono) c.av9 = 'pg:' + no + ':' + d + ':' + v; return true }
    if (a == 'ava') { if (dono || !c.en[id]) return nao('porta'); if (c.va[id] == nDia(agora)) return nao('ja'); c.va[id] = nDia(agora); const K = Object.keys(c.va); if (K.length > 300) delete c.va[K[0]]; if (c.av[1] >= 60) { c.av[0] *= .8; c.av[1] *= .8 } const e = num(m.e, 1, 5); c.av[0] += e; c.av[1]++; c.rp = Math.max(0, Math.min(100, c.rp + (e - 3) * .8)); nLg(c, agora, no, 'deu ' + e + ' estrelas', 0); return true }
    if (a == 'pede') { if (dono || c.fr[id]) return nao('ja'); if (!NPF.includes(m.f)) return nao('foi'); if (Object.keys(c.pd).length >= 20) return nao('cheio'); c.pd[id] = { n: no, pp: eu.pp, f: m.f, t: agora }; c.av9 = 'pd:' + no; return true }
    if (a == 'turno') { const f = c.fr[id]; if (!f) return nao('foi'); if (agora - (f.t || 0) < 25 * 6e4) { x.f = Math.ceil((25 * 6e4 - agora + f.t) / 6e4); return nao('cedo') } if (!nAb(c, agora)) return nao('fechado'); const q = num(m.q, 0, 100); f.t = agora; f.x = (f.x || 0) + 1; const s = Math.max(0, Math.min(c.cx, Math.round(f.s * (.5 + q / 200) / 50) * 50)); c.cx -= s; nHoje(c, agora).des += s; f.st = Math.max(0, Math.min(100, f.st + (s >= f.s * .7 ? 2 : -12))); c.rp = Math.max(0, Math.min(100, c.rp + (q - 45) / 60)); x.v = s; nLg(c, agora, no, 'salário', -s); return true }
    if (a == 'aumento') { const f = c.fr[id]; if (!f) return nao('foi'); f.au = 1; c.av9 = 'au:' + no; return true }
    if (a == 'larga') { if (!c.fr[id]) return nao('foi'); delete c.fr[id]; c.av9 = 'ls:' + no; return true }
    if (a == 'prop') { const p = num(m.p, 1, 100), v = num(m.v, 1e4, 1e14); if (dono) return nao('foi'); if (c.pr[id]) D.cr[id] = (D.cr[id] || 0) + c.pr[id].v; c.pr[id] = { n: no, p, v, t: agora }; c.av9 = 'pr:' + no; return true }
    if (a == 'tudo') { if (!c.pv || dono) return nao('foi'); if (num(m.v, 0, 1e15) < c.pv) return nao('preco'); if ((D.u[id] || []).length >= 3) return nao('max'); const v = c.pv; let so = 0; for (const q in c.ac) { const z = Math.round(v * c.ac[q].p / 100); so += z; if (q != id) D.cr[q] = (D.cr[q] || 0) + z; else x.d = z } D.cr[c.dn] = (D.cr[c.dn] || 0) + v - so; cartas.push([c.dn, 'Vendeu "' + c.n + '" por ' + v + ' Kz. O dinheiro está em Império da Noite.']); J('VENDIDO: @' + no + ' comprou "' + c.n + '" a @' + c.d + '.'); muD(txt(m.i, 8), c.dn, id); c.ac = {}; c.d = no; c.pp = eu.pp; delete c.pv; x.v = v; return true }
    // ---- quem manda
    if (!dono) return nao('poder');
    if (a == 'poe') { const v = num(m.v, 1, 1e14); c.cx += v; if (c.cx >= 0) delete c.dv; nLg(c, agora, no, 'investiu', v); return true }
    if (a == 'div') { const v = num(m.v, 1, 1e14); if (v > c.cx) return nao('caixa'); c.cx -= v; let s = 0; for (const q in c.ac) { const z = Math.floor(v * c.ac[q].p / 100); s += z; D.cr[q] = (D.cr[q] || 0) + z } x.v = v - s; x.s = s; nLg(c, agora, no, 'dividendos', -v); return true }
    if (a == 'poeP') { c.pe = num(m.v, 0, R9 * 10); return true } if (a == 'hora') { c.h = c.h ? 0 : 1; return true } if (a == 'pub') { c.pu = num(m.v, 0, 3); return true }
    if (a == 'func') { const k = m.k, q = num(m.q, 0, 3); if (!NF.includes(k)) return nao('foi'); const v = q > (c.f[k] || 0) ? Math.round(R9 * 20 * q) : 0; if (v > c.cx) return nao('caixa'); c.cx -= v; c.f[k] = q; return true }
    if (a == 'equi') { const k = m.k, q = (c.e[k] || 0) + 1; if (!NE.includes(k) || q > 3) return nao('max'); const v = R9 * NC[q]; if (v > c.cx) return nao('caixa'); c.cx -= v; c.e[k] = q; nLg(c, agora, 'Equipamento', k, -v); return true }
    if (a == 'sobe') { if (c.v >= 5) return nao('max'); const v = NN[c.v][1]; if (v > c.cx) return nao('caixa'); c.cx -= v; const p = c.pe / R9; c.v++; c.pe = Math.round(nR(c) * p / 50) * 50; J('"' + c.n + '" cresceu: agora é ' + NN[c.v - 1][0].toLowerCase() + '!'); return true }
    if (a == 'aceita') { const p = txt(m.p, 12), q = c.pd[p]; if (!q) return nao('foi'); if (Object.keys(c.fr).length >= 4 + c.v * 2) return nao('cheio'); delete c.pd[p]; c.fr[p] = { n: q.n, pp: q.pp, f: q.f, s: num(m.v, R9 * 2, R9 * 60), st: 70, x: 0, t: 0 }; cartas.push([p, 'Foi contratad@ em "' + c.n + '"! Vá à Cidade Nova, entre na casa e comece o seu turno.']); J('@' + q.n + ' trabalha agora em "' + c.n + '".'); return true }
    if (a == 'recusa') { delete c.pd[txt(m.p, 12)]; return true }
    if (a == 'sala') { const f = c.fr[txt(m.p, 12)]; if (!f) return nao('foi'); const v = num(m.v, R9 * 2, R9 * 60); f.st = Math.max(0, Math.min(100, f.st + (v > f.s ? 20 : v < f.s ? -30 : 0))); f.s = v; delete f.au; return true }
    if (a == 'demite') { const p = txt(m.p, 12); if (!c.fr[p]) return nao('foi'); delete c.fr[p]; cartas.push([p, 'Já não trabalha em "' + c.n + '".']); return true }
    if (a == 'pac') { const p = txt(m.p, 12), q = c.pr[p]; if (!q) return nao('foi'); const S = Object.values(c.ac).reduce((s, z) => s + z.p, 0); if (S + q.p > 100) return nao('max'); delete c.pr[p]; c.cx += q.v; if (c.cx >= 0) delete c.dv; const z = c.ac[p] ||= { n: q.n, p: 0 }; z.p += q.p; z.n = q.n; nLg(c, agora, q.n, 'comprou ' + q.p + '% da casa', q.v); cartas.push([p, 'A sua proposta foi aceite: tem ' + z.p + '% de "' + c.n + '".']); const me = 100 - S - q.p; if (z.p > me && (D.u[p] || []).length < 3) { delete c.ac[p]; if (me > 0) c.ac[id] = { n: no, p: me }; muD(txt(m.i, 8), id, p); c.d = q.n; x.perdeu = 1; J('REVIRAVOLTA: @' + q.n + ' tomou o controlo de "' + c.n + '".') } else J('@' + q.n + ' comprou ' + q.p + '% de "' + c.n + '".'); return true }
    if (a == 'pre') { const p = txt(m.p, 12), q = c.pr[p]; if (!q) return nao('foi'); delete c.pr[p]; D.cr[p] = (D.cr[p] || 0) + q.v; cartas.push([p, 'A sua proposta para "' + c.n + '" foi recusada. O dinheiro voltou: veja em Império da Noite.']); return true }
    if (a == 'vende') { const v = num(m.v, 0, 1e14); if (v) c.pv = v; else delete c.pv; return true }
    if (a == 'viu') { if (!c.av9) return mu; delete c.av9; return true }
    if (a == 'dec') { const e = c.ev, T = NEV[e?.k]?.find(z => z[0] == m.o); if (!T) return nao('foi'); delete c.ev; const b = Math.random() < .5 + ((c.f.ger || 0) + (['con', 'pol'].includes(e.k) ? c.f.seg || 0 : 0)) * .05 ? 1 : 0, v = Math.round(R9 * T[b ? 1 : 3] * 10), rp = T[b ? 2 : 4]; c.cx += v; c.rp = Math.max(0, Math.min(100, c.rp + rp)); x = { b, v, rp, k: e.k }; if (!b && rp <= -10 && Math.random() < .6) { c.fc = agora + 2 * nH; x.fc = 1; J('🚨 "' + c.n + '" foi encerrada pelas autoridades durante duas horas.') } else if (rp >= 9) J('⭐ Noite histórica em "' + c.n + '". Toda a cidade fala nisso.'); else if (rp <= -8) J('Escândalo em "' + c.n + '". Os clientes estão a ir embora.'); nLg(c, agora, 'Acontecimento', b ? 'correu bem' : 'correu mal', v); return true }
    return mu;
  }, nn0);
  if (!D) return { id, r: 'nao' };
  if (cartas.length) await entrega(st, 'gestor', { n: 'Na Banda', b: '', pp: 'logo', erros: [], ca: cartas.filter(q => /^[0-9a-f]{12}$/.test(q[0])).map(([pa, t], i) => ({ pa, x: '🌃 ' + t, c: 'no' + agora + i, g: 1 })) }, true, agora);
  const pub = (k, c) => ({ i: k, n: c.n, s: c.s, c: c.c, d: c.d, pp: c.pp, dn: c.dn == id ? 1 : 0, v: c.v, pe: c.pe, es: nEst(c), ab: nAb(c, agora), h: c.h, fc: c.fc > agora ? c.fc - agora : 0, q: globalThis.bandaSala?.('n:' + k) || 0, fe: c.fe?.t > agora ? { n: c.fe.n, x: c.fe.x } : null, pv: c.pv || 0, vp: c.e.vip, e: c.e, f: c.f, eu: c.fr[id] || null, pd: c.pd[id] ? 1 : 0, ac: c.ac[id]?.p || 0, fr: Object.entries(c.fr).map(([i, f]) => ({ n: f.n, f: f.f, on: on[i] ? 1 : 0 })), rf: nR(c), o: c.o || ban.includes(c.dn) ? 1 : 0 });
  const K = Object.keys(D.c).filter(k => !ban.includes(D.c[k].dn));
  return { id, r, x, cr: D.cr[id] || 0, l: K.map(k => pub(k, D.c[k])).sort((p, q) => q.q - p.q || q.es - p.es).slice(0, 80), me: (D.u[id] || []).filter(k => D.c[k]).map(k => { const c = D.c[k]; return { ...c, i: k, es: nEst(c), ab: nAb(c, agora), g: nGas(c), rf: nR(c), va: 0, en: 0, fr: Object.entries(c.fr).map(([i, f]) => ({ id: i, ...f, on: on[i] ? 1 : 0 })), pd: Object.entries(c.pd).map(([i, f]) => ({ id: i, ...f })), pr: Object.entries(c.pr).map(([i, f]) => ({ id: i, ...f })), ac: Object.entries(c.ac).map(([i, f]) => ({ id: i, ...f })), lg: c.lg.slice().reverse(), q: globalThis.bandaSala?.('n:' + k) || 0, fc: c.fc > agora ? c.fc - agora : 0 } }), j: D.j.slice(-15).reverse() };
}
const nSinal = (D, id) => { for (const k of D?.u[id] || []) { const c = D.c[k]; if (c?.av9 || c?.ev) return [k, c.av9 || '', c.ev ? 1 : 0] } return D?.cr[id] ? ['', 'cr', 0] : null };
// NOTICIAS DA BANDA: so acontecimentos verdadeiros e publicos. Nunca conversas, telefones nem valores
const NTC = { casa: /^[a-z]{2,8}$/, carro: /^[a-z0-9]{2,8}$/, emig: /^(br|fr|us|ca)$/, emp: /^[a-z]{2,8}$/, hab: /^[a-z]{2,8}$/, lar: /^(ani|chu|jan|noi|cas|ina|rev|nas|sur|lux)$/ };
// caixa de opinioes: cada jogador diz como se sente (1 a 5) e o que melhorava. So o dono le
async function opina(st, id, m, eu, chefe, agora) {
  const a = String(m?.a || ''); let r = 'nao';
  if (a == 'envia' && !chefe) { const nt = num(m.nt, 1, 5) | 0, s = txtP(m.s, 700); if (s.length < 2) return { id, r: 'curto' }; await muda(st, 'opin', D => { const M = D.l.filter(z => z.id == id); if (M.some(z => z.s == s)) { r = 'ok'; return false } if (M.length && agora - M.at(-1).t < 2e4 || M.filter(z => agora - z.t < DIA).length >= 6) { r = 'calma'; return false } D.l.push({ i: ++D.q, id, n: eu.n, b: eu.b, pp: eu.pp, nt, s, t: agora, v: 0 }); D.l = D.l.slice(-1500); r = 'ok'; return true }, () => ({ q: 0, l: [] })); return { id, r } }
  if (!chefe) return { id, r };
  const { d: D } = await muda(st, 'opin', D => { r = 'ok'; if (a == 'lidas') { for (const z of D.l) if (z.i <= +m.i) z.v = 1; return true } if (a == 'apaga') { D.l = D.l.filter(z => z.i != +m.i); return true } return false }, () => ({ q: 0, l: [] }));
  const c = [0, 0, 0, 0, 0], ja = new Set(); for (const z of [...D.l].reverse()) if (!ja.has(z.id)) { ja.add(z.id); c[z.nt - 1]++ } // conta a ultima nota de cada pessoa
  return { id, r, l: D.l.slice(-300).reverse(), c, t: D.l.length };
}
export async function noti(st, id, n, pp, k, x, agora, um) { // um: so pode acontecer uma vez na vida
  n = String(n || ''); if (!n || PROIB.test(n) || RESERV.test(n) || /^rigo$/i.test(n.trim())) return; x = txt(x, 24);
  await muda(st, 'noti', D => { const ja = D.l.filter(z => z[2] == id); if (ja.some(z => z[1] == k && z[5] == x && (um || agora - z[0] < DIA)) || ja.filter(z => agora - z[0] < DIA).length >= 8) return false; D.l.push([agora, k, id, txt(n, 16), /^[a-z]{1,3}\d?$/.test(pp) ? pp : 'eu', x]); D.l = D.l.slice(-80); return true }, () => ({ l: [] }));
}
// quem visitou o perfil de cada um; 'q' (pediu em namoro) só entre quem disse que está livre
export async function visitas(st, id, eu, l, E, ban, LV, agora) {
  const n = String(eu?.n || ''); if (!n || PROIB.test(n) || RESERV.test(n) || /^rigo$/i.test(n.trim())) return;
  const L = l.slice(0, 6).filter(q => Array.isArray(q) && /^[0-9a-f]{12}$/.test(q[0]) && q[0] != id && LV[q[0]] && !ban.includes(q[0]) && (q[1] == 'v' || q[1] == 'q' && E.on[id]?.nq && E.on[q[0]]?.nq)); if (!L.length) return;
  await muda(st, 'vis', D => { let m = false; for (const [pa, k] of L) { const z = (D.l[pa] || []).filter(a => agora - a[0] < 14 * DIA), a = z.find(a => a[2] == id); if (a && agora - a[0] < 6e5 && (k == 'v' || a[1] == 'q')) continue; D.l[pa] = [[agora, a?.[1] == 'q' ? 'q' : k, id, txt(n, 16), /^[a-z]{1,3}\d?$/.test(eu.pp) ? eu.pp : 'eu'], ...z.filter(a => a[2] != id)].slice(0, 20); m = true } const K = Object.keys(D.l); if (K.length > 800) K.sort((a, b) => D.l[a][0][0] - D.l[b][0][0]).slice(0, 100).forEach(k => delete D.l[k]); return m }, () => ({ l: {} }));
}
const ntUsa = (st, id, eu, b, z, agora) => { // o que se cria ou compra nos mundos partilhados
  if (z?.r != 'ok' || !eu) return z; const q = (k, x) => noti(st, id, eu.n, eu.pp, k, x, agora).then(() => z);
  if (b.ob?.a == 'firma') return q('firma', b.ob.n); if (b.ob?.a == 'terreno') return q('obra', ''); if (b.sd?.a == 'compra') return q('stand', ''); if (b.sd?.a == 'carro') return q('luxo', b.sd.k);
  if (b.nn?.a == 'cria') return q('noite', b.nn.n); if (b.lg?.a == 'cria') return q('clube', b.lg.n); if (b.rp?.a == 'cand') return q('cand', ''); return z };
const ntLista = async (st, ban, agora) => ((await st.get('noti', LE))?.l || []).filter(z => !ban.includes(z[2]) && agora - z[0] < 14 * DIA).slice(-16).reverse();
function ntEst(L, H, agora) { // hoje, novos, novos em 7 dias, total e minutos de jogo por pessoa hoje
  const v = Object.values(L || {}), h = dia(agora), d = Object.values(H?.l || {}).map(q => q.d?.[h] || 0).filter(n => n > 0);
  return { h: v.filter(z => dia(z.p1) == h).length, n: v.filter(z => dia(z.p0) == h).length, s: v.filter(z => agora - z.p0 < 7 * DIA).length, t: v.length, m: d.length ? Math.round(d.reduce((a, n) => a + n, 0) / d.length) : 0 };
}
export async function trata(st, b, agora = Date.now()) {
  // falhas tecnicas dos telemoveis (sem nomes nem identificacao), para se poderem corrigir
  if (b?.falhas) return resp({ falhas: Object.entries((await st.get('falhas', { type: 'json', consistency: 'strong' }))?.l || {}).map(([m, v]) => ({ m, ...v })).sort((x, y) => y.t - x.t), fluidez: Object.entries((await st.get('fluidez', { type: 'json', consistency: 'strong' }))?.l || {}).map(([k, v]) => ({ k, n: v.n, fps: Math.round(v.f / v.n), pior: Math.round(v.p / v.n), v: v.v, t: v.t })).sort((x, y) => y.t - x.t) });
  // fluidez medida nos telemoveis, junta por placa grafica (sem nomes nem identificacao)
  if (b?.flz) { const q = b.flz, l = (x, n) => String(x || '').replace(/[^\w .()-]/g, '').slice(0, n), f = Math.round(+q.f), p = Math.round(+q.p); if (f > 0 && f < 250 && p >= 0 && p < 250) await muda(st, 'fluidez', D => { const k = [l(q.g, 40), 'q' + (+q.q | 0), 'm' + l(q.m, 3)].join(' '), x = D.l[k] ??= { n: 0, f: 0, p: 0 }; x.n++; x.f += f; x.p += p; x.t = agora; x.v = l(q.v, 12); const K = Object.keys(D.l); if (K.length > 150) K.sort((x, y) => D.l[x].t - D.l[y].t).slice(0, 20).forEach(z => delete D.l[z]); return true }, () => ({ l: {} })); return resp({ ok: 1 }) }
  if (b?.err) { const l = (x, n) => String(x || '').replace(/https?:\S+/g, '').replace(/[^\p{L}\d .,:;()_'=<>\-/]/gu, '').slice(0, n), m = l(b.err, 160); if (m.length > 3 && !(m in {})) await muda(st, 'falhas', D => { const q = D.l[m] ??= { n: 0 }; q.n++; q.t = agora; q.a = l(b.a, 90); const k = Object.keys(D.l); if (k.length > 60) k.sort((x, y) => D.l[x].t - D.l[y].t).slice(0, 10).forEach(z => delete D.l[z]); return true }, () => ({ l: {} })); return resp({ ok: 1 }) }
  if (b?.nvs === 1 || b?.nvs === -1) { await nuVisita(muda, st, b.nvs, agora); return resp({ ok: 1 }) }
  // copia do jogo: chega ja fechada com o codigo da pessoa; aqui ninguem a consegue abrir
  const hx = v => typeof v == 'string' && /^[0-9a-f]{32}$/.test(v);
  if (hx(b?.cp)) { if (typeof b.d != 'string' || b.d.length < 40 || b.d.length > 5e5 || !/^[A-Za-z0-9+/]+=*$/.test(b.d)) return resp({ r: 'nao' }); await st.setJSON('c:cop' + b.cp, { l: [b.d], t: agora }); return resp({ r: 'ok' }) }
  if (hx(b?.cr)) return resp({ d: (await st.get('c:cop' + b.cr, { type: 'json', consistency: 'strong' }))?.l?.[0] || '' });
  if (typeof b?.k != 'string' || !/^[0-9a-f]{32}$/.test(b.k)) return resp({ erro: 'chave' }, 400);
  const id = sha('jog:' + b.k).slice(0, 12), chefe = typeof b.ad == 'string' && sha('na-banda:' + b.ad.trim().toUpperCase()) == CHEFE;
  const tn = chefe && !!b.tn, vis = chefe && !tn; // modo teste do dono: os outros veem um jogador normal, e nada conta para tabelas
  let novo = false, fresco = false;
  const vazio = () => ({ on: {}, ms: [], ge: [], ban: [], q: [], seq: 1 });
  if (b.s && !tn) { // primeira ligacao desta sessao: anota no livro de entradas
    await muda(st, 'livro', L => { const z = L[id]; fresco = !z; novo = !z || agora - z.p0 < 12 * 3600e3; L[id] = { ...(z?.pf ? { pf: z.pf } : {}), ...(z?.rf ? { rf: z.rf } : {}), n: txt(b.p?.n, 16), b: txt(b.p?.b, 24), pp: txt(b.p?.pp, 3), p0: z?.p0 || agora, p1: agora, v: (z?.v || 0) + 1 }; const ks = Object.keys(L); if (ks.length > 3000) ks.sort((x, y) => L[x].p1 - L[y].p1).slice(0, 300).forEach(k => delete L[k]); return true }, () => ({}));
  }
  // numeros do jogo: so para o dono; os jogadores so mandam tempos e passos, nunca conversas
  if (b.nuv) { if (!chefe) return resp({ id, r: 'nao' }); const Z = Object.keys((await st.get('assa', LE))?.z || {}), te = Object.keys((await st.get('assa', LE))?.te || {}), L = await st.get('livro', LE) || {}; return resp({ id, nuv: await nuVer(st, [id, ...((await st.get('estado', LE))?.ban || []), ...Z, ...te, ...Object.keys(L).filter(i => /^rigo$/i.test(String(L[i].n || '').trim()))], agora, b.nuv) }) }
  if (b.nu && typeof b.nu == 'object' && !chefe) { const eu = (await st.get('livro', LE))?.[id]; if (eu) try { await nuGuarda(muda, st, id, b.nu, eu.p0, agora) } catch (e) { console.error(e) } if (b.so) return resp({ ok: 1 }) }
  if (b.ip && typeof b.ip == 'object') { const eu = (await st.get('livro', LE))?.[id], E = await st.get('estado', LE), ban = E?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao', l: [], me: [], e: [], si: '' }); return resp(await impo(st, id, b.ip, eu, ban, E?.on?.[id]?.pa || 'ao', agora)) }
  if (['volta', 'juiz', 'carta'].includes(b.nbh)) { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (eu && !ban.includes(id)) await noti(st, id, eu.n, eu.pp, 'hist', '1', agora, 1) }
  if (b.opn && typeof b.opn == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao' }); return resp(await opina(st, id, b.opn, eu, chefe, agora)) }
  if (b.tv && typeof b.tv == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao', l: [] }); return resp(await tvb(st, id, b.tv, eu, ban, agora)) }
  if (b.fp && typeof b.fp == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao', s: [], m: [] }); return resp(await flay(st, id, b.fp, eu, ban, chefe, agora)) }
  if (b.jjo && typeof b.jjo == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id) || !FPV.ce) return resp({ id, r: 'nao' }); return resp({ id, ...await FPV.ce.jojo(id, b.jjo) }) } // o Kota Jojo responde a perguntas
  if (b.pb && typeof b.pb == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao', l: [] }); return resp(await parab(st, id, b.pb, eu, ban, chefe, agora)) }
  if (b.ob && typeof b.ob == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao' }); return resp(await ntUsa(st, id, chefe ? null : eu, b, await obras(st, id, b.ob, eu, agora), agora)) }
  if (b.sd && typeof b.sd == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao' }); return resp(await ntUsa(st, id, chefe ? null : eu, b, await stands(st, id, b.sd, eu, agora), agora)) }
  if (b.nn && typeof b.nn == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao' }); return resp(await ntUsa(st, id, chefe ? null : eu, b, await noites(st, id, b.nn, eu, ban, chefe, agora), agora)) }
  if (b.lg && typeof b.lg == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao' }); return resp(await ntUsa(st, id, chefe ? null : eu, b, await clubes(st, id, b.lg, eu, ban, chefe, agora), agora)) }
  if (b.rp && typeof b.rp == 'object') { const L9 = await st.get('livro', LE) || {}, eu = L9[id], E = await st.get('estado', LE), ban = E?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao' }); return resp(await ntUsa(st, id, chefe ? null : eu, b, await republica(st, id, b.rp, eu, L9, ban, E?.on || {}, chefe || /^rigo$/i.test(String(eu.n || '').trim()), agora), agora)) }
  if (b.gg && typeof b.gg == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao' }); return resp(await (async () => { const z = await gangs(st, id, b.gg, eu, ban, chefe, agora); if (z.x?.p && b.gg.a == 'assa' && z.r == 'ok') toque(z.x.p); return z })()) }
  if (b.lj && typeof b.lj == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao', i: {}, f: {}, ra: {}, top: [] }); const z = await loja(muda, st, id, b.lj, agora); if (z.r == 'ok' && b.lj.a == 'compra') await imposto(st, 'loj', z.x, agora); return resp(z) }
  if (b.ix && typeof b.ix == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao', o: [], a: [], h: [], cs: {}, d: null }); const z = await importa(muda, st, id, b.ix, agora); if (z.r == 'ok' && b.ix.a == 'alf' && z.d?.n >= 100 && !chefe) await noti(st, id, eu.n, eu.pp, 'carga', String(z.d.n), agora); if (z.r == 'ok' && z.x < 0) await imposto(st, 'adu', -z.x, agora); return resp(z) }
  const cs9 = b.hmc && typeof b.hmc == 'object' ? b.hmc : b.slc; if (cs9 && typeof cs9 == 'object') { // O Silencio e O Homem Que Nao Existe: desconfiancas da banda, acusacao certa e tabela
    const h9 = cs9 === b.hmc;
    const L9 = await st.get('livro', LE) || {}, eu = L9[id], ban = (await st.get('estado', LE))?.ban || [], K = await st.get('assa', LE); if (!eu || ban.includes(id)) return resp({ id, r: 'nao', n: 0, top: [], v: { t: 0, o: {} } });
    const rig = n => /^rigo$/i.test(String(n || '').trim()), fora = i => ban.includes(i) || !!K?.te?.[i] || !!K?.z?.[i] || rig(L9[i]?.n), nome = n => !n || PROIB.test(n) || RESERV.test(n) ? 'Jogador' : n;
    const z = await silencio(muda, st, id, cs9, { ...eu, n: nome(eu.n) }, !chefe && !fora(id), q => fora(q[0]), agora, h9 ? HOM : undefined); if (z.novo) await slMarca(st, id, { ...eu, n: nome(eu.n) }, agora, h9 ? HMN : SLN); return resp(z);
  }
  if (b.ci && typeof b.ci == 'object') { const L9 = await st.get('livro', LE) || {}, eu = L9[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao', l: [], ss: [] }); return resp(await cinema(muda, st, id, b.ci, agora, L9, ban, n => n && !PROIB.test(n) && !RESERV.test(n) ? String(n).slice(0, 14) : 'Jogador')) }
  if (b.iv && typeof b.iv == 'object') { const L9 = await st.get('livro', LE) || {}, eu = L9[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao', o: {}, p: {}, zm: {} }); const z = await imoveis(muda, st, id, b.iv, agora, k => { const n = L9[k]?.n; return n && !ban.includes(k) && !PROIB.test(n) && !RESERV.test(n) ? String(n).slice(0, 16) : 'Jogador' }); if (z.novo && !chefe) await noti(st, id, eu.n, eu.pp, 'imov', z.novo, agora); if (z.r == 'ok' && z.x < 0) await imposto(st, 'emp', -z.x, agora); return resp(z) }
  if (b.ex && typeof b.ex == 'object') { const L9 = await st.get('livro', LE) || {}, eu = L9[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao', e: [], h: [], c: [], eco: [], ct: {} }); const z = await empresa(muda, st, id, b.ex, agora, L9, ban, n => !PROIB.test(n) && !RESERV.test(n)); if (!chefe) { if (z.novo) await noti(st, id, eu.n, eu.pp, 'empx', z.novo, agora); for (const f of z.fal || []) if (!PROIB.test(f)) await noti(st, id, eu.n, eu.pp, 'fali', f, agora) } return resp(z) }
  if (b.mc && typeof b.mc == 'object') { const eu = (await st.get('livro', LE))?.[id], ban = (await st.get('estado', LE))?.ban || []; if (!eu || ban.includes(id)) return resp({ id, r: 'nao', l: [], e: [], sn: '' }); const z = await merc(st, id, b.mc, eu, ban, agora); if (z.r == 'ok' && b.mc.a == 'por' && ['emp', 'imo'].includes(b.mc.t) && !chefe) { const q = (z.l || []).filter(q => q.eu && q.t == b.mc.t && !q.vd).sort((p, q) => (q.d || q.h || 0) - (p.d || p.h || 0))[0]; if (q) await noti(st, id, eu.n, eu.pp, b.mc.t == 'emp' ? 'vemp' : 'vimo', String(q.q).slice(0, 26), agora) } if (z.r == 'ok' && b.mc.a == 'compra') await imposto(st, 'mer', +b.mc.v, agora); return resp(z) }
  // convites: quem entrou pelo link de um amigo. So conta quem nunca jogou, e depois de dois minutos no jogo
  let cvR = 0; const cv = typeof b.cv == 'string' && /^[0-9a-f]{12}$/.test(b.cv) && b.cv != id ? b.cv : '';
  if (cv) {
    if (fresco) await muda(st, 'livro', L => L[id] && L[cv] && !L[id].rf ? (L[id].rf = cv, true) : false, () => ({}));
    const eu = (await st.get('livro', LE))?.[id];
    if (eu?.rf != cv) cvR = 'nao'; else if (agora - eu.p0 >= 12e4 && !b.sair) {
      await muda(st, 'cv:' + cv, C => { if (C.l.some(q => q[0] == id)) return false; if (C.l.length >= 200 || C.l.filter(q => agora - q[2] < DIA).length >= 20) { C.x = (C.x || 0) + 1; return true } C.l.push([id, txt(b.p?.n, 16), agora]); return true }, () => ({ l: [] })); cvR = 'ok'; await soma2(st, ['v'], agora);
    }
  }
  if (b.apaga) { // o jogador apagou o perfil: tira tudo
    const rf = (await st.get('livro', LE))?.[id]?.rf; if (rf) await muda(st, 'cv:' + rf, C => { const q = C.l.find(q => q[0] == id); if (q) q[1] = 'Jogador'; return !!q }, () => ({ l: [] }));
    await muda(st, 'cv:' + id, C => C.l.length ? (C.l = [], true) : false, () => ({ l: [] }));
    await muda(st, 'livro', L => L[id] ? delete L[id] : false, () => ({}));
    await muda(st, 'placar', L => L.l?.[id] ? delete L.l[id] : false, () => ({ l: {} })); await muda(st, 'pontos', L => L.l?.[id] ? delete L.l[id] : false, () => pontos0(null)); await muda(st, 'horas', L => L.l?.[id] ? delete L.l[id] : false, () => ({ l: {} }));
    await muda(st, 'assa', D => { let m = false; if (D.s?.[id]) { delete D.s[id]; m = true } for (const z of D.l) { const k = z.l.findIndex(q => q[0] == id); if (k >= 0) { z.l[k] = ['', 'Jogador', '', z.l[k][3]]; m = true } } return m }, () => ({ l: [] }));
    await muda(st, 'rec', D => D[id] ? delete D[id] : false, () => ({})); await muda(st, 'lid', D => D[id] ? delete D[id] : false, () => ({}));
    await muda(st, 'ricos', D => D.l[id] ? delete D.l[id] : false, () => ({ l: {} })); await muda(st, 'vis', D => { let m = false; if (D.l[id]) { delete D.l[id]; m = true } for (const k in D.l) { const n = D.l[k].filter(z => z[2] != id); if (n.length != D.l[k].length) { m = true; if (n.length) D.l[k] = n; else delete D.l[k] } } return m }, () => ({ l: {} })); await muda(st, 'noti', D => { const n = D.l.length; D.l = D.l.filter(z => z[2] != id); return D.l.length != n }, () => ({ l: [] }));
    await muda(st, 'parab', D => { let m = D.l[id] ? delete D.l[id] : false; for (const k in D.l) { const z = D.l[k]; if (z.p[id]) m = delete z.p[id]; if (z.m.some(q => q.id == id)) { z.m = z.m.filter(q => q.id != id); m = true } } return m }, pb0);
    await muda(st, 'flapoio', A => { let m = A.l[id] ? delete A.l[id] : false; for (const k in A.l) { const z = A.l[k]; if (z.v[id]) m = delete z.v[id]; if (z.r[id]) m = delete z.r[id]; if (z.m.some(q => q.id == id)) { z.m = z.m.filter(q => q.id != id); m = true } } return m }, fa0);
    await muda(st, 'tvb', D => D.l[id] ? delete D.l[id] : false, tv0);
    await muda(st, 'flay', D => { let x = false; for (const c of ['p', 'd', 'n', 'q']) if (D.dn?.[c]?.[id] !== undefined) { delete D.dn[c][id]; x = true } if (D.fg?.id == id) { D.fg = null; x = true } if (D.rb?.cm?.[id] !== undefined) { delete D.rb.cm[id]; x = true } if (D.rb?.c == id) { fpSai(D, id); x = true } if (D.vt?.[id]) { delete D.vt[id]; x = true } if (!D.l[id] && !D.sel[id] && D.ld?.id != id && !D.m.some(z => z.id == id)) return x; if (D.ld?.id == id) D.ld = null; delete D.l[id]; delete D.sel[id]; D.m = D.m.filter(z => z.id != id); return true }, fp0);
    await muda(st, 'merc', D => { let m = false; for (const i in D.l) { const z = D.l[i]; if (z.de == id && !z.vd) { delete D.l[i]; m = true } else { if (z.de == id && z.vd) { z.vd.s = 1; z.n = 'Jogador'; m = true } if (z.vd?.id == id) { z.vd.a = 1; z.vd.n = 'Jogador'; m = true } if (z.of.some(o => o.id == id)) { z.of = z.of.filter(o => o.id != id); m = true } if (z.rs?.id == id) z.rs = 0; if (z.le?.b?.id == id) { z.le = z.le.x ? 0 : { ...z.le, b: null, nb: 0, p: [] }; m = true } if (z.vd?.a && z.vd.s) delete D.l[i] } } if (D.es?.[id]) { delete D.es[id]; m = true } for (const k in D.av) if (D.av[k].b == id || D.av[k].s == id) { delete D.av[k]; m = true } return m }, mk0);
    await nuApaga(muda, st, id); await ljApaga(muda, st, id); await emxApaga(muda, st, id); await imvApaga(muda, st, id); await cineApaga(muda, st, id); await slApaga(muda, st, id); await muda(st, 'imx:' + id, D => D.n ? (D.o = {}, D.a = [], D.op = [], D.h = [], D.g = [], D.n = 0, true) : false, () => ({ n: 0 }));
    await muda(st, 'repub', D => rpTira(D, id), rp0);
    await muda(st, 'surp', D => { const q = D.l.find(q => q[0] == id); if (q) q[1] = 'Jogador'; return !!q }, () => ({ s: 0, l: [] }));
    await muda(st, 'desa', D => { const a = D.ant?.l.find(q => q[0] == id); if (a) { a[0] = ''; a[1] = 'Jogador'; a[2] = ''; a[3] = 'eu' } if (D.gi == id) D.g = D.gi = ''; return D.l[id] ? delete D.l[id] : !!a }, d0);
    const gA = [], gF = []; await muda(st, 'grp', D => { let m = false; for (const k in D) if (D[k].m.includes(id)) { m = true; gA.push(k); D[k].m = D[k].m.filter(q => q != id); if (D[k].e) delete D[k].e[id]; if (!D[k].m.length) { delete D[k]; gF.push(k) } else if (D[k].d == id) D[k].d = D[k].m[0] } return m }, () => ({}));
    for (const k of gA) await muda(st, 'c:' + k, C => { const n = C.l.length; C.l = C.l.filter(z => z.de != id); return C.l.length != n }, () => ({ l: [] })); await limpaG(st, gF);
    await muda(st, 'caixa', X => X.d[id] ? delete X.d[id] : false, () => ({ seq: 0, d: {} })); await muda(st, 'c:' + id, C => { C.l = []; return true }, () => ({ l: [] }));
    await muda(st, 'estado', E => { delete E.on[id]; E.ge = E.ge.filter(z => z.id != id); E.ms = E.ms.filter(m => m.de != id && m.para != id); return true }, vazio);
    return resp({ id, apagado: 1 });
  }
  let r = {}; const { d: E, ok } = await muda(st, 'estado', E => { r = aplica(E, id, { ...b, novo, dono: chefe }, vis, agora); return r.mudou }, vazio);
  if (!ok) return resp({ id, tenta: 1 });
  if (r.ban) return resp({ id, ban: 1 });
  if (r.ca?.length) await entrega(st, id, r, vis, agora);
  if (!chefe && Array.isArray(b.e) && b.e.some(m => ['liga', 'atende', 'msg', 'carta', 'geral', 'convite'].includes(m?.k))) nuFala(id);
  if (Array.isArray(b.e)) for (const z of new Set(b.e.slice(0, 8).filter(m => TOCA.has(m?.k) && typeof m.para == 'string').map(m => m.para))) if (z != id) toque(z);
  if (r.ex?.length) await zap(st, id, r, vis, agora);
  { const n = Object.keys(E.on).length, h = dia(agora), D = await st.get('stat', LE); if (n > (D?.d?.[h] || 0)) await muda(st, 'stat', D => { D.d[h] = Math.max(D.d[h] || 0, n); D.pm = Math.max(D.pm || 0, n); for (const k of Object.keys(D.d).sort().slice(0, -30)) delete D.d[k]; return true }, () => ({ d: {}, pm: 0 })) }
  if (!b.sair && !chefe && !tn && !r.cheio) await pico(st, id, Object.keys(E.on).length, agora);
  // as contas do dono (Rigo) aparecem online, mas ficam fora de todas as listas
  await limpaR(st); const RZ = (await st.get('assa', LE))?.z || {}, LV = await st.get('livro', LE) || {}, eRigo = n => /^rigo$/i.test(String(n || '').trim()), fl = chefe || !!RZ[id] || eRigo(r.n), banL = [...E.ban, ...Object.keys(RZ), ...Object.keys(LV).filter(i => eRigo(LV[i].n))];
  if (b.f && typeof b.f == 'object' && !tn) await regista(st, id, { ...b.f, agora });
  const temP = Number.isFinite(b.p?.tp) && !b.sair, PT = tn ? await st.get('pontos', LE) : temP && (b.s || b.r || r.mp) ? await soma(st, id, { ...b.p, n: r.n || 'Jogador' }, agora) : null;
  if (r.jt?.length) await soma2(st, r.jt, agora);
  const u = Number(b.u) || 0, sai = { id, ag: agora, ch: vis ? 1 : 0, on: [], ms: E.ms.filter(m => m.para == id && m.i > u).map(({ c, t, ...m }) => ({ ...m, h: agora - t })), seq: E.seq, erros: r.erros };
  if (r.cheio) sai.cheio = 1; // nada do que veio foi tratado: quem mandou dinheiro volta a mandar
  const TD = Object.keys(E.on), eu9 = E.on[id]; if (r.ir) sai.ir = r.ir; if (r.ao) sai.ao = 1; let VE = null; if (TD.length > VEZ) { sai.nt = TD.length; const L = TD.filter(k => k != id), d = k => { const z = E.on[k]; return z.pa != (eu9?.pa || 'ao') ? 1e9 : Math.hypot(z.x - (eu9?.x || 0), z.y - (eu9?.y || 0)) }, falo = new Set([...SALAS.values()].filter(z => !z.pod && (z.w.has(id) || !z.pv && z.w.size)).flatMap(z => [...z.w.keys()]).slice(0, 40)), de = new Set(E.ms.filter(m => m.para == id || m.de == id).map(m => m.para == id ? m.de : m.para)); const P9 = L.filter(k => d(k) < 1e9).map(k => [d(k), k]).sort((x, y) => x[0] - y[0]).slice(0, 70).map(z => z[1]); VE = new Set([...P9, ...L.filter(k => E.on[k].ch || falo.has(k) || de.has(k)), ...L.sort().slice(0, 50)]) }
  for (const k in E.on) if (k != id && (!VE || VE.has(k))) { const { r: _, lc, wk, tp, sc, fz, nq, mk, ty, ...v } = E.on[k]; if (ty == id || ty == 'gestor' && chefe) v.ty = 1; if (nq) { v.nq = 1; if (E.on[id]?.nq) v.mk = mk } v.fz = chefe ? fz || '' : !fz ? '' : /^(fora|msg|preso|m[a-z]+|jala|cena|viv)$/.test(fz) && !/^mota$/.test(fz) ? 'oc' : fz; sai.on.push({ id: k, ...v }) }
  { const V = [...SALAS.values()].filter(z => !z.pod && !z.pv && z.w.size > (z.ab ? 0 : 1)).map(z => [z.s, [...z.w.keys()], z.ab || 0, z.ab ? Math.round((agora - z.n) / 1000) : 0]); if (V.length) sai.vz = V } // quem esta numa chamada aberta
  if (E.td && !chefe && !b.sair && agora - E.td.t < DIA && (b.s || b.r || agora - E.td.t < 9e4)) sai.td = E.td; // o dono mencionou todos
  if (E.sv?.length) sai.sv = E.sv; // selos entregues pelo dono
  if (!b.sair) { const l = await recolhe(st, id, Number(b.cu) || 0, chefe, agora); if (l.length) sai.ca = l }
  if (!b.sair && (b.s || b.r || b.dz || b.ds)) sai.dz = await desafio(st, id, b, r, fl, banL, agora);
  if (!b.sair && (b.s || b.r || b.cx)) sai.sx = await surpresa(st, id, b, r, fl, agora);
  if (vis && !b.sair) { const o = (await st.get('opin', LE))?.l.filter(z => !z.v).length; if (o) sai.opn = o }
  if (!b.sair && FPV.v && FPV.c == id) sai.pc = 1; // e a vez desta pessoa no palco
  if (!b.sair) { const D = mkFecha(await st.get('merc', LE), agora), s = mkSinal(D, id), n = Object.values(D?.l || {}).filter(z => !z.vd).length; if (s) sai.mk = s; if (n) sai.mn = n; const bq = globalThis.bandaBet?.(); if (bq) sai.bt = bq; const tq = tvAgora(await st.get('tvb', LE), E.ban || [], agora); if (tq) sai.tv = tq; const gk = gSinal(await st.get('gang', LE), id, agora); if (gk) sai.gk = gk; if (gvDeve(await st.get('repub', LE), id, agora)) { const C9 = []; await muda(st, 'repub', D => { rpVira(D, E.ban || [], agora); if (D.p?.id == id && D.gv) D.gv.vis = agora; rpG(D, agora, Object.keys(E.on || {}).length, C9); return true }, rp0); if (C9.length) await rpCartas(st, C9, agora) } const rp = rpSinal(await st.get('repub', LE), id, agora); if (rp) sai.rp = rp; const fa = (await st.get('clubes', LE))?.c[id]?.av; if (fa) sai.fa = fa; const ob9 = obSinal(await st.get('obras', LE), id, agora); if (ob9) sai.ob = ob9; const sd = sdSinal(await st.get('stand', LE), id); if (sd) sai.sd = sd; const nz = nSinal(await st.get('noite', LE), id); if (nz) sai.nz = nz; const si = imSinal(await st.get('imp', LE), id, E.on[id]?.pa || 'ao'); if (si) sai.si = si; const ix = await imxSinal(st, id, agora); if (ix) sai.ix = ix; const ex = await emxSinal(st, id); if (ex) sai.ex = ex; const iv = await imvSinal(st, id, agora); if (iv) sai.iv = iv; await fpPasso(st, banL, agora); const F = await st.get('flay', LE), fv = fpVivo(F || fp0(), agora) ? 1 : 0; { const T9 = fpT(agora).ed, ok = F?.ed == T9, u = fv && ok ? F.m.filter(z => !banL.includes(z.id)).at(-1) : null; sai.fp = { v: fv, e: ok && F.sel[id] ? 1 : 0, ed: T9, n: Object.keys(F?.l || {}).length, i: F?.l[id] ? 1 : 0, ...(ok && F.ld?.id == id && !F.ld.ok && !F.ld.nao ? { ld: F.ld.t } : {}), ...(F?.l[id] ? (q => ({ a: q.ap, c: q.nc }))(fpSoc(await st.get('flapoio', LE), id, id, banL)) : {}), ...(u ? { u: { n: u.n, pp: u.pp, s: u.s, k: u.k } } : {}) } } const G9 = (await st.get('parab', LE))?.l[id]; if (G9) sai.pb = Object.keys(G9.p).length + G9.m.filter(z => z.id != id).length }
  if (!b.sair && !chefe && !E.ban.includes(id)) await mbDeu(st, id, LV[id], agora);
  if (!b.sair && !tn && !E.ban.includes(id) && (b.s || b.r)) { const v = await devolve(st, id, b, chefe, E, LV, agora); if (v) sai.dv = v }
  if (!b.sair && !r.cheio && (b.s || b.r)) sai.rc = await ricos(st, id, b, r, fl, banL, agora);
  if (!b.sair && !r.cheio && (b.s || b.r || b.hj)) sai.hr = await horas(st, id, b, r, fl, banL, agora);
  if (b.ul && !b.sair) { const te = (await st.get('assa', LE))?.te || {}; sai.ul = Object.entries(LV).filter(([i, z]) => i != id && !E.on[i] && !te[i] && !banL.includes(i) && agora - z.p1 < DIA && z.n && !PROIB.test(z.n) && !RESERV.test(z.n) && !/^rigo$/i.test(z.n.trim())).sort((x, y) => y[1].p1 - x[1].p1).slice(0, 100).map(([i, z]) => [i, z.n, BAIRROS.includes(z.b) ? z.b : '', /^[a-z]{1,3}\d?$/.test(z.pp) ? z.pp : 'eu', z.p1]) }
  if (Array.isArray(b.vp) && !fl && !tn && !chefe && !E.ban.includes(id) && LV[id]) await visitas(st, id, { n: r.n || LV[id].n, pp: r.pp || LV[id].pp }, b.vp, E, banL, LV, agora);
  if (!b.sair && !r.cheio && (b.s || b.r || b.nw)) { const v = (await st.get('vis', LE))?.l?.[id]; sai.vp = (v || []).filter(z => !banL.includes(z[2]) && agora - z[0] < 14 * DIA) }
  if (Array.isArray(b.nt) && !fl && !tn && !E.ban.includes(id) && LV[id]) for (const q of b.nt.slice(0, 4)) if (Array.isArray(q) && Object.hasOwn(NTC, q[0]) && NTC[q[0]].test(String(q[1]))) await noti(st, id, r.n || LV[id].n, r.pp || LV[id].pp, q[0], q[1], agora);
  if (!b.sair && !r.cheio && (b.s || b.r || b.nw)) { sai.no = await ntLista(st, banL, agora); const pv = (await st.get('repub', LE))?.p; if (pv && !banL.includes(pv.id) && agora - pv.t < 7 * DIA) sai.no = [...sai.no, [pv.t, pv.c == 'golpe' ? 'golpe' : 'pres', pv.id, pv.n, pv.pp, '']].sort((x, y) => y[0] - x[0]); sai.eb = ntEst(LV, await st.get('horas', LE), agora); sai.eb.o = TD.length }
  if (cvR) sai.cvr = cvR; if (!b.sair) { const C = await st.get('cv:' + id, LE); if (C?.l.length) sai.cvt = [C.l.length, C.l.slice(-6).map(q => q[1])] }
  if (r.cheio) sai.cheio = 1;
  if (!b.sair && (b.s || b.r || b.dm || b.dir || r.gr)) { const l = await meusG(st, id), v = sha('gr:' + JSON.stringify(l)).slice(0, 10); if (b.gh != v) { sai.grs = l; sai.gh = v } }
  if (!b.sair && (b.s || b.r)) sai.op = pedidos(await st.get('ativ', LE), agora);
  if (b.dir) Object.assign(sai, await gente(st, id, E.ban, agora));
  if (b.g || b.dm) { const D = await st.get('lid', LE) || {}; sai.ld = { ...D[id] }; if (chefe) for (const k in D.gestor || {}) sai.ld[k] = Math.max(sai.ld[k] || 0, D.gestor[k]) } // quem le o dono do jogo le-o em 'Dicas da Banda'
  if (b.g) sai.ge = E.ge.map(geV);
  else if (Number.isFinite(b.gv)) { const l = E.ge.filter(m => m.t > b.gv).map(geV); if (l.length) sai.gv = l }
  if (Number.isFinite(b.gx)) { const l = (E.gx || []).filter(z => z.t > b.gx); if (l.length) sai.gx = l }
  if (!b.sair && !tn && (sai.rc || b.fh)) { const e = await estatuas(st, id, b, sai.rc, banL, LV, agora, sai.hr); if (e) sai.es = e }
  if ((b.s || b.r) && !tn) { const wk = txt(b.p?.wk, 10); if (/^\d{4}-\d\d-\d\d$/.test(wk)) { const { d } = await muda(st, 'placar', L => { if (L.wk && L.wk > wk) return false; if (L.wk != wk) { L.wk = wk; L.l = {} } const w = num(b.p?.wp, 0, 1e6), z = L.l[id]; if (z && z.wp == w && z.n == b.p.n && z.b == b.p.b) return false; if (!w && !z) return false; L.l[id] = { n: txt(b.p.n, 16), b: BAIRROS.includes(b.p.b) ? b.p.b : '', wp: w }; const ks = Object.keys(L.l); if (ks.length > 1500) ks.sort((x, y) => L.l[x].wp - L.l[y].wp).slice(0, 200).forEach(k => delete L.l[k]); return true }, () => ({ wk, l: {} })); if (d) { sai.wk = d.wk; sai.pl = Object.entries(d.l).filter(([i, v]) => !banL.includes(i) && !eRigo(v.n)).map(([i, v]) => ({ id: i, ...v })).sort((x, y) => y.wp - x.wp).slice(0, 200) } } }
  if (!b.sair && !r.cheio && Number.isFinite(b.p?.sc)) {
    let K = chefe ? await testa(st, id) : r.ms1 && !fl ? await descobre(st, id, r, num(b.p.sc, 0, 99), agora, b.p.sf) : await st.get('assa', LE), l = (K?.l || []).map(z => ({ t: z.t, l: z.l.filter(w => !banL.includes(w[0]) && !eRigo(w[1])) }));
    if (b.s || b.r) { const tr = new Set(banL); sai.slc = slSinal(await st.get('silen', LE), z => tr.has(z[0])); if (agora >= HOM.abre(1)) sai.hmc = slSinal(await st.get('homem', LE), z => tr.has(z[0])) }
    if (b.s || b.r) sai.sk = l.map(z => ({ t: z.t, l: z.l })); sai.ds = l.map(z => z.l[0]?.[0] || ''); { const M = melhores(K, banL); sai.dn = Object.fromEntries(M.map(q => [q[0], q[3]])); sai.pd = M.slice(0, 3).map(q => q[0]); if (b.s || b.r) sai.md = M.slice(0, 50).map(q => [...q, LV[q[0]]?.pp || 'eu']) } { const z = l.at(-1)?.l[0]; sai.sl = z ? [l.length, z[1], z[0]] : [0, '', ''] }
  }
  if (PT && (b.s || b.r)) { const PV = Object.fromEntries(Object.entries(PT.l).filter(([i, v]) => !banL.includes(i) && !eRigo(v.n))); sai.wk = 'sempre'; sai.top = estrelas(PV); sai.mg = PT.l[id] ? PT.l[id].g ?? PT.l[id].wp : 0; Object.assign(sai, selos(PV)); { const h = dia(agora); sai.nh = Object.values(await st.get('livro', LE) || {}).filter(z => dia(z.p1) == h).length } sai.tt = PT.t; sai.th = PT.h.d == dia(agora) ? PT.h.t : {}; sai.pl = Object.entries(PV).map(([i, { c, g, ...v }]) => ({ id: i, ...v })).sort((x, y) => y.wp - x.wp).slice(0, 200) }
  if (chefe && b.livro) { const L = await st.get('livro', { type: 'json', consistency: 'strong' }) || {}; sai.livro = Object.entries(L).map(([i, v]) => ({ id: i, ...v })).sort((x, y) => y.p0 - x.p0).slice(0, 200); sai.total = Object.keys(L).length; sai.est = conta(L, await st.get('stat', LE), agora); sai.est.pi = picoV(await st.get('pico', LE), L, agora); { const AV = await st.get('ativ', LE); sai.est.at = ativos(AV, agora); sai.est.vg = idas(AV, agora) } { const J = (await st.get('junto', LE))?.d || {}, s = {}; for (let i = 0; i < 7; i++) for (const [k, n] of Object.entries(J[dia(agora - i * DIA)] || {})) s[k] = (s[k] || 0) + n; sai.est.jt = { h: J[dia(agora)] || {}, s } } { const c = {}; for (const z of Object.values(L)) if (z.pf) c[z.pf] = (c[z.pf] || 0) + 1; sai.est.pf = Object.entries(c).sort((x, y) => y[1] - x[1]) } sai.q = E.q; sai.bans = E.ban }
  return resp(sai);
}

// Chamadas de voz: o som passa por aqui, de uns para os outros, e nao fica guardado em lado nenhum.
const MAXV = 15, PARES = new Map(); // jogar juntos: um mostra o jogo, o outro ajuda. So passa se os dois se escolheram
class Voz {
  constructor(est) { this.est = est; FPV.muda = () => { const s = SALAS.get('podcast'); if (s) this.sala(s) } }
  ha(s, d) { const t = JSON.stringify(d); for (const w of s.w.values()) try { w.ws.send(t) } catch { } }
  lista(s) { return [...s.w].map(([id, w]) => [w.i, id, w.n, w.mu]) }
  sala(s) { if (s.pod) { s.tm ??= setTimeout(() => { s.tm = null; this.ha(s, { t: 'sala', s: s.s, l: this.lista(s).filter(q => FPV.f.has(q[1])), pv: 0, mx: 300, n: s.w.size }) }, 700); return } this.ha(s, { t: 'sala', s: s.s, l: this.lista(s), pv: s.pv ? 1 : 0, mx: MAXV }) }
  liga(ws) {
    const c = { ws, id: '', s: null, i: 0, n: '', mu: 0, q: 0, tq: 0 }; try { ws.binaryType = 'arraybuffer' } catch { } ws.accept(); const t0 = setTimeout(() => { if (!c.id) ws.close() }, 8000);
    ws.addEventListener('message', e => { try { typeof e.data == 'string' ? this.texto(c, e.data) : this.som(c, e.data) } catch (x) { console.error(x) } });
    const fim = () => { clearTimeout(t0); if (ESP.get(c.id) === c) ESP.delete(c.id); if (c.fio) { if (FIOS.get(c.id) === ws) FIOS.delete(c.id); return } c.par ? this.parSai(c) : this.sai(c, 0) }; ws.addEventListener('close', fim); ws.addEventListener('error', fim);
  }
  par(c, d, E, nao) {
    const com = String(d.com || '').slice(0, 16), h = d.h ? 0 : 1, k = h ? com + '>' + c.id : c.id + '>' + com; if (!E.on[com] || com == c.id) return nao('fora');
    let p = PARES.get(k); if (!p) { if (PARES.size >= 40) return nao('cheia'); PARES.set(k, p = { k, w: [null, null], s: null }) }
    const v = p.w[h]; if (v) { v.par = null; try { v.ws.close() } catch { } } p.w[h] = c; c.par = p; c.h = h;
    if (p.w[0] && p.w[1]) { if (!p.s || !SALAS.has(p.s.s)) p.s = salaN(p.w[0].id, p.w[1].id, 1, Date.now()); for (const w of p.w) try { w.ws.send(JSON.stringify({ t: 'par', s: p.s?.s || '' })) } catch { } } else c.ws.send('{"t":"espera"}');
  }
  parPassa(c, x) {
    const n = typeof x == 'string' ? x.length : x.byteLength || 0; if (n > (typeof x == 'string' ? 600 : 2e5)) return; const a = Date.now(); if (a - c.tq > 1000) { c.tq = a; c.q = 0 } if (++c.q > 50) return;
    const o = c.par.w[1 - c.h]; if (o) try { o.ws.send(typeof x == 'string' ? '~' + x : x) } catch { }
  }
  parSai(c) { const p = c.par; c.par = null; if (p.w[c.h] !== c) return; p.w[c.h] = null; const o = p.w[1 - c.h]; if (o) try { o.ws.send('{"t":"foi"}') } catch { } else PARES.delete(p.k) }
  som(c, b) {
    if (c.par) return this.parPassa(c, b);
    const s = c.s; if (!(b instanceof ArrayBuffer) || !s || s.w.get(c.id) !== c || b.byteLength > 900 || b.byteLength < 8) return;
    if (s.pod) { if (!FPV.f.has(c.id)) return; FPV.t.set(c.id, Date.now()); if (FPV.t.size > 200) FPV.t.clear() }
    const a = Date.now(); if (a - c.tq > 1000) { c.tq = a; c.q = 0 } if (++c.q > 16) return; if (s.pod) FPV.ce?.som(c.id, b);
    const o = new Uint8Array(b.byteLength + 1); o[0] = c.i; o.set(new Uint8Array(b), 1); for (const w of s.w.values()) if (w !== c) try { w.ws.send(o.buffer) } catch { }
  }
  texto(c, t) {
    if (c.par) return this.parPassa(c, t);
    if (t.length > 300) return c.ws.close(); const d = JSON.parse(t); if (d.t == 'p' && c.id) return c.ws.send(t); if (c.fio) return; const s = c.s, E = this.est(), nao = m => { c.ws.send(JSON.stringify({ t: 'nao', m })); c.ws.close() };
    if (!c.id) {
      if (typeof d.k != 'string' || !/^[0-9a-f]{32}$/.test(d.k)) return c.ws.close(); c.id = sha('jog:' + d.k).slice(0, 12); const eu = E?.on[c.id]; if (!eu || E.ban.includes(c.id)) return nao('fora'); c.n = eu.ch ? 'Na Banda' : eu.n;
      if (d.aj) return this.par(c, d.aj, E, nao);
      if (d.fio) { c.fio = 1; const v = FIOS.get(c.id); FIOS.set(c.id, c.ws); if (v) try { v.close() } catch { } return c.ws.send('{"t":"fio"}') } // linha aberta: avisa logo quando ha chamada ou mensagem
      const dois = (a, b) => [...SALAS.values()].filter(z => !z.ab && z.g.size == 2 && z.g.has(a) && z.g.has(b) && Date.now() - z.n < 60e3).at(-1);
      if (d.lg) { const o = String(d.lg).slice(0, 12); if (!E.on[o] || o == c.id) return nao('fora'); const S = dois(c.id, o); if (S?.w.size) return this.entra(c, S); const v = ESP.get(c.id); c.esp = o; c.vai = S => { ESP.delete(c.id); this.entra(c, S) }; ESP.set(c.id, c); if (v) try { v.ws.close() } catch { } setTimeout(() => { if (ESP.get(c.id) === c) c.ws.close() }, 60000); return c.ws.send('{"t":"toca"}') } // quem liga fica ja com a voz pronta
      if (d.de) { const o = String(d.de).slice(0, 12), q = ESP.get(o); if (q?.esp == c.id) { const S = salaN(o, c.id, eu.ch || E.on[o]?.ch ? 1 : 0, Date.now()); if (!S) return nao('cheia'); q.vai(S); return this.entra(c, S) } } // atendeu: juntam-se no mesmo instante
      if (d.nova) { const a = Date.now(); if (a - (LIGS.get('rua' + c.id) || 0) < 1e4) return nao('calma'); LIGS.set('rua' + c.id, a); const z = salaN(c.id, '', 0, a); if (!z) return nao('cheia'); z.ab = c.id; return this.entra(c, z) } // chamada da rua: entra quem quiser
      if (d.pod || d.s == 'podcast') { if (!FPV.v) return nao('fechada'); let z = SALAS.get('podcast'); if (!z) { const a = Date.now(); SALAS.set('podcast', z = { s: 'podcast', pod: 1, g: new Set(), w: new Map(), p: new Map(), i: 0, pv: 0, t: a, n: a }) } if (z.w.size >= 300 && !FPV.f.has(c.id)) return nao('cheia'); return this.entra(c, z) }
      const S = typeof d.s == 'string' ? SALAS.get(d.s) : [...SALAS.values()].filter(z => !z.pod && z.g.has(c.id)).at(-1); if (!S) return nao('sala');
      if (S.g.has(c.id)) return this.entra(c, S); if (S.pv) return nao('privada'); if (!S.w.size) return nao('fechada'); if (S.w.size >= MAXV) return nao('cheia'); if (S.ab) { S.g.add(c.id); return this.entra(c, S) } if (S.p.size > 5) return nao('cheia');
      S.p.get(c.id)?.ws.close(); S.p.set(c.id, c); c.p = S; setTimeout(() => { if (S.p.get(c.id) === c) { S.p.delete(c.id); nao('resposta') } }, 30000); c.ws.send('{"t":"espera"}'); return this.ha(S, { t: 'quer', id: c.id, n: c.n });
    }
    if (d.t == 'mic' && s) { const v = d.v ? 1 : 0; if (c.mu !== v) { c.mu = v; this.sala(s) } return }
    if (d.t == 'sai') { this.sai(c, 1); return c.ws.close() } if (!s) return;
    if (s.pod) return;
    if (d.t == 'conv') { if (typeof d.id == 'string' && E?.on[d.id] && !E.ban.includes(d.id) && s.w.size < MAXV && s.g.size < 80) s.g.add(d.id); return } // quem esta na chamada pode chamar mais pessoas
    const q = s.p.get(d.id); if (d.t == 'sim' && q && s.w.size < MAXV) { s.p.delete(d.id); s.g.add(d.id); this.entra(q, s) } else if (d.t == 'nao' && q) { s.p.delete(d.id); q.ws.send('{"t":"nao","m":"resposta"}'); q.ws.close() } else if (d.t == 'pv') { s.pv = d.v ? 1 : 0; if (s.pv) for (const [k, z] of s.p) { s.p.delete(k); try { z.ws.send('{"t":"nao","m":"privada"}'); z.ws.close() } catch { } } this.sala(s) }
  }
  entra(c, s) { const v = s.w.get(c.id); if (v) { v.s = null; try { v.ws.close() } catch { } } c.s = s; c.p = null; c.i = s.i = (s.i % 250) + 1; s.w.set(c.id, c); s.t = Date.now(); c.ws.send(JSON.stringify({ t: 'dentro', s: s.s, i: c.i, v: 2 })); this.sala(s) }
  sai(c, quer) {
    if (c.p?.p.get(c.id) === c) c.p.p.delete(c.id); const s = c.s; if (!s || s.w.get(c.id) !== c) return; s.w.delete(c.id); c.s = null; if (quer) s.g.delete(c.id);
    if (!s.pod || FPV.f.has(c.id)) this.ha(s, { t: 'saiu', i: c.i, id: c.id, n: c.n, q: quer ? 1 : 0 }); this.sala(s); if (!s.w.size) setTimeout(() => { if (!s.w.size) SALAS.delete(s.s) }, 20000);
  }
}
// Fotos e ficheiros das mensagens: so quem enviou e quem recebe os pode abrir. Apagam-se ao fim de 30 dias.
const AXT = { jpg: 'image/jpeg', pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', txt: 'text/plain', csv: 'text/csv', mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', opus: 'audio/ogg', wav: 'audio/wav', mp4: 'video/mp4', webm: 'video/webm', '3gp': 'video/3gpp', voz: 'audio/webm' };
// Fotos de perfil: uma por jogador, pequena (ate 60 KB), guardada uma so vez. pfi:<id> = { a: codigo, t: envios }; pfd:<codigo> = imagem. Aparece logo; o dono ve todas e apaga a que quiser.
const PFT = /^[0-9a-f]{20}$/, PFI = /^[0-9a-f]{12}$/;
const pfTira = async (S, id) => { const z = await S.get('pfi:' + id); if (!z) return; await S.delete([z.a, z.p, z.r].filter(Boolean).map(k => 'pfd:' + k)); await S.put('pfi:' + id, { t: z.t }) };
async function perfilF(c, d, id, chefe, L, E, S, agora) {
  const a = c.pf, Q = await S.get('pfq'); // as que ainda esperavam aprovacao aparecem ja
  if (Q) { for (const w of Q) { const z = await S.get('pfi:' + w.id); if (z?.p) { const fora = z.a; z.a = z.p; delete z.p; await S.put('pfi:' + w.id, z); if (fora) await S.delete('pfd:' + fora) } } await S.delete('pfq') }
  if (a == 'ver') { // quem esta no ecra de quem pergunta, tudo num so pedido
    const ids = [...new Set((Array.isArray(c.l) ? c.l : []).filter(q => typeof q == 'string' && PFI.test(q)))].slice(0, 64), R = ids.length ? await S.get(ids.map(q => 'pfi:' + q)) : new Map(), l = {}, r = {}; // r: a segunda foto, a cara do boneco. So conta com as duas
    for (const q of ids) { const z = R.get('pfi:' + q); l[q] = z?.a && !E.ban?.includes(q) ? z.a : 0; if (l[q] && z.r) r[q] = z.r }
    const eu = await S.get('pfi:' + id);
    return resp({ l, r, eu: { a: eu?.a || 0 } });
  }
  if (a == 'lista') { // so o dono: todas as fotos, as mais novas primeiro
    if (!chefe) return resp({ erro: 'fora' }, 403); const f = [...await S.list({ prefix: 'pfi:' })].filter(([, z]) => z.a).map(([k, z]) => ({ id: k.slice(4), t: z.a, r: z.r, n: L[k.slice(4)]?.n || 'Jogador', d: z.t?.at(-1) || 0 })).sort((x, y) => y.d - x.d);
    return resp({ f: f.slice(0, 300), n: f.length });
  }
  if (a == 'tira') { if (c.r) { const z = await S.get('pfi:' + id); if (z?.r) { const f = z.r; delete z.r; await S.put('pfi:' + id, z); await S.delete('pfd:' + f) } return resp({ ok: 1 }) } const q = chefe && PFI.test(c.id) ? c.id : id; await pfTira(S, q); return resp({ ok: 1 }) }
  if (a != 'envia') return resp({ erro: 'mal' }, 400);
  if (d.length < 200 || d.length > 6e4) return resp({ erro: 'grande' }, 413); if (!(d[0] == 255 && d[1] == 216 && d[2] == 255)) return resp({ erro: 'tipo' }, 400);
  const z = await S.get('pfi:' + id) || {}, ts = (z.t || []).filter(q => agora - q < 864e5); if (c.r && !z.a) return resp({ erro: 'perfil' }, 400); if (!chefe && ts.length >= 8) return resp({ erro: 'muitos' }, 429);
  const k = [...crypto.getRandomValues(new Uint8Array(10))].map(b => b.toString(16).padStart(2, '0')).join(''), fora = c.r ? z.r : z.a;
  await S.put({ ['pfd:' + k]: d, ['pfi:' + id]: { a: c.r ? z.a : k, ...(c.r ? { r: k } : z.r ? { r: z.r } : {}), t: [...ts, agora] } }); if (fora) await S.delete('pfd:' + fora);
  return resp({ t: k, ap: 1 });
}
async function anexo(o, buf) {
  const u = new Uint8Array(buf), n = u.indexOf(10); if (n < 2 || n > 2000) return resp({ erro: 'mal' }, 400);
  const c = JSON.parse(new TextDecoder().decode(u.subarray(0, n))), S = o.ctx.storage, agora = Date.now(); if (typeof c.k != 'string' || !/^[0-9a-f]{32}$/.test(c.k)) return resp({ erro: 'chave' }, 400);
  const id = sha('jog:' + c.k).slice(0, 12), chefe = typeof c.ad == 'string' && sha('na-banda:' + c.ad.trim().toUpperCase()) == CHEFE, L = await o.st.get('livro') || {}, E = await o.st.get('estado') || {}; if (!chefe && !L[id] || E.ban?.includes(id)) return resp({ erro: 'fora' }, 403);
  if (c.pf) return perfilF(c, u.slice(n + 1), id, chefe, L, E, S, agora);
  // fotos para o ecra gigante da festa: so aparecem depois de o dono aprovar, e desaparecem 3 horas depois
  if (c.ecra || c.ecok) {
    let Q = await S.get('axq') || []; const velho = z => agora - (z.ap || z.t) > (z.ap ? 108e5 : 864e5), fora = Q.filter(velho); if (fora.length) { Q = Q.filter(z => !velho(z)); for (const z of fora) await S.delete(['axd:' + z.k, 'axm:' + z.k]) }
    if (c.ecok) { if (!chefe) return resp({ erro: 'fora' }, 403); const z = Q.find(z => z.k == c.ecok); if (z) { if (c.v) { z.ap = agora; const m = await S.get('axm:' + z.k); if (m) await S.put('axm:' + z.k, { ...m, ap: 1 }) } else { Q = Q.filter(q => q != z); await S.delete(['axd:' + z.k, 'axm:' + z.k]) } } }
    if (c.ecok || fora.length) await S.put('axq', Q);
    return resp({ l: Q.filter(z => z.ap && !E.ban?.includes(z.id)).slice(-24).map(z => ({ k: z.k, n: z.n, ...(z.id == id ? { eu: 1 } : {}) })), esp: Q.filter(z => !z.ap && z.id == id).length, ...(chefe ? { p: Q.filter(z => !z.ap).map(z => ({ k: z.k, n: z.n, id: z.id })) } : {}) });
  }
  if (c.del) { const m = /^[0-9a-f]{20}$/.test(c.del) && await S.get('axm:' + c.del); if (m && m.de == id) await S.delete(['axd:' + c.del, 'axm:' + c.del]); return resp({ ok: 1 }) }
  if (c.ver) { if (!/^[0-9a-f]{20}$/.test(c.ver)) return resp({ erro: 'mal' }, 400); const m = await S.get('axm:' + c.ver); if (!m || m.de != id && m.pa != id && m.pa != 'rua' && !(m.pa == 'ecra' && m.ap) && !(/^(gestor|ecra)$/.test(m.pa) && chefe)) return resp({ erro: 'nao ha' }, 404); return new Response(await S.get('axd:' + c.ver), { headers: { ...cab, 'content-type': AXT[m.e], 'x-content-type-options': 'nosniff' } }) }
  const d = u.slice(n + 1), pa = String(c.para || ''), e = String(c.e || ''); if (!Object.hasOwn(AXT, e) || pa == id || pa == 'rua' && !/^(voz|m4a)$/.test(e) || pa == 'ecra' && e != 'jpg' || pa != 'gestor' && pa != 'rua' && pa != 'ecra' && !L[pa]) return resp({ erro: 'tipo' }, 400); if (d.length < 10 || d.length > 15e5) return resp({ erro: 'grande' }, 413);
  if (e == 'jpg' && !(d[0] == 255 && d[1] == 216)) return resp({ erro: 'tipo' }, 400);
  const I = await S.get('axi') || [], meus = I.filter(z => z[3] == id && agora - z[1] < 864e5); if (meus.length >= 60) return resp({ erro: 'muitos' }, 429);
  let Q = null; if (pa == 'ecra') { Q = await S.get('axq') || []; if (!chefe && Q.filter(z => z.id == id && agora - z.t < 864e5).length >= 3 || Q.length >= 80) return resp({ erro: 'muitos' }, 429) }
  const t = [...crypto.getRandomValues(new Uint8Array(10))].map(b => b.toString(16).padStart(2, '0')).join(''); await S.put({ ['axd:' + t]: d, ['axm:' + t]: { de: id, pa, e, t: agora } }); I.push([t, agora, d.length, id]); if (Q) { Q.push({ k: t, id, n: String(chefe ? 'Na Banda' : E.on?.[id]?.n || L[id]?.n || c.n || 'Jogador').replace(/[<>\n]/g, '').slice(0, 16), t: agora, ...(chefe ? { ap: agora } : {}) }); await S.put('axq', Q); if (chefe) await S.put('axm:' + t, { de: id, pa, e, t: agora, ap: 1 }) }
  let tot = I.reduce((a, z) => a + z[2], 0); while (I.length > 1 && (agora - I[0][1] > 30 * 864e5 || tot > 6e8 || I.length > 4000)) { const z = I.shift(); tot -= z[2]; await S.delete(['axd:' + z[0], 'axm:' + z[0]]) } await S.put('axi', I); return resp({ t });
}
// O jogo antigo ficou no lado http deste endereco. Esta pagina, em http, le-o no proprio telemovel e leva-o para o lado https. Nada passa pelo servidor.
const RECP = `<!DOCTYPE html><html lang="pt"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Na Banda</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#1a43a8;color:#fff;font:700 20px sans-serif;text-align:center"><p>A recuperar o seu jogo...</p><script>
(function(){var S=localStorage,o={},i,k,t='';try{for(i=0;i<S.length;i++){k=S.key(i);if(k.indexOf('banda')==0&&k!='bandaMg'&&k!='bandaAnt'&&k!='bandaMi')o[k]=S.getItem(k)}
if(o.banda)for(;;){t=encodeURIComponent(JSON.stringify(o));if(t.length<18e5)break;var g=Object.keys(o).filter(function(k){return k!='banda'&&k!='bandaK'}).sort(function(a,b){return o[b].length-o[a].length})[0];if(!g)break;delete o[g]}}catch(e){}
location.replace('https://'+location.host+'/'+(/^[?]rc=[0-9a-f]{32}$/.test(location.search)?location.search:'')+(t?'#trz='+t:'#trz0'))})()</script></body></html>`;
const recupera = u => { const c = { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' }; if (u.protocol == 'https:') return new Response(null, { status: 307, headers: { ...c, 'strict-transport-security': 'max-age=0', location: 'http://' + u.host + '/recupera' + (/^[?]rc=[0-9a-f]{32}$/.test(u.search) ? u.search : '') } }); return new Response(RECP, { headers: { ...c, 'content-type': 'text/html; charset=utf-8' } }) };
// BANDA BET: o aviao. So dinheiro do jogo. A mesma ronda para todos; o resultado sai de um segredo sorteado uma vez, e ninguem o pode mudar nem espreitar.
const BTK = 8e-5, BTE = 5000, BTF = 3500, BTX = 1000, BTM = 1e15, BTP = 8e15, BTC = 90, BTV = 97; // subida, contagem, pausa, maximo do voo, maior aposta, maior premio, quanto volta aos jogadores em cada 100, e quanto voltava antes da mudanca
const btMult = (s, c = BTC) => Math.max(1, Math.min(BTX, Math.floor(c / (1 - parseInt(s.slice(0, 13), 16) / 2 ** 52)) / 100));
const btEm = ms => ms <= 0 ? 1 : Math.floor(Math.exp(BTK * ms) * 100 + 1e-6) / 100, btQuando = m => Math.log(m) / BTK;
class Bet {
  constructor(d, est, livro) { this.d = d; this.g = d.ctx.storage; this.est = est; this.livro = livro; this.w = new Set(); this.h = []; this.mo = new Set(); this.R = null; this.pr = null; globalThis.bandaBet = () => new Set([...this.w].filter(c => !c.so).map(c => c.id)).size }
  pronto() { return this.pr ??= this.abre() }
  async abre() {
    const [cp, A, S, C] = await Promise.all(['bb!cp', 'bb!a', 'bb!s', 'bb!c'].map(k => this.g.get(k))), n = Date.now(); this.S = S || { n: 0, u: 0, a: 0, v: 0, g: 0, d: {} }; this.C = C || { l: [], mu: {} };
    let z = cp; if (!z) { const r = crypto.getRandomValues(new Uint8Array(32)); z = { s: [...r].map(b => b.toString(16).padStart(2, '0')).join(''), n: 1, t: n }; await this.g.put('bb!cp', z) }
    this.s = z.s; this.q = z.q || Infinity; this.An = A && !A.f ? A : null; this.nova(z.n, z.t); if (n - z.t > 36e5 * 12) { const q = this.An ? 60 : 0; while (q && this.R.n <= this.An.n) { this.passaR(this.R.tf); } this.nova(this.R.n + 1000, n) } // parado ha muito: continua daqui
    this.passa(n); if (this.q == Infinity) { this.q = this.R.n + 1; await this.g.put('bb!cp', { ...z, q: this.q }) } // as rondas ja vistas ficam como estavam; as novas usam as contas novas
  }
  nova(n, t) { const s = sha(this.s + ':' + n), m = btMult(s, n < this.q ? BTV : BTC), tv = t + BTE, tc = tv + btQuando(m); this.R = { n, t, tv, tc, tf: tc + BTF, m, s, h: sha(s), f: 0, b: new Map() }; if (this.An?.n == n) { for (const b of this.An.l) this.R.b.set(b.c, b); this.An = null } }
  pub() { const R = this.R; return { n: R.n, tv: Math.round(R.tv), a: Date.now(), h: R.h, ...(R.f ? { m: R.m, s: R.s, tf: Math.round(R.tf) } : {}) } }
  manda(d) { const t = JSON.stringify(d); for (const c of this.w) if (!c.so || c.so > 1 && /[nf]/.test(d.t) && d.t.length == 1) try { c.ws.send(t) } catch { } }
  a(id, d) { const t = JSON.stringify(d); for (const c of this.w) if (c.id == id) try { c.ws.send(t) } catch { } }
  dia(t) { const k = dia(t), D = this.S.d; return D[k] ??= { r: 0, a: 0, v: 0, g: 0, j: 0, u: 0 } }
  passa(n) { let i = 0; while (this.passaR(n) && i++ < 2e4); this.marca() }
  // anda um passo ate a hora n; diz se mudou de ronda
  passaR(n) {
    const R = this.R; if (R.f && n < R.tf) return false;
    if (!R.f) {
      if (n >= R.tv) for (const b of R.b.values()) if (!b.s) { const lim = Math.min(b.au || BTX, Math.floor(BTP * 100 / b.v) / 100, BTX); if (lim <= R.m && n >= R.tv + btQuando(lim)) this.paga(b, lim) }
      if (n < R.tc) return false;
      R.f = 1; const p = []; for (const b of R.b.values()) if (!b.s) { b.s = 3; b.g = 0; this.fecha(b, R); p.push(b) } for (const b of p) this.a(b.id, { t: 'm', l: [this.ver(b)] });
      this.h.push({ n: R.n, t: Math.round(R.tv), m: R.m, s: R.s, h: R.h }); if (this.h.length > 300) this.h.shift();
      if (R.n > this.S.n) { this.S.n = R.n; this.dia(R.tv).r++; this.sj = 1 }
      if (R.b.size) this.grava(1);
      if (R.n % 50 == 0) { const c = this.h.length > 200 ? this.h.at(-200) : this.h[0]; this.g.put('bb!cp', { s: this.s, n: c.n, t: c.t - BTE, q: this.q }); this.guS() }
      this.manda({ t: 'f', R: this.pub() }); if (R.b.size) this.lista(1);
    }
    if (n < R.tf) return false; this.nova(R.n + 1, R.tf); if (n < this.R.tf) { this.manda({ t: 'n', R: this.pub() }) } return true;
  }
  marca() {
    clearTimeout(this.tm); if (!this.w.size) return; const R = this.R, n = Date.now(); let p = R.f ? R.tf : R.tc;
    if (!R.f) for (const b of R.b.values()) if (!b.s) { const l = Math.min(b.au || BTX, Math.floor(BTP * 100 / b.v) / 100, BTX); if (l <= R.m) p = Math.min(p, R.tv + btQuando(l)) }
    this.tm = setTimeout(() => this.passa(Date.now()), Math.max(4, p - n + 1));
  }
  ver(b) { return { c: b.c, s: b.s || 0, n: b.n, v: b.v, m: b.m || 0, g: b.g || 0, i: b.i, au: b.au } }
  paga(b, m) { b.s = 2; b.m = m; b.g = Math.min(BTP, Math.round(b.v * m)); this.fecha(b, this.R); this.a(b.id, { t: 'm', l: [this.ver(b)] }); this.grava(); this.lista() }
  async ficha(id) { this.fi ??= new Map(); let f = this.fi.get(id); if (!f) { f = this.g.get('bb:' + id).then(z => z || { d: 0, nr: 0, na: 0, mx: 0, ap: 0, re: 0, un: 0, h: [] }); this.fi.set(id, f); if (this.fi.size > 400) this.fi.delete(this.fi.keys().next().value) } return f }
  fecha(b, R) { this.fz = (this.fz || Promise.resolve()).then(async () => {
    const f = await this.ficha(b.id), a = Date.now(), k = dia(a); if (f.h.some(q => q[0] == b.c)) return; const novo = !f.d; f.d ||= a; f.no = b.no; f.pp = b.pp; f.na++; if (f.un != R.n) { f.nr++; f.un = R.n } f.ap += b.v; f.re += b.g; if (b.s == 2) f.mx = Math.max(f.mx, b.m);
    f.h.push([b.c, R.n, Math.round(R.tv), b.v, b.s == 2 ? b.m : 0, b.g]); f.h = f.h.slice(-80); if (b.ch) f.ch = 1; else { const S = this.S, D = this.dia(a); if (novo) { S.u++; D.u++ } if (f.ud != k) D.j++; S.a++; S.v += b.v; S.g += b.g; D.a++; D.v += b.v; D.g += b.g; this.guS() } f.ud = k; await this.g.put('bb:' + b.id, f) }).catch(e => console.error('bet', e)) }
  guS() { if (this.ts) return; this.ts = setTimeout(() => { this.ts = 0; const D = this.S.d; for (const k of Object.keys(D).sort().slice(0, -400)) delete D[k]; this.g.put('bb!s', this.S) }, 5000) }
  grava(ja) { const f = () => { this.tg = 0; const R = this.R; this.g.put('bb!a', { n: R.n, f: R.f, l: [...R.b.values()] }) }; if (ja) { clearTimeout(this.tg); f() } else this.tg ||= setTimeout(f, 150) }
  guC() { this.g.put('bb!c', this.C) }
  tab() { const L = [...this.R.b.values()].filter(b => !b.ch), ban = this.est()?.ban || []; return { t: 'l', n: this.R.n, q: L.length, v: L.reduce((s, b) => s + b.v, 0), l: L.filter(b => !ban.includes(b.id)).sort((x, y) => y.v - x.v).slice(0, 60).map(b => b.pv ? [b.id, b.no, b.pp, b.s || 0, 0, b.m || 0, 0, 1] : [b.id, b.no, b.pp, b.s || 0, b.v, b.m || 0, b.g || 0, 0]) } }
  lista(ja) { if (ja) { clearTimeout(this.tl); this.tl = 0; return this.manda(this.tab()) } this.tl ||= setTimeout(() => { this.tl = 0; this.manda(this.tab()) }, 250) }
  quem() { const m = new Map(); for (const c of this.w) if (c.id && !c.so) m.set(c.id, [c.id, c.no, c.pp]); return { t: 'o', q: m.size, l: [...m.values()].slice(0, 200) } }
  gente() { this.to ||= setTimeout(() => { this.to = 0; this.manda(this.quem()) }, 400) }
  liga(ws) {
    const c = { ws, id: '', q: 0, tq: 0, tc: 0 }; ws.accept(); const t0 = setTimeout(() => { if (!c.id) ws.close() }, 8000);
    ws.addEventListener('message', e => { if (typeof e.data != 'string' || e.data.length > 1500) return; const a = Date.now(); if (a - c.tq > 1000) { c.tq = a; c.q = 0 } if (++c.q > 15) return; this.texto(c, e.data).catch(x => console.error('bet', x)) });
    const fim = () => { clearTimeout(t0); c.fora = 1; if (this.w.delete(c)) this.gente() }; ws.addEventListener('close', fim); ws.addEventListener('error', fim);
  }
  async texto(c, x) {
    const d = JSON.parse(x), E = o => { try { c.ws.send(JSON.stringify(o)) } catch { } };
    if (!c.id) {
      if (!/^[0-9a-f]{32}$/.test(d.k)) return c.ws.close(); await this.pronto(); const id = sha('jog:' + d.k).slice(0, 12), L = (await this.livro())?.[id], ban = this.est()?.ban || []; if (!L || ban.includes(id)) { E({ t: 'nao', r: L ? 'ban' : 'novo' }); return c.ws.close() }
      c.ch = typeof d.ad == 'string' && sha('na-banda:' + d.ad.trim().toUpperCase()) == CHEFE; c.dono = c.ch; c.no = c.ch && !d.tn ? 'Na Banda' : L.n && !PROIB.test(L.n) && !RESERV.test(L.n) ? L.n : 'Jogador'; c.pp = c.ch && !d.tn ? 'logo' : /^[a-z]{1,3}\d?$/.test(L.pp) ? L.pp : 'eu'; c.pv = d.pv ? 1 : 0; c.so = num(d.so, 0, 3); if (c.fora) return; c.id = id; this.w.add(c); this.passa(Date.now());
      E({ t: 'i', id, R: this.pub(), h: this.h.slice(-40).map(z => [z.n, z.m]), c: c.so ? [] : this.C.l.filter(m => !ban.includes(m.id)), dono: c.dono ? 1 : 0, mx: BTM, px: BTP, q: this.q }); if (!c.so) { E(this.tab()); this.gente() } return;
    }
    const n = Date.now(), t = d.t; this.passa(n); const R = this.R, cc = typeof d.c == 'string' && /^[a-z0-9]{8,14}$/.test(d.c) ? d.c : '', b = R.b.get(cc), meu = b?.id == c.id ? b : null, nao = e => E({ t: 'm', l: [{ c: cc, s: 4, e }] });
    if (t == 'p') { if ('pv' in d) c.pv = d.pv ? 1 : 0; return E({ t: 'p', a: Date.now() }) }
    if (t == 'a') {
      if (!cc) return; if (meu) return E({ t: 'm', l: [this.ver(meu)] }); const v = num(d.v, 0, 1e16), i = d.i ? 1 : 0, au = d.au ? Math.max(1.01, Math.min(BTX, Math.round(+d.au * 100) / 100)) || 0 : 0;
      if (b || this.mo.has(cc)) return nao('foi'); if ((this.C.mu[c.id] | 0) & 2 || (this.est()?.ban || []).includes(c.id)) return nao('susp'); if (v < 100 || v > BTM) return nao('valor'); if (R.f || n >= R.tv || d.n != R.n) return nao('tarde'); for (const q of R.b.values()) if (q.id == c.id && q.i == i) return nao('ja');
      const N = { c: cc, id: c.id, no: c.no, pp: c.pp, v, i, au, n: R.n, s: 0, pv: c.pv, ...(c.ch ? { ch: 1 } : {}) }; R.b.set(cc, N); this.grava(); this.marca(); this.lista(); return E({ t: 'm', l: [this.ver(N)] });
    }
    if (t == 'x') { if (!meu) return; if (R.f || n >= R.tv) return E({ t: 'm', l: [this.ver(meu)] }); R.b.delete(cc); this.mo.add(cc); this.grava(); this.lista(); return nao('canc') }
    if (t == 'r') { if (!meu || meu.s || R.f || n < R.tv) return; this.paga(meu, btEm(n - R.tv)); return this.marca() }
    if (t == 'e') { // de volta depois de a rede cair: o que aconteceu as minhas apostas
      await this.fz; const f = await this.ficha(c.id), l = []; for (const k of (Array.isArray(d.l) ? d.l : []).slice(0, 12)) { if (typeof k != 'string') continue; const q = R.b.get(k), z = f.h.find(q => q[0] == k); if (q?.id == c.id) l.push(this.ver(q)); else if (z) l.push({ c: k, n: z[1], v: z[3], s: z[4] ? 2 : 3, m: z[4], g: z[5] }); else { this.mo.add(k); if (this.mo.size > 3000) this.mo.delete(this.mo.values().next().value); l.push({ c: k, s: 4, e: 'rede' }) } } return E({ t: 'm', l });
    }
    if (t == 'c') { const s = txt(d.s, 140); if (!s || !c.dono && LIGA.test(s)) return E({ t: 'av', r: 'link' }); if ((this.C.mu[c.id] | 0) & 1) return E({ t: 'av', r: 'mudo' }); if (n - c.tc < 1500) return E({ t: 'av', r: 'calma' }); c.tc = n; const o = this.C.l.find(m => m.c == cc), m = { c: sha(c.id + n).slice(0, 8), id: c.id, no: c.no, pp: c.pp, s, t: n, ...(o ? { re: [o.no, o.s.slice(0, 60)] } : {}) }; this.C.l.push(m); this.C.l = this.C.l.slice(-60); this.guC(); return this.manda({ t: 'c', m }) }
    if (t == 'd') { const m = this.C.l.find(m => m.c == cc); if (!m || !(c.dono || m.id == c.id)) return; this.C.l = this.C.l.filter(q => q != m); this.guC(); return this.manda({ t: 'cd', c: cc }) }
    if (t == 'h') { await this.fz; const f = await this.ficha(c.id); return E({ t: 'h', f, r: this.h.slice(-(d.q > 60 ? 300 : 40)), at: R.n, hs: R.h }) }
    if (!c.dono) return;
    if (t == 's') { const i = txt(d.id, 12), q = d.q == 2 ? 2 : 1; if (!/^[0-9a-f]{12}$/.test(i)) return; this.C.mu[i] = (this.C.mu[i] | 0) ^ q; if (!this.C.mu[i]) delete this.C.mu[i]; this.guC() }
    if (t == 'g' || t == 's') { await this.fz; const L = [...await this.g.list({ prefix: 'bb:', limit: 2000 })].map(([k, f]) => ({ id: k.slice(3), n: f.no, pp: f.pp, d: f.d, na: f.na, ap: f.ap, re: f.re, ch: f.ch, mu: this.C.mu[k.slice(3)] | 0 })).filter(z => !z.ch).sort((x, y) => y.ap - x.ap).slice(0, 200); return E({ t: 'g', S: this.S, on: this.quem().q, u: L }) }
  }
}
// Salas ao vivo: discotecas, futebol a dois e combates. Passa as posicoes de uns para os outros; nada fica guardado
const SALV = new Map(), SMX = { n: 40, f: 2, c: 6, k: 46 };
class Sala {
  constructor(est, cine) { this.est = est; this.cine = cine; globalThis.bandaSala = s => SALV.get(s)?.size || 0 }
  todos(c, t) { for (const w of SALV.get(c.sl)?.values() || []) if (w !== c) try { w.ws.send(t) } catch { } }
  liga(ws) {
    const c = { ws, id: '', sl: '', i: 0, q: 0, tq: 0, tc: 0 }; ws.accept(); const t0 = setTimeout(() => { if (!c.id) ws.close() }, 8000);
    ws.addEventListener('message', e => { try { this.texto(c, e.data) } catch (x) { console.error(x) } });
    const fim = () => { clearTimeout(t0); const S = SALV.get(c.sl); if (S?.get(c.id) !== c) return; S.delete(c.id); if (S.size) this.todos(c, JSON.stringify({ t: 'foi', i: c.i })); else SALV.delete(c.sl) }; ws.addEventListener('close', fim); ws.addEventListener('error', fim);
  }
  texto(c, t) {
    if (typeof t != 'string' || t.length > 1400) return c.ws.close();
    if (!c.id) {
      const d = JSON.parse(t), E = this.est(), nao = m => { c.ws.send(JSON.stringify({ t: 'nao', m })); c.ws.close() }; if (typeof d.k != 'string' || !/^[0-9a-f]{32}$/.test(d.k) || !/^[nfck]:[a-z0-9:]{1,40}$/.test(d.sl)) return c.ws.close();
      const id = sha('jog:' + d.k).slice(0, 12), eu = E?.on[id]; if (!eu || E.ban.includes(id)) return nao('fora'); if (d.sl[0] == 'k' && !cinePode(this.cine?.(), d.sl, id)) return nao('bilhete'); let S = SALV.get(d.sl); if (!S) { if (SALV.size >= 200) return nao('cheia'); SALV.set(d.sl, S = new Map()) }
      const v = S.get(id); if (!v && S.size >= SMX[d.sl[0]]) return nao('cheia'); if (v) { S.delete(id); try { v.ws.close() } catch { } }
      c.id = id; c.sl = d.sl; const us = new Set([...S.values()].map(w => w.i)); while (us.has(c.i)) c.i++; const l = String(d.l || '').replace(/[^a-z0-9]/g, '').slice(0, 6); c.f = { i: c.i, id, n: eu.ch ? 'Na Banda' : eu.n, pp: eu.pp, l }; S.set(id, c);
      c.ws.send(JSON.stringify({ t: 'ola', i: c.i, l: [...S.values()].filter(w => w !== c).map(w => w.f) })); return this.todos(c, JSON.stringify({ t: 'veio', ...c.f }));
    }
    const a = Date.now(); if (a - c.tq > 1000) { c.tq = a; c.q = 0 } if (++c.q > 24) return;
    if (t[0] == 'p') return c.ws.send(t);
    if (t.startsWith('{"c":')) { if (a - c.tc < 900) return; c.tc = a; const x = txt(JSON.parse(t).c, 90); if (!x || LIGA.test(x)) return c.ws.send('{"t":"liga"}'); return this.todos(c, c.i + '~' + JSON.stringify({ c: x })) }
    this.todos(c, c.i + '~' + t);
  }
}
// Guarda tudo em memoria; as posicoes na rua nao precisam de ir para o disco.
export class Banda extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.m = new Map(); this.v = 0;
    ctx.blockConcurrencyWhile(async () => { for (const k of ['estado', 'livro', 'placar', 'caixa', 'stat', 'pontos', 'ativ', 'assa', 'cine']) { const t = await ctx.storage.get(k); if (t) this.m.set(k, JSON.parse(t)) } });
    this.st = {
      getWithMetadata: async k => await this.traz(k) ? { data: this.m.get(k), etag: '1' } : null,
      get: async k => { await this.traz(k); return this.m.get(k) ?? null },
      setJSON: async (k, d) => { if (k.startsWith('c:')) { if (d.l.length) await ctx.storage.put(k, JSON.stringify(d)); else await ctx.storage.delete(k); this.m.delete(k); return { modified: true } } this.m.set(k, d); const a = this.marca(k, d); if (a != this.gr.get(k)) { this.gr.set(k, a); await ctx.storage.put(k, JSON.stringify(d)) } return { modified: true } },
    };
    this.gr = new Map(); this.vi = new Set();
  }
  // as caixas de mensagens so vem do disco quando sao precisas
  async traz(k) { if (k.startsWith('c:')) { const t = await this.ctx.storage.get(k); if (t) this.m.set(k, JSON.parse(t)); else this.m.delete(k) } else if (!this.m.has(k) && !this.vi.has(k)) { this.vi.add(k); const t = await this.ctx.storage.get(k); if (t && !this.m.has(k)) this.m.set(k, JSON.parse(t)) } return this.m.has(k) }
  // o livro e o placar gravam-se sempre; no estado, so quando muda uma conversa, uma queixa ou uma expulsao
  marca(k, d) { return k != 'estado' ? ++this.v : [d.seq, d.ge.length, d.ge.at(-1)?.t, d.ge.at(-1)?.c, d.q.length, d.q.at(-1)?.t, d.ban.length, (d.sv || []).join()].join('|') }
  async fetch(req) {
    if (req.headers.get('Upgrade') == 'websocket') { const [a, b] = Object.values(new WebSocketPair()); if (req.url.endsWith('?sala')) (this.sl ??= new Sala(() => this.m.get('estado'), () => this.m.get('cine'))).liga(b); else if (req.url.endsWith('?bet')) (this.bet ??= new Bet(this, () => this.m.get('estado'), () => this.st.get('livro'))).liga(b); else (this.voz ??= new Voz(() => this.m.get('estado'))).liga(b); return new Response(null, { status: 101, webSocket: a }) }
    try {
      const pf = /[?]foto=([0-9a-f]{20})$/.exec(req.url); if (pf) { const b = await this.ctx.storage.get('pfd:' + pf[1]); return !b ? new Response('Nao ha', { status: 404, headers: { 'access-control-allow-origin': '*', 'cache-control': 'no-store' } }) : new Response(b, { headers: { 'access-control-allow-origin': '*', 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=604800, s-maxage=86400, immutable' } }) }
      if (req.url.endsWith('?anexo')) return await anexo(this, await req.arrayBuffer());
      const j = JSON.parse(await req.text()), cop = req.url.endsWith('?copia'); if (cop && ![j.cp, j.cr].some(q => typeof q == 'string' && /^[0-9a-f]{32}$/.test(q))) return resp({ r: 'nao' }, 400); if (j.jjo && typeof j.jjo == 'object') j.jjo.lg = req.headers.get('x-lig') || ''; if (this.env.AI && !cop && !j.cp && !j.cr) FPV.ce = this.ce ??= new Cerebro(this.ctx, this.env, this.st, FPV); const r = await trata(this.st, j); if (j.apaga && /^[0-9a-f]{32}$/.test(j.k)) { const q = sha('jog:' + j.k).slice(0, 12); await this.ctx.storage.delete('bb:' + q); await pfTira(this.ctx.storage, q); await this.ctx.storage.delete('pfi:' + q) }
      if (j.falhas) try { this.onde ??= (await (await fetch('https://www.cloudflare.com/cdn-cgi/trace')).text()).match(/colo=(\w+)/)?.[1] || '?'; r.headers.set('x-onde', this.onde); r.headers.set('x-cerebro', this.ce?.sinal || 'sem ligacao') } catch { } // em que cidade esta o servidor, para medir a demora das chamadas
      return r;
    } catch (e) { console.error(e); return resp({ erro: 'servidor' }, 500) }
  }
}

// so para contar perguntas ao Jojo: em IPv6 vale a rede (/64). Nunca se guarda nem se regista; o cerebro baralha-o antes de contar
const liga9 = ip => String(ip || '').includes(':') ? ip.split(':').slice(0, 4).join(':') : String(ip || '');
export default {
  async fetch(req, env) {
    const ur = new URL(req.url); if (ur.pathname == '/recupera') return recupera(ur);
    if (ur.pathname != '/api/banda') return new Response('Nao existe', { status: 404 });
    if (req.method == 'OPTIONS') return new Response(null, { status: 204, headers: cab });
    if (req.headers.get('Upgrade') == 'websocket') { const o = req.headers.get('Origin') || ''; if (!/^https?:\/\/((www\.)?jogonabanda\.com|[a-z0-9.-]+\.(workers\.dev|github\.io|netlify\.app)|localhost(:\d+)?|127\.0\.0\.1(:\d+)?)$/.test(o)) return new Response('Nao', { status: 403 }); return env.BANDA.get(env.BANDA.idFromName('luanda')).fetch(req) }
    if (req.method == 'POST' && req.url.endsWith('?anexo')) { if (+req.headers.get('content-length') > 16e5) return resp({ erro: 'grande' }, 413); const b = await req.arrayBuffer(); if (b.byteLength > 16e5) return resp({ erro: 'grande' }, 413); try { return await env.BANDA.get(env.BANDA.idFromName('luanda')).fetch('https://banda/?anexo', { method: 'POST', body: b }) } catch (e) { console.error(e); return resp({ erro: 'servidor' }, 500) } }
    // fotos de perfil: ficam na cache da Cloudflare, o servidor do jogo quase nao e chamado
    const pf = req.method == 'GET' && /^[?]foto=([0-9a-f]{20})$/.exec(ur.search);
    if (pf) try { const ca = globalThis.caches?.default, ch = new Request('https://jogonabanda.com/api/banda?foto=' + pf[1]); let r = await ca?.match(ch); if (!r) { r = await env.BANDA.get(env.BANDA.idFromName('luanda')).fetch('https://banda/?foto=' + pf[1]); if (r.ok && ca) { r = new Response(r.body, r); await ca.put(ch, r.clone()) } } return r } catch (e) { console.error(e); return new Response('Nao ha', { status: 404, headers: { 'cache-control': 'no-store' } }) }
    const ver = req.method != 'POST';
    if (ver && !/[?&]falhas/.test(req.url)) return resp({ banda: 'viva' });
    const t = ver ? '{"falhas":1}' : await req.text(); if (t.length > (t.startsWith('{"cp":') ? 51e4 : 14000)) return resp({ erro: 'grande' }, 413);
    const cop = /^\{"c[pr]":"([0-9a-f])/.exec(t); // as copias dos jogos vivem a parte da rua
    try { return await env.BANDA.get(env.BANDA.idFromName(cop ? 'copias-' + cop[1] : 'luanda')).fetch('https://banda/' + (cop ? '?copia' : ''), { method: 'POST', body: t, headers: t.includes('"jjo"') ? { 'x-lig': liga9(req.headers.get('cf-connecting-ip')) } : {} }) }
    catch (e) { console.error(e); return resp({ erro: 'servidor' }, 500) }
  }
};
