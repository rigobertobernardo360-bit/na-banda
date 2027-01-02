// O BONECO DA BANDA: espreita por trás da caixa "Ir" e sugere o que fazer. Carrega só quando a caixa se abre.
// Tudo o que aprende sobre a pessoa fica no telefone dela (bandaBn). Nada sai daqui. Nunca sugere apostas.
window.novaBoneco = X => {
const { h } = X, P = () => X.P(), el = i => document.getElementById(i), sorte = a => a[Math.random() * a.length | 0], W = .8003;
const O = (o, a) => X.oa(o, a), din = v => X.can() || v < 1e6 ? X.kz(Math.floor(v)) : X.ric(v);
const luanda = () => new Date(X.agora() + 36e5), hoje = () => luanda().toISOString().slice(0, 10), hora = () => luanda().getUTCHours(), sem = () => luanda().getUTCDay();

// ---------- o gosto: o que a pessoa mais faz. Cada frase só aparece quando é verdade ----------
const GOSTO = {
  fut: [['Outra vez futebol? O seu sofá já tem saudades. Bora marcar mais um!', 'A bola perguntou por si. Disse que os outros chutam torto.', 'As suas pernas pediram folga. A bola não aceitou.'], 'Bora jogar'],
  noi: [['Os seus sapatos já conhecem o caminho da discoteca sozinhos.', 'O DJ guardou uma música para si. Não pise ninguém!'], 'Bora dançar'],
  res: [['Outra vez praia? A espreguiçadeira já tem a sua forma.', 'O mar mandou uma onda a perguntar se hoje vem.'], 'Ir à praia'],
  rest: [['O cozinheiro já sabe o seu pedido de cor. E o tamanho do prato.', 'A panela chamou por si. Ou foi a sua barriga?'], 'Ir comer'],
  casa: [['A sua cama e você: o casal mais unido da banda.', 'O sofá guardou-lhe o lugar. Está quentinho.'], 'Ir para casa'],
  trab: [['Trabalha tanto que até o relógio lhe pede descanso. Mais um turno?', 'O patrão já sonha consigo. Ao menos que pague bem!'], 'Ir trabalhar'],
  banco: [['Vai tanto ao banco que a cadeira da fila já tem o seu nome.', 'O seu dinheiro gosta de visitas. Vamos dizer-lhe olá?'], 'Ir ao banco'],
  loja: [['A sua loja sente a sua falta. As prateleiras também.', 'Quem tem loja não tem sono. Bora ver as vendas?'], 'Ir à loja'],
  emp: [['Cheira a negócio. Ou é o seu perfume de gente importante?', 'As empresas não crescem com água. Bora lá ver?'], 'Ver empresas'],
  merc: [['Mais uma voltinha no mercado? É só ver... dizem todos.', 'O mercado já ouve os seus passos e começa a sorrir.'], 'Ver o mercado'],
  tvb: [['Gosta tanto de ecrã grande que um dia ainda aparece nele.'], 'Ver a TV Banda'],
  car: [['O motor ouviu a sua voz e quase ligou sozinho.', 'Carro parado ganha pó. Carro consigo ganha fama.'], 'Ver os carros'],
  via: [['A sua mala já nem se desfaz. Para onde é hoje?', 'O piloto já lhe guarda o lugar à janela.'], 'Viajar'],
  tel: [['O seu telefone está com calor. Deve ser de tanto falar.'], 'Telefonar'],
  amig: [['Tem jeito para pessoas. Vamos ver como anda a malta?'], 'Ver contactos'],
  nam: [['Esse coração não descansa. Bora ver quem lhe sorri?'], 'Ver corações'],
  fam: [['A família já perguntou por si três vezes. Ou quatro.'], 'Ver a família'],
  enc: [['Mais um encontro? Vou fingir que não vi nada.'], 'Marcar encontro'],
  pod: [['Gosta de boa conversa. O microfone também gosta de si.'], 'Ver o PodCast'],
  mis: [['Missão é consigo. Até o perigo já lhe diz bom dia.'], 'Ver missões'],
  qk: [['No Quartel já batem continência à sua sombra.'], 'Ir ao Quartel'],
  lup: [['Dorme com um olho aberto, não é? Há pistas a chamar por si.', 'Os assassinos têm medo de lupas. E de si também.'], 'Investigar'],
  cid: [['Na Cidade Nova os prédios endireitam-se quando você passa.'], 'Cidade Nova'],
  cine: [['Traga as pipocas. Eu finjo que não choro no fim.', 'Outra vez cinema? Já pode pedir uma cadeira com o seu nome.'], 'Ver novelas'],
  ora: [['Uma palavrinha com Deus faz bem. Ele atende sempre.'], 'Orar']
};
// ---------- descobrir. As frases com "Nunca" só saem quando temos a certeza (NUNCA e B.z) ----------
const NOVO = {
  fut: [['Nunca jogou à bola aqui. O guarda-redes dorme. Aproveite!', 'Uma peladinha? O guarda-redes está meio a dormir.'], 'Jogar à bola'],
  res: [['Nunca foi ao Resort. A praia perguntou por si.', 'O Resort tem sol, mar e zero patrões. Que tal?'], 'Ir ao Resort'],
  noi: [['O chão da discoteca está a pedir uns passos seus.', 'E se hoje gastasse a sola dos sapatos a dançar?'], 'Ir dançar'],
  via: [['Nunca viajou. O avião não morde, só faz barulho.', 'O mundo é grande e a sua mala está vazia. Espreite!'], 'Ver viagens'],
  esc: [['Nunca espreitou a escola. Prometo que não há trabalhos de casa!', 'Dizem que na escola se aprende. Eu faltei nesse dia.'], 'Ir à escola'],
  car: [['Ver carros é grátis. Sonhar também. Comprar é que não!', 'Vamos espreitar os carros? Olhar não gasta gasolina.'], 'Ver os carros'],
  merc: [['No mercado tudo lhe pisca o olho. Leve juízo no bolso!', 'No mercado vende-se quase tudo. Menos juízo.'], 'Ver o mercado'],
  loja: [['Uma loja é como um filho: dá trabalho, mas dá orgulho.', 'Comprar barato e vender bem: bora tratar da loja?'], 'Ver a loja'],
  emp: [['Numa empresa, o dinheiro trabalha enquanto você ri.', 'Quem manda numa empresa até espirra com classe. Espreite!'], 'Ver empresas'],
  tvb: [['Na TV Banda até o preço do tomate parece cinema.', 'Já pensou num anúncio seu no ecrã grande?'], 'Ver a TV Banda'],
  pod: [['No PodCast a banda conta tudo. Até o que não devia!', 'Tem uma boa história? O PodCast tem um microfone.'], 'Ver o PodCast'],
  mis: [['Há uma missão com o seu nome. Eu não escrevi. Juro!', 'Uma missão por dia e a preguiça vai-se embora.'], 'Ver missões'],
  qk: [['Nunca entrou no Quartel. Endireite as costas e vá!', 'No Quartel manda quem tem cabeça. Você tem uma, eu vi.'], 'Ver o Quartel'],
  lup: [['Ouvi passos lá em baixo. Traga a lupa, eu fico aqui em cima.', 'Há assassinos à solta e eu não durmo. Ajude-me a dormir!'], 'Investigar'],
  cid: [['Vai à Cidade Nova? Leve óculos: aquilo brilha!', 'A Cidade Nova tem prédios tão altos que dão sede.'], 'Cidade Nova'],
  tel: [['O telefone não morde. Alguém ia gostar de ouvir a sua voz.', 'Ligue a alguém. Ouvir um "está lá?" faz bem.'], 'Telefonar'],
  enc: [['Já pensou num encontro? Penteie-se e vamos a isso!', 'E um encontro? Eu ajudo: diga que gosta de funge.'], 'Ver encontros'],
  cine: [['Nunca foi ao Cine Banda. Há novelas grátis, e eu choro em todas.', 'Uma novela agora? É grátis e a cadeira não foge.'], 'Ver novelas']
};
const PARES = { fut: ['res', 'cine', 'via'], noi: ['enc', 'res', 'pod'], res: ['via', 'noi', 'fut'], rest: ['res', 'enc', 'cine'], casa: ['cine', 'res', 'tel'], trab: ['emp', 'loja', 'esc'], banco: ['emp', 'loja', 'merc'], loja: ['tvb', 'emp', 'merc'], emp: ['loja', 'tvb', 'merc'], merc: ['loja', 'emp', 'car'], tvb: ['cine', 'pod', 'loja'], car: ['cid', 'via', 'merc'], via: ['res', 'cid', 'car'], tel: ['pod', 'enc'], amig: ['tel', 'enc', 'pod'], nam: ['res', 'cine', 'rest'], fam: ['res', 'cine'], enc: ['noi', 'res', 'cine'], pod: ['cine', 'tel'], mis: ['qk', 'lup'], qk: ['lup', 'mis'], lup: ['cine', 'qk', 'mis'], cid: ['car', 'noi', 'emp'], cine: ['lup', 'pod'], ora: ['fam', 'res'] }, TODOS = ['cine', 'fut', 'res', 'cid', 'mis', 'merc', 'pod', 'esc', 'lup', 'tel', 'via'];
const PIADA = ['Já lhe dei três ideias! Agora é a sua vez de me dar uma.', 'Pare de me fazer cócegas! Assim perco o boné.', 'Cada toque seu vale zero kwanzas. Mas eu gosto.', 'Estou só a descansar os braços. Isto aqui é alto!', 'Sabe porque uso o boné ao contrário? Para ver quem vem atrás.', 'Da cintura para baixo estou de chinelos. Não conte a ninguém.', 'O peixe não joga à bola porque tem medo da rede.', 'Perguntei as horas ao relógio. Ele disse que estava sem tempo.', 'Na mochila levo água, sonhos e um bocado de funge.', 'Se eu cair desta caixa, diga que foi de propósito.'];

// ---------- o que faz sentido agora. p: pressa (3 = não pode esperar) ----------
function agora() {
  const p = P(), L = [], a = (id, k, pr, bt, ...t) => X.ha(k) && L.push({ id, k, p: pr, bt, t }), H = hora(), can = X.can(), T = X.tenho(), t0 = Date.now();
  const ct = X.contas(); if (ct.n) a('ct', 'ct', 3, 'Ver as contas', ct.n == 1 ? 'Tem uma conta por pagar. Ela não esquece. Eu tentei distraí-la.' : 'Tem ' + ct.n + ' contas por pagar. Já se juntaram para falar de si.', 'Conta paga, sono tranquilo. Bora tratar disso?');
  if (X.prazo()) a('dp', 'banco', 3, 'Ir buscar', 'O seu depósito já acabou o prazo. O dinheiro está de mala feita!', 'Depósito pronto! Vá buscá-lo antes que se apaixone pelo banco.');
  if (p.home == 'renda' && p.rent > 0 && p.rent <= 2) a('re', 'casa', 3, 'Ir para casa', 'A renda vence em ' + p.rent + (p.rent == 1 ? ' dia' : ' dias') + '. O senhorio já engraxou os sapatos.');
  if (p.wz?.vg) a('vg', 'loja', 3, 'Continuar', 'A sua viagem ao Dubai ficou a meio. O camelo ainda espera!');
  const sm = X.pods(); if (sm) a('pv', 'pod', 3, 'Ir ver', 'O PodCast está no ar agora! Corra, que eu guardo a caixa.'); else if (sem() == 5 && H < 20) a('ps', 'pod', 2, 'Ver o PodCast', 'Hoje é sexta: PodCast às 20h! Penteie as orelhas.', 'PodCast hoje às 20h. Traga ouvidos e boas histórias.');
  const ms = X.msgs(); if (ms) a('ms', 'chat', 2, 'Ler agora', ms[2] ? 'Há novidades no grupo ' + ms[0] + '. Andam a falar sem si!' : ms[1] == 1 ? ms[0] + ' escreveu-lhe. Eu não li. Está bem, li só um bocadinho.' : 'Tem ' + ms[1] + ' mensagens por ler. ' + ms[0] + ' está à espera!');
  if (!p.emp && !(p.neg > 0) && !p.tec && !(p.cad > 0)) a('em', 'trab', p.day < 4 ? 3 : 2, 'Ver trabalhos', 'Primeiro passo: um trabalho. O bolso agradece de pé!', 'Está sem emprego. Há vagas, e nenhuma pede para acordar cedo. Acho eu.', 'Sem trabalho, o bolso só guarda vento. Bora ver as vagas?');
  const cm = (p.tec?.cam || []).filter(c => c.at > t0); if (cm.length) a('en2', 'emp', 2, 'Ver a loja', 'Vem uma encomenda a caminho. Já ouço as caixas a cantar!', 'A sua encomenda está quase. Arranje espaço na prateleira!'); else if (p.tec && !Object.values(p.tec.st || {}).some(q => q > 0)) a('sv', 'emp', 2, 'Encher a loja', 'A sua loja de tecnologia está vazia. Até o eco se foi embora.');
  const it = Object.values(p.wz?.it || {}); if (!p.wz?.vg && it.length && !it.some(i => i.q > 0)) a('lv', 'loja', 2, 'Encher a loja', 'Prateleiras vazias na sua loja. Só vendemos ar? Bora comprar!');
  if (!p.bank && p.kz >= 5e4) a('bc', 'banco', 2, 'Abrir conta', 'Tem ' + din(p.kz) + ' no bolso e nenhum banco. Os gatunos adoram!'); else if (p.bank && p.kz >= 3e5) a('mk', 'banco', 2, 'Guardar', 'Tem ' + din(p.kz) + ' a dormir na mão. Dinheiro que dorme não engorda.', 'Com ' + din(p.kz) + ' no bolso, até a sua sombra anda atrás de si.');
  if (!can && !(p.neg > 0) && !p.tec && !Object.keys(p.wz?.it || {}).length && T >= 5e5) a('ng', 'emp', 2, 'Ver negócios', 'Tem ' + din(T) + ' e nenhum negócio. Esse dinheiro quer trabalhar!', 'O seu dinheiro está no sofá. Arranje-lhe um negócio!');
  if (X.caso()) a('ca', 'lup', 2, 'Voltar ao caso', 'O seu caso ficou a meio, detetive. O assassino não tira férias.', 'Detetive, a lupa está fria. O caso espera por si.');
  if (!can) { const f = X.filmes(), m = f.find(z => z.no), n = f.find(z => !z.viu && !z.no); if (m) a('fm', 'cine', 2, 'Continuar', 'Parou "' + m.n + '" a meio. Eu preciso de saber o fim!'); if (n) a('fn', 'cine', 1, 'Ver agora', 'Ainda não viu "' + n.n + '". Não conto o fim. Mas custa-me!', '"' + n.n + '" está no Cine Banda. Grátis. Até para mim!') }
  // a hora do dia
  if (H > 4 && H < 9 && p.emp) a('h1', 'trab', 1, 'Ir trabalhar', 'Bom dia! O galo já picou o ponto. Falta você.');
  if (H > 11 && H < 15) a('h2', X.ha('rest') ? 'rest' : 'casa', 1, 'Ir almoçar', 'É hora do almoço. O funge não se come sozinho!');
  if (H > 15 && H < 19) a('h3', 'fut', 1, 'Jogar à bola', 'Fim de tarde é hora de bola. As balizas já estão no sítio.');
  if (H > 18 && H < 23) a('h4', 'cine', 1, 'Ver novelas', 'A noite pede novela. Eu levo o lenço, você leva as pipocas.');
  if (H > 22 || H < 5) a('h5', 'casa', 1, 'Ir para casa', 'A esta hora só estão acordados os mosquitos e você. Cama?');
  if (sem() == 0 && H < 13) a('h6', 'ora', 1, 'Orar', 'Domingo de manhã. Uma oração e o dia começa leve.');
  if (sem() == 6 && H > 8 && H < 18) a('h7', 'res', 1, 'Ir à praia', 'É sábado. O chinelo está a olhar para si.');
  return L;
}
const novato = () => !P().emp && P().day < 4;
function gostos(B) { const d = Date.now() / 864e5; return Object.entries(B.c || {}).map(([k, [n, t]]) => [k, n * .5 ** ((d - t) / 5)]).filter(q => q[1] >= 2.5 && GOSTO[q[0]] && X.ha(q[0])).sort((a, b) => b[1] - a[1]) }
const pode = k => X.ha(k) && k != 'bet' && (k != 'noi' || P().nn18);

// escolhe uma sugestão e a frase. Não repete as últimas
function escolhe(B) {
  const ja = B.u ??= [], A = agora(), G = gostos(B), v = S.ks, livre = L => L.filter(q => q && !v.includes(q.k)), fr = q => { const l = q.t.filter(t => !ja.includes(cod(t))); return l.length ? { ...q, x: sorte(l) } : null };
  const gosto = () => { const q = livre(G.slice(0, 3).map(([k]) => ({ k, bt: GOSTO[k][1], t: GOSTO[k][0] }))); return q.map(fr).find(Boolean) };
  const novo = () => { const c = B.c || {}, l = [...new Set([...G.slice(0, 2).flatMap(([k]) => PARES[k] || []), ...TODOS])].filter(k => NOVO[k] && pode(k) && !c[k]); return livre(l.map(k => ({ k, bt: NOVO[k][1], t: NOVO[k][0].filter(t => !/^Nunca/.test(t) || (k == 'via' ? !(P().viagens > 0) : B.z)) }))).map(fr).find(Boolean) };
  const urg = p => { const q = livre(A.filter(q => q.p == p && !(B.a?.[q.id] > Date.now() - (p == 3 ? 6e5 : 36e5)))); for (const z of q.sort(() => Math.random() - .5)) { const f = fr(z); if (f) return f } };
  B.n = (B.n | 0) + 1; let s;
  if (novato()) { s = fr(A.find(q => q.id == 'em' && !v.includes(q.k)) || { k: '', t: [] }) || (!v.includes('casa') && X.ha('casa') ? { k: 'casa', bt: 'Ir para casa', x: 'Comece por casa: comer, dormir e sonhar em grande.' } : null) }
  s ??= urg(3); if (!s && B.n % 4 == 0) s = novo(); s ??= urg(2); if (!s) { const f = [gosto, () => urg(1)]; if (Math.random() < .35) f.reverse(); for (const g of [...f, novo]) if (s = g()) break }
  s ??= { k: '', x: sorte(PIADA) }; if (s.id) { (B.a ??= {})[s.id] = Date.now() } marca(B, s.x); return s;
}
const cod = t => { let n = 7; for (const c of t.replace(/\d[\d.,]*/g, '#')) n = n * 31 + c.charCodeAt(0) | 0; return n };
const marca = (B, t) => { B.u = [cod(t), ...(B.u || []).filter(z => z != cod(t))].slice(0, 14) };

// ---------- o boneco no ecrã ----------
const S = { n: 0, ks: [], t: [] }, img = c => h('img', { class: c, src: X.img, alt: '', draggable: 'false' });
const px = h('p', { 'aria-live': 'polite' }), ir = h('button', { type: 'button', class: 'bnir' }), nao = h('button', { type: 'button', class: 'bnx', 'aria-label': 'Hoje não quero mais sugestões', onclick: () => { const B = X.ler(); B.m = hoje(); X.guarda(B); cala() } }, '×');
const ba = h('div', { class: 'bnb', hidden: true }, px, ir, nao), eu = h('button', { type: 'button', class: 'bne', 'aria-label': 'Boneco Na Banda: pedir outra sugestão', onclick: () => toque() }, h('span', { class: 'bnv' }, h('span', { class: 'bna' }, img('mao'), img('corpo')))), cx = h('div', { id: 'bnk' }, eu, ba);
const poe = (e, k, v) => e.style.setProperty(k, v + 'px'), cala = () => { ba.hidden = true; cx.classList.remove('fala') };
// o tamanho do arco: 128 px acima da caixa. Com menos espaço, encolhe; sem espaço nenhum, não aparece
function mede() {
  const r = el('roda')?.getBoundingClientRect(); if (!r?.width || !cx.isConnected) return; const sala = r.top - 6; let m = sala >= 190 ? 'a' : sala >= 88 ? 'm' : sala >= 42 ? 'b' : 'z';
  const faz = () => {
    cx.className = m + (ba.hidden ? '' : ' fala'); if (m == 'z') return; const V = m == 'a' ? 128 : m == 'm' ? Math.min(112, sala - 8) : sala - 4, H = V / .645, L = H * W, x = m == 'a' ? r.left + r.width * .62 - L / 2 : m == 'm' ? r.right - L + 3 : r.right - L - 64;
    poe(eu, 'left', x); poe(eu, 'top', r.top - V); poe(eu, 'width', L); poe(eu, 'height', H);
    // o balão fica à esquerda: por cima da mão quando há altura, ao lado dela quando não há
    const d = m == 'a' ? x + L * .11 - 4 : m == 'm' ? x + L * .02 : x + 2, lg = m == 'b' ? Math.min(460, d - r.left - 6) : Math.min(m == 'a' ? 172 : 230, d - r.left);
    poe(ba, 'width', lg); poe(ba, 'left', d - lg); cx.classList.toggle('q', m == 'm' && ba.offsetHeight > sala - 8); const al = ba.offsetHeight; poe(ba, 'top', r.top - (m == 'a' ? H * .295 + 4 : m == 'b' ? Math.max(5, (sala - al) / 2) : 6) - al); return ba.hidden || ba.getBoundingClientRect().top >= 3
  };
  if (!faz() && m == 'a') { m = 'm'; faz() } }
function diz(s) { px.textContent = s.x; ir.hidden = !s.k; ir.textContent = s.bt || ''; ir.onclick = () => X.vai(s.k); ba.hidden = false; mede(); ba.style.animation = 'none'; void ba.offsetWidth; ba.style.animation = '' }
function sugere() { const B = X.ler(); if (B.m == hoje()) return cala(); let s; if (S.n >= 3) { S.n = -1; S.ks = []; const l = PIADA.filter(t => !(B.u || []).includes(cod(t))); s = { k: '', x: sorte(l.length ? l : PIADA) }; marca(B, s.x) } else { s = escolhe(B); if (s.k) S.ks.push(s.k) } S.n++; X.guarda(B); diz(s) }
function toque() { X.beep(); eu.classList.remove('ola'); void eu.offsetWidth; eu.classList.add('ola'); sugere() }
function abre() {
  S.t.forEach(clearTimeout); S.n = 0; S.ks = []; const r = el('roda'); if (!r || r.hidden) return; if (cx.nextSibling != r) r.before(cx); cala(); mede(); eu.classList.remove('ola', 'sobe'); void eu.offsetWidth; eu.classList.add('sobe');
  if (!X.calado()) S.t = [setTimeout(() => { if (!r.hidden) sugere() }, X.calmo ? 50 : 620)];
}
addEventListener('resize', () => setTimeout(() => el('roda')?.hidden || mede(), 120));

document.head.append(h('style', {}, `#bnk{display:none;position:absolute;inset:0;z-index:40;pointer-events:none}#hud:has(#roda:not([hidden])) #bnk:not(.z){display:block}
#hud #bnk .bne{position:absolute;padding:0;margin:0;border:0;min-height:0;background:none;box-shadow:none;clip-path:inset(-30px -30px 30% -30px);-webkit-tap-highlight-color:transparent;pointer-events:none}#bnk .bne span{position:absolute;inset:0;transform-origin:50% 70%}#bnk .bne .bna{pointer-events:auto;clip-path:none}
#bnk .bne img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;-webkit-user-select:none;user-select:none}#bnk .bne:focus-visible{outline:none}#bnk .bne:focus-visible .corpo{filter:drop-shadow(0 0 3px #ffc81f) drop-shadow(0 0 3px #ffc81f)}
#bnk .corpo{clip-path:polygon(0 0,78.4% 0,78.4% 30.6%,79.9% 30.7%,81.2% 31.2%,82.4% 32.1%,83.7% 33.5%,84.6% 35%,85.1% 36.7%,85.4% 39%,100% 45%,100% 100%,0 100%)}#bnk .mao{clip-path:polygon(78.4% 18%,78.4% 30.9%,80% 31.6%,81.6% 32.6%,83% 34%,84% 35.5%,84.4% 37%,84.6% 39%,100% 46%,100% 18%);transform-origin:83.5% 34.5%}
#hud #bnk .bnb{position:absolute;box-sizing:border-box;padding:9px 10px 10px;border-radius:15px;background:#fff;color:#10243f;box-shadow:0 5px 16px #0005;pointer-events:auto;transform-origin:100% 90%;text-align:left}#bnk .bnb[hidden]{display:none}#bnk .bnb:after{content:'';position:absolute;right:-7px;bottom:20px;border:7px solid transparent;border-left-color:#fff;border-right:0;border-bottom-width:5px}
#bnk .bnb p{margin:0;padding-right:13px;font:600 13px/1.28 Rubik,sans-serif;color:#10243f;text-wrap:pretty;overflow-wrap:break-word}#hud #bnk .bnir{display:block;min-height:34px;margin-top:7px;padding:0 13px;border:0;border-radius:11px;background:#ffc81f;color:#10243f;font:700 13px Rubik,sans-serif;white-space:nowrap}#hud #bnk .bnir[hidden]{display:none}#hud #bnk .bnir:active{background:#f0b400}
#hud #bnk .bnx{position:absolute;right:0;top:0;width:30px;height:30px;min-height:0;padding:0;border:0;background:none;color:#5a6b80;font:500 17px/26px Rubik,sans-serif;text-align:center}
#bnk.m .bnb{padding:7px 9px 8px}#bnk.m .bnb p{font-size:12px;line-height:1.22}#hud #bnk.m .bnir{min-height:28px;margin-top:5px;font-size:12.5px}#hud #bnk.q .bnb{padding:5px 8px 6px}#bnk.q .bnb p{font-size:11.5px;line-height:1.18}#hud #bnk.q .bnir{min-height:25px;margin-top:4px;font-size:12px}#hud #bnk.b .bnb{display:flex;align-items:center;gap:10px;padding:4px 32px 4px 12px;min-height:40px}#hud #bnk.b .bnb[hidden]{display:none}#bnk.b .bnb p{flex:1;padding:0;font-size:12.5px;line-height:1.2}#hud #bnk.b .bnir{margin:0;min-height:32px}#bnk.b .bnb:after{bottom:calc(50% - 6px)}#hud #bnk.b .bnx{height:100%}
@media(prefers-reduced-motion:no-preference){#bnk .bna{animation:bnvive 5.2s ease-in-out infinite}#bnk .sobe{animation:bnsobe .62s cubic-bezier(.3,.7,.35,1) backwards}#bnk .sobe .mao{animation:bnola .42s ease-in-out .5s 3 alternate}#bnk .ola .bnv{animation:bnpula .5s ease-out}#bnk .ola .mao{animation:bnola .2s ease-in-out 6 alternate}#bnk .bnb{animation:bnfala .26s cubic-bezier(.3,1.5,.5,1)}}
@keyframes bnsobe{0%{transform:translateY(70%)}58%{transform:translateY(-7%)}80%{transform:translateY(2%)}to{transform:none}}@keyframes bnvive{0%,to{transform:rotate(-1.3deg)}25%{transform:rotate(.2deg) scale(1.006,1.014)}50%{transform:rotate(1.5deg)}75%{transform:rotate(.2deg) scale(1.006,1.014)}}@keyframes bnola{from{transform:rotate(-7deg)}to{transform:rotate(15deg)}}@keyframes bnpula{0%,to{transform:none}35%{transform:translateY(-4%) rotate(-3deg)}70%{transform:translateY(1%) rotate(2deg)}}@keyframes bnfala{from{transform:scale(.6);opacity:0}}`));
return { abre, mede, _: { agora, gostos, escolhe, sugere, S, GOSTO, NOVO, PIADA } };
};
