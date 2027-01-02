// O KOTA JOJÓ: acompanha a pessoa passo a passo, explica qualquer ecrã e responde a tudo. Carrega só quando o guia está ligado ou alguém o chama.
window.novaJojo = X => {
const { h, toast, clean, save, beep, kz } = X, el = i => document.getElementById(i), P = () => X.P(), G = () => X.G(), sem = X.sem, pick = l => l[Math.random() * l.length | 0], ag = () => Date.now();
const R = { f: 'novo', b: 0, bt: 0, par: 0, nr: 0, fes: null, log: [], dt: 0, dq: null, oc: 0, tk: 0, px: 0, seg: '', ult: 0, vis: '', ped: '' };
const J = () => { const p = P(), j = p.jjo && typeof p.jjo == 'object' ? p.jjo : p.jjo = {}; if (!Array.isArray(j.f)) j.f = []; if (!Array.isArray(j.s)) j.s = []; return j }, on = () => P()?.jjo?.on === 1;
const LN = k => X.lug(k)?.n || '', cena = () => X.mode() == 'cena' && !el('cena').hidden, em = k => cena() && X.onde() == k, tem = k => !!J().f.includes(k), ativ = k => atual()?.k == k, tit = () => el('cx')?.querySelector('h2')?.textContent || '';
const minhas = () => Object.values(X.CXM).some(c => c?.l?.some(m => m?.[0] === 1)) || X.AOV.l.some(m => m.id == 'eu');

// ======== as lições. n: nome; o: o quê; p: o que se ganha; g: graça; i: o que fazer agora; r: dito de outra maneira; ok: já está feito (visto no jogo); vai: leva; d: onde o dedo aponta, do fim para o princípio ========
const JP = () => 'Já estou ' + X.OA('preparado', 'preparada');
const IR = ['#bola', 'Toque em Ir'], ME = ['#pau', 'Toque em Menu'];
const LIC = [
  { k: 'andar', n: 'Andar', o: 'Ponha o dedo no ecrã e arraste para onde quer ir.', p: 'A pé encontra pessoas, moedas e biscates.', g: 'É de borla e não gasta gasóleo!', i: 'Arraste o dedo no ecrã', r: ['Imagine que puxa o boneco por um fio: o dedo fica no ecrã e vai puxando.', 'Não é tocar e largar, chefe. É encostar o dedo e escorregar, devagarinho.'], ok: p => p.mao & 1 || p.day > 1 },
  { k: 'ir', n: 'Ir a um sítio', o: 'O botão "Ir" tem todos os lugares da cidade. Vamos experimentar com a sua casa.', p: 'Em casa come e dorme, e volta com energia.', g: 'E ninguém lhe cobra portagem.', i: 'Toque em Ir e escolha Casa', r: ['O "Ir" é o botão azul, em baixo à direita. Toque nele e depois na figura da casa.', 'Ir é como mandar parar um candongueiro: diz o sítio e vai. Escolha Casa.'], ok: p => p.day > 1 || !!p.emp || p.tt > 0, v: () => cena() && !!X.onde() || X.job('casa9'), d: [['#cx>>=Táxi', 'O táxi leva até à porta'], ['#cx>>=Ir a pé', 'Ou vá a pé'], ['#roda>>=Casa', 'Escolha Casa'], IR] },
  { k: 'trab', n: 'Arranjar trabalho', o: 'No Centro de Emprego escolhe a profissão, e há vagas que entram hoje mesmo.', p: 'Sem trabalho não há kumbu. Cada turno paga logo.', g: 'Até o Kota Jojó já foi cobrador!', i: 'Vamos ao Centro de Emprego', r: ['Eu levo-o de borla até lá. Depois é só tocar na profissão que mais gosta.', 'Não tenha medo de escolher mal: pode mudar de trabalho quando quiser.'], ok: p => !!p.emp || p.neg > 0 || !!p.pr?.f, vai: () => X.jaJa('trab'), jac: 1, d: [['#cx>>=Começar a trabalhar', 'Comece já'], ['#cx>>=Entrar na entrevista', 'Entre, sem medo'], ['#cx>>=Já posso ir', 'Toque aqui e vamos'], ['#cx>>=Leve-me', 'Toque aqui e vamos'], ['#cx .prl>*', 'Escolha um trabalho', () => X.onde() == 'emp' || !!el('cx')?.querySelector('.prl')]] },
  { k: 'turno', n: 'Fazer um turno', o: 'Um turno dura pouco mais de um minuto. O jogo mostra o que fazer.', p: 'Ganha dinheiro na hora, e com turnos sobe de posto.', g: 'O patrão diz que é rápido. O patrão diz sempre isso.', i: 'Toque aqui para trabalhar', r: ['É um joguinho curto. Se correr mal, paga menos e pronto, ninguém morre.', 'Toque no meu cartão e começa logo. Eu fico cá fora a torcer.'], ok: p => p.tt > 0 || p.tg > 0, vai: () => P().emp ? X.jaCaixa() || X.trabalhar() : X.jaJa('trab'), jac: 1, d: [['#cx>>=Começar a trabalhar', 'Comece o turno'], ['#cx>>=Trabalhar', 'Comece o turno']] },
  { k: 'banco', n: 'Guardar no banco', o: 'Abra conta, é grátis, e toque em "Depositar tudo".', p: 'No bolso o gatuno rouba. No banco está seguro e ainda rende.', g: 'Debaixo do colchão só dorme o rato!', i: 'Vamos ao banco', r: ['Primeiro escolhe um dos bancos. Depois deposita. São dois toques.', 'Pense no banco como um cofre: só você tem a chave.'], ok: p => p.bank?.v > 0 || !!p.inv, vai: () => X.jaCaixa() || X.jaVai('banco'), jac: 1, d: [['#cx>>=Depositar tudo', 'Guarde tudo'], ['#cx>>=Banco Imbondeiro', 'Escolha um banco']] },
  { k: 'msg', n: 'Falar com alguém', o: 'As pessoas da rua são jogadores de verdade. Escreva a uma, em Mensagens, ou comente na rua.', p: 'Com amigos há grupos, chamadas e jogos a dois.', g: 'Um "mekié, tudo fixe?" nunca falha.', i: 'Menu, Mensagens, e diga olá', r: ['Toque em Menu, depois em Mensagens, escolha uma pessoa e escreva olá.', 'Também pode tocar em "Comentar...", na rua. Toda a banda lê.'], ok: () => minhas(), d: [['#dm textarea,#dm input:not([type=file])', 'Escreva aqui'], ['#body .zls .zl:not(:has(.flg)),#body .zst:not(.kj)', 'Escolha uma pessoa', () => X.tab() == 'chat'], ['#menu>>=Rua', 'Ninguém aqui? Vamos à rua', () => X.tab() == 'chat' && (R.vc = 1)], ['#aovin', 'Escreva olá a todos', () => R.vc && X.mode() == 'play'], ['#hnapps [data-k=msg]', 'Toque em Mensagens'], ME] },
  { k: 'cond', n: 'Carro e motorista', o: 'Em "Ir", toque em Carros. Pode chamar motorista ou experimentar, grátis, um carro que conduz sozinho.', p: 'Chega depressa a todo o lado. A mota mais barata custa ' + kz(60000) + '.', g: 'Mas ninguém conduz como eu, atenção!', i: 'Toque em Ir e depois em Carros', r: ['Ir, Carros, Chamar motorista. Depois diga para onde.', 'Sem carro? O motorista traz o dele. Você só tem de se sentar.'], ok: p => !!p.carro || p.gar?.length > 0 || p.emp?.k == 'taxi' && p.tt > 0, v: () => !!(G()?.dir || G()?.auto), d: [['#cx>>=Só passear', 'Uma volta sem destino'], ['#cx>>=Conduzir eu', 'Conduza você'], ['#cx>>=Experimentar um carro', 'Grátis. Experimente!'], ['#cx>>=Motorista particular', 'Ele leva'], ['#jgd>>=Chamar motorista', 'Toque aqui'], ['#roda>>=Carros', 'Escolha Carros'], IR] },
  { k: 'merc', n: 'Comprar e vender', o: 'No Mercado há uma loja com tudo, de roupa a carros, e as coisas que outros jogadores vendem.', p: 'Compra mais barato e faz dinheiro com o que já não quer.', g: 'Regatear faz parte, mas com um sorriso.', i: 'Toque em Ir e depois em Mercado', r: ['Abra o Mercado só para espreitar. Ver não paga.', 'Para vender, escolhe a coisa, põe o preço e espera por comprador.'], ok: p => p.mkf?.length > 0 || !!p.wz?.n || !!p.tec, v: () => !!el('mkd') && (R.mk = R.mk || ag()) < ag() - 2500 || !el('mkd') && (R.mk = 0), d: [['#roda>>=Mercado', 'Escolha Mercado'], IR] },
  { k: 'casa', n: 'Uma casa sua', o: 'Na Imobiliária vê as casas por dentro e os preços. A mais barata custa ' + kz(1500000) + '.', p: 'Deixa de pagar renda, e pode arrendá-la a outros.', g: 'E a tia deixa de contar os seus banhos.', i: 'Vamos ver casas', r: ['Hoje é só para ver, chefe. Assim já sabe quanto tem de juntar.', 'Ver casas é grátis. Sonhar também.'], ok: p => p.imv?.length > 0 || !!X.CASAS[p.home]?.buy, v: () => em('imob') || cena() && tit() == 'Imobiliária' || el('wzd')?.k == 'Imobiliária', vai: () => X.jaVai('imob') },
  { k: 'neg', n: 'Abrir um negócio', o: 'Começa com uma cantina, por ' + kz(300000) + ', e cresce até ter uma torre.', p: 'Dá dinheiro a cada segundo, mesmo enquanto faz outra coisa.', g: 'Dinheiro a trabalhar e você a descansar!', i: 'Vamos ver o seu espaço', r: ['Vá ver o terreno. Se ainda não tem o dinheiro, fica a saber quanto falta.', 'Trabalhe, guarde no banco e volte cá. A cantina não foge.'], ok: p => p.neg > 0 || !!p.wz?.n || !!p.tec, v: () => em('neg') || cena() && tit() == 'O seu negócio', vai: () => X.jaVai('neg') },
  { k: 'inv', n: 'Investigar um crime', o: 'No Menu, em Assassinos, estão os processos. Leia as provas, ouça as pessoas e descubra quem mente.', p: 'Bons detetives ganham bem, e o nome fica na tabela.', g: 'Eu não sei quem foi. Juro pelo meu candongueiro!', i: 'Menu, e depois Assassinos', r: ['Abra a página dos Assassinos e escolha um processo. Um bocadinho de cada vez.', 'É como apanhar um mentiroso na família: alguém diz uma coisa que não bate certo.'], ok: p => p.casos?.length > 0 || p.res > 0 || p.emp?.k == 'det' && p.tt > 0 || Object.keys(p.sil?.a || {}).length > 0, v: () => X.mode() != 'play' && !el('menu').hidden && X.tab() == 'assa' && (R.as = R.as || ag()) < ag() - 3000 || !(X.tab() == 'assa') && (R.as = 0), d: [['#panel>>=Assassinos', 'Toque em Assassinos', () => X.tab() != 'assa'], ['#tabs>>=Mais', 'Toque em Mais', () => X.tab() != 'assa'], ME] },
  { k: 'cine', n: 'Cinema e podcast', o: 'No Cine Banda há novelas nossas para ver a qualquer hora. Às sextas, às 20h, há o FLAY PodCast.', p: 'É grátis. No podcast pode contar a sua história.', g: 'Pipocas não há, mas há fofoca!', i: 'Abra o Cine Banda', r: ['Eu abro o cinema e você toca em "Ver agora". Mais fácil não há.', 'Também pode marcar lugar na sala, para ver ao lado dos amigos.'], ok: p => !!p.cir || p.crb > 0, v: () => !!(el('cnb') || el('fpd')) && (R.cn = R.cn || ag()) < ag() - 2500 || !(el('cnb') || el('fpd')) && (R.cn = 0), vai: () => X.cnAbre(), d: [['#cnb .zcno .zv', 'Toque em Ver agora'], ['#cnb .zcl:not(.zoc):not(.zeu)', 'Escolha um lugar']], ca: 1 },
  { k: 'est', n: 'Estudar', o: 'Na Escola faz cursos. O básico custa ' + kz(15000) + '.', p: 'Com estudo há vagas que pagam muito mais: engenheiro, geólogo, piloto.', g: 'Nunca é tarde. Eu aprendi a fazer marcha-atrás aos 50!', i: 'Vamos à Escola', r: ['Paga o curso uma vez e o diploma é seu para sempre.', 'Se o dinheiro não chega, faça mais uns turnos e voltamos.'], ok: p => p.st > 0, vai: () => X.jaVai('esc'), d: [['#cx>>=Fazer: ', 'Faça este curso']] },
  { k: 'pres', n: 'Chegar a Presidente', o: 'Na Sede do Partido cria o seu partido, junta assinaturas, faz campanha e vai a eleições.', p: 'O Presidente escolhe ministros e constrói a Cidade Nova.', g: 'Depois não se esqueça de quem o levou lá de táxi!', i: 'Vamos à Sede do Partido', r: ['É o sonho mais comprido do jogo. Hoje vamos só ver a porta.', 'Um passo de cada vez: partido, assinaturas, campanha, votos.'], ok: p => !!(p.pr?.n || p.pr?.f), v: () => em('sede') || X.viv() && atual()?.k == 'pres' || cena() && /partido|política/i.test(tit()), vai: () => X.jaVai('sede'), ca: 1 }
], L = k => LIC.find(l => l.k == k), todas = () => LIC.filter(l => !(l.ca && X.CAN())), feita = l => tem(l.k) || !!l.ok(P());
const atual = () => { if (!P()?.jjo) return null; const j = J(), a = L(j.a); if (a && todas().includes(a) && !tem(a.k)) return a; const T = todas(); return T.find(l => !feita(l) && !j.s.includes(l.k)) || null };
const poeL = k => { const j = J(); j.a = k || ''; if (!k) j.a = atual()?.k || ''; j.s = j.s.filter(q => q != k); R.f = 'novo'; R.ped = R.vis = ''; R.nr = R.par = 0; R.dq = null; R.mk = R.as = R.cn = 0; save() };
const conta = () => { const T = todas(), l = atual(); return l ? 'Passo ' + (T.indexOf(l) + 1) + ' de ' + T.length : '' };

// ======== o cartão da rua ========
const espera = () => J().w > ag();
// o que fica escrito no cartão: [linha pequena, o que fazer]. Vazio: só a cara
function tx() { if (!on() || espera()) return null; const l = atual(), g = G(); if (!l) return ['Kota Jojó', 'Já está ' + X.OA('preparado?', 'preparada?')]; const t = l.jac && X.jaTxt(); return [conta(), g?.auto ? 'A caminho. Descanse' : t && P().jac?.e != 'sit' ? t : R.f == 'indo' ? l.i : l.n] }
function toca(e) { beep(660, .08); if (!on()) return folha(); if (espera()) { J().w = 0; save(); R.f = 'novo'; return R.b = 0, balao('novo') } if (e?.target?.tagName == 'IMG') return folha(); const l = atual(); if (!l) return folha(); if (G()?.auto) return toast('Já vamos a caminho! Pode relaxar'); if (R.f == 'novo' && !el('jjob')) return balao('novo'); vamos() }
function vamos() { if (R.f == 'indo' && larga()) R.ped = atual()?.k || ''; const l = atual(); if (!l) return folha(); tiraB(); R.f = 'indo'; R.par = R.nr = 0; R.dt = ag(); R.dq = null; X.cala(); if (!feita(l)) l.vai?.() }
const tiraB = () => { el('jjob')?.remove(); R.b = 0 };
const foto = (n = 38) => h('img', { src: X.PASTA + 'foto-jojo.webp?v=1', alt: '', width: n, height: n, class: 'jjft' });
const sv = d => { const e = h('i', { class: 'jjsv', 'aria-hidden': 'true' }); e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; return e };
const bt = (t, f, c = '') => h('button', { type: 'button', class: 'jjb9 ' + c, onclick: e => { e.stopPropagation(); beep(620, .06); f(e) } }, t);
// um balão pequeno por baixo do cartão. Nunca para o jogo
function balao(tipo, o = {}) {
  tiraB(); const l = atual(), nome = s => h('small', {}, s), d = h('div', { id: 'jjob', role: 'status' }); let c;
  if (tipo == 'convite') c = [h('p', {}, h('b', {}, 'Quer que eu o acompanhe? '.replace('o acomp', X.OA('o', 'a') + ' acomp')), 'Explico o jogo todo com calma e respondo a tudo. Até a perguntas de futebol.'), h('div', {}, bt('Sim, venha', () => { tiraB(); comeca() }, 'v'), bt('Não, obrigado'.replace('obrigado', X.OA('obrigado', 'obrigada')), () => { tiraB() }))];
  else if (tipo == 'ola') c = [h('p', {}, h('b', {}, 'Mekié! Sou o Kota Jojó. '), 'É ' + X.OA('novo', 'nova') + ' na banda, por isso fico ao seu lado e mostro-lhe tudo. ', h('span', {}, 'Depois vou-me embora e segue ' + X.OA('sozinho', 'sozinha') + ': é aí que o jogo fica mesmo bom!')), h('em', {}, 'Quer o volante mais cedo? Diga-me só: "' + JP() + '".'), h('div', {}, bt('Vamos lá', () => balao('novo'), 'v'), bt(JP(), adeus))];
  else if (tipo == 'meio') c = [h('p', {}, h('b', {}, (o.b || '') + ' '), 'Já conduz quase ' + X.OA('sozinho', 'sozinha') + ', e eu já vou no banco de trás! Agora ajudo menos: digo por palavras, e só aponto se parar.'), h('em', {}, 'Quando quiser o carro só para si, diga "' + JP() + '".'), h('div', {}, bt('Continuar', () => balao('novo'), 'v'), bt(JP(), adeus))];
  else if (tipo == 'meta') c = [h('small', {}, 'A sua meta'), h('p', {}, metaF() + ' ', h('span', {}, metaN())), h('div', {}, bt('Ir lá', () => { tiraB(); X.rua(METAS[J().mt][3]) }, 'v'), bt('Tirar a meta', () => { tiraB(); delete J().mt; save() }))];
  else if (tipo == 'fim') c = [h('p', {}, h('b', {}, (o.b || 'Muito bem!') + ' '), 'Já viu o jogo todo comigo. Posso ir, ou fico mais um bocado? Eu não tenho pressa.'), h('div', {}, bt(JP(), adeus, 'v'), bt('Fique mais um bocado', () => { tiraB(); J().w = ag() + 9e5; save(); toast('Fico aqui ao lado. É só tocar na minha cara') }))];
  else if (l) c = [nome(conta() + ' · ' + l.n), h('p', {}, o.b ? h('b', {}, o.b + ' ') : null, tipo == 'outra' ? l.r[(R.nr - 1) % l.r.length] : l.o + ' ', tipo == 'outra' ? null : h('span', {}, l.p)), tipo == 'outra' ? null : h('em', {}, l.g), h('div', {}, bt('Vamos lá', vamos, 'v'), bt(tipo == 'outra' ? 'Saltar este passo' : 'Outra coisa', () => { if (tipo != 'outra') return folha('lista'); salta() }))];
  if (!c) return; d.append(foto(40), h('div', { class: 'jjtx' }, ...c), h('button', { type: 'button', class: 'jjx', 'aria-label': 'Agora não, espere', onclick: e => { e.stopPropagation(); tiraB(); if (on() && !['fim', 'meta'].includes(tipo)) { J().w = ag() + 3e5; save(); toast('Está bem, eu espero. Toque na minha cara quando quiser') } } }, '×'));
  if (o.b) d.append(h('i', { class: 'jjcf', 'aria-hidden': 'true' }, ...['🎉', '✨', '🎊', '⭐', '🎉', '✨'].map((q, i) => h('s', { style: '--i:' + i }, q)))); document.body.append(d); R.b = tipo; R.bo = o; R.bt = ag(); poeB();
}
const poeB = () => { const d = el('jjob'), b = el('jjb'); if (!d) return; let t = 60; if (b && !b.hidden) { const r = b.getBoundingClientRect(); if (r.height) t = r.bottom + 8 } else { const q = el('hqp')?.getBoundingClientRect(); if (q?.height) t = q.bottom + 8 } d.style.top = t + 'px' };
function salta() { const l = atual(); if (!l) return; const j = J(); if (!j.s.includes(l.k)) j.s.push(l.k); poeL(''); save(); balao(atual() ? 'novo' : 'fim', { }) }
function comeca() { const j = J(); j.on = 1; j.w = 0; j.v = 1; delete j.c; X.fica(); save(); R.f = 'novo'; conf(); delete j.mt; comecaB() }
function comecaB() { const j = J(), l = atual(); if (!l) return balao('fim'); if (!j.ap && !j.f.includes('turno')) { j.ap = 1; save(); return balao('ola') } balao('novo', j.ap && j.f.length ? { b: 'Cá estamos outra vez! Continuamos onde ficámos.' } : {}) }
const SABE = { andar: 'andar', trab: 'arranjar trabalho', turno: 'ganhar o seu dinheiro', banco: 'guardá-lo no banco', inv: 'investigar', msg: 'falar com a banda', cond: 'chamar motorista', neg: 'ver negócios', merc: 'usar o Mercado', casa: 'ver casas', est: 'estudar', cine: 'ir ao cinema', ir: 'ir aos sítios', pres: 'chegar à Sede' };
// a primeira meta só da pessoa: [frase, para o cartão, quanto custa, leva lá, já está]
const METAS = {
  emp: ['arranje o seu primeiro trabalho', 'Primeiro trabalho', 0, () => X.jaJa('trab'), p => p.emp || p.neg > 0 || p.pr?.f],
  neg: ['junte ' + kz(300000) + ' e abra a sua cantina', 'A sua cantina', 300000, () => X.jaVai('neg'), p => p.neg > 0],
  mota: ['junte ' + kz(60000) + ' e compre a sua mota', 'A sua mota', 60000, () => X.jaVai('stand'), p => p.gar?.length || p.carro],
  casa: ['junte ' + kz(1500000) + ' e compre a sua casa', 'A sua casa', 1500000, () => X.jaVai('imob'), p => p.imv?.length || X.CASAS[p.home]?.buy],
  est: ['junte ' + kz(15000) + ' e faça o curso básico', 'Curso básico', 15000, () => X.jaVai('esc'), p => p.st > 0],
  pres: ['crie o seu partido na Sede', 'O seu partido', 0, () => X.jaVai('sede'), p => p.pr?.n || p.pr?.f]
};
const escolheM = () => Object.keys(METAS).find(k => !(X.CAN() && /neg|pres|casa/.test(k)) && !METAS[k][4](P())) || '', metaF = () => { const t = METAS[J().mt]?.[0] || ''; return t[0].toUpperCase() + t.slice(1) + '.' }, metaN = () => { const v = METAS[J().mt]?.[2], t = X.tenho(); return !v ? '' : t >= v ? 'Já tem o dinheiro!' : 'Tem ' + kz(Math.floor(t)) + '. Faltam ' + kz(Math.ceil(v - t)) + '.' };
function adeus() {
  tiraB(); fechaF(); some(); R.mos = null; const j = J(), T = Object.keys(SABE).filter(tem).slice(0, 4).map(k => SABE[k]), sabe = T.length > 1 ? T.slice(0, -1).join(', ') + ' e ' + T.at(-1) : T[0], m = escolheM(); j.on = 0; j.c = 1; j.w = 0; if (m) j.mt = m; else delete j.mt; X.vaiSe(); save(); beep(520, .1); R.at = ag();
  const d = h('div', { id: 'jjof', class: 'jjad', role: 'dialog', 'aria-label': 'O Kota Jojó despede-se' }, foto(72), h('b', {}, 'Então vou andando, chefe!'), h('p', {}, sabe ? 'Já sabe ' + sabe + '. Foi um gosto andar consigo.' : 'Quem chega já ' + X.OA('preparado', 'preparada') + ' poupa-me o gasóleo! Foi um gosto.'), m ? h('p', { class: 'jjme' }, h('b', {}, 'Agora é consigo: '), METAS[m][0] + '.') : null, h('small', {}, 'Se precisar de mim, toque em Ir e depois em Ajuda.'), h('div', {}, bt('Até já, Kota Jojó!', () => { fechaF(); toast('Kota Jojó: "Lubango! Lubango! Falta um!"') }, 'v'), bt('Afinal, fique', () => { fechaF(); X.rua(comeca) }))); document.body.append(d);
}
// depois de ele partir: um cartão fino na rua com a meta. Sem dedo, e tira-se com um toque
function metaT() {
  let e = el('jjmt'); const p = P(), m = METAS[p.jjo?.mt]; if (!m || on() || !p.vida) return e?.remove(); if (m[4](p)) { delete J().mt; save(); e?.remove(); X.festa(); return toast('Meta cumprida, e ' + X.OA('sozinho', 'sozinha') + '! O Kota Jojó ia ficar orgulhoso', 6000) }
  if (!X.livre() || ecra() || X.mode() != 'play' || el('jjof') || el('jjob') || !X.job('rua')) { if (e) e.hidden = true; return } if (!e) { e = h('button', { type: 'button', id: 'jjmt', onclick: () => { beep(620, .06); balao('meta') } }, sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>'), h('span', {})); document.body.append(e) }
  const t = X.tenho(), s = m[1] + (m[2] ? t >= m[2] ? ' · já tem o dinheiro!' : ' · ' + kz(Math.floor(t / 1e3) * 1e3).replace(/ ?Kz/, '') + ' de ' + kz(m[2]) : ''); if (e.lastChild.textContent != s) e.lastChild.textContent = s; e.hidden = false; const b = el('jjb'), q = (b && !b.hidden && b.getBoundingClientRect().height ? b : el('hqp'))?.getBoundingClientRect(); e.style.top = (q?.height ? q.bottom + 8 : 60) + 'px';
}

// ======== vê o que já foi feito ========
function conf() { const j = J(), a = atual(); let m = 0; for (const l of todas()) if (!j.f.includes(l.k) && l != a && l.ok(P())) { j.f.push(l.k); m = 1 } if (m) save() }
function marca() {
  const l = atual(); if (!l || !(l.ok(P()) || l.v?.())) return;
  const j = J(); if (!j.f.includes(l.k)) j.f.push(l.k); R.fes = l; poeL(''); conf(); X.marco(j.f); beep(880, .1); save(); some(); tiraB();
}
const FEZ = ['Boa!', 'É isso mesmo!', 'Eu sabia!', 'Muito bem!', 'Aí sim!', 'Que categoria!'];

// ======== o dedo: mostra sempre o próximo toque, mesmo para quem se perdeu ========
const vis = e => { if (!e || e.disabled) return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility != 'hidden' }, lp = s => s.replace(/^[^\p{L}\p{N}]+/u, '');
function acha(s) { const [a, b] = s.includes('>>') ? s.split('>>') : ['', s], W = a ? [...document.querySelectorAll(a)].filter(vis) : [document]; for (const w of W) { const l = b[0] == '=' ? [...w.querySelectorAll('button,[role=tab]')].filter(e => lp(e.textContent).startsWith(b.slice(1))) : [...w.querySelectorAll(b)], e = l.find(vis); if (e) return e } return null }
const naFrente = e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return 0; const t = document.elementFromPoint(x, y); return t && (e.contains(t) || t.contains(e)) ? 1 : -1 };
const some = () => { const e = el('jjod'); if (e) e.hidden = true };
function aponta(e, t, rot) { let d = el('jjod'); if (!d) { d = h('div', { id: 'jjod', class: 'dedo', 'aria-live': 'polite' }, h('i'), h('b', {}, ''), h('span', { 'aria-hidden': 'true' }, '👆🏾')); document.body.append(d) } const b = e.getBoundingClientRect(), p = 5, W = innerWidth, w = Math.min(190, W - 24), cima = b.top > innerHeight * .55, [a, n, m] = d.children; d.hidden = false; Object.assign(a.style, { left: b.left - p + 'px', top: b.top - p + 'px', width: b.width + p * 2 + 'px', height: b.height + p * 2 + 'px' }); if (n.textContent != t) n.textContent = t; n.style.display = rot ? '' : 'none'; Object.assign(n.style, { width: w + 'px', left: Math.max(12, Math.min(W - w - 12, b.left + b.width / 2 - w / 2)) + 'px', top: (cima ? b.top - 62 : b.bottom + 50) + 'px' }); Object.assign(m.style, rot ? { left: b.left + b.width / 2 - 16 + 'px', top: b.bottom + 6 + 'px', display: cima ? 'none' : '' } : { left: Math.max(4, b.right - 46) + 'px', top: Math.min(b.top + b.height * .5, innerHeight - 46) + 'px', display: '' }) }
// do meio em diante diz primeiro por palavras; só aponta se a pessoa parar uns 6 segundos, ou se pedir
addEventListener('pointerdown', () => R.ult = ag(), true); addEventListener('scroll', () => R.ult = ag(), true);
const larga = () => todas().indexOf(atual()) > 4, pede6 = () => { R.ped = atual()?.k || ''; dedo() };
function diz(t, r) {
  let e = el('jjdz'); if (!t || !r) { if (e) e.hidden = true; return } if (!e) { e = h('button', { type: 'button', id: 'jjdz', onclick: v => { v.stopPropagation(); beep(620, .06); pede6() } }, h('span', {}), h('b', {}, 'Mostrar')); document.body.append(e) }
  const k = t + innerWidth + innerHeight + r.id; if (e.firstChild.textContent != t) e.firstChild.textContent = t; if (e.dataset.k == k && !e.hidden) { const q = e.getBoundingClientRect(); if (peso(q.left, q.top, r, q.width, q.height) < 99) return } e.hidden = false; e.dataset.k = k; const w = e.offsetWidth, g = e.offsetHeight, H = innerHeight, c = el('jjcr'), cr = c && !c.hidden ? c.getBoundingClientRect() : null; let m = null, mp = 99;
  for (const y of [8, 54, 100, H - g - 84, H - g - 8, H - g - 130, H * .5, H * .35]) for (const x of [8, (innerWidth - w) / 2, innerWidth - w - 8]) { if (cr && x < cr.right + 4 && x + w > cr.left - 4 && y < cr.bottom + 4 && y + g > cr.top - 4) continue; const q = peso(x, y, r, w, g); if (q < mp) { mp = q; m = [x, y] } }
  if (!m) { e.hidden = true; return pede6() } e.style.left = m[0] + 'px'; e.style.top = m[1] + 'px';
}
function dedo() { R.diz = null; dedo0(); diz(...(R.diz || [''])) }
function dedo0() {
  if (R.mos) { const e = R.mos.e, fx = R.mos.fx; if (!e.isConnected || !vis(e) || ag() > R.mos.t || !fx && naFrente(e) < 0) { R.mos = null; return some() } if (fx && (el('jjof') || naFrente(e) < 0)) return some(); return aponta(e, 'Toque aqui', 0) }
  const l = atual(); if (!l || el('jjof') || el('jjg') || el('jad')?.hidden === false || X.typing() || X.ocup()) return some();
  const rua = X.mode() == 'play'; let q = null, t = '', fc = 0;
  const c9 = X.job('casa9') && X.mode() == 'play'; if (R.fes && !(P().jac?.e == 'banco' && !tem('banco')) && (c9 || cena() && X.job('rua')) && ag() - (R.fe0 ??= ag()) > 5000) { q = c9 ? acha('=Sair') : el('cx').querySelector('.volta'); t = 'Já está! Voltemos à rua' } else if (!R.fes) R.fe0 = undefined;
  if (!q && R.f == 'indo' && !espera() && (!rua || X.livre(1) || !el('roda').hidden || ecra())) for (const [s, a, se] of l.d || []) { if (se && !se()) continue; const e = acha(s); if (!e) continue; const f = naFrente(e); if (larga() && R.ped != l.k && !fc && R.vis != l.k + a) { if (R.alvo != l.k + a) { R.alvo = l.k + a; R.at0 = ag() } if (ag() - Math.max(R.at0, R.ult) < 6000) { if (!rua || !el('roda').hidden || ecra()) R.diz = [a, ecra()?.r || el('roda')]; return some() } R.vis = l.k + a } if (f < 0) { if (X.pub() && (q = acha('#aviso>>=Não') || acha('#aviso>>=Agora não') || acha('#aviso>>.avzx'))) { t = 'Primeiro feche este aviso'; break } continue } if (!f) { if (R.dq != e) { R.dq = e; e.scrollIntoView?.({ block: 'center', inline: 'center' }) } continue } q = e; t = a; break }
  if (!q || rua && !c9 && ag() - R.dt > 9e4) return some(); aponta(q, t, rua && !c9 && el('roda').hidden);
}

// ======== que ecrã está aberto? ========
const FOLH = ['jgd', 'darg', 'cnb', 'fpd', 'bbd', 'mkd', 'imd', 'wzd', 'vsu', 'uld', 'dm', 'qon'];
function ecra() {
  if (!P() || X.TST() || el('jjof') || document.body.matches('.jj,.filme,.nv,.heli,.tour') || X.ocup()) return null; let k = '', r = null;
  for (const i of FOLH) if (vis(el(i))) { k = i; r = el(i); break }
  if (!r) { if (cena()) { if (!X.job('rua')) return null; k = 'cena'; r = el('cena') } else if (X.mode() != 'play' && !el('menu').hidden) { k = 'menu'; r = el('menu') } } if (!r) return null;
  const c = document.elementFromPoint(innerWidth / 2, innerHeight / 2); if (c && c != document.body && !/^jj(cr|dz)$/.test(c.id) && !r.contains(c) && !c.closest('#jjod,#jad,#jjdz,#toast,canvas')) return null;
  const T = (k == 'menu' ? r.querySelector('#hnti:not([hidden]) h2') || r.querySelector('#body h2') : r.querySelector('h2,.qot b,header b,h3'))?.textContent?.trim() || r.getAttribute('aria-label') || r.querySelector('[role=dialog]')?.getAttribute('aria-label') || ''; return { k, r, t: T.slice(0, 60) };
}
// [onde se usa, explicação, botão mais útil]. O que é pessoal (conversas, pessoas) fica só aqui: nunca vai ao servidor
const EXP = [
  [(e, o) => e.k == 'cena' && o == 'banco', () => P().bank ? 'Este é o seu banco. "Depositar tudo" guarda o que tem no bolso, longe dos gatunos, e ainda rende. "Investir" pode dar ganho, mas também perda.' : 'Aqui abre conta, e é grátis. Escolha um dos bancos: fazem todos o mesmo, é só questão de gosto.', () => P().bank ? '#cx>>=Depositar tudo' : '#cx>>=Banco Imbondeiro'],
  [(e, o) => e.k == 'cena' && o == 'emp', 'Estes são os trabalhos da banda. Em cada um vê quanto paga e o que pede. Toque no que gostar: pode mudar depois.', '#cx .prf'],
  [(e, o) => e.k == 'cena' && o == 'esc', 'É a Escola. Paga o curso uma vez e fica com o diploma. Com mais estudo abrem-se vagas que pagam muito melhor.', '#cx>>=Fazer: '],
  [(e, o) => e.t == 'Imobiliária' || o == 'imob', 'Aqui compra casa. Veja o preço de cada uma antes de escolher. Quem tem casa não paga renda.', '#cx .op,#wzd .wzc button'],
  [(e, o) => o == 'neg' || e.t == 'O seu negócio', 'É o seu negócio. Começa na cantina e vai crescendo. Cada tamanho rende mais por segundo, e o dinheiro cai sozinho.', '#cx>>=Abrir'],
  [(e, o) => o == 'sede' || /^Partido|partido$/i.test(e.t), 'A Sede do Partido é o caminho para Presidente: criar o partido, juntar 5.000 assinaturas, fazer campanha e ganhar as eleições.', '#cx .op'],
  [(e, o) => e.k == 'cena' && o == 'emb', 'Na Embaixada trata do visto para viver noutro país: Brasil, França, Canadá ou Estados Unidos. Depois parte no aeroporto ou no porto.', '#cx .op'],
  [(e, o) => e.k == 'cena' && o == 'stand', 'No Stand compra carros. O mais barato é a mota. Se já tem um, pode trocá-lo.', '#cx .op'],
  [(e, o) => e.k == 'cena' && o == 'hosp', 'Este é o Hospital. Aqui entra para trabalhar na saúde, com o concurso público, e salva doentes.', '#cx .op'],
  [(e, o) => e.k == 'cena' && o == 'pol', 'É a Esquadra. Daqui saem os polícias e os detetives. Os concursos são grátis.', '#cx .op'],
  [e => /^(Como quer ir|Ir para casa)/.test(e.t), 'É só escolher como vai: a pé é de graça, o mototáxi é o mais barato, e o táxi leva até à porta.', '#cx>>=Táxi'],
  [e => /^Quem conduz/.test(e.t), 'Escolha quem vai ao volante. O motorista leva-o por pouco dinheiro. Conduzir você é de graça, se tiver carro.', '#cx>>=Motorista particular'],
  [e => /^Para onde/.test(e.t), 'Toque no sítio para onde quer ir. Eles levam, você descansa.', '#cx .op'],
  [e => e.t == 'O que fazer agora', 'É a sua lista. Em cima está o que lhe convém fazer agora, e em baixo tudo o que o jogo tem.', '#cx .dest,#cx .op'],
  [e => /^Quem quer ser/.test(e.t), 'Escolha um caminho: detetive, polícia, negócio... Não é casamento, chefe, pode mudar quando quiser.', '#cx .son button'],
  [e => /concurso/i.test(e.t), 'O Concurso Público dá emprego no Estado: polícia, detetive, professor ou saúde. É uma prova com perguntas, e pode repetir.', '#cx .op'],
  [e => /^Entrevista/.test(e.t), 'São quatro perguntas do chefe. Não lhe digo a resposta, mas dou-lhe uma pista: ele gosta de calma e de verdade.', ''],
  [e => /^(Prova|Pergunta|Cônsul)/.test(e.t) && !!el('cx')?.querySelector('.jjdk'), 'É uma prova. Leia tudo e escolha com calma. Se falhar, eu explico e continuamos: comigo ao lado, um erro não ' + X.OA('o', 'a') + ' reprova.', ''],
  [e => e.t == 'Já tem emprego!' || e.t == 'Está contratado!', 'Está dentro, parabéns! Toque em "Começar a trabalhar" e faça o primeiro turno.', '#cx>>=Começar a trabalhar'],
  [e => e.k == 'mkd', 'É o Mercado. Em "Loja" compra coisas novas, em "Jogadores" compra a outras pessoas, e em "Vender" põe o que é seu à venda.', '#mkd .mkt button'],
  [e => e.k == 'imd', 'São as Empresas: importa produtos de fora, põe o preço e vende aos outros. Comece com pouco.', '#imd .qol button'],
  [e => e.k == 'wzd' && e.t == 'Contas para pagar', 'São os salários, impostos e rendas à espera. Nada sai sem o seu sim: paga uma, paga todas, ou fecha e volta mais tarde. Por baixo de cada uma está o que acontece se não pagar.', '#wzd>>=Pagar'],
  [e => e.k == 'wzd' && e.t == 'Extrato', 'É a lista dos últimos 30 movimentos: verde entrou, vermelho saiu, com a hora e o saldo. Se acha que o dinheiro fugiu, é aqui que se apanha.', ''],
  [e => e.k == 'wzd' && e.t == 'Negócios', 'Aqui vê tudo o que tem a render e quanto cai por segundo. Também abre as contas para pagar e o extrato.', ''],
  [e => e.k == 'wzd' && e.t == 'Depósito a prazo', 'Guarda o dinheiro por alguns dias do jogo e ele volta maior, sem risco. Até lá não lhe pode mexer.', ''],
  [e => e.k == 'wzd' && /^(A minha loja|A minha sacola|Contas e preços|Viagem|TV Banda|Reunião)/.test(e.t), 'É a sua loja: compra produtos, escolhe o preço e anuncia para vender mais depressa.', '#wzd .wzc button'],
  [e => e.k == 'cnb' && !!document.querySelector('#cnb .zcno'), 'É o Cine Banda. Toque em "Ver agora" e assista quando quiser, de graça. Em baixo pode marcar lugar na sala.', '#cnb .zcno .zv'],
  [e => e.k == 'cnb', 'É a bilheteira do Cine Banda. Escolha a hora em cima, toque num lugar vazio e reserve. Os lugares com cara já têm dono.', '#cnb .zcl:not(.zoc):not(.zeu)'],
  [e => e.k == 'fpd', 'É o FLAY PodCast, em directo às sextas, às 20h. Inscreva-se para contar a sua história, ou fique só a ouvir e a comentar.', '#fpd .fpl button'],
  [e => e.k == 'bbd', 'É a Banda BET: aposta e tira o dinheiro antes de o avião desaparecer. Cuidado, que na aposta perde-se depressa. Ponha só o que não lhe faz falta.', ''],
  [e => e.k == 'vsu', 'Aqui muda o nome e o aspecto: roupa, cabelo, óculos. Experimente à vontade antes de pagar.', '#vsu button:not([aria-label=Fechar])'],
  [e => e.k == 'uld', 'São as pessoas que estão na banda. Toque numa para lhe escrever ou ver o perfil.', '#uld .ulp'],
  [e => e.k == 'dm', 'É uma conversa. Escreva em baixo e toque na seta. O clipe manda fotos e o telefone liga à pessoa. Não dê dados seus a quem não conhece.', '#dm textarea,#dm input:not([type=file])'],
  [e => e.k == 'qon', 'É a lista de quem está a jogar agora. Toque numa pessoa para falar com ela.', '#qon .qol button'],
  [e => e.k == 'darg', 'Aqui trata de coisas rápidas, sem sair da rua. Escolha uma linha, ou toque em Fechar.', '#darg button'],
  [e => e.k == 'jgd' && !!e.r.querySelector('.jgf'), 'É outro jogador. Pode falar com ele, jogar juntos ou ver o perfil. Seja simpático, que a banda é pequena.', '#jgd .jgb'],
  [e => e.k == 'menu' && !P().vida, 'É a roleta da vida: sorteia onde nasce, com que família e com quanto dinheiro. Gire e aceite o destino!', '#body .go'],
  [(e, o, t) => e.k == 'menu' && t == 'assa', 'São os processos dos assassinos em série. Abra um, leia as provas, ouça as testemunhas e diga quem foi.', '#body .go,#body button'],
  [(e, o, t) => e.k == 'menu' && t == 'chat', 'São as suas mensagens. Toque numa conversa para a abrir, ou crie um grupo com os amigos.', '#body button'],
  [(e, o, t) => e.k == 'menu' && t == 'mundo', 'Aqui vê o que se passa na banda e quem anda por cá.', ''],
  [(e, o, t) => e.k == 'menu' && /^ranks?$/.test(t), 'São as classificações. Cada ponto que faz a trabalhar ajuda a sua terra a subir.', ''],
  [(e, o, t) => e.k == 'menu' && t == 'hoje', 'É o seu dia: missões, prémios e contas por pagar. Faça as missões de hoje, que amanhã há outras.', '#body button'],
  [(e, o, t) => e.k == 'menu' && t == 'patr', 'É tudo o que tem: dinheiro, casas, carros e negócios, somado.', ''],
  [(e, o, t) => e.k == 'menu' && (t == 'me' || t == 'ajus'), 'Aqui estão os seus dados e ajustes: som, velocidade e a cópia do jogo. Guarde o código e não o mostre a ninguém.', ''],
  [(e, o, t) => e.k == 'menu' && t == 'shop', 'É a garagem: escolhe o carro, pinta-o e melhora-o.', '#body button'],
  [(e, o, t) => e.k == 'menu' && t == 'mais', 'Está aqui o jogo todo, arrumado por assuntos. Se procura alguma coisa e não acha, pergunte-me.', ''],
  [(e, o, t) => e.k == 'menu' && t == 'play', 'É o início. Os quadradinhos abrem mensagens, banco, família e mais. Para voltar à cidade, toque em "Ir à rua".', '#tabs>>=Ir à rua']
];
const explica = e => { const o = X.onde(), t = X.tab(), q = EXP.find(q => { try { return q[0](e, o, t) } catch { return 0 } }); return q && [typeof q[1] == 'function' ? q[1]() : q[1], typeof q[2] == 'function' ? q[2]() : q[2]] };
// os botões que se vêem: só segue para o servidor o que está escrito no próprio jogo. Nomes, números e o que as pessoas escrevem ficam cá
let COD = null; const fixo = s => { if (s.length < 3) return false; COD ??= [...document.scripts].filter(q => !q.src).map(q => q.textContent).join('\n'); return ["'" + s, '>' + s].some(q => { for (let i = -1; (i = COD.indexOf(q, i + 1)) >= 0;) if (/^[\s:.,?!]{0,3}['<]/.test(COD.slice(i + q.length, i + q.length + 4)) || /^ ?\p{Extended_Pictographic}/u.test(COD.slice(i + q.length, i + q.length + 4))) return true; return false }) };
const nomes = () => new Set([P().n, ...X.SV.peers.map(p => p.presence?.n), ...Object.values(X.CXM).map(c => c?.n), ...(P().amr || []).map(a => a.n)].filter(n => n && n.length > 1).map(n => sem(n))), limpaN = (s, N = nomes()) => { s = clean(String(s).replace(/\s+/g, ' ').trim(), 60); const b = ' ' + sem(s) + ' '; for (const n of N) if (b.includes(n)) return ''; s = s.split(/\d/)[0].replace(/^[^\p{L}]+|[^\p{L}?!)]+$/gu, ''); return s.length < 45 && fixo(s) ? s : '' };
const resumo = e => { const N = nomes(), B = [...e.r.querySelectorAll('button')].filter(b => vis(b) && !b.closest('.jjdk')).map(b => limpaN(b.firstChild?.nodeType == 3 ? b.firstChild.textContent : b.querySelector('b')?.textContent || b.textContent, N)).filter(t => /\p{L}{3}/u.test(t)); return { t: limpaN(e.t, N), b: [...new Set(B)].slice(0, 9) } };

// ======== a carinha: fica num sítio onde não tapa nada ========
const TOC = 'button,a,input,textarea,select,summary,label,video,canvas,[role=button],[role=tab],[onclick]', T44 = 40;
function peso(x, y, r, w = T44, g = T44) { let n = 0; for (let i = 0, N = Math.max(2, Math.ceil(w / 24)); i <= N; i++) for (const b of [1, g / 2, g - 1]) { const a = 1 + (w - 2) * i / N; const e = document.elementsFromPoint(x + a, y + b).find(q => !q.closest('#jjcr,#jjdz,#jjod,#jad,#toast')); if (!e) continue; if (e.closest(TOC) && r.contains(e) || e.onclick && e != r) return 99; if (!r.contains(e) && e.closest('button')) return 99; for (const c of e.childNodes) if (c.nodeType == 3 && c.textContent.trim()) { const g = document.createRange(); g.selectNodeContents(c); for (const q of g.getClientRects()) if (q.right > x && q.left < x + w && q.bottom > y && q.top < y + g) { n++; break } } else if (c.nodeType == 1 && /^(IMG|svg)$/.test(c.tagName)) n += .5 } return n }
function cara() {
  let c = el('jjcr'); const e = on() && !X.typing() && ecra(); if (!e) { if (c) c.hidden = true; R.ck = ''; return }
  if (!c) { c = h('button', { type: 'button', id: 'jjcr', 'aria-label': 'Kota Jojó: o que é este ecrã?', onclick: v => { v.stopPropagation(); folha() } }, foto(34)); document.body.append(c); document.addEventListener('scroll', v => { const q = el('jjcr'); if (q && !q.hidden && v.target?.closest?.('#cena,#menu,' + FOLH.map(i => '#' + i).join())) { q.style.visibility = 'hidden'; clearTimeout(R.sc); R.sc = setTimeout(() => { q.style.visibility = ''; cara() }, 260) } }, true) }
  const k = e.k + e.t + innerWidth + innerHeight; if (k == R.ck && !c.hidden) { const r = c.getBoundingClientRect(); if (peso(r.left, r.top, e.r) <= 3) return }
  let m = null, mp = 99; const W = innerWidth, H = innerHeight, YS = [8, 54, 100, H - T44 - 8, H - 100, H - 150, H - 200, H * .5, H * .4, H * .3, H * .6]; fora: for (const y of YS) for (const x of [W - T44 - 6, W - T44 - 52, 6, W / 2 - 20]) { const p = peso(x, y, e.r); if (p < mp) { mp = p; m = [x, y] } if (!p) break fora }
  R.ck = k; if (!m || mp > 3) { c.hidden = true; return } c.hidden = false; c.style.cssText = 'left:' + Math.round(m[0]) + 'px;top:' + Math.round(m[1]) + 'px';
}

// ======== a folha: explica, responde e leva ========
const fechaF = () => { el('jjof')?.remove(); R.abr = null };
addEventListener('pointerdown', e => { const d = el('jjof'); if (d && !d.contains(e.target) && ag() - R.at > 300) fechaF() }, true);
function folha(modo) {
  if (!on()) { if (!modo && !R.log.length) R.log.push({ a: pick(['Mekié! Voltei. Em que posso ajudar?', 'Chamou? Já cá estou, com o motor ligado!', 'Ó chefe, que saudades! Diga lá.']), so: 1 }) }
  const e = ecra(); fechaF(); tiraB(); some(); X.para(); R.at = ag(); R.abr = e; const d = h('div', { id: 'jjof', role: 'dialog', 'aria-label': 'Kota Jojó' }), C = h('div', { class: 'jjco' }), inp = h('input', { maxlength: 140, placeholder: 'Pergunte o que quiser', 'aria-label': 'A sua pergunta ao Kota Jojó', autocomplete: 'off', enterkeyhint: 'send' });
  d.append(h('header', {}, foto(34), h('b', {}, 'Kota Jojó'), h('button', { type: 'button', class: 'jjx', 'aria-label': 'Fechar', onclick: fechaF }, '×')), C, h('form', { onsubmit: v => { v.preventDefault(); const q = clean(inp.value.trim(), 140); if (!q || R.oc) return inp.focus(); inp.value = ''; pergunta(q) } }, inp, h('button', { 'aria-label': 'Perguntar' }, sv('<path d="M4 12h15M13 6l6 6-6 6"/>'))),
    h('div', { class: 'jjch' }, ...(!on() ? [bt('Quero que me acompanhe', () => { fechaF(); X.rua(comeca) })] : [bt('Próximo passo', proximo), modo == 'lista' ? null : bt('Todos os passos', () => folha('lista')), e ? null : bt('Espere um pouco', () => { fechaF(); J().w = ag() + 9e5; save(); toast('Fico calado. Toque na minha cara quando quiser') }), bt(JP(), adeus)]).filter(Boolean)));
  d.addEventListener('keydown', v => { v.stopPropagation(); if (v.key == 'Escape') fechaF() }); document.body.append(d); if (modo == 'lista') return lista(C); R.C = C; R.top = e ? cartaoE(e) : cartaoL(); pinta();
}
function cartaoL() { if (!on()) return h('div', { class: 'jjfa' }, h('p', {}, 'Pergunte o que quiser. ', h('span', {}, 'E se preferir, mostro-lhe o jogo passo a passo.'))); const l = atual(); return l ? h('div', { class: 'jjfa' }, h('small', {}, conta() + ' · ' + l.n), h('p', {}, l.o + ' ', h('span', {}, l.p))) : h('div', { class: 'jjfa' }, h('p', {}, 'Já viu o jogo todo comigo! Pergunte o que quiser, ou diga-me que já está ' + X.OA('preparado.', 'preparada.'))) }
function cartaoE(e) {
  const x = explica(e), d = h('div', { class: 'jjfa' }), q = resumo(e), mostra = s => { const a = s && acha(s); return a ? h('div', {}, bt('Mostre-me onde tocar', () => { fechaF(); a.scrollIntoView?.({ block: 'center' }); R.mos = { e: a, t: ag() + 9000 }; setTimeout(dedo, 120) }, 'v')) : null };
  if (x) { d.append(h('p', {}, x[0]), mostra(x[1]) || ''); return d }
  // ecrã sem explicação escrita: diz já o que se vê, e melhora com a resposta do servidor
  const util = e.r.querySelector('.go,.jgb.v,.op,.dest'), loc = (q.t ? 'Este ecrã é "' + q.t + '". ' : '') + (q.b.length ? 'Aqui pode escolher: ' + q.b.slice(0, 3).join(', ') + '.' : 'Leia com calma. Para sair, toque em voltar.'), p = h('p', {}, loc); d.append(p); if (util && vis(util)) d.append(h('div', {}, bt('Mostre-me onde tocar', () => { fechaF(); R.mos = { e: util, t: ag() + 9000 } }, 'v')));
  if (e.k != 'jgd' && q.t) { const t = h('i', { class: 'jjpt' }, '...'); p.append(t); pede({ x: 1, q: 'ecra', e: { ec: 'título: ' + q.t + '; botões: ' + q.b.join(', ') } }).then(r => { t.remove(); if (r?.r == 'ok') p.textContent = r.s }) } return d;
}
function lista(C) { const T = todas(), a = atual(); C.replaceChildren(h('div', { class: 'jjli' }, ...T.map((l, i) => { const f = feita(l); return h('button', { type: 'button', class: f ? 'f' : l == a ? 'a' : '', onclick: () => { beep(620, .06); const j = J(); if (f) j.f = j.f.filter(q => q != l.k); if (f && l.ok(P())) { j.f.push(l.k); R.log.push({ a: l.o + ' ' + l.p, so: 1 }); return folha() } poeL(l.k); fechaF(); X.rua(() => balao('novo')) } }, h('i', {}, f ? '✓' : '' + (i + 1)), l.n) }))) }
function proximo() { fechaF(); J().w = 0; if (!atual()) return X.rua(() => balao('fim')); X.rua(() => { if (R.f == 'indo') vamos(); else balao('novo') }) }
function pinta() { const C = R.C; if (!C?.isConnected) return; C.replaceChildren(R.top, ...R.log.slice(-6).flatMap(z => [z.q ? h('p', { class: 'jjeu' }, z.q) : null, h('div', { class: 'jjre' }, z.a ? h('p', {}, z.a) : h('p', { class: 'jjpt', 'aria-label': 'O Kota Jojó está a pensar' }, '...'), z.l ? h('ol', {}, ...z.l.map(s => h('li', {}, s))) : null, z.fim ? h('em', {}, z.fim) : null, z.b ? h('div', {}, bt(z.b[0], () => { fechaF(); X.rua(z.b[1]) }, 'v')) : null)]).filter(Boolean)); C.scrollTop = R.log.length ? 1e6 : 0 }

// ======== perguntas ========
const IRS = { emp: () => [P().emp ? 'Ir trabalhar' : 'Arranjar trabalho', () => X.jaJa('trab')], banco: 'Ir ao banco', casa: 'Ir para casa', esc: 'Ir à Escola', imob: 'Ver casas à venda', stand: 'Ir ao Stand', rest: 'Ir comer', hosp: 'Ir ao Hospital', largo: 'Ir ao Largo', emb: 'Ir à Embaixada', neg: 'Ver o negócio', merc: () => ['Abrir o Mercado', () => X.mkAbre()], det: () => ['Ver as investigações', () => { X.pause(); X.go('assa') }], cine: () => ['Abrir o Cine Banda', () => X.cnAbre()], pod: () => ['Abrir o PodCast', () => X.fpAbre()], msg: () => ['Abrir Mensagens', () => { X.pause(); X.go('chat') }], pres: () => ['Ir à Sede do Partido', () => X.jaVai('sede')], cond: () => ['Chamar motorista', () => X.quemC()], conc: () => ['Ver os concursos', () => X.concursos()] };
const levar = k => { const q = IRS[k]; if (!q) return null; if (typeof q == 'function') return q(); return X.lug(k) ? [q, () => X.jaVai(k)] : null };
const FXL = {
  nao: ['O meu rádio perdeu a rede mesmo agora, chefe! Essa fico a dever. Do jogo sei responder na mesma: experimente "como ganho dinheiro?"', 'Eish, essa apanhou-me numa subida e com o motor quente. Pergunte outra vez daqui a bocado!', 'Essa foi mais funda que buraco de estrada na chuva. Não sei responder agora, mas no jogo ajudo em tudo.'],
  max: ['Chefe, hoje já conversámos tanto que a garganta pede um sumo de múcua! Amanhã há mais conversa. Sobre o jogo, continuo a ajudar.'],
  cheio: ['Hoje a banda inteira me fez perguntas, estou rouco! Amanhã respondo a essa. Do jogo, pode perguntar à vontade.'], calma: ['Uma pergunta de cada vez, chefe, que o candongueiro só tem uma porta!']
};
// uma entrada e um fecho com graça para as respostas em lista
const GRA = { banco: 'Debaixo do colchão só dorme o rato!', pagar: 'Conta é como sogra: avisa-se antes e trata-se com respeito.', extr: 'Número não mente. O meu cobrador, às vezes.', cempr: 'Ponha o dinheiro a trabalhar, que ele não pede almoço.', dorpe: 'O sono é de borla. O ressonar é que a vizinha cobra!', dorme: 'Não ronque muito, que a tia ouve.', imposto: 'Até o meu candongueiro paga, e ele nem tem bolso!', trab: 'E chegue a horas, não faça como o meu cobrador.', ganhar: 'Devagar se enche o saco. Depressa só se fura!', pobre: 'Eu comecei com uma moeda e um pneu furado.', neg: 'O primeiro cliente sou eu: quero um sumo!', carro: 'Experimente a buzina antes do motor. É tradição.', conduz: 'Travão é o do meio, chefe. Não pergunte como sei.', casa: 'Chame-me para a festa da chave!', comer: 'Peça calulu e guarde-me um bocado.', cine: 'O balde de pipocas fica por sua conta.', gatuno: 'Pernas para que te quero!', namo: 'E leve flores. Gasóleo não é perfume.', roupa: 'Vista-se bem, que a banda repara.', det: 'Mentiroso tropeça na própria história.', estuda: 'Caneta pesa menos que saco de cimento.', pres: 'Depois não se esqueça de quem o levou de táxi!', msg: 'Um mekié nunca falha.', gas: 'Chefe, sem isso nem empurrado!' };
const passos = s => ({ a: pick(['É assim, chefe:', 'Essa eu sei de cor:', 'Apanhe o lápis, que é fácil:', 'Conheço esse caminho de olhos fechados:', 'Ora bem, sem pressa:']), fim: GRA[s[0]] || pick(['Se enganar-se, buzine, que eu volto a explicar.', 'Viu? Mais fácil que estacionar no São Paulo.', 'E pronto! Nem foi preciso mapa.', 'Se alguém perguntar, diga que foi ideia sua.']), l: s[3].filter(Boolean).slice(0, 5), b: s[4] && s[5] ? [s[4], typeof s[5] == 'string' ? () => X.jaVai(s[5]) : s[5]] : null });
const conta9 = v => { const m = /^\s*(?:quanto\s+(?:é|e|são|sao|da|dá|faz)\s+)?(\d{1,6})\s*([x×*+\-:\/÷]|vezes|mais|menos|a dividir por)\s*(\d{1,6})\s*=?\s*\??\s*$/i.exec(v); if (!m) return null; const a = +m[1], b = +m[3], o = m[2].toLowerCase(), r = /x|×|\*|vezes/.test(o) ? a * b : /\+|mais/.test(o) ? a + b : /-|menos/.test(o) ? a - b : b ? a / b : null; return r == null ? 'Dividir por zero? Nem eu, que já meti 20 pessoas numa carrinha de 12!' : 'Dá ' + String(Math.round(r * 100) / 100).replace('.', ',') + '. ' + pick(['Anos a fazer troco no candongueiro, chefe!', 'E fiz de cabeça, com a janela aberta!', 'Confirme lá, mas eu não falho um troco.']) };
// respostas que o jogo já sabe dar, sem internet. Devolve null quando não é claramente do jogo
function claro(v, solta) {
  const s = ' ' + sem(v).replace(/[^a-z0-9+*\/ -]/g, ' ').replace(/\s+/g, ' ').trim() + ' ', S = X.ach(v), sc = S[0]?.[1] || 0, lg = X.jjLug(v);
  if (/ (suicid\w*|matar me|me matar|mato me|me mato|(quero|queria|vou|apetece me|prefiro|vontade de) morrer(?! de (rir|riso|fome|sono|calor|frio|sede|vergonha|amor|saudades?|medo|tedio|inveja|cansaco))|acabar com (a minha vida|tudo isto)|nao quero (mais )?viver|tirar a (minha )?vida|magoar me|me magoar|cortar me)/.test(s.replace(/-/g, ' '))) return { a: 'Agora a sério, chefe: a sua vida vale muito. Fale já com alguém de confiança, ou vá ao hospital mais perto. Não fique só com isso.' };
  if (/^ (ola|oi|boas|bom dia|boa tarde|boa noite|mekie|tudo bem|tudo fixe|ei|hey)( (jojo|kota|kota jojo|chefe|tudo bem))* $/.test(s)) return { a: pick(['Mekié, chefe! Tudo fixe por aqui. O que vamos fazer hoje?', 'Boas! Motor ligado e conversa afinada. Diga lá!']) };
  if (/^ (muito )?(obrigad|valeu|fixe|bué fixe)/.test(s) && s.length < 30) return { a: pick(['Sempre às ordens! Para si a bandeirada é grátis.', 'De nada, chefe! Agradeça-me com uma buzinadela.']) };
  if (/ (robo|maquina|inteligencia artificial|pessoa de verdade|pessoa real|humano)/.test(s) && / (es|e|voce|sera) /.test(s)) return { a: 'Sou um boneco do jogo, chefe! Mas um boneco com carta de condução e muito boa vontade.' };
  if (/ (ja )?estou (ja )?(bem )?(preparad[oa]|confiante|pront[oa])( |$)/.test(s) || / (pode|podes) (ir|ir se) embora | vai te embora /.test(s)) return !on() ? { a: 'Já sei, chefe! O volante é todo seu. Eu só passei para responder.' } : { a: 'A sério? Que orgulho! Toque aqui em baixo e eu deixo-lhe o volante.', b: [JP(), adeus] };
  const c9 = conta9(v); if (c9) return { a: c9 };
  if (!solta && / (quem ganhou|mundial|receita|cozinhar|capital d|piada|anedota|gosta de mim|amo|na vida real|de verdade|porque|por que|o que achas|o que acha) /.test(s)) return null;
  if (/ (proximo passo|o que (faco|fazer)|e agora|estou perdid\w|nao (sei|percebo|entendo)( nada)?) /.test(s) && sc < 3 && s.length < 60) { const l = on() && atual(); if (!on()) return { a: 'Calma, chefe, ninguém nasce ensinado. Quer que eu vá consigo, um passo de cada vez?', b: ['Sim, acompanhe-me', comeca] }; return l ? { a: 'Calma, vamos juntos. ' + l.o + ' ' + l.p, b: ['Vamos lá', vamos] } : { a: 'O jogo é seu, chefe! Pode trabalhar mais um turno, ver um crime ou ir ao cinema.', b: levar('emp') } }
  if (lg && / (onde (fica|e|esta)|leva|leve|ir (a|ao|para|na|no)|caminho) /.test(s)) return { a: LN(lg) + '? Conheço bem! Suba, que eu levo.', b: ['Leve-me lá', () => X.jaVai(lg)] };
  if (sc >= 5 || sc >= 3 && / (como|onde|quero|posso|preciso|consigo|serve|jogo|banda|abrir|criar|comprar|vender) /.test(s) && !/ quanto /.test(s) || solta && (sc >= 3 || sc > 1 && / quanto (custa|pag|ganh|preciso)/.test(s)) && !/ (porque|por que|ceu|planeta|mundo) /.test(s)) return passos(S[0][0]); return null;
}
async function pede(o) { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(X.API, { method: 'POST', signal: c.signal, headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ k: X.chave(), jjo: o }) }), d = await r.json(); return d?.r == 'ok' && typeof d.s == 'string' && d.s ? d : { r: FXL[d?.r] ? d.r : 'nao' } } catch { return { r: 'nao' } } finally { clearTimeout(t) } }
const estado = () => { const p = P(), fx = v => v < 1e3 ? 'quase nada' : v < 1e5 ? 'menos de 100 mil' : v < 1e6 ? 'menos de 1 milhão' : 'mais de 1 milhão'; return { d: p.day, w: p.emp?.t || 'sem emprego', m: fx(p.kz), b: p.bank ? fx(p.bank.v) : 'sem conta', l: atual()?.n || '' } };
async function pergunta(v) {
  const H = R.log.filter(z => z.q && z.a && !z.fx).slice(-3).map(z => [z.q.slice(0, 160), [z.a, ...(z.l || [])].join(' ').slice(0, 300)]), z = { q: v, a: '' }; R.log.push(z); if (R.log.length > 12) R.log.shift(); R.oc = 1; pinta();
  const c = claro(v); if (c) { setTimeout(() => { Object.assign(z, c); R.oc = 0; pinta() }, 350); return }
  const e = R.abr, q = e && !/^(dm|jgd|uld|qon|darg)$/.test(e.k) && e.r.isConnected ? resumo(e) : null, es = estado(); if (q?.t) es.ec = 'título: ' + q.t + '; botões: ' + q.b.join(', ');
  const d = await pede({ q: v, h: H, e: es }); R.oc = 0; if (d.r == 'ok') { z.a = d.s; z.b = levar(d.ir) } else { const k = claro(v, 1); Object.assign(z, k || { a: pick(FXL[d.r]), fx: 1 }) } pinta();
}

// ======== perguntas com uma resposta melhor: primeiro a pessoa tenta. Aqui está o porquê de cada uma (a mesma pergunta com duas certas: pergunta|certa) ========
const PQ = {
'O chefe conta uma piada sem graça.': 'Um sorriso é educado e não atrasa o trabalho. Rir até cair parece graxa!',
'O computador bloqueou.': 'Primeiro salva-se o trabalho, depois chama-se quem sabe. Chapadas só no meu rádio, e com carinho.',
'Como lida com a pressão?': 'Uma coisa de cada vez acaba tudo. Dez ao mesmo tempo não acabam nenhuma.',
'Porque quer trabalhar connosco?': 'Quem mostra que quer aprender fica na cabeça do chefe. A renda é problema nosso, não dele!',
'Chegou atrasado porque o candongueiro avariou. O que faz?': 'Avisar logo deixa o chefe organizar-se, e compensar o tempo mostra respeito. E o candongueiro avaria mesmo, eu que o diga!',
'Um colega erra e o chefe acusa-o a si.': 'Com factos o chefe percebe a verdade. Aos gritos só percebe que você grita.',
'Qual é o seu ponto fraco?': 'Toda a gente tem um. Dizê-lo e contar que o está a melhorar é honesto e mostra cabeça.',
'Onde se vê daqui a cinco anos?': 'O chefe quer saber se pensa ficar e crescer ali. Pedir a cadeira dele no primeiro dia assusta!',
'Aparece um cliente muito zangado.': 'Quem é ouvido acalma-se. Depois de calmo, resolve-se quase tudo.',
'Encontra 50.000 Kz no corredor.': 'Na receção o dono encontra-o. Se perguntar alto de quem é, aparecem logo dez donos!',
'Quanto quer ganhar?': 'A vaga já diz o valor. Aceitá-lo com calma mostra que leu o anúncio; o aumento pede-se depois, com trabalho feito.',
'Fale-me de si em poucas palavras.': 'Três qualidades que servem para o trabalho, e pronto. É isso que o chefe quer ouvir.',
'Tem de trabalhar no feriado. Aceita?': 'Ajuda a empresa e não perde o descanso. Combinar antes evita zangas depois.',
'O sistema falhou e há fila de clientes.': 'À mão a fila anda na mesma, e quem é avisado espera com mais paciência.',
'O que sabe da nossa empresa?': 'Quem se informa antes mostra interesse a sério. Ficar perto de casa é bom, mas para os seus pés.',
'Já foi despedido?': 'Dizer a verdade e o que aprendeu dá confiança. Culpar os outros faz o chefe pensar que o próximo culpado é ele.',
'Um colega novo está perdido.': 'Todos já fomos novos. Olhe para nós os dois: é isso que eu ando aqui a fazer!',
'Tem ideias para melhorar o serviço?': 'Os clientes dizem de graça o que está mal. Corrigir o que mais se repete ajuda mais gente de uma vez.',
'Porque devemos escolhê-lo a si?': 'Falou do que dá à empresa, e não só do que precisa. É isso que pesa na balança.',
'Um condutor sem carta oferece-lhe dinheiro para o deixar ir. O que faz?': 'Aceitar é crime, e um condutor sem carta pode magoar alguém na esquina seguinte.',
'Um suspeito levanta as mãos e larga a arma.': 'Quem se rende já não é perigo. A partir daí, só algemas.',
'O suspeito foge desarmado. O que é correto?': 'Sem arma não ameaça a vida de ninguém. Corre-se, não se dispara. Boas pernas também são farda!',
'Há pessoas atrás do suspeito armado.': 'Uma bala que falha acerta em alguém. Primeiro as pessoas, depois o suspeito.',
'Encontra uma criança perdida no mercado.': 'Sozinha, pode perder-se ainda mais. Consigo está segura até a família aparecer.',
'Um colega fica com o dinheiro apreendido.': 'Esse dinheiro é prova do caso. Calar faz de si cúmplice.',
'Qual é a primeira missão da Polícia?': 'Multas e farda são só ferramentas. A missão são as pessoas.',
'O pai da Rosa tem cinco filhas: Naná, Nené, Niní, Nonó e...': 'A pergunta começa com "o pai da Rosa". A quinta filha estava logo ali à frente!',
'Numa corrida, ultrapassou quem ia em segundo. Em que lugar está agora?': 'Ficou no lugar de quem passou, o segundo. O primeiro ainda vai à frente.',
'Cai um avião mesmo na fronteira de Angola com a Namíbia. Onde se enterram os sobreviventes?': 'Sobrevivente é quem escapou com vida. Enterrá-lo seria muita maldade!',
'Quanto mais se tira, maior fica. O que é?': 'Tira-se terra e o buraco cresce. As nossas estradas que o digam!',
'Um homem andou à chuva sem chapéu e sem guarda-chuva. Nem um cabelo ficou molhado. Como?': 'Sem cabelo não há cabelo para molhar. A careca, essa, ficou encharcada.',
'Duas mães e duas filhas comeram três mangas, uma cada uma. Como?': 'A do meio é mãe e filha ao mesmo tempo. Por isso são só três pessoas.',
'Cinco máquinas fazem cinco peças em cinco minutos. Cem máquinas fazem cem peças em...': 'Cada máquina leva 5 minutos a fazer uma peça. Com cem a trabalhar juntas, são os mesmos 5 minutos.',
'Tem cidades sem casas e rios sem água. O que é?': 'No mapa está tudo desenhado, mas ninguém lá mora nem se molha.',
'Quantos meses do ano têm 28 dias?': 'Todos chegam ao dia 28. Fevereiro é que às vezes pára ali.',
'Uma testemunha diz: "Eu estou sempre a mentir." O que se conclui?': 'Se fosse verdade, ela estaria a dizer uma verdade, e já não mentia sempre. A frase estraga-se sozinha.',
'Um aluno não percebe a matéria. O que faz?': 'Se de uma maneira não entrou, entra por outra. Um bom exemplo abre a porta.',
'Dois alunos lutam no recreio.': 'Primeiro param os murros. Depois, só ouvindo os dois se descobre o que aconteceu.',
'Um pai oferece dinheiro para subir a nota do filho.': 'Nota comprada não ensina nada ao miúdo. Umas aulas de apoio, sim.',
'Um aluno falta muitas vezes.': 'Quem falta muito quase sempre tem um problema em casa. Só se ajuda quem se pergunta.',
'A escola não tem livros para todos.': 'Um livro para três ensina três. Assim ninguém fica a olhar para a parede.',
'Um aluno goza com o sotaque de outro.': 'Se ninguém disser nada, repete-se amanhã. Cada sotaque é um pedaço de Angola.',
'Enganou-se numa conta no quadro.': 'Até o professor erra. Agradecer ensina a turma a pensar sem medo.',
'Chegam três doentes ao mesmo tempo. Quem atende primeiro?': 'Quem está pior pode não aguentar a espera. No hospital, a fila é pela gravidade.',
'Antes de tocar num doente deve...': 'As mãos levam micróbios de um doente para outro. Água, sabão e luvas protegem os dois.',
'Um familiar grita consigo no corredor.': 'Quem grita quase sempre está com medo. Uma explicação calma baixa logo o volume.',
'Pedem-lhe gasosa para passar um doente à frente.': 'Quem paga não está mais doente do que os outros. A urgência é que decide.',
'Viu que um medicamento está fora do prazo.': 'Fora do prazo pode não fazer efeito, ou fazer mal. Avisar evita que outro o use.',
'Um doente conta-lhe um segredo sobre a sua saúde.': 'O segredo é do doente, e a lei protege-o. Se sair dali, ninguém mais conta a verdade.',
'A ambulância está presa no trânsito.': 'A sirene abre caminho, e o cuidado evita ter dois acidentes em vez de um.',
'Um membro da equipa chega sempre tarde.': 'A sós a pessoa ouve sem vergonha, e com um prazo sabe o que tem de mudar.',
'A equipa fez um bom trabalho.': 'Um obrigado com o nome da pessoa não custa nada, e vale mais do que muito discurso.',
'Oferecem-lhe gasosa para fechar os olhos.': 'O chefe dá o exemplo. E com a tentativa registada, ninguém o pode acusar a si.',
'Há um trabalho difícil para entregar.': 'Quem tem jeito faz melhor, e com o seu apoio não fica sozinho no aperto.',
'Cometeu um erro numa decisão.': 'Erro admitido cedo corrige-se barato. Escondido, cresce como obra sem licença.',
'Dois colegas estão zangados.': 'Cada um só conta metade da história. Com as duas metades faz-se o acordo.',
'Falta dinheiro no fim do mês.': 'Corta-se o que sobra, não o salário de quem trabalha. E explicado, todos percebem.',
'Porque quer viver lá fora?': 'O cônsul quer ver um plano. "Logo se vê" é o que ele mais ouve, e o que mais recusa.',
'Quem paga a sua viagem?': 'O extrato prova o que diz. No consulado, um papel vale mais do que um tio.',
'O que o liga a Angola?': 'Quem tem família e projetos cá tem razões para voltar. É isso que o cônsul quer saber.',
'Se o visto acabar, o que faz?': 'Com o prazo em dia, pode sempre voltar a viajar. Escondido, perde essa porta.',
'Está preparado para um inverno diferente do nosso?': 'Lá o frio é de congelador! Saber o que levar mostra que pensou na viagem.',
'Este documento está assinado por quem?': 'Ele compara mesmo com o passaporte. Uma assinatura que não é sua estraga tudo.',
'Quanto é 7 x 8?': 'Dobre 7 x 4, que são 28. 28 mais 28 dá 56.',
'Quanto é 12 x 12?': '10 x 12 são 120, e mais 2 x 12, que são 24. Dá 144.',
'Quanto é 9 x 6?': '10 x 6 são 60. Tire um 6 e fica 54.',
'Metade de 250?': 'Metade de 200 é 100, e metade de 50 é 25. Juntas dão 125.',
'Quanto é 1.000 menos 350?': '1.000 menos 300 são 700. Menos 50, ficam 650.',
'Quanto é 15 + 28?': '15 mais 30 são 45. Tire os 2 a mais e fica 43.',
'Um quarto de 100?': 'Parte-se 100 em quatro partes iguais, e cada uma tem 25.',
'10% de 5.000 Kz?': 'Para 10%, divide-se por 10: tira-se um zero.',
'Quantos lados tem um hexágono?': '"Hexa" quer dizer seis. Conte os lados de um favo de mel!',
'Quantos graus tem um ângulo reto?': 'É o canto de uma folha de papel: 90 graus, um quarto de volta.',
'Quanto é 5 ao quadrado?': 'É 5 vezes ele próprio: 5 x 5 dá 25. Não é 5 x 2!',
'Raiz quadrada de 81?': 'Procura-se o número que, vezes ele próprio, dá 81: 9 x 9.',
'Quantos minutos tem uma hora e meia?': '60 minutos de uma hora, mais 30 de meia hora.',
'Quanto é 0,5 + 0,25?': 'Pense em dinheiro: 50 mais 25 dá 75.',
'Perímetro de um quadrado de lado 6?': 'É a volta toda: quatro lados de 6, ou seja 4 x 6.',
'Área de um retângulo de 4 por 5?': 'Área é lado vezes lado: 4 x 5. São 20 quadradinhos lá dentro.',
'Triplo de 15?': 'Triplo é três vezes: 15 mais 15 mais 15.',
'Qual é número primo?': '7 só se divide por 1 e por ele próprio. 9 é 3 x 3, e 15 é 3 x 5.',
'O que puxa tudo para o chão?': 'A gravidade da Terra puxa tudo para baixo, até o meu pneu quando fura.',
'Em que se mede a força?': 'Litro é para líquidos e metro é para distância. A força tem o nome do senhor Newton.',
'O que é mais rápido?': 'A luz faz 300.000 km por segundo. Nem o candongueiro atrasado a apanha!',
'A água ferve, ao nível do mar, a...': 'Aos 100 graus a água borbulha e vira vapor. A 50 ainda só está quente.',
'A água ferve ao nível do mar a...': 'Aos 100 graus a água borbulha e vira vapor. A 50 ainda só está quente.',
'A água gela a...': 'Aos 0 graus a água vira gelo. 10 graus é só uma manhã fria no Lubango.',
'Bom condutor de eletricidade?': 'A corrente passa bem nos metais. Por isso os fios são de cobre, com borracha por fora.',
'O que se mede em volts?': 'Volt mede a tensão elétrica. Na tomada de casa são uns 220.',
'Porque vemos primeiro o relâmpago?': 'Saem juntos, mas a luz chega logo e o som vem atrás, a pé.',
'Velocidade é distância a dividir por...': '60 quilómetros numa hora: distância a dividir pelo tempo. Está no conta-quilómetros!',
'O gelo flutua porque é...': 'Ao gelar, a água ocupa mais espaço e fica mais leve no mesmo tamanho. Por isso fica em cima.',
'Qual é o estado do vapor?': 'O vapor espalha-se no ar como um gás. Sólido é o gelo, e líquida é a água.',
'O que faz o travão parar a roda?': 'As pastilhas esfregam na roda e seguram-na. Esse esfregar chama-se atrito.',
'De onde vem a energia dos painéis solares?': '"Solar" vem de Sol. A luz bate no painel e vira corrente.',
'No vácuo, o som...': 'O som precisa de ar para viajar. Onde não há ar, só há silêncio.',
'O íman atrai...': 'O íman puxa o ferro. Papel e plástico nem ligam.',
'Quem formulou a lei da gravidade?': 'Foi Newton, no século XVII. Pelé só fazia a bola subir!',
'O que transmite a malária?': 'É um mosquito que leva a doença de pessoa em pessoa. Frio e sol não a transmitem.',
'Quantas vezes se deve lavar as mãos?': 'A comida vai das mãos para a boca, e os micróbios vão à boleia.',
'Que órgão bombeia o sangue?': 'O coração aperta e solta, e empurra o sangue pelo corpo todo.',
'Onde entra o ar que respiramos?': 'Os pulmões enchem-se de ar e passam o oxigénio ao sangue.',
'Diarreia forte: o que não pode faltar?': 'O corpo perde muita água e sais. O soro devolve os dois.',
'Quantos ossos tem um adulto?': 'São 206. Um bebé tem mais, porque alguns juntam-se ao crescer.',
'O que se faz a uma queimadura leve?': 'A água fresca tira o calor da pele. Pasta e manteiga prendem-no lá dentro.',
'A cólera vem sobretudo de...': 'O micróbio da cólera vive em água e comida suja. Ferver ou tratar a água trava-o.',
'Qual é o maior órgão do corpo?': 'A pele cobre o corpo todo. Num adulto são quase dois metros quadrados!',
'Quem filtra o sangue?': 'Os rins limpam o sangue e mandam o lixo fora na urina.',
'Para que serve a vacina?': 'Ensina o corpo a conhecer a doença antes de ela chegar.',
'O açúcar a mais no sangue chama-se...': 'Na diabetes o açúcar fica no sangue em vez de dar energia ao corpo.',
'Sangue do nariz: a cabeça fica...': 'Para trás, o sangue vai para a garganta. Para a frente, sai, e aperta-se o nariz.',
'Dormir debaixo de rede evita...': 'O mosquito da malária pica mais de noite, e a rede não o deixa entrar.',
'Onde começa a digestão?': 'Os dentes e a saliva começam logo a desfazer a comida.',
'A água de beber deve ser...': 'Ferver ou tratar mata os micróbios que não se vêem.',
'Plural de pão?': 'Pão é dos que mudam para "ães": pão, pães, como cão, cães.',
'Plural de limão?': 'Quase todas as palavras em "ão" fazem "ões": limão, limões.',
'Contrário de antigo?': 'Antigo é de outros tempos, moderno é dos de agora. Velho é quase o mesmo que antigo.',
'Como se escreve?|Cabeça': 'Antes de "a", o som de "s" escreve-se aqui com ç. Um só "s" entre vogais soava a "z".',
'Como se escreve?|Exceção': 'Começa por "exc" e leva "ç" no fim. Vem de "exceto".',
'"Correr" é um...': 'Correr é uma ação: eu corro, tu corres. Palavra de ação é verbo.',
'Feminino de ator?': 'É como imperador e imperatriz: ator, atriz.',
'"Eles ___ à praia ontem."': 'São vários, e já passou: "eles foram". "Foi" é só para um.',
'Sinónimo de bonito?': 'Sinónimo quer dizer o mesmo. Belo e bonito são irmãos.',
'Plural de cidadão?': 'Cidadão só junta um "s": cidadãos, como irmãos.',
'"Hoje ___ muito calor."': '"Está", com acento, é do verbo estar. "Esta" é para apontar: esta casa.',
'Quantas sílabas tem "banana"?': 'Bata palmas: ba-na-na. São três!',
'"Rápido" é um...': 'Diz como uma coisa é: carro rápido. Palavra que dá qualidade é adjetivo.',
'Quem escreveu "Sagrada Esperança"?': 'É o livro de poemas de Agostinho Neto. Camões escreveu "Os Lusíadas", e Pelé escrevia com os pés!',
'"Há dois anos" escreve-se com...': 'Tempo que já passou leva "há", do verbo haver. É como dizer "faz dois anos".',
'Qual frase está certa?': '"Nós" pede "vamos". Com "a gente" seria "a gente vai".',
'Em que ano Angola ficou independente?': 'Foi em 1975. 1961 foi o começo da luta armada.',
'Dia da Independência?': 'Foi a 11 de novembro de 1975. O 4 de fevereiro lembra o início da luta.',
'Rainha do Ndongo e da Matamba?': 'Njinga governou os dois reinos no século XVII. Cleópatra era do Egito.',
'Primeiro Presidente de Angola?': 'Agostinho Neto proclamou a independência em 1975. Mandela é da África do Sul, e Samora é de Moçambique.',
'Dia da Paz em Angola?': 'A 4 de abril de 2002 assinou-se a paz. É feriado para ninguém esquecer.',
'Em que ano chegou a paz?': 'As armas calaram-se em 2002, a 4 de abril.',
'Capital do antigo Reino do Congo?': 'Mbanza Congo era onde vivia o rei. Hoje é a capital da província do Zaire.',
'Quem fundou Luanda, em 1576?': 'Foi Paulo Dias de Novais. Diogo Cão chegou à nossa costa quase cem anos antes.',
'Mbanza Congo é Património Mundial desde...': 'A UNESCO pô-la na lista em 2017. Foi a primeira de Angola!',
'Início da Luta Armada?': 'A 4 de fevereiro de 1961 atacaram-se as cadeias de Luanda para soltar os presos.',
'Quem liderou a África do Sul contra o apartheid?': 'Mandela esteve 27 anos preso e depois foi Presidente.',
'Os faraós governaram o...': 'Os faraós eram os reis do antigo Egito, os das pirâmides.',
'O que foi o tráfico de escravos?': 'Milhões de pessoas foram levadas de África e vendidas como se fossem coisas. Ensina-se para não se repetir.',
'Em que ano começou o século XXI?': 'Não houve ano zero. Por isso cada século começa no ano 1: 2001.',
'Capital de Angola?': 'Luanda é a capital do país. O Lobito é em Benguela, e o Lubango é na Huíla.',
'Capital da Huíla?': 'O Lubango fica no alto, com a Serra da Leba ali ao lado.',
'Capital do Cunene?': 'Ondjiva fica no sul, perto da Namíbia. O Luena é no Moxico.',
'Onde ficam as Quedas de Kalandula?': 'São em Malanje, no rio Lucala, com mais de 100 metros de altura.',
'Capital de Moçambique?': 'É Maputo. A Beira é outra cidade de lá, e a Praia é em Cabo Verde.',
'Capital de Cabo Verde?': 'É a Praia, na ilha de Santiago. O Mindelo é em São Vicente.',
'Qual rio dá o nome à nossa moeda?': 'O rio Kwanza, o maior que nasce e acaba em Angola.',
'Que oceano banha Angola?': 'Angola está do lado do Atlântico. O Índico fica do outro lado de África.',
'Onde fica a Serra da Leba?': 'As curvas da Leba são na Huíla, perto do Lubango.',
'Maior continente?': 'A Ásia é a maior de todas. África vem logo a seguir, em segundo.',
'Em que província está o deserto?': 'O deserto chama-se mesmo Namibe, como a província.',
'Capital do Huambo?': 'Esta é fácil de guardar: a cidade e a província têm o mesmo nome. O Kuito é do Bié.',
'Que província está separada do resto?': 'Entre Cabinda e o resto de Angola passa um pedaço do Congo Democrático.',
'Capital da Namíbia?': 'É Windhoek. Lusaca é na Zâmbia, e Harare é no Zimbabué.',
'Ponto mais alto de Angola?': 'O Morro do Moco, no Huambo, tem cerca de 2.620 metros.',
'A welwitschia vive no...': 'Ela bebe o nevoeiro do deserto do Namibe e vive centenas de anos.',
'Planeta mais perto do Sol?': 'A ordem começa assim: Mercúrio, Vénus, Terra, Marte.',
'O que as plantas precisam para crescer?': 'Com água e luz, a planta faz a sua própria comida.',
'Quantas pernas tem uma aranha?': 'Aranha tem 8. Quem tem 6 são os insetos, como a formiga.',
'São 8 alunos, a 500 Kz cada. Quanto é?': 'Dois alunos são 1.000 Kz. Oito são quatro vezes isso.',
'Já juntaram 2.750 Kz. Quanto falta?': 'De 4.000 tiram-se 2.750. De 2.750 a 3.000 vão 250, e mais 1.000.',
'Dá uma nota de 2.000 Kz. Qual é o troco?': 'Faltavam 1.250. De 2.000 tiram-se 1.250 e voltam 750.',
'Ele manda 30.000 Kz. Quanto é o triplo?': 'Três vezes 30.000 dá 90.000. Bonito demais para ser verdade!',
'Já mandou antes 2 vezes 15.000 Kz e recebeu 0. Quanto perdeu?': 'Duas vezes 15.000 são 30.000, e não voltou nada.',
'Quem dá o triplo sem trabalho nenhum é...': 'Dinheiro fácil e com pressa é isco. Nenhum banco triplica nada em dois dias.',
'Qual é a primeira coisa a fazer?': 'Com o quadro desligado, o fio fica sem corrente e já não mata. Água piora tudo.',
'Para afastar o fio usa-se...': 'Madeira seca não deixa passar a corrente. Metal e mão molhada deixam.',
'Porque não a barra de ferro?': 'O ferro é metal, e a corrente vinha por ele até à mão.',
'O que empurra o foguetão para cima?': 'O ar e a água saem com força para baixo, e a garrafa vai para o lado contrário.',
'Para subir a direito, aponta-se...': '90 graus é mesmo em pé. Ele vai para onde aponta, e o diretor agradece!',
'Porque é que depois cai?': 'Quando o empurrão acaba, a gravidade puxa-o de volta.',
'Primeiro ver se ela...': 'Responder e respirar dizem logo se é muito grave, e o que fazer a seguir.',
'Respira, mas não acorda. Como a deita?': 'De lado a língua e o vómito não tapam a garganta, e ela continua a respirar.',
'E agora?': 'Um desmaio sem acordar precisa de médico. Comida à força pode engasgá-la.',
'Não tosse nem fala. O que lhe faz?': 'As pancadas entre os ombros podem soltar a tampa. Água não passa, está tapado!',
'A tampa não saiu. A seguir...': 'O aperto empurra o ar de baixo para cima, e o ar empurra a tampa. Os dedos podiam metê-la mais fundo.',
'Enquanto isso, alguém deve...': 'Se não resultar, a ajuda já vem a caminho. Um vídeo não salva ninguém.',
'"Nós ___ uma biblioteca."': 'Com "nós" o verbo acaba em "mos": queremos.',
'"A escola não tem ___."': 'Cadeira é com "c", e o plural leva só um "s".',
'Como se acaba uma carta destas?': 'Carta a quem manda pede respeito até à última linha.',
'Ele escreveu "eu levei o radio ontem a noite". O que falta em "rádio"?': 'Diz-se RÁ-dio, com força no "a". Por isso o "a" leva acento.',
'Só um aluno escreve sempre "a noite" sem acento. Como é o certo?': '"À noite" junta dois "a", e o acento grave mostra isso.',
'"Foi ele" no plural é...': 'No plural mudam os dois: foi passa a foram, e ele passa a eles.',
'Lá dentro há um jornal de 11 de novembro de 1975. O que conta?': '11 de novembro de 1975 é o dia em que Angola ficou independente.',
'Há também uma foto de 4 de abril de 2002. É o dia...': 'A 4 de abril de 2002 assinou-se a paz em Angola.',
'Então o baú deve ir para...': 'No museu a história fica guardada e toda a gente a pode ver.',
'Que rainha enfrentou os portugueses?': 'Njinga resistiu durante dezenas de anos, a falar e a lutar.',
'De que reinos era ela?': 'Governou o Ndongo e depois a Matamba, aqui em Angola.',
'Sem cadeira, ela sentou-se...': 'Não lhe deram cadeira para a fazer sentir pequena. Ela sentou-se nas costas de um dos seus e falou de igual para igual.',
'O Sol está a pôr-se. Para que lado é o oeste?': 'O Sol nasce a este e põe-se a oeste. Bússola grátis, todos os dias!',
'O mar fica a oeste. Que oceano é?': 'A oeste de Angola está o Atlântico. O Índico é do lado de Moçambique.',
'Aquela planta que vive centenas de anos é a...': 'A welwitschia só tem duas folhas, e vive séculos no Namibe.',
'Vai de Luanda para o Lubango. Voa para...': 'O Lubango fica lá em baixo no mapa, no sul.',
'Por baixo vê uma serra cheia de curvas. É a...': 'A estrada da Serra da Leba é famosa pelas curvas. Eu lá vou em primeira!',
'O Lubango é capital de que província?': 'O Lubango é da Huíla. O Cunene tem Ondjiva, e o Bié tem o Kuito.'
};
// contas feitas na hora pela turma
function contaPq(q) { let m = /^Quanto é (\d+) ([x+-]) (\d+)\?$/.exec(q); if (m) { const a = +m[1], b = +m[3], d = b % 10, z = b - d; if (m[2] == 'x') return b > 2 ? `${b - 1} vezes ${a} dá ${a * (b - 1)}. Mais um ${a}, dá ${a * b}.` : `${a} mais ${a} dá ${a * 2}.`; const g = m[2] == '+' ? 1 : -1, w = g > 0 ? 'mais' : 'menos'; return d && z ? `${a} ${w} ${z} dá ${a + g * z}. Depois ${w} ${d}, dá ${a + g * b}.` : `${a} ${w} ${b} dá ${a + g * b}.` } m = /^(\d+) pães a (\d+) Kz/.exec(q); return m ? `São ${m[1]} vezes ${m[2]}: dá ${m[1] * m[2]} Kz.` : '' }
const porque = (q, c) => PQ[q + '|' + c] || PQ[q] || contaPq(q) || 'A certa era "' + c + '". Guarde-a, que ela volta!';
const BOA = ['Boa!', 'Na mosca!', 'Isso mesmo!', 'Eish, que cabeça!', 'Falou bem!'], MAL = ['Quase!', 'Calma, não faz mal.', 'Essa também me enganou a mim!', 'Não foi desta, mas ninguém viu.', 'Respire, que eu explico.'], MED = ['Não está mal, mas há melhor.', 'Essa passa, mas há uma que brilha.'];
const roda = (l, k) => l[R[k] = ((R[k] ?? -1) + 1) % l.length], carta = (b, t, ...m) => h('div', { class: 'jjdk', role: 'status' }, foto(34), h('div', {}, h('p', {}, b ? h('b', {}, b + ' ') : null, t), ...m));
// num ecrã normal: o: [[texto, pontos]], 2 é a melhor. f(pontos, acertou à primeira)
function ops(q, o, f, pq) {
  const c = o.find(z => z[1] == 2)?.[0]; let fim = 0; const pe = () => pq || porque(q, c), B = () => [...el('cx').querySelectorAll('.op')], tira = () => el('cx').querySelector('.jjdk')?.remove(), segue = (n, x) => { if (fim > 1) return; fim = 2; R.mos = null; some(); f(n, x) };
  setTimeout(() => { const b = B()[0]; if (b && !fim && b.textContent == o[0][0]) b.before(carta('', R.lq ? pick(['Leia e escolha uma.', 'E esta? Escolha uma.', 'Pense com calma e escolha uma.']) : 'Leia e escolha uma. Se falhar, eu explico o porquê e seguimos.')); R.lq = 1 }, 0);
  return o.map(([t, n]) => [t, () => {
    if (fim) return; fim = 1; const b = B().find(e => e.textContent == t), g = B().find(e => e.textContent == c); tira(); if (!b || !g) return segue(2, 0); for (const e of B()) e.disabled = true; g.classList.add('jjcer');
    if (n == 2) { beep(784, .14); setTimeout(() => beep(1047, .16), 110); const k = carta(roda(BOA, 'bi'), pe(), h('div', {}, bt('Continuar', () => segue(2, 1), 'v'))); B()[0].before(k); k.scrollIntoView({ block: 'nearest' }); return }
    beep(330, .16); b.classList.add('jjerr'); B()[0].before(carta(n ? roda(MED, 'mi') : roda(MAL, 'ei'), pe(), h('small', {}, 'Toque na certa e continuamos.'))); setTimeout(() => { if (!g.isConnected) return; g.disabled = false; g.onclick = () => { beep(784, .14); segue(2, 0) }; g.scrollIntoView({ block: 'nearest' }); R.mos = { e: g, t: 1 / 0, fx: 1 } }, 400);
  }]);
}
// a meio de um turno: pára o jogo dentro da caixa d, explica, e continua quando a pessoa toca na certa
function ensina(d, q, c, f, pq, rot) { beep(330, .16); const b = h('button', { type: 'button', class: 'jjcer jjbc', onclick: () => { R.mos = null; some(); beep(784, .14); f() } }, rot || c); d.replaceChildren(carta(roda(MAL, 'ei'), pq || porque(q, c), h('small', {}, 'Toque na certa e continuamos.')), b); setTimeout(() => { if (b.isConnected) R.mos = { e: b, t: 1 / 0, fx: 1 } }, 300) }

// ======== o passar do tempo ========
function tic() {
  const p = P(); if (!p) return; if (on() && !J().a) { const l = atual(); if (l) J().a = l.k } if (!on()) { if (R.mos) dedo0(); else some(); metaT(); diz(''); if (!['convite', 'meta'].includes(R.b)) tiraB(); else if (!X.livre() || ag() - R.bt > 25e3) tiraB(); const c = el('jjcr'); if (c) c.hidden = true; return }
  if (X.TST()) return; if (p.vida) { marca(); if (R.tk++ % 12 == 0) conf(); if (!p.son && p.emp) { p.son = 'livre'; save() } }
  cara(); dedo(); const lv = p.vida && X.livre() && !el('jjof') && !ecra();
  if (!lv) { if (el('jjob')) { const b = R.b, o = R.bo; tiraB(); if (['ola', 'meio', 'novo', 'fim'].includes(b)) R.seg = [b, o] } R.par = 0; return } poeB();
  const g = G(), c = X.car(), par = Math.abs(c.sp) < 8 && !X.joy() && !g.dest && !g.ir && !g.auto && !g.dir;
  if (R.fes) { const b = pick(FEZ) + ' ' + ({ andar: 'Já sabe andar.', ir: 'Já sabe ir aos sítios.', trab: 'Já tem trabalho!', turno: 'Primeiro turno feito!', banco: 'Dinheiro guardado!' }[R.fes.k] || R.fes.n + ': já está.'); R.fes = null; R.seg = ''; X.festa(); const j = J(); if (atual() && !j.me && j.f.length > 5) { j.me = 1; save(); return balao('meio', { b }) } return balao(atual() ? 'novo' : 'fim', { b }) }
  if (espera()) return; if (R.seg) { const [b, o] = R.seg; R.seg = ''; return balao(b, o) }
  if (!R.ja && !el('jjob')) { R.ja = 1; if (R.f == 'novo') return comecaB() }
  if (el('jjob') && ag() - R.bt > (R.b == 'outra' ? 14e3 : R.b == 'ola' || R.b == 'meio' ? 9e4 : 35e3)) return tiraB();
  // parado? explica de outra maneira, cada vez com mais intervalo
  if (par && !el('jjob') && atual()) { R.par += .4; if (R.par > [35, 90, 240][Math.min(R.nr, 2)]) { R.par = 0; R.nr++; balao('outra') } } else if (!par) R.par = 0;
}
document.head.append(h('style', {}, `#jjob,#jjof{font-family:Rubik,sans-serif;color:#10243d;box-sizing:border-box}#jjob{position:fixed;left:8px;width:min(320px,calc(100vw - 16px));z-index:40;display:flex;gap:9px;padding:10px 10px 10px 9px;background:linear-gradient(#e3f0fff7,#eef6fff7);border-radius:18px;box-shadow:0 10px 30px #10243d40;animation:jjen .25s}@keyframes jjen{from{opacity:0;transform:translateY(-8px)}}
.jjft{border-radius:50%;object-fit:cover;object-position:50% 12%;background:#ffd21f;flex:none;display:block}#jjob .jjtx{flex:1;min-width:0;padding-right:14px}#jjob small,#jjof small{display:block;font-size:11.5px;font-weight:600;color:#1259c0;margin-bottom:2px;padding-right:12px}#jjob p,#jjof p{margin:0;font-size:14px;line-height:1.35;text-wrap:pretty}#jjob p span,#jjof p span{color:#0b7a3c}#jjob em{display:block;font-size:12.5px;line-height:1.3;color:#45597a;margin-top:3px}#jjob .jjtx>div,#jjof .jjfa>div,#jjof .jjre>div{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.jjsv{display:grid;place-items:center}.jjsv svg{width:18px;height:18px}.jjb9{min-height:38px;padding:0 11px;border:0;border-radius:13px;background:#d9e9fc;color:#14407c;box-shadow:none;margin:0;font:600 13px Rubik,sans-serif;position:relative}.jjb9:after{content:'';position:absolute;inset:-4px 0}.jjb9.v{background:#1259c0;color:#fff}.jjx{position:absolute;right:5px;top:5px;width:28px;height:28px;min-height:0;padding:0;border:0;border-radius:50%;background:none;color:#45597a;font-size:20px;line-height:1}.jjx:after{content:'';position:absolute;inset:-5px}
#jjcr{position:fixed;z-index:99970;width:40px;height:40px;min-height:0;padding:3px;border:0;border-radius:50%;background:#ffd21f;box-shadow:0 2px 8px #0005}#jjcr[hidden]{display:none}#jjcr img{width:34px;height:34px}
#jjof{position:fixed;z-index:99980;left:50%;transform:translateX(-50%);bottom:calc(var(--vvu,0px) + max(8px,env(safe-area-inset-bottom)));width:min(420px,calc(100vw - 16px));max-height:min(62vh,460px);display:flex;flex-direction:column;background:linear-gradient(#e3f0ff,#eef6ff 130px);border-radius:22px;box-shadow:0 14px 40px #10243d40;overflow:hidden;animation:jjso .2s}@keyframes jjso{from{opacity:0}}#jjof header{display:flex;align-items:center;gap:9px;padding:9px 40px 7px 11px;flex:none;position:relative}#jjof header b{font-size:17px;font-weight:700}#jjof header .jjx{right:10px;top:9px;width:32px;height:32px;background:#ffffffb8;color:#14407c}#jjof .jjco{overflow-y:auto;overscroll-behavior:contain;padding:2px 11px 8px;display:grid;gap:7px;min-height:0}#jjof .jjfa,#jjof .jjre{background:#ffffffc9;border-radius:13px;padding:9px 11px}#jjof .jjre{justify-self:start;max-width:92%;box-sizing:border-box}#jjof .jjeu{justify-self:end;max-width:86%;background:#1259c0;color:#fff;border-radius:13px;padding:8px 11px;overflow-wrap:anywhere}#jjof ol{margin:5px 0 0;padding-left:19px;font-size:13.5px;line-height:1.35}#jjof li{margin:2px 0}#jjof .jjre em{display:block;margin-top:4px;font-style:normal;font-size:12.5px;color:#45597a}
#jjof form{display:flex;align-items:center;gap:6px;padding:4px 11px 7px;flex:none;margin:0}#jjof form>*{margin:0!important}#jjof input{flex:1;min-width:0;height:40px;box-sizing:border-box;padding:0 14px;border:0;border-radius:13px;background:#fff;color:#10243d;font:400 16px Rubik,sans-serif}#jjof form button{width:40px;height:40px;min-height:0;padding:0;border:0;border-radius:13px;background:#1259c0;color:#fff;flex:none}#jjof .jjch{display:flex;gap:6px;padding:0 11px 11px;flex:none}#jjof .jjch button{flex:1 1 0;min-width:0;min-height:42px;font-size:11.5px;font-weight:500;line-height:1.2;padding:4px 6px;background:#ffffffc9}
#jjof .jjli{display:grid;grid-template-columns:1fr 1fr;gap:6px}#jjof .jjli button{display:flex;align-items:center;gap:7px;min-height:42px;padding:4px 8px;border:0;border-radius:13px;background:#ffffffc9;color:#10243d;font:500 13px/1.15 Rubik,sans-serif;text-align:left}#jjof .jjli i{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#d8e1ee;font:600 11.5px Rubik,sans-serif;font-style:normal}#jjof .jjli .f{color:#45597a}#jjof .jjli .f i{background:#17935a;color:#fff}#jjof .jjli .a{background:#fff3c4}#jjof .jjli .a i{background:#ffd21f}
.jjpt{font-style:normal;letter-spacing:2px;animation:jjpt 1s infinite alternate}@keyframes jjpt{from{opacity:.3}}.jjcf{position:absolute;left:28px;top:20px;pointer-events:none;font-style:normal}.jjcf s{position:absolute;text-decoration:none;font-size:18px;opacity:0;animation:jjcf 1.1s calc(var(--i)*70ms) ease-out}@keyframes jjcf{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(calc((var(--i) - 1)*46px),calc(50px + var(--i)*9px)) rotate(160deg)}}
#hud #jjb.gu span{display:block!important;line-height:1.15}#hud #jjb.gu small{display:block;font-size:10.5px;font-weight:500;color:#ffd98a}#jjmt{position:fixed;left:8px;z-index:30;min-height:30px;max-width:calc(100vw - 16px);padding:0 11px;border:1px solid #ffffff2e;border-radius:13px;align-items:center;gap:6px;display:flex;box-shadow:none;margin:0;background:rgba(12,31,63,.78);color:#fff;font:500 12.5px Rubik,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#jjmt[hidden],#jjdz[hidden]{display:none}#jjmt .jjsv svg{width:15px;height:15px}#jjmt:after{content:'';position:absolute;inset:-7px 0}
#jjdz{position:fixed;z-index:99969;left:8px;top:8px;display:flex;align-items:center;gap:9px;min-height:34px;max-width:calc(100vw - 70px);padding:0 5px 0 13px;border:0;border-radius:99px;background:#0b1626;color:#fff;font:500 13px Rubik,sans-serif;box-shadow:0 2px 10px #0005}#jjdz b{padding:5px 10px;border-radius:99px;background:#ffd21f;color:#10243d;font-size:12px;font-weight:600}
.jjdk{display:flex;gap:9px;align-items:flex-start;margin:0 0 10px;padding:9px 12px 9px 9px;border-radius:16px;background:#e3f0ff;color:#10243d;text-align:left;font-family:Rubik,sans-serif;animation:jjso .2s}.jjdk>div{flex:1;min-width:0}.jjdk p{margin:0!important;padding:0;font-size:14px!important;line-height:1.38!important;color:#10243d!important;text-wrap:pretty}.jjdk p:only-child{line-height:34px!important}.jjdk p:only-child:not(:empty){line-height:1.38!important;padding-top:7px}.jjdk small{display:block;margin-top:4px;font-size:12.5px;color:#45597a}.jjdk>div>div{margin-top:8px}
.jjcer{box-shadow:inset 0 0 0 2px #17935a!important;background:#e3f6ea!important;color:#10243d!important;opacity:1!important}.jjerr{box-shadow:inset 0 0 0 2px #d8a02a!important;opacity:.75!important}.jjbc{display:block;width:100%;min-height:50px;border:0;border-radius:14px;font:600 16px Rubik,sans-serif}
#jjof.jjad{align-items:center;text-align:center;padding:16px 18px 14px;gap:7px;width:min(340px,calc(100vw - 32px))}#jjof.jjad>b{font-size:17px;font-weight:600}#jjof.jjad small{color:#45597a;font-weight:400}#jjof.jjad .jjme{background:#e3f0ff;border-radius:14px;padding:9px 13px;width:100%;box-sizing:border-box}#jjof.jjad .jjme b{font-weight:600}#jjof.jjad>div{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:5px}
@media (prefers-reduced-motion:reduce){.jjdk,#jjob,#jjof,.jjpt,.jjcf s{animation:none}}@media (max-height:480px){#jjof{max-height:92vh}#jjof.jjad{width:min(440px,calc(100vw - 32px));padding:10px 16px;gap:5px}#jjof.jjad .jjft{width:48px;height:48px}}`));
setInterval(() => { try { tic() } catch (e) { if (!R.er) { R.er = 1; console.error(e) } } }, 400);
return { ops, ensina, foco: () => !!el('jjof') || on() && !!(el('jjob') || R.f == 'indo' && ag() - R.dt < 9e4), tx, toca, folha, comeca, convite: () => { J().v = 1; save(); balao('convite') }, _: { R, LIC, atual, ecra, explica, claro, pergunta, tic, PQ, porque, contaPq, METAS } };
};
