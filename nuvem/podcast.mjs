// O APRESENTADOR AUTOMATICO DO FLAY PODCAST: conduz o programa das 20h sozinho. Chama quem se inscreveu, le a historia, pergunta,
// responde a quem comenta, puxa por palmas e apoios, da os premios e fecha. Nao ha relogio: anda sempre que alguem esta a ver.
// D.rb = { f: fase, t: ultima fala, i: fala da abertura, c: quem esta no palco, ci: desde quando, q: perguntas feitas, a: avisos, fe: { id: 1 }, us: { lista: [usadas] }, cm: { id: 1 }, r: ultimo comentario respondido }
const TEMAS = [
  [/fam[ií]lia|m[ãa]e|pai|filh|irm[ãa]|av[óô]/i, ['Quem é a pessoa da família que mais faz isto valer a pena?', 'O que é que a sua família ainda não sabe desta história?', 'Se pudesse dizer uma frase à sua mãe agora, em direto, qual era?']],
  [/amor|namor|cas(ei|ar|amento)|cora[çc]|ex\b|tra[iíi]/i, ['Quem gostava mais de quem? Seja verdadeiro com a banda!', 'Se essa pessoa estiver a ver, o que lhe diz agora?', 'Perdoava outra vez, ou uma chega?']],
  [/neg[óo]cio|empresa|vend|loja|cliente|dinheiro|kwanza|rico|d[íi]vida/i, ['Qual foi o pior dinheiro que já gastou?', 'Com quanto começou, e com quanto está hoje?', 'Que conselho dá a quem quer começar com pouco?']],
  [/emigr|canad|portugal|brasil|fora|viaj|avi[ãa]o|visto/i, ['O que é que levava na mala que não se vende lá fora?', 'Ia e voltava, ou ia para ficar?', 'De que cheiro de Luanda ia ter mais saudades?']],
  [/escola|estud|curso|universidade|professor|exame/i, ['Quem foi o professor que mais o marcou?', 'Já esteve quase a desistir? O que o segurou?', 'O que é que a escola não ensina e devia?']],
  [/trabalh|emprego|chefe|patr[ãa]o|sal[áa]rio/i, ['Qual foi a frase mais estranha que já ouviu de um chefe?', 'Se ganhasse o dobro amanhã, ia trabalhar na mesma?', 'O que é que ninguém vê no seu trabalho?']],
  [/assass|pol[ií]cia|ladr|roub|gang|pris|morte|medo/i, ['Em que momento sentiu mesmo medo?', 'Desconfiou de alguém que afinal era inocente?', 'O que é que aprendeu a nunca mais fazer?']],
  [/sonho|futuro|m[úu]sica|cant|futebol|artista|ator/i, ['Quando é que esse sonho começou?', 'Quem foi a primeira pessoa a rir do seu sonho?', 'O que já deixou para trás por causa dele?']]];
const GERAL = ['E depois, o que aconteceu?', 'Qual foi o momento mais difícil?', 'Quem esteve ao seu lado nessa altura?', 'Se voltasse atrás, fazia igual?', 'O que é que quase ninguém sabe desta história?', 'Numa palavra só: como é que se sente ao contar isto?', 'O que é que mudou em si desde esse dia?', 'O que quer que a banda nunca esqueça da sua história?'];
const PLATEIA = ['Banda, quem é que já passou por uma coisa parecida? Escrevam!', 'Digam lá: no lugar desta pessoa, o que faziam?', 'Quero ver a banda a falar! Uma palavra para quem está no palco.', 'De zero a dez, quanto vale esta história? Escrevam o número!', 'Gostaram? Toquem nas palmas 👏 e deem um apoio em kwanzas. Até mil kwanzas conta!'];
const VAZIO = ['O palco está livre! Escreva em baixo a sua história e chamo já o seu nome. Quem contar leva prémio.', 'Enquanto ninguém sobe: qual foi a maior vergonha que já passou em Luanda?', 'Pergunta da noite: se ganhasse 100 milhões hoje, qual era a primeira coisa que comprava?', 'Quem é a pessoa mais engraçada do Na Banda? Escrevam o nome!', 'Quem é que acha que já sabe quem é O Silêncio? Não digam o nome, digam só se têm a certeza.', 'Qual é o prato que ninguém faz como a sua mãe?', 'Uma verdade sobre o amor, em cinco palavras. Valendo!', 'Já foi enganado por um amigo? Conte sem dizer o nome.', 'O que é que falta no seu bairro? O Presidente pode estar a ouvir.'];
const RESP = [[/boa noite|ol[áa]\b|oi\b|tudo bem/i, ['Boa noite, @N! Sente-se, que isto hoje está quente.', 'Bem-vindo à casa, @N! O que é que nos conta?']], [/kk+|ahah|haha|rs+\b|😂|🤣/i, ['@N já está a rir, e ainda não ouviu o melhor!', 'Rir faz bem, @N. Mas comente lá a sério!']], [/\?/, ['Boa pergunta, @N! Quem é que sabe responder?', 'Ouviram a pergunta de @N? Respondam lá!']], [/triste|chor|for[çc]a|deus|🙏/i, ['Que palavra bonita, @N. É para isso que esta casa existe.', 'Força também para si, @N.']], [/mentira|falso|duvido/i, ['@N não acredita! E vocês, acreditam?', 'Calma, @N! Aqui ouve-se primeiro e julga-se depois.']]];
const RGERAL = [ '@N falou e falou bem. Quem está com @N?', 'Anotado, @N! Alguém quer responder?', 'Gosto dessa, @N. Explique melhor!', 'Banda, ouviram @N? Palmas para quem comenta!'];
const mil = v => v >= 1e6 ? (v / 1e6).toLocaleString('pt-PT', { maximumFractionDigits: 1 }) + (v >= 2e6 ? ' milhões' : ' milhão') : Math.round(v / 1e3) + ' mil';
const OFERTA = 2e6, MAXP = 1e8, METAS = [1e8, 5e8, 2e9], BONUS = [3e6, 5e6, 1e7];
export const fpMeta = D => { const t = Object.values(D.dn?.d || {}).reduce((a, v) => a + v, 0), i = METAS.findIndex(m => t < m); return { t, m: METAS[i < 0 ? 2 : i], n: i < 0 ? 3 : i, b: BONUS[i < 0 ? 2 : i] } };
// perguntas rapidas: as primeiras pessoas a acertar ganham
const RAPIDAS = [['escreva a palavra BANDA', /\bbanda\b/i], ['qual é a capital de Angola?', /luanda/i], ['quantas províncias tinha Angola antes da nova divisão?', /\b18\b|dezoito/i], ['qual é a moeda de Angola?', /kwanza/i], ['quanto é 7 vezes 8?', /\b56\b|cinquenta e seis/i], ['que ilha fica mesmo em frente à baía, cheia de restaurantes?', /ilha de luanda|ilha do cabo|\bilha\b/i], ['como se chama o novo cinema do Na Banda?', /cine\s*banda/i], ['qual é o nome do ladrão que só rouba cem kwanzas?', /ab[ií]lio/i], ['de que cor é a boina do Kota Kalunga?', /vermelh/i], ['que ferramenta de trabalho aparece na bandeira de Angola?', /catana/i]], RPV = 1e7, RPN = 5;
export const fpRb = D => D.rb ??= { f: 0, t: 0, i: 0, c: '', ci: 0, q: 0, a: 0, fe: {}, us: {}, cm: {}, r: 0 };
export const fpDiz = (D, s, agora) => { D.m.push({ id: 'robo', n: 'Apresentador', pp: 'logo', s: s.slice(0, 300), t: agora, k: 2 }); D.m = D.m.slice(-90); fpRb(D).t = agora };
// quem recebe a oferta do fim: so quem joga mesmo, e primeiro quem joga ha mais tempo
export const fpOferta = (R, ban, fiel) => Object.keys(R.cm || {}).filter(p => !ban.includes(p) && fiel(p)).sort((a, b) => fiel(b) - fiel(a)).slice(0, 300);
export const fpCala = D => { if (D.rb) { D.rb.tr = []; D.rb.ut = null } }; // apaga o que foi dito ao microfone
// quem sai ou e tirado do palco nao volta nessa noite, e o que disse apaga-se
export const fpSai = (D, p, ex) => { const R = D.rb; if (!R) return; if (R.c == p) { R.c = ''; R.tr = []; R.ut = null; R.fe[p] = 1 } else if (R.fe[p] !== undefined || ex) R.fe[p] = 1 };
// escolhe sem repetir, ate acabar a lista
const tira = (R, k, L) => { const u = R.us[k] ??= []; if (u.length >= L.length) u.length = 0; const l = L.map((_, i) => i).filter(i => !u.includes(i)), i = l[Math.random() * l.length | 0]; u.push(i); return L[i] };
// devolve true se falou. cartas = [{ p, x }] para entregar; fimEm = ms que faltam para acabar; ap = apoios de cada inscrito
export function fpRobo(D, agora, { ban = [], ap = {}, cartas = [], fimEm = 36e5, voz = 0, ia = 0, ouvindo = 0, fiel = () => true } = {}) {
  if (D.au === 0) return false; const R = fpRb(D); if (R.f == 9) return false;
  const d = agora - R.t, diz = s => { fpDiz(D, s, agora); return true }, quem = p => D.sel[p], hum = D.m.filter(z => z.id != 'robo' && !ban.includes(z.id));
  // a fala esta a ser pensada; se demorar, diz-se a que ja estava escrita. Com `ia`, as falas soltas sao pensadas na hora
  if (R.pd) { if (agora - R.pd.t < 14e3 && ia) return false; const P = R.pd; R.pd = null; if (P.c == R.c && !ban.includes(P.q)) return diz(P.s) }
  const pensa = (k, s, q = '') => { if (!ia) return diz(s); R.pd = { k, s, q, c: R.c, t: agora }; return 'pensa' };
  if (d < (ia ? 4000 : 7000)) return false;
  // quem foi convidado para liderar tem a palavra enquanto falar
  const li = D.ld?.ok ? D.m.filter(z => z.k == 3).at(-1) : null; if (li && agora - li.t < (ia ? 9000 : 15e4) && fimEm > 15e4) return false; // com o cerebro ligado e colega de quem lidera: so espera que acabe a frase
  const paga = (p, v) => { v = Math.min(v, 1e8 - (D.pr[p] || 0)); if (v < 1000) return 0; D.pr[p] = (D.pr[p] || 0) + v; cartas.push({ p, x: 'PRD#' + JSON.stringify({ t: 'din', v }) }); return v };
  const palmas = p => Object.entries(D.vt).filter(([i, x]) => x == p && fiel(i)).length;
  const acaba = () => { const p = R.c, z = quem(p), ut = R.ut; R.fe[p] = 1; R.c = ''; R.tr = []; R.ut = null; if (!z) return diz('Seguimos, que a noite é curta!'); if (!(ut?.t >= R.ci) && voz < R.ci) { R.fe[p] = 2; return diz('@' + z.n + ' não chegou a tempo. A porta fica aberta: se aparecer, escreva e volta ao palco!') }
    const v = paga(p, Math.min(MAXP, 1e7 + palmas(p) * 2e6 + (ap[p] || 0) * 1e6)); return diz('Palmas para @' + z.n + '! 👏 ' + (v ? 'A casa oferece ' + mil(v) + ' de kwanzas. ' : '') + 'Quem gostou da história, apoie: toque em Doar.') };
  // ---- pergunta rapida a decorrer: as primeiras cinco pessoas ganham
  if (R.rp) { const P = RAPIDAS[R.rp.i], g = []; for (const m of hum) if (m.t > R.rp.t && P[1].test(m.s) && !g.some(q => q.id == m.id) && m.id != D.fg?.id && fiel(m.id)) g.push(m); if (g.length >= RPN || agora - R.rp.t > 35e3 || fimEm < 15e4) { const P0 = R.rp; R.rp = null; R.rt = agora; const v = g.slice(0, RPN); for (const m of v) cartas.push({ p: m.id, x: 'PRD#' + JSON.stringify({ t: 'din', v: RPV }) }); return diz(v.length ? '⚡ Acabou! ' + mil(RPV) + ' de kwanzas para ' + v.map(m => '@' + m.n).join(', ') + '. Parabéns!' : hum.some(m => m.t > P0.t && P[1].test(m.s)) ? '⚡ Houve quem acertasse, mas o prémio é só para quem já joga há pelo menos dez minutos. Daqui a pouco há outra!' : '⚡ Ninguém acertou! Estavam distraídos. Daqui a pouco há outra.') } return false }
  // ---- fecho
  if (fimEm < 15e4) { if (R.c) return acaba(); if (R.f != 8) { R.f = 8; const t = Object.keys(D.sel).filter(p => !ban.includes(p) && R.fe[p] == 1 && palmas(p)).sort((a, b) => palmas(b) - palmas(a))[0]; if (t) { const v = paga(t, 2e7); return diz('E o prémio do público vai para... @' + D.sel[t].n + ', com ' + palmas(t) + ' 👏! ' + (v ? 'Mais ' + mil(v) + ' de kwanzas!' : '')) } return diz('Está quase na hora. Última palavra da banda: uma coisa boa que lhe aconteceu esta semana!') }
    R.f = 9; const l = fpOferta(R, ban, fiel); for (const p of l) cartas.push({ p, x: 'PRD#' + JSON.stringify({ t: 'din', v: R.bo || OFERTA }) }); return diz((l.length ? 'Promessa é dívida: ' + mil(R.bo || OFERTA) + ' de kwanzas para cada pessoa que comentou hoje (' + l.length + ')! ' : '') + 'Obrigado, Banda. Para a semana há mais, sexta às 20h. Boa noite! 🎙️') }
  // ---- a meta da banda
  { const M = fpMeta(D); if (M.n > (R.mt || 0)) { const b = BONUS[R.mt || 0]; R.mt = (R.mt || 0) + 1; R.bo = b; return diz('🏆 A banda passou a meta de ' + mil(METAS[R.mt - 1]) + ' em apoios! Agora quem comentar hoje leva ' + mil(b) + ' de kwanzas no fim, em vez de ' + mil(R.mt > 1 ? BONUS[R.mt - 2] : OFERTA) + '!') } }
  // ---- abertura
  if (R.f == 0) { const A = ['Boa noite, Banda! 🎙️ São 20 horas e o FLAY PodCast está no ar. Hoje quem conta as histórias são vocês.', 'Funciona assim: chamo ao palco quem se inscreveu. Vocês comentam, batem palmas 👏 e apoiam com kwanzas.', 'Quanto mais a banda apoiar, maior fica a oferta para todos. Há uma barra em cima: a meta é ' + mil(METAS[0]) + '!', 'E fiquem atentos: de vez em quando faço uma pergunta rápida ⚡ e as ' + RPN + ' primeiras pessoas a acertar ganham ' + mil(RPV) + ' cada.', 'Oferta da casa: quem comentar hoje, e já joga há pelo menos dez minutos, recebe ' + mil(OFERTA) + ' de kwanzas no fim. Quem subir ao palco pode ganhar até ' + mil(MAXP) + '!']; const s = A[R.i++]; if (R.i >= A.length) R.f = 1; return diz(s) }
  // ---- visita especial
  if (D.fg && !R.fg && !R.c) { R.fg = 1; return diz('Atenção, que entrou uma visita especial: @' + D.fg.n + '! Uma salva de palmas 👏 @' + D.fg.n + ', diga boa noite à banda e conte-nos: como é que correu o seu dia?') }
  // ---- com alguem no palco
  if (R.c) { const z = quem(R.c); if (!z || ban.includes(R.c)) { R.c = ''; fpCala(D); return true }
    const esc = R.ut?.t >= R.ci ? R.ut : null, fala = voz > R.ci ? voz : 0, MX = ia ? 6 : 4, cala = ia ? 3200 : 5000, u = esc || fala ? { s: esc?.s || '', t: Math.max(esc?.t || 0, fala) } : null, novo = u && u.t > (R.pt || 0);
    // enquanto fala ao microfone ninguem interrompe; ao fim de um minuto vem outra pergunta
    if (ia && fala && ouvindo && agora - fala < 15e3 && agora - Math.max(R.pt || 0, R.ci) < 6e4) return false; if (fala && agora - fala < cala && agora - Math.max(R.pt || 0, R.ci) < 6e4) return false;
    if (!u) { if (agora - R.ci > 1e5) return acaba(); if (agora - R.ci > 4e4 && !R.a) { R.a = 1; return diz('@' + z.n + ', o microfone é seu! Toque em 🎤 Falar, ou escreva em baixo. A banda está à espera.') } }
    else if (novo && d > (ia ? 4000 : 9000) && (agora - u.t > (ia ? 3000 : 6000) || fala && agora - fala < cala)) { if (R.q >= MX || agora - R.ci > 33e4) return acaba(); const T = TEMAS.filter(q => q[0].test(z.h + ' ' + u.s)); R.q++; R.pt = agora; R.a = 1; const P = T.length && R.q < 4 ? tira(R, 't' + TEMAS.indexOf(T[0]), T[0][1]) : tira(R, 'g', GERAL); return pensa(R.q >= MX ? 'ult' : 'perg', '@' + z.n + ', ' + P[0].toLowerCase() + P.slice(1)) }
    else if (!novo && agora - Math.max(R.pt || 0, R.ci) > 11e4) return acaba();
    if (u && d > 3e4 && R.a < 4) { R.a++; return pensa('plat', tira(R, 'p', PLATEIA)) } }
  // ---- entre convidados, uma pergunta rapida
  else if (agora - (R.rt || 0) > 42e4 && hum.some(m => agora - m.t < 9e4)) { if (!R.rt) { R.rt = agora - 3e5 } else { const P = tira(R, 'q', RAPIDAS); R.rp = { i: RAPIDAS.indexOf(P), t: agora }; return diz('⚡ PERGUNTA RÁPIDA! As ' + RPN + ' primeiras pessoas ganham ' + mil(RPV) + ' de kwanzas: ' + P[0]) } }
  // ---- o proximo
  else { const F = Object.keys(D.sel).filter(p => !R.fe[p] && !ban.includes(p)), volta = Object.keys(D.sel).find(p => R.fe[p] == 2 && hum.some(m => m.id == p && m.t > R.ci + 1e5)), L = Object.keys(D.l).filter(p => !D.sel[p] && !R.fe[p] && !ban.includes(p) && String(D.l[p].h || '').length > 2), ord = (a, b) => (ap[b] || 0) - (ap[a] || 0) || (D.l[a]?.t || 0) - (D.l[b]?.t || 0);
    const aqui = p => hum.some(m => m.id == p && agora - m.t < 3e5) ? 1 : 0, p = volta || [...F].sort((a, b) => aqui(b) - aqui(a) || ord(a, b))[0] || (Object.keys(D.sel).filter(q => R.fe[q] != 2).length < 14 ? [...L].sort((a, b) => aqui(b) - aqui(a) || ord(a, b))[0] : '');
    if (p && d > 12e3) { if (!D.sel[p]) { const z = D.l[p]; D.sel[p] = { n: z.n, b: z.b, pp: z.pp, h: z.h } } const z = D.sel[p]; Object.assign(R, { c: p, ut: null, tr: [], ci: agora, pt: agora, q: 0, a: 0 }); R.fe[p] = 0; cartas.push({ p, x: '🎙️ É a sua vez! O FLAY PodCast está a chamar por si, em direto. Abra o Menu, toque em FLAY PodCast e conte a sua história.' }); const s = String(z.h || '').slice(0, 130); return diz('Ao palco, @' + z.n + '! 🎤 ' + (s ? 'A história começa assim: "' + s + (String(z.h).length > 130 ? '...' : '') + '" ' : '') + 'Toque em 🎤 Falar, ou escreva. ' + (ia ? 'Eu oiço e respondo na hora!' : 'Conte à banda!')) } }
  // ---- responder a quem comenta
  const c = hum.filter(m => m.id != R.c && m.t > R.r && !m.k && (agora - (R.rc?.[m.id] || 0) > 6e4 || !hum.some(q => q.id != m.id && agora - q.t < 9e4))).at(-1); if (c && d > (!ia ? 22e3 : R.c ? 13e3 : 9000)) { R.r = agora; (R.rc ??= {})[c.id] = agora; const q = RESP.find(x => x[0].test(c.s)), s = q ? tira(R, 'r' + RESP.indexOf(q), q[1]) : tira(R, 'rg', RGERAL); return pensa('com', s.replace(/@N/g, '@' + c.n), c.id) }
  if (!R.c && d > 4e4) return pensa('vaz', tira(R, 'v', VAZIO));
  return false;
}
// apoios em kwanzas do jogo, de quem ve para quem esta no palco. So vale com o programa no ar
export function fpDoa(D, id, nome, p, v, agora, cartas) {
  const z = Object.hasOwn(D.sel, p) && D.sel[p] || (D.fg?.id == p ? D.fg : D.ld?.id == p && D.ld.ok ? D.ld : null); if (!z || p == id || v < 1000 || v > 5e7) return 'nao';
  const N = D.dn ??= { p: {}, d: {} }; if ((N.p[p] || 0) + v > 3e8) return 'maxp'; const ul = N.t ??= {}; if (agora - (ul[id] || 0) < 4000) return 'calma'; if ((N.d[id] || 0) + v > 1e8) return 'maxd'; ul[id] = agora; N.d[id] = (N.d[id] || 0) + v; N.p[p] = (N.p[p] || 0) + v; (fpRb(D).cm)[id] = 1;
  cartas.push({ p, x: 'PRD#' + JSON.stringify({ t: 'din', v }) }); const u = D.m.at(-1);
  const s = '💛 @' + nome + ' deu ' + mil(v) + ' de kwanzas a @' + z.n + '! Quem dá mais?'; if (!(u?.id == 'robo' && u.s.startsWith('💛 @' + nome))) { const t = fpRb(D).t; fpDiz(D, s, agora); fpRb(D).t = t } return 'ok';
}
